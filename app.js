"use strict";
const paths={
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 chart:'<path d="M4 20V4M4 20h17M8 16v-4m5 4V7m5 9V9"/>',
 sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="10" cy="18" r="2" fill="white"/>',
 spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
 shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3.5-2 5-5m3-5c1-2 2.5-2 4-2h3m-4-4 4 4-4 4"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 low:'<path d="M3 14h4l3-5 4 8 3-3h4"/>',
 medium:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
 high:'<path d="m3 13 6-8-1 7 5-2-7 10m11-16-3 6 5-1-3 8"/>',
 Home:'<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-7h4v7"/>',
 Focus:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 Digital:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
 Wellbeing:'<path d="M12 20S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11z"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.spark)+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const seed=[
 ['Clear a tiny surface','Choose one small surface and put away the items that don’t belong. ',5,'low','Home'],
 ['Close three tabs','Review three open browser tabs. Bookmark anything useful and close the rest.',3,'low','Digital'],
 ['Write a next step','Pick one unfinished project and write down its smallest next action.',3,'low','Focus'],
 ['Refresh your water','Refill your water bottle and take a few comfortable sips.',2,'low','Wellbeing'],
 ['Sort a download pile','Rename or delete five files in your downloads folder.',7,'medium','Digital'],
 ['Plan tomorrow’s top three','Write down three priorities for tomorrow, in order.',5,'medium','Focus'],
 ['Reset your desk','Put away loose items and wipe down your workspace.',10,'medium','Home'],
 ['Take a movement break','Choose a comfortable stretch or short walk and return when ready.',5,'medium','Wellbeing'],
 ['Organize a folder','Pick one digital folder and sort its contents into clear groups.',15,'high','Digital'],
 ['Outline a mini project','Sketch the goal, first milestone and next three actions for a project.',15,'high','Focus'],
 ['Tidy one shelf','Empty one shelf, sort the items and put back what belongs there.',20,'high','Home'],
 ['Prepare a snack','Choose and prepare a snack that works for you, then clean up.',10,'medium','Wellbeing'],
 ['Capture loose thoughts','Write down everything competing for your attention, then pick one item.',8,'medium','Focus'],
 ['Clear notifications','Review notifications and dismiss the ones that need no action.',4,'low','Digital'],
 ['Fold a small load','Fold a small batch of clean laundry and put it away.',12,'high','Home'],
 ['Take a quiet pause','Sit comfortably and take a few unhurried breaths.',2,'low','Wellbeing']
].map(([title,description,minutes,energy,category],i)=>({id:'seed-'+i,title,description,minutes,energy,category}));
const categories=['Home','Focus','Digital','Wellbeing'], levels=['low','medium','high'];
const key='pocketsprint-v1';
let data={custom:[],wins:[]};
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.custom)&&Array.isArray(saved.wins))data=saved}catch(e){}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch(e){toast('Storage unavailable. Changes will last for this visit only.')}}
const $=id=>document.getElementById(id);
const all=()=>[...seed,...data.custom];
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let minutes=5, energy='medium', picked=null, view='home', toastTimeout;
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').classList.remove('show'),2800)}
function choices(){
 $('time-options').innerHTML=[2,5,10,15,30].map(n=>'<button class="choice '+(n===minutes?'selected':'')+'" aria-pressed="'+(n===minutes)+'" data-minutes="'+n+'">'+n+'m</button>').join('');
 $('energy-options').innerHTML=levels.map(l=>'<button class="choice '+(l===energy?'selected':'')+'" aria-pressed="'+(l===energy)+'" data-energy="'+l+'"><span data-icon="'+l+'">'+icon(l)+'</span>'+l[0].toUpperCase()+l.slice(1)+'</button>').join('');
}
function eligible(){return all().filter(t=>t.minutes<=minutes&&levels.indexOf(t.energy)<=levels.indexOf(energy))}
function pick(){const list=eligible();const alternatives=list.filter(t=>t.id!==picked?.id);picked=(alternatives.length?alternatives:list)[Math.floor(Math.random()*(alternatives.length||list.length))]||null;renderPick()}
function chips(t){return '<div class="chips"><span class="chip">'+t.minutes+' min</span><span class="chip">'+escapeHtml(t.energy)+' energy</span><span class="chip">'+escapeHtml(t.category)+'</span></div>'}
function renderPick(){
 if(!picked){$('pick-content').innerHTML='<p class="empty">No tasks fit this window. Try more time or energy.</p>';return}
 const t=picked;
 $('pick-content').innerHTML='<div class="pick-icon cat-'+t.category+'">'+icon(t.category)+'</div><h3 class="pick-title">'+escapeHtml(t.title)+'</h3><p class="pick-desc">'+escapeHtml(t.description)+'</p>'+chips(t)+'<button class="primary" id="start-pick"><span data-icon="clock">'+icon('clock')+'</span> Start sprint</button>';
 $('start-pick').onclick=()=>start(t);
}
function card(t){return '<article class="task-card"><div class="pick-icon cat-'+t.category+'">'+icon(t.category)+'</div><h3>'+escapeHtml(t.title)+'</h3><p>'+escapeHtml(t.description)+'</p>'+chips(t)+'<button class="text-button" data-start="'+escapeHtml(t.id)+'">Start sprint '+icon('arrow')+'</button></article>'}
function renderQuick(){const candidates=all().filter(t=>t.id!==picked?.id);$('quick-list').innerHTML=[candidates[1],candidates[4],candidates[7]].filter(Boolean).map(card).join('')}
function renderLibrary(){
 const q=$('search').value.trim().toLowerCase(), c=$('category').value;
 const list=all().filter(t=>(c==='All'||t.category===c)&&[t.title,t.description,t.category,t.energy].join(' ').toLowerCase().includes(q));
 $('library-list').innerHTML=list.length?list.map(card).join(''):'<p class="empty">No matching tasks. Try another search or category.</p>';
}
function renderHistory(){
 const wins=data.wins, total=wins.reduce((n,w)=>n+w.minutes,0);
 const days=new Set(wins.map(w=>new Date(w.date).toLocaleDateString())).size;
 $('stats').innerHTML=[[wins.length,'Completed sprints'],[total,'Planned minutes completed'],[days,'Active days']].map(([n,l])=>'<div class="stat"><strong>'+n+'</strong><span>'+l+'</span></div>').join('');
 $('history-list').innerHTML='<h2>Recent wins</h2>'+(wins.length?wins.slice(0,100).map(w=>'<div class="history-row"><div><strong>'+escapeHtml(w.title)+'</strong><div class="muted">'+new Date(w.date).toLocaleString()+'</div></div><span class="chip">'+w.minutes+' min</span></div>').join(''):'<p class="empty">Your first completed sprint will appear here.</p>');
}
function navigate(v){
 if(!['home','library','history'].includes(v))v='home';
 view=v;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==v+'-view');
 document.querySelectorAll('.nav-item').forEach(el=>{el.classList.toggle('active',el.dataset.view===v);if(el.dataset.view===v)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 $('crumb').textContent={home:'Sprint desk',library:'Task library',history:'Win history'}[v];
 if(v==='library')renderLibrary();if(v==='history')renderHistory();
}
document.addEventListener('click',e=>{
 const v=e.target.closest('[data-view]');if(v){location.hash=v.dataset.view;navigate(v.dataset.view);return}
 const m=e.target.closest('[data-minutes]'),en=e.target.closest('[data-energy]');
 if(m||en){if(m)minutes=Number(m.dataset.minutes);if(en)energy=en.dataset.energy;choices();pick();renderQuick();return}
 const s=e.target.closest('[data-start]');if(s){const t=all().find(x=>x.id===s.dataset.start);if(t)start(t);return}
 const close=e.target.closest('[data-close]');if(close)$(close.dataset.close).close();
});
$('shuffle').onclick=()=>{pick();renderQuick()};
$('category').innerHTML=['All',...categories].map(c=>'<option>'+c+'</option>').join('');
$('search').oninput=renderLibrary;$('category').onchange=renderLibrary;
$('add-task').onclick=()=>$('task-dialog').showModal();
$('task-form').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);
 const title=f.get('title').trim(),description=f.get('description').trim(),m=Number(f.get('minutes'));
 if(!title||!description||!Number.isInteger(m)||m<1||m>60){toast('Please enter a task name, instructions and valid minutes.');return}
 data.custom.push({id:'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),title,description,minutes:m,energy:f.get('energy'),category:f.get('category')});
 save();e.currentTarget.reset();$('task-dialog').close();$('search').value='';$('category').value='All';renderLibrary();toast('Task saved to your library.');
};
let current=null, remaining=0, deadline=0, running=false, interval;
function updateTimer(){
 if(!current)return;
 if(running)remaining=Math.max(0,deadline-Date.now());
 const seconds=Math.ceil(remaining/1000);
 $('timer-display').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 $('timer-ring').style.setProperty('--progress',(remaining/(current.minutes*60000)*100)+'%');
 if(running&&remaining===0){running=false;clearInterval(interval);$('timer-status').textContent='Time is up';$('pause').textContent='Restart';}
}
function start(t){
 clearInterval(interval);current=t;remaining=t.minutes*60000;running=true;deadline=Date.now()+remaining;
 $('timer-title').textContent=t.title;$('timer-status').textContent='Sprint running';$('pause').textContent='Pause';
 updateTimer();$('sprint-dialog').showModal();interval=setInterval(updateTimer,250);
}
$('pause').onclick=()=>{
 if(!current)return;
 if(running){updateTimer();running=false;clearInterval(interval);$('pause').textContent=remaining?'Resume':'Restart';$('timer-status').textContent=remaining?'Paused':'Time is up'}
 else{if(!remaining)remaining=current.minutes*60000;deadline=Date.now()+remaining;running=true;$('pause').textContent='Pause';$('timer-status').textContent='Sprint running';clearInterval(interval);interval=setInterval(updateTimer,250)}updateTimer();
};
$('complete').onclick=()=>{
 if(!current)return;
 data.wins.unshift({title:current.title,minutes:current.minutes,date:new Date().toISOString()});save();
 $('sprint-dialog').close();if(view==='history')renderHistory();toast('Small win recorded!');
};
$('sprint-dialog').addEventListener('close',()=>{clearInterval(interval);running=false;current=null});
$('today').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(new Date());
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
choices();pick();renderQuick();navigate(location.hash.slice(1));
