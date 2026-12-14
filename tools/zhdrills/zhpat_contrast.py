"""句型 · ⚖ Contrast pairs: a round mixes only one confusable pair, so the context decides.
C('English', 'sentence with ＿', 'right|wrong|wrong', note)   '~x' = also possible"""

PAIRS = []


def pair(pid, title, desc, card, items):
    PAIRS.append(dict(id=pid, t=title, d=desc, card=card, items=items))


def C(en, s, opts, note=''):
    return (en, s, opts, note)


pair('bumei', '不 or 没', 'habits, the future, 是 / 有, adjectives, 过', 'bu-mei', [
    C('He didn’t come yesterday.', '他昨天＿来。', '没|不', 'It didn’t happen → 没.'),
    C('He’s not coming tomorrow.', '他明天＿来。', '不|没', 'The future → 不.'),
    C('I don’t drink coffee — I drink tea.', '我＿喝咖啡，我喝茶。', '不|没', 'A habit → 不.'),
    C('I haven’t had coffee yet today.', '我今天还＿喝咖啡呢。', '没|不', '还没…呢 = not yet.'),
    C('I don’t have any money.', '我＿有钱。', '没|不', '有 always takes 没.'),
    C('He isn’t a teacher.', '他＿是老师。', '不|没', '是 always takes 不.'),
    C('I can’t swim.', '我＿会游泳。', '不|没', 'Modal verbs take 不.'),
    C('I’ve never been to Beijing.', '我＿去过北京。', '没|不', 'Never (过) → 没.'),
    C('It was cold yesterday; today it isn’t.', '昨天很冷，今天＿冷。', '不|没', 'An adjective (a state) → 不.'),
    C('He didn’t go to work yesterday — he was ill.', '他昨天＿上班，他生病了。', '没|不', 'It didn’t happen → 没.'),
    C('I won’t eat lamb any more.', '我以后＿吃羊肉了。', '不|没', '不…了 = not any more (a decision).'),
])

pair('jiucai', '就 or 才', 'sooner or later than expected', 'jiu-cai', [
    C('He was up as early as six.', '他六点＿起床了。', '就|才', 'Earlier than expected → 就 (with 了).'),
    C('He didn’t get up until eleven.', '他十一点＿起床。', '才|就', 'Later than expected → 才 (no 了).'),
    C('I’ll be there in just five minutes.', '我五分钟＿到。', '就|才', 'Soon → 就.'),
    C('I waited an hour before he finally came.', '我等了一个小时他＿来。', '才|就', 'Only after a long time → 才.'),
    C('The film starts at eight; he was there by seven.', '电影八点开始，他七点＿到了。', '就|才', 'Early → 就.'),
    C('The film starts at eight; he didn’t arrive until nine.', '电影八点开始，他九点＿到。', '才|就', 'Late → 才.'),
    C('After just three months he could speak Chinese.', '他学了三个月＿会说汉语了。', '就|才', 'Fast → 就.'),
    C('It took him five years to speak even a little.', '他学了五年＿会说一点儿汉语。', '才|就', 'Slow → 才.'),
    C('Why are you only coming now?', '你怎么现在＿来？', '才|就', 'Later than expected → 才.'),
    C('As soon as class ended he went home.', '一下课他＿回家了。', '就|才', '一…就 = as soon as.'),
])

pair('youzai', '又 or 再', 'again: already happened or still to come', 'you-zai-hai', [
    C('He was late yesterday and he’s late again today.', '他昨天迟到了，今天＿迟到了。', '又|再', 'It has happened again → 又.'),
    C('Please say it again.', '请＿说一遍。', '再|又', 'Still to come → 再.'),
    C('This dish is great — I want to have it again.', '这个菜很好吃，我想＿吃一次。', '再|又', 'Still to come → 再.'),
    C('You’re drinking coffee again?', '你怎么＿喝咖啡了？', '又|再', 'Already happening again → 又.'),
    C('We’ll come again tomorrow.', '我们明天＿来。', '再|又', 'Future → 再.'),
    C('He called me again.', '他＿给我打电话了。', '又|再', 'It happened again → 又.'),
    C('Finish eating, then go.', '吃完饭＿走吧。', '再|又', '再 = then, afterwards.'),
    C('It’s raining — let’s go tomorrow instead.', '下雨了，我们明天＿去吧。', '再|又', 'Postponed → 再.'),
    C('You’ve bought a new phone again?', '你＿买新手机了？', '又|再', 'Already happened → 又.'),
    C('Don’t be late again!', '别＿迟到了！', '再|又', '别再 = don’t … again.'),
])

