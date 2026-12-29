// One session per route. A card links its prompt, image and explanation to one topic.
(() => {
  'use strict';
  const modes = {
    spotter: ['scan-eye', 'Image spotter', 'Identify an unlabeled slide'],
    locate: ['crosshair', 'Find a feature', 'Mark a feature on the specimen'],
    cases: ['book-open-text', 'Diagnosis cases', 'Recall a diagnosis or show choices'],
    viva: ['messages-square', 'Viva cards', 'Recall, reveal and self-assess']
  };
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const eligible = t => t.graded;
  const external = img => img.id?.startsWith('x') || img.external || img.src.includes('extra/');
  let root, study, scope, cfg, run, timer;
  const icon = (name, n) => study.icon(name, n);
  const btn = (action, label, cls='', attrs='') =>
    `<button type="button" class="${cls}" data-q="${esc(action)}" ${attrs}>${label}</button>`;
  const arrow = () => icon('arrow-right', 18);
  const atlas = () => `<a class="q-exit" href="#atlas">${icon('arrow-left',16)} Important slides</a>`;

  function stop() {
    clearInterval(timer);
    run = null;
    if (root?.onclick === click) root.onclick = null;
  }
  function open(selected, mode='spotter') {
    stop();
    root = document.querySelector('#app');
    study = window.study;
    scope = selected.filter(eligible);
    cfg = {mode, filter:'all', source:'mixed', size:10, seconds:0};
    if (!Object.hasOwn(modes,mode) || !scope.some(t => entries(t).length)) cfg.mode = 'spotter';
    root.onclick = click;
    setup();
  }
  function entries(t, mode=cfg.mode) {
    if (mode === 'locate') {
      return entries(t, 'spotter').filter(img=>img.pins.length>1)
        .flatMap(img=>img.pins.map((pin,index)=>({img,index,pin})));
    }
    if (mode !== 'spotter') return t[mode] || [];
    return t.images.filter(i => cfg.source === 'mixed' || external(i) === (cfg.source === 'external'));
  }
  function matches(t, f) {
    if (f === 'all') return true;
    if (f === 'weak') return study.stats[t.id]?.miss;
    if (f === 'tumors') return t.tumor;
    return t.subject === f;
  }
  function options(title, key, choices) {
    return `<fieldset class="q-set"><legend>${title}</legend><div class="q-wrap">${choices.map(([k, text]) =>
      btn(`opt:${key}:${k}`, esc(text), 'q-chip', `aria-pressed="${cfg[key] === k}"`)).join('')}</div></fieldset>`;
  }

  function render(html, cls, focus=true) {
    root.innerHTML = `<section class="quiz ${cls}" tabindex="-1">${html}</section>`;
    if (focus) {
      root.firstElementChild.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  function setup(restore) {
    run = null;
    clearInterval(timer);
    const availableModes = Object.keys(modes).filter(m => scope.some(t => entries(t,m).length));
    if (!availableModes.length) {
      render(`${atlas()}<h1>No practice slides in this set</h1><p>Choose another topic to practice.</p>`, 'q-setup');
      return;
    }
    const available = scope.filter(t => entries(t).length);
    const filters = [['all','All topics'],['Pathology','Pathology'],['Microbiology','Microbiology'],
      ['tumors','Tumors'],['weak','Needs review']].filter(([f]) => {
        const subset = available.filter(t => matches(t,f));
        return f === 'all' || (subset.length && subset.length < available.length);
      });
    if (!filters.some(([f]) => f === cfg.filter)) cfg.filter = 'all';
    const topics = available.filter(t => matches(t,cfg.filter));
    const total = topics.reduce((n,t) => n + entries(t).length,0);
    const sizes = [5,10,20].filter(n => n < total).map(n => [n,n]);
    sizes.push([total,`All ${total}`]);
    if (!sizes.some(([k]) => k === cfg.size)) cfg.size = Math.min(10,total);
    const hasExtras = scope.some(t => t.images.some(external));
    const includeCollege = scope.some(t => t.images.some(i => !external(i)));
    const startCount = cfg.size + (cfg.size === 1 ? ' question' : ' questions');
    render(`<div class="q-line">${atlas()}<span>${topics.length} ${topics.length === 1 ? 'topic' : 'topics'} · ${total} available</span></div>
      <h1>Practice</h1>
      <div class="q-modes">${availableModes.map(k => {
        const [sym,title,hint] = modes[k];
        return btn('opt:mode:'+k,`${icon(sym,23)}<strong>${title}</strong><span>${hint}</span>`, 'q-mode',
          `aria-pressed="${cfg.mode === k}"`);
      }).join('')}</div>
      ${['locate','spotter'].includes(cfg.mode) && hasExtras && includeCollege ? options('Images','source',
        [['mixed','All images'],['college','College slides'],['external','Extra examples']]) : ''}
      ${filters.length > 1 ? options('Topics','filter',filters) : ''}
      ${total > 1 ? options('Questions','size',sizes) : ''}
      ${options('Time per question','seconds',[[0,'Untimed'],[30,'30 sec'],[60,'1 min'],[120,'2 min']])}
      <div class="q-start">${btn('start',`Start ${startCount} ${arrow()}`,'btn primary')}</div>`, 'q-setup', !restore);
    if (restore) root.querySelector(`[data-q="${restore}"]`)?.focus({preventScroll:true});
  }

  // Sample every selected topic once before taking a second case from any topic.
  function deck() {
    const stacks = scope.filter(t => matches(t,cfg.filter)).map(t =>
      study.shuffle(entries(t)).map(entry => ({topic:t,entry})));
    const cards = [];
    while (stacks.some(s => s.length)) {
      for (const stack of study.shuffle(stacks)) if (stack.length) cards.push(stack.pop());
    }
    return cards.slice(0,cfg.size);
  }
  function distractors(topic) {
    if (cfg.mode === 'cases') {
      // A narrow slide set should not give away the answer by limiting the alternatives.
      const alternatives = {
        p3:['Coagulative necrosis','Liquefactive necrosis','Fat necrosis'],
        p4:['Haemosiderin','Lipofuscin','Bilirubin'],
        p5:['Cystic degeneration','Red degeneration','Dystrophic calcification'],
        p6:['Periappendicitis','Meckel diverticulitis','Crohn disease'],
        p8:['Acute cholecystitis','Gallbladder adenocarcinoma','Biliary dyskinesia'],
        p10:['Acute suppurative inflammation','Fibrinous inflammation','Granulation tissue'],
        p11:['Prostatic adenocarcinoma','Chronic prostatitis','Prostatic abscess'],
        p13:['Irritation fibroma','Squamous cell carcinoma','Pyogenic granuloma'],
        p14:['Squamous carcinoma in situ','Basal cell carcinoma','Squamous cell papilloma'],
        p15:['Epidermoid cyst','Neurofibroma','Angiolipoma'],
        p17:['Adenomyosis','Leiomyosarcoma','Endometrial polyp'],
        p19:['Schwannoma','Traumatic neuroma','Lipoma'],
        p20:['Chondroblastoma','Aneurysmal bone cyst','Osteosarcoma'],
        p21:['Squamous cell carcinoma','Melanoma','Sebaceous carcinoma'],
        p22:['Oligodendroglioma','Glioblastoma','Ependymoma'],
        p23:['Oligodendroglioma','Astrocytoma, IDH-mutant','Primary CNS lymphoma'],
        p24:['Schwannoma','Solitary fibrous tumour','Dural metastasis'],
        p25:['Neurofibroma','Perineurioma','Malignant peripheral nerve sheath tumour'],
        p26:['Medulloepithelioma','Uveal melanoma','Choroidal haemangioma']
      };
      if (alternatives[topic.id]) return study.shuffle([topic,...alternatives[topic.id].map(title=>({title}))]);
    }
    // A field may show both a tissue change and its underlying lesion.
    const overlap = {p5:'p17', p17:'p5', p3:'p10', p10:'p3'};
    const allowed = t => eligible(t) && t.subject === topic.subject &&
      t.id !== topic.id && t.id !== overlap[topic.id];
    let pool = scope.filter(allowed);
    if (!pool.length) pool = study.topics.filter(allowed);
    const byGroup = t => t.group === topic.group ? 0 : t.tumor === topic.tumor ? 1 : 2;
    pool = study.shuffle(pool).sort((a,b) => byGroup(a)-byGroup(b));
    return study.shuffle([topic,...pool.slice(0,3)]);
  }
  function start(cards) {
    run = {cards, index:0, missed:[]};
    next();
  }
  function answerOptions() {
    return run.choices.map((t,i) => btn('pick:'+i,`<b>${'ABCD'[i]}</b>${esc(t.title)}<span></span>`,
      'q-option','aria-pressed="false"')).join('');
  }
  const checkButton = () => btn('check','Check answer '+arrow(),'btn primary','disabled');
  function showChoices() {
    run.recall = false;
    root.querySelector('.q-options').innerHTML = answerOptions();
    root.querySelector('.q-foot').innerHTML = checkButton();
    root.querySelector('.q-option').focus();
  }
  function casePrompt(text) {
    const [history,finding,question] = text.split('\n');
    return `<div class="q-case">
      <p>${esc(history)}</p>
      <p class="q-finding">${esc(finding)}</p>
      <h1>${esc(question)}</h1></div>`;
  }
  function regions(img,i) {
    const [x,y] = img.pins[i];
    return [[x,y,img.radii?.[i]||4],...(img.regions?.[i]||[])];
  }
  function ringStyle(img,[x,y,r]) {
    return `left:${x}%;top:${y}%;width:${2*r*Math.min(1,img.height/img.width)}%`;
  }
  function markLocation(x,y) {
    if (!run || run.revealed) return;
    choose(-1);
    run.point = [x,y];
    const img = run.cards[run.index].entry.img;
    root.querySelector('.q-locate .canvas').insertAdjacentHTML('beforeend',
      `<i class="q-ring q-picked" style="${ringStyle(img,[x,y,2])}"></i>`);
  }
  function hit(entry) {
    if (!run.point) return run.chosen===entry.index;
    const {img,index}=entry;
    const [x,y]=run.point;
    // Both axes use percentages of the full image, but radii use its shorter side.
    return regions(img,index).some(([cx,cy,r]) =>
      Math.hypot((cx-x)*img.width,(cy-y)*img.height) <= r*Math.min(img.width,img.height));
  }
  function expand() {
    const locate = cfg.mode==='locate';
    const {entry} = run.cards[run.index];
    const src = study.mediaUrl(locate ? entry.img.src : entry.src);
    const select = locate && !run.revealed;
    openViewer({src, title:select ? entry.pin[2] : 'Unlabelled specimen',
      caption:select ? 'Tap to select · Pinch to zoom · Drag to pan' : '',
      onPick:select ? markLocation : undefined});
  }
  function next() {
    const card = run.cards[run.index];
    run.chosen = -1;
    run.revealed = false;
    run.graded = false;
    run.point = null;
    run.recall = cfg.mode === 'cases';
    const locate=cfg.mode === 'locate';
    run.choices = cfg.mode === 'viva' || locate ? [] : distractors(card.topic);
    const num = run.index + 1;
    const len = run.cards.length;
    const image = cfg.mode === 'spotter';
    const src = image ? esc(study.mediaUrl(card.entry.src)) : '';
    const field=locate?card.entry.img:null;
    const visual = locate ? `
      <div class="q-field"><div class="photo q-locate"><div class="canvas" style="--ratio:${field.width/field.height}">
        <img src="${esc(study.mediaUrl(field.src))}" alt="Specimen with numbered landmarks">
        ${field.pins.map((_,i)=>btn('pick:'+i, `<span>${i+1}</span>`, 'pin q-ring', `aria-pressed="false" aria-label="Point ${i+1}" style="${ringStyle(field,regions(field,i)[0])}"`)).join('')}
      </div></div>
      ${btn('expand',icon('maximize',17)+' Enlarge specimen','btn')}</div>` : image ? `
      <button type="button" data-q="expand" class="q-image" aria-label="Enlarge specimen">
        <img alt="Unlabeled specimen" src="${src}"><span>${icon('maximize',18)}</span></button>` : '';
    const prompt = locate ? 'Find '+esc(card.entry.pin[2]) : image ? 'What do you see in this field?' : esc(card.entry[0]);
    const prefix = cfg.mode === 'viva' ? `<span class="q-kicker">${esc(card.topic.title)}</span>` : '';
    render(`<div class="q-line">${btn('setup',icon('x',18)+' End session','q-exit')}
      <span>${modes[cfg.mode][1]}</span>
      <span class="q-nums">${cfg.seconds ? `<span class="q-timer" role="timer">${cfg.seconds}s</span>` : ''}
      ${num} <span>/ ${len}</span></span></div>
      <div class="q-track"><div style="width:${num/len*100}%"></div></div>
      <div class="q-stage">${visual}<div class="q-answers">
      ${prefix}${run.recall ? casePrompt(card.entry[0]) : `<h1>${prompt}</h1>`}
      ${locate?`<p class="q-hint">Tap the feature or choose a numbered point. Enlarge to pinch, zoom and pan.</p>
        <div class="q-wrap">${field.pins.map((_,i)=>btn("pick:"+i,"Point "+(i+1),"q-chip", 'aria-pressed="false"')).join('')}</div>`:''}
      <div class="q-options">${run.recall ? '' : answerOptions()}</div>
      <div class="q-feedback" aria-live="polite"></div><div class="q-foot">
        ${run.recall ? btn('choices','Show choices','btn') : ''}
        ${run.recall || cfg.mode === 'viva' ? btn('check','Reveal answer '+icon('eye'),'btn primary') : checkButton()}
      </div></div></div>`, image || locate ? 'q-play' : 'q-play q-narrow');
    if (cfg.seconds) {
      const deadline = Date.now() + cfg.seconds * 1000;
      const label = root.querySelector('.q-timer');
      timer = setInterval(() => {
        const left = Math.max(0, Math.ceil((deadline - Date.now())/1000));
        label.textContent = left + 's';
        if (left <= 10) label.classList.add('q-urgent');
        if (!left) reveal(true);
      },200);
    }
  }

  function choose(i) {
    if (run.revealed) return;
    run.chosen = i;
    if(cfg.mode==='locate') {
      root.querySelector('.q-picked')?.remove();
      run.point=null;
      root.querySelectorAll('[data-q^="pick:"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.q==='pick:'+i));
    }
    root.querySelectorAll('.q-option').forEach((b,n) => {
      b.setAttribute('aria-pressed', String(i === n));
      b.lastElementChild.innerHTML = i === n ? icon('circle-dot',18) : '';
    });
    root.querySelector('[data-q="check"]').disabled = false;
  }
  function record(correct) {
    if (run.graded) return;
    const card = run.cards[run.index];
    run.graded = true;
    if (!correct) run.missed.push(card);
    study.saveResult(card.topic.id, correct);
  }
  function advanceBtn() {
    return btn('next',(run.index+1 === run.cards.length ? 'See results ' : 'Next question ')+arrow(),'btn primary');
  }
  function reveal(expired=false) {
    if (run.revealed) return;
    run.revealed = true;
    clearInterval(timer);
    document.querySelector('#modal.zoom[open]')?.close();
    const {topic,entry} = run.cards[run.index];
    const viva = cfg.mode === 'viva';
    const selfGrade = (viva || run.recall) && !expired;
    const locate=cfg.mode==='locate';
    const right = !expired && (locate ? hit(entry) : run.choices[run.chosen] === topic);
    if(locate){
      root.querySelectorAll('[data-q^="pick:"]').forEach(el=>{
        el.disabled=true;
        el.classList.toggle('q-correct', el.dataset.q==='pick:'+entry.index);
        el.classList.toggle('q-wrong', run.chosen!==entry.index && el.dataset.q==='pick:'+run.chosen);
      });
      root.querySelector('.q-picked')?.classList.add(right ? 'q-correct':'q-wrong');
      root.querySelector('.q-locate .canvas').insertAdjacentHTML('beforeend',
        regions(entry.img,entry.index).slice(1).map(p=>`<i class="q-ring q-correct" style="${ringStyle(entry.img,p)}"></i>`).join(''));
    }
    if (!selfGrade) record(right);
    root.querySelectorAll('.q-option').forEach((b,n) => {
      b.disabled = true;
      const match = run.choices[n] === topic;
      b.classList.toggle('q-correct',match);
      b.classList.toggle('q-wrong',n === run.chosen && !match);
      b.lastElementChild.innerHTML = match ? icon('circle-check') : n === run.chosen ? icon('circle-x') : '';
    });
    const msg = selfGrade ? 'Model answer' : expired ? 'Time up' : right ? 'Correct' : 'Review';
    const reason = locate ? 'Point '+(entry.index+1)+' · '+entry.pin[2]+'. '+entry.pin[3]+
      (entry.img.regions?.[entry.index]?.length?' Green rings show all accepted examples.':'')+
      (run.chosen>=0&&run.chosen!==entry.index?' You selected '+entry.img.pins[run.chosen][2]+'.':'') : cfg.mode === 'spotter'
      ? [entry.context, entry.pins?.[0]?.[3] || topic.clues.join(' · ')].filter(Boolean).join(' — ')
      : entry[1];
    const feedback = root.querySelector('.q-feedback');
    feedback.innerHTML = `<div class="q-explain ${selfGrade || right ? '' : 'q-review'}" tabindex="-1">
      <strong>${msg}${viva ? '' : ' · '+esc(topic.title)}</strong>
      <p>${esc(reason)}</p>
      ${!right && !viva && !run.recall && topic.differential ? `<p>${esc(topic.differential)}</p>` : ''}
      <a href="#slide/${esc(topic.id)}">Study slide ${icon('arrow-right',15)}</a>
      </div>`;
    root.querySelector('.q-foot').innerHTML = selfGrade ?
      btn('miss','Review again','btn')+btn('know','Got it '+icon('check'),'btn primary') : advanceBtn();
    feedback.firstElementChild.focus({preventScroll:true});
    if (root.querySelector('.q-foot').getBoundingClientRect().bottom > innerHeight-72)
      feedback.scrollIntoView({block:'center'});
  }
  function results() {
    const n = run.cards.length, wrong = run.missed.length;
    const missedTopics = [...new Set(run.missed.map(c => c.topic))];
    render(`<div class="q-line">${atlas()}${modes[cfg.mode][1]}</div>
      <h1>Session complete</h1>
      <div class="q-score">${n-wrong} / ${n} <span>${cfg.mode === 'viva' ? 'recalled' : 'correct'}</span></div>
      ${wrong ? `<h2>Review these topics</h2>${missedTopics.map(t =>
        `<a class="q-result" href="#slide/${esc(t.id)}">${esc(t.title)}${arrow()}</a>`).join('')}` : ''}
      <div class="q-foot q-wrap">${btn('setup','New session','btn')}${btn('restart','Start again','btn')}
      ${wrong ? btn('repeat','Retry missed ('+wrong+') '+arrow(),'btn primary') : ''}</div>`, 'q-setup q-narrow');
  }
  function click(e) {
    if (e.target.matches('.q-locate img')) {
      const box=e.target.getBoundingClientRect();
      return markLocation(100*(e.clientX-box.left)/box.width,100*(e.clientY-box.top)/box.height);
    }
    const b = e.target.closest('[data-q]');
    if (!b || b.disabled) return;
    const [act,key,v] = b.dataset.q.split(':');
    switch (act) {
      case 'opt':
        cfg[key] = ['size','seconds'].includes(key) ? Number(v) : v;
        if (key === 'mode') cfg.source = 'mixed';
        return setup(b.dataset.q);
      case 'start': return start(deck());
      case 'setup': return setup();
      case 'pick': return choose(Number(key));
      case 'choices': return showChoices();
      case 'check': return reveal();
      case 'know':
      case 'miss':
        record(act === 'know');
        break;
      case 'next': break;
      case 'restart': return start(study.shuffle(run.cards));
      case 'repeat': return start(study.shuffle(run.missed));
      case 'expand': return expand();
      default: return;
    }
    if (++run.index < run.cards.length) next();
    else results();
  }
  window.quiz = {open, stop};
})();
