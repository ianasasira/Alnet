import type {Patient, Screening} from '../types'
export const disclaimer = 'Demonstration — not for clinical use. Screening results are synthetic and cannot establish or exclude AML. Demonstration reviews do not represent a medical diagnosis.'
export const resultLabel = (score:number) => score >= 0.15 ? 'AML flagged' : 'Non-AML'
export const score = (s:Screening) => Math.max(0,...s.scores)
export const pct = (s:number) => (s*100).toFixed(1)+'%'
export const uid = (prefix:string) => prefix+'-'+crypto.randomUUID().slice(0,8).toUpperCase()
export const person = (p?:Patient) => p ? p.firstName+' '+p.lastName : 'Unknown patient'
export const date = (value:string, time=false, zone?:string) => new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',...(time?{timeStyle:'short'}:{}),timeZone:zone}).format(new Date(value))
export function age(dob:string) {const now=new Date(), birth=new Date(dob+'T00:00:00');return now.getFullYear()-birth.getFullYear()-Number(now.getMonth()<birth.getMonth() || now.getMonth()===birth.getMonth() && now.getDate()<birth.getDate())}
export function csv(filename:string, rows:(string|number)[][]) {
 const content=rows.map(row=>row.map(value=>{const str=String(value);return '"'+(/^[=+@\-\t\r]/.test(str)?"'":"")+str.replaceAll('"','""')+'"'}).join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
