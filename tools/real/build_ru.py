"""Russian: real-ru.json (Живая речь drills) and the missing lessons of ruend-data.json.
Run from the repo root:  python3 tools/real/build_ru.py  [path to russian-dictionary/verbs.csv]
The aspect partners come from the OpenRussian dictionary (github.com/Badestrand/russian-dictionary, CC BY-SA 4.0)."""
import csv, hashlib, json, os, random, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus
import rumorph as R
from common import write_json, cap, word_spans_ru, gloss_trim, vocab_block

random.seed(7)
E = R.E
VERBS_CSV = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ext/russian-dictionary/verbs.csv'

recs, lines, LES = corpus.ru_corpus()


# ---------- tokens of every line, with a parse each ----------
def tokens(l):
    out = []
    for k, w in enumerate(l['w']):
        a, b = w[0], w[1]
        word = l['t'][a:b]
        f = l['forms'][w[4]] if len(w) > 4 and w[4] < len(l['forms']) else None
        lem = f[1] if f else None
        p = R.parse(word, lem) if re.search('[А-Яа-яЁё]', word) else None
        out.append(dict(k=k, a=a, b=b, w=word, p=p, lem=lem, gl=f[2] if f else '', t0=w[2], t1=w[3]))
    ps = R.agree([x['w'] for x in out], [x['p'] for x in out])
    for x, p in zip(out, ps):
        x['p'] = p
    return out


TOK = [tokens(l) for l in lines]
print('tokens parsed', sum(len(t) for t in TOK))


def item(li, a, b, ans, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], tr=l['tr'], a=a, b=b, ans=ans)
    d.update({k: v for k, v in kw.items() if v not in (None, '', [])})
    return d


def has(t, *gs):
    return t['p'] is not None and all(g in t['p'].tag for g in gs)


TRIG_IMPF_INF = {'начать', 'начинать', 'стать', 'продолжать', 'продолжить', 'перестать', 'переставать', 'кончить', 'заканчивать', 'закончить',
                 'бросить', 'бросать', 'прекратить', 'прекращать', 'привыкнуть', 'привыкать', 'отвыкнуть', 'уставать', 'устать', 'учиться', 'научиться', 'надоесть', 'полюбить', 'любить', 'нравиться'}
REPEAT = re.compile(r'\b(каждый|каждую|каждое|каждые|часто|обычно|всегда|иногда|постоянно|регулярно|никогда|раньше|по утрам|по вечерам|время от времени)\b', re.I)
ONCE = re.compile(r'\b(вдруг|сразу|наконец|внезапно|уже|неожиданно)\b', re.I)


# ---------- 1. aspect ----------
def load_pairs():
    P = {}
    with open(VERBS_CSV, encoding='utf-8') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            v = E(row['bare'])
            asp = row['aspect']
            parts = [E(x.strip()) for x in (row['partner'] or '').replace(';', ',').split(',') if x.strip()]
            P.setdefault(v, dict(asp=asp, partners=parts, en=(row['translations_en'] or '').split(',')[0].strip()))
    return P


PAIRS = load_pairs()


def verb_parse(lemma, aspect):
    for p in R.M.parse(lemma):
        if p.tag.POS == 'INFN' and E(p.normal_form) == E(lemma) and aspect in p.tag:
            return p
    for p in R.M.parse(lemma):
        if p.tag.POS == 'INFN':
            return p
    return None


def same_form(src, partner_inf):
    """the partner verb in the grammatical form of src (past / infinitive / imperative)"""
    t = src.tag
    if t.POS == 'INFN':
        return partner_inf.word
    want = set()
    if 'past' in t:
        want = {'VERB', 'past', 'indc', t.number} | ({t.gender} if t.number == 'sing' else set())
    elif 'impr' in t:
        want = {'VERB', 'impr', t.number} | ({'excl'} if 'excl' in t else set())
    else:
        return None
    try:
        f = partner_inf.inflect(want)
    except Exception:
        f = None
    return f.word if f else None


