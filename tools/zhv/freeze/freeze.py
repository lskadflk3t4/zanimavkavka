#!/usr/bin/env python3
"""看图: put the fixed, checked set of pictures into apps/zhv.html.
Reads tools/zhv/freeze/frozen.txt (one picture per line: place level number fingerprint [corrections …]) and puts
frozen.js with that list between /*<zhv-frozen>*/ markers, last (after precise.py). Then run tools/debild/build.py and
tools/rubild/build.py, and raise VERSION in sw.js.
Make a new list with pick.py (needs playwright), check it with check.py."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(HERE))), 'apps', 'zhv.html')
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
START, END = '/*<zhv-frozen>*/', '/*</zhv-frozen>*/'
def load(path=os.path.join(HERE, 'frozen.txt')):
    fz = {}
    for line in open(path, encoding='utf-8'):
        line = line.split('#')[0].strip()
        if not line: continue
        p = line.split()
        sid, b, s, f, ops = p[0], int(p[1]), int(p[2]), p[3], p[4:]
        L = fz.setdefault(sid, [[], [], [], []])[b]
        v = {'b': b, 's': s, 'f': f}
        if ops: v['o'] = ops
        L.append(v)
    return {k: [x for x in v] for k, v in fz.items()}
def main():
    s = open(APP, encoding='utf-8').read()
    fz = load()
    js = open(os.path.join(HERE, 'frozen.js'), encoding='utf-8').read().strip()
    assert '/*@@FZ@@*/{}' in js
    js = js.replace('/*@@FZ@@*/{}', json.dumps(fz, separators=(',', ':')))
    b = START + '\n' + js + '\n' + END + '\n'
    if START in s:
        s = s[:s.index(START)] + b + s[s.index(END) + len(END) + 1:]
    else:
        assert s.count(ANCHOR) == 1
        s = s.replace(ANCHOR, b + ANCHOR)
    open(APP, 'w', encoding='utf-8').write(s)
    n = sum(len(x) for v in fz.values() for x in v)
    print('apps/zhv.html:', len(s) // 1024, 'KB ·', len(fz), 'places ·', n, 'pictures')
if __name__ == '__main__':
    main()
