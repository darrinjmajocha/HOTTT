import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as m from '../js/model.js'
import * as t from '../js/tabletop.js'
import {prepare,begin,permit,sanitizeRoll} from '../js/training.js'
import {snapshot} from '../js/passport.js'
const json=name=>JSON.parse(readFileSync('config/'+name+'.json','utf8'))
const defaults={...json('defaults'),...json('progression'),randomize:false,unlockAll:true}
t.configure({defaults,training:json('training'),people:json('participants'),styles:json('interaction-styles'),dice:json('dice'),badges:json('badges'),reactions:json('reactions')})
const bank=m.validatePack(JSON.parse(readFileSync('examples/example-scenario-pack.json')))
function game(){
 const s=m.fresh('Test',defaults,bank)
 m.assign(s,11)
 s.lastPlayed=m.iso()
 s.roster=['Alias','Alias','Guest','Away'].map((name,i)=>({id:'p'+i,name,color:i,active:i<3,activityBadges:[],badges:[]}))
 return s
}
const load=s=>m.validateSave(m.copy(s))
function enter(s,a){
 s.floor=a.floor;s.pos=m.doors[s.rooms[s.floor].indexOf(a.id)]
 s.active=a.id;s.screen=s.completed.includes(a.id)?'activity':'assignment'
 s.round=t.newRound(a,t.recordFor(s,a))
 prepare(s,a)
}
function start(s,a){
 begin(s,a);t.beginStyles(a,s.round,s);sanitizeRoll(s,a);s.screen='activity'
}
function legacy(s){
 const x=m.copy(s)
 x.version='0.3.0';x.schedule=[3,5];delete x.doorRA;delete x.drawn
 for(const row of [...x.records,...x.casts])delete row.interaction
 if(x.round){delete x.round.interaction;x.round.encounter=true;x.round.preference='ASL'}
 x.starts=x.starts.map(v=>({...v,preference:'ASL',encounter:true}))
 return x
}
for(const a of bank.slice(0,20)){
 const s=game()
 enter(s,a)
 const r=s.round
 r.cast=t.assignRandom(s,a,r.cast)
 const before=r.cast.slice()
 const n=t.roles(a).filter(x=>x.type==='responding-ra').length
 t.switchInteraction(a,r,'talk-through')
 assert.equal(r.cast.length,n);assert.deepEqual(r.cast,before.slice(0,n))
 assert.equal(t.assignRandom(s,a,Array(n).fill('')).length,n)
 assert.equal(load(s).round.interaction,'talk-through')
 start(s,a)
 assert(!permit(s,a,'reaction'));assert(!permit(s,a,'reaction',0))
 assert(r.reactions.every(x=>!x))
 m.home(s);enter(s,a)
 assert.deepEqual(s.round.cast,before.slice(0,n))
 assert.equal(s.round.interaction,'talk-through')
 start(s,a);assert(m.complete(s));assert(!m.complete(s))
 const checked=load(s)
 assert.equal(checked.records[0].interaction,'talk-through')
 assert.equal(checked.records[0].cast.length,n)
 for(const p of checked.roster){
  const snap=snapshot(checked,p)
  assert.equal(snap.actor,0);assert.equal(snap.ra,s.round.cast.includes(p.id)?1:0)
 }
 m.home(checked);enter(checked,a)
 assert.equal(checked.round.interaction,'talk-through')
 assert(!m.complete(checked))
}
const s=game()
const [one,two]=bank
const manual=game()
enter(manual,two);manual.round.cast=['p1','p2','p0']
start(manual,two);m.home(manual)
assert.deepEqual(t.doorPool(manual).map(x=>x.id),['p0'])
assert.equal(t.doorPool(s).length,3)
const first=t.drawDoorRA(s).id
assert.equal(load(s).doorRA,first)
assert(!t.doorPool(s).some(p=>p.id===first))
const second=t.drawDoorRA(s).id,third=t.drawDoorRA(s).id
assert.equal(new Set([first,second,third]).size,3)
assert(!t.doorPool(s).some(p=>p.id===third))
assert.equal(s.records.length,0)
enter(s,bank[20]);start(s,bank[20])
assert.equal(s.doorRA,third);assert(!t.drawDoorRA(s));m.home(s)
enter(s,one);assert.equal(s.round.cast[0],third)
m.home(s);enter(s,two);assert.equal(s.round.cast[0],third)
s.round.cast=[first,second,third]
t.switchInteraction(two,s.round,'talk-through')
t.switchInteraction(two,s.round,'role-play')
assert.deepEqual(s.round.cast,[first,second,''])
start(s,two)
assert(!s.doorRA);assert(m.complete(s));m.home(s)
assert.deepEqual(t.doorPool(s).map(p=>p.id),[third])
t.drawDoorRA(s);enter(s,two);assert.deepEqual(s.round.cast,[first,second,''])
m.home(s);enter(s,one);assert.equal(s.round.cast[0],third)
start(s,one)
s.round.page=1
s.round.styles[1]='avoidant'
s.round.reactions[1]='defensive'
for(const version of ['0.3.1','0.3.5']){
 const old=m.copy(s)
 old.version=version;old.verified=true
 old.settings.stickers=false;old.settings.stickerNotice=false
 delete old.settings.activityBadges;delete old.settings.badgeNotice
 for(const person of old.roster){person.stickers=person.activityBadges;delete person.activityBadges}
 for(const row of old.records){row.sticker=row.activityBadge;delete row.activityBadge;delete row.contributors}
 const restored=m.validateSave(old)
 assert.equal(restored.version,'0.3.2')
 assert(!('verified' in restored))
 assert(!restored.settings.activityBadges&&!restored.settings.badgeNotice)
 assert.deepEqual(restored.records,s.records)
 assert.deepEqual(restored.roster,s.roster)
 assert.deepEqual(restored.round,s.round)
 assert.deepEqual(restored.drawn,s.drawn)
}
const migrated=m.validateSave(legacy(s))
assert.equal(migrated.version,'0.3.2')
assert.equal(migrated.round.page,1)
assert.equal(migrated.round.styles[1],'avoidant')
assert.equal(migrated.round.reactions[1],'defensive')
assert(!('schedule' in migrated)&&!('preference' in migrated.round))
assert.deepEqual(migrated.records,s.records)
assert.deepEqual(migrated.boards,s.boards)
m.home(s)
const pending=m.validateSave(legacy(s))
enter(pending,one);assert.deepEqual(pending.round.cast,s.casts.find(c=>c.id===one.id).cast)
const p=game()
p.settings.profiles=false
assert.equal(t.drawDoorRA(p),undefined)
p.settings.profiles=true
p.roster.forEach(x=>x.active=false)
assert.equal(t.drawDoorRA(p),undefined)
p.roster[2].active=true
assert.equal(t.drawDoorRA(p).id,'p2')
assert.equal(t.drawDoorRA(p).id,'p2')
p.roster[0].active=true
assert.deepEqual(t.doorPool(p).map(x=>x.id),['p0'])
m.replaceContent(p,p.activities,true);assert.equal(p.doorRA,'');assert.deepEqual(p.drawn,[])
for(const change of [x=>x.drawn=['unknown'],x=>x.doorRA='p3',x=>x.round.interaction='invalid',x=>x.records[0].interaction='talk-through']){
 const bad=m.copy(migrated);change(bad);assert.throws(()=>m.validateSave(bad))
}
console.log('PASS 0.3.2 migration, all 20 Talk-Through casts, role credit, restarts, rotation, reroll and pass')
