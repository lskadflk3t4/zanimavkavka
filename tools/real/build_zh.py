"""Chinese: real-zh.json (真实语料 drills), real-zh-vocab.json and zhsent-more.json (句子 from the podcasts and audiobooks).
Run from the repo root:  python3 tools/real/build_zh.py      (needs jieba and pypinyin)"""
import json, os, random, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus
from common import write_json, cap, gloss_trim, vocab_block
import jieba
import jieba.posseg as pseg
from pypinyin import lazy_pinyin, pinyin, Style

jieba.setLogLevel(60)
jieba.initialize()
TAG = pseg.dt.word_tag_tab
random.seed(3)
recs, lines = corpus.zh_corpus()
PUN = re.compile(r'^[，。、？！：；“”‘’《》（）…—,.?!:;"\'()\s·\-]+$')
HAN = re.compile(r'[㐀-鿿]')

# ---------- dictionary: pinyin and English for every word in the listenings ----------
LEX = {}
for fn in ['listening-lex.json', 'listening2-lex.json', 'podcast-lex.json', 'story-lex.json', 'alien-lex.json', 'fog-lex.json']:
    try:
        d = corpus.load_json(fn)
    except Exception:
        continue
    for w, v in d.items():
        if w in LEX or not isinstance(v, dict) or not v.get('r'):
            continue
        rs = v['r']
        good = [r for r in rs if not re.search(r'surname|used in|variant of|old variant', r[1] or '') and not (r[0][:1].isupper())] or rs
        LEX[w] = (good[0][0], gloss_trim(good[0][1].split('; ')[0] if len(good[0][1]) > 60 else good[0][1], 60))


def py_of(w):
    if w in LEX:
        return LEX[w][0]
    return ''.join(pinyin(w, style=Style.TONE, heteronym=False)[i][0] for i in range(len(w))) if HAN.search(w) else w


def spans(l):
    """tokens with their character offsets"""
    out, p = [], 0
    t = l['t']
    for w, tm in l['tok'] or []:
        q = t.find(w, p)
        if q < 0:
            return []
        out.append((w, q, q + len(w), tm))
        p = q + len(w)
    return out


SP = [spans(l) for l in lines]


def item(li, a, b, ans, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], py=l['py'], tr=l['tr'], a=a, b=b, ans=ans)
    d.update({k: v for k, v in kw.items() if v not in (None, '', [])})
    return d


def isverb(w):
    t = TAG.get(w, '')
    return t.startswith('v') and w not in MODAL


MODAL = set('没 没有 别 不 想 要 会 能 可以 应该 愿意 打算 准备 喜欢 爱 敢 肯 得 是 有 在 让 叫 使 给 被 把 就 来 去 当 像 觉得 认为 希望 需要 必须 开始 继续 一起 好像'.split())

# ---------- 1. complements ----------
RES = {'完': ('finished, done', 'res-wan'), '好': ('done properly, ready, settled', 'res-wan'), '到': ('reaching the goal: managed to / as far as', 'res-dao'),
       '见': ('perceived: see, hear, meet', 'res-jian'), '懂': ('understood', 'result-comp'), '会': ('mastered: learned how to', 'result-comp'),
       '住': ('fixed, firmly held: remember, stop, hold on', 'res-zhu'), '掉': ('away, off, gone: lose, throw away, delete', 'result-comp'),
       '走': ('away (taken / gone away)', 'result-comp'), '错': ('wrongly: by mistake', 'result-comp'), '对': ('correctly', 'result-comp'),
       '清楚': ('clearly', 'result-comp'), '明白': ('so that it is clear: understand / explain clearly', 'result-comp'), '干净': ('clean', 'result-comp'),
       '光': ('used up, nothing left', 'result-comp'), '满': ('full', 'result-comp'), '坏': ('broken, spoiled', 'result-comp'),
       '通': ('through: get through, figure out', 'result-comp'), '成': ('into, as: turn into, succeed in', 'result-comp'), '醒': ('awake', 'result-comp'),
       '饱': ('full (after eating)', 'result-comp'), '透': ('thoroughly', 'result-comp'), '惯': ('used to', 'result-comp'), '够': ('enough', 'result-comp'),
       '死': ('to death / extremely', 'result-comp'), '倒': ('fallen over', 'result-comp'), '丢': ('lost', 'result-comp'), '着': ('reached (asleep, found): zháo', 'result-comp')}
