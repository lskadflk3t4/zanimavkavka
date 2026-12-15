"""Word-data corrections for 看图 Picture words (apps/zhv.html), cross-checked against
standard dictionary readings (pypinyin/CC-CEDICT data) and the deck's own example sentences.
Idempotent: running it twice gives the same file."""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pinyin_gen as G

# headword pinyin that was wrong in the deck
HEAD_PY = {
    '你好奇怪': 'nǐ hǎo qíguài',      # 好 here is hǎo ("so"), not hào
    '强迫': 'qiǎngpò',                  # qiǎng, not qiáng
    '量尺寸': 'liáng chǐcùn',          # chǐ, not chí
    '便宜': 'piányi',                   # one word, neutral second syllable
    '苏打水': 'sūdáshuǐ',              # 苏打 sūdá
    '点心': 'diǎnxin',                 # stray note "(or 快餐）" removed
    '牛仔夹克': 'niúzǎi jiākè',
}
# example sentences that did not show the word (or showed another meaning of it)
EX_FIX = {
    ('把', '请你帮我一个忙，好吗？'): ['请把门关上。', 'Mach bitte die Tür zu.'],
    ('辆', '他开着车来带她上班。'): ['这辆车是我爸爸的。', 'Dieses Auto gehört meinem Vater.'],
    ('裤子', '这件衣服是奶奶买给爸爸的。'): ['这条裤子太长了。', 'Diese Hose ist zu lang.'],
    ('我一米八', '中国的大米在全世界很出名的。'): ['我一米八，我哥哥一米七五。', 'Ich bin 1,80 m groß, mein Bruder 1,75 m.'],
    ('给你一元钱', '这件衣服是139元。'): ['给你一元钱，去买一个苹果吧。', 'Hier ist ein Yuan, kauf dir einen Apfel.'],
    ('我分你一半', '我每天都有一半以上的时间在和她说话。'): ['这个蛋糕很大，我分你一半。', 'Der Kuchen ist groß, ich gebe dir die Hälfte ab.'],
    ('你再讲一遍', '她女儿喜欢在睡觉之前让妈妈讲故事。'): ['我没听懂，你再讲一遍吧。', 'Ich habe es nicht verstanden, erklär es bitte noch einmal.'],
}

# word tiles with a wrong reading: measure word 个 is neutral, 只 as a measure word is zhī, 衣服/东西 neutral, 长 = long
TILE_FIX = {'两个': 'liǎng ge', '三个': 'sān ge', '四个': 'sì ge', '五个': 'wǔ ge', '六个': 'liù ge', '一个': 'yí ge',
            '两只': 'liǎng zhī', '三只': 'sān zhī', '四只': 'sì zhī', '五只': 'wǔ zhī', '六只': 'liù zhī',
            '这件衣服': 'zhè jiàn yīfu', '他的衣服湿了': 'tā de yīfu shī le', '东西': 'dōngxi', '长': 'cháng'}

def _json_at(s, name):
    i = s.index('var ' + name + '=') + len('var ' + name + '=')
    obj, end = json.JSONDecoder().raw_decode(s[i:])
    return i, i + end, obj

def apply(s):
    n_head = n_ex = n_py = n_tile = 0
    a, b, db = _json_at(s, 'DB')
    G.KEEP.update(x['h'] for x in db['v'] if re.fullmatch(r'[一-鿿]+', x['h']))
    for x in db['v']:
        if x['h'] in HEAD_PY and x['p'] != HEAD_PY[x['h']]:
            x['p'] = HEAD_PY[x['h']]; n_head += 1
        for e in x.get('x') or []:
            fix = EX_FIX.get((x['h'], e[0]))
            if fix:
                e[0], e[2] = fix; n_ex += 1
            new = G.sentence(e[0])
            if e[1] != new: e[1] = new; n_py += 1
    s = s[:a] + json.dumps(db, ensure_ascii=False, separators=(',', ':')) + s[b:]
    a, b, ex = _json_at(s, 'EXTRAEX')
    for h, e in ex.items():
        new = G.sentence(e[0])
        if e[1] != new: e[1] = new; n_py += 1
    s = s[:a] + json.dumps(ex, ensure_ascii=False, separators=(',', ':')) + s[b:]
    a, b, tp = _json_at(s, 'TILEPY')
    for t, v in TILE_FIX.items():
        if t in tp and tp[t] != v: tp[t] = v; n_tile += 1
    extra = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cards.tiles.json')
    if os.path.exists(extra):
        for t, v in json.load(open(extra, encoding='utf-8')).items():
            if t not in tp: tp[t] = v; n_tile += 1
    s = s[:a] + json.dumps(tp, ensure_ascii=False, separators=(',', ':')) + s[b:]
    return s, f'data: {n_head} headword pinyin fixed, {n_ex} example sentences replaced, {n_py} example pinyin regenerated, {n_tile} tile pinyin fixed'
