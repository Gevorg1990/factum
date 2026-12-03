// Keep the main portrait even when a disconnected region looks like a person.
export function createMirrorMatte(width:number,height:number){
 const size=width*height
 const labels=new Int32Array(size)
 const queue=new Int32Array(size)
 const core=.75

 return function writeMatte(confidence:Float32Array,pixels:Uint8ClampedArray){
  labels.fill(0)
  let label=0,best=0,bestScore=0,bestArea=0
  for(let i=0;i<size;i++){
   if(labels[i]||!(confidence[i]!>=core))continue
   label++
   let head=0,tail=1,score=0
   queue[0]=i
   labels[i]=label
   const visit=(index:number)=>{
    if(labels[index]||!(confidence[index]!>=core))return
    labels[index]=label
    queue[tail++]=index
   }
   while(head<tail){
    const index=queue[head++]!
    const x=index%width,y=Math.floor(index/width)
    score+=1-.7*Math.abs((x+.5)/width-.5)
    if(x>0)visit(index-1)
    if(x<width-1)visit(index+1)
    if(y>0)visit(index-width)
    if(y<height-1)visit(index+width)
   }
   if(score>bestScore){best=label;bestScore=score;bestArea=tail}
  }
  if(best){
   const maxHole=Math.min(360,Math.max(1,Math.floor(bestArea/22)))
   for(let i=0;i<size;i++){
    if(labels[i]===best||labels[i]<0)continue
    let head=0,tail=1,touchesEdge=false
    queue[0]=i
    labels[i]=-1
    const visit=(index:number)=>{
     if(labels[index]===best||labels[index]<0)return
     labels[index]=-1
     queue[tail++]=index
    }
    while(head<tail){
     const index=queue[head++]!
     const x=index%width,y=Math.floor(index/width)
     if(x===0||x===width-1||y===0||y===height-1)touchesEdge=true
     if(x>0)visit(index-1)
     if(x<width-1)visit(index+1)
     if(y>0)visit(index-width)
     if(y<height-1)visit(index+width)
    }
    if(!touchesEdge&&tail<=maxHole)for(let pixel=0;pixel<tail;pixel++){
     const index=queue[pixel]!
     if(confidence[index]!>=.45)labels[index]=-2
    }
   }
  }
  for(let i=0;i<size;i++){
   const value=confidence[i]!
   let opacity=0
   if(labels[i]===-2)opacity=1
   else if(best&&labels[i]===best){
    const t=Math.min(1,(value-.66)/.25)
    opacity=t*t*(3-2*t)
   }else if(best&&labels[i]===-1&&value>.66&&value<core){
    const x=i%width,y=Math.floor(i/width)
    const adjacent=Number(x>0&&labels[i-1]===best)+Number(x<width-1&&labels[i+1]===best)
     +Number(y>0&&labels[i-width]===best)+Number(y<height-1&&labels[i+width]===best)
    if(adjacent>=2)opacity=.52*Math.min(1,(value-.66)/(core-.66))
   }
   pixels[i*4+3]=Math.round(opacity*255)
  }
 }
}
