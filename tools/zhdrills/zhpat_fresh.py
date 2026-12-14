"""句型 · 🔄 Fresh sentences: one task per pattern, a different sentence on each review.
Each pattern has 6 sentences (HSK 1–2 words). The drill shows one you haven't got right yet, and the format
gets harder as you go: choose the word (first time) → build from single-word tiles with traps → translate and type.
A pattern counts as learned when you have got it right in 3 different sentences.

P(card, name, rows, gap=('word', ['wrong', 'wrong']), traps=['trap tile'], note='…', q=True for questions)
row: ('tile|tile|tile', 'English')  or  ('tile|tile', 'English', dict(alts=['other|word|order'], gap=(…), traps=[…]))
"""

PATS = []


def P(card, name, rows, gap=None, traps=None, note='', q=False):
    PATS.append(dict(card=card, name=name, rows=rows, gap=gap, traps=traps or [], note=note, q=q))


# ---------------------------------------------------------------- 1 basic structure
P('zerocopula', 'Subject + 很 + adjective (no 是)', [
    ('我|很|忙', 'I’m busy.'),
    ('他|很|累', 'He’s tired.'),
    ('今天|很|热', 'It’s hot today.'),
    ('这个|苹果|很|好吃', 'This apple is tasty.'),
    ('那件|衣服|很|贵', 'That piece of clothing is expensive.'),
    ('我|妈妈|很|高兴', 'My mom is happy.', dict(alts=['我妈妈|很|高兴'])),
], gap=('很', ['是', '的']), traps=['是'], note='Adjectives work like verbs: no 是. 很 is the normal link.')

P('serialverb', 'Go somewhere to do something: 去 + place + verb', [
    ('我|去|商店|买|东西', 'I’m going to the shop to buy things.'),
    ('他|去|饭馆|吃饭', 'He’s going to a restaurant to eat.'),
    ('妈妈|去|医院|看|医生', 'Mom is going to the hospital to see a doctor.'),
    ('她|去|学校|学习|汉语', 'She goes to school to study Chinese.'),
    ('哥哥|去|公司|上班', 'My older brother goes to the office to work.'),
    ('他们|去|北京|旅游', 'They’re going to Beijing on a trip.'),
], traps=['在'], note='Verbs follow the order of events: first go somewhere, then do something there.')

P('serialverb', 'Means of transport: 坐 + vehicle + 去 + place', [
    ('我|坐|公共汽车|去|学校', 'I take the bus to school.'),
    ('他|坐|出租车|去|机场', 'He takes a taxi to the airport.'),
    ('我们|坐|飞机|去|北京', 'We’re flying to Beijing.'),
    ('她|坐|出租车|去|医院', 'She takes a taxi to the hospital.'),
    ('爸爸|坐|飞机|去|上海', 'Dad is flying to Shanghai.'),
    ('我|同学|坐|公共汽车|回|家', 'My classmate takes the bus home.'),
], gap=('坐', ['在', '用']), traps=['在'], note='How you go (坐 + vehicle) comes before where you go (去 + place).')

P('pivot', 'Make / ask someone to do: 让 + person + verb', [
    ('妈妈|让|我|早点儿|回|家', 'Mom tells me to come home early.', dict(alts=['妈妈|让|我|早|一点儿|回|家'])),
    ('老师|让|我们|写|汉字', 'The teacher has us write characters.'),
    ('医生|让|他|多|休息', 'The doctor tells him to rest more.'),
    ('爸爸|让|我|去|买|水果', 'Dad asks me to go and buy fruit.'),
    ('她|让|我|等|一下', 'She asks me to wait a moment.'),
    ('王老师|让|大家|回答|问题', 'Teacher Wang asks everyone to answer the questions.'),
], gap=('让', ['给', '被']), traps=['给'], note='让 + person + verb: the person in the middle does the second verb.')

# ---------------------------------------------------------------- 2 negation
P('bu-mei', '不 for habits and the future', [
    ('我|不|喝|咖啡', 'I don’t drink coffee.'),
    ('他|不|吃|羊肉', 'He doesn’t eat lamb.'),
    ('我|妈妈|不|看|电视', 'My mom doesn’t watch TV.'),
    ('她|不|喜欢|下雨', 'She doesn’t like rain.'),
    ('我们|明天|不|上班', 'We’re not working tomorrow.', dict(alts=['明天|我们|不|上班'])),
    ('他|不|会|游泳', 'He can’t swim.'),
], gap=('不', ['没', '别']), traps=['没'], note='Habits, likes, the future and modal verbs take 不.')

