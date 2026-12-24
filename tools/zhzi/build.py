#!/usr/bin/env python3
"""写字 · Character writing (中文 → Words): builds zhzi-data.json for apps/zhzi.html.

  python3 tools/hsk3/build.py && python3 tools/zhzi/build.py        (needs: pip install jieba pypinyin)

The two exercises of the HSK writing papers (levels 2 and 3), limited to the official writing list in hsk-official.json:
100 characters for levels 1–2 and 150 more for level 3.
  (a) a character of a word has one component missing: choose it from six;
  (b) a sentence with one character given as pinyin: write the character.
Where things come from
  characters, words, levels   hsk-official.json (tools/hsk3/)
  parts and stroke drawings   tools/zhrad/src/mmh-dictionary.txt and zhrad/g/*.json (Make Me a Hanzi, see README → 部首)
  English for words           the HSK 1–4 trainer's dictionary (apps/hsk.html), then podcast-lex.json, then the character's own meaning
  sentences                   lines already in the bundle (听力 1 and 2, the audiobooks, 播客, 句子), chosen so that their other words
                              are within the level; tools/zhzi/sentences.txt holds the official sample items and hand-written lines
                              (they come first). Nothing in those sources is changed."""
import collections, json, os, re, sys, unicodedata
import jieba, pypinyin
import jieba.posseg as posseg
jieba.setLogLevel(60)
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = lambda f: json.load(open(os.path.join(ROOT, f), encoding='utf-8'))
HAN = re.compile(r'[\u4e00-\u9fff]')

# ---------- official lists ----------
OFF = J('hsk-official.json')
WLV, WPY = {}, {}
for l, block in OFF['w'].items():
    for row in block.split('\n'):
        c = row.split('|'); w = c[0]
        if w not in WLV or int(l) < WLV[w]: WLV[w] = int(l); WPY[w] = c[1]
RC = {c: int(l) for l, s in OFF['rc'].items() for c in s}
WRITE = [(c, 2) for c in OFF['wr']['2']] + [(c, 3) for c in OFF['wr']['3']]
for w in WLV: jieba.add_word(w, 100000 if WLV[w] <= 4 else 2000)

# ---------- pinyin helpers ----------
SYL = set(json.loads(re.search(r'var ZHL_SYL=(\[.*?\]);', open(os.path.join(ROOT, 'apps/zhpod.html'), encoding='utf-8').read()).group(1)))
SYL |= {'r', 'ng', 'm', 'n', 'hm', 'hng', 'yo', 'lo', 'o', 'e', 'ei', 'lüe', 'nüe', 'lü', 'nü'}
def bare(s): return ''.join(ch for ch in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(ch) != 'Mn' or ch == '\u0308').replace('u\u0308', 'ü')
def split_word(w):
    """a pinyin word → its syllables (with tone marks), or None"""
    w = w.replace("'", '\x00').replace('’', '\x00')
    out = []
    for chunk in w.split('\x00'):
        b = bare(chunk)
        # index map from bare letters back to the marked text
        nf = unicodedata.normalize('NFD', chunk); pos = []; i = 0
        while i < len(nf):
            j = i + 1
            while j < len(nf) and unicodedata.category(nf[j]) == 'Mn': j += 1
            pos.append((i, j)); i = j
        memo = {}
        def go(k):
            if k == len(b): return []
            if k in memo: return memo[k]
            res = None
            for n in (6, 5, 4, 3, 2, 1):
                if k + n <= len(b) and b[k:k + n] in SYL:
                    if b[k:k + n] in ('r', 'ng', 'm', 'n') and not (k > 0 and k + n == len(b) and b[k:k + n] == 'r'): continue
                    rest = go(k + n)
                    if rest is not None: res = [(k, k + n)] + rest; break
            memo[k] = res; return res
        g = go(0)
        if g is None or len(pos) != len(b): return None
        for a, z in g: out.append(unicodedata.normalize('NFC', nf[pos[a][0]:pos[z - 1][1]]))
    return out
def syllables(py):
    out = []
    for w in re.findall(r"[A-Za-zÀ-ɏü'’\u0300-\u036f]+", unicodedata.normalize('NFC', py)):
        s = split_word(w)
        if s is None: return None
        out += s
    return out
def ctx_py(zh, i):
    """reading of character i of zh in context (pypinyin over jieba words)"""
    k = 0
    for w in jieba.cut(zh):
        if k <= i < k + len(w):
            p = pypinyin.pinyin(w, style=pypinyin.Style.TONE)
            return p[i - k][0] if len(p) == len(w) else pypinyin.pinyin(zh[i], style=pypinyin.Style.TONE)[0][0]
        k += len(w)
    return ''
