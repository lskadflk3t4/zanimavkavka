"""Chinese: lx-zhpat.json (句型), lx-zhpart.json (助词), lx-zhprep.json (介词), lx-zhsent.json (句子 by pattern) and conn-more-zh.json (关联词).
Run from the repo root:  python3 tools/listenx/zh.py      (needs jieba and pypinyin)"""
from base import *
import jieba, jieba.posseg as pseg
from pypinyin import pinyin, Style

jieba.setLogLevel(60)
jieba.initialize()
TAG = pseg.dt.word_tag_tab
random.seed(13)
recs, lines = corpus.zh_corpus()
USED = used('zh')
HAN = re.compile(r'[㐀-鿿]')
nh = lambda t: len(HAN.findall(t))
LEX = {}
for fn in ['listening-lex.json', 'listening2-lex.json', 'podcast-lex.json', 'story-lex.json', 'alien-lex.json', 'fog-lex.json']:
    for w, v in corpus.load_json(fn).items():
        if w not in LEX and isinstance(v, dict) and v.get('r'):
            rs = [r for r in v['r'] if not re.search(r'surname|used in|variant of', r[1] or '') and not r[0][:1].isupper()] or v['r']
            LEX[w] = rs[0][0]


def py_of(w):
    if not HAN.search(w):
        return ''
    return LEX.get(w) or ''.join(x[0] for x in pinyin(w, style=Style.TONE))


def spans(l):
    out, p = [], 0
    for w, tm in l['tok'] or []:
        q = l['t'].find(w, p)
        if q < 0:
            return []
        out.append((w, q, q + len(w)))
        p = q + len(w)
    return out


OK = [i for i, l in enumerate(lines) if l['tok'] and l['tr'] and 4 <= nh(l['t']) <= 34 and not SKIP.search(l['t']) and not re.search('[A-Za-z]{3}', l['t'])]
SP = {i: spans(lines[i]) for i in OK}
OK = [i for i in OK if SP[i]]
print('lines', len(OK))
SEEN = set()


def item(li, a, b, **kw):
    l = lines[li]
    d = dict(r=l['r'], s=l['s'], e=l['e'], t=l['t'], tr=l['tr'], py=l['py'], a=a, b=b, ans=l['t'][a:b])
    d.update(kw)
    return d


def free(li, a):
    return (lines[li]['r'], lines[li]['s'], a) not in USED


def tag(w):
    return TAG.get(w, '')


NUM = re.compile(r'^[一二三四五六七八九十百千万两几半\d]+$')


