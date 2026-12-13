"""German: real-de.json (Echte Sprache drills), real-de-vocab.json and deend-data.json (Endungen & Präpositionen).
Run from the repo root:  python3 tools/real/build_de.py      (needs spaCy with de_core_news_md)"""
import hashlib, json, os, pickle, random, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus
from common import write_json, cap, gloss_trim, vocab_block

random.seed(5)
recs, lines, DATA = corpus.de_corpus()
LEX_F, LEX_G = DATA['lex']['f'], DATA['lex']['g']

# ---------- parse once (cached between runs) ----------
CACHE = '/tmp/real_de_docs.pkl'


def parse_all():
    import spacy
    from spacy.tokens import DocBin
    nlp = spacy.load('de_core_news_md')
    key = hashlib.md5('\n'.join(l['t'] for l in lines).encode()).hexdigest()
    if os.path.exists(CACHE):
        k, data = pickle.load(open(CACHE, 'rb'))
        if k == key:
            return list(DocBin().from_bytes(data).get_docs(nlp.vocab))
    docs = list(nlp.pipe([l['t'] for l in lines], batch_size=200))
    db = DocBin(attrs=['ORTH', 'TAG', 'POS', 'MORPH', 'LEMMA', 'DEP', 'HEAD', 'SENT_START'])
    for d in docs:
        db.add(d)
    pickle.dump((key, db.to_bytes()), open(CACHE, 'wb'))
    return docs


DOCS = parse_all()
print('parsed', sum(len(d) for d in DOCS), 'tokens')


def item(li, a, b, ans, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], a=a, b=b, ans=ans)
    d.update({k: v for k, v in kw.items() if v not in (None, '', [])})
    return d


def m(t, k):
    v = t.morph.get(k)
    return v[0] if v else None


KAS = {'Nom': 'Nom.', 'Acc': 'Akk.', 'Dat': 'Dat.', 'Gen': 'Gen.'}
GEN = {'Masc': 'mask.', 'Fem': 'fem.', 'Neut': 'neutr.'}
NUM = {'Sing': 'Sg.', 'Plur': 'Pl.'}


def kgn(t):
    c, g, n = KAS.get(m(t, 'Case')), GEN.get(m(t, 'Gender')), NUM.get(m(t, 'Number'))
    if not c:
        return ''
    if n == 'Pl.':
        return '%s Pl.' % c
    return ' '.join(x for x in (c, n, g) if x)


# ---------- 1. Endungen & Präpositionen (deend-data.json) ----------
DET_STEM = re.compile(r'^(kein|mein|dein|sein|ihr|unser|eur|dies|jen|jed|welch|manch|solch|all)(e|en|em|er|es)$', re.I)
ADJ_END = re.compile(r'^(.{2,}?)(em|en|er|es|e)$')


def decl_type(doc, i):
    """schwach / gemischt / stark for the adjective at i, from the article word in front of it"""
    j = i - 1
    while j >= 0 and doc[j].tag_ in ('ADJA', 'ADV', 'ADJD', 'CARD', '$,', 'KON'):
        j -= 1
    if j < 0:
        return 'stark'
    d = doc[j]
    w = d.text.lower()
    if d.tag_ == 'APPRART':
        return 'schwach'
    if d.tag_ == 'ART' and m(d, 'Definite') == 'Def' or d.tag_ in ('PDAT', 'PWAT') or (d.tag_ == 'PIAT' and re.match(r'^(jed|all|manch|solch|beid|sämtlich)', w)):
        return 'schwach'
    if d.tag_ in ('ART', 'PPOSAT') or (d.tag_ == 'PIAT' and w.startswith('kein')):
        if w in ('ein', 'kein', 'mein', 'dein', 'sein', 'ihr', 'unser', 'euer', 'Ihr'.lower()):
            return 'gemischt'
        return 'schwach'
    return 'stark'


