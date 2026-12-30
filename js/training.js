import {validateBoard,validateDeck,validateState,makeBoard,canFinish} from './boards.js'
import {cfg,roles,validInteraction,newRound,person} from './tabletop.js'
const need=(ok,why)=>{if(!ok)throw Error(why)}
const text=x=>typeof x==='string'&&!!x.trim()
const unique=xs=>Array.isArray(xs)&&new Set(xs).size===xs.length
const strings=xs=>Array.isArray(xs)&&xs.every(text)
const bool=x=>typeof x==='boolean'
const story=/^S(0[1-9]|1\d|20)$/
const board=/^A[1-4]$/
export function validateConfig(c){
 need(text(c?.revision)&&text(c.opening)&&strings(c.beforePlay)&&c.beforePlay.length&&strings(c.groupDebrief)&&c.groupDebrief.length===3&&
  text(c.boardIntro)&&['1','2','3','4','5','A'].every(k=>text(c.floorNames?.[k])&&!/[<>]/.test(c.floorNames[k])),'Check the opening, debrief and labels in training.json.')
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
 const actors=roles(a).filter(r=>r.type==='actor'&&!r.narrated).map(r=>r.id)
 const refs=xs=>unique(xs)&&xs.every(id=>actors.includes(id))
 need(!board.test(a.id)&&['guided','discussion','role-play'].includes(t.mode)&&!t.board&&(t.observer===undefined||text(t.observer))&&text(a.notice)&&bool(t.sensitive)&&(t.residentEncounter===undefined||bool(t.residentEncounter))&&
  strings(t.offstage)&&Array.isArray(t.narrated)&&t.narrated.every(x=>text(x?.name)&&text(x.cue))&&(t.rollHint===undefined||typeof t.rollHint==='string')&&
  refs(t.reactionTargets)&&refs(t.optionalRoleIds)&&(!t.allowChecks.includes('reaction')||t.reactionTargets.length)&&
  a.roles.every(r=>r.id&&r.type&&r.quantity===1&&r.motivations?.length&&strings(r.motivations)),bad)
 const number=story.test(a.id)?Number(a.id.slice(1)):0
 need((t.mode==='role-play'||!t.allowChecks.length)&&(!t.allowTimer||!t.sensitive&&t.mode==='role-play'&&number<11&&number!==7)&&
  (number<11||t.allowChecks.every(k=>number===13&&k==='reaction')),'This activity cannot use that timer or check.')
}
export function setupTraining(s){
 return Object.assign(s,{starts:[],tunnelVisited:false,doorRA:'',drawn:[],boards:{},casts:[],reportRepo:true,localDeck:null,missingDeck:false})
}
export function validateProgress(s){
 const get=id=>s.activities.find(a=>a.id===id)
 need(bool(s.tunnelVisited)&&bool(s.reportRepo)&&bool(s.missingDeck)&&Array.isArray(s.starts)&&s.starts.every(x=>{
  const a=get(x?.id)
  return a?.training&&a.floor!=='A'
 })&&unique(s.starts.map(x=>x.id)),'Invalid story history.')
 need(Array.isArray(s.casts)&&unique(s.casts.map(x=>x?.id))&&s.casts.every(x=>{
  const a=get(x?.id)
  return a?.training&&validInteraction(a,x.interaction)&&!s.completed.includes(x.id)&&bool(x.optional)&&Array.isArray(x.cast)&&
   unique(x.cast.filter(Boolean))&&x.cast.every(id=>id===''||s.roster.some(p=>p.id===id))&&(a.floor==='A'||x.cast.length===roles(a,x.interaction).length)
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
  need(bool(r.optional),'Check the current preparation.')
  if(s.screen!=='assignment'&&a.floor!=='A')need(s.starts.some(x=>x.id===a.id),'Missing story start.')
 }
}
export function prepare(s,a){
 if(s.completed.includes(a.id))return
 const saved=s.casts.find(x=>x.id===a.id)
 if(saved){
  const cast=s.settings.profiles?saved.cast.map(id=>person(s,id)?.active?id:''):[]
  s.round=newRound(a,{interaction:saved.interaction,cast:a.floor==='A'?cast.filter(Boolean):cast})
  s.round.optional=saved.optional
 }
 if(a.floor!=='A'&&s.settings.profiles&&person(s,s.doorRA)?.active){
  const lead=roles(a,s.round.interaction).findIndex(r=>r.type==='responding-ra')
  if(lead!==-1){
   const cast=s.round.cast,prior=cast.indexOf(s.doorRA)
   if(prior!==-1)cast[prior]=cast[lead]
   cast[lead]=s.doorRA
  }
 }
}
export function begin(s,a){
 if(a.floor==='A'){
  s.tunnelVisited=true
  if(a.training?.board&&!s.boards[a.id]&&!(s.missingDeck&&a.training.board.kind==='leadership')){
   s.boards[a.id]=makeBoard(a,a.training.board.kind==='leadership'?s.localDeck:null)
  }
  return
 }
 // A manually assigned lead or co-lead has also had an invitation this rotation.
 roles(a,s.round.interaction).forEach((r,i)=>{
  const id=s.round.cast[i]
  if(r.type==='responding-ra'&&id&&!s.drawn.includes(id))s.drawn.push(id)
 })
 s.doorRA=''
 if(a.training&&!s.starts.some(x=>x.id===a.id))s.starts.push({id:a.id})
}
export function resetScenario(s,a){
 if(!a||s.active!==a.id||s.screen!=='activity'||a.floor==='A'||s.completed.includes(a.id))return false
 const previous=s.round
 s.round=newRound(a,previous)
 s.round.optional=previous.optional
 s.round.cast=s.round.cast.map(id=>s.settings.profiles&&person(s,id)?.active?id:'')
 s.casts=s.casts.filter(row=>row.id!==a.id)
 s.screen='assignment'
 return true
}
export function permit(s,a,kind,target){
 if(!a||!s.settings[kind]||!['context','resource','outcome','reaction','free'].includes(kind))return false
 if(kind==='reaction'&&s.round?.interaction==='talk-through')return false
 if(a.training&&!a.training.allowChecks.includes(kind))return false
 if(kind!=='reaction'||target===undefined)return true
 return target===-1?!a.training:!!roles(a)[target]&&(!a.training||a.training.reactionTargets.includes(roles(a)[target].id))
}
export function sanitizeRoll(s,a){
 const r=s.round
 if(!r)return
 const d=r.result
 if(d&&!permit(s,a,d.kind,d.target))r.result=null
 roles(a,r.interaction).forEach((role,i)=>{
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