def patterns():
    G = defaultdict(list)
    QW = {'谁': 'who', '什么': 'what', '哪儿': 'where', '哪里': 'where', '怎么': 'how', '为什么': 'why', '多少': 'how (many|much)', '什么时候': 'when', '哪个': 'which', '几': 'how many|what time'}
    for li in OK:
        l, sp = lines[li], SP[li]
        t, tr = l['t'], l['tr'].lower()
        W = [x[0] for x in sp]
        for i, (w, a, b) in enumerate(sp):
            pv, nx = W[i - 1] if i else '', W[i + 1] if i + 1 < len(W) else ''
            if not free(li, a):
                continue
            if w in ('的', '得', '地') and pv and HAN.search(pv):
                if w == '得':
                    if not (tag(pv).startswith(('v', 'a')) and (tag(nx).startswith(('a', 'd')) or nx in ('很', '太', '非常', '多', '好', '不', '有点', '有点儿', '特别', '这么', '那么'))) or pv in ('就', '都', '也', '还', '我', '你', '他', '要', '不'):
                        continue
                    x = '得: verb + 得 + how well / to what degree (%s得%s)' % (pv, nx)
                elif w == '地':
                    if not tag(nx).startswith(('v', 'd', 'p')) and nx not in ('把', '对', '在', '说', '问', '笑'):
                        continue
                    if not (tag(pv).startswith(('a', 'd', 'z', 'i', 'l')) or len(pv) >= 3) or pv in ('这', '那', '本', '当', '各'):
                        continue
                    x = '地: how the action is done, before the verb (%s地%s)' % (pv, nx)
                else:
                    if not tag(nx).startswith(('n', 's')) or not (tag(pv).startswith(('n', 'r', 'a', 'v'))) or len(nx) < 2:
                        continue
                    x = '的: links a description to a noun (%s的%s)' % (pv, nx)
                G['de'].append(item(li, a, b, o=opts(w, [q for q in '的得地' if q != w]), x=x, _k=w))
            if w in ('不', '没') and nx and HAN.search(nx):
                ST = ('是', '知道', '喜欢', '想', '会', '能', '可以', '应该', '要', '觉得', '认识', '愿意', '需要', '敢', '懂', '同意', '用', '在乎', '一定', '太', '够', '好', '对', '同', '像', '希望', '相信', '怕')
                if pv in ('差点', '差点儿') or i + 2 < len(W) and W[i + 2] == pv:
                    continue
                if w == '不' and (nx in ST or tag(nx) == 'a' and len(nx) > 1) and not re.search(r"didn't|haven't|hasn't|wasn't|weren't|hadn't|couldn't", tr):
                    G['bumei'].append(item(li, a, b, o=['不', '没'], x='不 + %s: general, habitual, future, or with states, modal verbs and adjectives' % nx, _k='不'))
                if w == '没' and nx != '有' and tag(nx).startswith('v') and re.search(r"didn't|haven't|hasn't|hadn't|never|yet", tr) and nx not in ('想', '想到', '能', '事', '错', '关系', '意思'):
                    G['bumei'].append(item(li, a, b, o=['没', '不'], x='没 + %s: it did not happen / has not happened' % nx, _k='没'))
            if w in ('还是', '或者') and pv and nx and i:
                if w == '还是' and t.rstrip('”"').endswith('？') and re.search(r'\bor\b', tr) and W.count('还是') == 1:
                    G['huoshi'].append(item(li, a, b, o=['还是', '或者'], x='还是: “or” in a question — choose one', _k=w))
                if w == '或者' and not t.rstrip('”"').endswith('？') and re.search(r'\bor\b', tr):
                    G['huoshi'].append(item(li, a, b, o=['或者', '还是'], x='或者: “or” in a statement', _k=w))
            if w[0] in '二两' and (w in ('二', '两') or len(w) > 1):
                if w[0] == '两' and (w == '两' and (tag(nx).startswith('q') or nx in ('个', '天', '年', '次', '种', '位', '件', '本', '杯', '张', '岁', '点', '百', '千', '万', '三')) or len(w) == 2 and w[1] in '个天年次种位件本杯张岁点百千万块条只家口人边') and w not in ('两口', '两人'):
                    G['er'].append(item(li, a, a + 1, o=['两', '二'], x='两 before a measure word, 点, 百, 千, 万: 两个, 两点, 两千', _k='两'))
            for mm in [re.search(r'二', w)]:
                if mm and (re.match(r'^第?[一二三四五六七八九]?十?二', w) and (w.startswith('第') or '十' in w or w in ('二月', '二楼', '二号', '二手')) or pv == '第' and w == '二'):
                    k = a + mm.start()
                    if free(li, k):
                        G['er'].append(item(li, k, k + 1, o=['二', '两'], x='二 in counting, in numbers (十二, 二十), dates and after 第', _k='二'))
            if w in ('了', '过', '着') and pv and tag(pv).startswith('v') and len(pv) <= 2 and pv not in ('为', '有', '除', '接', '随', '沿', '通', '经', '不'):
                if w == '过' and not re.search(r'从来|没|以前|曾经|次|听说|吗', t) and not re.search(r'\bever|never|have\b|\'ve|has\b|been|before', tr):
                    continue
                if w == '过' and (pv[-1] in '要就快会能不想该再' or pv == '要'):
                    continue
                if w == '过' and tag(nx).startswith('v') or w == '着' and not (nx and HAN.search(nx)):
                    continue
                if w == '了' and not (re.match(r'^[一二三四五六七八九十两几半很好不]', nx or '')) or w == '了' and re.search(r'没', t):
                    continue
                x = {'了': '%s了: the action is done (here with a number or an amount after it)' % pv, '过': '%s过: the experience of having done it at some time' % pv, '着': '%s着: a state or an action that goes on' % pv}[w]
                G['asp'].append(item(li, a, b, o=opts(w, [q for q in '了过着' if q != w]), x=x, _k=w))
            if w in QW and re.search(r'\b(%s)\b' % QW[w], tr) and t.rstrip('”"').endswith('？') and sum(1 for q in W if q in QW) == 1 and nx not in ('办', '了', '样'):
                if w in ('哪儿', '哪里') and nx in ('还', '有', '能', '会', '可以', '可能'):
                    continue            # 哪儿还有时间: a rhetorical question, 谁还有时间 is possible too
                same = (QALT.get(w, '') + (' 哪儿 哪里 为什么' if w == '什么' and pv in ('是', '这是', '那是') else '')).split()
                G['ask'].append(item(li, a, b, o=opts(w, [q for q in QW if q != w and q not in same], 3), x='%s: %s — the question word stays where the answer would be' % (w, QW[w].replace('(many|much)', 'many / much').replace('|', ' / ')), _k=w))
            if w in ('把', '被') and i and nx and HAN.search(nx) and (li, a) not in SEEN:
                G['babei'].append(item(li, a, b, o=opts(w, ['把' if w == '被' else '被'], 1), x={'把': '把 + object + verb + result: the subject does something to the object', '被': '被 (+ doer) + verb: the subject has it done to it'}[w], _k=w))
            if w in ('也', '都', '已经', '一直', '才', '还', '常常', '经常', '总是', '先', '再', '又') and W.count(w) == 1 and i and 4 <= len([q for q in W if HAN.search(q)]) <= 11 and t.count('，') <= 1 and not re.search(r'[“”]|[。？！].', t) and nx not in ('是', '有') or w in ('也', '都') and W.count(w) == 1 and i and 4 <= len(W) <= 11 and '，' not in t:
                if tag(nx).startswith(('v', 'd', 'a', 'p')) or nx in ('没', '不', '会', '能', '想', '要', '很'):
                    ws = [q for j, q in enumerate(W) if j != i]
                    tt = re.sub(r'\s', '', t)
                    if re.sub(r'[^\u3400-\u9fff0-9]', '', ''.join(W)) != re.sub(r'[^\u3400-\u9fff0-9]', '', tt):
                        continue
                    # punctuation that the timing list leaves out is put back on the word before it
                    full, p = [], 0
                    for j, (q, qa, qb) in enumerate(sp):
                        end = sp[j + 1][1] if j + 1 < len(sp) else len(t)
                        full.append(t[qa:end].strip())
                    ws = [q for j, q in enumerate(full) if j != i]
                    if not HAN.search(full[i]) or full[i] != w:
                        continue
                    d = item(li, a, b, w=ws, k=i, x='%s is an adverb: after the subject, before the verb (and before 不 / 没, a modal verb or 把 / 被 / 在 …)' % w, _k=w)
                    G['adv'].append(d)
    return G