def deend():
    out, gram_ix, lem_ix, G, LM = {}, {}, {}, [], []
    meta = {}

    def gi(lab):
        if lab not in gram_ix:
            gram_ix[lab] = len(G)
            G.append(lab)
        return gram_ix[lab]

    def li_(lem):
        if lem not in lem_ix:
            lem_ix[lem] = len(LM)
            LM.append(lem)
        return lem_ix[lem]

    gi('Präposition')
    gi('Präposition + Artikel')
    by_rec = defaultdict(list)
    for i, l in enumerate(lines):
        by_rec[l['r']].append(i)
    for ri, idxs in by_rec.items():
        pid = recs[ri]['id']
        L = []
        for k, li in enumerate(idxs):
            doc = DOCS[li]
            gaps = []
            for i, t in enumerate(doc):
                w = t.text
                if t.tag_ == 'APPR' and w.isalpha():
                    gaps.append([t.idx, w, li_(w.lower()), 0])
                elif t.tag_ == 'APPRART' and w.isalpha():
                    gaps.append([t.idx, w, li_(w.lower()), 1])
                elif t.tag_ == 'ART' and w.lower() in ('der', 'die', 'das', 'den', 'dem', 'des'):
                    lab = 'best. Artikel · ' + kgn(t) if kgn(t) else 'best. Artikel'
                    gaps.append([t.idx + 1, w[1:], li_('der'), gi(lab)])
                elif t.tag_ == 'ART' and re.match(r'^ein(e|en|em|er|es)$', w, re.I):
                    lab = 'unbest. Artikel · ' + kgn(t) if kgn(t) else 'unbest. Artikel'
                    gaps.append([t.idx + 3, w[3:], li_('ein'), gi(lab)])
                elif t.tag_ in ('PPOSAT', 'PIAT', 'PDAT', 'PWAT') and DET_STEM.match(w):
                    mm = DET_STEM.match(w)
                    kind = {'PPOSAT': 'Possessivartikel', 'PDAT': 'Demonstrativartikel', 'PWAT': 'Fragewort', 'PIAT': 'Artikelwort'}[t.tag_]
                    if mm.group(1).lower() == 'kein':
                        kind = 'kein'
                    lab = kind + (' · ' + kgn(t) if kgn(t) else '')
                    gaps.append([t.idx + len(mm.group(1)), mm.group(2), li_(mm.group(1).lower() + ('er' if mm.group(1).lower() in ('dies', 'jen', 'jed', 'welch', 'manch', 'solch') else '')), gi(lab)])
                elif t.tag_ == 'ADJA' and w.isalpha():
                    if w[0].isupper() and i > 0:
                        continue           # Berliner Mauer, Deutsche Bahn: names
                    mm = ADJ_END.match(w)
                    if not mm or t.lemma_.lower() == w.lower():
                        continue
                    lab = 'Adjektiv (%s) · %s' % (decl_type(doc, i), kgn(t)) if kgn(t) else 'Adjektiv (%s)' % decl_type(doc, i)
                    gaps.append([t.idx + len(mm.group(1)), mm.group(2), li_(t.lemma_.lower()), gi(lab)])
            if gaps:
                L.append([k, gaps])
        out[pid] = L
        meta[pid] = [len(idxs), hashlib.md5(''.join(lines[i]['t'] for i in idxs).encode()).hexdigest()[:8]]
    write_json('deend-data.json', dict(v=1, meta=meta, lem=LM, gram=G, L=out))
    print('deend gaps', sum(len(g) for L in out.values() for _, g in L))


# ---------- 2. Modalpartikeln ----------
PART = ['ja', 'doch', 'mal', 'halt', 'eben', 'denn', 'eigentlich', 'wohl', 'schon', 'einfach']
ANSWERABLE = ['ja', 'doch', 'mal', 'halt', 'eben', 'denn', 'eigentlich', 'wohl']


