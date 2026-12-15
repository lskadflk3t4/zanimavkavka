"""Pinyin for example sentences: words grouped (jieba), dictionary readings (pypinyin),
neutral tones, tone changes of 一 and 不 marked as in learner textbooks, proper nouns capitalised."""
import re, unicodedata
import jieba
from pypinyin import pinyin, Style, load_phrases_dict
jieba.setLogLevel(60)
# readings pypinyin gets wrong in these sentences (word → pinyin per character)
PHRASES = {
    '长得': [['zhǎng'], ['de']], '长长': [['cháng'], ['cháng']], '着急': [['zháo'], ['jí']], '睡不着': [['shuì'], ['bu'], ['zháo']],
    '睡觉': [['shuì'], ['jiào']], '觉得': [['jué'], ['de']], '为了': [['wèi'], ['le']], '好吃': [['hǎo'], ['chī']], '好喝': [['hǎo'], ['hē']], '好看': [['hǎo'], ['kàn']], '好听': [['hǎo'], ['tīng']], '好玩': [['hǎo'], ['wán']],
    '头发': [['tóu'], ['fa']], '东西': [['dōng'], ['xi']], '时候': [['shí'], ['hou']], '朋友': [['péng'], ['you']], '行李': [['xíng'], ['li']],
    '行李箱': [['xíng'], ['li'], ['xiāng']], '地方': [['dì'], ['fang']], '什么': [['shén'], ['me']], '怎么': [['zěn'], ['me']], '这么': [['zhè'], ['me']],
    '那么': [['nà'], ['me']], '多么': [['duō'], ['me']], '为什么': [['wèi'], ['shén'], ['me']], '嘴巴': [['zuǐ'], ['ba']], '妈妈': [['mā'], ['ma']],
    '爸爸': [['bà'], ['ba']], '奶奶': [['nǎi'], ['nai']], '爷爷': [['yé'], ['ye']], '哥哥': [['gē'], ['ge']], '姐姐': [['jiě'], ['jie']],
    '弟弟': [['dì'], ['di']], '妹妹': [['mèi'], ['mei']], '叔叔': [['shū'], ['shu']], '儿子': [['ér'], ['zi']], '女儿': [['nǚ'], ['ér']],
    '穿着': [['chuān'], ['zhe']], '带着': [['dài'], ['zhe']], '看着': [['kàn'], ['zhe']], '骑着': [['qí'], ['zhe']], '开着': [['kāi'], ['zhe']],
    '还书': [['huán'], ['shū']], '还钱': [['huán'], ['qián']], '了解': [['liǎo'], ['jiě']], '便宜': [['pián'], ['yi']],
    '漂亮': [['piào'], ['liang']], '明白': [['míng'], ['bai']], '休息': [['xiū'], ['xi']], '喜欢': [['xǐ'], ['huan']], '衣服': [['yī'], ['fu']],
    '先生': [['xiān'], ['sheng']], '客气': [['kè'], ['qi']], '认识': [['rèn'], ['shi']], '告诉': [['gào'], ['su']], '事情': [['shì'], ['qing']],
    '时间': [['shí'], ['jiān']], '知道': [['zhī'], ['dao']], '意思': [['yì'], ['si']], '聪明': [['cōng'], ['ming']], '舒服': [['shū'], ['fu']],
    '暖和': [['nuǎn'], ['huo']], '学生': [['xué'], ['sheng']], '医生': [['yī'], ['shēng']], '耳朵': [['ěr'], ['duo']], '眼睛': [['yǎn'], ['jing']],
    '鼻子': [['bí'], ['zi']], '这里': [['zhè'], ['lǐ']], '那里': [['nà'], ['lǐ']], '哪里': [['nǎ'], ['lǐ']], '都是': [['dōu'], ['shì']],
    '种出': [['zhòng'], ['chū']], '种花': [['zhòng'], ['huā']], '种树': [['zhòng'], ['shù']], '得到': [['dé'], ['dào']],
    '晚上': [['wǎn'], ['shang']], '早上': [['zǎo'], ['shang']], '上班': [['shàng'], ['bān']], '身上': [['shēn'], ['shang']], '天上': [['tiān'], ['shàng']],
    '床上': [['chuáng'], ['shang']], '桌子上': [['zhuō'], ['zi'], ['shang']], '街上': [['jiē'], ['shang']], '路上': [['lù'], ['shang']],
    '关上': [['guān'], ['shang']], '照顾': [['zhào'], ['gù']], '答应': [['dā'], ['ying']], '一会儿': [['yí'], ['huìr']], '一点儿': [['yì'], ['diǎnr']],
    '长颈鹿': [['cháng'], ['jǐng'], ['lù']], '长裙': [['cháng'], ['qún']], '长裤': [['cháng'], ['kù']], '长发': [['cháng'], ['fà']],
    '长椅': [['cháng'], ['yǐ']], '长袖': [['cháng'], ['xiù']], '长途': [['cháng'], ['tú']], '不了': [['bu'], ['liǎo']], '妻子': [['qī'], ['zi']],
    '电子': [['diàn'], ['zǐ']], '衣服': [['yī'], ['fu']],
    '哪儿': [['nǎr']], '这儿': [['zhèr']], '那儿': [['nàr']], '玩儿': [['wánr']], '鸟儿': [['niǎor']],
}
load_phrases_dict(PHRASES)
for w in PHRASES:
    if w != '还给': jieba.add_word(w, 2000)
