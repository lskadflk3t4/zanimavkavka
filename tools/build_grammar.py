#!/usr/bin/env python3
"""Builds the 💡 Quick explanations of the language drills from readable text files:
  tools/grammar/zh/*.txt → zh-gram.json   (中文, HSK 1–6, pinyin added automatically)
  tools/grammar/de/*.txt → de-gram.json   (Deutsch, A1 → native)
  tools/grammar/ru/*.txt → ru-gram.json   (Русский, A1 → native)

Needs (for Chinese only):  pip install pypinyin jieba
Run from the repo folder:  python3 tools/build_grammar.py            (all languages)
                           python3 tools/build_grammar.py de ru      (some of them)
Then raise VERSION in sw.js so installed copies pick up the new files.
(中文: tools/grammar/zh-drills.json, made by tools/zhdrills/build.py, adds a ▶ Practise button to the cards its drills train.)

Source format (one file per group of sections, read in file-name order):
  # Section title | one-line description of the section
  @ id | level | term (in the language itself) | English / linguistic name | extra search words (optional)
        level: 中文 1–6 (HSK); Deutsch / Русский A1 A2 B1 B2 C1 C2 or N (native-level nuance).
        Add ! after the level (C1!) for one of the hardest distinctions for advanced learners.
  plain lines           explanation (a blank line starts a new paragraph)
  - text                a rule, sub-type or variation (bullet point)
  + text                an exception or irregularity
  ! text                "Not like English": a trap for English speakers
  ~ text                a subtle distinction advanced learners often overlook
  % text                norm vs real usage (prescriptive rule, what natives actually say, register)
  = example | English   an example (中文: pinyin is added automatically; fix a reading inline: 我得{děi}走了。)
  x wrong => right | why     a typical learner mistake and its correction
  > id, id              see also (links to other cards of the same language)
"""
import json, re, sys, glob, os, unicodedata

LANGS = ['zh', 'de', 'ru']
WANT = [a for a in sys.argv[1:] if a in LANGS] or LANGS
try:
    import jieba, pypinyin
    from pypinyin import Style
    jieba.setLogLevel(60)
except ImportError:
    if 'zh' in WANT:
        sys.exit('Please install (for Chinese):  pip install pypinyin jieba     — or build only de / ru:  python3 tools/build_grammar.py de ru')
HERE = os.path.dirname(os.path.abspath(__file__))
CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'N']

# words jieba should keep together / pypinyin should read correctly
if 'zh' in WANT:
  for w in ['一点儿', '有点儿', '差点儿', '一会儿', '哪儿', '那儿', '这儿', '玩儿', '一下', '看一看', '不得不', '来不及', '受不了',
          '睡不着', '找不着', '用不着', '说不定', '了不起', '对不起', '舍不得', '怪不得', '恨不得', '巴不得', '免不了', '少不了']:
    jieba.add_word(w)

PUNCT = {'。': '.', '，': ',', '、': ',', '？': '?', '！': '!', '：': ':', '；': ';', '“': '“', '”': '”', '‘': '‘', '’': '’',
         '（': '(', '）': ')', '《': '«', '》': '»', '…': '…', '—': '—', '～': '~', '·': '·', '「': '“', '」': '”', '/': '/'}
HAN = re.compile(r'[㐀-鿿豈-﫿〇]')
VOWELS = 'aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'


def han(c):
    return bool(HAN.match(c))


