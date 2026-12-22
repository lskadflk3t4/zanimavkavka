"""Random clicks on the pages in pp: click.py zhv,debild,rubild 360x780   (again with 1100x800). Wants: errors [], failed [], no WIDE line.
Screenshots in shots/. accounts.google.com errors are harmless.
Many "Element is not visible": the clicks started the 59-second game, which hides the page. Not an error, but run that app again alone with
another number at the end (click.py debild 360x780 7)."""
import subprocess,time,random
from common import *
R=REPO;PORT=str(random.randint(8100,8999));os.makedirs('shots',exist_ok=True);END="upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
srv=subprocess.Popen([sys.executable,'-m','http.server',PORT,'-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
T={}
PAGES=open('pp').read().strip().split(',');random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 5)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for app in sys.argv[1].split(','):
   for vw in [tuple(map(int,sys.argv[2].split('x')))]:
    c=b.new_context(service_workers='block',viewport={'width':vw[0],'height':vw[1]});pg=c.new_page();errs=[];bad=[]
    s=open(f'{R}/apps/{app}.html',encoding='utf-8').read().replace(END,"window.__SC=SCENES;window.__open=function(id,m,s){go('scenes');openScene(id,m||'explore',undefined,s)};"+END)
    pg.route(f'**/apps/{app}.html',lambda r:r.fulfill(body=s,content_type='text/html; charset=utf-8'))
    pg.on('pageerror',lambda e:errs.append(str(e)[:80]+(e.stack or '')[:500]));pg.on('requestfailed',lambda r:bad.append(r.url[-40:]));pg.on('response',lambda r:bad.append(str(r.status)+r.url[-40:]) if r.status>=400 else 0)
    pg.goto(f'http://localhost:{PORT}/apps/{app}.html');pg.wait_for_function('()=>!!window.__open');n=0;ids=pg.evaluate('__SC.map(x=>x.id)')
    for sid in PAGES:
      if sid not in ids: print(app,'no page',sid);continue
      pg.evaluate('([i,s])=>window.__open(i,"explore",s)',[sid,11]);pg.wait_for_timeout(300);pg.screenshot(path=f'shots/s_{app}_{vw[0]}_{sid}.png')
      for mode in ['practice','describe']:
        try:
            pg.evaluate('([i,m,s])=>window.__open(i,m,s)',[sid,mode,11])
        except Exception as e: errs.append(sid+mode+str(e)[:120]);continue
        for k in range(8):
          pg.wait_for_timeout(40)
          els=[e for e in pg.query_selector_all('#v-scenes button:visible, #v-scenes svg [data-i], #v-scenes .opt, #v-scenes .tile') if (e.get_attribute('id') or '') not in('back','ftsave','newpic','gone','gstart') and '59' not in (e.inner_text() if e.evaluate('e=>e.tagName')=='BUTTON' else '')]
          if not els: break
          try:
            q=random.choice(els);q.click(timeout=250,force=True);n+=1;W=pg.evaluate('document.documentElement.scrollWidth')
            if W>vw[0]: print('WIDE',sid,mode,W,pg.evaluate('()=>[...document.querySelectorAll("#v-scenes *")].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&!e.closest("svg")&&!e.closest(".picw")).slice(0,3).map(e=>e.tagName+"."+e.className+":"+e.textContent.slice(0,70))'));break
          except Exception as x: T[str(x)[:90]]=T.get(str(x)[:90],0)+1
        pg.screenshot(path=f'shots/{mode}_{app}_{vw[0]}_{sid}.png')
    print(app,vw,'clicks',n,'errors',errs[:4],'failed',[x for x in bad if 'google' not in x][:4],'width',pg.evaluate('document.documentElement.scrollWidth'),flush=True);print(T);c.close()
finally: srv.kill()
