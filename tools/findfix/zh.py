# 改错 · Find & fix (Chinese) — hand-written items for tools/findfix/build.py
# Words are separated by spaces (they are joined without spaces on screen).
# {wrong|fix1/fix2} marks a wrong word; <<…>> marks the faulty part of a sentence-level error, then " ==> " and the correct sentence.

LANG = dict(id='zhff', code='zh', tts='zh-CN', title='改错 · Find & fix', short='改错', cjk=True,
            h1='改错 <small>· find the error and fix it</small>')

T = {
 'LE': '了 · aspect particle', 'BM': '不 / 没 · negation', 'MW': '量词 · measure word', 'WO': '语序 · word order',
 'DE': '的 / 得 / 地', 'SH': '是 + adjective', 'BI': '比 · comparison', 'BA': '把 sentence', 'CO': '补语 · complement',
 'CH': '错别字 · wrong character', 'DP': '搭配 · verb + object collocation', 'GL': '关联词 · connector', 'YZ': '有 / 在',
 'HN': '会 / 能 / 可以', 'ER': '二 / 两', 'YR': '又 / 再 / 还', 'PR': '介词 · preposition', 'PT': '句型 · sentence pattern',
}

HAND = [
 ('SH', "我 {是|很} 忙 。", "Adjectives work as predicates without 是: 我很忙."),
 ('SH', "这个 菜 {是|很} 好吃 。", "No 是 before an adjective."),
 ('BM', "我 昨天 {不|没} 去 上班 。", "Past events are negated with 没."),
 ('BM', "我 {没|不} 喜欢 吃 辣 的 。", "Likes, habits and the future are negated with 不."),
 ('LE', "我 昨天 没 {去了|去} 学校 。", "没 already says it didn't happen: no 了 after 没."),
 ('LE', "我 已经 {吃饭|吃饭了} 。", "已经 needs 了 at the end: 我已经吃饭了."),
 ('BI', "他 比 我 {很|更/还} 高 。", "No 很 in a 比 sentence; use 更 / 还 or nothing."),
 ('MW', "我 有 三 {个|本} 书 。", "Books take 本."),
 ('MW', "我 家 有 两 {个|只} 猫 。", "Most animals take 只."),
 ('MW', "我 买 了 一 {个|件} 衣服 。", "Clothes for the upper body take 件."),
 ('ER', "我 有 {二|两} 个 哥哥 。", "Before a measure word: 两."),
 ('WO', "我 去 北京 <<明天>> 。 ==> 我明天去北京。", "Time comes before the verb (subject + time + verb)."),
 ('WO', "我 <<吃饭 在 家>> 。 ==> 我在家吃饭。", "在 + place comes before the verb."),
 ('WO', "我 <<学 汉语 两 年 了>> 。 ==> 我学汉语学了两年了。", "With an object, the duration needs the verb repeated (or 我学了两年汉语)."),
 ('DE', "他 跑 {的|得} 很 快 。", "Verb + 得 + how: 跑得很快."),
 ('DE', "这 是 我 {得|的} 书 。", "Possession: 的."),
 ('DE', "他 高兴 {的|地} 笑 了 。", "Adverbial (how he laughed): 地 (many people write 的, but 地 is standard)."),
 ('BA', "请 把 门 {关|关上} 。", "把 + object + verb needs something after the verb (a complement, 了, a duration)."),
 ('BA', "我 把 {一本书|那本书} 放 在 桌子 上 。", "The object of 把 is specific: 那本书, not 一本书."),
 ('CO', "老师 说 得 太 快 了 ， 我 {不 听 懂|听不懂} 。", "Potential complement: 听不懂 (can't understand by listening)."),
 ('CO', "这 本 书 太 长 了 ， 我 今天 {看 没 完|看不完} 。", "Can't finish (potential complement): V + 不 + 完 → 看不完."),
 ('DP', "他 {穿|戴} 眼镜 。", "Glasses, hats, watches: 戴; clothes and shoes: 穿."),
 ('DP', "我们 下午 去 {打|踢} 足球 吧 。", "Football is kicked: 踢足球 (but 打篮球)."),
 ('DP', "我 每天 {开|骑} 自行车 上班 。", "Bikes are ridden: 骑自行车 (开 for cars)."),
 ('GL', "因为 下雨 了 ， {但是|所以} 我们 没 去 。", "因为 … 所以 …"),
 ('GL', "虽然 很 累 ， {所以|但是} 他 还是 去 了 。", "虽然 … 但是 …"),
 ('YR', "我 明天 {又|再} 来 。", "Future repetition: 再; 又 is for what already happened again."),
 ('YZ', "桌子 上 {在|有} 一 本 书 。", "Place + 有 + thing (there is)."),
 ('YZ', "我 的 书 {有|在} 桌子 上 。", "Thing + 在 + place (is located)."),
 ('HN', "我 不 {能|会} 游泳 ， 我 没 学 过 。", "A learned skill: 会."),
 ('HN', "我 {会|能/可以} 用 你 的 电脑 吗 ？", "Permission: 能 / 可以."),
 ('CH', "我 很 {高心|高兴} 。", "高兴: 兴 xìng, not 心."),
 ('CH', "明天 {在|再} 见 ！", "再见: 再 = again (在 = at)."),
 ('CH', "我 {座|坐} 公共汽车 去 。", "坐 is the verb (sit, take); 座 is a seat or a measure word."),
 ('CH', "他 {己经|已经} 走 了 。", "已经: 已 (half-closed), not 己 (self)."),
 (None, "我 昨天 没 去 上班 。", ""),
 (None, "他 比 我 高 一点儿 。", ""),
 (None, "我 在 家 吃饭 。", ""),
 (None, "她 汉语 说 得 很 好 。", ""),
 (None, "请 把 门 关上 。", ""),
 (None, "我 有 两 个 哥哥 。", ""),
 (None, "桌子 上 有 一 本 书 。", ""),
 (None, "虽然 很 累 ， 但是 他 还是 去 了 。", ""),
]

PARA = [
 ("上 个 周末 我 和 朋友 去 了 公园 。 天气 {是|很} 好 ， 我们 玩 {的|得} 很 开心 。 我 买 了 两 {个|瓶} 水 。 回家 以后 ， 我 {不|没} 做 作业 ， 因为 太 累 了 。",
  ["No 是 before an adjective", "Verb + 得 + how", "Bottles: 瓶", "Past: 没"]),
 ("我 的 弟弟 今年 十八 岁 。 他 比 我 {很|还/更} 高 ， 篮球 打 {的|得} 非常 好 。 他 每天 {开|骑} 自行车 去 学校 。",
  ["No 很 in 比 sentences", "打得非常好", "骑自行车"]),
 ("昨天 我 {不|没} 去 学校 ， 因为 我 生病 了 。 妈妈 {坐|带} 我 去 了 医院 。 医生 说 ： “ 你 要 多 休息 ， 明天 {在|再} 来 看看 。 ”",
  ["Past: 没", "带 = take someone along", "再 = again (future)"]),
 ("我 家 {在|有} 四 口 人 。 我 有 {二|两} 个 姐姐 。 她们 都 喜欢 {穿|戴} 帽子 。",
  ["有 for how many people there are", "两 before a measure word", "戴帽子"]),
]
