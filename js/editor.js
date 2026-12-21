import {copy,on,label,floors,stats,validatePack} from './model.js'
import {$,panel,button,back,esc,packControls,toggle,num,fullscreen} from './ui.js'
export function management(s,f){
 return panel('Scenario Management',`<nav>${floors.map(k=>button('filter',label(k),k===f?'gold':'',k)).join('')}</nav><div class="entries">${on(s,f).map(a=>button('edit',a.order+' · '+esc(a.title)+' <span>'+(a.enabled?'Edit ›':'Disabled')+'</span>','',s.activities.indexOf(a))).join('')}</div><nav>${packControls}${button('defaults','Restore Default Content')}${button('clear','Reset Completion')}${back}</nav>`,'Content / '+esc(s.name))
}
function role(r){return `<div class="role">${num('quantity','Quantity',r.quantity,1,999)}<label>Role <input name="role" value="${esc(r.name)}" required></label>${button('remove','Remove')}</div>`}
export function addRole(){$('#roles').insertAdjacentHTML('beforeend',role({quantity:1,name:''}));$('#roles').lastElementChild.querySelector('[name=role]').focus()}
export function edit(a){
 const puzzle=a.floor==='A'
 const field=(key,title,required=false,lines=0)=>`<label>${title}${required?' *':''}${lines?`<textarea rows="${lines}" name="${key}" ${required?'required':''}>${esc(a[key])}</textarea>`:`<input name="${key}" value="${esc(a[key])}" ${required?'required':''}>`}</label>`
 return panel(puzzle?'Edit Puzzle':'Edit Scenario',`<form id="edit">${toggle('enabled','Enabled',a.enabled)}${field('title','Title',true)}${field('summary','Short summary',false,2)}
 <fieldset><legend>Required roles</legend><div id="roles">${a.roles.map(role).join('')}</div>${button('add','+ Add role')}</fieldset>
 ${puzzle?field('materials','Materials',false,2):''}${field('description',puzzle?'Instructions':'Full scenario',true,6)}${field('extra',puzzle?'Additional information':'Additional instructions',false,3)}${field('debriefTitle','Debrief title')}${field('debrief','Debrief content',true,5)}
 <nav>${button('saveEdit','Save','gold')}${button('back','Cancel')}${button('restore','Restore Default')}</nav></form>`,label(a.floor)+' / Order '+a.order+' / ID '+esc(a.id))
}
export function readEdit(s,i){
 const items=copy(s.activities),a=items[i],form=$('#edit')
 for(const key of ['title','summary','description','materials','extra','debriefTitle','debrief'])if(form.elements[key])a[key]=form.elements[key].value.trim()
 a.enabled=form.elements.enabled.checked
 a.roles=[...form.querySelectorAll('.role')].map(row=>({quantity:+row.querySelector('[name=quantity]').value,name:row.querySelector('[name=role]').value.trim()}))
 return validatePack({type:'HOTTT-Pack',schema:1,activities:items})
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
 <fieldset><legend>Gameplay</legend>${select('visibility','Scenario visibility',['Hidden','Title Only','Title and Summary'])}${toggle('randomize','Randomize scenarios',o.randomize)}
 <p>Ordering applies on first play or explicit reshuffle. Turn randomization off to restore default order on reshuffle.</p>${button('shuffle','Reshuffle Rooms')}
 ${toggle('unlockAll','Unlock all floors',o.unlockAll)}
 <p>Scenarios required on each floor to open the next. Each threshold is capped at the enabled count. Empty floors are bypassed.</p><div class="grid">${o.requirements.map((v,i)=>num('req'+i,label(i+1),v,0,4)).join('')}</div><p>${limits(s)}</p></fieldset>
 <fieldset><legend>Presentation</legend>${select('textSize','Text size',['Standard','Large','Extra Large'])}${toggle('reduced','Reduced motion',o.reduced)}<p>System reduced motion also applies.</p>${select('timer','Timer',['Off','Elapsed','Countdown'])}${num('minutes','Countdown minutes',o.minutes,1,999)}<nav>${button('help','Replay Instructions')}${fullscreen()}</nav></fieldset>
 <fieldset><legend>Audio</legend>${audio('music','Music')}${audio('sfx','Sound effects')}</fieldset>
 <fieldset><legend>Training content</legend><nav>${button('manage','Scenario Management')}${packControls}${button('defaults','Restore Default Content')}${button('clear','Reset Completion')}</nav></fieldset>${back}</form>`,'Auto-apply / '+esc(s.name))
}
