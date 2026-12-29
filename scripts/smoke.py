"""Run with python scripts/smoke.py http://localhost:3000/ or a bundled HTML file."""
import sys
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/'
offline=not url.startswith('http')
errors=[]
if offline:
    html=Path(url).read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1380,'height':940})
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+r.url[:130]) if r.status>=400 else None)
    if offline:
        # Supply only the local HTML, then disconnect and exercise the entire app.
        url='http://localhost:39189/portable'
        page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.url==url else route.abort())
    page.goto(url,wait_until='load',timeout=60000)
    if offline:page.context.set_offline(True)
    def goto(route):
        page.evaluate('r=>location.hash=r',route)
        page.wait_for_function('r=>document.querySelector("main").classList.contains("route-"+r)',arg=route.split('/')[0])
    def click(selector):
        page.locator(selector).first.click()
    def act(action):
        click('[data-act="'+action+'"]')
    def q(action):
        click('[data-q="'+action+'"]')
    page.wait_for_selector('.t-tile')
    assert page.locator('.t-tile').count()==16
    click('a[href="#theory/first"]')
    page.wait_for_function("document.querySelectorAll('.t-tile').length===6")
    click('a[href="#theory/shock"]')
    page.wait_for_selector('.t-done input')
    assert not page.locator('.core').is_visible()
    assert 'classify shock' in page.locator('.exam-question h2').inner_text()
    click('[data-part="0"]')
    assert '1 / 3' in page.inner_text('#covered')
    click('.draft summary')
    click('.use-plan')
    assert page.locator('.draft-preview h3').count()==3
    text='# Heading\n- one\n- <b>plain</b>\na -> b → c\nA | B\nx | y'
    page.fill('textarea',text)
    assert not page.locator('.use-plan').is_visible()
    assert page.locator('.draft-preview ul li').count()==2
    assert page.locator('.draft-preview ol li').count()==3
    assert page.locator('.draft-preview table td').inner_text()=='y'
    assert not page.locator('.draft-preview b').count()
    click('#past')
    click('.question-links a[href="#theory/shock/2"]')
    page.wait_for_selector('.reader h1:text-is("Septic shock")')
    assert not page.input_value('textarea')
    assert '0 / 4' in page.inner_text('#covered')
    page.select_option('#reading-topic','0')
    page.wait_for_selector('.reader h1:text-is("Shock")')
    assert page.input_value('textarea')==text
    assert '1 / 3' in page.inner_text('#covered')
    click('.archive summary')
    assert 'hypoperfusion' in page.locator('.core').inner_text()
    assert page.locator('.deeper h3').count()>=4
    click('#past')
    assert 'Q018' in page.locator('.drawer-pages').inner_text()
    page.keyboard.press('Escape')
    click('#focus')
    assert not page.locator('#header').is_visible()
    click('#focus')
    click('button[data-figure]')
    page.wait_for_function("document.querySelector('.scope-plane img')?.naturalWidth>0")
    page.keyboard.press('Escape')
    click('.t-done input')
    click('.crumb a')
    page.wait_for_selector('.t-guide')
    assert '1 / 16 reviewed' in page.locator('.t-guide').inner_text()
    act('search')
    page.fill('#modal input','rickets')
    click('.results a[href^="#theory/bone/"]')
    page.wait_for_selector('.reader')
    assert 'rickets' in page.locator('#reading-topic option:checked').inner_text().lower()
    click('#practice')
    click('a[href="#theory/mock/1"]')
    page.wait_for_selector('.t-paper article')
    click('a[href="#theory/mock/6"]')
    page.wait_for_selector('.t-paper h2:text("Set 6")')
    assert page.locator('.t-paper article').count()==6
    click('.navitem[href="#atlas"]')
    page.wait_for_selector('.card')
    assert page.locator('.card').count()==20
    act('subject:Microbiology')
    assert page.locator('.card').count()==29
    assert page.evaluate("study.topics.filter(t=>!t.graded).map(t=>t.id)")==['p2','m4']
    assert page.evaluate("study.topics.filter(t=>t.graded).flatMap(t=>t.images).length")==100
    click('.card a[href="#slide/m4"]')
    page.wait_for_selector('.route-slide')
    assert 'Fume Hood' in page.locator('main').inner_text()
    assert not page.locator('.heading a[href^="#spotter"]').count()
    click('.navitem[href="#atlas"]')
    act('subject:Pathology')
    act('search')
    page.fill('#modal input','keratin pearl')
    assert page.locator('.results a[href="#slide/p14"]').count()
    click('.results a[href="#slide/p14"]')
    page.wait_for_selector('.route-slide')
    act('save:p14')
    act('pin:0:0')
    assert page.locator('.explain').is_visible()
    act('zoom:0')
    act('scale:1')
    assert page.locator('#scale').inner_text()=='150%'
    click('#modal .pin')
    assert page.inner_text('#scale')=='250%'
    assert '1 / 4' in page.inner_text('#modal .explain')
    act('next-mark')
    assert '2 / 4' in page.inner_text('#modal .explain')
    act('marks')
    assert not page.locator('#modal .ring').first.is_visible()
    page.keyboard.press('0')
    assert page.inner_text('#scale')=='100%'
    act('marks')
    click('#modal [data-act="step:0:1"]')
    act('close')
    assert page.locator('.slide-foot a[target]').count()==1
    act('step:0:-1')
    act('notes:p14')
    page.wait_for_function("document.querySelector('.original img').naturalWidth>0")
    page.keyboard.press('ArrowRight')
    assert '15 / 28' in page.inner_text('#modal .scope-top')
    act('close')
    goto('compare/p14,p21')
    act('labels')
    assert not page.locator('.pin').count()
    act('labels')
    act('tab:gross')
    act('tab:viva')
    click('details summary')
    act('tab:cases')
    assert page.locator('details').count()>=6
    act('choose:0')
    click('.results a[href="#compare/p13,p21"]')
    page.wait_for_selector('[data-act="save:p13,p21"]')
    act('save:p13,p21')
    goto('saved')
    assert page.locator('.pair-link').count()==1
    assert page.locator('.card').count()==1
    # Every route is tested at phone, tablet and/or desktop size.
    for width in [320,390,768,1100,1412]:
        page.set_viewport_size({'width':width,'height':840})
        for r in ['theory','atlas','theory/eye-ent','slide/p11','theory/mock/3','compare/p22,p23','spotter','saved']:
            goto(r)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,r)
    page.set_viewport_size({'width':390,'height':842})
    for mode in ['spotter','cases','viva','locate']:
        goto('spotter/'+mode+'/p14,p21')
        if mode in ['spotter','locate']:q('opt:source:external')
        q('start')
        if mode=='spotter':
            q('expand')
            click('#modal [data-act="close"]')
        if mode=='cases':
            assert not page.locator('.q-options button').count()
            q('choices')
        if mode=='locate': click('.q-locate .pin')
        elif mode!='viva':q('pick:0')
        q('check')
        assert page.locator('.q-explain').is_visible()
        if mode=='viva':q('know')
        else:q('next')
        q('setup')
        goto('atlas')
    goto('spotter/cases/p14')
    q('start')
    for i in range(3):
        q("choices")
        page.get_by_role('button',name='Squamous cell carcinoma',exact=False).first.click()
        q('check')
        q('next')
    assert '3 / 3' in page.locator('.q-score').inner_text()
    goto('saved')
    assert '7 correct' in page.inner_text('.stats')
    # Decode each study photograph and confirm every overlay has its explanation.
    verdict=page.evaluate("""async()=>{
      let frames=0,pins=0;
      for(const topic of study.topics){
        current=[topic];indices=[0];view='slide';activeTab='micro';
        for(let j=0;j<topic.images.length;j++){
          indices[0]=j;renderStudy();
          const img=document.querySelector('.canvas img');
          await img.decode();
          if(img.naturalWidth!==topic.images[j].width || img.clientWidth===0)throw Error(topic.id);
          for(const el of document.querySelectorAll('.pin')){
            el.click();
            if(!document.querySelector('.explain:not([hidden])'))throw Error(el.outerHTML);
            pins++;
          }
          frames++;
        }
      }
      return {frames,pins}
    }""")
    assert verdict['pins']>=160 and verdict['frames']>=102,verdict
    page.set_viewport_size({'width':320,'height':1000})
    for mode in ['slide','compare']:
        page.evaluate("""mode=>{
          view=mode;window.scrollTo(0,0);
          for(const topic of study.topics.filter(t=>t.subject==='Pathology')){
            current=mode==='slide'?[topic]:[topic,related(topic)];indices=[0,0];
            for(let i=0;i<topic.images.length;i++){
              indices[0]=i;renderStudy();
              for(const pin of document.querySelectorAll('.slide:first-child .pin')){
                const {x,y,width,height}=pin.getBoundingClientRect();
                if(document.elementFromPoint(x+width/2,y+height/2)!==pin)throw Error(topic.images[i].id+' landmark covered');
              }
            }
          }
        }""",mode)
    # Run all diagram, gallery and topic links through the same renderer offline.
    assert page.evaluate("""async()=>{
      for(const key of Object.keys(theory.visuals)){
        renderTheory(...key.split('/'));
        const archive=document.querySelector('.archive');
        if(archive.open||document.documentElement.scrollWidth>innerWidth||
           document.querySelectorAll('[data-part]').length!==theory.prompts[key].parts.length||
           document.querySelectorAll('.gallery img').length!==theory.references[key].length)throw Error(key);
        archive.open=true;
        const [id,n]=key.split('/');
        const note=theory.chapters.find(c=>c.id===id).notes[n-1];
        const points=Array.from(document.querySelectorAll('.core ol>li'),li=>
          Array.from(li.querySelectorAll('p'),p=>p.textContent).join(' '));
        if(JSON.stringify(points)!==JSON.stringify(note.points))throw Error('Changed text '+key);
        if(document.documentElement.scrollWidth>innerWidth ||
          !document.querySelector('.reader .core p') ||
          document.querySelectorAll('.reader .deeper h3').length<4 ||
          !document.querySelector('.reader table th'))throw Error(key);
        for(const image of document.querySelectorAll('.reader img')){
          image.loading='eager';
          await image.decode();
        }
      }
      return Object.keys(theory.visuals).length
    }""")==80
    assert not errors,errors
    print('PASS', 'offline' if offline else 'server', verdict, '5 widths, all practice modes, scoring, bookmarks, search, compare, theory and mocks')
    browser.close()
