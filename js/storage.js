import {portable} from './training.js'
import {validateSave} from './model.js'
const prefix='HOTTT:1:'+location.pathname.replace(/index\.html$/,'')+':'
export const slots=[],broken=new Set()
function warn(){
 document.querySelector('#warning').hidden=false
}
export function loadSlots(){
 // Keep the original namespace so legacy saves can be migrated in memory.
 for(let i=0;i<4;i++){
  let data
  try{data=localStorage.getItem(prefix+i)}catch{warn()}
  try{slots[i]=data?validateSave(JSON.parse(data)):null}
  catch{broken.add(i);slots[i]=null}
 }
}
export function store(i,s){
 slots[i]=s
 broken.delete(i)
 try{
  if(s)localStorage.setItem(prefix+i,JSON.stringify(s))
  else localStorage.removeItem(prefix+i)
 }catch{warn()}
}
export function download(s,pack=false){
 const data=pack?{type:'HOTTT-Pack',schema:2,activities:s.activities}:portable(s)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=pack?'HOTTT-Scenario-Pack.json':'HOTTT-Save-'+s.name.replace(/[^a-z0-9 -]/gi,'_')+'-'+new Date().toISOString().slice(0,10)+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
