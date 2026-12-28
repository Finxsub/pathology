'use strict';
const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal');
let topics, icons, current = [], indices = [], activeTab = 'micro', filter = '', labels = true;
let subject = 'Pathology', view = '', toastTimer, lastQuery = '';
const personal = (() => {
  try { return JSON.parse(localStorage.pathscope || 'null') || {saved:[],stats:{}}; }
  catch { return {saved:[],stats:{}}; }
})();
function write() {
  try { localStorage.pathscope = JSON.stringify(personal); }
  catch { notify('Progress is available only for this session.'); }
}
function notify(text) {
  clearTimeout(toastTimer);
  $('#notice').textContent = text;
  toastTimer = setTimeout(() => $('#notice').textContent = '',2500);
}
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function shuffle(list) {
  const a = [...list];
  for(let i = a.length - 1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function saveResult(id,correct) {
  const s=personal.stats[id] ||= {right:0,total:0,miss:false};
  s.total++;
  if(correct) s.right++;
  s.miss=!correct;
  write();
}
const mediaUrl = src => window.bundle?.files[src] || src;
const icon = (name,size=18) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+(icons[name] || '')+'</svg>';
const find = id => topics.find(t=>t.id===id);
const saved = id => personal.saved.includes(id);
const button = (action,i,label,primary=false) => `<button class="btn ${primary?'primary':''}" data-act="${action}">${icon(i,17)}${label}</button>`;
const small = (act,i,name,css='') => `<button class="tiny ${css}" data-act="${act}" aria-label="${name}" title="${name}">${icon(i,17)}</button>`;
const link = (hash,i,title,primary=false) => `<a href="#${hash}" class="btn ${primary?'primary':''}">${icon(i,17)}${title}</a>`;
const heading = (trail,name,actions) => `<div class="heading"><div><div class="crumb">${trail.join(icon('chevron-right',14))}</div><h1>${name}</h1></div><div class="actions">${actions}</div></div>`;
const list = a => '<ul class="bullets">'+a.map(v=>`<li>${escapeHtml(v)}</li>`).join('')+'</ul>';
const pairKey = a => a.map(t=>t.id).sort().join(',');
const practice = (arr,mode='spotter') => 'spotter/'+mode+'/'+arr.map(t=>t.id).join(',');
const aliases={p14:'SCC',p21:'BCC rodent ulcer',p11:'BPH',p20:'GCT osteoclastoma',p23:'GBM glioblastoma multiforme',p17:'fibroid',p25:'neurilemmoma',p26:'RB',m26:'TSI',m27:'AST'};
async function load() {
  const keys=['icons','pathology','microbiology','pins','media','extra'];
  const data=await Promise.all(keys.map(async key=>{
    if(window.bundle) return window.bundle.data[key];
    const r=await fetch('data/'+key+'.json');
    if(!r.ok) throw Error(key);
    return r.json();
  }));
  const [symbols,path,micro,pins,media,extra]=data;
  icons=symbols;
  const lab=micro.map(([n,title,group,clue,detail,differential])=>({
    id:'m'+n,title,group,kind:'Microbiology',pages:[n],clues:[clue,detail],differential,micro:[clue,detail],gross:[],cases:[],viva:[]
  }));
  topics=[...path,...lab];
  for(const t of topics){
    const isPath=t.id.startsWith('p');
    t.subject=isPath?'Pathology':'Microbiology';
    t.tumor=isPath&&Number(t.id.slice(1))>=13;
    const keys=t.pages.map(n=>t.id[0]+n);
    t.images=Object.entries(media).filter(([,m])=>keys.includes(m.page)).map(([id,m])=>({
      id,...m,pins:pins[id]||[],type:!isPath?'lab':m.page===t.id?'micro':'gross'
    })).concat(extra.filter(m=>m.topic===t.id).map(m=>({...m,external:true})));
    t.query=[t.title,t.group,t.kind,t.subject,aliases[t.id]||'',...t.clues,...t.micro,...t.gross,t.differential,...t.images.flatMap(m=>m.pins.map(p=>p[2]))].join(' ').toLowerCase();
  }
  window.study={topics,icon,saveResult,stats:personal.stats,shuffle,mediaUrl};
  route();
}
function navbar(){
  const items=[['atlas','layout-grid','Atlas'],['compare','columns-2','Compare'],['spotter','scan-eye','Spotter'],['saved','bookmark','Saved']];
  $('#header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#atlas"><img src="${mediaUrl('logo.svg')}" width="39" alt="">Pathscope<span>by Subash</span></a>
    <nav>${items.map(([id,i,n])=>`<a class="navitem ${id===(view==='slide'?'atlas':view)?'active':''}" href="#${id}">${icon(i)}${n}</a>`).join('')}</nav>
    <button class="search" data-act="search" aria-label="Search slides and features">${icon('search',17)}<span>Search slides, features…</span><kbd>/</kbd></button>
  </div>`;
}
const groups = {
  Pathology:['Epithelial tumors','Soft tissue & bone tumors','CNS & eye tumors','Cell injury & pigments','Inflammation','Hyperplasia'],
  Microbiology:['Stains & smears','Culture media','Biochemical tests','Lab equipment','Susceptibility & motility']
};
function side(){
  return `<aside><h3>Syllabus</h3>${Object.entries(groups).map(([key,items])=>{
    const open=subject===key;
    return `<button class="folder" data-act="subject:${key}" aria-expanded="${open}">${key}${icon(open?'chevron-down':'chevron-right',16)}</button>`+
      (open?['',...items].map((v,j)=>`<button data-act="group:${j}" class="sub ${v===filter?'selected':''}">${icon(['layout-grid','layers-2','circle-dot','brain','microscope','target','dna'][j],17)}${v||'All topics'}</button>`).join(''):'');
  }).join('')}
  ${window.bundle?'':'<a class="sub notes" href="notes.html#2" target="_blank">'+icon('pencil-line',17)+'College notes</a>'}
  </aside>`;
}
function card(t) {
  const {src}=t.images[0], progress=personal.stats[t.id];
  return `<article class="card">
   <a href="#slide/${t.id}" aria-label="${t.title}"><div class="thumb">
   <img loading="lazy" src="${mediaUrl(src)}" alt="">
   ${progress?'<span class="progress-mark '+(progress.miss?'weak':'')+'">'+icon(progress.miss?'rotate-ccw':'check',14)+'</span>':''}
   </div><div class="summary">${t.title}</div></a>
   ${small('save:'+t.id,saved(t.id)?'bookmark-check':'bookmark',saved(t.id)?'Remove bookmark':'Bookmark slide',saved(t.id)?'marked':'')}
   </article>`;
}
function groupBlock(name,arr,study=true) {
  return `<section class="group"><h2>${name}<span class="count">${arr.length}</span>
   ${study?`<a class="study" href="#${practice(arr)}">Study set ${icon('arrow-right',16)}</a>`:''}</h2>
   <div class="tiles">${arr.map(card).join('')}</div></section>`;
}
function atlas() {
  const deck=topics.filter(t=>t.subject===subject&&(!filter||t.group===filter));
  const pair = filter?deck.slice(0,2):subject==='Microbiology'?[find('m11'),find('m12')]:[find('p14'),find('p21')];
  if(pair.length===1)pair.push(find('p17'));
  const title=heading(['M1 practicals',subject],'Slide atlas',link('compare/'+pair.map(t=>t.id).join(','),'columns-2','Compare slides')+link(practice(deck),'scan-eye','Start spotter',true));
  const choose=`<div class="mobile-filters"><select aria-label="Subject" id="subject">${Object.keys(groups).map(k=>`<option ${subject===k?'selected':''}>${k}</option>`).join('')}</select><select id="group" aria-label="Topic group">${['',...groups[subject]].map(k=>`<option value="${k}" ${k===filter?'selected':''}>${k||'All topics'}</option>`).join('')}</select></div>`;
  app.innerHTML=title+choose+`<div class="browse">${side()}<div>${groups[subject].filter(g=>!filter||filter===g).map(g=>groupBlock(g,deck.filter(t=>t.group===g))).join('')}</div></div>`;
}
function bookmarks() {
  const savedTopics=topics.filter(t=>saved(t.id)), missed=topics.filter(t=>personal.stats[t.id]?.miss);
  const pairs=personal.saved.filter(k=>k.includes(',')).map(k=>k.split(',').map(find)).filter(a=>a.every(Boolean));
  const progress=Object.values(personal.stats), score=progress.reduce((n,s)=>n+s.right,0), attempts=progress.reduce((n,s)=>n+s.total,0);
  app.innerHTML=heading(['M1 practicals','Revision'],'Saved',link('atlas','layout-grid','Browse atlas')+(missed.length?link(practice(missed),'rotate-ccw','Retry misses',true):''))+
   `<div class="stats">${progress.length} topics practised <b>·</b> ${score} / ${attempts} correct <b>·</b> ${missed.length} to review</div>`+
   (pairs.length?`<section class="group"><h2>Saved pairs</h2>${pairs.map(a=>`<div class="pair-link"><a href="#compare/${pairKey(a)}">${icon('columns-2')}${a[0].title} &amp; ${a[1].title}</a>${small('save:'+pairKey(a),'x','Remove pair')}</div>`).join('')}</section>`:'')+
   (missed.length?groupBlock('Review next',missed):'')+(savedTopics.length?groupBlock('Bookmarks',savedTopics):'')+
   (!pairs.length&&!savedTopics.length?'<p class="empty">Use the bookmark on a slide or save a pair to review it here.</p>':'');
}
function toggleSave(key){
  if(saved(key)) personal.saved=personal.saved.filter(x=>x!==key);
  else personal.saved.unshift(key);
  write();
  if(view==='saved')bookmarks();
  else if(view==='atlas')atlas();
  else renderStudy();
  notify(saved(key)?'Saved for revision':'Removed from saved');
}
function showDialog(html,css=''){
  modal.className=css;
  modal.innerHTML=html;
  if(!modal.open) modal.showModal();
}
function search(slot=-1){
  const options=topics.filter(t=>slot<0 || (t.subject===current[0].subject&&t.id!==current[1-slot]?.id));
  showDialog(`<div class="dialogbar">${icon('search')}<input type="search" placeholder="${slot<0?'Search slides, features…':'Choose a slide…'}" aria-label="Find a slide" autofocus>${small('close','x','Close')}</div><div class="results"></div>`);
  const input=$('#modal input');
  function update(){
    const query=input.value.trim().toLowerCase().split(/\s+/);
    const matches=options.filter(t=>query.every(word=>t.query.includes(word))).sort((a,b)=>Number(b.title.toLowerCase().includes(query.join(' ')))-Number(a.title.toLowerCase().includes(query.join(' '))));
    $('.results').innerHTML=matches.map(t=>{
      const a=[...current];a[slot]=t;
      const hash=slot<0?'slide/'+t.id:'compare/'+a.map(x=>x.id).join(',');
      return `<a href="#${hash}"><img src="${mediaUrl(t.images[0].src)}" alt="" loading="lazy"><div>${t.title}<small>${t.group}</small></div>${icon('chevron-right',16)}</a>`;
    }).join('')||'<p class="empty">No matching slides</p>';
  }
  input.oninput=update;
  input.onkeydown=e=>{if(e.key==='Enter')$('.results a')?.click();};
  update();input.focus();
}
