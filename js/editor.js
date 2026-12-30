import {cfg,roles,modes,checks} from './tabletop.js'
import {copy,on,label,floors,stats,validatePack} from './model.js'
import {$,panel,button,back,esc,packControls,toggle,num,fullscreen} from './ui.js'
export function management(s,f){
 return panel('Scenario Management',`<nav>${floors.map(k=>button('filter',label(k),k===f?'gold':'',k)).join('')}</nav><div class="entries">${on(s,f).map(a=>button('edit',a.order+' · '+esc(a.title)+' <span>'+(a.enabled?'Edit ›':'Disabled')+'</span>','',s.activities.indexOf(a))).join('')}</div><nav>${packControls}${button('defaults','Restore Default Content')}${button('clear','Reset Completion')}${back}</nav>`,'Content / '+esc(s.name))
}
const select=(key,label,values,value)=>'<label>'+label+' <select name="'+key+'">'+values.map(([v,text])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>'
const input=(key,label,v,required=false)=>'<label>'+label+'<input name="'+key+'" value="'+esc(v||'')+'" '+(required?'required':'')+'></label>'
function role(r,puzzle){
 const common=input('role','Role label',r.name,true)+button('remove','Remove')
 if(puzzle)return '<div class="role">'+num('quantity','Quantity',r.quantity,1,999)+common+'</div>'
 return `<div class="role roleEdit"><div class="grid">${common}${input('key','Placeholder key',r.id,true)}
 ${select('type','Participation',[['responding-ra','Responding RA'],['actor','Actor']],r.type)}
 ${input('character','Fictional name',r.characterName)}
 ${select('mode','Style assignment',modes.map(v=>[v,v]),r.styleMode)}
 ${select('fixed','Predetermined style',[['','Select if fixed'],...cfg.styles.map(v=>[v.id,v.name])],r.interactionStyle)}
 </div><label>Motivations · 1–4 lines<textarea name="motivations" rows="3" required>${esc(r.motivations.join('\n'))}</textarea></label></div>`
}
export function addRole(){
 const used=[...document.querySelectorAll('[name=key]')].map(el=>el.value)
 let n=1
 while(used.includes('resident'+n))n++
 const r=roles({roles:[{name:'Actor',quantity:1}]})[0]
 $('#roles').insertAdjacentHTML('beforeend',role({...r,id:'resident'+n,name:''},$('#edit').dataset.puzzle==='true'))
 $('#roles').lastElementChild.querySelector('[name=role]').focus()
}
function extraFields(a){
 return `${toggle('useParticipantNames','Use participant names in place of fictional names',a.useParticipantNames!==false)}
 <p>Use {{ra1}} or {{resident1}} in text. Give each role a unique key, starting with a letter. Leave previews free of spoilers.</p>
 <label>Known context<textarea name="context" rows="3">${esc(a.context||'')}</textarea></label>
 <details><summary>Dice interpretations · optional overrides</summary>
 ${checks.map(k=>'<fieldset><legend>'+esc(cfg.dice[k].title)+'</legend>'+cfg.dice[k].tiers.map((tier,i)=>{
  const v=a.diceOverrides?.[k]?.[i]
  return input(k+i+'title',(i*4+1)+'–'+(i*4+4)+' · '+tier.title,v?.title)+'<label>Explanation<textarea name="'+k+i+'text" rows="2">'+esc(v?.text||'')+'</textarea></label>'
 }).join('')+'</fieldset>').join('')}</details>`
}
export function edit(a){
 const puzzle=a.floor==='A'
 const field=(key,title,required=false,lines=0)=>lines?'<label>'+title+'<textarea rows="'+lines+'" name="'+key+'" '+(required?'required':'')+'>'+esc(a[key]||'')+'</textarea></label>':input(key,title,a[key],required)
 return panel(puzzle?'Edit Puzzle':'Edit Scenario',`<form id="edit" data-puzzle="${puzzle}" data-id="${esc(a.id)}">${toggle('enabled','Enabled',a.enabled)}${field('title','Title',true)}${field('summary','Short summary',false,2)}
 ${field('notice','Content notice · visible before assignment')}
 ${select('badgeId','Activity badge',[['','Automatic by activity ID'],...cfg.badges.filter(b=>b.activityId).map(b=>[b.id,b.name])],a.badgeId)}
 <fieldset><legend>Required roles</legend><div id="roles">${(puzzle?a.roles:roles(a).filter(r=>!r.narrated)).map(r=>role(r,puzzle)).join('')}</div>${button('add','+ Add role')}</fieldset>
 ${puzzle?field('materials','Materials',false,2):extraFields(a)}${field('description',puzzle?'Instructions':'Full scenario',true,6)}${field('extra',puzzle?'Additional information':'Additional instructions',false,3)}${field('debriefTitle','Debrief title')}${field('debrief','Debrief content',true,5)}
 <details><summary>Training rules and board JSON</summary><p>Update target and optional role IDs when changing role keys. Use fictional content only. Configure staff separately on the leadership board.</p>
 <label>Training definition<textarea name="training" rows="18" spellcheck="false">${esc(a.training?JSON.stringify(a.training,null,2):'')}</textarea></label></details>
 <nav>${button('saveEdit','Save','gold')}${button('back','Cancel')}${button('restore','Restore Default')}</nav></form>`,label(a.floor)+' / Order '+a.order+' / ID '+esc(a.id))
}
export function readEdit(s,i,itemsDefault){
 const items=copy(s.activities),form=$('#edit')
 if(form.dataset.id!==items[i].id)items[i]=copy(itemsDefault.find(x=>x.id===form.dataset.id))
 const a=items[i]
 if(form.elements.training.value.trim()){
  try{a.training=JSON.parse(form.elements.training.value)}catch{throw Error('Invalid JSON in the training definition.')}
 }else delete a.training
 for(const key of ['title','summary','description','materials','extra','debriefTitle','debrief','notice','context','badgeId'])if(form.elements[key])a[key]=form.elements[key].value.trim()
 a.roles=[...form.querySelectorAll('.role')].map(row=>{
  const value=k=>row.querySelector('[name="'+k+'"]').value.trim()
  const name=value('role')
  if(a.floor==='A')return {quantity:+value('quantity'),name}
  const motivations=value('motivations').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  if(motivations.length<1||motivations.length>4)throw Error('Provide one to four motivation lines for '+name+'.')
  return {quantity:1,name,id:value('key'),type:value('type'),characterName:value('character'),motivations,styleMode:value('mode'),interactionStyle:value('fixed')}
 })
 a.enabled=form.elements.enabled.checked
 if(a.floor!=='A'){
  a.useParticipantNames=form.elements.useParticipantNames.checked
  a.diceOverrides={}
  for(const k of checks)for(let n=0;n<5;n++){
   const title=form.elements[k+n+'title'].value.trim(),text=form.elements[k+n+'text'].value.trim()
   if(title||text)(a.diceOverrides[k]??={})[n]={title,text}
  }
 }
 return validatePack({type:'HOTTT-Pack',schema:2,activities:items})
}
function settings(o){
 const group=(title,options,extra='')=>'<fieldset><legend>'+title+'</legend>'+Object.entries(options).map(([key,text])=>toggle(key,text,o[key])).join('')+extra+'</fieldset>'
 return group('Participation',{profiles:'Participant profiles',randomRoles:'Allow random role assignment',prioritize:'Prioritize fewer turns in this role'},button('roster','Participants'))+
 group('Digital badges',{activityBadges:'Activity badges',achievements:'Achievements',badgeNotice:'Show badge notification'})+
 group('Dice',{context:'Context Check',resource:'Resource Check',reaction:'Reaction Check',outcome:'Outcome Check',free:'Free Roll',weighted:'Weight reactions by style'},num('diceMin','Shortest roll (ms)',o.diceMin,0,10000)+num('diceMax','Longest roll (ms)',o.diceMax,0,10000))+
 group('Passports',{downloads:'Enable downloads',qr:'Enable QR retrieval with profiles'})
}
export function limits(s){
 return floors.slice(0,5).map((f,i)=>{
  const n=stats(s,f).total,t=i===4?s.settings.milestone:s.settings.requirements[i]
  return n<t?label(f)+' uses '+n+' instead of '+t+(n?'':i===4?' (milestone off)':' (bypass)'):''
 }).filter(Boolean).join('. ')
}
export function options(s){
 const o=s.settings
 const select=(k,text,list)=>`<label>${text} <select name="${k}">${list.map(v=>`<option ${o[k]===v?'selected':''}>${v}</option>`).join('')}</select></label>`
 const audio=(k,text)=>toggle(k,text,o[k])+`<label>${text} volume <input type="range" name="${k}Volume" value="${o[k+'Volume']}"><output>${o[k+'Volume']}%</output></label>`
 return panel('Options',`<form id="options">
 <fieldset><legend>Session</legend><nav>${button('manage','Scenario Management')}${button('export','Export Save')}${fullscreen()}</nav></fieldset>
 <fieldset><legend>Gameplay</legend>${select('visibility','Scenario visibility',['Hidden','Title Only','Title and Summary'])}${toggle('randomize','Randomize scenarios',o.randomize)}
 <p>Ordering applies on first play or explicit reshuffle. Turn randomization off to restore default order on reshuffle.</p>${button('shuffle','Reshuffle Rooms')}
 ${toggle('unlockAll','Unlock all floors',o.unlockAll)}
 <p>Scenarios required on each floor to open the next. Each threshold is capped at the enabled count. Empty floors are bypassed.</p><div class="grid">${o.requirements.map((v,i)=>num('req'+i,label(i+1),v,0,4)).join('')}</div><p>${limits(s)}</p></fieldset>
 <fieldset><legend>Presentation</legend>${select('textSize','Text size',['Standard','Large','Extra Large'])}${toggle('reduced','Reduced motion',o.reduced)}<p>System reduced motion also applies.</p>${select('timer','Timer',['Off','Elapsed','Countdown'])}${num('minutes','Countdown minutes',o.minutes,1,999)}<nav>${button('help','Replay Instructions')}</nav></fieldset>
 <fieldset><legend>Audio</legend>${audio('music','Music')}${audio('sfx','Sound effects')}</fieldset>
 ${settings(o)}<fieldset><legend>Training content</legend><nav>${packControls}${button('defaults','Restore Default Content')}${button('clear','Reset Completion')}</nav></fieldset>${back}</form>`,'Auto-apply / '+esc(s.name))
}
