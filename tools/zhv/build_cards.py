#!/usr/bin/env python3
"""Build the full-coverage picture cards for 看图 Picture words.

Input : tools/zhv/cards/kit.js            drawing helpers
        tools/zhv/cards/*.txt             one line per word:  word | picture (JS expression) [| sentence | German]
        apps/zhv.html                     the deck (DB) for example sentences, categories and levels
Output: tools/zhv/cards.gen.js            kit + one card per word + the card scenes (injected by apply.py)
        tools/zhv/cards.tiles.json        pinyin for the new sentence tiles (merged into TILEPY by datafix.py)
The sentence comes from the deck's own examples when one contains the word; otherwise the spec line gives it.
"""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pinyin_gen as G

CATS = {  # category → (scene title, icon, background)
    'verb': ('动作', '✋', '#eef3e6'), 'hsk3': ('常用词', '🔤', '#f4efe6'), 'money': ('钱', '💰', '#eef3e6'), 'home': ('家里', '🏠', '#f6eedb'),
    'work': ('工作', '💼', '#eef1f4'), 'cloth': ('穿的', '👕', '#f3eef8'), 'health': ('健康', '🩺', '#eef6f8'), 'school': ('学习', '🏫', '#f4f1e6'),
    'shop': ('购物', '🛍️', '#fbf1e4'), 'city': ('城市', '🏙️', '#e6eef4'), 'fam': ('家人', '👪', '#fbeee9'), 'nature': ('自然', '🌿', '#e9f4dc'),
    'emo': ('感情', '😊', '#fdf3e3'), 'travel': ('旅行', '🧳', '#e3f2f8'), 'body': ('身体', '🧍', '#fbf1e8'), 'trans': ('交通', '🚦', '#e6eef4'),
    'rest': ('饭店', '🏨', '#f6ece0'), 'food': ('吃的', '🍜', '#fbf3e4'), 'adj': ('形容词', '📏', '#f5eefb'), 'col': ('颜色', '🎨', '#fdf6e9'),
    'hobby': ('爱好', '⚽', '#eef6e4')}
CATDE = {'verb': 'Tätigkeiten', 'hsk3': 'Grundwortschatz', 'money': 'Geld & Bank', 'home': 'Haus & Wohnung', 'work': 'Arbeit', 'cloth': 'Kleidung',
         'health': 'Gesundheit', 'school': 'Schule & Studium', 'shop': 'Einkaufen', 'city': 'Stadt', 'fam': 'Familie', 'nature': 'Natur & Wetter',
         'emo': 'Gefühle', 'travel': 'Reisen', 'body': 'Körper', 'trans': 'Verkehr', 'rest': 'Restaurant & Hotel', 'food': 'Essen & Trinken',
         'adj': 'Adjektive', 'col': 'Farben & Formen', 'hobby': 'Hobbys & Sport'}
BANDS = [(1, 3, 'a', 'HSK 1–3'), (4, 5, 'b', 'HSK 4–5'), (6, 9, 'c', 'HSK 6–9')]
PUN = '，。？！：；、…'

def load_db():
    s = open(os.path.join(ROOT, 'apps', 'zhv.html'), encoding='utf-8').read()
    db, _ = json.JSONDecoder().raw_decode(s[s.index('var DB=') + 7:])
    return db

def band(L):
    L = L or 7
    for a, b, code, name in BANDS:
        if a <= L <= b: return code, name
    return 'c', 'HSK 6–9'

def tiles_of(sent, word):
    """split a sentence into build tiles; the headword stays one tile"""
    body = sent.rstrip(PUN + '.!?')
    out = G._build(body)
    toks = [w for w, syl in out if w.strip() and w not in PUN]
    # merge tokens so the headword is a single tile
    core = re.sub(r'[.…。？！]+$', '', word)
    if core and core in body and len(core) <= 6:
        joined = ''.join(toks); i = joined.find(core)
        if i >= 0:
            pos, res, j = 0, [], 0
            starts = []
            for t in toks: starts.append(pos); pos += len(t)
            a = next(k for k, st in enumerate(starts) if st <= i < st + len(toks[k]))
            b = next(k for k, st in enumerate(starts) if st < i + len(core) <= st + len(toks[k]))
            if starts[a] == i and starts[b] + len(toks[b]) == i + len(core):
                toks = toks[:a] + [''.join(toks[a:b + 1])] + toks[b + 1:]
    # keep long sentences buildable: at most 8 tiles
    while len(toks) > 8:
        k = min(range(len(toks) - 1), key=lambda k: len(toks[k]) + len(toks[k + 1]) + (99 if core in (toks[k], toks[k + 1]) else 0))
        toks[k:k + 2] = [toks[k] + toks[k + 1]]
    return toks

def tile_pinyin(sent, toks):
    syl = G.syllables(sent.rstrip(PUN))
    syl = syl.split() if syl else []
    res, i = {}, 0
    for t in toks:
        n = len(re.findall(r'[一-鿿]', t))
        if n and i + n <= len(syl): res[t] = ' '.join(syl[i:i + n])
        i += n
    return res

