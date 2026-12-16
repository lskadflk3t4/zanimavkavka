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


# ---------- 句型 extras (December 2026): 🔄 fresh sentences, ✍ find & fix, ⚖ contrast pairs, 🎧 real speech ----------
PART = {'得': 'de', '了': 'le', '地': 'de', '的': 'de', '着': 'zhe', '吗': 'ma', '呢': 'ne', '吧': 'ba'}
QRE = re.compile(r'吗$|什么|哪儿|哪里|谁|怎么样|什么时候')


def tile_py(raw):
    """pinyin of one tile; a lone particle gets its neutral reading (得 de, 了 le …)"""
    return PART[raw] if raw in PART else py(raw)


def punct(raw_joined, q=False):
    c = clean(raw_joined)
    if re.search(r'[。？！?!]$', c):
        return raw_joined
    return raw_joined + ('？' if q or QRE.search(c) else '。')


def fresh_items(PATS):
    out = []
    for p in PATS:
        vs = []
        for row in p['rows']:
            zh, en = row[0], row[1]
            o = row[2] if len(row) > 2 else {}
            raw = zh.split('|')
            q = p['q']
            ans_raw = [punct(''.join(raw), q)] + [punct(''.join(a.split('|')), q) for a in o.get('alts', [])]
            ans_raw = uniq(ans_raw)
            tiles = [clean(t) for t in raw]
            traps = [t for t in o.get('traps', p['traps']) if t not in tiles]
            v = dict(en=en, ans=[clean(a) for a in ans_raw], pya=[py(a) for a in ans_raw], t=tiles, tp=[tile_py(t) for t in raw])
            if traps:
                v['dec'] = traps
                v['dtp'] = [tile_py(t) for t in traps]
            g = o.get('gap', p['gap'])
            if g and g[0] in tiles:
                i = tiles.index(g[0])
                gs = ''.join(tiles[:i]) + '＿' + ''.join(tiles[i + 1:])
                gs = clean(punct(gs, q)) if not re.search(r'[。？！]$', gs) else gs
                if QRE.search(gs.replace('＿', g[0])) and gs.endswith('。'):
                    gs = gs[:-1] + '？'
                v['g'] = dict(s=gs, o=[[g[0], 2]] + [[d.lstrip('~'), 1 if d.startswith('~') else 0] for d in g[1]], py=pygap(gs))
            vs.append(v)
        out.append(dict(k='pat', name=p['name'], en=p['name'], card=p['card'], note=p['note'], v=vs))
    return out


def fix_items(FIX):
    out = []
    for f in FIX:
        w = [clean(t) for t in f['toks']]
        if f['ok']:
            ans = [punct(''.join(f['toks']))]
        else:
            ans = uniq(f['fix'])
        d = dict(k='fix', en=f['en'], w=w, wp=[tile_py(t) for t in f['toks']], bad=f['bad'], ok=f['ok'],
                 ans=[clean(a) for a in ans], pya=[py(a) for a in ans], note=f['note'], card=f['card'], q=''.join(w))
        out.append(d)
    return out


def contrast_items(PAIRS):
    out = []
    for p in PAIRS:
        for en, s_, opts, note in p['items']:
            d = M(en, s_, opts, note=note, card=p['card'])
            d['pair'] = p['id']
            out.append(d)
    return out


def reversed_items(PAIRS):
    """🔀 字序: the same two characters in the other order — two gap sentences (the context decides) and one typing task"""
    out = []
    for r in PAIRS:
        note = f"{r['w1']} {py(r['w1'])} = {r['m1']} · {r['w2']} {py(r['w2'])} = {r['m2']}"
        if r['head']:
            note += f" · The last character says what it is: {r['w1']} is a kind of {r['w1'][1]}, {r['w2']} a kind of {r['w2'][1]}."
        if r['note']:
            note += ' · ' + r['note']
        out.append(M(r['e1'], r['s1'], r['w1'] + '|' + r['w2'], note=note, card='reverse-words'))
        out.append(M(r['e2'], r['s2'], r['w2'] + '|' + r['w1'], note=note, card='reverse-words'))
        out.append(T(f"Type the word for ‘{r['m2']}’ — the characters of {r['w1']} ({r['m1']}) in the other order", [r['w2']],
                     note=note, card='reverse-words'))
    return out


