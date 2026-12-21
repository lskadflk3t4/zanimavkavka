#!/usr/bin/env python3
"""部首 Radicals & character formation (apps/zhrad.html): builds the data.

Run from the repo root:   python3 tools/zhrad/build.py [path/to/makemeahanzi/graphics.txt]

Reads
  tools/zhrad/radicals.txt             the 214 Kangxi radicals: simplified form, position forms, meaning, name, note (hand-written)
  tools/zhrad/src/mmh-dictionary.txt   Make Me a Hanzi dictionary.txt (LGPL-3.0): decomposition, radical, origin of 9,574 characters
  tools/zhrad/src/tongyong-guifan-2013.txt   通用规范汉字表 order (level 1 = the 3,500 common characters)
  tools/zhrad/src/junda-rank.txt       character frequency order (Jun Da)
  graphics.txt (Make Me a Hanzi, Arphic Public License; not kept in this repo: git clone https://github.com/skishore/makemeahanzi)
Writes (stroke drawings are on a 512 grid: the font's 1024 units halved)
  zhrad-data.json       radicals, lessons' examples, the 3,500 common characters, sound families, practice items (saved for offline use)
  zhrad-dict.json       all 9,574 characters for 查字 Look up (loaded when needed)
  zhrad/g/0..127.json   stroke drawings (and which part each stroke belongs to), shard = code point % 128 (loaded when needed)
Without graphics.txt the shards are left as they are.
"""
import json, os, re, sys, unicodedata, collections, unicodedata as U

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, 'tools', 'zhrad')
P = lambda *a: os.path.join(HERE, *a)

# ---------- sources ----------
D = {}
for line in open(P('src', 'mmh-dictionary.txt'), encoding='utf8'):
    d = json.loads(line); D[d['character']] = d
