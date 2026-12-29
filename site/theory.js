'use strict';
// Loaded alongside app.js in the web and portable editions.
let theory, readingMode=false;
const blocks = {General:'General',MSK:'Musculoskeletal',Neuro:'Neurosensory'};
const source = 'https://github.com/Finxsub/syllabus/blob/e4a0f4a8330d54018a1afac0c416cbc85dd3810f/IBMS_Master_Import.md#subject-d';

function theoryResults(words) {
  const matches = s => words.every(w=>s.toLowerCase().includes(w));
  const result = (c,title,id='') => `<a href="#theory/${c.id}${id}">${icon('book-open')}
    <div>${escapeHtml(title)}<small>Theory · ${c.title}</small></div>${icon('chevron-right',16)}</a>`;
  return theory.chapters.map(c=>{
    if(matches([c.title,blocks[c.block],c.block].join(' ')))return result(c,c.title);
    const notes=c.notes.map((n,i)=>matches([c.title,n.title,...n.points,...n.details.flat()].join(' '))?
      result(c,n.title,'/'+(i+1)):'').join('');
    return notes || (c.questions.some(q=>matches([q.id,q.prompt,q.paper].join(' ')))?result(c,c.title,'/papers'):'');
  }).join('');
}

function topicLinks(q){
  return '<div class="question-links">'+q.targets.map(key=>{
    const [id,i]=key.split('/');
    const note=theory.chapters.find(c=>c.id===id).notes[i-1];
    return `<a href="#theory/${key}">${escapeHtml(note.title.split(' • ')[0])} →</a>`;
  }).join('')+'</div>';
}

