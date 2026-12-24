#!/usr/bin/env python3
"""HSK sample papers: the listening tests as recordings in 中文 → 播客 (group "HSK 样卷 · Sample papers").

  python3 tools/hsk3/listen/build.py            (needs: pip install jieba pypinyin numpy; then tools/listen_index.py and tools/release.py)

For each paper there are two files here:
  HSK_n_listening.txt   the machine transcript of the official audio, one line per speech segment: [mm:ss.ss +length] text
  hskN.txt              the same text proofread against the printed paper and the answer key, with English and the printed choices:
      = id | level | Chinese title | English title
      ## 中文 · English            a new part of the transcript
      > text | English            an announcement (English may be left out for the standard announcements)
      x2 / x1                     from here on every item is played twice / once
      eg                          the example item of a part
      #7                          item 7: the number is spoken, then its lines
      text | English              a spoken line of the item
      ? text | English            the spoken question (or, in level 1 part 2, the question to reply to)
      A text * | English          a printed choice; * marks the answer of the key
      ?? text | English           a question that is only printed, not spoken (level 6 part 1)
      W answer | English          the key's answer to a question that is answered in writing (levels 7–9)
      S 3 〇 text | English | why  a printed sentence to judge: √ agrees, × does not, 〇 not mentioned (levels 7–9 part 1)
      { … }                       a passage with its questions, repeated as a whole when items are played twice
The script puts the times of the machine transcript onto the proofread lines (the two texts are lined up character by character),
adds pinyin and the word cut for the tap-a-word cards, takes each paper's words of its own level and above as its word list
(by hsk-official.json), and turns the printed choices into the Questions of the recording. Items that need the paper's pictures
have no question. It then writes the episodes into podcast-data.json / podcast-lex.json and lists them in apps/zhpod.html.
Only new episodes are written: one that is already in podcast-data.json is left exactly as it is, unless its id is given
(python3 tools/hsk3/listen/build.py 080) or --all is passed. Every other 播客 episode is never touched."""
import json, os, re, sys, unicodedata
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'zhv'))
import jieba, pinyin_gen as PG
from pypinyin import pinyin, Style
jieba.setLogLevel(60)
J = lambda f: json.load(open(os.path.join(ROOT, f), encoding='utf-8'))
HAN = re.compile(r'[\u4e00-\u9fff]')

# ---------- official levels, English ----------
OFF = J('hsk-official.json'); WLV = {}
for l, block in OFF['w'].items():
    for row in block.split('\n'):
        w = row.split('|')[0]; WLV[w] = min(WLV.get(w, 9), int(l))
for w, l in WLV.items(): jieba.add_word(w, 100000 if l <= 4 else 3000)
for w in ['说话人', '不知道', '样卷', '第一部分', '第二部分', '第三部分', '第四部分', '东北虎', '甜水面', '视力日', '周末夫妻', '上门取件', '快递员']: jieba.add_word(w, 200000)
hs = open(os.path.join(ROOT, 'apps/hsk.html'), encoding='utf-8').read()
GL = {v[0]: v[2] for v in json.JSONDecoder().raw_decode(hs[hs.index('const ND=') + 9:])[0]['V']}
LEX = J('podcast-lex.json')
GLOSS = {}; NAMES = set(); SPLIT = {}; NOVOCAB = set()
gp = os.path.join(HERE, 'glosses.txt')                  # word | pinyin | English : words the two dictionaries do not have, or have badly
if os.path.exists(gp):
    for line in open(gp, encoding='utf-8'):
        if line.strip() and not line.startswith('#'):
            if line.startswith('/ '): a, b = line[2:].split('='); SPLIT[a.strip()] = b.split(); continue
            if line.startswith('- '): NOVOCAB.add(line[2:].strip()); continue
            w, py, en = [x.strip() for x in line.split('|')]
            if w.startswith('@'): w = w[1:]; NAMES.add(w)
            GLOSS[w] = (py, en); jieba.add_word(w, 300000)
