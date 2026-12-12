import {useEffect,useState} from 'react'
import {sampleSource} from '../services/images'
import type {Sample} from '../types'
export function useSample(sample?:Sample){
 const [state,setState]=useState<{id:string;src:string;loaded:boolean}>()
 useEffect(()=>{if(!sample)return;let active=true,url='';sampleSource(sample).then(src=>{url=src;if(active)setState({id:sample.id,src,loaded:true});else if(src.startsWith('blob:'))URL.revokeObjectURL(src)}).catch(()=>{if(active)setState({id:sample.id,src:'',loaded:true})});return()=>{active=false;if(url.startsWith('blob:'))URL.revokeObjectURL(url)}},[sample])
 return state&&state.id===sample?.id?state:{src:'',loaded:false}
}
