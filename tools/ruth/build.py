#!/usr/bin/env python3
"""Builds apps/ruth.html — Русский → Теория · Théorie (grammar theory, instructions in Russian and French).
Run from the repo folder:  python3 tools/ruth/build.py
Sources (tools/ruth/data/):
  terms.txt    # group  /  term_ru | term_fr | definition_ru | definition_fr | card
  *.mc.txt     multiple-choice blocks:  ? section | id | card   Q: / F: / C: / + right || fr / - wrong || fr / = expl_ru / ~ expl_fr
  cards.txt    one question per 💡 card:  card | question | right | wrong | wrong | wrong | expl_ru | expl_fr
  parse.txt    морфологический разбор:  S: sentence with [word] / N: base form(s) / P: part of speech / A: field=answer ; … / K: card
  morph.txt    морфемный разбор:  word | morph:type … (types pre root suf int end post) | основа
  errors.txt   sentence with *wrong* word | correction(s) / … | error type | expl_ru | expl_fr
  explain.txt, exam.txt   @ id | card / Q: / F: / * point_ru || point_fr / P: plan_ru || plan_fr / R: model_ru / M: model_fr
  history.txt  ## title_ru || title_fr / T: text_ru / U: text_fr   (notes for the reference tab)
  ref.html     reference tables
Also writes tools/grammar/ru-drills.json (▶ Practise on the 💡 cards); then run python3 tools/build_grammar.py ru.
"""
import json, os, re, random, glob, html
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); D = os.path.join(HERE, 'data')
random.seed(7)
SECS = [
 ('t1', 'Терминология · Terminologie', 'Термины русской грамматики и их французские соответствия; школьная и академическая традиции'),
 ('p1', 'Морфологический разбор · Analyse morphologique', 'Начальная форма, часть речи, постоянные и непостоянные признаки, роль в предложении'),
 ('p2', 'Морфемный разбор · Analyse morphémique', 'Приставка, корень, суффикс, окончание, постфикс; основа слова'),
 ('p3', 'Синтаксический разбор · Analyse syntaxique', 'Члены предложения, типы простых и сложных предложений, придаточные'),
 ('e1', 'Диагностика ошибок · Diagnostic d’erreurs', 'Найти, исправить и назвать ошибку, объяснить правило'),
 ('x1', 'Объясните сами · Expliquez vous-même', 'Напишите объяснение, сравните с образцом и отметьте ключевые пункты'),
 ('c1', 'Смысловые контрасты · Contrastes de sens', 'Пары предложений, различающиеся одним грамматическим признаком'),
 ('k1', 'Вопросы к карточкам 💡 · Questions sur les fiches', 'По одному вопросу к каждой карточке 💡: определения, правила, примеры'),
 ('h1', 'История языка · Histoire de la langue', 'Почему так: еры, беглые гласные, ё, второй падеж, сравнение с белорусским и ст.-слав.'),
 ('q1', 'Экзаменационные вопросы · Questions d’examen', 'Развёрнутый ответ по-русски: план, ключевые пункты, образец'),
]
SECID = {s[0] for s in SECS}
CARDS = set()
try:
    g = json.load(open(os.path.join(ROOT, 'ru-gram.json'), encoding='utf8'))
    CARDS = {i['id'] for s in g['s'] for i in s['i']}
except Exception:
    pass
ITEMS, ERRS = [], []
def add(x):
    if x.get('card') and x['card'] not in CARDS: ERRS.append(f"{x['id']}: unknown card {x['card']}"); x['card'] = ''
    ITEMS.append(x)
def rd(n):
    p = os.path.join(D, n)
    return open(p, encoding='utf8').read().splitlines() if os.path.exists(p) else []
def bil(s):
    a, _, b = s.partition('||'); return {'ru': a.strip(), 'fr': b.strip()}

