#!/usr/bin/env python3
"""Builds apps/motion.html — Движение · 趋向 · Bewegung: verbs of motion in Russian, Chinese and German
(French and English in the reference tab only). Uses the engine of Теория (tools/ruth/engine.js).
Run from the repo folder:  python3 tools/motion/build.py      (needs: pip install pypinyin jieba)
Content: tools/motion/data.py · deck corrections: deck_fix.py · study-guide corrections: guide_fix.py
Also writes tools/grammar/{ru,zh,de}-drills-motion.json (▶ Practise on the 💡 cards) — then run python3 tools/build_grammar.py.
"""
import json, os, re, random, html, sys
import jieba, pypinyin
from pypinyin import Style
jieba.setLogLevel(60)
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import data as D
from deck_fix import FIX as DECK
from guide_fix import FIX as GUIDE
random.seed(11)
E = html.escape

NEUTRAL = {'们': 'men', '着': 'zhe', '了': 'le', '的': 'de', '吧': 'ba', '吗': 'ma', '呢': 'ne'}
KEEP = {'我们', '你们', '他们', '她们', '水坑', '回来', '回去', '进来', '进去', '出来', '出去', '上来', '上去', '下来', '下去', '过来', '过去', '起来',
        '带来', '拿来', '拿走', '走开', '起飞', '上班', '下班', '幼儿园'}
PROPER = {'莫斯科', '北京', '中国'}
def toks(s):
    out = []
    for w in jieba.cut(s):
        while len(w) > 1 and w not in KEEP:
            if w[0] in '我你他她猫蛇把从往在' and w[:2] not in KEEP and w[:2] not in ('他们', '她们', '我们', '你们'): out.append(w[0]); w = w[1:]; continue
            if w[-1] in '来去往着了' and w not in KEEP: out.append(w[:-1]); w = w[-1]; continue
            if w[0] in '本只份个' : out.append(w[0]); w = w[1:]; continue
            break
        out.append(w)
    # merge again: a split like 水|来 stays split; re-join tokens that jieba split from KEEP words is not needed
    out = [t for t in out if t]
    k = 0
    while k < len(out) - 1:   # 爬下|来 → 爬|下来, 飞进|来 → 飞|进来
        if len(out[k]) > 1 and out[k][-1] in '上下进出回过起' and out[k + 1] in ('来', '去'):
            out[k:k + 2] = [out[k][:-1], out[k][-1] + out[k + 1]]
        k += 1
    if '南飞' in out: i = out.index('南飞'); out[i:i + 1] = ['南', '飞']
    return out
def py(s):
    full = [x[0] for x in pypinyin.pinyin(s, style=Style.TONE)]
    pos, out = 0, []
    for w in toks(s):
        syl = full[pos:pos + len(w)]; pos += len(w)
        if re.fullmatch(r'[。，！？、：；“”]+', w):
            if out: out[-1] += {'。': '.', '，': ',', '！': '!', '？': '?', '：': ':', '；': ';'}.get(w[0], '')
            continue
        for k, ch in enumerate(w):
            if ch in NEUTRAL and (len(w) == 1 or k > 0): syl[k] = NEUTRAL[ch]
            if ch == '子' and k > 0: syl[k] = 'zi'
            if ch == '户' and k > 0: syl[k] = 'hu'
            if ch == '上' and k > 0 and k == len(w) - 1 and len(w) > 1: syl[k] = 'shang'
        word = syl[0] + ''.join(("'" + x if x[:1] in 'aāáǎàoōóǒòeēéěè' and not (w[i + 1] == '儿' and i + 2 == len(w)) else x) for i, x in enumerate(syl[1:]))
        if w.endswith('儿') and len(w) > 1: word = word[:len(word) - len(syl[-1])] + 'r'
        if w in PROPER: word = word[:1].upper() + word[1:]
        if w == '们' and out: out[-1] += word; continue
        out.append(word)
    t = ' '.join(out)
    return t[:1].upper() + t[1:]

