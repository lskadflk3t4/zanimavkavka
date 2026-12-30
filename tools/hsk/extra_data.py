"""Extra data for the HSK trainer: HSK 3–4 confusable words, word partners (collocations) and measure words."""

# ---------- Confusables: HSK 3–4 word pairs (new categories next to 不/没, 了/过 …) ----------
# id: (title, explanation, [ 'before＿after | right / wrong | English | note' ])
CONF = {
 'w_yiwei': ('认为 / 以为', '认为 = to think, to hold the opinion (said seriously). 以为 = to think something that later turns out wrong: 我以为你走了 (but you hadn’t).', [
   '我＿他是中国人，原来他是日本人。 | 以为 / 认为 | I thought he was Chinese, but it turns out he’s Japanese. | The thought was wrong → 以为.',
   '我＿这个办法很好。 | 认为 / 以为 | I think this method is very good. | A considered opinion → 认为.',
   '你＿我不知道吗？ | 以为 / 认为 | Did you think I didn’t know? | You thought it, and you were wrong → 以为.',
   '老师＿学生应该多读书。 | 认为 / 以为 | The teacher thinks students should read more. | An opinion, nothing turned out wrong → 认为.',
   '我还＿今天是星期六呢！ | 以为 / 认为 | And I thought today was Saturday! | 还以为…呢 = and there I was thinking…',
   '大家都＿这个问题很重要。 | 认为 / 以为 | Everyone thinks this question is important. | 大家都认为 = it’s the general opinion.']),
 'w_jingyan': ('经验 / 经历', '经验 = experience as know-how (有经验, 工作经验). 经历 = something that happened to you (一次经历), or to go through it.', [
   '他有很多工作＿。 | 经验 / 经历 | He has a lot of work experience. | Know-how → 经验.',
   '这是一次难忘的＿。 | 经历 / 经验 | This was an unforgettable experience. | One event you lived through → 经历.',
   '你有教中文的＿吗？ | 经验 / 经历 | Do you have experience teaching Chinese? | 有…经验 = have experience of doing it.',
   '他＿了很多困难。 | 经历 / 经验 | He went through many difficulties. | Only 经历 can be a verb.',
   '她很有＿，你可以问她。 | 经验 / 经历 | She’s very experienced, you can ask her. | 很有经验 = very experienced.',
   '我想听听你在中国的＿。 | 经历 / 经验 | I’d like to hear about your time in China. | What happened to you there → 经历.']),
 'w_turan': ('突然 / 忽然', 'Both mean “suddenly” before a verb. Only 突然 is also an adjective: 很突然, 太突然了, 突然的消息.', [
   '这件事太＿了。 | 突然 / 忽然 | This is too sudden. | After 太 / 很 you need the adjective → 突然.',
   '这个消息很＿，大家都没想到。 | 突然 / 忽然 | The news was very sudden; nobody expected it. | 很 + adjective → 突然.',
   '这是一个＿的决定。 | 突然 / 忽然 | This is a sudden decision. | Before 的 + noun only 突然 works.',
   '他走得太＿了。 | 突然 / 忽然 | He left so suddenly. | 得 + 太 + adjective → 突然.',
   '情况变化得很＿。 | 突然 / 忽然 | The situation changed very suddenly. | After 得很 → 突然.',
   '他的病来得很＿。 | 突然 / 忽然 | His illness came on very suddenly. | Adjective position → 突然.']),
 'w_yuanlai': ('原来 / 本来', '原来 = so that’s why / it turns out (you discover something). 本来 = originally, at first (but it changed) or “of course, it should be so”.', [
   '＿是你啊！ | 原来 / 本来 | Oh, it’s you! | You’ve just found out → 原来.',
   '我＿想去，后来有事没去。 | 本来 / 原来 | I meant to go, but something came up. | The first plan that changed → 本来.',
   '＿他是老师，怪不得懂这么多。 | 原来 / 本来 | So he’s a teacher — no wonder he knows so much. | A discovery → 原来.',
   '这件事＿就是你的错。 | 本来 / 原来 | This was your fault in the first place. | “Of course, from the start” → 本来.',
   '门没锁，＿他已经回来了。 | 原来 / 本来 | The door wasn’t locked — so he’s already back. | Finding out the reason → 原来.',
   '我们＿打算坐飞机，后来改坐火车了。 | 本来 / 原来 | We originally planned to fly, but changed to the train. | Plan at first, then changed → 本来.']),
 'w_faxian': ('发现 / 发明', '发现 = to discover, to notice something that already exists. 发明 = to invent something new.', [
   '我＿钱包不见了。 | 发现 / 发明 | I noticed my wallet was gone. | You notice it → 发现.',
   '中国人＿了纸。 | 发明 / 发现 | The Chinese invented paper. | Something new is made → 发明.',
   '他＿了一个新办法。 | 发明 / 发现 | He invented a new method. | He created it → 发明.',
   '你＿什么问题了吗？ | 发现 / 发明 | Did you notice any problems? | Noticing → 发现.',
   '我＿他今天有点儿不高兴。 | 发现 / 发明 | I noticed he’s a bit unhappy today. | 发现 + clause = notice that….',
   '电话是谁＿的？ | 发明 / 发现 | Who invented the telephone? | A new thing → 发明.']),
 'w_bangmang': ('帮助 / 帮忙', '帮助 takes an object: 帮助我, 帮助别人. 帮忙 can’t: 帮个忙, 帮我的忙, 请你帮忙.', [
   '谢谢你来＿！ | 帮忙 / 帮助 | Thanks for coming to help! | No object → 帮忙.',
   '谢谢你的＿。 | 帮助 / 帮忙 | Thank you for your help. | As a noun after 的 → 帮助.',
   '他常常＿别人。 | 帮助 / 帮忙 | He often helps others. | With an object → 帮助.',
   '要不要我＿？ | 帮忙 / 帮助 | Do you want me to help? | No object → 帮忙.',
   '大家都来＿了。 | 帮忙 / 帮助 | Everyone came to help. | No object → 帮忙.',
   '老师＿我学习中文。 | 帮助 / 帮忙 | The teacher helps me learn Chinese. | With an object → 帮助.']),
 'w_zhidao': ('知道 / 认识', '知道 = to know a fact. 认识 = to know a person or a place, to recognise (a character).', [
   '我不＿他的名字。 | 知道 / 认识 | I don’t know his name. | A fact → 知道.',
   '我＿他，他是我的同学。 | 认识 / 知道 | I know him; he’s my classmate. | A person you’ve met → 认识.',
   '你＿这个字吗？ | 认识 / 知道 | Do you recognise this character? | Recognising a character → 认识.',
   '你＿明天考试吗？ | 知道 / 认识 | Do you know there’s an exam tomorrow? | A fact → 知道.',
   '很高兴＿你。 | 认识 / 知道 | Nice to meet you. | Getting to know a person → 认识.',
   '我＿去火车站的路。 | 认识 / 知道 | I know the way to the station. | 认识路 = know the way (you recognise it).']),
 'w_canjia': ('参加 / 参观', '参加 = to take part in (a match, an exam, a meeting). 参观 = to visit and look round (a museum, a school, a factory).', [
   '明天我要＿一个比赛。 | 参加 / 参观 | Tomorrow I’m taking part in a competition. | Taking part → 参加.',
   '我们去＿了博物馆。 | 参观 / 参加 | We went to visit the museum. | Looking round a place → 参观.',
   '你＿过HSK考试吗？ | 参加 / 参观 | Have you ever taken the HSK exam? | An exam → 参加.',
   '欢迎大家来我们学校＿。 | 参观 / 参加 | Everyone is welcome to visit our school. | Visiting a place → 参观.',
   '他没有＿昨天的会议。 | 参加 / 参观 | He didn’t attend yesterday’s meeting. | A meeting → 参加.',
   '我们＿了一家工厂。 | 参观 / 参加 | We toured a factory. | A place → 参观.']),
 'w_jiejue': ('解决 / 解释', '解决 = to solve (a problem, a difficulty). 解释 = to explain (a reason, a meaning).', [
   '这个问题已经＿了。 | 解决 / 解释 | This problem has been solved. | Solving → 解决.',
   '请你＿一下这个词的意思。 | 解释 / 解决 | Please explain what this word means. | Meaning → 解释.',
   '你不用＿，我明白。 | 解释 / 解决 | You don’t need to explain, I understand. | Explaining → 解释.',
   '我们一起想办法＿困难吧。 | 解决 / 解释 | Let’s find a way to overcome the difficulty together. | 解决困难.',
   '他没有＿迟到的原因。 | 解释 / 解决 | He didn’t explain why he was late. | 解释原因.',
   '钱不能＿所有的问题。 | 解决 / 解释 | Money can’t solve every problem. | 解决问题.']),
 'w_chuandai': ('穿 / 戴', '穿 = to wear clothes and shoes (衣服, 裤子, 鞋). 戴 = to wear accessories (帽子, 眼镜, 手表).', [
   '外面冷，多＿点儿衣服。 | 穿 / 戴 | It’s cold outside, put on more clothes. | Clothes → 穿.',
   '他＿着一顶帽子。 | 戴 / 穿 | He’s wearing a hat. | A hat → 戴.',
   '我看书的时候要＿眼镜。 | 戴 / 穿 | I need to wear glasses to read. | Glasses → 戴.',
   '今天她＿了一条红裙子。 | 穿 / 戴 | She’s wearing a red skirt today. | A skirt → 穿.',
   '你＿手表了吗？ | 戴 / 穿 | Are you wearing your watch? | A watch → 戴.',
   '进门要＿鞋吗？ | 穿 / 戴 | Do I need to keep my shoes on inside? | Shoes → 穿.']),
 'w_juede': ('觉得 / 感觉', '觉得 = to think, to feel (an opinion): 我觉得他不错. 感觉 is more about the body or a feeling, and can be a noun: 我的感觉, 感觉很好.', [
   '我＿这个电影不错。 | 觉得 / 感觉 | I think this film is pretty good. | An opinion → 觉得.',
   '我对他的＿很好。 | 感觉 / 觉得 | I have a good impression of him. | As a noun → 感觉.',
   '你＿他说得对吗？ | 觉得 / 感觉 | Do you think he’s right? | An opinion → 觉得.',
   '这种＿真奇怪。 | 感觉 / 觉得 | This feeling is really strange. | After 这种 you need a noun → 感觉.',
   '跟你在一起，我的＿特别好。 | 感觉 / 觉得 | I feel great when I’m with you. | 我的 + noun → 感觉.',
   '大家都＿这个办法可以试试。 | 觉得 / 感觉 | Everyone thinks this method is worth trying. | An opinion → 觉得.']),
 'w_jieshu': ('结束 / 完成', '结束 = to end, to be over (a meeting, a match, the holidays). 完成 = to complete, to finish doing (a task, homework).', [
   '会议几点＿？ | 结束 / 完成 | What time does the meeting end? | Something comes to an end → 结束.',
   '你＿作业了吗？ | 完成 / 结束 | Have you finished your homework? | A task you do → 完成.',
   '比赛已经＿了。 | 结束 / 完成 | The match is already over. | 结束.',
   '我们按时＿了任务。 | 完成 / 结束 | We completed the task on time. | 完成任务.',
   '假期快＿了。 | 结束 / 完成 | The holidays are almost over. | 结束.',
   '这个工作他一个人＿不了。 | 完成 / 结束 | He can’t finish this job on his own. | 完成工作.']),
 'w_zhunbei': ('准备 / 打算', '准备 = to get ready, to prepare (准备好了, 准备考试, 准备晚饭). 打算 = to plan, to intend; also a noun, “plan” (你有什么打算?).', [
   '你＿好了吗？我们要走了。 | 准备 / 打算 | Are you ready? We’re leaving. | 准备好了 = ready.',
   '你以后有什么＿？ | 打算 / 准备 | What are your plans for the future? | A plan (noun) → 打算.',
   '考试前要好好＿。 | 准备 / 打算 | You should prepare well before the exam. | Getting ready → 准备.',
   '妈妈在厨房＿晚饭。 | 准备 / 打算 | Mum is getting dinner ready in the kitchen. | Preparing something → 准备.',
   '这只是我的＿，还没决定。 | 打算 / 准备 | It’s just my plan, I haven’t decided yet. | A plan (noun) → 打算.',
   '东西都＿好了。 | 准备 / 打算 | Everything is ready. | 准备好 = ready.']),
 'w_jianmian': ('见面 / 见', '见 takes an object: 见朋友, 见你. 见面 can’t: 跟朋友见面, 见了一面, 见过面.', [
   '明天我要跟朋友＿。 | 见面 / 见 | Tomorrow I’m meeting a friend. | 跟 + person + 见面: no object after it.',
   '我很想＿你。 | 见 / 见面 | I really want to see you. | With an object → 见.',
   '我们在哪儿＿？ | 见面 / 见 | Where shall we meet? | No object → 见面.',
   '我们约好了下午三点＿。 | 见面 / 见 | We’ve arranged to meet at three this afternoon. | No object → 见面.',
   '他想＿你的老师。 | 见 / 见面 | He wants to meet your teacher. | With an object → 见.',
   '我们好久没＿了。 | 见面 / 见 | We haven’t seen each other for ages. | No object → 见面.']),
 'w_daoda': ('到达 / 达到', '到达 = to arrive at a place (到达北京). 达到 = to reach a level or a goal (达到目标, 达到要求).', [
   '飞机几点＿上海？ | 到达 / 达到 | What time does the plane arrive in Shanghai? | A place → 到达.',
   '他的中文已经＿了四级水平。 | 达到 / 到达 | His Chinese has reached level 4. | A level → 达到.',
   '我们终于＿了目的地。 | 到达 / 达到 | We finally reached our destination. | A place → 到达.',
   '你的成绩没有＿要求。 | 达到 / 到达 | Your results didn’t meet the requirements. | 达到要求.',
   '火车晚上十点＿北京。 | 到达 / 达到 | The train arrives in Beijing at ten at night. | A place → 到达.',
   '为了＿目标，他每天都学习。 | 达到 / 到达 | To reach his goal he studies every day. | 达到目标.']),
}

