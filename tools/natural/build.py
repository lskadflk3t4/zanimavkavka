#!/usr/bin/env python3
"""Builds the three "natural language" drills with the shared engine of Теория (tools/ruth/engine.js):
  tools/natural/de.py → apps/denat.html   Deutsch → Natürlich · Natural German
  tools/natural/fr.py → apps/frnat.html   Français → Naturel · Natural French
  tools/natural/en.py → apps/ennat.html   English → Natural English
Sections: Modalpartikeln (German only: which particle fits, what it adds), Register (which register, switch register,
word ladders), Idioms & set phrases (meaning, in context), Natural or not, Write it naturally (rewrite a stiff text,
compare with a model, tick the key points). 🔊 reads sentences with the device's voice.
Also writes tools/grammar/de-drills-natural.json (▶ Practise on the German 💡 cards); then run python3 tools/build_grammar.py de.
Run from the repo folder:  python3 tools/natural/build.py"""
import hashlib, html, importlib, json, os, random, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
E = html.escape

SECS = [
 ('p1', 'Particles: which one fits?', 'doch, ja, mal, halt, eben, schon, wohl, denn, eigentlich, bloß, etwa, ruhig, vielleicht, auch'),
 ('p2', 'Particles: what do they add?', 'The tone a particle gives a sentence'),
 ('r1', 'Register: which one is it?', 'Formal, neutral or casual?'),
 ('r2', 'Register: say it another way', 'The same message in another register'),
 ('r3', 'Register: word ladders', 'Formal, neutral and casual words for the same thing'),
 ('i1', 'Idioms & set phrases: meaning', 'What does it mean?'),
 ('i2', 'Idioms & set phrases: in context', 'Which expression fits the situation?'),
 ('n1', 'Natural or not?', 'Correct and natural vs. translated, stiff or wrong'),
 ('n2', 'Write it naturally', 'Rewrite a stiff text, compare with a model, tick the key points'),
]
TITLE = {s[0]: s[1] for s in SECS}


def hid(*p):
    return hashlib.md5('|'.join(p).encode()).hexdigest()[:8]


def fill(s, a):
    return s.replace('＿', a)


def gap(s):
    return s.replace('＿', '[[＿＿＿]]')


