import {ArrowLeft,ArrowRight,Check,CloudUpload,FlaskConical,Images,Microscope,Plus,X} from 'lucide-react'
import {useEffect,useRef,useState} from 'react'
import {useSearchParams} from 'react-router-dom'
import {toast} from 'sonner'
import {ImageViewer,SampleThumb} from '../../components/forms/ImageViewer'
import {Badge,Confirm,Empty,Head,InputSearch} from '../../components/ui'
import {demoSamples,MAX_IMAGES} from '../../mocks/data'
import {imageStore} from '../../services/images'
import {phases,screeningService} from '../../services/screeningService'
import {useWorkspace} from '../../stores/workspace'
import type {Sample,Screening} from '../../types'
import {age,person,uid} from '../../utils'
import {PatientForm} from '../patients/Patients'
import {ResultActions,ResultPanel} from './Results'
const steps=['Select patient','Upload samples','Inspect images','Run analysis','Results']
export default function Assistant(){
 const w=useWorkspace(),[params]=useSearchParams(),[patientId,setPatient]=useState(params.get('patient')||''),[id,setId]=useState(()=>uid('SC'))
 const [q,setQ]=useState(''),[step,setStep]=useState(0),[samples,setSamples]=useState<Sample[]>([]),[form,setForm]=useState(false),[upload,setUpload]=useState<{done:number;total:number}|null>(null),[phase,setPhase]=useState(-1),[result,setResult]=useState<Screening>(),[confirm,setConfirm]=useState(false),[scenario,setScenario]=useState<"flagged"|"non-aml">("flagged"),[drag,setDrag]=useState(false)
 const uploadGate=useRef(false), controller=useRef<AbortController|null>(null),draft=useRef(new Set<string>()),mounted=useRef(false)
 const picker=useRef<HTMLInputElement>(null)
 useEffect(()=>{mounted.current=true;const ids=draft.current;return()=>{mounted.current=false;controller.current?.abort();ids.forEach(id=>void imageStore.remove(id).catch(()=>{}));ids.clear()}},[])
 const patient=w.patients.find(p=>p.id===patientId&&!p.archived), matches=w.patients.filter(p=>!p.archived&&(person(p)+' '+p.id).toLowerCase().includes(q.toLowerCase())).slice(0,6)
 const saved=w.screenings.find(s=>s.id===result?.id)
 const clean=()=>{draft.current.forEach(id=>void imageStore.remove(id).catch(()=>{}));draft.current.clear()}
 const reset=()=>{clean();setSamples([]);setResult(undefined);setId(uid('SC'));setStep(patient?1:0)}
 const add=async(files:FileList|File[])=>{
  if(uploadGate.current)return
  const selected=[...files].slice(0,MAX_IMAGES-samples.length);if(selected.length<files.length)toast.error('A session supports up to '+MAX_IMAGES+' images.');if(!selected.length)return
  uploadGate.current=true;setUpload({done:0,total:selected.length})
  for(const [i,file] of selected.entries()){try{const sample=await screeningService.upload(file);if(!mounted.current){await imageStore.remove(sample.id);break}draft.current.add(sample.id);setSamples(current=>[...current,sample])}catch(e){if(mounted.current)toast.error(e instanceof Error?e.message:'Image could not be opened');}if(mounted.current)setUpload({done:i+1,total:selected.length})}
  uploadGate.current=false;if(mounted.current)setUpload(null)
 }
 const run=async()=>{if(!patient||controller.current)return;const abort=new AbortController();controller.current=abort;setPhase(0);try{setResult(await screeningService.analyse(id,patient.id,samples,setPhase,abort.signal,scenario));setStep(4)}catch(e){if(!abort.signal.aborted)toast.error(e instanceof Error?e.message:'Analysis could not be completed')}finally{controller.current=null;if(!abort.signal.aborted)setPhase(-1)}}
 const save=async()=>{if(!result)return;await screeningService.save(result);result.samples.forEach(a=>draft.current.delete(a.id))}
 return <><Head title="ALNet Assistant" description="Prepare a screening session, inspect samples and walk through simulated AML analysis."><Badge tone="warning"><FlaskConical size={15}/> Demonstration mode</Badge></Head>
 <ol className="stepper">{steps.map((label,i)=><li className={i===step?'current':i<step?'complete':''} key={label} aria-current={i===step?'step':undefined}><span>{i<step?<Check size={16}/>:i+1}</span><strong>{label}</strong></li>)}</ol>
 <div className="assistant-grid"><div className="assistant-body">
 {step===0&&<section className="panel padded"><div className="row spread"><h2>Select a patient</h2><button onClick={()=>setForm(true)}><Plus size={16}/> Register patient</button></div><p>Search the register or create a demonstration record.</p><InputSearch value={q} onChange={setQ} placeholder="Find patient by name or ID…"/><div className="patient-picker">{matches.map(p=><button className={'record-row '+(p.id===patientId?'selected':'')} key={p.id} onClick={()=>setPatient(p.id)} aria-pressed={p.id===patientId}><span><strong>{person(p)}</strong><small>{p.id} / {age(p.dob)} years / {p.gender}</small></span>{p.id===patientId&&<Check size={19}/>}</button>)}{!matches.length&&<Empty title="No matching patients" text="Try another search or register a patient."/>}</div></section>}
 {step===1&&<section className="panel padded"><div className="row spread"><h2>Upload blood smear samples</h2><Badge>{samples.length} / {MAX_IMAGES} images</Badge></div><p>Choose browser-supported raster images up to 12 MB each. Use synthetic samples only.</p><div className={'dropzone '+(drag?'dragging':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void add(e.dataTransfer.files)}}><span className="metric-icon teal"><CloudUpload size={24}/></span><strong>Drag and drop sample images</strong><span>PNG, JPG, WebP and other supported formats</span><button disabled={!!upload||samples.length>=MAX_IMAGES} onClick={()=>picker.current?.click()}>Browse files</button><input ref={picker} hidden type="file" multiple accept="image/*" aria-label="Upload sample images" onChange={e=>{if(e.target.files)void add(e.target.files);e.target.value=''}}/></div>
 <div className="row sample-demo"><button disabled={!!upload||samples.length>=MAX_IMAGES||demoSamples.every(d=>samples.some(s=>s.id===d.id))} onClick={()=>setSamples(s=>[...s,...demoSamples.filter(d=>!s.some(a=>a.id===d.id)).slice(0,MAX_IMAGES-s.length)])}><Images size={17}/> Use demonstration samples</button>{upload&&<span role="status">Uploading {upload.done} of {upload.total} <progress value={upload.done} max={upload.total}/></span>}</div>
 {samples.length>0&&<div className="sample-list">{samples.map(s=><div className="sample-tile" key={s.id}><SampleThumb sample={s}/><div className="row spread"><small title={s.name}>{s.name}</small><button disabled={!!upload} className="icon" aria-label={'Remove '+s.name} onClick={()=>{setSamples(samps=>samps.filter(x=>x.id!==s.id));if(draft.current.has(s.id))void imageStore.remove(s.id).then(()=>draft.current.delete(s.id)).catch(()=>toast.error('Image storage cleanup failed'))}}><X size={15}/></button></div></div>)}</div>}</section>}
 {step===2&&<section className="panel padded"><h2>Inspect samples</h2><p>Adjust the preview or compare samples before continuing.</p><ImageViewer samples={samples}/></section>}
 {step===3&&<section className="panel padded run-panel"><span className="metric-icon teal"><Microscope size={23}/></span><h2>Run ALNet analysis</h2><p>{samples.length} sample{samples.length===1?'':'s'} ready for the demonstration. The workflow returns predefined synthetic outputs regardless of image content.</p>{phase<0?<><label>Demonstration scenario<select aria-label="Demonstration scenario" value={scenario} onChange={e=>setScenario(e.target.value==="non-aml"?"non-aml":"flagged")}><option value="flagged">AML flagged</option><option value="non-aml">Non-AML</option></select></label><button className="primary" onClick={()=>void run()}><FlaskConical size={17}/> Run ALNet Analysis</button></>:<div className="analysis-progress" aria-live="polite"><progress value={phase+1} max={phases.length}/>{phases.map((label,i)=><div key={label} className={i===phase?'active':''}>{i<phase?<Check size={16}/>:<span>{i+1}</span>}{label}</div>)}</div>}</section>}
 {step===4&&result&&<><ResultPanel s={saved||result}/><ResultActions s={saved||result} save={save} another={()=>saved?reset():setConfirm(true)}/></>}
 {step<4&&<div className="row spread step-actions"><button disabled={step===0||!!upload||phase>=0} onClick={()=>setStep(step-1)}><ArrowLeft size={16}/> Back</button>{step<3&&<button className="primary" disabled={(step===0&&!patient)||(step===1&&(!samples.length||!!upload))} onClick={()=>setStep(step+1)}>Continue <ArrowRight size={16}/></button>}</div>}</div>
 <aside className="panel padded session-panel"><h2>Session details</h2><dl className="details"><div><dt>Session ID</dt><dd>{id}</dd></div><div><dt>Patient</dt><dd>{patient?person(patient):'Select a patient'}</dd></div><div><dt>Patient ID</dt><dd>{patient?.id||'—'}</dd></div><div><dt>Samples</dt><dd>{samples.length} / {MAX_IMAGES}</dd></div></dl><div className="notice">Use synthetic records and images. This workflow is for demonstration only.</div></aside></div>
 {form&&<PatientForm close={()=>setForm(false)} done={p=>{setPatient(p.id);setQ('');setForm(false)}}/>}{confirm&&<Confirm title="Discard unsaved screening?" close={()=>setConfirm(false)} run={reset}>The current synthetic result and local draft images will be discarded.</Confirm>}</>
}
