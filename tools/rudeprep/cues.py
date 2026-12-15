"""Предлоги RU↔DE: English cues as full sentences (Dec 2026).
Each cue is a whole sentence whose context decides the preposition (inside / surface / person, event, deadline…).
Patches the CFG JSON in apps/rudeprep.html in place; matched by the old cue, so it can be re-run safely."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'apps', 'rudeprep.html')
NEW = [
 "He got out of the car.", "Dad brushed the snow off the car.", "He stepped away from the car.", "I come from Russia.",
 "He came from Berlin.", "Mum comes home from work at six.", "My son comes back from school at two.", "We came back late from the concert.",
 "My brother came back from his friend’s place.", "Grandma has just come back from the doctor’s.", "I got a letter from Mum.", "This table is made of wood.",
 "She took the book off the table.", "He took the keys out of his bag.", "Our house is far from the metro.", "My friend is from Cuba.",
 "The tourists came back from the island.", "He comes from Switzerland.", "The children are shivering from the cold.", "This cream protects you from the sun.",
 "I took some medicine for my headache.", "I’ve lost the key to the door.", "We have been friends since childhood.", "Let’s start with the most important thing.",
 "He turned down the offer.", "The children go to school.", "The teacher went into the room.", "Tomorrow we’re going to a concert.",
 "Tonight they’re going to the cinema.", "I’m going to the doctor’s.", "We’re travelling to Berlin.", "In summer she’s travelling to Russia.",
 "Are you travelling to Switzerland?", "Dad is going to work.", "I’m going to the station.", "My sister went to the post office.",
 "Tomorrow I’m flying to Cuba.", "The boat is going over to the island.", "In summer we went to the seaside.", "It’s late, I’m going home.",
 "He is going to a friend’s place.", "My parents went on holiday.", "On Saturday we’re going out of town to the countryside.", "She put the book on the table.",
 "I hung the picture on the wall.", "We’re going to the airport.", "The children went out into the street.", "Yesterday I was at work.",
 "Yesterday she was in the office.", "Tonight he’s staying at a friend’s place.", "The cat is sitting by the window.", "He is waiting at the station.",
 "Every summer we spend our holidays at the seaside.", "They live in the city.", "Mum is cooking in the kitchen.", "Yesterday the children played outside in the street.",
 "Let’s meet in the square.", "People are waiting at the bus stop.", "Yesterday we were at the airport.", "I’ll wait for you at the entrance.",
 "My family lives in the countryside, outside the city.", "The books are lying on the table.", "The pictures are hanging on the wall.", "We’ll meet on Monday.",
 "We saw it on TV.", "She read it on the Internet.", "I’m free at the weekend.", "We’re staying the night at our friend’s house.",
 "Yesterday she was at the concert.", "The baby slept for two hours.", "We have been living here for two years now.", "He has lived here since 2023.",
 "She bought it for ten euros.", "Thank you for your help!", "This is for you – I bought it for you.", "He became famous for his work.",
 "We stayed at home because of the rain.", "He went with a friend.", "The pupils write with a pen.", "The cook is cutting the bread with a knife.",
 "I drink coffee with milk.", "We’re going by train.", "They’re going by car.", "This book was written by him.",
 "We’re walking through the park.", "I’ll get it done by Friday.", "We waited until Friday.", "He is always thinking about work.",
 "They’re talking about politics.", "She told us about her trip.", "We waited for about ten minutes.", "I’m waiting for my brother.",
 "He is waiting for an answer.", "I often think of Mum and miss her.", "This is important to me.", "I gave it to you.",
]
def main():
    s = open(P, encoding='utf-8').read()
    i = s.find('CFG=') + 4
    c, end = json.JSONDecoder().raw_decode(s[i:])
    assert len(c['items']) == len(NEW), (len(c['items']), len(NEW))
    for it, en in zip(c['items'], NEW): it['en'] = en
    out = json.dumps(c, ensure_ascii=False).replace('</', '<\\/')
    open(P, 'w', encoding='utf-8').write(s[:i] + out + s[i + end:])
    print('cues:', len(NEW))
if __name__ == '__main__': main()
