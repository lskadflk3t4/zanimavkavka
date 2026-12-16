"""句型 · 📺 sections (December 2026): practice for what the video series Chinese Grammar Simplified teaches
and the drills had little or none of (see the 💡 section "One character, many jobs").
Items use the same helpers as zhpat_data.py; the find & fix items (vx) use the format of zhpat_fix.py."""
from build import B, M, E, T

SECS = [
 ('v1', '📺 就 · arrow & rocket', '就 = exactly · then · as soon as · earlier · only · even if · 想买什么就买什么 · 不是…就是 · 坏了就坏了', 'jiu-jobs'),
 ('v2', '📺 才 · 只', '才 = not until · only · this one actually · 只有…才 / 只要…就 · 只好 · 只不过', 'cai-jobs'),
 ('v3', '📺 有 family', '有的 / 一些 · 所有…都 · 有一点 / 一点 · 有意思 / 有兴趣 · 还有 · 有关', 'you-family'),
 ('v4', '📺 过 · 起来', '过马路 · 过生日 · 过得好吗 · V过 · 过奖 · 站起来 · 笑起来 · 存起来 · 想起来 · 看起来', 'guo-jobs'),
 ('v5', '📺 都 · question words · 一…都不', '猫我们都喜欢 · 谁都 · 什么都 · 哪本都 · 怎么都 · 一个都不 · 连…都 · 甚至', 'qword-indef'),
 ('v6', '📺 多 少 再 又 · 越', '多写了一个字 · 少点了一个菜 · 再 / 又 · 多吃一点 · 越来越 · 越看越想买', 'duo-shao-v'),
 ('v7', '📺 次 · 多久 · how long', '滑了三次雪 · 去中国一次 · 遍 / 下 / 趟 · 每次…都 · 多久…一次 · 学了三年 · 两年没…了', 'freq-comp'),
 ('v8', '📺 叠词 Doubling', '天天 · 看看 · 练习练习 · 大大的 · 大大小小 · 一本本 · 好好 · 热闹热闹', 'redup-more'),
 ('v9', '📺 补语 up close', '买了一个蛋糕回来 · 走路回来 · 拿过笔来 · 看得见 / 吃不完 · 高兴得很 · 难过得哭了 · 看错 / 看到', 'compound-dir'),
 ('v10', '📺 对 为 给 · 方位 · 的', '对…有兴趣 / 满意 / 好奇 · 为…高兴 · 为了 · 给…打电话 · 在…的东边 · 往左拐 · 妈妈买的领带', 'dui'),
 ('v11', '📺 HSK 5–6 · 就 & 才 words', '就此 · 就近 · 就地 · 就医 · 就业 · 将就 / 迁就 · 人才 · 天才 · idioms', 'jiu-verbs'),
 ('vx', '📺 找错 Traps', 'tap the mistake and fix it: the classic traps of these patterns, and the slips in the videos themselves', 'pictures'),
]

