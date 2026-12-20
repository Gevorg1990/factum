import {imageVariant} from '../imageSources'

// One queue per room. Navigation and nearby prefetch share the same requests.
// A room is ready to show as soon as one painting is on the wall. Other
// paintings keep loading independently, including after a failed request.
export function createRoomImages() {
  const tasks = new Map<number, Array<() => Promise<void>>>()
  const started = new Map<number, Promise<void>>()
  function add(room:number, load:()=>Promise<void>) {
    const list = tasks.get(room) ?? []
    list.push(load)
    tasks.set(room,list)
  }
  function load(room:number) {
    const existing = started.get(room)
    if (existing) return existing
    const list = tasks.get(room)
    const ready = list?.length
      ? Promise.any(list.map(run=>run())).catch(()=>{})
      : Promise.resolve()
    started.set(room,ready)
    tasks.delete(room)
    return ready
  }
  return {add,load,has:(room:number)=>started.has(room)}
}

// Keep the original for the loupe, detail view and a failed resize.
export async function wallImage<T>(url:string,mobile:boolean,load:(src:string)=>Promise<T>) {
  const sized = imageVariant(url,mobile ? 640 : 960)
  if (sized===url) return load(url)
  return load(sized).catch(()=>load(url))
}
