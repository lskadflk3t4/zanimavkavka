"""Shared helpers for tools/hsk/build.py: read the data blocks of apps/hsk.html."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PAGE = os.path.join(ROOT, 'apps', 'hsk.html')


def read_page():
    return open(PAGE, encoding='utf-8').read()


def const(s, name):
    """the JSON value of `const NAME=` (or var) in the page, and its span"""
    m = re.search(r'(?:const|var) ' + name + r'=', s)
    i = m.end()
    v, n = json.JSONDecoder().raw_decode(s[i:])
    return v, (i, i + n)


def segment(text, vocab):
    """longest-match segmentation against the HSK dictionary (words not in it come out one character at a time)"""
    out, i = [], 0
    mx = max(len(w) for w in vocab)
    while i < len(text):
        for L in range(min(mx, len(text) - i), 0, -1):
            w = text[i:i + L]
            if w in vocab:
                out.append(w)
                i += L
                break
        else:
            out.append(text[i])
            i += 1
    return out
