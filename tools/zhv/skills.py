#!/usr/bin/env python3
"""Put tools/zhv/skills.js into apps/zhv.html (between /*<zhv-skills>*/ markers, just before the app starts,
after the /*<zhv-upgrade>*/ block). Two skills per word, sentence track, sentences in reviews, scene talk,
daily time limit and forecast, safer tone questions. Safe to run more than once. Then raise VERSION in sw.js."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
START, END = '/*<zhv-skills>*/', '/*</zhv-skills>*/'
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
s = open(APP, encoding='utf-8').read()
block = START + '\n' + open(os.path.join(HERE, 'skills.js'), encoding='utf-8').read().strip() + '\n' + END + '\n'
if START in s:
    a = s.index(START); b = s.index(END) + len(END) + 1
    s = s[:a] + block + s[b:]
else:
    assert s.count(ANCHOR) == 1
    s = s.replace(ANCHOR, block + ANCHOR)
open(APP, 'w', encoding='utf-8').write(s)
print('apps/zhv.html:', len(s) // 1024, 'KB')
