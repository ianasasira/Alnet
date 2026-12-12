import {Download} from 'lucide-react'
import {useState} from 'react'
import {Link,useParams} from 'react-router-dom'
import {toast} from 'sonner'
import {ImageViewer} from '../../components/forms/ImageViewer'
import {canReview} from '../../components/layout/Shell'
import {Badge,DataTable,Empty,Head,InputSearch,Result,SelectFilter} from '../../components/ui'
import {screeningService} from '../../services/screeningService'
import {useStore,useWorkspace} from '../../stores/workspace'
import type {Review,Screening} from '../../types'
import {csv,date,pct,person,resultLabel,score} from '../../utils'
import {ResultActions,ResultPanel} from './Results'
const statuses:Review[]=['Not submitted','Pending review','Reviewed','Additional samples requested','Investigation requested']
export default function History({queue=false}:{queue?:boolean}){
 const w=useWorkspace(),[q,setQ]=useState(''),[filter,setFilter]=useState(queue?'Pending review':''),[classification,setClassification]=useState('')
 const patient=(s:Screening)=>w.patients.find(p=>p.id===s.patientId)
 const items=w.screenings.filter(s=>(!queue||s.review!=='Not submitted')&&(!filter||s.review===filter)&&(!classification||resultLabel(score(s))===classification)&&(s.id+' '+s.patientId+' '+person(patient(s))).toLowerCase().includes(q.toLowerCase()))
 const download=()=>csv('alnet-screenings.csv',[['Session ID','Patient ID','Patient','Images','Simulated classification','Synthetic AML score','Date','Created by','Demo review status'],...items.map(s=>[s.id,s.patientId,person(patient(s)),s.samples.length,resultLabel(score(s)),pct(score(s)),s.created,s.author,s.review])])
 return <><Head title={queue?'Review Queue':'Screening History'} description={queue?'Open submitted cases and record a demonstration specialist review.':'Search saved screening sessions and inspect their simulated results.'}>{!queue&&<button onClick={download}><Download size={17}/> Export CSV</button>}</Head>
 <DataTable rows={items} tools={<><InputSearch value={q} onChange={setQ} placeholder="Search patient or session…"/><SelectFilter label={queue?'All submitted statuses':'All review statuses'} options={queue?statuses.slice(1):statuses} value={filter} onChange={setFilter}/><SelectFilter label="All classifications" options={['AML flagged','Non-AML']} value={classification} onChange={setClassification}/></>} columns={[
 {label:'Session ID',key:s=>s.id,show:s=><Link className="table-link" to={'/app/history/'+s.id}>{s.id}</Link>},{label:'Patient',key:s=>person(patient(s)),show:s=><Link className="table-link" to={'/app/patients/'+s.patientId}>{person(patient(s))}<small>{s.patientId}</small></Link>},{label:'Images',key:s=>s.samples.length,show:s=>s.samples.length},{label:'Simulated result',key:s=>resultLabel(score(s)),show:s=><Result label={resultLabel(score(s))}/>},{label:'AML score',key:score,show:s=>pct(score(s))},{label:'Date and time',key:s=>s.created,show:s=>date(s.created,true,w.facility.timezone)},{label:'Created by',key:s=>s.author,show:s=>s.author},{label:'Review status',key:s=>s.review,show:s=><Result label={s.review}/>},{label:'Actions',show:s=><Link to={'/app/history/'+s.id}>{queue?'Open case':'Open session'}</Link>}
 ]}/></>
}
export function ScreeningDetail(){
 const {id}=useParams(),w=useWorkspace(),role=useStore(x=>x.session?.role),s=w.screenings.find(x=>x.id===id),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
 if(!s)return <Empty title="Screening unavailable" text="Open a saved screening from Screening History."/>
 const reports=w.reports.filter(r=>r.screeningId===id&&!r.archived)
 const review=async(status:Review)=>{if(!note.trim()){toast.error('Add a demonstration review note.');return}setBusy(true);try{await screeningService.review(s.id,status,note.trim());setNote('');toast.success('Demonstration review recorded')}finally{setBusy(false)}}
 return <><Head title={s.id} description={person(w.patients.find(p=>p.id===s.patientId))+' / '+s.patientId+' / '+s.author}><Badge tone="warning">Simulated screening</Badge></Head><div className="dashboard-grid"><ResultPanel s={s}/><section className="panel padded"><h2>Sample images</h2><ImageViewer samples={s.samples}/></section></div><ResultActions s={s}/>
 <div className="dashboard-grid"><section className="panel padded"><h2>Specialist review</h2><p>Actions represent a simulated review workflow.</p><Result label={s.review}/>
 {s.review==='Pending review'&&canReview(role)&&<div className="review-form"><label>Demonstration review notes<textarea rows={4} value={note} onChange={e=>setNote(e.target.value)}/></label><div className="row"><button className="primary" disabled={busy} onClick={()=>review('Reviewed')}>Mark as Reviewed</button><button disabled={busy} onClick={()=>review('Additional samples requested')}>Request Additional Samples</button><button disabled={busy} onClick={()=>review('Investigation requested')}>Return for Investigation</button></div></div>}
 {s.reviews.length?s.reviews.map((r,i)=><div className="record-row" key={i}><span><strong>{r.status}</strong><small>{r.author} / {date(r.date,true,w.facility.timezone)}</small>{r.note&&<p>{r.note}</p>}</span></div>):<p>No review actions recorded.</p>}</section>
 <section className="panel padded"><h2>Associated reports</h2>{reports.length?reports.map(r=><Link className="record-row" key={r.id} to={'/app/reports/'+r.id}>{r.id}<small>{date(r.created)}</small></Link>):<Empty title="No reports yet" text="Generate a report from this saved screening."/>}</section></div></>
}
