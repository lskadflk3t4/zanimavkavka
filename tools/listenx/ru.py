"""Russian: lx-ru.json (Грамматика), lx-rudeprep.json (Предлоги), lx-rusatz.json (Фразы) and conn-more-ru.json (Связки).
Run from the repo root:  python3 tools/listenx/ru.py      (needs pymorphy3)"""
from base import *
import rumorph as R

random.seed(11)
E, M = R.E, R.M
recs, lines, LES = corpus.ru_corpus()
USED = used('ru')
CN = {'nomn': 'nominative', 'gent': 'genitive', 'datv': 'dative', 'accs': 'accusative', 'ablt': 'instrumental', 'loct': 'prepositional'}
N2 = {'gen2': 'gent', 'loc2': 'loct', 'acc2': 'accs', 'voct': 'nomn', 'gen1': 'gent', 'loc1': 'loct'}
PC = {'в': 'accs loct', 'во': 'accs loct', 'на': 'accs loct', 'из': 'gent', 'изо': 'gent', 'от': 'gent', 'ото': 'gent', 'до': 'gent', 'для': 'gent', 'без': 'gent', 'у': 'gent',
      'после': 'gent', 'около': 'gent', 'из-за': 'gent', 'из-под': 'gent', 'кроме': 'gent', 'против': 'gent', 'среди': 'gent', 'вместо': 'gent', 'вокруг': 'gent', 'возле': 'gent',
      'к': 'datv', 'ко': 'datv', 'благодаря': 'datv', 'вопреки': 'datv', 'согласно': 'datv', 'по': 'datv accs loct', 'через': 'accs', 'сквозь': 'accs', 'про': 'accs',
      'перед': 'ablt', 'над': 'ablt', 'между': 'ablt gent', 'за': 'accs ablt', 'под': 'accs ablt', 'с': 'gent ablt accs', 'со': 'gent ablt accs', 'о': 'loct accs', 'об': 'loct accs', 'обо': 'loct accs', 'при': 'loct'}
PC = {k: set(v.split()) for k, v in PC.items()}
nc = lambda c: N2.get(c, c)


def toks(l):
    out = []
    for w in l['w']:
        word = l['t'][w[0]:w[1]]
        f = l['forms'][w[4]] if len(w) > 4 and w[4] < len(l['forms']) else None
        p = R.parse(word, f[1] if f else None) if re.search('[А-Яа-яЁё]', word) else None
        out.append(dict(a=w[0], b=w[1], w=word, p=p, gl=(f[2] if f else '') or ''))
    for x, p in zip(out, R.agree([x['w'] for x in out], [x['p'] for x in out])):
        x['p'] = p
    return out


OK = [i for i, l in enumerate(lines) if not SKIP.search(l['t']) and len(l['t']) < 170 and l['tr'] and not re.search('[іїєґў]', l['t'], re.I)]
TOK = {i: toks(lines[i]) for i in OK}


def item(li, t, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], tr=l['tr'], a=t['a'], b=t['b'], ans=t['w'])
    d.update(kw)
    return d


def free(li, t):
    return (lines[li]['r'], lines[li]['s'], t['a']) not in USED


def parses(word, lem):
    return [p for p in M.parse(word) if E(p.normal_form) == E(lem)]


def lexeme(p):
    """all forms without the bookish variants (водою, рожденье)"""
    return [f for f in p.lexeme if not any(str(g).startswith('V-') for g in f.tag.grammemes) and not re.search('ьемь?$|ьени[ия]$|^(хоти|хочут|хочим|хочите|хотишь|хотит)$', f.word) and f.word != 'хоти']


def cases(word, lem):
    return {nc(p.tag.case) for p in parses(word, lem) if p.tag.case}


def counted(T, j):
    """два десятилетия, полтора года: after a numeral the noun has the case the numeral asks for"""
    k = j - 1
    while k >= 0 and T[k]['p'] and T[k]['p'].tag.POS in ('ADJF', 'PRTF'):
        k -= 1
    return k >= 0 and (T[k]['p'] is None or T[k]['p'].tag.POS == 'NUMR' or E(T[k]['w']) in ('полтора', 'полторы', 'несколько', 'сколько', 'много', 'мало'))


def head_prep(T, j):
    """the preposition in front of the noun phrase that ends at j"""
    k = j - 1
    while k >= 0 and T[k]['p'] and (T[k]['p'].tag.POS in ('ADJF', 'PRTF', 'NUMR') or 'Apro' in T[k]['p'].tag):
        k -= 1
    return k if k >= 0 and E(T[k]['w']) in PC else None


def gap_clean(li, T, i, j):
    """no punctuation between the words i … j"""
    return not re.search(r'[,.:;!?()«»"—–]', lines[li]['t'][T[i]['b']:T[j]['a']])