# words whose second syllable is in the neutral tone (pypinyin often gives a full tone)
NEUTRAL = """喜欢 东西 朋友 消息 明白 衣服 先生 知道 认识 地方 时候 告诉 漂亮 舒服 便宜 关系 客气 事情 打算 麻烦 休息 清楚 暖和 凉快
热闹 干净 聪明 学生 医生 窗户 豆腐 眼睛 耳朵 头发 脑袋 名字 意思 生意 收拾 商量 笑话 早上 晚上 上边 下边 前边 后边 里边 外边 左边 右边
爸爸 妈妈 哥哥 姐姐 弟弟 妹妹 爷爷 奶奶 叔叔 舅舅 姑姑 伯伯 姥姥 姥爷 宝宝 太太 婆婆 公公 娃娃 星星 看看 想想 试试 等等 说说 听听 走走
问问 谈谈 尝尝 坐坐 找找 玩玩 学学 练练 歇歇 帮帮 休息休息 认识认识 介绍介绍 讨论讨论 研究研究 打扫打扫 收拾收拾 商量商量 喜欢喜欢 什么 怎么 这么 那么
多么 为什么 部分 主意 和尚 苍蝇 蘑菇 萝卜 包子 饺子 骆驼 姑娘 丈夫 媳妇 亲戚 伙计 师傅 大夫 将就 讲究 照顾 出息 本事 功夫 记得 觉得 晓得 舍得
值得 懂得 显得 免得 省得 使得 多少 学问 厉害 老实 结实 踏实 扎实 痛快 爽快 凑合 糊涂 马虎 迷糊 啰嗦 别扭 哆嗦 嘀咕 琢磨 折腾 打听 招呼 吩咐 嘱咐
提防 委屈 机灵 实在 地道 规矩 体面 模糊 估计 动静 动弹 困难 心思 意识 漂亮 头 疙瘩 吓唬 合同 风筝 胳膊 指甲 嘴巴 尾巴 下巴 哑巴 结巴 月亮 太阳
时间 应酬 交情 交代 打量 衣裳 能耐 力气 脾气 福气 运气 小气 和气 秀气 名气 志气 阔气 神气 认得 舒坦 消停 难为 欺负 糟蹋 蛤蟆 喇叭 玻璃 葫芦
钥匙 云彩 窝囊 机器 东家 亲家 冤家 行家 人家 老人家 大家伙 稀罕 吆喝 摆弄 拾掇 张罗 掂量 寻思 思量 惦记 牵挂 唠叨 抽屉 篱笆 石头 木头 骨头 舌头
馒头 枕头 念头 甜头 苦头 外头 里头 前头 后头 上头 下头 东边 西边 南边 北边 这边 那边 旁边儿 先生们 我们 你们 他们 她们 它们 咱们 人们 孩子们""".split()
FULL_SECOND = {'时间', '困难', '估计', '实在', '漂亮', '头', '机器', '意识', '部分', '旁边儿', '太阳', '月亮'}  # keep full tones for these
PH = {}


def setup_zh():
    """Chinese only: teach pypinyin the light tones and fixed readings."""
    for w in NEUTRAL:
        if w in FULL_SECOND or len(w) < 2:
            continue
        full = pypinyin.lazy_pinyin(w, style=Style.TONE)
        plain = [y.replace('v', 'ü') for y in pypinyin.lazy_pinyin(w, style=Style.NORMAL)]
        if len(full) != len(w):
            continue
        if len(w) == 4 and w[:2] == w[2:]:      # 休息休息: both second syllables light
            neut = {1, 3}
        elif w == '为什么':
            neut = {2}
        else:                                   # the last syllable is light
            neut = {len(w) - 1}
        PH[w] = [[plain[k] if k in neut else full[k]] for k in range(len(w))]
FIX = {'倒是': [['dào'], ['shì']], '一会儿': [['yí'], ['huìr']], '这儿': [['zhèr']], '那儿': [['nàr']], '哪儿': [['nǎr']],
       '玩儿': [['wánr']], '一点儿': [['yì'], ['diǎnr']], '有点儿': [['yǒu'], ['diǎnr']], '差点儿': [['chà'], ['diǎnr']],
       '一块儿': [['yí'], ['kuàir']], '数一数': [['shǔ'], ['yi'], ['shǔ']], '睡着': [['shuì'], ['zháo']], '着急': [['zháo'], ['jí']],
       '着凉': [['zháo'], ['liáng']], '着火': [['zháo'], ['huǒ']], '长得': [['zhǎng'], ['de']], '还是': [['hái'], ['shì']],
       '还有': [['hái'], ['yǒu']], '还要': [['hái'], ['yào']], '还没': [['hái'], ['méi']], '还在': [['hái'], ['zài']],
       '只有': [['zhǐ'], ['yǒu']], '只要': [['zhǐ'], ['yào']], '只好': [['zhǐ'], ['hǎo']], '只是': [['zhǐ'], ['shì']], '只能': [['zhǐ'], ['néng']]}
