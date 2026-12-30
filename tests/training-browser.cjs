const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs')
const server=require('./server.cjs'),play=require('./play-board.cjs')
const bank=require('../examples/example-scenario-pack.json').activities
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
 const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))errors.push(r.url())})
 p.setDefaultTimeout(6000)
 const snap=async name=>{if(process.env.HOTTT_SHOTS)await p.screenshot({path:process.env.HOTTT_SHOTS+'/'+name+'.png'})}
 const btn=(id,i)=>p.locator('[data-go="'+id+'"]'+(i==null?'':'[data-i="'+i+'"]')+':visible').first()
 const go=async(id,i)=>{await btn(id,i).click();await p.waitForSelector('main:not([aria-busy])',{state:'attached'})}
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('HOTTT:1:/:0')))
 const save=async id=>{
  const event=p.waitForEvent('download');await go(id)
  return JSON.parse(fs.readFileSync(await (await event).path()))
 }
 const load=async i=>{await p.reload();await go('start');await go('slot',i);await go('play')}
 const importData=async (id,data)=>{
  const event=p.waitForEvent('filechooser');await go(id)
  await (await event).setFiles({name:'practice.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 }
 const layout=async name=>{
  for(const [width,height] of [[1280,720],[1920,1080],[390,844]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>{const a=document.querySelector('article');a.scrollTop=document.querySelector('.lanes,.cards')?.offsetTop-a.offsetTop||0})
   await snap(name+width)
   assert.equal(await p.locator('main button:visible').evaluateAll(xs=>xs.filter(x=>!x.textContent.trim()&&!x.getAttribute('aria-label')&&!x.querySelector('[aria-label]')).length),0)
   assert(await p.evaluate(()=>{
    const a=document.querySelector('article'),b=document.querySelector('[data-go=leave]').getBoundingClientRect()
    return a.scrollWidth<=a.clientWidth+1&&a.clientHeight>120&&b.bottom<=innerHeight&&b.right<=innerWidth&&document.querySelector('main').scrollWidth<=innerWidth+1
   }),name+' '+width)
  }
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>document.documentElement.style.zoom='1.25')
  assert(await p.evaluate(()=>document.querySelector('article').clientHeight>120&&document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1))
  await p.evaluate(()=>document.documentElement.style.zoom='')
 }
 try{
 await p.route('**/config/transitions.json',route=>route.fulfill({json:{...require('../config/transitions.json'),floorBlack:10}}))
 await p.addInitScript(()=>{
  window.soundLeaks=[]
  window.sounds=[]
  const tone=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...args){
   window.sounds.push(this.frequency.value)
   return tone.apply(this,args)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&document.querySelector('main.activity,main.debrief'))window.soundLeaks.push(location.pathname)
   return start.apply(this,args)
  }
 })
 await p.goto(url);await go('start');await go('slot',0);await go('options')
 await p.uncheck('[name=randomize]');await p.click('[name=unlockAll]');await go('yes')
 await p.selectOption('[name=textSize]','Large');await p.selectOption('[name=timer]','Elapsed')
 await go('back');await go('play')
 for(let i=0;i<6;i++){await p.fill('#nickname',i<2?'Alias':'Particularly long practice alias with punctuation & spaces '+i);await go('join')}
 await go('startRoster')
 const config=require('../config/training.json')
 assert((await p.innerText('dialog')).includes(config.opening))
 assert.equal(await p.locator('dialog input[type=checkbox]').count(),0)
 assert(!/say or sign|RC checked/i.test(await p.innerText('dialog')))
 await go('dismiss')
 const baseline=await get()
 assert.deepEqual(baseline.activities,bank);assert(!('verified' in baseline))
 // Seed only location and user options, then use the normal entry and completion paths.
 async function door(a,visibility='Hidden',profiles=true){
  const index=[0,1,3,4][a.order-1]
  await p.evaluate(({data,floor,index,visibility,profiles})=>{
   data.pos=index;data.floor=floor;data.settings.visibility=visibility;data.settings.profiles=profiles
   localStorage.setItem('HOTTT:1:/:0',JSON.stringify(data))
  },{data:baseline,floor:a.floor,index,visibility,profiles})
  await load(0);await go('dest',index)
 }
 for(const visibility of ['Hidden','Title Only','Title and Summary'])for(const tracking of [false,true]){
  const a=bank[3]
  await door(a,visibility,tracking)
  const view=await p.innerText('main')
  assert(!/0 optional|0 RC narrated|participants ·|untracked|without tracking|fewer participants/i.test(view))
  assert.deepEqual(await p.locator('main .member b').allTextContents(),visibility==='Hidden'?['Responding RA','Actor 1','Actor 2']:['Responding RA','Resident 1','Resident 2'])
  assert.equal(view.includes(a.title),visibility!=='Hidden')
  assert.equal(view.includes(a.summary),visibility==='Title and Summary')
  assert.equal(await p.locator('[data-cast]').count(),tracking?3:0)
  await go('back');assert.equal((await get()).starts.length,0)
 }
 for(const a of bank){
  await door(a,'Hidden',a.order!==2)
  const html=await p.locator('main').innerHTML()
  for(const secret of [a.title===a.notice?'':a.title,a.summary,a.training.prepTopic,a.badgeId,...a.roles.map(r=>r.characterName)].filter(Boolean))assert(!html.includes(secret),a.id+' leaked '+secret)
  assert.equal(await p.locator('[data-prep=preference],[data-prep=encounter],[data-schedule],.access').count(),0)
  if(a.notice)assert((await p.innerText('.notice')).includes(a.notice))
  if(a.floor!=='A')assert.equal(await p.locator('main .member b').count(),a.roles.length-a.training.optionalRoleIds.length+a.training.narrated.length)
  if(a.id==='S11'){await go('randomCast');assert.equal((await get()).round.cast.filter(Boolean).length,2);await p.check('[data-prep=optional]');await go('randomCast')}
  if(a.id==='S12'){
   assert.equal(await p.innerText('[data-cast="3"] option:checked'),'RC Narrator')
   await go('randomCast')
   assert.equal(await p.inputValue('[data-cast="3"]'),'')
   await snap('eli-setup')
  }
  if(a.id==='S13')await go('randomCast')
  if(a.floor==='A'&&a.order!==2)await go('everyone')
  await go('begin')
  const text=await p.textContent('article')
  assert.equal(await p.innerText('article h1'),a.title)
  assert(text.includes(a.description)&&text.includes(a.notice))
  assert.equal(await btn('dice').count(),Number(!!a.training.allowChecks.length))
  assert.equal(await p.locator('#clock').count(),Number(a.training.allowTimer))
  if(a.floor!=='A'){
   assert(!text.includes(a.training.observer))
   assert(!text.includes('Practice only.'))
   for(const x of a.training.narrated){
    assert(text.includes(x.cue))
    assert((await p.innerText('.roles')).includes('RC Narrator · '+x.name))
   }
   if(a.id==='S12')await snap('eli-room')
   if(a.id==='S19')assert(text.includes('Taylor needs emergency help now'))
   await go('page')
   assert.equal(await p.locator('.character').count(),a.roles.length+a.training.narrated.length)
   for(const x of a.training.narrated)assert((await p.textContent('.cards')).includes(x.cue))
   for(const r of a.roles)for(const line of r.motivations)assert((await p.textContent('.cards')).includes(line))
   assert.equal(await p.locator('[data-go=face]').count(),a.training.reactionTargets.length)
   if(a.id==='S13'){
    await layout('sixCast')
    await go('dice');assert.equal(await p.locator('dialog [data-go=check]').count(),1);assert.equal(await btn('free').count(),0)
    await go('check','reaction');assert.equal(await p.locator('dialog [data-go=faceRoll]').count(),4);await go('dismiss')
   }
  }else{
   if(a.id==='A4')await layout('sixRoles')
   await play(p,a.id,'key',true)
   if(a.id==='A2')await snap('steps')
  }
  await go('complete')
  if(a.id==='S13')await p.uncheck('[data-credit="0"]')
  await p.evaluate(()=>window.sounds=[])
  await go('yes')
  await p.waitForFunction(notes=>window.sounds.slice(-notes.length).join()===notes.join(),require('../config/audio.json').effects['scenario-complete'].notes)
  assert((await p.textContent('article')).includes(a.debrief))
  if(a.id==='A3')assert((await p.textContent('article')).includes(a.training.board.extension.debrief))
  const s=await get()
  if(a.id==='S11')assert(!s.records[0].cast[2])
  if(a.id==='S13')assert(!s.records[0].cast[0])
  assert.equal(s.records[0].activityBadge,a.badgeId)
  assert.deepEqual(await p.evaluate(()=>window.soundLeaks),[])
  if(a.floor==='A'){
   await go('leave')
   if(await btn('ack').count())await go('ack')
   await go('dest',s.pos);assert.equal(await p.locator('main [data-go=board]').count(),0)
   await go('review');assert.equal((await get()).records.length,1)
  }
 }
 console.log('PASS root subpath, every reviewed prompt and debrief, access notices, restrictions, participation, layouts, quiet screens, keyboard boards and read-only review')
 const narrated=bank[11]
 await door(narrated)
 await p.selectOption('[data-cast="3"]',baseline.roster[0].id)
 await go('randomCast');await go('begin')
 assert((await p.innerText('.roles')).includes('Alias · 1 · Eli'))
 await go('page')
 assert.equal(await p.locator('.character').last().locator('button').count(),0)
 await go('complete');await go('yes')
 assert.equal((await get()).records[0].cast[3],baseline.roster[0].id)
 await go('books');await go('passport',0)
 assert((await p.getAttribute('canvas','aria-label')).includes('1 acting'))
 await go('backToBooks');await go('dismiss')
 for(const a of bank.slice(0,20)){
  await door(a)
  await go('interaction','talk-through')
  assert.equal(await p.locator('[data-cast]').count(),a.roles.filter(r=>r.type==='responding-ra').length)
  await go('begin');await go('page')
  assert.equal(await p.locator('.character').count(),a.roles.length+a.training.narrated.length)
  const cards=await p.textContent('.cards')
  for(const role of a.roles){
   if(role.characterName)assert(cards.includes(role.characterName))
   for(const cue of role.motivations)assert(cards.includes(cue))
  }
  assert.equal(await p.locator('.cards button,.cards .style,.cards .reaction').count(),0)
  assert.equal(await p.locator('main .talkPrompt').count(),0)
 }
 console.log('PASS all 20 Talk-Through profile pages with RA-only casting and no role-play rolls')
 for(const a of bank.slice(20)){
  await door(a);await go('begin')
  if(a.id==='A3'){await go('board','system|0');await go('board','portal|0|0')}
  else{await go('board','pick|0');await go('board','place|0')}
  const before=(await get()).boards[a.id]
  await go('leave');await go('dest',[0,1,3,4][a.order-1]);await go('begin')
  assert.deepEqual((await get()).boards[a.id],before)
  await go('pause');await go('options');const exported=await save('export');await go('back')
  await go('files');await go('slot',1)
  await importData('import',exported)
  if(a.id!=='A1')await go('yes')
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem('HOTTT:1:/:1'))?.active===id,a.id)
  await go('play')
  await go('board','undo|')
  assert.deepEqual((await get()).boards[a.id],before)
  await play(p,a.id,'touch',true)
 }
 await door(bank[23]);await go('begin');await go('board','deck|')
 for(const i of [0,1]){
  await p.locator('.deckRow input').nth(i).fill('Local placeholder '+i)
  await p.locator('.deckRow select').nth(i).selectOption('AVP')
 }
 await go('board','saveDeck|');await go('yes')
 assert((await p.innerText('article')).includes('Local placeholder'))
 await go('pause');await go('options')
 const data=await save('export');await go('back');assert(data.missingDeck&&!JSON.stringify(data).includes('Local placeholder'))
 await go('files');await go('slot',2);await importData('import',data)
 await p.waitForFunction(()=>localStorage.getItem('HOTTT:1:/:2'))
 await go('play');await go('board','practice|');await go('yes');assert((await p.innerText('article')).includes('Practice'))
 await go('pause');await go('files');await go('slot',0)
 const pack=await save('exportPack')
 assert.deepEqual(pack.activities,bank);assert(!JSON.stringify(pack).includes('Local placeholder'))
 const bad=structuredClone(pack);delete bad.activities[20].training.board
 await importData('importPack',bad);await go('dismiss');assert.deepEqual((await get()).activities,bank)
 await importData('importPack',pack);await go('dismiss')
 await go('manage');await go('filter','A');await go('edit',22)
 await p.fill('[name=title]','Edited task board')
 await go('saveEdit');await go('yes')
 assert.deepEqual((await get()).activities[22].training,bank[22].training)
 await go('edit',22);await go('restore');await go('yes');await go('saveEdit');await go('yes')
 assert.equal((await get()).activities[22].title,bank[22].title)
 await go('defaults');assert((await p.innerText('dialog')).includes('completion records'));await go('dismiss')
 await door(bank[0])
 await go('randomCast');await go('begin')
 await p.route('**/activity-01.png',route=>route.abort())
 await go('complete');await go('yes')
 await p.locator('.badgeFallback').waitFor({state:'visible'})
 assert((await p.innerText('.earned')).includes('Welcome In'))
 assert.deepEqual(errors,[])
 console.log('PASS tap-only boards, reset cancellation, resume, slot isolation, active save transfers, staff redaction and import protection')
 }catch(e){console.log((await p.innerText('body')).slice(-550),errors);await snap('training-failure');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
