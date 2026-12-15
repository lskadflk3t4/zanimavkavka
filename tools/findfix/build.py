#!/usr/bin/env python3
"""Builds the three Find & fix drills with the shared engine of Теория (tools/ruth/engine.js, task type "hunt"):
  tools/findfix/de.py → apps/deff.html   Deutsch → Fehlerjagd · Find & fix
  tools/findfix/ru.py → apps/ruff.html   Русский → Найди ошибку · Find & fix
  tools/findfix/zh.py → apps/zhff.html   中文 → 改错 · Find & fix
Each drill: hand-written typical errors (tap the wrong word, type the fix or say "no error", then name the error type),
errors generated from checked data the app already has (a wrong option of an existing exercise put back into its sentence),
proofreading of short texts with several errors, and "listen & spot" (the voice reads the correct sentence).
Run from the repo folder:  python3 tools/findfix/build.py   (needs: pip install jieba)"""
import hashlib, html, importlib, json, os, random, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
E = html.escape


def hid(*p):
    return hashlib.md5('|'.join(map(str, p)).encode()).hexdigest()[:8]


def cfg(f):
    s = open(os.path.join(ROOT, f), encoding='utf8').read(); i = s.find('var CFG=')
    return json.JSONDecoder().raw_decode(s[i + 8:])[0]


def raw(f, name):
    s = open(os.path.join(ROOT, f), encoding='utf8').read(); i = s.find('const ' + name + '=`') + len(name) + 8
    return s[i:s.find('`', i)]


BR = re.compile(r'\{([^|}]*)\|([^}]*)\}')
TOK = re.compile(r'<<.+?>>|\S*\{[^}]*\}\S*|\S+')


def parse(text, cjk):
    """'{wrong|fix1/fix2}' = a wrong word; '<<…>>' = faulty part of a sentence-level error (then ' ==> ' + correct sentence)."""
    given = None
    if ' ==> ' in text:
        text, given = text.split(' ==> ')
    words, bad, loc, fixed = [], {}, [], []
    for m in TOK.finditer(text):
        t = m.group(0)
        if t.startswith('<<'):
            for u in TOK.finditer(t[2:-2]):
                loc.append(len(words)); words.append(u.group(0)); fixed.append(u.group(0))
            continue
        b = BR.search(t)
        if b:
            pre, post = t[:b.start()], t[b.end():]
            wrong = b.group(1); fixes = b.group(2).split('/')
            if cjk: wrong = wrong.replace(' ', ''); fixes = [f.replace(' ', '') for f in fixes]
            bad[str(len(words))] = [pre + f + post for f in fixes] + fixes
            words.append(pre + wrong + post); fixed.append(pre + '[[' + fixes[0] + ']]' + post)
        else:
            words.append(t); fixed.append(t)
    sep = '' if cjk else ' '
    full = given or re.sub(r' ([,.!?;:»])', r'\1', sep.join(fixed))
    return words, bad, loc, full


def item(L, sec, text, tkey, note, types, rnd, multi=False, notes=None, card=None, listen=False):
    words, bad, loc, full = parse(text, L['cjk'])
    x = dict(k='hunt', id=f"{L['id']}:{sec}:{hid(text)}", sec=sec, words=words, bad=bad, full=full, cl=L['code'])
    if L['cjk']: x['sep'] = ''
    if loc: x['loc'] = loc
    if multi: x['multi'] = 1
    if listen: x['listen'] = 1
    ns = notes or ([note] if note else [])
    if ns: x['notes'] = ns
    if card: x['card'] = card
    if tkey and (bad or loc) and not multi:
        others = [k for k in types if k != tkey]; rnd.shuffle(others)
        opts = [tkey] + others[:3]; rnd.shuffle(opts)
        x['types'] = [types[k] for k in opts]; x['ta'] = opts.index(tkey)
    return x


def gen_item(L, sec, words, bi, fixes, full, note, types, tkey, rnd, card=None, ctx=None):
    """an item made from existing, checked data: words with one wrong token at index bi"""
    cores = [PUN.match(f).group(2) or f for f in fixes]
    fixes = list(dict.fromkeys(cores + fixes))  # the bare word first: it is shown as the correction
    x = dict(k='hunt', id=f"{L['id']}:{sec}:{hid(' '.join(words), bi)}", sec=sec, words=words, bad={str(bi): fixes}, full=full, cl=L['code'])
    if L['cjk']: x['sep'] = ''
    if note: x['notes'] = [note]
    if card: x['card'] = card
    if ctx: x['ctx'] = ctx
    if tkey:
        others = [k for k in types if k != tkey]; rnd.shuffle(others)
        opts = [tkey] + others[:3]; rnd.shuffle(opts)
        x['types'] = [types[k] for k in opts]; x['ta'] = opts.index(tkey)
    return x


