#!/usr/bin/env python3
"""看图: choose the fixed set of pictures (needs: pip install playwright; playwright install chromium).
For every place and every level (all / HSK 1–3 / 4–5 / 6–9 – only where the level changes the picture) 60 versions are
generated and checked (audit.js). Kept: the versions without problems that together show the most words; on card pages as
many as needed until every word of the page is in one of them. Writes frozen.txt; lines already in frozen.txt that carry
hand corrections are kept as they are. Then: check.py (and look at the sheets), freeze.py."""
import os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lab
HERE = lab.HERE
ROOMS = {0: 6, 1: 5, 2: 3, 3: 3}   # versions per level in places that change with the level
OTHER = 6                          # places that do not, unless the words need more
CARDS = (4, 12)                    # card pages: at least, at most
NCAND = 60
JS = """a=>{const [id,band,N]=a,sc=FZT.SCENES.find(s=>s.id===id);FZT.raw(true);const S0=FZT.S.set.band;FZT.S.set.band=band;const out=[];
 for(let k=1;k<=N;k++){const seed=k*104729+band*7919+3;const i=FZT.vis(FZT.gen(sc,seed,[]));const a=FZT.audit(i);
   out.push({s:seed,f:FZT.fp(i),w:a.words,n:a.n,bad:a.issues.filter(x=>x[1]>=1).length,minor:a.issues.filter(x=>x[1]<1).length,t:a.issues.map(x=>x[2])})}
 FZT.S.set.band=S0;FZT.raw(false);return out}"""
INFO = """()=>FZT.SCENES.filter(sc=>!sc.ft).map(sc=>{FZT.raw(true);const S0=FZT.S.set.band,fp=b=>{FZT.S.set.band=b;const r=[1,2,3].map(k=>FZT.fp(FZT.gen(sc,k*7777,[]))).join();return r};
  const a=fp(0),lv=[1,2,3].some(b=>fp(b)!==a),one=[11,12,13,14].every(k=>{FZT.S.set.band=0;return FZT.fp(FZT.gen(sc,k*31337,[]))===FZT.fp(FZT.gen(sc,7,[]))});FZT.S.set.band=S0;FZT.raw(false);
  return {id:sc.id,lv:lv,one:one,card:!!sc.static}})"""
def choose(C, want, cover):
    """greedy: problem-free first, then most new words, then most askable things"""
    got, seen, fps = [], set(), set()
    allw = set(w for c in C for w in c['w'])
    while len(got) < want[1]:
        best, bs = None, None
        for c in C:
            if c['f'] in fps: continue
            new = len(set(c['w']) - seen)
            s = (-c['bad'], new if cover or len(got) < want[0] else 0, -c['minor'] * .3 + c['n'] * .05)
            s = (s[0], s[1] + s[2])
            if bs is None or s > bs: best, bs = c, s
        if best is None: break
        if len(got) >= want[0] and (not cover or not set(best['w']) - seen): break
        got.append(best); fps.add(best['f']); seen |= set(best['w'])
    return got, allw - seen
def main():
    keep = {}
    path = os.path.join(HERE, 'frozen.txt')
    if os.path.exists(path):
        for line in open(path, encoding='utf-8'):
            p = line.split('#')[0].split()
            if len(p) > 4: keep.setdefault((p[0], int(p[1])), []).append(line.rstrip('\n'))
    out, report, POOL, SEL = [], [], {}, {}
    with sync_playwright() as pw:
        b, pg, errs = lab.page(pw)
        for sc in pg.evaluate(INFO):
            sid = sc['id']
            for band in ([0, 1, 2, 3] if sc['lv'] else [0]):
                C = pg.evaluate(JS, [sid, band, NCAND * (3 if sc['card'] else 1)])
                if sc['one']: want, cover = (1, 1), False
                elif sc['card']: want, cover = CARDS, True
                elif sc['lv']: want, cover = (ROOMS[band], ROOMS[band]), False
                else: want, cover = (OTHER, OTHER), False
                got, lost = choose(C, want, cover)
                POOL[(sid, band)] = C; SEL[(sid, band)] = got
        b.close()
        if errs: print('script errors:', errs[:3])
    # second pass: every word that can be in a picture must be in one of the kept versions
    seen = set(w for g in SEL.values() for c in g for w in c['w'])
    allw = set(w for C in POOL.values() for c in C for w in c['w'])
    added = 0
    while True:
        best, bs, bk = None, 0, None
        for k, C in POOL.items():
            fps = {c['f'] for c in SEL[k]}
            for c in C:
                if c['bad'] or c['f'] in fps: continue
                n = len(set(c['w']) - seen)
                if n > bs: best, bs, bk = c, n, k
        if not best: break
        SEL[bk].append(best); seen |= set(best['w']); added += 1
    for (sid, band), got in SEL.items():
        hand = keep.get((sid, band), [])
        hs = {int(l.split()[2]) for l in hand}
        out += hand + ['%s %d %d %s' % (sid, band, c['s'], c['f']) for c in got if c['s'] not in hs][:max(0, len(got) - len(hand))]
        bad = sum(1 for c in got if c['bad'])
        if bad: report.append('%-14s L%d %2d kept · %d with problems' % (sid, band, len(got), bad))
    report.append('%d added for words · %d words in no kept version (only in versions with problems): %s' % (added, len(allw - seen), ' '.join(sorted(allw - seen))))
    head = ['# 看图 fixed pictures – written by pick.py, corrected by hand. place level number fingerprint [corrections]',
            '# corrections: N:drop  N:nohs (stays, not asked)  N:move=dx,dy  N:size=factor   (N = position in the picture\'s list of things)']
    open(path, 'w', encoding='utf-8').write('\n'.join(head + out) + '\n')
    print('\n'.join(report)); print(len(out), 'pictures in', path)
if __name__ == '__main__':
    main()