P('bu-mei', '没 for what didn’t happen', [
    ('我|昨天|没|去|学校', 'I didn’t go to school yesterday.', dict(alts=['昨天|我|没|去|学校', '我|昨天|没有|去|学校', '昨天|我|没有|去|学校'])),
    ('他|昨天|没|来', 'He didn’t come yesterday.', dict(alts=['昨天|他|没|来', '他|昨天|没有|来'])),
    ('我|今天|没|喝|咖啡', 'I didn’t drink coffee today.', dict(alts=['今天|我|没|喝|咖啡', '我|今天|没有|喝|咖啡'])),
    ('她|昨天|没|看|电影', 'She didn’t see a film yesterday.', dict(alts=['昨天|她|没|看|电影', '她|昨天|没有|看|电影'])),
    ('我们|上午|没|上课', 'We didn’t have class this morning.', dict(alts=['上午|我们|没|上课', '我们|上午|没有|上课'])),
    ('妈妈|昨天|没|做饭', 'Mom didn’t cook yesterday.', dict(alts=['昨天|妈妈|没|做饭', '妈妈|昨天|没有|做饭'])),
], gap=('没', ['不', '别']), traps=['了', '不'], note='Something that didn’t happen → 没 (or 没有), and no 了.')

P('bu-mei', '还没…呢: not yet', [
    ('我|还|没|吃饭|呢', 'I haven’t eaten yet.', dict(alts=['我|还|没有|吃饭|呢'])),
    ('他|还|没|起床|呢', 'He isn’t up yet.', dict(alts=['他|还|没有|起床|呢'])),
    ('电影|还|没|开始|呢', 'The film hasn’t started yet.', dict(alts=['电影|还|没有|开始|呢'])),
    ('她|还|没|到|呢', 'She hasn’t arrived yet.', dict(alts=['她|还|没有|到|呢'])),
    ('我|还|没|写完|呢', 'I haven’t finished writing yet.', dict(alts=['我|还|没有|写完|呢'])),
    ('孩子|还|没|睡觉|呢', 'The child isn’t asleep yet.', dict(alts=['孩子|还|没有|睡觉|呢'])),
], gap=('呢', ['了', '吗']), traps=['了'], note='还没…呢 = not yet. 了 never follows 没.')

P('bie', '别: don’t / stop', [
    ('别|说话|了', 'Stop talking.'),
    ('别|走', 'Don’t go.'),
    ('别|喝|太多|咖啡', 'Don’t drink too much coffee.'),
    ('别|等|我|了', 'Don’t wait for me any more.'),
    ('你|别|笑', 'Don’t laugh.', dict(alts=['别|笑'])),
    ('别|玩|手机|了', 'Stop playing on your phone.'),
], gap=('别', ['没', '不是']), traps=['没'], note='别 + verb = don’t. 别 + verb + 了 = stop doing it.')

# ---------------------------------------------------------------- 3 questions
P('ma', 'Yes/no question with 吗', [
    ('你|是|老师|吗', 'Are you a teacher?'),
    ('他|喜欢|喝|茶|吗', 'Does he like tea?'),
    ('你|今天|忙|吗', 'Are you busy today?', dict(alts=['今天|你|忙|吗'])),
    ('你们|明天|上班|吗', 'Are you (all) working tomorrow?', dict(alts=['明天|你们|上班|吗'])),
    ('她|会|说|汉语|吗', 'Can she speak Chinese?'),
    ('这个|好吃|吗', 'Is this tasty?'),
], gap=('吗', ['呢', '吧']), traps=['呢'], q=True, note='Statement + 吗 = yes/no question. The word order doesn’t change.')

P('anota', 'A-not-A question: 去不去？', [
    ('你|去|不|去', 'Are you going or not?'),
    ('你|喝|不|喝|咖啡', 'Do you drink coffee?'),
    ('他|是|不|是|老师', 'Is he a teacher?'),
    ('这个|贵|不|贵', 'Is this expensive?'),
    ('你|忙|不|忙', 'Are you busy?'),
    ('你|喜欢|不|喜欢|这件|衣服', 'Do you like this piece of clothing?', dict(alts=['你|喜不喜欢|这件|衣服'])),
], traps=['吗'], q=True, note='Verb/adjective + 不 + the same word. No 吗 at the end.')