LEMMA = {'счастие': 'счастье', 'деньга': 'деньги'}
show = lambda s: LEMMA.get(s, s)


def gl(t):
    g = (t['gl'] or '').strip()
    return ' · ' + g if g and len(g) < 32 else ''


# ---------- nouns by case ----------
def nouns():
    out = defaultdict(list)
    for li in OK:
        T = TOK[li]
        for j, t in enumerate(T):
            p = t['p']
            if not p or p.tag.POS != 'NOUN' or not t['w'].islower() or len(t['w']) < 4 or 'Fixd' in p.tag or 'Abbr' in p.tag or not free(li, t):
                continue
            lem, cs = p.normal_form, cases(t['w'], p.normal_form)
            if counted(T, j):
                continue
            k = head_prep(T, j)
            why = ''
            if k is not None and gap_clean(li, T, k, j):
                pr = E(T[k]['w'])
                cs2 = cs & PC[pr]
                if len(cs2) != 1 or len(PC[pr]) > 1 and pr not in ('по', 'о', 'об', 'с', 'со', 'между'):
                    continue            # в / на / за / под: see «где или куда»
                c = cs2.pop()
                why = 'after «%s»: %s' % (pr, CN[c])
            else:
                if len(cs) == 1 and cs & {'ablt', 'datv'}:
                    c = next(iter(cs))
                    why = {'ablt': 'instrumental: by whom / with what / as what', 'datv': 'dative: to whom / to what'}[c]
                elif j and T[j - 1]['p'] and T[j - 1]['p'].tag.POS == 'NOUN' and 'gent' in cs and 'nomn' not in cs and gap_clean(li, T, j - 1, j):
                    c = 'gent'
                    why = 'genitive: «%s» of what / whose?' % T[j - 1]['w'].lower()
                else:
                    continue
            num = p.tag.number
            wrong = []
            for f in lexeme(p):
                if nc(f.tag.case) == c or c in cases(f.word, lem) or f.word == t['w']:
                    continue
                wrong.append((f.tag.number != num, f.word))
            wrong = [w for _, w in sorted(set(wrong))]
            o = opts(t['w'], [w for w in wrong][:5], 3, random)
            if len(o) < 4:
                continue
            out[c].append(item(li, t, o=o, h=show(lem) + (' (pl.)' if num == 'plur' else '') + gl(t), x='%s — %s%s' % (t['w'], why, ', plural' if num == 'plur' else ''), ty=1, _k=lem))
    return out


# ---------- adjectives ----------
def adjectives():
    out = []
    for li in OK:
        T = TOK[li]
        for j, t in enumerate(T[:-1]):
            p, n = t['p'], T[j + 1]['p']
            if not p or not n or p.tag.POS != 'ADJF' or 'Apro' in p.tag or n.tag.POS != 'NOUN' or not t['w'].islower() or not free(li, t) or not gap_clean(li, T, j, j + 1):
                continue
            N = {(nc(q.tag.case), q.tag.number, None if q.tag.number == 'plur' else q.tag.gender) for q in parses(T[j + 1]['w'], n.normal_form)}
            key = lambda q: (nc(q.tag.case), q.tag.number, None if q.tag.number == 'plur' else q.tag.gender)
            good = {key(q) for q in parses(t['w'], p.normal_form) if q.tag.POS == 'ADJF'} & N
            if not good:
                continue
            wrong = []
            for f in lexeme(p):
                if f.tag.POS != 'ADJF' or 'Supr' in f.tag or 'Cmp2' in f.tag:
                    continue
                if {key(q) for q in parses(f.word, p.normal_form) if q.tag.POS == 'ADJF'} & N:
                    continue
                if f.word[:3] == t['w'][:3]:
                    wrong.append(f.word)
            o = opts(t['w'], wrong, 3, random)
            if len(o) < 4:
                continue
            q = [x for x in parses(t['w'], p.normal_form) if x.tag.POS == 'ADJF' and key(x) in good]
            k = head_prep(T, j + 1)
            if k is not None and gap_clean(li, T, k, j):
                ok = PC[E(T[k]['w'])]
                q = [x for x in q if nc(x.tag.case) in ok]
                if not q or len({nc(x.tag.case) for x in q}) > 1:
                    continue
            elif len({nc(x.tag.case) for x in q}) > 1:
                # nominative or accusative (or genitive) look the same: say only what is certain
                if {nc(x.tag.case) for x in q} != {'nomn', 'accs'}:
                    continue
            both = {nc(x.tag.case) for x in q} == {'nomn', 'accs'}
            q = q[0]
            g = {'masc': 'masculine', 'femn': 'feminine', 'neut': 'neuter'}.get(q.tag.gender, '')
            lab = '%s, %s' % ('nominative / accusative (the same form)' if both else CN[nc(q.tag.case)], 'plural' if q.tag.number == 'plur' else g)
            out.append(item(li, t, o=o, h=p.normal_form + gl(t), x='%s %s — %s: the adjective agrees with «%s»' % (t['w'], T[j + 1]['w'], lab, T[j + 1]['w']), ty=1, _k=lab))
    return out