# question words that could also make a good question in the same place: never a wrong option
QALT = {'怎么': '哪儿 哪里 什么时候 谁 为什么', '为什么': '怎么 什么时候 哪儿 哪里 谁 什么', '谁': '什么 哪个 哪儿 哪里 什么时候 为什么', '什么': '多少 哪个 谁 什么时候',
        '哪儿': '哪里 什么 哪个 谁 什么时候', '哪里': '哪儿 什么 哪个 谁 什么时候', '多少': '几 什么 哪个 谁 什么时候', '几': '多少 什么 哪个', '哪个': '什么 谁 多少 哪儿 哪里', '什么时候': '怎么 为什么 哪儿 哪里 谁'}


def particles():
    G = defaultdict(list)
    EX = {'吗': '吗 turns a statement into a yes / no question', '吧': '吧: a suggestion, or a guess you expect to be right', '呢': '呢: “and …?”, a softer question with a question word, or something going on', '啊': '啊 (呀, 哪): warmth, surprise or emphasis', '嘛': '嘛: it is obvious, you should know that', '啦': '啦 = 了 + 啊: a change, said with feeling'}
    for li in OK:
        l, sp = lines[li], SP[li]
        t, tr = l['t'], l['tr'].lower()
        W = [x[0] for x in sp]
        mm = re.search(r'(吗|吧|呢|啊|嘛|啦)[。？！!?…]*”?$', t)
        if mm and nh(t) <= 20 and free(li, mm.start(1)):
            w = mm.group(1)
            bad = {'啊': '啦', '啦': '啊', '嘛': '吗', '吗': '嘛'}.get(w)
            G['end'].append(item(li, mm.start(1), mm.end(1), o=opts(w, [q for q in ('吗', '吧', '呢', '啊', '嘛') if q not in (w, bad)], 3), x=EX[w], au=1, _k=w))
        for i, (w, a, b) in enumerate(sp):
            pv, nx = W[i - 1] if i else '', W[i + 1] if i + 1 < len(W) else ''
            if not free(li, a):
                continue
            if w in ('才', '只') and nx and re.search(r'\bonly\b|not until|just|\bthen\b', tr) and W.count('才') + W.count('只') == 1 and '只有' not in t and pv not in ('刚', '一', '这', '那', '两') and not NUM.match(pv or 'x'):
                if any(re.match(r'[0-9一二三四五六七八九十两几半百千好]|[^，]*分之', q) and q not in ('一定', '一起', '一直', '一样', '一切', '好像', '半夜') for q in W[i + 1:i + 6]) or w == '才' and nx in ('有', '是', '需要'):
                    continue            # 才 / 只 + 二十分钟: both are possible
                if w == '只' and not (tag(nx).startswith(('v', 'p')) or nx in ('有', '是', '能', '会', '想', '要')):
                    continue
                G['caizhi'].append(item(li, a, b, o=[w, '才' if w == '只' else '只'], x={'才': '才: only then, not until — later, harder or less than expected', '只': '只 + verb: only, nothing else'}[w], _k=w))
            if w in ('又', '再') and W.count('又') + W.count('再') == 1 and re.search(r'\bagain|another|once more|more\b', tr) and pv not in ('不', '一') and nx not in ('见', '说', '也', '加上') and not (w == '又' and nx in ('会', '要', '该', '是', '能', '可以')) and not (w == '再' and (pv in ('然后', '先') or nx in ('一个', '一', '一次', '比如', '就是', '来', '加', '重新', '继续', '重新开始'))) and not re.search('高兴|又比如|又重新|又更|既.*又|又一个|再[^，]{1,5}不过|走累了', t) and not (w == '又' and re.search('如果|要是', t)):
                G['youzai'].append(item(li, a, b, o=[w, '再' if w == '又' else '又'], x={'又': '又: again — it has already happened', '再': '再: again — still to come (future, request, condition)'}[w], _k=w))
            if w in ('就', '才') and pv and W.count('就') + W.count('才') == 1 and re.search(r'[点岁天年月分]$|分钟|小时|早|晚|上午|下午|星期|以后|时候', pv) and re.search(r'only|not until|only then' if w == '才' else r'already|as early|right away|at once|soon', tr) and not (w == '才' and pv == '以后'):
                G['jiucai'].append(item(li, a, b, o=[w, '才' if w == '就' else '就'], x={'就': '就: earlier, sooner or easier than expected', '才': '才: later, slower or harder than expected; not until'}[w], _k=w))
            if w in ('有点', '有点儿', '一点', '一点儿') and nx and HAN.search(nx or ''):
                s = '有点儿' if w.startswith('有') else '一点儿'
                if w.startswith('有') and (tag(nx).startswith(('a', 'v')) or nx in ('不', '太')) and '的' not in W[i + 1:i + 5]:
                    G['dianr'].append(item(li, a, b, o=[w, w.replace('有', '一')], x='有点儿 + adjective: a bit (too) …, not quite what you want', _k=s))
            if w in ('一点', '一点儿') and tag(pv).startswith('a') and len(pv) <= 2 and pv not in ('有',):
                G['dianr'].append(item(li, a, b, o=[w, w.replace('一', '有')], x='adjective + 一点儿: a bit more … (comparison, request)', _k='一点儿'))
            if w in ('会', '能', '可以') and tag(nx).startswith('v') and pv not in ('不', '可', '才', '就'):
                k = 'can' if re.search(r'\bcan\b|able', tr) else 'will' if re.search(r"\bwill\b|'ll\b|would", tr) else None
                if w == '会' and k == 'will':
                    G['hui'].append(item(li, a, b, o=['会', '能', '可以'], x='会: will, is likely to; also a skill you have learned', _k=w))
    return G