# ---------- terms ----------
terms, grp = [], ''
for ln in rd('terms.txt'):
    ln = ln.strip()
    if not ln or ln.startswith('//'): continue
    if ln.startswith('#'): grp = ln[1:].strip(); continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) < 4: ERRS.append('terms: ' + ln); continue
    terms.append({'ru': p[0], 'fr': p[1], 'dru': p[2], 'dfr': p[3], 'card': p[4] if len(p) > 4 else '', 'g': grp})
for i, t in enumerate(terms):
    same = [u for u in terms if u is not t and u['g'] == t['g']]
    other = [u for u in terms if u is not t and u['g'] != t['g']]
    def dis(k):
        pool = random.sample(same, min(3, len(same)))
        if len(pool) < 3: pool += random.sample(other, 3 - len(pool))
        return [{'ru': u[k]} for u in pool]
    ex = {'ru': f"{t['ru']} — {t['dru']}", 'fr': f"{t['fr']} : {t['dfr']}"}
    add({'id': f't{i}a', 'sec': 't1', 'k': 'mc', 'card': t['card'], 'q': f"Как по-французски «{t['ru']}»?", 'qf': f"Quel est l’équivalent français de « {t['ru']} » ?",
         'opts': [{'ru': t['fr']}] + dis('fr'), 'a': 0, 'ex': ex})
    add({'id': f't{i}b', 'sec': 't1', 'k': 'mc', 'card': t['card'], 'q': 'Какой термин соответствует определению?', 'qf': 'Quel terme correspond à la définition ?',
         'ctx': t['dru'], 'opts': [{'ru': t['ru']}] + dis('ru'), 'a': 0, 'ex': {'ru': '', 'fr': f"{t['fr']} : {t['dfr']}"}})
    add({'id': f't{i}c', 'sec': 't1', 'k': 'type', 'card': t['card'], 'q': f"Напишите русский термин: «{t['fr']}»", 'qf': f"Écrivez le terme russe pour « {t['fr']} »",
         'acc': [a.strip() for a in re.split(r'\s*/\s*', t['ru'])] + [re.sub(r'\s*\(.*?\)', '', t['ru']).strip()], 'ex': ex})

# ---------- multiple-choice blocks ----------
def mc_blocks(lines, src):
    cur = None
    def flush():
        if not cur: return
        if not cur['opts'] or cur['a'] is None: ERRS.append(f'{src}: {cur["id"]} has no right option'); return
        if cur['sec'] not in SECID: ERRS.append(f'{src}: bad section {cur["sec"]}'); return
        add(cur)
    for ln in lines + ['?']:
        s = ln.rstrip()
        if not s.strip() or s.lstrip().startswith('//'): continue
        if s.startswith('?'):
            flush()
            if s.strip() == '?': cur = None; continue
            p = [x.strip() for x in s[1:].split('|')]
            cur = {'id': p[1], 'sec': p[0], 'k': 'mc', 'card': p[2] if len(p) > 2 else '', 'q': '', 'opts': [], 'a': None, 'ex': {'ru': '', 'fr': ''}}
            continue
        if cur is None: continue
        tag, body = s[:2], s[2:].strip()
        if tag == 'Q:': cur['q'] = body
        elif tag == 'F:': cur['qf'] = body
        elif tag == 'C:': cur['ctx'] = body
        elif tag == '+ ': cur['a'] = len(cur['opts']); cur['opts'].append(bil(body))
        elif tag == '- ': cur['opts'].append(bil(body))
        elif tag == '= ': cur['ex']['ru'] = body
        elif tag == '~ ': cur['ex']['fr'] = body
        else: ERRS.append(f'{src}: ?? {s[:60]}')
for f in sorted(glob.glob(os.path.join(D, '*.mc.txt'))):
    mc_blocks(open(f, encoding='utf8').read().splitlines(), os.path.basename(f))