# ---------- pronouns ----------
def pronouns():
    P = {'я': 'я', 'ты': 'ты', 'он': 'он', 'она': 'она', 'оно': 'оно', 'мы': 'мы', 'вы': 'вы', 'они': 'они', 'себя': 'себя', 'кто': 'кто'}
    F = {'я': 'меня мне мной', 'ты': 'тебя тебе тобой', 'он': 'его ему им нём', 'она': 'её ей ней', 'мы': 'нас нам нами', 'вы': 'вас вам вами', 'они': 'их им ими них', 'себя': 'себя себе собой', 'кто': 'кого кому кем ком'}
    out = []
    for li in OK:
        T = TOK[li]
        for j, t in enumerate(T):
            p = t['p']
            if not p or p.tag.POS != 'NPRO' or not t['w'].islower() or not free(li, t):
                continue
            lem = E(p.normal_form)
            w = E(t['w'])
            if lem not in F or w == lem and lem != 'себя' or w in ('его', 'ее', 'их') or w == 'им' and not (j and E(T[j - 1]['w']) in PC) or nc(p.tag.case) == 'nomn':
                continue
            cs = cases(t['w'], p.normal_form)
            pr = E(T[j - 1]['w']) if j and E(T[j - 1]['w']) in PC and gap_clean(li, T, j - 1, j) else None
            cs = cs & PC[pr] if pr else cs - {'loct'}
            if not cs:
                continue
            n = w.startswith('н') and lem in ('он', 'она', 'они')
            forms = {'он': 'него нему ним нём', 'она': 'неё ней', 'они': 'них ним ними'}[lem].split() if n else F[lem].split()
            wrong = [f for f in forms if E(f) != w and not (cases(f, p.normal_form) & cs)]
            extra = [f for L, fs in F.items() if L != lem and L not in ('себя', 'кто') for f in fs.split()[:0]]
            o = opts(t['w'], wrong + extra, 3, random)
            if len(o) < 3:
                continue
            if len(cs) == 1:
                x = '%s — %s%s' % (t['w'], ('after «%s»: ' % pr) if pr else '', CN[next(iter(cs))])
            else:
                x = '%s — %s%s' % (t['w'], ('after «%s»: ' % pr) if pr else '', ' / '.join(CN[c] for c in sorted(cs)))
            if n:
                x += '; after a preposition он, она, они get н-'
            out.append(item(li, t, o=o, h=p.normal_form, x=x, ty=1, _k=t['w']))
    return out


# ---------- verbs ----------
PERS = {('1per', 'sing'): 'я', ('2per', 'sing'): 'ты', ('3per', 'sing'): 'он / она', ('1per', 'plur'): 'мы', ('2per', 'plur'): 'вы', ('3per', 'plur'): 'они'}


def subject(T, j):
    """a nominative subject close to the verb at j"""
    v = T[j]['p'].tag
    for k in list(range(j - 1, max(-1, j - 5), -1)) + list(range(j + 1, min(len(T), j + 3))):
        q = T[k]['p']
        if not q or q.tag.POS not in ('NOUN', 'NPRO') or nc(q.tag.case) != 'nomn' or q.tag.number != v.number:
            continue
        if k and (E(T[k - 1]['w']) in PC or E(T[k - 1]['w']) in ('и', 'или', 'ни')):
            continue
        if q.tag.POS == 'NOUN' and (k > j or 'accs' in cases(T[k]['w'], q.normal_form) and (v.person or v.number == 'plur')):
            continue            # «Выборы начнут …»: the noun may be the object; «вызывала и …»: there may be a second subject
        if q.tag.POS == 'NPRO' and E(T[k]['w']) not in ('я', 'ты', 'он', 'она', 'оно', 'мы', 'вы', 'они', 'кто', 'это'):
            continue
        if v.person and (q.tag.person or '3per') != v.person:
            continue
        if not v.person and v.number == 'sing' and q.tag.gender and q.tag.gender != v.gender:
            continue
        if 'accs' in cases(T[k]['w'], q.normal_form) and q.tag.POS == 'NOUN' and k > j:
            continue
        return T[k]['w']
    return None


