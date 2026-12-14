"""Check the new sentences: the target word is in the sentence, the other words are easy, nothing is repeated.
python3 tools/hsk/check.py [max level of the other words, default 3]"""
import collections, json, sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from common import read_page, const, segment
from sentences import load_lines, parse

MAX = int(sys.argv[1]) if len(sys.argv) > 1 else 3
s = read_page()
nd, _ = const(s, 'ND')
V = {w[0]: w for w in nd['V']}
seen, words, bad = {}, collections.Counter(), 0
hard = collections.Counter()
for f, n, line in load_lines():
    try:
        d = parse(line)
    except Exception as e:
        print(f'{f}:{n} PARSE {e} :: {line}')
        bad += 1
        continue
    zh = ''.join(t for t, r in d['tiles'])
    if d['word'] not in V:
        print(f'{f}:{n} not in dictionary: {d["word"]}')
    if d['word'] not in zh and not __import__('re').search('.*?'.join(d['word']), zh):
        print(f'{f}:{n} target missing: {d["word"]} :: {zh}')
        bad += 1
    if zh in seen:
        print(f'{f}:{n} repeated sentence {zh}')
    seen[zh] = 1
    words[d['word']] += 1
    seg = segment(zh.replace(d['word'], '◆'), V)
    over = [w for w in seg if w in V and V[w][3] > MAX]
    for w in over:
        hard[w] += 1
    if over:
        print(f'{f}:{n} {d["word"]}: harder words {over} :: {zh}')
print('sentences', len(seen), 'words', len(words), 'problems', bad)
print('most used hard words', hard.most_common(15))