def build(mod):
    L = mod.LANG; lid = L['id']; lc = L['code']; rnd = random.Random(lid)
    items = []

    def add(sec, x, *key):
        x.update(id=lid + ':' + sec + ':' + hid(*key), sec=sec)
        items.append(x)

    def mc(right, wrong, rng=rnd):
        opts = [right] + list(wrong); order = list(range(len(opts))); rng.shuffle(order)
        o = [opts[i] for i in order]
        return o, o.index(right)

    # particles
    for sit, sent, a, wr, why, card in mod.PART:
        o, ai = mc(a, wr)
        add('p1', dict(k='mc', q='**' + sit + '** Which particle fits?', ctx=gap(sent), cl=lc, opts=[{'ru': v} for v in o], a=ai, ol=lc,
                       fs=fill(sent, a), ex={'ru': why}, card=card), sent, a)
    for sent, right, wr, why in mod.PMEAN:
        o, ai = mc(right, wr)
        add('p2', dict(k='mc', q='What does the particle add?', ctx=sent, say=sent, cl=lc, opts=[{'ru': v} for v in o], a=ai, ol='en',
                       ex={'ru': why}, card='modalpartikeln'), sent)
    # register
    R = L['reglbl']; card = 'register' if lc == 'de' else ''
    for i, t in enumerate(mod.TRIP):
        k = i % 3
        add('r1', dict(k='mc', q='Which register is this?', ctx=t[k], say=t[k], cl=lc, opts=[{'ru': r} for r in R], a=k, ol='en',
                       ex={'ru': t[3] + ' · ' + ' | '.join(f'{R[j].split(" · ")[-1]}: {t[j]}' for j in range(3))}, card=card), t[k])
        for src, dst in ((0, 2), (2, 0)):
            j = (i + 7) % len(mod.TRIP)
            while mod.TRIP[j][1].endswith(',') or len(mod.TRIP[j][1].split()) < 3 or j == i: j = (j + 1) % len(mod.TRIP)  # not a greeting or letter closing
            other = mod.TRIP[j][dst]
            opts = [t[0], t[1], t[2], other]; order = list(range(4)); rnd.shuffle(order); o = [opts[j] for j in order]
            add('r2', dict(k='mc', q=f'Same message, but **{L["regs"][dst]}**' + (f' ({R[dst]})' if R[dst] != L['regs'][dst] else '') + ':', ctx=t[src], say=t[src], cl=lc,
                           opts=[{'ru': v} for v in o], a=o.index(t[dst]), ol=lc, ex={'ru': t[3]}, card=card), t[src], str(dst))
    for i, w in enumerate(mod.LADDER):
        for dst in (0, 2):
            other = mod.LADDER[(i + 5) % len(mod.LADDER)][dst]
            opts = [w[0], w[1], w[2], other]; order = list(range(4)); rnd.shuffle(order); o = [opts[j] for j in order]
            add('r3', dict(k='mc', q=f'The **{L["regs"][dst]}** word for “{w[1]}” ({w[3]}):', opts=[{'ru': v} for v in o], a=o.index(w[dst]), ol=lc,
                           ex={'ru': f'{R[0]}: {w[0]} · {R[1]}: {w[1]} · {R[2]}: {w[2]}'}, card=card), w[1], str(dst))
    # idioms
    I = mod.IDIOM
    syn = [set(g) for g in getattr(mod, 'SYN', [])]
    reply = lambda j: bool(re.search(r'(^|[—–] )＿', I[j][4]))  # short reply formulas (Passt schon., No worries.) are never distractors
    for i, (idm, mean, reg, note, ctx, ans) in enumerate(I):
        others = [j for j in range(len(I)) if j != i and not reply(j) and not any(idm in g and I[j][0] in g for g in syn)]; rnd.shuffle(others)
        o, ai = mc(mean, [I[j][1] for j in others[:3]])
        info = f'{reg}.' + (' ' + note if note else '')
        add('i1', dict(k='mc', q='What does it mean?', ctx='**' + idm + '**', say=idm, cl=lc, opts=[{'ru': v} for v in o], a=ai, ol='en',
                       fs=fill(ctx, ans), ex={'ru': info}), idm)
        rnd.shuffle(others)
        o, ai = mc(ans, [I[j][5] for j in others[:3]])
        add('i2', dict(k='mc', q='Which expression fits?', ctx=gap(ctx), cl=lc, opts=[{'ru': v} for v in o], a=ai, ol=lc,
                       fs=fill(ctx, ans), ex={'ru': f'**{idm}** = {mean} ({info})'}), idm, ctx)
    # natural or not
    for mean, nat, wr, why in mod.NAT:
        o, ai = mc(nat, wr)
        q = 'Which sounds natural?' if lc == 'en' else f'Which sounds natural? (“{mean}”)'
        add('n1', dict(k='mc', q=q, opts=[{'ru': v} for v in o], a=ai, ol=lc, fs=nat, ex={'ru': why}), nat)
    # write it naturally
    for title, stiff, model, pts in mod.PARA:
        add('n2', dict(k='expl', q=title + ' Rewrite it so it sounds natural.', ctx=stiff, cl=lc, tl=lc, say=stiff,
                       ph='Your version…', pts=[{'ru': p} for p in pts], mru=model, mfr=''), title)

    cnt = {}
    for x in items: cnt[x['sec']] = cnt.get(x['sec'], 0) + 1
    secs = [{'id': i, 't': t, 'd': d} for i, t, d in SECS if cnt.get(i)]

    # ---------- reference ----------
    nav = [('rf-reg', 'Register'), ('rf-lad', 'Word ladders'), ('rf-idi', 'Idioms'), ('rf-nat', 'Natural or not'), ('rf-chk', 'Checklist')]
    if mod.PART: nav.insert(0, ('rf-par', 'Particles'))
    ref = '<nav class="rnav">' + ' · '.join(f'<a href="#{a}">{b}</a>' for a, b in nav) + '</nav>'
    if mod.PART:
        by = {}
        for sit, sent, a, wr, why, card in mod.PART:
            by.setdefault(a.lower(), []).append((fill(sent, a), why))
        ref += '<h3 id="rf-par">Modalpartikeln</h3><div class="sc"><table><thead><tr><th>particle</th><th>what it does</th><th>examples</th></tr></thead><tbody>' + ''.join(
            f'<tr><td lang="de"><b>{E(p)}</b></td><td>{E(v[0][1])}</td><td lang="de">{"<br>".join(E(s) for s, _ in v[:3])}</td></tr>' for p, v in by.items()) + '</tbody></table></div>'
    ref += f'<h3 id="rf-reg">Register</h3><div class="sc"><table><thead><tr>{"".join(f"<th>{E(r)}</th>" for r in R)}<th>note</th></tr></thead><tbody>' + ''.join(
        f'<tr><td lang="{lc}">{E(t[0])}</td><td lang="{lc}">{E(t[1])}</td><td lang="{lc}">{E(t[2])}</td><td>{E(t[3])}</td></tr>' for t in mod.TRIP) + '</tbody></table></div>'
    ref += f'<h3 id="rf-lad">Word ladders</h3><div class="sc"><table><thead><tr>{"".join(f"<th>{E(r)}</th>" for r in R)}<th>English</th></tr></thead><tbody>' + ''.join(
        f'<tr><td lang="{lc}">{E(w[0])}</td><td lang="{lc}">{E(w[1])}</td><td lang="{lc}">{E(w[2])}</td><td>{E(w[3])}</td></tr>' for w in mod.LADDER) + '</tbody></table></div>'
    ref += f'<h3 id="rf-idi">Idioms & set phrases</h3><div class="sc"><table><thead><tr><th>expression</th><th>meaning</th><th>register</th><th>example</th></tr></thead><tbody>' + ''.join(
        f'<tr><td lang="{lc}"><b>{E(i[0])}</b></td><td>{E(i[1])}{("<br><small class=muted>" + E(i[3]) + "</small>") if i[3] else ""}</td><td>{E(i[2])}</td><td lang="{lc}">{E(fill(i[4], i[5]))}</td></tr>' for i in I) + '</tbody></table></div>'
    ref += f'<h3 id="rf-nat">Natural or not</h3><div class="sc"><table><thead><tr><th>natural</th><th>not natural</th><th>why</th></tr></thead><tbody>' + ''.join(
        f'<tr><td lang="{lc}"><b>{E(n[1])}</b></td><td lang="{lc}"><s>{E(n[2][0])}</s></td><td>{E(n[3])}</td></tr>' for n in mod.NAT) + '</tbody></table></div>'
    ref += '<h3 id="rf-chk">Checklist for natural ' + {'de': 'German', 'fr': 'French', 'en': 'English'}[lc] + '</h3><ul>' + ''.join(f'<li>{E(c)}</li>' for c in mod.CHECKLIST) + '</ul>'

    META = {'key': lid + '-v1', 'f': lid, 'src': L['title'], 'langs': False, 'ql': 'en', 'exl': 'en', 'tl': lc, 'tts': L['tts'],
            'ui': {'sections': 'Sections', 'all': 'All', 'none': 'None', 'perRound': 'Questions per round', 'start': 'Start ▶', 'review': 'Review', 'due': 'due',
                   'pickSec': 'Choose at least one section.', 'check': 'Check', 'skip': 'Skip', 'next': 'Next ▶', 'card': '💡 Explain', 'right': 'Right', 'wrong': 'Not quite',
                   'typeHere': 'Type the answer', 'roundDone': 'Round finished', 'again': 'Again ▶', 'noMist': 'No mistakes 👍', 'redo': 'Redo mistakes',
                   'stSec': 'Section', 'stSeen': 'Seen', 'stKnown': 'Learned', 'stAcc': 'Accuracy', 'stTotal': 'Answers', 'stNote': '“Learned” = right twice in a row.',
                   'buildHint': 'Tap the blocks in order', 'h1': L['h1'],
                   'taPh': 'Your version…', 'copy': '📋 Copy for correction', 'copied': '✓ Copied',
                   'copyIntro': 'Please correct my text and tell me what would sound more natural to a native speaker.', 'copyQ': 'Task: ', 'copyA': 'My version:',
                   'model': 'A natural version', 'tick': 'Tick what you changed the same way', 'assess': 'Score it', 'need': 'needed'}}
    CFG = {'meta': META, 'secs': secs, 'items': items, 'ref': ref}
    headh = open(os.path.join(ROOT, 'tools', 'zhdrills', 'head.html'), encoding='utf8').read()
    headh = headh.replace('<html lang="zh">', f'<html lang="{lc}">')
    headh = re.sub(r'<title>.*?</title>', f'<title>{E(L["title"])}</title>', headh)
    headh = headh.replace('📖 Rules', '📖 Reference')
    css = open(os.path.join(ROOT, 'tools', 'ruth', 'extra.css'), encoding='utf8').read() + open(os.path.join(HERE, 'extra.css'), encoding='utf8').read()
    headh = headh.replace('</style>', css + '</style>', 1)
    eng = open(os.path.join(ROOT, 'tools', 'ruth', 'engine.js'), encoding='utf8').read()
    out = headh + '<script>var CFG=' + json.dumps(CFG, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n</script><script>\n' + eng + '\n</script></body></html>\n'
    open(os.path.join(ROOT, 'apps', lid + '.html'), 'w', encoding='utf8').write(out)
    print(f'apps/{lid}.html:', len(items), 'tasks ·', ', '.join(f'{k} {v}' for k, v in cnt.items()), '·', len(out) // 1024, 'KB')
    return items


links = {}
for name in ('de', 'fr', 'en'):
    its = build(importlib.import_module(name))
    if name == 'de':
        for x in its:
            c = x.get('card')
            if not c: continue
            L = links.setdefault(c, [])
            if not any(l[1] == x['sec'] for l in L): L.append(['denat', x['sec'], 'Natürlich · ' + TITLE[x['sec']]])
json.dump(dict(sorted(links.items())), open(os.path.join(ROOT, 'tools', 'grammar', 'de-drills-natural.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('tools/grammar/de-drills-natural.json:', len(links), 'cards linked')