def char_py_in(zh, py, i):
    """reading of character i: from the line's own pinyin when it lines up syllable by syllable, else from context"""
    han = [k for k, ch in enumerate(zh) if HAN.match(ch)]
    if re.search(r'[A-Za-z0-9０-９]', zh): return None
    s = syllables(py) if py else None
    if s and len(s) == len(han):
        r = s[han.index(i)].lower()
        if bare(r) in SYL and bare(r) not in ('r',): return r
    c = ctx_py(zh, i)
    if py and c and bare(c) not in bare(py): return None
    return c or None
def char_py_ok(zh, py, i):
    """char_py_in, but only a reading the character really has (女儿 written nǚ'ér must not give 女 = nǚé)"""
    r = char_py_in(zh, py, i)
    can = set(bare(x) for x in pypinyin.pinyin(zh[i], style=pypinyin.Style.TONE, heteronym=True)[0])
    if r and bare(r) in can: return r
    c = ctx_py(zh, i)
    return c if c and bare(c) in can else None

# ---------- English ----------
hs = open(os.path.join(ROOT, 'apps/hsk.html'), encoding='utf-8').read()
i0 = hs.index('const ND=') + 9
ND = json.JSONDecoder().raw_decode(hs[i0:])[0]
GL = {v[0]: v[2] for v in ND['V']}
LEX = J('podcast-lex.json')
def short(t, n=46):
    t = re.sub(r'\s*\((?:CL|classifier|also|pr\.|see|variant|abbr|Tw|coll|old|literary|fig)[^)]*\)', '', t or '')
    t = re.sub(r'\[[^\]]*\]', '', t)
    parts = [p.strip() for p in t.split(';') if p.strip()]
    out = ''
    for p in parts:
        if len(out) + len(p) > n and out: break
        out = (out + '; ' + p) if out else p
    return out[:n + 20]
def gloss(w):
    if w in GL: return GL[w]
    e = LEX.get(w)
    if e and e.get('r'):
        r = e['r']
        want = bare(WPY.get(w, '')).replace(' ', '')
        r = sorted(r, key=lambda x: (bare(x[0]).replace(' ', '') != want, x[0][:1].isupper()))
        return short(r[0][1])
    return ''

# ---------- parts and strokes ----------
MMH = {}
for line in open(os.path.join(HERE, '..', 'zhrad', 'src', 'mmh-dictionary.txt'), encoding='utf-8'):
    d = json.loads(line); MMH[d['character']] = d
RANK = {}
for n, line in enumerate(open(os.path.join(HERE, '..', 'zhrad', 'src', 'junda-rank.txt'), encoding='utf-8')):
    c = line.strip().split('\t')[0][:1]
    if c and c not in RANK: RANK[c] = n
BIN, TRI = set('⿰⿱⿴⿵⿶⿷⿸⿹⿺⿻'), set('⿲⿳')
def parse(ids, k=0):
    """→ (subtree string, next index)"""
    ch = ids[k]
    if ch in BIN or ch in TRI:
        n = 3 if ch in TRI else 2; s = ch; k += 1
        for _ in range(n):
            sub, k = parse(ids, k); s += sub
        return s, k
    return ch, k + 1
def top(ids):
    if not ids or ids[0] not in BIN | TRI: return None, []
    op = ids[0]; k = 1; kids = []
    for _ in range(3 if op in TRI else 2):
        sub, k = parse(ids, k); kids.append(sub)
    return op, kids
REV = {}
for c, d in MMH.items():
    ids = d.get('decomposition') or ''
    if len(ids) > 1 and '？' not in ids and (ids not in REV or RANK.get(c, 9e9) < RANK.get(REV[ids], 9e9)): REV[ids] = c
glyph = lambda sub: sub if len(sub) == 1 and sub != '？' else REV.get(sub)
# every real character by (structure, parts): a wrong choice must not make another real character
REAL = set()
for c, d in MMH.items():
    op, kids = top(d.get('decomposition') or '')
    if op: REAL.add((op, tuple(glyph(k) or k for k in kids)))
RADS = J('zhrad-data.json')['r']
FAMILY = {}
RNAME = {}
for r in RADS:
    grp = set([r['k'], r['s']] + [f[0] for f in (r.get('f') or [])])
    for g in grp: FAMILY.setdefault(g, set()).update(grp)
    RNAME.setdefault(r['k'], [r.get('nm') or '', r.get('m') or '']); RNAME.setdefault(r['s'], [r.get('nm') or '', r.get('m') or ''])
    for f in (r.get('f') or []): RNAME[f[0]] = [f[2] if len(f) > 2 else '', r.get('m') or '']
