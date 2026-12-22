# the big pictures that take turns with a drawn page (sc.ftx: body, in_wardrobe …) in all drills: turns, kinds of questions, names; screenshots in shots/P_…, Q_…
import subprocess,time,random
from common import *
R=REPO;PORT=str(random.randint(8100,8999));os.makedirs('shots',exist_ok=True);END="upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
srv=subprocess.Popen([sys.executable,'-m','http.server',PORT,'-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for app in ('zhv','debild','rubild'):
   for vw in ((360,780),(1200,800)):
    c=b.new_context(service_workers='block',viewport={'width':vw[0],'height':vw[1]});pg=c.new_page();errs=[]
    s=open(f'{R}/apps/{app}.html',encoding='utf-8').read().replace(END,"window.__open=function(id,m,s){go('scenes');openScene(id,m||'explore',undefined,s)};window.__c=function(){return CUR.inst};window.__q=buildQuiz;window.__S=S;window.__ids=SCENES.map(x=>x.id);"+END)
    pg.route(f'**/apps/{app}.html',lambda r:r.fulfill(body=s,content_type='text/html; charset=utf-8'));pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    pg.goto(f'http://localhost:{PORT}/apps/{app}.html');pg.wait_for_function('()=>!!window.__open')
    for sid in ('body','house','weather','in_fridge','in_cupboard','in_wardrobe','in_suitcase','in_toolbox','familytree'):
      if sid not in pg.evaluate('__ids'): print(app,'no',sid);continue
      seq=[]
      for k in range(6):
        pg.evaluate('([i,s])=>window.__open(i,"explore",s)',[sid,1000+k]);seq.append(pg.evaluate('(__c().ftp||{}).f||0'))
        pg.wait_for_timeout(250);pg.screenshot(path=f'shots/P_{app}_{vw[0]}_{sid}_{k}.png')
      print(app,vw,sid,seq)
      if sid!='familytree':
        for k in range(3):
          pg.evaluate('([i,s])=>window.__open(i,"quiz",s)',[sid,2000+k])
          if pg.evaluate('!!__c().ftp'):
            ty=pg.evaluate("()=>{let o={};for(let k=0;k<30;k++)__q(__c(),{},10).forEach(q=>{let t=(q.e&&q.e._ftq)||q.type;o[t]=(o[t]||0)+1});return [o,__c().els.filter(e=>!e.nohs).map(e=>e.word+(e.uniq?'':'?')+(e.cw?'/'+e.cw:'')).join(' ')]}")
            print('  ',ty);pg.wait_for_timeout(200);pg.screenshot(path=f'shots/Q_{app}_{vw[0]}_{sid}.png')
    print(app,vw,'errors',errs[:3]);c.close()
finally: srv.kill()
