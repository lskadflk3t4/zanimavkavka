"""German: lx-de.json (Grammatik), lx-derek.json (Präpositionen), lx-satz.json (Satzbau) and conn-more-de.json (Konnektoren).
Run from the repo root:  python3 tools/listenx/de.py      (needs spaCy with de_core_news_md)"""
from base import *
import hashlib, pickle

random.seed(12)
recs, lines, DATA = corpus.de_corpus()
LEX_G = DATA['lex']['g']
USED = used('de')
OK = [i for i, l in enumerate(lines) if not SKIP.search(l['t']) and 12 < len(l['t']) < 170]
CACHE = '/tmp/lx_de.pkl'


def parse_all():
    import spacy
    from spacy.tokens import DocBin
    nlp = spacy.load('de_core_news_md')
    T = [lines[i]['t'] for i in OK]
    key = hashlib.md5('\n'.join(T).encode()).hexdigest()
    if os.path.exists(CACHE):
        k, d = pickle.load(open(CACHE, 'rb'))
        if k == key:
            return dict(zip(OK, DocBin().from_bytes(d).get_docs(nlp.vocab)))
    docs = list(nlp.pipe(T, batch_size=200))
    db = DocBin(attrs=['ORTH', 'TAG', 'POS', 'MORPH', 'LEMMA', 'DEP', 'HEAD', 'SENT_START', 'SPACY'], docs=docs)
    pickle.dump((key, db.to_bytes()), open(CACHE, 'wb'))
    return dict(zip(OK, docs))


DOC = parse_all()


def m(t, k):
    v = t.morph.get(k)
    return v[0] if v else None


CN = {'Nom': 'nominative', 'Acc': 'accusative', 'Dat': 'dative', 'Gen': 'genitive'}
GN = {'Masc': 'masculine', 'Fem': 'feminine', 'Neut': 'neuter'}
ROLE = {'sb': 'it is the subject', 'oa': 'it is the direct object', 'da': 'it is the indirect object', 'ag': 'it belongs to the noun before it (whose?)'}
DEF = {('Nom', 'Masc'): 'der', ('Acc', 'Masc'): 'den', ('Dat', 'Masc'): 'dem', ('Gen', 'Masc'): 'des', ('Nom', 'Fem'): 'die', ('Acc', 'Fem'): 'die', ('Dat', 'Fem'): 'der', ('Gen', 'Fem'): 'der',
       ('Nom', 'Neut'): 'das', ('Acc', 'Neut'): 'das', ('Dat', 'Neut'): 'dem', ('Gen', 'Neut'): 'des', ('Nom', 'Plur'): 'die', ('Acc', 'Plur'): 'die', ('Dat', 'Plur'): 'den', ('Gen', 'Plur'): 'der'}
IND = {('Nom', 'Masc'): 'ein', ('Acc', 'Masc'): 'einen', ('Dat', 'Masc'): 'einem', ('Gen', 'Masc'): 'eines', ('Nom', 'Fem'): 'eine', ('Acc', 'Fem'): 'eine', ('Dat', 'Fem'): 'einer', ('Gen', 'Fem'): 'einer',
       ('Nom', 'Neut'): 'ein', ('Acc', 'Neut'): 'ein', ('Dat', 'Neut'): 'einem', ('Gen', 'Neut'): 'eines'}
P_ACC = 'für ohne gegen durch um'.split()
P_DAT = 'mit nach bei seit von zu aus gegenüber'.split()
P_GEN = 'wegen trotz während statt anstatt innerhalb außerhalb aufgrund'.split()
P_TWO = 'in an auf hinter neben unter über vor zwischen'.split()
PCASE = {**{p: {'Acc'} for p in P_ACC}, **{p: {'Dat'} for p in P_DAT}, **{p: {'Gen'} for p in P_GEN}, **{p: {'Acc', 'Dat'} for p in P_TWO}}
APPR = {'am': 'an', 'im': 'in', 'ans': 'an', 'ins': 'in', 'vom': 'von', 'zum': 'zu', 'zur': 'zu', 'beim': 'bei', 'ums': 'um', 'aufs': 'auf', 'fürs': 'für', 'durchs': 'durch', 'übers': 'über'}


def item(li, t, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], a=t.idx, b=t.idx + len(t.text), ans=t.text)
    d.update(kw)
    return d


def free(li, t):
    return (lines[li]['r'], lines[li]['s'], t.idx) not in USED


def gn(t):
    """gender, or Plur"""
    return 'Plur' if m(t, 'Number') == 'Plur' else m(t, 'Gender')


def noun_of(t):
    h = t.head
    return h if t.dep_ == 'nk' and h.pos_ in ('NOUN',) and h.i > t.i and h.i - t.i <= 3 and t.doc[t.i + 1:h.i].text.find(',') < 0 else None


GCOUNT = defaultdict(Counter)
for d in DOC.values():
    for t in d:
        if t.tag_ == 'ART' and noun_of(t) is not None and m(noun_of(t), 'Number') == 'Sing':
            GCOUNT[noun_of(t).text][m(noun_of(t), 'Gender')] += 1


def gender_in_dict(w):
    """der / die / das from the app's own dictionary, to check spaCy"""
    g = LEX_G.get(w)
    mm = re.match(r'^(der|die|das) ', g[0]) if g else None
    return {'der': 'Masc', 'die': 'Fem', 'das': 'Neut'}[mm.group(1)] if mm else None


