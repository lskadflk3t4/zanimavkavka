"""Parse the new pattern sentences (tools/hsk/sent_*.py) into builder sentences like those in apps/hsk.html.

Line:  word | section | tiles | English | optional note
Tiles are separated by spaces; each ends with its role letter (S T P A M V C O G), punctuation may follow it:
    我S 已经A 提高了V 汉语水平O        如果G 明天下雨，T 我们S 就A 不去了V"""
import glob, importlib.util, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROLES = 'STPAMVCOG'
ROLE_NAME = {'S': 'S', 'T': 'Time', 'P': 'Place', 'A': 'Adv', 'M': 'Modal', 'V': 'V', 'C': 'C', 'O': 'O'}
PUNCT = '，。？！、；：…'


def load_lines():
    out = []
    for f in sorted(glob.glob(os.path.join(HERE, 'sent_*.py'))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        for n, line in enumerate(m.SENT.strip().split('\n')):
            line = line.strip()
            if line and not line.startswith('#'):
                out.append((os.path.basename(f), n + 1, line))
    return out


def parse(line):
    parts = [p.strip() for p in line.split('|')]
    word, sec, tiles, en = parts[:4]
    note = parts[4] if len(parts) > 4 else ''
    out = []
    for tok in tiles.split():
        m = re.match(r'^(.*?)([' + ROLES + r'])([' + PUNCT + r']*)$', tok)
        if not m or not m.group(1).strip(PUNCT):
            raise ValueError('tile without role: ' + tok)
        txt, r = m.group(1) + m.group(3), m.group(2)
        while txt and txt[0] in PUNCT:          # “，明天” → the comma belongs to the tile before
            if out:
                out[-1][0] += txt[0]
            txt = txt[1:]
        out.append([txt, r])
    return dict(word=word, sec=int(sec), tiles=out, en=en, note=note)


def formula(tiles):
    """S + 把 + O + V + C — grammar words (G) are shown as they are"""
    seq = []
    for t, r in tiles:
        x = t.strip(PUNCT) if r == 'G' else ROLE_NAME[r]
        if r == 'G' and len(x) > 2 and x[0] in '跟比把被连对给从离在让使叫和为向往':
            x = x[0] + '…'
        if not seq or seq[-1] != x:
            seq.append(x)
    return ' + '.join(seq)
