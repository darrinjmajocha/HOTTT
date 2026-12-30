const assert=require('node:assert/strict')
module.exports=async function play(p,id,mode='click',extended=false){
 const press=async sel=>{
  const x=p.locator(sel).first()
  if(mode==='key'){await x.focus();await p.keyboard.press('Enter')}
  else if(mode==='touch')await x.tap()
  else await x.click()
  await p.waitForSelector('main:not([aria-busy])',{state:'attached'})
 }
 const op=(k,i='')=>press('[data-go="board"][data-i="'+k+'|'+i+'"]')
 const place=async(i,j)=>{await op('pick',i);await op('place',j)}
 if(extended){
  await press('main [data-go=complete]');await press('dialog [data-go=dismiss]')
  await op('reset');await press('dialog [data-go=dismiss]')
  if(id!=='A1'){await op('hint');await press('dialog [data-go=dismiss]');await op('check');await op('retry')}
 }
 if(id==='A3'){
  for(let i=0;i<5;i++)for(const k of ['portal','action']){
   const choose=async()=>{await op(k==='portal'?'system':'form',i);await op(k,i+'|'+i)}
   await choose()
   if(i===0&&k==='portal'&&extended){await op('undo');await choose()}
  }
 }else{
  const dest={A1:[0,2,0,1,0,2,1,1,0,2],A2:[0,1,2,3,3],A4:[0,1,2,3,4,5]}[id]
  for(const [i,j] of dest.entries()){
   await place(i,j)
   if(i===0&&extended){await op('undo');await place(i,j)}
  }
 }
 await op('check')
 if(id==='A3'){
  if(extended){
   await op('open')
   const e=require('../data/default-puzzles.json')[2].training.board.extension
   for(const [i,x] of e.issues.entries()){await op('phrase',x.start);await op('repair',i)}
   assert((await p.innerText('.board')).includes('8/8'))
   await op('close')
  }else await op('skip')
 }
 await op('confirm')
}
