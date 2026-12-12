import {lazy,Suspense,useEffect} from 'react'
import {BrowserRouter,Link,Navigate,Outlet,Route,Routes,useLocation} from 'react-router-dom'
import {Toaster} from 'sonner'
import {canAccess,Shell} from './components/layout/Shell'
import {Empty} from './components/ui'
import Landing from './pages/public/Landing'
import {useStore} from './stores/workspace'
const Auth=lazy(()=>import("./pages/auth/Auth"))
const Overview=lazy(()=>import('./pages/dashboard/Overview'))
const Patients=lazy(()=>import('./pages/patients/Patients'))
const PatientProfile=lazy(()=>import('./pages/patients/Patients').then(m=>({default:m.PatientProfile})))
const Assistant=lazy(()=>import('./pages/screening/Assistant'))
const History=lazy(()=>import('./pages/screening/History'))
const ScreeningDetail=lazy(()=>import('./pages/screening/History').then(m=>({default:m.ScreeningDetail})))
const Reports=lazy(()=>import('./pages/reports/Reports'))
const ReportPreview=lazy(()=>import('./pages/reports/Reports').then(m=>({default:m.ReportPreview})))
const Analytics=lazy(()=>import('./pages/analytics/Analytics'))
const Team=lazy(()=>import('./pages/team/Team'))
const Billing=lazy(()=>import('./pages/billing/Billing'))
const Facility=lazy(()=>import('./pages/settings/Settings').then(m=>({default:m.Facility})))
const Account=lazy(()=>import('./pages/settings/Settings').then(m=>({default:m.Account})))
const Activity=lazy(()=>import('./pages/settings/Settings').then(m=>({default:m.ActivityLog})))
const Support=lazy(()=>import('./pages/settings/Settings').then(m=>({default:m.Support})))
const modes=['sign-in','create-account','forgot-password','reset-password','verify-email','organization-setup','onboarding'] as const
function Guard(){
 const s=useStore(x=>x.session),loc=useLocation()
 if(!s)return <Navigate to="/sign-in" replace/>
 if(s.stage!=='ready')return <Navigate to={'/'+({verify:'verify-email',setup:'organization-setup',onboarding:'onboarding'}[s.stage])} replace/>
 if(!canAccess(s.role,loc.pathname.split('/')[2]||''))return <Navigate to="/app" replace/>
 return <Outlet/>
}
function Missing(){return <div className="missing-route"><Empty title="Page unavailable" text="The page may have moved."/><Link className="button primary" to="/">Return to ALNet</Link></div>}
function View(){
 const loc=useLocation(),dark=useStore(x=>x.dark),org=useStore(x=>x.session?.orgId)
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
 useEffect(()=>{if(!loc.hash)window.scrollTo(0,0)},[loc.pathname,loc.hash])
 return <><Suspense fallback={<div aria-label="Loading page" className="route-skeleton"><div className="skeleton"/><div className="skeleton"/></div>}><Routes><Route path="/" element={<Landing/>}/>{modes.map(mode=><Route key={mode} path={'/'+mode} element={<Auth key={mode} mode={mode}/>}/>)}
 <Route element={<Guard/>}><Route path="/app" element={<Shell key={org}/>}>
 <Route index element={<Overview/>}/><Route path="patients" element={<Patients/>}/><Route path="patients/:id" element={<PatientProfile key={loc.pathname}/>}/><Route path="assistant" element={<Assistant key={loc.search}/>}/><Route path="history" element={<History key="history"/>}/><Route path="history/:id" element={<ScreeningDetail key={loc.pathname}/>}/><Route path="reports" element={<Reports/>}/><Route path="reports/:id" element={<ReportPreview key={loc.pathname}/>}/><Route path="analytics" element={<Analytics/>}/><Route path="review" element={<History key="queue" queue/>}/><Route path="team" element={<Team/>}/><Route path="activity" element={<Activity/>}/><Route path="facility" element={<Facility/>}/><Route path="billing" element={<Billing/>}/><Route path="help" element={<Support/>}/><Route path="account" element={<Account/>}/><Route path="*" element={<Missing/>}/>
 </Route></Route><Route path="*" element={<Missing/>}/></Routes></Suspense><Toaster richColors theme={dark?'dark':'light'} position="bottom-right"/></>
}
export default function App(){return <BrowserRouter><View/></BrowserRouter>}