P('qwords', 'Where: 哪儿 stays in place', [
    ('你|在|哪儿|工作', 'Where do you work?', dict(alts=['你|在|哪里|工作'])),
    ('他|在|哪儿|学习|汉语', 'Where does he study Chinese?', dict(alts=['他|在|哪里|学习|汉语'])),
    ('我们|在|哪儿|吃饭', 'Where are we eating?', dict(alts=['我们|在|哪里|吃饭'])),
    ('她|住|在|哪儿', 'Where does she live?', dict(alts=['她|在|哪儿|住', '她|住|在|哪里'])),
    ('你的|手机|在|哪儿', 'Where’s your phone?', dict(alts=['你的|手机|在|哪里'])),
    ('你|想|去|哪儿', 'Where do you want to go?', dict(alts=['你|想|去|哪里'])),
], gap=('哪儿', ['什么', '谁']), traps=['吗'], q=True, note='Put 哪儿 where the place would be in the answer — nothing moves to the front.')

P('qwords', 'When: 什么时候 before the verb', [
    ('你|什么时候|来', 'When are you coming?'),
    ('他|什么时候|回|家', 'When is he coming home?'),
    ('电影|什么时候|开始', 'When does the film start?'),
    ('你们|什么时候|去|北京', 'When are you going to Beijing?'),
    ('她|什么时候|起床', 'When does she get up?'),
    ('我们|什么时候|吃饭', 'When are we eating?'),
], gap=('什么时候', ['怎么', '哪儿']), traps=['吗'], q=True, note='什么时候 sits where a time word would: after the subject, before the verb.')

P('haishi-huozhe', 'Or in a question: 还是', [
    ('你|要|茶|还是|咖啡', 'Do you want tea or coffee?'),
    ('他|是|老师|还是|学生', 'Is he a teacher or a student?'),
    ('你|今天|去|还是|明天|去', 'Are you going today or tomorrow?'),
    ('我们|坐|出租车|还是|坐|公共汽车', 'Shall we take a taxi or the bus?'),
    ('你|喜欢|猫|还是|狗', 'Do you like cats or dogs?'),
    ('你|想|吃|米饭|还是|面条', 'Do you want rice or noodles?'),
], gap=('还是', ['或者', '和']), traps=['或者', '吗'], q=True, note='“Or” in a question is 还是; 或者 is for statements. No 吗.')

# ---------------------------------------------------------------- 4 time & place
P('time-place', 'Time and place before the verb', [
    ('我|晚上|在|家|看|电视', 'I watch TV at home in the evening.', dict(alts=['晚上|我|在|家|看|电视'])),
    ('他|上午|在|公司|工作', 'He works at the office in the morning.', dict(alts=['上午|他|在|公司|工作'])),
    ('我们|明天|在|饭馆|吃饭', 'We’re eating at a restaurant tomorrow.', dict(alts=['明天|我们|在|饭馆|吃饭'])),
    ('她|每天|在|学校|学习|汉语', 'She studies Chinese at school every day.', dict(alts=['每天|她|在|学校|学习|汉语', '她|每天|都|在|学校|学习|汉语'])),
    ('妈妈|下午|在|商店|买|东西', 'Mom shops at the store in the afternoon.', dict(alts=['下午|妈妈|在|商店|买|东西'])),
    ('孩子|中午|在|教室|休息', 'The child rests in the classroom at noon.', dict(alts=['中午|孩子|在|教室|休息'])),
], gap=('在', ['是', '有']), note='Subject + time + 在 place + verb. Time can also open the sentence.')

P('li-cong', 'Distance: A 离 B 近 / 远', [
    ('我|家|离|学校|很|近', 'My home is close to school.', dict(alts=['我家|离|学校|很|近'])),
    ('机场|离|这儿|很|远', 'The airport is far from here.'),
    ('商店|离|我|家|不|远', 'The shop isn’t far from my place.'),
    ('医院|离|公司|很|近', 'The hospital is close to the office.'),
    ('北京|离|上海|很|远', 'Beijing is far from Shanghai.'),
    ('他|家|离|饭馆|很|近', 'His home is close to the restaurant.'),
], gap=('离', ['从', '在']), traps=['从'], note='Distance between two places → 离. 从 is for “from” as a starting point.')

P('you-zai', 'There is: place + 有 + thing', [
    ('桌子|上|有|一本|书', 'There’s a book on the table.'),
    ('房间|里|有|两个|人', 'There are two people in the room.'),
    ('椅子|上|有|一只|猫', 'There’s a cat on the chair.'),
    ('学校|旁边|有|一个|商店', 'There’s a shop next to the school.'),
    ('教室|里|有|很多|学生', 'There are lots of students in the classroom.'),
    ('我|家|前面|有|一个|饭馆', 'There’s a restaurant in front of my home.'),
], gap=('有', ['在', '是']), traps=['在'], note='Place first, then 有 + something new. (A known thing + 在 + place is the other way round.)')