def verbs():
    pres, past = [], []
    for li in OK:
        T = TOK[li]
        for j, t in enumerate(T):
            p = t['p']
            if not p or p.tag.POS != 'VERB' or 'impr' in p.tag or not t['w'].islower() or not free(li, t) or 'Impe' in p.tag or p.normal_form in ('быть', 'мочь', 'попасть'):
                continue
            if t['a'] and re.search(r'не\s$', lines[li]['t'][:t['a']]) and False:
                continue
            s = subject(T, j)
            if not s:
                continue
            same = {f.word for f in lexeme(p) if f.tag.POS == 'VERB' and 'indc' in f.tag and f.tag.tense == p.tag.tense and 'impr' not in f.tag}
            o = opts(t['w'], [w for w in sorted(same) if E(w) != E(t['w'])], 3, random)
            if len(o) < 4:
                continue
            if p.tag.tense == 'past':
                g = 'plural' if p.tag.number == 'plur' else {'masc': 'masculine', 'femn': 'feminine', 'neut': 'neuter'}[p.tag.gender]
                past.append(item(li, t, o=o, h=p.normal_form + gl(t) + ', past', x='%s — past tense, %s: agrees with «%s»' % (t['w'], g, s), ty=1, _k=g))
            else:
                per = PERS[(p.tag.person, p.tag.number)]
                kind = 'present' if 'impf' in p.tag else 'future (perfective)'
                pres.append(item(li, t, o=o, h=p.normal_form + gl(t), x='%s — %s, %s form: the subject is «%s»' % (t['w'], kind, per, s), ty=1, _k=per))
    return pres, past


# ---------- prepositions ----------
def phrases():
    """every preposition with the noun it governs: (line, prep token, noun token, case)"""
    for li in OK:
        T = TOK[li]
        for i, t in enumerate(T[:-1]):
            w = E(t['w'])
            if w not in PC or not t['p'] or t['p'].tag.POS != 'PREP':
                continue
            j = i + 1
            while j < len(T) and j < i + 4 and T[j]['p'] and T[j]['p'].tag.POS != 'NOUN' and (T[j]['p'].tag.POS in ('ADJF', 'PRTF', 'NUMR') or 'Apro' in T[j]['p'].tag):
                j += 1
            if j >= len(T) or not T[j]['p'] or T[j]['p'].tag.POS != 'NOUN' or not gap_clean(li, T, i, j):
                continue
            if any(not {nc(q.tag.case) for q in parses(T[k]['w'], T[k]['p'].normal_form)} & cases(T[j]['w'], T[j]['p'].normal_form) for k in range(i + 1, j) if T[k]['p'].tag.POS in ('ADJF', 'PRTF')):
                continue            # «двадцать с лишним лет»: лет does not belong to с
            yield li, i, j, cases(T[j]['w'], T[j]['p'].normal_form)


