'use strict';

// Image coordinates stay fixed in the specimen. Only the fitted surface is transformed.
function landmarks(m,slot){
  return m.pins.map(([x,y,name],i)=>{
    const points=[[x,y,m.radii?.[i]||4],...(m.regions?.[i]||[])];
    return points.map(([cx,cy,r],n)=>{
      const width=2*r*Math.min(1,m.height/m.width);
      return `<button class="ring ${n?'repeat':'pin'}" style="left:${cx}%;top:${cy}%;width:${width}%;--ink:var(--mark${i%4})"
        data-act="pin:${slot}:${i}" data-occurrence="${n}" aria-pressed="false"
        aria-label="${escapeHtml(name)} · ${n+1} of ${points.length}"></button>`;
    }).join('');
  }).join('');
}

function zoom(slot){
  const t=current[slot],m=t.images[indices[slot]];
  openViewer({src:mediaUrl(m.src),title:t.title,slot,m,
    caption:m.context||typeName(m),paging:pageControls(slot)});
}

function openNotes(page){
  if(location.hash.startsWith('#notes/'))history.replaceState(null,'','#notes/'+page);
  const go=n=>openNotes(Math.max(1,Math.min(28,n)));
  openViewer({title:'College notes',src:mediaUrl('media/pages/p'+page+'.webp'),caption:'Original annotated page',
    paging:`<div class="pages">${small('leaf:-1','chevron-left','Previous page')}${page} / 28${small('leaf:1','chevron-right','Next page')}</div>`,
    leaf:delta=>go(page+delta)});
}