# CC-CEDICT, for the words the bundle's own dictionaries do not have yet (pip install pinyin brings the file along)
CED = {}
try:
    import gzip, pinyin as _pk
    for line in gzip.open(os.path.join(os.path.dirname(_pk.__file__), 'cedict.txt.gz'), 'rt', encoding='utf-8'):
        m = re.match(r'^(\S+) (\S+) \[(.*?)\] /(.+)/', line)
        if not m: continue
        g = [x for x in m.group(4).split('/') if x and not x.startswith(('CL:', 'variant of', 'old variant', 'see ', 'surname '))]
        g = [re.sub(r'\S+\|(\S+?)\[[^\]]*\]', r'\1', re.sub(r'\[[A-Za-z0-9: ]+\]', '', x)).strip() for x in g]
        if g: CED.setdefault(m.group(2), []).extend(g[:3])
except Exception as e:
    print('CC-CEDICT not found (pip install pinyin): new words will need tools/hsk3/listen/glosses.txt')
def ced(w):
    g = CED.get(w)
    if not g: return ''
    out = ''
    for x in g[:3]:
        if len(out) + len(x) > 70 and out: break
        out = (out + '; ' + x) if out else x
    return out
# the pinyin keeps official words and our own words whole (通过 tōngguò, 当地 dāngdì)
PG.KEEP |= set(w for w in WLV if len(w) > 1 and w not in SPLIT) | set(w for w in GLOSS if ' ' not in GLOSS[w][0])
def cut(zh):
    """the words of a line: jieba without guessing, then the cuts of glosses.txt"""
    out = []
    for w in jieba.cut(zh, HMM=False): out += SPLIT.get(w, [w])
    return out
def bare(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn').replace(' ', '')
def short(t, n=44):
    t = re.sub(r'\s*\((?:CL|classifier|also|pr\.|see|variant|abbr|Tw|coll|old|literary|fig|bound form)[^)]*\)', '', t or ''); t = re.sub(r'\[[^\]]*\]', '', t)
    t = re.sub(r';?\s*CL:[^;]*', '', t)
    out = ''
    for p in [p.strip() for p in t.split(';') if p.strip()]:
        if len(out) + len(p) > n and out: break
        out = (out + '; ' + p) if out else p
    return out
def word_py(w): return ''.join(x[0] for x in pinyin(w, style=Style.TONE))
def gloss(w):
    if w in GLOSS: return GLOSS[w]
    py = PG.sentence(w).rstrip('.').lower() if len(w) > 1 else word_py(w)
    py = py.replace(' ', '')
    if w in GL: return py, GL[w]
    e = LEX.get(w)
    if e and e.get('r'):
        r = [x for x in e['r'] if not re.match(r'(old )?variant of|surname |see |abbr\. for', x[1])] or e['r']
        r = sorted(r, key=lambda x: (bare(x[0]) != bare(py), x[0][:1].isupper(), bool(re.search(r'District|County|Prefecture|Township|Nahiyisi|\bCity\b', x[1]))))
        return r[0][0].replace(' ', '') if bare(r[0][0]) == bare(py) else py, short(r[0][1])
    return py, ced(w)

# ---------- standard announcements ----------
NUM = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}
def cn2n(s):
    if s.isdigit(): return int(s)
    if '十' in s:
        a, b = s.split('十'); return (NUM.get(a, 1) if a else 1) * 10 + (NUM.get(b, 0) if b else 0)
    return NUM.get(s, 0)
ORD = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven'}
def auto_en(zh):
    m = re.match(r'大家好！欢迎参加HSK(.+?)级考试。', zh)
    if m: return 'Hello everyone! Welcome to the HSK Level %s test.' % {'一': '1', '二': '2', '三': '3', '四': '4', '五': '5', '六': '6', '七到九': '7–9'}.get(m.group(1), m.group(1))
    m = re.match(r'HSK(.+?)级听力考试分(.)部分，共(.+)题。', zh)
    if m: return 'The listening test has %s parts, %d questions in all.' % (ORD.get(cn2n(m.group(2)) or {'两': 2}.get(m.group(2), 0), m.group(2)), cn2n(m.group(3)))
    m = re.match(r'第(.)部分$', zh)
    if m: return 'Part %d' % cn2n(m.group(1))
    m = re.match(r'第(.+?)到(.+?)题是根据下面一段话。', zh)
    if m: return 'Questions %d to %d are based on the following passage.' % (cn2n(m.group(1)), cn2n(m.group(2)))
    m = re.match(r'第(.+?)到(.+?)题。', zh)
    if m: return 'Questions %d to %d.' % (cn2n(m.group(1)), cn2n(m.group(2)))
    m = re.match(r'现在开始第(.+?)到(.+?)题。', zh)
    if m: return 'Questions %d to %d begin now.' % (cn2n(m.group(1)), cn2n(m.group(2)))
    m = re.match(r'现在开始第(.+?)题。', zh)
    if m: return 'Question %d begins now.' % cn2n(m.group(1))
    return {'请大家注意，听力考试现在开始。': 'Attention please: the listening test begins now.', '每题听两次。': 'Each item is played twice.',
            '每题听一次。': 'Each item is played once.', '例如：': 'For example:', '听力考试现在结束。': 'The listening test is now over.'}.get(zh, '')