pair('leguo', '了 or 过', 'done, or ever done', 'guo', [
    C('I bought a book yesterday.', '我昨天买＿一本书。', '了|过', 'One completed action → 了.'),
    C('I’ve been to Beijing — it’s beautiful there.', '我去＿北京，那儿很漂亮。', '过|了', 'An experience → 过.'),
    C('Have you ever had lamb?', '你吃＿羊肉吗？', '过|了', 'Ever → 过.'),
    C('He drank two cups of coffee and now he can’t sleep.', '他喝＿两杯咖啡，现在睡不着。', '了|过', 'Completed, with a result now → 了.'),
    C('I’ve never seen this film.', '我没看＿这个电影。', '过|了', 'Never → 没…过. 了 can’t follow 没.'),
    C('We’ll leave once we’ve eaten.', '我们吃＿饭就走。', '了|过', 'V 了 O 就… = after that, then.'),
    C('I studied Chinese once, but I’ve forgotten it all.', '我学＿汉语，可是都忘了。', '过|了', 'Something you did at some point → 过.'),
    C('She just phoned you.', '她刚才给你打＿电话。', '了|过', 'One completed action → 了.'),
    C('Have you ever met him?', '你见＿他吗？', '过|了', 'Ever → 过.'),
    C('I ate an apple.', '我吃＿一个苹果。', '了|过', 'Completed, with a counted object → 了.'),
])

pair('youdian', '有点儿 or 一点儿', 'a bit: before or after the adjective', 'yidian-compare', [
    C('It’s a bit cold today.', '今天＿冷。', '有点儿|一点儿', 'Before an adjective, often a complaint → 有点儿.'),
    C('Make it a bit cheaper!', '便宜＿吧！', '一点儿|有点儿', 'After an adjective (a request) → 一点儿.'),
    C('This dish is a bit pricey.', '这个菜＿贵。', '有点儿|一点儿', 'Complaint, before the adjective → 有点儿.'),
    C('Please speak a bit more slowly.', '请说慢＿。', '一点儿|有点儿', 'After the adjective → 一点儿.'),
    C('I’m a bit tired; I want to rest.', '我＿累，想休息。', '有点儿|一点儿', 'Before the adjective → 有点儿.'),
    C('He’s a bit taller than me.', '他比我高＿。', '一点儿|有点儿', 'Comparison → adjective + 一点儿.'),
    C('I’d like a little water.', '我想喝＿水。', '一点儿|有点儿', 'A little of something (a noun) → 一点儿.'),
    C('This top is a bit big.', '这件衣服＿大。', '有点儿|一点儿', 'Before the adjective → 有点儿.'),
    C('Hurry up a bit!', '快＿！', '一点儿|有点儿', 'After the adjective (a request) → 一点儿.'),
    C('He’s a bit unhappy today.', '他今天＿不高兴。', '有点儿|一点儿', '有点儿 + 不 + adjective.'),
])

pair('huineng', '会, 能 or 可以', 'skill, ability / circumstance, permission', 'hui-neng-keyi', [
    C('I can’t swim — I never learned.', '我不＿游泳，我没学过。', '会|能|可以', 'A learned skill → 会.'),
    C('He’s been drinking — he can’t drive.', '他喝酒了，不＿开车。', '能|会|~可以', 'Circumstances don’t allow it → 能 (不可以 = not allowed, also possible).'),
    C('Is it OK to make a phone call here?', '这儿＿打电话吗？', '可以|会|~能', 'Permission → 可以 (能 also works).'),
    C('It’ll probably rain tomorrow.', '明天＿下雨。', '会|能|可以', 'Likely to happen → 会.'),
    C('My foot hurts — I can’t run today.', '我的脚很疼，今天不＿跑步。', '能|会|可以', 'Circumstances: you know how, but can’t today → 能.'),
    C('May I come in?', '我＿进来吗？', '可以|会|~能', 'Permission → 可以.'),
    C('He won’t come — he’s very busy.', '他不＿来的，他很忙。', '会|能|可以', '不会…的 = it won’t happen.'),
    C('Could you help me?', '你＿帮我一下吗？', '能|~可以|会', 'A request → 能 or 可以.'),
    C('She can speak three languages.', '她＿说三种语言。', '会|~能|可以', 'A learned skill → 会.'),
])

