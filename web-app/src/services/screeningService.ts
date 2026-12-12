import type {Review, Sample, Screening} from '../types'
import {useStore} from '../stores/workspace'
import {MAX_BYTES} from '../mocks/data'
import {uid} from '../utils'
import {imageStore} from './images'
export const phases=['Preparing samples','Preprocessing images','Running ALNet model','Preparing screening results']
export const screeningService={
 async upload(file:File){
 if(!file.type.startsWith('image/')||file.type==='image/svg+xml'||file.size>MAX_BYTES||!file.size)throw new Error(file.name+' must be a supported raster image under 12 MB.')
 const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const sample:Sample={id:uid('IMG'),name:file.name,width:img.naturalWidth,height:img.naturalHeight,size:file.size};await imageStore.put(sample.id,file);return sample}finally{URL.revokeObjectURL(url)}
 },
 async analyse(id:string,patientId:string,samples:Sample[],onPhase:(index:number)=>void,signal:AbortSignal,scenario:"flagged"|"non-aml"="flagged"):Promise<Screening>{
 for(let i=0;i<phases.length;i++){if(signal.aborted)throw new DOMException('Cancelled','AbortError');onPhase(i);await new Promise(resolve=>setTimeout(resolve,480))}
 if(signal.aborted)throw new DOMException('Cancelled','AbortError')
 const fixture=scenario==="flagged"?[.842,.073,.114,.356]:[.073,.114,.052,.089]
 const scores=samples.map((_,i)=>fixture[i%fixture.length])
 return {id,patientId,samples,scores,created:new Date().toISOString(),author:useStore.getState().session?.name||'Demo Operator',review:'Not submitted',reviews:[],model:'ALNet research / demo',simulated:true}
 },
 async save(s:Screening){useStore.getState().update(w=>w.screenings.some(x=>x.id===s.id)?w:{...w,screenings:[s,...w.screenings]},'Screening '+s.id+' saved','/app/history/'+s.id)},
 async review(id:string,status:Review,note=''){const store=useStore.getState();store.update(w=>({...w,screenings:w.screenings.map(s=>s.id===id?{...s,review:status,reviews:[{status,note,author:store.session?.name||'Demo Operator',date:new Date().toISOString()},...s.reviews]}:s)}),id+' · '+status,'/app/history/'+id)}
}