def prepositions():
    PH = list(phrases())
    by = defaultdict(Counter)
    base = lambda w: {'во': 'в', 'со': 'с', 'ко': 'к', 'об': 'о', 'обо': 'о', 'изо': 'из', 'ото': 'от'}.get(w, w)
    for li, i, j, cs in PH:
        for c in cs & PC[E(TOK[li][i]['w'])]:
            by[(E(TOK[li][j]['p'].normal_form), c)][base(E(TOK[li][i]['w']))] += 1
    frm, vn, wo, case = [], [], [], []
    VW = {'в': 'во', 'с': 'со', 'к': 'ко', 'о': 'об', 'из': 'изо'}
    for li, i, j, cs in PH:
        T = TOK[li]
        t, n = T[i], T[j]
        if not free(li, t):
            continue
        w, b, lem = E(t['w']), base(E(t['w'])), E(n['p'].normal_form)
        c = cs & PC[w]
        if not c:
            continue
        ph = lines[li]['t'][t['a']:n['b']]
        other = [q for q in ('в', 'на', 'из', 'от', 'к', 'о', 'для', 'через', 'над', 'при', 'про') if q != b and not (PC[q] & cs)]
        if b in ('из', 'с', 'от') and c == {'gent'} and w == b and 'ablt' not in cs:
            cnt = by[(lem, 'gent')]
            tot = cnt['из'] + cnt['с'] + cnt['от']
            same = [q for q in ('из', 'с', 'от') if q != b and not cnt[q]]
            if cnt[b] >= 2 and same:
                x = {'из': 'из: out of — the opposite of в (в городе → из города)', 'с': 'с: from, off — the opposite of на (на работе → с работы); with time: since (с утра)', 'от': 'от: from a person, a starting point or a cause (от врача, от дома, от страха)'}[b]
                frm.append(item(li, t, o=opts(t['w'], same[:2] + other[:1], 3, random), h='', x='«%s» — %s' % (ph, x), _k=b))
        if b in ('в', 'на') and c == {'loct'} and w == b:
            cnt = by[(lem, 'loct')]
            o2 = 'на' if b == 'в' else 'в'
            if cnt[b] >= 3 and not cnt[o2]:
                vn.append(item(li, t, o=opts(t['w'], [o2] + other[:2], 3, random), h='', x='«%s» — %s + prepositional; with «%s» it is always %s in your recordings (%d×)' % (ph, b, lem, b, cnt[b]), _k=b))
        if b in ('в', 'на', 'за', 'под') and len(c) == 1 and n['w'].islower() and free(li, n):
            c1 = next(iter(c))
            two = {'в': ('accs', 'loct'), 'на': ('accs', 'loct'), 'за': ('accs', 'ablt'), 'под': ('accs', 'ablt')}[b]
            c2 = two[1] if c1 == two[0] else two[0]
            V = [q for q in T if q['p'] and q['p'].tag.POS in ('VERB', 'INFN', 'GRND')]
            f2 = [f.word for f in lexeme(n['p']) if nc(f.tag.case) == c2 and f.tag.number == n['p'].tag.number]
            f3 = [f.word for f in lexeme(n['p']) if nc(f.tag.case) in ('gent', 'datv') and f.tag.number == n['p'].tag.number and not cases(f.word, lem) & PC[b]]
            # only a plain noun: an adjective in front would give the case away
            if V and f2 and j == i + 1 and not cases(f2[0], lem) & {c1} and abs(T.index(V[0]) - i) < 6:
                q = 'куда? (motion towards a goal) or a fixed phrase → accusative' if c1 == 'accs' else 'где? (place, state, time) or a fixed phrase → ' + CN[c1]
                wo.append(item(li, n, o=opts(n['w'], f2[:1] + f3[:2], 3, random), h=show(lem) + gl(n), x='«%s» — %s' % (ph, q), ty=1, _k=b + c1))
        if b not in ('в', 'на', 'из', 'от') and len(c) == 1:
            o = opts(t['w'], [q for q in ('в', 'на', 'из', 'к', 'о', 'для', 'через', 'над', 'без', 'перед', 'после', 'про', 'при') if q != b and not (PC[q] & cs)], 3, random)
            if len(o) == 4:
                EN = {'у': 'at, by; “have”', 'к': 'to, towards; by (a time)', 'по': 'along, according to, by', 'с': 'with; from', 'для': 'for', 'без': 'without', 'до': 'until, up to, before', 'после': 'after', 'за': 'behind; for; in (a time)', 'под': 'under', 'над': 'over, above', 'перед': 'in front of, before',
                      'между': 'between', 'через': 'through; in (after a time)', 'о': 'about', 'при': 'under, in the time of; with', 'против': 'against', 'среди': 'among', 'кроме': 'except, besides', 'вместо': 'instead of', 'из-за': 'because of', 'благодаря': 'thanks to', 'около': 'near; about', 'про': 'about', 'вокруг': 'around', 'согласно': 'according to', 'возле': 'beside', 'вопреки': 'in spite of', 'сквозь': 'through', 'из-под': 'from under'}
                case.append(item(li, t, o=o, h='', x='«%s» — %s + %s: %s. The other prepositions need another case.' % (ph, b, CN[next(iter(c))], EN.get(b, '')), _k=b))
    return frm, vn, wo, case


GOV = '''зависеть от|отличаться от|отказаться от|отказываться от|избавиться от|страдать от|защитить от|защищать от|освободить от|отстать от
состоять из|исходить из|выйти из|уйти из
участвовать в|превратиться в|превращаться в|превратить в|верить в|поверить в|вступить в|вступать в|нуждаться в|обвинить в|обвинять в|убедиться в|признаться в|сомневаться в|разбираться в|заключаться в|состояться в|играть в|войти в
влиять на|повлиять на|надеяться на|рассчитывать на|согласиться на|напасть на|нападать на|отвечать на|ответить на|жаловаться на|опираться на|реагировать на|претендовать на|смотреть на|посмотреть на|обратить на|обращать на|перейти на|походить на|указывать на|указать на
относиться к|привести к|приводить к|обратиться к|обращаться к|стремиться к|готовиться к|подготовиться к|приступить к|привыкнуть к|присоединиться к|призвать к|призывать к|прийти к|вернуться к|принадлежать к|отнестись к
бороться с|согласиться с|столкнуться с|сталкиваться с|справиться с|познакомиться с|связать с|связаться с|расстаться с|начаться с|начать с|поговорить с|встретиться с|договориться с|сотрудничать с|сравнить с|сравнивать с|поздравить с|общаться с
говорить о|думать о|рассказать о|рассказывать о|узнать о|мечтать о|забыть о|помнить о|писать о|написать о|сообщить о|договориться о|знать о|заявить о|спорить о|подумать о|вспомнить о
голосовать за|выступать за|отвечать за|проголосовать за|следить за|наблюдать за|платить за|заплатить за|бороться за|благодарить за|взяться за|выйти за
работать над|смеяться над|издеваться над|задуматься над
выступать против|бороться против|протестовать против
судить по|скучать по|ударить по|стрелять по'''
GV = defaultdict(set)
for ln in GOV.split('\n'):
    for x in ln.split('|'):
        v, pr = x.rsplit(' ', 1)
        GV[E(v)].add(pr)
