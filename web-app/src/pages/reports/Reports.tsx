import {Download, FilePlus2, Printer} from 'lucide-react'
import {useState} from 'react'
import {Link,useNavigate,useParams} from 'react-router-dom'
import {toast} from 'sonner'
import {Badge,Confirm,DataTable,Empty,Head,InputSearch,Modal,Result,SelectFilter} from '../../components/ui'
import {reportService} from '../../services/reportService'
import {useWorkspace} from '../../stores/workspace'
import type {Report} from '../../types'
import {csv,date,disclaimer,pct,person,resultLabel,score} from '../../utils'
import {ResultPanel} from '../screening/Results'
export default function Reports(){
 const w=useWorkspace(),navigate=useNavigate(),[q,setQ]=useState(''),[filter,setFilter]=useState(''),[archived,setArchived]=useState(false),[create,setCreate]=useState(false),[selected,setSelected]=useState(''),[busy,setBusy]=useState(false)
 const screening=(r:Report)=>w.screenings.find(s=>s.id===r.screeningId)
 const patient=(r:Report)=>person(w.patients.find(p=>p.id===screening(r)?.patientId))
 const rows=w.reports.filter(r=>!!r.archived===archived&&(!filter||screening(r)?.review===filter)&&(r.id+' '+r.screeningId+' '+patient(r)).toLowerCase().includes(q.toLowerCase()))
 const generate=async()=>{setBusy(true);try{const r=await reportService.create(selected);toast.success('Demonstration report ready');navigate('/app/reports/'+r.id)}catch(e){toast.error(e instanceof Error?e.message:'Report generation failed')}finally{setBusy(false)}}
 return <><Head title="Reports Manager" description="Generate, preview and export watermarked demonstration reports."><button onClick={()=>csv('alnet-reports.csv',[['Report ID','Patient','Screening','Generated','Demo review status'],...rows.map(r=>[r.id,patient(r),r.screeningId,r.created,screening(r)?.review||'Unavailable'])])}><Download size={17}/> Export CSV</button><button className="primary" onClick={()=>setCreate(true)}><FilePlus2 size={17}/> Generate Report</button></Head>
 <DataTable rows={rows} tools={<><InputSearch value={q} onChange={setQ} placeholder="Search reports…"/><SelectFilter label="All review statuses" value={filter} onChange={setFilter} options={['Not submitted','Pending review','Reviewed','Additional samples requested','Investigation requested']}/><label className="check"><input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/> Archived</label></>} columns={[
 {label:'Report ID',key:r=>r.id,show:r=><Link to={r.id} className="table-link">{r.id}<small>{r.screeningId}</small></Link>},{label:'Patient',key:patient,show:patient},{label:'Generated',key:r=>r.created,show:r=>date(r.created,true,w.facility.timezone)},{label:'Review status',key:r=>screening(r)?.review||'',show:r=><Result label={screening(r)?.review||'Unavailable'}/>},{label:'Actions',show:r=><Link to={r.id}>Preview report</Link>}
 ]}/>{create&&<Modal title="Generate a report" close={()=>setCreate(false)}>{w.screenings.length?<><label>Saved screening<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select a screening</option>{w.screenings.map(s=><option key={s.id} value={s.id}>{s.id} / {person(w.patients.find(p=>p.id===s.patientId))}</option>)}</select></label><div className="row end"><button className="primary" disabled={!selected||busy} onClick={generate}>Generate Report</button></div></>:<Empty title="No saved screenings" text="Save a screening in ALNet Assistant first."/>}</Modal>}</>
}
export function ReportPreview(){
 const w=useWorkspace(),{id}=useParams(),[busy,setBusy]=useState(false),[confirm,setConfirm]=useState(false)
 const r=w.reports.find(r=>r.id===id),s=w.screenings.find(s=>s.id===r?.screeningId),p=w.patients.find(p=>p.id===s?.patientId)
 if(!r||!s)return <Empty title="Report unavailable" text="Open a report from Reports Manager."/>
 const f=w.facility
 const pdf=async()=>{setBusy(true);try{await reportService.download(r,s,p,f);toast.success('PDF downloaded')}catch(e){toast.error(e instanceof Error?e.message:'PDF export failed')}finally{setBusy(false)}}
 return <><Head title={'Report '+r.id} description="Preview a simulated AML screening report."><button onClick={()=>window.print()}><Printer size={17}/> Print</button><button className="primary" disabled={busy} onClick={pdf}><Download size={17}/> {busy?'Preparing PDF…':'Download PDF'}</button></Head>
 <article className="panel padded report-paper"><div className="watermark">DEMONSTRATION — NOT FOR CLINICAL USE</div><header className="row spread"><div><strong className="report-wordmark">ALNet</strong><h2>{f.name}</h2><p>{[f.address,f.country,f.email,f.phone,f.website].filter(Boolean).join(' / ')}</p></div>{f.logo&&<img src={f.logo} alt="Facility logo" className="report-logo"/>}</header><div className="row spread"><h2>AML screening report</h2>{r.archived&&<Badge>Archived</Badge>}</div><dl className="details"><div><dt>Report ID</dt><dd>{r.id}</dd></div><div><dt>Generated</dt><dd>{date(r.created,true,f.timezone)}</dd></div><div><dt>Patient</dt><dd>{person(p)} / {s.patientId}</dd></div><div><dt>Date of birth</dt><dd>{p?.dob||'—'}</dd></div><div><dt>Gender</dt><dd>{p?.gender||'—'}</dd></div><div><dt>Referring clinician</dt><dd>{p?.clinician||'—'}</dd></div></dl><ResultPanel s={s}/><h3>Specialist review history</h3>{s.reviews.length?s.reviews.map((e,i)=><p key={i}><strong>{e.status}</strong> / {e.author} / {date(e.date,true,f.timezone)} {e.note&&<><br/>{e.note}</>}</p>):<p>Reviewer unassigned.</p>}<p className="notice">{disclaimer}</p>{f.footer&&<p>{f.footer}</p>}</article>
 {!r.archived&&<button className="danger-outline archive-report" onClick={()=>setConfirm(true)}>Archive report</button>}{confirm&&<Confirm title="Archive this report?" close={()=>setConfirm(false)} run={async()=>{await reportService.archive(r.id);toast.success('Report archived')}}>The report will move out of the active list and remain accessible through the archived filter.</Confirm>}</>
}
