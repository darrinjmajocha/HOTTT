// Run from the project root with Node 20.12+ and --experimental-default-type=module.
import {exercise} from './exercise.mjs'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import * as m from '../js/model.js'
import {configure,newRound,recordFor} from '../js/tabletop.js'
import {bounds} from '../js/audio.js'
const json=p=>JSON.parse(readFileSync(p+'.json','utf8'))
const settings={...json('config/defaults'),...json('config/progression')}
configure({training:json('config/training'),defaults:settings,people:json('config/participants'),badges:json('config/badges'),styles:json('config/interaction-styles'),reactions:json('config/reactions'),dice:json('config/dice')})
const pack=json('examples/example-scenario-pack')
const activities=m.validatePack(pack)
assert.deepEqual(activities,[...json('data/default-scenarios'),...json('data/default-puzzles')])
const start=()=>{
 const s=m.fresh('Test',settings,activities)
 m.validateSave(s)
 m.assign(s,123456)
 s.lastPlayed=m.iso();s.intro=false
 return s
}
function finish(s,f,i){
 s.floor=f;s.pos=m.doors[i];s.active=m.at(s).id;s.screen='activity'
 s.round=newRound(m.at(s),recordFor(s,m.at(s)))
 exercise(s)
 m.complete(s);m.complete(s)
 m.validateSave(JSON.parse(JSON.stringify(s)))
 m.home(s)
}
const s=start()
assert.deepEqual(start().rooms,s.rooms)
assert.deepEqual(s.rooms.A,activities.slice(20).map(a=>a.id))
for(const [i,count] of [1,1,2,2,2].entries()){
 for(let n=0;n<count;n++){
  finish(s,String(i+1),n)
  const event=i===4?'milestone':String(i+2)
  if(s.completed.length===3){
   assert.deepEqual(s.pending,['tunnel'])
   s.seen.push(s.pending.shift())
  }else assert(!s.pending.includes('tunnel'))
  assert.equal(s.pending.includes(event),n===count-1)
  if(n===count-1)s.seen.push(s.pending.shift())
 }
}
assert.equal(s.completed.length,8)
for(const f of m.floors.slice(0,5))for(let i=0;i<4;i++)finish(s,f,i)
assert.equal(m.stats(s).n,20);assert.deepEqual(s.pending,[])
for(let i=0;i<4;i++)finish(s,'A',i)
assert.deepEqual(s.pending,['full']);assert.equal(m.stats(s).percent,100)
s.seen.push(s.pending.shift());m.evaluate(s);assert.deepEqual(s.pending,[])
const visited=start()
visited.tunnelVisited=true
for(let i=0;i<3;i++)finish(visited,'1',i)
assert(!visited.pending.includes('tunnel'))
m.replaceContent(visited,visited.activities,true)
assert(!visited.tunnelVisited)
for(let i=0;i<3;i++)finish(visited,'1',i)
assert(visited.pending.includes('tunnel'))
assert.deepEqual(m.validateSave(m.copy(visited)).pending,visited.pending)
const reverse=start()
for(const f of ['A','1','2','3','4','5'])for(let i=0;i<4;i++)finish(reverse,f,i)
assert(reverse.tunnelVisited&&!reverse.pending.includes('tunnel'))
assert.equal(reverse.pending.at(-1),'full');assert(!reverse.pending.includes('milestone'))
const custom=start()
custom.settings.requirements[0]=4
custom.activities.slice(1,8).forEach(a=>a.enabled=false)
finish(custom,'1',0)
assert(m.accessible(custom,'3'))
custom.settings.unlockAll=true;custom.floor='5';m.evaluate(custom)
assert.equal(custom.floor,'5');custom.settings.unlockAll=false;m.evaluate(custom)
assert.equal(custom.floor,'1')
const changed=m.copy(custom.activities);changed[0].description+=' edited'
m.replaceContent(custom,changed,false);assert.equal(custom.completed.length,0)
custom.activities.forEach(a=>a.enabled=false);m.evaluate(custom)
assert.equal(m.stats(custom).full,false);assert(!custom.pending.includes('full'))
const last=start()
last.activities.filter(a=>a.floor!=='5'||a.order>1).forEach(a=>a.enabled=false)
m.evaluate(last);finish(last,'5',0)
assert(last.pending.includes('full')&&last.seen.includes('milestone'))
for(const mutate of [x=>x.schema++,x=>x.rooms.A.pop(),x=>x.completed.push('missing'),x=>x.settings.requirements[1]=9,x=>x.activities[0].roles[0].quantity=-1,x=>x.activities[0].id=x.activities[1].id,x=>x.activities.pop(),x=>x.activities[2].floor='7']){
 const bad=m.copy(s);mutate(bad);assert.throws(()=>m.validateSave(bad))
}
for(const n of [4,6,8,10,12,20,100])for(let i=0;i<10000;i++){const v=m.roll(n);assert(Number.isInteger(v)&&v>=1&&v<=n)}
const a=json('config/animations')
for(const [name,ids,ms] of [['idle',[1,2,1,2],200],['right',[13,14,15,14],150],['left',[25,26,27,26],150],['wave',[31],550],['back',[17],50],['victory',[7],1050]]){
 assert.deepEqual(a[name].files.map(x=>parseInt(x)),ids);assert.equal(a[name].ms,ms)
}
assert.deepEqual(a.idle.mirrorX,[2])
const tracks=json('config/audio').tracks
for(const [f,rate,first,last] of [['1',44100,164164,2015939],['3',44100,595976,1358363],['4',44100,358672,1784235],['5',44100,68632,1942871],['A',44100,446693,3901251]]){
 assert.deepEqual(bounds(tracks[f],120),[first/rate,last/rate])
}
assert.equal(tracks['2'].loop,true)
for(const duration of [1850319/48000,47.5])assert.deepEqual(bounds(tracks['2'],duration),[0,duration])
assert.equal(readdirSync('assets/sprites/ritchie').length,48)
for(const {markers} of Object.values(json('config/floors'))){
 assert(Math.abs((markers[4][0]-markers[0][0])/a.speed-2)<.02)
 markers.slice(1).forEach(([x],i)=>assert(Math.abs((x-markers[i][0])/a.speed-.5)<.05))
}
assert.deepEqual(bounds({loopStart:1.25,loopEnd:null},3),[1.25,3])
assert.deepEqual(bounds({loopStart:3,loopEnd:2,src:'negative test'},3),[0,3])
console.log('PASS progression, serialization, assignments, invalid files, dice, sprites, timing, loop bounds')
