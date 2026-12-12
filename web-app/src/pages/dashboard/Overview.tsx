import {Activity, ArrowRight, CalendarDays, ClipboardCheck, FileText, Flag, Microscope, Plus, Users, CheckCircle2} from 'lucide-react'
import {Link} from 'react-router-dom'
import {Distribution, series, Trend, Weekly} from '../../components/charts/ActivityCharts'
import {ActionLink, Badge, Empty, Head, Result} from '../../components/ui'
import {useWorkspace} from '../../stores/workspace'
import type {Workspace} from '../../types'
import {date,person,resultLabel,score} from '../../utils'
export function summary(w:Workspace){return [
 ['Registered patients',w.patients.filter(p=>!p.archived).length,Users,'teal'],
 ['Screening sessions',w.screenings.length,Microscope,'blue'],
 ['Cases flagged',w.screenings.filter(s=>score(s)>=.15).length,Flag,'warning'],
 ['Reports generated',w.reports.filter(r=>!r.archived).length,FileText,'teal'],
 ['Pending reviews',w.screenings.filter(s=>s.review==='Pending review').length,ClipboardCheck,'warning'],
 ['Completed reviews',w.screenings.filter(s=>s.review==='Reviewed').length,CheckCircle2,'blue']
 ] as const}
export default function Overview(){
 const w=useWorkspace(),data=series(w),pending=w.screenings.filter(s=>s.review==='Pending review')
 return <><Head title="Laboratory overview" description="Monitor screening activity, patient records and specialist reviews."><ActionLink to="/app/patients?new=1"><Plus size={17}/> Register Patient</ActionLink><ActionLink to="/app/assistant" primary><Microscope size={17}/> New Screening</ActionLink></Head>
 <div className="overview-strip row spread"><span><Badge tone="teal">Demo workspace</Badge> Synthetic data for workflow demonstration</span><span className="row"><CalendarDays size={16}/> {date(new Date().toISOString(),false,w.facility.timezone)}</span></div>
 <section className="stat-grid">{summary(w).map(([label,value,Icon,tone])=><div className="stat panel" key={label}><span className={'metric-icon '+tone}><Icon size={18}/></span><strong>{value}</strong><span>{label}</span></div>)}</section>
 <div className="dashboard-grid"><section className="panel padded"><div className="row spread"><div><h2>Screening activity</h2><p>Screening sessions over the last seven days</p></div><Badge>Last 7 days</Badge></div><Trend data={data}/></section><section className="panel padded"><h2>Result distribution</h2><p>Simulated screening classifications</p><Distribution w={w}/></section></div>
 <div className="dashboard-grid"><section className="panel padded"><div className="row spread"><h2>Recent screening sessions</h2><Link className="text-link" to="/app/history">View history <ArrowRight size={15}/></Link></div>{w.screenings.length?w.screenings.slice(0,4).map(s=><Link className="record-row" key={s.id} to={'/app/history/'+s.id}><span className="metric-icon teal"><Microscope size={17}/></span><span><strong>{s.id}</strong><small>{person(w.patients.find(p=>p.id===s.patientId))} / {date(s.created)}</small></span><Result label={resultLabel(score(s))}/></Link>):<Empty title="No screenings yet" text="Start a screening to see it here."/>}</section>
 <section className="panel padded"><div className="row spread"><h2>Review queue</h2><Link className="text-link" to="/app/review">Review Cases <ArrowRight size={15}/></Link></div>{pending.length?pending.slice(0,4).map(s=><Link className="record-row" key={s.id} to={'/app/history/'+s.id}><span className="metric-icon warning"><ClipboardCheck size={17}/></span><span><strong>{s.id}</strong><small>{person(w.patients.find(p=>p.id===s.patientId))}</small></span><Result label={s.review}/></Link>):<Empty title="Queue is clear" text="Submitted cases will appear here."/>}</section>
 <section className="panel padded"><div className="row spread"><h2>Weekly laboratory activity</h2><Activity size={18}/></div><p>Registrations, reports and completed reviews</p><Weekly data={data}/><div className="row"><Badge tone="teal">Patients</Badge><Badge tone="blue">Reports</Badge><Badge tone="warning">Reviews</Badge></div></section>
 <section className="panel padded"><div className="row spread"><h2>Recent patients</h2><Link className="text-link" to="/app/patients">View register</Link></div>{w.patients.filter(p=>!p.archived).slice(0,4).map(p=><Link className="record-row" key={p.id} to={'/app/patients/'+p.id}><span className="metric-icon blue"><Users size={17}/></span><span><strong>{person(p)}</strong><small>{p.id}</small></span><span>{date(p.created)}</span></Link>)}{!w.patients.some(p=>!p.archived)&&<Empty title="No active patients" text="Register a demonstration patient to get started."/>}</section>
 <section className="panel padded"><div className="row spread"><h2>Recent notifications</h2><Link className="text-link" to="/app/activity">View all</Link></div>{w.activity.slice(0,4).map(a=><Link className="record-row" key={a.id} to={a.target||'/app/activity'}><span><strong>{a.title}</strong><small>{date(a.date,true,w.facility.timezone)}</small></span>{!a.read&&<Badge tone="teal">New</Badge>}</Link>)}{!w.activity.length&&<Empty title="No notifications yet" text="Recent workspace events will appear here."/>}</section>
 <section className="panel padded"><h2>Quick actions</h2><div className="quick-actions"><ActionLink to="/app/patients?new=1"><Plus size={16}/> Register Patient</ActionLink><ActionLink to="/app/assistant"><Microscope size={16}/> New Screening</ActionLink><ActionLink to="/app/reports"><FileText size={16}/> View Reports</ActionLink><ActionLink to="/app/review"><ClipboardCheck size={16}/> Review Cases</ActionLink></div></section></div></>
}
