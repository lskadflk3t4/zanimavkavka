#!/usr/bin/env python3
"""看图: nothing that can be seen in a picture is offered as a wrong answer for it.
Puts tools/zhv/vis.js into apps/zhv.html between /*<zhv-vis>*/ markers (after the cards and the richer pictures, just before
the app indexes the words of every picture) and makes the questions ask it:
  "你看到了什么？"  – the words that are "not in the picture" are checked against everything that is drawn;
  "桌子上没有…"     – the same for the thing that is said to be missing.
All other questions go through conf(), which vis.js widens.
Run after world.py and before phone.py, then tools/debild/build.py and tools/rubild/build.py. Then raise VERSION in sw.js."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
A1 = 'var SCENEWORDS={},PICT={};'
START, END = '/*<zhv-vis>*/', '/*</zhv-vis>*/'
PATCHES = [
 ("var absent=shuffle(poolAll().filter(function(h){return allW.indexOf(h)<0})).slice(0,4)",
  "var VI=vInst(c.inst),absent=shuffle(poolAll().filter(function(h){return allW.indexOf(h)<0&&!VI[h]})).slice(0,4)"),
 ("filter(function(h){return !inst.els.some(function(x){return x.word===h})&&!conf(h,avoid)})}",
  "filter(function(h){return !inst.els.some(function(x){return x.word===h})&&!conf(h,avoid)&&!vInst(inst)[h]})}"),
]
def main():
    s = open(APP, encoding='utf-8').read()
    for old, new in PATCHES:
        if new in s: continue
        assert s.count(old) == 1, 'patch: ' + old[:60]
        s = s.replace(old, new)
    b = START + '\n' + open(os.path.join(HERE, 'vis.js'), encoding='utf-8').read().strip() + '\n' + END + '\n'
    if START in s:
        s = s[:s.index(START)] + b + s[s.index(END) + len(END) + 1:]
    else:
        assert s.count(A1) == 1
        s = s.replace(A1, b + A1)
    open(APP, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html:', len(s) // 1024, 'KB')
if __name__ == '__main__':
    main()
