#!/usr/bin/env python3
"""Official HSK levels (new syllabus, file H_DG_1110, published 2025-11, in force 2026-07) as one shared file.

  python3 tools/hsk3/build.py        writes hsk-official.json in the repo root

Source (kept as it came, in tools/hsk3/src/):
  hsk_vocab.tsv         all 11,000 words: number, level, later-sense levels, word, homograph number, pinyin, part of speech
  hsk_characters.json   characters to recognise per level and to write per level

hsk-official.json:
  w    {"1": "爱|ài|动\\n八|bā|数\\n…", … "7": …}   words by the level where they first appear (7 = levels 7–9),
       one word per line: word|pinyin|part of speech[|later-sense levels][|homograph number]
  rc   {"1": "爱八爸…", …}   characters to recognise, by level (7 = levels 7–9)
  wr   {"2": "…100…", "3": "…150…", …}   characters to write; "2" = levels 1–2 together, 7 = levels 7–9
Every part of the bundle that shows or filters by level reads this file (看图, 生词卡, Find a word, the Listening library, 写字).
Nothing else is changed by this script."""
import csv, json, os, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
LV = lambda s: 7 if s.strip() in ('7-9', '7–9') else int(s)
rows = list(csv.DictReader(open(os.path.join(HERE, 'src', 'hsk_vocab.tsv'), encoding='utf-8'), delimiter='\t'))
by = collections.defaultdict(list)
for r in rows:
    for k in ('word', 'pinyin', 'pos'):
        assert '|' not in (r[k] or '') and '\n' not in (r[k] or ''), r
    later = ','.join(str(LV(x)) for x in (r['later_sense_levels'] or '').replace('；', ',').replace(';', ',').split(',') if x.strip())
    cell = [r['word'], r['pinyin'] or '', r['pos'] or '', later, r['homograph'] or '']
    while cell and cell[-1] == '': cell.pop()
    by[LV(r['level'])].append('|'.join(cell))
ch = json.load(open(os.path.join(HERE, 'src', 'hsk_characters.json'), encoding='utf-8'))
key = lambda k: str(7 if k in ('7-9', '7–9') else 2 if k in ('1-2', '1–2') else int(k))
out = {'v': 1, 'src': 'HSK syllabus H_DG_1110 (published 2025-11, in force 2026-07)',
       'w': {str(l): '\n'.join(by[l]) for l in sorted(by)},
       'rc': {key(k): v for k, v in ch['recognise'].items()},
       'wr': {key(k): v for k, v in ch['write'].items()}}
want = {1: 300, 2: 200, 3: 500, 4: 1000, 5: 1600, 6: 1800, 7: 5600}
assert {l: len(by[l]) for l in by} == want, {l: len(by[l]) for l in by}
assert [len(out['rc'][str(l)]) for l in range(1, 8)] == [246, 125, 284, 441, 431, 413, 1148]
assert [len(out['wr'][str(l)]) for l in range(2, 8)] == [100, 150, 150, 150, 150, 500]
json.dump(out, open(os.path.join(ROOT, 'hsk-official.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('hsk-official.json:', sum(want.values()), 'words,', sum(len(v) for v in out['rc'].values()), 'characters to recognise,',
      sum(len(v) for v in out['wr'].values()), 'to write,', os.path.getsize(os.path.join(ROOT, 'hsk-official.json')) // 1024, 'KB')