DIR = {'上来': ('up (towards the speaker)', 'compound-dir'), '上去': ('up (away from the speaker)', 'compound-dir'), '下来': ('down (towards); also: settle, keep (记下来)', 'xialai-fig'),
       '下去': ('down (away); also: go on doing', 'compound-dir'), '进来': ('in (towards)', 'compound-dir'), '进去': ('in (away)', 'compound-dir'),
       '出来': ('out (towards); also: come up with, recognise', 'chulai-fig'), '出去': ('out (away)', 'compound-dir'), '回来': ('back (here)', 'compound-dir'),
       '回去': ('back (there)', 'compound-dir'), '过来': ('over (here); also: come round', 'guolai'), '过去': ('over (there); past', 'guolai'),
       '起来': ('up; also: start to, seem when …, put together', 'qilai-fig'), '起': ('up', 'simple-dir'), '出': ('out', 'simple-dir'), '进': ('in', 'simple-dir'),
       '回': ('back', 'simple-dir'), '上': ('up, on; reaching (考上, 爱上)', 'simple-dir'), '下': ('down; room for (放得下)', 'simple-dir'), '开': ('open, apart, away', 'simple-dir')}
COMP = dict(RES)
COMP.update(DIR)
CLIST = sorted(COMP, key=len, reverse=True)
LEXICAL = set('看来 说来 后来 本来 原来 未来 出来 起来 将来 从来 向来 近来 到来 过来 过去 回来 回去 下来 下去 上来 上去 进来 进去 出去 得到 达到 感到 受到 遭到 做到 想到 来到 以上 以下 看上 爱上 马上 早上 晚上 身上 网上 路上 加上 算上 不到 一下 一起 了解 理解'.split())
SIMPLE_OK = set('走进 跑出 拿出 带回 爬上 坐下 放下 打开 站起 想起 拿起 走出 走回 送回 寄回 搬进 住进 看上 爱上 考上 关上 穿上 戴上 停下 留下 写下 记下 躺下 脱下 拿下 离开 分开 解开 推开 拉开 走开 想开 张开 睁开 展开 说出 做出 提出 发出 付出 推出 看出 想出 找出 交出 退出 传出 举起 提起 抬起 升起 引起 说起 谈起 记起 跳进 走上 跑进 跑回 赶回 飞回 冲出 冲进 掏出 伸出 露出 递给'.split())
LEXICAL |= set('讨好 只好 正好 刚好 恰好 友好 美好 爱好 看好 叫好 还好 最好 好好 问好 要好 和好 交好 迟到 报到 周到 意见 再见 赞成 形成 完成 组成 构成 促成 达成 造成 公开 召开 展开 交通 普通 沟通 开会 聚会 约会 体会 误会 领会 面对 反对 绝对 针对 应对 提醒 习惯 足够 能够 破坏 说明 证明 表明 声明 发明 讲明'.split())
RISKY = {'会': {'学会'}, '着': {'睡着', '找着', '猜着', '碰着'}, '对': {'做对', '说对', '答对', '猜对', '写对', '算对', '选对'}, '惯': {'看惯', '听惯', '住惯', '吃惯', '用惯', '过惯', '穿惯', '走惯'}}
LEXICAL -= {'得到', '做到', '想到', '来到', '受到', '感到', '达到', '遭到', '看上', '爱上', '加上'}