ITEMS, ERRS = [], []
SECS = [
 ('ru1', 'Идти или ходить · One way or many', 'идти/ходить, ехать/ездить, нести/носить… in context'),
 ('ru2', 'Приставки · Prefixes', 'при-, у-, в-, вы-, под-, от-, пере-, про-, до-, за-, об-, с-, раз-'),
 ('ru3', 'Предлог и падеж · Preposition + case', 'вошёл в комнату, вышел из дома, подошёл к окну…'),
 ('ru4', 'Вид · Aspect of prefixed verbs', 'пришёл / приходил, сходить, пойти, походить'),
 ('ru5', 'Формы · Forms', 'приду, вошёл, подъехал, вынес — type the form'),
 ('zh1', '来 还是 去 · 来 or 去', 'Towards or away from the speaker'),
 ('zh2', '趋向补语 · Direction complements', '进来, 出去, 上去, 下来, 回去, 过来, 起来…'),
 ('zh3', '语序 · Chinese word order', 'Build the sentence: where the place and the object go'),
 ('x1', 'Русский → 中文 · Deck sentences', 'Your flashcard sentences; the wrong options include the deck’s original versions'),
 ('de1', 'hin oder her · German hin/her', 'herein / hinein, herauf / hinauf…'),
 ('de2', 'gehen, fahren, fliegen · German verbs', 'Which German verb matches the Russian one?'),
 ('de3', 'Trennbare Verben · German word order', 'Build the sentence: separable verbs, Perfekt with sein'),
 ('de4', 'Русский → Deutsch', 'сойти с поезда → aussteigen, переехать → umziehen…'),
 ('pl', 'Ставить · stellen · 放 — placing things', 'ставить / класть / сажать / вешать in Russian, German and Chinese'),
 ('rec', 'Из ваших записей · From your recordings', 'Prefixed verbs of motion in sentences from Аудирование'),
]
TITLE = {a: b for a, b, _ in SECS}

def mc(sec, i, q, opts, ex, card='', ctx=None, ctx2=None, ql='en', cl='ru', ol='ru', opt2=None):
    o = [{'ru': x} for x in opts]
    if opt2:
        for k, v in enumerate(opt2):
            if v: o[k]['fr'] = v
    x = {'id': f'{sec}-{i}', 'sec': sec, 'k': 'mc', 'card': card, 'q': q, 'opts': o, 'a': 0, 'ex': {'ru': ex}, 'ql': ql, 'cl': cl, 'ol': ol, 'ofl': 'zh-Latn'}
    if ctx: x['ctx'] = ctx
    if ctx2: x['ctx2'] = ctx2
    ITEMS.append(x)

# ---- Russian ----
for i, (s, a, b, ex) in enumerate(D.RU1):
    mc('ru1', i, 'Choose the verb', [a, b], ex, 'dvizhenie-obzor', ctx=s)
for i, (s, a, b, c, d, ex) in enumerate(D.RU2):
    mc('ru2', i, 'Choose the prefixed verb', [a, b, c, d], ex, 'dvizhenie-pristavki', ctx=s)
for i, (s, a, b, c, d, ex) in enumerate(D.RU3):
    mc('ru3', i, 'Complete with the right preposition and case', [a, b, c, d], ex, 'predlogi-padezhi', ctx=s)
for i, (s, a, b, ex) in enumerate(D.RU4):
    mc('ru4', i, 'Choose the aspect', [a, b], ex, 'dvizhenie-pristavki', ctx=s)
for i, (q, a, wr, ex) in enumerate(D.RU4_MEAN):
    mc('ru4', 'm%d' % i, q, [a] + wr, ex, 'dvizhenie-pristavki', ql='ru', ol='en')

# ---- Russian forms ----
VOW = 'аеёиоуыэюя'
def pre_join(p, base):
    if base == 'идти':
        if p == 'при': return 'при'
        return p + ('о' if p[-1] not in VOW else '')
    if base == 'ехать':
        return p + ('ъ' if p[-1] not in VOW else '')
    return p
