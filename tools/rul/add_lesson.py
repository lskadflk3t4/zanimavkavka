#!/usr/bin/env python3
"""Adds one lesson to Русский → Аудирование (apps/rul.html, <script id="lessonsData">).

Input: tools/rul/<id>.txt —
  # key: value      lesson fields (id, n, title, titleFr, ad)
  RU | FR           one sentence per line; a leading [a] = sponsor/self-promotion, [q] = quotation/extract, [s] = song or poem
                     ([s@12.5-20.0] gives the time of a line with no words, e.g. a recited poem that is not transcribed;
                      [n@12.5-14.0] fixes the time of an ordinary line the recogniser missed)
  ? RU | FR | V/F/N | explanation (French) | sentence number (1-based)    true / false / not-mentioned question
and the speech-recognition output (a JSON list of {s, e, text} per stretch of speech) given as the second argument.
Times: the recognised text is aligned character by character with the corrected text; each word gets the time of its
letters (spread evenly inside each stretch of speech), so word timings inside a sentence are approximate.
Word forms: lemma, grammar and paradigm from pymorphy3; French meanings from the lessons already in the file, then from
tools/rul/glosses.json for new words.
Usage: python3 tools/rul/add_lesson.py tools/rul/kutepov-bolgariya-39.txt /tmp/asr/ru_kut.json [audio.wav for the duration]"""
import difflib, json, os, re, sys, wave
import pymorphy3

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP = os.path.join(ROOT, 'apps', 'rul.html')
M = pymorphy3.MorphAnalyzer()
WORD = re.compile(r"[А-Яа-яЁёA-Za-z0-9]+(?:[-‐][А-Яа-яЁёA-Za-z0-9]+)*")


def read_lesson(path):
    meta, sents, qs = {}, [], []
    for line in open(path, encoding='utf8'):
        line = line.rstrip('\n')
        if not line.strip():
            continue
        if line.startswith('# '):
            k, v = line[2:].split(':', 1); meta[k.strip()] = v.strip(); continue
        if line.startswith('? '):
            ru, fr, a, x, r = line[2:].split(' | '); qs.append(dict(ru=ru, fr=fr, a=a, x=x, r=int(r) - 1)); continue
        t, at = 'n', None
        m = re.match(r'\[(a|q|s|n)(?:@([\d.]+)-([\d.]+))?\]\s*', line)
        if m:
            t = m.group(1); line = line[m.end():]
            if m.group(2): at = (float(m.group(2)), float(m.group(3)))
        ru, fr = line.split(' | ')
        sents.append(dict(t=t, ru=ru.strip(), fr=fr.strip(), at=at))
    return meta, sents, qs


def align(sents, asr):
    src, st = [], []
    for seg in asr:
        if seg.get('tokens') and seg.get('ts') and len(seg['tokens']) == len(seg['ts']):
            for k, (tok, t0) in enumerate(zip(seg['tokens'], seg['ts'])):
                t1 = seg['ts'][k + 1] if k + 1 < len(seg['ts']) else min(seg['e'], t0 + .3)
                letters = [c.lower() for c in tok if c.isalnum()]
                for i, c in enumerate(letters):
                    src.append(c.replace('ё', 'е')); st.append(t0 + (t1 - t0) * i / max(1, len(letters)))
            continue
        letters = [c.lower() for c in seg['text'] if c.isalnum()]
        n = max(1, len(letters))
        for i, c in enumerate(letters):
            src.append(c.replace('ё', 'е')); st.append(seg['s'] + (seg['e'] - seg['s']) * (i + .5) / n)
    tgt, own = [], []
    for si, s in enumerate(sents):
        for ci, c in enumerate(s['ru']):
            if c.isalnum():
                tgt.append(c.lower().replace('ё', 'е')); own.append((si, ci))
    tt = [None] * len(tgt)
    sm = difflib.SequenceMatcher(None, src, tgt, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): tt[b + k] = st[a + k]
    # fill gaps by interpolation
    known = [i for i, v in enumerate(tt) if v is not None]
    for i in range(len(tt)):
        if tt[i] is None:
            prev = max((k for k in known if k < i), default=None); nxt = min((k for k in known if k > i), default=None)
            if prev is None: tt[i] = tt[nxt]
            elif nxt is None: tt[i] = tt[prev]
            else: tt[i] = tt[prev] + (tt[nxt] - tt[prev]) * (i - prev) / (nxt - prev)
    ctime = {}
    for (si, ci), v in zip(own, tt): ctime[(si, ci)] = v
    return ctime, sm.ratio()