def particles():
    out = []
    for li, doc in enumerate(DOCS):
        txt = lines[li]['t']
        q = txt.rstrip().endswith('?')
        for i, t in enumerate(doc):
            w = t.text
            if w not in ANSWERABLE or i == 0 or doc[i - 1].is_punct or doc[i - 1].is_sent_start and doc[i - 1].is_punct:
                continue
            if t.is_sent_start:
                continue
            nx = doc[i + 1] if i + 1 < len(doc) else None
            if nx is None or nx.is_punct and nx.text != '…' or nx.text.lower() in ('nein', 'ja', 'genau', 'klar'):
                continue
            if t.tag_ not in ('ADV', 'ADJD', 'PTKMA'):
                continue
            pv = doc[i - 1].text.lower()
            if w == 'mal' and (pv in ('noch', 'ein', 'zum', 'das', 'beim', 'erste', 'letzte', 'nächste', 'jedes', 'diesmal') or doc[i - 1].like_num or (nx and nx.text == 'mal')):
                continue
            if w == 'denn' and not q:
                continue
            if w == 'wohl' and pv in ('sehr', 'zum', 'das'):
                continue
            if w == 'eben' and nx and nx.text.lower() in ('erst', 'noch'):
                continue
            if w == 'ja' and i < 2:
                continue
            # the verb must come earlier: a particle sits in the middle field
            if not any(x.pos_ in ('VERB', 'AUX') for x in doc[max(0, i - 6):i]):
                continue
            present = {x.text for x in doc}
            pool = [p for p in ANSWERABLE if p != w and p not in present and not (p == 'denn' and not q)]
            if len(pool) < 3:
                continue
            o = [w] + random.sample(pool, 3)
            out.append(item(li, t.idx, t.idx + len(w), w, o=o, x='mp-' + w))
    return out