EXTRA = {'говорить': 'с на по', 'думать': 'над', 'писать': 'на в к', 'играть': 'на с', 'выступать': 'с на в', 'отвечать': 'перед', 'выйти': 'на в к с', 'уйти': 'от с в на к', 'перейти': 'к в', 'прийти': 'в на с', 'вернуться': 'в на из с', 'работать': 'в на с за', 'рассказать': 'про', 'рассказывать': 'про', 'начать': 'в на', 'начаться': 'в на', 'узнать': 'от из про', 'встретиться': 'в на', 'поговорить': 'о', 'войти': 'к с на', 'смотреть': 'в за', 'посмотреть': 'в', 'привести': 'в', 'согласиться': 'с на', 'бороться': 'с за против', 'договориться': 'с о', 'знать': 'про из', 'забыть': 'про', 'помнить': 'про', 'ответить': 'за', 'заявить': 'в на', 'ударить': 'в', 'стрелять': 'в из', 'стремиться': 'в', 'обратиться': 'в с за', 'обращаться': 'в с за', 'следить': 'по', 'готовиться': 'в', 'взяться': 'с', 'связать': 'в', 'вспомнить': 'про', 'подумать': 'над', 'мечтать': '', 'поздравить': 'от', 'общаться': 'в на', 'спорить': 'с', 'познакомиться': 'в на', 'столкнуться': 'в', 'защитить': '', 'сообщить': 'в', 'обратить': 'в', 'написать': 'в на', 'выступать': 'в на с против за', 'превратить': '', 'протестовать': 'в на', 'участвовать': ''}


def government():
    out = []
    back = {'во': 'в', 'со': 'с', 'ко': 'к', 'об': 'о', 'обо': 'о'}
    for li in OK:
        T = TOK[li]
        for j, t in enumerate(T):
            p = t['p']
            if not p or p.tag.POS not in ('VERB', 'INFN', 'GRND') or E(p.normal_form) not in GV:
                continue
            lem = E(p.normal_form)
            for k in range(j + 1, min(len(T), j + 4)):
                w = E(T[k]['w'])
                b = back.get(w, w)
                if b in GV[lem] and T[k]['p'] and T[k]['p'].tag.POS == 'PREP' and gap_clean(li, T, j, k) and free(li, T[k]):
                    bad = GV[lem] | set(EXTRA.get(lem, '').split())
                    o = opts(T[k]['w'], [q for q in ('в', 'на', 'с', 'о', 'к', 'от', 'за', 'из', 'по', 'над', 'у', 'для') if q not in bad], 3, random)
                    nx = k + 1
                    while nx < len(T) - 1 and T[nx]['p'] and T[nx]['p'].tag.POS != 'NOUN' and nx < k + 4:
                        nx += 1
                    cs = (cases(T[nx]['w'], T[nx]['p'].normal_form) & PC[w]) if nx < len(T) and T[nx]['p'] and T[nx]['p'].tag.case else set()
                    x = '%s %s%s' % (p.normal_form, b, ' + ' + CN[next(iter(cs))] if len(cs) == 1 else '')
                    out.append(item(li, T[k], o=o, h=p.normal_form + gl(t) + ' + ?', x=x, _k=lem))
                    break
    return out


# ---------- build the sentence ----------
def build():
    G = defaultdict(list)
    for li in OK:
        l, T = lines[li], TOK[li]
        t = l['t'].strip()
        n = len(T)
        if re.search('покончи|погиб|взрыв|расстрел|смерт|умер|казн|кров', t, re.I):
            continue
        if not 4 <= n <= 10 or not re.match(r'^[А-ЯЁ]', t) or not re.search(r'[.?!]$', t) or re.search(r'[\d«»"()—–:;…A-Za-z]|[.?!].', t) or t.count(',') > 1:
            continue
        ws = [x['w'] for x in T]
        if len(set(map(E, ws))) < n - 1 or ' '.join(ws).replace('-', '') != re.sub(r'[,.?!]', '', t).replace('-', ''):
            continue
        p0 = T[0]['p']
        if p0 and not any(g in p0.tag for g in ('Name', 'Surn', 'Geox', 'Patr', 'Orgn')):
            ws[0] = ws[0][0].lower() + ws[0][1:]
        dec = []
        for x in random.sample(T, n):
            p = x['p']
            if not p or p.tag.POS not in ('NOUN', 'ADJF', 'VERB', 'NPRO') or not (x['w'].islower() or x is T[0]):
                continue
            F = [f.word for f in lexeme(p) if f.tag.POS == p.tag.POS and E(f.word) not in map(E, ws) and f.word[:2] == E(x['w'])[:2] and 'impr' not in f.tag and abs(len(f.word) - len(x['w'])) < 4]
            if F:
                dec.append(random.choice(F))
            if len(dec) == 2:
                break
        if len(dec) < 2:
            continue
        low = E(t)
        if 'котор' in low:
            k = 'kot'
        elif re.search(r'\b(что|чтобы|потому|если|когда|хотя|пока|как только|где|куда|почему)\b', low[2:]) and ',' in t:
            k = 'sub'
        elif t.endswith('?'):
            k = 'q'
        elif re.search(r'\b(можно|нужно|надо|нельзя|должен|должна|должны|хочу|хочет|хотел|хотели|могу|может|мог|могли|стоит|пришлось|придется)\b', low):
            k = 'mod'
        elif re.search(r'\b(не|ни|нет)\b', low):
            k = 'neg'
        elif n <= 6:
            k = 'short'
        else:
            k = 'long'
        G[k].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, tr=l['tr'], bt=ws, d=dec, _k=0))
    return G