function renderTheory(id,part){
  const {chapters,mocks}=theory;
  const chapter=chapters.find(c=>c.id===id);
  const reviewed=c=>personal.reviewed?.includes(c.id);
  const home='<a href="#theory">Theory</a>';
  const back=link('theory','arrow-left','All chapters');
  const footer=`<p class="t-foot">Based on <a href="${source}" target="_blank" rel="noopener">IBMS I · Group D ↗</a>.
    Question summaries and priorities come from the supplied study corpus. Answer notes are revision aids and have no independent clinical review.</p>`;
  const filters=(items,active)=>`<div class="t-filters">${Object.entries(items).map(([key,value])=>
    `<a href="#theory${key?'/'+key:''}" ${key===active?'aria-current="page"':''}>${value}</a>`).join('')}</div>`;
  if(id==='mock'){
    const index=mocks[Number(part)-1]?Number(part)-1:0;
    const choices=Object.fromEntries(mocks.map((m,i)=>['mock/'+(i+1),'Set '+(i+1)]));
    app.innerHTML=heading([home,'Group D'],'Mock papers',back)+
      filters(choices,'mock/'+(index+1))+`<section class="t-paper">
      <h2>Set ${index+1} · 20 marks</h2><p>Generated practice. Write two 4-mark answers and four 3-mark short notes before checking the chapters.</p>
      ${mocks[index].map(q=>`<article><small>Q${q.number} · ${q.marks} marks</small><p>${escapeHtml(q.prompt)}</p>
        ${topicLinks(q)}</article>`).join('')}</section>`+footer;
    return;
  }
  if(!chapter){
    const groups={'':'All chapters',first:'First priority',...blocks};
    const filter=Object.hasOwn(groups,id)?id:'';
    const show=c=>!filter||(filter==='first'?c.rank==='First':c.block===filter);
    const tile=c=>`<a class="t-tile" href="#theory/${c.id}">
      <small>${c.rank?`<b class="${c.rank==='First'?'t-high':''}">${c.rank}</b> · ${c.count}/8 board papers`:'Syllabus only'}${reviewed(c)?' · ✓ Reviewed':''}</small>
      <h3>${c.title}</h3>${c.rank?paperChart(c):''}<span>${c.notes.length} ${c.notes.length===1?'topic':'topics'}${c.questions.length?' · '+c.questions.length+ (c.questions.length===1?' past question':' past questions'):''}${icon('arrow-right',17)}</span></a>`;
    app.innerHTML=heading(['TU MBBS','IBMS I · Group D'],'Pathology theory',
      link('atlas','star','Important slides')+link('theory/mock/1','pencil-line','Mock papers'))+
      `<div class="t-guide"><div><strong>20 marks</strong> · Two 4-mark answers and four 3-mark notes in the latest four papers.
      <p>First, Next and Reserve reflect chapter recurrence across eight board papers and three internal batches. Bars show marks by paper year (BS). Future questions may differ.</p></div>
      <span>${chapters.filter(reviewed).length} / ${chapters.length} reviewed</span></div>`+
      filters(groups,filter)+Object.entries(blocks).map(([key,name])=>{
        const items=chapters.filter(c=>c.block===key&&show(c));
        return items.length?`<section class="t-group"><h2>${name}</h2><div class="t-grid">${items.map(tile).join('')}</div></section>`:'';
      }).join('')+footer;
    return;
  }
  const c=chapter;
  app.classList.toggle('immersive',readingMode);
  const index=c.notes[Number(part)-1]?Number(part)-1:0;
  const note=c.notes[index];
  const key=c.id+'/'+(index+1);
  const visual=theory.visuals[key],references=theory.references[key];
  const routeFor=i=>'#theory/'+c.id+'/'+(i+1);
  const pager=(i,side)=>c.notes[i]?
    `<a class="tiny" href="${routeFor(i)}" aria-label="${side==='left'?'Previous':'Next'} topic">${icon('chevron-'+side)}</a>`:'';
  const next=chapters[chapters.indexOf(c)+1];
  const nextLink=c.notes[index+1]?routeFor(index+1):next?'#theory/'+next.id:'#theory';
  const nextTitle=c.notes[index+1]?.title.split(' • ')[0]||next?.title||'All chapters';
  const [title,subtitle]=note.title.split(' • ');
  const [head,...rows]=visual.table;
  const tools=`<div class="read-tools">
    ${c.questions.length?`<button class="btn" id="past">${icon('history',16)}Past questions (${c.questions.length})</button>`:''}
    <button class="btn" id="practice">${icon('pencil-line',16)}Practice</button>
    <button class="tiny" id="focus" title="Toggle reading mode" aria-label="Toggle reading mode" aria-pressed="${readingMode}">${icon(readingMode?'minimize':'maximize')}</button>
    </div>`;
  app.classList.add('reading');
  app.innerHTML=`<div class="read-head">
    <div class="crumb">${home}${icon('chevron-right',14)}<a href="#theory/${c.block}">${blocks[c.block]}</a></div>
    ${tools}</div>
    <div class="topic-rail">
      ${pager(index-1,'left')}
      <select aria-label="Topic in this chapter" id="reading-topic">
        ${c.notes.map((n,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1}. ${escapeHtml(n.title)}</option>`).join('')}
      </select>${pager(index+1,'right')}<span>${index+1} / ${c.notes.length}</span>
    </div>
    <article class="reader">
      <div class="chapter-name">${escapeHtml(c.title)}</div>
      <h1>${escapeHtml(title)}</h1>
      ${subtitle?`<p class="read-sub">${escapeHtml(subtitle)}</p>`:''}
      ${draftSheet()}
      <ol class="pathway" aria-label="Concept sequence">${visual.flow.map(step=>`<li>${escapeHtml(step)}</li>`).join('')}</ol>
      <div class="answer-grid">
        <section class="core">
          <h2>Exam answer</h2>
          ${note.points.map(point=>`<p>${escapeHtml(point)}</p>`).join('')}
        </section>
        <div class="comparison">
          <h2>At a glance</h2>
          <div tabindex="0" class="table-wrap" aria-label="Scrollable comparison">
            <table><thead><tr>${head.map(x=>`<th scope="col">${escapeHtml(x)}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(row=>`<tr><th scope="row">${escapeHtml(row[0])}</th>${row.slice(1).map(x=>`<td>${escapeHtml(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>
          </div>
        </div>
      </div>
      ${references.length?`<section class="illustrations">${references.map((id,i)=>figureMarkup(id,key,i)).join('')}</section>`:''}
      <h2>In depth</h2>
      <section class="deeper">${note.details.map(([label,body])=>
        `<div><h3>${escapeHtml(label)}</h3><p>${escapeHtml(body)}</p></div>`).join('')}</section>
      <p class="exam-cue">${icon('pencil-line')} ${escapeHtml(c.tip)}</p>
      ${c.slides.length?`<div class="read-slides">${c.slides.map(id=>link('slide/'+id,'microscope',find(id).title)).join('')}</div>`:''}
    </article>
    <div class="read-base">
      <label class="t-done"><input type="checkbox" ${reviewed(c)?'checked':''}> Mark chapter reviewed</label>
      <a href="${nextLink}">Next · ${escapeHtml(nextTitle)}${icon('arrow-right')}</a>
    </div>`+footer;
  bindDraft(key);
  $('.t-done input').onchange=e=>{
    const done=new Set(personal.reviewed);
    if(e.target.checked)done.add(c.id);
    else done.delete(c.id);
    personal.reviewed=[...done];
    write();
  };
  $('#reading-topic').onchange=e=>location.hash=routeFor(Number(e.target.value));
  $('#focus').onclick=e=>{
    const on=app.classList.toggle('immersive');
    readingMode=on;
    e.currentTarget.setAttribute('aria-pressed',on);
    e.currentTarget.innerHTML=icon(on?'minimize':'maximize');
  };
  $('#practice').onclick=()=>questionDrawer(c,true);
  if($('#past'))$('#past').onclick=()=>questionDrawer(c,false);
  app.querySelectorAll('[data-figure]').forEach(btn=>btn.onclick=()=>{
    const m=theory.figures[btn.dataset.figure];
    openViewer({src:mediaUrl(m.src),title:m.label?.split(' · ')[0]||m.context,caption:m.label?.split(' · ')[1]});
  });
  if(part==='papers')questionDrawer(c,false);
}

function paperChart(c){
  const years=['2074','2075','2076','2078','2079','2080','2081','2082'];
  return `<div class="history-bars" aria-label="Board marks by year">${years.map(year=>{
    const marks=c.questions.filter(q=>q.kind==='Board'&&q.paper.startsWith(year)).reduce((a,q)=>a+Number(q.marks),0);
    return `<div title="${year} · ${marks} marks"><i style="height:${marks?14+marks*1.5:3}px">${marks||''}</i>${year.slice(2)}</div>`;
  }).join('')}</div>`;
}

function figureMarkup(id,key,i){
  const m=theory.figures[id],label=m.label||m.context;
  const external=(href,text)=>`<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(text)} ↗</a>`;
  const credit=m.attribution?`<details><summary>Image credit ${icon('chevron-down',14)}</summary>
    <p>${escapeHtml(m.attribution)} ${external(m.sourceUrl,'Original')} · ${external(m.licenseUrl,m.license)} · ${external(m.original,'File')}</p></details>`:
    external(mediaUrl('media/extra/credits.html')+'#'+id,'Image credit');
  const context=key==='eye-ent/3'?'Compare with the retinal tumour · ':'';
  return `<figure><button data-figure="${id}" aria-label="Enlarge ${escapeHtml(label)}">
    <img src="${mediaUrl(m.src)}" alt="${escapeHtml(label)}" loading="lazy">${icon('maximize',16)}</button>
    <figcaption><b>Fig. ${i+1}</b> ${context}${escapeHtml(label)}</figcaption>${credit}</figure>`;
}

function questionDrawer(c,practice){
  const f=c.forecast;
  const past=['Board','Internal'].map(kind=>{
    const rows=c.questions.filter(q=>q.kind===kind);
    return rows.length?`<h3>${kind} · ${rows.length}</h3>`+rows.map(q=>
      `<article><small>${kind==='Internal'?'Batch ':''}${q.paper} · Q${q.number} · ${q.marks} marks</small>
      <p>${escapeHtml(q.prompt)}</p><small>${q.id} · PDF p. ${q.page}</small>${topicLinks(q)}</article>`).join(''):'';
  }).join('');
  const exercises=`${f?`<article><small>Generated forecast · ${f.id} · ${f.marks}</small><p>${escapeHtml(f.prompt)}</p>
      ${topicLinks(f)}</article>`:''}
    <h3>Mock papers · 20 marks each</h3>${theory.mocks.map((_,i)=>link('theory/mock/'+(i+1),'pencil-line','Set '+(i+1))).join('')}
    ${c.slides.some(id=>find(id).graded)?'<h3>Practical revision</h3>'+link('spotter/cases/'+c.slides.join(','),'target','Diagnosis cases'):''}`;
  showDialog(`<div class="dialogbar"><strong>${practice?'Practice':'Past questions'}</strong>${small('close','x','Close')}</div>
    <div class="drawer-pages"><h2>${escapeHtml(c.title)}</h2>${practice?exercises:past}</div>`,'question-drawer');
  for(const a of modal.querySelectorAll('.question-links a'))a.onclick=()=>modal.close();
  let start;
  modal.ontouchstart=e=>{start=e.touches[0];};
  modal.ontouchend=e=>{
    const end=e.changedTouches[0];
    if(start&&end.clientX-start.clientX>80&&Math.abs(end.clientY-start.clientY)<45)modal.close();
  };
  modal.addEventListener('close',()=>{modal.ontouchstart=modal.ontouchend=null;},{once:true});
}

// Drafts stay on this device. User-entered text is never parsed as HTML.
function formatDraft(text){
  const lines=text.split('\n').map(s=>s.trim()).filter(Boolean);
  const cells=line=>line.split('|').map(s=>s.trim());
  const items=xs=>xs.map(x=>'<li>'+escapeHtml(x)+'</li>').join('');
  let out='';
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(line.startsWith('# ')){
      out+='<h3>'+escapeHtml(line.slice(2))+'</h3>';
    }else if(/^[-•] /.test(line)){
      const points=[line.slice(2)];
      while(/^[-•] /.test(lines[i+1]||''))points.push(lines[++i].slice(2));
      out+='<ul>'+items(points)+'</ul>';
    }else if(line.includes('|')){
      const head=cells(line),rows=[];
      while(lines[i+1]?.includes('|'))rows.push(cells(lines[++i]));
      out+='<div class="table-wrap" tabindex="0"><table><thead><tr>'+
        head.map(s=>'<th scope="col">'+escapeHtml(s)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(row=>'<tr>'+row.map((s,j)=>j?'<td>'+escapeHtml(s)+'</td>':'<th scope="row">'+escapeHtml(s)+'</th>').join('')+'</tr>').join('')+
        '</tbody></table></div>';
    }else if(/→|->/.test(line)){
      out+='<ol class="pathway">'+items(line.split(/→|->/).map(s=>s.trim()))+'</ol>';
    }else out+='<p>'+escapeHtml(line)+'</p>';
  }
  return out;
}

function draftSheet(){
  return `<details class="draft">
    <summary>${icon('pencil-line')}Write your answer ${icon('chevron-down')}</summary>
    <div class="draft-grid">
      <div>
        <div class="draft-tools">
          <button data-insert="# ">Heading</button><button data-insert="- ">• Bullet</button>
          <button data-insert=" → ">→ Flow</button><button data-insert=" | ">Table column</button>
        </div>
        <textarea aria-label="Your answer" rows="8" placeholder="Write from memory, then check your copy of Robbins. Include the edition and page."></textarea>
        <small class="draft-status"></small>
      </div>
      <div><div class="draft-title">Answer preview</div><div class="draft-preview"></div></div>
    </div>
  </details>`;
}

function bindDraft(key){
  const draft=$('.draft'),field=draft.querySelector('textarea');
  const storageKey='pathscope.answer.'+key;
  let available=true;
  try{field.value=localStorage.getItem(storageKey)||'';}catch{available=false;}
  function refresh(){
    const text=field.value.trim();
    $('.draft-preview').innerHTML=formatDraft(text)||
      '<p>Use arrows between steps to draw a flowchart. Separate columns with | and put each row on a new line.</p>';
    const count=text?text.split(/\s+/).filter(s=>/[\p{L}\d]/u.test(s)).length:0;
    $('.draft-status').textContent=count+(count===1?' word':' words')+' · '+
      (available?'Saved in this browser only':'Storage unavailable. Copy your work before leaving.');
  }
  field.oninput=()=>{
    try{
      if(field.value)localStorage.setItem(storageKey,field.value);
      else localStorage.removeItem(storageKey);
      available=true;
    }catch{available=false;}
    refresh();
  };
  for(const b of draft.querySelectorAll('button'))b.onclick=()=>{
    const token=b.dataset.insert;
    const pos=field.selectionStart;
    const startLine=!token.startsWith(' ')&&pos&&field.value[pos-1]!=='\n';
    field.setRangeText((startLine?'\n':'')+token,pos,pos,'end');
    field.focus();
    field.oninput();
  };
  if(field.value)draft.open=true;
  refresh();
}