# ---------- Word partners: which verb goes with which word ----------
# groups of verbs that learners mix up; every object fits only its own verb in the group
COLLOC = [
 {'提高': ['水平', '成绩', '质量'], '增加': ['人数', '时间'], '加强': ['管理', '联系']},
 {'解决': ['困难'], '解释': ['原因', '意思']},
 {'参加': ['比赛', '考试', '会议'], '参观': ['博物馆', '工厂']},
 {'穿': ['衣服', '裤子', '鞋'], '戴': ['帽子', '眼镜', '手表']},
 {'打': ['篮球', '网球', '电话'], '踢': ['足球']},
 {'交': ['朋友', '作业'], '教': ['中文', '数学']},
 {'保护': ['环境', '动物'], '保证': ['质量']},
 {'养': ['狗', '猫'], '种': ['树', '菜']},
 {'看': ['电视', '电影'], '听': ['音乐', '广播']},
 {'达到': ['目标', '要求'], '到达': ['北京', '机场']},
 {'坐': ['飞机', '地铁', '出租车'], '骑': ['自行车', '马']},
 {'下': ['雨', '雪'], '刮': ['风']},
 {'生': ['气', '孩子'], '发': ['烧', '短信']},
 {'做': ['饭', '作业'], '上': ['班', '课']},
 {'弹': ['钢琴'], '拉': ['小提琴']},
 {'改变': ['主意', '计划'], '改正': ['错误']},
 {'养成': ['习惯'], '获得': ['第一名', '奖学金']},
 {'拍': ['照片'], '打': ['针']},
 {'举行': ['婚礼', '运动会'], '进行': ['调查', '研究']},
 {'取得': ['成功', '进步'], '受到': ['欢迎', '批评']},
 {'吃': ['饭', '面条'], '喝': ['汤', '酒', '牛奶']},
]
COLLOC_EN = {
 '提高水平': 'raise the level', '提高成绩': 'improve your results', '提高质量': 'improve quality', '增加时间': 'add more time', '加强联系': 'keep in closer touch', '生孩子': 'have a baby', '发短信': 'send a text', '看电视': 'watch TV', '看电影': 'watch a film', '听音乐': 'listen to music', '听广播': 'listen to the radio', '吃饭': 'eat', '吃面条': 'eat noodles', '喝汤': 'have soup', '喝酒': 'drink alcohol', '喝牛奶': 'drink milk',
 '增加人数': 'increase the number of people', '加强锻炼': 'exercise more', '加强管理': 'tighten management', '解决问题': 'solve a problem',
 '解决困难': 'overcome a difficulty', '解释原因': 'explain the reason', '解释意思': 'explain the meaning', '参加比赛': 'take part in a competition',
 '参加考试': 'take an exam', '参加会议': 'attend a meeting', '参观博物馆': 'visit a museum', '参观工厂': 'tour a factory',
 '穿衣服': 'put on clothes', '穿裤子': 'wear trousers', '穿鞋': 'wear shoes', '戴帽子': 'wear a hat', '戴眼镜': 'wear glasses',
 '戴手表': 'wear a watch', '打篮球': 'play basketball', '打网球': 'play tennis', '打电话': 'make a phone call', '踢足球': 'play football',
 '交朋友': 'make friends', '交作业': 'hand in homework', '教中文': 'teach Chinese', '教数学': 'teach maths', '保护环境': 'protect the environment',
 '保护动物': 'protect animals', '保证质量': 'guarantee quality', '保证安全': 'ensure safety', '养狗': 'keep a dog', '养猫': 'keep a cat',
 '种树': 'plant trees', '种菜': 'grow vegetables', '刷牙': 'brush your teeth', '洗澡': 'have a shower', '洗脸': 'wash your face',
 '洗手': 'wash your hands', '达到目标': 'reach a goal', '达到要求': 'meet the requirements', '到达北京': 'arrive in Beijing',
 '到达机场': 'arrive at the airport', '举手': 'raise your hand', '抬头': 'raise your head', '坐飞机': 'take a plane', '坐地铁': 'take the metro',
 '坐出租车': 'take a taxi', '骑自行车': 'ride a bike', '骑马': 'ride a horse', '下雨': 'rain', '下雪': 'snow', '刮风': 'be windy',
 '生病': 'fall ill', '生气': 'get angry', '发烧': 'have a fever', '做饭': 'cook', '做作业': 'do homework', '上班': 'go to work',
 '上课': 'go to class', '弹钢琴': 'play the piano', '拉小提琴': 'play the violin', '讲故事': 'tell a story', '写日记': 'keep a diary',
 '改变主意': 'change your mind', '改变计划': 'change plans', '改正错误': 'correct a mistake', '接受礼物': 'accept a gift',
 '接受邀请': 'accept an invitation', '收到信': 'receive a letter', '收到短信': 'receive a text message', '养成习惯': 'form a habit',
 '获得第一名': 'win first place', '获得奖学金': 'win a scholarship', '浪费时间': 'waste time', '浪费钱': 'waste money',
 '节约用水': 'save water', '节约用电': 'save electricity', '填表格': 'fill in a form', '签名字': 'sign your name', '开车': 'drive',
 '开会': 'have a meeting', '关灯': 'turn off the light', '拍照片': 'take photos', '打针': 'have an injection', '举行婚礼': 'hold a wedding',
 '举行运动会': 'hold a sports day', '进行调查': 'carry out a survey', '进行研究': 'do research', '满足要求': 'meet the demands',
 '符合条件': 'meet the conditions', '符合规定': 'comply with the rules', '取得成功': 'achieve success', '取得进步': 'make progress',
 '受到欢迎': 'be well received', '受到批评': 'be criticised',
}