FORMS = {}   # word → (base, prefix, slot)
def forms_of(base, p):
    t = D.FORM_BASES[base]; j = pre_join(p, base); out = {}
    if base == 'идти':
        inf = 'прийти' if p == 'при' else j + 'йти'
        fut = [('при' + f[1:] if p == 'при' else j + f) for f in t['fut']]   # при+йду → приду
        past = [j + f for f in t['past']]
        if p == 'вы': past = ['вышел', 'вышла', 'вышло', 'вышли']
        imp = 'приди' if p == 'при' else j + t['imp']
    else:
        inf = j + base; fut = [j + f for f in t['fut']]; imp = (j + t['imp']) if t['imp'] else None
        past = [j + f for f in t['past']]
        if p == 'вы': past = [w.replace('ё', 'е') for w in past]
    if p == 'вы': fut = [w.replace('ё', 'е') for w in fut]   # вы- takes the stress: вы́йдешь, вы́несешь, вы́везет
    out['inf'] = inf
    for k, w in zip(['я', 'ты', 'он/она', 'мы', 'вы', 'они'], fut): out['fut:' + k] = w
    for k, w in zip(['он', 'она', 'оно', 'они'], past): out['past:' + k] = w
    if imp: out['imp'] = imp
    return out
def ru5_note(b, p, slot, f):
    """One spelling/form note that actually applies to this verb form."""
    w = f[slot]
    n = []
    if p == 'вы':
        other = [TABLE[k].get(slot, '') for k in TABLE if k[0] == b and k[1] != 'вы']
        n.append('вы- takes the stress: вы́' + w[2:] + (', so ё becomes е (cf. ' + next(o for o in other if 'ё' in o) + ').' if any('ё' in o for o in other) else '.'))
    if b == 'идти' and p and p[-1] not in 'аеиоуыэюя' and p != 'вы':
        n.append('After a consonant prefix, идти inserts о: ' + p + ' + о + йти = ' + p + 'ойти, ' + p + 'ошёл.')
    if b == 'идти' and p == 'при': n.append('прийти keeps й only in the infinitive: приду, пришёл.')
    if b == 'ехать' and p and p[-1] not in 'аеиоуыэюя': n.append('ъ before е after a consonant prefix: ' + p + 'ъехать.')
    if not n:
        stem = {'идти': 'идти → иду/шёл', 'ехать': 'ехать → еду/ехал', 'лететь': 'лететь → лечу/летишь', 'нести': 'нести → несу/нёс',
                'везти': 'везти → везу/вёз', 'вести': 'вести → веду/вёл', 'бежать': 'бежать → бегу/бежишь/бегут', 'плыть': 'плыть → плыву/плыл'}.get(b, b)
        what = {'fut': 'it is perfective, so these "present" endings mean future', 'past': 'the past tense keeps the base\'s past stem', 'imp': 'the imperative is built from the future stem'}[slot.split(':')[0]]
        n.append('The prefixed verb conjugates like its base (' + stem + '); ' + what + '.')
    return ' '.join(n)
SLOT = {'fut:я': 'я · будущее', 'fut:ты': 'ты · будущее', 'fut:он/она': 'он/она · будущее', 'fut:мы': 'мы · будущее', 'fut:вы': 'вы · будущее', 'fut:они': 'они · будущее',
        'past:он': 'он · прошедшее', 'past:она': 'она · прошедшее', 'past:оно': 'оно · прошедшее', 'past:они': 'они · прошедшее', 'imp': 'ты · повелительное'}
TABLE = {}
for base, t in D.FORM_BASES.items():
    for p in t['pre']:
        f = forms_of(base, p); TABLE[(base, p)] = f
        for slot, w in f.items():
            FORMS.setdefault(w, (base, p, slot))