FIX.update({'怪不得': [['guài'], ['bu'], ['de']], '舍不得': [['shě'], ['bu'], ['de']], '来不及': [['lái'], ['bu'], ['jí']],
            '来得及': [['lái'], ['de'], ['jí']], '对不起': [['duì'], ['bu'], ['qǐ']], '了不起': [['liǎo'], ['bu'], ['qǐ']],
            '看不起': [['kàn'], ['bu'], ['qǐ']], '受不了': [['shòu'], ['bu'], ['liǎo']], '说不定': [['shuō'], ['bu'], ['dìng']],
            '差不多': [['chà'], ['bu'], ['duō']], '恨不得': [['hèn'], ['bu'], ['de']], '巴不得': [['bā'], ['bu'], ['de']],
            '免不了': [['miǎn'], ['bu'], ['liǎo']], '少不了': [['shǎo'], ['bu'], ['liǎo']], '用不着': [['yòng'], ['bu'], ['zháo']],
            '睡不着': [['shuì'], ['bu'], ['zháo']], '谁': [['shéi']], '谁知': [['shéi'], ['zhī']], '谁知道': [['shéi'], ['zhī'], ['dào']]})


def load_zh_dicts():
    setup_zh()
    pypinyin.load_phrases_dict({**PH, **FIX})
    pypinyin.load_single_dict({ord('谁'): 'shéi,shuí'})


DOUBLE_V = set('看说想试等听走问谈尝坐找玩学练歇帮聊逛转拍敲摸笑')

DI_WORDS = set("""地方 地图 地铁 地址 地球 土地 地区 当地 各地 地点 地上 地下 地震 地位 地面 草地 场地 本地 外地 目的地 天地 地理 地板 陆地 地毯 地道
地带 地步 地形 地域 地质 地狱 内地 基地 地产 地主 田地 遍地 满地 落地 实地 就地 原地 境地 余地 园地 领地 地图上 地下室 地平线 工地 墓地 圣地 产地 营地
高地 山地 大地 林地 耕地 盆地 绿地 地段 地价 地盘 地毯 地基 地名 地势 地表 地层 地方上 殖民地 发源地""".split())
DE_WORDS = set("""得到 获得 取得 得意 得罪 难得 得分 得出 心得 得以 不得不 不得了 得病 得奖 所得 得失 得力 赢得 博得 自得 得知 得体 得当 得手 得逞 不得
得益 得救 得胜 求之不得 得不偿失 一举两得 得天独厚 志得意满 洋洋得意 得心应手""".split())
GUO_WORDS = set('经过 通过 超过 不过 难过 度过 错过 路过 只不过 不过是 走过来 跑过去 越过 穿过 闯过 熬过 渡过 胜过 过于 太过 罪过 改过 补过 记过 过分'.split())
ZHAO = set('睡着 不着 得着 着急 着凉 着火 着迷'.split())


def mark(y, tone):
    """put tone number 1-4 on a toneless syllable"""
    if tone == 0:
        return y
    m = {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}
    for v in 'ae':
        if v in y:
            return y.replace(v, m[v][tone - 1], 1)
    if 'ou' in y:
        return y.replace('o', m['o'][tone - 1], 1)
    for k in range(len(y) - 1, -1, -1):
        if y[k] in m:
            return y[:k] + m[y[k]][tone - 1] + y[k + 1:]
    return y


def tone_of(y):
    for k, t in (('āēīōūǖ', 1), ('áéíóúǘ', 2), ('ǎěǐǒǔǚ', 3), ('àèìòùǜ', 4)):
        if any(c in y for c in k):
            return t
    return 0


def bare(y):
    return ''.join(unicodedata.normalize('NFD', c)[0] if c not in 'üǖǘǚǜ' else 'ü' for c in y)


