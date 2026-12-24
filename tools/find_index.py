#!/usr/bin/env python3
"""Writes find-ru.json: every line of the Russian recordings with its translation, and word form -> dictionary form,
for "Find a word" (shell/src/find.js). Chinese and German are read from the listening data itself.
Run from the repo root after adding a Russian recording:  python3 tools/find_index.py   (then python3 tools/release.py)"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'real'))
from corpus import ru_corpus, P

recs, lines, lessons = ru_corpus()
forms = {}
for l in lessons:
    for f in l['forms']:
        a, b = str(f[0]).lower().replace('ё', 'е'), str(f[1]).lower().replace('ё', 'е')
        if a and b and a != b:
            forms.setdefault(a, b)
out = dict(v=1, recs=[[r['f'], r['id'], r['title'], r['sub']] for r in recs],
           lines=[[l['r'], l['s'], l['e'], l['t'], l['tr']] for l in lines], f=forms)
with open(P('find-ru.json'), 'w', encoding='utf-8') as fh:
    json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
print('find-ru.json', len(lines), 'lines', len(forms), 'forms', os.path.getsize(P('find-ru.json')) // 1024, 'KB')
