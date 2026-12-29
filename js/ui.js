export const $=selector=>document.querySelector(selector)
export const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const button=(id,title,cls='',i='')=>`<button type="button" data-go="${id}" data-i="${esc(i)}" class="${cls}">${title}</button>`
export const back=button('back','‹ Back')
export const panel=(title,body,sub='Hands On Training Tabletop')=>`<section class="panel"><small>${sub}</small><h1>${title}</h1>${body}</section>`
export const packControls=button('importPack','Import Scenario Pack')+button('exportPack','Export Scenario Pack')
export const fullscreen=()=>document.fullscreenEnabled?button('fullscreen','Toggle Fullscreen'):''
export const checked=b=>b?'checked':''
export const wait=ms=>new Promise(r=>setTimeout(r,ms))
export function toggle(k,text,b){return `<label><input type="checkbox" name="${k}" ${checked(b)}> ${text}</label>`}
export const num=(k,text,v,min,max)=>`<label>${text} <input name="${k}" type="number" required value="${v}" min="${min}" max="${max}"></label>`
export function modal(title,body,controls=button('dismiss','Continue','gold')){
 const d=$('dialog')
 d.innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body+'<nav>'+controls+'</nav>'
 if(!d.open)d.showModal()
 d.scrollTop=0
 d.querySelector('input,button')?.focus()
}
export function close(){if($('dialog').open)$('dialog').close()}

