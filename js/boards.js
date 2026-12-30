// Pure board rules. A placement is indexed by card identity, never tray position.
const need=(ok,message='Invalid board data.')=>{if(!ok)throw Error(message)}
const list=(xs,n)=>Array.isArray(xs)&&xs.length===n
const distinct=xs=>new Set(xs).size===xs.length
const text=x=>typeof x==='string'&&x.trim()
const labels=(xs,n)=>list(xs,n)&&xs.every(text)&&distinct(xs)
const items=(xs,n)=>list(xs,n)&&xs.every(x=>text(x?.id))&&distinct(xs.map(x=>x.id))
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
const permutation=(xs,n)=>list(xs,n)&&distinct(xs)&&xs.every(i=>index(i,n))
const kinds=['urgency','timeline','submission','leadership']
const roles=['AVP','Associate Director','Assistant Director','Residence Coordinator','Senior Staff Specialist','Operations Assistant']
export function validateBoard(a){
 const b=a.training.board
 const kind=kinds.indexOf(b?.kind)
 const fields=[
  ['columns','cards','discussion','scored'],
  ['methods','zones','tiles','solution','hint','checkDates'],
  ['matches','columns','hint','extension'],
  ['roles','practice','hint','referral']
 ]
 need(kind>=0&&Object.keys(b).every(k=>k==='kind'||fields[kind].includes(k)),a.id+' has an invalid board field. Use only the fields for its board kind.')
 need(kind>=0&&(!/^A[1-4]$/.test(a.id)||a.id==='A'+(kind+1)),a.id+' needs the correct board kind.')
 if(kind)need(text(b.hint),'Add a hint for '+a.id)
 switch(b.kind){
 case 'urgency':
  need(b.scored===false&&labels(b.columns,3)&&labels(b.discussion,2)&&items(b.cards,10)&&b.cards.every(c=>text(c.text))&&!('solution' in b),'Use ten unscored cards, three columns and two discussion questions.')
  break
 case 'timeline':{
  if(!('methods' in b)){
   need(!('zones' in b)&&!('checkDates' in b)&&items(b.tiles,5)&&b.tiles.every(t=>text(t.text)&&!t.byMethod)&&
    labels(b.solution,5)&&b.solution.every(id=>b.tiles.some(t=>t.id===id)),'Use five timeline cards and order their five IDs in the solution.')
   break
  }
  // Validate older definitions before converting their saved moves.
  const sol=b.solution,m=sol?.byMethod
  need(same(b.methods,['QR','Manual'])&&labels(b.zones,4)&&items(b.tiles,6)&&b.tiles.every(t=>text(t.text))&&b.checkDates===false,'Use QR and Manual, four zones and six tiles.')
  const attendance=b.tiles.find(t=>t.id==='attendance')
  need(b.methods.every(k=>text(attendance?.byMethod?.[k]))&&same(sol?.beforeOrdered,['proposal','logistics','advertise'])&&same(sol.duringUnordered,['host','attendance'])&&
   same(m?.QR?.after,[])&&same(m.QR.notNeeded,['submit'])&&same(m.Manual?.notNeeded,[])&&same(m.Manual.after,['submit'])&&
   [...sol.beforeOrdered,...sol.duringUnordered,'submit'].every(id=>b.tiles.some(t=>t.id===id)),'Check both attendance paths and timeline IDs.')
  break
 }
 case 'submission':{
  need(items(b.matches,5)&&labels(b.columns,3)&&['task','portal','action'].every(k=>labels(b.matches.map(x=>x[k]),5)),'Provide five unique task, system and action matches.')
  const e=b.extension
  need(e?.optional===true&&e.id==='A3+'&&e.sharesBadgeWith==='A3'&&['draft','title','prompt','debrief','hint'].every(k=>text(e[k]))&&items(e.issues,8),'Check the optional Report Repo draft and eight repairs.')
  let end=0
  for(const issue of e.issues){
   const {start,endExclusive,phrase,repair}=issue
   need(index(start,e.draft.length)&&start>=end&&index(endExclusive,e.draft.length+1)&&text(phrase)&&text(repair)&&e.draft.slice(start,endExclusive)===phrase,'Check the original phrase and offsets for '+issue.id)
   end=endExclusive
  }
  break
 }
 case 'leadership':
  need(same(b.roles,roles)&&items(b.practice,6)&&b.practice.every(x=>text(x.text)&&roles.includes(x.role)&&Object.keys(x).every(k=>['id','text','role'].includes(k)))&&distinct(b.practice.map(x=>x.role))&&text(b.referral),'Use one fictional practice clue per leadership role.')
  break
 }
}
// Collapse the old simultaneous hosting and attendance tasks into one step.
// Map by card ID, including the undo stack. A completed QR path keeps its credit.
export function upgradeTimeline(a,w){
 const t=a.training,b=t.board
 if(w)validateState(a,w,null)
 const ids=['proposal','logistics','advertise','host','submit']
 const at=id=>b.tiles.findIndex(tile=>tile.id===id)
 const tiles=ids.map(id=>({...b.tiles[at(id)]}))
 if(tiles[3].text==='Host the program.')tiles[3].text='Host the program and record attendance.'
 if(tiles[4].text==='Submit the names collected by hand.')tiles[4].text='Submit attendance on CampusGroups if a QR code was not used.'
 if(w){
  const kept=ids.map(at)
  w.order=w.order.filter(i=>kept.includes(i)).map(i=>kept.indexOf(i))
  for(const v of [w,...w.history]){
   const mapped=kept.map(i=>v.places[i])
   // In QR mode there was no submission card. Only infer its spot for a solved path.
   const done=solved(b,v,null)
   if(done)mapped[4]=4
   const used=new Set()
   v.places=mapped.map(pos=>{
    if(pos===-1||used.has(pos))return -1
    used.add(pos)
    return pos
   })
   v.method=''
  }
 }
 if(a.summary==='Build an event timeline with QR or manual attendance.')a.summary='Put five steps for a floor program in order.'
 if(a.description==='You’re hosting a floor program. Rebuild the timeline together and choose how you’ll record attendance. Which tasks happen during the event? Do you need to submit anything afterward?')a.description='You’re hosting a floor program. Put one card in each step, from planning through attendance follow-up.'
 if(a.debrief==='If you switched from QR check-in to a handwritten list, what would change during and after the event?')a.debrief='How would you record attendance during the event? What would you need to do afterward if you didn’t use a QR code?'
 if(t.prepTopic==='Fictional event date and attendance method')t.prepTopic='Planning a floor program'
 t.board={kind:'timeline',tiles,solution:ids,hint:b.hint==='Which jobs take place while residents are at the event?'?'Start with the proposal. What must you confirm before advertising? What follows the event?':b.hint}
 validateBoard(a)
}
export function validateDeck(xs,b){
 need(Array.isArray(xs)&&xs.length>0&&xs.length<=48&&xs.every(c=>text(c?.text)&&c.text.length<=80&&b.roles.includes(c.role)&&Object.keys(c).every(k=>['text','role'].includes(k)))&&distinct(xs.map(c=>c.text.trim())),'Enter 1–48 different display labels (up to 80 characters) and select a role for each.')
 return xs
}
export function cards(b,deck){
 return b.cards||b.tiles||b.matches||deck||b.practice
}
function shuffle(n){
 const xs=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[xs[i],xs[j]]=[xs[j],xs[i]]
 }
 if(n>1&&xs.every((v,i)=>v===i))xs.push(xs.shift())
 return xs
}
const empty=n=>Array(n).fill(-1)
const initial=(b,n)=>({places:empty(n),actions:b.matches?empty(n):[],method:b.methods?'QR':'',checked:false,confirmed:false,reviewed:false,extension:'',edits:[]})
export function makeBoard(a,deck=null){
 const b=a.training.board,n=cards(b,deck).length
 if(deck)validateDeck(deck,b)
 return {id:a.id,local:!!deck,order:shuffle(n),choices:b.matches?b.matches.map(()=>[shuffle(n),shuffle(n)]):[],repairs:b.matches?shuffle(8):[],
  attempts:0,history:[],...initial(b,n)}
}
export function destinations(b,w,deck){
 if(b.columns&&!b.matches)return b.columns
 if(b.methods)return [...[1,2,3].map(i=>b.zones[0]+' '+i),b.zones[1],b.zones[2]]
 if(b.tiles)return b.tiles.map((_,i)=>'Step '+(i+1))
 return b.roles||b.columns
}
export function capacity(b,w,deck,i){
 if(b.roles)return cards(b,deck).filter(c=>c.role===b.roles[i]).length
 if(b.tiles)return b.methods&&i===3?2:1
 return b.cards.length
}
export const unused=(b,w,i)=>b.methods&&b.solution.byMethod[w.method].notNeeded.includes(b.tiles[i].id)
export function expected(b,w,deck,i){
 if(b.matches)return i
 if(b.roles)return b.roles.indexOf(cards(b,deck)[i].role)
 if(b.tiles&&!b.methods)return b.solution.indexOf(b.tiles[i].id)
 const {beforeOrdered,duringUnordered}=b.solution,id=b.tiles[i].id
 return unused(b,w,i)?-1:duringUnordered.includes(id)?3:beforeOrdered.includes(id)?beforeOrdered.indexOf(id):4
}
export function correct(b,w,deck,i){
 return b.cards?w.places[i]>=0:w.places[i]===expected(b,w,deck,i)&&(!b.matches||w.actions[i]===i)
}
export const full=(b,w)=>w.places.every((x,i)=>unused(b,w,i)||x>=0&&(!b.matches||w.actions[i]>=0))
export const solved=(b,w,deck)=>full(b,w)&&w.places.every((_,i)=>correct(b,w,deck,i))
const ready=(b,w,deck)=>w.checked&&(solved(b,w,deck)||!!b.matches&&full(b,w)&&w.reviewed)
export function canFinish(b,w,deck){
 if(b.tiles&&!b.methods)return !!w&&solved(b,w,deck)
 return !!w&&ready(b,w,deck)&&w.confirmed&&(!b.matches||['closed','skipped','disabled'].includes(w.extension))
}
export function validateState(a,w,deck){
 const b=a.training.board,n=cards(b,deck).length
 need(w?.id===a.id&&w.local===!!deck&&permutation(w.order,n)&&Number.isSafeInteger(w.attempts)&&w.attempts>=0&&Array.isArray(w.history)&&w.history.length<=24,'Invalid board order, deck or history for '+a.id)
 need(list(w.choices,b.matches?n:0)&&w.choices.every(pair=>list(pair,2)&&pair.every(xs=>permutation(xs,n)))&&permutation(w.repairs,b.matches?8:0),'Check shuffled choices.')
 for(const v of [w,...w.history]){
  need(v&&list(v.places,n)&&list(v.actions,b.matches?n:0)&&(b.methods?b.methods.includes(v.method):v.method==='')&&[v.checked,v.confirmed,v.reviewed].every(x=>typeof x==='boolean'),'Invalid board dimensions or method.')
  if(b.matches){
   need([v.places,v.actions].every(row=>distinct(row.filter(x=>x>=0)))&&[...v.places,...v.actions].every(x=>x===-1||index(x,n)),'Unknown matching choice.')
  }else{
   const zones=destinations(b,v,deck)
   need(v.places.every((x,i)=>x===-1||index(x,zones.length)&&!unused(b,v,i))&&zones.every((_,i)=>v.places.filter(x=>x===i).length<=capacity(b,v,deck,i)),'Invalid board destination or capacity.')
  }
  need((!v.checked||w.attempts>0)&&(!v.reviewed||b.matches&&v.checked&&full(b,v))&&(!v.confirmed||ready(b,v,deck)),'Unverified board confirmation.')
  need(Array.isArray(v.edits)&&v.edits.length<=8&&v.edits.every(x=>index(x?.issue,8)&&text(x.text)&&x.text.length<=1000)&&distinct(v.edits.map(x=>x.issue)),'Invalid report edits.')
  need((v.extension===''||b.matches&&ready(b,v,deck)&&['open','closed','skipped','disabled'].includes(v.extension))&&(!v.edits.length||['open','closed'].includes(v.extension)),'Invalid optional round.')
 }
}
function snapshot(w){
 const {places,actions,method,checked,confirmed,reviewed,extension,edits}=w
 return {places:[...places],actions:[...actions],method,checked,confirmed,reviewed,extension,edits:[...edits]}
}
// Work on a copy so even a stale or invalid action leaves the prior move intact.
export function move(s,a,op,i,j){
 const b=a.training.board,w=s.boards[a.id],deck=w?.local?s.localDeck:null
 need(s.screen==='activity'&&s.active===a.id&&!s.completed.includes(a.id)&&w,'This board is read-only.')
 const next={...w,...snapshot(w),history:[...w.history]}
 const invalidate=()=>Object.assign(next,{checked:false,confirmed:false,reviewed:false,extension:'',edits:[]})
 const n=w.order.length
 if(op==='undo'){
  need(next.history.length,'No moves to undo.')
  Object.assign(next,next.history.pop())
 }else{
  next.history=[...w.history.slice(-23),snapshot(w)]
  need(w.extension!=='open'||['edit','close','retry'].includes(op),'Close Report Repo before revising matches.')
  switch(op){
  case 'place':{
   need(!b.matches&&index(i,n)&&!unused(b,w,i)&&Number.isInteger(j),'Select a movable card first.')
   if(w.places[i]===j)return
   if(j>=0){
    const occupants=w.order.filter(k=>w.places[k]===j)
    const limit=capacity(b,w,deck,j)
    need(limit>0,'This role has no open positions in the deck.')
    if(occupants.length>=limit)next.places[occupants[0]]=w.places[i]
   }
   next.places[i]=j;invalidate();break
  }
  case 'portal':case 'action':
   need(b.matches&&index(i,n)&&(j===-1||index(j,n)),'Choose a row and an available match.')
   {
    const field=op==='portal'?next.places:next.actions
    const other=field.indexOf(j)
    if(j>=0&&other!==-1)field[other]=field[i]
    field[i]=j
   }
   invalidate();break
  case 'check':
   need(!b.cards||full(b,w),'Place all ten before discussing.')
   next.attempts++;next.checked=true;next.confirmed=false;break
  case 'retry':
   if(w.extension==='open'){next.edits=[];break}
   need(!b.cards&&w.checked,'Check your work first.')
   next.places.forEach((_,k)=>{
    if(b.matches){if(w.places[k]!==k)next.places[k]=-1;if(w.actions[k]!==k)next.actions[k]=-1}
    else if(!correct(b,w,deck,k))next.places[k]=-1
   })
   invalidate();break
  case 'review':
   need(b.matches&&w.checked&&full(b,w),'Try every match and check the board first.')
   next.reviewed=true;break
  case 'open':case 'skip':
   need(b.matches&&ready(b,w,deck)&&!w.extension,'Check the five matches first.')
   next.extension=op==='open'?'open':'skipped';break
  case 'close':
   need(w.extension==='open');next.extension='closed';break
  case 'edit':{
   need(w.extension==='open'&&index(i,8),'Discuss this surrounding text. Look for another phrase in the original.')
   const issue=b.extension.issues[i]
   if(typeof j==='number')need(i===j,'Reconsider how this suggestion fits the phrase.')
   const value=typeof j==='number'?issue.repair:j?.trim()
   need(text(value)&&value.length<=1000,'Enter a fictional proposal for RC discussion.')
   next.edits=[...w.edits.filter(x=>x.issue!==i),{issue:i,text:value}]
   break
  }
  case 'confirm':
   need(ready(b,w,deck),'Finish the board first.')
   if(b.matches&&!w.extension&&!s.reportRepo)next.extension='disabled'
   next.confirmed=true
   need(canFinish(b,next,deck),'Choose whether to play Report Repo.')
   break
  default:throw Error('Unknown board action.')
  }
 }
 validateState(a,next,deck)
 s.boards[a.id]=next
}