# ---------- 3. Nomen-Verb-Verbindungen ----------
NVV = [  # (Präposition or '', Nomen, Verb, Bedeutung (English), einfaches Verb)
    ('zu', 'Verfügung', 'stellen', 'to make available, provide', 'bereitstellen'), ('zu', 'Verfügung', 'stehen', 'to be available', 'verfügbar sein'),
    ('in', 'Frage', 'kommen', 'to be possible, be an option', 'möglich sein'), ('in', 'Frage', 'stellen', 'to call into question', 'bezweifeln'),
    ('', 'Rolle', 'spielen', 'to play a role, matter', 'wichtig sein'), ('', 'Entscheidung', 'treffen', 'to make a decision', 'entscheiden'),
    ('in', 'Kauf', 'nehmen', 'to accept (a downside), put up with', 'hinnehmen'), ('zu', 'Ausdruck', 'bringen', 'to express', 'ausdrücken'),
    ('zu', 'Ausdruck', 'kommen', 'to be expressed, show', 'sich zeigen'), ('', 'Kritik', 'üben', 'to criticise', 'kritisieren'),
    ('', 'Bezug', 'nehmen', 'to refer (to)', 'sich beziehen'), ('in', 'Anspruch', 'nehmen', 'to use, take up (time, a service)', 'nutzen / beanspruchen'),
    ('zu', 'Sprache', 'bringen', 'to bring up, raise', 'ansprechen'), ('zu', 'Sprache', 'kommen', 'to come up (in a discussion)', 'besprochen werden'),
    ('', 'Maßnahme', 'ergreifen', 'to take measures', 'handeln'), ('', 'Beitrag', 'leisten', 'to make a contribution', 'beitragen'),
    ('in', 'Betracht', 'ziehen', 'to consider', 'erwägen'), ('in', 'Betracht', 'kommen', 'to be an option', 'möglich sein'),
    ('', 'Frage', 'stellen', 'to ask a question', 'fragen'), ('', 'Stellung', 'nehmen', 'to comment, take a position', 'sich äußern'),
    ('', 'Rücksicht', 'nehmen', 'to show consideration (for)', 'berücksichtigen'), ('', 'Einfluss', 'nehmen', 'to influence', 'beeinflussen'),
    ('in', 'Gang', 'setzen', 'to set in motion', 'starten'), ('in', 'Gang', 'kommen', 'to get going', 'beginnen'),
    ('zu', 'Kenntnis', 'nehmen', 'to take note of', 'bemerken'), ('', 'Abschied', 'nehmen', 'to say goodbye', 'sich verabschieden'),
    ('', 'Hilfe', 'leisten', 'to give help', 'helfen'), ('', 'Druck', 'ausüben', 'to put pressure (on)', 'drängen'),
    ('', 'Verantwortung', 'übernehmen', 'to take responsibility', 'verantworten'), ('', 'Verantwortung', 'tragen', 'to bear responsibility', 'verantwortlich sein'),
    ('in', 'Erfüllung', 'gehen', 'to come true', 'sich erfüllen'), ('', 'Anwendung', 'finden', 'to be used, be applied', 'angewendet werden'),
    ('', 'Lösung', 'finden', 'to find a solution', 'lösen'), ('', 'Gebrauch', 'machen', 'to make use (of)', 'nutzen'),
    ('', 'Rede', 'halten', 'to give a speech', 'reden'), ('', 'Antrag', 'stellen', 'to submit an application', 'beantragen'),
    ('', 'Vorwurf', 'machen', 'to reproach, accuse', 'vorwerfen'), ('', 'Sorge', 'machen', 'to worry (sich Sorgen machen)', 'sich sorgen'),
    ('', 'Gedanke', 'machen', 'to think about, worry (sich Gedanken machen)', 'nachdenken'), ('', 'Mühe', 'geben', 'to make an effort (sich Mühe geben)', 'sich bemühen'),
    ('', 'Auskunft', 'geben', 'to give information', 'informieren'), ('', 'Antwort', 'geben', 'to give an answer', 'antworten'),
    ('', 'Bescheid', 'geben', 'to let know', 'informieren'), ('', 'Bescheid', 'sagen', 'to let know', 'informieren'),
    ('', 'Erlaubnis', 'geben', 'to give permission', 'erlauben'), ('', 'Unterstützung', 'leisten', 'to give support', 'unterstützen'),
    ('', 'Vorschlag', 'machen', 'to make a suggestion', 'vorschlagen'), ('', 'Fortschritt', 'machen', 'to make progress', 'vorankommen'),
    ('', 'Erfahrung', 'machen', 'to have an experience, learn by experience', 'erleben'), ('', 'Fehler', 'machen', 'to make a mistake', 'sich irren'),
    ('', 'Angst', 'machen', 'to frighten', 'ängstigen'), ('', 'Spaß', 'machen', 'to be fun', 'gefallen'),
    ('', 'Ziel', 'setzen', 'to set a goal (sich ein Ziel setzen)', 'planen'), ('', 'Grenze', 'setzen', 'to set limits', 'begrenzen'),
    ('in', 'Kraft', 'treten', 'to come into force', 'gelten'), ('außer', 'Kraft', 'setzen', 'to repeal, suspend', 'aufheben'),
    ('zu', 'Ende', 'gehen', 'to come to an end', 'enden'), ('zu', 'Ende', 'bringen', 'to finish', 'beenden'),
    ('in', 'Ordnung', 'bringen', 'to put right, fix', 'reparieren'), ('in', 'Verbindung', 'setzen', 'to get in touch (sich in Verbindung setzen)', 'kontaktieren'),
    ('in', 'Verbindung', 'stehen', 'to be connected / in contact', 'verbunden sein'), ('in', 'Kontakt', 'treten', 'to get in contact', 'kontaktieren'),
    ('zu', 'Verfügung', 'haben', 'to have available', 'haben'), ('unter', 'Druck', 'setzen', 'to put under pressure', 'drängen'),
    ('unter', 'Druck', 'stehen', 'to be under pressure', 'gestresst sein'), ('in', 'Gefahr', 'bringen', 'to endanger', 'gefährden'),
    ('in', 'Gefahr', 'geraten', 'to get into danger', 'gefährdet werden'), ('in', 'Schwierigkeit', 'geraten', 'to get into difficulties', 'Probleme bekommen'),
    ('zu', 'Schluss', 'kommen', 'to come to a conclusion', 'folgern'), ('zu', 'Ergebnis', 'kommen', 'to reach a result', 'herausfinden'),
    ('', 'Folge', 'haben', 'to have consequences', 'bewirken'), ('', 'Folge', 'leisten', 'to comply, obey', 'befolgen'),
    ('', 'Wert', 'legen', 'to attach importance (auf)', 'wichtig finden'), ('', 'Interesse', 'haben', 'to be interested', 'sich interessieren'),
    ('', 'Recht', 'haben', 'to be right', 'stimmen'), ('', 'Glück', 'haben', 'to be lucky', '—'), ('', 'Zeit', 'nehmen', 'to take time (sich Zeit nehmen)', '—'),
    ('in', 'Anspruch', 'genommen', '', ''), ('', 'Schritt', 'machen', 'to take a step', '—'), ('', 'Diskussion', 'führen', 'to hold a discussion', 'diskutieren'),
    ('', 'Gespräch', 'führen', 'to have a conversation', 'sprechen'), ('', 'Krieg', 'führen', 'to wage war', 'kämpfen'), ('', 'Debatte', 'führen', 'to hold a debate', 'debattieren'),
    ('', 'Rechnung', 'tragen', 'to take into account', 'berücksichtigen'), ('', 'Konsequenz', 'ziehen', 'to draw consequences', 'handeln'),
    ('', 'Schluss', 'ziehen', 'to draw a conclusion', 'folgern'), ('', 'Bilanz', 'ziehen', 'to take stock', 'bewerten'),
    ('', 'Aufmerksamkeit', 'schenken', 'to pay attention', 'beachten'), ('', 'Beachtung', 'schenken', 'to pay attention', 'beachten'),
    ('', 'Vertrauen', 'schenken', 'to trust', 'vertrauen'), ('', 'Glaube', 'schenken', 'to believe', 'glauben'),
    ('', 'Anfang', 'nehmen', 'to begin', 'beginnen'), ('', 'Platz', 'nehmen', 'to take a seat', 'sich setzen'),
    ('', 'Termin', 'vereinbaren', 'to make an appointment', '—'), ('', 'Bedeutung', 'haben', 'to be significant', 'bedeuten'),
    ('', 'Wahl', 'treffen', 'to make a choice', 'wählen'), ('', 'Vereinbarung', 'treffen', 'to make an agreement', 'vereinbaren'),
    ('', 'Vorkehrung', 'treffen', 'to take precautions', 'vorsorgen'), ('', 'Auswahl', 'treffen', 'to make a selection', 'auswählen'),
]
NVV = [x for x in NVV if x[3]]
NVV_VERBS = sorted({x[2] for x in NVV})
APPRART = {'zur': 'zu', 'zum': 'zu', 'im': 'in', 'ins': 'in', 'am': 'an', 'ans': 'an', 'beim': 'bei', 'vom': 'von', 'unterm': 'unter', 'überm': 'über', 'außer': 'außer'}


