#!/usr/bin/env python3
"""Connectors · learning path (December 2026), for the five connector drills (apps/{de,ru,zh,fr,en}conn.html).

Reads the hand-written exercises in tools/conn_path/<lang>.txt:
  [tw]  Tell apart — one gap sentence per connector, the other options are its unit-mates that don't fit
  [ord] Word order — choose the correct sentence (German and Chinese)
  [cls] where the words go after each connector (German and Chinese), shown on the cards
checks them against the drill's own connector list, adds pinyin for Chinese, and puts
  const PD={...};  +  tools/conn_path/conn_path.js
into each page between the markers /*<conn-path>*/ … /*</conn-path>*/, just before the final home();
The page's existing code (and ① One by one, tools/conn_one.js) is not changed.

Run from the repo folder:  python3 tools/conn_path/build.py   then raise VERSION in sw.js."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LANGS = {'de': 'deconn', 'ru': 'ruconn', 'zh': 'zhconn', 'fr': 'frconn', 'en': 'enconn'}
SEP, WSEP = '¦', '⁞'

CLS = {
    'de': {'E': 'verb last', 'I': 'verb right after it', 'Z': 'no change (position 0)', 'M': 'inside the clause',
           'INF': 'zu + infinitive', 'V1': 'verb first', 'C': 'pair / comparison'},
    'zh': {'F': 'before or after the subject', 'A': 'after the subject', 'S': 'starts the clause', 'E': 'ends the clause'},
}


def cfg(page):
    s = open(os.path.join(ROOT, 'apps', page + '.html'), encoding='utf-8').read()
    i = s.find('CFG=') + 4
    c, _ = json.JSONDecoder().raw_decode(s[i:])
    return s, c


def parse(lang):
    sec, out = None, {'tw': [], 'ord': [], 'cls': {}}
    for n, raw in enumerate(open(os.path.join(HERE, lang + '.txt'), encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        m = re.match(r'^\[(\w+)\]\s*$', line)
        if m:
            sec = m.group(1)
            continue
        f = [x.strip() for x in line.split(SEP)]
        where = f'{lang}.txt:{n}'
        if sec == 'tw':
            assert len(f) == 6, (where, len(f), line)
            cid, s, a, w, tr, why = f
            out['tw'].append({'c': cid, 's': s, 'a': a, 'w': [x.strip() for x in w.split(WSEP)], 'tr': tr, 'why': why, '_': where})
        elif sec == 'ord':
            assert len(f) == 5, (where, len(f), line)
            cid, tr, ok, no, why = f
            out['ord'].append({'c': cid, 'tr': tr, 'ok': ok, 'no': [x.strip() for x in no.split(WSEP)], 'why': why, '_': where})
        elif sec == 'cls':
            assert len(f) == 2, (where, line)
            out['cls'][f[0]] = f[1].split()
        else:
            raise SystemExit(f'{where}: line outside a section')
    return out


def check(lang, d, conns):
    ids = {c['id'] for c in conns}
    errs = []
    for x in d['tw']:
        if x['c'] not in ids:
            errs.append(f"{x['_']}: unknown connector {x['c']}")
        gaps = x['s'].count('___')
        for o in [x['a']] + x['w']:
            parts = [p for p in o.split('…')]
            if len(parts) != gaps:
                errs.append(f"{x['_']}: '{o}' has {len(parts)} part(s) for {gaps} gap(s)")
        if len(set([x['a']] + x['w'])) != 1 + len(x['w']) or len(x['w']) < 2:
            errs.append(f"{x['_']}: options must be 3 different ones")
    for x in d['ord']:
        if x['c'] not in ids:
            errs.append(f"{x['_']}: unknown connector {x['c']}")
        if x['ok'] in x['no'] or len(x['no']) != 2:
            errs.append(f"{x['_']}: need 1 right and 2 different wrong sentences")
    for k, v in d['cls'].items():
        if k not in ids:
            errs.append(f'{lang} cls: unknown connector {k}')
        for code in v:
            for c in code.split('|'):
                if c not in CLS.get(lang, {}):
                    errs.append(f'{lang} cls {k}: unknown code {c}')
    have = {x['c'] for x in d['tw']}
    miss = [c['id'] for c in conns if c['id'] not in have]
    if miss:
        errs.append(f'{lang}: no Tell-apart sentence for ' + ', '.join(miss))
    if lang in CLS:
        miss = [c['id'] for c in conns if c['id'] not in d['cls']]
        if miss:
            errs.append(f'{lang}: no word-order code for ' + ', '.join(miss))
    return errs


def fill(s, a):
    parts = [p.strip() for p in a.split('…')]
    segs = s.split('___')
    out = segs[0]
    for p, rest in zip(parts, segs[1:]):
        out += p + rest
    return out


def main():
    BG = None
    tot = {}
    for lang, page in LANGS.items():
        s, c = cfg(page)
        d = parse(lang)
        errs = check(lang, d, c['conns'])
        if errs:
            print('\n'.join(errs))
            raise SystemExit(1)
        tw = []
        for x in d['tw']:
            y = {k: v for k, v in x.items() if k != '_' and v != ''}
            y['f'] = fill(x['s'], x['a'])
            if lang == 'zh':
                if BG is None:
                    sys.path.insert(0, os.path.join(ROOT, 'tools'))
                    import build_grammar as BG
                    BG.load_zh_dicts()
                py = lambda t: BG.to_pinyin(t)[1]
                cl = lambda t: BG.to_pinyin(t)[0]
                y['py'] = ' ___ '.join(py(p).strip() for p in x['s'].split('___')).strip()
                y['ps'] = py(y['f'])
                y['op'] = [py(o.replace('…', ' ')) for o in [x['a']] + x['w']]
                y['s'], y['f'], y['a'], y['w'] = cl(y['s']), cl(y['f']), cl(y['a']), [cl(o) for o in y['w']]
            tw.append(y)
        od = []
        for x in d['ord']:
            y = {k: v for k, v in x.items() if k != '_'}
            if lang == 'zh':
                y['ps'] = BG.to_pinyin(x['ok'])[1]
                y['ok'], y['no'] = BG.to_pinyin(x['ok'])[0], [BG.to_pinyin(o)[0] for o in x['no']]
            od.append(y)
        PD = {'tw': tw, 'ord': od, 'cls': d['cls'], 'clsL': CLS.get(lang, {})}
        js = open(os.path.join(HERE, 'conn_path.js'), encoding='utf-8').read().strip()
        block = '/*<conn-path>*/\nconst PD=' + json.dumps(PD, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n' + js + '\n/*</conn-path>*/\n'
        if '/*<conn-path>*/' in s:
            s = re.sub(r'/\*<conn-path>\*/.*?/\*</conn-path>\*/\n', lambda m: block, s, flags=re.S)
        else:
            k = s.rfind('\nhome();')
            assert k > 0, page
            s = s[:k + 1] + block + s[k + 1:]
        open(os.path.join(ROOT, 'apps', page + '.html'), 'w', encoding='utf-8').write(s)
        tot[lang] = (len(tw), len(od))
    print('connector path:', ', '.join(f'{k} {a} tell-apart + {b} word order' for k, (a, b) in tot.items()))


if __name__ == '__main__':
    main()