pool = [(b, p) for (b, p) in TABLE]
random.shuffle(pool); n = 0
for (b, p) in pool:
    if n >= 72: break
    f = TABLE[(b, p)]
    for slot in random.sample([s for s in f if s != 'inf'], 2):
        ITEMS.append({'id': f'ru5-{b}-{p}-{slot}', 'sec': 'ru5', 'k': 'type', 'card': 'dvizhenie-pristavki', 'q': f'{f["inf"]} → {SLOT[slot]}',
                      'acc': [f[slot]], 'ex': {'ru': ru5_note(b, p, slot, f)}, 'ql': 'ru'})
        n += 1

# ---- Chinese ----
for i, (sit, s, a, ex) in enumerate(D.ZH1):
    b = '去' if a == '来' else '来'
    mc('zh1', i, sit, [a, b], ex, 'simple-dir', ctx=s, cl='zh', ol='zh')
for i, (sit, s, a, b, c, d, ex) in enumerate(D.ZH2):
    mc('zh2', i, sit, [a, b, c, d], ex, 'compound-dir', ctx=s, cl='zh', ol='zh')
for i, (ru, tiles, extra, alts) in enumerate(D.ZH3):
    full = ''.join(tiles)
    ITEMS.append({'id': f'zh3-{i}', 'sec': 'zh3', 'k': 'build', 'card': 'compound-dir', 'q': ru, 'ql': 'ru', 'tiles': tiles, 'extra': extra, 'sep': '', 'tl': 'zh',
                  'acc': [full] + alts, 'py': py(full), 'ex': {'ru': ''}})
for i, (ru, a, b, c, ex) in enumerate(D.X1):
    mc('x1', i, ru, [a, b, c], ex, 'compound-dir', ql='ru', ol='zh', opt2=[py(a), None, None])

# ---- German ----
for i, (sit, s, a, wr, ex) in enumerate(D.DE1):
    mc('de1', i, sit, [a] + wr, ex, 'hin-her', ctx=s, ql='de', cl='de', ol='de')
for i, (s, a, wr, ex) in enumerate(D.DE2):
    mc('de2', i, 'Choose the verb' if '___' in s else s, [a] + wr, ex, 'richtung-ort', ctx=s if '___' in s else None, cl='de', ol='de')
for i, (ru, tiles, extra, alts) in enumerate(D.DE3):
    if tiles and tiles[-1] in '.!?' and len(tiles) > 1: tiles = tiles[:-2] + [tiles[-2] + tiles[-1]]   # keep the full stop on the last word
    alts = [a.replace(' .', '.').replace(' !', '!').replace(' ?', '?') for a in alts]
    full = ' '.join(tiles)
    ITEMS.append({'id': f'de3-{i}', 'sec': 'de3', 'k': 'build', 'card': 'hin-her', 'q': ru, 'ql': 'ru', 'tiles': tiles, 'extra': extra, 'sep': ' ', 'tl': 'de',
                  'acc': [full] + alts, 'ex': {'ru': ''}})
for i, (ru, a, b, c, d, ex) in enumerate(D.DE4):
    mc('de4', i, ru, [a, b, c, d], ex, 'hin-her', ql='ru', ol='de')

# ---- placement ----
CARDPL = {'ru': 'stoyat-postavit', 'de': 'stellen-stehen', 'zh': 'ba-basic'}
for i, (lg, s, a, wr, ex) in enumerate(D.PL):
    mc('pl', i, {'ru': 'Выберите глагол', 'de': 'Wähle das Verb', 'zh': '选择动词'}[lg], [a] + wr, ex, CARDPL[lg], ctx=s, ql={'ru': 'ru', 'de': 'de', 'zh': 'zh'}[lg], cl=lg, ol=lg)

