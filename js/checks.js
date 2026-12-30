import {cfg,roles,person,face,pick,interpret,reaction,substitute,nameOf} from './tabletop.js'
import {permit} from './training.js'
import {at,roll} from './model.js'
import {$,button as b,esc,modal,wait,close} from './ui.js'
import {personTag} from './people.js'
import {cue} from './audio.js'

const dismiss=b('dismiss','Close')
export const icon=f=>'<img class="face" alt="" src="'+esc(f.image)+'">'
export const diceEnabled=s=>['free',...Object.keys(cfg.dice)].some(k=>permit(s,at(s),k))
const guidance=(s,a)=>a.training?'<p>State an action and goal first. Give known facts and essential help freely. Never roll for access, safety, consent, privacy, policy or reporting. '+esc(s.round.interaction==='talk-through'&&/reaction/i.test(a.training.rollHint||'')?'':a.training.rollHint||'')+'</p>':''
function title(s,i){
 const r=roles(at(s))[i]
 const tag=personTag(s,person(s,s.round.cast[i]))
 return r?(tag?tag+' · ':'')+esc(r.name)+(r.characterName?' · '+esc(r.characterName):' '+(Number(i)+1)):'Open reaction'
}
function menu(s){
 const a=at(s)
 const buttons=Object.entries(cfg.dice).map(([k,v])=>permit(s,a,k)?b('check',esc(v.title)+'<span>'+esc(v.question)+'</span>','',k):'').join('')
 modal('Roll Dice',guidance(s,a)+'<div class="grid purposes">'+buttons+'</div>',(permit(s,a,'free')?b('free','Free Roll'):'')+b('diceHelp','When should I roll?')+(s.round.result?b('last','Last result'):'')+dismiss)
}
function result(s){
 const {kind,value,target,max}=s.round.result
 const name=cfg.dice[kind]
 const again=b('again','Roll Again')
 if(kind==='reaction'){
  const f=face(value)
  const targets=target<0&&s.floor!=='A'?'<label>Apply to <select id="target"><option value="-1">Choose a character</option>'+roles(at(s)).map((r,i)=>'<option value="'+i+'">'+esc(((person(s,s.round.cast[i])&&nameOf(s,person(s,s.round.cast[i])))||r.characterName||'Character')+' · '+r.name+' '+(i+1))+'</option>').join('')+'</select></label>':''
  return modal('Reaction Check','<div class="readingDie">'+title(s,target)+'<div id="die">'+icon(f)+'</div><h2>'+esc(f.name)+'</h2><p>'+esc(f.description)+'</p><p>'+esc(f.direction)+'</p>'+targets+'</div>',
   (s.floor==='A'?'':b('applyFace','Apply to Character','gold',target))+again+b('manualFace','Choose Manually','',target)+dismiss)
 }
 if(kind==='free')return modal('Free Roll','<div id="die" role="status"><small>D'+max+'</small> '+value+'</div>'+freeButtons(),again+dismiss)
 const tier=interpret(kind,value,at(s)),show=x=>esc(substitute(s,at(s),x))
 modal(esc(name.title),'<div class="readingDie"><div id="die" role="status">'+value+'</div><h2>'+show(tier.title)+'</h2><p>'+show(tier.text)+'</p><p class="direction">'+esc(name.direction)+'</p>'+guidance(s,at(s))+'</div>',again+dismiss)
}
const freeButtons=()=>'<nav>'+[4,6,8,10,12,20,100].map(n=>b('roll','D'+n,'',n)).join('')+'</nav>'
export async function animate(s,heading,draw,reduced,t){
 cue('dice-roll')
 if(!reduced){
  const {diceMin,diceMax}=s.settings
  const duration=diceMin+Math.random()*(diceMax-diceMin)
  modal(heading,'<div id="die" class="bounce" aria-hidden="true"></div><p role="status">Rolling…</p>','')
  const end=performance.now()+duration
  while(performance.now()<end){$('#die').innerHTML=draw();await wait(t.diceStep)}
 }
 cue('dice-result')
}
export async function diceAction(id,i,{s,reduced,t,save,ask,refresh}){
 const a=at(s),round=s.round,o=s.settings
 const allowed=(k,target)=>s.screen==='activity'&&a?.id===s.active&&!s.completed.includes(a.id)&&permit(s,a,k,target)
 if(!round||s.screen!=='activity'||s.completed.includes(s.active)||!diceEnabled(s))return
 const d=round.result
 if(['last','again'].includes(id)&&(!d||!allowed(d.kind,d.target)))return
 if(['free','roll'].includes(id)&&!allowed('free')||id==='check'&&!allowed(i)||id==='outcomeRoll'&&!allowed('outcome'))return
 if(['style','styles','setStyle','randomStyle','resetStyle','face','manualFace','faceRoll','setFace','applyFace','pin','clearFace'].includes(id)){
  const [n,value]=String(i).split('|')
  if(!allowed('reaction',+n)||+n<0&&!['manualFace','setFace','applyFace','faceRoll'].includes(id))return
  if(id==='setStyle'&&!cfg.styles.some(x=>x.id===value)||id==='setFace'&&!face(value)||id==='applyFace'&&d?.kind!=='reaction')return
 }
 async function run(kind,target=-1,max=20){
  if(!allowed(kind,target)||kind==='free'&&![4,6,8,10,12,20,100].includes(max))return
  const isFace=kind==='reaction'
  if(kind!=='free')max=20
  const value=isFace?reaction(round.styles[target],o.weighted).id:roll(max)
  await animate(s,cfg.dice[kind]?.title||'Free Roll',()=>isFace?icon(pick(cfg.reactions.faces)):String(roll(max)),reduced(),t)
  round.result={kind,value,target,max}
  save();result(s)
 }
 function commit(){save();close();refresh()}
 function chooseStyle(n){
  modal('Interaction style',title(s,n),b('styles','Choose from List','',n)+b('randomStyle','Roll Randomly','',n)+b('resetStyle','Clear / reset','',n)+dismiss)
 }
 function editFace(n){
  const f=face(round.reactions[n])
  modal('Temporary reaction',title(s,n)+(f?'<p>'+icon(f)+esc(f.name)+'</p>':''),b('faceRoll',f?'Reroll':'Roll Reaction','gold',n)+b('manualFace','Choose Manually','',n)+(f?b('pin',round.pinned[n]?'Unpin':'Pin until cleared','',n)+b('clearFace','Clear reaction','',n):'')+dismiss)
 }
 switch(id){
 case 'dice':return menu(s)
 case 'diceHelp':return modal('When should I roll?','<p>Need background? Use Context Check.</p><p>Need help recalling a resource? Use Resource Check.</p>'+(allowed('reaction')?'<p>Need direction for an actor? Use Reaction Check.</p>':'')+'<p>Unsure how a situation develops? Use Outcome Check.</p><p>Already know what happens? No roll is necessary. Never gate essential help or facts behind dice.</p>',b('dice','Back')+dismiss)
 case 'check':
  if(i==='outcome')return modal('Outcome Check',guidance(s,a)+'<p>What happens next? Agree on the immediate objective before rolling. Keep established consequences in place.</p>',b('outcomeRoll','Roll D20','gold')+dismiss)
  if(i!=='reaction'||s.floor==='A')return run(i)
  return modal('Who is reacting?','<div class="entries">'+(a.training?'':b('faceRoll','No target · equal chances','',-1))+roles(a).map((_,n)=>allowed('reaction',n)?b('faceRoll',title(s,n),'',n):'').join('')+'</div>',dismiss)
 case 'outcomeRoll':return run('outcome')
 case 'free':return modal('Free Roll',freeButtons(),b('dice','Back')+dismiss)
 case 'roll':return run('free',-1,+i)
 case 'last':return result(s)
 case 'again':return run(round.result.kind,round.result.target,round.result.max)
 case 'style':{
  const r=roles(a)[i]
  if(r.styleMode==='predetermined')return ask('Override required style?','This changes only this performance. Reset to restore the authored style.',()=>chooseStyle(+i),'Override')
  return chooseStyle(+i)
 }
 case 'styles':return modal('Choose from List','<div class="entries">'+cfg.styles.map(v=>b('setStyle',esc(v.name)+'<span>'+esc(v.description)+'</span>','',i+'|'+v.id)).join('')+'</div>',dismiss)
 case 'setStyle':{const [n,v]=i.split('|');round.styles[n]=v;return commit()}
 case 'randomStyle':{
  const next=pick(cfg.styles)
  await animate(s,'Interaction style',()=>'<small>'+esc(pick(cfg.styles).name)+'</small>',reduced(),t)
  round.styles[i]=next.id
  save()
  modal('Interaction style','<div class="readingDie" role="status">'+title(s,i)+'<h2 class="styleResult">'+esc(next.name)+'</h2><p>'+esc(next.description)+'</p></div>','')
  await wait(2000)
  close();refresh();return
 }
 case 'resetStyle':round.styles[i]=newStyle(roles(a)[i]);return commit()
 case 'face':return editFace(+i)
 case 'faceRoll':return run('reaction',+i)
 case 'manualFace':return modal('Choose Manually','<div class="grid faces">'+cfg.reactions.faces.map(f=>b('setFace',icon(f)+esc(f.name),'',i+'|'+f.id)).join('')+'</div>',dismiss)
 case 'setFace':{
  const [n,v]=i.split('|')
  round.result={kind:'reaction',value:v,target:+n,max:20};save();return result(s)
 }
 case 'applyFace':{
  const n=+i<0?Number($('#target')?.value??-1):+i
  if(n<0){$('#target')?.focus();return}
  if(!allowed('reaction',n))return
  if(round.pinned[n])return modal('Reaction pinned','<p>Clear or unpin this reaction on the character card first. Your new roll is in Last result.</p>',dismiss)
  const apply=()=>{round.reactions[n]=round.result.value;return commit()}
  if(round.reactions[n])return ask('Replace current reaction?',face(round.reactions[n]).name+' will change to '+face(round.result.value).name+'.',apply,'Replace')
  return apply()
 }
 case 'pin':round.pinned[i]=!round.pinned[i];return commit()
 case 'clearFace':round.reactions[i]='';round.pinned[i]=false;return commit()
 }
}
function newStyle(r){
 return r.styleMode==='predetermined'?r.interactionStyle:r.styleMode==='freestyle'?'freestyle':''
}