def aspect_items():
    out = []
    for li, toks in enumerate(TOK):
        for j, t in enumerate(toks):
            p = t['p']
            if not p or not (p.tag.POS == 'INFN' or (p.tag.POS == 'VERB' and ('past' in p.tag or 'impr' in p.tag))):
                continue
            lem = E(p.normal_form)
            info = PAIRS.get(lem)
            if not info or not info['partners'] or info['asp'] not in ('perfective', 'imperfective'):
                continue
            mine = 'perf' if info['asp'] == 'perfective' else 'impf'
            if (mine == 'perf') != ('perf' in p.tag):
                continue
            other = None
            for cand in info['partners']:
                ci = PAIRS.get(cand)
                if ci and ci['asp'] != info['asp']:
                    other = cand
                    break
            if not other:
                continue
            op = verb_parse(other, 'impf' if mine == 'perf' else 'perf')
            if not op:
                continue
            alt = same_form(p, op)
            if not alt or E(alt) == E(t['w']):
                continue
            if t['w'][0].isupper():
                alt = alt[0].upper() + alt[1:]
            # what in the context points to the aspect
            why = []
            prev = [E(x['p'].normal_form) for x in toks[max(0, j - 3):j] if x['p']]
            if p.tag.POS == 'INFN' and any(x in TRIG_IMPF_INF for x in prev):
                why.append('phase')
            if p.tag.POS == 'INFN' and any(x in ('нельзя', 'не') for x in [E(y['w']) for y in toks[max(0, j - 2):j]]) and mine == 'impf':
                why.append('neg')
            if REPEAT.search(lines[li]['t']):
                why.append('rep')
            if ONCE.search(lines[li]['t']) and mine == 'perf':
                why.append('once')
            form = 'inf' if p.tag.POS == 'INFN' else 'past' if 'past' in p.tag else 'imp'
            out.append(item(li, t['a'], t['b'], t['w'], o=[t['w'], alt], x='asp-' + mine, f=form, why=why,
                            h=('НСВ ' + (lem if mine == 'impf' else other) + ' / СВ ' + (other if mine == 'impf' else lem)),
                            en=info['en']))
    return out


# ---------- 2. verbs of motion ----------
ROOTS = {  # base lemma (unprefixed) -> pair partner, kind
    'идти': ('ходить', 'uni'), 'ходить': ('идти', 'multi'), 'ехать': ('ездить', 'uni'), 'ездить': ('ехать', 'multi'),
    'бежать': ('бегать', 'uni'), 'бегать': ('бежать', 'multi'), 'лететь': ('летать', 'uni'), 'летать': ('лететь', 'multi'),
    'плыть': ('плавать', 'uni'), 'плавать': ('плыть', 'multi'), 'нести': ('носить', 'uni'), 'носить': ('нести', 'multi'),
    'вести': ('водить', 'uni'), 'водить': ('вести', 'multi'), 'везти': ('возить', 'uni'), 'возить': ('везти', 'multi'),
    'тащить': ('таскать', 'uni'), 'таскать': ('тащить', 'multi'), 'лезть': ('лазить', 'uni'), 'лазить': ('лезть', 'multi'),
    'ползти': ('ползать', 'uni'), 'ползать': ('ползти', 'multi'), 'катить': ('катать', 'uni'), 'катать': ('катить', 'multi'),
    'гнать': ('гонять', 'uni'), 'гонять': ('гнать', 'multi'), 'брести': ('бродить', 'uni'), 'бродить': ('брести', 'multi')}
# prefixed verbs are built on these stems (the -йти / -езжать / -бегать ... variants of the roots)
STEMS = {'йти': 'идти', 'ходить': 'ходить', 'ехать': 'ехать', 'езжать': 'ездить', 'бежать': 'бежать', 'бегать': 'бегать',
         'лететь': 'лететь', 'летать': 'летать', 'плыть': 'плыть', 'плывать': 'плавать', 'нести': 'нести', 'носить': 'носить',
         'вести': 'вести', 'водить': 'водить', 'везти': 'везти', 'возить': 'возить', 'тащить': 'тащить', 'таскивать': 'таскать',
         'лезть': 'лезть', 'лезать': 'лазить', 'ползти': 'ползти', 'ползать': 'ползать', 'катить': 'катить', 'катывать': 'катать',
         'гнать': 'гнать', 'гонять': 'гонять', 'брести': 'брести', 'бродить': 'бродить'}
