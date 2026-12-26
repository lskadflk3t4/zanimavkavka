#!/usr/bin/env python3
"""Deutsch · Bilder: makes apps/debild.html from apps/zhv.html (run after every change to 看图, i.e. after tools/zhv/phone.py).
Same pictures, German words: de1.js renames every word to its German form, de2.js brings the German questions.
The whole interface is German; only the word meanings are English. They are in english.txt (word, tab, meaning; from CC-CEDICT, corrected by hand); plurals in plural.txt."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
A1 = 'var SCENEWORDS={},PICT={};'
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
V3 = {'刷':'schrubbt','撕':'zerreißt etwas','折':'bricht etwas durch','滑倒':'rutscht aus','抱':'umarmt jemanden','吹':'bläst','鼓掌':'klatscht','踢':'kickt','挂':'hängt etwas auf','爬':'klettert','做饭':'kocht','吃':'isst','喝':'trinkt','洗碗':'spült Geschirr','看书':'liest ein Buch','写':'schreibt','学习':'lernt','睡觉':'schläft','打电话':'telefoniert','看电视':'sieht fern','看报纸':'liest Zeitung',
 '弹吉他':'spielt Gitarre','唱歌':'singt','跳舞':'tanzt','画画':'malt','拍照':'fotografiert','钓鱼':'angelt','散步':'geht spazieren','走路':'geht zu Fuß','跑步':'joggt','遛狗':'führt den Hund aus','骑自行车':'fährt Fahrrad',
 '等':'wartet','过马路':'überquert die Straße','购物':'kauft ein','付款':'bezahlt','浇花':'gießt die Blumen','打扫':'putzt','叠衣服':'legt Wäsche zusammen','刷牙':'putzt sich die Zähne','洗脸':'wäscht sich das Gesicht',
 '梳头发':'kämmt sich die Haare','洗澡':'duscht','上课':'unterrichtet','聊天':'plaudert','休息':'ruht sich aus','玩':'spielt','哭':'weint','笑':'lacht','工作':'arbeitet','试穿':'probiert etwas an','打针':'gibt eine Spritze',
 '跳':'springt','取钱':'hebt Geld ab','存钱':'zahlt Geld ein','检票':'zeigt die Fahrkarte','发邮件':'schreibt eine E-Mail','签字':'unterschreibt','打印':'druckt','复印':'kopiert','开会':'hat eine Besprechung','讨论':'diskutiert','放风筝':'lässt einen Drachen steigen', '弹钢琴':'spielt Klavier', '下棋':'spielt Schach', '玩游戏':'spielt ein Videospiel', '上网':'surft im Internet', '种花':'pflanzt Blumen', '穿衣服':'zieht sich an', '检查':'untersucht', '帮忙':'hilft', '观察':'beobachtet', '送货':'liefert ein Paket', '推':'schiebt', '拉':'zieht', '爬山':'klettert auf den Berg', '切':'schneidet', '打开':'macht auf', '关':'macht zu', '拿':'nimmt etwas', '放':'stellt etwas ab', '搬':'trägt etwas', '给':'gibt etwas', '接':'fängt', '扔':'wirft', '听':'hört zu', '问':'fragt', '起床':'steht auf', '锻炼':'trainiert', '洗衣服':'wäscht Wäsche', '旅行':'reist', '开车':'fährt Auto', '挥手':'winkt', '听音乐':'hört Musik', '看手机':'schaut aufs Handy', '倒':'gießt etwas ein', '称':'wiegt etwas', '指':'zeigt auf etwas', '问路':'fragt nach dem Weg', '看地图':'schaut auf die Karte', '想':'denkt nach', '修理':'repariert etwas', '点菜':'bestellt Essen', '排队':'steht Schlange', '上车':'steigt ein', '打车':'ruft ein Taxi', '停车':'parkt', '脱':'zieht etwas aus', '戴':'setzt etwas auf', '扫':'fegt', '擦':'wischt ab', '拖地':'wischt den Boden', '游泳':'schwimmt'}
# what a person does to a thing of the picture (photos.txt: P … >thing): the sentence form with … for the thing (accusative)
VO = {'擦': 'wischt … ab', '切': 'schneidet …', '打开': 'macht … auf', '关': 'macht … zu', '拿': 'nimmt …', '推': 'schiebt …', '拉': 'zieht …', '搬': 'trägt …', '扔': 'wirft …', '接': 'fängt …', '倒': 'gießt … ein', '称': 'wiegt …', '修理': 'repariert …', '戴': 'setzt … auf', '脱': 'zieht … aus', '吃': 'isst …', '吹': 'bläst … aus', '踢': 'kickt …', '挂': 'hängt … auf', '放': 'legt … hin', '指': 'zeigt auf …', '喝': 'trinkt …', '看书': 'liest …', '浇花': 'gießt …', '拍照': 'fotografiert …', '洗碗': 'spült …', '撕': 'zerreißt …', '折': 'bricht … durch'}
def english(keys):
    en = dict(l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, 'english.txt'), encoding='utf-8') if '\t' in l)
    return {k: en[k] for k in keys if k in en}
def main():
    s = open(os.path.join(ROOT, 'apps', 'zhv.html'), encoding='utf-8').read()
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'zhv', 'mw')); import mw; s = mw.strip(s)   # Chinese measure words are for 看图 only
    db, _ = json.JSONDecoder().raw_decode(s[s.index('var DB=') + 7:])
    ex, _ = json.JSONDecoder().raw_decode(s[s.index('var EXTRA=') + 10:])
    keys = list(dict.fromkeys([e['h'] for e in db['v'] if e.get('src') != 'func'] + list(ex)))
    en = english(keys)
    pl = dict(l.split() for l in open(os.path.join(HERE, 'plural.txt'), encoding='utf-8') if len(l.split()) == 2)
    rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read().strip()
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    px = {l.split('\t')[0]: l.rstrip('\n').split('\t')[1] for l in open(os.path.join(ROOT, 'tools', 'zhv', 'pictext.txt'), encoding='utf-8') if l.count('\t') == 2 and not l.startswith('#')}
    px = {k: v for k, v in px.items() if k != v}
    d1 = rd('de1.js').replace('/*@@EN@@*/{}', j(en)).replace('/*@@PX@@*/{}', j(px)).replace('/*@@PL@@*/{}', j(pl)).replace('/*@@V3@@*/{}', j(V3)).replace('/*@@VO@@*/{}', j(VO)).replace('/*@@NOFN@@*/[]', j([e['h'] for e in db['v'] if e.get('src') == 'func']))
    REP = [('<html lang="de">', '<html lang="de">', 1), ('<title>中文 · 看图学词 Bildwörter</title>', '<title>Deutsch · Bilder</title>', 1),
           ("var KEY='zhv-v1'", "var KEY='debild-v1'", 1), ('看图学词 <small>Bildwörter · CHINESE101</small>', 'Bildwörter <small>Deutsch in Bildern</small>', 1),
           ("Math.max(46,txt.length*24+18,", "Math.max(46,txt.length*11.5+24,", 1), ("w=Math.max(46,n.length*24+18)", "w=Math.max(46,n.length*11.5+24)", 1),
           ("lock=false;speak(q.t,q.kind==='word'?.85:.95)", "lock=false;if(!q.mute)speak(q.t,.9)", 1), ("speak('三，二，一！',1)", "speak('Drei, zwei, eins!',1)", 1),
           ("word:'狗',rel:'在'+role+'旁边'", "word:SP.dog.w,rel:''", 1), ("word:'画',rel:'在'+role+'前面'", "word:SP.easel.w,rel:''", 1),
           ('>探索 Erkunden<', '>Erkunden<', 1), ('>练习 Üben<', '>Üben<', 1), ('>配对 Zuordnen<', '>Zuordnen<', 1), ('<div class="qp">配对</div>', '<div class="qp">Zuordnen</div>', 1), ('全对！Alles', 'Alles', 1),
           ("'词 Wort'", "'Wort'", 1), ("'提示 Hinweis'", "'Bedeutung'", 1), ('59 秒 · Das', 'Das', 1), ('不限时 · Spiel', 'Spiel', 1), ('时间到！ Zeit', 'Zeit', 1), ('新纪录！ Neuer', 'Neuer', 1), ('很好！ Runde', 'Runde', 1), ('<p>完美！ Alles', '<p>Alles', 1)]
    for a, b, n in REP:
        assert s.count(a) >= n, 'missing: ' + a
        s = s.replace(a, b)
    s = s.replace('HSK ', 'Stufe ')
    # texts that still spoke of Chinese (voice, search box, levels, Anki deck): German wording for this drill
    POST = [('keine chinesische Stimme', 'keine deutsche Stimme'), ('deshalb hier das Pinyin', 'deshalb hier als Text'), (' – diesmal ohne Schriftzeichen', ''),
            ('placeholder="Suche: 汉字, Pinyin oder Deutsch"', 'placeholder="Suche: Wort oder Bedeutung"'), ('HSK-Niveau', 'Niveau'),
            ('Niveaus nach dem neuen Stufe 3.0 (Prüfungsprogramm vom November 2025). ', 'Die Niveaus gehen von häufigen zu seltenen Wörtern. '),
            ('(练习 Üben)', '(Üben)'), (' (abstrakte Wörter wie 于是, 减少, 一旦)', ' (abstrakte Wörter)'), ('中文::看图 Bildwörter', 'Deutsch::Bilder')]
    for a, b in POST:
        assert a in s, 'missing: ' + a
        s = s.replace(a, b)
    assert s.count(A1) == 1 and s.count(A2) == 1
    s = s.replace(A1, '/*<debild>*/\n' + d1 + '\n/*</debild>*/\n' + A1).replace(A2, '/*<debild2>*/\n' + rd('de2.js') + '\n/*</debild2>*/\n' + A2)
    # the recognise-first order (tools/zhv/order) has to wrap this drill's own question engine: move its block behind ours
    mo = re.search(r'/\*<zhv-order>\*/.*?/\*</zhv-order>\*/\n', s, flags=re.S)
    if mo: s = s.replace(mo.group(0), '').replace(A2, mo.group(0) + A2)
    open(os.path.join(ROOT, 'apps', 'debild.html'), 'w', encoding='utf-8').write(s)
    print('apps/debild.html:', len(s) // 1024, 'KB ·', len(en), 'of', len(keys), 'words with an English meaning ·', len(pl), 'plurals')
if __name__ == '__main__':
    main()
