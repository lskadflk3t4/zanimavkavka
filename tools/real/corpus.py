"""Reads every transcript in the bundle into one list of recordings and lines per language.

Line: dict(r=recording index, s, e, t=text, tr=translation, and per language:
  zh: py (pinyin), tok=[(word, time), ...] word timings when the data has them
  ru: w=[(start, end, time), ...] word offsets with timings, forms=lesson form list, si=sentence index
  de: nothing extra)
Recording: dict(f=drill id, id, au=audio path, title, sub, lv=level label, n=sort number)."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def P(*a):
    return os.path.join(ROOT, *a)


def load_json(name):
    with open(P(name), encoding='utf-8') as f:
        return json.load(f)


def listen_levels():
    out = {}
    for it in load_json('listen-index.json')['items']:
        out[(it['f'], it['p'])] = it
    return out


ZH_SRC = [
    ('zhl', 'listening-data.json', lambda i: 'audio-%d/%s.webm' % (1 if int(i) <= 68 else 2, i)),
    ('zhl2', 'listening2-data.json', lambda i: 'audio-%d/%s.webm' % (3 if int(i) <= 87 else 4, i)),
    ('zhpod', 'podcast-data.json', lambda i: 'audio-6/%s.webm' % i),
    ('zhmy', 'story-data.json', lambda i: 'audio-5/%s.webm' % i),
    ('zhalien', 'alien-data.json', lambda i: 'audio-8/%s.webm' % i),
    ('zhfog', 'fog-data.json', lambda i: 'audio-7/%s.webm' % i),
]
ZH_NAME = {'zhl': '听力 1', 'zhl2': '听力 2', 'zhpod': '播客', 'zhmy': '神秘的电话', 'zhalien': '外星人在上海', 'zhfog': '雾中信'}


def zh_corpus():
    LV = listen_levels()
    recs, lines = [], []
    for f, fn, au in ZH_SRC:
        d = load_json(fn)
        T = d.get('t') or {}
        for pid in sorted(d['p']):
            p = d['p'][pid]
            if p.get('kind') == 'list':
                continue
            li = LV.get((f, pid), {})
            r = dict(f=f, id=pid, au=au(pid), title=((p.get('zh') + ' · ') if p.get('zh') else '') + (p.get('title') or ''),
                     lv=li.get('lv') or ZH_NAME[f], n=len(recs))
            ri = len(recs)
            recs.append(r)
            tt = T.get(pid) or {}
            for b in p.get('blocks') or []:
                for l in b.get('lines') or []:
                    if not l[2]:
                        continue
                    key = '%s|%s|%s' % (fmt(l[0]), fmt(l[1]), l[2])
                    tok = tt.get(key)
                    lines.append(dict(r=ri, s=l[0], e=l[1], t=l[2], py=l[3] if len(l) > 3 else '', tr=l[4] if len(l) > 4 else '', tok=tok))
    return recs, lines


def fmt(x):
    """the same number formatting as the keys of the 't' tables (JavaScript's String(number))"""
    s = repr(float(x))
    if s.endswith('.0'):
        s = s[:-2]
    return s


def de_corpus():
    d = load_json('dehoer-data.json')
    recs, lines = [], []
    for p in d['parts']:
        if p['id'] == '01':
            continue
        r = dict(f='dehoer', id=p['id'], au=('video-de/%s.mp4' if p.get('video') else 'audio-de/%s.webm') % p['id'],
                 title=p['title'], sub=p.get('group') or '', lv=p.get('ex') or '', n=len(recs))
        ri = len(recs)
        recs.append(r)
        for b in p.get('blocks') or []:
            for l in b.get('lines') or []:
                # '*' marks the announcer in exam recordings (skip) but the narrator in podcasts (keep); '(EN)' speakers talk English
                if len(l) > 3 and l[3] == '*' and p.get('ex') != 'Podcasts' or not l[2] or len(l) > 3 and str(l[3]).endswith('(EN)'):
                    continue
                lines.append(dict(r=ri, s=l[0], e=l[1], t=l[2], tr=''))
    return recs, lines, d


def rul_lessons():
    h = open(P('apps/rul.html'), encoding='utf-8').read()
    a = h.index('<script id="lessonsData" type="application/json">')
    st = h.index('>', a) + 1
    en = h.index('</script>', st)
    return json.loads(h[st:en])


def ru_corpus():
    R = rul_lessons()
    recs, lines = [], []
    for l in R:
        r = dict(f='rul', id=l['id'], au='audio-ru/%s.mp3' % l['id'],   # every lesson, videos too, has an mp3
                 title=l['title'], sub=l.get('titleFr') or '', lv='', n=l['n'])
        ri = len(recs)
        recs.append(r)
        for si, s in enumerate(l['sents']):
            if s.get('t') not in ('n', 'q'):
                continue
            lines.append(dict(r=ri, s=s['s'], e=s['e'], t=s['ru'], tr=s.get('fr') or '', w=s.get('w') or [], forms=l['forms'], si=si))
    return recs, lines, R


if __name__ == '__main__':
    for name, fn in [('zh', zh_corpus), ('de', de_corpus), ('ru', ru_corpus)]:
        x = fn()
        recs, lines = x[0], x[1]
        print(name, len(recs), 'recordings', len(lines), 'lines', sum(len(l['t']) for l in lines), 'chars',
              ('with word timings: %d' % sum(1 for l in lines if l.get('tok'))) if name == 'zh' else '')
