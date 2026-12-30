import {person,nameOf} from './tabletop.js'
import {button,esc} from './ui.js'
import {at,stats,label} from './model.js'
let frames={},animation,raf,config,scene,actor,start
export function preload(settings,floors){
 config=settings
 for(const v of Object.values(settings))if(v.files)for(const file of v.files){
  if(frames[file])continue
  const img=new Image()
  img.src='assets/sprites/ritchie/'+file
  frames[file]=img
 }
 for(const f of Object.values(floors))new Image().src=f.src
}
export function pose(key){
 animation=config[key]
 start=performance.now()
 paint(start)
}
function paint(time){
 const i=animation.ms?Math.floor((time-start)/animation.ms)%animation.files.length:0
 let img=frames[animation.files[i]]
 if(!img?.naturalWidth)img=Object.values(frames).find(a=>a.naturalWidth)
 if(img&&actor.src!==img.src)actor.src=img.src
 // Reflect across the vertical axis without changing the foot anchor.
 actor.style.transform=animation.mirrorX?.includes(i)?'translate(-50%,-100%) scaleX(-1)':''
 actor.hidden=!img
}
function position(x,y){
 actor.style.left=x/15.36+'%'
 actor.style.top=(y+config.offsetY)/5.12+'%'
}
export function stop(){cancelAnimationFrame(raf)}
export function mount(floor,pos,reduced){
 stop()
 scene=floor
 actor=document.querySelector('#actor')
 actor.style.width=config.size/15.36+'%'
 position(...scene.markers[pos])
 pose('idle')
 function tick(t){
  paint(reduced?start:Math.max(t,start))
  raf=requestAnimationFrame(tick)
 }
 tick(start)
}
export async function walk(from,to,reduced){
 const [x,y]=scene.markers[from],[dx,dy]=scene.markers[to]
 const duration=Math.abs(dx-x)/config.speed*1000
 if(!reduced){
  pose(x<dx?'right':'left')
  const begin=performance.now()
  await new Promise(resolve=>{
   function move(t){
    const p=Math.min(1,Math.max(0,(t-begin)/duration))
    position(x+(dx-x)*p,y+(dy-y)*p)
    if(p<1)requestAnimationFrame(move)
    else resolve()
   }
   requestAnimationFrame(move)
  })
 }
 position(dx,dy);pose('idle')
}
export function room(s,i=s.pos){
 return i===2?'Elevator':(s.floor==='A'?'Machine ':'Room ')+s.floor+'-'+[1,2,0,3,4][i]
}
export function preview(s,i){
 const a=at(s,i)
 let text=room(s,i)+'  ·  '
 if(a&&!a.enabled)return text+'Disabled'
 text+=i!==s.pos?'Select to move':!a?'Choose a floor':s.completed.includes(a.id)?'Select to review':'Select to enter'
 if(a&&s.settings.visibility!=='Hidden'){
  text+='  |  '+a.title
  if(s.settings.visibility==='Title and Summary'&&a.summary)text+=' — '+a.summary
 }
 return text
}
export function hall(s,f){
 const count=stats(s,s.floor)
 const draw=s.floor!=='A'&&s.settings.profiles&&s.roster.some(p=>p.active)
 const lead=draw&&person(s,s.doorRA)
 const picker=draw?button('rollRA',lead?'Roll again':'Roll for RA','gold'):''
 const who=lead?'<div class="doorLead" role="status">Choosing a door · <strong>'+esc(nameOf(s,lead))+'</strong>'+button('clearRA','Clear')+'</div>':''
 return `<section class="hall"><header><div><small>HOTTT / ${s.floor==='A'?'Collaborative puzzles':'Hands On Training Tabletop'}</small><h1>${label(s.floor)} <span>${count.n} / ${count.total} complete</span></h1></div><nav>${picker}<button data-go="help">? Instructions</button><button data-go="pause">☰ Menu</button></nav></header>
 <div class="scene" data-floor="${s.floor}"><img class="art" alt="" src="${f.src}">${f.markers.map(([x,y],i)=>{
  const a=at(s,i),done=a&&s.completed.includes(a.id),off=a&&!a.enabled
  const xy='left:'+x/15.36+'%;top:'+y/5.12+'%'
  return `<span aria-hidden="true" class="spot ${off?'off':done?'done':''}" style="${xy}">${off?'×':''}</span>
   <button class="door" aria-label="${room(s,i)}${off?', disabled':done?', completed':''}" data-go="dest" data-i="${i}" style="${xy}"><b>${room(s,i)}</b></button>`
 }).join('')}<img id="actor" alt="RITchie"></div>
 <footer>${who}<div id="hint" role="status"></div><div class="track">${f.markers.map((_,i)=>`<i class="${i===s.pos?'here':''}"></i>`).join('')}</div></footer></section>`
}