def main():
    db = load_db()
    words = {}
    for e in db['v']:
        w = words.setdefault(e['h'], {'h': e['h'], 'c': e['c'], 'L': e.get('L'), 'x': [], 'm': e['m'], 's': e.get('s')})
        for x in e.get('x') or []:
            if x not in w['x']: w['x'].append(x)
    allx = [x for w in words.values() for x in w['x']]
    G.KEEP.update(h for h in words if re.fullmatch(r'[一-鿿]+', h))
    specs, errors = [], []
    for fp in sorted(glob.glob(os.path.join(HERE, 'cards', '*.txt'))):
        for ln, line in enumerate(open(fp, encoding='utf-8'), 1):
            line = line.rstrip('\n')
            if not line.strip() or line.lstrip().startswith('#'): continue
            parts = [p.strip() for p in line.split(' | ')]
            if len(parts) < 2: errors.append(f'{os.path.basename(fp)}:{ln} needs "word | picture"'); continue
            specs.append((os.path.basename(fp), ln, parts))
    seen, cards, tilepy, groups = set(), [], {}, {}
    for fn, ln, parts in specs:
        h, draw = parts[0], parts[1]
        sent = parts[2] if len(parts) > 2 and parts[2] else None
        de = parts[3] if len(parts) > 3 and parts[3] else None
        if h not in words: errors.append(f'{fn}:{ln} {h} is not a deck word'); continue
        if h in seen: errors.append(f'{fn}:{ln} {h} twice'); continue
        seen.add(h); w = words[h]
        core = re.sub(r'[.…。？！?]+$', '', h).replace('...', '')
        if not sent:
            if re.search(r'[。？！?…]$', h) or len(h) > 5 or w.get('s'):
                sent = h if re.search(r'[。？！…]$', h) else h + '。'
            else:
                cands = [x for x in w['x'] if core and core in x[0]] or [x for x in allx if core and core in x[0]]
                cands = [x for x in cands if len(x[0]) <= 22]
                if not cands and re.search(r'[.!?]$', w['m'].strip()):
                    cands = [[h + ('？' if w['m'].strip().endswith('?') else '！' if w['m'].strip().endswith('!') else '。'), '', w['m'].strip()]]
                if not cands: errors.append(f'{fn}:{ln} {h}: no example sentence, add one'); continue
                x = min(cands, key=lambda x: (abs(len(x[0]) - 10), x[0]))
                sent, de = x[0], de or x[2]
        if not re.search(r'[。？！…]$', sent): sent += '。'
        if not de and sent.rstrip(PUN) == h.rstrip(PUN + '.'):
            de = w['m'].split('|')[0].strip()
        if not de:
            m = [x for x in w['x'] if x[0] == sent]
            de = m[0][2] if m else ''
            if not de and len(parts) <= 3 and not sent.startswith(h): errors.append(f'{fn}:{ln} {h}: German missing')
        toks = tiles_of(sent, h)
        tilepy.update({k: v for k, v in tile_pinyin(sent, toks).items() if k not in tilepy})
        cat = w['c'] if w['c'] in CATS else 'hsk3'
        bc, bn = band(w['L'])
        gkey = cat + bc
        groups.setdefault(gkey, []).append(h)
        key = f"v_w{gkey}_{len(groups[gkey])}"
        cards.append((key, h, draw, toks, sent, de))
    # small groups join the neighbouring band of the same category
    js = [open(os.path.join(HERE, 'cards', 'kit.js'), encoding='utf-8').read()]
    for key, h, draw, toks, sent, de in cards:
        js.append('kc(%s,%s,function(c){return %s},%s,%s,%s);' % (json.dumps(key), json.dumps(h, ensure_ascii=False), draw,
                  json.dumps(toks, ensure_ascii=False), json.dumps(sent, ensure_ascii=False), json.dumps(de, ensure_ascii=False)))
    scenes = []
    for gkey in sorted(groups, key=lambda g: (g[-1], list(CATS).index(g[:-1]))):
        cat, bc = gkey[:-1], gkey[-1]
        title, icon, bg = CATS[cat]
        bn = dict((b[2], b[3]) for b in BANDS)[bc]
        scenes.append([f'w_{gkey}', title, f'{CATDE[cat]} · {bn}', icon, f'v_w{gkey}_', bg])
    js.append('(function(){%s.forEach(function(a){SCENES.push(cardScene({id:a[0],place:a[1],de:a[2],icon:a[3],pre:a[4],bgc:a[5],plan:KPLAN}))})})();'
              % json.dumps(scenes, ensure_ascii=False))
    js.append(open(os.path.join(HERE, 'cards', 'scenes.js'), encoding='utf-8').read())   # family tree, look-alikes, sound pairs, word partners
    open(os.path.join(HERE, 'cards.gen.js'), 'w', encoding='utf-8').write('\n'.join(js) + '\n')
    json.dump(tilepy, open(os.path.join(HERE, 'cards.tiles.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    for e in errors: print('!!', e)
    print(f'{len(cards)} cards in {len(scenes)} scenes, {len(tilepy)} tiles')
    return 1 if errors else 0

if __name__ == '__main__':
    sys.exit(main())