# ---------- the proofread script → the lines as they are heard ----------
def parse(path):
    meta = None; blocks = []; items = {}; out = []            # out: spoken lines in order
    twice = False; grp = None; brace = False; cur = None; egn = 0; gid = 0; tfs = []
    def emit(d): d['b'] = len(blocks) - 1; out.append(d)
    def flush():
        nonlocal grp, brace
        if grp is None: return
        for rnd in (0, 1) if twice else (0,):
            for d in grp:
                e = dict(d); e['first'] = rnd == 0; emit(e)
        grp = None; brace = False
    for n, raw in enumerate(open(path, encoding='utf-8'), 1):
        s = raw.strip()
        if not s: continue
        if s.startswith('= '):
            a = [x.strip() for x in s[2:].split('|')]; meta = {'id': a[0], 'level': a[1], 'zh': a[2], 'title': a[3]}; continue
        if s.startswith('## '):
            flush(); cur = None; blocks.append(s[3:].strip()); continue
        if s in ('x2', 'x1'): flush(); twice = s == 'x2'; continue
        if s == '{': flush(); grp = []; brace = True; gid += 1; continue
        if s == '}': flush(); cur = None; continue
        if s == 'eg':
            flush(); egn += 1; cur = 'eg%d' % egn; items[cur] = {'lines': [], 'opts': [], 'eg': 1}; grp = []; continue
        if s.startswith('#'):
            k = s[1:].strip()
            if not brace:
                flush(); emit({'zh': k + '.', 'en': '', 'kind': 'num', 'item': k, 'first': True}); grp = []
            else: grp.append({'zh': k + '.', 'en': '', 'kind': 'num', 'item': k})
            cur = k; items[cur] = {'lines': [], 'opts': []}
            if brace: items[cur]['passage'] = 1; items[cur]['g'] = gid
            continue
        if s.startswith('> '):
            flush(); cur = None; a = [x.strip() for x in s[2:].split('|')]
            en = a[1] if len(a) > 1 else auto_en(a[0]); assert en, '%s:%d no English for %s' % (path, n, a[0])
            emit({'zh': a[0], 'en': en, 'kind': 'say', 'item': None, 'first': True}); continue
        m = re.match(r'^S (\d+) ([√×〇]) (.+)$', s)
        if m:
            a = [x.strip() for x in m.group(3).split('|')]
            tfs.append({'n': m.group(1), 'a': {'√': 'T', '×': 'F', '〇': 'NM'}[m.group(2)], 'zh': a[0], 'en': a[1], 'why': a[2] if len(a) > 2 else '', 'g': gid}); continue
        if s.startswith('?? ') and cur:
            items[cur]['q'] = [x.strip() for x in s[3:].split('|')]; continue
        if s.startswith('W ') and cur and '|' in s:
            items[cur]['w'] = [x.strip() for x in s[2:].split('|')]; continue
        m = re.match(r'^([A-D]) (.+)$', s)
        if m and cur and '|' in s:
            a = [x.strip() for x in m.group(2).split('|')]; ok = a[0].endswith('*'); t = a[0].rstrip('*').strip()
            items[cur]['opts'].append([t, a[1], ok]); continue
        q = s.startswith('? ')
        a = [x.strip() for x in (s[2:] if q else s).split('|')]
        assert len(a) == 2 and a[1], '%s:%d needs "text | English": %s' % (path, n, s)
        d = {'zh': a[0], 'en': a[1], 'kind': 'q' if q else 'line', 'item': cur}
        if brace: d['g'] = gid
        if grp is None: grp = []
        grp.append(d)
        if cur:
            if q: items[cur]['q'] = a
            else: items[cur]['lines'].append(a[0])
    flush()
    return meta, blocks, items, out, tfs