ITEMS = {
# ---------------------------------------------------------------- 就
'v1': [
 M('That one IS Taylor.', '那个＿是泰勒{lè}。', '就|才|都', card='jiu-jobs', note='就 + 是 points like an arrow: exactly that one.'),
 M('As soon as he gets home he has dinner.', '他一回家＿吃晚饭。', '就|才|也', card='yi-jiu', note='一…就 = as soon as.'),
 M('He got up as early as six today.', '他今天六点＿起床了。', '就|才|再', card='jiu-cai', note='Earlier than expected → 就 (with 了).'),
 M('I knew that long ago.', '我早＿知道了。', '就|才|都', card='jiu-jobs', note='早就…了 = long ago, already.'),
 M('Everyone forgot — only I remembered.', '大家都忘了，＿我还记得。', '就|才|只', card='jiu-jobs',
   note='就 + person = only (spoken). 只有我还记得 says the same; a bare 只 can\'t stand before 我.'),
 M('Eat whatever you like.', '你想吃什么＿吃什么。', '就|才|都', card='qword-indef', note='想 V 什么就 V 什么 = whatever.'),
 M('This computer is either Dad\'s or Mom\'s.', '这个电脑不是爸爸的，＿是妈妈的。', '就|才|还', card='bushi-jiushi', note='不是 A 就是 B = either A or B.'),
 M('Even if it rains, I\'m going.', '就算下雨，我＿要去。', '也|就|才', card='jishi', note='就算 / 就是 / 即使 … 也.'),
 M('Even he doesn\'t know.', '就连他＿不知道。', '都|就|才', card='lian-dou', note='(就)连 + noun + 都 / 也.'),
 B('If it\'s broken, so be it — I\'ll buy a new one.', ['坏了', '就', '坏了', '，', '我', '再', '买', '一个'], ans=['坏了就坏了，我再买一个。'], card='v-jiu-v',
   note='V 了就 V 了 = so what, it doesn\'t matter.'),
 B('As long as you practise, you\'ll learn it well.', ['只要', '你', '多', '练习', '，', '就', '能', '学好'], dec=['才'],
   ans=['只要你多练习，就能学好。'], card='zhiyao', note='只要…就 = as long as.'),
 B('After eating he plays on the computer.', ['他', '吃完饭', '就', '玩', '电脑'], card='jiu-jobs', note='Sequence: first this, 就 then that.'),
 T('I\'ll be right there.', ['我马上就来。', '我马上就到。'], card='jiu', note='马上就 = right away.'),
 T('Go wherever you want.', ['你想去哪儿就去哪儿。', '你想去哪里就去哪里。'], card='qword-indef', note='Same question word twice, 就 in the middle.'),
 E('Oh sure, only YOU are clever!', '就你聪明！', True, card='jiu-jobs', note='就 + person, said sarcastically: "only you".'),
 E('Even if you don\'t say it, I know.', '就算你不说，我就知道。', False, '就算你不说，我也知道。', card='jishi', note='就算 pairs with 也.'),
],
# ---------------------------------------------------------------- 才 只
'v2': [
 M('He didn\'t come until ten.', '他十点＿来。', '才|就|再', card='jiu-cai', note='Later than expected → 才, and no 了.'),
 M('She\'s only twenty.', '她＿二十岁。', '才|就|都', card='cai-jobs', note='才 + number = only.'),
 M('I read all day but only got through twenty pages.', '我看了一天书，可是＿看了二十页。', '才|就|又', card='cai-jobs', note='Less than expected → 才.'),
 M('That one isn\'t hers — THIS one is.', '那本不是她的，这本＿是。', '才|就|也', card='cai-jobs', note='才是 = actually, THIS is the one.'),
 M('Only if you go to China can you see the Great Wall.', '只有去中国，＿能看到长城。', '才|就|都', card='zhiyou-cai', note='只有…才.'),
 M('As long as you come, I\'ll treat you to dinner.', '只要你来上海，我＿请你吃饭。', '就|才|都', card='zhiyao', note='只要 (as long as)…就.'),
 M('You weren\'t in, so I had to come back the next day.', '你不在，我＿第二天再来。', '只好|只是|只要', card='zhihao', note='只好 = had no choice but to.'),
 M('The car is nice — it\'s just too expensive.', '那辆车很好，＿太贵了。', '只是|只好|只有', card='zhi', note='只是 / 只不过 = it\'s just that.'),
 B('He only found the book after trying lots of shops.', ['他', '去了', '很多', '家', '书店', '才', '买到', '这本书'], dec=['了'], card='cai-jobs',
   note='After a lot of effort → 才.'),
 B('I only like Chinese films.', ['我', '只', '喜欢', '看', '中国', '电影'], dec=['只有'], card='zhi', note='只 goes before the verb.'),
 T('He didn\'t go to bed until midnight.', ['他十二点才睡觉。', '他半夜十二点才睡觉。', '他夜里十二点才睡觉。', '他十二点才睡。'], card='jiu-cai', note='No 了 with this 才.'),
 E('He didn\'t come until eight.', '他八点才来了。', False, '他八点才来。', card='jiu-cai', note='才 (late) takes no 了.'),
 M('Who\'s a genius? — Lucy is a genius.', '露西是一个＿。', '天才|刚才|才能', card='cai-jobs', note='天才 = genius; 刚才 = just now.'),
 M('I just finished it a moment ago.', '我＿看完。', '刚才|天才|人才', card='cai-jobs', note='刚才 = just now.'),
],
# ---------------------------------------------------------------- 有
'v3': [
 M('Some people like tea, some like coffee.', '＿人喜欢喝茶，有的人喜欢喝咖啡。', '有的|一些|所有', card='you-family', note='有的…有的… = some … others.'),
 M('I have some Chinese friends.', '我有＿中国朋友。', '一些|有的|所有', card='you-family', note='一些 = an amount; 有的 = part of a group.'),
 M('All the coffee here — we\'ve had it.', '这里＿咖啡我们都喝过。', '所有的|有的|一些', card='dou', note='所有 + noun, then 都.'),
 M('Today I\'m a bit busy.', '今天我＿忙。', '有一点|一点|是一点', card='youdianr', note='a bit + adjective = 有一点(儿).'),
 M('Have a little water.', '喝＿水吧。', '一点|有一点|有点儿', card='yidianr', note='a little + noun = 一点(儿).'),
 M('This book is interesting.', '这本书很＿。', '有意思|有兴趣|兴趣', card='you-family', note='A thing is 有意思 (or 有趣).'),
 M('I\'m interested in Chinese music.', '我对中国音乐很＿。', '有兴趣|有意思|有趣', card='you-family', note='A person 对…有兴趣.'),
 M('The coffee here is good. And the music isn\'t bad either.', '这里的咖啡很好，＿，音乐也不错。', '还有|和|跟', card='he-and', note='和 links nouns, not sentences; 还有 can.'),
 M('His illness is related to smoking.', '他的病跟抽烟＿。', '有关|关于|对', card='youguan', note='A 跟 B 有关.'),
 B('I\'m looking for books about Chinese history.', ['我', '在', '找', '有关', '中国', '历史', '的', '书'], card='youguan', note='有关 + topic + 的 + noun.'),
 B('All the students came.', ['所有的', '学生', '都', '来了'], card='dou', note='所有 needs 都 later in the sentence.'),
 B('I\'m starting to like that café a bit.', ['我', '有一点', '喜欢', '那个', '咖啡店'], dec=['一点'], card='youdianr', note='有一点 can also go before feeling verbs.'),
 T('There\'s someone looking for you.', ['有人找你。', '有人在找你。'], card='you-n-v', note='有人 + verb.'),
 T('Some like it, some don\'t.', ['有的喜欢，有的不喜欢。', '有的人喜欢，有的人不喜欢。'], card='you-family'),
 E('This film is very interested.', '这个电影很有兴趣。', False, '这个电影很有意思。', card='you-family', note='A thing is 有意思; a person 有兴趣.'),
 E('All of us like cats.', '我们所有的人喜欢猫。', False, '我们所有的人都喜欢猫。', card='dou', note='所有 + subject still needs 都.'),
],
# ---------------------------------------------------------------- 过 起来
'v4': [
 M('Look both ways when you cross the road.', '＿马路的时候要小心。', '过|走过|经过了', card='guo-jobs', note='过马路 = cross the road.'),
 M('How are you getting on these days?', '你最近＿得好吗？', '过{guò}|做|生活', card='guo-jobs', note='过得好吗 = how\'s life treating you?'),
 M('We celebrated Grandma\'s birthday yesterday.', '昨天我们给奶奶＿生日了。', '过{guò}|做|开', card='guo-jobs', note='过生日 = celebrate a birthday.'),
 M('Time flies!', '时间＿得真快！', '过{guò}|走|跑', card='guo-jobs', note='时间过得真快.'),
 M('— You speak so well! — You flatter me.', '— 你说得真好！— 哪里哪里，＿了。', '过奖|过多|过来', card='guo-jobs', note='过奖了 = you flatter me.'),
 M('I\'ve never had Peking duck.', '我没吃＿北京烤鸭。', '过|了|着', card='guo', note='没 + V + 过 (过 stays).'),
 M('Please stand up.', '请站＿。', '起来|上来|下去', card='qilai-fig', note='Upward movement: 站起来, 坐起来.'),
 M('When she saw my clothes, she burst out laughing.', '看到我的衣服，她笑＿了。', '起来|上来|出去', card='qilai-start', note='起来 = start (suddenly).'),
 M('I\'m saving up my money.', '我要把钱存＿。', '起来|下去|出来', card='qilai-fig', note='存起来 = save up, put away.'),
 M('I remember now!', '我想＿了！', '起来|上来|过来', card='qilai-fig', note='想起来 = remember, recall.'),
 M('This sweater feels very soft.', '这件毛衣摸＿很软。', '起来|上去|下来', card='qilai-fig', note='Senses + 起来 = first impression.'),
 M('What time do you start work every day?', '你每天几点＿工作？', '开始|起来|起', card='qilai-start', note='Planned activities: 开始; 起来 is for things that start on their own.'),
 B('That shop sounds interesting.', ['那个', '商店', '听起来', '很', '有意思'], card='qilai-fig'),
 B('How much do these clothes come to in total?', ['这些', '衣服', '加起来', '一共', '多少', '钱'], ans=['这些衣服加起来一共多少钱？'], card='qilai-fig'),
 T('I\'ve never spent the Spring Festival in China.', ['我没在中国过{guò}过春节。', '我没有在中国过{guò}过春节。', '我从来没在中国过{guò}过春节。'], card='guo-jobs',
   note='过 (spend) + 过 (ever): 过过.'),
 E('What time do you start work every day?', '你每天几点工作起来？', False, '你每天几点开始工作？', card='qilai-start', note='Planned activities: 开始.'),
],
# ---------------------------------------------------------------- 都 question words 一…都不
'v5': [
 B('We like all cats.', ['猫', '我们', '都', '喜欢'], ans=['猫我们都喜欢。', '我们喜欢所有的猫。'], dec=['所有'], card='dou',
   note='To cover the object, put it before 都 (or say 我们喜欢所有的猫).'),
 B('He knows everyone.', ['他', '谁', '都', '认识'], card='qword-indef', note='Object question word → before 都.'),
 B('I don\'t want to go anywhere.', ['我', '哪儿', '都', '不', '想', '去'], ans=['我哪儿都不想去。', '我哪儿也不想去。'], card='qword-indef'),
 B('Before, he found nothing interesting.', ['以前', '他', '觉得', '什么', '都', '没', '意思'], ans=['以前他觉得什么都没意思。'], card='qword-indef'),
 B('I love every Chinese dish.', ['中国菜', '我', '哪个', '都', '爱', '吃'], ans=['中国菜我哪个都爱吃。'], card='qword-indef', note='哪 + MW + 都; long noun first.'),
 B('I can\'t fall asleep, whatever I do.', ['我', '怎么', '都', '睡不着'], ans=['我怎么都睡不着。', '我怎么也睡不着。'], card='qword-indef', note='怎么都 + negative = no matter how.'),
 B('I don\'t like a single one of these books.', ['这些', '书', '我', '一本', '都', '不', '喜欢'], ans=['这些书我一本都不喜欢。', '这些书我一本也不喜欢。'], card='yi-dou-bu'),
 B('Not one person in my family can cook.', ['我家', '的', '人', '一个', '都', '不会', '做饭'], ans=['我家的人一个都不会做饭。', '我家的人一个也不会做饭。'], card='yi-dou-bu'),
 B('I can even make French food.', ['我', '连', '法国菜', '都', '会', '做'], ans=['我连法国菜都会做。', '我连法国菜也会做。'], card='lian-dou', note='连 + object goes before 都 and the verb.'),
 B('Even my dad can make hamburgers.', ['连', '我', '爸爸', '都', '会', '做', '汉堡包'], ans=['连我爸爸都会做汉堡包。', '连我爸爸也会做汉堡包。'], card='lian-dou'),
 M('I like Chinese, French, even English food.', '我爱吃中国菜、法国菜，＿英国菜。', '甚至|连|就', card='shenzhi', note='甚至 + noun / verb phrase, no 都 needed for an object.'),
 M('Dad, Mom, even I love Chinese food.', '爸爸、妈妈，甚至是我，＿爱吃中国菜。', '都|也是|就', card='shenzhi', note='With a subject list, 都 sums it up.'),
 M('He didn\'t say a single word.', '他一句话＿没说。', '都|就|才', card='yi-dou-bu'),
 T('Everyone knows.', ['谁都知道。', '大家都知道。', '人人都知道。'], card='qword-indef'),
 T('I\'m not hungry at all.', ['我一点儿也不饿。', '我一点儿都不饿。', '我一点也不饿。', '我一点都不饿。'], card='yidian-ye-bu'),
 E('We like all cats.', '我们都喜欢猫。', False, '猫我们都喜欢。 / 我们喜欢所有的猫。', card='dou',
   note='我们都喜欢猫 = we ALL like cats. 都 sums up what stands before it.'),
],
# ---------------------------------------------------------------- 多 少 再 又 越
'v6': [
 M('You wrote one character too many.', '你＿写了一个字。', '多|再|又', card='duo-shao-v', note='多 + V = one too many.'),
 M('We ordered one dish too few.', '我们＿点了一个菜。', '少|再|没', card='duo-shao-v', note='少 + V = too few.'),
 M('He wants to eat one more apple.', '他想＿吃一个苹果。', '再|又|多', card='you-zai-hai', note='再 = again / one more, still to come.'),
 M('He ate another apple.', '他＿吃了一个苹果。', '又|再|还', card='you-zai-hai', note='又 = again, already happened.'),
 M('You should drink more water.', '你要＿喝水。', '多|再|又', card='duo-shao-v', note='多 + V = do more (advice).'),
 M('Watch a bit less TV.', '＿看一点电视。', '少|不|没', card='duo-shao-v', note='少 + V + 一点.'),
 M('The waiter charged us ten yuan too much.', '服务员＿算了我们十块钱。', '多|再|又', card='duo-shao-v'),
 M('My clothes keep multiplying.', '我的衣服越来越＿了。', '多|很多|有', card='yue-lai-yue', note='越来越 + adjective — for "more things": 越来越多.'),
 M('The more I look at it, the more I like it.', '这件衣服我越看越＿。', '喜欢|买|很喜欢', card='yue-yue', note='Second 越: adjective or feeling verb, no 很.'),
 B('I speak Chinese better and better.', ['我', '的', '中文', '说得', '越来越', '好', '了'], ans=['我的中文说得越来越好了。', '我的中文说得越来越好。'], card='yue-lai-yue'),
 B('The more he looks, the more he wants to buy.', ['他', '越', '看', '越', '想', '买'], dec=['很'], card='yue-yue'),
 B('The more you read, the more you understand.', ['看', '得', '越', '多', '，', '懂', '得', '越', '多'], ans=['看得越多，懂得越多。'], card='yue-yue',
   note='Two plain actions: V 得越多, V 得越多.'),
 B('The prettier the clothes, the more expensive.', ['衣服', '越', '漂亮', '越', '贵'], card='yue-yue'),
 T('I have less and less money.', ['我的钱越来越少了。', '我的钱越来越少。'], card='yue-lai-yue', note='越来越 can\'t stand before a noun: 钱越来越少.'),
 T('Please say it again.', ['请再说一遍。', '请你再说一遍。'], card='you-zai-hai'),
 E('I have more and more clothes.', '我有越来越衣服。', False, '我的衣服越来越多了。', card='yue-lai-yue', note='越来越 + adjective: 衣服越来越多.'),
 E('The more she looks, the more she buys.', '她越看越买。', False, '她越看越想买。 / 她看得越多，买得越多。', card='yue-yue',
   note='After the second 越: an adjective or a feeling / wanting verb.'),
],
# ---------------------------------------------------------------- 次 多久 duration
'v7': [
 B('We went skiing three times this month.', ['这个月', '我们', '滑了', '三次', '雪'], ans=['这个月我们滑了三次雪。', '我们这个月滑了三次雪。'], card='freq-comp'),
 B('We went skiing three times (verb repeated).', ['我们', '滑雪', '滑了', '三次'], card='freq-comp', note='Or repeat the verb: VO + V 了 + 三次.'),
 B('I\'m going to China once next month.', ['下个月', '我', '要', '去', '中国', '一次'], ans=['下个月我要去中国一次。', '下个月我要去一次中国。', '我下个月要去中国一次。', '我下个月要去一次中国。'],
   card='freq-comp', note='With places and people, 一次 can go after them.'),
 B('I saw my friend once yesterday.', ['昨天', '我', '见了', '朋友', '一次'], ans=['昨天我见了朋友一次。', '昨天我见了一次朋友。', '我昨天见了朋友一次。', '我昨天见了一次朋友。'], card='freq-comp'),
 M('I did the exercise twice, start to finish.', '那个练习我做了两＿。', '遍|下|趟', card='ci-bian', note='遍 = all the way through.'),
 M('I knocked on the door five times.', '我敲了五＿门。', '下|遍|趟', card='mw-verb', note='下 for knocks, taps, hits.'),
 M('I made a trip to the shop.', '我去了一＿商店。', '趟|遍|下', card='ci-bian', note='趟 = a trip there and back.'),
 M('Every time I go skiing, I tell my friend.', '我每次去滑雪＿告诉朋友。', '都|就|也是', card='freq-comp', note='每次… 都….'),
 M('How often do you go to China?', '你＿去一次中国？', '多久|多少|几次', card='freq-comp', note='多久 + V + 一次 = how often.'),
 B('I go skiing twice every three weeks.', ['我', '每', '三个星期', '滑', '两次', '雪'], ans=['我每三个星期滑两次雪。', '我三个星期滑两次雪。'], card='freq-comp'),
 B('I studied kung fu for three years.', ['我', '学', '中国功夫', '学了', '三年'], card='dur-comp', note='VO + V 了 + time.'),
 B('I slept for five hours.', ['我', '睡了', '五个小时', '的', '觉{jiào}'], ans=['我睡了五个小时的觉{jiào}。', '我睡了五个小时觉{jiào}。'], card='dur-comp', note='V 了 + time + (的) + O.'),
 B('I haven\'t played the piano for two years.', ['我', '两年', '没', '弹', '钢琴', '了'], dec=['弹了'], card='dur-comp', note='No action for a time: time + 没 + V (+ 了).'),
 T('I\'ve been reading for forty minutes.', ['我看了四十分钟的书了。', '我看书看了四十分钟了。', '我看了四十分钟书了。'], card='le-double',
   note='The second 了: so far, still going.'),
 T('I haven\'t had coffee for six months.', ['我六个月没喝咖啡了。', '我半年没喝咖啡了。', '我六个月没有喝咖啡了。', '我半年没有喝咖啡了。'], card='dur-comp'),
 E('How often do you go skiing?', '你每几个星期滑一次雪？', False, '你几个星期滑一次雪？ / 你多久滑一次雪？', card='freq-comp', note='No 每 before a question word.'),
 E('I haven\'t slept for 24 hours.', '我睡觉了二十四个小时没。', False, '我二十四个小时没睡觉了。', card='dur-comp', note='Negative: the time comes first.'),
],
# ---------------------------------------------------------------- doubling
'v8': [
 M('Daniel plays with Michael every day.', '丹尼尔＿和迈克尔一起玩。', '天天|天|每|每一', card='mw-redup', note='天天 = every day.'),
 M('Everyone likes them.', '＿都喜欢他们。', '人人|人|每人们', card='mw-redup', note='人人 = everyone.'),
 M('He wants to have a look at this book.', '他想＿这本书。', '看看|看看看|看一下下', card='redup-verb', note='AA = do a little.'),
 M('Let\'s practise Chinese a bit.', '我们一起＿中文吧。', '练习练习|练练习习|练习一练习', card='redup-verb', note='Two-syllable verbs: ABAB.'),
 M('Let\'s listen to music and relax a bit.', '我们听听音乐，＿吧。', '轻松轻松|轻轻松松|很轻松', card='redup-more', note='ABAB turns the adjective into a verb.'),
 M('Let\'s have a little party with friends.', '我们和朋友一起＿吧。', '热闹热闹|热热闹闹|很热闹', card='redup-more'),
 M('There are apples of all sizes on the table.', '桌子上有＿的苹果。', '大大小小|大小大小|大大的小', card='redup-more', note='AABB of two opposites = all sorts.'),
 M('His eyes are big (and cute).', '他的眼睛＿的。', '大大|很大大|大大大', card='redup-adj', note='AA + 的: warm, vivid; no 很.'),
 M('Every one of his books is good.', '他的书＿都好看。', '本本|一本本|本', card='mw-redup', note='Doubled MW without 一 = every.'),
 M('He read the books one after another.', '他把书＿都看完了。', '一本本|本本|一本一', card='redup-more', note='一 + doubled MW = one after another.'),
 M('You should rest properly.', '你要＿休息。', '好好|好|很好', card='redup-more', note='好好 + verb = properly.'),
 B('She is happily playing football.', ['她', '在', '高高兴兴地', '踢', '足球'], ans=['她在高高兴兴地踢足球。', '她高高兴兴地踢足球。'], card='redup-adj'),
 B('Daniel likes to walk softly.', ['丹尼尔', '喜欢', '轻轻地', '走路'], card='redup-adj'),
 T('Let me have a think.', ['我想想。', '让我想想。', '我想一想。', '让我想一想。'], card='redup-verb'),
 E('Let\'s relax a bit.', '我们轻轻松松吧。', False, '我们轻松轻松吧。', card='redup-more', note='As a verb: ABAB. AABB describes.'),
 E('The room is very clean.', '房间很干干净净的。', False, '房间干干净净的。', card='redup-adj', note='Doubled adjectives can\'t take 很.'),
],
# ---------------------------------------------------------------- complements
'v9': [
 B('I bought a cake and brought it home.', ['我', '买了', '一个', '蛋糕', '回家', '来'], ans=['我买了一个蛋糕回家来。', '我买了一个蛋糕回来。'], card='compound-dir',
   note='A thing object goes before the place + 来; or: 我把蛋糕买回家来了.'),
 B('Friends took the presents upstairs.', ['朋友', '把', '礼物', '带', '上楼', '去', '了'], card='compound-dir', note='把 makes the order easy: 把 + thing + V + direction.'),
 B('Laura has come back home.', ['劳拉', '回', '家', '来', '了'], ans=['劳拉回家来了。'], card='compound-dir', note='A place goes before 来 / 去.'),
 B('Walk back here.', ['走路', '回来'], ans=['走路回来。', '走回来。'], dec=['回来路'], card='compound-dir', note='Dummy objects stay with their verb: 走路回来.'),
 B('Please bring the pen over.', ['请', '把', '笔', '拿', '过来'], ans=['请把笔拿过来。', '请拿笔过来。'], card='compound-dir'),
 M('I took the pen and brought it over.', '我拿过{guò}笔＿。', '来|去|过', card='compound-dir', note='Split form: 拿过笔来 (past action).'),
 M('Can you see me?', '你看得＿我吗？', '见|看|到见', card='potential', note='V 得 + result = can.'),
 M('I can\'t finish this watermelon.', '这个西瓜我吃＿完。', '不{bu}|没|得不', card='potential', note='V 不 + result = can\'t.'),
 M('I have too much work — I can\'t get back tomorrow.', '我工作太多，明天回＿去。', '不{bu}|没|得', card='potential'),
 M('After the show she was very, very happy.', '看完以后，她高兴得＿。', '很|太|非常', card='degree-comp', note='Adjective + 得很 = very.'),
 M('She was incredibly excited.', '她兴奋得＿。', '不{bù}得{dé}了{liǎo}|很不|太了', card='ji-le', note='得不得了 = extremely.'),
 M('She was so sad she cried.', '她难过＿哭了。', '得|地|的', card='state-comp', note='Adjective + 得 + result (so sad that she cried).'),
 M('She cried sadly.', '她难过＿哭了。', '地|得|的', card='di-adv', note='Adjective + 地 + verb = how she cried.'),
 M('I read the wrong book.', '我看＿书了。', '错|到|完', card='result-comp', note='V 错 = do by mistake.'),
 M('I finished the whole book.', '我看＿那本书了。', '完|见|错', card='res-wan', note='看完 = read to the end; 看了 alone doesn\'t say you finished.'),
 T('I can\'t hear you.', ['我听不见你。', '我听不到你。', '我听不见。', '我听不到。'], card='potential'),
 E('Can you see me? (online)', '我不可以看见你。', False, '我看不见你。', card='potential', note='不可以 = not allowed; can\'t see = 看不见.'),
],
# ---------------------------------------------------------------- 对 为 给 方位 的
'v10': [
 M('I\'m very interested in Chinese.', '我＿中文很有兴趣。', '对|给|为', card='dui', note='对 + thing + 有兴趣.'),
 M('The teacher is satisfied with him.', '老师＿他很满意。', '对|给|为', card='dui'),
 M('My daughter is curious about China.', '女儿＿中国很好奇。', '对|为|给', card='dui'),
 M('Chinese is very useful to me.', '中文＿我很有用。', '对|给|为', card='dui'),
 M('I\'m really happy for you!', '我真＿你高兴！', '为|对|给', card='wei-ti', note='为 + person + feeling = on someone\'s behalf.'),
 M('He studies hard in order to find a good job.', '＿找到好工作，他每天努力学习。', '为了|为|对', card='weile', note='为了 + purpose.'),
 M('They learn Chinese in order to make friends.', '他们学中文是＿认识新朋友。', '为了|为|对于', card='weile', note='…是为了 + purpose.'),
 M('I\'ll call you tonight.', '我晚上＿你打电话。', '给|对|为', card='gei-prep', note='给 + person + 打电话 / 写信 / 发短信.'),
 B('I bought my mom a book.', ['我', '给', '妈妈', '买了', '一本', '书'], card='gei-prep', note='Not 买妈妈一本书.'),
 M('Your passport is on the table.', '你的护照在桌子＿。', '上|上边儿的|在上', card='place-word'),
 M('France is west of Italy.', '法国在意大利的＿边。', '西|西面的|往西', card='place-word'),
 M('Walk straight ahead from here.', '我们从这儿＿前走。', '往|在|对', card='wang-xiang-chao', note='往 + direction + verb.'),
 B('Turn left at the traffic lights.', ['到了', '红绿灯', '往', '左', '拐'], ans=['到了红绿灯往左拐。', '到了红绿灯往左转。'], card='wang-xiang-chao'),
 B('Dad is wearing the tie Mom bought.', ['爸爸', '戴着', '妈妈', '买', '的', '领带'], card='de-attr', note='The whole description (妈妈买) + 的 comes before the noun.'),
 B('That boy who likes singing is playing football.', ['那个', '喜欢', '唱歌', '的', '男孩', '正在', '踢', '足球'], card='de-attr'),
 T('the restaurant where my friend works', ['我朋友工作的饭店', '朋友工作的饭店', '我朋友工作的饭馆', '朋友工作的饭馆', '我朋友工作的餐厅'], card='de-attr'),
 E('I bought her a present.', '我买她一个礼物。', False, '我给她买了一个礼物。', card='gei-prep', note='给 + person goes before the verb.'),
],
# ---------------------------------------------------------------- HSK 5–6 就 / 才 words
'v11': [
 M('Let\'s end here for today.', '大家都累了，今天＿结束吧。', '就此|就近|就地', card='jiu-prep', note='就此 = at this point.'),
 M('Let\'s find a restaurant nearby.', '我们＿找个饭馆吧。', '就近|就此|就地', card='jiu-prep', note='就近 = nearby.'),
 M('Let\'s rest right here.', '太累了，我们＿休息一下吧。', '就地|就近|就此', card='jiu-prep', note='就地 = on the spot.'),
 M('Please give your views on this question.', '请大家＿这个问题谈谈看法。', '就|对于是|为', card='jiu-prep', note='就 + topic + 谈 (formal).'),
 M('As far as I\'m concerned, I prefer climbing.', '就我＿，我更喜欢爬山。', '而言|来看说|而说', card='jiuer-yan'),
 M('Stick to the point when you argue.', '吵架的时候要＿。', '就事论事|一蹴而就|按部就班', card='jiu-prep'),
 M('Three hundred people saw a doctor here today.', '今天有三百人在这里＿。', '就医|就业|就座', card='jiu-verbs'),
 M('Please take your seats.', '请大家＿。', '就座|就医|就业', card='jiu-verbs'),
 M('Everything is ready.', '一切准备＿。', '就绪|就位|就业', card='jiu-verbs'),
 M('The food isn\'t great today — please make do.', '今天的菜不太好，你＿一下吧。', '将就|迁就|成就', card='jiu-verbs', note='将就 = put up with a thing.'),
 M('Mom wants fish today — go along with her.', '妈妈今天想吃鱼，你＿一下她吧。', '迁就|将就|成就', card='jiu-verbs', note='迁就 + person.'),
 M('My father has many achievements.', '我爸爸有很多＿。', '成就|就业|才能', card='jiu-verbs'),
 M('The company needs talented people.', '公司需要＿。', '人才|刚才|天才们的', card='cai-jobs'),
 M('You can\'t learn a language in one go.', '学语言不可能＿。', '一蹴而就|按部就班|将错就错', card='jiu-idioms'),
 M('Do it step by step, following the usual order.', '做事要＿。', '按部就班|一蹴而就|避重就轻', card='jiu-idioms'),
 M('She sings, dances and paints — so versatile.', '她会唱歌、跳舞、画画，真是＿。', '多才多艺|才疏学浅|江郎才尽', card='cai-idioms'),
 M('(modestly) I don\'t know much — please advise me.', '我＿，请大家多多指教。', '才疏学浅|多才多艺|怀才不遇', card='cai-idioms'),
 M('He\'s talented but never got a chance.', '他很有才，可惜＿。', '怀才不遇|德才兼备|人尽其才', card='cai-idioms'),
],
}