def nvv():
    out = []
    for li, doc in enumerate(DOCS):
        for t in doc:
            if t.pos_ != 'NOUN':
                continue
            for pre, noun, verb, en, simple in NVV:
                if t.lemma_.lower() != noun.lower() and t.text.lower() not in (noun.lower(), noun.lower() + 'n', noun.lower() + 'en', noun.lower() + 'e', noun.lower() + 's'):
                    continue
                ptok = None
                if pre:
                    ptok = next((x for x in doc[max(0, t.i - 3):t.i] if x.text.lower() == pre or APPRART.get(x.text.lower()) == pre), None)
                    if ptok is None:
                        continue
                # the verb that governs the noun (or its preposition), up the dependency tree
                anchor = ptok if ptok is not None else t
                v, x, hops = None, anchor.head, 0
                while hops < 3 and x is not None:
                    if x.lemma_ == verb and x.pos_ in ('VERB', 'AUX'):
                        v = x
                        break
                    if x.head is x:
                        break
                    x, hops = x.head, hops + 1
                if v is None:
                    # the verb may hang under the auxiliary: look at the clause's verbs directly
                    v = next((y for y in doc if y.lemma_ == verb and y.pos_ in ('VERB', 'AUX') and abs(y.i - t.i) <= 6 and (y.head is anchor.head or anchor.head is y or y.head is anchor.head.head)), None)
                if v is None:
                    continue
                pool = [y for y in NVV_VERBS if y != verb and not any(z[1] == noun and z[2] == y for z in NVV)]
                o = [verb] + random.sample(pool, 3)
                h = (doc[ptok.i:t.i + 1].text if ptok is not None else t.text)
                out.append(item(li, v.idx, v.idx + len(v.text), v.text, o=o, x='nvv', h=h, inf=verb, en=en, sim=simple, mc=1))
                break
    return out


