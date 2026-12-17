"""Shared helpers for the 🎧 From your listenings exercises (tools/listenx).
Item fields: r recording, s/e start and end in the audio, t line, tr translation, py pinyin,
  choose: a–b the gap, ans, o options (o[0] is right), h hint, x explanation, ty 1 = may also be typed
  place:  w words, k the slot where ans goes
  build:  bt tiles in the right order, d decoy tiles"""
import json, os, random, re, sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'real'))
import corpus
from common import cap, gloss_trim  # noqa

# lines not used as exercises (violence in horror videos, slurs, swearing)
SKIP = re.compile(r'покончи|застрел|зарезал|das Leben (zu )?nehmen|umbring|umgebracht|erhäng|erschoss|自尽|轻生|跳楼|割腕|убий|убит|труп|суицид|самоубий|повеси|изнасил|хер|блят|бляд|сука|дерьм|жоп|пидор|говн|хохл|\bжид|нигг|ебан|[её]бан|пизд|хуй|нахер|секс|'
                  r'vergewalt|selbstmord|suizid|scheiß|arschl|fick|nutte|hure|leiche|mord|getötet|vergast|'
                  r'自杀|强奸|操你|他妈的|傻逼|做爱|性交|尸体', re.I)


def used(lang):
    """gaps that the Real speech drills already train, so they don't come twice"""
    d = corpus.load_json('real-%s.json' % lang)
    U = set()
    for grp in ('sec', 'gram'):
        for v in d[grp].values():
            for it in v['items']:
                U.add((it['r'], it['s'], it.get('a')))
                for g in it.get('g') or []:
                    U.add((it['r'], it['s'], g[0]))
    return U


def _norm(t):
    return re.sub(r'[\W_]', '', t).lower()


def published():
    """the exercises already in the program, with their place: they are chosen first and stay where they are,
    so a rebuild never swaps them (and the progress on them) for others"""
    K = {}
    for f in sorted(os.listdir(corpus.P('.'))):
        if re.match(r'lx-.*\.json$', f):
            for t in corpus.load_json(f)['topics']:
                for n, i in enumerate(t['items']):
                    K[(t['id'], i['s'], _norm(i['t']), i.get('a'))] = n
    for l in ('ru', 'de', 'zh'):
        p = os.path.join(HERE, '..', 'conn_path', 'listen-%s.json' % l)
        if os.path.exists(p):
            for n, i in enumerate(json.load(open(p, encoding='utf-8'))):
                K[('c:' + i['c'], i['clip'][1], _norm(i['s']), None)] = n
    return K


KEEP = published()


def pick(items, n, seed, key=None, maxlen=150, per_line=True, tid=''):
    """at most n, spread over the recordings; every sentence once per topic. First what is already published"""
    at = lambda i: KEEP.get((tid, round(i['s'], 2), _norm(i['t']), i.get('a')))
    seen, old, out = set(), [], []
    rnd = random.Random(seed)
    items = items[:]
    rnd.shuffle(items)
    for it in sorted((i for i in items if at(i) is not None), key=at) + [i for i in items if at(i) is None]:
        k = it['t'].strip().lower()
        if per_line and k in seen:
            continue
        seen.add(k)
        (out if at(it) is None else old).append(it)
    old = old[:n]
    return old + (cap(out, n - len(old), key=key, seed=seed, maxlen=maxlen) if len(old) < n else [])


def opts(ans, wrong, n=3, rnd=random):
    """the right answer first, then up to n different wrong ones, in the capitalisation of the answer"""
    W, low = [], {ans.lower()}
    wrong = list(dict.fromkeys(wrong))
    rnd.shuffle(wrong)
    for w in wrong:
        if w.lower() in low:
            continue
        low.add(w.lower())
        W.append(w[0].upper() + w[1:] if ans[0].isupper() else w)
        if len(W) == n:
            break
    return [ans] + W


def write(fid, recs, topics):
    """topics: [(id, name, note, items)] → lx-<fid>.json with only the recordings it needs"""
    need = sorted({it['r'] for _, _, _, I in topics for it in I})
    ix = {r: i for i, r in enumerate(need)}
    R = [[recs[r]['f'], recs[r]['id'], recs[r]['au'], recs[r]['title'], recs[r].get('lv') or recs[r].get('sub') or ''] for r in need]
    T = []
    for tid, name, note, I in topics:
        if len(I) < 12:
            print('   skipped (too few):', fid, tid, len(I))
            continue
        L = []
        for it in I:
            d = {k: v for k, v in it.items() if v not in (None, '', []) and not k.startswith('_')}
            d['r'] = ix[it['r']]
            d['s'], d['e'] = round(it['s'], 2), round(it['e'], 2)
            L.append(d)
        T.append(dict(id=tid, n=name, d=note, items=L))
    p = corpus.P('lx-%s.json' % fid)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(dict(v=1, recs=R, topics=T), f, ensure_ascii=False, separators=(',', ':'))
    print('lx-%s.json' % fid, os.path.getsize(p) // 1024, 'KB ·', sum(len(t['items']) for t in T), 'exercises ·', ', '.join('%s %d' % (t['id'], len(t['items'])) for t in T))
