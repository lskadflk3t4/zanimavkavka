"""口语 · Daily phrases — section 14 (and 13) of the spoken-grammar list as practice:
a situation, sometimes what the other person says (💬), and you choose the natural thing to say.
S(situation, what they say or '', 'best|wrong|wrong', note, card)   '~x' = also fine
B / T as in zhpat_data.py."""
from build import S, B, T

TITLE = '口语 Daily phrases <small>asking · offering · thanks & sorry · opinions · greetings · particles</small>'
DOC_TITLE = '中文 · 口语 · Daily phrases'
INTRO = ('Everyday chunks people use dozens of times a day. Read the situation (💬 = what the other person says) and choose what you would say. '
         '🔊 reads the answer aloud, so you can say it after the voice.')

SECS = [
 ('k1', '请求 Asking & ordering', '麻烦你 · 能不能 · 请问 · 来两碗 · 多少钱', 'politeness'),
 ('k2', '建议 Suggesting & offering', '…吧 · 要不 · 不如 · 我来 · 要不要', 'yaobu'),
 ('k3', '回应 Thanks, sorry, yes & no', '不客气 · 没关系 · 不好意思{si} · 行 · 算了', 'politeness'),
 ('k4', '看法 Opinions & agreeing', '我觉得 · 我看 · 就是 · 不一定吧', 'wo-kan'),
 ('k5', '寒暄 Greetings, guests & goodbyes', '吃了吗 · 好久不见 · 随便坐 · 慢走 · 我先走了', 'greetings'),
 ('k6', '听不懂 When you don’t understand', '再说一遍 · 慢一点儿 · …是什么意思 · 怎么说', 'clarify'),
 ('k7', '语气 Particles & tone', '吧 · 呢 · 啊 · 嘛 · 呗 · 啦 · 着呢 · 而已', 'particles-intro'),
 ('k8', '嗯… Fillers & interjections', '那个 · 就是 · 然后 · 哎呀 · 天哪 · 哦', 'fillers'),
]