# parts that look the same once they are drawn alone in a choice tile: never offered beside each other
for grp in ('口囗', '月⺼', '日曰'):
    for g in grp: FAMILY.setdefault(g, set()).update(grp)
SH = {}
def strokes(c):
    i = ord(c) % 128
    if i not in SH: SH[i] = J('zhrad/g/%d.json' % i)
    g = SH[i].get(c)
    return g[0] if g else None

# ---------- sentences from the bundle ----------
CORP = []
# the sample-paper listenings (播客 078 …) give good sentences of the right level; their announcements and questions are left out
EXAM = re.compile(r'^(第.+(部分|题)|现在开始|每题听|听.{1,6}，选择|例如|听力考试|请大家注意|大家好！欢迎参加|HSK)|说话人|男的|女的|可以知道|下列哪项')
def add(zh, py, en, src):
    zh = (zh or '').strip()
    if zh and en and not EXAM.search(zh): CORP.append((zh, py or '', en, src))
for f, name in (('listening-data.json', '听力'), ('listening2-data.json', '听力 2'), ('story-data.json', '神秘的电话'), ('alien-data.json', '外星人在上海'),
                ('fog-data.json', '雾中信'), ('podcast-data.json', '播客')):
    for pid, p in J(f)['p'].items():
        for b in p.get('blocks', []):
            for l in b.get('lines', []):
                if len(l) >= 5 and isinstance(l[2], str): add(l[2], l[3], l[4], name + ' ' + pid)
for st in J('zhsent-more.json')['sets']:
    for l in st[5]: add(l[2], l[3], l[4], '句子')
def pieces(zh, py, en, src):
    """whole short lines only: a clause cut out of a longer line would not fit its translation"""
    n = len(HAN.findall(zh))
    zh = zh.rstrip('，、；： ')
    if 4 <= n <= 20 and not re.search(r'[A-Za-z0-9０-９…—“”"《》（）()]', zh): yield zh
SEEN = set(); CAND = []
for zh, py, en, src in CORP:
    for s in pieces(zh, py, en, src):
        if s in SEEN: continue
        SEEN.add(s)
        toks = [t for t in jieba.cut(s) if HAN.search(t)]
        lv = []
        for t in toks:
            l = WLV.get(t)
            if l is None: l = max((RC.get(ch, 9) for ch in t), default=9) + (0 if len(t) == 1 else 1)
            lv.append(l)
        CAND.append((s, py, en, src, lv, toks))
def pick_sentences(c, cap, own, main):
    out = []
    for s, py, en, src, lv, toks in CAND:
        if c not in s or s.count(c) > 1: continue
        over = [l for l in lv if l > cap]
        if len(over) > 1 or (over and max(over) > cap + 1): continue
        # the character must sit in a word of the official list (not in a name such as 白月 or 小张)
        tk = [t for t in toks if c in t][0]
        if WLV.get(tk, 9) > cap + 1:
            if not all(WLV.get(ch, 9) <= cap + 1 for ch in tk): continue
            if any(c in w.word and w.flag[:2] in ('nr', 'ns', 'nz') for w in posseg.cut(s)): continue
        if c == '儿' and tk not in ('儿子', '女儿', '儿童'): continue      # 这儿, 一会儿: the 儿 is only an r at the end of the syllable
        i = s.index(c)
        r = char_py_ok(s, py, i)
        if not r: continue
        n = len(HAN.findall(s))
        ends = len(re.findall(r'[。？！]', s))
        score = (len(over) * 3 + abs(n - 9) * .25 + (0 if any(w in s for w in own) else 1) + (0 if s[-1] in '。？！' else 2.5)
                 + (1.5 if ends > 1 else 0) + (0 if bare(r) == bare(main.split(' ')[0]) else .8))
        out.append((score, [s[:i], s[i + 1:], r, py, en, src]))
    out.sort(key=lambda x: x[0])
    res, pre, srcs = [], set(), set()
    for rnd in (0, 1):
        for sc, x in out:
            key = (x[0][-2:], x[1][:2])
            if key in pre or x in res or (rnd == 0 and x[5] in srcs): continue
            pre.add(key); srcs.add(x[5]); res.append(x)
            if len(res) >= 4: break
        if len(res) >= 4: break
    return res