# ---------- one question per 💡 card ----------
for n, ln in enumerate(rd('cards.txt')):
    if not ln.strip() or ln.startswith('//'): continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) < 8: ERRS.append('cards: ' + ln[:70]); continue
    add({'id': f'k-{p[0]}-{n}', 'sec': 'k1', 'k': 'mc', 'card': p[0], 'q': p[1], 'opts': [{'ru': p[2]}] + [{'ru': x} for x in p[3:6]], 'a': 0, 'ex': {'ru': p[6], 'fr': p[7]}})

# ---------- морфологический разбор ----------
POS = {'сущ': 'существительное', 'прил': 'прилагательное', 'глаг': 'глагол', 'прич': 'причастие', 'деепр': 'деепричастие', 'мест': 'местоимение', 'числ': 'числительное', 'нар': 'наречие', 'сост': 'категория состояния'}
POSL = ['существительное', 'прилагательное', 'глагол', 'причастие', 'деепричастие', 'местоимение', 'числительное', 'наречие', 'категория состояния']
FS = {
 'одушевлённость': ('animéité', ['одушевлённое', 'неодушевлённое']),
 'род': ('genre', ['м. р.', 'ж. р.', 'ср. р.', 'общий род', 'нет (мн. ч.)']),
 'склонение': ('déclinaison (scolaire)', ['1-е', '2-е', '3-е', 'разносклоняемое', 'несклоняемое', 'адъективное']),
 'число': ('nombre', ['ед. ч.', 'мн. ч.']),
 'падеж': ('cas', ['И. п.', 'Р. п.', 'Д. п.', 'В. п.', 'Т. п.', 'П. п.']),
 'разряд': ('classe', ['качественное', 'относительное', 'притяжательное']),
 'форма': ('forme', ['полная', 'краткая']),
 'степень': ('degré', ['положительная', 'сравнительная', 'превосходная']),
 'вид': ('aspect', ['несовершенный', 'совершенный']),
 'переходность': ('transitivité', ['переходный', 'непереходный']),
 'возвратность': ('pronominal (-ся)', ['возвратный', 'невозвратный']),
 'спряжение': ('conjugaison', ['I', 'II', 'разноспрягаемый']),
 'наклонение': ('mode', ['изъявительное', 'повелительное', 'условное']),
 'время': ('temps', ['настоящее', 'прошедшее', 'будущее']),
 'лицо': ('personne', ['1-е', '2-е', '3-е', 'нет (прош. вр.)']),
 'залог': ('voix', ['действительное', 'страдательное']),
 'разряд мест.': ('classe de pronom', ['личное', 'возвратное', 'притяжательное', 'указательное', 'определительное', 'вопросительное', 'относительное', 'отрицательное', 'неопределённое']),
 'разряд нар.': ('classe d’adverbe', ['места', 'времени', 'образа действия', 'меры и степени', 'причины', 'цели']),
 'разряд числ.': ('classe de numéral', ['количественное', 'порядковое', 'собирательное', 'дробное']),
 'роль': ('fonction', ['подлежащее', 'сказуемое', 'дополнение', 'определение', 'обстоятельство', 'часть оборота']),
}
cur = None; pn = 0
def pflush():
    global cur, pn
    if not cur: return
    pn += 1
    try:
        x = {'id': f'p1-{pn}', 'sec': 'p1', 'k': 'parse', 'card': cur.get('K', ''), 's': cur['S'], 'w': re.search(r'\[(.+?)\]', cur['S']).group(1),
             'nf': [a.strip() for a in cur['N'].split('/')], 'posOpts': POSL, 'pos': POSL.index(POS[cur['P']]), 'fields': []}
        for pair in cur['A'].split(';'):
            k, _, v = pair.strip().partition('=')
            k, v = k.strip(), v.strip()
            lf, opts = FS[k]
            x['fields'].append({'l': k, 'lf': lf, 'o': opts, 'a': opts.index(v)})
        x['ex'] = {'ru': cur.get('E', ''), 'fr': cur.get('X', '')}
        add(x)
    except Exception as e:
        ERRS.append(f'parse {cur.get("S","")[:40]}: {e!r}')
    cur = None
