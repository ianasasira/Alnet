import type {Facility, Plan, Sample, Screening, Workspace} from '../types'
export const REPO='https://github.com/ianasasira/BIRYOMUMEISHO_JOSHUA_AML_ALNet_CAPSTONE_PROJECT'
export const MAX_IMAGES=8, MAX_BYTES=12*1024*1024
export const metrics=[['AUC-ROC','0.9675'],['Sensitivity','50%'],['Specificity','98.55%'],['F1-score','0.3846'],['Parameters','27,393'],['Model size','385 KB'],['Input dimensions','224 × 224 × 3']]
export const plans: {name:Plan; description:string; monthly:number|null; annual:number|null; allowance:number}[]=[
 {name:'Starter',description:'For individual professionals and small laboratories.',monthly:49,annual:490,allowance:100},
 {name:'Professional',description:'For established laboratories and healthcare teams.',monthly:149,annual:1490,allowance:500},
 {name:'Enterprise',description:'For hospitals with multiple users and integration needs.',monthly:null,annual:null,allowance:2000}
]
export const demoSamples:Sample[]=[1,2,3].map(n=>({id:'demo-'+n,name:'Synthetic smear '+n,width:768,height:768,size:0,demo:n}))
export const defaultFacility=(id:string,name:string):Facility=>({id,name,address:'',country:'',phone:'',email:'',website:'',footer:'',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,logo:'',notifications:true,theme:'light'})
const ago=(days:number,hour=10)=>{const d=new Date();d.setDate(d.getDate()-days);d.setHours(hour,20,0,0);return d.toISOString()}
export function seed(id='demo', name='Meridian Demo Laboratory', populated=true):Workspace {
 const facility=defaultFacility(id,name)
 const patients=populated?['Mara Linden','Jonah Vale','Iris Mercer','Theo Wren','Ada Rowan','Ellis Hart','Cora Ash','Finn Rivers','Nora Reed','Owen Birch','Rhea Winter','Kit Stone'].map((n,i)=>({id:'PT-'+(1042-i),firstName:n.split(' ')[0],lastName:n.split(' ')[1],dob:(1962+i*3)+'-06-12',gender:i%2?'Male':'Female',phone:'',email:'',address:'',clinician:'Dr. Avery Demo',facility:name,notes:'Synthetic demonstration record.',created:ago(i+1)})):[]
 const counts=[1,3,2,4,3,5,4]
 const screenings:Screening[]=populated?counts.flatMap((n,d)=>Array.from({length:n},(_,i)=>({id:'SC-'+(712-d*10-i),patientId:patients[(d+i)%patients.length].id,samples:[demoSamples[(i+d)%3]],scores:[(i+d)%4===0?0.84:0.08+(i%3)*0.02],created:ago(d,15-i),author:'Alex Morgan',review:(d===0&&i===0?'Pending review':(d+i)%3===0?'Reviewed':(d+i)%4===0?'Pending review':'Not submitted'),reviews:(d+i)%3===0&&d>0?[{status:'Reviewed',note:'Demonstration workflow completed.',author:'Dr. Casey Vale',date:ago(d,18)}]:[],model:'ALNet research / demo',simulated:true as const}))):[]
 const reports=screenings.filter((_,i)=>i%3===0).map((s,i)=>({id:'RP-'+(302-i),screeningId:s.id,created:s.created}))
 return {facility,patients,screenings,reports,members:populated?[{id:'member-admin',name:'Alex Morgan',email:'alex@example.test',role:'Organization Administrator',active:true},{id:'member-review',name:'Casey Vale',email:'casey@example.test',role:'Pathologist',active:true},{id:'member-tech',name:'Jamie Hart',email:'jamie@example.test',role:'Laboratory Technician',active:true}]:[],activity:populated?[{id:'event-1',title:'Screening SC-712 is ready for review',date:ago(0,15),read:false,target:'/app/review'},{id:'event-2',title:'Demonstration report RP-302 generated',date:ago(0,15),read:false,target:'/app/reports'},{id:'event-3',title:'Mara Linden registered',date:ago(1),read:true,target:'/app/patients/PT-1042'}]:[],billing:[{plan:'Starter',annual:false,date:ago(14)}]}
}
