#!/usr/bin/env python3
"""Adds one recording to Deutsch → Hören (dehoer-data.json).

  python3 tools/dehoer_add.py <part.json> <transcript.txt> <asr.json> <audio.wav> [--check]

part.json    the part's fields (id, ex, group, title, sub, note, qnote), "q": the exercises, and "lex": {"f": {form: lemma},
             "g": {lemma: [dictionary form, English]}} for the words the dictionary does not have yet
             (entries that exist are kept); "fset": {form: lemma} replaces a form's link.
             An exercise names its place with "at": a piece of the transcript line it belongs to; the script turns that
             into the section number (b), the line's time (at) and its text (qt).
transcript   corrected text, one sentence per line; "## Section title | short title" starts a section;
             a leading "[Name] " gives the speaker (otherwise "*").
asr.json     speech-recognition output: a list of {s, e, text} per stretch of speech (any recogniser).
audio.wav    16 kHz mono, used to place sentence boundaries in the pauses and for the duration.

Times: the recognised text is aligned letter by letter with the corrected text (letters spread evenly inside each stretch
of speech); a boundary between two sentences is then moved into the nearest pause (within 0.9 s) if there is one.
--check only prints the words that have no dictionary entry yet."""
import difflib, json, os, re, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'dehoer-data.json')
WORD = re.compile(r"[A-Za-zÄÖÜäöüßéèáàç]+(?:[-’'][A-Za-zÄÖÜäöüßéèáàç]+)*")


def read_text(path):
    blocks = []
    for line in open(path, encoding='utf8'):
        line = line.strip()
        if not line: continue
        if line.startswith('## '):
            lab, short = [x.strip() for x in line[3:].split('|')]
            blocks.append(dict(label=lab, short=short, lines=[])); continue
        sp = '*'
        m = re.match(r'\[([^\]]+)\]\s+', line)
        if m: sp = m.group(1); line = line[m.end():]
        blocks[-1]['lines'].append([None, None, line, sp])
    return blocks


def pauses(wav, frame=0.02, min_len=0.14):
    """Stretches of low energy: [(start, end)]."""
    with wave.open(wav) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
    n = int(sr * frame); k = len(x) // n
    e = np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(axis=1) + 1)
    thr = max(np.percentile(e, 15) * 2.2, np.percentile(e, 70) * 0.12)
    quiet = e < thr; out = []; i = 0
    while i < k:
        if quiet[i]:
            j = i
            while j < k and quiet[j]: j += 1
            if (j - i) * frame >= min_len: out.append((i * frame, j * frame))
            i = j
        else: i += 1
    return out, len(x) / sr


def align(blocks, asr, wav):
    src, st = [], []
    for seg in asr:
        letters = [c.lower() for c in seg['text'] if c.isalnum()]
        n = max(1, len(letters))
        for i, c in enumerate(letters):
            src.append(c); st.append(seg['s'] + (seg['e'] - seg['s']) * (i + .5) / n)
    lines = [l for b in blocks for l in b['lines']]
    tgt, own = [], []
    for li, l in enumerate(lines):
        for c in l[2]:
            if c.isalnum(): tgt.append(c.lower()); own.append(li)
    tt = [None] * len(tgt)
    sm = difflib.SequenceMatcher(None, src, tgt, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): tt[b + k] = st[a + k]
    known = [i for i, v in enumerate(tt) if v is not None]
    kn = np.array(known); kv = np.array([tt[i] for i in known])
    tt = np.interp(np.arange(len(tt)), kn, kv)
    first, last = {}, {}
    for i, li in enumerate(own):
        first.setdefault(li, tt[i]); last[li] = tt[i]
    ps, dur = pauses(wav)
    for li, l in enumerate(lines):
        l[0], l[1] = first[li] - .12, last[li] + .25
    for li in range(len(lines) - 1):
        a, b = lines[li], lines[li + 1]
        mid = (a[1] + b[0]) / 2
        near = [p for p in ps if p[1] > mid - .9 and p[0] < mid + .9 and p[0] > a[0] + .35 and p[1] < last[li + 1] - .1]
        if near:
            p = min(near, key=lambda p: abs((p[0] + p[1]) / 2 - mid))
            a[1] = min(p[0] + .12, p[1]); b[0] = max(p[1] - .1, a[1])
        else:
            a[1] = b[0] = mid
    lines[0][0] = max(0, lines[0][0]); lines[-1][1] = min(dur, lines[-1][1] + .3)
    for l in lines:
        l[0], l[1] = round(float(l[0]), 2), round(float(l[1]), 2)
    return sm.ratio(), dur


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    part = json.load(open(args[0], encoding='utf8'))
    blocks = read_text(args[1])
    d = json.load(open(DATA, encoding='utf8'))
    F, G = d['lex']['f'], d['lex']['g']
    nf, ng = part.get('lex', {}).get('f', {}), part.get('lex', {}).get('g', {})
    def known(w):
        for f in (F, nf):
            l = f.get(w) or f.get(w.lower())
            if l and (l in G or l in ng): return True
        return any(x in g for g in (G, ng) for x in (w, w.lower(), w.capitalize()))
    missing = []
    for b in blocks:
        for l in b['lines']:
            for w in WORD.findall(l[2]):
                if not known(w) and w not in missing: missing.append(w)
    print(len(missing), 'words without a dictionary entry:', ' '.join(missing))
    if '--check' in sys.argv: return
    ratio, dur = align(blocks, json.load(open(args[2], encoding='utf8')), args[3])
    flat = [(bi, l) for bi, b in enumerate(blocks) for l in b['lines']]
    qs = []
    for q in part['q']:
        q = dict(q); key = q.pop('at')
        hit = [(bi, l) for bi, l in flat if key in l[2]]
        if len(hit) != 1: sys.exit('exercise place not found exactly once (%d): %s' % (len(hit), key))
        bi, l = hit[0]
        q['b'] = bi; q['at'] = [l[0], l[1]]; q['qt'] = l[2]
        qs.append(q)
    new = {k: part[k] for k in ('id', 'ex', 'group', 'title', 'sub', 'note', 'qnote')}
    new['dur'] = round(dur, 1); new['blocks'] = blocks; new['q'] = qs
    d['parts'] = [p for p in d['parts'] if p['id'] != new['id']] + [new]
    for k, v in nf.items(): F.setdefault(k, v)
    for k, v in part.get('fset', {}).items(): F[k] = v   # replaces a wrong form → lemma link
    for k, v in ng.items(): G.setdefault(k, v)
    json.dump(d, open(DATA, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('%s: %d sections, %d lines, %d exercises, alignment %.3f, duration %.1f, %d new forms, %d new entries'
          % (new['id'], len(blocks), len(flat), len(qs), ratio, dur, len(nf), len(ng)))


if __name__ == '__main__':
    main()