def covered(s, i, words):
    for w in words:
        start = max(0, i - len(w) + 1)
        j = s.find(w, start)
        while j != -1 and j <= i:
            if j <= i < j + len(w):
                return True
            j = s.find(w, j + 1)
    return False


def to_pinyin(text):
    """'我得{děi}走了。' -> ('我得走了。', 'wǒ děi zǒu le.')   syllables apart, lower case, like the other 中文 drills"""
    over, clean = {}, []
    for m in re.finditer(r'(.)\{([^}]+)\}|(.)', text, re.S):
        if m.group(1) is not None:
            over[len(clean)] = m.group(2)
            clean.append(m.group(1))
        else:
            clean.append(m.group(3))
    s = ''.join(clean)
    syl = []
    for tok in jieba.cut(s, HMM=False):  # word by word, so that readings follow the words (便宜 piányi, 一点儿)
        y = pypinyin.lazy_pinyin(tok, style=Style.TONE, errors=lambda x: list(x))
        syl += y if len(y) == len(tok) else [pypinyin.lazy_pinyin(c, style=Style.TONE, errors=lambda x: list(x))[0] for c in tok]
    if len(syl) != len(s):
        syl = [pypinyin.lazy_pinyin(c, style=Style.TONE, errors=lambda x: list(x))[0] for c in s]
    words = set(jieba.cut(s, HMM=False))
    toks = []  # (index, syllable or None)
    for i, c in enumerate(s):
        y = syl[i]
        if c == '〇':
            y = 'líng'
        elif c == '地' and y == 'dì' and not covered(s, i, DI_WORDS):
            y = 'de'
        elif c == '得' and y == 'dé' and not covered(s, i, DE_WORDS):
            y = 'de'
        elif c == '着' and covered(s, i, ZHAO) and not (i + 1 < len(s) and s[i + 1] in '呢'):
            y = 'zháo'
        elif c == '过' and y == 'guò' and i > 0 and han(s[i - 1]) and not covered(s, i, GUO_WORDS) \
                and not (i + 1 < len(s) and s[i + 1] in '来去年节日马河桥头分度程失错奖目瘾'):
            y = 'guo'
        elif c == '儿' and i > 0 and han(s[i - 1]) and s[i - 1] not in '女婴幼孤健男' and not (i + 1 < len(s) and s[i + 1] in '子童女科歌'):
            y = 'r'
        if i in over:
            y = over[i]
        toks.append(y)
    # doubled one-syllable verbs: the second one is light (看看 kàn kan, 找找 zhǎo zhao)
    for i in range(1, len(s)):
        if i not in over and s[i] == s[i - 1] and s[i] in DOUBLE_V and toks[i] == toks[i - 1] and not (i + 1 < len(s) and s[i + 1] == s[i]):
            toks[i] = bare(toks[i])
    # 一 and 不: tone change before a 4th tone (and 一 before 1st–3rd); neutral between doubled verbs (看一看, 去不去)
    for i, c in enumerate(s):
        if i in over or c not in '一不':
            continue
        prev = s[i - 1] if i > 0 else ''
        nxt = s[i + 1] if i + 1 < len(s) else ''
        numeric = '零〇一二三四五六七八九十百千万亿两第'
        if prev and prev == nxt and han(prev) and prev not in numeric:
            toks[i] = 'yi' if c == '一' else 'bu'
            continue
        nt = 0
        for k in range(i + 1, len(s)):
            if han(s[k]):
                nt = tone_of(toks[k]) if toks[k] != 'r' else 0
                break
            if s[k] not in ' ':
                break
        if c == '不':
            if toks[i] in ('bù', 'bú'):
                toks[i] = 'bú' if nt == 4 else 'bù'
            continue
        # 一 as a number stays yī: counting, ordinals, dates, inside numbers, at the end of a word
        # 一点 is a clock time only after a time word (下午一点, 到一点) or before 钟 / 半 / 零 / 多 / numbers; else it's "a bit" (yì diǎn)
        clock = nxt == '点' and not (i + 2 < len(s) and s[i + 2] == '儿') and (
            (prev and prev in '午上晚早晨凌中夜到至从等于是在') or (i + 2 < len(s) and s[i + 2] in '钟半零多一二三四五六七八九十过左'))
        if (prev and prev in numeric) or (nxt and nxt in '零〇一二三四五六七八九十两第月号日楼') or clock or not nxt or not han(nxt) \
                or covered(s, i, {'唯一', '万一', '之一', '一一', '星期一', '周一', '初一', '一九', '一〇'}):
            toks[i] = 'yī'
        elif nt == 4 or (nt == 0 and nxt in '个'):
            toks[i] = 'yí'
        elif nt in (1, 2, 3):
            toks[i] = 'yì'
    out = ''
    for i, c in enumerate(s):
        y = toks[i]
        if y == 'r':
            out += 'r'
            continue
        if han(c):
            if out and not out.endswith((' ', '“', '‘', '(', '«')):
                out += ' '
            out += y
        elif c in PUNCT:
            v = PUNCT[c]
            if v in '“‘(«':
                if out and not out.endswith(' '):
                    out += ' '
                out += v
            else:
                out += v
        elif c.isspace():
            continue
        else:
            if out and not out.endswith((' ', '“', '‘', '(', '«')) and not (out[-1:].isascii() and out[-1:].isalnum() and False):
                if not (out and out[-1].isdigit() and c.isdigit()) and not (out and out[-1] in '.,' and c.isdigit()):
                    out += ' '
            out += c
    out = re.sub(r'\s+', ' ', out).strip().replace('— ', '—')
    return s, out