# the one-way / round-trip contrast only for literal movement: these roots, and not in idioms (идёт речь, шли дожди …)
LITERAL = {'идти', 'ходить', 'ехать', 'ездить', 'бежать', 'бегать', 'лететь', 'летать', 'плыть', 'плавать'}
FIGURATIVE = re.compile(r'(ущерб|развити|вперёд|вперед|дальше|протест|речь|дожд|снег|войн|врем|процесс|дело|дела|разговор|переговор|борьб|работ|жизн|фильм|спектакл|сериал|передач|игр[аы]|торгов|реформ|лечени|срок|отсч[её]т|ремонт|строительств|суд|час[аы]? иду|идёт к|идут к|шло к|пошл[аио] на|пойти на|ид[её]т на|по плану|в ход|на пользу|на уступк|на компромисс|на сделк|на риск|навстречу|на смену|на выборы|в армию|в политику|ходить в школ|ход[ия]т слух)', re.I)
PERSONS = {'я', 'ты', 'он', 'она', 'мы', 'вы', 'они', 'все', 'кто', 'люди', 'каждый'}
DIRECTION = {'в', 'во', 'на', 'к', 'ко', 'домой', 'туда', 'сюда', 'обратно', 'назад', 'пешком', 'по', 'из', 'через', 'мимо', 'вдоль', 'навстречу', 'куда', 'откуда', 'вперёд', 'вперед', 'отсюда', 'оттуда', 'вокруг', 'ко'}
PREF = ['в', 'вы', 'за', 'при', 'у', 'по', 'под', 'от', 'пере', 'про', 'до', 'об', 'с', 'раз', 'вз']
VAR = {'в': ['во', 'въ'], 'под': ['подо', 'подъ'], 'от': ['ото', 'отъ'], 'об': ['обо', 'объ'], 'с': ['со', 'съ'], 'раз': ['разо', 'разъ', 'рас'], 'вз': ['взо', 'взъ', 'вс']}
CANON = {v: k for k, vs in VAR.items() for v in vs}


def split_motion(lemma):
    """('за', 'йти', 'идти') for зайти; reflexive -ся kept off"""
    lem = E(lemma)
    if lem.endswith('ся'):
        lem = lem[:-2]
    for st in sorted(STEMS, key=len, reverse=True):
        if lem.endswith(st):
            pre = lem[:-len(st)]
            if pre == '':
                return None
            can = CANON.get(pre, pre)
            if can in PREF:
                return pre, st, STEMS[st]
    return None


def attach(prefix, r):
    """prefix + the rest of a motion verb form, with -о- / -ъ- / -с- where Russian needs them"""
    if prefix in ('в', 'под', 'от', 'об', 'с', 'раз', 'вз'):
        if r[:1] in ('й', 'ш'):
            return prefix + 'о' + r            # войти, подошёл, отошли, сойти, разойтись
        if r[:1] in ('е', 'ё', 'я', 'ю'):
            return prefix + 'ъ' + r            # въехать, подъезжать, объехать, разъехаться
        if prefix in ('раз', 'вз') and r[:1] in 'кпстфхцчшщ':
            return prefix[:-1] + 'с' + r       # растащить, вскатить
    return prefix + r


def known_as(word, base_stem_lemma, prefix):
    for p in R.M.parse(word):
        if not p.is_known or p.tag.POS not in ('VERB', 'INFN', 'GRND', 'PRTF', 'PRTS'):
            continue
        sp = split_motion(p.normal_form)
        if sp and CANON.get(sp[0], sp[0]) == prefix and sp[2] == base_stem_lemma:
            return True
    return False


