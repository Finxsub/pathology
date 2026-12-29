"""Run after changes to the study material. Exits nonzero on any mismatch."""
from pathlib import Path
import hashlib
import json
from PIL import Image

site=Path('site')
def read(key):
    return json.loads((site/'data'/f'{key}.json').read_text())
media, pins, extra, path, micro = map(read, ['media','pins','extra','pathology','microbiology'])
catalog=json.loads(Path('sources/catalog.json').read_text())
pages = [n for topic in path for n in topic['pages']]
assert sorted(pages)==list(range(2,28))
assert sorted(t[0] for t in micro)==[*range(2,29),30,31]
assert len(set(t['id'] for t in path))==len(path)
assert set(pins)=={k for k in media if k.startswith('p')}
assert {t['id'] for t in path if t['id']!='p2'}=={x['topic'] for x in extra}
assert len({x['id'] for x in extra})==len(extra)
credits=(site/'media/extra/credits.html').read_text()
provenance=Path('docs/extra.md').read_text()
for topic in path:
    assert topic['id']=='p'+str(topic['pages'][0])
    for key in ['micro','gross','clues','viva','cases']:
        assert len(topic[key])>1
    for q,a in topic['viva']+topic['cases']:
        assert q.strip() and a.strip()
for key,page in catalog.items():
    assert (Path('sources/pdf')/page['file']).exists()
    if key.startswith('p'):
        with Image.open(site/'media/pages'/f'{key}.webp') as im:
            im.load()
        for entry in page['images']:
            raw=Path('sources/images')/entry['file']
            assert hashlib.sha256(raw.read_bytes()).hexdigest()==entry['sha256']
            if 'mask' in entry: assert (raw.parent/entry['mask']).exists()
for entry in extra:
    assert 'id="'+entry['id']+'"' in credits
    assert hashlib.sha256((site/entry['src']).read_bytes()).hexdigest() in provenance
    pins[entry['id']]=entry['pins']
for item in [*media.values(),*extra]:
    with Image.open(site/item['src']) as im:
        im.load()
        assert im.size==(item['width'], item['height'])
for key, points in pins.items():
    assert len(points)>1
    for x,y,title,explanation in points:
        assert 0<x<100 and 0<y<100 and title and explanation, key
print(f"{len(path)} pathology + {len(micro)} microbiology topics, {len(media)} course images, {len(extra)} extras, {sum(map(len,pins.values()))} landmarks")

theory=read('theory')
chapters=theory['chapters']
ids={c['id'] for c in chapters}
assert len(ids)==len(chapters)==16
assert {c['block'] for c in chapters}=={'General','MSK','Neuro'}
assert {s for c in chapters for s in c['slides']}=={t['id'] for t in path}
assert sum(len(c['notes']) for c in chapters)==80
assert {c['forecast']['id'] for c in chapters if 'forecast' in c}=={f'D0{i}' for i in range(1,9)}
totals={}
questions=[q for c in chapters for q in c['questions']]
assert len({q['id'] for q in questions})==len(questions)==75
assert sum(q['kind']=='Board' for q in questions)==47
for c in chapters:
    assert c['notes'] and all(n['title'] and len(n['points'])>=3 for n in c['notes'])
    board=[q for q in c['questions'] if q['kind']=='Board']
    assert len({q['paper'] for q in board})==c.get('count',0)
    for q in board:
        totals[q['paper']]=totals.get(q['paper'],0)+int(q['marks'])
assert sorted(totals.values())==[20]*8,totals
assert len(theory['mocks'])==6
for mock in theory['mocks']:
    assert [q['number'] for q in mock]==['12','13','14a','14b','14c','14d']
    assert all(q['chapter'] in ids for q in mock)
    assert sum(int(m) for q in mock for m in q['marks'].split('+'))==20
print('16 chapters, 80 outlines, 75 historical questions, 8 forecasts and 6 complete mocks')

regions=read('regions')
extra_locations=0
for image,features in regions.items():
    assert image in pins
    for index,points in features.items():
        assert 0<=int(index)<len(pins[image]) and points
        for x,y,r in points:
            assert 0<x<100 and 0<y<100 and 0<r<25
            extra_locations+=1
assert extra_locations==238 and len(regions)==67
for topic in path:
    for prompt,answer in topic['cases']:
        history,feature,question=prompt.splitlines()
        assert history and feature and question.endswith('?') and answer
print(f'{extra_locations} additional locations, {sum(len(t["cases"]) for t in path)} three-part diagnosis cases')

visuals,figures=read('visuals'),read('figures')
assert set(visuals)=={f"{c['id']}/{i+1}" for c in chapters for i in range(len(c['notes']))}
for c in chapters:
    for n in c['notes']:
        assert len(n['details'])>=4 and all(label and body for label,body in n['details'])
used=set()
for key,v in visuals.items():
    used.update(v['images'])
    assert len(v['flow'])>=3 and len(v['table'])>=3
    assert all(len(row)==len(v['table'][0]) for row in v['table']),key
references=read('reference-images')
assert references.keys()==visuals.keys()
gross={m['id'] for m in extra if m['type']=='gross'}
for key,images in references.items():
    assert len(set(images))==len(images) and set(images)<=figures.keys()|gross,key
    used.update(images)
print(sum(bool(images) for images in references.values()),'topics with reference images')
assert used-{m['id'] for m in extra}==set(figures)
for f in figures.values():
    assert f['licenseUrl'] and f['attribution'] and f['sourceUrl'] and f['label']
    assert hashlib.sha256((site/f['src']).read_bytes()).hexdigest()==f['sha256']
    with Image.open(site/f['src']) as im: im.load()
print(len(visuals),'illustrated answer plans,',len(figures),'new verified figure files')

linked=questions+[c['forecast'] for c in chapters if 'forecast' in c]+[q for m in theory['mocks'] for q in m]
for q in linked:
    assert q['targets'] and set(q['targets']) <= visuals.keys(),q
print(len(linked),'past, forecast and mock questions linked to topics')

prompts=read('prompts')
assert prompts.keys()==visuals.keys()
assert len({p['question'] for p in prompts.values()})==len(prompts)
for c in chapters:
    for i,n in enumerate(c['notes'],1):
        key=f"{c['id']}/{i}"
        prompt=prompts[key]
        assert prompt['question'].endswith('?') and all(prompt['parts']),key
        assert len(prompt['parts'])==len(n['points']),key
print(len(prompts),'practice questions,',sum(len(p['parts']) for p in prompts.values()),'guiding questions')
