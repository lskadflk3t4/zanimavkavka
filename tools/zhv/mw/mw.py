#!/usr/bin/env python3
"""看图: the usual measure word beside every object word (椅子 一把). Puts mw.js with the words of measure.txt (and the measure words of
photo/words.tsv) into apps/zhv.html (between /*<zhv-mw>*/ markers) and a few small hooks (HOOKS) into the drill.
Run it after order/order.py, then auto/auto.py (the last of the 看图 scripts), tools/debild/build.py and tools/rubild/build.py: both take it out again (strip),
because German and Russian have no measure words. Safe to run again."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
PY = dict(zip('个只本张辆条件把双台棵朵头匹根串颗副顶座架块盏扇份口盒峰',
              'gè zhī běn zhāng liàng tiáo jiàn bǎ shuāng tái kē duǒ tóu pǐ gēn chuàn kē fù dǐng zuò jià kuài zhǎn shàn fèn kǒu hé fēng'.split()))
PY.update(zip('株碗粒顿杯瓶罐包袋套团片间家所栋处面段道支卷桶层部幅篇封枚笔列艘股场次阵种位节',
              'zhū wǎn lì dùn bēi píng guàn bāo dài tào tuán piàn jiān jiā suǒ dòng chù miàn duàn dào zhī juǎn tǒng céng bù fú piān fēng méi bǐ liè sōu gǔ cháng cì zhèn zhǒng wèi jié'.split()))
PY['个'] = 'ge'   # 场 is cháng here: rain, floods, fires (chǎng is for matches and films)
HOOKS = [  # (text in the drill, what it becomes): the word chips under the picture, the switch, the search prompt, the result list, the word list, the wrong answers of 量词
    ("data-i=\"'+i+'\">'+esc(h)+(epy", "data-i=\"'+i+'\">'+esc(h)+mwTag(h)+(epy"),
    ("b.innerHTML=esc(w)+(epy", "b.innerHTML=esc(w)+mwTag(w)+(epy"),
    ("> 拼音 Pinyin zu den Wörtern</label>'+", "> 拼音 Pinyin zu den Wörtern</label><label class=\"tog\"><input type=\"checkbox\" id=\"mwon\" '+(mwShown()?'checked':'')+'> 量词 Zählwörter</label>'+"),
    ("head(t,'找一找：'+(item.m?", "head(t,'<i class=\"mwf\"></i>找一找：'+(item.m?"),
    ("esc(x.h)+'</span> '+py(x.h)+' <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+\n      '<div class=\"row\"><button class=\"pri\" id=\"again\">'+(opt.nextLabel", "esc(x.h)+'</span> '+py(x.h)+mwTag(x.h)+' <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+\n      '<div class=\"row\"><button class=\"pri\" id=\"again\">'+(opt.nextLabel"),
    ("<span class=\"hz\">'+esc(w.h)+'</span><span class=\"pyl\">'+toneHTML(w.p)+'</span><span class=\"mn\">", "<span class=\"hz\">'+esc(w.h)+mwTag(w.h)+'</span><span class=\"pyl\">'+toneHTML(w.p)+'</span><span class=\"mn\">"),
    ("return m!==mw2&&(mw2==='个'||m!=='个')", "return m!==mw2&&!mwAlso(e.word,m)&&(mw2==='个'||m!=='个')"),
]


def strip(s):
    s = re.sub(r'/\*<zhv-mw>\*/.*?/\*</zhv-mw>\*/\n', '', s, flags=re.S)
    for old, new in HOOKS: s = s.replace(new, old)
    return s


def table():
    t = {}
    for n, l in enumerate(open(os.path.join(HERE, 'measure.txt'), encoding='utf-8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        m, _, ws = l.partition(':')
        for x in ws.split():
            w, _, also = x.partition('/')
            if w in t: sys.exit('measure.txt line %d: %s is there twice' % (n, w))
            t[w] = [m] + (also.split(',') if also else [])
    for l in open(os.path.join(HERE, '..', 'photo', 'words.tsv'), encoding='utf-8'):
        c = l.rstrip('\n').split('\t')
        if len(c) > 5 and l[0] != '#' and c[4] not in ('-', '位') and c[0] not in t and c[0] not in PEOPLE: t[c[0]] = [c[4]]
    return t


PEOPLE = {'孩子', '男孩儿', '女孩儿', '男人', '女人', '婴儿'}


def main():
    path = os.path.join(ROOT, 'apps', 'zhv.html'); s = strip(open(path, encoding='utf-8').read())
    t = table(); db, _ = json.JSONDecoder().raw_decode(s[s.index('var DB=') + 7:]); ex, _ = json.JSONDecoder().raw_decode(s[s.index('var EXTRA=') + 10:])
    have = {e['h'] for e in db['v']} | set(ex)
    for w in list(t):
        if w not in have: print('not a word of 看图, left out:', w); del t[w]
        elif t[w][0] not in PY: sys.exit('no pinyin for the measure word of %s: %s' % (w, t[w][0]))
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    used = {a[0] for a in t.values()}
    js = open(os.path.join(HERE, 'mw.js'), encoding='utf-8').read().strip().replace('/*@@MWX@@*/{}', j(t)).replace('/*@@MWXP@@*/{}', j({m: PY[m] for m in PY if m in used}))
    for old, new in HOOKS:
        assert s.count(old) == 1, (s.count(old), old); s = s.replace(old, new)
    assert s.count(A2) == 1
    s = s.replace(A2, '/*<zhv-mw>*/\n' + js + '\n/*</zhv-mw>*/\n' + A2)
    open(path, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html: measure words for %d object words' % len(t))


if __name__ == '__main__': main()