for ln in rd('parse.txt') + ['S:']:
    s = ln.strip()
    if not s or s.startswith('//'): continue
    tag, body = s[:2], s[2:].strip()
    if tag == 'S:':
        pflush()
        if body: cur = {'S': body}
    elif cur is not None and tag in ('N:', 'P:', 'A:', 'K:', 'E:', 'X:'): cur[tag[0]] = body

# ---------- морфемный разбор ----------
def seg_parse(t):
    out = []
    for tok in t.split():
        m, _, ty = tok.rpartition(':')
        out.append([m, ty])
    return out
def seg_variants(seg):
    vs = []
    w = [m for m, _ in seg]
    types = [t for _, t in seg]
    for i in range(len(seg) - 1):           # move a boundary by one letter
        a, b = seg[i][0], seg[i + 1][0]
        if len(a) > 1 and seg[i][1] != 'end': vs.append(seg[:i] + [[a[:-1], seg[i][1]], [a[-1] + b, seg[i + 1][1]]] + seg[i + 2:])
        if len(b) > 1 and seg[i + 1][1] != 'end': vs.append(seg[:i] + [[a + b[0], seg[i][1]], [b[1:], seg[i + 1][1]]] + seg[i + 2:])
    for i in range(len(seg) - 1):           # merge two morphemes into the root
        if 'root' in (seg[i][1], seg[i + 1][1]) and seg[i][1] != seg[i + 1][1] and 'end' not in (seg[i][1], seg[i + 1][1]):
            vs.append(seg[:i] + [[seg[i][0] + seg[i + 1][0], 'root']] + seg[i + 2:])
    for i, (m, t) in enumerate(seg):        # relabel
        if t == 'suf' and m and i == len(seg) - 2 and seg[-1] == ['', 'end']: vs.append(seg[:i] + [[m, 'end']])
        if t == 'pre': vs.append(seg[:i] + [[m, 'root']] + seg[i + 1:])
        if t == 'end' and m == '' and i > 0 and seg[i - 1][0]:
            pm = seg[i - 1][0]; vs.append(seg[:i - 1] + [[pm[:-1], seg[i - 1][1]], [pm[-1], 'end']] + seg[i + 1:])
    out, seen = [], {json.dumps(seg, ensure_ascii=False)}
    random.shuffle(vs)
    for v in vs:
        v = [m for m in v if m[0] != '' or m[1] == 'end']
        k = json.dumps(v, ensure_ascii=False)
        if k not in seen and ''.join(m for m, _ in v) == ''.join(w): seen.add(k); out.append(v)
    return out[:3]
for n, ln in enumerate(rd('morph.txt')):
    if not ln.strip() or ln.startswith('//'): continue
    p = [x.strip() for x in ln.split('|')]
    seg = seg_parse(p[1])
    if ''.join(m for m, _ in seg).replace('ё', 'е') != p[0].replace('ё', 'е').replace('-', ''): ERRS.append(f'morph {p[0]}: letters do not add up ({"".join(m for m,_ in seg)})')
    vs = seg_variants(seg)
    if len(vs) < 2: ERRS.append(f'morph {p[0]}: too few variants')
    add({'id': f'p2-{n}', 'sec': 'p2', 'k': 'seg', 'card': 'slovoobrazovanie', 'w': p[0], 'opts': [seg] + vs, 'a': 0, 'base': p[2] if len(p) > 2 else '',
         'ex': {'ru': p[3] if len(p) > 3 else '', 'fr': p[4] if len(p) > 4 else ''}})