GLOSS = {}
OVR = {}  # surface form -> [lemma, French meaning, French grammar, paradigm]


def load_glosses(lessons):
    for y in lessons:
        for f in y['forms']:
            if f[2]: GLOSS.setdefault(f[1], f[2])
    p = os.path.join(ROOT, 'tools', 'rul', 'glosses.json')
    if os.path.exists(p): GLOSS.update(json.load(open(p, encoding='utf8')))
    p = os.path.join(ROOT, 'tools', 'rul', 'overrides.json')
    if os.path.exists(p): OVR.update(json.load(open(p, encoding='utf8')))


CASE = dict(nomn='nominatif', gent='génitif', gen2='génitif', datv='datif', accs='accusatif', ablt='instrumental', loct='prépositionnel', loc2='prépositionnel', voct='vocatif')
GEN = dict(masc='masculin', femn='féminin', neut='neutre')
NUM = dict(sing='singulier', plur='pluriel')
PER = {'1per': '1ʳᵉ pers.', '2per': '2ᵉ pers.', '3per': '3ᵉ pers.'}
ASP = dict(perf='perfectif', impf='imperfectif')
TNS = dict(pres='présent', past='passé', futr='futur')


def grammar(t):
    g = t.grammemes; P = t.POS
    c = next((CASE[x] for x in CASE if x in g), None); ge = next((GEN[x] for x in GEN if x in g), None); nu = next((NUM[x] for x in NUM if x in g), None)
    a = next((ASP[x] for x in ASP if x in g), None); te = next((TNS[x] for x in TNS if x in g), None); pe = next((PER[x] for x in PER if x in g), None)
    join = lambda *xs: ', '.join(x for x in xs if x)
    if P == 'NOUN': return join('nom', c, ge, nu)
    if P == 'ADJF': return join('adjectif', c, ge if nu == 'singulier' else None, nu)
    if P == 'ADJS': return join('adjectif (forme courte)', ge if nu == 'singulier' else None, nu)
    if P == 'COMP': return 'comparatif'
    if P == 'VERB':
        if 'impr' in g: return join('impératif', a, nu)
        if te == 'passé': return join('verbe', a, te, ge if nu == 'singulier' else None, nu)
        return join('verbe', a, te, pe, nu)
    if P == 'INFN': return join('infinitif', a)
    if P == 'PRTF': return join('participe', a, 'passif' if 'pssv' in g else 'actif', te, c, ge if nu == 'singulier' else None, nu)
    if P == 'PRTS': return join('participe (forme courte)', ge if nu == 'singulier' else None, nu)
    if P == 'GRND': return join('gérondif', a)
    if P == 'NUMR': return join('numéral', c)
    if P == 'ADVB': return 'adverbe'
    if P == 'NPRO': return join('pronom', c, ge if nu == 'singulier' else None, nu)
    if P == 'PRED': return 'prédicatif'
    if P == 'PREP': return 'préposition'
    if P == 'CONJ': return 'conjonction'
    if P == 'PRCL': return 'particule'
    if P == 'INTJ': return 'interjection'
    return ''


def best_parse(w):
    ps = M.parse(w)
    for p in ps:  # prefer a reading whose lemma already has a meaning
        if p.normal_form in GLOSS and p.score >= ps[0].score * .25: return p
    return ps[0]


def paradigm(p, surface):
    if p.tag.POS in (None, 'PREP', 'CONJ', 'PRCL', 'INTJ', 'ADVB', 'PRED', 'COMP'): return []
    keep = {'VERB': ('INFN', 'VERB'), 'INFN': ('INFN', 'VERB'), 'ADJF': ('ADJF',), 'PRTF': ('PRTF',), 'NOUN': ('NOUN',), 'NPRO': ('NPRO',), 'NUMR': ('NUMR',)}.get(p.tag.POS, (p.tag.POS,))
    out = []
    for f in p.lexeme:
        if f.tag.POS not in keep or any(x in f.tag.grammemes for x in ('V-oy', 'V-ej', 'Infr', 'Erro', 'Dist')): continue
        w = f.word
        if w != surface and w not in out: out.append(w)
        if len(out) == 9: break
    return out


