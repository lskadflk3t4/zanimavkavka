# the last N cards in all three drills and both turns: right sentence with the right picture? final.py 131
from common import *
sys.path.insert(0,HERE+'/..')
from actpic import zs
import lab
lab.HOOK+='window.TURN=apTurn;'
rows=table()[-int(sys.argv[1]):];ZH={r[0] for r in table() if 'zh' in r[6]}
with sync_playwright() as p:
    for app,c in (('zhv',None),('debild',4),('rubild',5)):
        b,pg,e=lab.page(p,app);R=pg.evaluate('ks=>ks.map(k=>{let c=FZT.SP[k];if(!c)return null;let a=[c.sent,/<image/.test(c.d())];TURN();let b=[c.sent,/<image/.test(c.d())];TURN();return [c.w,a,b,k]})',[r[0] for r in rows])
        on=pg.evaluate('()=>{let s=new Set();FZT.SCENES.forEach(x=>{(x.items||[]).forEach(i=>[].concat(i.s||[]).forEach(k=>s.add(k)));(x.slots||[]).forEach(y=>(y.pool||[]).forEach(k=>s.add(k)))});return [...s]}')
        n=[0,0];bad=[]
        for r,x in zip(rows,R):
            if not x: bad.append((r[0],'no card'));continue
            want=r[c] if c else zs(r[1],r[3].split('|'));both='both' in r[6]
            if r[6]=='alt' and c and r[0] in ZH: continue   # Chinese only
            if 'zh' in r[6] and c: continue
            if r[6]=='alt':   # two pictures in turn
                n[1]+=r[0] in on;q=[x[1][0],x[2][0]]
                if not(x[1][1] and x[2][1] and want in q and q[0]!=q[1] and all(q)): bad.append((r[1],x))
            elif both:
                n[1]+=r[0] in on;new=[y for y in x[1:3] if y[1]];old=[y for y in x[1:3] if not y[1]]
                if len(new)!=1 or len(old)!=1 or new[0][0]!=want or old[0][0]==want or not old[0][0]: bad.append((r[1],x))
            else:
                n[0]+=r[0] in on
                if not(x[1][1] and x[2][1] and x[1][0]==want): bad.append((r[1],x))
        print(app,'picture only',n[0],'in turn',n[1],'bad',len(bad),bad[:4],e[:2])
        b.close()
