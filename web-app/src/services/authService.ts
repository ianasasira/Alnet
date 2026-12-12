import {useStore} from '../stores/workspace'
import type {Role,Session} from '../types'
const demo:Session={name:'Alex Morgan',email:'alex@example.test',role:'Organization Administrator',orgId:'demo',stage:'ready'}
export const authService={
 async demo(){useStore.getState().setSession(demo)},
 async signIn(email:string){const store=useStore.getState();const w=Object.values(store.orgs).find(w=>w.facility.id!=='demo'&&w.members.some(m=>m.email===email&&m.active));const m=w?.members.find(m=>m.email===email);store.setSession(w&&m?{name:m.name,email,role:m.role,orgId:w.facility.id,stage:'ready'}:{...demo,email,name:email===demo.email?demo.name:'Demo Operator'})},
 async register(name:string,email:string,role:Role,facility:string,country:string){const store=useStore.getState();const s:Session={name,email,role,orgId:'',stage:'verify'};s.orgId=store.addOrg(facility,s);store.setSession(s);store.update(w=>({...w,facility:{...w.facility,country}}))},
 async stage(stage:Session['stage']){const store=useStore.getState();if(store.session)store.setSession({...store.session,stage})},
 async signOut(){useStore.getState().setSession(null)}
}