def motion_items():
    pref_out, pair_out = [], []
    for li, toks in enumerate(TOK):
        for j, t in enumerate(toks):
            p = t['p']
            if not p or p.tag.POS not in ('VERB', 'INFN', 'GRND', 'PRTF'):
                continue
            lem = E(p.normal_form)
            refl = lem.endswith('ся')
            base = lem[:-2] if refl else lem
            w = t['w']
            if base in ROOTS and not refl and p.tag.POS in ('VERB', 'INFN'):
                partner, kind = ROOTS[base]
                if base not in LITERAL or FIGURATIVE.search(lines[li]['t']):
                    continue
                near = [E(x['w']) for x in toks[max(0, j - 2):j + 5]]
                if not any(x in DIRECTION for x in near):
                    continue
                # someone moving: a person (animate noun or personal pronoun) just before, or an imperative / infinitive
                who = any(x['p'] and (('anim' in x['p'].tag and x['p'].tag.POS == 'NOUN') or E(x['w']) in PERSONS) for x in toks[max(0, j - 6):j])
                if not who and not ('impr' in p.tag or p.tag.POS == 'INFN' or p.tag.person in ('1per', '2per')):
                    continue
                op = verb_parse(partner, 'impf')
                if not op:
                    continue
                if p.tag.POS == 'INFN':
                    alt = op.word
                elif 'past' in p.tag or 'impr' in p.tag:
                    alt = same_form(p, op)
                elif p.tag.person and p.tag.number:
                    try:
                        f = op.inflect({'VERB', 'pres', 'indc', p.tag.person, p.tag.number})
                    except Exception:
                        f = None
                    alt = f.word if f else None
                else:
                    alt = None
                if not alt or E(alt) == E(w):
                    continue
                if w[0].isupper():
                    alt = alt[0].upper() + alt[1:]
                why = ['rep'] if REPEAT.search(lines[li]['t']) else []
                uni, multi = (base, partner) if kind == 'uni' else (partner, base)
                pair_out.append(item(li, t['a'], t['b'], w, o=[w, alt], x='mv-' + kind, h=uni + ' / ' + multi, why=why))
                continue
            sp = split_motion(lem)
            if not sp:
                continue
            pre_l, st, root = sp
            lw = E(w)
            # the prefix as written in this form (the lemma's prefix, or its variant: при-шёл, подо-шёл, подъ-ехал, ра-с-…)
            cands = [pre_l] + VAR.get(CANON.get(pre_l, pre_l), []) + [CANON.get(pre_l, pre_l)]
            pw = next((c for c in sorted(set(cands), key=len, reverse=True) if lw.startswith(c)), None)
            if not pw:
                continue
            rest = w[len(pw):]
            can = CANON.get(pre_l, pre_l)
            opts = []
            for alt_p in PREF:
                if alt_p == can:
                    continue
                cand = attach(alt_p, E(rest))
                if known_as(cand, root, alt_p):
                    opts.append(cand)
            if len(opts) < 2:
                continue
            random.shuffle(opts)
            opts = opts[:3]
            up = w[0].isupper()
            gap_ans = w[:len(pw)]
            alts = [c[:len(c) - len(E(rest))] for c in opts]
            if up:
                alts = [x[0].upper() + x[1:] for x in alts]
            pref_out.append(item(li, t['a'], t['a'] + len(pw), gap_ans, o=[gap_ans] + alts, x='mp-' + can, h=root,
                                 full=[E(w)] + opts, en=PAIRS.get(lem, {}).get('en', '')))
    return pref_out, pair_out


# ---------- 3. numbers ----------
def plural_rule(n):
    n = abs(int(n))
    if n % 10 == 1 and n % 100 != 11:
        return 'one'
    if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14:
        return 'few'
    return 'many'


MONTHS = {'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'}


def ordinal_case(n, case):
    from num2words import num2words
    words = num2words(int(n), lang='ru', to='ordinal').split()
    last = words[-1]
    base = next((p for p in R.M.parse(last) if 'masc' in p.tag and 'nomn' in p.tag and p.tag.POS == 'ADJF'), None)
    if not base:
        return None
    if case == 'nomn':
        f = base
    else:
        f = base.inflect({case, 'masc', 'sing'})
    if not f:
        return None
    return ' '.join(words[:-1] + [f.word])