# ---------- 4. trennbare Verben ----------
PTK = ['an', 'auf', 'aus', 'ab', 'ein', 'mit', 'vor', 'zu', 'zurück', 'weg', 'los', 'fest', 'her', 'hin', 'nach', 'um', 'durch', 'bei', 'fort', 'weiter', 'vorbei', 'zusammen', 'raus', 'rein', 'hinaus', 'heraus', 'herum', 'hoch', 'statt', 'teil', 'frei', 'kennen']


def separable():
    known = set(LEX_G.keys()) | set(LEX_F.values())
    seen = Counter()
    pairs = []
    for li, doc in enumerate(DOCS):
        for t in doc:
            if t.tag_ == 'PTKVZ' and t.head.pos_ in ('VERB', 'AUX') and t.head.i < t.i:
                inf = t.text.lower() + t.head.lemma_
                seen[inf] += 1
                pairs.append((li, t, inf))
    out = []
    for li, t, inf in pairs:
        p = t.text.lower()
        if p not in PTK or not t.text.isalpha() or t.head.tag_ == 'VMFIN' or t.head.lemma_ in ('sein', 'werden'):
            continue
        nxt = t.doc[t.i + 1] if t.i + 1 < len(t.doc) else None
        if p == 'ein' and nxt is not None and nxt.text in (',', 'oder', 'bis'):
            continue
        base = t.head.lemma_
        pool = [x for x in PTK[:20] if x != p and (x + base) not in known and not seen[x + base]]
        if len(pool) < 3:
            continue
        o = [t.text] + random.sample(pool, 3)
        g = LEX_G.get(inf)
        out.append(item(li, t.idx, t.idx + len(t.text), t.text, o=o, x='tv', h=t.head.text, inf=inf, en=gloss_trim(g[1]) if g else ''))
    return out


# ---------- 5. Grammatik in echter Sprache ----------
GRAM_TOPICS = [
    ('passiv', 'Passiv · werden + Partizip II', 'passiv-vorgang'),
    ('perfekt', 'Perfekt: haben oder sein?', 'perfekt-hilfsverb'),
    ('praet', 'Präteritum', 'praeteritum'),
    ('konj2', 'Konjunktiv II', 'konj2-formen'),
    ('konj1', 'Konjunktiv I · indirekte Rede', 'indirekte-rede'),
    ('rel', 'Relativpronomen', 'relativpronomen'),
    ('zuinf', 'zu-Infinitiv', 'zu-infinitiv'),
    ('gen', 'Genitiv', 'genitiv-funktion'),
    ('komp', 'Komparativ und Superlativ', 'komparation'),
    ('modal', 'Modalverben', 'modalverben-formen'),
    ('ns', 'Verb am Ende: Nebensätze', 'nebensatz-wortstellung'),
]
K2 = re.compile(r'^(würde|würdest|würden|würdet|wäre|wärst|wären|wärt|wärest|hätte|hättest|hätten|hättet|könnte|könntest|könnten|könntet|müsste|müsstest|müssten|dürfte|dürften|wüsste|wüssten|käme|kämen|ginge|gingen|bräuchte|bräuchten|gäbe|gäben|bliebe|blieben|stünde|stünden|täte|täten|ließe|ließen|sähe|fände|hielte)$', re.I)
K1 = re.compile(r'^(sei|seien|habe|könne|müsse|solle|wolle|dürfe|werde|gebe|komme|gehe|stehe|liege|wisse|bleibe)$', re.I)
PERS = {('1', 'Sing'): 'ich', ('2', 'Sing'): 'du', ('3', 'Sing'): 'er/sie/es', ('1', 'Plur'): 'wir', ('2', 'Plur'): 'ihr', ('3', 'Plur'): 'sie/Sie'}