PUN = re.compile(r'^([^\w]*)(.*?)([^\w]*)$', re.S)


def mark_full(words, bi, fix, sep):
    a, core, z = PUN.match(fix).groups()
    w = list(words); w[bi] = a + '[[' + (core or fix) + ']]' + z
    return re.sub(r' ([,.!?;:»])', r'\1', sep.join(w))


def phrase_swap(sent, right, wrong):
    """put a wrong phrase in place of the right one; return (words, index, fix) if they differ in exactly one word"""
    if right not in sent: return None
    rw, ww = right.split(), wrong.split()
    if len(rw) != len(ww): return None
    diff = [i for i in range(len(rw)) if rw[i] != ww[i]]
    if len(diff) != 1: return None
    start = len(sent[:sent.index(right)].split())
    words = sent.replace(right, wrong, 1).split()
    return words, start + diff[0], sent.split()[start + diff[0]], diff[0]


# ---------------- generated items ----------------
# wrong options that would also make sense without the exercise's context
DOUBT = {('他＿自己赚钱。', '凭'), ('Вчера мы ___ в театр.', 'шли'), ('Мы весь вечер ___ по парку.', 'шли'), ('Он ___ в комнату и сел за стол.', 'перешёл'),
         ('Он ___ к окну и посмотрел на улицу.', 'перешёл'), ('Машина ___ к дому и остановилась.', 'проехала'), ('Отец ___ детей в школу, а сам поехал на работу.', 'перевёз'),
         ('Она ___ чемодан в дом.', 'донесла'), ('Когда я ___ домой, я встретил друга.', 'ходил')}
GENERIC = ('Choose', 'Выберите', 'Wähle', 'Complete')


def situation(it):
    q = it.get('q') or ''
    return None if q.startswith(GENERIC) else q


def motion_swaps(it):
    right = it['opts'][it['a']]['ru']
    for j, o in enumerate(it['opts']):
        if j == it['a'] or ' ' in o['ru'] or ' ' in right or (it['ctx'], o['ru']) in DOUBT: continue
        words = it['ctx'].replace('___', '\u0000').split(); bi = next(i for i, w in enumerate(words) if '\u0000' in w)
        cw = list(words); cw[bi] = cw[bi].replace('\u0000', right); words[bi] = words[bi].replace('\u0000', o['ru'])
        yield words, bi, cw, o['ru']

