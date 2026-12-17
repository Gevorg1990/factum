import * as THREE from 'three'

/** Animate only the picked copy; instanced shelf neighbours retain their matrices. */
export function createBookPullout(mesh:THREE.Mesh,instanceId?:number,shelfClearance=0){
 const instanced=mesh instanceof THREE.InstancedMesh
 if(instanced&&(instanceId===undefined||instanceId<0||instanceId>=mesh.count))throw new Error('Missing book instance')
 const restMatrix=new THREE.Matrix4()
 if(instanced)mesh.getMatrixAt(instanceId!,restMatrix)
 else restMatrix.copy(mesh.matrix)
 const position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3()
 restMatrix.decompose(position,rotation,scale)
 const outward=new THREE.Vector3(0,0,1).applyQuaternion(rotation)
 const sideways=new THREE.Vector3(1,0,0).applyQuaternion(rotation)
 const nextPosition=new THREE.Vector3(),nextRotation=new THREE.Quaternion(),matrix=new THREE.Matrix4()
 const turn=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0)
 let flip=0,back=false
 let progress=0,open=true
 const ease=(t:number)=>t*t*(3-2*t)
 function writeInstance(pose:THREE.Matrix4){
  if(!instanced)return
  mesh.setMatrixAt(instanceId!,pose)
  mesh.instanceMatrix.needsUpdate=true
  mesh.boundingSphere=null
 }
 function apply(){
  nextPosition.copy(position).addScaledVector(outward,.95*ease(Math.min(1,progress/.7)))
  nextPosition.addScaledVector(sideways,shelfClearance*ease(Math.max(0,(progress-.45)/.55)))
  nextRotation.copy(rotation)
  if(instanced)nextRotation.multiply(turn.setFromAxisAngle(up, Math.PI*(ease(flip)-.5)*ease(Math.max(0,(progress-.45)/.55))))
  matrix.compose(nextPosition,nextRotation,scale)
  if(instanced)writeInstance(matrix)
  else{mesh.position.copy(nextPosition);mesh.quaternion.copy(nextRotation)}
 }
 function restore(){if(instanced)writeInstance(restMatrix);else{mesh.position.copy(position);mesh.quaternion.copy(rotation);mesh.scale.copy(scale)}}
 return {
  key:mesh.uuid+':'+(instanceId??'single'),mesh,instanceId,
  restMatrix,
  get fullyOpen(){return open&&progress===1},
  setOpen(value:boolean){open=value;if(value)back=false},
  setBack(value:boolean){back=value},
  update(dt:number){
   const step=THREE.MathUtils.clamp(dt,0,.1)
   const next=THREE.MathUtils.clamp(progress+(open?step:-step)/.7,0,1)
   if(!open&&next===0){restore();return false}
   const nextFlip=open ? THREE.MathUtils.clamp(flip+(back?step:-step)/.45,0,1) : flip
   if(next!==progress || nextFlip!==flip){progress=next;flip=nextFlip;apply()}
   return true
  },
  restore,
 }
}