# hand-written and official lines: "字 | sentence with the character once | English | source"
HAND = collections.defaultdict(list)
hp = os.path.join(HERE, 'sentences.txt')
if os.path.exists(hp):
    for n, line in enumerate(open(hp, encoding='utf-8'), 1):
        line = line.strip()
        if not line or line.startswith('#'): continue
        c, s, en, src = [x.strip() for x in line.split('|')] if line.count('|') == 3 else (line.split('|') + [''])[:4]
        c, s, en, src = c.strip(), s.strip(), en.strip(), src.strip()
        rd = None
        m = re.search(r'\{([^}]+)\}', s)                # 我{de}车 : reading given by hand
        if m: rd = m.group(1); s = s.replace(m.group(0), '')
        assert s.count(c) == 1, 'sentences.txt line %d: %s must be in the sentence once' % (n, c)
        i = s.index(c)
        py = ' '.join(x[0] for x in pypinyin.pinyin(s, style=pypinyin.Style.TONE))
        HAND[c].append([s[:i], s[i + 1:], rd or ctx_py(s, i), '', en, src or '写字'])

# ---------- where a part sits in the drawing (for the dashed box and the choice tiles) ----------
def path_box(d):
    xs, ys = [], []; x = y = 0.0
    for cmd, args in re.findall(r'([MqlczZ])([^MqlczZ]*)', d):
        n = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', args)]
        if cmd == 'M': x, y = n[0], n[1]; xs.append(x); ys.append(y)
        else:
            k = {'q': 4, 'l': 2, 'c': 6}.get(cmd)
            if not k: continue
            for j in range(0, len(n) - k + 1, k):
                seg = n[j:j + k]
                for a in range(0, k, 2): xs.append(x + seg[a]); ys.append(y + seg[a + 1])
                x += seg[-2]; y += seg[-1]
    return min(xs), min(ys), max(xs), max(ys)
def part_boxes(st, idx, n):
    out = []
    for k in range(n):
        bs = [path_box(d) for d, i in zip(st, idx) if i == k]
        x0, y0, x1, y1 = min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)
        out.append([round(x0), round(450 - y1), round(x1 - x0), round(y1 - y0)])      # as drawn: y grows downwards
    return out

# ---------- wrong choices for "write the character": same sound first, then look-alikes, then others of the level ----------
import random
RCL = [c for c in RC if RC[c] <= 4]
CPY = {c: bare(pypinyin.pinyin(c, style=pypinyin.Style.TONE)[0][0]) for c in RCL}
KIDS = {}
for c in RCL:
    op, kids = top((MMH.get(c) or {}).get('decomposition') or '')
    KIDS[c] = set(g for g in (glyph(k) for k in kids) if g and len((strokes(g) or [0, 0])) > 1)
# characters that sound alike and fit the same sentences: either is accepted when typed, and they are not offered as wrong choices
SAME = {'他': '她它', '她': '他它', '它': '他她'}
def distract(c, lv, reads):
    rnd = random.Random(ord(c)); cap = 3 if lv == 2 else 4
    cand = [x for x in RCL if x != c and RC[x] <= cap]
    snd = [x for x in cand if CPY[x] in reads]; rnd.shuffle(snd)
    look = [x for x in cand if x not in snd and KIDS.get(c) and KIDS[x] & KIDS[c]]; rnd.shuffle(look)
    rest = [x for x in cand if x not in snd and x not in look and RC[x] <= max(2, lv)]; rnd.shuffle(rest)
    return ''.join(x for x in (snd[:5] + look[:4] + rest) if x not in SAME.get(c, ''))[:9]

def tone_marked(p): return bare(p) != p or p in ('de', 'le', 'ma', 'ne', 'ba', 'zi', 'me', 'men', 'ge', 'zhe', 'guo')