# ---------- prepositions ----------
CO = {'在': 'in, at', '从': 'from', '离': 'distance from', '跟': 'with', '给': 'for, to (someone)', '对': 'towards, to', '往': 'in the direction of', '向': 'towards', '为': 'for', '为了': 'in order to, for the sake of', '和': 'with, and', '比': 'compared with', '按照': 'according to', '根据': 'on the basis of', '通过': 'through, by means of', '随着': 'along with', '关于': 'about', '除了': 'apart from', '沿着': 'along', '朝': 'towards', '由': 'by (the one who does it)', '用': 'with, using', '当': 'when', '到': 'to', '自从': 'since', '替': 'on behalf of', '与': 'with'}
SAME = {'从': '自从 由 在', '离': '从 在', '跟': '和 与 对 给 向 同', '给': '跟 对 为 替 向', '对': '跟 给 向 朝 为', '往': '向 朝 到 从', '向': '往 朝 对 给 跟 从', '为': '为了 给 替 对 因为', '为了': '为 替', '和': '跟 与 对', '按照': '根据 用 为了', '根据': '按照 通过 从 为了', '通过': '根据 用 从 在 为了', '在': '从 到', '关于': '对 在 为了', '除了': '', '沿着': '往 在 朝 从', '朝': '往 向 对 从', '由': '从 被 在', '用': '按照 通过', '替': '给 为 跟 为了', '与': '和 跟 对', '随着': '在', '自从': '从 在', '比': '跟 和 与 对', '到': '在 往'}


def LALT(stem, c):
    """places where the other word is good Chinese too (树上 / 树下, 门里 / 门外)"""
    bad = {'里': '外', '外': '里'}.get(c, '')
    if re.search('床|沙发|桌|椅|树|山|路|地|架|楼|天|桥|车|街|台|脚|零|制度|船', stem) and c in '上下':
        bad += '上下'
    if re.search('海|制度|原则|历史|氛围|压力|市场|心|店|馆|电脑', stem):
        bad += '里上外' if c == '下' else '下上里' if stem == '海' else ''
        bad = bad.replace('外', '') if c == '下' else bad
    return bad