def gen_de(L, T, rnd):
    out = {'g1': [], 'g2': [], 'g3': []}
    # Präpositionen und Kasus: Предлоги RU↔DE (German side)
    for it in cfg('apps/rudeprep.html')['items']:
        b = it['b']; h = b.get('h') or {}
        if not h.get('ans'): continue
        right = next((o[0] for o in b['o'] if o[1] == 2), None)
        sent = re.sub(r'\s*\([^)]*\)', '', h['s']).replace('＿', h['ans'][0][0])
        for wrong in [o[0] for o in b['o'] if o[1] == 0]:
            r = phrase_swap(sent, right, wrong)
            if not r: continue
            words, bi, fix, pos = r
            out['g1'].append(gen_item(L, 'g1', words, bi, [fix], mark_full(words, bi, fix, ' '), f"{b.get('c', '')}: {b['full']}", T, 'P' if pos == 0 else 'K', rnd, ctx=it.get('en')))
    # Verb + Präposition (Grammatik → Rektion)
    coll = [l.split('|') for l in raw('apps/de.html', 'COLL_RAW').strip().split('\n') if l.count('|') >= 3]
    takes = {}
    for v, p, c, s in coll: takes.setdefault(v, set()).add(p)
    EXTRA = {'denken': {'über', 'nach'}, 'sprechen': {'über', 'von', 'mit'}, 'erzählen': {'über', 'von'}, 'reden': {'über', 'von', 'mit'}}
    POOL = ['auf', 'an', 'über', 'mit', 'von', 'für', 'nach', 'zu', 'um', 'in', 'vor']
    for v, p, c, s in coll:
        if s.count('___') != 1: continue
        bad = [q for q in POOL if q not in takes[v] and q not in EXTRA.get(v.replace('sich ', ''), set())]
        if not bad: continue
        wrong = rnd.choice(bad); words = s.replace('___', '\u0000').split()
        bi = next(i for i, w in enumerate(words) if '\u0000' in w)
        right_w = words[bi].replace('\u0000', p); words[bi] = words[bi].replace('\u0000', wrong)
        cw = list(words); cw[bi] = right_w
        out['g1'].append(gen_item(L, 'g1', words, bi, [right_w, p], mark_full(cw, bi, right_w, ' '), f"{v} {p} + {'Akkusativ' if c == 'A' else 'Dativ' if c == 'D' else c}", T, 'P', rnd))
    # Relativpronomen
    SETS = {'masculine': ['der', 'den', 'dem', 'dessen'], 'feminine': ['die', 'der', 'deren'], 'neuter': ['das', 'dem', 'dessen'], 'plural': ['die', 'denen', 'deren']}
    for line in raw('apps/de.html', 'RELSENT_RAW').strip().split('\n'):
        parts = line.split('|')
        if len(parts) < 3 or parts[0].count('___') != 1: continue
        s, ans, why = parts[0], parts[1].split('/'), parts[2]
        g = next((k for k in SETS if k in why.lower()), None)
        if not g: continue
        wrongs = [w for w in SETS[g] if w not in ans]
        if not wrongs: continue
        wrong = rnd.choice(wrongs); words = s.replace('___', '\u0000').split()
        bi = next(i for i, w in enumerate(words) if '\u0000' in w)
        cw = list(words); cw[bi] = cw[bi].replace('\u0000', ans[0]); words[bi] = words[bi].replace('\u0000', wrong)
        out['g2'].append(gen_item(L, 'g2', words, bi, [cw[bi]] + ans, mark_full(cw, bi, cw[bi], ' '), why, T, 'R', rnd))
    # Bewegung: Движение (German sections)
    for it in cfg('apps/motion.html')['items']:
        if it['k'] != 'mc' or it.get('cl') != 'de' or it['sec'] == 'rec' or '___' not in (it.get('ctx') or ''): continue
        for words, bi, cw, wr in motion_swaps(it):
            out['g3'].append(gen_item(L, 'g3', words, bi, [cw[bi]], mark_full(cw, bi, cw[bi], ' '), (it.get('ex') or {}).get('ru', ''), T, 'B', rnd, it.get('card'), situation(it)))
    return out


def gen_ru(L, T, rnd):
    out = {'g1': [], 'g2': []}
    for it in cfg('apps/rudeprep.html')['items']:
        a = it['a']; h = a.get('h') or {}
        if not h.get('ans'): continue
        right = next((o[0] for o in a['o'] if o[1] == 2), None)
        sent = re.sub(r'\s*\([^)]*\)', '', h['s']).replace('＿', h['ans'][0][0])
        for wrong in [o[0] for o in a['o'] if o[1] == 0]:
            r = phrase_swap(sent, right, wrong)
            if not r: continue
            words, bi, fix, pos = r
            out['g1'].append(gen_item(L, 'g1', words, bi, [fix], mark_full(words, bi, fix, ' '), f"{a.get('c', '')}: {a['full']}", T, 'PRP', rnd, ctx=it.get('en')))
    for it in cfg('apps/motion.html')['items']:
        if it['k'] != 'mc' or it.get('cl') != 'ru' or it.get('ol') != 'ru' or it['sec'] == 'rec' or '___' not in (it.get('ctx') or ''): continue
        for words, bi, cw, wr in motion_swaps(it):
            out['g2'].append(gen_item(L, 'g2', words, bi, [cw[bi]], mark_full(cw, bi, cw[bi], ' '), (it.get('ex') or {}).get('ru', ''), T, 'MOT', rnd, it.get('card'), situation(it)))
    return out