def strip_braces(t):
    return re.sub(r'\{[^}]*\}', '', t)


def parse(lang):
    src = os.path.join(HERE, 'grammar', lang)
    secs, cur, it, para = [], None, None, []
    errs = []

    def flush_para():
        nonlocal para
        if it is not None and para:
            it['p'].append(' '.join(para).strip())
        para = []

    files = sorted(glob.glob(os.path.join(src, '*.txt')))
    for fn in files:
        for ln, raw in enumerate(open(fn, encoding='utf-8'), 1):
            line = raw.rstrip('\n').strip()
            where = f'{lang}/{os.path.basename(fn)}:{ln}'
            if line.startswith('//'):
                continue
            if not line:
                flush_para()
                continue
            tag, rest = line[:2], line[2:].strip()
            if line.startswith('# '):
                flush_para()
                t, _, b = rest.partition('|')
                cur = {'t': t.strip(), 'b': b.strip(), 'i': []}
                secs.append(cur)
                it = None
            elif line.startswith('@ '):
                flush_para()
                if cur is None:
                    errs.append(f'{where}: item before any section')
                    continue
                f = [x.strip() for x in rest.split('|')]
                if len(f) < 4:
                    errs.append(f'{where}: item line needs id | level | term | name')
                    continue
                lv, hard = f[1].rstrip('!'), f[1].endswith('!')
                if lang == 'zh':
                    try:
                        lv = int(lv)
                    except ValueError:
                        lv = 0
                    if not 1 <= lv <= 6:
                        errs.append(f'{where}: level must be 1–6')
                elif lv not in CEFR:
                    errs.append(f'{where}: level must be one of {" ".join(CEFR)}')
                it = {'id': f[0], 'l': lv, 'h': hard, 't': f[2], 'n': f[3], 'k': f[4] if len(f) > 4 else '',
                      'p': [], 'b': [], 'c': [], 'w': [], 'f': [], 'u': [], 'e': [], 'x': [], 's': [], 'src': where}
                cur['i'].append(it)
            elif it is None:
                errs.append(f'{where}: text outside an item: {line[:40]}')
            elif tag in ('- ', '+ ', '! ', '~ ', '% '):
                flush_para()
                it[{'- ': 'b', '+ ': 'c', '! ': 'w', '~ ': 'f', '% ': 'u'}[tag]].append(rest)
            elif tag == '= ':
                flush_para()
                ex, _, en = rest.partition('|')
                ex, en = ex.strip(), en.strip()
                if not en:
                    errs.append(f'{where}: example without English: {ex}')
                if lang == 'zh':
                    clean, py = to_pinyin(ex)
                    it['e'].append([clean, py, en])
                else:
                    it['e'].append([ex, en])
            elif tag == 'x ':
                flush_para()
                a, _, b = rest.partition('=>')
                b, _, note = b.partition('|')
                if not b.strip():
                    errs.append(f'{where}: mistake needs "wrong => right | note"')
                it['x'].append([strip_braces(a.strip()), strip_braces(b.strip()), note.strip()])
            elif tag == '> ':
                flush_para(); it['s'] += [x.strip() for x in rest.split(',') if x.strip()]
            else:
                para.append(line)
        flush_para()
    return secs, errs


