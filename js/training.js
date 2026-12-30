import {validateBoard,validateDeck,validateState,makeBoard,canFinish} from './boards.js'
import {cfg,roles} from './tabletop.js'
const need=(ok,why)=>{if(!ok)throw Error(why)}
const text=x=>typeof x==='string'&&!!x.trim()
const unique=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length
const strings=xs=>Array.isArray(xs)&&xs.every(text)
const bool=x=>typeof x==='boolean'
const story=/^S(0[1-9]|1\d|20)$/
const board=/^A[1-4]$/
export function validateConfig(c){
 const r=c?.access
 need(text(c?.revision)&&text(c.opening)&&strings(c.beforePlay)&&c.beforePlay.length&&strings(c.groupDebrief)&&c.groupDebrief.length===3&&
  text(c.simulationReminder)&&text(c.boardIntro)&&['1','2','3','4','5','A'].every(k=>text(c.floorNames?.[k])&&!/[<>]/.test(c.floorNames[k]))&&
  strings(r?.options)&&unique(r.options)&&r.options.length&&text(r.prompt)&&text(r.afterWindow)&&r.target===2&&
  JSON.stringify(r.window)==='[3,6]'&&scheduleOK(r.suggestedPlays,r),'Check the opening, access options, labels and schedule in training.json.')
}
function scheduleOK(xs,r=cfg.training.access){
 return unique(xs)&&xs.length===r.target&&xs.every(x=>Number.isInteger(x)&&x>=r.window[0]&&x<=r.window[1])
}
export function validateTraining(a,legacy=false){
 const t=a.training
 if(t===undefined&&(legacy||!story.test(a.id)&&!board.test(a.id)))return
 need(/^[A-Za-z][\w-]*$/.test(a.id)&&!Object.hasOwn(Object.prototype,a.id),'Choose a stable activity ID beginning with a letter.')
 const bad='Check training fields and role references for '+a.id+'.'
 need(t?.version===1&&text(t.prepTopic)&&bool(t.allowTimer)&&unique(t.allowChecks)&&t.allowChecks.every(x=>['reaction','resource','context','outcome'].includes(x))&&Number.isSafeInteger(t.workbookPage)&&t.workbookPage>0,bad)
 if(a.floor==='A'){
  need(!story.test(a.id)&&t.mode==='board'&&text(t.group)&&!t.allowTimer&&!t.allowChecks.length&&t.board,a.id+' needs a complete collaborative board.')
  validateBoard(a);return
 }
 const actors=roles(a).filter(r=>r.type==='actor').map(r=>r.id)
 const refs=xs=>unique(xs)&&xs.every(id=>actors.includes(id))
 need(!board.test(a.id)&&['guided','discussion','role-play'].includes(t.mode)&&!t.board&&text(t.observer)&&text(a.notice)&&bool(t.sensitive)&&bool(t.residentEncounter)&&
  strings(t.offstage)&&Array.isArray(t.narrated)&&t.narrated.every(x=>text(x?.name)&&text(x.cue))&&(t.rollHint===undefined||typeof t.rollHint==='string')&&
  refs(t.reactionTargets)&&refs(t.optionalRoleIds)&&(!t.allowChecks.includes('reaction')||t.reactionTargets.length)&&
  a.roles.every(r=>r.id&&r.type&&r.quantity===1&&r.motivations?.length&&strings(r.motivations)),bad)
 const number=story.test(a.id)?Number(a.id.slice(1)):0
 need((t.mode==='role-play'||!t.allowChecks.length)&&(!t.allowTimer||!t.sensitive&&t.mode==='role-play'&&number<11&&number!==7)&&
  (number<11||t.allowChecks.every(k=>number===13&&k==='reaction')),'This activity cannot use that timer or check.')
}
export function setupTraining(s){
 return Object.assign(s,{starts:[],schedule:[...cfg.training.access.suggestedPlays],verified:false,boards:{},casts:[],reportRepo:true,localDeck:null,missingDeck:false})
}
export function validateProgress(s){
 const get=id=>s.activities.find(a=>a.id===id)
 need(scheduleOK(s.schedule)&&bool(s.verified)&&bool(s.reportRepo)&&bool(s.missingDeck)&&Array.isArray(s.starts)&&s.starts.every(x=>{
  const a=get(x?.id)
  return a?.training&&a.floor!=='A'&&bool(x.encounter)&&(!x.encounter||a.training.residentEncounter)&&
   (x.preference===''||cfg.training.access.options.includes(x.preference))&&(!x.encounter||x.preference)
 })&&unique(s.starts.map(x=>x.id)),'Invalid access schedule or story history.')
 need(Array.isArray(s.casts)&&unique(s.casts.map(x=>x?.id))&&s.casts.every(x=>{
  const a=get(x?.id)
  return a?.training&&!s.completed.includes(x.id)&&bool(x.optional)&&Array.isArray(x.cast)&&
   unique(x.cast.filter(Boolean))&&x.cast.every(id=>id===''||s.roster.some(p=>p.id===id))&&(a.floor==='A'||x.cast.length===roles(a).length)
 }),'Check unfinished assignments.')
 const leadership=s.activities.find(a=>a.training?.board?.kind==='leadership')
 if(s.localDeck!==null){
  need(leadership&&!s.missingDeck,'Check the local leadership board.')
  validateDeck(s.localDeck,leadership.training.board)
 }
 need(s.boards&&typeof s.boards==='object'&&!Array.isArray(s.boards),'Invalid board progress.')
 for(const [id,w] of Object.entries(s.boards)){
  const a=get(id)
  need(a?.training?.board&&w&&w.local===(a===leadership&&!!s.localDeck),'Unknown board or missing deck.')
  validateState(a,w,w.local?s.localDeck:null)
 }
 for(const a of s.activities.filter(x=>x.training?.board&&(s.completed.includes(x.id)||s.active===x.id&&s.screen!=='assignment'))){
  if(s.missingDeck&&a===leadership)continue
  const w=s.boards[a.id]
  need(w&&(!s.completed.includes(a.id)||canFinish(a.training.board,w,w.local?s.localDeck:null)),'Missing or unfinished board for '+a.id)
 }
 if(s.active&&get(s.active).training){
  const r=s.round,a=get(s.active)
  need(bool(r.optional)&&bool(r.encounter)&&(r.preference===''||cfg.training.access.options.includes(r.preference)),'Check the current preparation.')
  if(s.screen!=='assignment'&&a.floor!=='A')need(s.starts.some(x=>x.id===a.id),'Missing story start.')
 }
}
export function accessPlan(s,a){
 const r=cfg.training.access,[from,to]=r.window
 const prior=s.starts.find(x=>x.id===a.id)
 const play=prior?s.starts.indexOf(prior)+1:s.starts.length+1
 const count=s.starts.slice(from-1,to).filter(x=>x.encounter).length
 const left=Math.max(0,r.target-count),window=play>=from&&play<=to
 const required=!prior&&window&&left>0&&left>=to-play+1
 const due=window&&left>0&&s.schedule.filter(x=>x<=play).length>count
 const eligible=a.training.residentEncounter&&(!a.training.optionalRoleIds.length||s.round.optional)
 const encounter=prior?prior.encounter:eligible&&(required||due||play>to&&(play-to)%2===1)
 return {prior,play,count,left,required,due,eligible,encounter,window}
}
export function prepare(s,a){
 if(!a.training)return
 const saved=s.casts.find(x=>x.id===a.id)
 if(saved&&s.settings.profiles){
  s.round.cast=saved.cast.map(id=>s.roster.some(x=>x.active&&x.id===id)?id:'')
  if(a.floor==='A')s.round.cast=s.round.cast.filter(Boolean)
  s.round.optional=saved.optional
 }
 if(a.floor==='A')return
 const p=accessPlan(s,a)
 s.round.encounter=p.encounter
 s.round.preference=p.prior?.preference||''
 if(p.prior?.encounter&&a.training.optionalRoleIds.length)s.round.optional=true
}
export function begin(s,a){
 if(!a.training)return
 if(a.floor==='A'){
  if(!s.boards[a.id]&&!(s.missingDeck&&a.training.board.kind==='leadership')){
   s.boards[a.id]=makeBoard(a,a.training.board.kind==='leadership'?s.localDeck:null)
  }
  return
 }
 const p=accessPlan(s,a),r=s.round
 need(p.prior||!p.required||p.eligible&&r.encounter,'This play is needed for a resident encounter. Confirm an interaction or choose another room. Anyone may pass.')
 need(!r.encounter||p.eligible&&cfg.training.access.options.includes(r.preference),'Confirm a communication preference for the fictional resident or change the encounter.')
 const row={id:a.id,encounter:r.encounter,preference:r.preference}
 if(!p.prior)s.starts.push(row)
 else Object.assign(p.prior,row)
}
export function permit(s,a,kind,target){
 if(!a||!s.settings[kind]||!['context','resource','outcome','reaction','free'].includes(kind))return false
 if(a.training&&!a.training.allowChecks.includes(kind))return false
 if(kind!=='reaction'||target===undefined)return true
 return target===-1?!a.training:!!roles(a)[target]&&(!a.training||a.training.reactionTargets.includes(roles(a)[target].id))
}
export function sanitizeRoll(s,a){
 const r=s.round
 if(!r)return
 const d=r.result
 if(d&&!permit(s,a,d.kind,d.target))r.result=null
 roles(a).forEach((role,i)=>{
  if(!permit(s,a,'reaction',i)&&a.floor!=='A'){
   r.reactions[i]='';r.pinned[i]=false
   if(a.training)r.styles[i]=''
  }
 })
}
export function portable(s){
 const out=JSON.parse(JSON.stringify(s))
 if(out.localDeck){
  for(const [id,w] of Object.entries(out.boards))if(w.local)delete out.boards[id]
  out.localDeck=null;out.missingDeck=true
 }
 return out
}