# ---------------------------------------------------------------- 5 aspect
P('le-verb', 'Done: verb + 了 + counted object', [
    ('我|昨天|买|了|三本|书', 'I bought three books yesterday.', dict(alts=['昨天|我|买|了|三本|书'])),
    ('他|喝|了|两杯|咖啡', 'He drank two cups of coffee.'),
    ('她|吃|了|一个|苹果', 'She ate an apple.'),
    ('我们|看|了|一个|电影', 'We watched a film.', dict(alts=['我们|看|了|一部|电影'])),
    ('妈妈|买|了|一件|衣服', 'Mom bought a piece of clothing.'),
    ('我|写|了|五个|汉字', 'I wrote five characters.'),
], gap=('了', ['过', '着']), traps=['过'], note='Verb + 了 + a counted object (三本书) = it’s done.')

P('guo', 'Ever done: verb + 过', [
    ('我|去|过|北京', 'I’ve been to Beijing.'),
    ('他|没|去|过|中国', 'He’s never been to China.', dict(alts=['他|没有|去|过|中国'])),
    ('你|吃|过|羊肉|吗', 'Have you ever eaten lamb?'),
    ('她|学|过|汉语', 'She has studied Chinese before.'),
    ('我|看|过|这个|电影', 'I’ve seen this film.', dict(alts=['这个|电影|我|看|过'])),
    ('我们|没|坐|过|飞机', 'We’ve never been on a plane.', dict(alts=['我们|没有|坐|过|飞机'])),
], gap=('过', ['了', '着']), traps=['了'], note='过 = at some point in your life. Never: 没 + verb + 过.')

P('zai-prog', 'In progress: 在 + verb', [
    ('我|在|吃饭', 'I’m eating.', dict(alts=['我|在|吃饭|呢', '我|正在|吃饭'])),
    ('他|在|看|电视', 'He’s watching TV.', dict(alts=['他|在|看|电视|呢', '他|正在|看|电视'])),
    ('妈妈|在|做饭', 'Mom is cooking.', dict(alts=['妈妈|在|做饭|呢', '妈妈|正在|做饭'])),
    ('她|在|打|电话', 'She’s on the phone.', dict(alts=['她|在|打|电话|呢', '她|正在|打|电话'])),
    ('孩子|在|睡觉', 'The child is sleeping.', dict(alts=['孩子|在|睡觉|呢', '孩子|正在|睡觉'])),
    ('我们|在|学习', 'We’re studying.', dict(alts=['我们|在|学习|呢', '我们|正在|学习'])),
], gap=('在', ['着', '了']), traps=['着'], note='在 / 正在 + verb (+ 呢) = doing it right now.')

P('yao-le', 'About to: 快 / 要 … 了', [
    ('要|下雨|了', 'It’s about to rain.', dict(alts=['快|下雨|了', '快要|下雨|了', '就要|下雨|了'])),
    ('他们|快|到|了', 'They’re almost here.', dict(alts=['他们|快要|到|了', '他们|要|到|了'])),
    ('电影|快|开始|了', 'The film is about to start.', dict(alts=['电影|快要|开始|了', '电影|要|开始|了'])),
    ('饭|快|好|了', 'The food is almost ready.', dict(alts=['饭|快要|好|了'])),
    ('我们|快|考试|了', 'Our exam is coming up soon.', dict(alts=['我们|快要|考试|了', '我们|要|考试|了'])),
    ('天|快|黑|了', 'It’s getting dark.', dict(alts=['天|快要|黑|了', '天|要|黑|了'])),
], gap=('了', ['过', '呢']), traps=['过'], note='快 / 要 / 快要 … 了 = it’s about to happen. The 了 at the end is needed.')

# ---------------------------------------------------------------- 6 modal verbs
P('hui', 'Can (learned skill): 会', [
    ('我|会|说|汉语', 'I can speak Chinese.'),
    ('他|会|开|车', 'He can drive.'),
    ('她|会|游泳', 'She can swim.'),
    ('我|妈妈|会|做|中国菜', 'My mom can cook Chinese food.'),
    ('我|弟弟|会|踢|足球', 'My little brother can play football.'),
    ('你|会|唱|中文歌|吗', 'Can you sing Chinese songs?'),
], gap=('会', ['可以', '在']), traps=['可以'], note='A skill you have learned → 会.')

P('keyi', 'May I …? 可以', [
    ('我|可以|进来|吗', 'May I come in?'),
    ('我|可以|坐|这儿|吗', 'Can I sit here?'),
    ('这儿|可以|打|电话|吗', 'Can I make a phone call here?'),
    ('我|可以|看看|吗', 'Can I have a look?'),
    ('我们|可以|走|了|吗', 'Can we go now?'),
    ('我|可以|问|你|一个|问题|吗', 'May I ask you a question?'),
], gap=('可以', ['会', '要']), traps=['会'], q=True, note='Asking permission → 可以 (能 also works). 会 is a learned skill.')

