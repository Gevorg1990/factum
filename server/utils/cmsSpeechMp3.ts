import ffmpegPath from 'ffmpeg-static'
import { execFile } from 'node:child_process'
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const audioByteLimit = 8 * 1024 * 1024

export async function bufferCmsSpeech(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return Buffer.concat(chunks, length)
      length += value.byteLength
      if (length > audioByteLimit) throw new Error('Audio exceeds size limit')
      chunks.push(value)
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

export async function encodeCmsSpeechMp3(audio: Buffer, format: 'mp3' | 'wav' | 'sonabo-local', signal?: AbortSignal) {
  if (!ffmpegPath || !audio.length || audio.length > audioByteLimit) throw new Error('Invalid audio segment')
  const directory = await mkdtemp(join(tmpdir(), 'factum-cms-audio-'))
  try {
    const source = join(directory, 'source')
    const output = join(directory, 'part.mp3')
    await writeFile(source, audio)
    // Raw MP3 frames of the same format can be joined in the browser without per-part headers.
    // The local Sonabo worker already outputs mono MP3 at 24 kHz and 80 kbps.
    const localSonabo = format === 'sonabo-local'
    const codec = localSonabo ? ['-c:a', 'copy'] : ['-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '80k']
    await new Promise<void>((resolve, reject) => execFile(ffmpegPath!, [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-protocol_whitelist', 'file,pipe', '-f', localSonabo ? 'mp3' : format,
      '-i', source, '-map', '0:a:0', '-map_metadata', '-1', '-vn', ...codec,
      '-write_xing', '0', '-id3v2_version', '0', '-write_id3v1', '0', output,
    ], { timeout: 8000, maxBuffer: 65536, signal }, error => error ? reject(error) : resolve()))
    const mp3 = await readFile(output)
    if (!mp3.length) throw new Error('No audio produced')
    return mp3
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