def build(lang):
    if lang == 'zh':
        load_zh_dicts()
    secs, errs = parse(lang)
    ids = {}
    for s in secs:
        for it in s['i']:
            if it['id'] in ids:
                errs.append(f"{it['src']}: duplicate id {it['id']} (also {ids[it['id']]})")
            ids[it['id']] = it['src']
            if not it['e'] and not it['x'] and not it['b']:
                errs.append(f"{it['src']}: {it['id']} has no example")
    for s in secs:
        for it in s['i']:
            for r in it['s']:
                if r not in ids:
                    errs.append(f"{it['src']}: see-also {r} does not exist")
    if '--loose' in sys.argv:  # while writing: ignore links to cards that don't exist yet
        errs = [e for e in errs if 'see-also' not in e]
    if errs:
        print('\n'.join(errs))
        return False
    out = {'v': 1, 'lang': lang, 's': []}
    # ▶ Practise: drill sections that train a card (written by tools/zhdrills/build.py: 句型, 口语, 介词, 语料)
    drills = {}
    # {lang}-drills.json and {lang}-drills-*.json (one per builder) are merged
    for dp in sorted(glob.glob(os.path.join(HERE, 'grammar', f'{lang}-drills*.json'))):
        for c, v in json.load(open(dp, encoding='utf-8')).items():
            drills.setdefault(c, []).extend(x for x in v if x not in drills.get(c, []))
    if drills:
        for c in drills:
            if c not in ids:
                errs.append(f'{lang}-drills.json: card {c} does not exist')
        if errs:
            print('\n'.join(errs))
            return False
    for s in secs:
        items = []
        for it in s['i']:
            d = {k: it[k] for k in ('id', 'l', 'h', 't', 'n') if it[k]}
            if lang == 'zh':  # toneless pinyin of the term, for searching by pinyin (被 → bei)
                d['tp'] = ' '.join(pypinyin.lazy_pinyin(''.join(c for c in it['t'] if han(c)), style=Style.NORMAL)).replace('v', 'u')
            for k in ('k', 'p', 'b', 'c', 'w', 'f', 'u', 'e', 'x', 's'):
                if it[k]:
                    d[k] = it[k]
            if drills.get(it['id']):
                d['dr'] = drills[it['id']]
            items.append(d)
        out['s'].append({'t': s['t'], 'b': s['b'], 'i': items})
    txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    name = f'{lang}-gram.json'
    open(os.path.join(HERE, '..', name), 'w', encoding='utf-8').write(txt)
    n = sum(len(s['i']) for s in secs)
    ne = sum(len(it['e']) for s in secs for it in s['i'])
    print(f'{name}: {len(secs)} sections, {n} cards, {ne} examples, {len(txt.encode())//1024} KB')
    if '--py' in sys.argv and lang == 'zh':  # print every example with its pinyin, to proof-read readings
        for s in out['s']:
            for it in s['i']:
                for e in it.get('e', []):
                    print(it['id'], '|', e[0], '|', e[1])
    return True


def main():
    ok = True
    for lang in WANT:
        if os.path.isdir(os.path.join(HERE, 'grammar', lang)):
            ok = build(lang) and ok
    if not ok:
        sys.exit(1)


if __name__ == '__main__':
    main()