P('xiang', 'Would like to: 想', [
    ('我|想|喝|咖啡', 'I’d like a coffee.'),
    ('他|想|去|中国|旅游', 'He’d like to travel to China.'),
    ('我|不|想|起床', 'I don’t feel like getting up.'),
    ('她|想|买|一个|新|手机', 'She wants to buy a new phone.'),
    ('你|想|吃|什么', 'What do you want to eat?'),
    ('我们|想|休息|一下', 'We’d like to rest a bit.'),
], gap=('想', ['会', '让']), note='想 + verb = would like to; 不想 = don’t feel like.')

P('yinggai', 'Should: 应该', [
    ('你|应该|多|休息', 'You should rest more.'),
    ('你|应该|早点儿|睡觉', 'You should go to bed earlier.', dict(alts=['你|应该|早|一点儿|睡觉'])),
    ('我们|应该|走|了', 'We should go now.'),
    ('你|应该|多|喝|水', 'You should drink more water.'),
    ('他|应该|去|医院', 'He should go to the hospital.'),
    ('学生|应该|准备|考试', 'Students should prepare for the exam.'),
], gap=('应该', ['会', '可能']), note='应该 + verb = should.')

# ---------------------------------------------------------------- 7 complements
P('res-wan', 'Finished: verb + 完', [
    ('我|吃|完|饭|了', 'I’ve finished eating.'),
    ('他|看|完|这本|书|了', 'He’s finished reading this book.', dict(alts=['这本|书|他|看|完|了'])),
    ('她|写|完|了', 'She’s finished writing.'),
    ('我们|做|完|了', 'We’re done.'),
    ('妈妈|洗|完|衣服|了', 'Mom has finished washing the clothes.'),
    ('你|喝|完|咖啡|了|吗', 'Have you finished your coffee?'),
], gap=('完', ['到', '见']), traps=['到'], note='Verb + 完 = finished doing it.')

P('potential', 'Can / can’t understand: 听得懂 / 听不懂', [
    ('我|听|不|懂', 'I can’t understand (what I hear).'),
    ('他|看|不|懂|中文|报纸', 'He can’t read Chinese newspapers.'),
    ('你|听|得|懂|吗', 'Can you understand?'),
    ('我|看|不|懂|这个|字', 'I can’t read this character.', dict(alts=['这个|字|我|看|不|懂'])),
    ('她|听|得|懂|汉语', 'She can understand spoken Chinese.'),
    ('我|听|不|懂|他|的|话', 'I can’t understand what he says.', dict(alts=['他|的|话|我|听|不|懂'])),
], traps=['能', '没'], note='Verb + 得 / 不 + result = can / can’t manage it. Not *不能懂.')

P('degree-comp', 'How well: verb + 得 + description', [
    ('他|跑|得|很|快', 'He runs fast.'),
    ('她|唱|得|很|好', 'She sings well.', dict(alts=['她|唱歌|唱|得|很|好', '她|歌|唱|得|很|好'])),
    ('我|昨天|睡|得|不|好', 'I didn’t sleep well yesterday.', dict(alts=['昨天|我|睡|得|不|好', '我|昨天|睡|得|不|太|好'])),
    ('他|说|得|太|快|了', 'He speaks too fast.'),
    ('你|来|得|很|早', 'You came early.'),
    ('她|汉语|说|得|很|好', 'She speaks Chinese well.', dict(alts=['她|说|汉语|说|得|很|好'])),
], gap=('得', ['的', '地']), traps=['的', '地'], note='How an action is done → verb + 得. With an object: object first, or repeat the verb.')

P('dur-comp', 'For how long: duration after the verb', [
    ('我|学|了|两年|汉语', 'I studied Chinese for two years.', dict(alts=['我|学|了|两年|的|汉语', '我|学|汉语|学|了|两年'])),
    ('他|睡|了|八个|小时', 'He slept for eight hours.'),
    ('我们|等|了|半个|小时', 'We waited half an hour.'),
    ('她|跑|了|一个|小时', 'She ran for an hour.', dict(alts=['她|跑步|跑|了|一个|小时'])),
    ('我|看|了|一个|小时|电视', 'I watched TV for an hour.', dict(alts=['我|看|了|一个|小时|的|电视', '我|看|电视|看|了|一个|小时'])),
    ('他|工作|了|十个|小时', 'He worked for ten hours.'),
], traps=['在'], note='How long comes right after the verb (and before the object).')

