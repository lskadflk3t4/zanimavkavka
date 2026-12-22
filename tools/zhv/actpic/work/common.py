# shared by the scripts here: W = work folder (the folder you call them from), REPO = this repository
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));REPO=os.path.abspath(HERE+'/../../../..');W=os.getcwd()
assert not W.startswith(REPO),'call this from an empty work folder outside the repository, e.g. /tmp/w'
sys.path[:0]=[HERE,REPO+'/tools/zhv/freeze'];TSV=REPO+'/tools/zhv/actpic/cards.tsv'
import pwfix
from playwright.sync_api import sync_playwright
def table(): return [l.split('\t') for l in open(TSV,encoding='utf8').read().split('\n') if l and l[0]!='#']
