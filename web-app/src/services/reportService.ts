import {useStore} from '../stores/workspace'
import type {Facility,Patient,Report,Screening} from '../types'
import {date,disclaimer,pct,person,resultLabel,score,uid} from '../utils'
import {jpeg,sampleSource} from './images'
export const reportService={
 async create(screeningId:string){
  const store=useStore.getState(),w=store.orgs[store.session?.orgId||'demo']
  const existing=w.reports.find(r=>r.screeningId===screeningId&&!r.archived);if(existing)return existing
  if(!w.screenings.some(s=>s.id===screeningId))throw new Error('Save the screening first.')
  const report={id:uid('RP'),screeningId,created:new Date().toISOString()}
  store.update(w=>({...w,reports:[report,...w.reports]}),'Report '+report.id+' generated','/app/reports/'+report.id);return report
 },
 async archive(id:string){useStore.getState().update(w=>({...w,reports:w.reports.map(r=>r.id===id?{...r,archived:true}:r)}),'Report '+id+' archived')},
 async download(r:Report,s:Screening,p:Patient|undefined,f:Facility){
  const [{jsPDF},{default:autoTable}]=await Promise.all([import('jspdf'),import('jspdf-autotable')])
  const doc=new jsPDF(), zone=f.timezone
  doc.setFontSize(26);doc.setTextColor('#0d766e');doc.text('ALNet',14,23)
  if(f.logo){try{doc.addImage(await jpeg(f.logo),'JPEG',166,12,28,25,undefined,'FAST')}catch{/* The facility name stays visible. */}}
  doc.setTextColor('#1e293b');doc.setFontSize(11);doc.text(doc.splitTextToSize([f.name,f.address,f.country,f.email,f.phone,f.website].filter(Boolean).join(' / '),140).slice(0,4),14,32)
  doc.setFontSize(15);doc.text('AML screening demonstration report',14,55)
  autoTable(doc,{startY:61,head:[['Record','Details']],body:[['Report ID',r.id],['Generated',date(r.created,true,zone)],['Patient',person(p)+' / '+s.patientId],['Date of birth / Gender',p?p.dob+' / '+p.gender:'Unavailable'],['Referring clinician',p?.clinician||'—'],['Patient facility',p?.facility||'—'],['Screening session',s.id+' / '+date(s.created,true,zone)],['Created by',s.author],['Simulated result',resultLabel(score(s))+' / Synthetic AML score '+pct(score(s))],['Model',s.model],['Samples',String(s.samples.length)],['Review status',s.review+' (simulated)'],['Reviewer',s.reviews.find(e=>e.status!=='Pending review')?.author||'Unassigned']],headStyles:{fillColor:'#0f766e'},tableWidth:182})
  autoTable(doc,{head:[['Image','Simulated result','Synthetic AML score']],body:s.samples.map((a,i)=>[a.name,resultLabel(s.scores[i]),pct(s.scores[i])]),headStyles:{fillColor:'#0f766e'}})
  if(s.reviews.length)autoTable(doc,{head:[['Review event','Demonstration note']],body:s.reviews.map(e=>[e.status+' / '+e.author+' / '+date(e.date,true,zone),e.note||'—']),headStyles:{fillColor:'#0f766e'}})
  const tableDoc=doc as typeof doc & {lastAutoTable:{finalY:number}}
  let y=tableDoc.lastAutoTable.finalY+10
  for(let i=0;i<s.samples.length;i++){
   if(i%4===0&&y+40>265){doc.addPage();y=20}
   let src=''
   try{src=await sampleSource(s.samples[i]);if(src)doc.addImage(await jpeg(src),'JPEG',14+(i%4)*46,y,37,32)}catch{/* An unavailable local image does not block the export. */}finally{if(src.startsWith('blob:'))URL.revokeObjectURL(src)}
   doc.setFontSize(8);doc.text('Sample '+(i+1),14+(i%4)*46,y+36)
   if(i%4===3||i===s.samples.length-1)y+=43
  }
  if(y>250){doc.addPage();y=20}
  doc.setFontSize(9);doc.text(doc.splitTextToSize(disclaimer,182),14,y+4)
  if(f.footer){const lines=doc.splitTextToSize(f.footer,182) as string[];let cursor=y+21;for(const line of lines){if(cursor>269){doc.addPage();cursor=20}doc.text(line,14,cursor);cursor+=4}}
  for(let page=1;page<=doc.getNumberOfPages();page++){doc.setPage(page);doc.setFontSize(11);doc.setTextColor('#b91c1c');doc.text('DEMONSTRATION — NOT FOR CLINICAL USE',105,9,{align:'center'});doc.setFontSize(35);doc.setTextColor('#d8a3a3');doc.saveGraphicsState();doc.setGState(doc.GState({opacity:.23}));doc.text('DEMONSTRATION',47,173,{angle:27});doc.restoreGraphicsState();doc.setFontSize(8);doc.text(String(page),194,287)}
  doc.save(r.id+'.pdf')
 }
}