# ---------------------------------------------------------------- 📺 找错: tap the mistake, then fix it (format of zhpat_fix.py)
FIX = []


def F(en, toks, bad=None, fix=None, note='', card='', ok=False):
    FIX.append(dict(en=en, toks=toks.split('|'), bad=bad or [], fix=fix or [], note=note, card=card, ok=ok))


F('She won\'t eat chocolate.', '她|不要|吃|巧克力', [1], ['她不会吃巧克力。'], 'The negative of 会 (will) is 不会. 不要吃 = doesn\'t want to eat / don\'t eat!', 'bu-mei')
F('He isn\'t eating right now.', '他|不在|吃饭', [1], ['他没在吃饭。', '他没有在吃饭。'], 'Not doing something right now: 没(在).', 'bu-mei')
F('She was the manager in 2004.', '她|是|2004年|的|经理', [1, 2, 3], ['2004年她是经理。', '她2004年是经理。'], 'Time goes at the start: 2004年她是经理. The other order means "the 2004 manager".', 'time-place')
F('All of us like cats.', '我们|所有的人|喜欢|猫', [2], ['我们所有的人都喜欢猫。'], '所有 + subject still needs 都.', 'dou')
F('I bought a cake and brought it home.', '我|买|回家|来|了|一个|蛋糕', [2, 3, 4, 5, 6], ['我买了一个蛋糕回家来。', '我把蛋糕买回家来了。', '我买了一个蛋糕回来。'],
  'A place and a thing can\'t both follow the complement.', 'compound-dir')
