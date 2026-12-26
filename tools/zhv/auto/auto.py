#!/usr/bin/env python3
"""看图: a right answer goes on to the next question by itself. Puts auto.js into apps/zhv.html (between /*<zhv-auto>*/ markers).
Run it last of the 看图 scripts (after mw/mw.py), then tools/debild/build.py and tools/rubild/build.py, which take it over as it is.
Safe to run again."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"


def main():
    path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
    s = re.sub(r'/\*<zhv-auto>\*/.*?/\*</zhv-auto>\*/\n', '', s, flags=re.S)
    js = open(os.path.join(HERE, 'auto.js'), encoding='utf-8').read().strip()
    assert s.count(A2) == 1
    s = s.replace(A2, '/*<zhv-auto>*/\n' + js + '\n/*</zhv-auto>*/\n' + A2)
    open(path, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html: right answers go on by themselves')


if __name__ == '__main__': main()
