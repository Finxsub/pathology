'use strict';
const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal');
let topics, icons, current = [], indices = [], activeTab = 'micro', filter = '', labels = true;
let subject = 'Pathology', view = '', toastTimer;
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
  const keys=['icons','pathology','microbiology','pins','media','extra','theory'];
  const data=await Promise.all(keys.map(async key=>{
    if(window.bundle) return window.bundle.data[key];
    const r=await fetch('data/'+key+'.json');
    if(!r.ok) throw Error(key);
    return r.json();
  }));
  const [symbols,path,micro,pins,media,extra]=data;
  theory=data.at(-1);
  icons=symbols;
  const lab=micro.map(([n,title,group,clue,detail,differential])=>({
    id:'m'+n,title,group,kind:'Microbiology',pages:[n],clues:[clue,detail],differential,micro:[clue,detail],gross:[],cases:[],viva:[]
  }));
  topics=[...path,...lab];
  for(const t of topics){
    const isPath=t.id.startsWith('p');
    t.graded=!['p2','m4'].includes(t.id);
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
  const items=[['theory','book-open','Theory'],['atlas','star','Important'],['compare','columns-2','Compare'],['spotter','scan-eye','Spotter'],['saved','bookmark','Saved']];
  $('#header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#theory"><img src="${mediaUrl('logo.svg')}" width="39" alt="">Pathscope<span>by Subash</span></a>
    <nav>${items.map(([id,i,n])=>`<a class="navitem ${id===(view==='slide'?'atlas':view)?'active':''}" href="#${id}">${icon(i)}${n}</a>`).join('')}</nav>
    <button class="search" data-act="search" aria-label="Search theory and slides">${icon('search',17)}<span>Search notes, slides…</span><kbd>/</kbd></button>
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
   ${study&&arr.some(t=>t.graded)?`<a class="study" href="#${practice(arr)}">Study set ${icon('arrow-right',16)}</a>`:''}</h2>
   <div class="tiles">${arr.map(card).join('')}</div></section>`;
}
function atlas() {
  const deck=topics.filter(t=>t.subject===subject&&(!filter||t.group===filter));
  const pair = filter?deck.slice(0,2):subject==='Microbiology'?[find('m11'),find('m12')]:[find('p14'),find('p21')];
  if(pair.length===1)pair.push(find('p17'));
  const title=heading(['M1 practicals',subject],'Important slides',link('compare/'+pair.map(t=>t.id).join(','),'columns-2','Compare slides')+link(practice(deck),'scan-eye','Start spotter',true));
  const choose=`<div class="mobile-filters"><select aria-label="Subject" id="subject">${Object.keys(groups).map(k=>`<option ${subject===k?'selected':''}>${k}</option>`).join('')}</select><select id="group" aria-label="Topic group">${['',...groups[subject]].map(k=>`<option value="${k}" ${k===filter?'selected':''}>${k||'All topics'}</option>`).join('')}</select></div>`;
  app.innerHTML=title+choose+`<div class="browse">${side()}<div>${groups[subject].filter(g=>!filter||filter===g).map(g=>groupBlock(g,deck.filter(t=>t.group===g))).join('')}</div></div>`;
}
function bookmarks() {
  const savedTopics=topics.filter(t=>saved(t.id)), missed=topics.filter(t=>t.graded&&personal.stats[t.id]?.miss);
  const pairs=personal.saved.filter(k=>k.includes(',')).map(k=>k.split(',').map(find)).filter(a=>a.every(Boolean));
  const progress=Object.values(personal.stats), score=progress.reduce((n,s)=>n+s.right,0), attempts=progress.reduce((n,s)=>n+s.total,0);
  app.innerHTML=heading(['M1 practicals','Revision'],'Saved',link('atlas','star','Important slides')+(missed.length?link(practice(missed),'rotate-ccw','Retry misses',true):''))+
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
  showDialog(`<div class="dialogbar">${icon('search')}<input type="search" placeholder="${slot<0?'Search notes, slides…':'Choose a slide…'}" aria-label="${slot<0?'Find notes or slides':'Find a slide'}" autofocus>${small('close','x','Close')}</div><div class="results"></div>`);
  const input=$('#modal input');
  function update(){
    const query=input.value.trim().toLowerCase().split(/\s+/);
    const matches=options.filter(t=>query.every(word=>t.query.includes(word))).sort((a,b)=>Number(b.title.toLowerCase().includes(query.join(' ')))-Number(a.title.toLowerCase().includes(query.join(' '))));
    const slides=matches.map(t=>{
      const a=[...current];a[slot]=t;
      const hash=slot<0?'slide/'+t.id:'compare/'+a.map(x=>x.id).join(',');
      return `<a href="#${hash}"><img src="${mediaUrl(t.images[0].src)}" alt="" loading="lazy"><div>${t.title}<small>${t.group}</small></div>${icon('chevron-right',16)}</a>`;
    }).join('');
    const notes=slot<0?theoryResults(query):'';
    $('.results').innerHTML=(view==='theory'?notes+slides:slides+notes)||'<p class="empty">No matches</p>';
  }
  input.oninput=update;
  input.onkeydown=e=>{if(e.key==='Enter')$('.results a')?.click();};
  update();input.focus();
}
const lookalikes={p2:'p4',p3:'p10',p4:'p2',p5:'p17',p6:'p8',p8:'p6',p10:'p3',p11:'p17',p13:'p14',p14:'p21',p15:'p17',p17:'p15',p19:'p25',p20:'p10',p21:'p14',p22:'p23',p23:'p22',p24:'p25',p25:'p19',p26:'p23'};
function related(t){
  return find(lookalikes[t.id])||topics.find(x=>x.group===t.group&&x!==t);
}
function typeName(m){
  if(m.type==='lab')return 'Practical';
  return m.type==='gross'?'Gross':'Microscopy';
}
function photo(m,slot,zoom=false) {
  const pins=labels?m.pins.map(([x,y,label],i)=>`<button class="pin" style="left:${x}%;top:${y}%" data-act="pin:${slot}:${i}" aria-label="${escapeHtml(label)}" aria-pressed="false">${i+1}</button>`).join(''):'';
  return `<div class="canvas" style="--ratio:${m.width/m.height}"><img src="${mediaUrl(m.src)}" width="${m.width}" height="${m.height}" alt="${escapeHtml(current[slot].title+' · '+typeName(m))}">${pins}</div>`;
}
function pinInfo(m,slot){
  if(!labels||!m.pins.length)return '';
  return `<div class="pin-info"><div class="pin-names">${m.pins.map((p,i)=>`<button data-act="pin:${slot}:${i}" aria-pressed="false"><b>${i+1}</b>${escapeHtml(p[2])}</button>`).join('')}</div><p class="explain" aria-live="polite" hidden></p></div>`;
}
function pageControls(slot){
  const t=current[slot], n=indices[slot], m=t.images[n];
  return `<div class="controls"><span class="stain">${typeName(m)}${m.external?' · Extra':''}</span>
  ${t.images.length>1?`<span class="pages">${small('step:'+slot+':-1','chevron-left','Previous image')}${n+1} <i>/</i> ${t.images.length}${small('step:'+slot+':1','chevron-right','Next image')}</span>`:''}</div>`;
}
function slide(t,slot){
  const m=t.images[indices[slot]],tag=t.kind;
  return `<section class="slide" data-slot="${slot}">
    <div class="spec">${current.length===2?`<button data-act="choose:${slot}">${t.title} ${icon('chevron-down')}</button>`:`<span>${t.group}</span>`}
    ${m.type==='lab'?'':`<span class="tag ${tag.toLowerCase().split(' ').pop()}">${tag}</span>`}</div>
    <div class="photo">${photo(m,slot)}${small('zoom:'+slot,'maximize','Enlarge image','expand')}${pageControls(slot)}</div>
    ${pinInfo(m,slot)}
    <div class="slide-foot">${m.external?`<span>${escapeHtml(m.context||'Extra view')}</span><a href="${mediaUrl('media/extra/credits.html')}#${m.id}" target="_blank" rel="noopener" aria-label="Image information">${icon('info',16)}</a>`:m.type!=='lab'?`<button data-act="notes:${m.page}">${icon('pencil-line',15)}College notes</button>`:''}
    ${current.length>1?`<a href="#slide/${t.id}">Study slide ${icon('arrow-up-right',15)}</a>`:''}</div>
  </section>`;
}
function tabs(isPath){
  const names=isPath?[['micro','microscope','Microscopy'],['gross','box','Gross morphology'],['cases','target','Diagnosis'],['viva','messages-square','Viva']]:[['micro','microscope','Identification']];
  return `<div class="tabs">${names.map(([k,i,label])=>`<button data-act="tab:${k}" class="${activeTab===k?'active':''}">${icon(i)}${label}</button>`).join('')}</div>`;
}
function studySection(t,isPair){
  const path=t.id.startsWith('p');
  const sectionTitle={micro:'Microscopic features',gross:'Gross morphology',cases:'Diagnosis practice',viva:'Viva questions'}[activeTab];
  let body;
  if(['cases','viva'].includes(activeTab)){
    body=t[activeTab].map(([q,a])=>`<details><summary>${escapeHtml(q)}${icon('chevron-down',17)}</summary><p>${escapeHtml(a)}</p></details>`).join('');
  } else {
    body=`${path?`<h4>Identification points</h4>${list(t.clues)}<h4>Typical ${sectionTitle.toLowerCase()}</h4>`:''}${list(t[activeTab])}
    <h4>${path?'How to distinguish it':'What to remember'}</h4><p>${escapeHtml(t.differential)}</p>`;
  }
  return `<section class="study-copy">${isPair?'<h2>'+t.title+'</h2>':''}${body}</section>`;
}
function renderStudy(){
  const [a,b]=current, path=a.id.startsWith('p'), key=pairKey(current);
  const head=b?(a.group===b.group?a.group:path?'Compare slides':'Compare practicals'):a.title;
  const back=`<a href="#atlas">${a.subject}</a>`;
  const title=heading([back,b?'Compare':a.group],head,
    (!b?link('compare/'+a.id+','+related(a).id,'columns-2','Compare'):'')+
    button('save:'+key,saved(key)?'bookmark-check':'bookmark',saved(key)?'Saved':b?'Save pair':'Save')+
    (current.some(t=>t.graded)?link(practice(current),'scan-eye',b?'Practice pair':'Practise',true):''));
  const tool=path?`<div class="toolbar">${b?small('swap','arrow-left-right','Swap slides'):''}<button class="labels" data-act="labels" aria-pressed="${labels}">Show labels <b></b></button></div>`:'';
  app.innerHTML=title+`<div class="study-layout ${b?'two':'one'}">
    <div class="viewers">${current.map(slide).join('')}</div>
    <div class="tools">${tabs(path)}${tool}</div>
    <div class="text-panels">${current.map(t=>studySection(t,!!b)).join('')}</div></div>`;
}
function showPin(slot,i){
  const wrap=(modal.open?modal:app).querySelector('[data-slot="'+slot+'"]');
  if(!wrap)return;
  const m=current[slot].images[indices[slot]], p=m.pins[i];
  const line=wrap.querySelector('.explain');
  const selected=line.dataset.pin===String(i);
  wrap.querySelectorAll('[data-act^="pin:"]').forEach(el=>el.setAttribute('aria-pressed',!selected&&el.dataset.act.endsWith(':'+i)));
  line.hidden=selected;
  line.dataset.pin=selected?'':i;
  line.innerHTML='<strong>'+escapeHtml(p[2])+'.</strong> '+escapeHtml(p[3]);
}
function zoom(slot){
  const t=current[slot], m=t.images[indices[slot]];
  showDialog(`<div data-slot="${slot}" class="large">
  <div class="dialogbar"><strong>${t.title}</strong>${small('scale:-1','zoom-out','Zoom out')}<span id="scale">100%</span>${small('scale:1','zoom-in','Zoom in')}${small('close','x','Close')}</div>
  <div class="zoom-port"><div class="zoom-area">${photo(m,slot,true)}</div></div>
  <div class="zoom-under">${pageControls(slot)}${pinInfo(m,slot)}</div></div>`,'zoom');
}
function scale(step){
  const area=$('.zoom-area'), port=$('.zoom-port'),before=area.clientWidth;
  const factor=Math.max(1,Math.min(5,before/port.clientWidth+step*.5));
  const x=(port.scrollLeft+port.clientWidth/2)/area.clientWidth,y=(port.scrollTop+port.clientHeight/2)/area.clientHeight;
  area.style.width=area.style.height=factor*100+'%';
  port.scrollLeft=x*area.clientWidth-port.clientWidth/2;
  port.scrollTop=y*area.clientHeight-port.clientHeight/2;
  $('#scale').textContent=Math.round(factor*100)+'%';
}
function tab(key){
  activeTab=key;
  if(['gross','micro'].includes(key)){
    current.forEach((t,i)=>{
      const index=t.images.findIndex(m=>m.type===key);
      if(index>=0&&t.images[indices[i]].type!==key)indices[i]=index;
    });
  }
  const top=$('.tools').getBoundingClientRect().top;
  renderStudy();
  window.scrollBy(0,$('.tools').getBoundingClientRect().top-top);
}
function stepPhoto(slot,step){
  const count=current[slot].images.length;
  indices[slot]=(indices[slot]+step+count)%count;
  const kind=current[slot].images[indices[slot]].type;
  if(current.length===1&&['micro','gross'].includes(kind)&&['micro','gross'].includes(activeTab)) activeTab=kind;
  renderStudy();
  if(modal.open)zoom(slot);
}
function route(){
  if(!topics)return;
  if(modal.open)modal.close();
  window.quiz?.stop();
  const [name,arg='',ids='']=location.hash.slice(1).split('/');
  view=name||'theory';
  const resolve=ids=>[...new Set(ids.split(',').map(find).filter(Boolean))];
  current=resolve(arg);
  indices=[0,0];activeTab='micro';
  navbar();
  app.className='wrap route-'+view;
  window.scrollTo(0,0);
  if(view==='theory')renderTheory(arg,ids);
  else if(view==='compare'){
    const a=current[0]||find('p14'),b=current[1];
    current=[a,b&&b.subject===a.subject?b:related(a)];
    renderStudy();
  }else if(view==='slide'&&current.length){
    current=[current[0]];
    if(subject!==current[0].subject||filter&&filter!==current[0].group)filter='';
    subject=current[0].subject;
    renderStudy();
  }else if(view==='saved')bookmarks();
  else if(view==='spotter'){
    const deck=resolve(ids);
    window.quiz.open((deck.length?deck:topics).filter(t=>t.graded),arg||'spotter');
  }else atlas();
  document.title=(app.querySelector('h1')?.textContent||'Spotter')+' · Pathscope';
}
function selectSubject(value){subject=value;filter='';atlas();}
document.addEventListener('change',e=>{
  if(e.target.id==='subject')selectSubject(e.target.value);
  if(e.target.id==='group'){filter=e.target.value;atlas();}
});
document.addEventListener('click',e=>{
  if(e.target===modal){modal.close();return;}
  const a=e.target.closest('a');
  if(a&&modal.open)modal.close();
  if(a&&a.hash&&a.hash===location.hash&&a.getAttribute('href').startsWith('#'))route();
  const el=e.target.closest('[data-act]');
  if(!el)return;
  const [key,arg,n]=el.dataset.act.split(':');
  switch(key){
    case 'search':search();break;
    case 'close':modal.close();break;
    case 'choose':search(+arg);break;
    case 'save':toggleSave(arg);break;
    case 'subject':selectSubject(arg);break;
    case 'group':filter=groups[subject][+arg-1]||'';atlas();break;
    case 'zoom':zoom(+arg);break;
    case 'scale':scale(+arg);break;
    case 'labels':labels=!labels;renderStudy();break;
    case 'tab':tab(arg);break;
    case 'pin':showPin(+arg,+n);break;
    case 'step':stepPhoto(+arg,+n);break;
    case 'swap':location.hash='compare/'+current[1].id+','+current[0].id;break;
    case 'notes':
      showDialog(`<div class="dialogbar"><strong>College notes</strong>${small('close','x','Close')}</div><div class="original"><img src="${mediaUrl('media/pages/'+arg+'.webp')}" alt="Original annotated college practical"></div>`,'note-dialog');break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!modal.open&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();search();}
  if(modal.open&&modal.classList.contains('zoom')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();stepPhoto(+modal.firstChild.dataset.slot,e.key==='ArrowLeft'?-1:1);
  }
});
window.addEventListener('hashchange',route);
load().catch(e=>{console.error(e);app.innerHTML='<p class="empty">Could not open the study set. Check your connection and reload.</p>';});
