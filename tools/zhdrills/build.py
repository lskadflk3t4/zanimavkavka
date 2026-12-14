#!/usr/bin/env python3
"""Builds the Chinese pattern drills from readable Python data:
  tools/zhdrills/zhpat_data.py  → apps/zhpat.html   句型 · Sentence patterns
  tools/zhdrills/zhkou_data.py  → apps/zhkou.html   口语 · Daily phrases
  tools/zhdrills/zhprep_more.py → the section 更多介词 in apps/zhprep.html (the rest of 介词 is left as it is)
and tools/grammar/zh-drills.json, the ▶ Practise links on the 💡 cards (card id → drill sections, also 语料 topics).

The page (tools/zhdrills/head.html + engine.js) is the 介词 drill's: Practise · Mistakes · Rules · Stats,
spaced repetition, the bundle's mistakes log. engine.js adds: decoy tiles, typed answers (汉字 or toneless pinyin),
🔊 Listen (the device's voice), 💡 Explain (opens the item's card) and jumping straight to one section.
The Rules tab is the matching part of tools/zhdrills/spoken-patterns.md (the spoken-grammar list).

Needs:  pip install pypinyin jieba
Run from the repo folder:  python3 tools/zhdrills/build.py   then python3 tools/build_grammar.py zh   and raise VERSION in sw.js."""
import hashlib, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import build_grammar as BG  # the pinyin of the 💡 cards: same readings everywhere

BG.load_zh_dicts()


def py(t):
    """'我得{děi}走了。' → pinyin, syllables apart, like the other 中文 drills"""
    return BG.to_pinyin(t)[1] if t else ''


def clean(t):
    return BG.to_pinyin(t)[0] if t else ''


def pygap(s):
    a, _, b = s.partition('＿')
    return (py(a) + ' ___ ' + py(b)).strip()


def end(t):
    return t if re.search(r'[。？！?!]$', t) else t + '。'


def _id(sec, *parts):
    return sec + ':' + hashlib.md5('|'.join(parts).encode()).hexdigest()[:8]


# ---------- item helpers (used by the *_data.py files) ----------
def B(en, tiles, ans=None, note='', card='', dec=None, do='', q=''):
    ans = uniq(ans or [end(''.join(tiles))])
    d = dict(k='build', en=en, t=[clean(t) for t in tiles], tp=[py(t) for t in tiles], ans=[clean(a) for a in ans],
             pya=[py(a) for a in ans], note=note, card=card)
    d['pyf'] = d['pya'][0]
    if dec:
        d['dec'] = [clean(t) for t in dec]
        d['dtp'] = [py(t) for t in dec]
    if do:
        d['do'] = do
    if q:
        d['q'] = clean(q)
    return d


def M(en, s, opts, note='', card=''):
    o, raw = [], []
    for j, x in enumerate(opts.split('|')):
        alt = x.startswith('~')
        raw.append(x.lstrip('~'))
        o.append([clean(x.lstrip('~')), 2 if j == 0 else 1 if alt else 0])
    full = s.replace('＿', raw[0] if raw[0] != '∅' else '')   # raw: 得{děi} keeps its reading
    return dict(k='mc', en=en, s=clean(s), o=o, py=pygap(clean(s)), full=clean(full), pyf=py(full), note=note, card=card,
                altn='Also possible — see the note for the more usual choice.')


def E(en, q, ok, fix='', note='', card=''):
    d = dict(k='mc', en=en, q=clean(q), o=[['✓ 对 — correct', 2 if ok else 0], ['✗ 错 — wrong', 0 if ok else 2]],
             py=py(q), full=clean(q) if ok else '', note=note, card=card)
    if not ok:
        d['fix'] = '→ ' + fix
        d['pyf'] = py(fix.split(' / ')[0])
    else:
        d['pyf'] = py(q)
    return d


def uniq(ans):
    """one answer per wording: 我很忙。 and 我很忙 are the same answer"""
    out, seen = [], set()
    for a in ans:
        k = re.sub(r'[\s，。？！、,.?!]', '', clean(a))
        if k not in seen:
            seen.add(k)
            out.append(a)
    return out


def T(en, ans, note='', card='', q='', do=''):
    ans = uniq(ans)
    d = dict(k='type', en=en, ans=[clean(a) for a in ans], pya=[py(a) for a in ans], note=note, card=card)
    if q:
        d['q'] = clean(q)
        d['qpy'] = py(q)
    if do:
        d['do'] = do
    return d


def S(en, said, opts, note='', card=''):
    """口语: a situation (en) and, optionally, what the other person says; choose the natural reply.
    opts: 'best|wrong|wrong', '~x' = also fine"""
    o, raw = [], []
    for j, x in enumerate(opts.split('|')):
        alt = x.startswith('~')
        raw.append(x.lstrip('~'))
        o.append([clean(x.lstrip('~')), 2 if j == 0 else 1 if alt else 0])
    d = dict(k='mc', en=en, o=o, full=o[0][0], pyf=py(raw[0]), note=note, card=card,
             altn='Also fine — but the first answer is what people usually say.')
    if said:
        d['q'] = '💬 ' + clean(said)
        d['py'] = py(said)
    return d


# ---------- Rules tab: the matching sections of the spoken-grammar list ----------
MD = open(os.path.join(HERE, 'spoken-patterns.md'), encoding='utf-8').read()


def md_sections():
    out, cur = {}, None
    for line in MD.split('\n'):
        m = re.match(r'^## (?:(\d+)\. )?(.*)', line)
        if m:
            cur = m.group(1) or '0'
            out[cur] = [line]
        elif cur:
            out[cur].append(line)
    return out


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)', r'<i>\1</i>', t)