def articles():
    out, wo = [], []
    for li, d in DOC.items():
        for t in d:
            if t.tag_ != 'ART' or not free(li, t):
                continue
            n, w = noun_of(t), t.text.lower()
            if n is None:
                continue
            c, g = m(n, 'Case'), gn(n)
            tab = DEF if w in ('der', 'die', 'das', 'den', 'dem', 'des') else IND if w.startswith('ein') else None
            if not tab or not g or tab.get((c, g)) != w:
                continue
            if g != 'Plur' and gender_in_dict(n.text) not in (None, g):
                continue
            pr = d[t.i - 1].text.lower() if t.i and d[t.i - 1].tag_ == 'APPR' else None
            base = lambda k: 'plural' if k == 'Plur' else GN[k]
            if pr in P_TWO:
                v = d[t.i - 1].head
                c2 = {'Acc': 'Dat', 'Dat': 'Acc'}.get(c)
                svp = ''.join(x.text.lower() for x in v.children if x.dep_ == 'svp')
                if (svp + v.lemma_, pr) in VPREP or (svp + v.lemma_, pr) in NOTWO:
                    continue
                if not c2 or pr in ('über', 'vor') or v.pos_ not in ('VERB', 'AUX') or (v.lemma_, pr) in VPREP or v.lemma_ in FIXV or d[t.i - 1].dep_ == 'op':
                    continue
                o2 = tab[(c2, g)]
                o = opts(t.text, [o2] + [x for x in dict.fromkeys(tab.values()) if x not in (tab[(c, g)], o2, tab.get(('Gen', g)))], 3, random)
                if o2 not in [x.lower() for x in o]:
                    o[-1] = o2
                q = 'wo? / wann? (place, time) or a fixed phrase → dative' if c == 'Dat' else 'wohin? (movement to a goal, change) or a fixed phrase → accusative'
                wo.append(item(li, t, o=o, h=n.text + ', ' + base(g), x='%s %s %s — %s' % (pr, t.text, d[t.i + 1:n.i + 1].text, q), ty=1, _k=pr + c))
                continue
            if pr and pr not in PCASE:
                continue
            if pr:
                if c not in PCASE[pr]:
                    continue
                why = 'after «%s» always %s' % (pr, CN[c])
            else:
                if n.dep_ not in ROLE or {'sb': 'Nom', 'oa': 'Acc', 'da': 'Dat', 'ag': 'Gen'}[n.dep_] != c:
                    continue
                why = '%s: %s' % (ROLE[n.dep_], CN[c])
            both = n.text == n.lemma_
            valid = {tab.get((c, g))} | ({tab.get((c, 'Plur')), tab.get((c, gender_in_dict(n.text)))} if both else set())
            if n.dep_ in ('sb', 'oa') and not pr and g in ('Masc',):
                pass
            wrong = [x for x in dict.fromkeys(tab.values()) if x not in valid]
            if not pr and n.dep_ == 'ag':
                pass
            out.append(item(li, t, o=opts(t.text, wrong, 3, random), h='%s, %s' % (n.text, base(g)), x='%s %s — %s; %s' % (t.text, d[t.i + 1:n.i + 1].text, why, base(g)), ty=1, _k=w + c))
    return out, wo


def adjectives():
    out = []
    for li, d in DOC.items():
        for t in d:
            if t.tag_ != 'ADJA' or not free(li, t) or not t.text.islower() or t.i == 0:
                continue
            mm = re.match(r'^(.{2,}?)(en|em|er|es|e)$', t.text)
            p = d[t.i - 1]
            n = t.head
            if not mm or n.pos_ != 'NOUN' or n.i != t.i + 1 or p.tag_ not in ('ART', 'PPOSAT', 'PDAT', 'APPRART', 'PIAT') or p.tag_ != 'APPRART' and p.head != n:
                continue
            c, g, e = m(n, 'Case'), gn(n), mm.group(2)
            w = p.text.lower()
            weak = p.tag_ in ('PDAT', 'APPRART') or w in DEF.values() or re.search(r'(e|em|en|er|es)$', w) and p.tag_ in ('ART', 'PPOSAT') or p.tag_ == 'PIAT' and w.startswith(('jede', 'alle'))
            mixed = w in ('ein', 'kein', 'mein', 'dein', 'sein', 'ihr', 'unser', 'euer')
            if not c or not g or not (weak or mixed):
                continue
            if mixed:
                want = {'Masc': 'er', 'Neut': 'es'}.get(g) if c in ('Nom', 'Acc') else None
                kind = 'after «%s» without an ending the adjective shows the gender' % w
            else:
                want = 'e' if g != 'Plur' and (c == 'Nom' or c == 'Acc' and g != 'Masc') else 'en'
                kind = 'the article word «%s» already shows the case, so the adjective only takes -e / -en' % w
            if want != e:
                continue
            st = mm.group(1)
            out.append(item(li, t, o=opts(t.text, [st + x for x in ('e', 'en', 'er', 'es', 'em') if x != e], 3, random), h=(p.text + ' ' if 0 else '') + st + '__ ' + n.text + ', ' + ('plural' if g == 'Plur' else GN[g]),
                            x='%s %s %s — %s, %s: %s' % (p.text, t.text, n.text, CN[c], 'plural' if g == 'Plur' else GN[g], kind), ty=1, _k=e + ('m' if mixed else 'w')))
    return out


PRON = {'mich': 'mir ich', 'mir': 'mich ich', 'dich': 'dir du', 'dir': 'dich du', 'ihn': 'ihm er', 'ihm': 'ihn er', 'ihnen': 'sie', 'sie': 'ihnen ihr', 'ihr': 'sie ihnen'}


def pronouns():
    out = []
    for li, d in DOC.items():
        for t in d:
            w = t.text.lower()
            if t.tag_ not in ('PPER', 'PRF') or w not in ('mich', 'mir', 'dich', 'dir', 'ihn', 'ihm', 'ihnen') or not free(li, t) or (w == 'ihnen' and t.text[0].isupper()):
                continue
            c = {'mich': 'Acc', 'dich': 'Acc', 'ihn': 'Acc'}.get(w, 'Dat')
            pr = d[t.i - 1].text.lower() if t.i and d[t.i - 1].tag_ == 'APPR' else None
            fam = {'m': ['mich', 'mir', 'ich'], 'd': ['dich', 'dir', 'du']}.get(w[0]) or (['ihn', 'ihm', 'er', 'ihnen'] if w in ('ihn', 'ihm') else ['ihnen', 'sie', 'ihr'])
            if pr:
                if pr not in PCASE or c not in PCASE[pr]:
                    continue
                why = 'after «%s»: %s' % (pr, CN[c])
            elif (t.tag_ == 'PRF' or m(t, 'Reflex') == 'Yes') and re.search(r'\b%s\b' % ('ich' if w[0] == 'm' else 'du'), d.text.lower()):
                why = 'reflexive: %s' % CN[c]
            else:
                why = '%s: %s' % ('direct object' if c == 'Acc' else 'indirect object or a dative verb (helfen, gefallen, gehören …)', CN[c])
            out.append(item(li, t, o=opts(t.text, [x for x in fam if x != w], 3, random), h='', x='%s — %s' % (t.text, why), _k=w))
    return out


