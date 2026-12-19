#!/usr/bin/env python3
"""Put the 59-second game (tools/zhv/game.js + the clues in game_hints.txt) into apps/zhv.html, between /*<zhv-game>*/
markers just before the app starts. Needs: pip install jieba pypinyin. Safe to run more than once. Then raise VERSION in sw.js."""
import json, os, re, warnings
warnings.filterwarnings('ignore')
import pinyin_gen as G
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
START, END = '/*<zhv-game>*/', '/*</zhv-game>*/'
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
# word groups and readings the pinyin generator gets wrong in these clues
FIX = [('Sì chuān', 'Sìchuān'), ('xī hóngshì', 'xīhóngshì'), ('túshū guǎn', 'túshūguǎn'), ('bèi zhe', 'bēizhe'), ('Shūbāo bèi', 'Shūbāo bēi'),
       ('Bùzhī dào', 'Bù zhīdao'), ('kěyǐ dàn', 'kěyǐ tán'), ('jiǎotī', 'jiǎo tī'), ('zìxíng chē', 'zìxíngchē'), ('háizi men', 'háizimen'),
       ('Nǚ háizi', 'Nǚháizi'), ('Yòngzhǐ', 'Yòng zhǐ'), ('yínháng kǎ', 'yínhángkǎ'), ('fúwù yuán', 'fúwùyuán'), ('Chī wánfàn', 'Chīwán fàn'),
       ('Bùhǎo yìsi', 'Bù hǎoyìsi'), ('shénme? xiān', 'shénme? Xiān'), ('zǒulèi le', 'zǒu lèi le')]
groups, hints, seen = {}, [], {}
s = open(APP, encoding='utf-8').read()
for n, line in enumerate(open(os.path.join(HERE, 'game_hints.txt'), encoding='utf-8'), 1):
    line = line.strip()
    if not line or line[0] == '#':
        continue
    m = re.match(r'\{(\w+)\}=(.+)$', line)
    if m:
        groups[m[1]] = m[2]; continue
    words, zh, de = line.split('|')
    words = re.sub(r'\{(\w+)\}', lambda g: groups[g[1]], words).split(',')
    assert zh not in seen, f'line {n}: clue twice: {zh}'
    seen[zh] = 1
    for w in words:
        assert f'"{w}"' in s, f'line {n}: {w} is not a word of the drill'
    p = re.sub(r'"([^"]*?) ?"', r'“\1” ', G.sentence(zh)).replace('  ', ' ').strip()
    p = re.sub(r' ([,.!?”])', r'\1', p)
    for a, b in FIX:
        p = p.replace(a, b)
    hints.append([words, zh, p, de])
js = open(os.path.join(HERE, 'game.js'), encoding='utf-8').read().strip()
assert js.count('/*@@HINTS@@*/[]') == 1
js = js.replace('/*@@HINTS@@*/[]', json.dumps(hints, ensure_ascii=False, separators=(',', ':')))
block = START + '\n' + js + '\n' + END + '\n'
if START in s:
    s = s[:s.index(START)] + block + s[s.index(END) + len(END) + 1:]
else:
    assert s.count(ANCHOR) == 1
    s = s.replace(ANCHOR, block + ANCHOR)
open(APP, 'w', encoding='utf-8').write(s)
print(len(hints), 'clues · apps/zhv.html:', len(s) // 1024, 'KB')
