import {cfg,counts,badge,nameOf,localDate} from './tabletop.js'
import {esc,modal,button as b,$} from './ui.js'
import qrcode from '../vendor/qr.js'

let current
const fail=()=>{throw Error('Invalid or unsupported passport. Ask the facilitator to show a fresh code.')}
const earned=d=>d.codes.map(code=>cfg.badges.find(x=>x.code===code))
export function snapshot(s,p){
 const {ra,actor,puzzle}=counts(s,p)
 return {name:nameOf(s,p),color:p.color,session:s.name,date:s.sessionDate||localDate(),ra,actor,puzzle,
  codes:[...p.activityBadges,...p.badges].map(id=>badge(id)?.code).filter(Boolean)}
}
// A strict allowlist deliberately excludes file names, role text and roster IDs.
export function encode(d){
 const raw=JSON.stringify([1,d.name,d.color,d.date,d.ra,d.actor,d.puzzle,d.codes])
 return btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function decode(hash){
 if(!/^#p=[A-Za-z0-9_-]{1,1600}$/.test(hash))fail()
 let row
 try{
  const bytes=Uint8Array.from(atob(hash.slice(3).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
  row=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
 }catch{fail()}
 if(!Array.isArray(row)||row.length!==8||row[0]!==1)fail()
 const [,name,color,date,ra,actor,puzzle,codes]=row
 if(typeof name!=='string'||!name.trim()||name.length>80||!Number.isInteger(color)||!cfg.people.colors[color]||
  typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||
  ![ra,actor,puzzle].every(n=>Number.isInteger(n)&&n>=0)||ra+actor>20||puzzle>4||
  !Array.isArray(codes)||new Set(codes).size!==codes.length||!earned({codes}).every(Boolean))fail()
 return {name,color,date,ra,actor,puzzle,codes,session:'HOTTT training'}
}
export function showQR(s,p){
 if(!s.settings.qr||!s.settings.profiles||!cfg.passports.qrEnabled)return
 const url=new URL('passport.html',location.href)
 url.hash='p='+encode(snapshot(s,p))
 const qr=qrcode(0,'M')
 qr.addData(url.href,'Byte');qr.make()
 modal('Scan for your passport','<div class="qr"><span class="tag"><i class="person" style="--person:'+cfg.people.colors[p.color].hex+'"></i>'+esc(nameOf(s,p))+'</span><a href="'+esc(url.href)+'" target="_blank" rel="noopener" aria-label="Open passport in new tab">'+qr.createSvgTag({cellSize:6,margin:24,scalable:true})+'</a><p>Anyone with this link can see this snapshot. Scan again after earning more badges.</p></div>',b('dismiss','Back'))
}
const images=new Map()
function image(path){
 if(!images.has(path))images.set(path,new Promise(resolve=>{
  const img=new Image()
  img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=path
 }))
 return images.get(path)
}
export function description(d){
 return d.name+' · '+d.session+' · '+d.date+' · '+(d.ra+d.actor+d.puzzle)+' assigned turns · '+d.ra+' responding RA · '+d.actor+' acting · '+d.puzzle+' puzzles. '+earned(d).map(x=>x.name).join(', ')
}
export async function draw(d){
 const {paper,ink,accent,border,title}=cfg.passports
 const canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=1560
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',description(d))
 const c=canvas.getContext('2d')
 c.imageSmoothingEnabled=false
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const text=(value,x,y,size,color=ink,width=1020,pixel=false)=>{
  c.font=pixel?size+'px Hall, monospace':'bold '+size+'px system-ui'
  c.textAlign='center';c.fillStyle=color;c.fillText(value,x,y,width)
 }
 await Promise.all([document.fonts.load('40px Hall').catch(()=>{}),...earned(d).map(x=>image(x.image))])
 rect(0,0,1200,1560,ink);rect(14,14,1172,1532,accent);rect(24,24,1152,1512,paper)
 rect(38,38,1124,116,ink);text(title+' / Passport',600,118,62,accent,1050,true)
 const icon=await image('assets/participants/person.svg')
 rect(72,184,124,124,ink)
 if(icon){
  const stamp=document.createElement('canvas');stamp.width=stamp.height=96
  const pen=stamp.getContext('2d');pen.drawImage(icon,0,0,96,96);pen.globalCompositeOperation='source-in'
  pen.fillStyle=cfg.people.colors[d.color].hex;pen.fillRect(0,0,96,96);c.drawImage(stamp,86,198)
 }
 text(d.name,662,242,54,ink,868)
 text(d.session+'   /   '+d.date,662,297,33,border,870)
 rect(62,342,1076,94,ink)
 ;[[d.ra+d.actor+d.puzzle,'Assigned turns'],[d.ra,'Responding RA'],[d.actor,'Acting'],[d.puzzle,'Puzzles']].forEach(([n,label],i)=>{
  text(n,196+269*i,384,40,accent,220,true);text(label,196+269*i,418,24,paper,244,true)
 })
 async function stamp(b,x,y,w){
  if(!d.codes.includes(b.code)){
   c.strokeStyle='#cbb996';c.lineWidth=3;c.setLineDash([8,7]);c.strokeRect(x-37,y-37,74,74);return
  }
  const img=await image(b.image)
  if(img)c.drawImage(img,x-52,y-52,104,104)
  else text('★',x,y+15,56,border)
  text(b.name,x,y+74,23,ink,w)
 }
 for(const [i,f] of ['1','2','3','4','5','A'].entries()){
  const y=510+135*i
  text(f==='A'?'Tunnel':'Floor '+f,150,y+14,30,border,176,true)
  for(const [j,b] of cfg.badges.filter(b=>b.floor===f).entries())await stamp(b,351+224*j,y,210)
 }
 rect(62,1294,1076,55,border);text('Achievements',600,1333,32,paper,1000,true)
 for(const [i,b] of cfg.badges.filter(x=>x.requires).entries())await stamp(b,150+180*i,1425,164)
 return canvas
}
export function saveFile(blob,filename){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const filename=d=>'HOTTT-Passport-'+(d.name.replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'')||'Participant')
const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Image export failed.'))))
export async function showPassport(s,p){
 const d=snapshot(s,p)
 const canvas=await draw(d)
 current={canvas,d}
 modal('Passport','<div class="book"></div>',(s.settings.downloads?b('png','Download PNG','gold')+b('pdf','Download PDF'):'')+b('dismiss','Back'))
 $('.book').append(canvas)
}
export async function downloadFile(kind,{canvas,d}=current){
 let file=await png(canvas)
 if(kind==='pdf'){
  const {PDFDocument}=await import('../vendor/pdf-lib.esm.min.js')
  const doc=await PDFDocument.create()
  const img=await doc.embedPng(await file.arrayBuffer())
  doc.addPage([600,780]).drawImage(img,{width:600,height:780})
  file=new Blob([await doc.save()],{type:'application/pdf'})
 }
 saveFile(file,filename(d)+'.'+kind)
}
export async function downloadAll(s){
 if(!window.JSZip)await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.onload=resolve;script.onerror=()=>reject(Error('ZIP library unavailable.'))
  script.src='vendor/jszip.min.js';document.head.append(script)
 })
 const zip=new window.JSZip()
 modal('Making passports','<p id="making" role="status"></p>','')
 for(const [i,p] of s.roster.entries()){
  $('#making').textContent=(i+1)+' / '+s.roster.length+' · '+p.name
  const d=snapshot(s,p)
  zip.file(filename(d)+'-'+(i+1)+'.png',await png(await draw(d)))
 }
 saveFile(await zip.generateAsync({type:'blob'}),'HOTTT-Passports.zip')
 $('dialog').close()
}