SEIN_VERBS = tuple('gehen kommen fahren fliegen laufen werden bleiben passieren geschehen sterben wachsen stehen schlafen wachen fallen steigen sinken entstehen verschwinden gelingen misslingen folgen begegnen reisen ziehen wandern rennen springen schwimmen erscheinen treten reiten segeln rutschen stürzen landen starten scheitern platzen sein geraten weichen kehren eilen klettern'.split())


def pers(t):
    return PERS.get((m(t, 'Person'), m(t, 'Number')), '')


def grammar():
    G = defaultdict(list)
    for li, doc in enumerate(DOCS):
        for i, t in enumerate(doc):
            w, tg, lem = t.text, t.tag_, t.lemma_
            if not w.isalpha():
                continue
            if tg == 'VVPP' and t.head.lemma_ == 'werden' and t.dep_ == 'oc':
                G['passiv'].append(item(li, t.idx, t.idx + len(w), w, h='Partizip II von „%s“' % lem))
            if tg == 'VAFIN' and lem in ('haben', 'sein') and m(t, 'Tense') == 'Pres' and any(c.tag_ == 'VVPP' and c.dep_ == 'oc' for c in t.children):
                pp = next(c for c in t.children if c.tag_ == 'VVPP' and c.dep_ == 'oc')
                if pp.lemma_ in ('sein', 'werden'):
                    continue
                if lem == 'sein' and not pp.lemma_.endswith(SEIN_VERBS):
                    continue            # "ist geöffnet / ist geholfen": state passive, not the perfect
                G['perfekt'].append(item(li, t.idx, t.idx + len(w), w, h='haben oder sein? · %s · … %s' % (pers(t), pp.text)))
            if tg == 'VVFIN' and m(t, 'Tense') == 'Past' and m(t, 'Mood') != 'Sub' and not re.search(r'(te|ten|test|tet)$', w) and re.search(r'(en|ern|eln)$', lem) and lem.lower() != w.lower():
                G['praet'].append(item(li, t.idx, t.idx + len(w), w, h='%s · Präteritum · %s' % (lem, pers(t))))
            if K2.match(w) and tg in ('VAFIN', 'VMFIN', 'VVFIN') and not re.search(r'gang und gäbe', t.sent.text):
                G['konj2'].append(item(li, t.idx, t.idx + len(w), w, h='%s · Konjunktiv II · %s' % (lem, pers(t))))
            subj = [c for c in t.children if c.dep_ == 'sb']
            if K1.match(w) and tg in ('VAFIN', 'VMFIN', 'VVFIN') and subj and subj[0].text.lower() not in ('ich', 'du', 'wir', 'ihr') and (subj[0].pos_ in ('NOUN', 'PROPN') or subj[0].text.lower() in ('er', 'sie', 'es', 'man', 'dies', 'das')):
                G['konj1'].append(item(li, t.idx, t.idx + len(w), w, h='%s · Konjunktiv I · %s' % (lem, pers(t))))
            if tg in ('PRELS', 'PRELAT'):
                ante = t.head.head if t.head.dep_ == 'rc' else None
                G['rel'].append(item(li, t.idx, t.idx + len(w), w, h='Relativpronomen' + (' → „%s“' % ante.text if ante is not None and ante.pos_ in ('NOUN', 'PROPN', 'PRON') else '')))
            if tg == 'VVIZU':
                G['zuinf'].append(item(li, t.idx, t.idx + len(w), w, h='%s · zu-Infinitiv' % lem))
            elif tg == 'PTKZU' and i + 1 < len(doc) and doc[i + 1].tag_ in ('VVINF', 'VAINF', 'VMINF'):
                v = doc[i + 1]
                G['zuinf'].append(item(li, t.idx, v.idx + len(v.text), w + ' ' + v.text, h='%s · zu-Infinitiv' % v.lemma_))
            if tg == 'ART' and m(t, 'Case') == 'Gen':
                n = t.head
                G['gen'].append(item(li, t.idx, t.idx + len(w), w, h='Artikel · %s' % (n.text if n.pos_ == 'NOUN' else '…')))
            if tg in ('ADJA', 'ADJD') and m(t, 'Degree') in ('Cmp', 'Sup'):
                G['komp'].append(item(li, t.idx, t.idx + len(w), w, h='%s · %s' % (lem, 'Komparativ' if m(t, 'Degree') == 'Cmp' else 'Superlativ')))
            if tg == 'VMFIN':
                tense = 'Konjunktiv II' if K2.match(w) else {'Pres': 'Präsens', 'Past': 'Präteritum'}.get(m(t, 'Tense'), '')
                G['modal'].append(item(li, t.idx, t.idx + len(w), w, h='%s · %s · %s' % (lem, tense, pers(t))))
            if tg == 'KOUS' and w.lower() in ('weil', 'dass', 'obwohl', 'wenn', 'als', 'ob', 'damit', 'nachdem', 'bevor', 'während', 'seit', 'seitdem', 'sodass', 'falls', 'sobald', 'bis'):
                v = t.head
                if v.tag_ in ('VVFIN', 'VAFIN', 'VMFIN') and v.i > t.i:
                    G['ns'].append(item(li, v.idx, v.idx + len(v.text), v.text, h='%s · %s · Nebensatz mit „%s“' % (v.lemma_, pers(v), w)))
    return {k: dict(n=n, c=c, items=cap(G.get(k, []), 160)) for k, n, c in GRAM_TOPICS}


