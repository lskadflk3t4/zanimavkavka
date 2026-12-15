"""Мосты: hand-checked practice data that the three books don't have (Dec 2026).
Writes bridge-x.json:
  calq  – sentences with a typical transfer error (calque / false friend): language, wrong sentence, right sentence(s), why, where the error comes from
  vn    – one noun, the verb that goes with it in each language (+ three verbs that do NOT go with it there)
  parts – English phrasal-verb particles grouped by meaning, with the German and Russian verbs that do the same job
Every distractor in vn was chosen so it is wrong in that language (alternatives that are also correct are left out)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# ---------- fix the calque: [lang, wrong, right (str or list), why, source of the error] ----------
CALQ = [
 # English (from German / Russian / French)
 ['en', 'It rained strong all night.', 'It rained heavily all night.', 'Rain is heavy in English; DE stark, RU сильный, FR fort are the trap.', 'DE · RU · FR'],
 ['en', 'We had strong rain all night.', 'We had heavy rain all night.', 'heavy rain — only English uses “heavy”.', 'DE · RU · FR'],
 ['en', 'She has yellow hair.', 'She has blond hair.', 'Hair is blond (or fair) in English.', 'RU · ZH'],
 ['en', 'It is easy to get friends at university.', 'It is easy to make friends at university.', 'make friends; DE Freunde finden, RU заводить друзей.', 'DE · RU'],
 ['en', 'This question is of high importance.', 'This question is of great importance.', 'of great importance; DE von großer Bedeutung.', 'DE'],
 ['en', 'Can I give a suggestion?', 'Can I make a suggestion?', 'make a suggestion; DE einen Vorschlag machen.', 'RU · FR'],
 ['en', 'We made a party on Saturday.', ['We had a party on Saturday.', 'We threw a party on Saturday.'], 'have / throw a party; DE eine Party machen, FR faire une fête are the trap.', 'DE · FR'],
 ['en', 'She makes research on climate change.', 'She does research on climate change.', 'do research; RU проводить исследование.', 'DE · FR'],
 ['en', 'Can you say a reason for that?', 'Can you give a reason for that?', 'give a reason; DE einen Grund nennen, RU назвать причину.', 'DE · RU'],
 ['en', 'The workers made a strike.', 'The workers went on strike.', 'go on strike; DE in den Streik treten, FR se mettre en grève.', 'DE · RU'],
 ['en', 'There is high competition for these jobs.', ['There is fierce competition for these jobs.', 'There is stiff competition for these jobs.'], 'fierce / stiff competition; DE harte Konkurrenz.', 'DE · RU'],
 ['en', 'We made a survey among our customers.', ['We carried out a survey among our customers.', 'We did a survey among our customers.', 'We conducted a survey among our customers.'], 'carry out / conduct a survey; DE eine Umfrage durchführen.', 'DE · FR'],
 ['en', 'Students get knowledge from books.', 'Students acquire knowledge from books.', 'acquire knowledge; DE Wissen erwerben.', 'RU'],
 ['en', 'Finally they found an agreement.', ['Finally they reached an agreement.', 'Finally they came to an agreement.'], 'reach / come to an agreement; DE eine Einigung erzielen.', 'DE · FR'],
 ['en', 'He makes sport every day.', ['He does sport every day.', 'He plays sport every day.'], 'do sport; DE Sport treiben/machen, FR faire du sport.', 'DE · FR'],
 ['en', 'We made the conclusion that the plan works.', ['We came to the conclusion that the plan works.', 'We reached the conclusion that the plan works.'], 'come to / reach a conclusion; DE zu dem Schluss kommen.', 'RU'],
 ['en', 'Water is very essential for life.', 'Water is absolutely essential for life.', '“essential” is already extreme: absolutely, not very.', 'DE · RU'],
 ['en', 'We must give a solution to this problem.', 'We must find a solution to this problem.', 'find a solution — DE, RU and FR also “find”.', 'RU'],
 ['en', 'You should make more exercise.', ['You should do more exercise.', 'You should get more exercise.'], 'do / get exercise; DE sich bewegen.', 'FR'],
 ['en', 'My father made an operation last week.', 'My father had an operation last week.', 'the patient has an operation, the surgeon performs it.', 'RU · FR'],
 ['en', 'They got a baby in May.', 'They had a baby in May.', 'have a baby; DE ein Kind bekommen is the trap (bekommen = get).', 'DE'],
 ['en', 'Her first book made great success.', ['Her first book enjoyed great success.', 'Her first book had great success.', 'Her first book was a great success.'], 'enjoy / have great success; RU пользоваться успехом.', 'DE · FR'],
 ['en', 'He has high computer skills.', ['He has advanced computer skills.', 'He has good computer skills.'], 'advanced / good skills; DE hohe Kenntnisse is the trap.', 'DE'],
 ['en', 'She has big experience in marketing.', ['She has considerable experience in marketing.', 'She has a lot of experience in marketing.'], 'considerable / a lot of experience; DE große Erfahrung, RU большой опыт.', 'DE · RU'],
 ['en', 'Everybody does mistakes.', 'Everybody makes mistakes.', 'make mistakes; DE Fehler machen.', 'RU'],
 ['en', 'Only a little minority voted no.', 'Only a small minority voted no.', 'a small minority / number / amount — not little.', 'DE · RU'],
 ['en', 'Prices increased strongly last year.', ['Prices increased significantly last year.', 'Prices increased sharply last year.'], 'increase significantly / sharply; DE stark steigen.', 'DE · RU'],
 ['en', 'Please do an effort.', 'Please make an effort.', 'make an effort; DE sich Mühe geben.', 'RU'],
 ['en', 'I don’t want to bring you trouble.', ['I don’t want to cause you trouble.', 'I don’t want to put you to any trouble.'], 'cause trouble; DE Umstände machen, ZH 添麻烦.', 'RU'],
 ['en', 'It was a big pleasure to meet you.', 'It was a great pleasure to meet you.', 'a great pleasure; DE große Freude.', 'DE · RU'],
 ['en', 'He was very furious.', 'He was absolutely furious.', '“furious” is already extreme.', 'DE · RU'],
 ['en', 'We have big hopes for the new team.', 'We have high hopes for the new team.', 'high hopes — English measures hope by height.', 'DE · RU · FR'],
 ['en', 'I am of the meaning that we should wait.', 'I am of the opinion that we should wait.', 'der Meinung sein = be of the opinion; Meinung ≠ meaning (Bedeutung).', 'DE'],
 ['en', 'I have 25 years.', ['I am 25.', 'I am 25 years old.'], 'age uses “be” in English; FR j’ai 25 ans.', 'FR'],
 ['en', 'I make my homework in the evening.', 'I do my homework in the evening.', 'do homework; DE Hausaufgaben machen.', 'DE · FR'],
 ['en', 'Since two years I live in Berlin.', ['I have lived in Berlin for two years.', 'I have been living in Berlin for two years.'], 'for + present perfect; DE seit + Präsens is the trap.', 'DE · FR · RU'],
 ['en', 'I am agree with you.', 'I agree with you.', '“agree” is a verb; FR je suis d’accord, RU я согласен.', 'FR · RU'],
 ['en', 'He explained me the rule.', 'He explained the rule to me.', 'explain something to somebody; DE er hat mir erklärt.', 'DE · RU'],
 ['en', 'It depends from the weather.', 'It depends on the weather.', 'depend on; RU зависеть от, FR dépendre de.', 'RU · FR'],
 ['en', 'Can you borrow me your pen?', 'Can you lend me your pen?', 'lend = give for a time, borrow = take; DE leihen covers both.', 'DE'],
 ['en', 'I became a letter from my bank.', ['I got a letter from my bank.', 'I received a letter from my bank.'], 'bekommen = get / receive, not become (werden).', 'DE'],
 ['en', 'I wait you at the station.', ['I’ll wait for you at the station.', 'I will wait for you at the station.', 'I’m waiting for you at the station.'], 'wait for somebody; RU ждать тебя, FR attendre quelqu’un.', 'RU · FR'],
 ['en', 'Let’s make a photo.', 'Let’s take a photo.', 'take a photo; DE ein Foto machen, RU сделать фото.', 'DE · RU'],
 # German (from Russian / English / French)
 ['de', 'Ich habe eine Entscheidung genommen.', 'Ich habe eine Entscheidung getroffen.', 'eine Entscheidung treffen; RU принять, FR prendre are the trap.', 'RU · FR · EN'],
 ['de', 'Er hat mir eine Frage gefragt.', 'Er hat mir eine Frage gestellt.', 'eine Frage stellen; EN ask a question.', 'EN · RU'],
 ['de', 'Ich bin interessiert in Musik.', ['Ich interessiere mich für Musik.', 'Ich bin an Musik interessiert.'], 'sich interessieren für / interessiert sein an; EN interested in.', 'EN'],
 ['de', 'Das hängt auf dem Wetter ab.', 'Das hängt vom Wetter ab.', 'abhängen von + Dat; RU зависеть от.', 'RU'],
 ['de', 'Ich gratuliere dir mit dem Geburtstag.', 'Ich gratuliere dir zum Geburtstag.', 'gratulieren zu; RU поздравлять с is the trap.', 'RU'],
 ['de', 'Ich träume über eine Reise nach Japan.', 'Ich träume von einer Reise nach Japan.', 'träumen von; EN dream about, RU мечтать о.', 'EN · RU'],
 ['de', 'Der Preis ist zu teuer.', 'Der Preis ist zu hoch.', 'Ein Preis ist hoch; die Sache ist teuer.', 'RU · EN'],
 ['de', 'Ich lerne an der Universität Medizin.', 'Ich studiere an der Universität Medizin.', 'an der Uni studieren; RU учиться is the trap.', 'RU'],
 ['de', 'Ich kenne Deutsch.', ['Ich kann Deutsch.', 'Ich spreche Deutsch.'], 'eine Sprache können / sprechen; RU знать язык.', 'RU'],
 ['de', 'Er hat mir mit den Hausaufgaben geholfen.', 'Er hat mir bei den Hausaufgaben geholfen.', 'jemandem bei etwas helfen; EN help with.', 'EN · RU'],
 ['de', 'Ich gebe morgen eine Prüfung.', ['Ich mache morgen eine Prüfung.', 'Ich lege morgen eine Prüfung ab.'], 'eine Prüfung machen / ablegen; RU сдавать is not geben.', 'RU'],
 ['de', 'Ich warte dich am Bahnhof.', ['Ich warte am Bahnhof auf dich.', 'Ich warte auf dich am Bahnhof.'], 'warten auf + Akk; RU ждать тебя.', 'RU'],
 ['de', 'Ich bin kalt.', 'Mir ist kalt.', 'Mir ist kalt (feeling); ich bin kalt = I am a cold person.', 'EN · FR'],
 ['de', 'Ich habe meinen Freund besucht im Krankenhaus.', 'Ich habe meinen Freund im Krankenhaus besucht.', 'Partizip at the end; EN/RU word order is the trap.', 'EN · RU'],
 ['de', 'Ich habe Hunger nach Schokolade.', ['Ich habe Lust auf Schokolade.', 'Ich habe Appetit auf Schokolade.'], 'Lust / Appetit auf etwas; EN hungry for.', 'EN'],
 ['de', 'Ich bin einverstanden zu dir.', 'Ich bin mit dir einverstanden.', 'mit jemandem einverstanden sein.', 'RU · FR'],
 # Russian (from German / English / French)
 ['ru', 'Я сделал решение.', 'Я принял решение.', 'принять решение; EN make, DE treffen are the trap.', 'EN · DE'],
 ['ru', 'Я беру душ каждое утро.', 'Я принимаю душ каждое утро.', 'принимать душ; EN take a shower.', 'EN'],
 ['ru', 'Он спросил мне вопрос.', ['Он задал мне вопрос.', 'Он задал вопрос мне.'], 'задать вопрос; EN ask a question.', 'EN · DE'],
 ['ru', 'Я интересуюсь в музыке.', 'Я интересуюсь музыкой.', 'интересоваться + твор. п.; EN interested in.', 'EN · DE'],
 ['ru', 'Это зависит на погоде.', 'Это зависит от погоды.', 'зависеть от + род. п.; EN depend on.', 'EN'],
 ['ru', 'Я жду на тебя.', 'Я жду тебя.', 'ждать кого-что; DE warten auf, EN wait for.', 'DE · EN'],
 ['ru', 'Я часто думаю на тебя.', 'Я часто думаю о тебе.', 'думать о + предл. п.; DE denken an is the trap.', 'DE'],
 ['ru', 'Я имею двадцать пять лет.', 'Мне двадцать пять лет.', 'возраст: мне … лет; FR j’ai 25 ans.', 'FR'],
 ['ru', 'Это делает смысл.', 'Это имеет смысл.', 'иметь смысл; EN make sense.', 'EN'],
 ['ru', 'Я спросил его о помощи.', 'Я попросил его о помощи.', 'просить о помощи (ask for) ≠ спрашивать (ask a question).', 'EN · DE'],
 ['ru', 'Я учу в университете.', 'Я учусь в университете.', 'учиться = study at; учить = teach / learn something.', 'DE · EN'],
 ['ru', 'Я позвонил к тебе вчера.', 'Я позвонил тебе вчера.', 'звонить кому (дат. п.) without a preposition.', 'DE · FR'],
 ['ru', 'Он женат на ней с пяти лет.', 'Он женат на ней уже пять лет.', 'уже пять лет = for five years; с пяти лет = since the age of five.', 'DE · FR'],
 ['ru', 'Я сделал фотографию города.', ['Я сфотографировал город.', 'Я сделал фотографию города.'], 'Both are fine — check the note: сделать фото is colloquial, сфотографировать is neutral.', '—'],
 ['ru', 'Мне нравится очень этот фильм.', 'Мне очень нравится этот фильм.', 'очень before the verb.', 'EN · FR'],
 ['ru', 'Я помню на это.', ['Я помню об этом.', 'Я помню это.'], 'помнить что / о чём; DE sich erinnern an.', 'DE'],
 # French (from English / German / Russian)
 ['fr', 'Je suis vingt-cinq ans.', 'J’ai vingt-cinq ans.', 'avoir … ans; EN I am 25.', 'EN · DE'],
 ['fr', 'J’ai fait une décision.', 'J’ai pris une décision.', 'prendre une décision; EN make a decision.', 'EN'],
 ['fr', 'Ça dépend sur le temps.', 'Ça dépend du temps.', 'dépendre de; EN depend on.', 'EN'],
 ['fr', 'J’attends pour le bus.', 'J’attends le bus.', 'attendre quelque chose (no preposition); EN wait for.', 'EN · DE'],
 ['fr', 'Je cherche pour mes clés.', 'Je cherche mes clés.', 'chercher quelque chose; EN look for.', 'EN'],
 ['fr', 'Je suis intéressé dans la musique.', ['Je m’intéresse à la musique.', 'Je suis intéressé par la musique.'], 's’intéresser à; EN interested in.', 'EN'],
 ['fr', 'Il m’a demandé une question.', 'Il m’a posé une question.', 'poser une question; EN ask a question.', 'EN'],
 ['fr', 'Je pense de toi.', 'Je pense à toi.', 'penser à quelqu’un; EN think of.', 'EN'],
 ['fr', 'Je rêve sur un voyage au Japon.', 'Je rêve d’un voyage au Japon.', 'rêver de; EN dream about.', 'EN · RU'],
 ['fr', 'Je vais au médecin.', 'Je vais chez le médecin.', 'chez + a person; DE zum Arzt, RU к врачу.', 'DE · RU'],
 ['fr', 'Je suis froid.', 'J’ai froid.', 'avoir froid / chaud / faim; EN I am cold.', 'EN · DE'],
 ['fr', 'Je suis faim.', 'J’ai faim.', 'avoir faim; EN I am hungry.', 'EN'],
 ['fr', 'Il m’a aidé avec mes devoirs.', 'Il m’a aidé à faire mes devoirs.', 'aider quelqu’un à faire quelque chose.', 'EN'],
]

# ---------- one noun, five verbs: concept, then per language [phrase with ＿, right verb, three wrong verbs] ----------
VN = [
 ['a decision', {'en': ['＿ a decision', 'make', ['do', 'give', 'put']], 'de': ['eine Entscheidung ＿', 'treffen', ['machen', 'nehmen', 'geben']],
   'ru': ['＿ решение', 'принять', ['сделать', 'взять', 'дать']], 'fr': ['＿ une décision', 'prendre', ['faire', 'donner', 'mettre']], 'zh': ['＿决定', '做', ['拿', '给', '打']]}],
 ['a question', {'en': ['＿ a question', 'ask', ['make', 'do', 'give']], 'de': ['eine Frage ＿', 'stellen', ['fragen', 'machen', 'geben']],
   'ru': ['＿ вопрос', 'задать', ['спросить', 'сделать', 'дать']], 'fr': ['＿ une question', 'poser', ['demander', 'faire', 'donner']], 'zh': ['＿问题', '提', ['做', '打', '开']]}],
 ['a photo', {'en': ['＿ a photo', 'take', ['make', 'do', 'give']], 'de': ['ein Foto ＿', 'machen', ['nehmen', 'geben', 'treffen']],
   'ru': ['＿ фото', 'сделать', ['взять', 'принять', 'дать']], 'fr': ['＿ une photo', 'prendre', ['donner', 'mettre', 'tenir']], 'zh': ['＿照片', '拍', ['做', '打', '开']]}],
 ['attention', {'en': ['＿ attention', 'pay', ['make', 'do', 'put']], 'de': ['Aufmerksamkeit ＿', 'schenken', ['zahlen', 'machen', 'nehmen']],
   'ru': ['＿ внимание', 'обратить', ['заплатить', 'дать', 'сделать']], 'fr': ['＿ attention', 'faire', ['payer', 'donner', 'prendre']]}],
 ['a shower', {'en': ['＿ a shower', 'take', ['make', 'do', 'give']], 'de': ['eine Dusche ＿', 'nehmen', ['machen', 'treffen', 'geben']],
   'ru': ['＿ душ', 'принять', ['взять', 'сделать', 'дать']], 'fr': ['＿ une douche', 'prendre', ['faire', 'donner', 'mettre']], 'zh': ['＿澡', '洗', ['做', '打', '拿']]}],
 ['a mistake', {'en': ['＿ a mistake', 'make', ['do', 'take', 'give']], 'de': ['einen Fehler ＿', 'machen', ['tun', 'nehmen', 'geben']],
   'ru': ['＿ ошибку', 'сделать', ['взять', 'дать', 'принять']], 'fr': ['＿ une erreur', 'faire', ['prendre', 'donner', 'mettre']], 'zh': ['＿错误', '犯', ['做', '打', '拿']]}],
 ['a party', {'en': ['＿ a party', 'have', ['make', 'do', 'take']], 'de': ['eine Party ＿', 'feiern', ['nehmen', 'treffen', 'stellen']],
   'ru': ['＿ вечеринку', 'устроить', ['принять', 'взять', 'поставить']], 'fr': ['＿ une fête', 'faire', ['prendre', 'mettre', 'tenir']], 'zh': ['＿派对', '开', ['做', '打', '拿']]}],
 ['a role', {'en': ['＿ a role', 'play', ['make', 'do', 'take']], 'de': ['eine Rolle ＿', 'spielen', ['machen', 'nehmen', 'geben']],
   'ru': ['＿ роль', 'играть', ['делать', 'брать', 'давать']], 'fr': ['＿ un rôle', 'jouer', ['faire', 'prendre', 'donner']], 'zh': ['＿角色', '扮演', ['做', '打', '拿']]}],
 ['an exam (sit it)', {'en': ['＿ an exam', 'take', ['make', 'put', 'go']], 'de': ['eine Prüfung ＿', 'ablegen', ['nehmen', 'geben', 'treffen']],
   'ru': ['＿ экзамен', 'сдавать', ['давать', 'делать', 'брать']], 'fr': ['＿ un examen', 'passer', ['prendre', 'donner', 'mettre']], 'zh': ['＿考试', '参加', ['做', '打', '拿']]}],
 ['advice', {'en': ['＿ advice', 'give', ['make', 'do', 'say']], 'de': ['einen Rat ＿', 'geben', ['machen', 'stellen', 'treffen']],
   'ru': ['＿ совет', 'дать', ['сделать', 'поставить', 'задать']], 'fr': ['＿ un conseil', 'donner', ['faire', 'mettre', 'poser']], 'zh': ['＿建议', '给', ['做', '打', '开']]}],
 ['an effort', {'en': ['＿ an effort', 'make', ['do', 'take', 'give']], 'de': ['sich Mühe ＿', 'geben', ['nehmen', 'stellen', 'treffen']],
   'ru': ['＿ усилия', 'приложить', ['дать', 'взять', 'поставить']], 'fr': ['＿ un effort', 'faire', ['prendre', 'donner', 'mettre']], 'zh': ['＿功夫', '下', ['打', '拿', '开']]}],
 ['a walk', {'en': ['＿ for a walk', 'go', ['make', 'do', 'give']], 'de': ['einen Spaziergang ＿', 'machen', ['nehmen', 'geben', 'treffen']],
   'fr': ['＿ une promenade', 'faire', ['prendre', 'donner', 'mettre']]}],
 ['a conclusion', {'en': ['＿ a conclusion', 'draw', ['take', 'do', 'give']], 'de': ['eine Schlussfolgerung ＿', 'ziehen', ['nehmen', 'treffen', 'geben']],
   'ru': ['＿ вывод', 'сделать', ['взять', 'дать', 'принять']], 'fr': ['＿ une conclusion', 'tirer', ['prendre', 'donner', 'mettre']], 'zh': ['＿结论', '得出', ['打', '拿', '开']]}],
 ['a risk', {'en': ['＿ a risk', 'take', ['make', 'do', 'give']], 'de': ['ein Risiko ＿', 'eingehen', ['machen', 'nehmen', 'geben']],
   'ru': ['＿ на риск', 'пойти', ['сделать', 'взять', 'дать']], 'fr': ['＿ un risque', 'prendre', ['faire', 'donner', 'mettre']], 'zh': ['＿险', '冒', ['做', '打', '拿']]}],
 ['measures', {'en': ['＿ measures', 'take', ['make', 'do', 'give']], 'de': ['Maßnahmen ＿', 'ergreifen', ['machen', 'nehmen', 'geben']],
   'ru': ['＿ меры', 'принять', ['сделать', 'взять', 'дать']], 'fr': ['＿ des mesures', 'prendre', ['faire', 'donner', 'mettre']], 'zh': ['＿措施', '采取', ['做', '打', '拿']]}],
 ['a speech', {'en': ['＿ a speech', 'give', ['hold', 'take', 'say']], 'de': ['eine Rede ＿', 'halten', ['geben', 'machen', 'nehmen']],
   'ru': ['＿ речь', 'произнести', ['сделать', 'дать', 'взять']], 'fr': ['＿ un discours', 'prononcer', ['dire', 'donner', 'prendre']], 'zh': ['＿演讲', '发表', ['打', '拿', '开']]}],
 ['a promise (make it)', {'en': ['＿ a promise', 'make', ['do', 'take', 'say']], 'de': ['ein Versprechen ＿', 'geben', ['nehmen', 'stellen', 'treffen']],
   'ru': ['＿ обещание', 'дать', ['сделать', 'взять', 'поставить']], 'fr': ['＿ une promesse', 'faire', ['prendre', 'mettre', 'poser']]}],
 ['a promise (keep it)', {'en': ['＿ a promise', 'keep', ['hold', 'take', 'make']], 'de': ['ein Versprechen ＿', 'halten', ['behalten', 'nehmen', 'machen']],
   'ru': ['＿ обещание', 'сдержать', ['взять', 'сделать', 'принять']], 'fr': ['＿ une promesse', 'tenir', ['prendre', 'faire', 'mettre']], 'zh': ['＿诺言', '遵守', ['做', '打', '拿']]}],
 ['a phone call', {'en': ['＿ a phone call', 'make', ['do', 'give', 'hold']], 'de': ['ein Telefonat ＿', 'führen', ['nehmen', 'geben', 'stellen']],
   'ru': ['＿ звонок', 'сделать', ['взять', 'поставить', 'положить']], 'fr': ['＿ un coup de fil', 'passer', ['prendre', 'mettre', 'faire']], 'zh': ['＿电话', '打', ['做', '拿', '开']]}],
 ['the bed', {'en': ['＿ the bed', 'make', ['do', 'put', 'take']], 'de': ['das Bett ＿', 'machen', ['tun', 'stellen', 'legen']],
   'ru': ['＿ кровать', 'заправить', ['сделать', 'поставить', 'дать']], 'fr': ['＿ le lit', 'faire', ['prendre', 'mettre', 'donner']], 'zh': ['＿床', '铺', ['做', '打', '开']]}],
 ['homework', {'en': ['＿ homework', 'do', ['make', 'take', 'give']], 'de': ['Hausaufgaben ＿', 'machen', ['tun', 'nehmen', 'geben']],
   'ru': ['＿ домашнее задание', 'делать', ['брать', 'принимать', 'ставить']], 'fr': ['＿ ses devoirs', 'faire', ['prendre', 'donner', 'mettre']], 'zh': ['＿作业', '做', ['打', '拿', '开']]}],
 ['the law (not obey it)', {'en': ['＿ the law', 'break', ['make', 'do', 'cut']], 'de': ['das Gesetz ＿', 'brechen', ['machen', 'schneiden', 'nehmen']],
   'ru': ['＿ закон', 'нарушить', ['сломать', 'сделать', 'разбить']], 'fr': ['＿ la loi', 'enfreindre', ['casser', 'faire', 'prendre']], 'zh': ['＿法律', '违反', ['做', '打', '拿']]}],
 ['weight (lose it)', {'en': ['＿ weight', 'lose', ['take', 'make', 'put']], 'de': ['Gewicht ＿', 'verlieren', ['nehmen', 'machen', 'geben']],
   'ru': ['＿ вес', 'сбросить', ['взять', 'сделать', 'дать']], 'fr': ['＿ du poids', 'perdre', ['prendre', 'faire', 'mettre']]}],
 ['experience (get more)', {'en': ['＿ experience', 'gain', ['make', 'do', 'take']], 'de': ['Erfahrungen ＿', 'sammeln', ['nehmen', 'geben', 'treffen']],
   'ru': ['＿ опыта', 'набраться', ['сделать', 'взять', 'дать']], 'fr': ['＿ de l’expérience', 'acquérir', ['faire', 'donner', 'mettre']], 'zh': ['＿经验', '积累', ['做', '打', '拿']]}],
 ['progress', {'en': ['＿ progress', 'make', ['do', 'take', 'give']], 'de': ['Fortschritte ＿', 'machen', ['nehmen', 'geben', 'treffen']],
   'ru': ['＿ успехи', 'делать', ['брать', 'давать', 'принимать']], 'fr': ['＿ des progrès', 'faire', ['prendre', 'donner', 'mettre']], 'zh': ['＿进步', '取得', ['做', '打', '开']]}],
 ['a secret (not tell it)', {'en': ['＿ a secret', 'keep', ['hold', 'save', 'make']], 'de': ['ein Geheimnis ＿', 'bewahren', ['halten', 'machen', 'nehmen']],
   'ru': ['＿ тайну', 'хранить', ['сделать', 'взять', 'дать']], 'fr': ['＿ un secret', 'garder', ['faire', 'prendre', 'mettre']], 'zh': ['＿秘密', '保守', ['做', '打', '拿']]}],
 ['a lie', {'en': ['＿ a lie', 'tell', ['say', 'make', 'do']], 'de': ['eine Lüge ＿', 'erzählen', ['sagen', 'machen', 'sprechen']],
   'fr': ['＿ un mensonge', 'dire', ['parler', 'faire', 'donner']], 'zh': ['＿谎', '说', ['做', '打', '拿']]}],
 ['a goal (reach it)', {'en': ['＿ a goal', 'achieve', ['make', 'do', 'take']], 'de': ['ein Ziel ＿', 'erreichen', ['machen', 'nehmen', 'geben']],
   'ru': ['＿ цели', 'достичь', ['сделать', 'взять', 'дать']], 'fr': ['＿ un objectif', 'atteindre', ['faire', 'prendre', 'donner']], 'zh': ['＿目标', '实现', ['做', '打', '拿']]}],
]

# ---------- particles by meaning: [particle, meaning, German pattern, Russian pattern, [[phrasal verb, German, Russian], ...]] ----------
PARTS = [
 ['up', 'finished, used completely', 'auf- / aus-', 'с- / вы- / из-', [['eat up', 'aufessen', 'съесть'], ['drink up', 'austrinken', 'выпить'], ['use up', 'aufbrauchen', 'израсходовать'], ['tidy up', 'aufräumen', 'убрать'], ['fill up', 'auffüllen', 'наполнить']]],
 ['up', 'more, higher, bigger', 'auf- / hoch-', 'под- / при-', [['turn up (the volume)', 'lauter machen', 'прибавить звук'], ['speed up', 'beschleunigen', 'ускорить'], ['go up (prices)', 'steigen', 'подняться'], ['grow up', 'aufwachsen', 'вырасти']]],
 ['up', 'appear, come into view', 'auf-', 'по- / воз-', [['show up', 'auftauchen', 'появиться'], ['come up (a topic)', 'aufkommen', 'возникнуть'], ['pop up', 'auftauchen', 'всплыть']]],
 ['down', 'less, lower, calmer', 'herunter- / ab-', 'у- / с- / за-', [['turn down (the volume)', 'leiser machen', 'убавить звук'], ['slow down', 'langsamer werden', 'замедлить'], ['calm down', 'sich beruhigen', 'успокоиться'], ['cut down on', 'einschränken', 'сократить']]],
 ['down', 'onto paper, recorded', 'auf- / nieder-', 'за-', [['write down', 'aufschreiben', 'записать'], ['note down', 'notieren', 'записать'], ['take down (notes)', 'mitschreiben', 'записать']]],
 ['down', 'stop working', 'zusammen- / herunter-', 'с- / вы-', [['break down', 'eine Panne haben', 'сломаться'], ['shut down', 'herunterfahren', 'выключить']]],
 ['off', 'leave, start a journey', 'ab- / los-', 'от- / у-', [['set off', 'aufbrechen', 'отправиться'], ['take off (plane)', 'abheben', 'взлететь'], ['drive off', 'losfahren', 'уехать']]],
 ['off', 'remove, separate', 'ab- / aus-', 'с- / от-', [['take off (clothes)', 'ausziehen', 'снять'], ['cut off', 'abschneiden', 'отрезать'], ['get off (the bus)', 'aussteigen', 'выйти']]],
 ['off', 'stop, cancel', 'ab- / aus-', 'от- / вы-', [['call off', 'absagen', 'отменить'], ['switch off', 'ausschalten', 'выключить'], ['put off', 'verschieben', 'отложить']]],
 ['out', 'go or take outside', 'aus- / heraus-', 'вы-', [['go out', 'ausgehen', 'выйти'], ['take out', 'herausnehmen', 'вынуть'], ['move out', 'ausziehen', 'выехать']]],
 ['out', 'until nothing is left', 'aus-', 'рас- / из-', [['sell out', 'ausverkaufen', 'распродать'], ['run out of', 'ausgehen (das Geld geht aus)', 'закончиться'], ['wear out', 'abnutzen', 'износить']]],
 ['out', 'discover, solve', 'heraus-', 'вы- / раз-', [['find out', 'herausfinden', 'выяснить'], ['work out', 'herausbekommen', 'разобраться'], ['figure out', 'dahinterkommen', 'понять']]],
 ['on', 'continue', 'weiter-', 'про- (продолжать)', [['go on', 'weitermachen', 'продолжать'], ['carry on', 'weitermachen', 'продолжать'], ['read on', 'weiterlesen', 'читать дальше']]],
 ['on', 'start, put on the body', 'an-', 'на- / в-', [['put on (clothes)', 'anziehen', 'надеть'], ['switch on', 'einschalten', 'включить'], ['try on', 'anprobieren', 'примерить']]],
 ['in', 'enter, put inside', 'ein- / herein-', 'в-', [['come in', 'hereinkommen', 'войти'], ['fill in (a form)', 'ausfüllen', 'заполнить'], ['hand in', 'abgeben', 'сдать'], ['check in', 'einchecken', 'зарегистрироваться']]],
 ['back', 'return', 'zurück-', 'вер- / пере-', [['come back', 'zurückkommen', 'вернуться'], ['call back', 'zurückrufen', 'перезвонить'], ['pay back', 'zurückzahlen', 'вернуть долг']]],
 ['over', 'again, carefully', 'über- / durch-', 'об- / про- / по-', [['think over', 'überdenken', 'обдумать'], ['look over', 'durchsehen', 'просмотреть'], ['go over', 'durchgehen', 'повторить']]],
 ['away', 'leave, get rid of', 'weg-', 'у- / вы-', [['go away', 'weggehen', 'уйти'], ['throw away', 'wegwerfen', 'выбросить'], ['give away', 'verschenken', 'отдать']]],
]


def main():
    vn = [{'c': c, 'l': {l: {'p': v[0], 'v': v[1], 'x': v[2]} for l, v in row.items()}} for c, row in VN]
    for e in vn:
        for l, v in e['l'].items():
            assert '＿' in v['p'] and v['v'] not in v['x'] and len(set(v['x'])) == 3, (e['c'], l)
    calq = [{'l': l, 'w': w, 'r': r if isinstance(r, list) else [r], 'n': n, 'src': s} for l, w, r, n, s in CALQ if s != '—']
    parts = [{'p': p, 'm': m, 'de': de, 'ru': ru, 'v': [{'en': a, 'de': b, 'ru': c} for a, b, c in vs]} for p, m, de, ru, vs in PARTS]
    out = {'calq': calq, 'vn': vn, 'parts': parts}
    json.dump(out, open(os.path.join(ROOT, 'bridge-x.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('calques', len(calq), '· noun+verb', len(vn), '· particle groups', len(parts), sum(len(p['v']) for p in parts), 'verbs')


if __name__ == '__main__':
    main()
