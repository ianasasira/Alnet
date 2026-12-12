import {useState} from 'react'
import {toast} from 'sonner'
import {Badge,Confirm,Head,Modal} from '../../components/ui'
import {plans} from '../../mocks/data'
import {useStore,useWorkspace} from '../../stores/workspace'
import {date} from '../../utils'
import {ContactForm} from '../public/Landing'
export default function Billing(){
 const w=useWorkspace(),update=useStore(s=>s.update),current=w.billing[0], [annual,setAnnual]=useState(current.annual),[selected,setSelected]=useState<typeof plans[number]>(),[sales,setSales]=useState(false)
 const plan=plans.find(p=>p.name===current.plan)!,now=new Date().toISOString().slice(0,7),used=w.screenings.filter(s=>s.created.slice(0,7)===now).length
 const selectedIndex=selected?plans.indexOf(selected):0,currentIndex=plans.indexOf(plan),change=selectedIndex===currentIndex?'Change billing cycle':selectedIndex>currentIndex?'Upgrade plan':'Downgrade plan'
 return <><Head title="Subscription & Billing" description="Compare proposed plans and simulate subscription changes."><Badge tone="warning">Simulated billing</Badge></Head>
 <div className="dashboard-grid"><section className="panel padded"><h2>Current plan</h2><strong className="price">{current.plan}</strong><p>{current.annual?'Annual':'Monthly'} billing / Proposed demonstration subscription</p></section><section className="panel padded"><h2>Screenings this month</h2><p>{used} / {plan.allowance} proposed allowance</p><progress aria-label="Screening allowance usage" value={Math.min(used,plan.allowance)} max={plan.allowance}/><p>Usage is calculated from locally saved sessions.</p></section></div>
 <div className="row spread model-section"><h2>Plan comparison</h2><div className="segmented"><button aria-pressed={!annual} onClick={()=>setAnnual(false)}>Monthly</button><button aria-pressed={annual} onClick={()=>setAnnual(true)}>Annual</button></div></div>
 <div className="plan-grid model-section">{plans.map(p=><section className={'panel padded '+(p.name===current.plan?'featured-plan':'')} key={p.name}><div className="row spread"><h3>{p.name}</h3>{p.name===current.plan&&<Badge tone="teal">Current</Badge>}</div><p>{p.description}</p><strong className="price">{p.monthly===null?'Custom':'$'+(annual?p.annual:p.monthly)}{p.monthly!==null&&<small> / {annual?'year':'month'}</small>}</strong><p>{p.allowance} proposed screenings / month</p><div className="row"><button disabled={p.name===current.plan&&annual===current.annual} onClick={()=>setSelected(p)}>{p.name===current.plan?(annual===current.annual?'Current plan':'Change cycle'):plans.indexOf(p)>currentIndex?'Simulate upgrade':'Simulate downgrade'}</button>{p.name==='Enterprise'&&<button onClick={()=>setSales(true)}>Contact Sales</button>}</div></section>)}</div>
 <section className="panel padded model-section"><h2>Billing history</h2><p>Demonstration plan events. No charges are made.</p><div className="table-scroll"><table><thead><tr><th>Date</th><th>Plan</th><th>Cycle</th><th>Amount charged</th></tr></thead><tbody>{w.billing.map((b,i)=><tr key={i}><td>{date(b.date,true,w.facility.timezone)}</td><td>{b.plan}</td><td>{b.annual?'Annual':'Monthly'}</td><td>$0</td></tr>)}</tbody></table></div></section>
 {selected&&<Confirm title={change+'?'} close={()=>setSelected(undefined)} run={()=>{update(o=>({...o,billing:[{plan:selected.name,annual,date:new Date().toISOString()},...o.billing]}),'Demonstration subscription changed to '+selected.name,'/app/billing');toast.success('Demonstration subscription updated')}}>Switch to {selected.name} with {annual?'annual':'monthly'} billing. This action creates a local demonstration history entry.</Confirm>}
 {sales&&<Modal title="Contact sales" close={()=>setSales(false)}><ContactForm topic="Enterprise sales enquiry"/></Modal>}</>
}