# ---- from the user's recordings (Аудирование) ----
CONFLICT = [{'с', 'вы'}, {'пере', 'при'}, {'у', 'с'}, {'вы', 'у'}, {'при', 'за'}, {'в', 'за'}, {'про', 'пере'}, {'под', 'при'}, {'от', 'у'}, {'до', 'при'}, {'про', 'у'}]
def clash(a, b): return any(a in c and b in c for c in CONFLICT)
try:
    s = open(os.path.join(ROOT, 'apps', 'rul.html'), encoding='utf8').read()
    i = s.find('id="lessonsData"'); i = s.find('>', i) + 1; j = s.find('</script>', i)
    L = json.loads(s[i:j])
    cands = []
    for les in L:
        for k, se in enumerate(les.get('sents', [])):
            ru, fr = se.get('ru', ''), se.get('fr', '')
            if not ru or not fr or len(ru) > 170 or len(ru) < 25: continue
            for m in re.finditer(r'[А-Яа-яЁё]+', ru):
                w = m.group(0); lw = w.lower()
                if lw in FORMS:
                    cands.append((les['id'], k, ru, fr, m.start(), m.end(), w, FORMS[lw])); break
    random.shuffle(cands)
    if os.environ.get('REC_DUMP'):
        for c in cands: print('REC', f'{c[0]}-{c[1]}', c[6], '|', c[2][:150])
    ok_ids = set(getattr(D, 'REC_OK', []))
    if ok_ids: cands = [c for c in cands if f'{c[0]}-{c[1]}' in ok_ids]
    seen_p, seen_l, n = {}, {}, 0
    for (lid, k, ru, fr, a, b, w, (base, p, slot)) in cands:
        if n >= 60: break
        if not ok_ids and (seen_p.get((base, p), 0) >= 2 or seen_l.get(lid, 0) >= 3): continue
        others = [q for q in D.FORM_BASES[base]['pre'] if q != p and not clash(p, q) and slot in TABLE[(base, q)]]
        if len(others) < 3: continue
        dis = [TABLE[(base, q)][slot] for q in random.sample(others, 3)]
        cap = (lambda x: x[:1].upper() + x[1:]) if w[:1].isupper() else (lambda x: x)
        gap = ru[:a] + '___' + ru[b:]
        mc('rec', f'{lid}-{k}', 'Choose the verb (the French translation shows the meaning)', [cap(w.lower())] + [cap(x) for x in dis],
           f'{w}: {base} with {p}- ({SLOT.get(slot, "infinitive")}).', 'dvizhenie-pristavki', ctx=gap, ctx2=fr)
        seen_p[(base, p)] = seen_p.get((base, p), 0) + 1; seen_l[lid] = seen_l.get(lid, 0) + 1; n += 1
except Exception as e:
    ERRS.append(f'recordings: {e!r}')

# ---------- reference tab ----------
def table(head, rows, langs):
    return '<div class="sc"><table><thead><tr>' + ''.join(f'<th>{E(h)}</th>' for h in head) + '</tr></thead><tbody>' + ''.join(
        '<tr>' + ''.join(f'<td lang="{l}">{E(c)}</td>' for c, l in zip(r, langs)) + '</tr>' for r in rows) + '</tbody></table></div>'
ref = ('<div class="rnav"><a href="#m-sys">Система</a> · <a href="#m-cross">RU · 中文 · DE · FR · EN</a> · <a href="#m-pref">Приставки</a> · <a href="#m-place">Ставить / 放 / stellen</a> · '
       '<a href="#m-zh">来 / 去</a> · <a href="#m-deck">Deck corrections</a> · <a href="#m-guide">Study guide</a></div>')
ref += ('<h3 id="m-sys">How the three systems differ</h3>'
        '<p><b>Russian</b> encodes the <i>manner</i> of movement (идти on foot, ехать by vehicle, лететь…), the <i>direction type</i> (one way: идти / many ways or habit: ходить), '
        'the <i>path</i> with a prefix (при-, вы-, пере-…) and <i>aspect</i> (прийти / приходить). <b>Chinese</b> encodes the path with a direction complement (进, 出, 上, 下, 回, 过, 起) '
        'and the <i>speaker’s position</i> with 来 (towards me) / 去 (away from me); it has no grammatical one-way/many-ways contrast (habit: 常; back and forth: V来V去). '
        '<b>German</b> uses separable particles for the path (ein-, aus-, über-, vorbei-…) and <i>hin</i> (away) / <i>her</i> (towards the speaker) — close to Chinese 去 / 来 — '
        'and, like Russian, distinguishes gehen (on foot) and fahren (by vehicle). French and English mostly put the path in the verb (entrer, sortir, traverser) or in a particle (go in, come out).</p>'
        '<p><b>Placing things:</b> Russian and German both distinguish upright / flat / sitting / hanging (ставить – stellen, класть – legen, сажать – setzen, вешать – hängen); '
        'Chinese uses 放 for most of them and 挂 for hanging; French and English mostly use one verb (mettre, poser / put).</p>')
