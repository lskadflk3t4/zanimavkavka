"""Мосты: find Redemittel (German) and their Russian analogues in your own recordings.
Writes bridge-heard.json: {recs: [[lang, audio path, title, sub, drill id, part id]], hits: {"rm:<section>:<index>": [[rec, start, end, text], ...]}}.
Matching: the phrase's content words in order, at most one extra word between them; short words must match exactly,
longer ones may differ in their last three letters (ich bin der Meinung ~ wir sind der Meinung). Up to 3 lines per phrase and language."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'real'))
import corpus

WORD = re.compile(r"[A-Za-zÄÖÜäöüßЀ-ӿ]+")
STOP = {'de': set('ich wir man sie er es du ihr dass ob wenn weil zu und oder etw jdn jdm jds sich etwas jemand jemandem jemanden das die der den dem ein eine einen'.split()),
        'ru': set('я мы вы ты он она они что чтобы и или это так как же ли бы кто-то что-то кого-то кому-то чего-то'.split())}


def toks(s):
    return [w.lower().replace('ё', 'е') for w in WORD.findall(s)]


def pats(text, lang):
    out = []
    for alt in re.split(r'\s*/\s*|\s*;\s*', re.sub(r'\([^)]*\)', '', text)):
        t = [w for w in toks(alt) if w not in STOP[lang]]
        if len(t) >= 2 and sum(len(w) for w in t) >= 10 and max(len(w) for w in t) >= 5:
            out.append(t)
    return out


def same(a, b, lang):
    if a == b:
        return True
    if len(a) < 5 or len(b) < 5:
        return False
    if abs(len(a) - len(b)) > 3:
        return False
    need = max(4 if lang == 'ru' else 5, min(len(a), len(b)) - 3)
    return os.path.commonprefix([a, b]).__len__() >= need


def found(p, lt, lang):
    n = len(p)
    for i in range(len(lt)):
        if not same(p[0], lt[i], lang):
            continue
        j, k, gaps = i + 1, 1, 0
        while k < n and j < len(lt):
            if same(p[k], lt[j], lang):
                k += 1
            else:
                gaps += 1
                if gaps > 1:
                    break
            j += 1
        if k == n:
            return True
    return False


def main():
    rm = json.load(open(os.path.join(ROOT, 'bridge-rm.json'), encoding='utf-8'))
    out_recs, rec_ix, hits = [], {}, {}
    for lang, (recs, lines, _) in (('de', corpus.de_corpus()), ('ru', corpus.ru_corpus())):
        L = [(toks(l['t']), l) for l in lines if 20 <= len(l['t']) <= 220]
        for s in rm['sections']:
            for idx, it in enumerate(s['items']):
                ps = pats(it.get(lang) or '', lang)
                if not ps:
                    continue
                got = [l for lt, l in L if any(found(p, lt, lang) for p in ps)]
                got.sort(key=lambda l: len(l['t']))
                for l in got[:3]:
                    r = recs[l['r']]
                    key = (lang, r['au'])
                    if key not in rec_ix:
                        rec_ix[key] = len(out_recs)
                        out_recs.append([lang, r['au'], r['title'], r.get('lv') or r.get('sub') or '', r['f'], r['id']])
                    hits.setdefault('rm:%s:%d' % (s['id'], idx), []).append([rec_ix[key], round(l['s'], 2), round(l['e'], 2), l['t']])
    json.dump({'recs': out_recs, 'hits': hits}, open(os.path.join(ROOT, 'bridge-heard.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('phrases heard:', len(hits), 'lines:', sum(len(v) for v in hits.values()), 'recordings:', len(out_recs))


if __name__ == '__main__':
    main()
