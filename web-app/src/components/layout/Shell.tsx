import {Activity, BarChart3, Bell, Building2, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, CreditCard, FileText, History, LayoutDashboard, LogOut, Menu, Microscope, Moon, PanelLeftClose, Search, Settings, Sun, UserRound, Users, X} from 'lucide-react'
import {useState} from 'react'
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom'
import {useStore,useWorkspace} from '../../stores/workspace'
import {authService} from '../../services/authService'
import {date,person} from '../../utils'
import {Brand} from './Brand'
import {Badge, Empty, InputSearch, Modal} from '../ui'
import type {Role} from '../../types'
export const groups=[
 {name:'Workspace',items:[['','Overview',LayoutDashboard],['patients','Patient Register',Users],['assistant','ALNet Assistant',Microscope],['history','Screening History',History],['reports','Reports Manager',FileText]]},
 {name:'Management',items:[['analytics','Analytics',BarChart3],['review','Review Queue',ClipboardCheck],['team','Team Members',Users],['activity','Activity Logs',Activity]]},
 {name:'Organization',items:[['facility','Facility Settings',Building2],['billing','Subscription & Billing',CreditCard],['help','Help & Support',CircleHelp],['account','Account Settings',Settings]]}
] as const
export const canAccess=(role:Role,path:string)=>!['team','facility','billing'].includes(path)||role==='Organization Administrator'
export const canReview=(role?:Role)=>role==='Organization Administrator'||role==='Pathologist'||role==='Hematologist'
export function Shell(){
 const s=useStore(),w=useWorkspace(),location=useLocation(),navigate=useNavigate()
 const [mobile,setMobile]=useState(false),[popover,setPopover]=useState(''),[search,setSearch]=useState(false),[q,setQ]=useState('')
 const row=groups.flatMap(g=>[...g.items]).find(i=>i[0]===(location.pathname.split('/')[2]||''))
 const unread=w.activity.filter(a=>!a.read).length
 const match=q.trim().toLowerCase()
 const results=match?[...w.patients.filter(p=>!p.archived).map(p=>({label:person(p)+' / '+p.id,path:'/app/patients/'+p.id})),...w.screenings.map(s=>({label:s.id+' / '+person(w.patients.find(p=>p.id===s.patientId)),path:'/app/history/'+s.id})),...w.reports.filter(r=>!r.archived).map(r=>({label:r.id,path:'/app/reports/'+r.id}))].filter(r=>r.label.toLowerCase().includes(match)).slice(0,12):[]
 const toggle=(name:string)=>setPopover(v=>v===name?'':name)
 const initials=s.session?.name.split(' ').slice(0,2).map(x=>x[0]).join('')
 return <div className={'app-shell '+(s.compact?'compact':'')} onKeyDown={e=>{if(e.key==='Escape'){setMobile(false);setPopover('')}}}>
 <a href="#main" className="skip">Skip to workspace</a>{mobile&&<button className="nav-shade" aria-label="Close sidebar" onClick={()=>setMobile(false)}/>}
 <aside className={'sidebar '+(mobile?'open':'')}><div className="side-brand"><Brand to="/app" small={s.compact&&!mobile}/><button className="icon side-collapse" aria-label="Collapse sidebar" onClick={s.collapse}><PanelLeftClose size={17}/></button><button className="icon mobile-close" aria-label="Close sidebar" onClick={()=>setMobile(false)}><X size={19}/></button></div>
 <div className="side-org">{w.facility.logo?<img src={w.facility.logo} alt=""/>:<Building2 size={18}/>}<div><strong>{w.facility.name}</strong><small>Lab workspace</small></div></div>
 <nav aria-label="Workspace navigation">{groups.map(g=><div className="nav-group" key={g.name}><p>{g.name}</p>{g.items.filter(i=>canAccess(s.session!.role,i[0])).map(([path,label,Icon])=><NavLink key={label} title={label} end={!path} to={'/app'+(path?'/'+path:'')} onClick={()=>{setMobile(false);setPopover('')}}><Icon size={18}/><span>{label}</span></NavLink>)}</div>)}</nav>
 <div className="side-foot"><span className="demo-indicator"/><span>Demonstration workspace</span></div></aside>
 <div className="app-main"><header className="topbar"><div className="row"><button className="icon mobile-menu" aria-label="Open sidebar" onClick={()=>setMobile(true)}><Menu size={21}/></button><div className="crumb"><Link to="/app">Workspace</Link><ChevronRight size={14}/><strong>{row?.[1]||'Overview'}</strong></div></div>
 <div className="row top-actions"><button className="global-search" aria-label="Search workspace" onClick={()=>{setSearch(true);setQ('')}}><Search size={17}/><span>Search workspace</span></button><div className="pop-anchor"><button className="org-switch" aria-label="Switch organization" onClick={()=>toggle('org')} aria-expanded={popover==='org'}><Building2 size={17}/><span>{w.facility.name}</span><ChevronDown size={14}/></button>{popover==='org'&&<div className="popover"><strong>Switch organization</strong>{Object.values(s.orgs).filter(o=>o.facility.id==='demo'||o.members.some(m=>m.email===s.session?.email&&m.active)).map(o=><button key={o.facility.id} onClick={()=>{s.switchOrg(o.facility.id);setPopover('');navigate('/app')}}>{o.facility.name}</button>)}</div>}</div>
 <button className="icon" aria-label={s.dark?'Switch to light mode':'Switch to dark mode'} onClick={()=>s.theme(!s.dark)}>{s.dark?<Sun size={19}/>:<Moon size={19}/>}</button>
 <div className="pop-anchor"><button className="icon bell" aria-label={'Notifications, '+unread+' unread'} aria-expanded={popover==='bell'} onClick={()=>toggle('bell')}><Bell size={19}/>{unread>0&&<span>{unread}</span>}</button>{popover==='bell'&&<div className="popover notifications"><div className="row spread"><strong>Notifications</strong><button className="text-button" onClick={()=>s.read()}>Mark all as read</button></div>{w.activity.length?w.activity.slice(0,8).map(a=><button key={a.id} onClick={()=>{s.read(a.id);if(a.target)navigate(a.target);setPopover('')}}>{!a.read&&<Badge tone="teal">New</Badge>} {a.title}<small>{date(a.date,true,w.facility.timezone)}</small></button>):<p>No notifications yet.</p>}</div>}</div>
 <div className="pop-anchor"><button className="avatar" aria-label="Profile menu" aria-expanded={popover==='profile'} onClick={()=>toggle('profile')}>{initials}</button>{popover==='profile'&&<div className="popover"><strong>{s.session?.name}</strong><small>{s.session?.role}</small><Link to="/app/account" onClick={()=>setPopover('')}><UserRound size={16}/> Account settings</Link><button onClick={async()=>{await authService.signOut();window.location.replace('/')}}><LogOut size={16}/> Sign out</button></div>}</div></div></header>
 <main id="main" className="app-content"><Outlet/></main></div>
 {search&&<Modal title="Search workspace" close={()=>setSearch(false)}><InputSearch value={q} onChange={setQ} placeholder="Search by name or record ID…"/>{results.map(r=><Link className="search-result" key={r.path} to={r.path} onClick={()=>setSearch(false)}>{r.label}<ChevronRight size={16}/></Link>)}{!results.length&&<Empty title={match?'No matches':'Find a patient, screening or report'} text={match?'Try another name or identifier.':'Results appear as you type.'}/>}</Modal>}</div>
}