def number_items():
    hear, noun, year = [], [], []
    for li, toks in enumerate(TOK):
        l = lines[li]
        txt = l['t']
        for m in re.finditer(r'(?<![\d,.])(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d{2,7})(?![\d,.%])', txt):
            num = re.sub(r'\D', '', m.group(1))      # "300 000" is one number
            if len(num) >= 2:
                hear.append(item(li, m.start(), m.end(), num, x='num-hear'))
        # years: в 1996 году / с 1991 года / к 2000 году
        for m in re.finditer(r'\b(?:(в|во|с|со|до|к|по|после|около|начала|конца|середины|осени|весны|лета|зимы|января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)\s+)?(1[89]\d\d|20[0-4]\d)\s+(год|года|году|годом)\b', txt):
            prep, yr, g = (m.group(1) or '').lower(), m.group(2), m.group(3)
            case = {'года': 'gent', 'годом': 'ablt', 'год': 'accs'}.get(g)
            if g == 'году':
                case = 'datv' if prep in ('к', 'по') else 'loct'
            words = ordinal_case(yr, 'accs' if case == 'accs' else case)
            if case == 'accs':
                words = ordinal_case(yr, 'nomn')
            if not words:
                continue
            a = m.start(2)
            year.append(item(li, a, a + len(yr), words, num=yr, x='num-year-' + case, h=yr + ' ' + g))
        # noun after a number: 5 человек, 3 года, 1000 человек
        for i, t in enumerate(toks):
            if not re.fullmatch(r'\d{1,7}', t['w']) or i + 1 >= len(toks):
                continue
            nx = toks[i + 1]
            if nx['a'] - t['b'] > 1 or not nx['p'] or nx['p'].tag.POS != 'NOUN' or E(nx['w']) in MONTHS:
                continue
            if len(t['w']) == 4 and E(nx['w']).startswith('год'):
                continue
            e = R.ending(nx['w'], nx['p'])
            if not e:
                continue
            rule = plural_rule(t['w'])
            c, nm = nx['p'].tag.case, nx['p'].tag.number
            if c in ('gent', 'gen2') and nm == 'plur' and rule == 'many':
                x = 'nn-many'
            elif c in ('gent', 'gen2') and nm == 'sing' and rule == 'few':
                x = 'nn-few'
            elif c in ('nomn', 'accs') and nm == 'sing' and rule == 'one':
                x = 'nn-one'
            elif c in ('datv', 'ablt', 'loct') and nm == 'plur':
                x = 'nn-obl'
            else:
                continue
            off, end = e
            noun.append(item(li, nx['a'] + off, nx['a'] + off + len(end), end, x=x, h=E(nx['p'].normal_form), n=t['w']))
    return hear, noun, year


# ---------- 4. participles and который ----------
def antecedent(toks, j, num, gen):
    """the noun before the comma in front of token j that agrees in number (and gender in the singular)"""
    for k in range(j - 1, max(-1, j - 6), -1):
        p = toks[k]['p']
        if not p:
            continue
        cands = [x for x in R.M.parse(toks[k]['w']) if x.tag.POS in ('NOUN', 'NPRO') and x.tag.number == num and (num == 'plur' or x.tag.gender == gen or x.tag.gender is None)]
        if cands:
            return k, sorted({x.tag.case for x in cands})
    return None, []


def comma_before(l, toks, j):
    if j == 0:
        return False
    between = l['t'][toks[j - 1]['b']:toks[j]['a']]
    return ',' in between


KOT = {('sing', 'masc'): 'который', ('sing', 'femn'): 'которая', ('sing', 'neut'): 'которое', ('plur', None): 'которые'}


def participle_items():
    to_kot, to_prt = [], []
    for li, toks in enumerate(TOK):
        l = lines[li]
        for j, t in enumerate(toks):
            p = t['p']
            # participle → который
            if p and p.tag.POS == 'PRTF' and 'actv' in p.tag and comma_before(l, toks, j):
                num, gen, case = p.tag.number, p.tag.gender, p.tag.case
                k, cases = antecedent(toks, j - 0, num, gen)
                if k is None or case not in cases:
                    continue
                kot = KOT.get((num, gen if num == 'sing' else None))
                if not kot:
                    continue
                inf = verb_parse(p.normal_form, 'impf' if 'impf' in p.tag else 'perf')
                if not inf:
                    continue
                refl = E(t['w']).endswith(('ся', 'сь'))
                try:
                    if 'pres' in p.tag:
                        v = inf.inflect({'VERB', 'pres', 'indc', '3per', num})
                    else:
                        v = inf.inflect({'VERB', 'past', 'indc', num} | ({gen} if num == 'sing' else set()))
                except Exception:
                    v = None
                if not v:
                    continue
                ans = kot + ' ' + v.word
                to_kot.append(item(li, t['a'], t['b'], ans, x='pk-' + ('pres' if 'pres' in p.tag else 'past'), h=t['w'], src=t['w']))
            # который + verb → participle
            if t['p'] and E(t['w']) in ('который', 'которая', 'которое', 'которые') and j + 1 < len(toks) and comma_before(l, toks, j):
                v = toks[j + 1]
                vp = v['p']
                if not vp or vp.tag.POS != 'VERB' or v['a'] - t['b'] > 1 or E(vp.normal_form) == 'быть':
                    continue
                kp = next((x for x in R.M.parse(t['w']) if 'nomn' in x.tag), None)
                if not kp:
                    continue
                num, gen = kp.tag.number, kp.tag.gender
                if 'pres' in vp.tag and 'impf' in vp.tag:
                    tense = 'pres'
                elif 'past' in vp.tag:
                    tense = 'past'
                else:
                    continue
                k, cases = antecedent(toks, j, num, gen)
                if k is None:
                    continue
                forms = []
                for c in cases:
                    try:
                        f = vp.inflect({'PRTF', 'actv', tense, c, num} | ({gen} if num == 'sing' and gen else set()))
                    except Exception:
                        f = None
                    if f:
                        forms.append(f.word)
                forms = sorted(set(forms))
                if not forms:
                    continue
                to_prt.append(item(li, t['a'], v['b'], forms[0], acc=forms[1:], x='kp-' + tense, h=toks[k]['w'], src=l['t'][t['a']:v['b']]))
    return to_kot, to_prt