def prepositions():
    G = defaultdict(list)
    LOC = {'里': 'in, inside', '上': 'on; also in media and abstract places (网上, 世界上)', '下': 'under', '外': 'outside', '旁边': 'beside', '前': 'before, in front of', '后': 'after, behind', '中': 'in the middle of, among'}
    for li in OK:
        l, sp = lines[li], SP[li]
        t = l['t']
        W = [x[0] for x in sp]
        for i, (w, a, b) in enumerate(sp):
            nx = W[i + 1] if i + 1 < len(W) else ''
            rest = W[i + 1:i + 7]
            if w in CO and w not in ('比', '当', '到', '和') and nx and HAN.search(nx) and free(li, a):
                v = next((j for j, q in enumerate(rest) if j and (tag(q).startswith('v') or q in ('很', '近', '远', '有'))), None)
                if v is None and w not in ('为了', '除了', '关于', '随着', '根据', '通过', '按照'):
                    continue
                if w in ('在',) and (tag(nx).startswith('v') or i and tag(W[i - 1]).startswith('v')):
                    continue
                if w in ('给', '对', '用', '向', '为') and (tag(nx) in ('y', 'ul', 'a') or nx in ('了', '过', '吗', '我们' if w == '用' else '啊')):
                    continue
                if w == '对' and (i == 0 or nx in ('，', '啊')):
                    continue
                if w == '给' and not (tag(nx).startswith(('r', 'n')) and v is not None and tag(rest[v]).startswith('v')):
                    continue
                pool = [q for q in ('在', '从', '离', '跟', '给', '对', '往', '为了', '把', '被', '比') if q != w and q not in SAME.get(w, '').split()]
                key = re.sub(r'\s', '', ''.join([w] + rest[:(v or 1) + 1]))
                G['cov'].append(item(li, a, b, o=opts(w, pool, 3), x='%s: %s — %s' % (w, CO[w], key), _k=w))
            if i and w in LOC or len(w) >= 2 and w[-1] in '里上下外' and w not in ('这里', '那里', '哪里', '以上', '以下', '晚上', '早上', '马上', '一下', '等下', '剩下', '留下', '放下', '坐下', '上下', '国外', '另外', '例外', '此外', '意外', '以外', '除外', '老外', '公里', '加上', '爱上', '碰上', '遇上', '赶上', '跟上', '穿上', '关上', '看上', '追上', '算上', '遇上', '基本上', '事实上', '实际上', '接下', '私下', '乡下', '地下', '底下', '当下', '如下', '手下', '天下', '楼上', '楼下', '早晚上', '里里外外'):
                c = w if w in LOC else w[-1]
                stem = W[i - 1] if w in LOC else w[:-1]
                s0 = i - 1 if w in LOC else i
                back = W[max(0, s0 - 4):s0]
                if not ('在' in back or '到' in back or '从' in back) or not HAN.search(stem) or not (tag(stem).startswith('n') or len(stem) == 1 and w not in LOC) or tag(stem).startswith(('nr', 'ns')) or c in ('前', '后', '中', '旁边') or stem in ('环境', '条件', '情况', '日记', '书', '报纸', '会', '节目', '纸', '车'):
                    continue
                if stem in ('写', '租', '往', '之', '朝', '向', '剩', '留') or stem == '线' or stem == '手':
                    continue
                k = b - len(c)
                if not free(li, k):
                    continue
                if sum(1 for q in ('里', '上', '下', '外') if q != c and q not in LALT(stem, c)) < 2:
                    continue
                G['loc'].append(item(li, k, b, o=opts(c, [q for q in ('里', '上', '下', '外') if q != c and q not in LALT(stem, c)], 3), x='%s%s — %s: %s' % (stem, c, c, LOC[c]), _k=c))
            # where does the phrase go?
            if w in ('在', '从', '跟', '给', '对', '为', '用', '往') and i and t.count('，') == 0 and 5 <= len(W) <= 11 and not re.search(r'[“”、]', t):
                v = next((j for j, q in enumerate(rest) if j and j <= 3 and tag(q).startswith('v') and q not in ('来', '去')), None)
                if v is not None and (i + 2 + v < len(W) and W[i + 2 + v] == '的' or not tag(rest[v - 1]).startswith(('n', 'r', 's', 'f', 't')) or re.match(r'坐|走|开|看|这么|那么|这样|聊天|吃饭', rest[v - 1]) or re.search(r'[。？！].', t)):
                    continue
                if v is None or not all(HAN.search(q) and not tag(q).startswith(('v', 'd', 'u', 'p', 'c')) for q in rest[:v]):
                    continue
                if tag(W[i - 1]).startswith(('v', 'u')) and W[i - 1] not in ('想', '要', '会', '能', '可以', '应该', '得', '需要', '是'):
                    continue
                ph = t[a:sp[i + v][2]]
                full = []
                for j, (q, qa, qb) in enumerate(sp):
                    full.append(t[qa:sp[j + 1][1] if j + 1 < len(sp) else len(t)].strip())
                ws = full[:i] + full[i + v + 1:]
                if len(ws) < 3:
                    continue
                d = item(li, a, sp[i + v][2], w=ws, k=i, x='%s … : the phrase with the preposition stands before the verb' % w, _k=w)
                G['pos'].append(d)
    return G


