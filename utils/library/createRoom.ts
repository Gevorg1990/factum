import {createCoverSampler,spineInk} from './coverTone'
import {boundBookGeometry} from './boundBook'
import * as T from 'three'
import {createShelfCovers} from './shelfCovers'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {libraryBooks,libraryTopics} from '../../data/library/catalog'
import {shelfDividers,DIVIDER_WIDTH,BOOK_WIDTH,BOOK_DEPTH,SHELF_FRONT,shelfSection,shelfSectionPoint,libraryShelfEntries,type ShelfPlacements} from './shelfCatalog'
import {shelfPoint,shelfAngle,secretDoorPlacement,secretDoorTopics} from './navigation'
export type BookObject={id:string;mesh:T.Mesh;rest:T.Vector3;normal:T.Vector3}
export function shelfBookMatrix(entry:Pick<ReturnType<typeof libraryShelfEntries>[number],'bay'|'level'|'row'|'lateral'>){
 const a=-Math.PI/2+entry.bay*Math.PI/4,rot=-a-Math.PI/2
 const normal=new T.Vector3(-Math.cos(a),0,-Math.sin(a)),tangent=new T.Vector3(Math.cos(rot),0,-Math.sin(rot))
 const p=new T.Vector3(Math.cos(a)*18.4,.25+entry.level*3.25+.2+entry.row*.9,Math.sin(a)*18.4).addScaledVector(tangent,entry.lateral).addScaledVector(normal,SHELF_FRONT-BOOK_DEPTH/2)
 return new T.Matrix4().compose(new T.Vector3(p.x,p.y+.75/2,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,rot,0)),new T.Vector3(BOOK_WIDTH,.75,BOOK_DEPTH))
}
export function createLibraryRoom(scene:T.Scene,mobile:boolean,books:readonly typeof libraryBooks[number][]=libraryBooks,placements:ShelfPlacements={}){
 const batches=new Map<T.Material,T.BufferGeometry[]>(),textures:T.Texture[]=[],materials:T.Material[]=[],selectable:BookObject[]=[],stackMeshes:T.InstancedMesh[]=[],colliders:{x:number;z:number;r:number}[]=[]
 const mat=(color:string,metalness=0,roughness=.8)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});materials.push(m);return m}
 function texture(draw:(ctx:CanvasRenderingContext2D,size:number)=>void,size=512){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d')!,size);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t}
 const marble=texture((c,s)=>{c.fillStyle='#e3d9c7';c.fillRect(0,0,s,s);for(let i=0;i<65;i++){c.beginPath();c.strokeStyle=i%3?'#85755c19':'#fff6df30';c.lineWidth=1+i%3;c.moveTo(-20,i*13);c.bezierCurveTo(s*.3,i*13-100,s*.6,i*13+90,s+20,i*13-20);c.stroke()}})
 const woodTex=texture((c,s)=>{c.fillStyle='#493329';c.fillRect(0,0,s,s);for(let i=0;i<180;i++){c.strokeStyle=i%2?'#c5915018':'#120b101c';c.lineWidth=1+i%3;c.beginPath();c.moveTo(i*3,0);c.bezierCurveTo(i*3+12,s*.33,i*3-9,s*.7,i*3,s);c.stroke()}})
 const stone=mat('#f5f0e6',.03,.78);stone.map=marble
 const wood=mat('#d6bd9d',.02,.72);wood.map=woodTex
 const gold=mat('#c4a46a',.58,.42),dark=mat('#102330'),plaster=mat('#e3d7c2',0,.95),velvet=mat('#663e3b'),black=mat('#152025'),glass=mat('#bbcdd2',.08,.42)
 glass.emissive.set('#6e9baf');glass.emissiveIntensity=.4
 const blueDome=mat('#2c465b',.04,.88);blueDome.side=T.DoubleSide
 function geometry(g:T.BufferGeometry,m:T.Material,matrix:T.Matrix4){g.applyMatrix4(matrix);const list=batches.get(m)||[];list.push(g);batches.set(m,list)}
 const matrix=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1)
 function add(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0,rx=0,ry=0,rz=0){q.setFromEuler(new T.Euler(rx,ry,rz));matrix.compose(new T.Vector3(x,y,z),q,scale);geometry(g,m,matrix)}
 function box(w:number,h:number,d:number,m:T.Material,x:number,y:number,z:number,ry=0){add(new T.BoxGeometry(w,h,d),m,x,y,z,0,ry)}
 function cylinder(r:number,h:number,m:T.Material,x:number,y:number,z:number,top=r){add(new T.CylinderGeometry(top,r,h,mobile?16:24),m,x,y,z)}
 function torus(r:number,tube:number,m:T.Material,x:number,y:number,z:number,rx=Math.PI/2,ry=0){add(new T.TorusGeometry(r,tube,6,mobile?64:96),m,x,y,z,rx,ry)}
 // A marble compass mosaic establishes the rotunda's scale.
 const mosaic=texture((c,s)=>{
  c.fillStyle='#b9ac94';c.fillRect(0,0,s,s);const cx=s/2
  for(let ring=0;ring<8;ring++){c.beginPath();c.arc(cx,cx,cx-ring*cx/9,0,Math.PI*2);c.strokeStyle=ring%2?'#26353c':'#d7c19a';c.lineWidth=ring%2?3:7;c.stroke()}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;c.beginPath();c.moveTo(cx,cx);c.lineTo(cx+Math.cos(a-.09)*cx*.75,cx+Math.sin(a-.09)*cx*.75);c.lineTo(cx+Math.cos(a)*cx*.93,cx+Math.sin(a)*cx*.93);c.closePath();c.fillStyle=i%2?'#37444a':'#d6c39c';c.fill()}
 },mobile?1024:2048)
 const floor=mat('#ffffff',.15,.55);floor.map=mosaic;add(new T.CircleGeometry(19,96),floor,0,-.015,0,-Math.PI/2)
 cylinder(19,.25,stone,0,-.18,0)
 for(const r of [3.3,6.5,13.9,17.7])torus(r,.035,gold,0,.015,0)
 // Soft baked contact shadows stay cheap: one texture and one batched material.
 const contactTexture=texture((c,s)=>{
  const gradient=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2)
  gradient.addColorStop(0,'rgba(8,15,21,.65)');gradient.addColorStop(.4,'rgba(8,15,21,.28)');gradient.addColorStop(1,'rgba(8,15,21,0)')
  c.fillStyle=gradient;c.fillRect(0,0,s,s)
 },128)
 const contact=new T.MeshBasicMaterial({map:contactTexture,transparent:true,opacity:.38,depthWrite:false,toneMapped:false});materials.push(contact)
 function contactShadow(x:number,z:number,w:number,d:number){add(new T.PlaneGeometry(w,d),contact,x,-.004,z,-Math.PI/2)}
 contactShadow(0,0,6,6)
 const secretShelves=libraryTopics.filter(topic=>secretDoorTopics.some(id=>id===topic.id)&&!books.some(book=>book.topic===topic.id))
 const excluded=new Set(secretShelves.map(topic=>topic.shelf))
 const showBiography=!excluded.has(7)
 // Octagonal walls, three-storey stacks, marble piers, and glazed clerestory.
 for(let i=0;i<8;i++){
  const a=-Math.PI/2+i*Math.PI/4,x=Math.cos(a)*18.4,z=Math.sin(a)*18.4,rot=-a-Math.PI/2
  const normal=new T.Vector3(-Math.cos(a),0,-Math.sin(a)),tangent=new T.Vector3(Math.cos(rot),0,-Math.sin(rot))
  const point=(lx:number,ly:number,lz:number)=>new T.Vector3(x,ly,z).addScaledVector(tangent,lx).addScaledVector(normal,lz)
  function local(w:number,h:number,d:number,m:T.Material,lx:number,ly:number,lz:number){const p=point(lx,ly,lz);box(w,h,d,m,p.x,p.y,p.z,rot)}
  for(const offset of [-3,0,3]){
   local(2.2,2.5,.12,glass,offset,11,.25)
   local(.09,2.7,.2,gold,offset,11,.4);local(2.45,.09,.2,gold,offset,11,.4)
   for(const side of [-1,1])local(.16,2.8,.3,stone,offset+side*1.2,11,.35)
   local(2.6,.2,.4,gold,offset,12.45,.35)
  }
  const hasSecretDoor=secretShelves.some(topic=>topic.id==='science'&&shelfAngle(topic.shelf)===a)
  if(hasSecretDoor){
   const {width,height,radius}=secretDoorPlacement
   const wallSide=(14.5-width)/2
   for(const side of [-1,1])local(wallSide,13,.35,plaster,side*(width+wallSide)/2,6.4,0)
   local(width,12.9-height,.35,plaster,0,(12.9+height)/2,0)
   const panelWidth=(10.8-width)/2,depth=18.4-radius
   for(const side of [-1,1]){
    const center=side*(width+panelWidth)/2
    local(panelWidth,9.75,.42,wood,center,4.875,depth)
    for(const y of [1.75,4.88,8]){
     local(panelWidth-.32,2.68,.13,dark,center,y,depth+.24)
     local(panelWidth-.45,2.51,.13,wood,center,y,depth+.28)
    }
   }
   local(width,9.75-height,.42,wood,0,(9.75+height)/2,depth)
   local(width-.32,9.32-height,.13,dark,0,(9.75+height)/2,depth+.24)
   local(width-.48,9.15-height,.13,wood,0,(9.75+height)/2,depth+.28)
  }else{
   box(14.5,13,.35,plaster,x,6.4,z,rot)
   const dividers=shelfDividers(i,showBiography)
   for(let level=0;level<3;level++){
    const y=.25+level*3.25
    local(10.8,2.95,.28,dark,0,y+1.48,.28)
    for(const sx of dividers)local(DIVIDER_WIDTH,3.12,.95,wood,sx,y+1.5,.6)
    for(let row=0;row<4;row++)local(11,.11,1,wood,0,y+.14+row*.9,SHELF_FRONT-.5)
    local(11.25,.19,1.12,gold,0,y+3,.6)
   }
  }
  const ca=a+Math.PI/8,px=Math.cos(ca)*15.85,pz=Math.sin(ca)*15.85
  colliders.push({x:px,z:pz,r:.85});contactShadow(px,pz,2.8,2.8)
  cylinder(.64,11.4,stone,px,5.8,pz,.52);cylinder(.95,.32,stone,px,.16,pz)
  for(const y of [10.9,11.15,11.4])cylinder(.85,.15,stone,px,y,pz)
 }
 // Decorated real geometry dome, with ribs, coffer rings, and an illuminated oculus.
 const dome=new T.SphereGeometry(19,mobile?40:64,20,0,Math.PI*2,0,Math.PI/2);dome.scale(1,.5,1);add(dome,blueDome,0,12,0)
 for(const y of [12,12.3,12.65])torus(18.8,.18,y===12.3?gold:stone,0,y,0)
 for(let ring=1;ring<=5;ring++){const theta=ring*Math.PI/12;torus(19*Math.sin(theta),.075,gold,0,12+9.5*Math.cos(theta),0)}
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,points:T.Vector3[]=[]
  for(let j=0;j<=24;j++){const t=j/24*Math.PI/2;points.push(new T.Vector3(Math.cos(a)*19*Math.sin(t),12+9.5*Math.cos(t),Math.sin(a)*19*Math.sin(t)))}
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.08,5,false),gold)
 }
 const oculus=new T.MeshBasicMaterial({color:'#fff1c8',side:T.DoubleSide});materials.push(oculus)
 add(new T.CircleGeometry(2.15,48),oculus,0,21.3,0,Math.PI/2);torus(2.2,.16,gold,0,21.2,0)
 // Every physical copy has a real catalogue identity; editions reuse materials/textures.
 const covers=createShelfCovers(mobile)
 const binding=boundBookGeometry()
 const paper=mat('#fffaf2',0,.97)
 paper.map=texture((c,size)=>{
  c.fillStyle='#f1e5cd';c.fillRect(0,0,size,size)
  for(let i=0;i<size;i++){
   c.fillStyle=i%16===0?'#73533659':i%2?'#875f4121':'#fffef566'
   c.fillRect(i,0,1,size)
  }
  const edge=c.createLinearGradient(0,0,size,0)
  edge.addColorStop(0,'#38230e70');edge.addColorStop(.08,'#57371b08')
  edge.addColorStop(.92,'#57371b08');edge.addColorStop(1,'#38230e70')
  c.fillStyle=edge;c.fillRect(0,0,size,size)
 },256)
 const sampleCover=createCoverSampler()
 const setSpineFinished=new Map<string,(value:boolean)=>void>()
 function paintSpine(canvas:HTMLCanvasElement,book:typeof libraryBooks[number],tone:string,finished:boolean){
  const c=canvas.getContext('2d')!
  const ink=spineInk(tone)
  c.save()
  c.scale(canvas.width/256,canvas.height/1024)
  c.fillStyle=tone;c.fillRect(0,0,256,1024)
  c.fillStyle='#fff4ce0b'
  for(let x=0;x<256;x+=4)c.fillRect(x,0,1,1024)
  const shading=c.createLinearGradient(0,0,256,0)
  shading.addColorStop(0,'#10090099');shading.addColorStop(.1,'#24140338')
  shading.addColorStop(.32,'#fff1cc34');shading.addColorStop(.64,'#fff4df08')
  shading.addColorStop(.88,'#23120542');shading.addColorStop(1,'#0d0701aa')
  c.fillStyle=shading;c.fillRect(0,0,256,1024)
  // Reserve a strip for a check seal on the existing spine texture. No extra meshes.
  const width=finished?656:820
  if(finished){
   c.beginPath();c.arc(128,107,81,0,Math.PI*2)
   c.fillStyle='#106049';c.fill()
   c.strokeStyle='#c6f9dc';c.lineWidth=9;c.stroke()
   c.beginPath();c.moveTo(87,108);c.lineTo(117,139);c.lineTo(171,77)
   c.lineWidth=20;c.lineCap='round';c.lineJoin='round';c.stroke()
  }
  c.save();c.translate(128,finished?594:512);c.rotate(-Math.PI/2);c.textAlign='center';c.textBaseline='middle'
  function wrap(text:string,width:number){
   const lines:string[]=[];let line=''
   for(const word of text.split(/\s+/)){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>width){lines.push(line);line=word}else line=next}
   if(line)lines.push(line);return lines
  }
  let size=72,titleLines:string[]=[]
  do{c.font=`700 ${size}px "Noto Sans Armenian",sans-serif`;titleLines=wrap(book.title,width);if(titleLines.length<=2||size<=28)break;size-=4}while(size>=28)
  if(titleLines.length===3&&size>48){size=48;c.font=`700 ${size}px "Noto Sans Armenian",sans-serif`;titleLines=wrap(book.title,width)}
  const leading=Math.min(76,size*1.08)
  c.fillStyle=ink
  titleLines.forEach((line,index)=>c.fillText(line,0,-25+(index-(titleLines.length-1)/2)*leading,width))
  let authorSize=32;c.font=`500 ${authorSize}px "Noto Sans Armenian",sans-serif`
  while(c.measureText(book.author).width>width&&authorSize>20){authorSize-=2;c.font=`500 ${authorSize}px "Noto Sans Armenian",sans-serif`}
  c.fillText(book.author,0,92,width)
  c.restore();c.restore()
 }
 for(const entry of libraryShelfEntries(books,placements)){
  const book=entry.book
  const cover=mat(book.color,0,.88)
  const back=mat(book.color,.02,.78)
  const canvas=document.createElement('canvas')
  canvas.width=mobile?128:256;canvas.height=mobile?768:1024
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=mobile?4:8;textures.push(texture)
  const spine=new T.MeshBasicMaterial({color:'#ffffff',map:texture,toneMapped:false});materials.push(spine)
  const copies=new T.InstancedMesh(binding,[cover,back,paper,spine],1)
  let finished=false
  const paint=(tone:string)=>{
   back.color.set(tone)
   copies.userData.bindingColor=tone
   paintSpine(canvas,book,tone,finished)
   texture.needsUpdate=true
  }
  setSpineFinished.set(book.id,value=>{
   finished=value
   paint(copies.userData.bindingColor||book.color)
  })
  if(!book.shelfPreview)paint(book.color)
  covers.attach(copies,cover,book,image=>{
   const tone=image && sampleCover(image,book.cover,book.id)
   paint(tone || book.color)
  })
  copies.userData.bookId=book.id;copies.userData.topic=book.topic
  copies.setMatrixAt(0,shelfBookMatrix(entry))
  copies.instanceMatrix.needsUpdate=true;copies.computeBoundingSphere();scene.add(copies);stackMeshes.push(copies)
 }
 function titleTexture(title:string,author:string,color:string,portrait=false){
  const canvas=document.createElement('canvas');canvas.width=portrait?512:1024;canvas.height=portrait?720:180;const c=canvas.getContext('2d')!,w=canvas.width,h=canvas.height
  c.fillStyle=color;c.fillRect(0,0,w,h);c.strokeStyle='#dec492';c.lineWidth=4;c.strokeRect(15,15,w-30,h-30);c.lineWidth=1;c.strokeRect(24,24,w-48,h-48);c.textAlign='center';c.fillStyle='#f2e1b9'
  if(portrait){c.font='18px sans-serif';c.fillText('COGNITIO · LIBRARY',w/2,78);c.font='35px "Noto Sans Armenian",sans-serif';const words=title.split(' ');let line='',lines:string[]=[];for(const word of words){if(c.measureText(line+' '+word).width>w-70){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);lines.forEach((text,i)=>c.fillText(text,w/2,250+i*55));c.font='21px "Noto Sans Armenian",sans-serif';c.fillText(author,w/2,560,w-65);c.font='55px serif';c.fillText('✦',w/2,640)}else{
   c.font='600 76px "Noto Sans Armenian",sans-serif'
   c.textBaseline='middle'
   const split=title.indexOf(' և ')
   if(split>0&&c.measureText(title).width>w-90){
    c.font='600 62px "Noto Sans Armenian",sans-serif'
    c.fillText(title.slice(0,split+2),w/2,h/2-33,w-90)
    c.fillText(title.slice(split+3),w/2,h/2+33,w-90)
   }else c.fillText(title,w/2,h/2,w-90)
  }
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t
 }
 const roomTopics=libraryTopics.filter(topic=>!excluded.has(topic.shelf))
 const lecternBays=new Set<number>()
 for(const topic of roomTopics){
  const angle=shelfAngle(topic.shelf),rot=-angle-Math.PI/2
  const material=new T.MeshBasicMaterial({map:titleTexture(topic.title,'','#102033'),toneMapped:false});materials.push(material)
  const {width,center}=shelfSection(topic.shelf,showBiography)
  const sign=new T.Mesh(new T.PlaneGeometry(width===10.8?8.5:width-.25,1.15),material);sign.position.set(Math.cos(angle)*17.05+Math.cos(rot)*center,10.45,Math.sin(angle)*17.05-Math.sin(rot)*center);sign.rotation.y=rot;sign.name=topic.title;scene.add(sign)
  const bay=Math.round((angle+Math.PI/2)/(Math.PI/4))
  if(!lecternBays.has(bay)){
   lecternBays.add(bay)
   const lectern=shelfPoint(topic.shelf,13.7);box(2.1,.15,1.2,wood,lectern.x,1.1,lectern.z,rot);box(.22,1,.22,gold,lectern.x,.5,lectern.z)
  }
 }
 // The full-height door replaces the science shelves.
 function doorPart(parent:T.Group,w:number,h:number,d:number,material:T.Material,x:number,y:number,z:number){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 function mergeFurnitureParts(parent:T.Group,parts:T.Mesh[]){
  const groups=new Map<T.Material,T.Mesh[]>()
  for(const mesh of parts){
   const material=mesh.material as T.Material
   const siblings=groups.get(material)??[]
   siblings.push(mesh)
   groups.set(material,siblings)
  }
  for(const [material,meshes] of groups){
   if(meshes.length<2)continue
   const merged=mergeGeometries(meshes.map(mesh=>{
    mesh.updateMatrix()
    return mesh.geometry.applyMatrix4(mesh.matrix)
   }))
   parent.remove(...meshes)
   meshes.forEach(mesh=>mesh.geometry.dispose())
   if(merged)parent.add(new T.Mesh(merged,material))
  }
 }
 const portal=new T.MeshBasicMaterial({visible:false});materials.push(portal)
 const secretDoors=secretShelves.filter(topic=>topic.id==='science').map(topic=>{
  const {rot}=shelfSection(topic.shelf)
  const {width,height,radius}=secretDoorPlacement
  const point=shelfSectionPoint(topic.shelf,radius)
  const doorway=new T.Group()
  doorway.position.set(point.x,0,point.z)
  doorway.rotation.y=rot
  scene.add(doorway)
  // Match the full frame, including the projecting handle seen at an angle.
  const target=doorPart(doorway,width,height,.9,portal,0,height/2,.27)
  const doorwayLight=new T.Group()
  doorwayLight.visible=false
  doorway.add(doorwayLight)
  const white=new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false,fog:false})
  const brightOpening=new T.Mesh(new T.PlaneGeometry(width-.44,height-.36),white)
  brightOpening.position.set(0,height/2-.02,-.17)
  doorwayLight.add(brightOpening)
  const spillMaterial=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
   vertexShader:`varying vec2 surfaceUv;
    void main(){surfaceUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`varying vec2 surfaceUv;
    void main(){
     float sides=1.0-smoothstep(.24,.5,abs(surfaceUv.x-.5));
     float distanceFalloff=pow(smoothstep(0.0,1.0,surfaceUv.y),1.42);
     gl_FragColor=vec4(1.0,1.0,1.0,sides*distanceFalloff*.79);
    }`,
  })
  const spillDistance=5.8
  const spill=new T.Mesh(new T.PlaneGeometry(width+1.12,spillDistance),spillMaterial)
  spill.rotation.x=-Math.PI/2
  spill.position.set(0,.023,spillDistance/2-.01)
  doorwayLight.add(spill)
  const chamber=new T.Group()
  doorway.add(chamber)
  const archiveShell=new T.Group()
  archiveShell.visible=false
  chamber.add(archiveShell)
  const chamberWall=mat('#d7bd92')
  doorPart(archiveShell,8,.24,11,stone,0,-.111,-5.6)
  doorPart(archiveShell,8,.25,11,plaster,0,height,-5.6)
  for(const side of [-1,1]){
   doorPart(archiveShell,.28,height,11,chamberWall,side*4,height/2,-5.6)
   doorPart(archiveShell,1.35,height,.24,chamberWall,side*3.34,height/2,-.2)
   doorPart(archiveShell,2.78,height,.28,chamberWall,side*2.61,height/2,-11)
   for(const depth of [-3.4,-6.5,-9.55]){
    doorPart(archiveShell,.25,5.8,.33,wood,side*3.78,2.9,depth)
    doorPart(archiveShell,.19,.12,.39,gold,side*3.68,.15,depth)
    doorPart(archiveShell,.19,.12,.39,gold,side*3.68,5.72,depth)
   }
   doorPart(archiveShell,.19,.12,10.5,gold,side*3.79,5.78,-5.55)
  }
  doorPart(archiveShell,2.44,height-5.45,.28,chamberWall,0,(height+5.45)/2,-11)
  mergeFurnitureParts(archiveShell,archiveShell.children as T.Mesh[])
  for(const x of [-width/2+.16,width/2-.16])doorPart(doorway,.32,height,.43,gold,x,height/2,.17)
  doorPart(doorway,width,.34,.45,gold,0,height-.17,.17)
  doorPart(doorway,width,.16,.72,stone,0,.08,.32)
  const leaf=width-.64,leafHeight=height-.49
  const face=texture((ctx,size)=>{
   // Fit the engraving to the resized door surface.
   ctx.scale(size/leaf,size/9.26)
   const w=leaf,h=9.26,cx=w/2,cy=h*.38
   const surface=ctx.createLinearGradient(0,0,w,h)
   surface.addColorStop(0,'#263128');surface.addColorStop(.5,'#131b17');surface.addColorStop(1,'#2d211b')
   ctx.fillStyle=surface;ctx.fillRect(0,0,w,h)
   for(let i=1;i<95;i++){
    const x=i/95*w
    ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+.05,h*.33,x-.07,h*.76,x+.02,h)
    ctx.lineWidth=.013;ctx.strokeStyle=i%3?'#d0a46a18':'#00000070';ctx.stroke()
   }
   const brass='#b58b50',shadow='#0d110e',light='#efca8a'
   function ring(x:number,y:number,r:number,color:string,lineWidth:number){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke()
   }
   function path(points:number[][],color:string,lineWidth:number){
    ctx.beginPath()
    for(const [index,[x,y]] of points.entries()){if(index)ctx.lineTo(x!,y!);else ctx.moveTo(x!,y!)}
    ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke()
   }
   function star(x:number,y:number,r:number){
    ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.24,y-r*.24);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.24,y+r*.24)
    ctx.lineTo(x,y+r);ctx.lineTo(x-r*.24,y+r*.24);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.24,y-r*.24)
    ctx.closePath();ctx.fillStyle=light;ctx.fill()
   }
   // Carved arch set within a rectangular shelf-sized frame.
   for(const [margin,color] of [[.22,shadow],[.27,brass],[.34,'#71553a']] as const){
    ctx.beginPath();ctx.moveTo(margin,h-.3);ctx.lineTo(margin,2.12)
    ctx.quadraticCurveTo(margin,.45,cx,.29+margin);ctx.quadraticCurveTo(w-margin,.45,w-margin,2.12)
    ctx.lineTo(w-margin,h-.3);ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=.027;ctx.stroke()
   }
   ring(cx,cy,1.27,brass,.024);ring(cx,cy,1.15,'#94734c',.013);ring(cx,cy,.82,brass,.022)
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16,c=Math.cos(a),s=Math.sin(a),r=i%4===0?.99:1.09
    path([[cx+c*r,cy+s*r],[cx+c*1.16,cy+s*1.16]],i%4===0?light:brass,.014)
   }
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    star(cx+Math.cos(a)*.59,cy+Math.sin(a)*.59,i%2===0?.105:.059)
   }
   star(cx,cy,.34)
   for(const chain of [
    [[.63,1.82],[1.03,2.41],[.68,3.06],[.91,3.63]],
    [[w-.8,1.65],[w-1.13,2.3],[w-.68,2.71],[w-.9,3.09]],
    [[.67,5.37],[1.08,5.92],[.72,6.49],[1.23,7.03]],
    [[w-.72,5.16],[w-1.02,5.55],[w-.75,6.06],[w-1.16,6.54]],
   ]){
    path(chain,'#ba98636b',.014)
    for(const [x,y] of chain)star(x!,y!,.049)
   }
   path([[cx,5.21],[cx,7.88]],brass,.018)
   for(const y of [5.58,6.25,6.92,7.59]){
    ctx.beginPath();ctx.arc(cx,y,.29,0,Math.PI*2);ctx.fillStyle='#694627';ctx.fill()
    ring(cx,y,.29,light,.019);ring(cx,y,.24,'#26241b',.023)
    ctx.beginPath();ctx.arc(cx,y-.057,.069,0,Math.PI*2)
    ctx.moveTo(cx-.036,y-.012);ctx.lineTo(cx-.066,y+.12);ctx.lineTo(cx+.066,y+.12);ctx.lineTo(cx+.036,y-.012);ctx.closePath()
    ctx.fillStyle='#090c09';ctx.fill()
   }
   // Secondary engravings fill the wider surface without crowding the locks.
   for(const side of [-1,1]){
    const x=cx+side*w*.25
    for(const y of [3.7,6.65]){
     ring(x,y,.54,'#9f784c',.019)
     ring(x,y,.41,'#684d34',.013)
     star(x,y,.15)
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      star(x+Math.cos(a)*.45,y+Math.sin(a)*.45,.033)
     }
    }
   }
   star(cx,8.15,.13)
  },mobile?512:768)
  const carvedWood=mat('#eee4d3',.12,.72)
  carvedWood.map=face
  carvedWood.emissiveMap=face
  carvedWood.emissive.set('#82745e')
  carvedWood.emissiveIntensity=.24
  const hinge=new T.Group()
  hinge.position.set(-width/2+.32,.15,.24)
  doorway.add(hinge)
  doorPart(hinge,leaf-.03,leafHeight,.2,wood,leaf/2,leafHeight/2,0)
  const decoratedFace=new T.Mesh(new T.PlaneGeometry(leaf-.035,leafHeight-.02),carvedWood)
  decoratedFace.position.set(leaf/2,leafHeight/2,.107)
  hinge.add(decoratedFace)
  doorPart(hinge,.24,.65,.15,gold,leaf-.37,2.85,.27)
  doorPart(hinge,.26,.13,.22,gold,leaf-.45,2.93,.36)
  // Keep each material on the movable leaf to a single draw.
  mergeFurnitureParts(hinge,hinge.children as T.Mesh[])
  const hinges=[{hinge,openAngle:-1.27}]
  return {shelf:topic.shelf,target,hinges,chamber,archiveShell,doorwayLight}
 })
 // Central circular desk, radial reading tables, brass lamps and chairs.
 cylinder(2.2,.92,wood,0,.46,0);cylinder(2.35,.12,gold,0,.96,0)
 const bulbMat=new T.MeshBasicMaterial({color:'#ffe9b2'});materials.push(bulbMat)
 const fragmentShape=new T.Shape()
 fragmentShape.moveTo(.035,.042)
 fragmentShape.bezierCurveTo(.083,.15,.25,.145,.25,0)
 fragmentShape.bezierCurveTo(.25,-.14,.083,-.145,.035,-.042)
 fragmentShape.lineTo(-.06,-.042)
 fragmentShape.lineTo(-.06,-.091)
 fragmentShape.lineTo(-.115,-.091)
 fragmentShape.lineTo(-.115,-.042)
 fragmentShape.lineTo(-.16,-.042)
 fragmentShape.lineTo(-.16,-.078)
 fragmentShape.lineTo(-.218,-.078)
 fragmentShape.lineTo(-.218,-.042)
 fragmentShape.lineTo(-.25,-.027)
 fragmentShape.lineTo(-.225,.004)
 fragmentShape.lineTo(-.25,.042)
 fragmentShape.closePath()
 const bowOpening=new T.Path()
 bowOpening.absarc(.14,0,.059,0,Math.PI*2,true)
 fragmentShape.holes.push(bowOpening)
 const fragmentGeometry=new T.ExtrudeGeometry(fragmentShape,{depth:.034,curveSegments:6,bevelSize:.007,bevelThickness:.007,bevelSegments:1})
 fragmentGeometry.translate(0,0,-.017)
 const keyFragment=new T.Mesh(fragmentGeometry,mat('#d9ae62',.48,.38))
 keyFragment.scale.setScalar(.55)
 keyFragment.visible=false
 scene.add(keyFragment)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+Math.PI/8,x=Math.cos(a)*8,z=Math.sin(a)*8,rot=-a
  box(2.6,.15,1.25,wood,x,.95,z,rot)
  for(const side of [-1,1]){const tx=x+Math.cos(rot)*side;const tz=z-Math.sin(rot)*side;box(.12,.9,.12,gold,tx,.45,tz,rot)}
  cylinder(.035,.65,gold,x,1.32,z)
  add(new T.SphereGeometry(.3,12,8,0,Math.PI*2,0,Math.PI/2),mat('#486758',.3,.4),x,1.65,z)
  add(new T.SphereGeometry(.11,8,6),bulbMat,x,1.62,z)
  const cx=Math.cos(a)*9.4,cz=Math.sin(a)*9.4;box(.85,.14,.85,velvet,cx,.55,cz,rot);box(.85,.95,.12,wood,cx,1,cz,rot)
  colliders.push({x,z,r:1.5},{x:cx,z:cz,r:.65});contactShadow(x,z,3.7,2.6);contactShadow(cx,cz,1.5,1.5)
 }
 // Merge static geometry by material to keep mobile draw calls low.
 for(const [material,geometries] of batches){
  const merged=mergeGeometries(geometries)
  if(merged){
   const mesh=new T.Mesh(merged,material)
   scene.add(mesh)
  }
  geometries.forEach(g=>g.dispose())
 }
 const ambient=new T.HemisphereLight('#eaf0f4','#9a8872',1.6);scene.add(ambient)
 const sun=new T.DirectionalLight('#fff1dc',2.6);sun.position.set(-8,19,4);scene.add(sun)
 const fill=new T.DirectionalLight('#d4e4f1',.65);fill.position.set(10,11,-10);scene.add(fill)
 for(const [x,z] of [[0,0],[-10,-8],[10,8]]){const light=new T.PointLight('#ffe3ba',mobile?60:80,30,2);light.position.set(x!,8,z!);scene.add(light)}
 function markFinished(id:string,value:boolean){setSpineFinished.get(id)?.(value)}
 return {covers,selectable,stackMeshes,colliders,textures,materials,secretDoors,keyFragment,markFinished}
}
