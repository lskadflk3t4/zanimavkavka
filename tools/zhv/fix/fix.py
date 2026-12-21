#!/usr/bin/env python3
"""看图: corrections to the deck inside apps/zhv.html (var DB). Run it before tools/zhv/photo/photo.py. Safe to run again.
Levels are left alone on purpose: the generated pictures (tools/zhv/freeze) were chosen with the levels as they are.
  hanzi.tsv   a word written with a wrong character <TAB> the right spelling (replaced everywhere in the app)
  pinyin.tsv  word <TAB> corrected pinyin
  german.tsv  word <TAB> old German meaning <TAB> corrected German meaning"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
def tsv(f):
    p = os.path.join(HERE, f)
    return [l.rstrip('\n').split('\t') for l in open(p, encoding='utf-8') if '\t' in l and not l.startswith('#')] if os.path.exists(p) else []
def main():
    path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
    nh = 0
    for a, b in tsv('hanzi.tsv'): nh += s.count(a); s = s.replace(a, b)
    i = s.index('var DB=') + 7; db, end = json.JSONDecoder().raw_decode(s[i:])
    py = dict(tsv('pinyin.tsv')); de = {(a, b): c for a, b, c in tsv('german.tsv')}
    npy = nde = 0
    for e in db['v']:
        h = e['h']
        if h in py and e.get('p') != py[h]: e['p'] = py[h]; npy += 1
        if (h, e.get('m')) in de: e['m'] = de[(h, e['m'])]; nde += 1
    s = s[:i] + json.dumps(db, ensure_ascii=False, separators=(',', ':')) + s[i + end:]
    open(path, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html deck: %d spellings · %d pinyin · %d German meanings corrected' % (nh, npy, nde))
if __name__ == '__main__':
    main()
