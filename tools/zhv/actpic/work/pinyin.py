# pinyin of the sentences of the last N cards, to proofread: pinyin.py 131
from common import *
import lab
lab.HOOK+='window.TP=tilePy;'
with sync_playwright() as p:
    b,pg,e=lab.page(p,'zhv')
    for r in table()[-int(sys.argv[1]):]:
        T=r[3].split('|');P=pg.evaluate('t=>t.map(x=>TP(x))',T);print(r[1],'  ',' '.join(f'{a}({c})' for a,c in zip(T,P)))
    b.close()
