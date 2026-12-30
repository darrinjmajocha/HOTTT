import {cards,capacity,destinations,correct,unused,expected,full,solved,canFinish,move,makeBoard,validateDeck} from './boards.js'
import {cfg} from './tabletop.js'
import {at} from './model.js'
import {button as btn,esc,$,modal,close} from './ui.js'
const action=(op,title,key='',cls='')=>btn('board',title,cls,op+'|'+key)
const text=(b,w,c)=>esc(c.byMethod?.[w.method]||c.text)
const cancel=btn('dismiss','Cancel')
function tile(b,w,c,i,review){
 const label=text(b,w,c)
 if(review)return '<p class="tile">'+label+'</p>'
 const status=w.checked&&!b.cards&&w.places[i]>=0?(correct(b,w,null,i)?' · Matched':' · Revisit'):''
 return action('pick',label+status,i,'tile')
}
function columns(b,w,deck,review){
 const rows=cards(b,deck),zones=destinations(b,w,deck)
 const card=i=>{
  if(!b.roles)return tile(b,w,rows[i],i,review)
  const label=text(b,w,rows[i])+(w.checked&&w.places[i]>=0?(correct(b,w,deck,i)?' · Matched':' · Revisit'):'')
  return review?'<p class="tile">'+label+'</p>':action('pick',label,i,'tile')
 }
 const tray=w.order.filter(i=>w.places[i]===-1&&!unused(b,w,i)).map(card).join('')
 const method=b.methods?'<p>Practice event · Friday, October 16 · '+esc(w.method)+' attendance</p>'+
  (review?'':b.methods.map(m=>action('method',m,m,m===w.method?'gold':'')).join(' '))+
  (w.method==='QR'?'<p>Step 6 · '+esc(b.zones[3])+' · Attendance is automatic.</p>':''):''
 const lane=zones.map((z,j)=>{
  const taken=w.order.filter(i=>w.places[i]===j),max=capacity(b,w,deck,j)
  const label=esc(z)+'<span>'+taken.length+(b.cards?' placed':' / '+max)+'</span>'
  return '<section class="lane">'+(review||!max?'<strong>'+label+'</strong>':action('place',label,j,'zone'))+taken.map(card).join('')+'</section>'
 }).join('')
 return method+(review?'':'<p>Choose a card, then a heading. Select a placed card to move it. A full destination swaps its first card.</p>'+
  '<div class="tray">'+tray+'</div>')+'<div class="lanes">'+lane+'</div>'
}
function matches(b,w,review){
 const row=i=>{
  const x=b.matches[i]
  const choice=(k,j)=>{
   const value=(j?w.actions:w.places)[i]
   if(review)return '<span>'+esc(b.matches[value]?.[k]||'Open')+'</span>'
   return action(k==='portal'?'system':'form',esc(b.columns[j+1])+'<span class="srOnly"> for '+esc(x.task)+'</span><span>'+esc(b.matches[value]?.[k]||'Choose…')+'</span>',i,'matchChoice')
  }
  let feedback=''
  if(w.checked)feedback=correct(b,w,null,i)?'Matched':(w.reviewed?'RC reviewed · ':'')+
   (w.places[i]!==i?'Revisit which system handles this task. ':'')+(w.actions[i]!==i?'Check whether the action fits the task.':'')
  return '<section class="match"><b>'+esc(x.task)+'</b>'+choice('portal',0)+choice('action',1)+'<small>'+feedback+'</small></section>'
 }
 return w.order.map(row).join('')
}
// Slices always come from the immutable draft. Neighbouring words use identical controls.
function report(e,w,review){
 let end=0,html=''
 const part=(start,to)=>e.draft.slice(start,to).replace(/(\S(?:.*?\S)?)(?=\s*$)/,v=>action('phrase',esc(v),start,'phrase'))
 for(const x of e.issues){
  html+=part(end,x.start)+action('phrase',esc(x.phrase),x.start,'phrase')
  end=x.endExclusive
 }
 html+=part(end,e.draft.length)
 const notes=w.edits.map(x=>'<li><b>'+esc(e.issues[x.issue].phrase)+'</b> · '+esc(x.text)+'</li>').join('')
 return '<h2>'+esc(e.title)+'</h2><p>'+esc(e.prompt)+'</p>'+
  (review?'<p>'+esc(e.draft)+'</p>':'<div class="draft">'+html+'</div><p>Choose a phrase, then pair a repair or discuss a fictional rewrite with the RC.</p>'+
   '<div class="tray">'+w.repairs.map(i=>action('repair',esc(e.issues[i].repair),i,'tile')).join('')+'</div>'+
   '<label>Fictional wording only · No real reports<textarea id="proposal" maxlength="1000" rows="2"></textarea></label>'+action('propose','RC reviewed proposal'))+
   '<h3>Proposals and open questions · '+w.edits.length+'/8</h3><ol>'+notes+'</ol>'+
   (review?'':action('close','RC · End optional round','','gold'))
}
function verify(s,b,w,deck){
 if(canFinish(b,w,deck))return '<p>RC confirmed. Select Complete to record participation.</p>'
 if(!w.checked)return ''
 if(b.cards)return '<p>'+b.discussion.map(esc).join(' ')+'</p>'+action('confirm','RC · Discussion complete','','gold')
 const success=solved(b,w,deck)
 if(!success&&!w.reviewed)return '<p>Review the open or flagged choices. '+(b.methods?'Check the planning sequence and the two tasks that happen together.':b.roles?'Compare the duties with each team’s responsibilities.':'')+'</p>'+
  (b.matches&&full(b,w)?action('review','RC · Review unresolved rows'):'')
 if(b.matches&&s.reportRepo&&!w.extension)return '<p>Optional round · '+esc(b.extension.title)+'</p>'+action('open','Play Report Repo')+action('skip','Skip Report Repo')
 return '<p>'+(success?'All matches verified. ':'Unresolved rows reviewed with the RC. ')+esc(b.referral||'Discuss the group’s choices.')+'</p>'+
  action('confirm',b.roles?'RC · Referrals discussed':'RC · Confirm board','','gold')
}
export function boardView(s,a,review){
 const b=a.training.board,w=s.boards[a.id],deck=w?.local?s.localDeck:null
 if(!w)return '<p>The local staff deck stays on the original device. '+(review?'Credit has been retained.':"Return to Practice or enter approved labels to restart this board.")+'</p>'+(review?'':action('practice','Use Practice')+action('deck','Enter local deck'))
 const extra=w.extension==='open'
 const count=w.places.filter((x,i)=>x>=0&&(!b.matches||w.actions[i]>=0)).length
 const total=w.order.filter(i=>!unused(b,w,i)).length
 const local=b.roles?'<p>'+(w.local?'Local staff deck':'Practice · Fictional duty clues')+'</p>'+
  (review?'':action('deck','Local deck')+(w.local?action('practice','Return to Practice'):'')):''
 const tools=review?'':'<div class="boardTools">'+
  (w.history.length?action('undo','Undo'):'')+(extra?'':action('reset','Reset board'))+
  (!b.matches?action('place','Clear selected',-1):'')+
  (b.cards?action('check','Discuss','','gold'):action('hint','Hint')+
   (extra?'':action('check','Check','','gold'))+(w.checked?action('retry','Retry'):'')+action('reveal','RC reveal'))+'</div>'
 const content=extra?report(b.extension,w,false):(b.matches?matches(b,w,review):columns(b,w,deck,review))+
 (w.extension==='closed'?report(b.extension,w,true):'')
 return '<section class="board" tabindex="-1"><p>'+esc(cfg.training.boardIntro)+'</p><strong>'+esc(a.training.group)+'</strong>'+local+
  '<div class="statusLine" role="status">'+(extra?'Report Repo · '+w.edits.length+'/8 discussed':count+' / '+total+' placed')+'<span id="selection"></span></div>'+
  tools+content+(review||extra?'':'<div class="verify" tabindex="-1">'+verify(s,b,w,deck)+'</div>')+'</section>'
}
function deckDialog(b,deck){
 const rows=[...(deck||[]),...Array(6).fill(null)]
 modal('Local staff deck','<p>Use approved display labels only. These stay in this slot on this browser and are visible during play. Blank rows are ignored.</p><div id="staff">'+rows.map(row=>'<div class="deckRow"><label>Display label<input maxlength="80" autocomplete="off" value="'+esc(row?.text||'')+'"></label><label>Role<select><option value="">Choose…</option>'+b.roles.map(r=>'<option '+(r===row?.role?'selected':'')+'>'+esc(r)+'</option>').join('')+'</select></label></div>').join('')+'</div><p id="deckError" role="alert"></p>',cancel+action('addStaff','Add row')+action('saveDeck','Use deck','','gold'))
}
export function boardAction(key,{s,save,refresh,ask,info,el}){
 const a=at(s),b=a?.training?.board
 if(!b||s.screen!=='activity'||s.active!==a.id||s.completed.includes(a.id))return
 const [op,arg]=key.split('|'),w=s.boards[a.id],deck=w?.local?s.localDeck:null
 const selected=$('.board [aria-pressed="true"]')
 const n=selected?+selected.dataset.i.split('|')[1]:-1
 const i=+arg
 function update(focus){
  save();refresh()
  const next=focus&&$(focus)||$('.board')
  next?.focus({preventScroll:true})
  if(focus)next?.scrollIntoView({block:'nearest'})
 }
 function changeDeck(next){
  if(!b.roles)return
  ask('Change leadership cards?','This replaces the local deck and resets only this board. Private labels and matches stay out of exports.',()=>{
   s.localDeck=next;s.missingDeck=false;s.boards[a.id]=makeBoard(a,next);update()
  },'Change deck')
 }
 if(op==='deck'&&b.roles)return deckDialog(b,deck)
 if(op==='practice')return changeDeck(null)
 if(op==='addStaff'){
  const row=$('.deckRow').cloneNode(true)
  row.querySelector('input').value='';row.querySelector('select').value=''
  $('#staff').append(row);row.querySelector('input').focus();return
 }
 if(op==='saveDeck'){
  const rows=[...document.querySelectorAll('.deckRow')].map(row=>({text:row.querySelector('input').value.trim(),role:row.querySelector('select').value})).filter(x=>x.text||x.role)
  try{validateDeck(rows,b)}catch(e){$('#deckError').textContent=e.message;return}
  return changeDeck(rows)
 }
 if(!w)return
 if(op==='reset')return ask('Reset this board?','Clear moves, checks and undo history for this machine only.',()=>{s.boards[a.id]=makeBoard(a,deck);update()},'Reset')
 const extra=w.extension==='open'
 if(['system','form'].includes(op)&&b.matches&&!extra){
  const j=op==='system'?0:1,k=j?'action':'portal'
  return modal(esc(b.columns[j+1]),'<p>'+esc(b.matches[i].task)+'</p><div class="entries">'+w.choices[i][j].map(n=>action(k,esc(b.matches[n][k]),i+'|'+n)).join('')+'</div>',cancel+action(k,'Clear choice',i+'|-1'))
 }
 if(op==='hint')return info(extra?b.extension.hint:b.hint)
 if(op==='reveal'){
  if(b.cards)return
  const lines=extra?b.extension.issues.map(x=>x.phrase+' → '+x.repair):b.matches?b.matches.map(x=>[x.task,x.portal,x.action].join(' → ')):
   cards(b,deck).map((x,k)=>(x.byMethod?.[w.method]||x.text)+' → '+(destinations(b,w,deck)[expected(b,w,deck,k)]||b.zones[3]))
  return modal('RC review','<ol>'+lines.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>')
 }
 if(op==='pick'||op==='phrase'){
  selected?.setAttribute('aria-pressed','false')
  el.setAttribute('aria-pressed','true')
  $('#selection').textContent=' · Selected '+el.textContent
  if(op==='pick')$('.zone')?.focus()
  else $('[data-i^="repair|"]')?.focus()
  return
 }
 if(op==='review')return ask('Review unresolved rows?','Use RC reveal to discuss the correct routes. Confirm that every unresolved row has been reviewed. The original choices will remain visible.',()=>{move(s,a,op);update('.verify')},'Reviewed')
 if(op==='place')move(s,a,op,n,i)
 else if(op==='method')move(s,a,op,arg)
 else if(op==='portal'||op==='action'){move(s,a,op,i,+key.split('|')[2]);close()}
 else if(op==='repair'||op==='propose'){
  if(!selected)return info('Select a phrase first.')
  move(s,a,'edit',b.extension.issues.findIndex(x=>x.start===n),op==='repair'?i:$('#proposal').value)
 }else if(op==='retry'&&extra)return ask('Retry Report Repo?','Clear the proposals in this optional round?',()=>{move(s,a,op);update()},'Retry')
 else move(s,a,op)
 update(['check','skip','close','confirm'].includes(op)?'.verify':op==='place'?($('.tray .tile')?'.tray .tile':'.boardTools button.gold'):op==='portal'||op==='action'?'[data-i="'+(op==='portal'?'system':'form')+'|'+i+'"]':null)
}
