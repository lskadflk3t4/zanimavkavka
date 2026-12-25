#!/usr/bin/env python3
"""看图: more fixed pictures, for the words of a page that none of its fixed pictures asks (needs playwright, like pick.py).
pick.py stops at 12 versions per card page and looks at the Chinese drill only, so some words of a page were in no picture: 资产, 利息 …
on 钱 C, 圆形 on 形状, and words the German and Russian drills have at other places. This script goes through every drawn page in
all three drills, tries further numbers (the same series as pick.py) and adds the problem-free versions that bring a missing word
to the end of frozen.txt – existing lines and their order stay as they are. A word counts as asked when step 1 of the page can ask
it (lvStep1 in tools/zhv/level/level.js). Then: freeze.py, check.py zhv debild rubild, both build.py.
  python3 more.py            add what is missing
  python3 more.py --dry      only say what is missing"""
import os, sys, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lab
N, MAXADD = 400, 16
FN = r"""window.FZM=function(a){var added=a[0],N=a[1],MAX=a[2],out=[];
 added.forEach(function(x){var F=FZ[x[0]];if(F&&!F[x[1]].some(function(v){return v.s===x[2]}))F[x[1]].push({b:x[1],s:x[2],f:''})});
 function keys(I){return lvStep1(I,1).map(lvKey)}
 function clean(I){return !fzAudit(I).issues.some(function(x){return x[1]>=1})}
 SCENES.forEach(function(sc){if(sc.ft&&sc.ft.length)return;var F=FZ[sc.id];if(!F)return;
  [0,1,2,3].forEach(function(band){var L=F[band];if(!L||!L.length)return;var S0=S.set.band;S.set.band=band;
   try{var tgt=(SCENEWORDS[sc.id]||[]).filter(function(w){return wInB(w,band)}),have={},add=[];
    L.forEach(function(v){keys(fzMake(sc,v)).forEach(function(w){have[w]=1})});
    if(sc.ftx&&!(band&&(sc.inside||sc.id==='weather')))sc.ftx.forEach(function(x,i){var I=ftMake(ftxScene(sc),i,1);if(typeof pxFix==='function')pxFix(I);keys(I).forEach(function(w){have[w]=1})});
    var miss=tgt.filter(function(w){return !have[w]});if(!miss.length)return;var C=[];
    if(N)for(var k=1;k<=N;k++){var seed=k*104729+band*7919+3;if(L.some(function(v){return v.s===seed}))continue;
      FZON=false;var raw;try{raw=generate(sc,seed,[]);fzVis(raw);fzUniq(raw)}finally{FZON=true}
      if(!clean(raw))continue;var I=fzMake(sc,{b:band,s:seed});if(!clean(I))continue;
      var g=keys(I).filter(function(w){return miss.indexOf(w)>=0});if(g.length)C.push({s:seed,g:g})}
    while(add.length<MAX&&miss.length){var best=null,bn=0;C.forEach(function(c){var n=c.g.filter(function(w){return miss.indexOf(w)>=0}).length;if(n>bn){bn=n;best=c}});
      if(!best)break;add.push(best.s);L.push({b:band,s:best.s,f:''});miss=miss.filter(function(w){return best.g.indexOf(w)<0})}
    out.push({id:sc.id,b:band,add:add,left:miss})}finally{S.set.band=S0}})});
 return out};
window.FZF=function(a){var sc=SCENES.filter(function(s){return s.id===a[0]})[0],S0=S.set.band;S.set.band=a[1];FZON=false;
 try{var raw=generate(sc,a[2],[]);fzVis(raw);fzUniq(raw);return [fzFP(raw),!fzAudit(raw).issues.some(function(x){return x[1]>=1})&&!fzAudit(fzMake(sc,{b:a[1],s:a[2]})).issues.some(function(x){return x[1]>=1})]}finally{FZON=true;S.set.band=S0}};
"""
def page(pw, app):
    s = open(os.path.join(lab.ROOT, 'apps', app + '.html'), encoding='utf-8').read()
    assert s.count(lab.ANCHOR) == 1 and 'function lvStep1' in s, 'run tools/zhv/level/level.py first'
    au = open(os.path.join(lab.HERE, 'audit.js'), encoding='utf-8').read()
    s = s.replace(lab.ANCHOR, au + '\n' + FN + lab.ANCHOR)
    f = os.path.join(tempfile.gettempdir(), 'fzm_' + app + '.html')
    open(f, 'w', encoding='utf-8').write(s)
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 800}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + f); pg.wait_for_timeout(800)
    return b, pg, errs
def main():
    dry = '--dry' in sys.argv
    added, lines = [], []
    with sync_playwright() as pw:
        for rnd in (1, 2):   # second round: a version added for one drill can be missing nothing in another
            for app in ('zhv', 'debild', 'rubild'):
                b, pg, errs = page(pw, app)
                R = pg.evaluate('a=>FZM(a)', [added, 0 if dry else N, MAXADD])
                b.close()
                if errs: print(app, 'script errors:', errs[:2])
                new = [[r['id'], r['b'], s] for r in R for s in r['add']]
                left = sum(len(r['left']) for r in R)
                print('%s: %d new pictures · %d words still in no fixed picture of their page' % (app, len(new), left))
                if rnd == 2 or dry:
                    for r in R:
                        if r['left']: print('   %s L%d: %s' % (r['id'], r['b'], ' '.join(r['left'])))
                added += new
            if dry: return
        b, pg, errs = page(pw, 'zhv')
        for sid, band, seed in added:
            fp, ok = pg.evaluate('a=>FZF(a)', [sid, band, seed])
            if ok: lines.append('%s %d %d %s' % (sid, band, seed, fp))
            else: print('   left out (a problem in the Chinese drill): %s L%d %d' % (sid, band, seed))
        b.close()
    if lines:
        path = os.path.join(lab.HERE, 'frozen.txt')
        s = open(path, encoding='utf-8').read()
        open(path, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n# added by more.py: versions for words that were in no fixed picture of their page\n' + '\n'.join(lines) + '\n')
    print('frozen.txt: %d pictures added' % len(lines))
if __name__ == '__main__':
    main()
