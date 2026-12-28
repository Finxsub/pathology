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
