import {boardView} from './board-view.js'
import {permit} from './training.js'
import {at,label} from './model.js'
import {room} from './hall.js'
import {$,button,esc} from './ui.js'
import {interactionNames,noticeFor,roles,person,substitute,style,face,recordFor,badge} from './tabletop.js'
import {personTag} from './people.js'
import {icon,diceEnabled} from './checks.js'
let interval,elapsed,started,limit
export function stopTimer(){clearInterval(interval)}
export function clockState(){
 if($('#clock'))return {limit,elapsed:elapsed+(started?Date.now()-started:0),running:!!started}
}
export function restoreClock(saved){
 if(!saved||!$('#clock')||saved.limit!==limit)return
 elapsed=saved.elapsed
 if(saved.running)timer(null,false)
 else{
  if(elapsed)$('#tick').textContent='Resume'
  update()
 }
}
function update(){
 const seconds=Math.floor((elapsed+(started?Date.now()-started:0))/1000)
 const n=limit?Math.max(0,limit-seconds):seconds
 $('#clock').textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(limit&&!n){
  $('#clock').textContent+=' · Time’s up!'
  $('#tick').disabled=true
  stopTimer()
 }
}
export function timer(o,reset=true){
 stopTimer()
 if(reset){
  elapsed=started=0
  limit=o.timer==='Countdown'?o.minutes*60:0
  $('#tick').disabled=false
  $('#tick').textContent='Start'
 }else if(started){
  elapsed+=Date.now()-started;started=0;$('#tick').textContent='Resume'
 }else{
  started=Date.now();$('#tick').textContent='Pause';interval=setInterval(update,200)
 }
 update()
}
function castLabel(s,r,i){
 const talk=s.round.interaction==='talk-through'
 const p=talk&&r.type!=='responding-ra'?null:person(s,s.round.cast[i])
 if(r.narrated)return (p?personTag(s,p):'RC Narrator')+' · '+esc(r.characterName)
 const character=r.characterName&&(!p||at(s).useParticipantNames===false)?r.characterName:''
 return (p?personTag(s,p)+' · ':'')+esc(r.name)+(character?' · '+esc(character):'')
}
function visible(s,a,r){return !a.training?.optionalRoleIds?.includes(r.id)||s.round.optional}
function profiles(s,a,review){
 const round=s.round
 return '<div class="cards">'+roles(a).map((r,i)=>{
  if(round.interaction!=='talk-through'&&!visible(s,a,r))return ''
  const can=permit(s,a,'reaction',i)
  const v=style(round.styles[i]),f=face(round.reactions[i])
  return `<section class="character">
   <h2>${castLabel(s,r,i)}</h2>
   <ul>${r.motivations.map(m=>'<li>'+esc(substitute(s,a,m))+'</li>').join('')}</ul>
   ${can?`<div class="style"><small>Interaction style · ${esc(r.styleMode)}</small>
    ${v?'<strong>'+esc(v.name)+'</strong><p>'+esc(v.description)+'</p>':''}
    ${review?'':button('style','Choose or Roll','',i)}</div>`:''}
   ${can?`<div class="reaction"><small>Temporary reaction${round.pinned[i]?' · Pinned':''}</small>
   ${f?icon(f)+'<strong>'+esc(f.name)+'</strong><p>'+esc(f.direction)+'</p>':''}
   ${review||!s.settings.reaction?'':button('face','Choose or Roll','',i)}</div>`:''}
   </section>`
 }).join('')+'</div>'
}
export function body(s){
 const a=at(s),p=s.floor==='A',review=s.completed.includes(a.id),deb=s.screen==='debrief'
 const show=x=>esc(substitute(s,a,x))
 const block=(title,t)=>t?'<h3>'+title+'</h3><p>'+show(t)+'</p>':''
 if(deb){
  const row=recordFor(s,a),activityBadge=badge(row?.activityBadge)
  const earned=s.celebrate&&s.settings.badgeNotice&&activityBadge&&row.cast.some(Boolean)
  return (earned?'<div class="earned" role="status"><span class="badgeFallback" hidden>★</span><img alt="'+esc(activityBadge.alt||activityBadge.name)+'" src="'+esc(activityBadge.image)+'">Badge earned · '+esc(activityBadge.name)+'</div>':'')+'<h1>'+show(a.debriefTitle||'Things to Consider')+'</h1>'+block(show(a.title),a.debrief)+(s.boards[a.id]?.extension==='closed'?block('Report Repo',a.training.board.extension.debrief):'')
 }
 const t=a.training,talk=s.round.interaction==='talk-through'
 const offstage=t&&!p?block('Offstage',t.offstage.join(', ')):''
 const context=t&&!p?t.narrated.map(x=>block('Narration · '+esc(x.name),x.cue)).join('')+offstage:''
 const shared=context?'<div class="brief">'+context+'</div>':''
 if(!p&&s.round.page)return (talk?'':'<p>Use these cues in your own words. You can always pass.</p>')+profiles(s,a,review)+offstage
 const overview=talk?[...roles(a,'talk-through'),...roles(a).filter(r=>r.narrated)]:roles(a)
 const cast=p?a.roles.map(r=>'<strong>'+r.quantity+' '+esc(r.name)+'</strong>').join('')+s.round.cast.map(id=>personTag(s,person(s,id))).join(''):
 overview.map((r,i)=>visible(s,a,r)?'<strong>'+castLabel(s,r,i)+'</strong>':'').join('')
 return '<h1>'+show(a.title)+'</h1>'+block('Content notice',noticeFor(a,s.round.interaction))+(cast?'<div class="roles">'+cast+'</div>':'')+
  block('Materials',a.materials)+block(p?'Instructions':'Scenario',a.description)+(talk?'<p class="talkPrompt">Talk through what you would do first, why, and what you would do next.</p>':'')+block('Known context',a.context)+block(p?'Additional information':'Additional instructions',a.extra)+shared+(t?.board?boardView(s,a,review):'')
}
function pageName(s){return s.round.page?'Character Profiles · 2 / 2':'Scenario Overview · 1 / 2'}
export function refresh(s,turn=false){
 const article=$('article'),top=article.scrollTop
 article.innerHTML=body(s)
 article.scrollTop=turn?0:top
 if($('#pageName'))$('#pageName').textContent=pageName(s)
 if(!turn)article.focus({preventScroll:true})
}
export function activity(s){
 const p=s.floor==='A',review=s.completed.includes(s.active),deb=s.screen==='debrief'
 const clock=!review&&s.settings.timer!=='Off'&&at(s).training?.allowTimer!==false
 return `<section class="reading ${['normal','large','xl'][['Standard','Large','Extra Large'].indexOf(s.settings.textSize)]}">
 <header><small>${p?'Tunnel':label(s.floor)} / ${room(s)} / ${at(s).training?esc(s.active)+' / ':''} ${deb?'Debrief':review?'✓ Completed · Review':p?'Puzzle':interactionNames[s.round.interaction]}</small>
 ${s.roster.length?button('books','Passports'):''}${button('pause','Pause')}
 ${!p&&!deb?'<div class="pages">'+button('page','<span aria-label="Previous page">◀</span>')+'<b id="pageName" aria-live="polite">'+pageName(s)+'</b>'+button('page','<span aria-label="Next page">▶</span>')+'</div>':''}</header>
 <article tabindex="0">${body(s)}</article>
 <nav>${clock?'<div class="timer"><b id="clock"></b><button id="tick" data-go="tick">Start</button>'+button('resetTimer','Reset')+'</div>':''}
 ${deb?'':review?button('review','View Debrief','gold'):(diceEnabled(s)?button('dice','Roll Dice'):'')+button('complete','Complete','gold')}
 ${!p&&!review&&!deb?button('resetScenario','Reset Scenario'):''}
 ${button('leave',p?'Return to Tunnel':'Return to Floor')}</nav></section>`
}