for w in ['一会儿', '一点儿', '睡不着', '行李箱']: jieba.add_word(w, 5000)
PROPER = {'中国', '北京', '上海', '广州', '西安', '德国', '美国', '英国', '法国', '日本', '中文', '汉语', '德语', '英语', '法语', '长城', '长江', '黄河', '香港', '台湾', '欧洲', '亚洲', '春节', '天安门', '小明', '小王', '小李', '大卫', '马克', '安娜'}
PUNCT = {'，': ',', '。': '.', '？': '?', '！': '!', '：': ':', '；': ';', '、': ',', '“': '"', '”': '"', '（': '(', '）': ')', '…': '…', '—': '—', '《': '«', '》': '»'}
VOW = 'aoeiuü'
def tone_of(s):
    for c in unicodedata.normalize('NFD', s):
        if c == '̄': return 1
        if c == '́': return 2
        if c == '̌': return 3
        if c == '̀': return 4
    return 5
def set_tone(syl, t):
    base = ''.join(c for c in unicodedata.normalize('NFD', syl) if unicodedata.category(c) != 'Mn')
    base = unicodedata.normalize('NFC', base.replace('ü', 'ü'))
    if t == 5: return base
    mark = {1: '̄', 2: '́', 3: '̌', 4: '̀'}[t]
    low = base
    for v in ('a', 'e', 'ou'):
        i = low.find(v)
        if i >= 0: return unicodedata.normalize('NFC', base[:i + 1] + mark + base[i + 1:])
    idx = max(low.rfind(v) for v in 'iouü')
    return unicodedata.normalize('NFC', base[:idx + 1] + mark + base[idx + 1:])
