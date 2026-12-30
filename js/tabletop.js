import {permit,setupTraining,validateConfig} from './training.js'
// Session-only state lives in roster, records and round. Never attach it to a role definition.
export const cfg={}
export const version='0.3.4'
export const noticeFor=(a,kind)=>kind==='talk-through'&&a.notice==='General role-play'?'General scenario':a.notice
export const interactionNames={'role-play':'Role-Play','talk-through':'Talk-Through'}
export const defaultInteraction=a=>a.floor==='A'?'puzzle':'role-play'
export const validInteraction=(a,kind)=>kind===defaultInteraction(a)||a.floor!=='A'&&kind==='talk-through'
export const modes=['predetermined','participant choice','facilitator choice','random','freestyle','open-ended']
export const checks=['context','resource','outcome']
export const flags=['profiles','randomRoles','prioritize','activityBadges','achievements','badgeNotice','weighted','downloads','qr','reaction','free',...checks]
const str=v=>typeof v==='string'
const id=v=>str(v)&&/^[A-Za-z][\w-]*$/.test(v)
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
const valid=(test,message)=>{if(!test)throw Error(message)}
const unique=xs=>new Set(xs).size===xs.length
const optText=x=>x===undefined||str(x)
export const person=(s,key)=>s.roster.find(p=>p.id===key)
export const nameOf=(s,p)=>p.name+(s.roster.filter(x=>x.name===p.name).length>1?' · '+(s.roster.indexOf(p)+1):'')
export function localDate(now=new Date()){
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
export const style=id=>cfg.styles.find(v=>v.id===id)
export const face=id=>cfg.reactions.faces.find(v=>v.id===id)
export const badge=id=>cfg.badges.find(v=>v.id===id)
export const category=r=>r.type==='responding-ra'?'ra':'actor'
export const pick=xs=>xs[Math.floor(Math.random()*xs.length)]
export function configure(data){
 Object.assign(cfg,data)
 if(data.training)validateConfig(data.training)
 valid(cfg.people.maximum>0&&cfg.people.colors.every(c=>/^#[\da-f]{6}$/i.test(c.hex))&&cfg.people.colors.length,'Check participants.json')
 valid(cfg.styles.every(x=>id(x.id))&&style('freestyle')&&cfg.reactions.faces.length===6,'Check interaction styles and reaction faces')
 valid(cfg.badges.every(x=>id(x.id)&&Number.isSafeInteger(x.code)&&x.code>0)&&unique(cfg.badges.map(x=>x.id))&&unique(cfg.badges.map(x=>x.code)),'Badge keys and passport codes must be unique')
}
export function setup(s){
 Object.assign(s,{roster:[],records:[],round:null,sessionDate:null,rosterReady:false})
 return setupTraining(s)
}
export function migrate(s){
 if(s?.type==='HOTTT-Save'&&s.schema===1&&s.version==='0.1.0'){
  setup(s)
  s.schema=2;s.version='0.2.0'
  for(const key of [...flags,'diceMin','diceMax'])s.settings[key]=cfg.defaults[key]
  s.rosterReady=!!s.lastPlayed
  s.sessionDate=s.lastPlayed?localDate(new Date(s.lastPlayed)):null
  if(s.active)s.round=newRound(s.activities.find(a=>a.id===s.active))
 }
 if(s?.type==='HOTTT-Save'&&s.schema===2&&s.version==='0.2.0'){
  setupTraining(s)
  if(s.round)s.round.optional=false
  s.version='0.3.0'
 }
 if(s?.type==='HOTTT-Save'&&s.schema===2&&s.version==='0.3.0'){
  // Preserve the authored bank, participation and board state. Old rooms used Role-Play.
  const upgrade=(x,key)=>{
   const a=s.activities.find(a=>a.id===key)
   if(a)x.interaction=defaultInteraction(a)
  }
  if(s.round){
   upgrade(s.round,s.active)
   delete s.round.encounter
   delete s.round.preference
  }
  for(const x of s.records)upgrade(x,x.activity)
  for(const x of s.casts)upgrade(x,x.id)
  for(const x of s.starts){delete x.encounter;delete x.preference}
  delete s.schedule
  s.doorRA='';s.drawn=[]
  s.version='0.3.1'
 }
 // The first 0.3.1 build was distributed with the version string 0.3.5.
 if(s?.type==='HOTTT-Save'&&s.schema===2&&['0.3.1','0.3.5'].includes(s.version)){
  const rename=(obj,old,key)=>{
   if(Object.hasOwn(obj,old)){
    obj[key]??=obj[old]
    delete obj[old]
   }
  }
  rename(s.settings,'stickers','activityBadges')
  rename(s.settings,'stickerNotice','badgeNotice')
  for(const p of s.roster)rename(p,'stickers','activityBadges')
  for(const row of s.records){
   rename(row,'sticker','activityBadge')
   row.contributors=[]
  }
  delete s.verified
  s.version='0.3.2'
 }
 if(s?.type==='HOTTT-Save'&&s.schema===2&&s.version==='0.3.2'){
  // Append narration slots without shifting any existing actor or RA indices.
  function expand(row,key){
   const a=s.activities.find(x=>x.id===key)
   if(row.interaction!=='role-play'||!a?.training?.narrated?.length)return
   const count=a.training.narrated.length
   if(row.cast.length!==roles(a).length-count)return
   for(let i=0;i<count;i++){
    row.cast.push('')
    if(row===s.round){row.styles.push('');row.reactions.push('');row.pinned.push(false)}
   }
  }
  if(s.round)expand(s.round,s.active)
  for(const row of s.casts)expand(row,row.id)
  for(const row of s.records)expand(row,row.activity)
  s.tunnelVisited=s.floor==='A'||s.activities.some(a=>a.floor==='A'&&
   (s.completed.includes(a.id)||s.boards[a.id]||s.casts.some(row=>row.id===a.id)))
  s.version='0.3.3'
 }
 if(s?.type==='HOTTT-Save'&&s.schema===2&&s.version==='0.3.3'){
  // Keep custom wording, board positions and undo history intact.
  const board=s.activities.find(a=>a.id==='A1')?.training?.board
  if(board?.kind==='urgency')for(const card of board.cards){
   if(card.id==='s4'&&card.text==='An RC asks for a check-in about missed classes')card.text='An assignment due at 11:59 PM'
   if(card.id==='s10'&&card.text==='A reminder about an incident report your RC is waiting for')card.text='A pending incident report to submit'
  }
  s.version=version
 }
 return s
}
export function validateOptions(o){
 valid(flags.every(k=>typeof o[k]==='boolean')&&Number.isInteger(o.diceMin)&&Number.isInteger(o.diceMax)&&o.diceMin>=0&&o.diceMin<=o.diceMax&&o.diceMax<=10000,'Dice times must be ordered from 0 to 10000 ms. Check feature switches.')
}
// Expand legacy quantities on demand. Keep the original authored content untouched.
export function roles(a,interaction){
 const slots=[]
 let ra=0,actor=0
 for(const r of a.roles){
  const responder=r.type?r.type==='responding-ra':/^(responding\s+)?(ras?|resident advisors?)\b/i.test(r.name)
  for(let i=0;i<r.quantity;i++){
   const key=responder?'ra'+(++ra):'resident'+(++actor)
   slots.push({id:r.id||key,name:r.name,quantity:1,type:responder?'responding-ra':'actor',characterName:r.characterName||'',
    motivations:r.motivations?.length?r.motivations:responder?['Respond to the concern.','Speak with those involved.']:['Describe what happened from your perspective.','Share what you hope will change.'],
    styleMode:r.styleMode||(responder?'freestyle':'open-ended'),interactionStyle:r.interactionStyle||''})
  }
 }
 if(interaction==='talk-through'){
  const leads=slots.filter(r=>r.type==='responding-ra')
  // Older custom scenarios can contain only actor labels.
  return leads.length?leads:[{id:'ra1',type:'responding-ra',name:'Responding RA',motivations:[]}]
 }
 slots.sort((a,b)=>Number(category(b)==='ra')-Number(category(a)==='ra'))
 // Narrators read the supplied cue. An empty slot represents the RC.
 for(const [i,x] of (a.training?.narrated||[]).entries()){
  slots.push({id:'narrator'+(i+1),name:'Actor',type:'actor',narrated:true,quantity:1,
   characterName:x.name,motivations:[x.cue],styleMode:'open-ended',interactionStyle:''})
 }
 return slots
}
export function validateFields(a){
 valid(optText(a.notice)&&optText(a.context)&&(a.useParticipantNames===undefined||typeof a.useParticipantNames==='boolean')&&(!a.badgeId||id(a.badgeId)&&badge(a.badgeId)?.activityId),'Check notice, name mode or badge ID.')
 for(const r of a.roles){
  valid((r.id===undefined||id(r.id)&&r.quantity===1)&&(!r.type||['actor','responding-ra','resident'].includes(r.type))&&optText(r.characterName)&&(!r.styleMode||modes.includes(r.styleMode)),'Use unique role keys and valid styles.')
  valid((!r.interactionStyle&&r.styleMode!=='predetermined'||style(r.interactionStyle))&&(!r.motivations||Array.isArray(r.motivations)&&r.motivations.length<=4&&r.motivations.every(str)),'Check motivations and predetermined style.')
 }
 valid(unique(roles(a).map(r=>r.id)),'Each role needs a different placeholder key.')
 if(a.diceOverrides!==undefined)valid(obj(a.diceOverrides)&&Object.entries(a.diceOverrides).every(([k,tiers])=>checks.includes(k)&&obj(tiers)&&Object.entries(tiers).every(([i,v])=>/^[0-4]$/.test(i)&&obj(v)&&optText(v.title)&&optText(v.text))),'Invalid dice overrides.')
}
export function newRound(a,record){
 const cast=record?.cast.slice()||[],interaction=record?.interaction||defaultInteraction(a)
 const list=a.floor==='A'?[]:roles(a,interaction)
 return {interaction,page:0,optional:!!record&&list.some((r,i)=>a.training?.optionalRoleIds?.includes(r.id)&&cast[i]),cast:list.length?list.map((_,i)=>cast[i]||''):cast,styles:list.map(r=>r.styleMode==='predetermined'?r.interactionStyle:r.styleMode==='freestyle'?'freestyle':''),
  reactions:list.map(()=>''),pinned:list.map(()=>false),result:null}
}
export function switchInteraction(a,round,kind){
 if(!validInteraction(a,kind)||round.interaction===kind||a.floor==='A')return
 // Responders always come first. Discard actor slots when changing format.
 const leads=roles(a).filter(r=>r.type==='responding-ra').length
 Object.assign(round,newRound(a,{interaction:kind,cast:round.cast.slice(0,leads)}))
}
export function beginStyles(a,round,s){
 if(round.interaction==='talk-through')return
 roles(a).forEach((r,i)=>{if(r.styleMode==='random'&&!round.styles[i]&&permit(s,a,'reaction',i))round.styles[i]=pick(cfg.styles).id})
}
export const recordFor=(s,a)=>s.records.find(x=>x.activity===a.id)
export function displayName(s,a,r,i){
 const p=s.round.interaction==='talk-through'&&r.type!=='responding-ra'?null:person(s,s.round.cast[i])
 if(a.useParticipantNames===false)return r.characterName||r.name
 return (p&&nameOf(s,p))||r.characterName||r.name
}
export function substitute(s,a,text){
 const list=roles(a)
 return (text||'').replace(/\{\{([\w-]+)\}\}/g,(whole,key)=>{
  const i=list.findIndex(r=>r.id===key)
  return i<0?whole:displayName(s,a,list[i],i)
 })
}
export function history(s,p){
 return s.records.flatMap(x=>{
  const i=x.cast.indexOf(p.id)
  if(i<0)return []
  const a=s.activities.find(a=>a.id===x.activity)
  const role=a.floor==='A'?null:roles(a,x.interaction)[i]
  return [{a,role,interaction:x.interaction,kind:role?category(role):'puzzle'}]
 })
}
export function counts(s,p){
 const rows=history(s,p),count=k=>rows.filter(x=>x.kind===k).length
 return {ra:count('ra'),actor:count('actor'),puzzle:count('puzzle'),total:rows.length,floors:new Set(rows.map(x=>x.a.floor).filter(f=>f!=='A')).size}
}
// A draw is an invitation. Only a confirmed participation record earns RA credit.
export function doorPool(s){
 if(!s.settings.profiles||s.floor==='A')return []
 const active=s.roster.filter(p=>p.active)
 let pool=active.filter(p=>!s.drawn.includes(p.id))
 if(!pool.length)pool=active
 if(pool.length>1)pool=pool.filter(p=>p.id!==s.doorRA)
 const turns=pool.map(p=>counts(s,p).ra)
 const min=Math.min(...turns)
 return pool.filter((_,i)=>turns[i]===min)
}
export function drawDoorRA(s){
 const p=pick(doorPool(s))
 if(!p)return
 if(s.drawn.includes(p.id))s.drawn=[]
 s.drawn.push(p.id);s.doorRA=p.id
 return p
}
export function assignRandom(s,a,cast,round=s.round){
 const used=new Set(cast)
 return roles(a,round?.interaction).map((r,i)=>{
  if(a.training?.optionalRoleIds?.includes(r.id)&&!round?.optional)return ''
  if(cast[i])return cast[i]
  if(r.narrated)return ''
  let options=s.roster.filter(p=>p.active&&!used.has(p.id))
  if(s.settings.prioritize){
   const n=p=>counts(s,p)[category(r)],min=Math.min(...options.map(n))
   options=options.filter(p=>n(p)===min)
  }
  const key=pick(options)?.id||''
  used.add(key)
  return key
 })
}
export function activityBadgeFor(a){
 const choices=cfg.badges.filter(b=>b.activityId)
 return (a.badgeId?badge(a.badgeId):choices.find(b=>b.activityId===a.id))||choices[(a.floor==='A'?5:+a.floor-1)*4+a.order-1]
}
export const discussions=(s,p)=>s.records.filter(row=>row.contributors.includes(p.id))
function contributorsOK(s,ids,cast){
 return Array.isArray(ids)&&unique(ids)&&ids.every(k=>person(s,k)&&!cast.includes(k))
}
export function setContributors(s,a,ids){
 const row=recordFor(s,a)
 valid(s.completed.includes(a.id)&&s.settings.activityBadges&&badge(row?.activityBadge)?.enabled,'Choose a completed activity with badges enabled.')
 valid(contributorsOK(s,ids,row.cast),'Check discussion participants.')
 row.contributors=[...ids]
 recalculate(s)
}
export function recalculate(s){
 for(const p of s.roster){
  const n=counts(s,p)
  p.activityBadges=[...new Set(s.records.filter(x=>x.cast.includes(p.id)||x.contributors.includes(p.id)).map(x=>x.activityBadge).filter(Boolean))]
  p.badges=cfg.badges.filter(b=>b.requires&&b.enabled&&s.settings.achievements&&Object.entries(b.requires).every(([key,min])=>n[key]>=min)).map(b=>b.id)
 }
}
export function record(s,a,cast,interaction=defaultInteraction(a)){
 valid(validInteraction(a,interaction)&&(a.floor==='A'||cast.length===roles(a,interaction).length),'Check the participation format and roles.')
 valid(unique(cast.filter(Boolean))&&cast.every(x=>!x||person(s,x)),'Assign each person only once.')
 const previous=recordFor(s,a),reward=activityBadgeFor(a)
 const activityBadge=previous?.activityBadge||(s.settings.activityBadges&&reward?.enabled?reward.id:'')
 const contributors=(previous?.contributors||[]).filter(k=>!cast.includes(k))
 const row={activity:a.id,interaction,cast:[...cast],activityBadge,contributors}
 s.records=s.records.filter(x=>x.activity!==a.id)
 s.records.push(row)
 recalculate(s)
 return row
}
export function validateSession(s){
 const people=s.roster
 valid(Array.isArray(people)&&people.length<=cfg.people.maximum&&people.every(p=>id(p?.id)&&str(p.name)&&p.name.trim()&&p.name.length<=64&&Number.isInteger(p.color)&&cfg.people.colors[p.color]&&typeof p.active==='boolean'&&[p.activityBadges,p.badges].every(xs=>Array.isArray(xs)&&xs.every(id)))&&unique(people.map(p=>p.id)),'Invalid roster or participant colors.')
 valid(typeof s.rosterReady==='boolean'&&(s.sessionDate===null||str(s.sessionDate)&&/^\d{4}-\d\d-\d\d$/.test(s.sessionDate)&&Number.isFinite(Date.parse(s.sessionDate))&&new Date(s.sessionDate).toISOString().slice(0,10)===s.sessionDate),'Invalid training session date.')
 valid(Array.isArray(s.drawn)&&unique(s.drawn)&&s.drawn.every(k=>person(s,k))&&(s.doorRA===''||person(s,s.doorRA)?.active&&s.drawn.includes(s.doorRA)),'Invalid door draw.')
 const castOK=(a,x,kind)=>validInteraction(a,kind)&&Array.isArray(x)&&unique(x.filter(Boolean))&&x.every(v=>v===''||person(s,v))&&(a.floor==='A'||x.length===roles(a,kind).length)
 valid(Array.isArray(s.records)&&s.records.every(row=>
  s.completed.includes(row?.activity)&&castOK(s.activities.find(a=>a.id===row.activity),row.cast,row.interaction)&&
  (row.activityBadge===''||id(row.activityBadge))&&contributorsOK(s,row.contributors,row.cast)&&
  (!row.contributors.length||badge(row.activityBadge)?.activityId)
 )&&unique(s.records.map(r=>r.activity)),'Invalid participation records.')
 const r=s.round
 if(s.active===null){valid(r===null,'Unexpected activity state.');return}
 const a=s.activities.find(a=>a.id===s.active)
 valid(r&&[0,1].includes(r.page)&&castOK(a,r.cast,r.interaction)&&(r.interaction!=='talk-through'||!r.optional),'Invalid assignment or activity page.')
 const n=a.floor==='A'?0:r.cast.length
 valid([r.styles,r.reactions,r.pinned].every(xs=>Array.isArray(xs)&&xs.length===n)&&r.styles.every(v=>v===''||style(v))&&r.reactions.every(v=>v===''||face(v))&&r.pinned.every(v=>typeof v==='boolean'),'Invalid character settings.')
 const d=r.result
 valid(d===null||obj(d)&&Number.isInteger(d.target)&&d.target>=-1&&d.target<n&&(d.kind==='reaction'?!!face(d.value):Number.isInteger(d.value)&&d.value>0&&(checks.includes(d.kind)&&d.value<=20||d.kind==='free'&&[4,6,8,10,12,20,100].includes(d.max)&&d.value<=d.max)),'Invalid saved roll.')
}
export function interpret(kind,value,a){
 const i=Math.floor((value-1)/4),tier=cfg.dice[kind].tiers[i],custom=a.diceOverrides?.[kind]?.[i]
 return {title:custom?.title||tier.title,text:custom?.text||tier.text}
}
export function reaction(styleId,weighted=true,random=Math.random){
 const {faces,weights}=cfg.reactions,w=weights?.[styleId]
 const v=random()
 if(weighted&&styleId&&styleId!=='freestyle'&&Array.isArray(w)&&w.length===faces.length&&w.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(w.reduce((a,b)=>a+b,0)-100)<1e-8){
  let sum=0
  return faces.find((_,i)=>(sum+=w[i])>v*100)||faces.at(-1)
 }
 return faces[Math.floor(v*faces.length)]
}
