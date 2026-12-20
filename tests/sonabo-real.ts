import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { createSonaboConnector } from '../scripts/connect-sonabo-cms'
import { sonaboCmsOrigin,sonaboConnectorHost,sonaboConnectorPort } from '../utils/cmsSpeech'
import { fetchCmsSpeechPart } from '../utils/cmsSpeechClient'

async function main() {
  assert.equal(sonaboCmsOrigin,'https://cognitio.am')
  const token=randomBytes(16).toString('hex')
  const connector=createSonaboConnector(sonaboCmsOrigin,token)
  const network=globalThis.fetch
  connector.listen(sonaboConnectorPort,sonaboConnectorHost)
  await once(connector,'listening')
  try {
    const status=await network('http://127.0.0.1:8767/status',{method:'POST',headers:{Origin:sonaboCmsOrigin,Authorization:'Bearer '+token}})
    assert.equal(status.status,200)
    globalThis.fetch=async (url, options)=>{
      assert.equal(String(url),'http://127.0.0.1:8767/speech')
      const headers=new Headers(options?.headers)
      headers.set('Origin',sonaboCmsOrigin)
      const reply=await network(url,{...options,headers})
      assert.equal(reply.headers.get('access-control-allow-origin'),sonaboCmsOrigin)
      return reply
    }
    const sample=await fetchCmsSpeechPart('Բարև ձեզ։ Այսօր միասին կբացահայտենք Հայաստանի բնությունը։','female','sonabo-mac',token,AbortSignal.timeout(100000))
    assert.equal(sample.type,'audio/mpeg')
    const bytes=Buffer.from(await sample.arrayBuffer())
    const pcm=execFileSync('ffmpeg',['-loglevel','error','-xerror','-i','pipe:0','-ar','24000','-ac','1','-f','s16le','pipe:1'],{input:bytes,maxBuffer:4000000})
    const seconds=pcm.length/48000
    let energy=0
    for(let i=0;i<pcm.length;i+=2) energy+=pcm.readInt16LE(i)**2
    const rms=Math.sqrt(energy/(pcm.length/2))
    console.log('Real Sonabo output',bytes.length,'bytes',seconds.toFixed(2),'seconds, RMS',Math.round(rms))
    assert.ok(seconds>1.5 && seconds<20 && rms>40)
    await writeFile('sonabo-check.mp3',bytes)
  } finally {
    globalThis.fetch=network
    connector.close()
    connector.closeAllConnections()
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