TGH = [l.split('\t')[0] for l in open(P('src', 'tongyong-guifan-2013.txt'), encoding='utf8') if l.strip() and not l.startswith('#')]
LEVEL = {c: (1 if i < 3500 else 2 if i < 6500 else 3) for i, c in enumerate(TGH)}
RANK = {}
for l in open(P('src', 'junda-rank.txt'), encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    r, c = l.rstrip('\n').split('\t'); RANK.setdefault(c, int(r))
COMMON = [c for c in TGH[:3500]]

# ---------- the 214 radicals ----------
RAD = []
for l in open(P('radicals.txt'), encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    n, simp, forms, mean, name, note, py = (l.rstrip('\n').split('\t') + [''] * 7)[:7]
    n = int(n); k = U.normalize('NFKC', chr(0x2F00 + n - 1))
    fm = []
    for f in filter(None, forms.split(';')):
        a, w, nm = f.split(':'); fm.append([a, w, nm])
    d = D.get(k, {}); et = d.get('etymology') or {}
    RAD.append({'n': n, 'k': k, 's': simp or k, 'f': fm, 'm': mean, 'nm': name,
                'note': note or et.get('hint', ''), 'py': py or (d.get('pinyin') or [''])[0]})
assert len(RAD) == 214 and [r['n'] for r in RAD] == list(range(1, 215))

FORM = {}                         # any written form -> radical number
for r in RAD:
    FORM.setdefault(r['k'], r['n']); FORM.setdefault(r['s'], r['n'])
    for a, w, nm in r['f']:
        if a != '阝': FORM.setdefault(a, r['n'])
# forms Make Me a Hanzi uses as "radical" that are not written above
FORM.update({'炏': 86, '尣': 43, '歺': 78, '罓': 122, '镸': 168, '龶': 100, '⺀': 15, '刁': 18, '孑': 39, '兀': 43, '羋': 123, '民': 83, '虎': 141, '月': 74, '王': 96, '⺼': 130})


def radnum(c):
    d = D.get(c)
    if not d: return 0
    r = d.get('radical', '')
    if r == '阝':                  # left 阝 = 阜 mound, right 阝 = 邑 city
        ids = d.get('decomposition', '')
        return 163 if re.match(r'^⿰[^阝]+阝$', ids) else 170
    return FORM.get(r, 0)


miss = collections.Counter(D[c]['radical'] for c in D if not radnum(c))
if miss: print('radical forms without a number:', miss.most_common(20))

TYPE = {'pictographic': 'p', 'ideographic': 'i', 'pictophonetic': 's'}


def short(defn, n=60):
    defn = (defn or '').strip()
    if len(defn) <= n: return defn
    cut = defn[:n]
    i = max(cut.rfind(';'), cut.rfind(','))
    return (cut[:i] if i > 20 else cut.rstrip()) + '…'


STROKES = {}
GRAPH = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('MMH_GRAPHICS', '')
G = {}
if GRAPH and os.path.exists(GRAPH):
    for line in open(GRAPH, encoding='utf8'):
        g = json.loads(line); G[g['character']] = g; STROKES[g['character']] = len(g['strokes'])
else:
    try:
        old = json.load(open(os.path.join(ROOT, 'zhrad-dict.json'), encoding='utf8'))
        STROKES = {c: v[9] for c, v in old['c'].items() if len(v) > 9}
    except Exception: pass
    print('no graphics.txt: stroke drawings unchanged')


def entry(c, defn_len=60):
    d = D[c]; et = d.get('etymology') or {}
    return [' / '.join(d.get('pinyin') or []), short(d.get('definition'), defn_len), d.get('decomposition', ''), radnum(c),
            TYPE.get(et.get('type'), ''), et.get('hint', ''), et.get('semantic', ''), et.get('phonetic', ''),
            RANK.get(c, 0), STROKES.get(c, 0), LEVEL.get(c, 0)]
# entry: 0 pinyin, 1 meaning, 2 parts (IDS), 3 radical no., 4 type (p pictograph, i ideograph/compound, s sound+meaning),
#        5 origin hint, 6 meaning part, 7 sound part, 8 frequency rank (0 = rare), 9 strokes, 10 level (1 common … 3, 0 not in the table)


# ---------- per radical: how many characters, examples ----------
byrad = collections.defaultdict(list)
for c in D:
    n = radnum(c)
    if n and c != RAD[n - 1]['k']: byrad[n].append(c)
fr = lambda c: (RANK.get(c) or 99999, LEVEL.get(c) or 9)
for r in RAD:
    L = sorted(byrad[r['n']], key=fr)
    r['c1'] = sum(1 for c in L if LEVEL.get(c) == 1)
    r['ca'] = sum(1 for c in L if LEVEL.get(c))
    r['ex'] = ''.join(c for c in L if LEVEL.get(c) == 1)[:40] or ''.join(L[:12])
    r['st'] = STROKES.get(r['k'], 0)
order = sorted(RAD, key=lambda r: -r['c1'])
for i, r in enumerate(order): r['rk'] = i + 1          # 1 = the radical with the most common characters

# ---------- characters used by the drills (common 3,500 + radicals + all parts of them) ----------
need = set(c for c in COMMON if c in D)
for r in RAD:
    need.add(r['k']); need.add(r['s'])
    need.update(a for a, w, nm in r['f'])
    need.update(r['ex'][:12])
for c in list(need):
    d = D.get(c)
    if d:
        for x in d.get('decomposition', ''):
            if x in D: need.add(x)
CH = {c: entry(c, 48) for c in sorted(need, key=fr) if c in D}

# ---------- sound families: characters sharing a sound part ----------
syl = lambda p: re.sub(r'[^a-z]', '', U.normalize('NFD', p.split(' / ')[0]).encode('ascii', 'ignore').decode().lower())
fam = collections.defaultdict(list)
for c in COMMON:
    d = D.get(c)
    if not d: continue
    et = d.get('etymology') or {}
    ph = et.get('phonetic')
    if et.get('type') == 'pictophonetic' and ph and ph in D and len(ph) == 1: fam[ph].append(c)
FAM = []
for ph, L in fam.items():
    p0 = syl(CH.get(ph, entry(ph))[0]) if ph in D else ''
    L = sorted(set(L) - {ph}, key=fr)
    same = [c for c in L if syl(CH[c][0]) == p0]
    if len(L) >= 3 and len(same) >= 2:
        FAM.append([ph, ''.join(L[:12]), ''.join(same[:12])])
        CH.setdefault(ph, entry(ph, 48))
FAM.sort(key=lambda f: -len(f[2]))

# ---------- "put together" items: two real characters side by side or on top of each other ----------
BUILD = []
for c in COMMON:
    d = D.get(c)
    if not d or RANK.get(c, 99999) > 3000: continue
    m = re.match(r'^([⿰⿱])(.)(.)$', d.get('decomposition', ''))
    if not m: continue
    a, b = m.group(2), m.group(3)
    # only real compounds of two known parts (not 十 + 一 = 土, which is just how the strokes split)
    if (d.get('etymology') or {}).get('type') not in ('ideographic', 'pictophonetic'): continue
    if any(x in '一丨丶丿乙亅？' or not (LEVEL.get(x) == 1 or x in FORM) for x in (a, b)): continue
    if a in D and b in D and (D[a].get('pinyin')) and (D[b].get('pinyin')):
        BUILD.append(c)
        CH.setdefault(a, entry(a, 48)); CH.setdefault(b, entry(b, 48))

data = {'v': 1,
        'src': 'Make Me a Hanzi (dictionary.txt, LGPL-3.0; graphics.txt, Arphic Public License) · 通用规范汉字表 2013 · Jun Da character frequency list',
        'r': [{k: r[k] for k in ('n', 'k', 's', 'f', 'm', 'nm', 'note', 'py', 'c1', 'ca', 'ex', 'st', 'rk')} for r in RAD],
        'c': CH, 'fam': FAM, 'build': ''.join(BUILD)}
json.dump(data, open(os.path.join(ROOT, 'zhrad-data.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

ALL = {c: entry(c, 80) for c in sorted(D, key=fr)}
json.dump({'v': 1, 'c': ALL}, open(os.path.join(ROOT, 'zhrad-dict.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))


# ---------- stroke drawings ----------
def rel(path):
    """absolute SVG path (M L Q C Z, integers) -> shorter relative path"""
    out, x, y, sx, sy = [], 0, 0, 0, 0
    for cmd, args in re.findall(r'([MLQCZ])([^MLQCZ]*)', path):
        v = [int(round(float(t) / 2)) for t in re.findall(r'-?\d+(?:\.\d+)?', args)]
        if cmd == 'M':
            x, y = v[0], v[1]; sx, sy = x, y; out.append('M%d %d' % (x, y)); continue
        if cmd == 'Z': out.append('z'); x, y = sx, sy; continue
        k = {'L': 2, 'Q': 4, 'C': 6}[cmd]
        for i in range(0, len(v), k):
            seg = v[i:i + k]; r = []
            for j in range(0, k, 2): r += [seg[j] - x, seg[j + 1] - y]
            x, y = seg[k - 2], seg[k - 1]
            s = ' '.join(str(t) for t in r)
            out.append(cmd.lower() + s.replace(' -', '-'))
    return ''.join(out)


if G:
    os.makedirs(os.path.join(ROOT, 'zhrad', 'g'), exist_ok=True)
    SH = collections.defaultdict(dict)
    KEEP = set(LEVEL) | {c for c, r in RANK.items() if r <= 6000} | {r['k'] for r in RAD} | {r['s'] for r in RAD} | {a for r in RAD for a, w, nm in r['f']}
    for c, g in G.items():
        if c not in KEEP: continue
        mt = (D.get(c) or {}).get('matches') or []
        SH[ord(c) % 128][c] = [[rel(s) for s in g['strokes']], ['.'.join(map(str, m)) if m is not None else '' for m in mt]]
    tot = 0
    for i in range(128):
        p = os.path.join(ROOT, 'zhrad', 'g', '%d.json' % i)
        json.dump(SH.get(i, {}), open(p, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); tot += os.path.getsize(p)
    print('stroke drawings: %d characters, %.1f MB in 128 files' % (sum(len(x) for x in SH.values()), tot / 1e6))

print('zhrad-data.json %.0f KB: %d radicals, %d characters, %d sound families, %d put-together items' % (
    os.path.getsize(os.path.join(ROOT, 'zhrad-data.json')) / 1e3, len(RAD), len(CH), len(FAM), len(BUILD)))
print('zhrad-dict.json %.0f KB: %d characters' % (os.path.getsize(os.path.join(ROOT, 'zhrad-dict.json')) / 1e3, len(ALL)))
