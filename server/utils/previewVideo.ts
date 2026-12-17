import ffmpegPath from 'ffmpeg-static'
import { execFile } from 'node:child_process'
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
export const maxVideoSourceBytes=25*1024*1024
export const optimizePreviewVideo = (source: Buffer) => encodeVideo(source, true)
export const optimizeArticleVideo = (source: Buffer) => encodeVideo(source, false)
async function encodeVideo(source:Buffer, preview:boolean){
  const executable=ffmpegPath
  if(!executable)throw new Error('Video encoder unavailable')
  if(!source.length||source.length>maxVideoSourceBytes)throw new Error('Invalid source size')
  const format=source.toString('ascii',4,8)==='ftyp'?'mov':source.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]))?'matroska':undefined
  if(!format)throw new Error('Unsupported video container')
  const directory=await mkdtemp(join(tmpdir(),'factum-video-'))
  try{
    const input=join(directory,'source'),output=join(directory,'preview.mp4')
    await writeFile(input,source)
    await new Promise<void>((resolve,reject)=>execFile(executable,[
      '-hide_banner','-loglevel','error','-nostdin','-protocol_whitelist','file,pipe','-threads','2','-f',format,'-i',input,
      '-map','0:v:0',...(preview?['-t','8','-an']:['-map','0:a:0?','-c:a','aac','-b:a','96k']),'-sn','-dn','-map_metadata','-1',
      '-vf',`scale=w='min(${preview?960:1280},iw)':h='min(${preview?540:720},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24,format=yuv420p`,
      '-c:v','libx264','-preset','veryfast','-crf',preview?'28':'26','-maxrate',preview?'300k':'1500k','-bufsize',preview?'340k':'3000k','-threads','2',
      ...(preview?['-x264-params','scenecut=0:vbv-init=0.55','-force_key_frames','1.15','-movflags','+dash+delay_moov+global_sidx+frag_keyframe']:['-movflags','+faststart']),'-y',output,
    ],{timeout:preview?35000:45000,maxBuffer:65536},error=>error?reject(new Error('Video conversion failed')):resolve()))
    const video=await readFile(output)
    if(video.length>(preview?3:25)*1024*1024)throw new Error('Video exceeds size limit')
    return video
  }finally{await rm(directory,{recursive:true,force:true})}
}

// Use the boundary between the first two MP4 fragments, never a guessed
// byte offset. Ordinary or very short videos use on-demand native playback.
export function previewFilePrefix(video: Buffer): string {
  let first = false
  let codec = ''
  for (let offset = 0; offset + 8 <= video.length && offset <= 65536;) {
    const size = video.readUInt32BE(offset)
    if (size < 8 || offset + size > video.length) break
    const box = video.toString('ascii', offset + 4, offset + 8)
    if (box === 'moov') {
      const avc = video.indexOf('avcC', offset + 8)
      if (avc < 0 || avc + 8 > offset + size) break
      codec = video.toString('hex', avc + 5, avc + 8)
    }
    if (box === 'moof') {
      if (first && codec && offset >= 1024) return `p1-${codec}-${offset}-`
      first = true
    }
    offset += size
  }
  return ''
}
