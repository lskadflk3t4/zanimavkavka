#!/usr/bin/env python3
"""看图: recognise first, the other exercises afterwards. Puts order.js into apps/zhv.html (between /*<zhv-order>*/ markers).
Run it after func/func.py, then mw/mw.py (the last of the 看图 scripts), tools/debild/build.py and tools/rubild/build.py. Safe to run again."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
s = re.sub(r'/\*<zhv-order>\*/.*?/\*</zhv-order>\*/\n', '', s, flags=re.S)
assert s.count(A2) == 1
js = open(os.path.join(HERE, 'order.js'), encoding='utf-8').read().strip()
s = s.replace(A2, '/*<zhv-order>*/\n' + js + '\n/*</zhv-order>*/\n' + A2)
open(path, 'w', encoding='utf-8').write(s)
print('apps/zhv.html: recognise-first order put in')