# ---------- connectors ----------
CONN = [('tak_chto_daje', 'настолько…, что'), ('ne_tolko', 'не только…но и'), ('chem_tem', '^чем…, тем'), ('libo', 'либо…либо'), ('ni_ni', 'ни…, ни'),
        ('iz_za', 'из-за того,? что'), ('blagodarya', 'благодаря тому,? что'), ('tem_bolee', 'тем более,? что'), ('delo', 'дело в том,? что'), ('v_rezultate', 'в результате чего'),
        ('nesmotrya', 'несмотря на то,? что'), ('dazhe_esli', 'даже если'), ('v_to_vremya', 'в то время,? как'), ('dlya_togo', 'для того,? чтобы'), ('kak_tolko', 'как только'),
        ('posle_togo', 'после того,? как'), ('pered_tem', 'перед тем,? как'), ('do_togo', 'до того,? как'), ('s_teh_por', 'с тех пор,? как'), ('kak_budto', 'как будто'), ('tem_ne_menee', 'тем не менее'),
        ('vse_ravno', 'вс[её] равно'), ('esli_by', 'если бы'), ('lish_by', 'лишь бы'), ('chtoby_ne', 'чтобы не'), ('k_tomu', 'к тому же'), ('a_imenno', 'а именно'), ('potomu', 'потому,? что'),
        ('tak_kak', 'так как'), ('a_vot', 'а вот'), ('to_est', 'то есть'), ('tak_chto', ', так что'), ('v_sluchae', 'в случае,? если'), ('pri_uslovii', 'при условии,? что'), ('poka_ne', 'пока…не'), ('kak_by_ni', 'как бы…ни'),
        ('poskolku', 'поскольку'), ('ved', 'ведь'), ('poetomu', 'поэтому'), ('sledovatelno', 'следовательно'), ('hotya', 'хотя'), ('odnako', 'однако'), ('zato', 'зато'), ('naoborot', 'наоборот'),
        ('esli', 'если'), ('inache', 'иначе'), ('chtoby', 'чтобы'), ('kogda', 'когда'), ('poka', 'пока'), ('prichem', 'прич[её]м'), ('slovno', 'словно'), ('kstati', 'кстати'), ('voobshe', 'вообще-то'), ('no', ', но')]


def connectors():
    out = defaultdict(list)
    for li in OK:
        t = lines[li]['t'].strip()
        n = len(TOK[li])
        if not 5 <= n <= 17 or not re.match(r'^[А-ЯЁ]', t) or not re.search(r'[.?!]$', t) or re.search(r'[\d()—–:;…]', t):
            continue
        hits = []
        for cid, pat in CONN:
            ps = pat.split('…')
            rx = r'(?<![\w-])(' + ps[0].lstrip('^').lstrip(', ') + r')(?![\w-])' + ''.join(r'(.*?)(?<![\w-])(' + q.lstrip(', ') + r')(?![\w-])' for q in ps[1:])
            if ps[0].startswith('^'):
                rx = '^' + rx
            if pat.startswith(', '):
                rx = r'(?<=, )' + rx
            m = re.search(rx, t, re.I)
            if m:
                sp = [m.span(g) for g in range(1, m.lastindex + 1) if len(ps) == 1 or g % 2]
                if not any(a < y and x < b for _, S in hits for x, y in S for a, b in sp):
                    hits.append((cid, sp))
        if len(hits) != 1:
            continue
        cid, sp = hits[0]
        if cid == 'inache' and re.search(r'иначе (дело|обстоит|говоря|как|чем)', t, re.I) or cid == 'poka' and (sp[0][0] > 0 and t[sp[0][0] - 2] != ',' or 'до тех пор' in t or re.match('.*,? пока (что|не)', t, re.I)) or cid == 'ved' and sp[0][0] > 0 and t[sp[0][0] - 2] != ',' or cid in ('kogda', 'poka') and t.endswith('?') or cid == 'hotya' and 'хотя бы' in t.lower() or cid == 'poka' and not ',' in t or cid in ('inache', 'naoborot', 'kogda') and not (',' in t or sp[0][0] == 0):
            continue
        s, p = '', 0
        for a, b in sp:
            s += t[p:a] + re.sub(r'([\w-]+)', r'{\1}', t[a:b])
            p = b
        s += t[p:]
        l = lines[li]
        out[cid].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, c=cid, m=s, tr=l['tr']))
    return out


