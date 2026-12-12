import {ClipboardCheck, FileText, FlaskConical, Save} from 'lucide-react'
import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {toast} from 'sonner'
import {ActionLink,Badge,Result} from '../../components/ui'
import {SampleThumb} from '../../components/forms/ImageViewer'
import {reportService} from '../../services/reportService'
import {screeningService} from '../../services/screeningService'
import {useWorkspace} from '../../stores/workspace'
import type {Screening} from '../../types'
import {date,disclaimer,pct,resultLabel,score} from '../../utils'
export function ResultPanel({s}:{s:Screening}){
 const w=useWorkspace()
 return <section className="panel padded"><div className="row spread"><h2>Screening results</h2><Badge tone="warning"><FlaskConical size={15}/> Simulated result — demo mode</Badge></div><div className="result-summary"><div><small>Session classification</small><Result label={resultLabel(score(s))}/></div><div><small>Synthetic AML score</small><strong>{pct(score(s))}</strong></div><div><small>Images processed</small><strong>{s.samples.length}</strong></div></div><div className="notice">{disclaimer}</div>
 <dl className="details result-details"><div><dt>Session ID</dt><dd>{s.id}</dd></div><div><dt>Model version</dt><dd>{s.model}</dd></div><div><dt>Analysis timestamp</dt><dd>{date(s.created,true,w.facility.timezone)}</dd></div><div><dt>Review status</dt><dd><Result label={s.review}/></dd></div></dl>
 <h3>Image-level results</h3>{s.samples.map((a,i)=><div className="record-row" key={a.id}><span className="result-thumb"><SampleThumb sample={a}/></span><span><strong>{a.name}</strong><small>Synthetic AML score {pct(s.scores[i])}</small></span><Result label={resultLabel(s.scores[i])}/></div>)}</section>
}
export function ResultActions({s,save,another}:{s:Screening;save?:()=>Promise<void>;another?:()=>void}){
 const navigate=useNavigate(),[working,setWorking]=useState(false), w=useWorkspace()
 const exists=w.screenings.some(x=>x.id===s.id)
 const run=async(fn:()=>Promise<void>)=>{setWorking(true);try{await fn()}catch(e){toast.error(e instanceof Error?e.message:'Action failed')}finally{setWorking(false)}}
 return <div className="panel padded row result-actions">{save&&<button className="primary" disabled={working||exists} onClick={()=>run(async()=>{await save();toast.success('Screening saved')})}><Save size={17}/>{exists?'Screening saved':'Save Screening'}</button>}
 {['Not submitted','Additional samples requested','Investigation requested'].includes(s.review)&&<button disabled={working} onClick={()=>run(async()=>{if(save&&!exists)await save();await screeningService.review(s.id,'Pending review');toast.success('Submitted for demonstration review')})}><ClipboardCheck size={17}/> Submit for Review</button>}
 <button disabled={working} onClick={()=>run(async()=>{if(save&&!exists)await save();const r=await reportService.create(s.id);toast.success('Demonstration report ready');navigate('/app/reports/'+r.id)})}><FileText size={17}/> Generate Report</button>
 {another&&<button disabled={working} onClick={another}>Analyse Another Sample</button>}<ActionLink to={'/app/patients/'+s.patientId}>Return to Patient Profile</ActionLink></div>
}