# ---------- build the sentence ----------
def SHIDE(W):
    """是 (who / when / where / how) verb 的 — not 是红色的, 是我的"""
    if W[-1] != '的' or '是' not in W or any('些' in w and W[max(i - 1, 0)] in ('是', '都') for i, w in enumerate(W)) or len(W) < 5 or '不再' in W:
        return False
    i = len(W) - 1 - W[::-1].index('是')
    mid = W[i + 1:-1]
    return len(mid) >= 2 and tag(mid[-1]).startswith('v') and tag(mid[-1]) not in ('vn', 'vd') and len(mid[-1]) <= 2 and not mid[-1].endswith(('式', '型', '色')) and not any(w in ('很', '最', '非常', '比较', '可以', '会', '能', '不', '应该') for w in mid)


def build():
    G = defaultdict(list)
    FN = ['把', '被', '给', '在', '从', '了', '过', '着', '得', '的', '不', '没', '也', '都', '就', '还', '很', '比', '跟', '对', '是', '会']
    for li in OK:
        l, sp = lines[li], SP[li]
        t = l['t'].strip()
        W = [x[0] for x in sp if HAN.search(x[0])]
        if not 4 <= len(W) <= 10 or nh(t) > 18 or not re.search(r'[。？！]$', t) or re.search(r'[“”、；：…\dA-Za-z（）]|[。？！].', t) or t.count('，') > 1 or len(set(W)) < len(W) - 2:
            continue
        if ''.join(W) != ''.join(HAN.findall(t)) or re.match(r'^(嗯|啊|哦|对|那|然后|就是|所以|是的|好)', t):
            continue
        s = ''.join(W)
        if '把' in W:
            k = 'ba'
        elif '被' in W:
            k = 'bei'
        elif '比' in W and re.search(r'比.+', s):
            k = 'bi'
        elif SHIDE(W):
            k = 'shi'
        elif re.search(r'连.+[都也]', s):
            k = 'lian'
        elif '得' in W and tag(W[W.index('得') - 1]).startswith('v'):
            k = 'de'
        elif any(w in ('想', '要', '会', '能', '可以', '应该', '得', '必须') for w in W) and not t.endswith('？'):
            k = 'mod'
        elif any(w in ('在', '从', '跟', '给', '对', '离', '往') for w in W[1:]):
            k = 'prep'
        elif t.endswith('？'):
            k = 'q'
        elif '了' in W or '过' in W:
            k = 'le'
        elif '的' in W and '是' not in W:
            k = 'dez'
        else:
            k = 'short'
        have = set(W)
        dec = random.sample([f for f in FN if f not in have and f not in s], 2)
        G[k].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, tr=l['tr'], py=l['py'], bt=W, bp=[py_of(w) for w in W], d=dec, dp=[py_of(w) for w in dec], _k=recs[l['r']]['f']))
    return G


# ---------- connectors ----------
C2 = [('yinwei_suoyi', '因为', '所以'), ('jiran', '既然', '就'), ('suiran_danshi', '虽然', '但是|可是|但'), ('suiran_haishi', '虽然', '还是'), ('jinguan', '尽管', '还是|也'), ('jishi', '即使', '也'), ('jiusuan', '就算', '也'), ('napa', '哪怕', '也'),
      ('bushi_ershi', '不是', '而是'), ('ruguo_jiu', '如果', '就'), ('yaoshi', '要是', '就'), ('zhiyao', '只要', '就'), ('zhiyou', '只有', '才'), ('chufei', '除非', '否则|才'), ('buguan', '不管|无论', '都'), ('yi_jiu', '一', '就'), ('xian_ranhou', '先', '然后|再'),
      ('gang_jiu', '刚', '就'), ('zicong', '自从', '以后|以来'), ('budan_erqie', '不但|不仅', '而且|还|也'), ('yibian', '一边', '一边'), ('you_you', '又', '又'), ('yaome', '要么', '要么'), ('yifangmian', '一方面', '另一方面'), ('lian_dou', '连', '都|也'), ('yue_yue', '越', '越'), ('yuqi', '与其', '不如'), ('ningke', '宁可', '也不'), ('xiang_yiyang', '像', '一样'), ('deng_zai', '等', '再')]