if __name__ == '__main__':
    N = nouns()
    pr, pa = verbs()
    write('ru', recs, [
        ('gent', 'Родительный · Genitive', 'нет чего? после чего? — nouns in the genitive', pick(N['gent'], 130, 1, lambda i: i['o'][0][-2:], tid='gent')),
        ('datv', 'Дательный · Dative', 'к чему? по чему? кому? — nouns in the dative', pick(N['datv'], 110, 2, lambda i: i['o'][0][-2:], tid='datv')),
        ('accs', 'Винительный · Accusative', 'через что? про что? — nouns in the accusative after a preposition', pick(N['accs'], 60, 3, tid='accs')),
        ('ablt', 'Творительный · Instrumental', 'с чем? кем? чем? — nouns in the instrumental', pick(N['ablt'], 130, 4, lambda i: i['o'][0][-2:], tid='ablt')),
        ('loct', 'Предложный · Prepositional', 'о чём? при чём? — nouns in the prepositional', pick(N['loct'], 70, 5, tid='loct')),
        ('adj', 'Прилагательные · Adjective endings', 'The adjective agrees with its noun', pick(adjectives(), 150, 6, lambda i: i['_k'], tid='adj')),
        ('pron', 'Местоимения · Pronouns', 'мне, тебе, ним, собой …', pick(pronouns(), 120, 7, lambda i: i['_k'], tid='pron')),
        ('pres', 'Настоящее и будущее · Present & future', 'The verb agrees with its subject', pick(pr, 140, 8, lambda i: i['_k'], tid='pres')),
        ('past', 'Прошедшее · Past tense', '-л, -ла, -ло, -ли', pick(pa, 120, 9, lambda i: i['_k'], tid='past'))])
    frm, vn, wo, case = prepositions()
    write('rudeprep', recs, [
        ('vn', 'В или на? · В or на', 'Где? — which of the two goes with this noun', pick(vn, 120, 11, lambda i: i['_k'], tid='vn')),
        ('wo', 'Где или куда? · Where or where to', 'в школе or в школу — choose the form of the noun', pick(wo, 130, 12, lambda i: i['_k'], tid='wo')),
        ('from', 'Из, с, от · From', 'Out of, off, from a person or a cause', pick(frm, 100, 13, lambda i: i['_k'], tid='from')),
        ('gov', 'Глагол + предлог · Verb + preposition', 'зависеть от, влиять на, бороться с …', pick(government(), 150, 14, lambda i: i['_k'], tid='gov')),
        ('case', 'Предлог по падежу · Preposition by case', 'The case of the noun tells you which preposition is possible', pick(case, 150, 15, lambda i: i['_k'], tid='case'))])
    B = build()
    write('rusatz', recs, [
        ('short', 'Короткие фразы · Short sentences', '4–6 words', pick(B['short'], 120, 21, tid='short')),
        ('q', 'Вопросы · Questions', 'Questions from the recordings', pick(B['q'], 80, 22, tid='q')),
        ('neg', 'Не и нет · Negation', 'Where не goes', pick(B['neg'], 100, 23, tid='neg')),
        ('mod', 'Можно, нужно, хочу … · Modal words', 'можно, надо, нельзя, должен, хотеть, мочь', pick(B['mod'], 80, 24, tid='mod')),
        ('sub', 'Что, чтобы, если, когда … · Two clauses', 'A main clause and a subordinate clause', pick(B['sub'], 100, 25, tid='sub')),
        ('kot', 'Который · Relative clauses', 'A clause with который', pick(B['kot'], 60, 26, tid='kot')),
        ('long', 'Длинные фразы · Longer sentences', '7–10 words', pick(B['long'], 140, 27, tid='long'))])
    C = connectors()
    out = []
    for cid, I in C.items():
        I = pick(I, 12, 31, maxlen=140, tid='c:' + cid)
        out += I
    print('connectors', len(out), {k: min(12, len(v)) for k, v in C.items()})
    json.dump([dict(c=i['c'], s=i['m'], tr=i['tr'], clip=[recs[i['r']]['au'], round(i['s'], 2), round(i['e'], 2)], srcl='Аудирование · ' + recs[i['r']]['title']) for i in out],
              open(os.path.join(HERE, '..', 'conn_path', 'listen-ru.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