# ---------- build ----------
chars, comps, CSRC = [], collections.Counter(), {}
for c, lv in WRITE:
    d = MMH.get(c) or {}
    ids = d.get('decomposition') or ''
    op, kids = top(ids)
    st = strokes(c) or []
    mt = d.get('matches') or []
    parts = []
    if op and st and len(mt) == len(st) and all(m for m in mt):
        idx = [m[0] for m in mt]
        for k, sub in enumerate(kids):
            g = glyph(sub)
            n = idx.count(k)
            parts.append([g or '', n])
        if any(p[1] == 0 for p in parts) or sum(p[1] for p in parts) != len(st) or op == '⿻': parts = []; idx = []
        for p in parts:
            if p[1] < 2: p[0] = ''                      # a single stroke is not asked for
        if parts and not any(p[0] for p in parts): parts = []; idx = []
    else: idx = []
    cap = 2 if lv == 2 else 3
    words = sorted([w for w in WLV if c in w and WLV[w] <= cap and len(w) <= 4], key=lambda w: (len(w) != 2, WLV[w], len(w), w))
    two = [w for w in words if len(w) == 2 and w.count(c) == 1]
    wl = []
    for w in (two[:5] or words[:3]):
        sy = split_word(WPY[w].replace(' ', '').replace('//', '').replace('-', '')) if WPY.get(w) else None
        wl.append([w, WPY.get(w, ''), gloss(w), WLV[w], (sy[w.index(c)] if sy and len(sy) == len(w) else '')])
    rd = WPY.get(c) or (wl[0][4] if wl and wl[0][4] else '') or ' / '.join(d.get('pinyin') or [])
    en = gloss(c) if c in WLV else ''
    if not en: en = short(d.get('definition') or '', 40)
    sents = HAND.get(c, [])
    for extra in (0, 1, 2):                             # other words within the level first, then one and two levels above
        if len(sents) >= 3: break
        for x in pick_sentences(c, cap + extra, [w[0] for w in wl], rd):
            if not any(x[0] == y[0] and x[1] == y[1] for y in sents): sents.append(x)
    # the reading shown for the character: the one its sentences and words use most (重 zhòng before chóng)
    seen = collections.Counter([x[2].lower() for x in sents[:5]] + [w[4].lower() for w in wl if w[4]])
    if seen and tone_marked(seen.most_common(1)[0][0]): rd = seen.most_common(1)[0][0]
    e = {'c': c, 'lv': lv, 'py': rd, 'en': en, 'w': wl, 's': sents[:5]}
    if st: e['st'] = st
    if c in SAME: e['eq'] = SAME[c]
    e['d'] = distract(c, lv, set([bare(x) for x in re.findall(r"[a-zü\u00e0-\u01dc]+", rd.lower())] + [bare(x[2]) for x in sents] + [bare(w[4]) for w in wl if w[4]]))
    if parts:
        e['op'] = op; e['parts'] = parts; e['m'] = ''.join(str(i) for i in idx); e['bb'] = part_boxes(st, idx, len(parts))
        for k, (g, n) in enumerate(parts):
            if g: comps[g] += 1; CSRC.setdefault(g, [c, k])
    chars.append(e)

# choices: every component that is asked for, with what must not be offered beside it
pool = sorted(comps)
for e in chars:
    if 'parts' not in e: continue
    kids = [p[0] for p in e['parts']]; bad = {}
    for k, g in enumerate(kids):
        if not g: continue
        no = set(FAMILY.get(g, [g]))
        for x in pool:
            trial = tuple(x if j == k else (kids[j] or '?') for j in range(len(kids)))
            if (e['op'], trial) in REAL: no.add(x)
        no.discard(g); bad[str(k)] = ''.join(sorted(no & set(pool)))
    e['bad'] = bad
data = {'v': 1, 'src': OFF['src'] + ' · Make Me a Hanzi (LGPL 3.0 / Arphic Public License)',
        'chars': chars, 'comp': {g: (RNAME.get(g) or ['', short((MMH.get(g) or {}).get('definition') or '', 30)]) + CSRC[g] for g in pool}}
json.dump(data, open(os.path.join(ROOT, 'zhzi-data.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
nc = sum(1 for e in chars if e.get('parts') and any(p[0] for p in e['parts']))
print('zhzi-data.json: %d characters (%d + %d), %d with a component question, %d components, %d sentences, %d KB' % (
    len(chars), sum(1 for e in chars if e['lv'] == 2), sum(1 for e in chars if e['lv'] == 3), nc, len(pool),
    sum(len(e['s']) for e in chars), os.path.getsize(os.path.join(ROOT, 'zhzi-data.json')) // 1024))
no_s = [e['c'] for e in chars if not e['s']]
if no_s: print('no sentence yet (%d):' % len(no_s), ''.join(no_s))
if '--report' in sys.argv:
    print('no parts:', ''.join(e['c'] for e in chars if not e.get('parts')))
    print('no strokes:', ''.join(e['c'] for e in chars if not e.get('st')))
    print('no English:', ''.join(e['c'] for e in chars if not e['en']), '| words without English:', ' '.join(w[0] for e in chars for w in e['w'] if not w[2]))
    print('components:', ' '.join('%s%d' % (g, n) for g, n in comps.most_common()))
