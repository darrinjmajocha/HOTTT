const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const server=require('./server.cjs'),zip=require('jszip'),{PDFDocument}=require('pdf-lib')
const {PNG}=require('pngjs'),readQR=require('jsqr')
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/training-demo/'
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
 const p=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000)
 const snap=async name=>{if(process.env.HOTTT_SHOTS)await p.screenshot({path:process.env.HOTTT_SHOTS+'/'+name+'.png'})}
 const btn=(id,i)=>p.locator('[data-go="'+id+'"]'+(i===undefined?'':'[data-i="'+i+'"]')+':visible').first()
 const go=async(id,i)=>{await btn(id,i).click();await p.waitForSelector('main:not([aria-busy])',{state:'attached'})}
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('HOTTT:1:/training-demo/:0')))
 const wait=ms=>p.waitForTimeout(ms)
 const download=async(id,i)=>{
  const event=p.waitForEvent('download',{timeout:30000});await go(id,i)
  const d=await event
  return fs.readFileSync(await d.path())
 }
 const move=async i=>{await go('dest',i);await wait(260);await go('dest',i)}
 try{
 await p.route('**/config/transitions.json',r=>r.fulfill({json:{...JSON.parse(fs.readFileSync('config/transitions.json')),floorBlack:20}}))
 await p.goto(url);await go('start');await go('slot',0)
 await go('options');await p.uncheck('[name=randomize]');await p.selectOption('[name=timer]','Elapsed');await go('back')
 await go('manage');await go('edit',3)
 await p.fill('[name=notice]','Discussion of sleep')
 await p.locator('[name=mode]').nth(1).selectOption('predetermined')
 await p.locator('[name=fixed]').nth(1).selectOption('avoidant')
 await p.locator('summary').first().click()
 for(let i=0;i<5;i++)await p.fill('[name=context'+i+'text]','Sample extra context for {{ra1}}')
 await go('saveEdit');await go('back');await go('play')
 for(let i=0;i<16;i++){
  await p.fill('#nickname',['Alex','Alex','Jo M.','D’Arcy & Zoë','Very long participant name with spaces and punctuation!'][i]||'Person '+i)
  await go('join')
 }
 const roster=(await get()).roster
 assert.equal(new Set(roster.map(x=>x.color)).size,16)
 assert.equal(new Set(roster.map(x=>x.id)).size,16)
 await snap('roster')
 await go('active',4);await go('startRoster');await go('dismiss')
 await move(4);await snap('assignment')
 assert(!/Lights out|Carla|Stephanie|avoidant/i.test(await p.innerText('main')))
 assert((await p.innerText('main')).includes('Discussion of sleep'))
 await p.selectOption('[data-cast="0"]',roster[0].id)
 assert(await p.locator('[data-cast="1"] option[value="'+roster[0].id+'"]').evaluate(option=>option.disabled))
 await go('randomCast');const assigned=(await get()).round.cast
 assert.equal(new Set(assigned).size,3);assert(!assigned.includes(roster[4].id))
 await go('clearCast')
 for(let i=0;i<3;i++)await p.selectOption('[data-cast="'+i+'"]',roster[i].id)
 await go('begin')
 assert((await p.innerText('article')).includes('Alex · 2')&&(await p.innerText('article')).includes('Carla'))
 await go('tick');await go('page');await wait(1100)
 assert.notEqual(await p.innerText('#clock'),'00:00')
 assert.equal(await p.locator('.character').count(),3)
 for(const [width,height] of [[1280,720],[1366,768],[1920,1080]]){
  await p.setViewportSize({width,height});await snap('profiles'+width)
  assert(await p.evaluate(()=>document.querySelector('article').scrollWidth<=document.querySelector('article').clientWidth+1&&document.querySelector('[data-go=complete]').getBoundingClientRect().bottom<=innerHeight))
 }
 await p.setViewportSize({width:1280,height:720})
 assert.deepEqual(await p.locator('.character button').allTextContents(),Array(4).fill('Choose or Roll'))
 await go('style',1);await go('dismiss');assert.equal((await get()).round.styles[1],'avoidant')
 await go('style',2);await go('styles');await go('setStyle','2|collaborative')
 assert.equal((await get()).round.styles[2],'collaborative')
 await go('style',2);await go('randomStyle');assert((await get()).round.styles[2])
 await go('face',1);await go('faceRoll',1);await go('again')
 await go('manualFace',1);await go('setFace','1|defensive')
 assert((await p.getAttribute('#die img','src')).includes('defensive'))
 assert.equal(await p.locator('.readingDie p').count(),0)
 await snap('reaction');await go('applyFace')
 await go('face',1);await go('pin');await go('page');await go('page')
 assert((await get()).round.pinned[1])
 await go('dice');await snap('dice');await go('check','context')
 assert.equal(await p.locator('.readingDie p').count(),0)
 assert(!((await p.innerText('dialog')).includes('Sample extra context')))
 await go('dismiss');await p.reload();await go('start');await go('slot',0);await go('play')
 assert((await p.innerText('article')).includes('Defensive'))
 assert.equal((await get()).round.styles[1],'avoidant')
 await go('face',1);await go('clearFace')
 for(const k of ['resource','outcome']){
  await go('dice');await go('check',k);if(k==='outcome')await go('outcomeRoll')
  assert.deepEqual(await p.locator('.readingDie > *').evaluateAll(xs=>xs.map(x=>x.tagName)),['DIV','H2'])
  const roll=Number(await p.innerText('#die'))
  assert.equal(await p.innerText('.readingDie h2'),require('../config/dice.json')[k].tiers[Math.floor((roll-1)/4)].title)
  await go('dismiss')
 }
 await go('complete');await go('yes');assert((await p.innerText('article')).includes('Badge earned'))
 await go('leave');await go('ack')
 assert.equal((await get()).roster[0].activityBadges[0],'activity-04')
 await go('dest',4);await go('review');await go('leave');assert.equal((await get()).records.length,1)
 await move(2);await go('travel','A');await move(0);await go('everyone');await go('begin');await require('./play-board.cjs')(p,'A1');await go('complete');await go('yes');await go('leave')
 assert.equal((await get()).records[1].cast.length,15)
 await go('pause');await go('roster');await go('person',0);await p.fill('#edit-nickname','Alex M.')
 await p.selectOption('#edit-palette','5');await go('editPerson')
 assert.equal((await get()).roster[0].activityBadges.length,2)
 await go('active',0);await go('active',0);await go('summary')
 await snap('summary')
 await go('corrections');await go('fix',3);await p.selectOption('[data-cast="0"]',roster[3].id);await go('saveCast');await go('back')
 assert.equal((await get()).roster[0].activityBadges.length,1)
 assert((await get()).roster[3].badges.includes('role-responding-ra'))
 console.log('PASS roster, assignment, editor, cards, rolls, puzzle, review, corrections and reload')
 const csv=await download('report');assert(csv.toString().includes('Alex M.'))
 assert(csv.toString().includes('Activity badges,Achievements,Discussion contributions'))
 await go('passport',3);await snap('passport')
 const png=PNG.sync.read(await download('png'));assert.equal(png.width,1200)
 const pdf=await PDFDocument.load(await download('pdf'));assert.equal(pdf.getPageCount(),1)
 await go('dismiss');await go('qr',3);await snap('qr')
 const link=await p.getAttribute('.qr a','href')
 const pic=PNG.sync.read(await p.locator('.qr svg').screenshot())
 assert.equal(readQR(pic.data,pic.width,pic.height)?.data,link)
 const raw=Buffer.from(link.split('#p=')[1],'base64url').toString()
 assert(!raw.includes('Alex')&&!raw.includes('sleep')&&!raw.includes('Training 1')&&raw.includes('D’Arcy'))
 const phone=await browser.newPage({viewport:{width:390,height:844}})
 await phone.goto(link);await phone.waitForSelector('canvas')
 assert.equal(await phone.evaluate(()=>localStorage.length),0)
 assert(await phone.evaluate(()=>document.body.scrollWidth<=innerWidth))
 if(process.env.HOTTT_SHOTS)await phone.screenshot({path:process.env.HOTTT_SHOTS+'/phone.png'})
 for(const id of ['png','pdf']){
  const d=phone.waitForEvent('download');await phone.click('#'+id);assert(fs.statSync(await (await d).path()).size>1000)
 }
 await phone.goto(url+'passport.html#p=x');await phone.waitForSelector('text=Could not load this passport')
 await go('dismiss')
 const all=await zip.loadAsync(await download('allPass'));assert.equal(Object.keys(all.files).length,16)
 await go('back');await go('back');await go('files');await go('slot',0)
 const pack=JSON.parse(await download('exportPack'))
 assert(!JSON.stringify(pack).includes('D’Arcy'));assert(!pack.roster)
 const save=JSON.parse(await download('export'))
 const chooser=p.waitForEvent('filechooser')
 await go('back');await go('slot',2);await go('import')
 await (await chooser).setFiles({name:'saved.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))})
 await p.waitForFunction(()=>document.querySelector('h1').textContent==='Training 1')
 await go('summary');assert((await p.innerText('main')).includes('Alex M.'))
 // Exercise both extremes with the real renderer, the actual PNGs and PDF encoder.
 for(const full of [false,true]){
  await p.evaluate(async({full,save})=>{
   const {showPassport}=await import('./js/passport.js')
   const {record,roles}=await import('./js/tabletop.js')
   const person=save.roster[3]
   save.records=[]
   person.activityBadges=[];person.badges=[]
   if(full)for(const a of save.activities){
    const cast=a.floor==='A'?[person.id]:roles(a).map((_,i)=>i===(a.order===2&&roles(a).length>1?1:0)?person.id:'')
    record(save,a,cast)
   }
   await showPassport(save,person)
  },{full,save})
  const label=await p.getAttribute('canvas','aria-label')
  assert(!/assigned turns/i.test(label))
  assert(label.includes(full?'4 puzzles':'0 puzzles'))
  if(full){assert(label.includes('Floor Explorer'));await snap('achievement-art')}
  assert.equal(PNG.sync.read(await download('png')).height,1560)
  assert.equal((await PDFDocument.load(await download('pdf'))).getPageCount(),1)
  await go('dismiss')
 }
 // Compare actual decoded frames of the intro and two loop passes.
 const frames=await p.evaluate(async()=>{
  const {bounds}=await import('./js/audio.js')
  const offline=new OfflineAudioContext(1,24000,8000),node=offline.createBufferSource()
  const buffer=offline.createBuffer(1,16000,8000)
  const channel=buffer.getChannelData(0)
  channel.fill(.125,0,4000);channel.fill(.25,4000,8000);channel.fill(.5,8000,12000)
  const [a,b]=bounds({loopMode:'samples',sampleRate:48000,loopStartSample:24000,loopEndSample:72000},buffer.duration)
  node.buffer=buffer;node.loop=true;node.loopStart=a;node.loopEnd=b
  node.connect(offline.destination);node.start(0)
  const data=(await offline.startRendering()).getChannelData(0)
  return [2000,6000,10000,14000,18000,22000].map(i=>data[i])
 })
 assert.deepEqual(frames,[.125,.25,.5,.25,.5,.25])
 // An old local slot keeps its content, assignments and progress on first read.
 const legacy=structuredClone(save)
 legacy.version='0.1.0';legacy.schema=1
 for(const k of ['round','records','roster','rosterReady','sessionDate'])delete legacy[k]
 for(const a of legacy.activities){delete a.training;a.id='legacy-'+a.id}
 for(const key of Object.keys(legacy.rooms))legacy.rooms[key]=legacy.rooms[key].map(x=>'legacy-'+x)
 legacy.completed=legacy.completed.map(x=>'legacy-'+x)
 legacy.activities[0].title='Existing custom prompt'
 legacy.activities[0].roles=[{name:'RA',quantity:1},{name:'Resident',quantity:2}]
 const key='HOTTT:1:/training-demo/:3'
 await p.evaluate(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[key,legacy])
 await p.reload();await go('start');await go('slot',3)
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).schema,key),1)
 const upgraded=JSON.parse(await download('export'))
 assert.equal(upgraded.schema,2);assert.deepEqual(upgraded.rooms,legacy.rooms)
 assert.deepEqual(upgraded.completed,legacy.completed)
 assert.equal(upgraded.activities[0].title,'Existing custom prompt')
 await go('roster');await p.fill('#nickname','Late arrival');await go('join');await go('back')
 await go('roster');await go('person',0);await p.fill('#edit-nickname','Late rename');await go('editPerson')
 assert((await p.innerText('main')).includes('Late rename'));await go('back')
 await go('options');await p.uncheck('[name=qr]');await go('back');await go('summary')
 assert.equal(await btn('qr').count(),0)
 await go('back')
 const oldPack=p.waitForEvent('filechooser');await go('importPack')
 await (await oldPack).setFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:1,type:'HOTTT-Pack',activities:legacy.activities}))})
 await go('yes');await go('play')
 await move(2);await go('travel','1');await move(0)
 assert(!/Fewer participants|untracked|without tracking/i.test(await p.innerText('main')))
 assert.equal(await p.locator('[data-cast]').count(),3)
 await go('randomCast');await go('begin')
 assert((await p.innerText('article')).includes('Existing custom prompt'))
 await p.emulateMedia({reducedMotion:'no-preference'})
 await go('dice')
 await p.evaluate(()=>{
  const target=document.querySelector('[data-go="check"][data-i="context"]')
  const other=document.querySelector('[data-go="check"][data-i="resource"]')
  target.click();other.click()
 })
 await p.waitForSelector('main:not([aria-busy])',{state:'attached'})
 assert((await p.innerText('dialog')).includes('Context Check'))
 console.log('PASS empty and full passports, intro once, legacy browser migration, late arrival, QR off, insufficient cast and simultaneous input')
 assert.deepEqual(errors,[])
 console.log('PASS PNG, PDF, ZIP, independent QR scan, mobile downloads, malformed fragment, pack isolation and session import')
 }catch(e){console.log((await p.innerText('body')).slice(0,440),errors);await snap('failure');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
