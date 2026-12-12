import type {Sample} from '../types'
let dbPromise:Promise<IDBDatabase>|undefined
function db(){
 return dbPromise??=new Promise((resolve,reject)=>{const request=indexedDB.open('alnet-synthetic-images',1);request.onupgradeneeded=()=>request.result.createObjectStore('images');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)}).catch(e=>{dbPromise=undefined;throw e}) as Promise<IDBDatabase>
}
async function transaction<T>(mode:IDBTransactionMode,operation:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
 const connection=await db();return new Promise((resolve,reject)=>{const tx=connection.transaction('images',mode);const request=operation(tx.objectStore('images'));tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error||request.error)})
}
export const imageStore={put:(id:string,blob:Blob)=>transaction('readwrite',s=>s.put(blob,id)),get:(id:string)=>transaction<Blob|undefined>('readonly',s=>s.get(id)),remove:(id:string)=>transaction('readwrite',s=>s.delete(id)),clear:()=>transaction('readwrite',s=>s.clear())}
const generated=new Map<number,string>()
function illustration(seed:number){
 const cached=generated.get(seed);if(cached)return cached
 const canvas=document.createElement('canvas');canvas.width=canvas.height=768
 const ctx=canvas.getContext('2d')!;let state=seed*371
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 ctx.fillStyle='#efdfdc';ctx.fillRect(0,0,768,768)
 for(let i=0;i<125;i++){
  const x=rand()*800-16,y=rand()*800-16,r=17+rand()*28
  ctx.save();ctx.translate(x,y);ctx.rotate(rand()*6);ctx.scale(1,0.75+rand()*.25)
  const g=ctx.createRadialGradient(0,0,1,0,0,r);g.addColorStop(0,'#f8e5df');g.addColorStop(.4,'#f1d8d6');g.addColorStop(.72,'#cf9fae');g.addColorStop(.9,'#be8c9f');g.addColorStop(1,'#ca9caf00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.restore()
 }
 for(const [x,y,r] of [[355,386,94],[631,136,62],[141,618,56]]){
  const g=ctx.createRadialGradient(x-r/5,y-r/5,5,x,y,r);g.addColorStop(0,'#6e4295');g.addColorStop(.67,'#8663ae');g.addColorStop(.82,'#b297c5');g.addColorStop(1,'#d1b3cd00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  for(let i=0;i<620;i++){const angle=rand()*6.28,dist=Math.sqrt(rand())*r*.72;ctx.fillStyle=rand()>.5?'#49276855':'#c59ed966';ctx.fillRect(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist,2+rand()*5,2+rand()*5)}
 }
 const png=canvas.toDataURL('image/jpeg',.88);generated.set(seed,png);return png
}
export async function sampleSource(s:Sample){if(s.demo)return illustration(s.demo);const blob=await imageStore.get(s.id);return blob?URL.createObjectURL(blob):''}
export async function jpeg(src:string){
 const img=new Image();img.src=src;await img.decode();const c=document.createElement('canvas');const scale=Math.min(1,480/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;const ctx=c.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)
}
