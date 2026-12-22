#!/usr/bin/env python3
"""看图: finished pictures on the activity cards. Reads cards.tsv and puts actpic1.js (before the pictures are indexed) and
actpic2.js (last) into apps/zhv.html; the German → Russian sentences go into tools/rubild/sentences.txt.
Run after photo/photo.py, before func/func.py; then tools/debild/build.py and tools/rubild/build.py; raise VERSION in sw.js.
If a card's "also visible" list or word changed: freeze/check.py, and freeze/pick.py if it says CHANGED."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
A1 = 'var SCENEWORDS={},PICT={};'
END = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
PY = {'还好': 'hái hǎo', '尺子': 'chǐ zi', '圆规': 'yuán guī', '有意思': 'yǒu yì si', '复印机': 'fù yìn jī', '咖啡店': 'kā fēi diàn', '不同': 'bù tóng', '星': 'xīng', '水果店': 'shuǐ guǒ diàn', '吸尘器': 'xī chén qì', '海关': 'hǎi guān', '电': 'diàn', '鲸鱼': 'jīng yú', '朵': 'duǒ', '刺': 'cì', '松果': 'sōng guǒ', '橘子': 'jú zi', '筛': 'shāi', '袋子': 'dài zi', '细': 'xì', '一个人': 'yí gè rén', '站着': 'zhàn zhe', '草地': 'cǎo dì', '洗干净': 'xǐ gān jìng', '走路': 'zǒu lù', '举起来': 'jǔ qǐ lái', '东西': 'dōng xi', '红色的': 'hóng sè de', '天上': 'tiān shàng', '大声': 'dà shēng',
      '认真': 'rèn zhēn', '热气球': 'rè qì qiú', '他们': 'tā men', '公共汽车': 'gōng gòng qì chē', '客人': 'kè rén', '公司': 'gōng sī', '前进': 'qián jìn', '后面': 'hòu miàn', '慢慢': 'màn màn', '下去': 'xià qù',
      '今天': 'jīn tiān', '晚上': 'wǎn shang', '每天': 'měi tiān', '练习': 'liàn xí', '爱好': 'ài hào', '喜欢': 'xǐ huan', '比赛': 'bǐ sài', '问题': 'wèn tí', '一个': 'yí gè', '按钮': 'àn niǔ', '瓶子': 'píng zi',
      '收到': 'shōu dào', '掉': 'diào', '蜘蛛': 'zhī zhū', '盒子': 'hé zi', '见到': 'jiàn dào', '找不到': 'zhǎo bu dào', '这位': 'zhè wèi', '运动员': 'yùn dòng yuán', '打破': 'dǎ pò', '烫': 'tàng',
      '厉害': 'lì hai', '顿': 'dùn', '孩子们': 'hái zi men', '系鞋带': 'jì xié dài', '绿色的': 'lǜ sè de', '相框': 'xiàng kuàng', '想到': 'xiǎng dào', '蚂蚁': 'mǎ yǐ', '国外': 'guó wài', '玻璃球': 'bō li qiú',
      '答案': 'dá àn', '听清': 'tīng qīng', '股东们': 'gǔ dōng men', '种花': 'zhòng huā', '还想': 'hái xiǎng', '一步': 'yí bù',
      '面具': 'miàn jù', '高度': 'gāo dù', '无人机': 'wú rén jī', '巧克力': 'qiǎo kè lì', '过山车': 'guò shān chē', '特别的': 'tè bié de', '机器人': 'jī qì rén', '平衡': 'píng héng', '家人': 'jiā rén',
      '结果': 'jié guǒ', '数字': 'shù zì', '贝壳': 'bèi ké', '太空': 'tài kōng', '留下深刻印象': 'liú xià shēn kè yìn xiàng', '乐队': 'yuè duì', '墓': 'mù', '牌': 'pái', '倒了': 'dǎo le',
      '苍蝇拍': 'cāng ying pāi', '苍蝇': 'cāng ying', '于': 'yú', '胶水': 'jiāo shuǐ', '远方': 'yuǎn fāng', '收银员': 'shōu yín yuán', '栏杆': 'lán gān', '小河': 'xiǎo hé', '蹦床': 'bèng chuáng',
      '工地': 'gōng dì', '下水': 'xià shuǐ', '果酱': 'guǒ jiàng', '种子': 'zhǒng zi', '踩到': 'cǎi dào', '香蕉皮': 'xiāng jiāo pí', '烟花': 'yān huā', '铁球': 'tiě qiú', '小羊': 'xiǎo yáng',
      '成': 'chéng', '树根': 'shù gēn', '得了': 'dé le', '一次': 'yí cì',
      '为基础': 'wéi jī chǔ', '互相': 'hù xiāng', '亚洲': 'yà zhōu', '体积': 'tǐ jī', '做好': 'zuò hǎo', '冰柱': 'bīng zhù', '响': 'xiǎng', '坡道': 'pō dào', '孤单': 'gū dān',
      '学过': 'xué guò', '弄湿': 'nòng shī', '弹': 'tán', '恐龙': 'kǒng lóng', '打翻': 'dǎ fān', '收拾': 'shōu shi', '歌': 'gē', '去世': 'qù shì', '水波': 'shuǐ bō',
      '漏水': 'lòu shuǐ', '澳大利亚': 'ào dà lì yà', '的时候': 'de shí hou', '矿': 'kuàng', '终点': 'zhōng diǎn', '美洲': 'měi zhōu', '质量': 'zhì liàng', '踩': 'cǎi', '进': 'jìn',
      '队长': 'duì zhǎng', '雪球': 'xuě qiú', '非洲': 'fēi zhōu', '香水': 'xiāng shuǐ', '首': 'shǒu', '还抱': 'hái bào', '推倒': 'tuī dǎo', '倒下': 'dǎo xià', '一块': 'yí kuài',
      '种树': 'zhòng shù',
      '签': 'qiān', '部分': 'bù fen', '还有': 'hái yǒu', '电话费': 'diàn huà fèi', '土地': 'tǔ dì', '两边': 'liǎng biān', '结': 'jié', '面': 'miàn', '滴水': 'dī shuǐ',
      '趟': 'tàng', '游泳池': 'yóu yǒng chí', '加油': 'jiā yóu', '运': 'yùn', '冒烟': 'mào yān', '古老': 'gǔ lǎo', '还没': 'hái méi', '等车': 'děng chē', '充电': 'chōng diàn',
      '圆': 'yuán', '演': 'yǎn', '干了': 'gān le',
      '儿童座椅': 'ér tóng zuò yǐ', '弄弯': 'nòng wān', '铁棍': 'tiě gùn', '举不起': 'jǔ bu qǐ', '扇扇子': 'shān shàn zi', '搬不动': 'bān bu dòng', '猎豹': 'liè bào', '乌龟': 'wū guī',
      '床垫': 'chuáng diàn', '签名': 'qiān míng', '转弯': 'zhuǎn wān', '行驶': 'xíng shǐ', '箭头': 'jiàn tóu', '针': 'zhēn', '青蛙': 'qīng wā', '台': 'tái', '拼好': 'pīn hǎo', '大笑': 'dà xiào',
      '大哭': 'dà kū', '叹气': 'tàn qì', '大喊': 'dà hǎn', '大叫': 'dà jiào', '咬': 'yǎo', '出汗': 'chū hàn', '发抖': 'fā dǒu', '伸出': 'shēn chū', '一座': 'yí zuò', '一层': 'yì céng', '一双': 'yì shuāng',
      '样子': 'yàng zi', '第一次': 'dì yī cì', '灯泡': 'dēng pào', '接住': 'jiē zhù', '信息': 'xìn xī', '湖水': 'hú shuǐ', '出': 'chū', '通': 'tōng', '气泡': 'qì pào', '浓': 'nóng', '晒': 'shài', '坑': 'kēng', '上空': 'shàng kōng', '加': 'jiā', '小鼠': 'xiǎo shǔ', '驼峰': 'tuó fēng', '份': 'fèn', '罐头': 'guàn tou',
      '一年': 'yì nián', '尾巴': 'wěi ba', '零件': 'líng jiàn', '图纸': 'tú zhǐ', '法庭': 'fǎ tíng', '好用': 'hǎo yòng', '一艘': 'yì sōu', '隧道': 'suì dào', '薄': 'báo', '项链': 'xiàng liàn', '打哈欠': 'dǎ hā qian', '看起来': 'kàn qǐ lái', '害羞地': 'hài xiū de', '小时候': 'xiǎo shí hou',
      '核桃': 'hé tao', '门把手': 'mén bǎ shou',
      '兴奋地': 'xīng fèn de', '高兴地': 'gāo xìng de', '开心地': 'kāi xīn de', '满意地': 'mǎn yì de', '难过地': 'nán guò de', '悲伤地': 'bēi shāng de', '失望地': 'shī wàng de', '生气地': 'shēng qì de', '愤怒地': 'fèn nù de',
      '惊讶地': 'jīng yà de', '尴尬地': 'gān gà de',
      '花生': 'huā shēng', '厕所': 'cè suǒ', '刷卡': 'shuā kǎ', '无线': 'wú xiàn', '网络': 'wǎng luò', '有没有': 'yǒu méi yǒu', '素食': 'sù shí', '几点': 'jǐ diǎn', '关门': 'guān mén', '一款': 'yì kuǎn', '酒单': 'jiǔ dān',
      '鸡尾酒': 'jī wěi jiǔ', '取': 'qǔ', '转机': 'zhuǎn jī', '办理': 'bàn lǐ', '登机': 'dēng jī', '手续': 'shǒu xù', '小熊': 'xiǎo xióng',
      '路上': 'lù shang', '地基': 'dì jī', '铁': 'tiě', '灭火': 'miè huǒ', '宽': 'kuān', '大海': 'dà hǎi', '片': 'piàn', '车窗': 'chē chuāng', '出门': 'chū mén', '铲': 'chǎn', '瓶': 'píng', '第一': 'dì yī', '一件': 'yí jiàn', '蝴蝶': 'hú dié', '好看': 'hǎo kàn', '顶': 'dǐng', '上楼': 'shàng lóu', '肥皂': 'féi zào', '梳': 'shū', '还给': 'huán gěi', '一份': 'yí fèn', '只有': 'zhǐ yǒu', '厚': 'hòu', '游': 'yóu', '好玩': 'hǎo wán'}
# pinyin of a tile that is wrong in the app itself (replaced, not only added)
PYFIX = {'短袖T恤': 'duǎn xiù T xù', '疫苗接种证明': 'yì miáo jiē zhòng zhèng míng', '疫苗接种': 'yì miáo jiē zhòng', '戒指': 'jiè zhi', '继子': 'jì zǐ', '子宫': 'zǐ gōng', '滑倒': 'huá dǎo', '教': 'jiāo', '一会儿': 'yí huìr', '照片': 'zhào piàn', '我没有照片': 'wǒ méi yǒu zhào piàn'}
# loose pieces of the page 相似的东西 · 交通 (look_ride), not cards: pic/zhv/c/s_<key>.webp has no background and is drawn in the size of the
# old piece: key -> (width, height) in the units of the piece, standing on the ground line
CUT = {'bus': [270, 113.0], 'truck': [200, 100.9], 'bicycle': [96, 59.9], 'motorbike': [110, 60.3], 'train': [520, 142.1], 'boat': [126.0, 115.6], 'car': [150, 55.6], 'taxi': [150, 62.9]}
def zs(w, t):
    """the Chinese sentence: the tiles and a full stop; a card whose word is a whole phrase (可以刷卡吗？) keeps it as it is"""
    s = ''.join(t)
    return w if re.search('[。？！]$', w) and re.sub('[。？！，]', '', w) == s else s + ('？' if s.startswith('在哪里') else '。')
def block(t, b): return '/*<%s>*/\n%s\n/*</%s>*/\n' % (t, b, t)
def strip(s, t): return re.sub(r'/\*<%s>\*/.*?/\*</%s>\*/\n' % (t, t), '', s, flags=re.S)
def main():
    C = {}; C2 = {}; ru = {}
    for n, l in enumerate(open(os.path.join(HERE, 'cards.tsv'), encoding='utf-8'), 1):
        if l.startswith('#') or not l.strip(): continue
        r = l.rstrip('\n').split('\t'); assert len(r) == 7, 'cards.tsv line %d: %d columns' % (n, len(r))
        k, w, v, t, d, rs, only = r; t = t.split('|')
        alt = only == 'alt'   # a second picture for a card of the table: the two pictures take turns
        assert os.path.exists(os.path.join(ROOT, 'pic', 'zhv', 'c', re.sub('^v_', '', k) + ('_2' if alt else '') + '.webp')), 'no picture for ' + k
        if alt: assert k in C and k not in C2 and not {'b'} & set(C[k]), 'cards.tsv line %d: alt needs a plain line of the same card above it' % n
        else: assert k not in C, 'cards.tsv line %d: card twice' % n
        (C2 if alt else C)[k] = {'w': w, 'v': v.split(), 't': t, 'z': zs(w, t), 'd': d, 'r': rs}
        if alt: ru[d] = rs; continue
        assert set(only.split()) <= {'zh', 'both'}, 'cards.tsv line %d: %s' % (n, only)
        if 'zh' in only: C[k]['o'] = 1
        if 'both' in only: C[k]['b'] = 1   # drawing and picture in turn
        ru[d] = rs
    p = os.path.join(ROOT, 'apps', 'zhv.html'); s = open(p, encoding='utf-8').read()
    s = strip(strip(s, 'zhv-actpic1'), 'zhv-actpic2'); assert s.count(A1) == 1 and s.count(END) == 1
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read().strip()
    s = s.replace(A1, block('zhv-actpic1', rd('actpic1.js').replace('/*@@APC@@*/{}', j(C)).replace('/*@@APC2@@*/{}', j(C2)).replace('/*@@APPY@@*/{}', j(PY)).replace('/*@@APPX@@*/{}', j(PYFIX)).replace('/*@@APCUT@@*/{}', j(CUT))) + A1)
    s = s.replace(END, block('zhv-actpic2', rd('actpic2.js')) + END)
    open(p, 'w', encoding='utf-8').write(s)
    f = os.path.join(ROOT, 'tools', 'rubild', 'sentences.txt'); t = open(f, encoding='utf-8').read(); have = {l.split('\t')[0] for l in t.split('\n')}
    add = [a + '\t' + b for a, b in ru.items() if a not in have]
    if add: open(f, 'w', encoding='utf-8').write(t.rstrip('\n') + '\n' + '\n'.join(add) + '\n')
    print('apps/zhv.html:', len(C), 'activity cards with finished pictures ·', len(add), 'new Russian sentences')
if __name__ == '__main__': main()