# ---------- times: line the proofread text up with the machine transcript, character by character ----------
DIG = dict(zip('0123456789', '〇一二三四五六七八九'))
def norm(s): return [DIG.get(c, c) for c in s if HAN.match(c) or c.isalnum()]
def read_asr(path):
    segs = []
    for line in open(path, encoding='utf-8'):
        m = re.match(r'\[(\d+):(\d+\.\d+) \+([\d.]+)\] (.*)', line.strip())
        if m: segs.append((int(m.group(1)) * 60 + float(m.group(2)), float(m.group(3)), m.group(4)))
    return segs
def align(lines, segs):
    A, At = [], []; marks = []                       # machine text: characters with (start, end); spoken item numbers apart
    for s, d, t in segs:
        c = norm(t)
        if re.fullmatch(r'[0-9一二三四五六七八九十]{1,3}[。.]?', t.strip()): marks.append(s); continue
        for k, ch in enumerate(c): A.append(ch); At.append((s + d * k / len(c), s + d * (k + 1) / len(c)))
    B, Bi = [], []
    for i, l in enumerate(lines):
        if l['kind'] == 'num': continue
        for ch in norm(l['zh']): B.append(ch); Bi.append(i)
    n, m = len(B), len(A); ca = np.array([ord(c) for c in A]); H = np.zeros(m + 1, dtype=np.int32); H[:] = -np.arange(m + 1)
    D = np.zeros((n + 1, m + 1), dtype=np.int8); ar = np.arange(m + 1)
    for i in range(1, n + 1):
        sc = np.where(ca == ord(B[i - 1]), 2, -1)
        diag = H[:-1] + sc; up = H[1:] - 1
        tmp = np.empty(m + 1, dtype=np.int32); tmp[0] = -i; tmp[1:] = np.maximum(diag, up)
        D[i, 1:] = np.where(diag >= up, 0, 1)                           # 0 diagonal, 1 up
        run = np.maximum.accumulate(tmp + ar) - ar                      # best when coming from the left (gap in the proofread text)
        left = run > tmp; D[i][left] = 2; H = run
    i, j = n, m; t0 = {}; t1 = {}; hit = {}
    while i > 0 and j > 0:
        d = D[i, j]
        if d == 0:
            if B[i - 1] == A[j - 1]:
                k = Bi[i - 1]; t0[k] = At[j - 1][0]; t1.setdefault(k, At[j - 1][1]); hit[k] = hit.get(k, 0) + 1
            i -= 1; j -= 1
        elif d == 1: i -= 1
        else: j -= 1
    weak = []
    for k, l in enumerate(lines):
        if l['kind'] == 'num': continue
        c = len(norm(l['zh']))
        if hit.get(k, 0) >= max(1, 0.34 * c): l['s'], l['e'] = t0[k], max(t1[k], t0[k] + 0.3)
        else: weak.append(k)
    # lines the machine transcript does not have: between their neighbours
    idx = [k for k, l in enumerate(lines) if l['kind'] != 'num']
    for k in weak:
        p = max([x for x in idx if x < k and 's' in lines[x]], default=None); q = min([x for x in idx if x > k and 's' in lines[x]], default=None)
        a = lines[p]['e'] + 0.15 if p is not None else 0.0; b = lines[q]['s'] - 0.15 if q is not None else a + 3
        lines[k]['s'] = a; lines[k]['e'] = max(a + 0.3, min(b, a + 0.28 * len(norm(lines[k]['zh'])) + 0.5)); lines[k]['weak'] = 1
    # no overlaps, never backwards
    last = 0.0
    for k in idx:
        l = lines[k]
        if l['s'] < last: l['s'] = last
        if l['e'] < l['s'] + 0.3: l['e'] = l['s'] + 0.3
        last = l['e']
    # the spoken item numbers
    for k, l in enumerate(lines):
        if l['kind'] != 'num': continue
        p = max([x for x in idx if x < k], default=None); q = min([x for x in idx if x > k], default=None)
        lo = lines[p]['e'] if p is not None else 0.0; hi = lines[q]['s'] if q is not None else lo + 3
        cand = [t for t in marks if lo - 0.3 <= t <= hi]
        s = cand[-1] if cand else max(lo + 0.1, hi - 1.8)
        l['s'] = max(s, lo); l['e'] = max(l['s'] + 0.3, min(l['s'] + 1.0, hi - 0.05))
    # an item number that falls behind its first line (a missing mark) goes just before it
    seq = sorted(range(len(lines)), key=lambda k: k)
    for a, b in zip(seq, seq[1:]):
        if lines[b]['s'] < lines[a]['e'] - 1e-6 and lines[a]['kind'] == 'num':
            lines[a]['e'] = lines[b]['s']; lines[a]['s'] = min(lines[a]['s'], lines[a]['e'] - 0.3)
    return weak

