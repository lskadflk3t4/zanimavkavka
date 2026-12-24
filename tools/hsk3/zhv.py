#!/usr/bin/env python3
"""看图: word levels from the official list (hsk-official.json).
Puts a small block into apps/zhv.html (between /*<hsk3-official>*/ markers, before the block of level/level.py):
a deck or picture word that is in the official list takes its level from there (levels, filters, "Wörter in den Bildern",
new words in ▶ Heute); a word that is not in the list keeps the level it had and shows it with ≈.
The word data itself (W(h).L) is not changed, so removing the block gives the old levels back.
Run after tools/hsk3/build.py; safe to run again. Deutsch · Bilder and Русский · Картинки have no Chinese words, the block does nothing there."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
off = json.load(open(os.path.join(ROOT, 'hsk-official.json'), encoding='utf-8'))
LV = {}
for l, block in off['w'].items():
    for row in block.split('\n'):
        w = row.split('|')[0]; LV[w] = min(LV.get(w, 9), int(l))
path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
s = re.sub(r'/\*<hsk3-official>\*/.*?/\*</hsk3-official>\*/\n', '', s, flags=re.S)
db = json.JSONDecoder().raw_decode(s[s.index('var DB=') + 7:])[0]
extra = json.JSONDecoder().raw_decode(s[s.index('var EXTRA=') + 10:])[0]
words = sorted(set(e['h'] for e in db['v']) | set(extra))
by = {}
for w in words:
    if w in LV: by.setdefault(LV[w], []).append(w)
old = {e['h']: e.get('L') for e in db['v']}
moved = sum(1 for w in old if w in LV and old[w] != LV[w])
js = """/*<hsk3-official>*/
/* Official HSK levels (hsk-official.json: syllabus H_DG_1110, November 2025; 7 = levels 7–9), put in by tools/hsk3/zhv.py.
   A word of the official list takes its level from there; any other word keeps its own level, shown with ≈. W(h).L is left as it is. */
(function(){if(typeof lvl!=='function'||lvl._off)return;
var BY=%s,OFF={};Object.keys(BY).forEach(function(l){BY[l].split(' ').forEach(function(w){OFF[w]=+l})});
var lvl0=lvl;lvl=function(h){return OFF[h]||lvl0(h)};lvl._off=1;
lvlTxt=function(h){var L=OFF[h];if(L)return 'HSK '+(L>=7?'7–9':L);var w=W(h);if(!w.L)return '';return '≈HSK '+(w.L>=7?'7–9':w.L)};
window.__hskOfficial=function(h){return OFF[h]||0};
})();
/*</hsk3-official>*/
""" % json.dumps({str(l): ' '.join(by[l]) for l in sorted(by)}, ensure_ascii=False, separators=(',', ':'))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
at = '/*<zhv-level>*/' if '/*<zhv-level>*/' in s else A2
assert s.count(at) == 1
s = s.replace(at, js + at)
open(path, 'w', encoding='utf-8').write(s)
print('apps/zhv.html: %d of %d words are in the official list (%d deck words change level), the others keep theirs with ≈' % (sum(len(v) for v in by.values()), len(words), moved))
