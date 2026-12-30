import {permit,setupTraining,validateConfig} from './training.js'
// Session-only state lives in roster, records and round. Never attach it to a role definition.
export const cfg={}
export const modes=['predetermined','participant choice','facilitator choice','random','freestyle','open-ended']
export const checks=['context','resource','outcome']
export const flags=['profiles','randomRoles','prioritize','stickers','achievements','stickerNotice','weighted','downloads','qr','reaction','free',...checks]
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
  if(s.round)Object.assign(s.round,{optional:false,encounter:false,preference:''})
  s.version='0.3.0'
 }
 return s
}
export function validateOptions(o){
 valid(flags.every(k=>typeof o[k]==='boolean')&&Number.isInteger(o.diceMin)&&Number.isInteger(o.diceMax)&&o.diceMin>=0&&o.diceMin<=o.diceMax&&o.diceMax<=10000,'Dice times must be ordered from 0 to 10000 ms. Check feature switches.')
}
// Expand legacy quantities on demand. Keep the original authored content untouched.
export function roles(a){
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
 return slots.sort((a,b)=>Number(category(b)==='ra')-Number(category(a)==='ra'))
}
export function validateFields(a){
 valid(optText(a.notice)&&optText(a.context)&&(a.useParticipantNames===undefined||typeof a.useParticipantNames==='boolean')&&(!a.badgeId||id(a.badgeId)&&badge(a.badgeId)?.activityId),'Check notice, name mode or sticker ID.')
 for(const r of a.roles){
  valid((r.id===undefined||id(r.id)&&r.quantity===1)&&(!r.type||['actor','responding-ra','resident'].includes(r.type))&&optText(r.characterName)&&(!r.styleMode||modes.includes(r.styleMode)),'Use unique role keys and valid styles.')
  valid((!r.interactionStyle&&r.styleMode!=='predetermined'||style(r.interactionStyle))&&(!r.motivations||Array.isArray(r.motivations)&&r.motivations.length<=4&&r.motivations.every(str)),'Check motivations and predetermined style.')
 }
 valid(unique(roles(a).map(r=>r.id)),'Each role needs a different placeholder key.')
 if(a.diceOverrides!==undefined)valid(obj(a.diceOverrides)&&Object.entries(a.diceOverrides).every(([k,tiers])=>checks.includes(k)&&obj(tiers)&&Object.entries(tiers).every(([i,v])=>/^[0-4]$/.test(i)&&obj(v)&&optText(v.title)&&optText(v.text))),'Invalid dice overrides.')
}
export function newRound(a,record){
 const cast=record?.cast.slice()||[]
 const list=a.floor==='A'?[]:roles(a)
 return {page:0,optional:!!record&&list.some((r,i)=>a.training?.optionalRoleIds?.includes(r.id)&&cast[i]),preference:'',encounter:false,cast:list.length?list.map((_,i)=>cast[i]||''):cast,styles:list.map(r=>r.styleMode==='predetermined'?r.interactionStyle:r.styleMode==='freestyle'?'freestyle':''),
  reactions:list.map(()=>''),pinned:list.map(()=>false),result:null}
}
export function beginStyles(a,round,s){
 roles(a).forEach((r,i)=>{if(r.styleMode==='random'&&!round.styles[i]&&permit(s,a,'reaction',i))round.styles[i]=pick(cfg.styles).id})
}
export const recordFor=(s,a)=>s.records.find(x=>x.activity===a.id)
export function displayName(s,a,r,i){
 const p=person(s,s.round.cast[i])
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
  const role=a.floor==='A'?null:roles(a)[i]
  return [{a,role,kind:role?category(role):'puzzle',sticker:x.sticker}]
 })
}
export function counts(s,p){
 const rows=history(s,p),count=k=>rows.filter(x=>x.kind===k).length
 return {ra:count('ra'),actor:count('actor'),puzzle:count('puzzle'),total:rows.length,floors:new Set(rows.map(x=>x.a.floor).filter(f=>f!=='A')).size}
}
export function assignRandom(s,a,cast){
 const used=new Set(cast)
 return roles(a).map((r,i)=>{
  if(a.training?.optionalRoleIds?.includes(r.id)&&!s.round?.optional)return ''
  if(cast[i])return cast[i]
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
export function stickerFor(a){
 const choices=cfg.badges.filter(b=>b.activityId)
 return (a.badgeId?badge(a.badgeId):choices.find(b=>b.activityId===a.id))||choices[(a.floor==='A'?5:+a.floor-1)*4+a.order-1]
}
export function recalculate(s){
 for(const p of s.roster){
  const n=counts(s,p)
  p.stickers=[...new Set(history(s,p).map(x=>x.sticker).filter(Boolean))]
  p.badges=cfg.badges.filter(b=>b.requires&&b.enabled&&s.settings.achievements&&Object.entries(b.requires).every(([key,min])=>n[key]>=min)).map(b=>b.id)
 }
}
export function record(s,a,cast){
 valid(unique(cast.filter(Boolean))&&cast.every(x=>!x||person(s,x)),'Assign each person only once.')
 const sticker=stickerFor(a)
 const row={activity:a.id,cast:[...cast],sticker:s.settings.stickers&&sticker?.enabled?sticker.id:''}
 s.records=s.records.filter(x=>x.activity!==a.id)
 s.records.push(row)
 recalculate(s)
 return row
}
export function validateSession(s){
 const people=s.roster
 valid(Array.isArray(people)&&people.length<=cfg.people.maximum&&people.every(p=>id(p?.id)&&str(p.name)&&p.name.trim()&&p.name.length<=64&&Number.isInteger(p.color)&&cfg.people.colors[p.color]&&typeof p.active==='boolean'&&[p.stickers,p.badges].every(xs=>Array.isArray(xs)&&xs.every(id)))&&unique(people.map(p=>p.id)),'Invalid roster or participant colors.')
 valid(typeof s.rosterReady==='boolean'&&(s.sessionDate===null||str(s.sessionDate)&&/^\d{4}-\d\d-\d\d$/.test(s.sessionDate)&&Number.isFinite(Date.parse(s.sessionDate))&&new Date(s.sessionDate).toISOString().slice(0,10)===s.sessionDate),'Invalid training session date.')
 const castOK=(a,x)=>Array.isArray(x)&&unique(x.filter(Boolean))&&x.every(v=>v===''||person(s,v))&&(a.floor==='A'||x.length===roles(a).length)
 valid(Array.isArray(s.records)&&s.records.every(row=>s.completed.includes(row?.activity)&&castOK(s.activities.find(a=>a.id===row.activity),row.cast)&&(row.sticker===''||id(row.sticker)))&&unique(s.records.map(r=>r.activity)),'Invalid participation records.')
 const r=s.round
 if(s.active===null){valid(r===null,'Unexpected activity state.');return}
 const a=s.activities.find(a=>a.id===s.active)
 valid(r&&[0,1].includes(r.page)&&castOK(a,r.cast),'Invalid assignment or activity page.')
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
