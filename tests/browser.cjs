// Optional development harness. Run from the HOTTT directory with Playwright available.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const server=require('./server.cjs')
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/training-demo/'
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('/audio/'))errors.push(r.url())})
 p.setDefaultTimeout(10000)
 const btn=(id,i)=>p.locator('[data-go="'+id+'"]'+(i==null?'':'[data-i="'+i+'"]')).first()
 // Shorten only the broad flow suite. The motion page uses production timing.
 await p.route('**/config/transitions.json',r=>r.fulfill({json:{...JSON.parse(fs.readFileSync('config/transitions.json')),floorBlack:20}}))
 const go=async(...args)=>{
  await btn(...args).click()
  await p.waitForSelector('main:not([aria-busy])',{state:'attached'})
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('HOTTT:1:/training-demo/:0')))
 const reopen=async()=>{await p.reload();await go('start');await go('slot',0);await go('play')}
 const file=async(id,data)=>{
  const chooser=p.waitForEvent('filechooser')
  await go(id)
  await (await chooser).setFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 }
 await p.goto(url);await btn('start').waitFor();await p.keyboard.press('Enter')
 await btn('slot',0).waitFor()
 assert.equal(await p.locator('.slot').count(),4)
 for(const i of [1,2,3,0]){await go('slot',i);await go('reset');await go('dismiss');await go('back')}
 await go('slot',0);await go('rename');await p.fill('#name','Morning');await go('named')
 const custom=JSON.parse(fs.readFileSync('examples/example-scenario-pack.json'))
 custom.activities[0].id='legacy-free'
 delete custom.activities[0].training
 await file('importPack',custom);await go('yes')
 await go('manage');await go('edit',0)
 await p.fill('[name=title]','<b>Private title</b>');await go('back');await go('dismiss')
 await go('add');await p.locator('[name=role]').last().fill('Guest');await go('saveEdit');await go('back')
 await go('options')
 assert.equal(await p.inputValue('[name=musicVolume]'),'30')
 assert.equal(await p.inputValue('[name=sfxVolume]'),'100')
 await p.uncheck('[name=randomize]');await p.uncheck('[name=sfx]')
 await p.selectOption('[name=timer]','Elapsed');await p.selectOption('[name=textSize]','Extra Large')
 await go('back');await go('play');await go('skip');await go('dismiss')
 assert(!(await p.locator('main').innerHTML()).includes('Private'))
 await go('dest',2);await go('travel','3');assert((await p.innerText('#locked')).includes('Floor 2'));await go('dismiss')
 for(const [width,height] of [[1280,720],[1366,768],[1920,1080],[2560,1440],[3840,2160]]){
  await p.setViewportSize({width,height})
  const [ratio,delta,overflow]=await p.evaluate(()=>{
   const box=q=>document.querySelector(q).getBoundingClientRect()
   const a=box('.scene'),b=box('#actor'),c=box('.door[data-i="2"]')
   return [a.width/a.height,Math.abs(b.left+b.width/2-c.left-c.width/2),document.querySelector('main').scrollWidth-innerWidth]
  })
  assert(Math.abs(ratio-3)<.01&&delta<1&&overflow<=1)
 }
 await p.setViewportSize({width:1280,height:720})
 const move=async i=>{await go('dest',i);await p.waitForTimeout(300)}
 await move(0);await go('dest',0);await go('begin')
 assert.equal(await p.innerText('article h1'),'<b>Private title</b>')
 assert.equal(await p.locator('article h1 b').count(),0)
 await go('tick');await go('dice');await go('free')
 for(const n of [4,6,8,10,12,20,100]){
  await go('roll',n);const v=Number((await p.innerText('#die')).split(/\s+/).pop());assert(v>=1&&v<=n)
 }
 await p.waitForTimeout(1100);await go('dismiss');await go('tick');assert.notEqual(await p.innerText('#clock'),'00:00')
 await go('resetTimer');await go('leave');assert.equal((await state()).completed.length,0)
 await go('dest',0);await go('begin');await reopen();await go('complete')
 const before=await state()
 assert.deepEqual(before.pending,['2'])
 await reopen();await go('leave');await go('ack');await reopen()
 assert.deepEqual((await state()).rooms,before.rooms)
 await go('dest',0);assert.equal(await btn('complete').count(),0)
 await go('review');await go('leave')
 assert.equal((await state()).completed.length,1)
 await go('pause');await go('files');await go('slot',0)
 const event=p.waitForEvent('download');await go('export')
 const data=JSON.parse(fs.readFileSync(await (await event).path()))
 await go('back');await go('slot',1);await file('import',data)
 await p.waitForFunction(()=>document.querySelector('h1').textContent==='Morning')
 await file('import',{...data,schema:4});await go('dismiss')
 await file('importPack',JSON.parse(fs.readFileSync('examples/example-scenario-pack.json')));await go('dismiss')
 await go('play');await go('pause');await go('files');await go('slot',1);await go('reset');await go('yes')
 assert.equal((await state()).name,'Morning')
 console.log('PASS menus, slots, editor, hidden content, timer, dice, review, reload, import/export, sizes')
 await go('slot',0);await go('play')
 for(const f of ['1','2','3','4','5','A']){
  if(f!=='1'){await move(2);await go('dest',2);await go('travel',f)}
  for(const i of [0,1,3,4]){
   if(f==='1'&&i===0)continue
   await move(i);await go('dest',i)
   const a=(await state()).activities.find(a=>a.id===(f==='A'?'A'+([0,1,3,4].indexOf(i)+1):'S'+String((Number(f)-1)*4+[0,1,3,4].indexOf(i)+1).padStart(2,'0')))
   assert(!(await p.innerText('main')).replace(a.notice,'').includes(a.title),a.id)
   await go('begin')
   assert.equal(await p.innerText('article h1'),a.title)
   assert((await p.innerText('article')).includes(a.description))
   if(f==='A')await require('./play-board.cjs')(p,a.id)
   await go('complete');await go('yes')
   assert((await p.textContent('article')).includes(a.debrief))
   if(i===4){
    await btn('leave').click()
    await p.waitForSelector('#actor[src*="07_wave"]')
    await p.waitForSelector('main:not([aria-busy])',{state:'attached'})
    assert((await p.getAttribute('#actor','src')).includes('01_walk'))
   }else await go('leave')
   if(f==='1'&&i===3)assert.equal(await p.innerText('dialog p'),'Consider exploring the A*Tunnel level! The tunnels feature various team puzzles for the group to work together on!')
   if(await p.locator('dialog[open]').count())await go('ack')
  }
  assert.equal(await p.locator('.spot.done').count(),4)
  assert.equal(await p.locator('.door[aria-label$="completed"]').count(),4)
  assert(await p.locator('.spot.done').evaluateAll(spots=>spots.every(el=>{
   const marker=el.getBoundingClientRect(),door=el.nextElementSibling.getBoundingClientRect()
   return getComputedStyle(el).backgroundImage.includes('completed.svg')&&
    Math.abs(marker.left+marker.width/2-door.left-door.width/2)<1
  })))
 }
 const end=await state()
 assert.equal(end.completed.length,24)
 assert.deepEqual(end.seen,['2','tunnel','3','4','5','milestone','full'])
 console.log('PASS 24 activities and all notifications')
 await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('quota')}})
 await p.goto(url);await go('start');await go('slot',3);await go('play');await go('skip');await go('dismiss')
 assert(await p.isVisible('#warning'));await go('pause');await go('options');await go('export')
 // Route a generated mono 8 kHz WAV into a configured source without shipping media.
 const wav=Buffer.alloc(16044)
 wav.write('RIFF');wav.writeUInt32LE(16036,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
 for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])wav.writeUInt16LE(v,i)
 wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.write('data',36);wav.writeUInt32LE(16000,40)
 for(let i=0;i<8000;i++)wav.writeInt16LE(Math.round(800*Math.sin(i*Math.PI/20)),44+2*i)
 await p.route('**/tone.wav',r=>r.fulfill({body:wav,contentType:'audio/wav'}))
 const loop=await p.evaluate(async()=>{
  const a=await import('./js/audio.js')
  const original=AudioBufferSourceNode.prototype.start
  let values
  AudioBufferSourceNode.prototype.start=function(...args){values=[this.loop,this.loopStart,this.loopEnd,args[1]];return original.apply(this,args)}
  a.init({tracks:{test:{src:'tone.wav',loop:true,loopStart:.25,loopEnd:.75,volume:.02}},effects:{},fadeIn:10,fadeOut:10},{music:true,musicVolume:50,sfx:false,sfxVolume:0})
  await a.music('test')
  await new Promise(resolve=>setTimeout(resolve,1420))
  a.music(null)
  return values
 })
 assert.deepEqual(loop,[true,.25,.75,0])
 assert.deepEqual(errors,[])
 console.log('PASS storage fallback, missing audio, generated WAV loop and subdirectory paths')
 const motion=await browser.newPage({reducedMotion:'no-preference',viewport:{width:1366,height:768}})
 motion.on('pageerror',e=>errors.push(e.message))
 motion.setDefaultTimeout(10000)
 const click=(key,i)=>motion.click('[data-go="'+key+'"]'+(i===undefined?'':'[data-i="'+i+'"]'))
 const delay=ms=>motion.waitForTimeout(ms)
 await motion.addInitScript(()=>{
  window.cues=[]
  const original=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop)window.cues.push({time:performance.now(),opacity:getComputedStyle(document.querySelector('main')).opacity,start:this.loopStart,end:this.loopEnd,duration:this.buffer.duration})
   return original.apply(this,args)
  }
 })
 await motion.goto(url);await click('start');await delay(1100)
 await click('slot',0);await delay(220)
 const entrance=async(key,i)=>{
  const before=await motion.evaluate(()=>window.cues.length)
  await click(key,i)
  await motion.waitForFunction(()=>{
   const el=document.querySelector('main.floor.black')
   return el&&getComputedStyle(el).opacity==='0'
  })
  const black=await motion.evaluate(()=>performance.now())
  await motion.waitForFunction(()=>document.querySelector('main.floor:not(.black)'))
  const reveal=await motion.evaluate(()=>performance.now())
  const cues=await motion.evaluate(()=>window.cues)
  assert.equal(cues.length,before+1)
  const cue=cues.at(-1)
  assert.equal(+cue.opacity,0)
  assert(Math.abs(cue.time-black-1500)<180&&Math.abs(reveal-cue.time-1500)<180,JSON.stringify({cue,black,reveal}))
  console.log(key,'black interval',Math.round(reveal-black),'ms, music after',Math.round(cue.time-black),'ms')
  await motion.waitForSelector('main:not([aria-busy])',{state:'attached'})
 }
 await click('play');await delay(220);await entrance('skip');await click('dismiss')
 await motion.waitForFunction(()=>document.querySelector('#actor').style.transform.includes('scaleX(-1)'))
 assert(await motion.evaluate(()=>{
  const actor=document.querySelector('#actor'),a=actor.getBoundingClientRect(),d=document.querySelector('.door[data-i="2"]').getBoundingClientRect()
  return actor.src.includes('01_walk')&&Math.abs(a.left+a.width/2-d.left-d.width/2)<1
 }))
 const cueCount=await motion.evaluate(()=>window.cues.length)
 await click('pause')
 await motion.evaluate(()=>{
  window.blackout=false
  const main=document.querySelector('main')
  new MutationObserver(()=>{if(main.classList.contains('black'))window.blackout=true}).observe(main,{attributes:true,attributeFilter:['class']})
 })
 await click('resume')
 await motion.waitForSelector('main.floor:not([aria-busy])',{timeout:900})
 assert.deepEqual(await motion.evaluate(()=>[window.blackout,window.cues.length]),[false,cueCount])
 console.log('PASS immediate menu resume without blackout or audio restart')
 const walk=async(i,expected)=>{
  const ms=await motion.evaluate(i=>new Promise(resolve=>{
   const marker=document.querySelectorAll('.track i')[i]
   const observer=new MutationObserver(()=>{
    if(marker.classList.contains('here')){
     observer.disconnect();resolve(Math.round(performance.now()-begin))
    }
   })
   observer.observe(marker,{attributes:true})
   const begin=performance.now()
   document.querySelector('.door[data-i="'+i+'"]').click()
   setTimeout(()=>resolve(-1),4000)
  }),i)
  assert(Math.abs(ms-expected)<180,'movement '+ms)
  console.log('Travel to marker',i,ms,'ms')
 }
 await walk(1,500);await walk(0,500);await walk(4,2000)
 await click('dest',4);await delay(160);assert((await motion.getAttribute('#actor','src')).includes('31_wave'))
 await delay(1600);await click('begin');await entrance('leave');await walk(2,1000)
 await click('dest',2)
 const trip=entrance('travel','A');await delay(250)
 assert((await motion.getAttribute('#actor','src')).includes('17_idle'))
 await trip;assert((await motion.innerText('.hall h1')).includes('Tunnel'))
 await walk(1,500);await click('dest',1);await delay(1700)
 await click('begin');await require('./play-board.cjs')(motion,'A2');await click('complete');await click('yes');await entrance('leave')
 await click('dest',1);await delay(1700);await click('review');await entrance('leave')
 const points=await motion.evaluate(async()=>{
  const audio=await import('./js/audio.js')
  for(const f of ['1','2','3','4','5','A'])await audio.music(f)
  return window.cues.slice(-6)
 })
 const tracks=JSON.parse(fs.readFileSync('config/audio.json')).tracks
 for(const [i,key] of ['1','2','3','4','5','A'].entries()){
  const t=tracks[key],actual=points[i]
  if(key==='2'){
   assert.equal(actual.start,0)
   assert.equal(actual.end,actual.duration)
  }else{
   assert(Math.abs(actual.start-t.loopStartSample/t.sampleRate)<.00001)
   assert(Math.abs(actual.end-Math.min(actual.duration,t.loopEndSample/t.sampleRate))<.00001)
  }
  console.log('Decoded',key,actual.start,actual.end,actual.duration)
 }
 await click('pause')
 await motion.evaluate(()=>{
  window.blackout=false
  window.fadeFrames=[]
  const main=document.querySelector('main')
  main.addEventListener('transitionend',e=>{if(e.target===main&&e.propertyName==='opacity')window.fadeFrames.push(+getComputedStyle(main).opacity)})
 })
 await click('files')
 await motion.waitForSelector('main.files:not([aria-busy])')
 await motion.waitForFunction(()=>window.fadeFrames.includes(1))
 assert(await motion.evaluate(()=>window.blackout&&document.querySelector('main.files')&&getComputedStyle(document.querySelector('main')).opacity==='1'))
 console.log('PASS fade through black to File Select')
 assert.deepEqual(errors,[])
 console.log('PASS normal movement, wave, return, elevator frame and arrival')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