# ---------- pinyin, words ----------
TONES = {'a': '[aāáǎà]', 'e': '[eēéěè]', 'i': '[iīíǐì]', 'o': '[oōóǒò]', 'u': '[uūúǔùüǖǘǚǜ]', 'ü': '[üǖǘǚǜ]'}
def py_line(zh):
    if re.fullmatch(r'\d+\.', zh): return ''
    # 第二十九到三十题: the numbers as one word each
    nums = []
    def hold(m): nums.append(''.join(x[0] for x in pinyin(m.group(0), style=Style.TONE))); return 'QZ%dZQ' % (len(nums) - 1)
    z2 = re.sub(r'(?<=第)[一二三四五六七八九十]+(?=[到题部])|(?<=到)[一二三四五六七八九十]+(?=题)', hold, zh)
    p = PG.sentence(z2)
    p = re.sub(r'\s*[Qq][Zz](\d+)[Zz][Qq]\s*', lambda m: ' ' + nums[int(m.group(1))] + ' ', p).replace('  ', ' ')
    p = re.sub(r'\bdì (\S+) bùfèn', r'dì \1 bùfèn', p)
    p = re.sub(r'([.!?:]["»]?\s+)([a-zà-ǜü])', lambda m: m.group(1) + m.group(2).upper(), p)
    p = p.replace('«', '“').replace('»', '”').replace('Hsk', 'HSK').replace('bùzhī dào', 'bù zhīdào').replace('Bùzhī dào', 'Bù zhīdào')
    p = re.sub(r'\s*〇\s*', ' líng ', p).replace('  ', ' ').strip()
    p = re.sub(r'(HSK|hsk) yì jí', r'\1 yī jí', p)
    for w in GLOSS:                                      # names and phrases as they are written in glosses.txt
        if w in zh and (w in NAMES or ' ' in GLOSS[w][0]):
            want = GLOSS[w][0]
            pat = re.compile(r'\s*'.join(TONES.get(c, re.escape(c)) for c in bare(want).replace("'", '')), re.I)
            p = pat.sub(want, p)
    return p[:1].upper() + p[1:]
def fnum(x):
    x = round(float(x), 2); s = ('%.2f' % x).rstrip('0').rstrip('.'); return s or '0'
def toks(l):
    out = []; zh = l['zh']; s, e = l['s'], l['e']; n = max(1, sum(1 for c in zh if HAN.match(c) or c.isalnum())); k = 0
    for w in cut(zh):
        if not w.strip(): continue
        if HAN.search(w) or re.search(r'[A-Za-z0-9]', w):
            out.append([w, round(s + (e - s) * k / n, 2)]); k += sum(1 for c in w if HAN.match(c) or c.isalnum())
        else: out.append([w, None])
    return out