# ---------- verb forms, taken from what the corpus itself uses ----------
INF = {t.text.lower() for d in DOC.values() for t in d if t.tag_ in ('VVINF', 'VAINF', 'VMINF')} | set('sein haben werden können müssen dürfen sollen wollen mögen wissen boomen'.split())     # infinitives that really occur
FORM = defaultdict(Counter)
for d in DOC.values():
    for t in d:
        if t.tag_ in ('VVFIN', 'VMFIN', 'VAFIN') and t.text.isalpha():
            FORM[(t.lemma_, m(t, 'Tense'), m(t, 'Mood'), m(t, 'Person'), m(t, 'Number'))][t.text.lower()] += 1
PN = {('1', 'Sing'): 'ich', ('2', 'Sing'): 'du', ('3', 'Sing'): 'er / sie / es', ('1', 'Plur'): 'wir', ('2', 'Plur'): 'ihr', ('3', 'Plur'): 'sie / Sie'}
BAD = re.compile(r'[^a-zäöüß]')


def regular(inf):
    if not re.match(r'^[a-zäöüß]{4,}$', inf) or not inf.endswith('en'):
        return []
    s = inf[:-2]
    e = 'e' if re.search(r'[td]$', s) else ''
    return [s + 'e', s + e + ('t' if re.search(r'[sßzx]$', s) else 'st'), s + e + 't', inf]


def verbs():
    pr, pp = [], []
    for li, d in DOC.items():
        for t in d:
            if t.tag_ in ('VVFIN', 'VMFIN') and m(t, 'Tense') == 'Pres' and m(t, 'Mood') == 'Ind' and t.text.islower() and free(li, t):
                sb = [c for c in t.children if c.dep_ == 'sb' and c.pos_ in ('NOUN', 'PRON', 'PROPN')]
                if not sb or sb[0].tag_ in ('PRELS',) or abs(sb[0].i - t.i) > 5:
                    continue
                s, per, num = sb[0], m(t, 'Person'), m(t, 'Number')
                if s.pos_ != 'PRON' and (per != '3' or m(s, 'Number') != num):
                    continue
                if s.text.lower() in ('das', 'es', 'was', 'wer', 'die') or s.tag_ in ('PIS',) or any(c.dep_ in ('cj', 'cd') for c in s.children):
                    continue
                fs = [f for k, c in FORM.items() if k[0] == t.lemma_ and k[1] == 'Pres' and k[2] == 'Ind' for f in c] + regular(t.lemma_)
                w = t.text
                per2 = {'ich': ('1', 'Sing'), 'du': ('2', 'Sing'), 'wir': ('1', 'Plur')}.get(s.text.lower())
                if s.text == 'ihr' and t.text.endswith('t'):
                    per2 = ('2', 'Plur')
                per, num = per2 or (per, num)
                ok = {w}
                if per == '3' and num == 'Sing':
                    # er könne, sie wolle, es basiere: correct too (Konjunktiv I), so never a wrong option
                    ok |= {t.lemma_[:-1], t.lemma_[:-2] + 'e'}
                if s.text.lower() == 'sie':
                    # «Sie warten» / «Sie wartet»: she, they or you — both are German
                    ok |= {'könne', 'wolle', 'solle', 'müsse', 'dürfe', 'möge'} | {t.lemma_} | {f for n in ('Sing', 'Plur') for f in FORM.get((t.lemma_, 'Pres', 'Ind', '3', n), ())} | set(regular(t.lemma_)[2:3]) | {t.lemma_[:-2] + 't', t.lemma_[:-2] + 'et'}
                if t.lemma_[:1] != w[:1] or w in ('weißt', 'weiß') and t.lemma_ != 'wissen' or t.lemma_ not in INF or t.i + 1 < len(d) and d[t.i + 1].text[:1] in '’\'' or not re.search('[aeiouäöüy]', t.lemma_[:-2]):
                    continue
                fs = [f for f in fs if f[:1] == w[:1]]
                o = opts(w, [f for f in dict.fromkeys(fs) if f not in ok and f.islower() and not BAD.search(f) and not f.endswith(("e'",))][:6], 3, random)
                if len(o) < 3 or not t.lemma_.endswith('n') or not t.lemma_.islower():
                    continue
                # only real forms: a stem-changing verb must not offer an invented one as right
                pr.append(item(li, t, o=o, h=t.lemma_, x='%s — present, %s form: the subject is «%s»' % (w, PN.get((per, num), ''), s.text), ty=1, _k=PN.get((per, num), '') if t.tag_ == 'VVFIN' else 'modal'))
            if t.tag_ == 'VVPP' and t.text.islower() and free(li, t) and t.lemma_.endswith('n') and t.lemma_ != t.text and t.lemma_.islower():
                aux = t.head if t.head.lemma_ in ('haben', 'sein', 'werden') and t.head.pos_ == 'AUX' else None
                if aux is None:
                    continue
                inf = t.lemma_
                past = [f for k, c in FORM.items() if k[0] == inf and k[1] == 'Past' for f in c]
                pres = [f for k, c in FORM.items() if k[0] == inf and k[1] == 'Pres' and k[3] == '3' and k[4] == 'Sing' for f in c]
                st = inf[:-2] if inf.endswith('en') else inf[:-1]
                fake = ['ge' + st + 't', 'ge' + st + 'en', st + 't'] if not re.match(r'^(be|ge|er|ver|zer|ent|emp|miss|ab|an|auf|aus|ein|mit|nach|vor|zu|weg|her|hin|um|über|unter|durch|wieder|zurück|teil|statt|fest|los|raus|rein|runter|weiter|zusammen)', inf) and not inf.endswith('ieren') else [st + 't', 'ge' + st + 't'] if not re.match(r'^(ab|an|auf|aus|ein|mit|nach|vor|zu)', inf) else []
                cand = past[:2] + pres[:1] + fake + ([inf] if aux.lemma_ != 'werden' else [])
                o = opts(t.text, [f for f in dict.fromkeys(cand) if f != t.text and not BAD.search(f)], 3, random)
                if len(o) < 4:
                    continue
                kind = {'haben': 'Perfekt with haben', 'sein': 'with sein (Perfekt or a state)', 'werden': 'Passiv with werden'}[aux.lemma_]
                pp.append(item(li, t, o=o, h=inf, x='%s → %s — Partizip II; here: %s' % (inf, t.text, kind), ty=1, _k='ge' if t.text.startswith('ge') else 'no'))
    return pr, pp


