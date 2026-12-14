"""句型 · 🔀 字序 Reversed words: the same two characters in the other order make a different word (蜜蜂 bee / 蜂蜜 honey).
For each pair: a sentence for each word (the context decides the order) and one typing task.
R(word1, 'meaning1', word2, 'meaning2', 'sentence with ＿ for word1', 'English', 'sentence with ＿ for word2', 'English',
  head=True when the last character says what it is (蜜蜂 is a kind of 蜂, 蜂蜜 a kind of 蜜), note='extra tip')"""

PAIRS = []


def R(w1, m1, w2, m2, s1, e1, s2, e2, head=False, note=''):
    PAIRS.append(dict(w1=w1, m1=m1, w2=w2, m2=m2, s1=s1, e1=e1, s2=s2, e2=e2, head=head, note=note))


R('蜜蜂', 'bee', '蜂蜜', 'honey',
  '花上有一只＿。', 'There’s a bee on the flower.', '我喜欢在茶里放一点儿＿。', 'I like a little honey in my tea.', head=True)
R('牛奶', 'milk', '奶牛', 'dairy cow',
  '我早上喝一杯＿。', 'I drink a glass of milk in the morning.', '农场里有很多＿。', 'There are lots of dairy cows on the farm.', head=True)
R('故事', 'story', '事故', 'accident',
  '妈妈每天晚上给孩子讲＿。', 'Mom tells the child a story every evening.', '路上出了交通＿。', 'There was a traffic accident on the road.')
R('会议', 'meeting', '议会', 'parliament',
  '下午三点有一个＿。', 'There’s a meeting at three this afternoon.', '英国＿通过了新的法律。', 'The British parliament passed a new law.')
R('情人', 'lover', '人情', 'a favour; human kindness',
  '二月十四号是＿节。', 'February 14th is Valentine’s Day.', '他帮了我，我欠他一个＿。', 'He helped me — I owe him a favour.', head=True)
R('马上', 'right away', '上马', 'get on a horse; launch (a project)',
  '等一下，我＿来！', 'Wait a moment, I’ll be right there!', '他＿以后就骑走了。', 'He got on the horse and rode off.')
R('出发', 'set off', '发出', 'send out, give off',
  '我们明天早上八点＿。', 'We set off at eight tomorrow morning.', '这朵花＿很香的味道。', 'This flower gives off a lovely smell.')
R('实现', 'come true, achieve', '现实', 'reality',
  '希望你的梦想能＿。', 'I hope your dream comes true.', '这不是电影，这是＿。', 'This isn’t a film — this is reality.',
  note='实现 is a verb (实现梦想); 现实 is a noun or adjective.')
R('领带', 'necktie', '带领', 'lead',
  '他穿了西服，还打了＿。', 'He put on a suit and a tie.', '老师＿学生去参观博物馆。', 'The teacher leads the students on a museum visit.')
R('黄金', 'gold', '金黄', 'golden yellow',
  '＿的价格越来越贵了。', 'The price of gold keeps going up.', '秋天的树叶是＿色的。', 'Autumn leaves are golden yellow.', head=True)
R('语法', 'grammar', '法语', 'French (the language)',
  '汉语的＿不太难。', 'Chinese grammar isn’t very hard.', '她会说英语和＿。', 'She speaks English and French.', head=True,
  note='语法 = the 法 (rules) of a 语 (language); 法语 = the 语 (language) of 法国 (France).')
R('科学', 'science', '学科', 'subject, discipline',
  '他对＿很感兴趣。', 'He’s very interested in science.', '数学是我最喜欢的＿。', 'Maths is my favourite subject.', head=True)
R('中心', 'centre', '心中', 'in one’s heart',
  '我们住在城市＿。', 'We live in the city centre.', '他一直在我＿。', 'He’s always in my heart.')
R('女儿', 'daughter', '儿女', 'sons and daughters, children',
  '他们有一个＿，叫小美。', 'They have a daughter called Xiaomei.', '父母都希望＿过得好。', 'All parents want their children to have a good life.')