C1 = {'由于': 'youyu', '难怪': 'nanguai', '怪不得': 'nanguai', '因此': 'yinci', '于是': 'yushi', '结果': 'jieguo', '不过': 'buguo', '却': 'que', '反而': 'fan_er', '的话': 'dehua', '否则': 'fouze', '不然': 'fouze', '要不然': 'fouze', '万一': 'wanyi', '为了': 'weile',
      '免得': 'mian_de', '以免': 'mian_de', '再说': 'zaishuo', '或者': 'huozhe', '甚至': 'shenzhi', '越来越': 'yuelaiyue', '也就是说': 'yejiushishuo', '比如': 'biru', '比如说': 'biru', '其实': 'qishi', '反正': 'fanzheng', '总之': 'zongzhi', '对了': 'duile', '而且': 'erqie', '可是': 'keshi', '但是': 'keshi', '因为': 'yinwei', '所以': 'suoyi', '以后': 'yihou', '以前': 'yiqian', '的时候': 'deshihou'}


def connectors():
    s0 = open(corpus.P('apps/zhconn.html'), encoding='utf-8').read()
    C, _ = json.JSONDecoder().raw_decode(s0[s0.index('CFG=') + 4:])
    have = {''.join(HAN.findall(i['s'])) for i in C['items']}
    out = defaultdict(list)
    for li in OK:
        l, sp = lines[li], SP[li]
        t = l['t'].strip()
        if recs[l['r']]['f'] in ('zhl', 'zhl2') and ''.join(HAN.findall(t)) in have:
            continue
        W = [x[0] for x in sp]
        if not 6 <= nh(t) <= 24 or len(W) > 17 or not re.search(r'[。？！]$', t) or re.search(r'[“”；：…（）A-Za-z]|[。？！].', t) or ''.join(HAN.findall(''.join(W))) != ''.join(HAN.findall(t)):
            continue
        hit = None
        for cid, A, B in C2:
            i = next((j for j, w in enumerate(W) if w in A.split('|')), None)
            if i is None:
                continue
            j = next((k for k in range(i + 1, len(W)) if W[k] in B.split('|')), None)
            if j is None:
                continue
            if cid == 'yi_jiu' and not tag(W[i + 1]).startswith('v') or cid in ('xian_ranhou', 'deng_zai', 'gang_jiu', 'bushi_ershi', 'xiang_yiyang') and j - i < 2 or cid == 'you_you' and j - i > 3 or cid == 'lian_dou' and j - i > 5:
                continue
            hit = (cid, {i, j})
            break
        if not hit:
            c = [(j, C1[w]) for j, w in enumerate(W) if w in C1 and not (w in ('以后', '以前') and (j == 0 or W[j - 1] in ('，', '从', '是', '只是', '到', '来到', '等', '和', '跟', '比', '像', '保有', '在', '就像', '对', '的') or not tag(W[j - 1]).startswith(('v', 'n', 'm', 'q', 't', 'i', 'u')) or j + 1 < len(W) and tag(W[j + 1]).startswith('v') and w == '以前')) and not (w == '再说' and j and W[j - 1] not in ('，', '。')) and not (w == '结果' and j and W[j - 1] not in ('，', '。'))]
            if len(c) != 1:
                continue
            hit = (c[0][1], {c[0][0]})
        cid, K = hit
        # words and punctuation, the connector in braces
        toks, p = [], 0
        for j, (w, a, b) in enumerate(sp):
            for ch in l['t'][p:a]:
                if ch.strip():
                    toks.append((ch, ''))
            if HAN.search(w) or re.search(r'\d', w):
                toks.append(('{%s}' % w if j in K else w, py_of(w)))
            else:
                toks.append((w, ''))
            p = b
        for ch in l['t'][p:]:
            if ch.strip():
                toks.append((ch, ''))
        out[cid].append(dict(r=l['r'], s=l['s'], e=l['e'], t=t, c=cid, m=' '.join(x for x, _ in toks), tp=[y for _, y in toks], tr=l['tr'], py=l['py']))
    return out