# ---------- ошибки ----------
ET = {
 'case': ('Неверный падеж', 'Mauvais cas'), 'prep': ('Неверный предлог', 'Mauvaise préposition'), 'agr': ('Нарушено согласование', 'Accord non respecté'),
 'asp': ('Неверный вид глагола', 'Mauvais aspect'), 'mot': ('Неверный глагол движения', 'Mauvais verbe de mouvement'), 'gov': ('Неверное управление глагола', 'Mauvaise rection du verbe'),
 'num': ('Числительное + существительное', 'Numéral + nom'), 'refl': ('Возвратность (-ся)', 'Forme pronominale (-ся)'), 'pron': ('Местоимение (свой / его, себя)', 'Pronom (свой / его, себя)'),
 'neg': ('Отрицание (Р. п., двойное отрицание)', 'Négation (génitif, double négation)'), 'form': ('Неверная форма слова (спряжение, окончание)', 'Mauvaise forme (conjugaison, désinence)'),
 'lex': ('Смешение близких слов (паронимы)', 'Confusion de mots proches (paronymes)'), 'mood': ('Наклонение (чтобы, бы)', 'Mode (чтобы, бы)'),
 'tense': ('Время / согласование времён', 'Temps / concordance'), 'anim': ('Одушевлённость (В. п.)', 'Animéité (accusatif)'),
}
ETK = list(ET)
for n, ln in enumerate(rd('errors.txt')):
    if not ln.strip() or ln.startswith('//'): continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) < 5 or p[2] not in ET: ERRS.append('errors: ' + ln[:70]); continue
    toks = p[0].split()
    bad = [i for i, t in enumerate(toks) if t.startswith('*')]
    if len(bad) != 1: ERRS.append('errors (one *word*): ' + ln[:60]); continue
    words = [t.strip('*') for t in toks]
    acc = [a.strip() for a in p[1].split('/')]
    trail = re.match(r'^(.*?)([.,!?;:»]*)$', words[bad[0]]).group(2)
    full = ' '.join(words[:bad[0]] + [acc[0] + trail] + words[bad[0] + 1:])
    acc2 = acc + [a + trail for a in acc]
    others = random.sample([k for k in ETK if k != p[2]], 3)
    types = [{'ru': ET[p[2]][0], 'fr': ET[p[2]][1]}] + [{'ru': ET[k][0], 'fr': ET[k][1]} for k in others]
    add({'id': f'e1-{n}', 'sec': 'e1', 'k': 'fix', 'card': p[5] if len(p) > 5 else '', 'words': words, 'bad': bad, 'acc': acc2, 'full': full, 'types': types, 'ta': 0, 'ex': {'ru': p[3], 'fr': p[4]}})

# ---------- объясните / экзамен ----------
def expl_blocks(name, sec):
    cur = None
    def flush():
        if cur:
            if not cur.get('mru') or not cur['pts']: ERRS.append(f'{name}: {cur["id"]} incomplete'); return
            add(cur)
    for ln in rd(name) + ['@ end']:
        s = ln.strip()
        if not s or s.startswith('//'): continue
        if s.startswith('@'):
            flush()
            p = [x.strip() for x in s[1:].split('|')]
            cur = None if p[0] == 'end' else {'id': f'{sec}-{p[0]}', 'sec': sec, 'k': 'expl', 'card': p[1] if len(p) > 1 else '', 'q': '', 'pts': [], 'ex': None}
            if cur and sec == 'q1': cur['plan'] = []
            continue
        if cur is None: continue
        tag, body = s[:2], s[2:].strip()
        if tag == 'Q:': cur['q'] = body
        elif tag == 'F:': cur['qf'] = body
        elif tag == '* ': cur['pts'].append(bil(body))
        elif tag == 'P:': cur.setdefault('plan', []).append(bil(body))
        elif tag == 'R:': cur['mru'] = body.replace(' ¶ ', '\n\n')
        elif tag == 'M:': cur['mfr'] = body.replace(' ¶ ', '\n\n')
expl_blocks('explain.txt', 'x1'); expl_blocks('exam.txt', 'q1')

