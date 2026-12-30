// Run from the root with node --experimental-default-type=module tests/tabletop.mjs
import {exercise} from './exercise.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as m from '../js/model.js'
import * as t from '../js/tabletop.js'
import {bounds} from '../js/audio.js'
import {encode,decode,snapshot} from '../js/passport.js'
const load=k=>JSON.parse(readFileSync(k+'.json','utf8')),c=k=>load('config/'+k)
const defaults={...c('defaults'),...c('progression')}
t.configure({training:c('training'),defaults,people:c('participants'),badges:c('badges'),styles:c('interaction-styles'),dice:c('dice'),reactions:c('reactions'),passports:c('passports')})
const items=m.validatePack(load('examples/example-scenario-pack'))
const s=m.fresh('Group B',defaults,items)
m.assign(s,709)
s.sessionDate='2026-12-21';s.lastPlayed=m.iso()
s.roster=['Alex M.','Alex R.','Zoë O’Neil'].map((name,i)=>({id:'p'+i,name,color:i,active:true,activityBadges:[],badges:[]}))
const p=s.roster[0]
const empty=snapshot(s,p)
assert.equal(decode('#p='+encode(empty)).codes.length,0)
for(const f of m.floors)for(const pos of m.doors){
 s.floor=f;s.pos=pos
 const a=m.at(s)
 s.active=a.id;s.screen='activity';s.round=t.newRound(a)
 if(f==='A')s.round.cast=[p.id]
 else s.round.cast[a.order===2&&t.roles(a).at(-1).type==='actor'?t.roles(a).length-1:0]=p.id
 exercise(s)
 m.complete(s);m.complete(s)
 assert(p.activityBadges.includes(t.activityBadgeFor(a).id))
 m.validateSave(m.copy(s));m.home(s)
}
assert.equal(p.activityBadges.length,24)
assert.deepEqual(t.counts(s,p),{ra:17,actor:3,puzzle:4,total:24,floors:5})
assert.equal(p.badges.length,6)
assert.equal(s.records.length,24)
// A discussion badge is independent of assigned turns, achievements and invitations.
const group=m.copy(s),guest=group.roster[1],away=group.roster[2]
away.active=false
const turns=t.counts(group,guest),draws=t.doorPool(group).map(x=>x.id)
for(const a of group.activities){
 t.setContributors(group,a,[guest.id,away.id])
 t.setContributors(group,a,[guest.id,away.id])
 for(const ids of [['unknown'],[guest.id,guest.id],[p.id]])assert.throws(()=>t.setContributors(group,a,ids))
}
assert.equal(guest.activityBadges.length,24)
assert.deepEqual(guest.badges,[])
assert.deepEqual(t.counts(group,guest),turns)
assert.deepEqual(t.doorPool(group).map(x=>x.id),draws)
assert.equal(decode('#p='+encode(snapshot(group,guest))).codes.length,24)
assert.deepEqual(m.validateSave(m.copy(group)),group)
for(const invalid of [['missing'],[p.id],[guest.id,guest.id],null]){
 const bad=m.copy(group)
 bad.records[0].contributors=invalid
 assert.throws(()=>m.validateSave(bad))
}
const room=group.activities[0]
t.record(group,room,[guest.id,''])
assert.deepEqual(t.recordFor(group,room).contributors,[away.id])
assert.equal(guest.activityBadges.length,24)
assert.equal(t.counts(group,guest).ra,1)
t.setContributors(group,room,[])
assert.equal(away.activityBadges.length,23)
group.settings.activityBadges=false
assert.throws(()=>t.setContributors(group,room,[away.id]))
group.settings.activityBadges=true
const modified=m.copy(group.activities)
modified[1].title+=' Revised'
m.replaceContent(group,modified,false)
assert.equal(guest.activityBadges.length,23)
m.replaceContent(group,group.activities,true)
assert.equal(guest.activityBadges.length,0)
assert.throws(()=>t.setContributors(group,room,[guest.id]))
console.log('PASS discussion badges on 24 activities, no extra credit, QR, corrections, reset and malformed data')
const payload=encode(snapshot(s,p))
assert.equal(decode('#p='+payload).codes.length,30)
assert(!atob(payload.replaceAll('-','+').replaceAll('_','/')).includes('Alex R.'))
for(const v of ['','#p=a','#p=invalid','#p='+btoa('[1]'),'#p='+btoa('[3,"a",0,"2026-01-01",0,0,0,[]]')])assert.throws(()=>decode(v))
for(const a of items.filter(a=>a.floor==='3'))t.record(s,a,t.roles(a).map(()=>''))
assert(!p.badges.includes('milestone-all-floors'))
assert.equal(p.activityBadges.length,20)
assert.throws(()=>t.record(s,items[0],['p1','p1']))
s.roster[2].active=false
const cast=t.assignRandom(s,items[1],['','',''])
assert.equal(cast[0],'p1');assert.equal(cast[1],'p0');assert.equal(cast[2],'')
assert.equal(t.assignRandom(s,items[1],['p0','',''])[0],'p0')
const a=items[1];s.active=a.id;s.round=t.newRound(a)
s.round.cast=['p1','p0','']
assert.equal(t.substitute(s,{...a,useParticipantNames:true,roles:[a.roles[0],{...a.roles[2],id:'resident1'}]},'{{ra1}} and {{resident1}} meet {{ra1}}'),'Alex R. and Alex M. meet Alex R.')
assert.equal(t.substitute(s,items[0],'{{actor1}}'),'Jordan')
assert(a.description.includes('Rachel'))
for(const kind of t.checks){
 for(const n of [1,4,5,8,9,12,13,16,17,20]){
  const i=Math.floor((n-1)/4),tier=t.interpret(kind,n,a)
  assert.deepEqual(tier,t.cfg.dice[kind].tiers[i]);assert(tier.title&&tier.text)
  const override=t.interpret(kind,n,{diceOverrides:{[kind]:{[i]:{text:'Try here'}}}})
  assert.equal(override.text,'Try here');assert.equal(override.title,tier.title)
 }
}
for(let i=0;i<100000;i++){const n=m.roll(20);assert(Number.isInteger(n)&&n>=1&&n<=20)}
// Reproducible distribution check with 120,000 independent draws per configuration.
let seed=517
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
for(const [k,w] of [...Object.entries(t.cfg.reactions.weights),['',null],['invalid',null],['off',null]]){
 const bins=[0,0,0,0,0,0]
 t.cfg.reactions.weights.invalid=[10,-5]
 for(let n=0;n<120000;n++){
  const face=t.reaction(k==='off'?'avoidant':k,k!=='off',rng)
  bins[t.cfg.reactions.faces.indexOf(face)]++
 }
 bins.forEach((v,i)=>assert(Math.abs(v/120000-(w?w[i]/100:1/6))<.006))
}
for(const rate of [44100,48000]){
 assert.deepEqual(bounds({loopMode:'samples',sampleRate:rate,loopStartSample:1,loopEndSample:rate-1},1),[1/rate,(rate-1)/rate])
}
assert.deepEqual(bounds({loopMode:'seconds',sampleRate:10,loopStart:1,loopEnd:2},3),[1,2])
for(const rate of [0,-1,Infinity])assert.deepEqual(bounds({loopMode:'samples',sampleRate:rate,loopStartSample:2,loopEndSample:100,src:'negative test'},3),[0,3])
const legacy=m.fresh('Retained',defaults,items)
legacy.schema=1;legacy.version='0.1.0'
for(const k of ['roster','records','round','sessionDate','rosterReady'])delete legacy[k]
for(const k of [...t.flags,'diceMin','diceMax'])delete legacy.settings[k]
legacy.activities.forEach(a=>{delete a.training;a.id='old-'+a.id})
legacy.activities[0].roles=[{name:'RA',quantity:1},{name:'Resident',quantity:2}]
legacy.activities[0].description='Custom text'
m.assign(legacy,981)
legacy.lastPlayed=m.iso()
legacy.active=legacy.activities[0].id
legacy.pos=m.doors[legacy.rooms['1'].indexOf(legacy.active)]
legacy.completed=[legacy.active];legacy.screen='debrief';m.evaluate(legacy)
const old=m.copy(legacy)
const migrated=m.validateSave(legacy)
assert.equal(migrated.activities[0].description,'Custom text')
assert.equal(migrated.round.cast.length,3)
assert.deepEqual(migrated.rooms,old.rooms);assert.deepEqual(migrated.completed,old.completed)
assert.equal(migrated.settings.qr,true)
assert.equal(m.validatePack({type:'HOTTT-Pack',schema:1,activities:old.activities})[0].roles[1].quantity,2)
for(const change of [x=>x.round.cast=['bad'],x=>x.records=[{}],x=>x.round.styles[0]='unknown',x=>x.settings.diceMin=-2,x=>x.roster=[null],x=>x.activities[0].roles[0].id='<>']){
 const bad=m.copy(migrated);change(bad);assert.throws(()=>m.validateSave(bad))
}
console.log('PASS tabletop, 24 activity badges, all six achievements, correction, migration, probabilities, tiers, audio modes and QR payloads')