def plurals():
    out = []
    for li, d in DOC.items():
        for t in d:
            if t.tag_ != 'NN' or m(t, 'Number') != 'Plur' or m(t, 'Case') == 'Dat' or not free(li, t) or t.text not in LEX_G and t.lemma_ not in LEX_G:
                continue
            g = (LEX_G.get(t.lemma_) or LEX_G.get(t.text))[0]
            mm = re.match(r'^(der|die|das) ([A-ZÄÖÜ][a-zäöüß]+), (\S+)', g)
            if not mm or mm.group(2) == t.text:
                continue
            s = mm.group(2)
            um = s
            for a, b in (('a', 'ä'), ('o', 'ö'), ('u', 'ü')):
                k = s.lower().rfind(a)
                if k > 0:
                    um = s[:k] + b + s[k + 1:]
                    break
            c = [s + 'e', s + 'en', s + 'er', s + 's', um + 'e', um + 'er', s] if not s.endswith('e') else [s + 'n', s + 's', s + 'r', um + 'n', s]
            if t.text not in c + [s + 'n', um, s + 'nen', s[:-2] + 'en']:
                continue
            c = [x for x in c if not re.search(r'(ee|sss|enen)', x) and x != t.text]
            if len(opts(t.text, c, 3, random)) < 3:
                continue
            out.append(item(li, t, o=opts(t.text, c, 3, random), h='%s %s → plural' % (mm.group(1), s), x='%s %s → die %s' % (mm.group(1), s, t.text), ty=1, _k=t.text[-2:] if t.text != s else '0'))
    return out


# ---------- verbs, nouns and adjectives with a fixed preposition ----------
h = open(corpus.P('apps/derek.html'), encoding='utf-8').read()
REK, _ = json.JSONDecoder().raw_decode(h[h.index('var REK=') + 8:])
VP = defaultdict(list)
for v in REK['v']:
    VP[re.sub(r'^sich ', '', v['v'])].append((v['p'], v['c'], v['en'], v['v']))
MORE_V = '''abhalten|von|Dat|to keep from
ausgehen|von|Dat|to assume
beitragen|zu|Dat|to contribute to
beruhen|auf|Dat|to be based on
basieren|auf|Dat|to be based on
bestehen|aus|Dat|to consist of
betreffen|_|_|_
diskutieren|über|Akk|to discuss
einladen|zu|Dat|to invite to
führen|zu|Dat|to lead to
gehen|um|Akk|es geht um: it is about
gehören|zu|Dat|to be part of
handeln|um|Akk|es handelt sich um: it is a matter of
hinweisen|auf|Akk|to point out
kommen|zu|Dat|es kommt zu: there is, it results in
leiden|unter|Dat|to suffer from
liegen|an|Dat|es liegt an: it is because of
profitieren|von|Dat|to benefit from
reagieren|auf|Akk|to react to
rechnen|mit|Dat|to expect, reckon with
reden|über|Akk|to talk about
sorgen|für|Akk|to ensure, take care of
sprechen|über|Akk|to talk about
stehen|für|Akk|to stand for
stoßen|auf|Akk|to come across
suchen|nach|Dat|to look for
teilnehmen|an|Dat|to take part in
überzeugen|von|Dat|to convince of
umgehen|mit|Dat|to deal with
unterscheiden|von|Dat|to distinguish from
verbinden|mit|Dat|to connect with
vergleichen|mit|Dat|to compare with
verzichten|auf|Akk|to do without
wirken|auf|Akk|to have an effect on
auskommen|mit|Dat|to get by with
beschäftigen|mit|Dat|to deal with, occupy oneself with
auseinandersetzen|mit|Dat|to grapple with
konzentrieren|auf|Akk|to concentrate on
verlassen|auf|Akk|to rely on
gewöhnen|an|Akk|to get used to
erinnern|an|Akk|to remind / remember
glauben|an|Akk|to believe in
denken|an|Akk|to think of
achten|auf|Akk|to pay attention to
warten|auf|Akk|to wait for
kämpfen|für|Akk|to fight for
kämpfen|gegen|Akk|to fight against
interessieren|für|Akk|to be interested in
entscheiden|für|Akk|to decide on
bewerben|um|Akk|to apply for
kümmern|um|Akk|to look after
bitten|um|Akk|to ask for
träumen|von|Dat|to dream of
erzählen|von|Dat|to tell about
halten|von|Dat|to think of (opinion)
halten|für|Akk|to consider to be
freuen|auf|Akk|to look forward to
freuen|über|Akk|to be pleased about
ankommen|auf|Akk|es kommt auf … an: it depends on'''
for ln in MORE_V.split('\n'):
    v, p, c, en = ln.split('|')
    if p != '_' and not any(x[0] == p for x in VP[v]):
        VP[v].append((p, c, en, v))
VP['ankommen'] = [('auf', 'Akk', 'es kommt darauf an: it depends on', 'ankommen')]
VPREP = {(v, x[0]) for v, L in VP.items() for x in L}
NOTWO = {('festhalten', 'an'), ('verzweifeln', 'an'), ('erkennen', 'an'), ('sterben', 'an'), ('hängen', 'an'), ('zweifeln', 'an'), ('arbeiten', 'an'), ('mitwirken', 'an'), ('reagieren', 'auf'), ('bestehen', 'auf'), ('bestehen', 'in'), ('beharren', 'auf'), ('vertiefen', 'in'), ('verlieben', 'in'), ('messen', 'an'), ('unterscheiden', 'in'), ('irren', 'in')}
FIXV = set('sein haben werden machen nehmen bringen setzen stellen kommen'.split())
ALSO = {'sagen': 'auf von über', 'überzeugen': 'mit', 'auffordern': 'mit', 'bitten': 'mit', 'antworten': 'mit für', 'reagieren': 'mit', 'beteiligen': 'mit', 'sprechen': 'von mit für zu', 'reden': 'von mit', 'diskutieren': 'mit', 'erzählen': 'über', 'kommen': 'aus in auf von an nach mit', 'gehen': 'in nach zu auf an mit aus', 'stehen': 'auf in an vor unter zu', 'führen': 'in auf an', 'suchen': 'in', 'liegen': 'in auf bei', 'halten': 'an in auf', 'wirken': 'in bei', 'handeln': 'von mit', 'gehören': 'in', 'leiden': 'an', 'kämpfen': 'für gegen um mit', 'bestehen': 'auf in', 'entscheiden': 'über gegen', 'denken': 'über in', 'freuen': 'mit', 'arbeiten': 'mit bei für in', 'warten': 'in an mit', 'glauben': 'in', 'achten': '', 'fragen': 'in', 'schreiben': 'über mit', 'lachen': 'mit', 'leben': 'in mit', 'stoßen': 'an gegen in', 'verbinden': 'in', 'verlassen': 'in', 'einladen': 'in', 'sorgen': 'um mit', 'gewöhnen': '', 'informieren': 'von', 'ankommen': 'in bei'}
POOL = 'an auf für mit über um von vor zu nach bei in gegen aus'.split()


