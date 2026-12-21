#!/usr/bin/env python3
"""课文复述 Retell the texts (apps/zhret.html): builds zhret-data.json from tools/zhret/texts.txt.
The format is explained at the top of texts.txt. Pinyin is added automatically (same readings as the 💡 cards).
The words of the textbook's Lectures are not in the bundle: the drill gives the page and our own short version.
Needs:  pip install pypinyin jieba
Run from the repo folder:  python3 tools/zhret/build.py   then raise VERSION in sw.js."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools')); sys.argv = sys.argv[:1]
import build_grammar as BG
BG.load_zh_dicts()
L1 = json.load(open(os.path.join(ROOT, 'listening-data.json'), encoding='utf-8'))['p']
out, cur, ev, bad, step = [], None, None, [], 0
def two(s):
    c, p = BG.to_pinyin(s.strip()); return c, p
for n, raw in enumerate(open(os.path.join(HERE, 'texts.txt'), encoding='utf-8'), 1):
    s = raw.strip()
    if not s or s.startswith('#'): continue
    if s.startswith('T '):
        f = [x.strip() for x in s[2:].split('|')]
        zh, py = two(f[4])
        cur = dict(id=f[0], l=int(f[1]), pg=int(f[2]), zh=zh, py=py, en=f[5], ev=[])
        if f[3] != '-': cur['a'] = f[3]
        if len(f) > 6 and f[6]: cur['fr'] = f[6]
        out.append(cur)
    elif s.startswith('!'): cur['pt'] = s[1:].strip()
    elif s.startswith('>'):
        f = [x.strip() for x in s[1:].split('|')]; z, p = two(f[0]); ev = dict(z=z, p=p, e=f[1]); cur['ev'].append(ev); step = 1
        if f[2] != '-': a, b = f[2].split('-'); ev['r'] = [int(a), int(b)]
    elif step == 1:
        z, e = s.split(' | '); ev['m'], ev['mp'] = two(z); ev['me'] = e; step = 2
    else:
        ev['k'] = []
        for x in s.split(' ; '):
            w, e = x.split('='); z, p = two(w)
            parts = z.split('…'); i = 0
            for q in parts:
                j = ev['m'].find(q, i)
                if j < 0: bad.append(f'line {n}: {z} not in {ev["m"]}'); break
                i = j + len(q)
            ev['k'].append([z, p, e.strip()])
        step = 0
for t in out:
    if 'a' in t:
        N = sum(len(b['lines']) for b in L1[t['a']]['blocks']); seq = [i for e in t['ev'] for i in range(e['r'][0], e['r'][1] + 1)]
        if seq != list(range(seq[0], N)) or seq[0] > 1: bad.append(f'{t["id"]}: transcript lines {seq} of {N}')
    for e in t['ev']:
        if 'k' not in e: bad.append(f'{t["id"]}: {e["z"]} has no key words')
if bad: sys.exit('\n'.join(bad))
json.dump(dict(v=1, t=out), open(os.path.join(ROOT, 'zhret-data.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'texts,', sum(len(t['ev']) for t in out), 'parts,', sum(len(e['k']) for t in out for e in t['ev']), 'key words')
