#!/usr/bin/env python3
"""Apply the 看图 Picture-words upgrade to apps/zhv.html.

- injects tools/zhv/upgrade.js + tools/zhv/fixes.js (redrawn pictures, card clipping, evening sky)
  between /*<zhv-upgrade>*/ markers just before the app starts;
- applies the word-data corrections in tools/zhv/datafix.py (pinyin, example sentences).
Safe to run more than once: the block is replaced, data fixes are idempotent.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
APP = os.path.join(ROOT, 'apps', 'zhv.html')
START, END = '/*<zhv-upgrade>*/', '/*</zhv-upgrade>*/'
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"

def main():
    s = open(APP, encoding='utf-8').read()
    js = open(os.path.join(HERE, 'upgrade.js'), encoding='utf-8').read() + '\n' + open(os.path.join(HERE, 'fixes.js'), encoding='utf-8').read()
    block = START + '\n' + js.strip() + '\n' + END + '\n'
    if START in s:
        a = s.index(START); b = s.index(END) + len(END) + 1
        s = s[:a] + block + s[b:]
    else:
        assert s.count(ANCHOR) == 1, 'anchor not found'
        s = s.replace(ANCHOR, block + ANCHOR)
    # full-coverage picture cards: must come before the app indexes which words each scene shows
    import subprocess
    r = subprocess.run([sys.executable, os.path.join(HERE, 'build_cards.py')], capture_output=True, text=True)
    print(r.stdout.strip()); 
    if r.returncode: print(r.stderr[-2000:]); sys.exit('build_cards failed')
    CS, CE, CANCHOR = '/*<zhv-cards>*/', '/*</zhv-cards>*/', 'var SCENEWORDS={},PICT={};'
    cblock = CS + '\n' + open(os.path.join(HERE, 'cards.gen.js'), encoding='utf-8').read().strip() + '\n' + CE + '\n'
    if CS in s:
        a = s.index(CS); b = s.index(CE) + len(CE) + 1
        s = s[:a] + cblock + s[b:]
    else:
        assert s.count(CANCHOR) == 1, 'cards anchor not found'
        s = s.replace(CANCHOR, cblock + CANCHOR)
    sys.path.insert(0, HERE)
    import datafix
    s, report = datafix.apply(s)
    open(APP, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html:', len(s) // 1024, 'KB ·', report)

if __name__ == '__main__':
    main()