def real_examples(cards, per=4):
    """up to 4 short sentences per 💡 card from 语料 (your own recordings), for “Heard in your recordings”"""
    try:
        real = json.load(open(os.path.join(ROOT, 'real-zh.json'), encoding='utf-8'))
    except FileNotFoundError:
        return {}
    recs, out = real.get('recs', []), {}
    for k, g in real.get('gram', {}).items():
        c = g.get('c')
        if c not in cards:
            continue
        its = [it for it in g.get('items', []) if it.get('tr') and 6 <= len(it['t']) <= 26 and it.get('r') is not None and it['r'] < len(recs)]
        def level(it):   # your textbook listenings first, native / hard recordings last (you are at about HSK 2)
            r = recs[it['r']]
            lab = ' '.join(str(z) for z in r[3:5]).lower()
            return 0 if '听力' in lab else 2 if 'hard' in lab else 1.5 if 'native' in lab else 1
        its.sort(key=lambda it: (level(it), len(it['t']), it['t']))
        seen, pick = {e['t'] for e in out.get(c, [])}, []
        for it in its:
            if it['t'] not in seen and len(pick) < per:
                seen.add(it['t'])
                pick.append(it)
        for it in pick:
            r = recs[it['r']]
            out.setdefault(c, []).append(dict(t=it['t'], py=it.get('py', ''), tr=it['tr'], g=[[z[0], z[1]] for z in it.get('g', [])],
                                              u=r[2], f=r[0], p=r[1], src=(str(r[4]) + ' · ' if len(r) > 4 and r[4] else '') + str(r[3]), s=it['s'], e=it['e']))
    return out


def items_of(data):
    out = []
    for sec, its in data.ITEMS.items():
        for x in its:
            x = dict(x, sec=sec, lang='zh')
            key = x.get('q') or x.get('s') or (x.get('ans') or [''])[0] or x.get('full', '') or x.get('name', '')
            x['id'] = _id(sec, x['k'], x['en'], key)
            out.append({k: v for k, v in x.items() if v not in ('', None, []) or k == 'bad'})
    ids = [x['id'] for x in out]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        sys.exit('duplicate items: ' + ', '.join(sorted(dup)))
    return out


def page(data, title_tag, ref, extra=None):
    cfg = dict(title=data.TITLE, docTitle=data.DOC_TITLE,
               secs=[dict(id=s[0], t=s[1], d=s[2], card=s[3]) for s in data.SECS],
               items=items_of(data), ref=ref, pinyin=True, langName={'zh': '中文'}, intro=data.INTRO)
    cfg.update(extra or {})
    head = re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(title_tag) + '</title>', HEAD, count=1)
    txt = json.dumps(cfg, ensure_ascii=False, separators=(', ', ': ')).replace('</', '<\\/')
    return head + '<script>\nvar CFG=' + txt + ';\n' + ENGINE, cfg


NEW_SECS = [
    ('fr', '🔄 新句子 Fresh sentences', 'a new sentence on every review · single-word tiles with traps · translate and type · learned after 3 different sentences', 'wordorder'),
    ('fx', '✍ 改错 Find & fix', 'tap the mistake, then type the corrected sentence · some sentences only look wrong', 'wordorder'),
    ('cx', '⚖ 对比 Contrast pairs', '不/没 · 就/才 · 又/再 · 了/过 · 有点儿/一点儿 · 会/能/可以 · 的/得/地 · 还是/或者 · 二/两 · 有/在', 'bu-mei'),
    ('rv', '🔀 字序 Reversed words', '蜜蜂 bee / 蜂蜜 honey · the same two characters in the other order make a different word', 'reverse-words'),
]
NEW_INTRO = (' <br><br><b>New:</b> 🔄 <i>Fresh sentences</i> gives you a different sentence for the same pattern on every review, '
             'so you practise the rule rather than one sentence; ✍ <i>Find & fix</i> asks you to locate the mistake and type the fix; '
             '⚖ <i>Contrast rounds</i> (below the sections) mix just one confusable pair. Once you know a pattern, '
             '🎧 a sentence from your own recordings (语料) appears under the answer.'
             ' 🔀 <i>Reversed words</i> drills pairs like 蜜蜂 (bee) / 蜂蜜 (honey), where swapping the characters changes the meaning.')