ref += '<h3 id="m-cross">Russian · 中文 · Deutsch · français · English</h3><p class="bi">French and English are for reference only.</p>' + table(
    ['Русский', '中文', 'Deutsch', 'français', 'English'], D.REF, ['ru', 'zh', 'de', 'fr', 'en'])
ref += '<h3 id="m-pref">Prefixes ↔ Chinese complements ↔ German particles</h3>' + table(
    ['Приставка', 'meaning', '中文', 'Deutsch', 'français', 'English'], D.PREF, ['ru', 'en', 'zh', 'de', 'fr', 'en'])
ref += '<h3 id="m-place">Ставить / класть · 放 / 挂 · stellen / legen</h3>' + table(['Русский', '中文', 'Deutsch', 'français', 'English'], D.PLACE, ['ru', 'zh', 'de', 'fr', 'en'])
ref += ('<h3 id="m-zh">Chinese: where the place and the object go</h3><ul>'
        '<li>Place between the complement and 来/去: 进<b>房间</b>来, 上<b>二楼</b>去, 回<b>家</b>去 (never *进来房间).</li>'
        '<li>An object can go before 来/去 or after the whole complement: 拿出<b>一本书</b>来 / 拿出来<b>一本书</b>; with 把 it goes first: 把<b>书</b>拿出来.</li>'
        '<li>Process vs result: 往树上爬 (is climbing up) — 爬上树去了 (has climbed up).</li>'
        '<li>来/去 depend only on where the speaker is: 进来 (I am inside), 进去 (I am outside).</li></ul>')
dk = [(f, b, why) for f, (b, why) in DECK.items()]
ref += '<h3 id="m-deck">Deck corrections (CHINESE101::语法::chru)</h3><p class="bi">' + str(len(dk)) + ' notes changed. The corrected deck keeps the same note IDs, so importing it into Anki updates the cards in place; changed notes get the tag исправлено.</p>'
orig = {}
for ln in open(os.path.join(HERE, 'src', 'deck-original.txt'), encoding='utf8').read().split('\n'):
    p = ln.split('\t')
    if len(p) > 4 and not ln.startswith('#'): orig[p[3]] = p[4]
ref += '<div class="sc"><table><thead><tr><th>Карточка</th><th>Было</th><th>Стало</th><th>Why</th></tr></thead><tbody>' + ''.join(
    f'<tr><td lang="ru">{E(f)}</td><td lang="zh">{E(orig.get(f, ""))}</td><td lang="zh">{E(b)}</td><td>{E(w)}</td></tr>' for f, b, w in dk) + '</tbody></table></div>'
g = open(os.path.join(HERE, 'Russian-verbs-of-movement-guide-corrected.txt'), encoding='utf8').read()
parts = re.split(r'\n=+\n(PART [^\n]+|FINAL CONCEPTUAL MODEL[^\n]*)\n=+\n', g)
ref += '<h3 id="m-guide">Study guide (corrected)</h3><p class="bi">Corrections and additions:</p><ul>' + ''.join(f'<li>{E(w)}</li>' for _, _, w in GUIDE) + '</ul>'
ref += f'<details class="hn"><summary>{E(parts[0].strip().splitlines()[0])}</summary></details>'
for k in range(1, len(parts) - 1, 2):
    ref += f'<details class="hn"><summary>{E(parts[k].title())}</summary><div class="guide">{E(parts[k + 1].strip())}</div></details>'

