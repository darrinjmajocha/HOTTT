import {cfg,person,roles,nameOf,history,counts,assignRandom,pick,recordFor,newRound,record} from './tabletop.js'
import {accessPlan} from './training.js'
import {at,check,label} from './model.js'
import {esc,button as b,back,panel,$,modal} from './ui.js'
import {downloadAll,showPassport,showQR,downloadFile,saveFile} from './passport.js'

const active=s=>s.roster.filter(p=>p.active)
export function personTag(s,p){
 if(!p)return '<span class="guest">Untracked</span>'
 return '<span class="tag"><i class="person" style="--person:'+cfg.people.colors[p.color].hex+'"></i>'+esc(nameOf(s,p))+'</span>'
}
const available=s=>cfg.people.colors.map((_,i)=>i).filter(i=>!s.roster.some(p=>p.color===i))
const colors=selected=>cfg.people.colors.map(({name},i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>'+esc(name)+'</option>').join('')
function fields(p){
 return `<label>First name or nickname<input id="${p?'edit-':''}nickname" required maxlength="64" autocomplete="off" value="${esc(p?.name||'')}" placeholder="Alex M."></label>
 <label>Color <select id="${p?'edit-':''}palette">${p?'':'<option value="">Random unused</option>'}${colors(p?.color)}</select></label>`
}
export function roster(s,setup){
 const people=s.roster.map((p,i)=>`<div class="member">${personTag(s,p)}<span>${p.active?'':'Inactive'}</span>
 ${b('person','Edit','',i)}${b('history','History','',i)}
 ${b('active',p.active?'Deactivate':'Restore','',i)}
 ${history(s,p).length||s.round?.cast.includes(p.id)||s.casts.some(x=>x.cast.includes(p.id))?'':b('removePerson','Remove','',i)}</div>`).join('')
 return panel(setup?'Who’s playing?':'Participants',`<p>Add participants joining today’s session. Use a last initial for shared names.</p>
 ${s.roster.length<cfg.people.maximum?'<div class="newperson">'+fields()+b('join','+ Add','gold')+'</div>':'<p>Roster at capacity.</p>'}
 <div class="members">${people}</div>
 <nav>${setup?b('startRoster','Continue to game','gold')+b('skip','Play without roster'):b('summary','Session Summary')}${back}</nav>`,
 active(s).length+' active / '+cfg.people.maximum+' places')
}
function availableActions(s,i){
 return b('passport','View Passport','',i)+(s.settings.profiles&&s.settings.qr&&cfg.passports.qrEnabled?b('qr','Show QR Code','',i):'')
}
export function summary(s){
 const amount=(n,one,many=one+'s')=>n+' '+(n===1?one:many)
 const rows=s.roster.map((p,i)=>{
  const n=counts(s,p)
  return `<div class="member summaryRow">${personTag(s,p)}<span>${n.ra} RA · ${n.actor} acting · ${amount(n.puzzle,'puzzle')}<br>${amount(n.total,'activity','activities')} · ${amount(p.stickers.length,'sticker')} ${p.active?'':'· inactive'}</span>
  ${b('history','History','',i)}${availableActions(s,i)}</div>`
 }).join('')
 const opportunities=key=>active(s).filter(p=>!counts(s,p)[key]).map(p=>personTag(s,p)).join(' ')||'Everyone has had a turn.'
 return panel('Session Summary',`<div class="members">${rows||'<p>No participants yet. Use Participants to add a roster at any time.</p>'}</div>
 ${active(s).length?`<details><summary>Opportunities for the next activity</summary><p>Yet to respond as RA</p>${opportunities('ra')}<p>Yet to act</p>${opportunities('actor')}</details>`:''}
 <nav>${b('roster','Participants')}${s.completed.length?b('corrections','Correct Participation'):''}
 ${rows?b('report','Export Participation Summary')+(s.settings.downloads?b('allPass','Download All Passports'):''):''}
 ${s.lastPlayed?b('resume','Return to Game','gold'):''}${back}</nav>`,esc(s.name)+' / '+(s.sessionDate||'Session not started'))
}
export function corrections(s){
 return panel('Correct Participation','<p>Select a completed activity to change who took part. Corrections update stickers and badges.</p><div class="entries">'+s.activities.map((a,i)=>s.completed.includes(a.id)?b('fix',label(a.floor)+' · '+esc(a.title),'',i):'').join('')+'</div>'+back)
}
let correction
function access(s,a){
 const r=s.round,p=accessPlan(s,a),v=cfg.training.access
 const plan=s.schedule.map((n,i)=>'<label>Encounter '+(i+1)+' <select data-schedule="'+i+'">'+Array.from({length:4},(_,k)=>'<option '+(n===k+3?'selected':'')+'>'+ (k+3)+'</option>').join('')+'</select></label>').join(' ')
 const preference='<label>Fictional resident preference <select data-prep="preference"><option value="">Confirm together</option>'+v.options.map(x=>'<option '+(r.preference===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
 return '<fieldset class="access"><legend>Access check · Play '+p.play+(p.prior?' · Returning':'')+'</legend><p>Check sightlines, visible alerts, readable text and preferred language. Offer ASL, writing and one speaker at a time. '+esc(v.prompt)+'</p>'+
 '<details id="rotation"><summary>Resident rotation · '+p.count+' of '+v.target+' during plays 3–6</summary>'+plan+'<p>'+esc(v.afterWindow)+'</p></details>'+
 (p.required||p.due?'<p class="notice">'+(p.required?'Needed this play. ':'Scheduled encounter. ')+(p.eligible?'Confirm the fictional resident’s preference.':'Confirm a resident interaction if available or choose another room. The encounter carries forward.')+'</p>':'')+
 (p.eligible?preference+(p.window||p.play>v.window[1]?'<label><input type="checkbox" data-prep="encounter" '+(r.encounter?'checked ':'')+(p.prior||p.required?'disabled':'')+'> Deaf or hard-of-hearing resident encounter</label>':''):'')+'</fieldset>'
}
export function prepChange(s,el){
 const a=at(s),r=s.round,k=el.dataset.prep
 if(el.dataset.schedule!==undefined){
  const i=+el.dataset.schedule
  const other=s.schedule.indexOf(+el.value)
  if(other!==-1)s.schedule[other]=s.schedule[i]
  s.schedule[i]=+el.value
  s.schedule.sort((x,y)=>x-y)
  r.encounter=accessPlan(s,a).encounter
 }else if(k==='preference')r.preference=el.value
 else if(k==='optional'){
  r.optional=el.checked
  if(!r.optional)roles(a).forEach((role,i)=>{if(a.training.optionalRoleIds.includes(role.id))r.cast[i]=''})
  r.encounter=accessPlan(s,a).encounter
 }else if(k==='encounter')r.encounter=el.checked
 else if(k==='reportRepo')s.reportRepo=el.checked
}
export function assignment(s,fix=false){
 const a=fix?correction.a:at(s),cast=fix?correction.cast:s.round.cast
 const people=fix?s.roster:s.settings.profiles?active(s):[]
 const puzzle=a.floor==='A',list=roles(a),t=a.training,optional=t?.optionalRoleIds||[]
 const visible=fix||s.settings.visibility!=='Hidden'
 const title=fix?'Correct participation':puzzle?'Puzzle participants':'Participants needed'
 const leads=list.filter(r=>r.type==='responding-ra').length
 const min=list.length-optional.length
 const preview=(a.notice?'<p class="notice">Content notice · '+esc(a.notice)+'</p>':'')+(visible?'<h2>'+esc(a.title)+'</h2>':'')+(s.settings.visibility==='Title and Summary'?'<p>'+esc(a.summary)+'</p>':'')
 const needs=puzzle?'<p>Whole room · Propose, check and operate in turns.</p>':'<p>'+min+(optional.length?'–'+list.length:'')+' participants · '+leads+' responding RA'+(leads===1?'':'s')+' · '+(min-leads)+' actor'+(min-leads===1?'':'s')+' · '+optional.length+' optional · '+(t?.narrated?.length||0)+' RC narrated</p>'
 const option=!fix&&optional.length?'<label><input type="checkbox" data-prep="optional" '+(s.round.optional?'checked':'')+'> Include optional resident if contacted · confirm interaction before counting</label>':''
 const choices=puzzle?
  '<div class="choiceGrid">'+people.map(p=>'<label><input type="checkbox" data-puzzle="'+esc(p.id)+'" '+(cast.includes(p.id)?'checked':'')+'>'+personTag(s,p)+'</label>').join('')+'</div>':
  list.map((r,i)=>{
   if(!fix&&optional.includes(r.id)&&!s.round.optional)return ''
   const text=visible?esc(r.name):r.type==='responding-ra'?'Responding RA':'Actor'
   return '<label class="member"><b>'+text+' · '+(i+1)+'</b>'+personTag(s,person(s,cast[i]))+
    '<select data-cast="'+i+'" aria-label="'+text+' '+(i+1)+'"><option value="">Untracked / facilitator</option>'+people.map(p=>'<option value="'+esc(p.id)+'" '+(cast[i]===p.id?'selected':cast.includes(p.id)?'disabled':'')+'>'+esc(nameOf(s,p))+(p.active?'':' (inactive)')+'</option>').join('')+'</select></label>'
  }).join('')
 return panel(title,preview+(fix?'':needs+'<p>Pass, observe, pause or step out at any time. Leave open roles untracked or have the RC cover them.</p>'+option)+
 (!fix&&!puzzle&&people.length<min?'<p>Fewer participants than roles.</p>':'')+
 (people.length?choices+'<nav>'+(puzzle?b('everyone','Select all active'):s.settings.randomRoles?b('randomCast','Randomly fill open roles'):'')+b('clearCast','Clear assignments')+'</nav>':'<p>Playing without tracking.</p>')+
 (t&&!fix&&!puzzle?access(s,a):'')+
 (!fix&&t?.board?.extension?'<label><input data-prep="reportRepo" type="checkbox" '+(s.reportRepo?'checked':'')+'> Offer optional extra round</label>':'')+
 '<nav>'+back+(fix?b('saveCast','Save corrections','gold'):b('begin',puzzle?'Begin Puzzle':'Begin Scenario','gold'))+'</nav>',
 fix?label(a.floor):puzzle?'Tunnel / Machine '+[1,2,0,3,4][s.pos]:'Room '+s.floor+'-'+[1,2,0,3,4][s.pos])
}
export function castChange(s,fix,el){
 const cast=fix?correction.cast:s.round.cast
 if(el.dataset.puzzle){
  if(el.checked&&!cast.includes(el.dataset.puzzle))cast.push(el.dataset.puzzle)
  else if(!el.checked&&cast.includes(el.dataset.puzzle))cast.splice(cast.indexOf(el.dataset.puzzle),1)
 }else{
  const i=+el.dataset.cast
  if(!el.value||!cast.includes(el.value))cast[i]=el.value
 }
}
function csv(s){
 const quote=v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 const lines=s.roster.map(p=>{
  const n=counts(s,p)
  return [nameOf(s,p),cfg.people.colors[p.color].name,p.active,n.ra,n.actor,n.puzzle,n.total,p.stickers.length,p.badges.length].map(quote).join(',')
 })
 saveFile(new Blob(['\uFEFFName,Color,Active,Responding RA,Acting,Puzzles,Activities,Stickers,Badges\r\n'+lines.join('\r\n')],{type:'text/csv'}),'HOTTT-Participation.csv')
}
export async function action(id,i,{s,page,save,render,navigate,ask,back,resume,info}){
 const p=s.roster[i],fix=page==='correction'
 function refresh(){save();render(page)}
 switch(id){
 case 'books':return modal('Passports',s.roster.map((x,j)=>'<div class="member">'+personTag(s,x)+availableActions(s,j)+'</div>').join(''),b('dismiss','Back'))
 case 'roster':case 'summary':case 'corrections':return navigate(id)
 case 'person':return modal('Edit participant',fields(p),b('dismiss','Cancel')+b('editPerson','Save','gold',i))
 case 'join':case 'editPerson':{
  const field=key=>$(id==='editPerson'?'#edit-'+key:'#'+key)
  const name=field('nickname').value.trim()
  check(name,'Enter a first name or nickname.')
  const color=field('palette').value===''?pick(available(s))??pick(cfg.people.colors.map((_,i)=>i)):+field('palette').value
  if(id==='join'){
   check(s.roster.length<cfg.people.maximum,'Roster is full.')
   s.roster.push({id:'p'+crypto.getRandomValues(new Uint32Array(3)).join('-'),name,color,active:true,stickers:[],badges:[]})
   s.settings.profiles=true
  }else Object.assign(p,{name,color})
  refresh();$('main #nickname')?.focus();return
 }
 case 'removePerson':return ask('Remove '+esc(p.name)+'?','Remove this participant from the roster?',()=>{s.roster.splice(i,1);refresh()},'Remove')
 case 'active':
  p.active=!p.active
  if(!p.active&&s.screen==='assignment')s.round.cast=s.floor==='A'?s.round.cast.filter(x=>x!==p.id):s.round.cast.map(x=>x===p.id?'':x)
  refresh();return
 case 'history':return modal('Participation',personTag(s,p)+'<ul>'+history(s,p).map(({a,role})=>'<li>'+label(a.floor)+' · '+esc(a.title)+' — '+esc(role?.name||'Puzzle')+'</li>').join('')+'</ul>'+(!history(s,p).length?'<p>No recorded activities yet.</p>':''),availableActions(s,i)+b('dismiss','Back'))
 case 'skip':case 'startRoster':
  if(id==='startRoster'&&$('main #nickname')?.value.trim())await action('join',0,{s,page,save,render})
  if(id==='startRoster'&&!active(s).length)return info('Add a participant or choose Play without roster.')
  s.settings.profiles=id!=='skip';s.rosterReady=true;save();return resume()
 case 'fix':{
  const a=s.activities[i]
  correction={a,cast:newRound(a,recordFor(s,a)).cast}
  return navigate('correction')
 }
 case 'saveCast':
  record(s,correction.a,correction.cast)
  if(s.active===correction.a.id)s.round.cast=[...correction.cast]
  save();return back()
 case 'everyone':case 'clearCast':case 'randomCast':{
  const target=fix?correction:s.round,a=fix?correction.a:at(s)
  target.cast=id==='everyone'?active(s).map(p=>p.id):id==='randomCast'?assignRandom(s,a,target.cast):a.floor==='A'?[]:roles(a).map(()=>'')
  return refresh()
 }
 case 'passport':return showPassport(s,p)
 case 'qr':return showQR(s,p)
 case 'png':case 'pdf':return downloadFile(id)
 case 'allPass':return downloadAll(s)
 case 'report':return csv(s)
 }
}
