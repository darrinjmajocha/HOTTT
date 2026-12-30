import {validateTraining,validateProgress,setupTraining,sanitizeRoll} from './training.js'
import {canFinish,validateState,upgradeTimeline} from './boards.js'
import {cfg,roles,setup,migrate,validateOptions,validateSession,validateFields,record,recalculate,version} from './tabletop.js'
export {version}
export const floors=['1','2','3','4','5','A'], doors=[0,1,3,4]
export const copy=x=>JSON.parse(JSON.stringify(x))
export const on=(s,f)=>s.activities.filter(a=>a.floor===f).sort((a,b)=>a.order-b.order)
export const at=(s,i=s.pos)=>s.activities.find(a=>a.id===s.rooms[s.floor]?.[doors.indexOf(i)])
export const label=f=>cfg.training?.floorNames[f]||(f==='A'?'Tunnel':'Floor '+f)
export const iso=()=>new Date().toISOString()
export function check(ok,message='Invalid data'){if(!ok)throw Error(message)}
const str=x=>typeof x==='string', filled=x=>str(x)&&x.trim(), range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
function unique(xs,allowed){return Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(x=>allowed.includes(x))}
export function validatePack(p,boards={}){
 check(p?.type==='HOTTT-Pack'&&[1,2].includes(p.schema),'Expected a HOTTT-Pack, schema 1 or 2.')
 check(Array.isArray(p.activities)&&p.activities.length===24,'Expected 20 scenarios and four puzzles.')
 const legacy=p.activities.every(a=>a&&a.training===undefined)
 check(!legacy||!p.activities.every(a=>/^S(0[1-9]|1\d|20)$|^A[1-4]$/.test(a.id)&&a.badgeId&&a.useParticipantNames===false),'Reviewed entries require their training definitions and boards.')
 const ids=new Set()
 for(const a of p.activities){
  check(filled(a?.id)&&!ids.has(a.id)&&floors.includes(a.floor),'Invalid floor or duplicate/missing ID.')
  ids.add(a.id)
  check(filled(a.title)&&filled(a.description)&&filled(a.debrief)&&['summary','extra','materials','debriefTitle'].every(k=>str(a[k]))&&typeof a.enabled==='boolean','Missing or invalid fields for '+a.id)
  check(Array.isArray(a.roles)&&(a.floor==='A'||a.roles.length)&&a.roles.every(r=>filled(r?.name)&&range(r.quantity,1,999)),'Check role names and quantities for '+a.id)
  validateFields(a)
  validateTraining(a,legacy)
  if(a.training?.board?.kind==='timeline'&&a.training.board.methods)upgradeTimeline(a,boards[a.id])
  if(a.id==='S19'&&a.training){
   a.description=a.description.replace('Your facilitator identifies this as an emergency. Talk through the first minute together.', 'In this exercise, Taylor needs emergency help now. What would you say to Taylor, and how would the two of you arrange help in the first minute?')
   for(const x of a.training.narrated)if(x.cue==='The facilitator narrates. No one performs a crisis.')x.cue='Read Taylor’s part as narration. No one performs a crisis.'
  }
 }
 for(const f of floors)check(on(p,f).every((a,i)=>a.order===i+1)&&on(p,f).length===4,label(f)+' needs four entries ordered 1 to 4.')
 return p.activities
}
export function validateSettings(o){
 validateOptions(o)
 check(['Hidden','Title Only','Title and Summary'].includes(o.visibility)&&['Standard','Large','Extra Large'].includes(o.textSize)&&['Off','Elapsed','Countdown'].includes(o.timer)&&range(o.minutes,1,999)&&range(o.musicVolume,0,100)&&range(o.sfxVolume,0,100)&&['randomize','unlockAll','reduced','music','sfx'].every(k=>typeof o[k]==='boolean'),'Invalid presentation, gameplay or audio settings.')
 check(Array.isArray(o.requirements)&&o.requirements.length===4&&o.requirements.every(x=>range(x,0,4))&&range(o.milestone,1,4),'Check floor thresholds (0–4) and milestone (1–4).')
}
export function fresh(name,settings,activities){
 return setup({type:'HOTTT-Save',schema:2,version,name,created:iso(),lastPlayed:null,settings:copy(settings),activities:copy(activities),rooms:{},seed:null,floor:'1',pos:2,screen:'floor',active:null,completed:[],unlocked:['1','A'],seen:[],pending:[],celebrate:false,intro:true})
}
function assignmentOrder(s,f){
 const ids=on(s,f).map(a=>a.id)
 return f==='A'&&ids.every(id=>/^A[1-4]$/.test(id))?ids.sort():ids
}
export function assign(s,seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 s.seed=seed
 // Mulberry32, with a separate Fisher-Yates pass for each floor.
 function random(){
  seed=(seed+0x6D2B79F5)|0
  let t=Math.imul(seed^seed>>>15,1|seed)
  t=t+Math.imul(t^t>>>7,61|t)^t
  return ((t^t>>>14)>>>0)/4294967296
 }
 for(const f of floors){
  const ids=assignmentOrder(s,f)
  if(f!=='A'&&s.settings.randomize)for(let i=3;i>0;i--){
   const j=Math.floor(random()*(i+1))
   ;[ids[i],ids[j]]=[ids[j],ids[i]]
  }
  s.rooms[f]=ids
 }
}
export function stats(s,f){
 const list=s.activities.filter(a=>a.enabled&&(!f||a.floor===f))
 const done=list.filter(a=>s.completed.includes(a.id))
 const total=list.length,n=done.length,p=done.filter(a=>a.floor==='A').length
 return {n,total,p,r:n-p,percent:total?Math.floor(n*100/total):0,full:!!total&&n===total}
}
export const needed=(s,i)=>Math.min(stats(s,floors[i]).total,i===4?s.settings.milestone:s.settings.requirements[i])
export function earned(s){
 const result=['1','A']
 for(let i=0;i<4;i++){
  if(stats(s,floors[i]).n<needed(s,i))break
  result.push(floors[i+1])
 }
 return result
}
export const accessible=(s,f)=>s.settings.unlockAll||s.unlocked.includes(f)
export function home(s){
 if(s.screen==='activity'&&s.round&&!s.completed.includes(s.active)&&at(s)?.training&&at(s).id===s.active){
  s.casts=s.casts.filter(x=>x.id!==s.active)
  s.casts.push({id:s.active,interaction:s.round.interaction,cast:[...s.round.cast],optional:s.round.optional})
 }
 Object.assign(s,{screen:'floor',active:null,celebrate:false,round:null})}