P('freq-comp', 'How many times: 次 / 遍', [
    ('我|去|过|北京|两次', 'I’ve been to Beijing twice.', dict(alts=['我|去|过|两次|北京'], traps=['遍'])),
    ('我|看|过|这个|电影|两次', 'I’ve seen this film twice.', dict(alts=['这个|电影|我|看|过|两次'], traps=['遍'])),
    ('我|坐|过|一次|飞机', 'I’ve been on a plane once.', dict(alts=['我|坐|过|飞机|一次'], traps=['遍'])),
    ('请|再|说|一遍', 'Please say it once more.', dict(traps=['次'])),
    ('我们|见|过|两次', 'We’ve met twice.', dict(traps=['遍'])),
    ('他|来|过|这儿|三次', 'He’s been here three times.', dict(traps=['遍'])),
], note='Times after the verb: 次 = occasions; 遍 = once through, from start to finish.')

# ---------------------------------------------------------------- 8 key constructions
P('ba-basic', '把: do something to it', [
    ('我|把|书|放|在|桌子|上', 'I put the book on the table.'),
    ('他|把|咖啡|喝|完|了', 'He finished the coffee.'),
    ('请|把|门|关|上', 'Please close the door.'),
    ('妈妈|把|衣服|洗|好|了', 'Mom has washed the clothes.'),
    ('我|把|名字|写|错|了', 'I wrote the name wrong.'),
    ('你|把|手机|给|我', 'Give me your phone.'),
], gap=('把', ['被', '给']), traps=['被'], note='把 + object + verb + result / place / person.')

P('bei', '被: it happened to me / it', [
    ('我的|苹果|被|弟弟|吃|了', 'My apple got eaten by my little brother.'),
    ('我的|咖啡|被|他|喝|了', 'He drank my coffee.'),
    ('西瓜|被|我们|吃|完|了', 'We ate the whole watermelon.'),
    ('我的|牛奶|被|猫|喝|了', 'The cat drank my milk.'),
    ('我|被|老师|看见|了', 'The teacher saw me.'),
    ('票|被|卖|完|了', 'The tickets are sold out.'),
], gap=('被', ['把', '给']), traps=['把'], note='Thing + 被 + (who did it) + verb + result: the passive, usually for something unwelcome.')

P('shide', '是…的: how / when / where it happened', [
    ('我|是|坐|飞机|来|的', 'I came by plane.'),
    ('他|是|昨天|到|的', 'He arrived yesterday.'),
    ('你|是|什么时候|来|的', 'When did you come?'),
    ('我们|是|在|北京|认识|的', 'We met in Beijing.'),
    ('她|是|坐|出租车|去|的', 'She went by taxi.'),
    ('这个|是|谁|买|的', 'Who bought this?'),
], gap=('的', ['了', '过']), traps=['了'], note='是 + the detail (when, how, where, who) + verb + 的, for something that already happened.')

P('yi-jiu', 'As soon as: 一…就', [
    ('我|一|到|家|就|给|你|打|电话', 'I’ll call you as soon as I get home.'),
    ('我|一|起床|就|喝|咖啡', 'I drink coffee as soon as I get up.'),
    ('她|一|下课|就|回|家', 'She goes home as soon as class ends.'),
    ('他|一|看见|我|就|笑|了', 'He smiled as soon as he saw me.'),
    ('我们|一|吃|完|饭|就|走', 'We’ll leave as soon as we finish eating.'),
    ('他|一|喝|咖啡|就|睡|不|着{zháo}', 'Whenever he drinks coffee he can’t sleep.'),
], gap=('就', ['才', '都']), traps=['才'], note='一 + first thing + 就 + what follows at once.')

P('youyou', 'Both … and: 又…又', [
    ('这个|菜|又|便宜|又|好吃', 'This dish is cheap and tasty.'),
    ('那个|房间|又|大|又|新', 'That room is big and new.'),
    ('今天|又|冷|又|下雨', 'Today it’s cold and raining.'),
    ('这家|饭馆|又|远|又|贵', 'This restaurant is far away and expensive.'),
    ('我|又|累|又|饿', 'I’m tired and hungry.'),
    ('他|跑|得|又|快|又|好', 'He runs fast and well.'),
], traps=['也'], note='又 + quality + 又 + quality: both at once.')

P('yibian', 'While: 一边…一边', [
    ('他|一边|吃饭|一边|看|手机', 'He eats while looking at his phone.'),
    ('我|一边|走|一边|唱歌', 'I sing as I walk.'),
    ('她|一边|喝|咖啡|一边|看|报纸', 'She reads the paper while drinking coffee.'),
    ('我们|一边|吃|一边|说话', 'We chat while we eat.'),
    ('妈妈|一边|做饭|一边|打|电话', 'Mom is on the phone while she cooks.'),
    ('孩子|一边|笑|一边|跑', 'The child runs along, laughing.'),
], traps=['又'], note='一边 + action + 一边 + action: two actions at the same time, same person.')