def gen_zh(L, T, rnd):
    import jieba
    jieba.setLogLevel(60)
    cut = lambda s: [w for w in jieba.cut(s) if w.strip()]
    out = {'g1': [], 'g2': [], 'g3': []}
    for f, sec in (('apps/zhpat.html', 'g1'), ('apps/zhprep.html', 'g2')):
        for it in cfg(f)['items']:
            if it['k'] != 'mc' or '＿' not in (it.get('s') or '') or it['s'].count('＿') != 1: continue
            rights = [o[0] for o in it['o'] if o[1] >= 1]; main = next((o[0] for o in it['o'] if o[1] == 2), None)
            if not main or not all(rights) or any('∅' in r for r in rights): continue
            left, right = it['s'].split('＿')
            for wrong in [o[0] for o in it['o'] if o[1] == 0]:
                if not wrong or '∅' in wrong or (it['s'], wrong) in DOUBT: continue
                words = cut(left) + [wrong] + cut(right); bi = len(cut(left))
                cw = list(words); cw[bi] = main
                out[sec].append(gen_item(L, sec, words, bi, rights, mark_full(cw, bi, main, ''), re.sub(r'<[^>]+>', '', it.get('note', '')), T, None, rnd, it.get('card'), it.get('en')))
    hom = json.load(open(os.path.join(ROOT, 'zhhom-data.json'), encoding='utf8'))
    NOTYPO = {'shiyan', 'kaocha'}
    for g in hom['g']:
        if g['id'] in NOTYPO: continue
        for w in g['it']:
            if w['id'] == 'ta.2': continue
            rivals = [x for x in g['it'] if x['w'] != w['w']]
            if not rivals: continue
            wr = rnd.choice(rivals)
            words = cut(w['s'][0]) + [wr['w']] + cut(w['s'][1]); bi = len(cut(w['s'][0]))
            cw = list(words); cw[bi] = w['w']
            out['g3'].append(gen_item(L, 'g3', words, bi, [w['w']], mark_full(cw, bi, w['w'], ''),
                                      f"{w['w']} {w['py']} = {w['en']} · {wr['w']} {wr['py']} = {wr['en']}", T, 'CH', rnd, ctx=w.get('se')))
    return out


SECTIONS = {
 'de': [('h1', 'Typische Fehler', 'Hilfsverb, Kasus, Endungen, Verbstellung, Konjunktionen, falsche Freunde — some sentences are correct'),
        ('g1', 'Präpositionen & Kasus', 'From Предлоги RU↔DE and Grammatik (verb + preposition)'),
        ('g2', 'Relativpronomen', 'der, den, dem, dessen …'),
        ('g3', 'Bewegung', 'hin/her, gehen/fahren — from Движение'),
        ('p1', 'Korrekturlesen', 'Short texts with 2–4 errors'),
        ('l1', 'Hören & finden', 'The voice reads the correct sentence; find the word that differs')],
 'ru': [('e1', 'Грамматические ошибки', 'управление, согласование, деепричастный и причастный оборот, однородные члены, приложение, косвенная речь, СПП, вид и время'),
        ('e2', 'Лексические ошибки', 'паронимы, плеоназм, лексическая сочетаемость'),
        ('e3', 'Формы слова', 'морфологические нормы'),
        ('e4', 'Орфография', '-тся/-ться, н/нн, не с глаголами, пре/при'),
        ('g1', 'Предлоги и падежи', 'From Предлоги RU↔DE'),
        ('g2', 'Глаголы движения', 'From Движение'),
        ('p1', 'Корректура', 'Short texts with 3–4 errors'),
        ('l1', 'На слух', 'The voice reads the correct sentence; find the word that differs')],
 'zh': [('h1', 'Typical errors', '了, 不/没, 量词, word order, 的/得/地, 是, 比, 把, complements — some sentences are correct'),
        ('g1', '句型 · patterns', 'From 句型 (wrong options put back into their sentences)'),
        ('g2', '介词 · prepositions', 'From 介词'),
        ('g3', '错别字 · wrong characters', 'Same-sound characters, from 同音字'),
        ('p1', 'Proofread', 'Short texts with 3–4 errors'),
        ('l1', 'Listen & spot', 'The voice reads the correct sentence; find the word that differs')],
}


