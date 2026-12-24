#!/usr/bin/env python3
"""看图: the word level (HSK 1–3 · 4–5 · 6–9) also works in the real pictures and shows in the list.
Puts level.js into apps/zhv.html (between /*<zhv-level>*/ markers), before the block of order/order.py.
Run it after func/func.py; then order/order.py, tools/debild/build.py and tools/rubild/build.py. Safe to run again."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
s = re.sub(r'/\*<zhv-level>\*/.*?/\*</zhv-level>\*/\n', '', s, flags=re.S)
at = '/*<zhv-order>*/' if '/*<zhv-order>*/' in s else A2
assert s.count(at) == 1
js = open(os.path.join(HERE, 'level.js'), encoding='utf-8').read().strip()
s = s.replace(at, '/*<zhv-level>*/\n' + js + '\n/*</zhv-level>*/\n' + at)
open(path, 'w', encoding='utf-8').write(s)
print('apps/zhv.html: word level for the real pictures put in')