# ---------- reference ----------
refh = open(os.path.join(D, 'ref.html'), encoding='utf8').read() if os.path.exists(os.path.join(D, 'ref.html')) else ''
hist = []; cur = None
for ln in rd('history.txt'):
    s = ln.strip()
    if s.startswith('## '): cur = {'t': bil(s[3:]), 'ru': '', 'fr': ''}; hist.append(cur)
    elif cur and s.startswith('T:'): cur['ru'] = s[2:].strip()
    elif cur and s.startswith('U:'): cur['fr'] = s[2:].strip()
E = html.escape
if hist:
    refh += '<h3 id="hist">История языка · Histoire de la langue</h3>' + ''.join(
        f'<details class="hn"><summary><span lang="ru">{E(h["t"]["ru"])}</span> · <span lang="fr">{E(h["t"]["fr"])}</span></summary><p lang="ru">{E(h["ru"])}</p><p lang="fr" class="muted">{E(h["fr"])}</p></details>' for h in hist)
if terms:
    refh += '<h3 id="gloss">Словарь терминов · Glossaire</h3>'
    g0 = None
    rows = []
    for t in terms:
        if t['g'] != g0: rows.append(f'<tr><th colspan="3">{E(t["g"])}</th></tr>'); g0 = t['g']
        rows.append(f'<tr><td lang="ru"><b>{E(t["ru"])}</b></td><td lang="fr">{E(t["fr"])}</td><td><span lang="ru">{E(t["dru"])}</span><br><small lang="fr" class="muted">{E(t["dfr"])}</small></td></tr>')
    refh += '<div class="sc"><table><thead><tr><th>Термин</th><th>Terme</th><th>Определение · Définition</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>'

# ---------- write ----------
for e in ERRS: print('!', e)
cnt = {}
for x in ITEMS: cnt[x['sec']] = cnt.get(x['sec'], 0) + 1
secs = [{'id': i, 't': t, 'd': d} for i, t, d in SECS if cnt.get(i)]
CFG = {'secs': secs, 'items': ITEMS, 'ref': refh}
headh = open(os.path.join(ROOT, 'tools', 'zhdrills', 'head.html'), encoding='utf8').read()
headh = headh.replace('<html lang="zh">', '<html lang="ru">')
headh = re.sub(r'<title>.*?</title>', '<title>Русский · Теория · Théorie</title>', headh)
headh = headh.replace('✏️ Practise</button>', '✏️ Практика</button>').replace('✗ Mistakes', '✗ Ошибки').replace('📖 Rules', '📖 Таблицы').replace('📊 Stats', '📊 Статистика')
headh = headh.replace('<span>due</span>', '<span>повтор</span>').replace('<span>mistakes</span>', '<span>ошибки</span>').replace('<span>practised</span>', '<span>пройдено</span>')
extra_css = open(os.path.join(HERE, 'extra.css'), encoding='utf8').read()
headh = headh.replace('</style>', extra_css + '</style>', 1)
eng = open(os.path.join(HERE, 'engine.js'), encoding='utf8').read()
out = headh + '<script>var CFG=' + json.dumps(CFG, ensure_ascii=False, separators=(',', ':')) + ';\n</script><script>\n' + eng + '\n</script></body></html>\n'
open(os.path.join(ROOT, 'apps', 'ruth.html'), 'w', encoding='utf8').write(out)
print('apps/ruth.html:', len(ITEMS), 'tasks ·', ', '.join(f'{k} {v}' for k, v in cnt.items()), '·', len(out) // 1024, 'KB')

# ▶ Practise links on the 💡 cards
links = {}
TITLE = {i: t for i, t, _ in SECS}
for x in ITEMS:
    c = x.get('card')
    if not c: continue
    L = links.setdefault(c, [])
    if not any(l[1] == x['sec'] for l in L): L.append(['ruth', x['sec'], 'Теория · ' + TITLE[x['sec']].split(' · ')[0]])
json.dump(dict(sorted(links.items())), open(os.path.join(ROOT, 'tools', 'grammar', 'ru-drills.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('tools/grammar/ru-drills.json:', len(links), 'cards linked')
