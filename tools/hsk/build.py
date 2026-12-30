#!/usr/bin/env python3
"""Adds the grammar + vocabulary layer to the HSK trainer (apps/hsk.html) without touching its existing exercises.

  tools/hsk/sent_*.py      new pattern sentences, one for every HSK 3–4 word that had no sentence
  tools/hsk/extra_data.py  HSK 3–4 confusable words, word partners (collocations), measure words
  tools/hsk/gloss_fixes.py corrected English meanings in the dictionary
  tools/hsk/hx.js          the code: word / pattern / sentence progress, “just above my level”, Words in context,
                           Word partners, board decoys, 💡 Explain, missed words → 生词卡, reviews on Today

Writes into apps/hsk.html: a data block before the trainer's code (<script id="hx-pre">), a few one-line hooks
in that code, and the new code after it (<script id="hx">). Safe to run again.
Needs:  pip install pypinyin jieba        Run:  python3 tools/hsk/build.py   then raise VERSION in sw.js."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..'))
from common import read_page, const, segment, PAGE
from sentences import load_lines, parse, formula, PUNCT
import extra_data as X
from gloss_fixes import FIX
import build_grammar as BG

BG.load_zh_dicts()


def py(t):
    if not t:
        return ''
    out = BG.to_pinyin(t)[1]
    han = [c for c in t if '\u4e00' <= c <= '\u9fff']
    syl = out.split()
    if len(han) == len(syl) and '长' in han:     # 长 after 很 / 的 / 比较 … is the adjective cháng, not zhǎng
        for k, c in enumerate(han):
            if c == '长' and k and han[k - 1] in '很的太多真更最较常得么好' and syl[k] == 'zhǎng':
                syl[k] = 'cháng'
        out = ' '.join(syl)
    return out


def py_ctx(t, nxt):
    """pinyin of a tile, read with the first character of the next tile (so 不 / 一 change tone across tiles)"""
    core = t.rstrip(PUNCT)
    if not core:
        return ''
    n = nxt.lstrip(PUNCT)[:1] if nxt else ''
    if n and core[-1] in '一不':
        return ' '.join(py(core + n).split()[:-1])
    return py(core)


s = read_page()
nd, (ni, nj) = const(s, 'ND')

# ---------- 1. dictionary fixes ----------
nfix = 0
for w in nd['V']:
    if w[0] in FIX and w[2] != FIX[w[0]]:
        w[2] = FIX[w[0]]
        nfix += 1
s = s[:ni] + json.dumps(nd, ensure_ascii=False, separators=(',', ':')) + s[nj:]
V = {w[0]: w for w in nd['V']}
VI = {w[0]: i for i, w in enumerate(nd['V'])}
LV = {w[0]: w[3] for w in nd['V']}

bd, _ = const(s, 'BD')
hw, _ = const(s, 'HSKW')
cfd, _ = const(s, 'CFD')
n_old = len(bd['D'])


def words_of(text):
    return [w for w in segment(re.sub(r'[^\u4e00-\u9fff]', '', text), V) if w in V]


def level_of(ws):
    return max([LV[w] for w in ws] or [1])


# ---------- 2. new pattern sentences ----------
COL_VERB = {}
for g in X.COLLOC:
    for v, objs in g.items():
        COL_VERB.setdefault(v, []).append((g, objs))

new, hskw, tw, split = [], {}, {}, []
for f, n, line in load_lines():
    d = parse(line)
    tiles = d['tiles']
    zh = ''.join(t for t, r in tiles)
    end = '？' if d['en'].rstrip().endswith('?') else '！' if d['en'].rstrip().endswith('!') else '。'
    if zh[-1] in '。？！':
        end, zh = zh[-1], zh[:-1]
        tiles[-1][0] = tiles[-1][0].rstrip('。？！')
    tpy = [py_ctx(t, tiles[k + 1][0] if k + 1 < len(tiles) else '') for k, (t, r) in enumerate(tiles)]
    syl, han = py(zh).split(), [c for c in zh if '\u4e00' <= c <= '\u9fff']
    if len(syl) == len(han) == sum(len(x.split()) for x in tpy):   # read the tiles in the whole sentence's context
        k = 0
        for j, x in enumerate(tpy):
            n = len(x.split())
            tpy[j] = ' '.join(syl[k:k + n])
            k += n
    alt = []
    if len(tiles) > 2 and {tiles[0][1], tiles[1][1]} == {'S', 'T'} and not re.search('[' + PUNCT + ']', tiles[0][0] + tiles[1][0]):
        alt.append(tiles[1][0] + tiles[0][0] + ''.join(t for t, r in tiles[2:]))
    # a wrong verb from the same word-partner group as a trap tile (提高水平 → 增加)
    dec, dpy = [], []
    for k, (t, r) in enumerate(tiles):
        if r != 'V' or dec:
            continue
        rest = t + (tiles[k + 1][0] if k + 1 < len(tiles) else '')
        for v, groups in COL_VERB.items():
            if t.startswith(v):
                for g, objs in groups:
                    o = next((o for o in objs if rest[len(v):].lstrip('了过着').startswith(o)), None)
                    if o:
                        other = [w for w in g if w != v]
                        if other:
                            dec.append(other[0] + t[len(v):] + '|V')
                            dpy.append(py(other[0] + t[len(v):]))
                        break
            if dec:
                break
    gloss = V[d['word']][2] if d['word'] in V else ''
    note = f"{d['word']} {py(d['word'])} = {gloss}" + (' · ' + d['note'] if d['note'] else '')
    ws = words_of(zh)
    item = dict(s=d['sec'], en=d['en'], t=' '.join(f'{t}|{r}' for t, r in tiles), p=formula(tiles), n=note, end=end,
                py=dict(t=tpy, d=dpy, a=[py(zh)] + [py(a) for a in alt], w=None), lv=level_of(ws), tw=d['word'])
    if dec:
        item['d'] = ' '.join(dec)
    if alt:
        item['alt'] = alt
    i = n_old + len(new)
    new.append(item)
    tw[i] = d['word']
    if d['word'] not in zh:
        split.append(i)
    # single-word tiles: each tile cut into dictionary words
    hskw[i] = [[[w, py(w)] for w in segment(t.rstrip(PUNCT), V)] + ([[t[len(t.rstrip(PUNCT)):], '']] if t != t.rstrip(PUNCT) else []) for t, r in tiles]

# ---------- 3. which dictionary words are in each sentence ----------
sw_b = {}
for i, d in enumerate(bd['D']):
    if str(i) in hw:
        ws = [w[0] for t in hw[str(i)] for w in t if w[0] in V]
    else:
        ws = words_of(re.sub(r'\|[A-Z]', '', d['t']))
    sw_b[i] = sorted({VI[w] for w in ws})
for k, it in enumerate(new):
    sw_b[n_old + k] = sorted({VI[w] for w in words_of(re.sub(r'\|[A-Z]', '', it['t']))})

# ---------- 4. confusable words ----------
cfc, cfd_new = {}, []
for cat, (title, expl, rows) in X.CONF.items():
    cfc[cat] = [title, expl]
    for r in rows:
        sent, opts, en, note = [x.strip() for x in r.split('|')]
        a, b = sent.split('＿')
        right, wrong = [o.strip() for o in opts.split('/')]
        lv = max(LV.get(right, 4), LV.get(wrong, 4))
        cfd_new.append([cat, lv, a, b, [[right, py(right)], [wrong, py(wrong)]],
                        py(a.strip(PUNCT)), py(re.sub('[' + PUNCT + ']', '', b)), en, note])
sw_c = {}
for i, r in enumerate(cfd + cfd_new):
    sw_c[i] = sorted({VI[w] for w in words_of(r[2] + r[4][0][0] + r[3])})

# ---------- 5. word partners and measure words ----------
col = [{v: o for v, o in g.items()} for g in X.COLLOC]
mw = {}
for noun, m in X.MW.items():
    if noun in V:
        mw[noun] = m.split('/')
# what else is right and what must not stand among the wrong answers: the table of the 量词 drill (tools/zhmw/build.py), so both say the same
mwno = {}
ZM = {n[0]: n for n in json.load(open(os.path.join(HERE, '..', '..', 'zhmw-data.json'), encoding='utf-8'))['n']}
for noun, ms in mw.items():
    if noun in ZM:
        ms += [m for m in ZM[noun][3] if m not in ms and m != '个']
        mwno[noun] = ZM[noun][4]
    else: mwno[noun] = X.MW_NEVER[noun]
    left = [m for m in X.MW_POOL if m not in ms and m not in mwno[noun]]
    assert len(left) >= 3, ('too few wrong answers left', noun)
zpy = {}   # pinyin of the partner words, the pairs and 一 + measure word + noun
for g in col:
    for v, objs in g.items():
        zpy[v] = py(v)
        for o in objs:
            zpy[o] = py(o)
            zpy[v + o] = py(v + o)
for noun, ms in mw.items():
    zpy[noun] = py(noun)
    for m in ms:
        zpy['一' + m + noun] = py('一' + m + noun)
for m in X.MW_POOL + [m for ms in mw.values() for m in ms]:
    zpy[m] = py(m)

# ---------- 6. 💡 cards ----------
SEC_CARD = {1: 'wordorder', 2: 'bu-mei', 3: 'qwords', 4: 'time-place', 5: 'le-verb', 6: 'modal-pos', 7: 'comp-intro',
            8: 'ba-basic', 9: 'bi', 10: 'adverb-pos', 11: 'conn-intro', 12: 'mw-rule', 13: 'particles-intro', 14: 'greetings',
            15: 'wordorder', 16: 'wordorder', 17: 'prep-intro', 18: 'de-attr'}
P_CARD = [('把', 'ba-basic'), ('被', 'bei'), ('是…的', 'shide'), ('连', 'lian-dou'), ('比', 'bi'), ('一样', 'yiyang'),
          ('没有', 'meiyou-name'), ('越', 'yue-yue'), ('得', 'degree-comp'), ('过', 'guo'), ('着', 'zhe'), ('了', 'le-verb'),
          ('吗', 'yesno'), ('吧', 'ba-suggest'), ('呢', 'ne-other'), ('不', 'bu-mei'), ('没', 'bu-mei'), ('一…就', 'yi-jiu'),
          ('虽然', 'suiran'), ('如果', 'ruguo'), ('因为', 'yinwei'), ('只要', 'zhiyao'), ('不管', 'wulun'), ('除了', 'chule'),
          ('给', 'gei-prep'), ('从', 'cong'), ('离', 'li-cong'), ('在', 'zai-prep'), ('的', 'de-attr')]
CAT_CARD = {'bumei': 'bu-mei', 'leguo': 'guo', 'zaizhe': 'zhe-vs-zai', 'jiduo': 'ji-duoshao', 'shihou': 'shijian-shihou', 'mw': 'mw-rule',
            'de': 'de-di-de', 'zaiyou': 'you-zai-hai', 'jiucai': 'jiu-cai', 'erliang': 'er-liang', 'hui': 'hui-neng-keyi',
            'youdian': 'youdianr', 'haishi': 'haishi-huozhe', 'ma': 'ne-q', 'congli': 'li-cong', 'zenme': 'zenme', 'gang': 'gang',
            'w_yiwei': 'juede-renwei', 'w_jingyan': 'jingyan', 'w_yuanlai': 'yuanlai', 'w_bangmang': 'bangzhu',
            'w_zhidao': 'zhidao-renshi', 'w_canjia': 'canjia', 'w_chuandai': 'chuan-dai', 'w_juede': 'juede-renwei',
            'w_jianmian': 'jianmian', 'w_turan': 'adverb-pos'}
cards = {i['id'] for sec in json.load(open(os.path.join(HERE, '..', '..', 'zh-gram.json'), encoding='utf-8'))['s'] for i in sec['i']}
for k, c in list(SEC_CARD.items()) + list(CAT_CARD.items()) + P_CARD:
    assert c in cards, ('no 💡 card', c)

JS1, JS2 = open(os.path.join(HERE, 'hx.js'), encoding='utf-8').read().split('/* @@after@@')
JS2 = '/*' + JS2
HX = dict(n=n_old, d=new, hskw=hskw, tw=tw, split=split, sw=dict(b=sw_b, c=sw_c), cfc=cfc, cfd=cfd_new, col=col, colen=X.COLLOC_EN,
          mw=mw, mwno=mwno, mwpool=X.MW_POOL, zpy=zpy, scard=SEC_CARD, pcard=P_CARD, ccard=CAT_CARD,
          tabs=[['gap', '填词', 'Words in context'], ['pair', '搭配', 'Word partners']])
pre = ('<script id="hx-pre">\n/* added by tools/hsk/build.py: data for the grammar + vocabulary layer (new sentences, word index, '
       'confusable words, word partners, measure words). The code is in the script block with id hx, after the trainer\'s own code. */\n'
       'window.HX=' + json.dumps(HX, ensure_ascii=False, separators=(',', ':')) + ';\n'
       'HX.d.forEach(function(d){BD.D.push(d)});\n'
       'window.hxOk=function(){return true};window.hxNew=function(){return null};window.hxExp=function(){return null};window.hxExpC=function(){return null};'
       'window.hxOrder=function(a){return a};window.hxDecoys=function(){return []};window.hxWL=function(w){return (S.w[w]||0)>=2};'
       'window.hxWm=function(w){return S.w[w]};window.hxSpec=function(t,b){return {k:t,i:b}};'
       'window.hxPanel=function(p){p.append(document.createTextNode(\'…\'))};window.hxTask=function(sp,host,done,next){done(true);next()};\n'
       + JS1 + '\n</script>\n')

# ---------- 7. write: data before the trainer's code, hooks in it, new code after it ----------
s = re.sub(r'<script id="hx-pre">.*?</script>\n', '', s, flags=re.S)
s = re.sub(r'<script id="hx">.*?</script>\n', '', s, flags=re.S)
core = s.find('/* ================= core ================= */')
open_tag = s.rfind('<script>', 0, core)
s = s[:open_tag] + pre + s[open_tag:]

HOOKS = [
 ("D.forEach((d,i)=>{d.lv=String(DLV[i]||4)})", "D.forEach((d,i)=>{d.lv=String(DLV[i]||(BD.D[i]&&BD.D[i].lv)||4)})"),
 ("const nAt=s=>D.filter(d=>(s?d.s===s:true)&&okLv(d.lv)).length,lk=", "const nAt=s=>D.filter(d=>(s?d.s===s:true)&&okLv(d.lv)&&hxOk(d)).length,lk="),
 ("const pool=D.filter(d=>(sec?d.s===sec:true)&&okLv(d.lv)).map(d=>d.id);", "const pool=D.filter(d=>(sec?d.s===sec:true)&&okLv(d.lv)&&hxOk(d)).map(d=>d.id);"),
 ("const pool=D.filter(d=>(sec?d.s===sec:true)&&!d.w&&okLv(d.lv));", "const pool=D.filter(d=>(sec?d.s===sec:true)&&!d.w&&okLv(d.lv)&&hxOk(d));"),
 ("card.replaceChildren(meta,wrong,prompt,off,pat,w.el,legend);", "card.replaceChildren(meta,wrong,prompt,hxNew(it),off,pat,w.el,legend);"),
 ("h('span',{class:'pat'},it.p),h('span',null,it.n),\n", "h('span',{class:'pat'},it.p),h('span',null,it.n),hxExp(it),\n"),
 ("h('span',{class:'pat'},it.p),h('span',null,it.n)]},next,nextLabel});", "h('span',{class:'pat'},it.p),h('span',null,it.n),hxExp(it)]},next,nextLabel});"),
 ("h('span',{class:'enall'},it.en),h('span',{class:'pat'},it.p)]},next,nextLabel});", "h('span',{class:'enall'},it.en),h('span',{class:'pat'},it.p),hxExp(it)]},next,nextLabel});"),
 ("return [h('span',{class:'fben'},en),note?h('span',{class:'pat'},note):null,h('span',null,C[1])]},next,nextLabel});",
  "return [h('span',{class:'fben'},en),note?h('span',{class:'pat'},note):null,h('span',null,C[1]),hxExpC(cat)]},next,nextLabel});"),
 ("const pool=shuffle(DE.filter(d=>okLv(d.l)));", "const pool=hxOrder(shuffle(DE.filter(d=>okLv(d.l))),d=>d.w);"),
 ("const pool=shuffle(V.filter(v=>okLv(v.l)&&v.en[0]!=='('));", "const pool=hxOrder(shuffle(V.filter(v=>okLv(v.l)&&v.en[0]!=='(')),v=>v.w);"),
 ("const pool=shuffle(AN.filter(x=>okLv(x.l)));", "const pool=hxOrder(shuffle(AN.filter(x=>okLv(x.l))),x=>x.a);"),
 ("const bd=makeBoard({pairs:ids.map(cfg.pair),wideRight:cfg.wide,", "const bd=makeBoard({pairs:ids.map(cfg.pair),decoys:hxDecoys(cfg.mode,ids),wideRight:cfg.wide,"),
 ("Rs=shuffle(o.pairs).map(p=>item('R',p,p.R));", "Rs=shuffle(o.pairs.concat((o.decoys||[]).map((x,k)=>({id:'__d'+k,R:x})))).map(p=>item('R',p,p.R));"),
 ("const learned=V.filter(v=>(S.w[v.w]||0)>=2).length;const done", "const learned=V.filter(v=>hxWL(v.w)).length;const done"),
 ("const learned=V.filter(v=>(S.w[v.w]||0)>=2).length;const byL=LV.map(l=>{const vs=V.filter(v=>v.l===l);return [l,vs.filter(v=>(S.w[v.w]||0)>=2).length,vs.length]});",
  "const learned=V.filter(v=>hxWL(v.w)).length;const byL=LV.map(l=>{const vs=V.filter(v=>v.l===l);return [l,vs.filter(v=>hxWL(v.w)).length,vs.length]});"),
 ("'A word counts as learned after you get it right in Opposites or Word & meaning a couple of times more often than wrong.'",
  "'A word counts as learned once you have recognised it (in Word & meaning, Opposites, Words in context or Word partners) and also used it correctly in a sentence you built (Sentence builder or Listen & build).'"),
 ("return V.filter(v=>{if(!okLv(v.l))return false;const m=S.w[v.w]||0;\n      if(st.value==='new'&&S.w[v.w]!=null)return false;if(st.value==='lr'&&!(S.w[v.w]!=null&&m<2))return false;",
  "return V.filter(v=>{if(!okLv(v.l))return false;const m=hxWm(v.w)||0;\n      if(st.value==='new'&&hxWm(v.w)!=null)return false;if(st.value==='lr'&&!(hxWm(v.w)!=null&&m<2))return false;"),
 ("list.replaceChildren(...r.slice(0,lim).map(v=>{const m=S.w[v.w];", "list.replaceChildren(...r.slice(0,lim).map(v=>{const m=hxWm(v.w);"),
 ("if(t==='c'){const i=+b;return CFD[i]?{k:'c',i}:null}\n  return null;", "if(t==='c'){const i=+b;return CFD[i]?{k:'c',i}:null}\n  if(t==='g'||t==='k'||t==='q')return hxSpec(t,b);\n  return null;"),
 ("const T={b:tBuild,t:tTrans,a:tAnt,e:tDescQ,m:tMeanQ,l:tListen,c:tConf}[sp.k];", "const T={b:tBuild,t:tTrans,a:tAnt,e:tDescQ,m:tMeanQ,l:tListen,c:tConf,g:hxTask,k:hxTask,q:hxTask}[sp.k];"),
 ("({build:gBuild,conf:gConf,trans:gTrans,ant:gAnt,desc:gDesc,dict:gDict,ref:gRef,miss:gMiss,prog:gProg})[S.tab](p);",
  "({build:gBuild,conf:gConf,trans:gTrans,ant:gAnt,desc:gDesc,dict:gDict,ref:gRef,miss:gMiss,prog:gProg,gap:hxPanel,pair:hxPanel})[S.tab](p);"),
 ("  ['dict','听写','Listen & build'],['ref','说明','Explanations & dictionary'],['miss','错题','Review & mistakes'],['prog','进度','Progress']];\n",
  "  ['dict','听写','Listen & build'],['ref','说明','Explanations & dictionary'],['miss','错题','Review & mistakes'],['prog','进度','Progress']];\nTABS.splice(5,0,...HX.tabs);\n"),
 ('["📖", "Meaning"], ["🎧", "Listen"]', '["📖", "Meaning"], ["✏️", "In context"], ["🔗", "Partners"], ["🎧", "Listen"]'),
]
for a, b in HOOKS:
    if b in s:
        continue
    assert s.count(a) == 1, ('hook not found once', a[:80], s.count(a))
    s = s.replace(a, b)
# the trainer's own data: new confusables and single-word tiles join it right after it is defined
for pat, add in [(r'\nconst CFD=\[.*?\];\n', 'Object.assign(CFC,HX.cfc);HX.cfd.forEach(r=>CFD.push(r));\n'),
                 (r'\nvar HSKW=\{.*?\};\n', 'Object.assign(HSKW,HX.hskw);\n')]:
    if add not in s:
        m = re.search(pat, s)
        assert m, pat
        s = s[:m.end()] + add + s[m.end():]
js = JS2
core = s.find('/* ================= core ================= */')
end = s.find('</script>', core)
s = s[:end + len('</script>')] + '\n<script id="hx">\n' + js + '\n</script>\n' + s[end + len('</script>'):].lstrip('\n')
open(PAGE, 'w', encoding='utf-8').write(s)
print(f'apps/hsk.html: {len(new)} new sentences ({len(split)} with a split word), {len(cfd_new)} confusable sentences in {len(cfc)} pairs, '
      f'{sum(len(o) for g in col for o in g.values())} word partners in {len(col)} groups, {len(mw)} measure words, {nfix} meanings fixed, '
      f'{len(s.encode()) // 1024} KB')
