import {at,label,roll} from './model.js'
import {room} from './hall.js'
import {$,button,esc,modal,wait} from './ui.js'
import {cue} from './audio.js'
let interval,elapsed,started,limit
export function stopTimer(){clearInterval(interval)}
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
export function activity(s){
 const a=at(s),p=s.floor==='A',review=s.completed.includes(a.id),deb=s.screen==='debrief'
 const clock=!review&&s.settings.timer!=='Off'
 const block=(title,t)=>t?'<h3>'+title+'</h3><p>'+esc(t)+'</p>':''
 const roles=a.roles.map(r=>'<strong>'+r.quantity+' '+esc(r.name)+'</strong>').join('')
 return `<section class="reading ${['normal','large','xl'][['Standard','Large','Extra Large'].indexOf(s.settings.textSize)]}">
 <small>${label(s.floor)} / ${room(s)} / ${deb?'Debrief':review?'✓ Completed · Review':p?'Puzzle':'Scenario'}</small>
 <article tabindex="0"><h1>${esc(deb?a.debriefTitle||'Things to Consider':a.title)}</h1>
 ${deb?block(esc(a.title),a.debrief):(roles?'<h3>Required roles</h3><div class="roles">'+roles+'</div>':'')+block('Materials',a.materials)+block(p?'Instructions':'Scenario',a.description)+block(p?'Additional information':'Additional instructions',a.extra)}</article>
 <nav>${clock?'<div class="timer"><b id="clock"></b><button id="tick" data-go="tick">Start</button>'+button('resetTimer','Reset')+'</div>':''}
 ${deb?'':review?button('review','View Debrief','gold'):button('dice','Roll Dice')+button('complete','Complete','gold')}
 ${button('leave',p?'Return to A Level':'Return to Floor')}</nav></section>`
}
export function dice(){
 modal('Roll Dice','<div id="die" role="status">?</div><nav>'+[4,6,8,10,12,20,100].map(n=>button('roll','D'+n,'',n)).join('')+'</nav>',button('dismiss','Close'))
}
export async function animateRoll(n,reduced,t){
 const result=roll(n),end=performance.now()+t.diceMin+Math.random()*(t.diceMax-t.diceMin)
 cue('dice-roll')
 const die=$('#die')
 die.setAttribute('aria-live','off')
 while(!reduced&&performance.now()<end){die.textContent=roll(n);await wait(t.diceStep)}
 die.setAttribute('aria-live','polite')
 die.innerHTML='<small>D'+n+'</small> '+result
 cue('dice-result')
}
