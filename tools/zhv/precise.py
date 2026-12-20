#!/usr/bin/env python3
"""看图: fair taps, true place hints, a clear marker. Puts tools/zhv/precise.js into apps/zhv.html between /*<zhv-precise>*/
markers (last, after phone.py) and makes three questions ask it. Run after phone.py, then tools/debild/build.py and
tools/rubild/build.py. Then raise VERSION in sw.js."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
START, END = '/*<zhv-precise>*/', '/*</zhv-precise>*/'
PATCHES = [  # (old, new, how often)
 ("if(x.rel&&x.rel!==e.rel&&rels.indexOf(x.rel)<0&&x.relKind!=='b')rels.push(x.rel)",
  "if(x.rel&&x.rel!==e.rel&&rels.indexOf(x.rel)<0&&x.relKind!=='b'&&!pxAlso(c.inst,e,x))rels.push(x.rel)", 1),
 ("e.uniq&&!e.nohs&&WORDS[nameOf(e)]&&okEl(e)}),out=[];", "e.uniq&&!e.nohs&&WORDS[nameOf(e)]&&okEl(e)&&pxOKref(e)}),out=[];", 2),
]
def main():
    s = open(APP, encoding='utf-8').read()
    for old, new, n in PATCHES:
        if new in s: continue
        assert s.count(old) == n, 'patch: ' + old[:60]
        s = s.replace(old, new)
    b = START + '\n' + open(os.path.join(HERE, 'precise.js'), encoding='utf-8').read().strip() + '\n' + END + '\n'
    if START in s:
        s = s[:s.index(START)] + b + s[s.index(END) + len(END) + 1:]
    else:
        assert s.count(ANCHOR) == 1
        s = s.replace(ANCHOR, b + ANCHOR)
    open(APP, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html:', len(s) // 1024, 'KB')
if __name__ == '__main__':
    main()