def build(script):
    meta, heads, items, lines, tfs = parse(os.path.join(HERE, script))
    lv = meta['level']; asr = os.path.join(HERE, 'HSK_%s_listening.txt' % lv)
    weak = align(lines, read_asr(asr))
    L = int(lv[0])
    blocks = [{'label': str(i + 1), 'lines': [], 'h': h} for i, h in enumerate(heads)]; T = {}; pos = {}; lexneed = set()
    for k, l in enumerate(lines):
        s, e = float(fnum(l['s'])), float(fnum(l['e']))
        s = int(s) if s == int(s) else s; e = int(e) if e == int(e) else e
        row = [s, e, l['zh'], py_line(l['zh']), l['en']]; b = blocks[l['b']]; b['lines'].append(row)
        l['at'] = [l['b'], len(b['lines']) - 1]
        tk = toks(l); T['%s|%s|%s' % (fnum(l['s']), fnum(l['e']), l['zh'])] = tk
        for w, t in tk:
            if t is not None and HAN.search(w): lexneed.add(w)
        if l.get('first') and l['item'] and l['kind'] in ('line', 'q') and l['item'] not in pos: pos[l['item']] = l['at']
        if l.get('first') and l['kind'] == 'q': pos['q' + l['item']] = l['at']
        if l.get('first') and l.get('g') and ('g', l['g']) not in pos: pos[('g', l['g'])] = l['at']
    # questions from the printed choices
    mc = []; opn = []
    tf = [{'q': [None, None, t['zh'], py_line(t['zh']), '%s (item %s)' % (t['en'], t['n'])], 'a': t['a'], 'why': t['why'], 'at': pos.get(('g', t['g'])) or [0, 0]} for t in tfs]
    for k, it in items.items():
        if it.get('w') and 'q' in it:
            opn.append({'q': [None, None, it['q'][0], py_line(it['q'][0]), '%s (item %s)' % (it['q'][1], k)], 'ans': [it['w'][0], py_line(it['w'][0]).rstrip('.'), it['w'][1]],
                        'at': pos.get(('g', it.get('g'))) or pos.get('q' + k) or [0, 0]})
            continue
        if it.get('eg') or not it['opts'] or 'q' not in it: continue
        ans = [i for i, o in enumerate(it['opts']) if o[2]]; assert len(ans) == 1, (script, k, 'one answer needed')
        why = ''.join(it['lines']); why = why if 0 < len(why) <= 64 else ''
        mc.append({'q': [None, None, it['q'][0], py_line(it['q'][0]), '%s (item %s)' % (it['q'][1], k)],
                   'o': [[None, None, o[0], '' if re.fullmatch(r'[\d:年]+', o[0]) and not HAN.search(o[0].replace('年', '')) else py_line(o[0]).rstrip('.'), o[1]] for o in it['opts']],
                   'a': ans[0], 'why': why, 'at': pos.get(('g', it.get('g'))) or pos.get(k) or pos.get('q' + k) or [0, 0]})
    # word list: the paper's own level and above, in the order heard (announcements left out)
    vocab = []; seen = set(); gaps = []
    for l in lines:
        if l['kind'] not in ('line', 'q') or not l.get('first'): continue
        for w in cut(l['zh']):
            if not HAN.search(w) or w in seen: continue
            seen.add(w); wl = WLV.get(w)
            if w in NAMES or w in NOVOCAB or (wl is None and w not in GLOSS): continue
            if wl is not None and wl < max(L, 2 if L > 1 else 1): continue
            py, en = gloss(w)
            if not en: continue
            vocab.append([w, py, en, l['b']])
            if l['kind'] == 'line' and len(l['zh']) >= 6 and (wl or 9) >= L and len(w) >= 2:
                i = l['zh'].index(w); gaps.append([l['zh'][:i], w, l['zh'][i + len(w):], bare(py), l['b']])
    vocab = vocab[:260]
    if len(gaps) > 20: gaps = [gaps[round(i * (len(gaps) - 1) / 19)] for i in range(20)]       # spread over the whole paper
    nq = len(mc) + len(opn) + len(tf); np_ = sum(1 for k, it in items.items() if not it.get('eg') and not it['opts'] and not it.get('w'))
    note = ('The listening test of the official HSK %s sample paper (new HSK, 2025), with every announcement, as it is played in the exam%s. '
            'The questions under Questions are the printed choices of the paper with the answers of the official key%s%s. '
            'The text is a machine transcript checked against the printed paper and the answer key, not against the ear, so a name or a small word may differ from what is said; '
            'who speaks is not marked. Times follow the machine transcript.') % (
        {'1': 'Level 1', '2': 'Level 2', '3': 'Level 3', '4': 'Level 4', '5': 'Level 5', '6': 'Level 6', '7-9': 'Levels 7–9'}[lv],
        '; every item is heard twice' if any(l.get('first') is False for l in lines) else '; every item is heard once',
        ' (%d of the %d items; the other %d ask you to choose a picture, which is only in the paper)' % (nq, nq + np_, np_) if np_ else '',
        '; the sentences to judge (true, false, not mentioned) and the questions answered in writing are there too' if tf or opn else '')
    ep = {'id': meta['id'], 'zh': meta['zh'], 'title': meta['title'], 'sub': 'HSK 样卷 · official sample paper · listening test · HSK %s' % lv.replace('-', '–'),
          'kind': 'full', 'transcriptNote': note, 'blocks': blocks, 'vocab': vocab, 'gaps': gaps, 'quiz': {'tf': tf, 'mc': mc, 'open': opn}}
    return meta, ep, T, lexneed, weak, lines

