"""Loose sprites (no card) without background: pic/zhv/c/s_<key>.webp and CUT in actpic.py. J: raw panel -> key, crop box just above the
ground line, size of the old drawing. Keeps the entries that are in CUT already. This is the list of batch 4; replace J."""
import re,ast
from common import *
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from collections import deque
# panel -> key, crop box inside the raw panel (up to just above the ground line), old size
J={'G14_1':('bus',(20,78,282,189),(270,116)),'G14_2':('truck',(26,72,268,193),(200,110)),'G14_3':('bicycle',(36,64,254,199),(96,58)),'G14_4':('motorbike',(32,74,260,199),(110,66)),'G14_7':('train',(0,100,272,174),(520,150)),'G14_8':('boat',(58,45,240,212),(120,50))}
C={}
sh=Image.new('RGB',(1300,520),(120,160,120));x0=5
for p,(k,b,(bw,bh)) in J.items():
    im=Image.open(f'p/raw_{p}.png').convert('RGB').crop(b);w,h=im.size;S=3
    im=im.resize((w*S,h*S),Image.LANCZOS);a=np.asarray(im).astype(int);bg=np.median(a[:6].reshape(-1,3),axis=0) if k!='train' else a[3,-3]
    d=np.abs(a-bg).max(axis=2);near=d<26
    if k in('bicycle','motorbike'): m=near
    else:
        f=Image.fromarray((near*255).astype('uint8')).copy()
        for q in [(x,h*S-2) for x in range(0,w*S,4)]+[(0,0),(w*S-1,0),(w*S-1,h*S-1),(0,h*S-1),(w*S//2,h*S-1),(w*S//2,0)]:
            if f.getpixel(q)==255: ImageDraw.floodfill(f,q,128)
        m=np.asarray(f)==128
    al=Image.fromarray(((~m)*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    o=im.convert('RGBA');o.putalpha(al);bb=al.point(lambda v:255 if v>60 else 0).getbbox();o=o.crop(bb)
    o=o.resize((round(o.width*2/S),round(o.height*2/S)),Image.LANCZOS);r=o.height/o.width
    W=bw;H=W*r
    if k=='train' and H>bh*1.12: H=bh*1.12;W=H/r
    if k=='boat': W=bw*1.05;H=W*r
    C[k]=[round(W,1),round(H,1)]
    o.save(f'{REPO}/pic/zhv/c/s_{k}.webp',quality=90,method=6)
    t=o.resize((200,round(200*r)));sh.paste(t,(x0,20),t);x0+=212;print(k,o.size,C[k],(bw,bh))
sh.save('co.png')
p=f'{REPO}/tools/zhv/actpic/actpic.py';s=open(p,encoding='utf8').read();C={**ast.literal_eval(re.search(r"(?m)^CUT = (.*)$",s)[1]),**C};s=re.sub(r"(?m)^CUT = .*$","CUT = "+repr(C),s);open(p,'w',encoding='utf8').write(s)