R('孙子', 'grandson', '子孙', 'descendants',
  '爷爷很喜欢他的小＿。', 'Grandpa adores his little grandson.', '我们要为＿后代保护环境。', 'We must protect the environment for our descendants.')
R('工人', 'worker', '人工', 'man-made, artificial',
  '这个工厂有两百个＿。', 'This factory has two hundred workers.', '这不是真的湖，是＿湖。', 'This isn’t a natural lake — it’s artificial.')
R('生产', 'produce, manufacture', '产生', 'arise, give rise to',
  '这家公司＿手机。', 'This company makes phones.', '他们之间＿了很多问题。', 'A lot of problems arose between them.',
  note='生产 = make things in a factory; 产生 = (problems, feelings, effects) come about.')
R('地下', 'underground', '下地', 'go to work in the fields; get out of bed',
  '车停在＿停车场。', 'The car is in the underground car park.', '爷爷每天早上＿干活。', 'Grandpa goes out to work in the fields every morning.')
R('车上', 'in / on the vehicle', '上车', 'get in, get on',
  '＿人太多了，没有座位。', 'The bus is packed — there are no seats.', '快＿吧，车要开了！', 'Get on, quick — the bus is leaving!',
  note='Place word after the noun (车上 = on the bus); verb + place (上车 = get on).')
R('爱心', 'compassion, a caring heart', '心爱', 'beloved, treasured',
  '她是一个很有＿的医生。', 'She’s a very caring doctor.', '这是我最＿的书。', 'This is my most treasured book.')
R('友好', 'friendly', '好友', 'good friend',
  '这里的人都很＿。', 'People here are very friendly.', '他是我的＿，我们认识二十年了。', 'He’s a good friend — we’ve known each other for twenty years.')
R('和平', 'peace', '平和', 'calm, gentle',
  '大家都希望世界＿。', 'Everyone hopes for world peace.', '他说话的语气很＿。', 'He speaks in a gentle tone.')
R('乡下', 'the countryside', '下乡', 'go to the countryside',
  '我奶奶住在＿。', 'My grandma lives in the countryside.', '医生们每个月＿给农民看病。', 'Every month the doctors go to the countryside to see farmers.')
R('白雪', 'white snow', '雪白', 'snow-white',
  '山上还有＿。', 'There’s still white snow on the mountain.', '她的衬衫是＿的。', 'Her shirt is snow-white.', head=True)
R('少年', 'teenager, youth', '年少', 'young (in years)',
  '他是一个十五岁的＿。', 'He’s a fifteen-year-old boy.', '我＿的时候不太懂事。', 'When I was young I didn’t know any better.')
R('水井', 'a well', '井水', 'well water',
  '村子里有一口＿。', 'There’s a well in the village.', '这里的人喝＿。', 'People here drink well water.', head=True)
R('合适', 'suitable (adjective)', '适合', 'to suit, to fit (verb)',
  '这件衣服你穿很＿。', 'This top fits you well.', '这个工作很＿你。', 'This job really suits you.',
  note='合适 is an adjective (no object): 很合适. 适合 is a verb and takes an object: 适合你.')
R('上头', 'above; the higher-ups', '头上', 'on one’s head',
  '这件事要问＿。', 'You’ll have to ask the higher-ups about this.', '他＿戴着一顶帽子。', 'He’s wearing a hat on his head.')
R('前面', 'ahead, in front', '面前', 'in front of (someone)',
  '银行就在＿。', 'The bank is just ahead.', '他在大家＿唱了一首歌。', 'He sang a song in front of everyone.',
  note='前面 = ahead, in the front part; 面前 = in front of someone’s face, in their presence.')
R('人家', 'other people; a household', '家人', 'family members',
  '别管＿怎么说。', 'Never mind what other people say.', '春节我要回家看＿。', 'At Spring Festival I go home to see my family.')
R('国王', 'king', '王国', 'kingdom',
  '很久以前，有一个＿和三个女儿。', 'Long ago there was a king with three daughters.', '这个＿很小，但是很有钱。', 'This kingdom is small but rich.', head=True)
