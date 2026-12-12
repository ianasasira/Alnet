import {useStore} from '../stores/workspace'
import type {Patient} from '../types'
import {person,uid} from '../utils'
export const patientService={
 async save(fields:Omit<Patient,'id'|'created'>, existing?:Patient){
 const p={...existing,...fields,id:existing?.id||uid('PT'),created:existing?.created||new Date().toISOString()}
 useStore.getState().update(w=>({...w,patients:existing?w.patients.map(row=>row.id===p.id?p:row):[p,...w.patients]}),person(p)+(existing?' updated':' registered'),'/app/patients/'+p.id);return p
 },
 async archive(p:Patient){useStore.getState().update(w=>({...w,patients:w.patients.map(row=>row.id===p.id?{...row,archived:true}:row)}),person(p)+' archived')}
}
