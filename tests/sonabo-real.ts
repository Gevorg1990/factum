import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { createSonaboConnector } from '../scripts/connect-sonabo-cms'
import { sonaboCmsOrigin,sonaboConnectorHost,sonaboConnectorPort } from '../utils/cmsSpeech'
import { fetchCmsSpeechPart, checkSonaboConnection } from '../utils/cmsSpeechClient'

async function main() {
  assert.equal(sonaboCmsOrigin,'https://cognitio.am')
  const token=randomBytes(16).toString('hex')
  const connector=createSonaboConnector(sonaboCmsOrigin,token)
  const network=globalThis.fetch
  connector.listen(sonaboConnectorPort,sonaboConnectorHost)
  await once(connector,'listening')
  try {
    globalThis.fetch=async (url, options)=>{
      assert.ok(['http://127.0.0.1:8767/speech','http://127.0.0.1:8767/status'].includes(String(url)))
      const headers=new Headers(options?.headers)
      headers.set('Origin',sonaboCmsOrigin)
      const reply=await network(url,{...options,headers})
      assert.equal(reply.headers.get('access-control-allow-origin'),sonaboCmsOrigin)
      return reply
    }
    await checkSonaboConnection(token,AbortSignal.timeout(15000))
    for (const voice of ['female','male'] as const) {
      const sample=await fetchCmsSpeechPart('Բարև ձեզ։ Այսօր միասին կբացահայտենք Հայաստանի բնությունը։',voice,'sonabo-mac',token,AbortSignal.timeout(100000))
      assert.equal(sample.type,'audio/mpeg')
      const bytes=Buffer.from(await sample.arrayBuffer())
      const pcm=execFileSync('ffmpeg',['-loglevel','error','-xerror','-i','pipe:0','-ar','24000','-ac','1','-f','s16le','pipe:1'],{input:bytes,maxBuffer:4000000})
      const seconds=pcm.length/48000
      let energy=0
      for(let i=0;i<pcm.length;i+=2) energy+=pcm.readInt16LE(i)**2
      const rms=Math.sqrt(energy/(pcm.length/2))
      console.log('Real Sonabo output',voice,bytes.length,'bytes',seconds.toFixed(2),'seconds, RMS',Math.round(rms))
      assert.ok(seconds>1.5 && seconds<20 && rms>40)
      await writeFile('sonabo-'+voice+'.mp3',bytes)
    }
  } finally {
    globalThis.fetch=network
    connector.close()
    connector.closeAllConnections()
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
