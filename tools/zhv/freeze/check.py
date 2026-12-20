#!/usr/bin/env python3
"""看图: check every fixed picture, as it is shown (with its corrections), in one or more drills.
  python3 check.py                  Chinese drill: problems per picture
  python3 check.py zhv debild rubild  all three
  python3 check.py --only kitchen,park   only these places
  python3 check.py --fast           without the pixel check (how much of each thing is visible)
  python3 check.py --sheets DIR [place …]   also draw review sheets (one per place, numbered things) into DIR
Exit code 1 if a picture has a problem or no longer matches its fingerprint."""
import os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lab
RUN = """()=>{const out=[];Object.keys(FZT.list).forEach(id=>{const sc=FZT.SCENES.find(s=>s.id===id);if(!sc)return;FZT.list[id].forEach((L,b)=>L.forEach((v,j)=>{
  FZT.raw(true);const S0=FZT.S.set.band;FZT.S.set.band=v.b;const raw=FZT.gen(sc,v.s,[]);FZT.S.set.band=S0;FZT.raw(false);
  const i=FZT.make(sc,v),a=FZT.audit(i);out.push({id:id,b:v.b,s:v.s,j:j,fp:FZT.fp(raw)===v.f,iss:a.issues.filter(x=>x[1]>=1).map(x=>x[3]+' '+x[0]+': '+x[2]),n:a.n})}))});return out}"""
SEE = """a=>{const [id,b,j]=a,sc=FZT.SCENES.find(s=>s.id===id);return FZT.see(FZT.make(sc,FZT.list[id][b][j]))}"""
DRAW = """a=>{const [id,b,j,num]=a,sc=FZT.SCENES.find(s=>s.id===id),v=FZT.list[id][b][j],i=FZT.make(sc,v),vb=sc.vb||[0,0,1200,760];let o='';
 if(num)i.els.forEach((e,k)=>{if(!e.box||e.nohs)return;const n=e.t==='person'?e.role:e.word;if(!n)return;const x=e.box[0]+e.box[2]/2,y=e.box[1]+e.box[3]/2;
   o+='<g font-size="15" font-weight="700"><circle cx="'+x+'" cy="'+y+'" r="11" fill="#1f4f8a" opacity=".8"/><text x="'+x+'" y="'+(y+5)+'" fill="#fff" text-anchor="middle">'+k+'</text></g>'});
 document.body.style.margin=0;document.body.innerHTML='<svg style="display:block;width:900px" viewBox="'+vb.join(' ')+'">'+FZT.ren(i)+o+'</svg>';return vb}"""
def main():
    global ONLY
    ONLY = None
    if '--only' in sys.argv:
        k = sys.argv.index('--only'); ONLY = sys.argv[k + 1].split(','); del sys.argv[k:k + 2]
    args = [a for a in sys.argv[1:] if a != '--fast']; sheets = None; only = None
    if '--sheets' in args:
        k = args.index('--sheets'); sheets = args[k + 1]; only = args[k + 2:] or None; args = args[:k]
    apps = args or ['zhv']; bad = 0
    with sync_playwright() as pw:
        for app in apps:
            b, pg, errs = lab.page(pw, app)
            R = pg.evaluate(RUN)
            if ONLY: R = [r for r in R if r['id'] in ONLY]
            if '--fast' not in sys.argv:   # a fresh browser every 40 pictures: the rendered images use up memory
                for k0 in range(0, len(R), 40):
                    b2, pg2, _ = lab.page(pw, app)
                    for r in R[k0:k0 + 40]:
                        seen = pg2.evaluate(SEE, [r['id'], r['b'], r['j']])
                        r['iss'] += ['%s covered: %s %d%% visible' % (k, n, v * 100) for k, n, v in seen]
                    b2.close()
                    print('  … %d / %d' % (min(k0 + 40, len(R)), len(R)), file=sys.stderr, flush=True)
            R = [r for r in R]
            nb = [r for r in R if r['iss'] or (not r['fp'] and app == 'zhv')]   # German and Russian pick other items at some places: expected
            bad += len(nb)
            print('%s: %d pictures · %d with problems · %d %s%s' % (app, len(R), sum(1 for r in R if r['iss']), sum(1 for r in R if not r['fp']), 'changed since checked' if app == 'zhv' else 'differ a little from the Chinese pictures', ' · script errors: ' + '; '.join(errs[:3]) if errs else ''))
            for r in nb: print('  %s L%d #%d (%d)%s %s' % (r['id'], r['b'], r['j'], r['s'], '' if r['fp'] or app != 'zhv' else ' CHANGED', ' | '.join(r['iss'])))
            if sheets and app == apps[0]:
                from PIL import Image
                os.makedirs(sheets, exist_ok=True)
                by = {}
                for r in R:
                    if not only or r['id'] in only: by.setdefault(r['id'], []).append(r)
                for sid, L in by.items():
                    ims = []
                    for r in L:
                        pg.evaluate(DRAW, [sid, r['b'], r['j'], True]); f = os.path.join(sheets, '_p.png')
                        pg.locator('svg').first.screenshot(path=f); ims.append((Image.open(f).copy(), 'L%d #%d' % (r['b'], r['j'])))
                    from PIL import ImageDraw
                    w, h = ims[0][0].size; cols = 3; rows = (len(ims) + cols - 1) // cols
                    o = Image.new('RGB', (w * cols, h * rows), '#555'); d = ImageDraw.Draw(o)
                    for k, (im, t) in enumerate(ims):
                        x, y = (k % cols) * w, (k // cols) * h; o.paste(im, (x, y)); d.rectangle([x, y, x + 110, y + 26], fill='#000'); d.text((x + 6, y + 6), t, fill='#fff')
                    o.save(os.path.join(sheets, sid + '.png'))
                print('sheets in', sheets)
            b.close()
    sys.exit(1 if bad else 0)
if __name__ == '__main__':
    main()
