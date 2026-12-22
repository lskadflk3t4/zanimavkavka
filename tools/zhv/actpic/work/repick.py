# new fixed versions for pages that check.py calls CHANGED: repick.py w_moneyb house (only these pages; then build again)
from common import *
D=REPO+'/tools/zhv/freeze/';import lab,pick
L=open(D+'frozen.txt',encoding='utf8').read().split('\n')
WJS="""a=>{const [id,b,s]=a,sc=FZT.SCENES.find(x=>x.id===id);FZT.raw(true);const S0=FZT.S.set.band;FZT.S.set.band=b;const i=FZT.vis(FZT.gen(sc,s,[]));const r=FZT.audit(i);FZT.S.set.band=S0;FZT.raw(false);return {f:FZT.fp(i),w:r.words,bad:r.issues.filter(x=>x[1]>=1).length}}"""
with sync_playwright() as pw:
    b,pg,errs=lab.page(pw)
    for sid in sys.argv[1:]:
      for band in range(4):
        cur=[l for l in L if l.startswith('%s %d '%(sid,band))]
        if not cur: continue
        kept=[];ws=set()
        for l in cur:
            p=l.split();r=pg.evaluate(WJS,[sid,band,int(p[2])])
            if r['f']==p[3] and not r['bad']: kept.append(l);ws|=set(r['w'])
        C=pg.evaluate(pick.JS,[sid,band,180])
        EW="""a=>{const [id,b,l]=a,sc=FZT.SCENES.find(x=>x.id===id),S0=FZT.S.set.band;FZT.raw(true);FZT.S.set.band=b;const r=l.map(s=>FZT.vis(FZT.gen(sc,s,[])).els.map(e=>e.word||e.role).filter(Boolean));FZT.S.set.band=S0;FZT.raw(false);return r}"""
        if not any(c['w'] for c in C):   # 表情: the check reports no words, take the words of the cards
            for c,w in zip(C,pg.evaluate(EW,[sid,band,[c['s'] for c in C]])): c['w']=w
            ws=set(w for l in pg.evaluate(EW,[sid,band,[int(l.split()[2]) for l in kept]]) for w in l)
        poolw=set(w for c in C for w in c['w']);new=[];seen=set(ws);fps={l.split()[3] for l in kept}
        while True:
            best=None;bs=0
            for c in C:
                if c['bad'] or c['f'] in fps: continue
                n=len(set(c['w'])-seen)
                if n>bs or (best is None and len(kept)+len(new)<len(cur)): best,bs=c,n
            if best is None or (bs==0 and len(kept)+len(new)>=len(cur)): break
            new.append('%s %d %d %s'%(sid,band,best['s'],best['f']));fps.add(best['f']);seen|=set(best['w']);print('  ',best['w'])
        print(sid,band,'kept',len(kept),'of',len(cur),'new',len(new),'words',len(seen),'of',len(poolw),sorted(poolw-seen))
        i=L.index(cur[0]);L=[l for l in L if l not in cur];L[i:i]=kept+new
    b.close()
open(D+'frozen.txt','w',encoding='utf8').write('\n'.join(L))