def verb_prep():
    out, da = [], []
    for li, d in DOC.items():
        for t in d:
            if t.tag_ not in ('APPR', 'APPRART', 'PROAV') or not free(li, t) or t.head.pos_ not in ('VERB', 'AUX'):
                continue
            v = t.head
            svp = [c.text for c in v.children if c.dep_ == 'svp']
            lem = (svp[0].lower() if svp else '') + v.lemma_
            if lem not in VP and svp:
                continue
            w = t.text.lower()
            if t.tag_ == 'PROAV':
                mm = re.match(r'^(?:da|wo)r?(an|auf|für|mit|über|um|von|vor|zu|nach|bei|in|gegen|aus)$', w)
                if not mm or w in ('dabei', 'damit', 'davor', 'danach', 'dazu') and t.dep_ != 'op' or t.dep_ != 'op' or lem == 'sein':
                    continue
                b = mm.group(1)
            else:
                b = APPR.get(w, w)
            hit = [x for x in VP.get(lem, []) if x[0] == b]
            if not hit or t.dep_ not in ('op', 'mo', 'pd') or lem in ('kommen', 'gehen', 'stehen', 'liegen', 'führen') and t.dep_ != 'op':
                continue
            bad = {x[0] for x in VP[lem]} | set(ALSO.get(lem, '').split()) | {b}
            if lem in ('werden', 'sein', 'arbeiten') and t.tag_ != 'PROAV':
                continue
            good = [p for p in POOL if p not in bad]
            p, c, en, disp = hit[0]
            if t.tag_ == 'PROAV':
                pre = w[:2]
                o = opts(t.text, [pre + ('r' if q[0] in 'aeiouäöü' else '') + q for q in good if q not in ('in', 'nach', 'vor', 'bei', 'zu', 'gegen')], 3, random)   # danach, davor, dabei, dazu, dagegen also stand on their own
                da.append(item(li, t, o=o, h=disp, x='%s %s (+ %s) — %s → %s' % (disp, p, c + '.' if not c.endswith('.') else c, en, w), _k=w))
            else:
                if t.tag_ == 'APPRART':
                    o = opts(t.text, [q for q, b2 in (('am', 'an'), ('im', 'in'), ('vom', 'von'), ('zum', 'zu'), ('beim', 'bei')) if b2 not in bad], 3, random) if w in ('am', 'im', 'vom', 'zum', 'beim') else None
                    if not o or len(o) < 3:
                        continue
                else:
                    o = opts(t.text, good, 3, random)
                out.append(item(li, t, o=o, h=disp + ' + ?', x='%s %s + %s. — %s' % (disp, p, c.rstrip('.'), en), _k=lem))
    return out, da


NP = {'Angst': 'vor', 'Interesse': 'an', 'Einfluss': 'auf', 'Grund': 'für', 'Antwort': 'auf', 'Blick': 'auf', 'Zugang': 'zu', 'Unterschied': 'zwischen', 'Verständnis': 'für', 'Kritik': 'an', 'Lust': 'auf', 'Erfahrung': 'mit', 'Erfahrungen': 'mit',
      'Recht': 'auf', 'Beispiel': 'für', 'Beitrag': 'zu', 'Verantwortung': 'für', 'Hoffnung': 'auf', 'Mangel': 'an', 'Suche': 'nach', 'Wunsch': 'nach', 'Vertrauen': 'in', 'Beziehung': 'zu', 'Bedarf': 'an', 'Reaktion': 'auf', 'Verhältnis': 'zu', 'Zweifel': 'an',
      'Anspruch': 'auf', 'Umgang': 'mit', 'Kampf': 'gegen', 'Respekt': 'vor', 'Vergleich': 'zu', 'Gefühl': 'für', 'Nachfrage': 'nach', 'Forderung': 'nach', 'Auswirkungen': 'auf', 'Chance': 'auf', 'Gegensatz': 'zu', 'Zusammenarbeit': 'mit', 'Probleme': 'mit', 'Anteil': 'an', 'Teilnahme': 'an', 'Informationen': 'über', 'Frage': 'nach', 'Ursache': 'für', 'Gründe': 'für', 'Voraussetzung': 'für', 'Argument': 'für', 'Schuld': 'an', 'Glaube': 'an', 'Sehnsucht': 'nach', 'Kontakt': 'zu', 'Einblick': 'in'}
AP = {'abhängig': 'von', 'stolz': 'auf', 'zufrieden': 'mit', 'verantwortlich': 'für', 'interessiert': 'an', 'überzeugt': 'von', 'typisch': 'für', 'wichtig': 'für', 'bekannt': 'für', 'begeistert': 'von', 'verbunden': 'mit', 'vergleichbar': 'mit', 'angewiesen': 'auf', 'einverstanden': 'mit', 'froh': 'über', 'gespannt': 'auf', 'offen': 'für', 'betroffen': 'von', 'weit': 'von', 'neugierig': 'auf', 'unabhängig': 'von', 'geeignet': 'für', 'dankbar': 'für', 'konfrontiert': 'mit', 'beschäftigt': 'mit', 'gut': 'für', 'schlecht': 'für', 'schuld': 'an', 'beteiligt': 'an', 'verheiratet': 'mit', 'befreundet': 'mit', 'bereit': 'zu', 'fertig': 'mit', 'entscheidend': 'für', 'verantwortlich': 'für', 'zuständig': 'für', 'gefährlich': 'für', 'entfernt': 'von'}
NALT = {'Zugang': 'in bei über von', 'Frage': 'an auf zu über mit bei', 'Kontakt': 'mit', 'Vertrauen': 'zu', 'Kampf': 'für um mit', 'Beziehung': 'mit zwischen', 'Verhältnis': 'zwischen', 'Vergleich': 'mit', 'Blick': 'in aus über von', 'Recht': 'in an', 'gut': 'in mit bei an gegen zu', 'schlecht': 'in mit bei', 'wichtig': 'bei in', 'bekannt': 'in mit aus', 'froh': 'für', 'bereit': 'für', 'Kritik': 'von', 'Chance': 'für in', 'Einfluss': 'von', 'Probleme': 'bei in', 'Informationen': 'für von aus zu', 'Antwort': 'von', 'Gefühl': 'von', 'Argument': 'gegen', 'Interesse': 'von', 'Reaktion': 'von', 'Erfahrung': 'in', 'Erfahrungen': 'in', 'Angst': 'um', 'Beispiel': 'aus', 'begeistert': 'über', 'verbunden': 'in', 'Grund': 'gegen', 'Gründe': 'gegen', 'Unterschied': 'in', 'Anteil': 'von', 'zufrieden': 'über bei', 'Zusammenarbeit': 'zwischen', 'Teilnahme': 'von', 'offen': 'in gegenüber', 'stolz': 'über', 'dankbar': ''}


