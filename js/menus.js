import {cfg} from './tabletop.js'
import {stats,label,floors,accessible,version} from './model.js'
import {slots,broken} from './storage.js'
import {esc,button,back,panel,packControls,fullscreen} from './ui.js'
export const title=()=>`<section class="title"><small>Center for Residence Life &nbsp; / &nbsp; RIT</small>
 <h1><img src="assets/ui/hottt.svg" alt="HOTTT">Hands On Training Tabletop</h1>
 <div>${button('start','▶ Start','gold')}<p>Press Enter to Start</p></div>
 <img class="tiger" src="assets/sprites/ritchie/31_wave_front_variant3_01.png" alt="RITchie">
 <span>v${version}</span></section>`
export function files(){
 return panel('File Select','<div class="grid slots">'+Array.from({length:4},(_,i)=>{
  const s=slots[i],t=s&&stats(s),highest=s&&floors.slice(0,5).filter(f=>accessible(s,f)).pop()
  return button('slot',`<img alt="" src="assets/ui/icon-${i}.svg"><small>Slot 0${i+1} / ${broken.has(i)?'Unreadable':s?.lastPlayed?'Continue':'New Game'}</small>
  <b>${s?esc(s.name):broken.has(i)?'Recovery':'Empty file'}</b>
  <span>Last played · ${s?.lastPlayed?new Date(s.lastPlayed).toLocaleDateString():'—'}</span>
  <span>Floor ${highest||1} open · ${t?.r||0} scenarios · ${t?.p||0} puzzles</span>
  <progress value="${t?.percent||0}" max="100"></progress> ${t?.percent||0}%`,'slot '+(s?'used':''),i)
 }).join('')+'</div><nav>'+button('pick','Import Save')+back+'</nav>')
}
export function menu(s,i,paused){
 const controls=paused?button('resume','Resume','gold')+button('options','Options')+button('manage','Scenario Management')+button('export','Export Save')+button('help','View Instructions')+fullscreen()+button('files','Return to File Select'):
 button('play',s.lastPlayed?'Continue':'Play','gold')+button('options','Options')+button('manage','Scenario Management')+packControls+button('import','Import Save')+button('export','Export Save')+button('rename','Rename File')+button('reset','Reset File')+back
 return panel(esc(s.name),'<div class="grid">'+controls+'</div><nav>'+button('roster','Participants')+button('summary','Session Summary')+'</nav>',(paused?'Session Menu':'Slot 0'+(i+1))+' / '+stats(s).percent+'% complete')
}
export function elevator(s){
 return '<div class="lift">'+['5','4','3','2','1','A'].map(f=>{
  const t=stats(s,f),here=f===s.floor,open=accessible(s,f)
  return button('travel',`<span>${open?f==='A'?'🧩':'◆':'🔒'} ${f==='A'?'Tunnel':label(f)}</span><span>${here?'Here':open?'Open':'Locked'} · ${t.n}/${t.total} ${t.full?'✓':''}</span>`,here?'gold':open?'':'locked',f)
 }).join('')+'</div><p id="locked" role="status"></p>'
}
export function helpText(s){
 const c=cfg.training
 return '<h3>Say or sign</h3><p>'+esc(c.opening)+'</p><ul>'+c.beforePlay.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p>On numbered floors, Roll for RA invites someone on the roster to choose a door. Select a door or machine to move. Select it again to prepare. For scenarios, choose Role-Play or Talk-Through and adjust the responding RAs before starting. Use the elevator to change floors. The Tunnel is open from the start. The RC selects Complete after the activity. Checked rooms stay available for review.</p><p>Use arrows or Tab to focus, Enter to select, Esc for Back or Menu, and F for fullscreen.</p><label><input type="checkbox" id="verified" '+(s.verified?'checked':'')+'> RC checked local contacts, duty and emergency procedures, reporting wording, attendance and any staff list for this session.</label>'
}
export function notice(s,k){
 const t=stats(s),full=k==='full'
 if(!full&&k!=='milestone')return [label(k)+' Unlocked!','<p>The elevator can now take you to '+label(k)+'.</p>',button('ack','Continue','gold')]
 return [full?'100% Complete!':'Training Milestone Reached!',`<p>${full?'Congratulations! You’ve completed every available activity.':'You’ve reached the Floor 5 goal. Keep exploring or finish here.'}</p><p>${t.r} scenarios · ${t.p} puzzles · ${t.total-t.n} remaining</p>${full?'<div class="grid">'+floors.map(f=>label(f)+' · '+stats(s,f).n+'/'+stats(s,f).total).map(x=>'<b>'+x+'</b>').join('')+'</div>':''}`,button('ack','Continue Exploring','gold')+button('noticeSummary','Session Summary')+button('end','Return to File Menu')+(full?button('export','Export Save'):'')]
}
