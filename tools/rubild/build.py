#!/usr/bin/env python3
"""Русский · Картинки: makes apps/rubild.html from apps/zhv.html (run after every change to 看图, i.e. after tools/zhv/phone.py).
Same pictures, Russian words (with stress marks). The whole interface is Russian; only the word meanings are English.
  words.txt      German word of the deck <TAB> Russian word (' after the stressed vowel; |м |ж |с |мн = gender where the ending does not show it; - = left out)
  override.txt   Chinese word <TAB> Russian word, where two Chinese words share one German word
  sentences.txt  German sentence <TAB> Russian sentence (picture cards and examples)
  ui.txt         German interface text <TAB> English (replaced where it stands alone between > and <); ui2.txt the same for texts between '…'
  ui3.txt        German pieces inside longer interface texts <TAB> Russian (replaced in the program's lines only, not in the word data)
  plural.txt     noun, plural   ·   loc.txt  place word, prepositional, instrumental
English meanings come from tools/debild/english.txt."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
A1 = 'var SCENEWORDS={},PICT={};'
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
V3 = {'刷':'чистит щёткой','撕':'рвёт','折':'ломает','滑倒':'поскальзывается','抱':'обнимает','吹':'дует','鼓掌':'хлопает','踢':'пинает','挂':'вешает','爬':'лезет','做饭':'готовит','吃':'ест','喝':'пьёт','洗碗':'моет посуду','看书':'читает книгу','写':'пишет','学习':'учится','睡觉':'спит','打电话':'звонит по телефону','看电视':'смотрит телевизор','看报纸':'читает газету',
 '弹吉他':'играет на гитаре','唱歌':'поёт','跳舞':'танцует','画画':'рисует','拍照':'фотографирует','钓鱼':'ловит рыбу','散步':'гуляет','走路':'идёт пешком','跑步':'бегает','遛狗':'гуляет с собакой','骑自行车':'едет на велосипеде',
 '等':'ждёт','过马路':'переходит улицу','购物':'делает покупки','付款':'платит','浇花':'поливает цветы','打扫':'убирает','叠衣服':'складывает одежду','刷牙':'чистит зубы','洗脸':'умывается',
 '梳头发':'причёсывается','洗澡':'принимает душ','上课':'ведёт урок','聊天':'болтает','休息':'отдыхает','玩':'играет','哭':'плачет','笑':'смеётся','工作':'работает','试穿':'примеряет одежду','打针':'делает укол',
 '跳':'прыгает','取钱':'снимает деньги','存钱':'кладёт деньги на счёт','检票':'показывает билет','发邮件':'пишет электронное письмо','签字':'подписывает','打印':'печатает','复印':'копирует','开会':'сидит на совещании','讨论':'обсуждает','放风筝':'запускает воздушного змея', '弹钢琴':'играет на пианино', '下棋':'играет в шахматы', '玩游戏':'играет в видеоигру', '上网':'сидит в интернете', '种花':'сажает цветы', '穿衣服':'одевается', '检查':'осматривает', '帮忙':'помогает', '观察':'наблюдает', '送货':'доставляет посылку', '推':'толкает', '拉':'тянет', '爬山':'лезет на гору', '切':'режет', '打开':'открывает', '关':'закрывает', '拿':'берёт', '放':'ставит', '搬':'несёт', '给':'даёт', '接':'ловит', '扔':'бросает', '听':'слушает', '问':'спрашивает', '起床':'встаёт', '锻炼':'тренируется', '洗衣服':'стирает бельё', '旅行':'путешествует', '开车':'ведёт машину', '挥手':'машет рукой', '听音乐':'слушает музыку', '看手机':'смотрит в телефон', '倒':'наливает', '称':'взвешивает', '指':'показывает рукой', '问路':'спрашивает дорогу', '看地图':'смотрит на карту', '想':'думает', '修理':'чинит', '点菜':'заказывает еду', '排队':'стоит в очереди', '上车':'садится в автобус', '打车':'ловит такси', '停车':'паркуется', '脱':'снимает одежду', '戴':'надевает', '扫':'подметает', '擦':'вытирает', '拖地':'моет пол', '游泳':'плавает'}
# what a person does to a thing of the picture (photos.txt: P … >thing): the sentence form with … for the thing (accusative)
VO = {'擦': 'вытирает …', '切': 'режет …', '打开': 'открывает …', '关': 'закрывает …', '拿': 'берёт …', '推': 'толкает …', '拉': 'тянет …', '搬': 'несёт …', '扔': 'бросает …', '接': 'ловит …', '倒': 'наливает …', '称': 'взвешивает …', '修理': 'чинит …', '戴': 'надевает …', '脱': 'снимает …', '吃': 'ест …', '吹': 'задувает …', '踢': 'пинает …', '挂': 'вешает …', '放': 'кладёт …', '指': 'показывает на …', '喝': 'пьёт …', '看书': 'читает …', '浇花': 'поливает …', '拍照': 'фотографирует …', '洗碗': 'моет …', '撕': 'рвёт …', '折': 'ломает …'}
ACC = '\u0301'
def tsv(f):
    return [l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, f), encoding='utf-8') if '\t' in l]
def gloss(m):
    x = re.sub(r'\s+', ' ', re.sub(r'\s*\([^)]*\)', '', re.split(r'[;|]', m)[0])).strip()
    return '' if re.search('[一-鿿]', x) else x
def gender(word, flag):
    if flag: return {'м': 'm', 'ж': 'f', 'с': 'n', 'мн': 'p'}[flag]
    ws = word.replace(ACC, '').split(' '); w = ws[0]
    if len(ws) > 1:
        for e, g in (('ая', 'f'), ('яя', 'f'), ('ый', 'm'), ('ий', 'm'), ('ой', 'm'), ('ое', 'n'), ('ее', 'n'), ('ые', 'p'), ('ие', 'p')):
            if w.endswith(e): return g
    if w.endswith('мя'): return 'n'
    if w[-1] in 'ая': return 'f'
    if w[-1] in 'оеё': return 'n'
    assert w[-1] not in 'ьиыую', 'gender flag missing: ' + word
    return 'm'
def main():
    s = open(os.path.join(ROOT, 'apps', 'zhv.html'), encoding='utf-8').read()
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'zhv', 'mw')); import mw; s = mw.strip(s)   # Chinese measure words are for 看图 only
    db, _ = json.JSONDecoder().raw_decode(s[s.index('var DB=') + 7:])
    ex, _ = json.JSONDecoder().raw_decode(s[s.index('var EXTRA=') + 10:])
    de = {}
    for e in db['v']:
        if e.get('src') != 'func': de.setdefault(e['h'], gloss(e['m']))   # the small words of the Chinese fill-the-gap drill are left out
    for k, v in ex.items(): de.setdefault(k, gloss(v[1]))
    raw = dict(tsv('words.txt')); raw_zh = dict(tsv('override.txt'))
    ru, gen, miss = {}, {}, []
    for h, g in de.items():
        r = raw_zh.get(h) or raw.get(g)
        if not g or r == '-': continue
        if not r: miss.append(h + ' ' + g); continue
        w, _, flag = r.partition('|'); w = re.sub(r"'", ACC, w); ru[h] = w
        if re.match(r'(der|die|das|der/die) ', g) and not re.search(r'[.?!]$', w) and (flag or not re.search(r'(ть|ться|ти|чь)$', w.split(' ')[0])): gen[w] = gender(w, flag)
    en = {k: v for k, v in tsv(os.path.join('..', 'debild', 'english.txt')) if k in ru}
    sent = dict(tsv('sentences.txt'))
    pl = {a: b.replace("'", ACC) for a, b in (l.split() for l in open(os.path.join(HERE, 'plural.txt'), encoding='utf-8') if len(l.split()) == 2)}
    loc = {a: [b, c] for a, b, c in tsv('loc.txt')}
    rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read().strip()
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    d1 = rd('ru1.js')
    px = {l.split('\t')[0]: l.rstrip('\n').split('\t')[2] for l in open(os.path.join(ROOT, 'tools', 'zhv', 'pictext.txt'), encoding='utf-8') if l.count('\t') == 2 and not l.startswith('#')}
    for k, o in (('PX', px), ('RU', ru), ('EN', en), ('RUS', sent), ('RUN', gen), ('PL', pl), ('LOC', loc), ('V3', V3), ('VO', VO)):
        assert '/*@@' + k + '@@*/{}' in d1, k
        d1 = d1.replace('/*@@' + k + '@@*/{}', j(o))
    W = "replace(/\\u0301/g,'').length"
    REP = [('<html lang="de">', '<html lang="ru">'), ('<title>中文 · 看图学词 Bildwörter</title>', '<title>Русский · Картинки</title>'),
           ("var KEY='zhv-v1'", "var KEY='rubild-v1'"), ('看图学词 <small>Bildwörter · CHINESE101</small>', 'Картинки <small>русский язык в картинках</small>'),
           ("Math.max(46,txt.length*24+18,", "Math.max(46,txt." + W + "*11.5+24,"), ("w=Math.max(46,n.length*24+18)", "w=Math.max(46,n." + W + "*11.5+24)"),
           ("lock=false;speak(q.t,q.kind==='word'?.85:.95)", "lock=false;if(!q.mute)speak(q.t,.9)"), ("speak('三，二，一！',1)", "speak('Три, два, один!',1)"),
           ("word:'狗',rel:'在'+role+'旁边'", "word:SP.dog.w,rel:''"), ("word:'画',rel:'在'+role+'前面'", "word:SP.easel.w,rel:''"),
           ('> Alle Wörter anzeigen<', '> Показать все слова<'), ('⏱ Auf Zeit spielen <small>', '⏱ Игра на время <small>'), ('🔁 Wiederholen <span', '🔁 Повторение <span'),
           ('>探索 Erkunden<', '>Смотреть<'), ('>练习 Üben<', '>Упражнения<'), ('>配对 Zuordnen<', '>Пары<'), ('<div class="qp">配对</div>', '<div class="qp">Пары</div>'), ('全对！Alles', 'Alles'),
           ("'词 Wort'", "'Слово'"), ("'提示 Hinweis'", "'Значение'"), ('59 秒 · Das', 'Das'), ('不限时 · Spiel', 'Spiel'), ('时间到！ Zeit', 'Zeit'), ('新纪录！ Neuer', 'Neuer'), ('很好！ Runde', 'Runde'), ('<p>完美！ Alles', '<p>Alles')]
    for a, b in REP:
        assert a in s, 'missing: ' + a
        s = s.replace(a, b)
    s = s.replace('HSK ', 'Уровень ')
    n_ui = 0
    assert "'" not in rd('ui.txt') + rd('ui2.txt'), 'no apostrophes in ui.txt / ui2.txt: the texts sit inside JS strings'
    for a, b in tsv('ui.txt'):
        if '>' + a + '<' in s: s = s.replace('>' + a + '<', '>' + b + '<'); n_ui += 1
        else: print('ui.txt: not found:', a)
    for l in open(os.path.join(HERE, 'ui2.txt'), encoding='utf-8'):
        a, _, b = l.rstrip('\n').partition('\t')
        if "'" + a + "'" in s: s = s.replace("'" + a + "'", "'" + b + "'"); n_ui += 1
    # ui3.txt: German pieces that stand inside longer texts (German<TAB>Russian). Only in the program's own lines, never in the word data.
    n3, lines = 0, s.split('\n')
    u3 = [l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, 'ui3.txt'), encoding='utf-8') if '\t' in l and not l.startswith('#')]
    code = [i for i, l in enumerate(lines) if not re.match(r'(var (DB|EXTRA|EXTRAEX|TILEPY|TILEMAP)=|kc\(|zc\(|z[a-z]{1,4}\(\'|[a-z]?card\(|act\(|acard\(|shp\()', l)]
    for a, b in u3:
        hit = 0
        for i in code:
            if a in lines[i]: lines[i] = lines[i].replace(a, b); hit = 1
        n3 += hit
        if not hit: print('ui3.txt: not found:', a)
    s = '\n'.join(lines)
    assert s.count(A1) == 1 and s.count(A2) == 1
    s = s.replace(A1, '/*<rubild>*/\n' + d1 + '\n/*</rubild>*/\n' + A1).replace(A2, '/*<rubild2>*/\n' + rd('ru2.js') + '\n/*</rubild2>*/\n' + A2)
    # the recognise-first order (tools/zhv/order) has to wrap this drill's own question engine: move its block behind ours
    mo = re.search(r'/\*<zhv-order>\*/.*?/\*</zhv-order>\*/\n', s, flags=re.S)
    if mo: s = s.replace(mo.group(0), '').replace(A2, mo.group(0) + A2)
    open(os.path.join(ROOT, 'apps', 'rubild.html'), 'w', encoding='utf-8').write(s)
    print('apps/rubild.html:', len(s) // 1024, 'KB ·', len(ru), 'words ·', len(gen), 'nouns ·', len(sent), 'sentences ·', len(pl), 'plurals ·', n_ui, 'interface texts', '· MISSING ' + ', '.join(miss) if miss else '')
if __name__ == '__main__':
    main()
