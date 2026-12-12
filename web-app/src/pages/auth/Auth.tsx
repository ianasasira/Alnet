import {zodResolver} from '@hookform/resolvers/zod'
import {ArrowRight,FlaskConical,MailCheck,Microscope} from 'lucide-react'
import {useForm} from 'react-hook-form'
import {Link,Navigate,useNavigate} from 'react-router-dom'
import {toast} from 'sonner'
import {z} from 'zod'
import {Brand} from '../../components/layout/Brand'
import {Badge} from '../../components/ui'
import {authService} from '../../services/authService'
import {useStore,useWorkspace} from '../../stores/workspace'
import {roles} from '../../types'
const email=z.string().email('Enter a valid work email').transform(v=>v.toLowerCase())
const password=z.string().min(8,'Use at least eight characters')
const credentials=z.object({email,password})
const registration=z.object({name:z.string().trim().min(2,'Enter your full name'),email,password,confirm:z.string(),role:z.enum(roles),facility:z.string().trim().min(2,'Enter a facility name'),country:z.string().trim().min(2,'Enter a country'),terms:z.boolean().refine(Boolean,'Accept the demonstration terms')}).refine(v=>v.password===v.confirm,{path:['confirm'],message:'Passwords must match'})
const reset=z.object({password,confirm:z.string()}).refine(v=>v.password===v.confirm,{path:['confirm'],message:'Passwords must match'})
const forgot=z.object({email})
const setup=z.object({facility:z.string().trim().min(2,'Enter a facility name'),country:z.string().trim().min(2,'Enter a country')})
type Mode='sign-in'|'create-account'|'forgot-password'|'reset-password'|'verify-email'|'organization-setup'|'onboarding'
const titles:Record<Mode,string>={'sign-in':'Sign in to ALNet','create-account':'Create your account','forgot-password':'Forgot your password?','reset-password':'Reset your password','verify-email':'Verify your work email','organization-setup':'Set up your organization','onboarding':'Welcome to your workspace'}
type Fields={name?:string;email?:string;password?:string;confirm?:string;role?:typeof roles[number];facility?:string;country?:string;terms?:boolean}
export default function Auth({mode}:{mode:Mode}){
 const navigate=useNavigate(),s=useStore(),w=useWorkspace()
 const schema=mode==='create-account'?registration:mode==='forgot-password'?forgot:mode==='reset-password'?reset:mode==='organization-setup'?setup:credentials
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm<Fields>({resolver:zodResolver(schema as z.ZodType<Fields,Fields>),defaultValues:mode==='organization-setup'?{facility:w.facility.name,country:w.facility.country}:{role:roles[0],terms:false}})
 const stageMode=['verify-email','organization-setup','onboarding'].includes(mode)
 if(stageMode){
  if(!s.session)return <Navigate to="/create-account" replace/>
  const expected={verify:"verify-email",setup:"organization-setup",onboarding:"onboarding",ready:"app"}[s.session.stage]
  if(mode!==expected)return <Navigate to={"/"+expected} replace/>
 }
 const input=(key:keyof Fields,label:string,type='text')=><label>{label}<input {...register(key)} type={type} autoComplete={type==='password'?'off':undefined}/>{errors[key]&&<small className="error">{errors[key]?.message}</small>}</label>
 const demo=async()=>{await authService.demo();navigate('/app')}
 const submit=async(f:Fields)=>{
  if(mode==='sign-in'){await authService.signIn(f.email!);navigate('/app')}
  if(mode==='create-account'){await authService.register(f.name!,f.email!,f.role!,f.facility!,f.country!);navigate('/verify-email')}
  if(mode==='forgot-password'){toast.info('Use the demo reset screen. No email was sent.');navigate('/reset-password')}
  if(mode==='reset-password'){toast.success('Demonstration reset completed');navigate('/sign-in')}
  if(mode==='organization-setup'){s.update(o=>({...o,facility:{...o.facility,name:f.facility!,country:f.country!}}),'Facility setup completed');await authService.stage('onboarding');navigate('/onboarding')}
 }
 return <div className="auth-shell"><aside className="auth-aside"><Brand/><div><span className="metric-icon teal"><Microscope size={21}/></span><h2>Intelligent Blood Smear Screening</h2><p>Explore the ALNet workflow from patient intake to a demonstration report.</p></div><small>ALNet research demonstration</small></aside><main className="auth-main"><div className="auth-form"><Link to="/" className="text-link">Back to ALNet</Link><Badge tone="warning"><FlaskConical size={14}/> Simulated authentication</Badge><h1>{titles[mode]}</h1><p>Use fictional details. Credentials are discarded and route protection is simulated in your browser.</p>
 {mode==='verify-email'?<><div className="notice"><MailCheck size={19}/> Simulate verification for {s.session?.email}.</div><button className="primary" onClick={async()=>{await authService.stage('setup');navigate('/organization-setup')}}>Simulate Email Verification <ArrowRight size={17}/></button></>:mode==='onboarding'?<><ol className="onboarding-list"><li>Register a synthetic patient.</li><li>Open ALNet Assistant and select demonstration samples.</li><li>Save a simulated screening and export a watermarked report.</li></ol><button className="primary" onClick={async()=>{await authService.stage('ready');navigate('/app')}}>Enter Workspace <ArrowRight size={17}/></button></>:<form onSubmit={handleSubmit(submit)} noValidate>
 {mode==='create-account'&&input('name','Full name')}{['sign-in','create-account','forgot-password'].includes(mode)&&input('email','Work email','email')}
 {['sign-in','create-account','reset-password'].includes(mode)&&input('password','Password','password')}{['create-account','reset-password'].includes(mode)&&input('confirm','Confirm password','password')}
 {mode==='create-account'&&<label>Professional role<select {...register('role')}>{roles.map(r=><option key={r}>{r}</option>)}</select></label>}
 {['create-account','organization-setup'].includes(mode)&&<>{input('facility','Hospital or laboratory name')}{input('country','Country')}</>}
 {mode==='create-account'&&<><label className="check"><input type="checkbox" {...register('terms')}/> I agree to use synthetic data for this demonstration.</label>{errors.terms&&<small className="error">{errors.terms.message}</small>}</>}
 <button className="primary" disabled={isSubmitting}>{mode==='sign-in'?'Sign In':mode==='create-account'?'Create Account':mode==='forgot-password'?'Open Demo Reset':mode==='reset-password'?'Simulate Password Reset':'Continue'} <ArrowRight size={17}/></button></form>}
 {mode==='sign-in'&&<div className="row spread"><Link to="/forgot-password">Forgot password?</Link><Link to="/create-account">Create account</Link></div>}{mode!=='sign-in'&&!stageMode&&<Link to="/sign-in">Return to Sign In</Link>}<button className="demo-button" onClick={demo}>Explore Demo <ArrowRight size={17}/></button></div></main></div>
}
