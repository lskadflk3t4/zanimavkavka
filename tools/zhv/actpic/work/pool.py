"""pool.py page ... : frames, words that can come there, and how many frames stay empty on average (40 pictures).
Many empty frames after a batch = the lists of visible things are too strict for the words of this page."""
from common import *
import lab
with sync_playwright() as p:
    b,pg,e=lab.page(p,'zhv')
    for s in sys.argv[1:]: print(s,*pg.evaluate("""s=>{let c=FZT.SCENES.find(x=>x.id===s);if(!c||(c.items||[]).length)return ['no card page'];let n=0;for(let i=1;i<=40;i++)n+=c.slots.length-FZT.vis(FZT.gen(c,i*7919,[])).els.filter(e=>e.word).length;
      return [c.slots.length,'frames',n/40,'empty |',[...new Set(c.slots.flatMap(x=>x.pool))].map(k=>FZT.SP[k].w).join(' ')]}""",s))
    b.close()