function openViewer({src,title,m,slot=0,paging='',caption='',onPick,leaf}){
  const marked=!!m?.pins.length;
  const visible=modal.open&&modal.querySelector('.scope-marks')?
    !modal.querySelector('.scope.clean'):labels;
  const help=onPick?'Tap the feature to answer':'Double-tap to zoom · Drag to pan';
  showDialog(`<div class="scope" data-slot="${slot}">
    <div class="scope-top"><div><strong>${escapeHtml(title)}</strong><small>${escapeHtml(caption||help)}</small></div>
      ${paging}${small('close','x','Close')}</div>
    <div class="scope-port">
      <div class="scope-plane original"><img draggable="false" alt="${escapeHtml(title)}" src="${escapeHtml(src)}">${marked?landmarks(m,slot):''}</div>
      <div class="navigator" hidden><img alt="" src="${escapeHtml(src)}"><i></i></div>
    </div>
    <div class="scope-bar">
      ${small('scale:-1','minus','Zoom out')}<button id="scale" data-act="fit" title="Fit to screen">100%</button>${small('scale:1','plus','Zoom in')}
      <input type="range" min="0" max="100" value="0" aria-label="Zoom level" class="magnify">
      ${small('fit','expand','Fit to screen')}
      ${marked?`<button class="scope-marks" data-act="marks" aria-pressed="${labels}">${icon('eye',17)} Landmarks</button>
        <label class="ink">Opacity <input type="range" aria-label="Landmark opacity" min="10" max="100" value="${personal.opacity||62}"></label>`:''}
      <small>${help}</small>
    </div>
    ${marked?pinInfo(m,slot,true):''}
  </div>`,'zoom');
  const root=modal.firstElementChild, el=s=>root.querySelector(s);
  const port=el('.scope-port'), plane=el('.scope-plane'), img=el('.original img'), nav=el('.navigator');
  const slider=el('.magnify'), points=new Map();
  let factor=1, dx=0, dy=0, w=0,h=0, lastTap, start, dragged=false;
  let focusIndex=-1, example=0;
  const limit=(v,b)=>Math.max(-b,Math.min(b,v));
  function draw(){
    const width=w*factor, height=h*factor;
    dx=limit(dx,Math.max(0,(width-port.clientWidth)/2));
    dy=limit(dy,Math.max(0,(height-port.clientHeight)/2));
    Object.assign(plane.style,{width:width+'px',height:height+'px',transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
    el('#scale').textContent=Math.round(factor*100)+'%';
    slider.value=100*Math.log(factor)/Math.log(12);
    nav.hidden=factor<=1.05 || !!onPick;
    if(!nav.hidden){
      const a=Math.min(1,port.clientWidth/width),b=Math.min(1,port.clientHeight/height);
      Object.assign(el('.navigator i').style,{width:a*100+'%',height:b*100+'%',left:((1-a)/2-dx/width)*100+'%',top:((1-b)/2-dy/height)*100+'%'});
    }
    port.classList.toggle('magnified',factor>1);
  }
  function resize(){
    if(!img.naturalWidth || !port.clientWidth || !port.clientHeight)return;
    const fit=Math.min(port.clientWidth/img.naturalWidth,port.clientHeight/img.naturalHeight);
    const old=w;
    w=fit*img.naturalWidth;h=fit*img.naturalHeight;
    if(old){dx*=w/old;dy*=w/old;}
    draw();
  }
  function scale(to,x=0,y=0,fromX=x,fromY=y){
    const next=Math.min(12,Math.max(1,to));
    dx=x+(dx-fromX)*next/factor;dy=y+(dy-fromY)*next/factor;
    factor=next;draw();
  }
  function setMarks(on){
    root.classList.toggle('clean',!on);
    el('.scope-marks')?.setAttribute('aria-pressed',on);
  }
  function focus(i,n=0){
    focusIndex=i;example=n;
    const pin=m.pins[i],extras=m.regions?.[i]||[], [x,y]=n?extras[n-1]:pin;
    const line=el('.explain');
    root.querySelectorAll('[data-act^="pin:"]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.act.endsWith(':'+i)));
    line.hidden=false;
    line.innerHTML=`${extras.length?`<button data-act="next-mark">${n+1} / ${extras.length+1} · Next ${icon('arrow-right',14)}</button>`:''}<strong>${escapeHtml(pin[2])}.</strong> ${escapeHtml(pin[3])}`;
    resize();
    factor=Math.max(factor,2.5);
    dx=(.5-x/100)*w*factor;dy=(.5-y/100)*h*factor;
    draw();
  }
  function next(step){
    if(leaf)leaf(step);
    else if(m&&current[slot].images.length>1)stepPhoto(slot,step);
  }
  root.onclick=e=>{
    const btn=e.target.closest('[data-act]');
    if(!btn)return;
    e.stopPropagation();
    const [key,arg,i]=btn.dataset.act.split(':');
    if(key==='close')modal.close();
    if(key==='scale')scale(factor*(+arg>0?1.5:1/1.5));
    if(key==='fit')scale(1);
    if(key==='step'||key==='leaf')next(+(i||arg));
    if(key==='marks')setMarks(root.classList.contains('clean'));
    if(key==='pin')focus(+i,+(btn.dataset.occurrence||0));
    if(key==='next-mark')focus(focusIndex,(example+1)%(m.regions[focusIndex].length+1));
  };
  root.onkeydown=e=>{
    if(e.target.tagName==='INPUT')return;
    switch(e.key){
      case 'ArrowLeft': next(-1);break;
      case 'ArrowRight': next(1);break;
      case '+':case '=':scale(factor*1.5);break;
      case '-':scale(factor/1.5);break;
      case '0': scale(1);break;
      case 'l': if(marked)setMarks(root.classList.contains('clean'));break;
      default:return;
    }
    e.preventDefault();
  };
  slider.oninput=()=>scale(12**(slider.value/100));
  if(marked){
    setMarks(visible);
    el('.ink input').oninput=e=>{
      personal.opacity=Number(e.target.value);
      document.documentElement.style.setProperty('--strength',personal.opacity/100);
    };
    el('.ink input').onchange=write;
  }
  function relative(e){
    const rect=port.getBoundingClientRect();
    return {x:e.clientX-rect.left-rect.width/2,y:e.clientY-rect.top-rect.height/2};
  }
  port.onwheel=e=>{
    e.preventDefault();
    const {x,y}=relative(e);
    scale(factor*Math.exp(-e.deltaY*(e.deltaMode?0.04:0.002)),x,y);
  };
  function gesture(){
    const [a,b]=points.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(b.x-a.x,b.y-a.y)}:{...a,span:0};
  }
  port.onpointerdown=e=>{
    if(e.button!==0||points.size===2)return;
    port.setPointerCapture(e.pointerId);
    points.set(e.pointerId,relative(e));
    dragged=points.size>1;
    start=gesture();
  };
  port.onpointermove=e=>{
    if(!points.has(e.pointerId))return;
    points.set(e.pointerId,relative(e));
    const now=gesture();
    if(!dragged&&Math.hypot(now.x-start.x,now.y-start.y)<4)return;
    dragged=true;
    scale(start.span?factor*now.span/start.span:factor,now.x,now.y,start.x,start.y);
    start=now;
  };
  port.onpointercancel=port.onpointerup=e=>{
    if(!points.delete(e.pointerId))return;
    if(points.size){start=gesture();return;}
    if(dragged||e.type==='pointercancel')return;
    const {x,y}=relative(e), t=performance.now();
    if(onPick){
      const r=img.getBoundingClientRect();
      const px=(e.clientX-r.left)*100/r.width,py=(e.clientY-r.top)*100/r.height;
      if(px>=0&&px<=100&&py>=0&&py<=100){modal.close();onPick(px,py);}
      return;
    }
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ring');
    if(target){target.click();return;}
    if(lastTap&&t-lastTap.t<320&&Math.hypot(lastTap.x-x,lastTap.y-y)<34){
      scale(factor>1?1:3,x,y);lastTap=null;
    }else lastTap={x,y,t};
  };
  const observer=new ResizeObserver(()=>root.isConnected?resize():observer.disconnect());
  observer.observe(port);
  modal.addEventListener('close',()=>observer.disconnect(),{once:true});
  img.onload=resize;
  resize();
  el('[data-act="close"]').focus({preventScroll:true});
}
