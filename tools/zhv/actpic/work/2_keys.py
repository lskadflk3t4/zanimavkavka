"""2. Which cards carry the words of the sheets in batch.txt. Prints every key: CARD = gets a picture, without CARD = loose sprite
(look at it first), PIC = has a picture already; pages; German and Russian word. Writes map.json ([sheet, panel, word, key], cards without
a picture only: check and correct by hand), pp (pages of these cards), words.json (word bank and tile pinyin, for 3_rows.py)."""
import json,re
from common import *
import lab
md=open(HERE+'/sheets.txt',encoding='utf8').read();WS=[]
for s in [l.split()[0] for l in open('batch.txt').read().split('\n') if l.strip()]:
    for i,p in enumerate(re.search(r'(?m)^%s \(\d+\): (.*)$'%s,md).group(1).split(' | '),1):
        WS+=[(s,i,w) for w in p.split('/')]
lab.HOOK+='window.WORDS=WORDS;window.TILEPY=TILEPY;';O={}
with sync_playwright() as p:
    for app in('zhv','debild','rubild'):
        b,pg,e=lab.page(p,app)
        O[app]=pg.evaluate('''()=>{let o={};let add=(k,s)=>[].concat(k||[]).forEach(x=>{(o[x]=o[x]||{})[s]=1});FZT.SCENES.forEach(s=>{(s.items||[]).forEach(i=>add(i.s,s.id));(s.slots||[]).forEach(x=>add(x.pool,s.id))});
         let r={};for(let k in FZT.SP){let c=FZT.SP[k];if(c&&c.w)r[k]={w:c.w,card:!!c.card,pic:!!c.pic,bw:c.bw,bh:c.bh,s:Object.keys(o[k]||{})}}return r}''')
        if app=='zhv': json.dump({'w':pg.evaluate('Object.keys(WORDS)'),'py':pg.evaluate('TILEPY')},open('words.json','w'),ensure_ascii=False)
        b.close()
M=[];pp=set()
for s,i,w in WS:
    ks=[(k,c) for k,c in O['zhv'].items() if c['w']==w and c['s']]
    print(s,i,w,'|',' ; '.join(f"{k}{' CARD' if c['card'] else ''}{' PIC' if c['pic'] else ''} {c['bw']}x{c['bh']} {','.join(c['s'][:7])} de={O['debild'].get(k,{}).get('w')} ru={O['rubild'].get(k,{}).get('w')}" for k,c in ks) or 'NO KEY')
    for k,c in ks:
        if c['card'] and not c['pic']: M.append([s,i,w,k]);pp|=set(c['s'])
json.dump(M,open('map.json','w'),ensure_ascii=False);open('pp','w').write(','.join(sorted(pp)));print(len(M),'cards,',len(pp),'pages')
