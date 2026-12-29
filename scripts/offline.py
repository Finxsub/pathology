"""Build one portable HTML file with all study data and images, using only stdlib."""
import base64
import json
import mimetypes
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'site'
output = Path(sys.argv[1] if len(sys.argv) > 1 else 'Pathscope.html')

def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

def data_uri(path):
    return f"data:{mimetypes.guess_type(path.name)[0]};base64,{encode(path)}"

def literal(obj):
    return json.dumps(obj, separators=(',', ':')).replace('<', r'\u003c')

page = (root/'index.html').read_text()
for name in ['style','quiz','viewer']:
    css=(root/f'{name}.css').read_text()
    for font in (root/'fonts').glob('*.woff2'):
        css=css.replace(f'fonts/{font.name}',data_uri(font))
    page=page.replace(f'<link rel="stylesheet" href="{name}.css">','<style>'+css+'</style>')

media = {p.relative_to(root).as_posix():[mimetypes.guess_type(p.name)[0],encode(p)]
         for p in (root/'media').rglob('*') if p.suffix in {'.webp','.jpg','.png','.jpeg'}}
data = {p.stem:json.loads(p.read_text()) for p in (root/'data').glob('*.json')}
credits = (root/'media/extra/credits.html').read_text()
js = '''const files={};
for(const [key,[mime,bytes]] of Object.entries(MEDIA_JSON)){
  const raw=atob(bytes),buffer=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)buffer[i]=raw.charCodeAt(i);
  files[key]=URL.createObjectURL(new Blob([buffer],{type:mime}));
}
let credits=CREDIT_HTML;
for(const x of DATA_EXTRA)credits=credits.replaceAll('"'+x.src.split('/').pop()+'"','"'+files[x.src]+'"');
files['media/extra/credits.html']=URL.createObjectURL(new Blob([credits],{type:'text/html;charset=utf-8'}));
files['logo.svg']=LOGO;
window.bundle={files,data:STUDY_DATA};
'''
js=js.replace('MEDIA_JSON',literal(media)).replace('CREDIT_HTML',literal(credits))
js=js.replace('DATA_EXTRA',literal(data['extra'])).replace('STUDY_DATA',literal(data))
logo=data_uri(root/'logo.svg')
js=js.replace('=LOGO;', '='+literal(logo)+';')
page=page.replace('href="logo.svg"',f'href="{logo}"')
page=page.replace('<script src="quiz.js" defer></script>','<script>{'+js+'}</script><script>'+(root/'quiz.js').read_text()+'</script>')
for name in ['viewer.js','theory.js','app.js']:
    page=page.replace(f'<script src="{name}" defer></script>','<script>'+(root/name).read_text()+'</script>')
licenses='\n'.join(p.read_text() for p in (root/'fonts').glob('*.txt'))
output.write_text(page+'\n<!--\n'+licenses.replace('--','—')+'\n-->\n')
print(output,output.stat().st_size,'bytes')
