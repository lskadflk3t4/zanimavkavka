"""介词 · Prepositions: one more section, 更多介词 (the 16 prepositions of the spoken-grammar list that the drill didn't have yet).
Everything already in apps/zhprep.html stays as it is; the page gets the new engine (decoys, typing, 🔊, 💡 Explain, jump),
a 💡 card for each old section, and section 16 of the list at the end of its Rules."""
import json, os, re
from build import B, M, E, T

SEC = ('more', '更多介词 More prepositions', '按照 照 根据 凭 靠 由 通过 经过 随着 沿着 顺着 冲 拿 管…叫 至于 来自', 'anzhao')
OLD_CARDS = {'order': 'prep-intro', 'pick': 'prep-intro', 'gd': 'duiyu', 'loc': 'place-word', 'en': 'wei-ti', 'err': 'prep-intro'}

ITEMS = {'more': [
 M('Take the medicine on time.', '＿时吃药。', '按|照|靠', card='anzhao', note='按时 = on time (按 = according to).'),
 M('Do it according to the rules.', '＿照规定做。', '按|根|凭', card='anzhao', note='按照 + rule / plan / order.'),
 M('Do as I say.', '＿我说的做。', '照|靠|由', card='anzhao', note='照 = according to (spoken): 照我说的做.'),
 M('According to the forecast, it will rain tomorrow.', '＿天气预报，明天下雨。', '根据|按照|通过', card='anzhao', note='根据 + a source of information.'),
 M('On what grounds?', '＿什么？', '凭|靠|由', card='ping-chen', note='凭什么？ = What gives you the right? (a bit rude).'),
 M('He earns money on his own.', '他＿自己赚钱。', '靠|凭|由', card='ping-chen', note='靠 = rely on: 靠自己, 靠父母.'),
 M('I’m in charge of this.', '这件事＿我负责。', '由|被|靠', card='you-prep', note='由 + person + 负责 / 决定: who is responsible.'),
 M('I found the job through a friend.', '我＿朋友找到了工作。', '通过|经过|随着', card='tongguo', note='通过 = by means of, through (a person, a method).'),
 M('Grab some water when you pass the supermarket.', '＿超市的时候买点儿水。', '经过|通过|沿着', card='tongguo', note='经过 = pass by / through a place.'),
 M('As he got older, he got quieter.', '＿年龄增长，他越来越安静。', '随着|顺着|跟着', card='suizhe', note='随着 = along with, as (something changes).'),
 M('Go straight along this road.', '＿这条路一直走。', '沿着|随着|经过', card='yanzhe'),
 M('Follow the river and you’ll get there.', '＿河走就到了。', '顺着|随着|通过', card='yanzhe', note='顺着 = following (a road, a river, a line).'),
 M('He yelled at me.', '他＿我大喊。', '冲|向|对于', card='ping-chen', note='冲 chòng = at, toward (spoken, often angry).'),
 M('I can’t do anything with him.', '我＿他没办法。', '拿|把|靠', card='prep-intro', note='拿…没办法 = can’t handle someone.'),
 M('We call him Lao Wang.', '我们＿他叫老王。', '管|把|让', card='badang', note='管 + person + 叫 + name = call someone … (spoken).'),
 M('As for money, don’t worry.', '＿钱，你别担心。', '至于|关于|对于', card='zhiyu', note='至于 switches to a new topic.'),
 M('She comes from China.', '她来＿中国。', '自|从|到', card='prep-intro', note='来自 = come from (formal; spoken: 从中国来).'),
 B('Learn from him.', ['向', '他', '学习'], dec=['对'], card='wang-xiang-chao', note='向 + person + 学习 = learn from.'),
 B('I learned it through the internet.', ['我', '通过', '网络', '学会了'], dec=['经过'], card='tongguo'),
 B('Eat it while it’s hot.', ['趁', '热', '吃', '吧'], card='ping-chen', note='趁 = while (taking the chance).'),
]}

CFG = None


def apply(root, items_of, ref_of):
    global CFG
    p = os.path.join(root, 'apps', 'zhprep.html')
    s = open(p, encoding='utf-8').read()
    i = s.find('var CFG=') + len('var CFG=')
    j = s.find('\n', i)
    cfg = json.loads(s[i:j].rstrip(';'))
    cfg['items'] = [x for x in cfg['items'] if x['sec'] != 'more']
    cfg['secs'] = [x for x in cfg['secs'] if x['id'] != 'more']
    for x in cfg['secs']:
        x.setdefault('card', OLD_CARDS.get(x['id'], 'prep-intro'))
    cfg['secs'].append(dict(id=SEC[0], t=SEC[1], d=SEC[2], card=SEC[3]))

    class D:
        pass
    D.ITEMS = ITEMS
    new = items_of(D)
    cfg['items'] += new
    mark = '\n<!--16-->'
    ref = cfg['ref'].split(mark)[0]
    cfg['ref'] = ref + mark + ref_of(['16'], 'From your spoken-grammar list: every preposition at a glance.')
    head = s[:s.rfind('<script>', 0, i)]
    eng = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'engine.js'), encoding='utf-8').read()
    txt = json.dumps(cfg, ensure_ascii=False, separators=(', ', ': ')).replace('</', '<\\/')
    out = head + '<script>\nvar CFG=' + txt + ';\n' + eng
    open(p, 'w', encoding='utf-8').write(out)
    print('apps/zhprep.html', len(out.encode()) // 1024, 'KB')
    CFG = cfg
    return len(new)
