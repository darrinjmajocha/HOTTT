import {cfg,interactionNames,noticeFor,person,roles,nameOf,history,counts,assignRandom,pick,recordFor,newRound,record,badge,discussions,setContributors} from './tabletop.js'
import {at,check,label} from './model.js'
import {esc,button as b,back,panel,$,modal} from './ui.js'
import {downloadAll,showPassport,showQR,downloadFile,saveFile} from './passport.js'

const active=s=>s.roster.filter(p=>p.active)
function personIcon(p){
 return p?'<i aria-hidden="true" class="person" style="--person:'+cfg.people.colors[p.color].hex+'"></i>':''
}
export function personTag(s,p){
 if(!p)return ''
 return '<span class="tag">'+personIcon(p)+esc(nameOf(s,p))+'</span>'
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
 ${history(s,p).length||discussions(s,p).length||s.round?.cast.includes(p.id)||s.casts.some(x=>x.cast.includes(p.id))?'':b('removePerson','Remove','',i)}</div>`).join('')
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
  return `<div class="member summaryRow">${personTag(s,p)}<span>${n.ra} RA · ${n.actor} acting · ${amount(n.puzzle,'puzzle')}<br>${amount(n.total,'assigned turn')} · ${amount(p.activityBadges.length,'badge')}${discussions(s,p).length?' · '+discussions(s,p).length+' for discussion':''} ${p.active?'':'· inactive'}</span>
  ${b('history','History','',i)}${availableActions(s,i)}</div>`
 }).join('')
 const opportunities=key=>active(s).filter(p=>!counts(s,p)[key]).map(p=>personTag(s,p)).join(' ')||'Everyone has had a turn.'
 return panel('Session Summary',`${awardButton(s)}<div class="members">${rows||'<p>No participants yet. Use Participants to add a roster at any time.</p>'}</div>
 ${active(s).length?`<details><summary>Opportunities for the next activity</summary><p>Yet to respond as RA</p>${opportunities('ra')}<p>Yet to act</p>${opportunities('actor')}</details>`:''}
 <nav>${b('roster','Participants')}${s.completed.length?b('corrections','Correct Participation'):''}
 ${rows?b('report','Export Participation Summary')+(s.settings.downloads?b('allPass','Download All Passports'):''):''}
 ${s.lastPlayed?b('resume','Return to Game','gold'):''}${back}</nav>`,esc(s.name)+' / '+(s.sessionDate||'Session not started'))
}
export function corrections(s){
 return panel('Correct Participation','<p>Select a completed activity to change who took part. Corrections update badges and achievements.</p><div class="entries">'+s.activities.map((a,i)=>s.completed.includes(a.id)?b('fix',label(a.floor)+' · '+esc(a.title),'',i):'').join('')+'</div>'+back)
}
let correction
function formatChoice(kind){
 return '<div class="formatChoice" role="group" aria-label="Interaction type">'+
  Object.entries(interactionNames).map(([key,label])=>
   '<button type="button" data-go="interaction" data-i="'+key+'" aria-pressed="'+(kind===key)+'">'+label+
   '<span>'+(key==='talk-through'?'Responding RAs explain what they would do.':'Assign the responding RAs and any actors.')+'</span></button>'
  ).join('')+'</div>'
}
export function prepChange(s,el){
 const a=at(s),r=s.round,k=el.dataset.prep
 if(k==='optional'){
  r.optional=el.checked
  if(!r.optional)roles(a).forEach((role,i)=>{if(a.training.optionalRoleIds.includes(role.id))r.cast[i]=''})
 }else if(k==='reportRepo')s.reportRepo=el.checked
}
export function assignment(s,fix=false){
 const a=fix?correction.a:at(s),cast=fix?correction.cast:s.round.cast
 const people=fix?s.roster:s.settings.profiles?active(s):[]
 const kind=(fix?correction:s.round).interaction,talk=kind==='talk-through'
 const puzzle=a.floor==='A',list=roles(a,kind),t=a.training,optional=talk?[]:t?.optionalRoleIds||[]
 const visible=fix||s.settings.visibility!=='Hidden'
 const title=fix?'Correct participation':puzzle?'Puzzle participants':'Choose roles'
 const preview=(a.notice?'<p class="notice">Content notice · '+esc(noticeFor(a,kind))+'</p>':'')+(visible?'<h2>'+esc(a.title)+'</h2>':'')+(s.settings.visibility==='Title and Summary'?'<p>'+esc(a.summary)+'</p>':'')
 const mode=puzzle?'':fix?'<p>'+interactionNames[kind]+'</p>':formatChoice(kind)
 const option=!fix&&optional.length?'<label><input type="checkbox" data-prep="optional" '+(s.round.optional?'checked':'')+'> Include optional resident</label>':''
 const labels=list.map(r=>visible?r.narrated?'Actor · '+r.characterName:r.name:r.type==='responding-ra'?'Responding RA':'Actor')
 const choices=puzzle?
  '<div class="choiceGrid">'+people.map(p=>'<label><input type="checkbox" data-puzzle="'+esc(p.id)+'" '+(cast.includes(p.id)?'checked':'')+'>'+personTag(s,p)+'</label>').join('')+'</div>':
  list.map((r,i)=>{
   if(!fix&&optional.includes(r.id)&&!s.round.optional)return ''
   const base=labels[i],number=labels.filter(x=>x===base).length>1?' '+labels.slice(0,i+1).filter(x=>x===base).length:''
   const text=esc(base+number+(optional.includes(r.id)?' (optional)':''))
   if(!people.length)return '<div class="member"><b>'+text+'</b>'+(r.narrated?'<span>RC Narrator</span>':'')+'</div>'
   return '<label class="member"><b>'+text+'</b>'+personIcon(person(s,cast[i]))+
    '<select data-cast="'+i+'" aria-label="'+text+'"><option value="">'+(r.narrated?'RC Narrator':'Select participant')+'</option>'+people.map(p=>'<option value="'+esc(p.id)+'" '+(cast[i]===p.id?'selected':cast.includes(p.id)?'disabled':'')+'>'+esc(nameOf(s,p))+(p.active?'':' (inactive)')+'</option>').join('')+'</select></label>'
  }).join('')
 const guidance=puzzle?'Whole room · Propose, check and operate in turns.':'Pass, observe, pause or step out at any time.'
 return panel(title,preview+mode+(fix?'':'<p>'+guidance+'</p>'+option)+choices+
 (people.length?'<nav>'+(puzzle?b('everyone','Select all active'):s.settings.randomRoles?b('randomCast',talk?'Randomly fill RA slots':'Randomly fill open roles'):'')+b('clearCast','Clear assignments')+'</nav>':'')+
 (!fix&&t?.board?.extension?'<label><input data-prep="reportRepo" type="checkbox" '+(s.reportRepo?'checked':'')+'> Offer optional extra round</label>':'')+
 '<nav>'+back+(fix?b('saveCast','Save corrections','gold'):b('begin',puzzle?'Begin Puzzle':talk?'Begin Talk-Through':'Begin Scenario','gold'))+'</nav>',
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
  return [nameOf(s,p),cfg.people.colors[p.color].name,p.active,n.ra,n.actor,n.puzzle,n.total,p.activityBadges.length,p.badges.length,discussions(s,p).length].map(quote).join(',')
 })
 saveFile(new Blob(['\uFEFFName,Color,Active,Responding RA,Acting,Puzzles,Assigned turns,Activity badges,Achievements,Discussion contributions\r\n'+lines.join('\r\n')],{type:'text/csv'}),'HOTTT-Participation.csv')
}
function awardable(s,row){
 return s.settings.activityBadges&&badge(row?.activityBadge)?.enabled
}
function awardButton(s,current){
 if(!s.roster.length||!s.settings.activityBadges)return ''
 const index=s.activities.findIndex(a=>a.id===current&&awardable(s,recordFor(s,a)))
 if(index<0&&!s.records.some(row=>awardable(s,row)))return ''
 return '<nav class="awardAction">'+b(index<0?'awardList':'award','Award Badges','gold',index)+'</nav>'
}
function books(s,message=''){
 const controls=awardButton(s,s.active)
 const note=controls||(!message&&s.settings.activityBadges&&!s.completed.length?'<p>Complete an activity to award discussion badges.</p>':'')
 modal('Passports',message+note+s.roster.map((x,j)=>'<div class="member">'+personTag(s,x)+availableActions(s,j)+'</div>').join(''),b('dismiss','Back'))
}
function awardList(s){
 const choices=s.completed.slice().reverse().map(key=>{
  const i=s.activities.findIndex(a=>a.id===key),a=s.activities[i],row=recordFor(s,a)
  if(!awardable(s,row))return ''
  return b('award',esc(badge(row.activityBadge).name)+'<span>'+esc(a.id)+'</span>','',i)
 }).join('')
 modal('Award Badges','<p>Choose a completed activity.</p><div class="entries">'+choices+'</div>',b('dismiss','Cancel'))
}
function award(s,i){
 const a=s.activities[i],row=recordFor(s,a)
 check(awardable(s,row),'Choose a completed activity with badges enabled.')
 const reward=badge(row.activityBadge)
 const people=s.roster.map(p=>{
  const automatic=row.cast.includes(p.id)
  return '<label><input type="checkbox" data-contributor value="'+esc(p.id)+'" '+
   (automatic?'checked disabled':row.contributors.includes(p.id)?'checked':'')+'>'+personTag(s,p)+
   (p.active?'':' (inactive)')+(automatic?'<small>Earned in activity</small>':'')+'</label>'
 }).join('')
 const other=s.records.some(x=>x!==row&&awardable(s,x))?b('awardList','Other activities'):''
 modal('Discussion badges','<div class="earned"><span hidden>★</span><img src="'+esc(reward.image)+'" alt="">'+esc(reward.name)+' · '+esc(a.id)+'</div>'+
  '<p>Select everyone who contributed to the discussion. Uncheck a name to remove a discussion badge. Role counts stay the same.</p>'+
  '<div class="choiceGrid contributors">'+people+'</div>',b('dismiss','Cancel')+other+b('saveAwards','Save badges','gold',i))
}
function participation(s,p,i){
 const turns=history(s,p).map(({a,role,interaction})=>'<li>'+label(a.floor)+' · '+esc(a.title)+' — '+esc(role?.name||'Puzzle')+(interaction==='talk-through'?' · Talk-Through':'')+'</li>')
 const extra=discussions(s,p).map(row=>'<li>'+esc(badge(row.activityBadge).name)+' · Discussion</li>')
 const items=turns.concat(extra)
 modal('Participation',personTag(s,p)+(items.length?'<ul>'+items.join('')+'</ul>':'<p>No recorded activities yet.</p>'),availableActions(s,i)+b('dismiss','Back'))
}
export async function action(id,i,{s,page,save,render,navigate,ask,back,resume,info}){
 const p=s.roster[i],fix=page==='correction'
 function refresh(){save();render(page)}
 switch(id){
 case 'books':return books(s)
 case 'awardList':return awardList(s)
 case 'award':return award(s,i)
 case 'saveAwards':{
  const ids=Array.from(document.querySelectorAll('dialog [data-contributor]:checked:enabled'),el=>el.value)
  const a=s.activities[i]
  setContributors(s,a,ids)
  save()
  const message=esc(badge(recordFor(s,a).activityBadge).name)+' · '+ids.length+' discussion badge'+(ids.length===1?'':'s')+' saved.'
  if(page==='summary'){render(page);return modal('Badges saved','<p>'+message+'</p>',b('dismiss','Done','gold'))}
  return books(s,'<p role="status">'+message+'</p>')
 }
 case 'roster':case 'summary':case 'corrections':return navigate(id)
 case 'person':return modal('Edit participant',fields(p),b('dismiss','Cancel')+b('editPerson','Save','gold',i))
 case 'join':case 'editPerson':{
  const field=key=>$(id==='editPerson'?'#edit-'+key:'#'+key)
  const name=field('nickname').value.trim()
  check(name,'Enter a first name or nickname.')
  const color=field('palette').value===''?pick(available(s))??pick(cfg.people.colors.map((_,i)=>i)):+field('palette').value
  if(id==='join'){
   check(s.roster.length<cfg.people.maximum,'Roster is full.')
   s.roster.push({id:'p'+crypto.getRandomValues(new Uint32Array(3)).join('-'),name,color,active:true,activityBadges:[],badges:[]})
   s.settings.profiles=true
  }else Object.assign(p,{name,color})
  refresh();$('main #nickname')?.focus();return
 }
 case 'removePerson':return ask('Remove '+esc(p.name)+'?','Remove this participant from the roster?',()=>{s.roster.splice(i,1);s.drawn=s.drawn.filter(id=>id!==p.id);if(s.doorRA===p.id)s.doorRA='';refresh()},'Remove')
 case 'active':
  p.active=!p.active
  if(!p.active&&s.doorRA===p.id)s.doorRA=''
  if(!p.active&&s.screen==='assignment')s.round.cast=s.floor==='A'?s.round.cast.filter(x=>x!==p.id):s.round.cast.map(x=>x===p.id?'':x)
  refresh();return
 case 'history':return participation(s,p,i)
 case 'skip':{
  const skip=()=>{s.settings.profiles=false;s.rosterReady=true;save();return resume()}
  if(s.roster.length||$('#nickname')?.value.trim()){
   return ask('Play without roster?','You entered a name. Added participants will stay in this file, but role assignments will be off. Cancel to continue with the roster.',skip,'Play without roster')
  }
  return skip()
 }
 case 'startRoster':
  if($('main #nickname')?.value.trim())await action('join',0,{s,page,save,render})
  if(!active(s).length)return info('Add a participant or choose Play without roster.')
  s.settings.profiles=true;s.rosterReady=true;save();return resume()
 case 'fix':{
  const a=s.activities[i]
  correction={a,...newRound(a,recordFor(s,a))}
  return navigate('correction')
 }
 case 'saveCast':
  record(s,correction.a,correction.cast,correction.interaction)
  if(s.active===correction.a.id)s.round.cast=[...correction.cast]
  save();return back()
 case 'everyone':case 'clearCast':case 'randomCast':{
  const target=fix?correction:s.round,a=fix?correction.a:at(s)
  target.cast=id==='everyone'?active(s).map(p=>p.id):id==='randomCast'?assignRandom(s,a,target.cast,target):a.floor==='A'?[]:roles(a,target.interaction).map(()=>'')
  return refresh()
 }
 case 'passport':case 'qr':{
  const fromBooks=page==='activity'||page==='debrief'
  const backButton=b(fromBooks?'backToBooks':'dismiss','Back','',i)
  return id==='passport'?showPassport(s,p,backButton):showQR(s,p,backButton)
 }
 case 'backToBooks':
  books(s)
  $('dialog [data-go="passport"][data-i="'+i+'"]')?.focus()
  return
 case 'png':case 'pdf':return downloadFile(id)
 case 'allPass':return downloadAll(s)
 case 'report':return csv(s)
 }
}