F('How often do you go skiing?', '你|每|几个星期|滑|一次|雪', [1], ['你几个星期滑一次雪？', '你多久滑一次雪？'], 'No 每 before a question word.', 'freq-comp')
F('Nothing makes him happy.', '他|怎么|都|高兴', [3], ['他怎么都不高兴。', '他怎么也不高兴。'], '怎么都 goes with a negative: no matter how.', 'qword-indef')
F('There aren\'t many people in the shop today.', '今天|店里|没有|很多|人', [2, 3], ['今天店里人不多。', '今天店里的人不多。'], 'Natural Chinese: 人不多.', 'you-have')
F('Do you want tea or coffee?', '你|要|茶|或者|咖啡', [3], ['你要茶还是咖啡？'], 'A choice question: 还是.', 'haishi-huozhe')
F('I don\'t know if he\'s going or not.', '我|不|知道|他|去|还是|不去', ok=True, note='Correct: 还是 also works inside a statement, for an embedded question.', card='haishi-huozhe')
F('Would you like tea or coffee (anything)?', '你|想|喝|茶|或者|咖啡|吗', ok=True, note='Correct: a yes/no question with 吗 can use 或者.', card='haishi-huozhe')
F('It snowed today.', '今天|下了|一场|雪', ok=True, note='Correct: 场 is just the measure word for a snowfall — it doesn\'t mean "a lot".', card='mw-chang')
F('I graduate next month.', '我|下个月|快要|毕业|了', [2], ['我下个月就要毕业了。'], 'With an exact time: 就要…了, not 快要.', 'yao-le')
F('I am happy.', '我|是|高兴', [1], ['我很高兴。'], 'No 是 before an adjective.', 'zerocopula')
F('I\'m a bit tired today.', '今天|我|是|一点|累', [2, 3], ['今天我有一点累。', '今天我有点儿累。'], 'a bit + adjective = 有一点.', 'youdianr')
F('I bought him a present.', '我|买|他|一个|礼物', [1, 2], ['我给他买了一个礼物。', '我给他买一个礼物。'], '给 + person + verb + thing.', 'gei-prep')
F('I\'ll go to Shanghai before going to Beijing.', '我们|去|上海|以前|去|北京', [2, 5], ['我们去北京以前去上海。'], 'Event + 以前 = "that, and before it…": the later event goes with 以前.', 'yiqian-yihou')
F('Even if it rains, I\'m going.', '就算|下雨|，|我|就|要|去', [4], ['就算下雨，我也要去。'], '就算 pairs with 也.', 'jishi')
F('Even he doesn\'t know.', '就连|他|不|知道', [2], ['就连他都不知道。', '就连他也不知道。'], '就连 needs 都 or 也.', 'jiu-jobs')
F('He didn\'t get up until ten.', '他|十点|才|起床|了', [4], ['他十点才起床。'], '才 (late) takes no 了.', 'jiu-cai')
F('This film is interesting.', '这个|电影|很|有兴趣', [3], ['这个电影很有意思。', '这个电影很有趣。'], 'A thing is 有意思; a person 有兴趣.', 'you-family')
F('The more she looks, the more she buys.', '她|越|看|越|买', [4], ['她越看越想买。', '她看得越多，买得越多。'], 'After the second 越: adjective or feeling verb.', 'yue-yue')
F('I have more and more clothes.', '我|有|越来越|衣服', [1, 2, 3], ['我的衣服越来越多了。', '我的衣服越来越多。'], '越来越 + adjective: 衣服越来越多.', 'yue-lai-yue')
F('What time do you start work?', '你|几点|工作|起来', [2, 3], ['你几点开始工作？'], 'Planned activities: 开始.', 'qilai-start')
F('Let\'s relax a bit.', '我们|轻轻松松|吧', [1], ['我们轻松轻松吧。'], 'As a verb: ABAB.', 'redup-more')
F('I can\'t see you.', '我|不可以|看见|你', [1, 2], ['我看不见你。'], '不可以 = not allowed. Can\'t see = 看不见.', 'potential')
F('I wrote one character too many.', '我|写了|多|一个|字', [1, 2], ['我多写了一个字。'], '多 goes before the verb.', 'duo-shao-v')
F('As long as you practise, you\'ll get better.', '只要|多|练习|，|就|能|进步', ok=True, note='Correct: 只要…就 = as long as.', card='zhiyao')
