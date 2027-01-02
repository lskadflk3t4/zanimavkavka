#!/usr/bin/env python3
"""Builds Русский → Ложные друзья (Bulgarian–Russian false friends) with the shared engine of Теория (tools/ruth/engine.js):
  tools/falsefr/words.txt → apps/rubg.html      (the format is described at the top of words.txt)
Sections: what the Russian word means in a sentence · choose the Russian word for a Bulgarian sentence · write it ·
find the trap in a sentence (some sentences are correct). The list tab has every word with search and filters.
Instructions are in Russian, meanings and explanations in Bulgarian. 🔊 reads Russian with the device's voice.
Run from the repo folder:  python3 tools/falsefr/build.py      (--show prints every task for proof-reading)"""
import difflib, hashlib, html, json, os, random, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
E = html.escape
ERR = []


def acc(s):  # сту'л → сту́л
    return s.replace("'", '\u0301')


def bare(s):
    return s.replace("'", '')


def hid(s):
    return hashlib.md5(s.encode()).hexdigest()[:8]


def low(s):
    return s.lower().replace('ё', 'е')


GAP = re.compile(r'\{([^}]*)\}')
TOPICS, W = [], []
for n, line in enumerate(open(os.path.join(HERE, 'words.txt'), encoding='utf8'), 1):
    line = line.strip()
    if not line or line.startswith('#!'): continue
    c, rest = line[0], line[1:].strip()
    if c == '#':
        TOPICS.append([x.strip() for x in rest.split('|')])
    elif c == '@':
        fl = re.match(r'@([*~]*)\s', line).group(1)
        p = [x.strip() for x in line[1 + len(fl):].split('|')]
        if len(p) != 4: ERR.append(f'{n}: 4 parts expected: {line}'); continue
        W.append(dict(ru=p[0], bg=p[1], m=p[2], rev=p[3], star='*' in fl, part='~' in fl, t=TOPICS[-1][0], notes=[], n=n))
    elif c in '=>':
        a, b = [x.strip() for x in rest.split(' | ')]
        W[-1]['ex' if c == '=' else 'gap'] = (a, b)
    elif c == '^': W[-1]['trap'] = rest
    elif c == '!': W[-1]['notes'].append(rest)
    else: ERR.append(f'{n}: unknown line: {line}')

seen = set()
for w in W:
    k = bare(w['ru'])
    if k in seen: ERR.append(f"{w['n']}: {k} twice")
    seen.add(k)
    w['ans'] = re.sub(r'\s*\([^)]*\)\s*', ' ', w['m'].split(';')[0]).strip().split(',')[0].strip()  # short, so that its length gives nothing away
    w['wrong'] = w.get('trap') or w['bg']
    if 'ex' in w and 'trap' not in w and re.search(r'(^|[\s(])' + re.escape(w['bg']) + r'($|[\s,)])', w['ans']):
        ERR.append(f"{w['n']}: {k}: the meaning contains the look-alike, add a ^ line")
    if 'gap' in w:
        g = GAP.search(w['gap'][0])
        if not g or len(g.group(1).split(':')) != 4: ERR.append(f"{w['n']}: {k}: gap needs 4 options"); continue
        o = g.group(1).split(':'); w['o'] = [o[0].split('/')] + o[1:]
        if len(set(low(x) for x in w['o'][0] + o[1:])) != len(w['o'][0]) + 3: ERR.append(f"{w['n']}: {k}: equal options")
if ERR: sys.exit('\n'.join(ERR))

SECS = [
 ('m', 'Что это значит?', 'Русское слово в предложении → его значение по-болгарски'),
 ('s', 'Как сказать по-русски?', 'Болгарское предложение → выберите русское слово'),
 ('t', 'Напишите слово', 'То же самое, но без вариантов ответа'),
 ('h', 'Найдите ловушку', 'Исправьте ложного друга; некоторые предложения верны'),
]
ITEMS = []


def why(w):
    r = [f"рус. **{acc(w['ru'])}** = {w['m']}", f"бг. **{w['bg']}** = рус. **{acc(w['rev'])}**"]
    return ' · '.join(r) + ('. ' + ' '.join(w['notes']) if w['notes'] else '')


def mark(w, s):
    """[[ ]] around the form of the Russian word in the sentence"""
    k = low(bare(w['ru'])); n = len(k.split()); toks = s.split(' '); best = (0, 0)
    for i in range(len(toks) - n + 1):
        f = low(re.sub(r'[^\w ]', '', ' '.join(toks[i:i + n])))
        pre = len(os.path.commonprefix([k, f])); r = difflib.SequenceMatcher(None, k, f).ratio() + pre / max(len(k), 1)
        if r > best[0]: best = (r, i)
    i = best[1]; t = ' '.join(toks[i:i + n]); m = re.match(r'^(\W*)(.*?)(\W*)$', t)
    w['form'] = m.group(2)
    return ' '.join(toks[:i] + [m.group(1) + '[[' + m.group(2) + ']]' + m.group(3)] + toks[i + n:])