if __name__ == '__main__':
    P = patterns()
    k = lambda i: i['_k']
    write('zhpat', recs, [
        ('de', '的 · 得 · 地', 'Three words pronounced de', pick(P['de'], 150, 1, k, tid='de')),
        ('bumei', '不 or 没?', 'General or “didn’t happen”', pick(P['bumei'], 120, 2, k, tid='bumei')),
        ('asp', '了 · 过 · 着', 'Done, experienced, going on', pick(P['asp'], 130, 3, k, tid='asp')),
        ('adv', 'Where does the adverb go?', '也, 都, 已经, 一直, 才, 还 … — tap the place', pick(P['adv'], 130, 4, k, tid='adv')),
        ('ask', 'Question words', '谁, 什么, 哪儿, 怎么, 为什么 …', pick(P['ask'], 120, 5, k, tid='ask')),
        ('babei', '把 or 被?', 'Who does it, and to whom?', pick(P['babei'], 110, 6, k, tid='babei')),
        ('huoshi', '还是 or 或者?', 'Two ways to say “or”', pick(P['huoshi'], 70, 7, k, tid='huoshi')),
        ('er', '二 or 两?', 'Two ways to say “two”', pick(P['er'], 60, 8, k, tid='er'))])
    A = particles()
    write('zhpart', recs, [
        ('end', '吗 · 吧 · 呢 · 啊 · 嘛', 'Listen: how does the sentence end?', pick(A['end'], 150, 11, k, tid='end')),
        ('caizhi', '才 or 只?', 'Only then, or only this', pick(A['caizhi'], 80, 12, k, tid='caizhi')),
        ('jiucai', '就 or 才?', 'Sooner or later than expected', pick(A['jiucai'], 70, 13, k, tid='jiucai')),
        ('youzai', '又 or 再?', 'Again: already or still to come', pick(A['youzai'], 80, 14, k, tid='youzai')),
        ('dianr', '有点儿 or 一点儿?', 'A bit too … or a bit more …', pick(A['dianr'], 70, 15, k, tid='dianr'))])
    Q = prepositions()
    write('zhprep', recs, [
        ('cov', '选介词 Choose the preposition', '在, 从, 跟, 给, 对, 往, 为了 …', pick(Q['cov'], 170, 21, k, tid='cov')),
        ('pos', '放在哪儿？Where does the phrase go?', 'Tap the place for 在…, 跟…, 给…, 从…', pick(Q['pos'], 110, 22, k, tid='pos')),
        ('loc', '里 · 上 · 下 · 外', 'The word after the noun', pick(Q['loc'], 110, 23, k, tid='loc'))])
    B = build()
    f = lambda i: i['_k']
    write('zhsent', recs, [
        ('short', '短句 Short sentences', 'Simple sentences', pick(B['short'], 110, 31, f, tid='short')),
        ('q', '问句 Questions', 'Questions from the recordings', pick(B['q'], 100, 32, f, tid='q')),
        ('mod', '想 · 要 · 会 · 能 Modal verbs', 'Modal verb before the verb', pick(B['mod'], 100, 33, f, tid='mod')),
        ('prep', '在 · 从 · 跟 · 给 Prepositional phrases', 'The phrase stands before the verb', pick(B['prep'], 110, 34, f, tid='prep')),
        ('le', '了 · 过', 'Completed actions, changes, experience', pick(B['le'], 100, 35, f, tid='le')),
        ('ba', '把', '把 + object + verb + result', pick(B['ba'], 80, 36, f, tid='ba')),
        ('bei', '被', 'The passive', pick(B['bei'], 50, 37, f, tid='bei')),
        ('bi', '比', 'Comparisons', pick(B['bi'], 50, 38, f, tid='bi')),
        ('shi', '是…的', 'When, where, how, by whom it happened', pick(B['shi'], 50, 39, f, tid='shi')),
        ('de', 'V + 得', 'How well, to what degree', pick(B['de'], 60, 40, f, tid='de')),
        ('dez', '…的 + noun', 'The description before the noun', pick(B['dez'], 70, 41, f, tid='dez'))])
    C = connectors()
    out = []
    for cid, I in C.items():
        out += pick(I, 12, 51, key=lambda i: recs[i['r']]['f'], maxlen=80, tid='c:' + cid)
    print('connectors', len(out), {a: min(12, len(v)) for a, v in C.items()})
    NAME = {'zhl': '听力 1', 'zhl2': '听力 2', 'zhpod': '播客', 'zhmy': '神秘的电话', 'zhalien': '外星人在上海', 'zhfog': '雾中信'}
    json.dump([dict(c=i['c'], s=i['m'], tp=i['tp'], py=i['py'], tr=i['tr'], clip=[recs[i['r']]['au'], round(i['s'], 2), round(i['e'], 2)], srcl=NAME[recs[i['r']]['f']] + ' · ' + recs[i['r']]['id']) for i in out],
              open(os.path.join(HERE, '..', 'conn_path', 'listen-zh.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