# ---------- 5. grammar in real speech ----------
GOV = {  # verb lemma -> case its object takes
    'заниматься': 'ablt', 'интересоваться': 'ablt', 'увлекаться': 'ablt', 'пользоваться': 'ablt', 'руководить': 'ablt', 'управлять': 'ablt',
    'командовать': 'ablt', 'владеть': 'ablt', 'гордиться': 'ablt', 'являться': 'ablt', 'стать': 'ablt', 'становиться': 'ablt', 'считаться': 'ablt',
    'бояться': 'gent', 'избегать': 'gent', 'достигать': 'gent', 'достичь': 'gent', 'добиться': 'gent', 'добиваться': 'gent', 'требовать': 'gent', 'ждать': None,
    'помогать': 'datv', 'помочь': 'datv', 'мешать': 'datv', 'звонить': 'datv', 'позвонить': 'datv', 'верить': 'datv', 'доверять': 'datv',
    'угрожать': 'datv', 'противостоять': 'datv', 'принадлежать': 'datv', 'учиться': 'datv', 'радоваться': 'datv', 'удивляться': 'datv', 'советовать': 'datv',
    'сопротивляться': 'datv', 'подчиняться': 'datv', 'служить': 'datv', 'аплодировать': 'datv'}
CASE_RU = {'nomn': 'nom.', 'gent': 'gen.', 'datv': 'dat.', 'accs': 'acc.', 'ablt': 'instr.', 'loct': 'prep.'}
SVOJ = {'свой', 'своя', 'своё', 'свое', 'свои', 'своего', 'своей', 'своему', 'своим', 'своём', 'своем', 'свою', 'своих', 'своими', 'своею'}

GRAM_TOPICS = [
    ('gerund', 'Деепричастия · verbal adverbs', 'deeprichastiya'),
    ('prtf', 'Причастия · participles', 'prichastiya'),
    ('prts', 'Краткие причастия · short participles', 'kratkie-prichastiya'),
    ('comp', 'Сравнительная степень · comparatives', 'sravnitelnaya'),
    ('cond', 'Условное наклонение (бы) · conditional', 'uslovnoe'),
    ('impr', 'Повелительное наклонение · imperative', 'povelitelnoe'),
    ('kot', 'Который · relative pronoun', 'kotoryj'),
    ('gov', 'Управление · verbs and their case', 'upravlenie'),
    ('net', 'Нет / не было + родительный · genitive of negation', 'otricanie-roditelnyj'),
    ('svoj', 'Свой или его / её / их? · reflexive possessive', 'svoj'),
]