NUMS = set('〇零一二三四五六七八九十百千万两')
KEEP = set()   # filled by datafix with the deck's headwords
FUNC_END = set('了的着过吗呢吧得地啊呀')
ADV_START = set('很真太最更都也还就才又再')
NUMW = set('一二三四五六七八九十两几每这那哪')
def _split(t):
    if len(t) >= 4 and (t in KEEP or t in PHRASES) and t not in PHRASES:
        parts, i = [], 0
        while i < len(t):
            for L in (3, 2, 1):
                w = t[i:i + L]
                if L == 1 or jieba.dt.FREQ.get(w, 0) > (0 if L == 2 else 3000): parts.append(w); i += L; break
        if all(len(x) > 1 for x in parts): return parts
    if len(t) < 2 or t in KEEP or t in PHRASES: return [t]
    if len(t) == 2 and t[1] == '在' and t[0] not in '现正实存所': return [t[0], '在']
    if re.search(r'[A-Za-z0-9]', t):
        return [x for part in re.findall(r'[A-Za-z0-9]+|[^A-Za-z0-9]+', t) for x in (_split(part) if re.search(r'[\u4e00-\u9fff]', part) else [part])]
    if len(t) == 3 and not jieba.dt.FREQ.get(t, 0) > 3000:
        def sc(w): return 10**9 if (w in KEEP or w in PHRASES) else jieba.dt.FREQ.get(w, 0)
        a, b = [t[0], t[1:]], [t[:2], t[2]]
        best = a if sc(t[1:]) >= sc(t[:2]) else b
        return [x for r in best for x in (_split(r) if len(r) > 1 else [r])]
    if len(t) >= 4:
        res, i = [], 0
        while i < len(t):
            for L in (3, 2, 1):
                w = t[i:i + L]
                if L == 1 or (w in KEEP or w in PHRASES or jieba.dt.FREQ.get(w, 0) > (0 if L == 2 else 3000)):
                    res.append(w); i += L; break
        return [x for r in res for x in (_split(r) if r != t else [r])]
    if t == '有没有': return ['有', '没有']
    if t == '还给': return ['还', '给']
    if len(t) == 2 and t[1] == '长' and t[0] in '好多很太最真': return [t[0], '长']
    if t[0] in '一二三四五六七八九两几每' and t not in KEEP and t not in ('一起', '一定', '一样', '一直', '一下', '一些', '一边', '一共', '一般', '一切', '一点儿', '一会儿', '一半', '一点', '一块儿', '一路', '一致', '一生', '每天', '每年', '几乎') and not re.fullmatch(r'[一二三四五六七八九十百千万两零]+', t): return [t[0]] + _split(t[1:])
    if len(t) == 2 and t[0] in '这那哪' and t[1] in '本张件条只次位口块双杯瓶辆家所棵座套种根把份台部首' : return [t[0], t[1]]
    if len(t) == 2 and t[0] in '我你他她它' and t[1] != '们' and t not in KEEP: return [t[0], t[1]]
    if t[0] in ADV_START and t not in ('还是', '就是', '最后', '最近', '更加', '太阳', '太太', '真正', '真的', '才能', '又是', '再见', '都市', '也许', '很多'): return [t[0], t[1]]
    if t[-1] in FUNC_END and jieba.dt.FREQ.get(t[0]) and t not in ('为了', '除了', '觉得', '记得', '可是', '目的', '别的', '真的', '着急', '得到', '一些'): return [t[0], t[-1]]
    return [t]
