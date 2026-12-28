"""From the repository root: python scripts/extract.py. No network access."""
import io, json, hashlib
from pathlib import Path
import fitz
from PIL import Image
sources = Path('sources')
media = Path('site/media')
(sources/'images').mkdir(exist_ok=True)
(media/'pages').mkdir(exist_ok=True, parents=True)
records = {}
web = {}
for file in sorted((sources/'pdf').glob('*.pdf')):
    doc = fitz.open(file)
    prefix = file.stem[0]
    start = int(file.stem[1:].split('-')[0])
    for page in doc:
        n = page.number + start
        key = prefix + str(n)
        records[key] = {'file':file.name,'page':page.number+1,'text':page.get_text(),'images':[]}
        if prefix == 'p':
            pix = page.get_pixmap(matrix=fitz.Matrix(2.5,2.5))
            Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(media/'pages'/f'{key}.webp',quality=90)
        for j,info in enumerate(page.get_images()):
            ref, mask = info[:2]
            tag = f'{key}-{j}'
            raw = doc.extract_image(ref)
            original = tag+'.'+raw['ext']
            record = {'file':original,'sha256':hashlib.sha256(raw['image']).hexdigest()}
            if prefix=='p':
                (sources/'images'/original).write_bytes(raw['image'])
            image = Image.open(io.BytesIO(raw['image'])).convert('RGB')
            if mask:
                alpha=doc.extract_image(mask)
                record['mask']=tag+'-mask.'+alpha['ext']
                if prefix=='p':
                    (sources/'images'/record['mask']).write_bytes(alpha['image'])
                opacity=Image.open(io.BytesIO(alpha['image'])).convert('L')
                image=Image.composite(image,Image.new('RGB',image.size,'black'),opacity.resize(image.size))
            records[key]['images'].append(record)
            if prefix=='m' and n==1: continue
            # Embedded lab photographs omit the page's orientation. Apply
            # the deck's quarter turns without resampling or tilting labels.
            if prefix=='m':
                if n in {3,4,5,7,16,18,19,20,27}:
                    image=image.transpose(Image.Transpose.ROTATE_270)
                elif n==17:
                    image=image.transpose(Image.Transpose.ROTATE_180)
                elif n in {21,24}:
                    image=image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                elif tag=='m28-1':
                    image=image.transpose(Image.Transpose.ROTATE_90)
            image.thumbnail((2000,1800))
            image.save(media/f'{tag}.webp', quality=92, method=4)
            web[tag]={'width':image.width,'height':image.height,'src':f'media/{tag}.webp','page':key}
(sources/'catalog.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
Path('site/data/media.json').write_text(json.dumps(web,indent=2)+'\n')