pair('dedide', '的, 得 or 地', 'noun · after a verb · before a verb', 'de-di-de', [
    C('This is my book.', '这是我＿书。', '的|得|地', 'Before a noun → 的.'),
    C('He runs fast.', '他跑＿很快。', '得|的|地', 'After a verb, how it’s done → 得.'),
    C('She laughed happily.', '她高兴＿笑了。', '地|的|得', 'Describing how, before the verb → 地.'),
    C('The clothes I bought yesterday look nice.', '我昨天买＿衣服很好看。', '的|得|地', 'Clause + 的 + noun.'),
    C('He speaks Chinese well.', '他说汉语说＿很好。', '得|的|地', 'After the verb → 得.'),
    C('Please speak slowly.', '请慢慢＿说。', '地|的|得', 'Before the verb → 地.'),
    C('Whose phone is that?', '那是谁＿手机？', '的|得|地', 'Possession → 的.'),
    C('You came too late.', '你来＿太晚了。', '得|的|地', 'After the verb → 得.'),
    C('a very tasty dish', '很好吃＿菜', '的|得|地', 'Before a noun → 的.'),
    C('He walked off quickly.', '他很快＿走了。', '地|的|得', 'Before the verb → 地.'),
])

pair('haishi', '还是 or 或者', 'or: question or statement', 'haishi-huozhe', [
    C('Tea or coffee?', '你喝茶＿咖啡？', '还是|或者', 'A question → 还是.'),
    C('Saturday or Sunday are both fine.', '星期六＿星期天都可以。', '或者|还是', 'A statement → 或者.'),
    C('Do you want to go today or tomorrow?', '你想今天去＿明天去？', '还是|或者', 'A question → 还是.'),
    C('You can take the bus or a taxi.', '你可以坐公共汽车＿坐出租车。', '或者|还是', 'A statement → 或者.'),
    C('Is he Chinese or Japanese?', '他是中国人＿日本人？', '还是|或者', 'A question → 还是.'),
    C('I don’t know whether he’s a teacher or a student.', '我不知道他是老师＿学生。', '还是|或者', 'Also inside “I don’t know whether …” → 还是.'),
    C('At weekends I read or watch films.', '周末我看书＿看电影。', '或者|还是', 'A statement → 或者.'),
    C('Rice or noodles?', '你要米饭＿面条？', '还是|或者', 'A question → 还是.'),
    C('Tea or coffee, either is fine.', '茶＿咖啡都行。', '或者|还是', 'A statement → 或者.'),
    C('Ask him whether he’s going or not.', '你问问他去＿不去。', '还是|或者', 'An embedded question → 还是.'),
])

pair('erliang', '二 or 两', 'counting, or before a measure word', 'er-liang', [
    C('I have two older brothers.', '我有＿个哥哥。', '两|二', 'Before a measure word → 两.'),
    C('Today is the twelfth.', '今天是十＿号。', '二|两', 'Inside a larger number → 二.'),
    C('Two cups of coffee, please.', '请给我＿杯咖啡。', '两|二', 'Before a measure word → 两.'),
    C('Lesson two is hard.', '第＿课很难。', '二|两', 'Ordinals → 第二.'),
    C('He’s twenty.', '他＿十岁了。', '二|两', '20 = 二十.'),
    C('It’s two o’clock.', '现在＿点。', '两|二', 'Two o’clock = 两点.'),
    C('I waited two hours.', '我等了＿个小时。', '两|二', 'Before a measure word → 两.'),
    C('One, two, three!', '一、＿、三！', '二|两', 'Counting → 二.'),
    C('I live on the second floor.', '我住在＿楼。', '二|两', 'The second floor (a number, not an amount) → 二楼.'),
    C('two hundred yuan', '＿百块钱', '两|~二', '两百 is the usual spoken form (二百 also correct).'),
])

pair('zaiyou', '有 or 在', 'there is, or where something is', 'you-zai', [
    C('There’s a book on the table.', '桌子上＿一本书。', '有|在', 'Place + 有 + something new.'),
    C('My book is on the table.', '我的书＿桌子上。', '在|有', 'A known thing + 在 + place.'),
    C('There’s a shop next to the school.', '学校旁边＿一个商店。', '有|在', 'Place + 有.'),
    C('Is your mom at home?', '你妈妈＿家吗？', '在|有', 'Someone + 在 + place.'),
    C('Is there anyone in the room?', '房间里＿人吗？', '有|在', 'Place + 有.'),
    C('The hospital is next to the school.', '医院＿学校旁边。', '在|有', 'A known place + 在.'),
    C('Where is he?', '他＿哪儿？', '在|有', 'Where something is → 在.'),
    C('There are lots of people there.', '那儿＿很多人。', '有|在', 'Place + 有.'),
    C('Your phone is here with me.', '你的手机＿我这儿。', '在|有', 'A known thing + 在.'),
    C('There’s a dog outside.', '外面＿一只狗。', '有|在', 'Place + 有.'),
])
