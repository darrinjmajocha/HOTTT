import {setup,migrate,validateOptions,validateSession,validateFields,record,recalculate,newRound} from './tabletop.js'
export const version='0.2.0', floors=['1','2','3','4','5','A'], doors=[0,1,3,4]
export const copy=x=>JSON.parse(JSON.stringify(x))
export const on=(s,f)=>s.activities.filter(a=>a.floor===f).sort((a,b)=>a.order-b.order)
export const at=(s,i=s.pos)=>s.activities.find(a=>a.id===s.rooms[s.floor]?.[doors.indexOf(i)])
export const label=f=>f==='A'?'A Level':'Floor '+f
export const iso=()=>new Date().toISOString()
export function check(ok,message='Invalid data'){if(!ok)throw Error(message)}
const str=x=>typeof x==='string', filled=x=>str(x)&&x.trim(), range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
function unique(xs,allowed){return Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(x=>allowed.includes(x))}
export function validatePack(p){
 check(p?.type==='HOTTT-Pack'&&[1,2].includes(p.schema),'Expected a HOTTT-Pack, schema 1 or 2.')
 check(Array.isArray(p.activities)&&p.activities.length===24,'Expected 20 scenarios and four puzzles.')
 const ids=new Set()
 for(const a of p.activities){
  check(filled(a?.id)&&!ids.has(a.id)&&floors.includes(a.floor),'Invalid floor or duplicate/missing ID.')
  ids.add(a.id)
  check(filled(a.title)&&filled(a.description)&&filled(a.debrief)&&['summary','extra','materials','debriefTitle'].every(k=>str(a[k]))&&typeof a.enabled==='boolean','Missing or invalid fields for '+a.id)
  check(Array.isArray(a.roles)&&(a.floor==='A'||a.roles.length)&&a.roles.every(r=>filled(r?.name)&&range(r.quantity,1,999)),'Check role names and quantities for '+a.id)
  validateFields(a)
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
  const ids=on(s,f).map(a=>a.id)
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
export function home(s){Object.assign(s,{screen:'floor',active:null,celebrate:false,round:null})}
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
 s.pending=events.filter(k=>!s.seen.includes(k))
}
export function complete(s){
 if(s.screen!=='activity'||s.completed.includes(s.active))return
 const a=at(s)
 if(!s.round)s.round=newRound(a)
 record(s,a,s.round.cast)
 s.completed.push(s.active)
 s.celebrate=true
 s.screen='debrief'
 evaluate(s)
}
export function replaceContent(s,items,reset){
 const old=s.activities
 // Only identical content keeps credit. Keep occupied door positions by default order.
 const equal=(a,b)=>a&&b&&['id','floor','title','description','summary','extra','materials','debrief','debriefTitle','notice','context','useParticipantNames'].every(k=>a[k]===b[k])&&JSON.stringify(a.roles)===JSON.stringify(b.roles)
 s.completed=reset?[]:s.completed.filter(id=>equal(old.find(a=>a.id===id),items.find(a=>a.id===id)))
 if(reset){s.seen=[];s.floor='1';s.pos=2}
 if(s.seed!==null)for(const f of floors){
  const next=on({activities:items},f)
  const keep=s.rooms[f].filter(id=>next.some(a=>a.id===id))
  const free=next.filter(a=>!keep.includes(a.id))
  s.rooms[f]=s.rooms[f].map(id=>keep.includes(id)?id:free.shift().id)
 }
 s.activities=copy(items)
 s.records=s.records.filter(x=>s.completed.includes(x.activity))
 recalculate(s)
 if(reset||s.active&&(!at(s)?.enabled||at(s).id!==s.active||!equal(old.find(a=>a.id===s.active),at(s))))home(s)
 evaluate(s)
}
export function validateSave(s){
 migrate(s)
 check(s?.type==='HOTTT-Save'&&s.schema===2&&s.version===version,'Expected a HOTTT save from v0.1.0 or v0.2.0.')
 validatePack({type:'HOTTT-Pack',schema:1,activities:s.activities})
 validateSettings(s.settings)
 check(filled(s.name)&&str(s.created)&&Number.isFinite(Date.parse(s.created))&&floors.includes(s.floor)&&range(s.pos,0,4)&&[s.celebrate,s.intro].every(x=>typeof x==='boolean'),'Invalid file name, date or destination.')
 const events=['2','3','4','5','milestone','full']
 check(unique(s.completed,s.activities.map(a=>a.id))&&unique(s.unlocked,floors)&&unique(s.pending,events)&&unique(s.seen,events)&&s.rooms&&typeof s.rooms==='object'&&!Array.isArray(s.rooms),'Invalid progress or notification records.')
 if(s.seed===null){
  check(s.lastPlayed===null&&!Object.keys(s.rooms).length&&!s.completed.length&&!s.pending.length&&!s.seen.length&&s.pos===2&&s.floor==='1'&&s.screen==='floor'&&s.unlocked.join()==='1,A','Invalid fresh file.')
 }else{
  check(range(s.seed,0,4294967295)&&str(s.lastPlayed)&&Number.isFinite(Date.parse(s.lastPlayed))&&s.unlocked.join()===earned(s).join()&&accessible(s,s.floor),'Inconsistent session progress.')
  for(const f of floors)check(unique(s.rooms[f],on(s,f).map(a=>a.id))&&s.rooms[f].length===4,'Invalid assignments on '+label(f))
  const expected=copy(s);evaluate(expected)
  check(expected.pending.join()===s.pending.join()&&expected.seen.join()===s.seen.join(),'Inconsistent notifications.')
 }
 check(s.screen==='floor'?s.active===null:['assignment','activity','debrief'].includes(s.screen)&&at(s)?.enabled&&at(s).id===s.active,'Invalid active room.')
 check(s.screen!=='assignment'||!s.completed.includes(s.active),'Cannot assign a review.')
 validateSession(s)
 check((s.screen!=='debrief'||s.completed.includes(s.active))&&(!s.celebrate||s.screen==='debrief'),'Invalid debrief.')
 return s
}
export function roll(max){return Math.floor(Math.random()*max)+1}
