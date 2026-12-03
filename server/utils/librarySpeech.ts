import {Prisma} from '@prisma/client'
import {bookAudioChunks} from '../../utils/library/audio'
import {db,databaseEnabled} from './db'
import { publishedBookAudioChapters, publishedBookRecordings, type BookAudioChapter, type BookRecordings } from '../../shared/bookRecordings'

const cache=new Map<string,{chunks:string[];publishedAt:number;recordings:BookRecordings;audioChapters:BookAudioChapter[]}>()
export async function librarySpeechMaterial(id:string){
 if(!databaseEnabled())return null
 const current=await db.content.findFirst({where:{kind:'BOOK',key:id,publishedData:{not:Prisma.DbNull}},select:{publishedAt:true}})
 if(!current){cache.delete(id);return null}
 const saved=cache.get(id)
 const publishedAt=current.publishedAt?.getTime()??0
 if(saved?.publishedAt===publishedAt)return saved
 const record=await db.content.findFirst({where:{kind:'BOOK',key:id,publishedData:{not:Prisma.DbNull}},select:{publishedData:true,publishedAt:true}})
 const data=record?.publishedData as {text?:unknown;audioRecordings?:unknown;audioChapters?:unknown}|null|undefined
 const text=data?.text
 if(typeof text!=='string'||!text.trim()){cache.delete(id);return null}
 const chunks=bookAudioChunks(text)
 if(!chunks.length)return null
 if(cache.size>=2)cache.delete(cache.keys().next().value!)
 const material={chunks,publishedAt:record?.publishedAt?.getTime()??0,recordings:publishedBookRecordings(data?.audioRecordings),audioChapters:publishedBookAudioChapters(data?.audioChapters)}
 cache.set(id,material)
 return material
}
