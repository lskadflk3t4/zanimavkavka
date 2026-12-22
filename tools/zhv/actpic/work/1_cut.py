"""1. Cut the sheets. batch.txt: one line per sheet, "G5 9895956d" (sheet, start of the uploaded file name).
Proposes the panel boxes from the white gaps, writes boxes.json; correct a box there by hand and run again (boxes in the file are kept).
Result: p/<sheet>_<n>.png (400x478), p/raw_..., over0.jpg ... to look at. "slice" panels lose a bit at the sides: check them."""
import json,os,glob,re,numpy as np
from PIL import Image,ImageOps,ImageDraw
from common import *
UP='/mnt/user-data/uploads/';grid={m[1]:int(m[2]) for m in re.finditer(r'(?m)^(\w+) \((\d+)\):',open(HERE+'/sheets.txt',encoding='utf8').read())}
os.makedirs('p',exist_ok=True);BX=json.load(open('boxes.json')) if os.path.exists('boxes.json') else {}
def gap(m,c,r):   # longest white run around c
    lo,hi=max(0,c-r),min(len(m),c+r);best=(0,c,c);i=lo
    while i<hi:
        j=i
        while j<hi and m[j]: j+=1
        if j-i>best[0]: best=(j-i,i,j)
        i=j+1
    return best[1],best[2]
R=478/400;out={};how={}
for l in open('batch.txt').read().split('\n'):
    if not l.strip(): continue
    s,f=l.split();I=Image.open(glob.glob(UP+f+'*')[0]).convert('RGB');a=np.asarray(I).astype(int);H,W_=a.shape[:2]
    g=grid[s];nx,ny={6:(3,2),12:(4,3),1:(1,1)}[g]
    if s not in BX:
        wh=a.min(axis=2)>=247;cw=wh.mean(axis=0)>.985;rw=wh.mean(axis=1)>.985
        def cuts(m,n,L):
            e=[(0,gap(m,0,70)[1] if m[0] else 0)]+[gap(m,L*k//n,L//n//5) for k in range(1,n)]+[((gap(m,L,70)[0] if m[-1] else L),L)]
            return [(e[k][1]+3,e[k+1][0]-3) for k in range(n)]
        xs,ys=cuts(cw,nx,W_),cuts(rw,ny,H)
        if any(q[k+1][0]-q[k][1]<=7 for q in(xs,ys) for k in range(len(q)-1)): print('! no clear white gap, set the boxes by hand in boxes.json:',s)
        BX[s]=[[x0,y0,x1,y1] for y0,y1 in ys for x0,x1 in xs];print(s,(W_,H),xs,ys)
    for n,x in enumerate(BX[s],1):
        p=f'{s}_{n}';im=I.crop(x);w,h=im.size;im.save(f'p/raw_{p}.png');H2=round(w*R);b=np.asarray(im).astype(int)
        u=lambda r:(r.std(axis=(0,1)).max()<4,np.median(r.reshape(-1,3),axis=0))
        (tu,tc),(bu,bc)=u(b[:4]),u(b[-4:])
        if H2>h and tu:   # plain background on top: make the panel higher instead of cutting the sides
            o=Image.new('RGB',(w,H2),tuple(int(v) for v in tc));y=H2-h;how[p]='top'
            if bu and abs(tc-bc).max()<5: y=(H2-h)//2;how[p]='mid'
            o.paste(im,(0,y));im=o
        else: how[p]='slice'
        out[p]=ImageOps.fit(im,(400,478),Image.LANCZOS);out[p].save(f'p/{p}.png')
json.dump(BX,open('boxes.json','w'));L=list(out);print(len(L),'panels; slice:',[p for p in how if how[p]=='slice'])
for q in range(0,len(L),32):
    sh=Image.new('RGB',(8*245,4*305),'#808')
    for i,k in enumerate(L[q:q+32]): sh.paste(out[k].resize((238,284)),(i%8*245+3,i//8*305+18));ImageDraw.Draw(sh).text((i%8*245+5,i//8*305+3),k,fill='white')
    sh.save(f'over{q//32}.jpg',quality=86)