def md_html(lines):
    h, i = [], 0
    while i < len(lines):
        l = lines[i].rstrip()
        if l.startswith('## '):
            h.append('<h3>' + inline(l[3:]) + '</h3>')
        elif l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            head, body = rows[0], [r for r in rows[2:]]
            h.append('<div class="sc"><table><thead><tr>' + ''.join('<th>' + inline(c) + '</th>' for c in head) + '</tr></thead><tbody>' +
                     ''.join('<tr>' + ''.join('<td' + (' class="zh"' if re.search(r'[一-鿿]', c) and k == 1 else '') + '>' + inline(c) + '</td>'
                                              for k, c in enumerate(r)) + '</tr>' for r in body) + '</tbody></table></div>')
            continue
        elif re.match(r'^\d+\. ', l):
            items = []
            while i < len(lines) and re.match(r'^\d+\. ', lines[i]):
                items.append(re.sub(r'^\d+\. ', '', lines[i]))
                i += 1
            h.append('<ol>' + ''.join('<li>' + inline(x) + '</li>' for x in items) + '</ol>')
            continue
        elif l.startswith('- '):
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                items.append(lines[i][2:])
                i += 1
            h.append('<ul>' + ''.join('<li>' + inline(x) + '</li>' for x in items) + '</ul>')
            continue
        elif l:
            h.append('<p>' + inline(l) + '</p>')
        i += 1
    return '\n'.join(h)


def ref_of(nums, lead):
    secs = md_sections()
    return '<p class="muted">' + lead + '</p>\n' + '\n'.join(md_html(secs[n]) for n in nums if n in secs)


# ---------- page ----------
HEAD = open(os.path.join(HERE, 'head.html'), encoding='utf-8').read()
ENGINE = open(os.path.join(HERE, 'engine.js'), encoding='utf-8').read()


def items_of(data):
    out = []
    for sec, its in data.ITEMS.items():
        for x in its:
            x = dict(x, sec=sec, lang='zh')
            key = x.get('q') or x.get('s') or (x.get('ans') or [''])[0] or x.get('full', '')
            x['id'] = _id(sec, x['k'], x['en'], key)
            out.append({k: v for k, v in x.items() if v not in ('', None, [])})
    ids = [x['id'] for x in out]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        sys.exit('duplicate items: ' + ', '.join(sorted(dup)))
    return out


def page(data, title_tag, ref):
    cfg = dict(title=data.TITLE, docTitle=data.DOC_TITLE,
               secs=[dict(id=s[0], t=s[1], d=s[2], card=s[3]) for s in data.SECS],
               items=items_of(data), ref=ref, pinyin=True, langName={'zh': '中文'}, intro=data.INTRO)
    head = re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(title_tag) + '</title>', HEAD, count=1)
    txt = json.dumps(cfg, ensure_ascii=False, separators=(', ', ': ')).replace('</', '<\\/')
    return head + '<script>\nvar CFG=' + txt + ';\n' + ENGINE, cfg


def write(name, txt):
    open(os.path.join(ROOT, 'apps', name), 'w', encoding='utf-8').write(txt)
    print('apps/' + name, len(txt.encode()) // 1024, 'KB')


def main():
    import zhpat_data, zhkou_data, zhprep_more
    links = {}

    def link(cfg, fid, label):
        by = {}
        for x in cfg['items']:
            if x.get('card'):
                by.setdefault(x['card'], {}).setdefault(x['sec'], 0)
                by[x['card']][x['sec']] += 1
        names = {s['id']: s['t'] for s in cfg['secs']}
        for c, secs in by.items():
            sec = max(secs, key=lambda k: (secs[k], k != 's15'))   # the section with most items on this card
            links.setdefault(c, []).append([fid, sec, label + ' · ' + names[sec]])

    txt, cfg = page(zhpat_data, '中文 · 句型 Sentence patterns',
                    ref_of(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '12', '15'],
                           'Your spoken-grammar list. Connectors (11) are in 关联词, particles and daily phrases (13–14) in 口语, prepositions (16) in 介词.'))
    write('zhpat.html', txt)
    link(cfg, 'zhpat', '句型')
    n_pat = len(cfg['items'])

    txt, cfg = page(zhkou_data, '中文 · 口语 Daily phrases',
                    ref_of(['14', '13'], 'Your spoken-grammar list: the functional chunks (14) and the sentence-final particles (13).'))
    write('zhkou.html', txt)
    link(cfg, 'zhkou', '口语')
    n_kou = len(cfg['items'])

    n_prep = zhprep_more.apply(ROOT, items_of, ref_of)
    pcfg = zhprep_more.CFG
    link(dict(items=[x for x in pcfg['items'] if x['sec'] == 'more'], secs=pcfg['secs']), 'zhprep', '介词')

    # 语料: every grammar topic of the real-speech drill opens from its card too
    try:
        real = json.load(open(os.path.join(ROOT, 'real-zh.json'), encoding='utf-8'))
        for k, g in real.get('gram', {}).items():
            if g.get('items'):
                links.setdefault(g['c'], []).append(['zhreal', 'g:' + k, '语料 · ' + g['n']])
    except FileNotFoundError:
        pass
    out = os.path.join(ROOT, 'tools', 'grammar', 'zh-drills.json')
    json.dump(dict(sorted(links.items())), open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('tools/grammar/zh-drills.json', len(links), 'cards with ▶ Practise')
    print('items: 句型', n_pat, '· 口语', n_kou, '· 介词 更多介词', n_prep)


if __name__ == '__main__':
    sys.path.insert(0, HERE)
    sys.modules['build'] = sys.modules[__name__]   # the data files do: from build import B, M, E, T, S
    main()
