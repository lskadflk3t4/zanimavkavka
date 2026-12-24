#!/usr/bin/env python3
"""Grades every Chinese recording by the official word levels (hsk-official.json).

  python3 tools/hsk3/grade.py        (tools/listen_index.py runs it as its last step)

Adds "h": [p1 … p6] to each Chinese item of listen-index.json: the share (in %) of the recording's running words that are
within HSK level 1, 1–2, … 1–6. The Listening library shows it against the level you choose ("My level"), so a recording
says how much of it is above your level before you open it.
A word counts as within a level when it is in the official list at that level or below, or when it can be cut into such
words (八点 = 八 + 点, 看看 = 看 + 看). Everything else (names, rarer words) counts as above the level.
The words are the ones each recording is already cut into for its tap-a-word cards (the "t" part of the data files)."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = lambda f: json.load(open(os.path.join(ROOT, f), encoding='utf-8'))
off = J('hsk-official.json'); LV = {}
for l, block in off['w'].items():
    for row in block.split('\n'):
        w = row.split('|')[0]; LV[w] = min(LV.get(w, 9), int(l))
HAN = re.compile(r'[\u4e00-\u9fff]'); MAXW = max(len(w) for w in LV)
MEMO = {}
def level(w):
    """lowest level at which the token is known (1–7), 9 = not even at 7–9"""
    if w in MEMO: return MEMO[w]
    if w in LV: MEMO[w] = LV[w]; return LV[w]
    n = len(w); best = [0] + [9] * n                    # best[i]: lowest possible "highest level" for w[:i]
    for i in range(1, n + 1):
        for j in range(max(0, i - MAXW), i):
            l = LV.get(w[j:i])
            if l is not None and best[j] < 9: best[i] = min(best[i], max(best[j], l))
    MEMO[w] = best[n]; return best[n]
FILES = {'zhl': 'listening-data.json', 'zhl2': 'listening2-data.json', 'zhmy': 'story-data.json', 'zhalien': 'alien-data.json',
         'zhfog': 'fog-data.json', 'zhpod': 'podcast-data.json'}
idx = J('listen-index.json'); DATA = {}; n = 0
for it in idx['items']:
    f = FILES.get(it['f'])
    if not f: continue
    if f not in DATA: DATA[f] = J(f)
    d = DATA[f]; toks = []
    for line in (d.get('t') or {}).get(it['p'], {}).values():
        toks += [t[0] for t in line if t and isinstance(t[0], str)]
    if not toks:                                         # no word cards: cut the lines here
        import jieba; jieba.setLogLevel(60)
        for b in d['p'][it['p']].get('blocks', []):
            for l in b.get('lines', []):
                if len(l) > 2 and isinstance(l[2], str): toks += list(jieba.cut(l[2]))
    lv = [level(t) for t in toks if HAN.search(t)]
    if len(lv) < 5: it.pop('h', None); continue
    it['h'] = [round(100 * sum(1 for x in lv if x <= L) / len(lv)) for L in range(1, 7)]; n += 1
json.dump(idx, open(os.path.join(ROOT, 'listen-index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('listen-index.json: %d Chinese recordings graded by official level' % n)