ITEMS = {
'k1': [
 S('You want a stranger to help you with your bag.', '', '麻烦你帮我拿一下。|你帮我拿。|我要你拿。', card='politeness', note='麻烦你 + V = could I trouble you to … — polite and very common.'),
 S('You ask a stranger the way to the subway.', '', '请问，地铁站在哪儿？|地铁站在哪儿吗？|你说地铁站。', card='qing', note='请问 = excuse me, may I ask.'),
 S('You order two bowls of noodles.', '💁 你们吃点儿什么？', '来两碗面。|~我要两碗面。|我们吃两面。', card='mw-container', note='来 + amount = I’ll have … (ordering).'),
 S('You want a glass of water.', '', '给我一杯水，好吗？|我是水。|给我水一杯。', card='mw-container'),
 S('You ask how much the apples are.', '', '苹果怎么卖？|~苹果多少钱一斤？|苹果几钱？', card='ji-duoshao', note='怎么卖？ = how much (per unit)? — what you hear at markets.'),
 S('You try to get a lower price.', '💁 一百块。', '能不能便宜一点儿？|能便宜有点儿吗？|你便宜吧。', card='yidianr', note='Adjective + 一点儿 for a request: 便宜一点儿, 快一点儿.'),
 S('You ask whether you can pay by phone (QR code).', '', '可以扫码吗？|会扫码吗？|扫码可以了吗？', card='keyi', note='Permission → 可以.'),
 S('You ask the waiter for the bill.', '', '服务员，买单！|~服务员，结账。|服务员，我付了。', card='politeness'),
 S('You want to say you’d like a coffee, politely.', '', '我想要一杯咖啡。|我是一杯咖啡。|我想一咖啡。', card='xiang'),
 B('Could you speak a bit more slowly?', ['你', '能', '说', '慢', '一点儿', '吗'], ans=['你能说慢一点儿吗？'], card='yidianr'),
 T('Ask “Excuse me, where is the toilet?”', ['请问，洗手间在哪儿？', '请问，厕所在哪儿？', '请问洗手间在哪儿？', '请问厕所在哪儿？', '请问，卫生间在哪儿？'], card='qing'),
],
'k2': [
 S('You suggest taking a taxi.', '', '我们打车吧。|我们打车吗。|我们打车呢。', card='ba-suggest', note='…吧 = let’s.'),
 S('The film is sold out. You suggest going tomorrow instead.', '', '要不我们明天再去？|要是我们明天去了。|不要我们明天去。', card='yaobu', note='要不 = how about … instead? (spoken).'),
 S('It’s raining. You suggest eating at home.', '', '不如在家吃吧。|不是在家吃吧。|不要在家吃了。', card='yaobu', note='不如 = might as well, would be better to.'),
 S('Your friend is going to a busy place. You advise going early.', '', '你最好早点儿去。|你很好早点儿去。|你好早去了。', card='yaobu', note='最好 = you’d better.'),
 S('Your friend reaches for the bill. You want to pay.', '', '我来吧。|~我来付。|我去吧。', card='wolai', note='我来 = let me (do it).'),
 S('You offer your guest something to drink.', '', '要不要喝点儿什么？|你喝不喝什么吗？|你要喝点儿吧吗？', card='wolai'),
 S('You ask your friend to come along.', '', '一起去吧！|一起去了！|一起去着！', card='ba-suggest'),
 S('You suggest a short break.', '', '我们休息一下吧。|我们休息一点儿吧。|我们一下休息吧。', card='yixia', note='V + 一下 softens the suggestion.'),
 S('Your friend hesitates about a dress. You say: try it on and see.', '', '你试试看。|你试看看。|你看试试。', card='vv-kan', note='VV看 = try and see.'),
 B('How about we go tomorrow instead?', ['要不', '我们', '明天', '再', '去'], ans=['要不我们明天再去？', '要不我们明天再去吧？', '要不我们明天再去。'], card='yaobu'),
 T('Offer: “Let me do it.”', ['我来吧。', '我来。', '我来吧'], card='wolai'),
],
'k3': [
 S('Someone thanks you.', '💬 谢谢你！', '不客气。|没关系。|对不起。', card='politeness', note='Thanks → 不客气 / 不用谢 / 没事儿.'),
 S('Someone apologises for stepping on your foot.', '💬 对不起！', '没关系。|不客气。|谢谢。', card='politeness', note='Sorry → 没关系 / 没事儿.'),
 S('You arrive late.', '', '不好意思{si}，我来晚了。|没关系，我来晚了。|不客气，我晚了。', card='politeness'),
 S('A friend suggests a plan you like.', '💬 我们七点见，好吗？', '行，就这么办。|~好的，没问题。|好吗，七点。', card='politeness'),
 S('You decide not to go after all.', '💬 你还去吗？', '算了，不去了。|算了，没去了。|算，不去。', card='suanle', note='算了 = forget it, never mind.'),
 S('The shop assistant offers a bag. You don’t need one.', '💬 要袋子吗？', '不用了，谢谢。|没用，谢谢。|不要了吗？', card='buyong'),
 S('Someone praises your Chinese.', '💬 你的中文说得真好！', '哪里哪里，还差得远呢。|对，我很好。|是的，我说得好。', card='politeness', note='Modest reply to praise: 哪里哪里 / 过奖了.'),
 S('Your colleague worked late for the team.', '', '辛苦了！|累死了！|你辛苦吗？', card='politeness', note='辛苦了 = thanks for your hard work.'),
 S('You missed the bus, but another one comes right away.', '', '还好，又来了一辆。|好还，又来了一辆。|差点儿，又来一辆。', card='haihao', note='还好 / 幸好 = luckily.'),
 S('Someone asks if you’re OK after a small fall.', '💬 你没事吧？', '没事儿，谢谢。|没关系，不客气。|我是没事。', card='politeness'),
 T('Say “Sorry, I’m late.”', ['不好意思{si}，我来晚了。', '对不起，我来晚了。', '不好意思{si}，我迟到了。', '对不起，我迟到了。'], card='politeness'),
],
'k4': [
 S('You give your opinion: you think he’s right.', '', '我觉得他说得对。|我觉得他说的对了。|我想他说得对吗。', card='wo-kan', note='我觉得 + clause = I think.'),
 S('You don’t think the plan will work.', '💬 这样做行吗？', '我看不行。|我看不了。|我不看行。', card='wo-kan', note='我看 = in my view (spoken).'),
 S('You strongly agree.', '💬 他太过分了！', '就是嘛！|就是吗？|是就嘛！', card='wo-kan', note='就是 / 就是嘛 = exactly!'),
 S('You politely disagree.', '💬 他肯定会来。', '不一定吧。|一定不吧。|不肯定了。', card='wo-kan', note='不一定吧 = not necessarily — softened by 吧.'),
 S('You’re not sure either.', '💬 明天几点开会？', '我也不太清楚。|我也太不清楚。|我不太也清楚。', card='bu-tai'),
 S('You agree: “Right.”', '💬 你是老王的朋友吧？', '对。|~是的。|是。', card='yesno', note='To answer a yes/no question, repeat the verb or say 对 / 是的.'),
 S('You say it should be fine.', '💬 会不会有问题？', '应该没问题。|应该没有问题吗。|应该不问题。', card='yinggai'),
 S('You think it looks like rain.', '', '好像要下雨了。|好像要下雨过。|像好要下雨了。', card='haoxiang'),
 B('In my view, it won’t work.', ['我', '看', '不行'], card='wo-kan'),
 T('Say “I think it’s too expensive.”', ['我觉得太贵了。', '我觉得太贵了'], card='wo-kan'),
],
'k5': [
 S('A neighbour greets you at lunchtime.', '💬 吃了吗？', '吃了，你呢？|我吃饭。|吃过了吗？', card='greetings', note='吃了吗 is just “hi” — answer briefly and ask back.'),
 S('You meet an old friend after a long time.', '', '好久不见，最近怎么样？|很久没看，你好吗？|好久不见吗？', card='greetings'),
 S('A guest comes in. You invite them to sit anywhere.', '', '随便坐。|坐随便。|你坐吧随便。', card='politeness'),
 S('At dinner you encourage your guest to eat more.', '', '多吃点儿！|吃很多！|吃多点儿了！', card='yidianr', note='多 + V + 点儿 = have some more.'),
 S('Your guest is leaving. You see them to the door.', '💬 我走了，再见！', '慢走！|快走！|走好吗？', card='politeness', note='慢走 = take care (to someone leaving).'),
 S('You need to leave the party before the others.', '', '我先走了。|我走先了。|我先去了吗。', card='politeness'),
 S('You see a colleague heading out.', '', '出去啊？|你去出吗？|出去了吗吧？', card='greetings', note='Greetings are often questions about the obvious.'),
 S('You say goodbye until later today.', '', '一会儿见！|一点儿见！|一下见！', card='greetings'),
 S('You answer the phone.', '', '喂？|嗯？|啊？', card='greetings', note='喂 wéi = hello (on the phone).'),
 T('Ask “How have you been lately?”', ['最近怎么样？', '你最近怎么样？', '最近好吗？', '你最近好吗？'], card='greetings'),
],
'k6': [
 S('You didn’t catch what was said.', '', '不好意思{si}，你说什么？|我听不见了吗？|你说了什么吧。', card='clarify'),
 S('You want it repeated once more.', '', '请再说一遍。|请又说一遍。|请说再一遍。', card='clarify', note='再 = again (future); 一遍 = once through.'),
 S('They speak too fast.', '', '你能说慢一点儿吗？|你能慢说一点儿吗？|你能说有点儿慢吗？', card='clarify'),
 S('You don’t know what 加油 means.', '', '“加油”是什么意思？|“加油”什么是意思？|“加油”意思什么？', card='clarify'),
 S('You want to know how to say “cake” in Chinese.', '', '“cake”用中文怎么说？|“cake”中文说怎么？|“cake”怎么说中文？', card='clarify'),
 S('You understood only part of it.', '', '我没完全听懂。|我不完全听懂。|我听没懂完全。', card='potential', note='没听懂 = didn’t understand (what I heard).'),
 S('You can’t read the menu.', '', '我看不懂菜单。|我不看懂菜单。|我没看得懂菜单。', card='potential'),
 B('Could you write it down for me?', ['你', '能', '帮我', '写下来', '吗'], ans=['你能帮我写下来吗？'], card='clarify'),
 T('Ask “What does this word mean?”', ['这个词是什么意思？', '这个字是什么意思？'], card='clarify'),
],
'k7': [
 S('Make it a suggestion: “Let’s go.”', '', '我们走吧。|我们走吗。|我们走呢。', card='ba-suggest'),
 S('Bounce the question back: “And you?”', '💬 我很好，你呢？', '我也很好。|你呢。|我很好吗。', card='ne-q'),
 S('Friendly agreement: “Sure!”', '💬 一起吃饭吧？', '好啊！|好吗！|好呢！', card='a', note='啊 adds warmth.'),
 S('It’s obvious — you told them so.', '', '我早就说过嘛。|我早就说过吗？|我早说过呢。', card='ma-obvious', note='嘛 = it’s obvious, isn’t it.'),
 S('“If it doesn’t work, just forget it then.”', '', '不行就算了呗。|不行就算了吗。|不行算了就呗。', card='bei-part', note='呗 = resigned “just …”.'),
 S('You’re back home, happily.', '', '我回来啦！|我回来吗！|我回来呗！', card='la-lou', note='啦 = 了 + 啊: lively.'),
 S('“It’s still early!” (spoken, emphatic)', '💬 快走吧，要迟到了！', '早着呢！|早了呢！|早过呢！', card='zhe-ne', note='Adj + 着呢 = really quite … (spoken).'),
 S('“I was only joking.”', '', '开玩笑而已。|开玩笑罢呢。|开玩笑只而已。', card='eryi'),
 S('“He’s asleep (right now).”', '💬 小王呢？', '他在睡觉呢。|他在睡觉吧了。|他睡觉着呢吗。', card='ne-other'),
 S('You check something you assume is true.', '', '你是新来的吧？|你是新来的呢？|你是新来的啦？', card='ba-suggest'),
],
'k8': [
 S('You need a moment to think how to say it.', '', '那个……就是，我想说……|吗……呢，我想说……|了……的，我想说……', card='fillers', note='那个 / 就是 = um, like.'),
 S('You want to hear the rest of the story.', '💬 我们到了以后……', '然后呢？|所以吗？|以后了？', card='fillers'),
 S('You just dropped your phone.', '', '哎呀！|嗯嗯！|喂！', card='interj', note='哎呀 = oh no / oops.'),
 S('Surprise at something amazing.', '💬 我中了一百万！', '天哪！|天了！|天吗！', card='interj'),
 S('You realise something.', '💬 他今天不来。', '哦{ò}，我知道了。|嗯，我知不道。|哎，我知道吗。', card='interj', note='哦 ò = oh, I see.'),
 S('A friendly “yes, I’m listening”.', '💬 我昨天去了那家店……', '嗯嗯。|哎呀。|天哪。', card='interj', note='嗯 = mm, yes — shows you’re listening.'),
 S('You didn’t hear and ask “huh?”.', '', '啊？|对啊。|好啊！', card='interj', note='啊？ with a rising tone = huh?'),
 S('You sigh.', '', '唉，又下雨了。|哎呀，又下雨啦吗。|喂，又下雨了。', card='interj'),
 S('You confirm, casually: “Right, right.”', '💬 你明天九点到，对吧？', '对对对。|是是是吗。|好的好吗。', card='fillers'),
],
}

# added December 2026 (patterns of the list that had no task yet; everything above is unchanged)
ITEMS['k8'] += [
 S('Playful surprise: oh hey, you’re here!', '', '哟，你来了！|哦，你来吗！|嗯，你来呢！', card='interj', note='哟 / 喔 = oh! (surprised, playful).'),
 S('You want to add one more point.', '', '另外，我还想说一件事。|别的，我还想说一件事。|其他，我还想说一件事。', card='erqie', note='另外 = also, in addition (starting a new point).'),
]
