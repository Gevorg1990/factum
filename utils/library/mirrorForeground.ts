import {FilesetResolver,ImageSegmenter} from '@mediapipe/tasks-vision'
import {createMirrorMatte} from './mirrorMatte'

const simd={
 wasmLoaderPath:new URL('../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js',import.meta.url).href,
 wasmBinaryPath:new URL('../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm',import.meta.url).href,
}
const scalar={
 wasmLoaderPath:new URL('../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js',import.meta.url).href,
 wasmBinaryPath:new URL('../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm',import.meta.url).href,
}
const reflectionScale=.595

export async function prepareMirrorForeground(video:HTMLVideoElement,modelPath:string){
 const reflection=document.createElement('canvas')
 const foreground=document.createElement('canvas')
 const mask=document.createElement('canvas')
 const output=reflection.getContext('2d',{alpha:false}),subject=foreground.getContext('2d'),alpha=mask.getContext('2d')
 if(!output||!subject||!alpha)throw new Error('Reflection canvas unavailable')

 const scale=Math.min(1,560/Math.max(video.videoWidth,video.videoHeight))
 if(!Number.isFinite(scale)||!video.videoWidth||!video.videoHeight)throw new Error('Reflection video is not ready')
 const width=reflection.width=foreground.width=Math.max(1,Math.round(video.videoWidth*scale))
 const height=reflection.height=foreground.height=Math.max(1,Math.round(video.videoHeight*scale))
 const reflectionWidth=width*reflectionScale
 const reflectionHeight=height*reflectionScale
 const reflectionX=(width-reflectionWidth)/2
 const reflectionY=(height-reflectionHeight)/2
 // Soften only the edges where the source video can truncate the silhouette.
 const sideFade=subject.createLinearGradient(0,0,width,0)
 sideFade.addColorStop(0,'transparent')
 sideFade.addColorStop(.045,'#000')
 sideFade.addColorStop(.955,'#000')
 sideFade.addColorStop(1,'transparent')
 const verticalFade=subject.createLinearGradient(0,0,0,height)
 verticalFade.addColorStop(0,'transparent')
 verticalFade.addColorStop(.035,'#000')
 verticalFade.addColorStop(.8,'#000')
 verticalFade.addColorStop(.91,'rgba(0,0,0,0.5)')
 verticalFade.addColorStop(1,'transparent')
 const files=await FilesetResolver.isSimdSupported()?simd:scalar
 const makeSegmenter=(delegate:'GPU'|'CPU')=>ImageSegmenter.createFromOptions(files,{
  baseOptions:{modelAssetPath:modelPath,delegate},
  runningMode:'VIDEO',
  outputConfidenceMasks:true,
  outputCategoryMask:false,
 })
 const segmenter=await makeSegmenter('GPU').catch(()=>makeSegmenter('CPU'))
 let frame=0,closed=false,lastRun=-Infinity,lastVideo=-1
 let minFrameInterval=80
 let matte:{image:ImageData;confidence:Float32Array;write:ReturnType<typeof createMirrorMatte>}|undefined

 function draw(time:number){
  segmenter.segmentForVideo(video,time,result=>{
   const background=result.confidenceMasks?.[0],accessories=result.confidenceMasks?.[5]
   if(!background||!accessories)throw new Error('Incomplete portrait mask')
   if(!matte||mask.width!==background.width||mask.height!==background.height){
    mask.width=background.width
    mask.height=background.height
    matte={image:alpha!.createImageData(mask.width,mask.height),confidence:new Float32Array(mask.width*mask.height),write:createMirrorMatte(mask.width,mask.height)}
   }
   const behind=background.getAsFloat32Array(),other=accessories.getAsFloat32Array()
   const confidence=matte.confidence
   // Keep personal accessories within the silhouette while discounting stray objects.
   for(let i=0;i<confidence.length;i++)confidence[i]=1-behind[i]!-.55*other[i]!
   matte.write(confidence,matte.image.data)
   alpha!.putImageData(matte.image,0,0)
   subject!.globalCompositeOperation='copy'
   subject!.drawImage(video,0,0,width,height)
   subject!.globalCompositeOperation='destination-in'
   subject!.drawImage(mask,0,0,width,height)
   subject!.fillStyle=sideFade
   subject!.fillRect(0,0,width,height)
   subject!.fillStyle=verticalFade
   subject!.fillRect(0,0,width,height)
   output!.fillStyle='#ffffff'
   output!.fillRect(0,0,width,height)
   output!.drawImage(foreground,reflectionX,reflectionY,reflectionWidth,reflectionHeight)
  })
 }

 function stop(){
  if(closed)return
  closed=true
  cancelAnimationFrame(frame)
  segmenter.close()
  reflection.width=foreground.width=mask.width=0
 }

 function start(onFrame:(canvas:HTMLCanvasElement)=>void,onError:()=>void){
  const render=(time:number)=>{
   if(closed)return
   try{
    if(time-lastRun>=minFrameInterval&&video.readyState>=2&&lastVideo!==video.currentTime){
     lastRun=time
     lastVideo=video.currentTime
     const started=performance.now()
     draw(time)
     minFrameInterval=Math.max(80,(performance.now()-started)*1.35)
     onFrame(reflection)
    }
    if(!closed)frame=requestAnimationFrame(render)
   }catch{
    stop()
    onError()
   }
  }
  frame=requestAnimationFrame(render)
 }

 return {start,stop}
}
