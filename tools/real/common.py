"""Shared helpers for the real-speech builders."""
import json, math, random
from collections import defaultdict

import corpus


def write_json(name, obj):
    with open(corpus.P(name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    import os
    print(name, round(os.path.getsize(corpus.P(name)) / 1024), 'KB')


def cap(items, n, key=None, seed=11, maxlen=210):
    """at most n items: one per line and gap, spread over the recordings and (with key) evenly over the categories"""
    seen, uniq = set(), []
    for it in items:
        if len(it['t']) > maxlen:
            continue
        k = (it['r'], it['s'], it.get('a'), it.get('ans'))
        if k in seen:
            continue
        seen.add(k)
        uniq.append(it)
    rnd = random.Random(seed)
    groups = defaultdict(list)
    for it in uniq:
        groups[key(it) if key else 0].append(it)
    for g in groups.values():
        rnd.shuffle(g)
        # spread over recordings: round-robin by recording
        by = defaultdict(list)
        for it in g:
            by[it['r']].append(it)
        order, lists = [], list(by.values())
        rnd.shuffle(lists)
        while lists:
            nxt = []
            for L in lists:
                order.append(L.pop())
                if L:
                    nxt.append(L)
            lists = nxt
        g[:] = order
    out = []
    gs = sorted(groups.values(), key=len)
    left = n
    for i, g in enumerate(gs):
        share = left // (len(gs) - i)
        take = g[:share]
        out.extend(take)
        left -= len(take)
    out.sort(key=lambda it: (it['r'], it['s']))
    return out


def gloss_trim(g, n=70):
    g = (g or '').strip()
    if len(g) > n:
        cut = g[:n]
        for sep in ('; ', ', ', ' '):
            k = cut.rfind(sep)
            if k > 20:
                cut = cut[:k]
                break
        g = cut + '…'
    return g


def vocab_block(recs, docs, gl, ex, lines, translit=None, limit=6000, tr=None):
    """words ranked by how many recordings use them; per recording the counts (for coverage) and its key words.
    docs: per recording a Counter word -> count; gl: word -> gloss; ex: word -> line index of an example."""
    df, tf = defaultdict(int), defaultdict(int)
    for c in docs:
        for w, n in c.items():
            df[w] += 1
            tf[w] += n
    words = sorted(df, key=lambda w: (-df[w], -tf[w], w))[:limit]
    ix = {w: i for i, w in enumerate(words)}
    N = len(recs)
    rc, key, tot = [], [], []
    for ri, c in enumerate(docs):
        tot.append(sum(c.values()))
        rc.append(sorted([[ix[w], n] for w, n in c.items() if w in ix], key=lambda x: x[0]))
        # key words: frequent here, rare elsewhere, used at least twice, not among the 150 most widespread words
        sc = []
        for w, n in c.items():
            if n < 2 or w not in ix or ix[w] < 150:
                continue
            sc.append((n * math.log((N + 1) / (df[w] + 0.5)), w))
        sc.sort(reverse=True)
        key.append([ix[w] for _, w in sc[:15]])
    keyset = {i for k in key for i in k}
    W = []
    for i, w in enumerate(words):
        row = [w, gl.get(w, ''), df[w], tf[w]]
        if translit:
            row.append(translit(w))
        W.append(row)
    EX = {}
    for i, w in enumerate(words):
        if (i < 2500 or i in keyset) and w in ex:
            l = lines[ex[w]]
            EX[i] = [l['r'], l['s'], l['e'], l['t'], l.get('tr') or '']
    return dict(w=W, rc=rc, tot=tot, key=key, ex=EX)


def word_spans_ru(text):
    import re
    return [(m.start(), m.end()) for m in re.finditer(r"[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*", text)]