# ---------- write ----------
for e in ERRS: print('!', e)
cnt = {}
for x in ITEMS: cnt[x['sec']] = cnt.get(x['sec'], 0) + 1
secs = [{'id': i, 't': t, 'd': d} for i, t, d in SECS if cnt.get(i)]
META = {'key': 'motion-v1', 'f': 'motion', 'src': 'Движение · Motion', 'langs': False, 'ql': 'en', 'exl': 'en',
        'ui': {'sections': 'Sections', 'all': 'All', 'none': 'None', 'perRound': 'Questions per round', 'start': 'Start ▶', 'review': 'Review', 'due': 'due',
               'pickSec': 'Choose at least one section.', 'check': 'Check', 'skip': 'Skip', 'next': 'Next ▶', 'card': '💡 Explain', 'right': 'Right', 'wrong': 'Not quite',
               'typeHere': 'Type the answer', 'roundDone': 'Round finished', 'again': 'Again ▶', 'noMist': 'No mistakes 👍', 'redo': 'Redo mistakes',
               'stSec': 'Section', 'stSeen': 'Seen', 'stKnown': 'Learned', 'stAcc': 'Accuracy', 'stTotal': 'Answers', 'stNote': '“Learned” = right twice in a row.',
               'buildHint': 'Tap the blocks in order (Backspace takes one back)', 'h1': 'Движение · 趋向 · Bewegung <small>· verbs of motion</small>'}}
CFG = {'meta': META, 'secs': secs, 'items': ITEMS, 'ref': ref}
headh = open(os.path.join(ROOT, 'tools', 'zhdrills', 'head.html'), encoding='utf8').read()
headh = headh.replace('<html lang="zh">', '<html lang="en">')
headh = re.sub(r'<title>.*?</title>', '<title>Движение · 趋向 · Bewegung</title>', headh)
headh = headh.replace('✏️ Practise</button>', '✏️ Practise</button>').replace('📖 Rules', '📖 Reference')
css = open(os.path.join(ROOT, 'tools', 'ruth', 'extra.css'), encoding='utf8').read() + '\n.guide{white-space:pre-wrap;font-size:.92rem;line-height:1.5;margin-top:6px}.ref td[lang=zh],.opt [lang=zh],.qsent[lang=zh]{font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif}\n'
headh = headh.replace('</style>', css + '</style>', 1)
eng = open(os.path.join(ROOT, 'tools', 'ruth', 'engine.js'), encoding='utf8').read()
out = headh + '<script>var CFG=' + json.dumps(CFG, ensure_ascii=False, separators=(',', ':')) + ';\n</script><script>\n' + eng + '\n</script></body></html>\n'
open(os.path.join(ROOT, 'apps', 'motion.html'), 'w', encoding='utf8').write(out)
print('apps/motion.html:', len(ITEMS), 'tasks ·', ', '.join(f'{k} {v}' for k, v in cnt.items()), '·', len(out) // 1024, 'KB')

# ▶ Practise links on the 💡 cards of each language
LANG_OF = {'ru1': 'ru', 'ru2': 'ru', 'ru3': 'ru', 'ru4': 'ru', 'ru5': 'ru', 'rec': 'ru', 'zh1': 'zh', 'zh2': 'zh', 'zh3': 'zh', 'x1': 'zh', 'de1': 'de', 'de2': 'de', 'de3': 'de', 'de4': 'de'}
links = {'ru': {}, 'zh': {}, 'de': {}}
for x in ITEMS:
    c = x.get('card')
    lg = LANG_OF.get(x['sec']) or {'stoyat-postavit': 'ru', 'stellen-stehen': 'de', 'ba-basic': 'zh'}.get(c)
    if not c or not lg: continue
    L = links[lg].setdefault(c, [])
    if not any(l[1] == x['sec'] for l in L): L.append(['motion', x['sec'], 'Движение · ' + TITLE[x['sec']]])
for lg, d in links.items():
    json.dump(dict(sorted(d.items())), open(os.path.join(ROOT, 'tools', 'grammar', f'{lg}-drills-motion.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('Practise links:', {k: len(v) for k, v in links.items()})
