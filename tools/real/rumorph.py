"""Russian morphology for the builders: one pymorphy3 parse per word token of the Аудирование transcripts,
chosen to agree with the lemma the lesson's own form list gives (so the hand-checked lemmas win)."""
import pymorphy3

M = pymorphy3.MorphAnalyzer()
E = lambda s: s.lower().replace('ё', 'е')

CASE = {'nomn': 'nom.', 'gent': 'gen.', 'gen2': 'gen.', 'datv': 'dat.', 'accs': 'acc.', 'ablt': 'instr.', 'loct': 'prep.', 'loc2': 'prep.', 'voct': 'nom.'}
GEN = {'masc': 'm.', 'femn': 'f.', 'neut': 'n.'}
NUM = {'sing': 'sg.', 'plur': 'pl.'}
PER = {'1per': '1st', '2per': '2nd', '3per': '3rd'}


def parse(word, lemma=None):
    """best parse of a word; with a lemma, a parse with that normal form is preferred"""
    ps = M.parse(word)
    if lemma:
        L = E(lemma)
        for p in ps:
            if E(p.normal_form) == L:
                return p
        # participles: the form list gives the participle itself as the lemma, pymorphy the infinitive
        for p in ps:
            if p.tag.POS in ('PRTF', 'PRTS') and E(p.inflect({'sing', 'masc', 'nomn'}).word if p.inflect({'sing', 'masc', 'nomn'}) else '') == L:
                return p
    return ps[0] if ps else None


def agree(words, ps):
    """adjectives, pronouns and participles take the parse that agrees with the noun after them (в небольшой сербский городок)"""
    out = list(ps)
    for i, p in enumerate(ps):
        if not p or p.tag.POS not in ('ADJF', 'PRTF', 'NPRO') or (p.tag.POS == 'NPRO' and 'Apro' not in p.tag):
            continue
        noun = None
        for j in range(i + 1, min(len(words), i + 4)):
            q = ps[j]
            if q and q.tag.POS == 'NOUN':
                noun = j
                break
            if not q or q.tag.POS not in ('ADJF', 'PRTF', 'NUMR') and 'Apro' not in q.tag:
                break
        if noun is None:
            continue
        nps = [x for x in M.parse(words[noun]) if x.tag.POS == 'NOUN' and E(x.normal_form) == E(ps[noun].normal_form)] or [ps[noun]]
        best = None
        for a in M.parse(words[i]):
            if a.tag.POS != p.tag.POS or E(a.normal_form) != E(p.normal_form):
                continue
            for n in nps:
                if a.tag.case == n.tag.case and a.tag.number == n.tag.number and (n.tag.number == 'plur' or a.tag.gender == n.tag.gender):
                    best = a
                    break
            if best:
                break
        if best:
            out[i] = best
    return out


def gram_label(p):
    """the label style of ruend-data.json ('adj. · prep. m. sg.', 'verb pf. · past f. sg.' ...)"""
    t = p.tag
    pos = t.POS
    c, g, n = CASE.get(t.case), GEN.get(t.gender), NUM.get(t.number)
    if pos == 'NOUN':
        return 'noun · %s %s' % (c, n) if c and n else None
    if pos in ('ADJF', 'NPRO', 'PRTF', 'NUMR'):
        head = {'ADJF': 'adj.', 'NPRO': 'pronoun', 'PRTF': 'participle', 'NUMR': 'numeral'}[pos]
        if 'Apro' in t:
            head = 'pronoun'
        if not c:
            return None
        if n == 'pl.' or not g:
            return '%s · %s %s' % (head, c, n or 'pl.') if (n or pos == 'NUMR') else None
        return '%s · %s %s %s' % (head, c, g, n)
    if pos in ('ADJS', 'PRTS'):
        head = 'short adj.' if pos == 'ADJS' else 'short participle'
        if n == 'pl.':
            return head + ' · pl.'
        return '%s · %s %s' % (head, g, n) if g and n else None
    if pos == 'VERB':
        asp = 'pf.' if 'perf' in t else 'impf.'
        if 'past' in t:
            return 'verb %s · past %s' % (asp, 'pl.' if n == 'pl.' else '%s %s' % (g, n)) if (n == 'pl.' or g) else None
        if 'impr' in t:
            return 'verb %s · imperative %s' % (asp, 'pl.' if n == 'pl.' else 'sg.')
        tense = 'future' if ('futr' in t or 'perf' in t) else 'present'
        pe = PER.get(t.person)
        return 'verb %s · %s %s %s' % (asp, tense, pe, n) if pe and n else None
    return None


def _forms(p):
    try:
        return p.lexeme
    except Exception:
        return []


END_N = 'а я о е ё ы и у ю ой ей ёй ою ею ом ем ём ам ям ами ями ах ях ов ев ей ья ье ьё ьи ью ьям ьями ьях ьев ьёй ьей'.split()
END_A = 'ый ий ой ая яя ое ее ые ие ого его ому ему ым им ом ем ую юю ою ею ей ых их ыми ими'.split()
END_S = 'а о ы и я е'.split()
END_V = 'у ю ешь ет ем ете ут ют ишь ит им ите ат ят ёшь ёт ём ёте'.split()
END_I = 'и й ь йте ите ьте'.split()
END_P = 'л ла ло ли'.split()


def ending(word, p):
    """(offset, ending) of the inflectional ending of word, or None — the rule of ruend-data.json:
    the longest ending from the list for that part of speech such that the same stem with another ending
    from the list is a real form of the same word; reflexive -ся/-сь stays outside the gap; stems of at
    least 3 letters; personal pronouns and gerunds/infinitives/comparatives never."""
    t = p.tag
    pos = t.POS
    if pos == 'NOUN':
        L = END_N
    elif pos in ('ADJF', 'PRTF') or (pos == 'NPRO' and False):
        L = END_A
    elif pos in ('ADJS', 'PRTS'):
        L = END_S
    elif pos == 'VERB':
        L = END_P if 'past' in t else END_I if 'impr' in t else END_V
    else:
        return None
    w = E(word)
    tail = ''
    if pos in ('VERB', 'PRTF') and (w.endswith('ся') or w.endswith('сь')):
        tail = w[-2:]
        w = w[:-2]
    forms = {E(f.word) for f in _forms(p) if f.tag.POS == pos}
    forms.discard(E(word))
    best = None
    for e in L:
        if not w.endswith(e) or len(w) - len(e) < 2:
            continue
        st = w[:-len(e)]
        if any((st + o + (tail if tail else '')) in forms or (tail and (st + o + ('сь' if tail == 'ся' else 'ся')) in forms) for o in L if o != e):
            if best is None or len(e) > len(best):
                best = e
    if not best:
        return None
    off = len(w) - len(best)
    return off, word[off:off + len(best)]