def noun_prep():
    out = []
    for li, d in DOC.items():
        for t in d[:-1]:
            n = d[t.i + 1]
            w = t.text
            p = NP.get(w) if t.pos_ == 'NOUN' else AP.get(w) if t.pos_ in ('ADJ', 'ADV', 'VERB') else None
            if not p or n.tag_ not in ('APPR', 'APPRART') or APPR.get(n.text.lower(), n.text.lower()) != p or not free(li, n):
                continue
            if w == 'Beispiel' and t.i and d[t.i - 1].text.lower() == 'zum':
                continue
            bad = {p} | set(NALT.get(w, '').split())
            if n.tag_ == 'APPRART':
                o = opts(n.text, [q for q, b2 in (('am', 'an'), ('im', 'in'), ('vom', 'von'), ('zum', 'zu'), ('beim', 'bei'), ('zur', 'zu')) if b2 not in bad and (n.text != 'zur')], 3, random)
                if len(o) < 4:
                    continue
            else:
                o = opts(n.text, [q for q in POOL if q not in bad], 3, random)
            out.append(item(li, n, o=o, h='%s + ?' % w, x='%s %s + %s' % (w, p, {'Acc': 'Akk.', 'Dat': 'Dat.'}['Acc' if p in P_ACC or p in ('auf', 'über', 'in') else 'Dat']), _k=w))
    return out


def prep_case():
    out, zeit = [], []
    DAY = re.compile(r'^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Abend|Morgen|Nachmittag|Vormittag|Wochenende|Anfang|Ende|Tag)$')
    MON = re.compile(r'^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Sommer|Winter|Frühling|Herbst|Jahr|Jahre|Jahrhundert|Moment|Alter|Laufe)$')
    for li, d in DOC.items():
        for t in d[:-1]:
            w = t.text.lower()
            if not free(li, t):
                continue
            if w in ('am', 'im') and t.tag_ == 'APPRART' and (DAY.match(d[t.i + 1].text) or MON.match(d[t.i + 1].text)) or w == 'um' and t.tag_ in ('APPR', 'KOUI') and t.i + 2 < len(d) and d[t.i + 2].text == 'Uhr':
                n = d[t.i + 1].text
                if w == 'am' and not DAY.match(n) or w == 'im' and not MON.match(n):
                    continue
                o = opts(t.text, [x for x in ('am', 'im', 'um', 'zum') if x != w and not (n in ('Ende', 'Anfang') and x == 'zum')], 3, random)
                x = {'am': 'am + day, part of the day, weekend; am Anfang / am Ende', 'im': 'im + month, season, year, century', 'um': 'um + clock time'}[w]
                zeit.append(item(li, t, o=o, h='', x='%s %s — %s' % (t.text, n, x), _k=w))
                continue
            if t.tag_ != 'APPR' or w not in PCASE or w in P_TWO:
                continue
            a = d[t.i + 1]
            n = noun_of(a) if a.tag_ in ('ART', 'PPOSAT', 'PDAT') else None
            if n is None or not gn(n):
                continue
            c, g = m(n, 'Case'), gn(n)
            if c not in PCASE[w]:
                continue
            e = a.text.lower()
            tab = DEF if e in DEF.values() else None
            form = e if tab else 'ein' + re.sub(r'^(ein|kein|mein|dein|sein|ihr|unser|eur|dies|jen|jed)', '', e) if re.match(r'^(ein|kein|mein|dein|sein|ihr|unser|eur)', e) else None
            if not form:
                continue
            tb = tab or IND
            fits = {cc for (cc, gg), f in tb.items() if f == form and (gg == g or n.text == n.lemma_)}
            if g == 'Plur' and not tab:
                fits = {'Dat'} if form == 'einen' else {'Nom', 'Acc'} if form == 'eine' else {'Gen'}
            o = opts(t.text, [p for p in ('für', 'ohne', 'gegen', 'durch', 'mit', 'nach', 'bei', 'seit', 'von', 'zu', 'aus', 'wegen', 'trotz') if p != w and not (PCASE[p] & fits) and not (p in ('wegen', 'trotz') and 'Dat' in fits)], 3, random)
            if len(o) < 4:
                continue
            out.append(item(li, t, o=o, h='', x='%s — «%s» takes the %s: %s' % (d[t.i:n.i + 1].text, w, CN[c], a.text), _k=w))
    return out, zeit