# ---------- Measure words: noun → the usual measure word (and others that are also right) ----------
MW = {
 '书': '本', '杂志': '本', '词典': '本/部', '护照': '本', '课本': '本', '本子': '本', '衣服': '件/套', '衬衫': '件', '毛衣': '件', '大衣': '件',
 '事情': '件', '礼物': '件/份', '行李': '件', '裤子': '条', '裙子': '条', '路': '条', '河': '条', '鱼': '条', '街': '条', '毛巾': '条',
 '新闻': '条', '腿': '条', '狗': '只/条', '猫': '只', '鸟': '只', '鸡': '只', '老虎': '只', '车': '辆', '汽车': '辆', '自行车': '辆',
 '公交车': '辆', '纸': '张', '票': '张', '床': '张', '桌子': '张', '照片': '张', '地图': '张', '椅子': '把', '伞': '把', '刀': '把',
 '钥匙': '把', '勺子': '把', '鞋': '双', '袜子': '双', '筷子': '双', '树': '棵', '云': '朵', '山': '座', '桥': '座', '城市': '座',
 '电脑': '台', '空调': '台', '洗衣机': '台', '冰箱': '台', '电影': '部', '电视剧': '部', '小说': '本/部', '文章': '篇', '作文': '篇',
 '课文': '篇', '信': '封', '帽子': '顶', '眼镜': '副', '镜子': '面', '歌': '首', '画': '幅/张', '比赛': '场', '公司': '家', '饭馆': '家',
 '银行': '家', '医院': '家/所', '学校': '所', '大学': '所', '房间': '间', '教室': '间', '厨房': '间', '工作': '份', '报纸': '份',
 '茶': '杯/壶', '咖啡': '杯', '啤酒': '瓶/杯', '牙膏': '支/管', '笔': '支', '铅笔': '支', '牛': '头', '马': '匹', '羊': '只/头',
 '蛋糕': '块', '手表': '块', '巧克力': '块', '钱': '笔', '窗户': '扇', '灯': '盏', '钢琴': '架/台', '飞机': '架', '饭': '顿/碗',
 '题': '道', '菜': '道/盘', '花': '朵/束', '外套': '件',
}
# Heard with these nouns too, or right in another sense: never offered as a wrong answer. The other nouns take this (and what else is right)
# from the table of the 量词 drill, zhmw-data.json (tools/zhmw/nouns.txt).
MW_NEVER = {'本子': '个', '街': '个段', '刀': '个', '作文': '个段本份', '饭': '份盒锅桌'}
MW_POOL = '本 件 条 只 辆 张 把 双 棵 座 台 部 篇 封 顶 首 家 间 杯 瓶 块 支 头 匹 扇 盏 架 道 场 份 顿 所 幅 面 副'.split()
