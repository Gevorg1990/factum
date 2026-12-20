import {localRows} from '../utils/mariaQuery'
import { randomInt } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { usingMaria, db, databaseEnabled } from '../utils/db'
import { getLegacyContent } from '../utils/legacyContent'
import { millionSlots, distinctQuestionIndices } from '../../shared/millionStages'
export default defineEventHandler(async event=>{
  const mode=String(getQuery(event).mode||'million'),difficulty=String(getQuery(event).difficulty||'easy')
  if(!['million','logic','genius'].includes(mode)||!['easy','medium','hard'].includes(difficulty))throw createError({statusCode:400})
  let rows:any[]
  if(databaseEnabled()){
    async function sample(limit:number){
      const pivot=Math.random()
      // Indexed circular sampling bounds reads as each numbered question bank grows.
      if(usingMaria){
        const page=(where:Prisma.Sql,n:number)=>localRows<{data:unknown}>(Prisma.sql`
          SELECT publishedData AS data FROM Content WHERE kind='GAME' AND pubMode=${mode} AND pubDifficulty=${difficulty}
            AND ${where} ORDER BY sampleKey LIMIT ${n}`,['data'])
        const first=await page(Prisma.sql`sampleKey>=${pivot}`,limit)
        return first.length===limit?first:first.concat(await page(Prisma.sql`sampleKey<${pivot}`,limit-first.length))
      }
      return db.$queryRaw<any[]>(Prisma.sql`WITH sample AS (
        SELECT "publishedData" AS data, "sampleKey" FROM "Content"
        WHERE kind = 'GAME' AND "publishedData" IS NOT NULL
          AND "publishedData"->>'mode' = ${mode} AND "publishedData"->>'difficulty' = ${difficulty}
          AND "sampleKey" >= ${pivot} ORDER BY "sampleKey" LIMIT ${limit}
      ) SELECT data FROM sample UNION ALL (
        SELECT "publishedData" AS data FROM "Content"
        WHERE kind = 'GAME' AND "publishedData" IS NOT NULL
          AND "publishedData"->>'mode' = ${mode} AND "publishedData"->>'difficulty' = ${difficulty}
          AND "sampleKey" < ${pivot} ORDER BY "sampleKey" LIMIT (${limit} - (SELECT count(*) FROM sample))
      )`)
    }
    if(mode==='million'){
      rows=await db.$transaction(async tx=>{
        // Count indexed bank entries, then fetch only two uniformly selected
        // positions per bank. The snapshot keeps counts and offsets consistent
        // if an editor publishes or deletes a question during this request.
        if(usingMaria){
          const groups=await tx.$queryRaw<{slot:number;total:bigint}[]>`
            SELECT pubBank AS slot,COUNT(*) AS total FROM Content WHERE kind='GAME' AND pubMode='million'
              AND pubDifficulty=${difficulty} AND pubBank BETWEEN 0 AND 14 GROUP BY pubBank`
          const picks=groups.flatMap(group=>distinctQuestionIndices(Number(group.total),randomInt).map((offset,choice)=>Prisma.sql`(
            SELECT publishedData AS data,pubBank AS slot,${choice} AS choice FROM Content
            WHERE kind='GAME' AND pubMode='million' AND pubDifficulty=${difficulty} AND pubBank=${Number(group.slot)}
            ORDER BY sampleKey,id LIMIT 1 OFFSET ${offset})`))
          if(!picks.length)return []
          const result=await tx.$queryRaw<{data:unknown}[]>(Prisma.sql`${Prisma.join(picks,' UNION ALL ')} ORDER BY slot,choice`)
          return result.map(({data})=>({data:typeof data==='string'?JSON.parse(data):data}))
        }
        const counts=await tx.$queryRaw<{slot:string;count:bigint}[]>`SELECT "publishedData"->>'slot' AS slot,count(*) AS count
          FROM "Content" WHERE kind='GAME' AND "publishedData" IS NOT NULL
            AND "publishedData"->>'mode'='million' AND "publishedData"->>'difficulty'=${difficulty}
          GROUP BY "publishedData"->>'slot'`
        const selections=counts.flatMap(bank=>{
          const slot=Number(bank.slot)
          if(!Number.isInteger(slot)||slot<0||slot>14)return []
          return distinctQuestionIndices(Number(bank.count),randomInt).map((offset,choice)=>Prisma.sql`(
            SELECT "publishedData" AS data,${slot} AS slot,${choice} AS choice FROM "Content"
            WHERE kind='GAME' AND "publishedData" IS NOT NULL AND "publishedData"->>'mode'='million'
              AND "publishedData"->>'difficulty'=${difficulty} AND "publishedData"->>'slot'=${String(slot)}
            ORDER BY "sampleKey",id OFFSET ${offset} LIMIT 1
          )`)
        })
        if(!selections.length)return []
        return tx.$queryRaw<any[]>(Prisma.sql`${Prisma.join(selections,' UNION ALL ')} ORDER BY slot,choice`)
      },{isolationLevel:Prisma.TransactionIsolationLevel.RepeatableRead})
    }else rows=await sample(30)
  }else {
    const pool=getLegacyContent().filter(x=>x.kind==='GAME'&&x.data.mode===mode&&x.data.difficulty===difficulty)
    const shuffle=(items:typeof pool)=>{
      const copy=[...items]
      for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j]!,copy[i]!]}
      return copy
    }
    rows=mode==='million'?millionSlots.flatMap(slot=>shuffle(pool.filter(row=>row.data.slot===slot.value)).slice(0,2)):shuffle(pool).slice(0,30)
  }
  return {items:rows.map(x=>x.data)}
})