def build(path, asr_path, wav=None):
    meta, sents, qs = read_lesson(path)
    s = open(APP, encoding='utf8').read()
    m = re.search(r'(<script id="lessonsData" type="application/json">)(.*?)(</script>)', s, re.S)
    lessons = json.loads(m.group(2))
    load_glosses(lessons)
    asr = json.load(open(asr_path, encoding='utf8'))
    ctime, ratio = align(sents, asr)
    forms, fidx, missing = [], {}, set()
    out = []
    for si, x in enumerate(sents):
        ws = []
        for mm in WORD.finditer(x['ru']):
            w = mm.group(0); lw = w.lower()
            if lw not in fidx:
                if lw in OVR:  # hand-checked surface form (names, slang, Ukrainian words, bad parses)
                    o = OVR[lw]; forms.append([lw, o[0], o[1], o[2], o[3] if len(o) > 3 else []])
                elif re.fullmatch(r'[0-9]+', lw) or re.search(r'[A-Za-z]', lw):
                    forms.append([lw, lw, '', '', []])
                else:
                    p = best_parse(lw); lem = p.normal_form
                    gl = GLOSS.get(lem) or GLOSS.get(lem.replace('ё', 'е')) or ''
                    if not gl: missing.add(lem)
                    forms.append([lw, lem, gl, grammar(p.tag), paradigm(p, lw)])
                fidx[lw] = len(forms) - 1
            ts = [ctime[(si, ci)] for ci in range(mm.start(), mm.end()) if (si, ci) in ctime]
            ws.append([mm.start(), mm.end(), round(min(ts), 2) if ts else None, round(max(ts), 2) if ts else None, fidx[lw]])
        # words: start = first letter, end = start of the next word (so the highlight never gaps)
        for i, w in enumerate(ws):
            if w[2] is None: w[2] = ws[i - 1][3] if i else 0
            w[3] = ws[i + 1][2] if i + 1 < len(ws) and ws[i + 1][2] is not None else round(w[3] + .25, 2)
        if x['at']:  # explicit time: spread the words over it by letter position
            a0, a1 = x['at']; n = max(1, len(x['ru']))
            for w in ws: w[2] = round(a0 + (a1 - a0) * w[0] / n, 2)
            for i, w in enumerate(ws): w[3] = ws[i + 1][2] if i + 1 < len(ws) else a1
            out.append(dict(t=x['t'], ru=x['ru'], fr=x['fr'], w=ws, s=a0, e=a1)); continue
        out.append(dict(t=x['t'], ru=x['ru'], fr=x['fr'], w=ws, s=ws[0][2] if ws else 0, e=ws[-1][3] if ws else 0))
    for i in range(len(out) - 1):  # sentence end never runs past the next start
        if out[i]['e'] > out[i + 1]['s']: out[i]['e'] = out[i + 1]['s']
        if out[i]['w']: out[i]['w'][-1][3] = min(out[i]['w'][-1][3], out[i]['e'])
    dur = None
    if wav:
        with wave.open(wav) as w: dur = round(w.getnframes() / w.getframerate(), 2)
    les = dict(id=meta['id'], n=int(meta['n']), title=meta['title'], titleFr=meta['titleFr'], ad=meta.get('ad', ''), dur=dur or round(out[-1]['e'] + 1, 2),
               sents=out, forms=forms, qs=qs, gaps=[])
    lessons = [y for y in lessons if y['id'] != les['id']] + [les]
    lessons.sort(key=lambda y: y['n'])
    data = json.dumps(lessons, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    s = s[:m.start(2)] + data + s[m.end(2):]
    open(APP, 'w', encoding='utf8').write(s)
    print(f"lesson {les['n']} {les['id']}: {len(out)} sentences, {len(forms)} forms, {len(qs)} questions, alignment {ratio:.3f}, duration {les['dur']}")
    if missing:
        print(len(missing), 'lemmas without a French meaning:', ' '.join(sorted(missing)))
    return missing


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
