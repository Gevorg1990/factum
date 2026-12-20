import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { request } from 'node:http'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import ffmpeg from 'ffmpeg-static'
import { createSonaboConnector } from '../scripts/connect-sonabo-cms'
import { sonaboCmsOrigin } from '../utils/cmsSpeech'

test('the Mac connector authenticates the site and code before generating MP3', async () => {
  assert.ok(ffmpeg)
  const mp3 = execFileSync(ffmpeg, [
    '-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=sample_rate=24000:duration=0.2',
    '-c:a', 'libmp3lame', '-b:a', '80k', '-write_xing', '0', '-f', 'mp3', 'pipe:1',
  ])
  let calls = 0
  let healthChecks = 0
  const connector = createSonaboConnector(sonaboCmsOrigin, 'test-local-code', async (url, options) => {
    if (url === 'http://127.0.0.1:8766/healthz') {
      assert.equal(new Headers(options?.headers).has('Authorization'), false)
      healthChecks++
      return Response.json({ ok:true, model:healthChecks === 1 ? 'different' : 'sonabo-v1' })
    }
    calls++
    assert.equal(url, 'http://127.0.0.1:8766/v1/audio/speech')
    assert.deepEqual(JSON.parse(String(options?.body)), {
      input: 'Բարի լույս։', voice: 'female', stream: true, response_format: 'mp3',
    })
    assert.equal(new Headers(options?.headers).has('Authorization'), false)
    return new Response(Uint8Array.from(mp3), { headers: { 'Content-Type': 'audio/mpeg' } })
  })
  connector.listen(0, '127.0.0.1')
  await once(connector, 'listening')
  const { port } = connector.address() as AddressInfo

  function send(method: string, headers: Record<string, string> = {}, body = '', path = '/speech') {
    return new Promise<{ status: number; origin?: string; body: Buffer }>((resolve, reject) => {
      const outgoing = request({
        hostname: '127.0.0.1', port, path, method,
        headers: { Host: '127.0.0.1:8767', Origin: sonaboCmsOrigin, 'Content-Type': 'application/json', ...headers },
      }, response => {
        const chunks: Buffer[] = []
        response.on('data', chunk => chunks.push(chunk))
        response.on('end', () => resolve({ status: response.statusCode!, origin: response.headers['access-control-allow-origin'], body: Buffer.concat(chunks) }))
      })
      outgoing.on('error', reject)
      outgoing.end(body)
    })
  }

  try {
    const preflight = await send('OPTIONS', { 'Access-Control-Request-Method': 'POST' })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.origin, sonaboCmsOrigin)
    const untrusted = await send('POST', { Origin: 'https://other.example', Authorization: 'Bearer test-local-code' })
    assert.equal(untrusted.status, 403)
    assert.equal(untrusted.origin, undefined)
    assert.equal((await send('POST', { Host: 'somewhere.example:8767' })).status, 403)
    assert.equal((await send('POST', { Authorization: 'Bearer wrong-local-code' })).status, 401)
    assert.equal((await send('POST', { Authorization: 'Bearer test-local-code' }, '{')).status, 400)
    assert.equal(calls, 0)
    assert.equal((await send('POST',{},'', '/status')).status, 401)
    assert.equal((await send('POST',{Origin:'https://other.example'},'', '/status')).status, 403)
    assert.equal(healthChecks, 0)
    const probe=()=>send('POST',{Authorization:'Bearer test-local-code'},'', '/status')
    assert.equal((await probe()).status, 503)
    const ok=await probe()
    assert.equal(ok.status,200)
    assert.deepEqual(JSON.parse(ok.body.toString()),{ready:true})
    assert.equal(healthChecks, 2)
    assert.equal(calls, 0)

    const audio = await send('POST', { Authorization: 'Bearer test-local-code' }, JSON.stringify({ text: 'Բարի լույս։', voice: 'female' }))
    assert.equal(audio.status, 200)
    assert.equal(audio.origin, sonaboCmsOrigin)
    assert.equal(mp3.subarray(0, 3).toString(), 'ID3')
    assert.equal(audio.body[0], 0xff)
    const ffmpegPath = ffmpeg
    const decode = (input: Buffer) => execFileSync(ffmpegPath, [
      '-loglevel', 'error', '-xerror', '-i', 'pipe:0', '-f', 's16le', 'pipe:1',
    ], { input })
    assert.deepEqual(decode(audio.body), decode(mp3))
    assert.equal(decode(Buffer.concat([audio.body, audio.body])).length, decode(mp3).length * 2)
    assert.equal(calls, 1)
  } finally {
    connector.close()
    await once(connector, 'close')
  }
})