# ---------- 6. Wortschatz ----------
STOP = set('sein haben werden können müssen sollen wollen dürfen mögen machen gehen kommen sagen geben'.split())


def vocab():
    docs = [Counter() for _ in recs]
    gl, ex = {}, {}
    for li, doc in enumerate(DOCS):
        r = lines[li]['r']
        for t in doc:
            if t.pos_ not in ('NOUN', 'VERB', 'ADJ', 'ADV') or not t.text.isalpha() or t.tag_ == 'NE':
                continue
            lem = t.lemma_
            if t.pos_ == 'NOUN':
                lem = lem[:1].upper() + lem[1:]
            else:
                lem = lem.lower()
            if len(lem) < 2:
                continue
            docs[r][lem] += 1
            if lem not in gl:
                g = LEX_G.get(lem) or LEX_G.get(LEX_F.get(t.text, ''))
                if g:
                    gl[lem] = gloss_trim(g[1])
            L = len(lines[li]['t'])
            if 25 < L < 160 and (lem not in ex or L < len(lines[ex[lem]]['t'])):
                ex[lem] = li
    return vocab_block(recs, docs, gl, ex, lines)


if __name__ == '__main__':
    deend()
    out = dict(v=1, lang='de', recs=[[r['f'], r['id'], r['au'], r['title'], r['lv'] + (' · ' + r['sub'] if r.get('sub') else '')] for r in recs],
               sec=dict(part=dict(items=cap(particles(), 1500, key=lambda x: x['ans'])),
                        nvv=dict(items=cap(nvv(), 800, key=lambda x: x['h'])),
                        sep=dict(items=cap(separable(), 1500))),
               gram=grammar())
    for k, v in out['sec'].items():
        print(k, len(v['items']))
    for k, v in out['gram'].items():
        print('gram', k, len(v['items']))
    write_json('real-de.json', out)
    write_json('real-de-vocab.json', dict(v=1, lang='de', recs=out['recs'], **vocab()))