def grammar_items():
    G = defaultdict(list)
    for li, toks in enumerate(TOK):
        l = lines[li]
        for j, t in enumerate(toks):
            p = t['p']
            if not p:
                continue
            tag = p.tag
            lem = E(p.normal_form)
            if tag.POS == 'GRND':
                G['gerund'].append(item(li, t['a'], t['b'], t['w'], h=lem + ' · ' + ('СВ' if 'perf' in tag else 'НСВ') + ' · деепричастие'))
            elif tag.POS == 'PRTF':
                lab = R.gram_label(p)
                if lab:
                    G['prtf'].append(item(li, t['a'], t['b'], t['w'], h=lem + ' · ' + ('действ.' if 'actv' in tag else 'страд.') + ' ' + ('наст.' if 'pres' in tag else 'прош.') + ' · ' + lab.split('·')[-1].strip()))
            elif tag.POS == 'PRTS':
                lab = R.gram_label(p)
                if lab:
                    G['prts'].append(item(li, t['a'], t['b'], t['w'], h=lem + ' · ' + lab.split('·')[-1].strip()))
            elif tag.POS == 'COMP' or ('Cmp2' in tag):
                G['comp'].append(item(li, t['a'], t['b'], t['w'], h=lem + ' · сравнительная степень'))
            elif tag.POS == 'VERB' and 'impr' in tag and 'incl' not in tag:
                G['impr'].append(item(li, t['a'], t['b'], t['w'], h=lem + ' · ' + ('СВ' if 'perf' in tag else 'НСВ') + ' · ' + ('ты' if 'sing' in tag else 'вы')))
            if E(t['w']) == 'бы' and j > 0 and E(toks[j - 1]['w']) not in ('как', 'что', 'кто', 'где', 'куда', 'когда'):
                for x in toks[max(0, j - 3):j] + toks[j + 1:j + 4]:
                    if x['p'] and x['p'].tag.POS == 'VERB' and 'past' in x['p'].tag:
                        G['cond'].append(item(li, x['a'], x['b'], x['w'], h=E(x['p'].normal_form) + ' · с «бы»'))
                        break
            if lem == 'который' and tag.case:
                lab = R.gram_label(p)
                if lab:
                    G['kot'].append(item(li, t['a'], t['b'], t['w'], h='который', g=lab.split('·')[-1].strip()))
            if lem in GOV and GOV[lem] and tag.POS in ('VERB', 'INFN', 'GRND', 'PRTF'):
                want = GOV[lem]
                for x in toks[j + 1:j + 4]:
                    xp = x['p']
                    if not xp:
                        continue
                    if xp.tag.POS == 'PREP':
                        break
                    if xp.tag.POS == 'NOUN' and xp.tag.case == want:
                        e = R.ending(x['w'], xp)
                        if e:
                            G['gov'].append(item(li, x['a'] + e[0], x['a'] + e[0] + len(e[1]), e[1], h=E(xp.normal_form) + ' · after «' + t['w'] + '» (' + CASE_RU[want] + ')', v=lem))
                        break
            if E(t['w']) in ('нет', 'было') and (E(t['w']) == 'нет' or (j > 0 and E(toks[j - 1]['w']) == 'не')):
                for x in toks[j + 1:j + 3]:
                    xp = x['p']
                    if xp and xp.tag.POS == 'NOUN' and xp.tag.case in ('gent', 'gen2'):
                        e = R.ending(x['w'], xp)
                        if e:
                            G['net'].append(item(li, x['a'] + e[0], x['a'] + e[0] + len(e[1]), e[1], h=E(xp.normal_form) + ' · ' + ('мн.' if xp.tag.number == 'plur' else 'ед.')))
                        break
            if E(t['w']) in SVOJ:
                G['svoj'].append(item(li, t['a'], t['b'], t['w'], o='svoj'))
            elif E(t['w']) in ('его', 'её', 'ее', 'их') and tag.POS == 'NPRO' and j + 1 < len(toks) and toks[j + 1]['p'] and toks[j + 1]['p'].tag.POS == 'NOUN' and toks[j + 1]['a'] - t['b'] <= 1:
                nt = toks[j + 1]['p'].tag
                G['svoj'].append(item(li, t['a'], t['b'], t['w'], o='poss', nx=[nt.case, nt.number, nt.gender]))
    # свой vs его/её/их: two options each
    out = {}
    for key, name, card in GRAM_TOPICS:
        its = G.get(key, [])
        if key == 'svoj':
            for it in its:
                w = it['ans']
                if it.pop('o') == 'svoj':
                    it['o'] = [w, 'его / её / их']
                    it['x'] = 'svoj-yes'
                else:
                    nx = it.pop('nx', None)
                    alt = 'свой'
                    if nx:
                        f = R.M.parse('свой')[0].inflect({nx[0], nx[1]} | ({nx[2]} if nx[1] == 'sing' and nx[2] else set()))
                        if f:
                            alt = f.word
                    it['o'] = [w, alt]
                    it['x'] = 'svoj-no'
        out[key] = dict(n=name, c=card, items=cap(its, 160))
    return out


# ---------- ruend: lessons not yet in ruend-data.json ----------
REDO = {'serbiya-37', 'levye-pravye-38'}   # built by this script (December 2026); the older lessons stay as they were