# ---------------------------------------------------------------- 9 comparison
P('bi', 'A 比 B + adjective', [
    ('今天|比|昨天|冷', 'Today is colder than yesterday.'),
    ('他|比|我|高', 'He’s taller than me.'),
    ('这个|比|那个|贵', 'This one is more expensive than that one.'),
    ('茶|比|咖啡|便宜', 'Tea is cheaper than coffee.'),
    ('我的|房间|比|你的|大', 'My room is bigger than yours.'),
    ('坐|飞机|比|坐|公共汽车|快', 'Flying is faster than taking the bus.'),
], gap=('比', ['跟', '和']), traps=['很', '非常'], note='No 很 / 非常 in a 比 sentence.')

P('bi-de-duo', '比 + how much more', [
    ('他|比|我|大|三岁', 'He’s three years older than me.'),
    ('这个|比|那个|贵|十块|钱', 'This one costs ten yuan more than that one.', dict(alts=['这个|比|那个|贵|十块'])),
    ('我|比|他|高|一点儿', 'I’m a bit taller than him.'),
    ('今天|比|昨天|热|多了', 'Today is much hotter than yesterday.', dict(alts=['今天|比|昨天|热|得多'])),
    ('我|姐姐|比|我|大|两岁', 'My older sister is two years older than me.'),
    ('他|比|我|忙|多了', 'He’s much busier than me.', dict(alts=['他|比|我|忙|得多'])),
], traps=['很'], note='The difference goes after the adjective: 大三岁, 高一点儿, 忙多了.')

P('meiyou-name', 'Not as … as: A 没有 B (那么) + adjective', [
    ('我|没有|他|那么|高', 'I’m not as tall as him.', dict(alts=['我|没有|他|高'])),
    ('今天|没有|昨天|那么|冷', 'Today isn’t as cold as yesterday.', dict(alts=['今天|没有|昨天|冷'])),
    ('茶|没有|咖啡|那么|贵', 'Tea isn’t as expensive as coffee.', dict(alts=['茶|没有|咖啡|贵'])),
    ('这个|没有|那个|好吃', 'This isn’t as tasty as that one.', dict(alts=['这个|没有|那个|那么|好吃'])),
    ('我的|房间|没有|你的|大', 'My room isn’t as big as yours.', dict(alts=['我的|房间|没有|你的|那么|大'])),
    ('坐|公共汽车|没有|坐|出租车|快', 'Taking the bus isn’t as fast as taking a taxi.', dict(alts=['坐|公共汽车|没有|坐|出租车|那么|快'])),
], traps=['比', '很'], note='The usual negative of 比: A 没有 B (那么) + adjective.')

P('yiyang', 'As … as: A 跟 B 一样 + adjective', [
    ('我|跟|你|一样|高', 'I’m as tall as you.', dict(alts=['我|和|你|一样|高'])),
    ('这个|跟|那个|一样|贵', 'This one is as expensive as that one.', dict(alts=['这个|和|那个|一样|贵'])),
    ('他的|手机|跟|我的|一样', 'His phone is the same as mine.', dict(alts=['他的|手机|和|我的|一样'])),
    ('今天|跟|昨天|一样|冷', 'Today is as cold as yesterday.', dict(alts=['今天|和|昨天|一样|冷'])),
    ('她|跟|她|妈妈|一样|漂亮', 'She’s as beautiful as her mom.', dict(alts=['她|和|她|妈妈|一样|漂亮'])),
    ('我|跟|我|哥哥|一样|喜欢|踢|足球', 'I like football as much as my brother does.', dict(alts=['我|和|我|哥哥|一样|喜欢|踢|足球'])),
], gap=('一样', ['比', '差']), traps=['比'], note='A 跟 / 和 B 一样 (+ adjective) = the same, as … as.')

P('yue-lai-yue', 'More and more: 越来越', [
    ('天气|越来越|冷|了', 'It’s getting colder and colder.', dict(alts=['天气|越来越|冷'])),
    ('他的|汉语|越来越|好|了', 'His Chinese is getting better and better.', dict(alts=['他的|汉语|越来越|好'])),
    ('东西|越来越|贵|了', 'Things are getting more and more expensive.', dict(alts=['东西|越来越|贵'])),
    ('孩子|越来越|高|了', 'The child is getting taller and taller.', dict(alts=['孩子|越来越|高'])),
    ('我|越来越|喜欢|这儿|了', 'I like it here more and more.', dict(alts=['我|越来越|喜欢|这儿'])),
    ('学生|越来越|多|了', 'There are more and more students.', dict(alts=['学生|越来越|多'])),
], gap=('越来越', ['越', '更']), traps=['很'], note='越来越 + adjective (+ 了). No 很 after it.')

