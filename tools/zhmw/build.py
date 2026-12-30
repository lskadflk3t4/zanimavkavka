#!/usr/bin/env python3
"""量词 · Measure words (中文 → Words): builds zhmw-data.json, the pictures in pic/zhmw/ and tools/grammar/zh-drills-zhmw.json for apps/zhmw.html.

  python3 tools/zhmw/build.py            (after tools/zhv/mw/mw.py or tools/zhv/photo/photo.py; needs: pip install pillow)
  python3 tools/zhmw/build.py --sheet 椅子 桌子     writes sheet.png: every photo that shows these things, numbered, to choose from (* lines)

Where things come from
  nouns and measure words   tools/zhv/mw/measure.txt + the column in tools/zhv/photo/words.tsv, then tools/zhmw/nouns.txt (what is left out,
                            what is added, what else is right, what is never offered as wrong – the format is described there)
  pinyin, English           the deck of apps/zhv.html, tools/debild/english.txt, nouns.txt
  levels                    hsk-official.json (8 = not in the list)
  pictures                  the finished card pictures pic/zhv/c/ as they are; for the other nouns a cut-out of a photo of pic/zhv/ (boxes: photos.txt),
                            saved in pic/zhmw/. After that: python3 tools/build_grammar.py zh (▶ Practise on the 💡 cards), python3 tools/release.py
"""
import collections, json, os, re, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
P = lambda *a: os.path.join(ROOT, *a)
sys.path.insert(0, P('tools', 'zhv', 'mw'))
import mw as MWT

VOW = re.compile('^[aoeāáǎàōóǒòēéěè]')
def joined(py):
    """yī fu → yīfu, qǐ é → qǐ'é (the deck writes some words in separate syllables)"""
    out = ''
    for s in py.replace("’", "'").split(): out += ("'" if out and VOW.match(s) and not out.endswith(('T',)) else '') + s
    return out