def complements():
    found = []
    seen = defaultdict(set)
    for li, sp in enumerate(SP):
        for i, (w, a, b, tm) in enumerate(sp):
            if not HAN.search(w):
                continue
            hit = None
            for c in CLIST:
                if len(w) > len(c) and w.endswith(c):
                    v = w[:-len(c)]
                    simple = c in DIR and len(c) == 1
                    nxt = sp[i + 1][0] if i + 1 < len(sp) else ''
                    if (1 <= len(v) <= 2 and isverb(v) and w not in LEXICAL and not TAG.get(w, '').startswith('n')
                            and not (simple and (len(v) > 1 or nxt[:1] in ('来', '去') or w in TAG and w not in SIMPLE_OK))
                            and not (c in RES and len(c) == 1 and w in TAG and TAG[w] not in ('v',) )):
                        hit = (v, c, a + len(v), b)
                    break
            if not hit and i + 1 < len(sp) and isverb(w) and len(w) <= 2:
                n = sp[i + 1][0]
                if n in COMP and len(n) == 2 or n in RES and n not in ('会', '对', '好', '着', '光', '成', '死', '倒', '够', '走', '到'):
                    nn = sp[i + 2][0] if i + 2 < len(sp) else ''
                    if n in DIR and len(n) == 2 or n in RES:
                        hit = (w, n, sp[i + 1][1], sp[i + 1][2])
                        if nn and not (PUN.match(nn) or nn in ('了', '的', '过', '吗', '吧', '呢', '啊')) and n in RES and len(n) == 1:
                            hit = hit if n in ('完', '懂', '见', '住', '掉', '错', '清楚', '明白', '干净', '醒', '饱') else None
            if hit and hit[1] in RISKY and hit[0] + hit[1] not in RISKY[hit[1]]:
                hit = None
            if hit and hit[0] + hit[1] in LEXICAL:
                hit = None
            if hit:
                v, c, ca, cb = hit
                seen[v].add(c)
                found.append((li, v, c, ca, cb))
    out = []
    for li, v, c, ca, cb in found:
        same = [x for x in (RES if c in RES else DIR) if x != c and x not in seen[v] and (v + x) not in TAG]
        other = [x for x in (DIR if c in RES else RES) if x not in seen[v] and (v + x) not in TAG]
        random.shuffle(same)
        random.shuffle(other)
        o = same[:2] + other[:1]
        if len(o) < 3:
            continue
        mean, card = COMP[c]
        out.append(item(li, ca, cb, c, o=[c] + o, x=mean, c=card, h=v + '＿', k='res' if c in RES else 'dir'))
    return out


# ---------- 2. measure words ----------
MWS = list('个位本张条件只辆家台把支根块片双对副套层座栋所间棵朵颗粒封首篇部场顿份项门节道幅面匹头群批串句段届种类杯瓶碗盘盒包箱袋次遍趟架艘笔处名')
NUMS = re.compile(r'(这|那|哪|每|几|半|[一二两三四五六七八九十百千万]+|\d+)$')
NOT_NOUN_AFTER = set('下 点 些 样 般 边 起 切 直 定 共 致 会儿 会'.split())


def mw_cards():
    d = corpus.load_json('zh-gram.json')
    out = {}
    for s in d['s']:
        for c in s['i']:
            if c['id'].startswith('mw-') and len(c['t']) <= 2:
                out.setdefault(c['t'][0], (c['id'], c['n']))
    return out


