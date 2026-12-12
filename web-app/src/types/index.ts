export const roles = ['Organization Administrator','Laboratory Technician','Pathologist','Hematologist','Researcher'] as const
export type Role = typeof roles[number]
export type Review = 'Not submitted' | 'Pending review' | 'Reviewed' | 'Additional samples requested' | 'Investigation requested'
export interface Patient {id:string; firstName:string; lastName:string; dob:string; gender:string; phone:string; email:string; address:string; clinician:string; facility:string; notes:string; created:string; archived?:boolean}
export interface Sample {id:string; name:string; width:number; height:number; size:number; demo?:number}
export interface Screening {id:string; patientId:string; samples:Sample[]; scores:number[]; created:string; author:string; review:Review; reviews:ReviewEntry[]; model:string; simulated:true}
export interface ReviewEntry {status:Review; note:string; author:string; date:string}
export interface Report {id:string; screeningId:string; created:string; archived?:boolean}
export interface Member {id:string; name:string; email:string; role:Role; active:boolean}
export interface Facility {id:string; name:string; address:string; country:string; phone:string; email:string; website:string; footer:string; timezone:string; logo:string; notifications:boolean; theme:'light'|'dark'}
export interface Activity {id:string; title:string; date:string; read:boolean; target?:string}
export type Plan = 'Starter'|'Professional'|'Enterprise'
export interface BillingChange {plan:Plan; annual:boolean; date:string}
export interface Workspace {facility:Facility; patients:Patient[]; screenings:Screening[]; reports:Report[]; members:Member[]; activity:Activity[]; billing:BillingChange[]}
export interface Session {name:string; email:string; role:Role; orgId:string; stage:'verify'|'setup'|'onboarding'|'ready'}
