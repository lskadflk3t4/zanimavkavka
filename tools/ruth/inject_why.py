#!/usr/bin/env python3
"""Puts tools/ruth/why.js (the optional «Почему? · Pourquoi ?» question) into apps/ru.html.
Run from the repo folder: python3 tools/ruth/inject_why.py  (re-running replaces the old copy)."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
P = os.path.join(ROOT, 'apps', 'ru.html')
s = open(P, encoding='utf8').read()
js = open(os.path.join(HERE, 'why.js'), encoding='utf8').read()
block = '<!--WHY-START--><script>\n' + js + '\n</script><!--WHY-END-->'
s = re.sub(r'<!--WHY-START-->.*?<!--WHY-END-->', '', s, flags=re.S)
i = s.rfind('</body>')
s = s[:i] + block + '\n' + s[i:]
open(P, 'w', encoding='utf8').write(s)
print('why.js injected into apps/ru.html')