R('牙刷', 'toothbrush', '刷牙', 'brush one’s teeth',
  '我忘了带＿。', 'I forgot to bring my toothbrush.', '睡觉前要＿。', 'Brush your teeth before bed.',
  note='Noun + noun: 牙刷 = a tooth-brush. Verb + object: 刷牙 = brush (the) teeth.')
R('球拍', 'racket, bat', '拍球', 'bounce a ball',
  '我买了一个新的网球＿。', 'I bought a new tennis racket.', '孩子们在院子里＿。', 'The kids are bouncing a ball in the yard.',
  note='Noun: 球拍 = a ball-bat. Verb + object: 拍球 = bounce (a) ball.')
R('书包', 'school bag', '包书', 'cover a book',
  '他的＿很重。', 'His school bag is heavy.', '开学的时候，我们用纸＿。', 'At the start of term we cover our books with paper.',
  note='Noun: 书包 = a book-bag. Verb + object: 包书 = wrap (a) book.')
R('开水', 'boiled water', '水开', 'the water boils',
  '请给我一杯＿。', 'A glass of boiled water, please.', '＿了，可以泡茶了。', 'The water’s boiling — we can make tea.')
R('明天', 'tomorrow', '天明', 'daybreak',
  '＿见！', 'See you tomorrow!', '他们一直聊到＿。', 'They talked until daybreak.')
R('山上', 'on the mountain', '上山', 'go up the mountain',
  '＿很冷，多穿点儿衣服。', 'It’s cold on the mountain — wear more layers.', '我们明天一早＿。', 'We’ll go up the mountain first thing tomorrow.',
  note='Noun + place word: 山上 = on the mountain. Verb + place: 上山 = go up the mountain.')
R('山下', 'at the foot of the mountain', '下山', 'go down the mountain',
  '＿有一个小村子。', 'There’s a little village at the foot of the mountain.', '天快黑了，我们＿吧。', 'It’s getting dark — let’s head down.')
R('前门', 'front door', '门前', 'in front of the door',
  '请从＿进来。', 'Please come in through the front door.', '他家＿有一棵大树。', 'There’s a big tree in front of his door.')
R('后门', 'back door (also: connections, “the back door”)', '门后', 'behind the door',
  '学校的＿关了。', 'The school’s back door is closed.', '钥匙挂在＿。', 'The key hangs behind the door.')
R('女子', 'woman', '子女', 'children (sons and daughters)',
  '她是这次＿比赛的第一名。', 'She won the women’s competition.', '他们有三个＿。', 'They have three children.')
R('名人', 'famous person', '人名', 'a person’s name',
  '很多＿都来参加了。', 'Lots of celebrities came.', '这个词是＿，不是地名。', 'This word is a person’s name, not a place name.', head=True)
R('鸡蛋', 'egg', '蛋鸡', 'laying hen',
  '我早饭吃了两个＿。', 'I had two eggs for breakfast.', '这个农场养了很多＿。', 'This farm keeps a lot of laying hens.', head=True)
R('牛肉', 'beef', '肉牛', 'beef cattle',
  '我想吃＿面。', 'I’d like beef noodles.', '这里养的是＿，不是奶牛。', 'These are beef cattle, not dairy cows.', head=True)
R('外国', 'foreign country', '国外', 'abroad',
  '他是＿人。', 'He’s a foreigner.', '她在＿工作了三年。', 'She worked abroad for three years.',
  note='外国 = a foreign country (外国人, 外国菜); 国外 = outside one’s own country, abroad (在国外).')
R('计算', 'calculate, work out', '算计', 'scheme against; plan carefully',
  '请帮我＿一下要多少钱。', 'Please help me work out how much it costs.', '小心，他在＿你。', 'Careful — he’s scheming against you.')
R('展开', 'unfold, spread out', '开展', 'carry out, organize (activities)',
  '他把地图＿了。', 'He unfolded the map.', '学校＿了很多活动。', 'The school organized lots of activities.')
R('彩色', 'in colour, colourful', '色彩', 'colours, hues',
  '这是一张＿照片。', 'This is a colour photo.', '这幅画的＿很美。', 'The colours in this painting are beautiful.')