def ruend_update():
    d = json.load(open(corpus.P('ruend-data.json'), encoding='utf-8'))
    lem_ix = {w: i for i, w in enumerate(d['lem'])}
    gram_ix = {g: i for i, g in enumerate(d['gram'])}
    added = []
    for l in LES:
        if l['id'] in d['L'] and d['meta'].get(l['id'], [0])[0] == len(l['sents']) and l['id'] not in REDO:
            continue
        L = []
        for si, s in enumerate(l['sents']):
            if s.get('t') not in ('n', 'q'):
                continue
            gaps = []
            ws = s.get('w') or []
            words = [s['ru'][w[0]:w[1]] for w in ws]
            ps = [R.parse(word, (l['forms'][w[4]][1] if len(w) > 4 else None)) if re.search('[А-Яа-яЁё]', word) else None for word, w in zip(words, ws)]
            ps = R.agree(words, ps)
            for k, w in enumerate(ws):
                word = words[k]
                if not re.search('[А-Яа-яЁё]', word) or '-' in word:
                    continue
                p = ps[k]
                if not p:
                    continue
                if p.tag.POS == 'PREP':
                    res = (0, word, E(word), 'preposition')
                else:
                    e = R.ending(word, p)
                    lab = R.gram_label(p)
                    if not e or not lab or p.tag.POS == 'NPRO' and 'Apro' not in p.tag:
                        continue
                    res = (e[0], e[1], E(p.normal_form), lab)
                off, ans, lem, lab = res
                if lem not in lem_ix:
                    lem_ix[lem] = len(d['lem'])
                    d['lem'].append(lem)
                if lab not in gram_ix:
                    gram_ix[lab] = len(d['gram'])
                    d['gram'].append(lab)
                gaps.append([k, off, ans, lem_ix[lem], gram_ix[lab]])
            if gaps:
                L.append([si, gaps])
        d['L'][l['id']] = L
        d['meta'][l['id']] = [len(l['sents']), hashlib.md5(''.join(s['ru'] for s in l['sents']).encode()).hexdigest()[:8]]
        added.append((l['id'], sum(len(g) for _, g in L)))
    with open(corpus.P('ruend-data.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    print('ruend-data.json: added', added)


# ---------- 6. vocabulary ----------
def vocab():
    docs = []
    for ri, r in enumerate(recs):
        docs.append(Counter())
    gl, ex = {}, {}
    for li, toks in enumerate(TOK):
        r = lines[li]['r']
        for t in toks:
            p = t['p']
            if not p or p.tag.POS in ('PREP', 'CONJ', 'PRCL', 'INTJ', 'NPRO', 'NUMR') or 'Name' in p.tag or 'Surn' in p.tag or 'Patr' in p.tag or 'Geox' in p.tag or 'Orgn' in p.tag:
                continue
            lem = (t['lem'] or p.normal_form).lower()
            if len(lem) < 2 or not re.fullmatch('[а-яё-]+', lem):
                continue
            docs[r][lem] += 1
            if lem not in gl and t['gl']:
                gl[lem] = gloss_trim(t['gl'])
            if lem not in ex or len(lines[li]['t']) < len(lines[ex[lem]]['t']) and len(lines[li]['t']) > 25:
                ex[lem] = li
    return vocab_block(recs, docs, gl, ex, lines, translit=None)


if __name__ == '__main__':
    ruend_update()
    asp = aspect_items()
    mp, mpair = motion_items()
    hear, noun, year = number_items()
    tk, tp = participle_items()
    gram = grammar_items()
    out = dict(v=1, lang='ru', recs=[[r['f'], r['id'], r['au'], r['title'], r['sub']] for r in recs],
               sec=dict(aspect=dict(items=cap(asp, 1600, key=lambda x: x['x'])),
                        motion=dict(items=cap(mp, 900, key=lambda x: x['x'])),
                        motionpair=dict(items=cap(mpair, 500, key=lambda x: x['x'])),
                        numhear=dict(items=cap(hear, 600)), numnoun=dict(items=cap(noun, 700, key=lambda x: x['x'])), numyear=dict(items=cap(year, 300)),
                        prtkot=dict(items=cap(tk, 500)), kotprt=dict(items=cap(tp, 500))),
               gram=gram)
    for k, v in out['sec'].items():
        print(k, len(v['items']))
    for k, v in gram.items():
        print('gram', k, len(v['items']))
    write_json('real-ru.json', out)
    write_json('real-ru-vocab.json', dict(v=1, lang='ru', recs=out['recs'], **vocab()))
