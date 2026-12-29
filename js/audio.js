// Sources are disposable. Generation checks discard late decodes after navigation.
let ctx,config,settings,current,wanted,generation=0,tail
const buffers=new Map(),positions=new Map(),buses={}
export function init(data,options){config=data;apply(options)}
export function unlock(){
 try{
  if(!ctx){
   ctx=new AudioContext()
   for(const name of ['music','sfx']){
    buses[name]=ctx.createGain()
    buses[name].connect(ctx.destination)
   }
   apply(settings)
   for(const effect of Object.values(config.effects))load(effect)
   if(wanted)music(wanted,true)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{/* Audio is optional. */}
}
export function apply(o){
 settings=o
 if(ctx)for(const name of ['music','sfx'])buses[name].gain.value=o[name]?o[name+'Volume']/100:0
}
function load(item){
 if(!buffers.has(item))buffers.set(item,(async()=>{
  for(const path of [item.src,...(item.alternatives||[])]){
   if(!path)continue
   try{
    const response=await fetch(path)
    if(response.ok)return await ctx.decodeAudioData(await response.arrayBuffer())
   }catch{/* Try another encoding. */}
  }
  return null
 })())
 return buffers.get(item)
}
export function bounds(t,duration){
 // Sample indices belong to the recording, even when the device resamples it.
 const mode=t.loopMode??(t.sampleRate!==undefined?'samples':'seconds')
 const samples=mode==='samples'
 const a=samples?t.loopStartSample/t.sampleRate:t.loopStart
 let b=samples?t.loopEndSample/t.sampleRate:t.loopEnd
 if(b===null)b=duration
 // Small codec trims must not discard a valid intro.
 if(samples&&b>duration&&b-duration<.02)b=duration
 const validMode=mode==='seconds'||samples&&[t.sampleRate,t.loopStartSample,t.loopEndSample].every(Number.isSafeInteger)&&t.sampleRate>0
 if(validMode&&Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&a<b&&b<=duration)return [a,b]
 console.warn('Invalid loop points for',t.src,'using full duration')
 return [0,duration]
}
export function prepare(key){
 if(ctx&&config.tracks[key])void load(config.tracks[key])
}
export async function music(key,force=false){
 if(key===wanted&&!force)return
 wanted=key
 const id=++generation
 if(!ctx)return
 if(current){
  const {node,gain,start,name}=current,now=ctx.currentTime
  let offset=now-start
  if(offset>=node.loopEnd)offset=node.loopStart+(offset-node.loopStart)%(node.loopEnd-node.loopStart)
  positions.set(name,offset)
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(gain.gain.value,now)
  gain.gain.linearRampToValueAtTime(0,now+config.fadeOut/1000)
  node.stop(now+config.fadeOut/1000)
  tail=node
  current=null
 }
 const t=config.tracks[key]
 if(!t)return
 try{
  const buffer=await load(t)
  if(!buffer||generation!==id)return
  if(tail){tail.stop();tail=null}
  const node=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
  node.buffer=buffer
  node.loop=t.loop
  const [a,b]=bounds(t,buffer.duration)
  node.loopStart=a;node.loopEnd=b
  node.connect(gain).connect(buses.music)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(t.volume,now+config.fadeIn/1000)
  const offset=positions.get(key)||0
  node.start(now,offset)
  current={node,gain,name:key,start:now-offset}
 }catch(e){console.warn('Track unavailable',e)}
}
export function restart(){positions.clear()}
export async function cue(key){
 const item=config.effects[key]
 if(!ctx||ctx.state!=='running'||!item||!settings[item.group]||!settings[item.group+'Volume'])return 0
 try{
  const buffer=await Promise.race([load(item),new Promise(r=>setTimeout(r,90))])
  const bus=buses[item.group]
  if(buffer){
   const node=ctx.createBufferSource()
   node.buffer=buffer;node.connect(bus);node.start()
   return Math.min(buffer.duration*1000,5000)
  }
  // A short original square-wave phrase substitutes for missing effects.
  item.notes.forEach((hz,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),start=ctx.currentTime+i*.105
   o.frequency.value=hz;o.type='square';o.connect(g).connect(bus)
   g.gain.setValueAtTime(.045,start);g.gain.exponentialRampToValueAtTime(.0001,start+.16)
   o.start(start);o.stop(start+.17)
  })
  return item.notes.length*105+60
 }catch{return 0}
}
