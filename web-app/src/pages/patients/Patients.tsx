import {zodResolver} from '@hookform/resolvers/zod'
import {Microscope,Plus} from 'lucide-react'
import {useState} from 'react'
import {useForm} from 'react-hook-form'
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {toast} from 'sonner'
import {z} from 'zod'
import {ActionLink,Badge,Confirm,DataTable,Empty,Head,InputSearch,Modal,Result,SelectFilter} from '../../components/ui'
import {patientService} from '../../services/patientService'
import {useWorkspace} from '../../stores/workspace'
import type {Patient} from '../../types'
import {age,date,person,resultLabel,score} from '../../utils'
const genders=['Female','Male','Other','Prefer not to say']
const schema=z.object({firstName:z.string().trim().min(1,'Enter a first name'),lastName:z.string().trim().min(1,'Enter a last name'),dob:z.string().refine(s=>s.length===10&&s>='1900-01-01'&&s<=new Date().toISOString().slice(0,10),'Enter a valid birth date'),gender:z.string().min(1,'Select a gender'),phone:z.string(),email:z.string().email('Enter a valid email').or(z.literal('')),address:z.string(),clinician:z.string(),facility:z.string().trim().min(1,'Enter a facility'),notes:z.string()})
type Fields=z.infer<typeof schema>
const fields=[['firstName','First name','text'],['lastName','Last name','text'],['dob','Date of birth','date'],['gender','Gender','select'],['phone','Contact number','tel'],['email','Email (optional)','email'],['address','Address','text'],['clinician','Referring clinician','text'],['facility','Facility','text'],['notes','Additional notes','textarea']] as const
export function PatientForm({existing,close,done}:{existing?:Patient;close:()=>void;done:(p:Patient)=>void}){
 const w=useWorkspace(),{register,handleSubmit,formState:{errors,isSubmitting}}=useForm<Fields>({resolver:zodResolver(schema),defaultValues:existing||{firstName:'',lastName:'',dob:'',gender:'',phone:'',email:'',address:'',clinician:'',facility:w.facility.name,notes:''}})
 return <Modal title={existing?'Edit patient':'Register patient'} close={close}><p>Use fictional patient details in this demonstration.</p><form noValidate onSubmit={handleSubmit(async data=>{const p=await patientService.save(data,existing);toast.success(existing?'Patient updated':'Patient registered');done(p)})}><div className="form-grid">{fields.map(([key,label,type])=><label key={key}>{label}{type==='select'?<select aria-label={label} {...register(key)}><option value="">Select gender</option>{genders.map(g=><option key={g}>{g}</option>)}</select>:type==='textarea'?<textarea {...register(key)}/>:<input type={type} {...register(key)}/ >}{errors[key]&&<small className="error">{errors[key]?.message}</small>}</label>)}</div><div className="row end"><button type="button" onClick={close}>Cancel</button><button className="primary" disabled={isSubmitting}>{existing?'Save changes':'Register patient'}</button></div></form></Modal>
}
export default function Patients(){
 const w=useWorkspace(),navigate=useNavigate(),[params,setParams]=useSearchParams(),[q,setQ]=useState(''),[gender,setGender]=useState(''),[band,setBand]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[archived,setArchived]=useState(false)
 const rows=w.patients.filter(p=>!!p.archived===archived&&(!gender||p.gender===gender)&&(!from||p.created.slice(0,10)>=from)&&(!to||p.created.slice(0,10)<=to)&&(!band||(band==='Under 18'?age(p.dob)<18:band==='18–64'?age(p.dob)>=18&&age(p.dob)<65:age(p.dob)>=65))&&(person(p)+' '+p.id).toLowerCase().includes(q.toLowerCase()))
 return <><Head title="Patient Register" description="Manage demonstration patient records and start new screening sessions."><button className="primary" onClick={()=>setParams({new:'1'})}><Plus size={17}/> Register Patient</button></Head>
 <DataTable rows={rows} tools={<><InputSearch value={q} onChange={setQ} placeholder="Search patient name or ID…"/><SelectFilter label="All genders" value={gender} options={genders} onChange={setGender}/><SelectFilter label="All ages" value={band} options={['Under 18','18–64','65+']} onChange={setBand}/><label className="inline-label">From <input aria-label="Registration from" type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label className="inline-label">To <input aria-label="Registration to" type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><label className="check"><input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/> Archived</label></>} columns={[
 {label:'Patient',key:person,show:p=><Link className="table-link" to={p.id}>{person(p)}<small>{p.id}</small></Link>},{label:'Age',key:p=>age(p.dob),show:p=>age(p.dob)},{label:'Gender',key:p=>p.gender,show:p=>p.gender},{label:'Registered',key:p=>p.created,show:p=>date(p.created)},{label:'Facility',key:p=>p.facility,show:p=>p.facility},{label:'Actions',show:p=>p.archived?<Link to={p.id}>View profile</Link>:<ActionLink to={'/app/assistant?patient='+p.id}><Microscope size={15}/> Screen</ActionLink>}
 ]}/>{params.has('new')&&<PatientForm close={()=>setParams({})} done={p=>navigate('/app/patients/'+p.id)}/>}</>
}
export function PatientProfile(){
 const w=useWorkspace(),{id}=useParams(),[modal,setModal]=useState(''),p=w.patients.find(x=>x.id===id)
 if(!p)return <Empty title="Patient unavailable" text="Open a patient from the register."/>
 const screenings=w.screenings.filter(s=>s.patientId===id), reports=w.reports.filter(r=>!r.archived&&screenings.some(s=>s.id===r.screeningId))
 const timeline=[{id:p.id,title:'Patient registered',date:p.created},...screenings.map(s=>({id:s.id,title:'Screening saved / '+s.id,date:s.created})),...screenings.flatMap(s=>s.reviews.map((r,i)=>({id:s.id+i,title:r.status+' / '+s.id,date:r.date}))),...reports.map(r=>({id:r.id,title:'Report generated / '+r.id,date:r.created}))].sort((a,b)=>b.date.localeCompare(a.date))
 return <><Head title={person(p)} description={p.id+' / Demonstration patient'}>{!p.archived&&<><button onClick={()=>setModal('edit')}>Edit patient</button><ActionLink to={'/app/assistant?patient='+p.id} primary><Microscope size={17}/> New Screening</ActionLink></>}</Head>
 <div className="dashboard-grid"><section className="panel padded"><div className="row spread"><h2>Patient information</h2><Badge>{p.archived?'Archived':'Active'}</Badge></div><dl className="details">{fields.slice(2).map(([key,label])=><div key={key}><dt>{label}</dt><dd>{key==='dob'?date(p.dob+'T12:00:00')+' / '+age(p.dob)+' years':p[key]||'—'}</dd></div>)}</dl>{!p.archived&&<button className="danger-outline" onClick={()=>setModal('archive')}>Archive patient</button>}</section>
 <section className="panel padded"><h2>Activity timeline</h2>{timeline.map(e=><div className="record-row" key={e.id}><span><strong>{e.title}</strong><small>{date(e.date,true,w.facility.timezone)}</small></span></div>)}</section>
 <section className="panel padded"><h2>Screening history</h2>{screenings.length?screenings.map(s=><Link className="record-row" key={s.id} to={'/app/history/'+s.id}><span><strong>{s.id}</strong><small>{resultLabel(score(s))} / Simulated</small></span><Result label={s.review}/></Link>):<Empty title="No screening sessions" text="Start a new screening for this patient."/>}</section>
 <section className="panel padded"><h2>Associated reports</h2>{reports.length?reports.map(r=><Link key={r.id} className="record-row" to={'/app/reports/'+r.id}>{r.id}<small>{date(r.created)}</small></Link>):<Empty title="No reports yet" text="Generate a report from a saved screening."/>}</section></div>
 {modal==='edit'&&<PatientForm existing={p} close={()=>setModal('')} done={()=>setModal('')}/>}
 {modal==='archive'&&<Confirm title="Archive patient?" close={()=>setModal('')} run={async()=>{await patientService.archive(p);toast.success('Patient archived')}}>The patient will move out of the active register. Existing screenings and reports remain available.</Confirm>}</>
}