VIDEO_MD = open(os.path.join(HERE, 'video-series.md'), encoding='utf-8').read()
NEW_INTRO += (' <br><br><b>📺 New (December 2026):</b> twelve sections from the video series <i>Chinese Grammar Simplified</i>: '
              'the many jobs of 就, 才, 有 and 过, question words + 都, 多 / 少 + verb, 越, 次 and 多久, doubling, complements up close, '
              '对 / 为 / 给, the HSK 5–6 words with 就 and 才, and the traps — including the few slips in the videos themselves. '
              'The Rules tab lists all 50 videos and where each one is practised.')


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

    import zhpat_fresh, zhpat_fix, zhpat_contrast, zhpat_reversed, zhpat_video

    class PAT:   # the existing sections, then 🔄 fresh sentences, ✍ find & fix, ⚖ contrast pairs
        TITLE, DOC_TITLE, INTRO = zhpat_data.TITLE, zhpat_data.DOC_TITLE, zhpat_data.INTRO + NEW_INTRO
        SECS = list(zhpat_data.SECS) + NEW_SECS + zhpat_video.SECS
        ITEMS = dict(zhpat_data.ITEMS, fr=fresh_items(zhpat_fresh.PATS), fx=fix_items(zhpat_fix.FIX), cx=contrast_items(zhpat_contrast.PAIRS),
                     rv=reversed_items(zhpat_reversed.PAIRS), **zhpat_video.ITEMS, vx=fix_items(zhpat_video.FIX))
    cards = {x.get('card') for its in PAT.ITEMS.values() for x in its if x.get('card')}
    extra = dict(fade=True, learnN=3, real=real_examples(cards),
                 pairs=[dict(id=p['id'], t=p['t'], d=p['d']) for p in zhpat_contrast.PAIRS])
    txt, cfg = page(PAT, '中文 · 句型 Sentence patterns',
                    ref_of(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '12', '15'],
                           'Your spoken-grammar list. Connectors (11) are in 关联词, particles and daily phrases (13–14) in 口语, prepositions (16) in 介词.')
                    + '\n' + md_html(VIDEO_MD.split('\n')), extra)
    write('zhpat.html', txt)
    old_secs = [s[0] for s in zhpat_data.SECS]
    link(dict(items=[x for x in cfg['items'] if x['sec'] in old_secs], secs=cfg['secs']), 'zhpat', '句型')
    links.setdefault('reverse-words', []).append(['zhpat', 'rv', '句型 · 🔀 Reversed words'])
    vsecs = [s_[0] for s_ in zhpat_video.SECS]   # 📺 sections: each card links to the 📺 section with most items on it
    link(dict(items=[x for x in cfg['items'] if x['sec'] in vsecs], secs=cfg['secs']), 'zhpat', '句型')
    for x in cfg['items']:
        if x['sec'] == 'fr':
            e = ['zhpat', 'fr', '句型 · 🔄 Fresh sentences']
            if e not in links.setdefault(x['card'], []):
                links[x['card']].append(e)
    print('句型 extras:', len(PAT.ITEMS['fr']), 'patterns ·', sum(len(p['v']) for p in PAT.ITEMS['fr']), 'sentences ·',
          len(PAT.ITEMS['fx']), 'find & fix ·', len(PAT.ITEMS['cx']), 'contrast in', len(zhpat_contrast.PAIRS), 'pairs ·',
          len(extra['real']), 'cards with real-speech examples', '·', len(PAT.ITEMS['rv']), 'reversed-word tasks')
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
    try:   # links that already exist stay exactly as they are; new ones are added after them
        old = json.load(open(out, encoding='utf-8'))
    except FileNotFoundError:
        old = {}
    merged = {c: list(v) for c, v in old.items()}
    for c, v in links.items():
        have = {(e[0], e[1]) for e in merged.setdefault(c, [])}
        merged[c] += [e for e in v if (e[0], e[1]) not in have]
    links = merged
    json.dump(dict(sorted(links.items())), open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('tools/grammar/zh-drills.json', len(links), 'cards with ▶ Practise')
    print('items: 句型', n_pat, '· 口语', n_kou, '· 介词 更多介词', n_prep)


if __name__ == '__main__':
    sys.path.insert(0, HERE)
    sys.modules['build'] = sys.modules[__name__]   # the data files do: from build import B, M, E, T, S
    main()