# ---------------------------------------------------------------- 10 adverbs
P('adverb-pos', '也 / 都: after the subject, before the verb', [
    ('我|也|喜欢|喝|茶', 'I like tea too.'),
    ('他们|都|是|学生', 'They’re all students.'),
    ('我们|也|都|去', 'We’re all going too.'),
    ('她|也|会|说|汉语', 'She can speak Chinese too.'),
    ('我们|都|不|喜欢|下雨', 'None of us like rain.'),
    ('他|也|没|去', 'He didn’t go either.', dict(alts=['他|也|没有|去'])),
], note='也 and 都 sit after the subject and before the verb (and before 不 / 没). 也 comes before 都.')

P('jiu-cai', 'Sooner or later than expected: 就 / 才', [
    ('他|七点|就|来|了', 'He came as early as seven.', dict(gap=('就', ['才', '都']), alts=['他|七点|就|到|了'])),
    ('她|十点|才|起床', 'She didn’t get up until ten.', dict(gap=('才', ['就', '都']))),
    ('我|五分钟|就|到', 'I’ll be there in just five minutes.', dict(gap=('就', ['才', '再']))),
    ('他|晚上|十一点|才|回|家', 'He didn’t get home until 11 at night.', dict(gap=('才', ['就', '再']))),
    ('我们|八点|就|开始|了', 'We started as early as eight.', dict(gap=('就', ['才', '都']))),
    ('电影|九点|才|开始', 'The film doesn’t start until nine.', dict(gap=('才', ['就', '都']))),
], traps=['再'], note='就 = sooner than expected (often with 了); 才 = later than expected (no 了).')

P('you-zai-hai', 'Again: 又 (already happened) / 再 (still to come)', [
    ('他|又|来|了', 'He’s here again.', dict(gap=('又', ['再', '还']))),
    ('请|再|说|一遍', 'Please say it again.', dict(gap=('再', ['又', '还']))),
    ('我们|明天|再|来', 'We’ll come again tomorrow.', dict(gap=('再', ['又', '就']), alts=['明天|我们|再|来'])),
    ('你|又|喝|咖啡|了', 'You’re drinking coffee again!', dict(gap=('又', ['再', '才']))),
    ('吃|完|饭|再|走|吧', 'Finish eating, then go.', dict(gap=('再', ['又', '才']))),
    ('我|下次|再|买', 'I’ll buy it next time.', dict(gap=('再', ['又', '还']))),
], note='又 = again, for something that has happened; 再 = again / then, for something still to come.')

# ---------------------------------------------------------------- 12 measure words, 的
P('mw-rule', 'Number + measure word + noun', [
    ('我|要|两|杯|咖啡', 'I’d like two cups of coffee.', dict(gap=('杯', ['个', '本']), traps=['二', '个'])),
    ('他|买|了|三|本|书', 'He bought three books.', dict(gap=('本', ['个', '张']), traps=['个'])),
    ('我们|家|有|一|只{zhī}|猫', 'Our family has a cat.', dict(gap=('只', ['本', '件']), traps=['个'])),
    ('她|有|两|件|新|衣服', 'She has two new tops.', dict(gap=('件', ['张', '本']), traps=['二'])),
    ('请|给|我|一|张|票', 'Please give me a ticket.', dict(gap=('张', ['件', '只']), traps=['个'])),
    ('桌子|上|有|五|个|苹果', 'There are five apples on the table.', dict(gap=('个', ['本', '张']), traps=['只'])),
], note='A number (or 这 / 那 / 几) always needs a measure word before the noun. 两, not 二, before a measure word.')

P('de-attr', 'The thing I …: clause + 的 + noun', [
    ('这|是|我|昨天|买|的|书', 'This is the book I bought yesterday.'),
    ('我|喜欢|妈妈|做|的|菜', 'I like the food Mom makes.'),
    ('他|是|我|认识|的|医生', 'He’s a doctor I know.'),
    ('你|看|的|那个|电影|怎么样', 'How was the film you watched?'),
    ('坐|在|那儿|的|人|是|我|老师', 'The person sitting over there is my teacher.', dict(alts=['坐|在|那儿|的|人|是|我的|老师'])),
    ('我|找|到|了|你|要|的|书', 'I found the book you wanted.'),
], gap=('的', ['得', '地']), traps=['得'], note='Everything that describes a noun goes before it, joined by 的.')