# ---------- write ----------
scripts = sorted(f for f in os.listdir(HERE) if re.fullmatch(r'hsk[\d-]+\.txt', f))
DATA = J('podcast-data.json'); new = []; report = []
ONLY = [a for a in sys.argv[1:] if not a.startswith('-')]      # ids to build again, e.g. 080; --all builds every one
for sc in scripts:
    head = open(os.path.join(HERE, sc), encoding='utf-8').readline()[2:].split('|')
    mid = head[0].strip()
    if mid in DATA['p'] and '--all' not in sys.argv and mid not in ONLY:        # an episode that is already there stays exactly as it is
        new.append({'id': mid, 'level': head[1].strip(), 'zh': head[2].strip(), 'title': head[3].strip()}); print(mid, ' kept as it is'); continue
    meta, ep, T, lexneed, weak, lines = build(sc)
    DATA['p'][meta['id']] = ep; DATA['t'][meta['id']] = T; new.append(meta)
    for w in sorted(lexneed):
        if w in LEX: continue
        if w in GLOSS: LEX[w] = {'r': [[GLOSS[w][0], GLOSS[w][1]]]}; continue
        if ced(w): LEX[w] = {'r': [[gloss(w)[0], ced(w)]]}; continue
        parts = []; i = 0                                # cut into pieces the word cards know
        while i < len(w):
            for n in range(min(4, len(w) - i), 0, -1):
                if w[i:i + n] in LEX and (n < len(w)): parts.append(w[i:i + n]); i += n; break
            else: parts = None; break
        if parts and len(parts) > 1: LEX[w] = {'s': parts}
        else: report.append(w)
    dur = max(l['e'] for l in lines)
    print('%s  %s  %d lines, %d questions, %d words, %d gaps, %.0f s%s' % (meta['id'], meta['zh'], len(lines), len(ep['quiz']['mc']) + len(ep['quiz']['tf']) + len(ep['quiz']['open']), len(ep['vocab']), len(ep['gaps']), dur,
          ('  · placed between neighbours: ' + ' / '.join(lines[k]['zh'][:14] for k in weak[:6]) + (' …' if len(weak) > 6 else '')) if weak else ''))
if report: print('words without a card (add them to glosses.txt):', ' '.join(report))
json.dump(DATA, open(os.path.join(ROOT, 'podcast-data.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(LEX, open(os.path.join(ROOT, 'podcast-lex.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# the list in apps/zhpod.html: titles, English titles and one more group; nothing else in the page is touched
p = os.path.join(ROOT, 'apps', 'zhpod.html'); s = open(p, encoding='utf-8').read()
GROUP = 'HSK 样卷 · Sample papers'
i = s.index('const PARTS='); parts, end = json.JSONDecoder().raw_decode(s[i + 12:]); have = {x[0] for x in parts}
parts += [[m['id'], m['zh']] for m in new if m['id'] not in have]
s = s[:i + 12] + json.dumps(parts, ensure_ascii=False) + s[i + 12 + end:]
i = s.index('const EN={'); en, end = json.JSONDecoder().raw_decode(s[i + 9:])
for m in new: en[m['id']] = m['title']
s = s[:i + 9] + json.dumps(en, ensure_ascii=False) + s[i + 9 + end:]
i = s.index('const LEVELS='); lv, end = json.JSONDecoder().raw_decode(s[i + 13:])
lv = [g for g in lv if g[0] != GROUP] + [[GROUP, 'The listening tests of the official sample papers, level by level', [m['id'] for m in new]]]
s = s[:i + 13] + json.dumps(lv, ensure_ascii=False) + s[i + 13 + end:]
total = len(parts)
s = re.sub(r'(<p class="lede">)\d+ recordings', lambda m: m.group(1) + '%d recordings' % total, s, count=1)
s = re.sub(r'(<summary>All )\d+( episodes)', lambda m: m.group(1) + str(total) + m.group(2), s, count=1)
tail = ' The last group, HSK 样卷, holds the listening tests of the official HSK sample papers (%s), with the printed choices as questions.' % ', '.join('HSK ' + m['level'].replace('-', '–') for m in new)
s = re.sub(r' The last group, HSK 样卷, holds[^<]*?as questions\.', '', s)
j = s.index('</p>', s.index('<p class="lede">')); s = s[:j] + tail + s[j:]
open(p, 'w', encoding='utf-8').write(s)
print('apps/zhpod.html: %d recordings; group "%s": %s' % (total, GROUP, ' '.join(m['id'] for m in new)))
