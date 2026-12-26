#!/usr/bin/env python3
"""看图: real pictures for the 16 places. Puts photo1.js / photo2.js and the picture list (photos.txt) into apps/zhv.html,
and adds the words of words.tsv (things the pictures show that the deck did not have) to the deck.
Run it last (after freeze/freeze.py), then tools/debild/build.py and tools/rubild/build.py. Safe to run again.

photos.txt – one block per picture, coordinates in a 1200 x 800 frame (left top right bottom):
  @ kitchen-01                      picture pic/zhv/kitchen-01.webp (+ pic/zhv/t/kitchen-01.webp, small), place = kitchen
  冰箱 0 195 230 745                 a thing: its Chinese word (must be a word of the deck) and its box
  锅 480 365 605 435 on:炉子 c:灰色   on: in: under: next: front: + the word of another thing of this picture; wall sky road lake grass
                                    c: its colour   n:3 three of them in the box   ! = can be seen, is never asked for
  P 妈妈 做饭 595 180 775 710 绿色    a person: who, what they do (an action of the drill, or - for none), box, colour of the top
  P 哥哥 擦 630 200 815 570 蓝色 >桌子   … and, after >, the thing they do it to (a thing of this picture): asked as 哥哥在擦什么？
  ~ 书 杯子                          also to be seen (never offered as a wrong answer)
A thing that is in the picture more than once (a bench in each of four panels, three umbrellas) gets one line per place: a tap on any
of them is right. Leaving one out makes a tap on it count as a mistake. A thing may also carry two words on the same box (空 and 杯子).
People: the name is asked for by tapping only when the picture shows who it is (ftAnon in photo1.js) – in a picture where the same
boy is 哥哥, 朋友 and 邻居 in turn, only their actions are asked.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A1 = 'var SCENEWORDS={},PICT={};'
END = '/*</zhv-frozen>*/'
RELS = ('on', 'in', 'under', 'next', 'front'); BARE = ('wall', 'sky', 'road', 'lake', 'grass')
PLACES = 'kitchen bedroom bathroom living street park farm market restaurant clothes classroom hospital bank office station airport outdoors seasons room things hotel post beach field zoopark garden library'.split()
# generated pages that show the big pictures in turn with their drawn version (photos.txt: @ house-01, @ in_fridge-01). On 身体 and the look-inside
# pages the drawn version goes as soon as the pictures show nearly all of its words (ftxFull in photo2.js)
MIX = 'body house weather in_fridge in_cupboard in_wardrobe in_suitcase in_toolbox'.split(); PLACES += MIX

# feelings a person may show (f:…): the moods of the drill (WMOOD) and those added for the real pictures (FTMOODX in photo2.js)
FEEL = set('高兴 开心 快乐 满意 兴奋 自豪 难过 悲伤 失望 沮丧 孤独 生气 愤怒 害怕 恐惧 紧张 担心 着急 困 疲惫 害羞 尴尬 惊讶 感动 饿 渴 累 无聊 冷 热 疼'.split())
def states(path):
    """states.tsv: what state a thing may be in (s:…) – Chinese, how it is said (很 X / X了 / 是 X 的), its opposite, a group of states too
    close to be offered together, German, Russian (' after the stressed vowel; a phrase is used as it is) and per-thing exceptions"""
    out = {}
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        if raw.startswith('#') or not raw.strip(): continue
        r = raw.rstrip('\n').split('\t')
        if len(r) < 6: sys.exit('states.tsv line %d: %d columns' % (ln, len(r)))
        zh, kind, anti, near, de, ru = r[:6]; by = {}
        for x in (r[6] if len(r) > 6 else '').split(';'):
            x = x.strip()
            if x: w, d, u = x.split('='); by[w] = [d, u]
        assert kind in ('很', '了', '的', '有'), 'states.tsv line %d: 很, 了, 的 or 有' % ln
        out[zh] = {'k': kind, 'a': '' if anti == '-' else anti, 'g': '' if near == '-' else near, 'de': de, 'ru': ru, 'by': by}
    return out
STATES = states(os.path.join(HERE, 'states.tsv'))
def tags(path):
    """tags.tsv: what a whole picture can be asked about (photos.txt: = 冬天 安静) – Chinese, kind (season time weather atmo),
    Chinese sentence, German answer, German sentence, Russian answer, Russian sentence"""
    out = {}
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        if raw.startswith('#') or not raw.strip(): continue
        r = raw.rstrip('\n').split('\t')
        if len(r) != 7: sys.exit('tags.tsv line %d: %d columns, not 7' % (ln, len(r)))
        assert r[1] in ('season', 'time', 'weather', 'atmo'), 'tags.tsv line %d: kind' % ln
        out[r[0]] = {'k': r[1], 'zh': r[2], 'de': r[3], 'des': r[4], 'ru': r[5].replace("'", '\u0301'), 'rus': r[6].replace("'", '\u0301')}
    return out
TAGS = tags(os.path.join(HERE, 'tags.tsv'))
def ru4(w):
    """Russian adjective in the four forms (masculine, feminine, neuter, plural); a phrase or a verb stays as it is"""
    if w.endswith('ся') and ' ' not in w: return [x + 'ся' for x in ru4(w[:-2])]   # обрушившийся → обрушившаяся …
    if ' ' in w or not re.search(r"(ый|ий|о'?й)$", w): return [w] * 4
    if w.endswith("о'й"):
        s = w[:-3]; return [w, s + "а'я", s + "о'е", s + ("и'е" if s[-1] in 'гкхжшчщ' else "ы'е")]
    s = w[:-2]; last = s.replace("'", '')[-1]
    if w.endswith('ый') or w.endswith('ой'): return [w, s + 'ая', s + 'ое', s + 'ые']
    if last in 'гкх': return [w, s + 'ая', s + 'ое', s + 'ие']
    if last in 'жшчщ': return [w, s + 'ая', s + 'ее', s + 'ие']
    return [w, s + 'яя', s + 'ее', s + 'ие']
def ftst():
    return {zh: {'k': v['k'], 'a': v['a'], 'g': v['g'], 'de': v['de'], 'ru': ru4(v['ru']), 'by': {n: [d, ru4(u)] for n, (d, u) in v['by'].items()}} for zh, v in STATES.items()}
def parse(path):
    out = {p: [] for p in PLACES}; cur = None; names = set()
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        l = raw.split('#')[0].strip()
        if not l: continue
        a = l.split()
        try:
            if a[0] == '@':
                name = a[1]; place = name.rsplit('-', 1)[0]
                assert place in out and name not in names, 'bad or repeated picture name'
                names.add(name); cur = {'f': name, 't': [], 'p': [], 's': []}; out[place].append(cur)
            elif a[0] == '~': cur['s'] += a[1:]
            elif a[0] == '=':
                for x in a[1:]:
                    if x.startswith('loc:'): cur['loc'] = x[4:]
                    else: assert x in TAGS, 'unknown picture tag ' + x + ' (add it to tags.tsv)'; cur.setdefault('g', []).append(x)
            elif a[0] == 'P':
                b = [int(x) for x in a[3:7]]; assert b[0] < b[2] <= 1200 and b[1] < b[3] <= 800 and min(b) >= 0
                assert a[1] not in [p[0] for p in cur['p']], 'same person twice'
                ex = a[7:]; ob = [x[1:] for x in ex if x.startswith('>')]; fe = [x[2:] for x in ex if x.startswith('f:')]
                top = [x for x in ex if not x.startswith('>') and not x.startswith('f:')]
                assert len(ob) <= 1 and len(top) <= 1 and len(fe) <= 1
                if fe: assert fe[0] in FEEL, 'unknown feeling ' + fe[0]
                q = [a[1], '' if a[2] == '-' else a[2]] + b
                if top or ob or fe: q.append(top[0] if top else '')
                if ob or fe: q.append(ob[0] if ob else '')
                if fe: q.append(fe[0])
                cur['p'].append(q)
            else:
                b = [int(x) for x in a[1:5]]; assert b[0] < b[2] <= 1200 and b[1] < b[3] <= 800 and min(b) >= 0
                o = {}
                for x in a[5:]:
                    if x == '!': o['x'] = 1
                    elif x in BARE: o['r'] = x
                    elif x.startswith('c:'): o['c'] = x[2:]
                    elif x.startswith('n:'): o['n'] = int(x[2:]); assert 2 <= o['n'] <= 6
                    elif x.startswith('s:'):
                        o['s'] = x[2:].split(',')
                        for y in o['s']: assert y in STATES, 'unknown state ' + y + ' (add it to states.tsv)'
                    else:
                        k, w = x.split(':'); assert k in RELS; o['r'] = k; o['o'] = w
                cur['t'].append([a[0]] + b + ([o] if o else []))
        except Exception as e:
            sys.exit('photos.txt line %d: %s  (%s)' % (ln, raw.strip(), e))
    for p, L in out.items():
        for ph in L:
            ws = [t[0] for t in ph['t']]
            for t in ph['t']:
                o = t[5] if len(t) > 5 else {}
                if 'o' in o and o['o'] not in ws: sys.exit('%s: %s refers to %s, which is not in the picture' % (ph['f'], t[0], o['o']))
            for q in ph['p']:
                if len(q) > 7 and q[7] and q[7] not in ws: sys.exit('%s: %s %s >%s: that thing is not in the picture' % (ph['f'], q[0], q[1], q[7]))
            for ext in ('', 't/'):
                f = os.path.join(ROOT, 'pic', 'zhv', ext + ph['f'] + '.webp')
                if not os.path.exists(f): sys.exit('missing picture file ' + f)
    return {p: L for p, L in out.items() if L}

UNCOUNT = set('面粉 油 盐 胡椒 洗衣液 木头 玻璃 金属 布 汤 肉 米饭 糖 垃圾 快餐 外卖 薯片 薯条 海 沙滩 颜色'.split())   # have a measure word in words.tsv, but are not counted (三个油)

def words(path):
    """words.tsv → deck entries (marked src:'pic') and measure words of the countable ones"""
    out, mw = [], {}
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        if raw.startswith('#') or not raw.strip(): continue
        r = raw.rstrip('\n').split('\t')
        if len(r) != 14: sys.exit('words.tsv line %d: %d columns, not 14' % (ln, len(r)))
        h, py, cat, lv, m, de = r[:6]
        out.append({'h': h, 'p': py, 'm': de, 'c': cat, 'l': 'de', 'L': int(lv.lstrip('≈')), 'Le': 1 if lv.startswith('≈') else 0,
                    'x': [[r[7], r[8], r[9]]], 'src': 'pic'})
        if m != '-' and h not in UNCOUNT: mw[h] = m
    return out, mw

def deck(s, new):
    """put the new words into var DB (again: the entries of an earlier run are taken out first)"""
    i = s.index('var DB=') + 7; db, end = json.JSONDecoder().raw_decode(s[i:])
    db['v'] = [e for e in db['v'] if e.get('src') != 'pic']; have = {e['h'] for e in db['v']}; n = max(e['i'] for e in db['v'] if e.get('src') not in ('pic', 'func'))   # numbers stay the same from run to run
    cats = set(db['cats']); add = 0
    for e in new:
        assert e['c'] in cats, 'words.tsv: unknown category ' + e['c']
        if e['h'] in have: print('words.tsv: already in the deck, left out:', e['h']); continue
        n += 1; add += 1; db['v'].append(dict(e, i=n))
    return s[:i] + json.dumps(db, ensure_ascii=False, separators=(',', ':')) + s[i + end:], add

def block(tag, body): return '/*<%s>*/\n%s\n/*</%s>*/\n' % (tag, body, tag)
def strip(s, tag): return re.sub(r'/\*<%s>\*/.*?/\*</%s>\*/\n' % (tag, tag), '', s, flags=re.S)

def main():
    fz = os.path.join(HERE, '..', 'freeze', 'frozen.txt')
    gen = {l.split()[0] for l in open(fz, encoding='utf-8') if l.strip() and not l.startswith('#')} if os.path.exists(fz) else set()
    if gen & (set(PLACES) - set(MIX)): sys.exit('photo.py: %s is the name of a generated place; give the picture place another id' % ', '.join(sorted(gen & (set(PLACES) - set(MIX)))))
    data = parse(os.path.join(HERE, 'photos.txt'))
    n = sum(len(v) for v in data.values()); things = sum(len(p['t']) for v in data.values() for p in v); ppl = sum(len(p['p']) for v in data.values() for p in v)
    size = sum(os.path.getsize(os.path.join(ROOT, 'pic', 'zhv', sub, f)) for sub in ('', 't', 'c') for f in os.listdir(os.path.join(ROOT, 'pic', 'zhv', sub)) if f.endswith('.webp'))
    j = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read().strip()
    path = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(path, encoding='utf-8').read()
    new, mw = words(os.path.join(HERE, 'words.tsv')); s, added = deck(s, new)
    s = strip(strip(s, 'zhv-photo1'), 'zhv-photo2')
    assert s.count(A1) == 1 and s.count(END) == 1
    s = s.replace(A1, block('zhv-photo1', rd('photo1.js').replace('/*@@FTD@@*/{}', j).replace('/*@@FTMW@@*/{}', json.dumps(mw, ensure_ascii=False, separators=(',', ':'))).replace('/*@@FTST@@*/{}', json.dumps(ftst(), ensure_ascii=False, separators=(',', ':'))).replace('/*@@FTTAG@@*/{}', json.dumps(TAGS, ensure_ascii=False, separators=(',', ':')))) + A1)
    s = s.replace(END, END + '\n' + block('zhv-photo2', rd('photo2.js')).rstrip('\n'))
    mb = str(round(size / 1048576))
    PATCH = [  # (old, new) – small adjustments elsewhere in the app; each is applied once and recognised when already there
        ("if(!sc.static&&sc.id!=='faces')COLORKEYS.forEach(add)", "if(!sc.static&&!sc.nocol&&sc.id!=='faces')COLORKEYS.forEach(add)"),
        ('aria-hidden="true">\'+renderScene(inst)+\'</svg><span class="sn">', 'aria-hidden="true">\'+ftThumb(inst)+\'</svg><span class="sn">'),
        ("if(np&&!$('#wbandS',v)&&!sc.static){np.insertAdjacentHTML", "if(np&&!$('#wbandS',v)&&!sc.static&&!sc.ft){np.insertAdjacentHTML"),
        ("(modes&&!c.inst.scene.static||modes&&c.inst.scene.inside?'<div class=\"wband\">", "(modes&&!c.inst.scene.static&&!c.inst.scene.ft||modes&&c.inst.scene.inside?'<div class=\"wband\">"),
        ("(e.rel?e.word+e.rel+'。':'这是'+e.word+'。')))):'';", "(e.rel?e.word+e.rel+'。':(e.ftq?e.word+'。':'这是'+e.word+'。'))))):'';"),
        ("e.role+'在'+inst.scene.place+e.actW+'。'", "e.role+'在'+(inst.scene.at||inst.scene.place)+e.actW+'。'"),
        ("if(t==='describe'){var place=c.inst.scene.place,parts=", "if(t==='describe'){var place=c.inst.scene.at||c.inst.scene.place,parts="),
        ("'where','doing','mood','tf','count','build','pos',", "'where','doing','obj','mood','tf','count','build','pos',"),
        ("if(t==='doing'||t==='who'||t==='describe'){take(t,ppl);continue}", "if(t==='obj'){var po=ppl.filter(function(e){return e.objW&&WORDS[e.objW]&&!used['o:'+e.word]});if(po.length){var eo=po[Math.floor(Math.random()*po.length)];used['o:'+eo.word]=1;q.push({type:'obj',e:eo})}continue}\n    if(t!=='obj'&&(t==='doing'||t==='who'||t==='describe')){take(t,ppl);continue}"),
        ("var TYPES={see:'Was siehst du?',", "var TYPES={obj:'Was genau?',see:'Was siehst du?',"),
        ("var all=Object.keys(WMOOD).filter(function(w){return WORDS[w]});", "var all=Object.keys(WMOOD).filter(function(w){return WORDS[w]&&!WMOOD[w][3]});"),   # moods of the real pictures only
        ("    if(t==='doing'){var acts=uniqWords(Object.keys(ACTS)", "    if(t==='obj')return ftObjQ(e,c,panel,pic,{head:head,opts:opts,bindOpts:bindOpts,rec:rec,fb:fb,hz:hz});\n    if(t==='doing'&&e){var acts=uniqWords(Object.keys(ACTS)"),
        ('<b>Üben</b>. Jedes Bild wird neu erzeugt. Neue Wörter', '<b>Üben</b>. Mit 🔄 kommt ein anderes Bild. Neue Wörter'),
        ("änderbar).</p><div class=\"grid\">'+SCENES.map(", "änderbar).</p><p class=\"ftoff\"><button type=\"button\" class=\"ghost\" id=\"ftsave\">⬇ Bilder offline speichern (@@MB@@ MB)</button></p>'+ftGoal()+'<div class=\"grid\">'+SCENES.map("),
        ("var cand=c.inst.els.filter(function(e){return e.uniq&&!e.nohs&&WORDS[e.word]&&e.box});var pickd=", "var cand=c.inst.els.filter(function(e){return e.uniq&&!e.nohs&&!e.anon&&WORDS[e.word]&&e.box});var pickd="),   # Zuordnen: no person whose name the picture does not show (ftAnon)
        ("v.innerHTML='<div class=\"tot\"><div><b>'+ks.length+'</b><span>Wörter gelernt</span>", "v.innerHTML=ftGoal()+'<div class=\"tot\"><div><b>'+ks.length+'</b><span>Wörter gelernt</span>"),
    ]
    s = re.sub(r"(MB\)</button></p>)(<div class=\"grid\">'\+SCENES\.map\()", r"\1'+ftGoal()+'\2", s)   # apps built before the goal bar
    for old, new in PATCH:
        new = new.replace('@@MB@@', mb)
        if old in s: assert s.count(old) == 1, old; s = s.replace(old, new)
        else:
            pat = re.escape(new).replace(re.escape(mb + ' MB'), r'\d+ MB')
            m = re.search(pat, s); assert m, 'not found: ' + old
            s = s[:m.start()] + new + s[m.end():]
    open(path, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html: %d pictures in %d places · %d things · %d people · %d MB of pictures · %d words added to the deck' % (n, len(data), things, ppl, round(size / 1048576), added))
if __name__ == '__main__':
    main()
