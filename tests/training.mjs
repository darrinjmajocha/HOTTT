import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as m from '../js/model.js'
import * as t from '../js/tabletop.js'
import * as r from '../js/training.js'
import * as b from '../js/boards.js'
import {diceAction} from '../js/checks.js'
import {exercise} from './exercise.mjs'
const read=k=>JSON.parse(readFileSync(k+'.json','utf8'))
const cfg=k=>read('config/'+k)
const defaults={...cfg('defaults'),...cfg('progression'),unlockAll:true}
t.configure({training:cfg('training'),defaults,people:cfg('participants'),styles:cfg('interaction-styles'),badges:cfg('badges'),dice:cfg('dice'),reactions:cfg('reactions')})
const pack=read('examples/example-scenario-pack')
const items=m.validatePack(pack)
const fresh=(seed=73,randomize=false)=>{
 const s=m.fresh('Practice',{...defaults,randomize},items)
 m.assign(s,seed);s.lastPlayed=m.iso();s.intro=false
 return s
}
function enter(s,id,start=true){
 const a=s.activities.find(x=>x.id===id)
 s.floor=a.floor;s.pos=m.doors[s.rooms[a.floor].indexOf(id)]
 assert.equal(m.at(s),a)
 s.active=id;s.screen='assignment';s.round=t.newRound(a,t.recordFor(s,a));r.prepare(s,a)
 if(start){
  r.begin(s,a);s.screen='activity'
 }
 return a
}
const restore=s=>m.validateSave(m.copy(s))
assert.deepEqual(items,[...read('data/default-scenarios'),...read('data/default-puzzles')])
assert.equal(items.length,24)
assert.deepEqual(items.map(x=>x.id),Array.from({length:24},(_,i)=>i<20?'S'+String(i+1).padStart(2,'0'):'A'+(i-19)))
for(const [i,a] of items.entries()){
 const activityBadge=t.activityBadgeFor(a)
 assert.equal(activityBadge.code,i+1);assert.equal(activityBadge.activityId,a.id)
 assert(activityBadge.alt&&a.badgeId===activityBadge.id&&!a.title.includes('Sample'))
 assert.equal(a.floor,i<20?String(1+Math.floor(i/4)):'A')
 assert.equal(a.useParticipantNames,false)
 if(i<20)for(const line of t.cfg.training.groupDebrief)assert.equal(a.debrief.split(line).length,2)
}
for(const [i,x] of t.cfg.badges.entries()){
 assert.equal(x.code,i+1);assert(existsSync(x.image))
 const file=readFileSync(x.image)
 assert.equal(file.readUInt32BE(16),128);assert.equal(file.readUInt32BE(20),128)
}
for(const field of ['code','id']){
 const badges=cfg('badges');badges[2][field]=badges[0][field]
 assert.throws(()=>t.configure({badges}));t.configure({badges:cfg('badges')})
}
assert.match(items[9].description,/sink in the shared lounge on your floor.*dirty plates and cups/)
assert.doesNotMatch(JSON.stringify(items[9]),/cooking|kitchen|\bpans\b/i)
assert.equal(items[11].title,'A request for help after rounds')
assert.equal(items[14].title,'What’s expected of a roommate?')
assert.equal(items[18].title,'Suicidal thoughts and immediate support')
assert.notEqual(items[15].title,items[18].title)
assert(items[16].title.includes('Emily')&&items[16].training.offstage.includes('Emily'))
assert.doesNotMatch(items[16].description,/found|located|staying with/)
assert.equal(items[1].roles.filter(x=>x.type==='responding-ra').length,2)
assert.equal(items[7].roles[1].name,'Co-RA')
assert.equal(items[11].training.narrated[0].name,'Eli')
assert.equal(items[12].roles.length,6)
assert(items.slice(16,20).every(a=>a.roles.length===2&&a.roles.every(x=>x.type==='responding-ra')&&a.training.narrated.length===1))
const narration=fresh()
narration.roster=[{id:'p1',name:'Person',active:true,color:0,badges:[],activityBadges:[]}]
const story=enter(narration,'S12')
r.sanitizeRoll(narration,story)
assert(t.roles(story).at(-1).narrated)
assert(!r.permit(narration,story,'reaction',3))
assert.equal(narration.round.cast[3],'')
assert(m.complete(narration))
assert.equal(t.counts(narration,narration.roster[0]).actor,0)
assert.equal(r.resetScenario(narration,story),false)
const older=m.copy(narration)
older.version='0.3.2'
delete older.tunnelVisited
older.records[0].cast.pop()
for(const k of ['cast','styles','reactions','pinned'])older.round[k].pop()
assert.deepEqual(restore(older),narration)
t.record(narration,story,['','','','p1'])
assert.equal(t.counts(narration,narration.roster[0]).actor,1)
assert.deepEqual(restore(narration).records[0].cast,['','','','p1'])
const oldRounds=fresh()
enter(oldRounds,'A1')
b.move(oldRounds,m.at(oldRounds),'place',3,1)
oldRounds.version='0.3.3'
const oldCards=m.at(oldRounds).training.board.cards
oldCards[3].text='An RC asks for a check-in about missed classes'
oldCards[9].text='A reminder about an incident report your RC is waiting for'
const revised=restore(oldRounds)
assert.deepEqual(revised.boards,oldRounds.boards)
assert.deepEqual(revised.activities,items)
oldCards[3].text='Custom prompt'
assert.equal(m.at(restore(oldRounds)).training.board.cards[3].text,'Custom prompt')
const stable=fresh().rooms
for(const f of m.floors)assert.deepEqual(stable[f],items.filter(a=>a.floor===f).map(a=>a.id))
const seeds=Array.from({length:30},(_,i)=>fresh(i,true))
for(const f of m.floors.slice(0,5))assert(new Set(seeds.map(s=>s.rooms[f].join())).size>10)
for(const s of seeds){assert.deepEqual(s.rooms.A,stable.A);assert.deepEqual(restore(s).rooms,s.rooms)}
const s=fresh()
enter(s,'S02',false);m.home(s);enter(s,'A1');m.home(s)
for(const id of ['S01','S01','S02','S08','S03','S11','S16']){enter(s,id);m.home(s)}
assert.deepEqual(s.starts.map(x=>x.id),['S01','S02','S08','S03','S11','S16'])
enter(s,'S03');assert(!('preference' in s.round));m.home(s)
assert.deepEqual(restore(s).starts,s.starts)
const opt=fresh()
opt.roster=Array.from({length:5},(_,i)=>({name:'Alias',id:'p'+i,active:true,color:i,badges:[],activityBadges:[]}))
const conditional=enter(opt,'S11',false)
assert.equal(t.assignRandom(opt,conditional,opt.round.cast).filter(Boolean).length,2)
opt.round.optional=true
assert.equal(t.assignRandom(opt,conditional,opt.round.cast).filter(Boolean).length,3)
opt.round.optional=false;r.begin(opt,conditional);opt.screen='activity';opt.round.cast[2]='p2';m.complete(opt)
assert(!opt.records[0].cast[2]);assert.equal(t.counts(opt,opt.roster[2]).total,0)
assert(!('schedule' in s))
const x=fresh()
for(const a of items){
 enter(x,a.id)
 const expected=a.id==='S13'?['reaction']:a.floor!=='A'&&Number(a.id.slice(1))<=10?['context','resource','reaction','outcome']:[]
 for(const k of ['context','resource','reaction','outcome','free'])assert.equal(r.permit(x,a,k),expected.includes(k))
 assert(!r.permit(x,a,'reaction',0))
 for(const [id,i] of [['free',''],['roll','20'],['randomStyle','0'],['faceRoll','0'],['setStyle','0|avoidant'],['last',''],['again','']]){
  const before=m.copy(x.round)
  await diceAction(id,i,{s:x})
  assert.deepEqual(x.round,before)
 }
 x.round.result={kind:'free',value:12,max:20,target:-1}
 assert.equal(restore(x).round.result,null)
 m.home(x)
}
const game=id=>{
 const s=fresh(),a=enter(s,id)
 assert.equal(m.complete(s),false)
 return {s,a,move:(...args)=>b.move(s,a,...args),state:()=>s.boards[id],finish:()=>m.complete(s)}
}
for(const col of [0,2]){
 const g=game('A1')
 for(let i=0;i<9;i++)g.move('place',i,col)
 assert.throws(()=>g.move('check'));assert(!g.finish())
 g.move('place',9,col);g.move('place',9,1);g.move('undo')
 assert.deepEqual(g.state().places,Array(10).fill(col))
 g.move('check');assert(!g.finish());g.move('confirm');assert(g.finish())
 assert.throws(()=>g.move('undo'));assert(!g.finish())
 assert.deepEqual(restore(g.s).boards,g.s.boards)
}
for(const checkFirst of [true,false]){
 const g=game('A2')
 assert.deepEqual(b.destinations(g.a.training.board),['Step 1','Step 2','Step 3','Step 4','Step 5'])
 assert.throws(()=>g.move('method','QR'))
 for(const [i,j] of [1,0,2,3].entries())g.move('place',i,j)
 g.move('check');assert.throws(()=>g.move('confirm'));assert(!g.finish())
 g.move('place',4,4);g.move('check');assert(!g.finish())
 g.move('retry');assert.deepEqual(g.state().places,[-1,-1,2,3,4]);g.move('undo')
 g.move('place',0,0)
 assert.deepEqual(g.state().places,[0,1,2,3,4])
 if(checkFirst)g.move('check')
 assert(g.finish());assert(!g.finish())
 assert.deepEqual(restore(g.s).boards,g.s.boards)
}
for(const status of ['off','skip','early','all','review']){
 const g=game('A3'),e=g.a.training.board.extension
 assert(['Riley','Morgan','Devon','Noor','Riley left at 11:25 p.m.'].every(x=>e.draft.includes(x)))
 for(let i=0;i<5;i++){g.move('portal',i,i===2?3:i===3?2:i);g.move('action',i,i)}
 g.move('check');assert(!g.finish());assert.throws(()=>g.move('confirm'))
 if(status==='review')g.move('review')
 else{g.move('retry');assert.deepEqual(g.state().places,[0,1,-1,-1,4]);g.move('portal',2,2);g.move('portal',3,3);g.move('check')}
 if(status==='off')g.s.reportRepo=false
 else if(['skip','review'].includes(status))g.move('skip')
 else{
  g.move('open');assert(!g.finish())
  assert.throws(()=>g.move('edit',0,1))
  g.move('edit',0,'Fictional proposal');g.move('undo')
  for(const [i,issue] of e.issues.entries()){
   assert.equal(e.draft.slice(issue.start,issue.endExclusive),issue.phrase)
   g.move('edit',i,i)
   if(status==='early')break
  }
  assert.deepEqual(restore(g.s).boards,g.s.boards)
  g.move('close')
 }
 g.move('confirm');assert(g.finish());assert.equal(g.s.records.length,1);assert.equal(m.stats(g.s).total,24)
}
const lead=game('A4'),def=lead.a.training.board
for(let i=0;i<6;i++)lead.move('place',i,i===0?1:i===1?0:i)
lead.move('check');assert(!lead.finish());lead.move('retry')
assert.deepEqual(lead.state().places,[-1,-1,2,3,4,5])
lead.move('place',0,0);lead.move('place',1,1);lead.move('check');assert(!lead.finish())
lead.move('confirm');assert(lead.finish())
const local=fresh()
local.localDeck=['Example X','Example Y'].map(text=>({text,role:def.roles[0]}))
const a4=enter(local,'A4')
assert.equal(b.capacity(def,null,local.localDeck,0),2)
assert.throws(()=>b.validateDeck([{text:'X',role:'Invalid'}],def))
assert.throws(()=>b.validateDeck([{text:'X',role:'AVP',url:'remote'}],def))
for(const i of [0,1])b.move(local,a4,'place',i,0)
const transfer=()=>restore(r.portable(local))
assert(transfer().missingDeck&&!transfer().boards.A4)
assert(!JSON.stringify(transfer()).includes('Example X'))
b.move(local,a4,'check');b.move(local,a4,'confirm');m.complete(local)
assert.deepEqual(transfer().completed,['A4'])
for(const id of stable.A){
 const {s,a,move,state}=game(id)
 if(id==='A3')move('portal',0,1)
 else move('place',0,0)
 const saved=restore(r.portable(s))
 assert.deepEqual(saved.boards,s.boards);assert.deepEqual(fresh().boards,{})
 m.home(saved);enter(saved,id);assert.deepEqual(saved.boards,s.boards)
 for(const mutate of [w=>w.order[1]=w.order[0],w=>w.places[0]=99,w=>w.history[0].places.push(1),w=>w.confirmed=true,w=>w.method='other']){
  const bad=m.copy(s);mutate(bad.boards[id]);assert.throws(()=>restore(bad))
 }
 assert.throws(()=>move('place',-4,0));assert(state().history.length)
 const changed=m.copy(items)
 changed.find(a=>a.id===id).training.group+=' Updated'
 m.replaceContent(s,changed,false);assert(!s.boards[id]&&!s.active)
}
for(const change of [x=>delete x[20].training,x=>delete x[23].training.board,x=>x[22].training.board.extension.issues[0].start++,x=>x[21].training.board.tiles.pop(),x=>x[20].training.board.cards[0].id='s2',x=>x[3].training.reactionTargets=['ra1'],x=>x[18].training.allowChecks=['free'],x=>x[19].training.allowTimer=true]){
 const bad=m.copy(pack);change(bad.activities)
 assert.throws(()=>m.validatePack(bad))
}
const old=fresh()
for(const a of old.activities){delete a.training;a.id='sample-'+a.floor+'-'+a.order}
m.assign(old,55)
enter(old,'sample-A-1')
assert(m.complete(old))
old.version='0.2.0'
for(const k of ['starts','boards','schedule','localDeck','verified','missingDeck','reportRepo'])delete old[k]
const upgraded=restore(old)
assert.deepEqual(upgraded.completed,old.completed);assert.equal(upgraded.screen,'debrief')
m.replaceContent(upgraded,items,false)
assert.deepEqual(upgraded.completed,[]);assert(!upgraded.round)
const progress=fresh()
enter(progress,'S02',false);progress.screen='activity';exercise(progress);m.complete(progress);m.home(progress)
m.assign(progress,112);assert.deepEqual(progress.completed,['S02'])
const next=m.copy(items)
next[1].enabled=false;next[1].order=1;next[0].order=2
m.replaceContent(progress,next,false);assert.equal(progress.records.length,1)
next[1].training.observer+=' Updated'
m.replaceContent(progress,next,false);assert(!progress.records.length&&!progress.starts.length)
m.replaceContent(local,items,true);assert(!local.starts.length&&!local.records.length&&!Object.keys(local.boards).length)
console.log('PASS reviewed content, uninterrupted starts, restrictions, board paths, draft offsets, local transfer, malformed data, replacement and older saves')