def _build(zh):
    words = [w for t in jieba.cut(zh, HMM=False) for w in _split(t)]
    i = 0
    while i < len(words) - 1:
        if words[i] == '不' and words[i + 1] == '了' and i > 0: words[i:i + 2] = ['不了']
        elif words[i] == '为' and words[i + 1] == '了': words[i:i + 2] = ['为了']
        elif words[i] == '的话' and i > 0 and words[i - 1][-1:] in '说讲听写': words[i:i + 1] = ['的', '话']
        i += 1
    out = []  # list of (word, [syllables])
    for w in words:
        if w in PUNCT or not re.search(r'[一-鿿]', w):
            out.append((w, None)); continue
        syl = [p[0] for p in pinyin(w, style=Style.TONE, heteronym=False, errors=lambda x: [c for c in x], neutral_tone_with_five=False)]
        if w in PHRASES: syl = [p[0] for p in PHRASES[w]]
        prev = out[-1][0] if out else ''
        if len(w) >= 3 and w.endswith('不了') and len(syl) == len(w): syl[-2:] = ['bu', 'liǎo']
        if w == '个' and prev and prev[-1] in NUMW: syl = ['ge']
        if w == '只' and prev and prev[-1] in NUMW: syl = ['zhī']
        if w == '还' and zh[zh.find('还') + 1:zh.find('还') + 2] == '给': syl = ['huán']
        if w == '长' and not (out and out[-1][0] in ('成',)): syl = ['cháng']
        if w == '长' and zh[zh.find('长') + 1:zh.find('长') + 2] in ('得', '大', '高', '出'): syl = ['zhǎng']
        if w == '得' and prev and re.search(r'[\u4e00-\u9fff]$', prev) and prev not in ('我', '你', '他', '她', '我们', '你们', '他们', '就', '还', '也', '都', '不'): syl = ['de']
        if w == '觉' and any(x[0] in ('睡', '着', '睡不着', '睡着') for x in out[-3:]): syl = ['jiào']
        if w == '地' and prev and (len(prev) >= 2 or prev[-1] in '慢快好高轻静细') and prev not in ('在', '到', '了'): syl = ['de']
        if w == '得' and prev in ('我', '你', '他', '她', '我们', '你们', '他们', '她们', '咱们'): syl = ['děi']
        for i, c in enumerate(w):
            if c == '个' and i and w[i - 1] in NUMW and len(syl) == len(w): syl[i] = 'ge'
        out.append((w, syl))
    # flat char list for sandhi
    flat = []
    for wi, (w, syl) in enumerate(out):
        if syl is None: continue
        chars = [c for c in w if re.match(r'[一-鿿]', c)]
        if len(chars) != len(syl) or len(w) != len(syl):  # e.g. 儿化 merged, Latin letters
            continue
        for ci, c in enumerate(chars): flat.append([wi, ci, c])
    for k, (wi, ci, c) in enumerate(flat):
        if c not in '一不': continue
        nxt = flat[k + 1] if k + 1 < len(flat) else None
        prv = flat[k - 1] if k > 0 else None
        if nxt is None or (nxt[0] != wi and c == '一' and nxt[2] in '，。'): continue
        nsyl = out[nxt[0]][1][nxt[1]]
        nt = tone_of(nsyl)
        if c == '一':
            if (prv and prv[2] in '第十' + '星期'[1]) or nxt[2] in NUMS or nxt[2] in '月号日': continue
            if prv and prv[2] in NUMS and prv[2] != '一': continue
            out[wi][1][ci] = 'yí' if nt == 4 else ('yì' if nt in (1, 2, 3) else 'yí')
        else:
            if nt == 4: out[wi][1][ci] = 'bú'
    return out
def syllables(zh):
    """one syllable per Chinese character (for word tiles), spaced"""
    out = _build(zh); res = []
    for w, syl in out:
        if syl is None: continue
        res += [x for x in syl if x]
    return ' '.join(res)
def sentence(zh):
    out = _build(zh)
    # assemble
    res = ''
    for w, syl in out:
        if syl is None or (w and re.fullmatch(r'[A-Za-z0-9]+', w)):
            p = PUNCT.get(w, w)
            if p in ',.?!:;)»…': res = res.rstrip() + p + ' '
            elif p in '(«"': res += p
            else: res += p + ' '
            continue
        s = ''
        for i, x in enumerate(syl):
            if i and x and x[0] in VOW + 'āáǎàēéěèōóǒò': s += "'"
            s += x
        if w in PROPER or any(w.startswith(p) for p in ('中国',)): s = s[:1].upper() + s[1:]
        res += s + ' '
    res = re.sub(r'\s+', ' ', res).strip()
    res = re.sub(r' ([,.?!:;])', r'\1', res)
    return res[:1].upper() + res[1:]
if __name__ == '__main__':
    import sys
    for t in sys.argv[1:]: print(t, '→', sentence(t))