def bare(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn' and c.isalnum())


def source():
    r = dict(skip=set(), add={}, never=collections.defaultdict(set), all_never=set(), also=collections.defaultdict(list), no_ge=set(), main={}, en={}, py={}, pic={}, mw={}, sets=[])
    for n, l in enumerate(open(os.path.join(HERE, 'nouns.txt'), encoding='utf-8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        k, b = l[0], l[1:].strip()
        if k == '-': r['skip'] |= set(b.split())
        elif k == '+':
            w, py, m, en = [x.strip() for x in b.split('|')]; m, _, nv = m.partition('~'); m, _, al = m.partition('/')
            r['add'][w] = [py, m, al.split(',') if al else [], en]; r['never'][w] |= set(nv.split(',')) - {''}
        elif k == '~':
            ms, ws = b.split(':')
            for w in ws.split():
                if w == '*': r['all_never'] |= set(ms.split(','))
                else: r['never'][w] |= set(ms.split(','))
        elif k == '/':
            m, ws = b.split(':')
            for w in ws.split(): r['also'][w].append(m.strip())
        elif k == '!': r['no_ge'] |= set(b.split())
        elif k == '@':
            w, m = [x.strip() for x in b.split('|')]; m, _, al = m.partition('/'); r['main'][w] = [m] + (al.split(',') if al else [])
        elif k == '=':
            last = None      # "toilet; bathroom": a part without a Chinese word goes on with the one before
            for x in b.split(';'):
                x = x.strip()
                if not x: continue
                if re.match('[\u4e00-\u9fff]', x): last, _, t = x.partition(' '); r['en'][last] = t
                else: r['en'][last] += '; ' + x
        elif k == ':':
            for x in b.split(';'):
                w, _, t = x.strip().partition(' '); r['py'][w] = t
        elif k == '*':
            for x in b.split(','):
                w, i = x.split(); r['pic'][w] = i
        elif k == '>':
            m, py, card, t = [x.strip() for x in b.split('|')]; r['mw'][m] = [py, t, '' if card == '-' else card]
        elif k == 'S':
            i, ms, t, rules = [x.strip() for x in b.split('|')]
            ru = dict((a.strip(), c.strip()) for a, c in (y.split(':', 1) for y in rules.split(';')))
            assert set(ru) == set(ms.split()), (i, set(ru) ^ set(ms.split())); r['sets'].append([i, ms.split(), t, ru])
        elif k == 'N':
            i, ws = b.split(':'); [x for x in r['sets'] if x[0] == i.strip()][0].append(ws.split())
        else: sys.exit('nouns.txt line %d: %s' % (n, l))
    return r


def photos():
    """word → [(picture, box)], the largest and best shaped first"""
    ph, cur = collections.defaultdict(list), None
    for l in open(P('tools/zhv/photo/photos.txt'), encoding='utf-8'):
        c = l.split()
        if not c or c[0][0] in '#~=' or c[0] == 'P': continue
        if c[0] == '@': cur = c[1]; continue
        ph[c[0]].append((cur, [int(x) for x in c[1:5]]))
    def rank(q):
        (a, b, c, d) = q[1]; r = (c - a) / (d - b); return -(c - a) * (d - b) * (1 if .35 < r < 2.6 else .4)
    return {w: sorted(v, key=rank) for w, v in ph.items()}


def cut(pid, box, size=(400, 478)):
    from PIL import Image
    im = Image.open(P('pic/zhv', pid + '.webp')).convert('RGB'); f = im.width / 1200; x0, y0, x1, y1 = [v * f for v in box]
    w, h, a = (x1 - x0) * 1.16, (y1 - y0) * 1.16, size[0] / size[1]
    if w / h < a: w = h * a
    else: h = w / a
    s = min(1, im.width / w, im.height / h); w *= s; h *= s
    l = min(max(0, (x0 + x1 - w) / 2), im.width - w); t = min(max(0, (y0 + y1 - h) / 2), im.height - h)
    im = im.crop((round(l), round(t), round(l + w), round(t + h))); k = min(1, size[0] / im.width) if im.width > 240 else 240 / im.width
    return im.resize((round(im.width * k), round(im.width * k / a)), Image.LANCZOS)


def sheet(words):
    from PIL import Image
    ph = photos(); sh = Image.new('RGB', (10 * 124, 150 * len(words)), 'white')
    for r, w in enumerate(words):
        for i, q in enumerate(ph.get(w, [])[:10]): sh.paste(cut(*q).resize((120, 143)), (i * 124, r * 150))
    sh.save('sheet.png'); print('sheet.png: one row per word, photos 0–9 from left to right')


def main():
    src = source(); T = MWT.table()
    s = open(P('apps/zhv.html'), encoding='utf-8').read(); dec = json.JSONDecoder()
    db, _ = dec.raw_decode(s[s.index('var DB=') + 7:]); ex, _ = dec.raw_decode(s[s.index('var EXTRA=') + 10:])
    PY = {w: v[0] for w, v in ex.items()}; PY.update({e['h']: e['p'] for e in db['v']})
    EN = dict(l.rstrip('\n').split('\t')[:2] for l in open(P('tools/debild/english.txt'), encoding='utf-8') if '\t' in l and l[0] != '#')
    LV = {}
    for l, b in json.load(open(P('hsk-official.json'), encoding='utf-8'))['w'].items():
        for row in b.split('\n'): LV.setdefault(row.split('|')[0], int(l))
    cards = {}
    for l in open(P('tools/zhv/actpic/cards.tsv'), encoding='utf-8'):
        c = l.rstrip('\n').split('\t')
        if l[0] != '#' and len(c) > 1 and os.path.exists(P('pic/zhv/c', c[0][2:] + '.webp')): cards.setdefault(c[1], c[0][2:])
    ph = photos(); errs = []
    known = set(T) | set(src['add'])
    for name in ('skip', 'no_ge', 'never', 'also', 'main', 'en', 'py', 'pic'):
        bad = [w for w in src[name] if w not in known]
        if bad: errs.append('%s: not a noun of the table: %s' % (name, ' '.join(bad)))
    for w in src['add']:
        if w in T: errs.append('+ %s is already in the table' % w)
    os.makedirs(P('pic/zhmw'), exist_ok=True); made = set(); out = []
    for w in [w for w in T if w not in src['skip']] + list(src['add']):
        if w in src['add']: py, m, al, en = src['add'][w]; ms = [m] + al
        else: ms = list(src['main'].get(w, T[w])); py = joined(PY[w]); en = EN.get(w, '')
        py = src['py'].get(w, py); en = src['en'].get(w, en)
        for a in src['also'].get(w, []):
            if a not in ms: ms.append(a)
        if ms[0] not in src['mw']: errs.append('no line for the measure word %s (%s)' % (ms[0], w)); continue
        nv = (src['never'][w] | src['all_never']) - set(ms) if w in src['never'] else src['all_never'] - set(ms)
        if '个' not in ms and w not in src['no_ge']: nv = nv | {'个'}
        if w in src['no_ge'] and ('个' in ms or '个' in nv): errs.append('! %s: 个 is also listed as right or heard' % w)
        pic, pick = '', src['pic'].get(w)
        if pick == '-': pass
        elif pick is None and w in cards: pic = 'zhv/c/' + cards[w]
        elif w in ph:
            n = bare(py); k = n; i = 2
            while k in made: k = n + str(i); i += 1
            made.add(k); cut(*ph[w][int(pick or 0)]).save(P('pic/zhmw', k + '.webp'), quality=80, method=6); pic = 'zhmw/' + k
        out.append([w, py, en, ms, ''.join(sorted(nv)), LV.get(w, 8), pic])
    by = {n[0]: n for n in out}
    for i, ms, t, ru, ws in src['sets']:
        for w in ws:
            if w not in by: errs.append('N %s: %s is not in the drill' % (i, w))
            elif by[w][3][0] not in ms: errs.append('N %s: %s takes %s' % (i, w, by[w][3][0]))
    if errs: sys.exit('\n'.join(errs))
    for f in os.listdir(P('pic/zhmw')):
        if f[:-5] not in made: os.remove(P('pic/zhmw', f))
    used = {n[3][0] for n in out}
    allm = used | {m for n in out for m in n[3]}
    mwd = {m: v for m, v in src['mw'].items() if m in used}
    py = {m: MWT.PY.get(m) for m in allm if m not in mwd}; py.update({'集': 'jí', '堂': 'táng', '门': 'mén', '名': 'míng', '盘': 'pán', '首': 'shǒu', '壶': 'hú', '枝': 'zhī', '束': 'shù', '瓣': 'bàn', '床': 'chuáng', '轮': 'lún', '趟': 'tàng', '堵': 'dǔ', '排': 'pái', '堆': 'duī', '听': 'tīng', '节': 'jié'})
    miss = [m for m in allm if m not in mwd and not py.get(m)]
    if miss: sys.exit('no pinyin for ' + ' '.join(miss))
    d = {'mw': mwd, 'mpy': {m: py[m] for m in sorted(allm) if m not in mwd}, 'n': out, 'sets': src['sets']}
    json.dump(d, open(P('zhmw-data.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    links = {v[2]: [] for v in mwd.values() if v[2]}
    for m, v in mwd.items():
        if v[2]: links[v[2]].append(['zhmw', 'mw:' + m, '量词 · %s in pictures' % m])
    links['mw-rule'] = [['zhmw', 'choose', '量词 · Choose the measure word']]; links['mw-shape'] = [['zhmw', 'set:long', '量词 · Long things: 条 根 支'], ['zhmw', 'set:flat', '量词 · Flat things: 张 片 块 面']]
    json.dump(links, open(P('tools/grammar/zh-drills-zhmw.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for i, ms, t, ru, ws in src['sets']: print('set %-8s %s' % (i, ' '.join('%s%d' % (m, sum(1 for w in ws if by[w][3][0] == m)) for m in ms)))
    lv = collections.Counter(n[5] for n in out)
    print('zhmw-data.json: %d nouns, %d measure words, %d with a picture (%d cut from photos), levels %s' % (len(out), len(used), sum(1 for n in out if n[6]), len(made), dict(sorted(lv.items()))))


if __name__ == '__main__':
    if sys.argv[1:2] == ['--sheet']: sheet(sys.argv[2:])
    else: main()
