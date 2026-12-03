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

export async function prepareMirrorForeground(video:HTMLVideoElement,modelPath:string,mobile=false){
 const reflection=document.createElement('canvas')
 const foreground=document.createElement('canvas')
 const mask=document.createElement('canvas')
 const output=reflection.getContext('2d',{alpha:false}),subject=foreground.getContext('2d'),alpha=mask.getContext('2d')
 if(!output||!subject||!alpha)throw new Error('Reflection canvas unavailable')
 const analysisInput=mobile?document.createElement('canvas'):undefined
 const analysis=analysisInput?.getContext('2d')

 // Keep the displayed portrait sharper while the mobile segmentation input stays small.
 const scale=Math.min(1,(mobile?640:560)/Math.max(video.videoWidth,video.videoHeight))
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
 verticalFade.addColorStop(mobile ? .9 : .8,'#000')
 verticalFade.addColorStop(mobile ? .96 : .91,'rgba(0,0,0,0.5)')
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
 let sourceWidth=video.videoWidth,sourceHeight=video.videoHeight
 let minFrameInterval=80
 let matte:{image:ImageData;confidence:Float32Array;previous?:Uint8Array;write:ReturnType<typeof createMirrorMatte>}|undefined
 let maskReady=false

 function updateMask(time:number){
  if(analysis&&analysisInput){
   const ratio=Math.min(1,256/Math.max(video.videoWidth,video.videoHeight))
   const inputWidth=Math.max(1,Math.round(video.videoWidth*ratio)),inputHeight=Math.max(1,Math.round(video.videoHeight*ratio))
   if(analysisInput.width!==inputWidth||analysisInput.height!==inputHeight){
    analysisInput.width=inputWidth
    analysisInput.height=inputHeight
   }
   analysis.drawImage(video,0,0,inputWidth,inputHeight)
  }
  segmenter.segmentForVideo(analysis&&analysisInput?analysisInput:video,time,result=>{
   const background=result.confidenceMasks?.[0],accessories=result.confidenceMasks?.[5]
   if(!background||!accessories)throw new Error('Incomplete portrait mask')
   if(!matte||mask.width!==background.width||mask.height!==background.height){
    mask.width=background.width
    mask.height=background.height
    matte={image:alpha!.createImageData(mask.width,mask.height),confidence:new Float32Array(mask.width*mask.height),write:createMirrorMatte(mask.width,mask.height)}
    maskReady=false
   }
   const behind=background.getAsFloat32Array(),other=accessories.getAsFloat32Array()
   const confidence=matte.confidence
   // Keep personal accessories within the silhouette while discounting stray objects.
   for(let i=0;i<confidence.length;i++)confidence[i]=1-behind[i]!-.55*other[i]!
   matte.write(confidence,matte.image.data)
   if(mobile){
    const pixels=matte.image.data
    const previous=matte.previous??=new Uint8Array(confidence.length)
    for(let i=0;i<previous.length;i++){
     const channel=i*4+3
     const raw=pixels[channel]!
     // Blend uncertain edges only. Definite background stays fully transparent.
     const opacity=maskReady&&raw>0&&raw<255?Math.round(raw*.7+previous[i]!*.3):raw
     pixels[channel]=previous[i]=opacity
    }
   }
   alpha!.putImageData(matte.image,0,0)
   maskReady=true
  })
 }
 function draw(){
  subject!.globalCompositeOperation='copy'
  // Preserve source proportions if Android changes the video size during rotation.
  const fit=Math.min(width/sourceWidth,height/sourceHeight)
  const drawWidth=sourceWidth*fit,drawHeight=sourceHeight*fit
  const x=(width-drawWidth)/2,y=(height-drawHeight)/2
  subject!.drawImage(video,x,y,drawWidth,drawHeight)
  subject!.globalCompositeOperation='destination-in'
  subject!.drawImage(mask,x,y,drawWidth,drawHeight)
  subject!.fillStyle=sideFade
  subject!.fillRect(0,0,width,height)
  subject!.fillStyle=verticalFade
  subject!.fillRect(0,0,width,height)
  output!.fillStyle='#ffffff'
  output!.fillRect(0,0,width,height)
  output!.drawImage(foreground,reflectionX,reflectionY,reflectionWidth,reflectionHeight)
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
    if(video.readyState>=2&&video.videoWidth&&video.videoHeight&&lastVideo!==video.currentTime){
     const resized=sourceWidth!==video.videoWidth||sourceHeight!==video.videoHeight
     const refreshMask=resized||time-lastRun>=minFrameInterval
     if(refreshMask){
      if(resized)maskReady=false
      sourceWidth=video.videoWidth
      sourceHeight=video.videoHeight
      lastRun=time
      const started=performance.now()
      updateMask(time)
      minFrameInterval=Math.max(mobile?66:80,(performance.now()-started)*1.75)
     }
     if(maskReady&&(mobile||refreshMask)){
      lastVideo=video.currentTime
      draw()
      onFrame(reflection)
     }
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
