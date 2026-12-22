"""3. rows.txt (written by hand, one line per card) -> rows of cards.tsv and the pictures.
Fields split by #: panel (G5_1) # word # also visible (space separated, "-" first = no person) # tiles (|) # German # Russian # flags ("", zh, both, zh both, alt = second picture of a card that has one)
A new card (v_zb_…: a part of the body, page body2) or an alt line: add [sheet, panel, word, key] to map.json by hand.
One line serves all cards with that word on that panel. Runs from the committed cards.tsv, so it can be repeated (redo.sh)."""
import json,re
from PIL import Image
from common import *
M={}
for s,i,w,k in json.load(open('map.json')): M.setdefault((f'{s}_{i}',w),[]).append(k)
D=json.load(open('words.json'));ws=set(D['w']);py=set(D['py'])|set(re.findall(r"'([^']+)' *:",re.search(r'(?ms)^PY *= *\{.*?\}',open(HERE+'/../actpic.py',encoding='utf8').read())[0]));rows=[];F=[];used=set();no={};np={}
for l in open('rows.txt',encoding='utf8'):
    if not l.strip(): continue
    r=l.rstrip('\n').split('#');assert len(r)==7,l
    p,w,v,t,d,ru,o=r;used.add((p,w));assert o in('','zh','both','zh both','alt'),l
    if re.sub('[。？！，]','',w.split('...')[-1]) not in t.replace('|',''): print('! word not in the sentence:',w,t)
    V=[]
    for x in v.split():
        if x!='-' and x not in ws: no.setdefault(x,[]).append(w);continue
        if x!=w and x not in V: V.append(x)
    for x in t.split('|'):
        if x not in py and x not in ws: np[x]=w
    for k in M[(p,w)]: rows.append('\t'.join([k,w,' '.join(V),t,d,ru,o]));F.append((p,k,o))
print(len(rows),'rows; dropped (not in the word bank):',no);print('tiles without pinyin (add to PY in actpic.py):',np);print('no line yet:',[m for m in M if m not in used])
de=[r.split('\t')[4] for r in rows];print('same German sentence twice:',{x for x in de if de.count(x)>1})
have=open(TSV,encoding='utf8').read();assert not {l.split('\t')[0] for l in have.split('\n')}&{k for _,k,o in F if o!='alt'},'key is in cards.tsv already'
open(TSV,'a',encoding='utf8').write(('' if have.endswith('\n') else '\n')+'\n'.join(rows)+'\n')
for p,k,o in F: Image.open(f'p/{p}.png').convert('RGB').save(f"{REPO}/pic/zhv/c/{k[2:] if k.startswith('v_') else k}{'_2' if o=='alt' else ''}.webp",quality=86,method=6)
