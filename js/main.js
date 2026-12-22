import {floors,copy,check,validatePack,validateSettings,validateSave,iso,fresh,assign,at,complete,home,evaluate,stats,accessible,label,needed,replaceContent} from './model.js'
import {slots,broken,store,download} from './storage.js'
import {button,modal,close,wait,esc,$} from './ui.js'
import * as menus from './menus.js'
import * as editor from './editor.js'
import * as hall from './hall.js'
import * as audio from './audio.js'
import * as play from './activity.js'

const main=$('main'),dialog=$('dialog'),upload=$('#upload')
let defaults,items,art,anim,t,s,index,page,filter='1',editing,dirty=false,busy=false
let stack=[],confirmAction,importKind,dialogMode,origin,lastMove=0
const reduced=()=>s?.settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
const save=()=>store(index,s)
const pack=activities=>({type:'HOTTT-Pack',schema:1,activities})
const newSlot=()=>fresh('Training '+(index+1),defaults,items)
const cancel=button('dismiss','Cancel')
async function read(path){
 try{
  const r=await fetch(path+'.json')
  if(!r.ok)throw Error(r.status)
  return await r.json()
 }catch(e){throw Error('Cannot load '+path+'.json ('+e.message+'). Check the file, JSON syntax and local HTTP server.')}
}
async function boot(){
 const [d,progress,images,frames,times,sound,scenarios,puzzles]=await Promise.all(['config/defaults','config/progression','config/floors','config/animations','config/transitions','config/audio','data/default-scenarios','data/default-puzzles'].map(read))
 defaults={...d,...progress}
 validateSettings(defaults)
 items=validatePack(pack([...scenarios,...puzzles]))
 art=images;anim=frames;t=times
 check(floors.every(f=>art[f]?.markers?.length===5),'Check config/floors.json for five markers per floor.')
 check(anim.speed>0&&anim.size>0,'Check config/animations.json speed and size.')
 hall.preload(anim,art)
 audio.init(sound,defaults)
 render('title')
}
function render(view,focus){
 close();dialogMode='';dirty=false;hall.stop();play.stopTimer()
 page=view
 if(['title','files','file','floor'].includes(view))stack=[]
 const screens={
  title:menus.title,files:menus.files,file:()=>menus.menu(s,index,false),pause:()=>menus.menu(s,index,true),
  options:()=>editor.options(s),manage:()=>editor.management(s,filter),edit:()=>editor.edit(s.activities[editing]),
  floor:()=>hall.hall(s,art[s.floor]),activity:()=>play.activity(s),debrief:()=>play.activity(s)
 }
 // Replacing the screen must not reveal it before the audio lead-in ends.
 main.className=view+(main.classList.contains('black')?' black':'')
 main.innerHTML=screens[view]()
 main.scrollTop=0
 document.title='HOTTT · '+(main.querySelector('h1')?.textContent||'Training')
 if(view==='floor'){
  hall.mount(art[s.floor],s.pos,reduced())
  $('.art').onerror=()=>$('.scene')?.classList.add('fallback')
  if($('.art').complete&&!$('.art').naturalWidth)$('.scene').classList.add('fallback')
  hint(s.pos)
  focus='.door[data-i="'+s.pos+'"]'
 }else if(['activity','debrief'].includes(view)){
  if($('#clock'))play.timer(s.settings)
  focus='article'
 }else if(view==='title'||view==='files'||view==='file'||!stack.includes('pause')&&view!=='pause')audio.music(view==='title'?'title':'file-select')
 ;(focus&&$(focus)||main.querySelector('button')||main).focus({preventScroll:true})
}
function hint(i){if($('#hint'))$('#hint').textContent=hall.preview(s,i)}
function ask(title,text,fn,yes='Confirm',other=''){
 origin=document.activeElement
 confirmAction=fn;dialogMode='ask'
 modal(title,'<p>'+esc(text)+'</p>'+other,cancel+button('yes',yes,'gold'))
}
function info(message){dialogMode='info';modal('HOTTT','<p>'+esc(message)+'</p>')}
function dismiss(){
 if(dialogMode==='notice')return ack(false)
 if(dialogMode==='intro'){s.intro=false;save();audio.music(s.floor)}
 close();dialogMode='';confirmAction=null
 if(origin?.isConnected)origin.focus({preventScroll:true})
 origin=null
}
function showNotice(){
 if(!s.pending.length){audio.music(s.floor);return}
 const k=s.pending[0]
 dialogMode='notice'
 modal(...menus.notice(s,k))
 audio.cue(k==='full'?'full-completion':k==='milestone'?k:'floor-unlock')
}
function ack(end){
 s.seen.push(s.pending.shift());save();close();dialogMode=''
 if(end)render('file')
 else showNotice()
}
function floorReady(){
 if(s.intro){
  audio.music(s.floor);dialogMode='intro';modal('Welcome to HOTTT',menus.helpText,button('dismiss','Got it','gold'))
 }else showNotice()
}
async function fade(ms,change){
 const half=reduced()?0:ms/2
 main.style.transitionDuration=half+'ms'
 main.classList.add('black')
 if(half)await wait(half)
 try{change()}finally{main.classList.remove('black')}
 if(half)await wait(half)
}
async function navigate(view){
 stack.push(page)
 await fade(t.menu,()=>render(view))
}
function back(){
 if(dialog.open)return dismiss()
 if(page==='floor')return render('pause')
 if(page==='pause')return resume()
 if(['activity','debrief'].includes(page))return leave()
 if(page==='title')return
 const target=stack.pop()||(page==='files'?'title':'files')
 const go=()=>render(target,target==='files'?'.slot[data-i="'+index+'"]':target==='manage'?'[data-go=edit][data-i="'+editing+'"]':null)
 if(dirty){stack.push(target);ask('Discard changes?','Your unsaved edits will be lost.',()=>{stack.pop();go()},'Discard')}
 else go()
}
async function resume(){
 if(s.seed===null)assign(s)
 s.lastPlayed=iso();evaluate(s);save()
 if(s.screen!=='floor'){
  audio.music(null)
  return fade(t.menu,()=>render(s.screen))
 }
 await loadFloor(s.floor)
 floorReady()
}
// Every entrance shares the same black interval. Keep navigation locked
// until the reveal finishes, including when a slow decode finishes late.
async function loadFloor(f,arrive=()=>{},victory=false){
 const edge=reduced()?0:t.floorFade
 audio.music(null)
 audio.prepare(f)
 main.style.transitionDuration=edge+'ms'
 main.classList.add('black')
 try{
  if(edge)await wait(edge)
  arrive()
  render('floor')
  await wait(t.floorBlack/2)
  audio.music(f)
  await wait(t.floorBlack/2)
  if(victory)hall.pose('victory')
 }finally{main.classList.remove('black')}
 if(edge)await wait(edge)
}
async function destination(i){
 if(i===s.pos&&performance.now()-lastMove<220)return
 const a=at(s,i)
 if(a&&!a.enabled){audio.cue('ui-error');return hint(i)}
 if(i!==s.pos){
  audio.cue('ui-select')
  lastMove=performance.now()
  await hall.walk(s.pos,i,reduced())
  s.pos=i;save()
  document.querySelectorAll('.track i').forEach((el,j)=>el.classList.toggle('here',j===i))
  hint(i);return
 }
 if(i===2){dialogMode='lift';audio.cue('ui-confirm');return modal('Elevator',menus.elevator(s),cancel)}
 hall.pose('wave')
 if(!reduced())await wait(anim.wave.ms)
 audio.cue('door-enter');audio.music(null)
 await fade(t.enter,()=>{s.active=a.id;s.screen='activity';save();render('activity')})
}
async function travel(f){
 if(!accessible(s,f)){
  const i=+f-2
  $('#locked').textContent=label(f)+' locked. Complete '+needed(s,i)+' on '+label(floors[i])+'. Current progress '+stats(s,floors[i]).n+' / '+needed(s,i)+'.'
  audio.cue('ui-error');return
 }
 close();dialogMode=''
 if(f===s.floor)return
 hall.pose('back');audio.music(null);audio.restart();audio.cue('elevator-depart')
 if(!reduced())await wait(anim.back.ms)
 await loadFloor(f,()=>{s.floor=f;s.pos=2;save();audio.cue('elevator-arrive')})
}
async function leave(){
 const celebrate=s.celebrate
 if(!celebrate)audio.cue('ui-back')
 const victory=celebrate&&stats(s,s.floor).full
 await loadFloor(s.floor,()=>{home(s);save()},victory)
 if(celebrate){
  const fanfare=audio.cue('completion-fanfare').then(wait)
  if(victory){
   await wait(anim.victory.ms)
   hall.pose('idle')
  }
  await fanfare
 }
 showNotice()
}
function choose(kind){importKind=kind;upload.value='';upload.click()}
function changeContent(next,reset,after){
 replaceContent(s,next,reset);save();render(after)
}
function replace(next,summary){
 const total=next.filter(a=>a.enabled).length
 const test=copy(s)
 replaceContent(test,next,false)
 ask('Replace training content?',summary+' · '+total+' enabled. '+test.completed.length+' of '+s.completed.length+' completion records will remain. Changed activities lose credit. Access may change. File settings stay in place. '+editor.limits(test),
 ()=>changeContent(next,$('#fresh').checked,page==='edit'?'manage':page),'Apply','<label><input type="checkbox" id="fresh"> Start fresh · reset all progress</label>')
}
async function imported(file){
 if(!file)return
 let data
 try{data=JSON.parse(await file.text())}catch{throw Error('Unreadable JSON. Choose a HOTTT JSON export.')}
 if(importKind==='pack')return replace(validatePack(data),'Import 24 entries from '+file.name)
 validateSave(data)
 const apply=()=>{s=data;save();audio.apply(s.settings);render('file')}
 if(slots[index]||broken.has(index))ask('Overwrite slot '+(index+1)+'?','Replace its settings, progress and content with '+data.name+'?',apply,'Import Save')
 else apply()
}
function option(el){
 if(!el.checkValidity()){el.reportValidity();return}
 const next=copy(s.settings),key=el.name
 const value=el.type==='checkbox'?el.checked:['number','range'].includes(el.type)?+el.value:el.value
 if(key.startsWith('req'))next.requirements[+key.slice(-1)]=value
 else next[key]=value
 validateSettings(next)
 const apply=()=>{s.settings=next;evaluate(s);save();audio.apply(next)}
 if(key.startsWith('req')||key==='unlockAll'){
  if(key.startsWith('req'))el.value=s.settings.requirements[+key.slice(-1)]
  else el.checked=s.settings.unlockAll
  ask('Change progression?','Access will be recalculated. If the current floor locks, you will return to Floor 1. '+editor.limits({...s,settings:next}),()=>{apply();render('options')},'Apply')
 }else{
  apply()
  if(el.type==='range')el.nextElementSibling.textContent=value+'%'
 }
}
async function act(id,i,el){
 if(!['dest','travel','roll','complete','leave','dismiss','back','yes','play','resume'].includes(id))audio.cue('ui-confirm')
 switch(id){
 case 'start':return fade(t.start,()=>render('files'))
 case 'back':case 'dismiss':audio.cue('ui-back');return back()
 case 'yes':{const fn=confirmAction;confirmAction=null;close();dialogMode='';origin=null;return fn?.()}
 case 'slot':
  index=+i
  if(broken.has(index))return ask('Unreadable slot','This local file could not be validated. Reset it or cancel and use Import Save to restore a backup.',()=>{store(index,null);render('files')},'Reset File')
  s=slots[index]||newSlot();audio.apply(s.settings);audio.restart();return fade(t.menu,()=>render('file'))
 case 'play':case 'resume':audio.cue('ui-confirm');return resume()
 case 'files':save();return render('files')
 case 'pause':return render('pause')
 case 'options':case 'manage':return navigate(id)
 case 'help':dialogMode='help';return modal('How to play',menus.helpText)
 case 'fullscreen':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 case 'rename':
  dialogMode='rename'
  modal('Rename File','<label>File name <input id="name" maxlength="64" required value="'+esc(s.name)+'"></label>',cancel+button('named','Save','gold'))
  return $('#name').select()
 case 'named':if($('#name').value.trim()){s.name=$('#name').value.trim();save();render('file')}return
 case 'reset':return ask('Reset File?','Clear all progress, customized content and settings in this slot only?',()=>{store(index,null);render('files')},'Reset File')
 case 'pick':dialogMode='pick';return modal('Import into which slot?','<nav>'+slots.map((v,j)=>button('target','Slot '+(j+1)+' · '+esc(v?.name|| (broken.has(j)?'Unreadable':'Empty')),'',j)).join('')+'</nav>',cancel)
 case 'target':index=+i;close();choose('save');return
 case 'import':case 'importPack':return choose(id==='import'?'save':'pack')
 case 'export':case 'exportPack':return download(s,id==='exportPack')
 case 'filter':filter=i;return render('manage')
 case 'edit':editing=+i;return navigate('edit')
 case 'add':dirty=true;return editor.addRole()
 case 'remove':dirty=true;el.closest('.role').remove();return
 case 'saveEdit':{
  if(!$('#edit').reportValidity())return
  const next=editor.readEdit(s,editing)
  const apply=()=>{stack.pop();changeContent(next,false,'manage')}
  const warning=editor.limits({...s,activities:next})
  if(s.lastPlayed||warning)return ask('Save changes?','Editing activity text or roles clears its completion. Access may change. '+warning,apply,'Save')
  return apply()
 }
 case 'restore':{
  const a=s.activities[editing],b=items.find(x=>x.floor===a.floor&&x.order===a.order)
  return ask('Restore entry?','Replace unsaved fields with the sample for this position. Choose Save to apply.',()=>{main.innerHTML=editor.edit({...b,id:a.id});dirty=true},'Restore')
 }
 case 'defaults':return replace(items,'Restore the sample pack')
 case 'clear':return ask('Reset Completion?','Remove all credit and milestones and return to Floor 1. Content and settings stay in place.',()=>changeContent(s.activities,true,page),'Reset')
 case 'shuffle':if(s.seed===null)return info('Room order will be set on first play using the current randomization preference.')
  return ask('Reassign rooms?',(s.settings.randomize?'Shuffle each numbered floor.':'Restore default room order.')+' This exits any open activity. Completion stays with the activity.',()=>{home(s);assign(s);save();info('Room assignments updated.')},'Apply')
 case 'dest':return destination(+i)
 case 'travel':return travel(i)
 case 'complete':complete(s);save();audio.cue('scenario-complete');return render('debrief')
 case 'review':s.screen='debrief';save();return render('debrief')
 case 'leave':return leave()
 case 'dice':dialogMode='dice';return play.dice()
 case 'roll':return play.animateRoll(+i,reduced(),t)
 case 'tick':case 'resetTimer':return play.timer(s.settings,id==='resetTimer')
 case 'ack':case 'end':return ack(id==='end')
 }
}
async function guard(fn){
 if(busy)return
 busy=true
 main.setAttribute('aria-busy','true')
 try{await fn()}catch(e){info(e.message||'Unable to complete this action.')}finally{
  busy=false
  main.removeAttribute('aria-busy')
 }
}
for(const event of ['pointerdown','keydown'])document.addEventListener(event,audio.unlock,{capture:true})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-go]')
 if(!b||busy||e.detail>1&&['dest','ack','end','complete','leave','yes'].includes(b.dataset.go))return
 guard(()=>act(b.dataset.go,b.dataset.i,b))
})
upload.onchange=()=>guard(()=>imported(upload.files[0]))
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('input',e=>{
 if(e.target.closest('#edit'))dirty=true
 if(e.target.type==='range')option(e.target)
})
document.addEventListener('change',e=>{if(e.target.closest('#options')&&e.target.type!=='range')guard(()=>option(e.target))})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
for(const event of ['pointerover','focusin'])main.addEventListener(event,e=>{const b=e.target.closest('.door');if(b&&!busy)hint(+b.dataset.i)})
main.addEventListener('pointerout',e=>{if(e.target.closest('.door')&&!busy)hint(s.pos)})
dialog.oncancel=e=>{e.preventDefault();if(!busy)dismiss()}
document.addEventListener('keydown',e=>{
 const field=e.target.matches('input,textarea,select')
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat&&!busy)guard(back);return}
 if(dialogMode==='rename'&&dialog.open&&e.key==='Enter'&&field){e.preventDefault();return guard(()=>act('named'))}
 if(field)return
 if((busy||e.repeat)&&['Enter',' '].includes(e.key)){e.preventDefault();return}
 if(busy||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Enter'&&page==='title'&&!dialog.open){e.preventDefault();return guard(()=>act('start'))}
 if(e.key.toLowerCase()==='f'&&document.fullscreenEnabled&&!e.repeat)return guard(()=>act('fullscreen'))
 if(!e.key.startsWith('Arrow')||e.target.matches('article'))return
 const list=[...(dialog.open?dialog:main).querySelectorAll('button:not(:disabled)')]
 if(!list.length)return
 e.preventDefault()
 const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
 list[(list.indexOf(document.activeElement)+step+list.length)%list.length].focus()
})
boot().catch(e=>{main.textContent='HOTTT could not start. '+e.message})