def measure_words():
    cards = mw_cards()
    found, seen = [], defaultdict(set)
    for li, sp in enumerate(SP):
        t = lines[li]['t']
        for i, (w, a, b, tm) in enumerate(sp):
            # the measure word is the last character of a token like 一个 / 这本 / 三条, or a token of its own after a number
            cand = None
            if len(w) >= 2 and w[-1] in MWS and NUMS.search(w[:-1]):
                cand = (w[-1], b - 1)
            elif w in MWS and i > 0 and NUMS.search(sp[i - 1][0]):
                cand = (w, a)
            if not cand or i + 1 >= len(sp):
                continue
            nx = sp[i + 1][0]
            if nx in NOT_NOUN_AFTER or not TAG.get(nx, '').startswith('n') or TAG.get(nx, '') in ('nr', 'ns', 'nt'):
                continue
            mw, pos = cand
            if '第' in w or (i > 0 and sp[i - 1][0].endswith('第')):
                continue
            seen[nx].add(mw)
            found.append((li, mw, pos, nx))
    out = []
    for li, mw, pos, noun in found:
        pool = [x for x in MWS if x != mw and x != '个' and x not in seen[noun]]
        if len(pool) < 3:
            continue
        o = random.sample(pool[:40], 3)
        cid, n = cards.get(mw, ('mw-rule', ''))
        out.append(item(li, pos, pos + 1, mw, o=[mw] + o, x=n or (mw + ': measure word'), c=cid, h='＿' + noun, noun=noun))
    # 个 is everywhere: keep it to about a fifth
    ge = [x for x in out if x['ans'] == '个']
    rest = [x for x in out if x['ans'] != '个']
    random.shuffle(ge)
    return rest + ge[:max(50, len(rest) // 4)]


# ---------- 3. where does 了 go ----------
FINAL_P = set('吧 吗 呢 啊 呀 啦 嘛 哦'.split())


def le_items():
    out = []
    for li, sp in enumerate(SP):
        t = lines[li]['t']
        han = len(HAN.findall(t))
        if not 6 <= han <= 26 or not sp:
            continue
        idx = [i for i, x in enumerate(sp) if x[0] == '了']
        if len(idx) != 1 or t.count('了') != 1:
            continue
        i = idx[0]
        if i == 0 or sp[i - 1][0] in ('不', '得', '为', '除', '罢', '算', '受不', '免不', '少不') or PUN.match(sp[i - 1][0]):
            continue
        nxt = sp[i + 1][0] if i + 1 < len(sp) else ''
        kind = 'end' if (not nxt or PUN.match(nxt) or nxt in FINAL_P) else 'verb'
        if kind == 'verb' and not (TAG.get(sp[i - 1][0], '').startswith('v') or sp[i - 1][0][-1:] in COMP):
            continue
        words = [x[0] for x in sp if x is not sp[i]]
        out.append(dict(r=lines[li]['r'], s=lines[li]['s'], e=lines[li]['e'], t=t, py=lines[li]['py'], tr=lines[li]['tr'],
                        w=words, k=i, x='le-' + kind, c='le-sentence' if kind == 'end' else 'le-verb', a=sp[i][1], b=sp[i][2], ans='了'))
    return out


# ---------- 4. grammar in real speech ----------
GRAM = [  # key, name, card, regex, groups to hide (indices of capturing groups, 0 = whole match)
    ('ba', '把 sentences', 'ba-basic', r'(?<![一两几这那每\d])(把)(?![握手戏关持柄])', [1]),
    ('bei', '被 passive', 'bei', r'(被)(?!子)', [1]),
    ('bi', '比 comparisons', 'bi', r'(?<![对相好无类])(比)(?![较如赛例方喻起])', [1]),
    ('shide', '是…的 (focus on when / where / how)', 'shide', r'(是)[^，。？！是的]{1,8}(的)(?=[，。？！]|$)', [1, 2]),
    ('lian', '连…都 / 也', 'lian-dou', r'(连)[^，。？！]{1,8}?(都|也)', [1, 2]),
    ('ylyue', '越来越', 'yue-lai-yue', r'(越来越)', [1]),
    ('yueyue', '越…越', 'yue-yue', r'(越)(?!来越)[^，。？！越]{1,6}?(越)', [1, 2]),
    ('yibian', '一边…一边', 'yibian', r'(一边)[^。？！]{1,12}?(一边)', [1, 2]),
    ('suiran', '虽然…但是 / 可是', 'suiran', r'(虽然)[^。？！]{1,20}?(但是|可是|但|却)', [1, 2]),
    ('yinwei', '因为…所以', 'yinwei', r'(因为)[^。？！]{1,25}?(所以)', [1, 2]),
    ('ruguo', '如果…就', 'ruguo', r'(如果)[^。？！]{1,20}?(就)', [1, 2]),
    ('budan', '不但 / 不仅…而且 / 还', 'budan', r'(不但|不仅)[^。？！]{1,20}?(而且|还|也)', [1, 2]),
    ('zhiyao', '只要…就', 'zhiyao', r'(只要)[^。？！]{1,20}?(就)', [1, 2]),
    ('zhiyou', '只有…才', 'zhiyou-cai', r'(只有)[^。？！]{1,20}?(才)', [1, 2]),
    ('wulun', '无论 / 不管…都', 'wulun', r'(无论|不管)[^。？！]{1,20}?(都|也)', [1, 2]),
    ('chule', '除了…以外', 'chule', r'(除了)[^。？！]{1,15}?(以外|之外)', [1, 2]),
    ('yiyang', '跟 / 像…一样', 'yiyang', r'(跟|像)[^。，？！]{1,8}?(一样)', [1, 2]),
    ('jishi', '即使…也', 'jishi', r'(即使)[^。？！]{1,20}?(也)', [1, 2]),
    ('degree', 'V 得 + how (degree complement)', 'degree-comp', r'[一-鿿](得)(?=很|非常|太|特别|比较|真|挺|不错|好|快|慢|多|清楚|更)', [1]),
    ('dehua', '…的话 (if)', 'dehua', r'(的话)(?=[，,])', [1]),
    ('shenzhi', '甚至 (even)', 'shenzhi', r'(甚至)', [1]),
    ('nandao', '难道 (rhetorical question)', 'nandao', r'(难道)', [1]),
    # added with 句型 · Sentence patterns (December 2026): the everyday frames of the spoken-grammar list
    ('yijiu', '一…就 (as soon as)', 'yi-jiu', r'(?<![第这那每一两几\d])(一)(?![个些点下样起直共定般切边面方天年次口半])[^，。？！一]{1,6}?(就)', [1, 2]),
    ('youyou', '又…又 (both … and)', 'youyou', r'(又)[^，。？！又]{1,4}(又)', [1, 2]),
    ('haimei', '还没…呢 (not yet)', 'bu-mei', r'(还没)有?[^，。？！呢]{1,8}(呢)', [1, 2]),
    ('kuaile', '快 / 快要 / 就要…了 (about to)', 'yao-le', r'(?<![很越赶更飞尽愉凉痛爽畅加])(快要|就要|快)(?![乐速餐点递就])[^，。？！了快]{1,6}(了)(?=[，。？！]|$)', [1, 2]),
    ('biele', '别…了 (stop doing)', 'bie', r'(别)(?![人的])[^，。？！了]{1,6}(了)(?=[，。？！]|$)', [1, 2]),
    ('guo', 'V 过 (have ever done)', 'guo', r'[一-鿿](过)', [1]),
    ('zhe', 'V 着 (state, ongoing)', 'zhe', r'[一-鿿](着)', [1]),
    ('anota', 'A 不 A questions (去不去？)', 'anota', r'(([一-鿿])(?:不|没)\2)', [1]),
    ('potential', 'V 不了 / V 不起 / V 得了 (can / can\'t)', 'pot-liao', r'(?<!了)(?![对了来])[一-鿿](不了|得了|不起|得起)(?![解])', [1]),
    ('youdian', '有点儿 or 一点儿?', 'yidian-compare', r'(?<![一二两三四五六七八九十零百\d.])(有点儿?|一点儿?)(?![点钟半零一二三四五六七八九十百千万\d])', [1]),
    ('jiucai', '就 or 才? (sooner / later than expected)', 'jiu-cai', r'[一二两三四五六七八九十几半\d]个?(?:点钟|点多|点半|点|天|岁|年|个月|月|号|分钟|小时|星期|周)(就|才)', [1]),
    ('chadian', '差点儿 (nearly)', 'jihu', r'(差点儿?|差一点儿?)(?!的)', [1]),
]
NEWGRAM = {'guo', 'zhe'}   # checked word by word below: a real verb before 过 / 着
NOT_GUO = set('经过 通过 超过 不过 难过 度过 错过 路过 只不过 越过 穿过 胜过 过于 太过 过去 过来 过分 过年 过节 过日子'.split())
NOT_ZHE = set('着急 着凉 着火 着迷 睡着 找着 接着 跟着 随着 沿着 顺着 对着 朝着 向着 本着 为着 意味着 看着办 这么着 那么着'.split())


def grammar():
    out = {}
    for key, name, card, rx, grp in GRAM:
        R = re.compile(rx)
        its = []
        for li, l in enumerate(lines):
            t = l['t']
            if len(t) > 60:
                continue
            for mm in R.finditer(t):
                if key == 'degree':
                    tokat = next((x for x in SP[li] if x[1] <= mm.start(1) < x[2]), None)
                    if not tokat or (tokat[0] != '得' and tokat[0] not in ('变得', '显得')):
                        continue
                if key == 'potential':
                    k = next((n for n, x in enumerate(SP[li]) if x[1] <= mm.start(1) - 1 < x[2]), None)
                    if k is None:
                        continue
                    w = SP[li][k][0]
                    if not (w.endswith(mm.group(1)) and len(w) > 2) and not (isverb(w) and SP[li][k][2] == mm.start(1)):
                        continue
                elif key == 'yijiu':   # 一 + verb … 就: 一听到…就, 一买就买 (jieba may join 一听)
                    k = next((n for n, x in enumerate(SP[li]) if x[1] <= mm.start(1) < x[2]), None)
                    if k is None:
                        continue
                    w = SP[li][k][0]
                    if w == '一':
                        if k + 1 >= len(SP[li]) or not isverb(SP[li][k + 1][0]):
                            continue
                    elif not (w[0] == '一' and SP[li][k][1] == mm.start(1) and isverb(w[1:]) and w not in ('一起', '一定', '一直', '一共', '一般', '一样', '一切')):
                        continue
                elif key in NEWGRAM:
                    k = next((n for n, x in enumerate(SP[li]) if x[1] <= mm.start(1) < x[2]), None)
                    if k is None or k == 0 or SP[li][k][0] != mm.group(1):
                        continue
                    prev = SP[li][k - 1][0]
                    if not isverb(prev) or prev + mm.group(1) in (NOT_GUO if key == 'guo' else NOT_ZHE):
                        continue
                if key == 'anota' and not re.search(r'[？?]\s*$', t):
                    continue
                gs = [[mm.start(g), mm.end(g), mm.group(g), ''.join(lazy_pinyin(mm.group(g)))] for g in grp]
                d = item(li, gs[0][0], gs[0][1], gs[0][2])
                d['g'] = gs
                if key in ('youdian', 'chadian'):   # 有点 = 有点儿, 差点 = 差点儿 = 差一点
                    w = gs[0][2]
                    base = w.rstrip('儿')
                    d['acc'] = [v for v in {base, base + '儿', base.replace('差一', '差'), base.replace('差点', '差一点')} if v != w]
                its.append(d)
                break
        out[key] = dict(n=name, c=card, items=cap(its, 150))
    return out


# ---------- 5. 句子: sentences from the podcasts and audiobooks for zhsent ----------
def zhsent_more():
    LV = corpus.listen_levels()
    sets = []
    by = defaultdict(list)
    for li, l in enumerate(lines):
        by[l['r']].append(li)
    order = {'HSK 1–3': 0, 'HSK 3': 1, 'HSK 3–4': 2, 'HSK 4': 3, 'HSK 5+': 4, 'Native · intermediate': 5, 'Native · hard': 6, 'Audiobook': 3}
    for ri, r in enumerate(recs):
        if r['f'] not in ('zhpod', 'zhmy', 'zhalien', 'zhfog'):
            continue
        cand = []
        for li in by[ri]:
            l = lines[li]
            han = len(HAN.findall(l['t']))
            sp = SP[li]
            if not sp or not 7 <= han <= 22 or not re.search(r'[。？！]$', l['t']) or re.search(r'[A-Za-z0-9]', l['t']) or l['e'] - l['s'] > 9:
                continue
            cand.append(li)
        if len(cand) < 4:
            continue
        step = max(1, len(cand) // 12)
        pick = cand[::step][:12]
        items = [[lines[li]['s'], lines[li]['e'], lines[li]['t'], lines[li]['py'], lines[li]['tr'], '|'.join(x[0] for x in SP[li])] for li in pick]
        li_ = LV.get((r['f'], r['id']), {})
        sets.append([r['f'], r['id'], li_.get('t') or r['title'], li_.get('e') or '', r['lv'], items])
    sets.sort(key=lambda s: (order.get(s[4], 9), s[0], s[1]))
    write_json('zhsent-more.json', dict(v=1, sets=sets))
    print('zhsent-more sets', len(sets), 'sentences', sum(len(s[5]) for s in sets))


# ---------- 6. vocabulary ----------
def vocab():
    docs = [Counter() for _ in recs]
    ex = {}
    for li, sp in enumerate(SP):
        r = lines[li]['r']
        for w, a, b, tm in sp:
            if not HAN.search(w) or not re.fullmatch(r'[㐀-鿿]+', w) or TAG.get(w, '') in ('nr', 'nrfg', 'nrt', 'ns', 'nt', 'm') and w not in LEX:
                continue
            docs[r][w] += 1
            L = len(lines[li]['t'])
            if 8 < L < 40 and (w not in ex or L < len(lines[ex[w]]['t'])):
                ex[w] = li
    gl = {w: LEX[w][1] for w in LEX}
    return vocab_block(recs, docs, gl, ex, lines, translit=py_of)


if __name__ == '__main__':
    comp = complements()
    mw = measure_words()
    le = le_items()
    out = dict(v=1, lang='zh', recs=[[r['f'], r['id'], r['au'], r['title'], r['lv']] for r in recs],
               sec=dict(comp=dict(items=cap(comp, 1500, key=lambda x: x['ans'] if x['ans'] in ('完', '到', '好', '出来', '起来', '下来', '见', '懂') else x['k'])),
                        mw=dict(items=cap(mw, 1300, key=lambda x: x['ans'])),
                        le=dict(items=cap(le, 1500, key=lambda x: x['x']))),
               gram=grammar())
    for k, v in out['sec'].items():
        print(k, len(v['items']))
    for k, v in out['gram'].items():
        print('gram', k, len(v['items']))
    write_json('real-zh.json', out)
    write_json('real-zh-vocab.json', dict(v=1, lang='zh', recs=out['recs'], **vocab()))
    zhsent_more()
