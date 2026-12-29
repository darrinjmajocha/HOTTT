// This route never imports storage or reads the facilitator's save.
import {cfg} from './tabletop.js'
import {draw,decode,downloadFile} from './passport.js'
const book=document.querySelector('.book')
async function open(){
 try{
  for(const key of ['badges','participants','passports']){
   cfg[key==='participants'?'people':key]=await (await fetch('config/'+key+'.json')).json()
  }
  const d=decode(location.hash),canvas=await draw(d)
  book.replaceChildren(canvas)
  document.querySelector('nav').hidden=false
  for(const b of document.querySelectorAll('button'))b.onclick=async()=>{
   try{await downloadFile(b.id,{canvas,d})}catch{document.querySelector('p').textContent='Download unavailable. Try opening the link in your browser.'}
  }
 }catch(e){book.textContent='Could not load this passport. Check the link or request a new QR code.'}
}
window.onhashchange=()=>location.reload()
open()