def build(name):
    mod = importlib.import_module(name); L = mod.LANG; T = mod.T; rnd = random.Random(L['id'])
    items = []
    if name == 'ru':
        for sec, rows in (('e1', mod.SYNT), ('e2', mod.LEX), ('e3', mod.MORPH), ('e4', mod.ORTH)):
            items += [item(L, sec, t, k, n, T, rnd) for k, t, n in rows]
        gen = gen_ru(L, T, rnd)
    else:
        items += [item(L, 'h1', t, k, n, T, rnd) for k, t, n in mod.HAND]
        gen = gen_de(L, T, rnd) if name == 'de' else gen_zh(L, T, rnd)
    seen = set(); lim = 90
    for sec, xs in gen.items():
        rnd.shuffle(xs); keep = []
        for x in xs:
            if x['id'] in seen: continue
            seen.add(x['id']); keep.append(x)
        items += keep[:lim]
    items += [item(L, 'p1', t, None, None, T, rnd, multi=True, notes=n) for t, n in mod.PARA]
    pool = [x for x in items if x['sec'].startswith('g')]; rnd.shuffle(pool)
    for x in pool[:30]:
        y = dict(x); y['id'] = x['id'].replace(':' + x['sec'] + ':', ':l1:'); y['sec'] = 'l1'; y['listen'] = 1; y.pop('types', None); y.pop('ta', None)
        items.append(y)
    cnt = {}
    for x in items: cnt[x['sec']] = cnt.get(x['sec'], 0) + 1
    secs = [{'id': i, 't': t, 'd': d} for i, t, d in SECTIONS[name] if cnt.get(i)]

    # reference
    first = {}
    for x in items:
        if x['sec'] in ('h1', 'e1', 'e2', 'e3', 'e4') and x.get('types'):
            k = x['types'][x['ta']]
            first.setdefault(k, x)
    sep = '' if L['cjk'] else ' '
    ref = ('<h3>How it works</h3><ul><li>Tap the wrong word, type the correction and press <b>Check</b> (or Enter). If the sentence is correct, press <b>✓ No error</b>.</li>'
           '<li>Sentence-level errors (word order, a dangling gerund …): tap any word of the faulty part; you will see a corrected version.</li>'
           '<li>Then name the error type (you can switch this off on the start screen).</li>'
           '<li>Proofreading: several errors in one text — mark and fix each, then Check.</li>'
           '<li>Listen & spot: 🔊 reads the correct sentence; find the word on screen that differs.</li>'
           '<li>⏱ Timed round: as many as you can in 3, 5 or 10 minutes.</li></ul>')
    ref += '<h3>Error types</h3><div class="sc"><table><thead><tr><th>type</th><th>example</th><th>rule</th></tr></thead><tbody>' + ''.join(
        f'<tr><td>{E(k)}</td><td lang="{L["code"]}"><s>{E(sep.join(x["words"]))}</s><br>{E(x["full"].replace("[[", "").replace("]]", ""))}</td><td>{E((x.get("notes") or [""])[0])}</td></tr>'
        for k, x in first.items()) + '</tbody></table></div>'
    META = {'key': L['id'] + '-v1', 'f': L['id'], 'src': L['title'], 'langs': False, 'ql': 'en', 'exl': L['code'], 'tl': L['code'], 'tts': L['tts'],
            'nameType': True, 'timed': True,
            'ui': {'sections': 'Sections', 'all': 'All', 'none': 'None', 'perRound': 'Tasks per round', 'start': 'Start ▶', 'review': 'Review', 'due': 'due',
                   'pickSec': 'Choose at least one section.', 'check': 'Check', 'skip': 'Skip', 'next': 'Next ▶', 'card': '💡 Explain', 'right': 'Right', 'wrong': 'Not quite',
                   'roundDone': 'Round finished', 'again': 'Again ▶', 'noMist': 'No mistakes 👍', 'redo': 'Redo mistakes',
                   'stSec': 'Section', 'stSeen': 'Seen', 'stKnown': 'Learned', 'stAcc': 'Accuracy', 'stTotal': 'Answers', 'stNote': '“Learned” = right twice in a row.',
                   'h1': L['h1']}}
    CFG = {'meta': META, 'secs': secs, 'items': items, 'ref': ref}
    headh = open(os.path.join(ROOT, 'tools', 'zhdrills', 'head.html'), encoding='utf8').read()
    headh = headh.replace('<html lang="zh">', f'<html lang="{L["code"]}">')
    headh = re.sub(r'<title>.*?</title>', f'<title>{E(L["title"])}</title>', headh).replace('📖 Rules', '📖 Reference')
    css = ''.join(open(os.path.join(ROOT, *p), encoding='utf8').read() for p in (('tools', 'ruth', 'extra.css'), ('tools', 'natural', 'extra.css'), ('tools', 'findfix', 'extra.css')))
    headh = headh.replace('</style>', css + '</style>', 1)
    eng = open(os.path.join(ROOT, 'tools', 'ruth', 'engine.js'), encoding='utf8').read()
    out = headh + '<script>var CFG=' + json.dumps(CFG, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n</script><script>\n' + eng + '\n</script></body></html>\n'
    open(os.path.join(ROOT, 'apps', L['id'] + '.html'), 'w', encoding='utf8').write(out)
    print(f"apps/{L['id']}.html:", len(items), 'tasks ·', ', '.join(f'{k} {v}' for k, v in cnt.items()), '·', len(out) // 1024, 'KB')


for n in ('de', 'ru', 'zh'):
    build(n)
