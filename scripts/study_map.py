"""After graphify update ., produce a second Graphify map with explicit curriculum links."""
from pathlib import Path
from collections import defaultdict
import json
import networkx as nx
from graphify.export import to_html,to_json

dest=Path('graphify-out')
ast=json.loads((dest/'graph.json').read_text())
g=nx.node_link_graph(ast, edges='links')
groups=defaultdict(list)
names={}
for identifier, meta in g.nodes(data=True):
    cid=meta.get('community',0)
    groups[cid].append(identifier)
    names[cid]=meta.get('community_name') or f'Code {cid}'

def node(key,label,src,group,typ='document'):
    if group not in names.values():names[max(names,default=-1)+1]=group
    cid=next(i for i in names if names[i]==group)
    groups[cid].append(key)
    g.add_node(key,label=label,file_type=typ,source_file=src,source_location='',
               community=cid,community_name=group)

def connect(a,b,relation,source=None):
    assert a in g and b in g,(a,b)
    g.add_edge(a,b,relation=relation,confidence='EXTRACTED',confidence_score=1,
               source_file=source or g.nodes[b]['source_file'],weight=1)

def load(name):
    return json.loads(Path('site/data',name+'.json').read_text())

catalog=json.loads(Path('sources/catalog.json').read_text())
media=load('media')
extras=load('extra')
pins=load('pins')
regions=load('regions')
courses=load('pathology')+[
    dict(id='m'+str(n),title=title,group=group,pages=[n])
    for n,title,group,*_ in load('microbiology')]
for course in courses:
    t=course['id']
    label=course['title']
    section=course['group']
    src='site/data/'+('pathology' if t.startswith('p') else 'microbiology')+'.json'
    if section not in g:
        node(section,section,src,section)
        connect('site_app_load',section,'loads')
    node(t,label,src,section)
    connect(section,t,'includes')
    for number in course['pages']:
        page=t[0]+str(number)
        pdf=catalog[page]['file']
        if pdf not in g:node(pdf,pdf,'sources/pdf/'+pdf,'College PDFs')
        for ref,meta in media.items():
            if meta['page']!=page:continue
            node(ref,f'{label} · {ref}', 'site/'+meta['src'],section,'image')
            connect(pdf,ref,'contains')
            connect(t,ref,'college_view')
    for extra in extras:
        if extra['topic']!=t:continue
        ref=extra['id']
        node(ref,f"{extra['context']} · {ref}",'site/'+extra['src'],section,'image')
        pins[ref]=extra['pins']
        connect(t,ref,'reference_view')
for ref,points in pins.items():
    for k,(_,_,name,_) in enumerate(points,1):
        key=f'{ref}.{k}'
        node(key,f'{name} · {key}','site/data/'+('extra' if ref.startswith('x') else 'pins')+'.json',
             g.nodes[ref]['community_name'])
        connect(ref,key,'landmark')
        # The viewer counts the original pin as example 1. Additional
        # examples are indexed by the zero-based position of that pin.
        for n,(x,y,r) in enumerate(regions.get(ref,{}).get(str(k-1),[]),2):
            example=f'{key}:example:{n}'
            node(example,f'{name} · {ref} · example {n} ({x}%, {y}%)',
                 'site/data/regions.json',g.nodes[ref]['community_name'])
            connect(key,example,'additional_region')

# Keep historical papers, forecasts and mock questions distinct even when
# their wording overlaps. Join practical slides only by the supplied IDs.
theory=load('theory')
visuals=load('visuals')
prompts=load('prompts')
references=load('reference-images')
question_links=[]
for identifier,figure in load('figures').items():
    node('figure:'+identifier,figure['label'],'site/'+figure['src'],'Theory figures','image')
source='site/data/theory.json'
node('theory','Pathology theory',source,'Pathology theory')
connect('site_app_load','theory','loads')
connect('site_theory_rendertheory','theory','renders')
connect('site_theory_theoryresults','theory','searches')
for chapter in theory['chapters']:
    block='theory:'+chapter['block']
    section='Theory · '+chapter['block']
    if block not in g:
        node(block,section,source,section)
        connect('theory',block,'includes')
    key='theory:'+chapter['id']
    node(key,chapter['title'],source,section)
    connect(block,key,'includes')
    for slide in chapter['slides']:
        connect(key,slide,'related_slide')
    for i,note in enumerate(chapter['notes'],1):
        ref=f'{key}:note:{i}'
        node(ref,note['title'],source,section)
        connect(key,ref,'answer_outline')
        visual_id=f"{chapter['id']}/{i}"
        exercise='exercise:'+visual_id
        node(exercise,prompts[visual_id]['question'],'site/data/prompts.json',section)
        connect(ref,exercise,'practice_question')
        visual=visuals[visual_id]
        for kind in ('flow','table'):
            if visual.get(kind):
                aid=f'{kind}:{visual_id}'
                node(aid,f"{kind.title()} · {note['title']}",'site/data/visuals.json',section)
                connect(ref,aid,kind)
        for image in references[visual_id]:
            target=image if image.startswith('x') else 'figure:'+image
            connect(exercise,target,'illustrated_by','site/data/reference-images.json')
    for q in chapter['questions']:
        paper=f"{q['kind']} · {q['paper']}"
        if paper not in g:
            node(paper,paper,source,q['kind']+' papers')
        ref='theory:'+q['id']
        node(ref,f"{q['id']} · {q['topic']} · {paper}",source,section)
        connect(paper,ref,'asked')
        connect(key,ref,'past_question')
        question_links.append((ref,q['targets']))
    if 'forecast' in chapter:
        q=chapter['forecast']
        ref='theory:'+q['id']
        node(ref,f"Forecast {q['id']} · {q['prompt']}",source,section)
        connect(key,ref,'forecast')
        question_links.append((ref,q['targets']))
for i,questions in enumerate(theory['mocks'],1):
    key=f'theory:mock:{i}'
    section='Mock papers'
    node(key,f'Pathology mock {i:02}',source,section)
    connect('theory',key,'mock_paper')
    for q in questions:
        ref=f"{key}:{q['number']}"
        node(ref,f"Mock {i:02} Q{q['number']} · {q['prompt']}",source,section)
        connect(key,ref,'mock_question')
        question_links.append((ref,q['targets']))
        connect(ref,'theory:'+q['chapter'],'tests')

for ref,targets in question_links:
    for target in targets:
        connect(ref,'exercise:'+target,'related_exercise',source)

to_json(g,dict(groups),str(dest/'study-map.json'),force=True,community_labels=names,built_at_commit=ast.get('built_at_commit'))
to_html(g,dict(groups),str(dest/'study-map.html'),community_labels=names)
print('Study map:',g.number_of_nodes(),'nodes and',g.number_of_edges(),'edges')
