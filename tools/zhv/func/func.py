#!/usr/bin/env python3
"""看图 · Lückensätze: adds the small words of func.tsv (我, 什么, 已经, 比 …) to the deck of apps/zhv.html and puts the
fill-the-gap drill (func.js, a tab of its own) into the app. Run it after photo/photo.py, before tools/debild/build.py and
tools/rubild/build.py (those two leave these words and the tab out). Safe to run again."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
def main():
    path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
    rows = []
    for ln, raw in enumerate(open(os.path.join(HERE, 'func.tsv'), encoding='utf-8'), 1):
        if raw.startswith('#') or not raw.strip(): continue
        r = raw.rstrip('\n').split('\t')
        if len(r) != 8: sys.exit('func.tsv line %d: %d columns, not 8' % (ln, len(r)))
        if r[0] not in r[5]: sys.exit('func.tsv line %d: the example does not contain %s' % (ln, r[0]))
        rows.append(r)
    i = s.index('var DB=') + 7; db, end = json.JSONDecoder().raw_decode(s[i:])
    db['v'] = [e for e in db['v'] if e.get('src') != 'func']; have = {e['h'] for e in db['v']}; n = max(e['i'] for e in db['v']); grp = {}; add = 0
    for h, py, lv, g, de, xz, xp, xd in rows:
        grp[h] = g
        if h in have: print('func.tsv: already in the deck, left out:', h); continue
        n += 1; add += 1
        db['v'].append({'h': h, 'p': py, 'm': de, 'c': 'hsk3', 'l': 'de', 'i': n, 'L': int(lv.lstrip('≈')), 'Le': 1 if lv.startswith('≈') else 0, 'x': [[xz, xp, xd]], 'src': 'func'})
    s = s[:i] + json.dumps(db, ensure_ascii=False, separators=(',', ':')) + s[i + end:]
    s = re.sub(r'/\*<zhv-func>\*/.*?/\*</zhv-func>\*/\n', '', s, flags=re.S)
    js = open(os.path.join(HERE, 'func.js'), encoding='utf-8').read().strip().replace('/*@@FN@@*/{}', json.dumps(grp, ensure_ascii=False, separators=(',', ':')))
    assert s.count(A2) == 1
    s = s.replace(A2, '/*<zhv-func>*/\n' + js + '\n/*</zhv-func>*/\n' + A2)
    open(path, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html: %d small words added to the deck · fill-the-gap drill with %d words' % (add, len(grp)))
if __name__ == '__main__':
    main()