# ---------- build the sentence ----------
def build():
    G = defaultdict(list)
    for li, d in DOC.items():
        l = lines[li]
        t = l['t'].strip()
        W = [x for x in d if not x.is_punct and not x.is_space]
        n = len(W)
        if not 4 <= n <= 11 or not re.match(r'^[A-ZÄÖÜ]', t) or not re.search(r'[.?!]$', t) or re.search(r'[\d„“"()—–:;…/&]|[.?!].|^(na|ja|nein|also|so) |\b(ähm?|hm|mhm|okay|ja,|genau|also,)\b', t, re.I) or t.count(',') > 2:
            continue
        ws = [x.text for x in W]
        if ' '.join(ws) != re.sub(r'[,.?!]', '', t) or any('-' == w for w in ws):
            continue
        if not any(x.tag_ in ('VVFIN', 'VAFIN', 'VMFIN') for x in W):
            continue
        low = ws[:]
        if W[0].pos_ not in ('NOUN', 'PROPN') and ws[0] not in ('Sie', 'Ihr', 'Ihnen', 'Ihre'):
            low[0] = ws[0][0].lower() + ws[0][1:]
        have = {w.lower() for w in ws}
        dec = []
        for x in random.sample(W, n):
            w = x.text.lower()
            alt = None
            if x.tag_ == 'ART' and w in DEF.values():
                alt = random.choice([a for a in ('der', 'die', 'das', 'den', 'dem') if a not in have] or [None])
            elif x.tag_ in ('ART', 'PPOSAT', 'PIAT') and re.match(r'^(ein|kein|mein|dein|sein|ihr|unser)(e|en|em|er|es)?$', w):
                st = re.match(r'^(ein|kein|mein|dein|sein|ihr|unser)', w).group(1)
                alt = random.choice([st + a for a in ('', 'e', 'en', 'em', 'er') if st + a not in have] or [None])
            elif x.tag_ in ('PPER', 'PRF') and w in ('mich', 'mir', 'dich', 'dir', 'ihn', 'ihm'):
                alt = {'mich': 'mir', 'mir': 'mich', 'dich': 'dir', 'dir': 'dich', 'ihn': 'ihm', 'ihm': 'ihn'}[w]
            elif x.tag_ in ('VVFIN', 'VAFIN', 'VMFIN'):
                fs = [f for k, c in FORM.items() if k[0] == x.lemma_ and k[1] == m(x, 'Tense') and k[2] == 'Ind' for f in c]
                fs = sorted({f for f in fs if f not in have and f[:2] == w[:2]})
                alt = random.choice(fs) if fs else None
            elif x.tag_ in ('KOUS', 'KON', 'PRELS'):
                alt = random.choice([a for a in {'KOUS': ('weil', 'dass', 'ob', 'wenn'), 'KON': ('aber', 'sondern', 'oder'), 'PRELS': ('der', 'die', 'das', 'dem')}[x.tag_] if a not in have])
            if alt and alt not in have and alt not in dec:
                dec.append(alt)
            if len(dec) == 2:
                break
        if len(dec) < 2:
            continue
        tags = [x.tag_ for x in W]
        fin = next(x for x in W if x.tag_ in ('VVFIN', 'VAFIN', 'VMFIN'))
        if any(x.tag_ in ('PRELS', 'PRELAT') for x in W) and ',' in t:
            k = 'rel'
        elif 'PTKZU' in tags or any(x.tag_ == 'VVIZU' and 'zu' in x.text[1:-2] and x.text != x.lemma_ for x in W) or 'KOUI' in tags:
            k = 'zu'
        elif 'KOUS' in tags and ',' in t:
            k = 'neb'
        elif t.endswith('?'):
            k = 'q'
        elif 'VVPP' in tags and fin.lemma_ == 'werden' or 'VAPP' in tags and 'worden' in have:
            k = 'pass'
        elif 'VVPP' in tags and fin.tag_ == 'VAFIN':
            k = 'perf'
        elif 'VMFIN' in tags and 'VVINF' in tags:
            k = 'mod'
        elif 'PTKVZ' in tags:
            k = 'trenn'
        elif W[0].dep_ in ('mo', 'oa', 'op', 'da') and W[0].tag_ not in ('KON', 'ITJ') and fin.i <= 4:
            k = 'vor'
        elif n <= 6:
            k = 'short'
        else:
            continue
        G[k].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, bt=low, d=dec, _k=0))
    return G


# ---------- connectors ----------
C1 = dict(weil='weil', deshalb='deshalb', deswegen='deshalb', daher='daher', sodass='sodass', obwohl='obwohl', trotzdem='trotzdem', dennoch='dennoch', allerdings='allerdings', sondern='sondern', jedoch='jedoch', stattdessen='stattdessen',
          falls='falls', sofern='sofern', sonst='sonst', ansonsten='', nachdem='nachdem', bevor='bevor', seitdem='seitdem', sobald='sobald', solange='solange', indem='indem', außerdem='ausserdem', beziehungsweise='beziehungsweise',
          jedenfalls='jedenfalls', übrigens='uebrigens', nämlich='naemlich', zumal='zumal', somit='somit', folglich='folglich', immerhin='immerhin', hingegen='dagegen', wohingegen='wohingegen', ehe='ehe', aber='aber', denn='denn', damit='damit', bis='bis', als='als', sprich='sprich', demnach='somit', infolgedessen='infolgedessen', obschon='obgleich')
C2 = [('nicht_nur', 'nicht nur', 'sondern auch'), ('entweder', 'entweder', 'oder'), ('weder', 'weder', 'noch'), ('sowohl', 'sowohl', 'als auch'), ('je_desto', 'je', 'desto'), ('zwar_aber', 'zwar', 'aber'), ('einerseits', 'einerseits', 'andererseits'), ('um_zu', 'um', 'zu'), ('ohne_dass', 'ohne', 'zu'), ('kaum', 'kaum', 'als')]
C3 = [('das_heisst', 'das heißt'), ('auch_wenn', 'auch wenn'), ('auch_wenn', 'selbst wenn'), ('als_ob', 'als ob'), ('und_zwar', 'und zwar'), ('es_sei_denn', 'es sei denn'), ('ohne_dass', 'ohne dass'), ('anstatt', 'anstatt dass')]