def add(sec, w, x):
    x.update(id=f"rubg:{sec}:{hid(bare(w['ru']))}", sec=sec, g=hid(bare(w['ru'])), p=1 if w['star'] else 0, cl='ru')
    x.setdefault('ex', {'ru': why(w)})
    ITEMS.append(x)


def cap(s, like):
    return s[0].upper() + s[1:] if like[:1].isupper() else s


for i, w in enumerate(W):
    rnd = random.Random('v1' + w['ru'])
    if 'ex' in w:
        s, b = w['ex']
        pool = [v for v in W if v['t'] == w['t'] and v is not w and 'ex' in v and v['ans'] not in (w['ans'], w['bg'], w['wrong']) and v['bg'] != w['ans']]
        rnd.shuffle(pool); opts = [w['ans'], w['wrong']]
        for v in pool:
            if len(opts) == 4: break
            if not any(v['ans'] in z or z in v['ans'] for z in opts + [w['bg']]): opts.append(v['ans'])
        ms = mark(w, s); order = list(range(4)); rnd.shuffle(order); o = [opts[j] for j in order]
        add('m', w, dict(k='mc', q=f"Что значит «{w['form']}»?", ctx=ms, say=s, opts=[{'ru': v} for v in o], a=o.index(w['ans']), ol='bg', fs='',
                         ex={'ru': f'{b} — {why(w)}'}))
    if 'gap' in w:
        s, b = w['gap']; right = w['o'][0]; full = GAP.sub(lambda _: right[0], s); gap = GAP.sub('[[＿＿＿]]', s)
        opts = [right[0]] + w['o'][1:]; order = list(range(4)); rnd.shuffle(order); o = [opts[j] for j in order]
        add('s', w, dict(k='mc', q=f'«{b}»', ql='bg', ctx=gap, opts=[{'ru': v} for v in o], a=o.index(right[0]), ol='ru', fs=full))
        if len(right[0]) > 2:
            add('t', w, dict(k='type', q=f'«{b}»', ql='bg', ctx=gap, ctx2=f'Первая буква: **{right[0][0].lower()}**', acc=right, fs=full))
        if ' ' not in w['o'][1]:
            words, bad = [], {}
            for tk in GAP.sub('\u0001', s).split(' '):
                if '\u0001' in tk:
                    pre, post = tk.split('\u0001'); bad[str(len(words))] = [pre + r + post for r in right] + right
                    words.append(pre + w['o'][1] + post)
                else: words.append(tk)
            add('h', w, dict(k='hunt', words=words, bad=bad, full=GAP.sub(lambda _: '[[' + right[0] + ']]', s), ctx=f'Смысл: «{b}»'))
    # a correct sentence with the same look-alike, so that not every look-alike is an error
    if 'ex' in w and i % 2 == 0:
        x = dict(k='hunt', words=w['ex'][0].split(' '), bad={}, full=w['ex'][0], ctx=f"Смысл: «{w['ex'][1]}»"); add('h', w, x)
        x['id'] = 'rubg:h:ok-' + hid(bare(w['ru']))

# ---------- the list ----------
ref = ('<p class="bi">' + f'{len(W)} ложных друзей. ⭐ — самые важные, ≈ — значения совпадают частично.</p>'
       '<input class="inp" id="ffq" type="search" lang="bg" autocomplete="off" placeholder="Поиск: стол, невеста, пиша се…" aria-label="Поиск">'
       '<div class="chips ffc"><button class="ghost" data-ff="" aria-pressed="true">Все</button><button class="ghost" data-ff="star" aria-pressed="false">⭐ Важные</button>'
       '<button class="ghost" data-ff="part" aria-pressed="false">≈ Частичные</button></div><nav class="rnav">' +
       ' '.join(f'<a href="#ff-{t[0]}">{E(t[1])}</a>' for t in TOPICS) + '</nav><p id="ff0" class="muted" hidden>Ничего не найдено.</p>')
ref = ref.replace('стол, невеста, пиша се…', 'стол, невеста…')


def say(t):
    return f'<button class="say" type="button" data-say="{E(t)}" data-sl="ru-RU" aria-label="Слушать">🔊</button>'


