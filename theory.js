'use strict';
// Loaded alongside app.js in the web and portable editions.
let theory;
const blocks = {General:'General',MSK:'Musculoskeletal',Neuro:'Neurosensory'};
const source = 'https://github.com/Finxsub/syllabus/blob/e4a0f4a8330d54018a1afac0c416cbc85dd3810f/IBMS_Master_Import.md#subject-d';

function theoryResults(words) {
  const matches = s => words.every(w=>s.toLowerCase().includes(w));
  const result = (c,title,id='') => `<a href="#theory/${c.id}${id}">${icon('book-open')}
    <div>${escapeHtml(title)}<small>Theory · ${c.title}</small></div>${icon('chevron-right',16)}</a>`;
  return theory.chapters.map(c=>{
    if(matches([c.title,blocks[c.block],c.block].join(' ')))return result(c,c.title);
    const notes=c.notes.map((n,i)=>matches([c.title,n.title,...n.points].join(' '))?
      result(c,n.title,'/'+(i+1)):'').join('');
    return notes || (c.questions.some(q=>matches([q.id,q.prompt,q.paper].join(' ')))?result(c,c.title,'/papers'):'');
  }).join('');
}

function renderTheory(id,part){
  const {chapters,mocks}=theory;
  const chapter=chapters.find(c=>c.id===id);
  const reviewed=c=>personal.reviewed?.includes(c.id);
  const home='<a href="#theory">Theory</a>';
  const back=link('theory','arrow-left','All chapters');
  const footer=`<p class="t-foot">Based on <a href="${source}" target="_blank" rel="noopener">IBMS I · Group D ↗</a>.
    Question summaries and priorities come from the supplied study corpus. Answer notes are revision aids and have no independent clinical review.</p>`;
  const panel=(label,body,open=false)=>`<details ${open?'open':''}><summary>${escapeHtml(label)}${icon('chevron-down')}</summary>${body}</details>`;
  const filters=(items,active)=>`<div class="t-filters">${Object.entries(items).map(([key,value])=>
    `<a href="#theory${key?'/'+key:''}" ${key===active?'aria-current="page"':''}>${value}</a>`).join('')}</div>`;
  if(id==='mock'){
    const index=mocks[Number(part)-1]?Number(part)-1:0;
    const choices=Object.fromEntries(mocks.map((m,i)=>['mock/'+(i+1),'Set '+(i+1)]));
    app.innerHTML=heading([home,'Group D'],'Mock papers',back)+
      filters(choices,'mock/'+(index+1))+`<section class="t-paper">
      <h2>Set ${index+1} · 20 marks</h2><p>Generated practice. Write two 4-mark answers and four 3-mark short notes before checking the chapters.</p>
      ${mocks[index].map(q=>`<article><small>Q${q.number} · ${q.marks} marks</small><p>${escapeHtml(q.prompt)}</p>
        <a href="#theory/${q.chapter}">Review notes →</a></article>`).join('')}</section>`+footer;
    return;
  }
  if(!chapter){
    const groups={'':'All chapters',first:'First priority',...blocks};
    const filter=Object.hasOwn(groups,id)?id:'';
    const show=c=>!filter||(filter==='first'?c.rank==='First':c.block===filter);
    const tile=c=>`<a class="t-tile" href="#theory/${c.id}">
      <small>${c.rank?`<b class="${c.rank==='First'?'t-high':''}">${c.rank}</b> · ${c.count}/8 board papers`:'Syllabus only'}${reviewed(c)?' · ✓ Reviewed':''}</small>
      <h3>${c.title}</h3><span>${c.notes.length} ${c.notes.length===1?'outline':'outlines'}${c.questions.length?' · '+c.questions.length+' past questions':''}${icon('arrow-right',17)}</span></a>`;
    app.innerHTML=heading(['TU MBBS','IBMS I · Group D'],'Pathology theory',
      link('atlas','star','Important slides')+link('theory/mock/1','pencil-line','Mock papers',true))+
      `<div class="t-guide"><div><strong>20 marks</strong> · Two 4-mark answers and four 3-mark notes in the latest four papers.
      <p>First, Next and Reserve reflect chapter recurrence across eight board papers and three internal batches. Future questions may differ.</p></div>
      <span>${chapters.filter(reviewed).length} / ${chapters.length} reviewed</span></div>`+
      filters(groups,filter)+Object.entries(blocks).map(([key,name])=>{
        const items=chapters.filter(c=>c.block===key&&show(c));
        return items.length?`<section class="t-group"><h2>${name}</h2><div class="t-grid">${items.map(tile).join('')}</div></section>`:'';
      }).join('')+footer;
    return;
  }
  const c=chapter, f=c.forecast;
  const papers=['Board','Internal'].map(kind=>{
    const rows=c.questions.filter(q=>q.kind===kind);
    return rows.length?panel(kind+' questions · '+rows.length,rows.map(q=>
      `<article><small>${kind==='Internal'?'Batch ':''}${q.paper} · Q${q.number} · ${q.marks} marks</small>
      <p>${escapeHtml(q.prompt)}</p><small>${q.id} · PDF p. ${q.page}</small></article>`).join(''),part==='papers'):'';
  }).join('');
  const selected=c.notes[Number(part)-1]?Number(part)-1:0;
  app.innerHTML=heading([home,blocks[c.block]],c.title,back)+`
    <div class="t-layout"><section class="t-paper">
    <p class="t-tip">${escapeHtml(c.tip)}</p><h2>Answer outlines</h2>
    ${c.notes.map((n,i)=>panel(n.title,list(n.points),i===selected)).join('')}
    <label class="t-done"><input type="checkbox" ${reviewed(c)?'checked':''}> Mark chapter reviewed</label>
    </section><section class="t-paper t-papers">
    ${papers?'<h2>Past questions</h2><p>Summaries from the supplied papers.</p>'+papers:''}
    ${f?`<article><small>Forecast · generated practice · ${f.id}</small><p>${escapeHtml(f.prompt)}</p>
      ${panel('Answer plan · '+f.marks,`<p>${escapeHtml(f.outline)}</p>`)}</article>`:''}
    ${c.slides.length?'<h2>Important slides</h2>'+c.slides.map(id=>link('slide/'+id,'microscope',find(id).title)).join(''):''}
    <h2>Keep practising</h2>${link('theory/mock/1','pencil-line','Mock papers')}
    </section></div>`+footer;
  $('.t-done input').onchange=e=>{
    const done=new Set(personal.reviewed);
    if(e.target.checked)done.add(c.id);
    else done.delete(c.id);
    personal.reviewed=[...done];
    write();
  };
  if(part) (part==='papers'?$('.t-papers'):$('.t-paper details[open]')).scrollIntoView();
}