function tunnelDue(s){
 return !s.tunnelVisited&&stats(s).r>=3&&stats(s,'A').total>0
}
export function evaluate(s){
 if(s.seed===null)return
 s.unlocked=earned(s)
 if(!accessible(s,s.floor)){home(s);s.floor='1';s.pos=2}
 const events=s.unlocked.slice(2)
 const goal=needed(s,4)
 if(stats(s).full){
  events.push('full')
  if(!s.seen.includes('milestone'))s.seen.push('milestone')
 }else if(goal&&stats(s,'5').n>=goal)events.push('milestone')
 if(tunnelDue(s))events.push('tunnel')
 s.pending=events.filter(k=>!s.seen.includes(k))
}
export function complete(s){
 const a=at(s)
 if(s.screen!=='activity'||!a?.enabled||a.id!==s.active||s.completed.includes(s.active)||!s.round)return false
 if(a.training?.board){
  const w=s.boards[a.id],deck=w?.local?s.localDeck:null
  if(!w)return false
  validateState(a,w,deck)
  if(!canFinish(a.training.board,w,deck))return false
 }else if(a.training){
  if(!s.starts.some(x=>x.id===a.id))return false
  if(!s.round.optional)roles(a,s.round.interaction).forEach((r,i)=>{if(a.training.optionalRoleIds.includes(r.id))s.round.cast[i]=''})
 }
 record(s,a,s.round.cast,s.round.interaction)
 s.casts=s.casts.filter(x=>x.id!==s.active)
 s.completed.push(s.active)
 s.celebrate=true
 s.screen='debrief'
 evaluate(s)
 return true
}
function canonical(x){
 if(Array.isArray(x))return x.map(canonical)
 if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]))
 return x
}
export function sameContent(a,b){
 function material({order,enabled,diceOverrides,...rest}){
  if(diceOverrides&&Object.keys(diceOverrides).length)rest.diceOverrides=diceOverrides
  return JSON.stringify(canonical(rest))
 }
 return !!a&&!!b&&material(a)===material(b)
}
export function replaceContent(s,items,reset){
 const old=s.activities
 // Only identical content keeps credit. Keep occupied door positions by default order.
 const equal=sameContent
 const keepState=id=>equal(old.find(a=>a.id===id),items.find(a=>a.id===id))
 if(reset)setupTraining(s)
 else{
  s.starts=s.starts.filter(x=>keepState(x.id))
  s.casts=s.casts.filter(x=>keepState(x.id))
  for(const id of Object.keys(s.boards))if(!keepState(id))delete s.boards[id]
  if(!old.some(a=>a.training?.board?.kind==='leadership'&&keepState(a.id))){s.localDeck=null;s.missingDeck=false}
 }
 s.completed=reset?[]:s.completed.filter(id=>equal(old.find(a=>a.id===id),items.find(a=>a.id===id)))
 if(reset){s.seen=[];s.floor='1';s.pos=2}
 if(s.seed!==null)for(const f of floors){
  const next=on({activities:items},f)
  if(f==='A'){s.rooms.A=assignmentOrder({activities:items},f);continue}
  const keep=s.rooms[f].filter(id=>next.some(a=>a.id===id))
  const free=next.filter(a=>!keep.includes(a.id))
  s.rooms[f]=s.rooms[f].map(id=>keep.includes(id)?id:free.shift().id)
 }
 s.activities=copy(items)
 s.records=s.records.filter(x=>s.completed.includes(x.activity))
 recalculate(s)
 if(reset||s.active&&(!at(s)?.enabled||at(s).id!==s.active||!equal(old.find(a=>a.id===s.active),at(s)))){s.round=null;home(s)}
 evaluate(s)
}
export function validateSave(s){
 const upgrading=s?.version!==version
 migrate(s)
 check(s?.type==='HOTTT-Save'&&s.schema===2&&s.version===version,'Expected a HOTTT save from v0.1.0, v0.2.0, v0.3.0, v0.3.1, v0.3.2, v0.3.3 or v0.3.4.')
 validatePack({type:'HOTTT-Pack',schema:1,activities:s.activities},s.boards)
 validateSettings(s.settings)
 check(filled(s.name)&&str(s.created)&&Number.isFinite(Date.parse(s.created))&&floors.includes(s.floor)&&range(s.pos,0,4)&&[s.celebrate,s.intro].every(x=>typeof x==='boolean'),'Invalid file name, date or destination.')
 const events=['2','3','4','5','milestone','full','tunnel']
 check(unique(s.completed,s.activities.map(a=>a.id))&&unique(s.unlocked,floors)&&unique(s.pending,events)&&unique(s.seen,events)&&s.rooms&&typeof s.rooms==='object'&&!Array.isArray(s.rooms),'Invalid progress or notification records.')
 if(s.seed===null){
  check(s.lastPlayed===null&&!Object.keys(s.rooms).length&&!s.completed.length&&!s.pending.length&&!s.seen.length&&s.pos===2&&s.floor==='1'&&s.screen==='floor'&&s.unlocked.join()==='1,A','Invalid fresh file.')
 }else{
  check(range(s.seed,0,4294967295)&&str(s.lastPlayed)&&Number.isFinite(Date.parse(s.lastPlayed))&&s.unlocked.join()===earned(s).join()&&accessible(s,s.floor),'Inconsistent session progress.')
  for(const f of floors)check(unique(s.rooms[f],on(s,f).map(a=>a.id))&&s.rooms[f].length===4,'Invalid assignments on '+label(f))
  if(upgrading&&tunnelDue(s)&&!s.seen.includes('tunnel')&&!s.pending.includes('tunnel'))s.pending.push('tunnel')
  const expected=copy(s);evaluate(expected)
  check(expected.pending.join()===s.pending.join()&&expected.seen.join()===s.seen.join(),'Inconsistent notifications.')
 }
 check(s.screen==='floor'?s.active===null:['assignment','activity','debrief'].includes(s.screen)&&at(s)?.enabled&&at(s).id===s.active,'Invalid active room.')
 check(s.screen!=='assignment'||!s.completed.includes(s.active),'Cannot assign a review.')
 validateSession(s)
 validateProgress(s)
 if(s.active)sanitizeRoll(s,at(s))
 check((s.screen!=='debrief'||s.completed.includes(s.active))&&(!s.celebrate||s.screen==='debrief'),'Invalid debrief.')
 return s
}
export function roll(max){return Math.floor(Math.random()*max)+1}
