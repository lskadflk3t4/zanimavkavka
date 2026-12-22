"""Look at pages of the finished app: look.py zhv 360,780 in_fridge:3 plants:5:practice shopping:9:explore:1 -> s.png
page:seed[:mode[:word level]] ("explore" and all words when left out), up to five phone screens in a row."""
import subprocess,time,random
from common import *
from PIL import Image
END="upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
def shots(J,pre='',full=False):
  PORT=str(random.randint(8100,8999));s_=subprocess.Popen([sys.executable,'-m','http.server',PORT,'-d',REPO],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
   with sync_playwright() as p:
    b=p.chromium.launch();P={}
    for app,vw,sid,seed,mode,band,out in J:
      if (app,vw) not in P:
        c=b.new_context(service_workers='block',viewport={'width':vw[0],'height':vw[1]});pg=c.new_page();P[app,vw]=pg;pg.route(lambda u:'localhost' not in u and not u.startswith(('data:','blob:')),lambda r:r.abort())
        s=open(f'{REPO}/apps/{app}.html',encoding='utf8').read().replace(END,"window.__open=function(id,m,s,b){S.set.band=b;go('scenes');openScene(id,m||'explore',undefined,s)};window.__c=function(){return CUR.inst};window.__S=S;"+END)
        pg.route(f'**/apps/{app}.html',(lambda s:lambda r:r.fulfill(body=s,content_type='text/html; charset=utf-8'))(s));pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        pg.goto(f'http://localhost:{PORT}/apps/{app}.html',wait_until='domcontentloaded');pg.wait_for_function('()=>!!window.__open')
      pg=P[app,vw];pg.evaluate('([i,m,s,b])=>window.__open(i,m,s,b)',[sid,mode,seed,band]);pg.wait_for_timeout(350);pg.screenshot(path=out)
    b.close()
  finally: s_.kill()
app=sys.argv[1];vw=tuple(map(int,sys.argv[2].split(',')));J=[]
for i,a in enumerate(sys.argv[3:]):
    q=a.split(':');J.append((app,vw,q[0],int(q[1]),q[2] if len(q)>2 else 'explore',int(q[3]) if len(q)>3 else 0,f'a_{i}.png'))
shots(J)
n=2 if vw[0]>600 else 5;w=750 if vw[0]>600 else 300;h=round(vw[1]*w/vw[0]);r=(len(J)+n-1)//n
S=Image.new('RGB',(n*w,r*h),'#888')
for i in range(len(J)): S.paste(Image.open(f'a_{i}.png').convert('RGB').resize((w,h)),(i%n*w,i//n*h))
S.save('s.png')