def connectors():
    old = corpus.load_json  # noqa
    s0 = open(corpus.P('apps/deconn.html'), encoding='utf-8').read()
    C, _ = json.JSONDecoder().raw_decode(s0[s0.index('CFG=') + 4:])
    have = {re.sub(r'\W', '', re.sub('[{}]', '', i['s'])).lower() for i in C['items']}
    ids = {c['id'] for c in C['conns']}
    out = defaultdict(list)
    for li, d in DOC.items():
        t = lines[li]['t'].strip()
        W = [x for x in d if not x.is_punct and not x.is_space]
        if not 5 <= len(W) <= 18 or not re.match(r'^[A-ZÄÖÜ]', t) or not re.search(r'[.?!]$', t) or re.search(r'[()—–:;…]|[.?!].', t) or re.sub(r'\W', '', t).lower() in have:
            continue
        hits = []
        for cid, ph in C3:
            for mm in re.finditer(r'\b' + ph + r'\b', t, re.I):
                hits.append((cid, [mm.span()]))
        if not hits:
            for cid, a, b in C2:
                mm = re.search(r'\b(%s)\b(.+?)\b(%s)\b' % (a, b), t, re.I)
                if mm:
                    if cid == 'um_zu' and not any(x.tag_ == 'KOUI' and x.text.lower() == 'um' for x in d) or cid == 'ohne_dass' and not any(x.tag_ == 'KOUI' for x in d) or cid == 'kaum':
                        continue
                    if cid in ('um_zu', 'ohne_dass') and not any(x.tag_ == 'PTKZU' and x.idx == mm.start(3) for x in d):
                        continue
                    hits.append((cid, [mm.span(1), mm.span(3)]))
        if not hits:
            for x in d:
                w = x.text.lower()
                cid = C1.get(w)
                if not cid:
                    continue
                if w in ('damit', 'bis', 'als', 'seitdem', 'nachdem', 'ehe') and x.tag_ != 'KOUS' or w == 'als' and not (any(y.tag_ in ('VVFIN', 'VAFIN') and m(y, 'Tense') == 'Past' for y in d) and (x.i == 0 or d[x.i - 1].text == ',')):
                    continue
                pv = d[x.i - 1].text.lower() if x.i else ''
                if w == 'nachdem' and pv == 'je' or w == 'daher' and pv == 'von' or w == 'daher' and d[x.i + 1].text.startswith(('komm', 'kam', 'rühr', 'stamm')) or w == 'als' and (pv in ('mehr', 'anders', 'so') or re.search(r'(er|mehr|anders|so|öfter)\b,? *$', d[:x.i].text) and not re.search(r'(aber|immer|Männer|Kinder|\b[A-ZÄÖÜ]\w+er),? *$', d[:x.i].text)):
                    continue
                if w in ('denn', 'aber', 'sondern') and not (x.i and d[x.i - 1].text == ',' and x.tag_ == 'KON'):
                    continue
                hits.append((cid, [(x.idx, x.idx + len(w))]))
        hits = [h for h in hits if h[0] in ids]
        if len(hits) != 1:
            continue
        cid, sp = hits[0]
        s, p = '', 0
        tt = lines[li]['t']
        off = len(tt) - len(tt.lstrip())
        for a, b in sp:
            if len(hits) and ' ' not in t[a:b] and cid in C1.values():
                a, b = a - off, b - off
            s += t[p:a] + re.sub(r'([\w-]+)', r'{\1}', t[a:b])
            p = b
        s += t[p:]
        l = lines[li]
        out[cid].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, c=cid, m=s))
    return out


if __name__ == '__main__':
    art, wo = articles()
    pr, pp = verbs()
    write('de', recs, [
        ('art', 'Artikel · Articles', 'der, den, dem, einen, einer … — gender and case', pick(art, 180, 1, lambda i: i['_k'], tid='art')),
        ('adj', 'Adjektivendungen · Adjective endings', 'After der, ein, mein …', pick(adjectives(), 150, 2, lambda i: i['_k'], tid='adj')),
        ('pron', 'mich oder mir? · Pronouns', 'mich / mir, dich / dir, ihn / ihm, ihnen', pick(pronouns(), 120, 3, lambda i: i['_k'], tid='pron')),
        ('praes', 'Präsens · Present tense', 'The verb agrees with its subject', pick(pr, 150, 4, lambda i: i['_k'], tid='praes')),
        ('pii', 'Partizip II · Past participle', 'gemacht, gegangen, verloren …', pick(pp, 140, 5, lambda i: i['_k'], tid='pii')),
        ('plur', 'Plural · Plural of nouns', 'das Kind → die Kinder', pick(plurals(), 120, 6, lambda i: i['_k'], tid='plur'))])
    vp, da = verb_prep()
    cs, zeit = prep_case()
    write('derek', recs, [
        ('vp', 'Verb + Präposition', 'warten auf, abhängen von, sich kümmern um …', pick(vp, 160, 11, lambda i: i['_k'], tid='vp')),
        ('da', 'darauf, davon, daran …', 'Verb + da(r)- + Präposition', pick(da, 90, 12, lambda i: i['_k'], tid='da')),
        ('np', 'Nomen und Adjektiv + Präposition', 'Angst vor, Interesse an, stolz auf …', pick(noun_prep(), 120, 13, lambda i: i['_k'], tid='np')),
        ('wo', 'Wo oder wohin? · Dative or accusative', 'in der Stadt or in die Stadt — choose the article', pick(wo, 130, 14, lambda i: i['_k'], tid='wo')),
        ('case', 'Präposition nach Fall · Preposition by case', 'The article shows the case: which preposition is possible?', pick(cs, 130, 15, lambda i: i['_k'], tid='case')),
        ('zeit', 'am, im oder um? · Time', 'am Montag, im Juli, um acht Uhr', pick(zeit, 80, 16, lambda i: i['_k'], tid='zeit'))])
    B = build()
    write('satz', recs, [
        ('short', 'Kurze Sätze · Short sentences', '4–6 words', pick(B['short'], 110, 21, tid='short')),
        ('vor', 'Vorfeld · Something else first', 'Not the subject in first place, the verb stays second', pick(B['vor'], 110, 22, tid='vor')),
        ('q', 'Fragen · Questions', 'Questions from the recordings', pick(B['q'], 100, 23, tid='q')),
        ('mod', 'Modalverben · Modal verbs', 'Modal verb second, infinitive at the end', pick(B['mod'], 90, 24, tid='mod')),
        ('perf', 'Perfekt', 'haben / sein second, participle at the end', pick(B['perf'], 90, 25, tid='perf')),
        ('trenn', 'Trennbare Verben · Separable verbs', 'The prefix goes to the end', pick(B['trenn'], 90, 26, tid='trenn')),
        ('pass', 'Passiv', 'werden + participle', pick(B['pass'], 60, 27, tid='pass')),
        ('neb', 'Nebensätze · Subordinate clauses', 'weil, dass, wenn, ob … — verb last', pick(B['neb'], 110, 28, tid='neb')),
        ('rel', 'Relativsätze · Relative clauses', 'der, die, das … — verb last', pick(B['rel'], 70, 29, tid='rel')),
        ('zu', 'zu + Infinitiv', 'um … zu, versuchen zu …', pick(B['zu'], 80, 30, tid='zu'))])
    C = connectors()
    out = []
    for cid, I in C.items():
        out += pick(I, 12, 31, maxlen=140, tid='c:' + cid)
    print('connectors', len(out), {k: min(12, len(v)) for k, v in C.items()})
    json.dump([dict(c=i['c'], s=i['m'], clip=[recs[i['r']]['au'], round(i['s'], 2), round(i['e'], 2)], srcl='Hören · ' + recs[i['r']]['title']) for i in out],
              open(os.path.join(HERE, '..', 'conn_path', 'listen-de.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