for tid, tr, tb in TOPICS:
    ws = [w for w in W if w['t'] == tid]
    ref += f'<section class="ffg"><h3 id="ff-{tid}">{E(tr)} <small>· {E(tb)} · {len(ws)}</small></h3><div class="ffl">'
    for w in ws:
        g = w.get('gap'); full = GAP.sub(lambda _: w['o'][0][0], g[0]) if g else ''
        find = low(bare(' '.join([w['ru'], w['bg'], w['m'], w['rev']])))
        ref += (f'<article class="ff" data-k="{"star " if w["star"] else ""}{"part" if w["part"] else ""}" data-s="{E(find)}">'
                f'<div><span class="ffl1">рус.</span> <b lang="ru">{E(acc(w["ru"]))}</b> {say(bare(w["ru"]))} = <span lang="bg">{E(w["m"])}</span>'
                f'<i class="fft">{"⭐" if w["star"] else ""}{"≈" if w["part"] else ""}</i></div>'
                + (f'<p class="ffe"><span lang="ru">{E(w["ex"][0])}</span> <span class="muted" lang="bg">{E(w["ex"][1])}</span></p>' if 'ex' in w else '')
                + f'<div><span class="ffl1 b">бг.</span> <b lang="bg">{E(w["bg"])}</b> = <b class="ok" lang="ru">{E(acc(w["rev"]))}</b> {say(bare(w["rev"]).replace(" / ", ", "))}</div>'
                + (f'<p class="ffe"><span lang="ru">{E(full)}</span> <span class="muted" lang="bg">{E(g[1])}</span></p>' if g else '')
                + ''.join(f'<p class="ffn" lang="bg">{E(x)}</p>' for x in w['notes']) + '</article>')
    ref += '</div></section>'

cnt = {s[0]: sum(x['sec'] == s[0] for x in ITEMS) for s in SECS}
META = {'key': 'rubg-v1', 'f': 'rubg', 'src': 'Ложные друзья', 'langs': False, 'ql': 'ru', 'exl': 'bg', 'tl': 'ru', 'tts': 'ru-RU', 'lead': 1,
        'ui': {'sections': 'Разделы', 'all': 'Все', 'none': 'Ничего', 'perRound': 'Заданий за раз', 'start': 'Начать ▶', 'review': 'Повторить', 'due': 'к повторению',
               'pickSec': 'Выберите хотя бы один раздел.', 'check': 'Проверить', 'skip': 'Пропустить', 'next': 'Дальше ▶', 'card': '💡 Карточка', 'right': 'Верно', 'wrong': 'Неверно',
               'typeHere': 'Введите слово', 'roundDone': 'Серия окончена', 'again': 'Ещё ▶', 'noMist': 'Ошибок нет 👍', 'redo': 'Повторить ошибки',
               'stSec': 'Раздел', 'stSeen': 'Пройдено', 'stKnown': 'Усвоено', 'stAcc': 'Точность', 'stTotal': 'Всего ответов', 'stNote': '«Усвоено» = верно дважды подряд.',
               'h1': 'Ложные друзья <small>· болгарский ≠ русский</small>',
               'huntQ': 'Есть ли здесь ложный друг?', 'huntHow': 'Нажмите на неверное слово и исправьте его. Если всё верно — «Ошибки нет».',
               'noErr': '✓ Ошибки нет', 'fixLbl': 'Исправление', 'okFix': 'OK', 'unmark': 'Не ошибка', 'found': 'ошибок найдено', 'falsePos': 'отмечено зря',
               'correctTxt': 'Правильно', 'wasRight': 'Предложение было верным.'}}
CFG = {'meta': META, 'secs': [{'id': i, 't': t, 'd': d} for i, t, d in SECS], 'items': ITEMS, 'ref': ref}
h = open(os.path.join(ROOT, 'tools', 'zhdrills', 'head.html'), encoding='utf8').read()
h = h.replace('<html lang="zh">', '<html lang="ru">')
h = re.sub(r'<title>.*?</title>', '<title>Русский · Ложные друзья · False friends</title>', h)
h = h.replace('✏️ Practise</button>', '✏️ Практика</button>').replace('✗ Mistakes', '✗ Ошибки').replace('📖 Rules', '📖 Список').replace('📊 Stats', '📊 Статистика')
h = h.replace('<span>due</span>', '<span>повтор</span>').replace('<span>mistakes</span>', '<span>ошибки</span>').replace('<span>practised</span>', '<span>пройдено</span>')
css = ''.join(open(os.path.join(ROOT, 'tools', d, 'extra.css'), encoding='utf8').read() for d in ('ruth', 'natural', 'findfix', 'falsefr'))
h = h.replace('</style>', css + '</style>', 1)
eng = open(os.path.join(ROOT, 'tools', 'ruth', 'engine.js'), encoding='utf8').read()
lst = open(os.path.join(HERE, 'list.js'), encoding='utf8').read()
out = h + '<script>var CFG=' + json.dumps(CFG, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n</script><script>\n' + eng + '\n' + lst + '\n</script></body></html>\n'
open(os.path.join(ROOT, 'apps', 'rubg.html'), 'w', encoding='utf8').write(out)
ids = [x['id'] for x in ITEMS]; assert len(ids) == len(set(ids)), 'two tasks with one id'
print(f'apps/rubg.html: {len(W)} words ({sum(w["star"] for w in W)} ⭐, {sum(w["part"] for w in W)} ≈) ·', len(ITEMS), 'tasks ·', cnt, '·', len(out.encode()) // 1024, 'KB')
if '--show' in sys.argv:
    for x in ITEMS:
        if x['sec'] == 'm': print(x['ctx'], '→', ' / '.join(('*' if j == x['a'] else '') + o['ru'] for j, o in enumerate(x['opts'])))
