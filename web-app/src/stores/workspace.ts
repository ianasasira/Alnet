import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import {seed} from '../mocks/data'
import type {Session, Workspace} from '../types'
import {uid} from '../utils'
interface Store { session:Session|null; orgs:Record<string,Workspace>; dark:boolean; compact:boolean; setSession:(session:Session|null)=>void; update:(fn:(w:Workspace)=>Workspace,event?:string,target?:string)=>void; switchOrg:(id:string)=>void; addOrg:(name:string, member?:Session)=>string; theme:(dark:boolean)=>void; collapse:()=>void; read:(id?:string)=>void; reset:()=>void }
const baseline=()=>({demo:seed()})
export const useStore=create<Store>()(persist((set,get)=>({
 session:null,orgs:baseline(),dark:false,compact:false,
 setSession:session=>set({session}),
 update:(fn,event,target)=>set(s=>{const key=s.session?.orgId;if(!key||!s.orgs[key])return s;const w=fn(s.orgs[key]);return {orgs:{...s.orgs,[key]:event?{...w,activity:[{id:uid('EV'),title:event,date:new Date().toISOString(),read:!w.facility.notifications,target},...w.activity]}:w}}}),
 switchOrg:id=>{const {session,orgs}=get();if(session&&orgs[id]&&(id==='demo'||orgs[id].members.some(m=>m.email===session.email&&m.active))){const member=orgs[id].members.find(m=>m.email===session.email);set({session:{...session,orgId:id,role:id==='demo'?'Organization Administrator':member!.role},dark:orgs[id].facility.theme==='dark'})}},
 addOrg:(name,member)=>{const id=uid('ORG');const w=seed(id,name,false);if(member)w.members=[{id:uid('MB'),name:member.name,email:member.email,role:member.role,active:true}];set(s=>({orgs:{...s.orgs,[id]:w}}));return id},
 theme:dark=>set({dark}),collapse:()=>set(s=>({compact:!s.compact})),
 read:id=>get().update(w=>({...w,activity:w.activity.map(a=>!id||a.id===id?{...a,read:true}:a)})),
 reset:()=>set({orgs:baseline(),session:null,dark:false,compact:false})
 }),{name:'alnet-demo-v1'}))
export const useWorkspace=()=>useStore(s=>s.orgs[s.session?.orgId||'demo']||s.orgs.demo)
