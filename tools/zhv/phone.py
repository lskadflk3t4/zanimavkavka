#!/usr/bin/env python3
"""Put the phone layout (tools/zhv/phone.js + phone.css) into apps/zhv.html, between /*<zhv-phone>*/ markers just before the
app starts, after the game. Two small hooks tell the picture what a question is about. Safe to run more than once.
Then raise VERSION in sw.js."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
START, END = '/*<zhv-phone>*/', '/*</zhv-phone>*/'
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
HOOKS = [("cur=mk(q[i]);cur.render();", "cur=mk(q[i]);if(pic.want)pic.want(q[i]);cur.render();"),
         ("function show(t){var text=sentOf(t.parts)", "function show(t){if(pic.want)pic.want({type:'hear',t:t});var text=sentOf(t.parts)")]
s = open(APP, encoding='utf-8').read()
for old, new in HOOKS:
    if new in s: continue
    assert s.count(old) == 1, 'hook: ' + old
    s = s.replace(old, new)
css = open(os.path.join(HERE, 'phone.css'), encoding='utf-8').read()
css = re.sub(r'\n+', '\n', re.sub(r'/\*.*?\*/', '', css, flags=re.S)).strip()
js = open(os.path.join(HERE, 'phone.js'), encoding='utf-8').read().strip()
assert js.count("/*@@CSS@@*/''") == 1
js = js.replace("/*@@CSS@@*/''", json.dumps(css, ensure_ascii=False).replace('</', '<\\/'))
block = START + '\n' + js + '\n' + END + '\n'
if START in s:
    a = s.index(START); b = s.index(END) + len(END) + 1
    s = s[:a] + block + s[b:]
else:
    assert s.count(ANCHOR) == 1
    s = s.replace(ANCHOR, block + ANCHOR)
open(APP, 'w', encoding='utf-8').write(s)
print('apps/zhv.html:', len(s) // 1024, 'KB')
