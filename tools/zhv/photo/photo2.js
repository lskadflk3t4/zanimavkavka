/* ===== 看图: real pictures, part 2 (put in last, after the fixed generated pictures) =====
   generate() for a place with real pictures: choose a picture (the one that shows most of the words being reviewed; "Neues
   Bild" goes through all pictures of the place before repeating; the same number gives the same picture again), then hand
   out its things and people with their boxes. Nothing is drawn but the picture itself. */
var ftLast={},ftWordsC={};
function ftCol(h){if(!h)return null;var k;for(k in COLORS)if(COLORS[k]===h)return k;for(k in EXTCOL)if(EXTCOL[k]===h)return k;return null}
function ftMake(scene,i,seed){var ph=scene.ft[i],els=[],rnd=rng((seed>>>0)+i*7919+1);
  ph.t.forEach(function(t){var b=t.b.slice(),w=SP[t.k].w;if(!w)return;var cw=t.n>1?null:ftCol(t.hex);
    els.push({t:'sp',key:t.k,x:b[0]+b[2]/2,y:b[1]+b[3],sc:1,n:t.n,f:0,z:b[1]+b[3],hex:t.hex,cw:cw&&WORDS[cw]?cw:null,word:w,box:b,nohs:t.x?1:undefined,fixed:1,ftk:t,sts:(t.st||[]).filter(function(x){return FTST[x]}),st:(t.st||[]).filter(function(x){return FTST[x]})[0],zw:t.zw,ftq:SP[t.k].q||typeof pxNoun==='function'&&!pxNoun(w)?1:undefined})});
  ph.t.forEach(function(t,n){if(!t.rk)return;var e=els.filter(function(x){return x.ftk===t})[0];if(!e)return;var ref=t.ro>=0?els.filter(function(x){return x.ftk===ph.t[t.ro]})[0]:null;
    if(t.ro>=0&&!ref)return;if(!REL[t.rk])return;e.rel=REL[t.rk](ref?ref.word:'');e.relOn=ref?ref.word:'';e.relKind=t.rk});
  var used={};
  ph.p.forEach(function(p){var role=p.sp.roles[0];if(!role||!WORDS[role]||used[role])return;used[role]=1;var act=p.act||'等',A=ACTS[act],lk=look(role,rnd),b=p.b.slice();
    lk.sc=1;if(p.top){lk.top=p.top;lk.coat=0;lk.apron=0}else lk.top='#d0cbc2';
    els.push({t:'person',x:b[0]+b[2]/2,y:b[1]+b[3],f:0,z:b[1]+b[3]+2,role:role,act:act,actW:p.act?(A.w||act):'',lk:lk,word:role,box:b,_vd:{},mood:ftMood(p.f),anon:p.anon?1:undefined,objW:(function(){var oe=p.ob>=0?els.filter(function(x){return x.ftk===ph.t[p.ob]})[0]:null;return oe?oe.word:''})()})});
  els.forEach(function(e){delete e.ftk});
  var c={};els.forEach(function(e){if(e.word&&!e.nohs)c[e.word]=(c[e.word]||0)+1});els.forEach(function(e){e.uniq=!!(e.word&&c[e.word]===1&&!e.nohs)});
  return {scene:scene,seed:seed,els:els,ftp:ph,ft:i}}
function ftWordsOf(scene,i){var k=scene.id+'|'+i;if(!ftWordsC[k]){var o={};ftMake(scene,i,1).els.forEach(function(e){if(e.nohs)return;[e.anon?'':e.word,e.actW,e.cw].forEach(function(w){if(w)o[w]=1})});ftWordsC[k]=o}return ftWordsC[k]}
function ftPick(scene,seed,focus){var n=scene.ft.length,k=scene.id,st=ftLast[k];if(n===1)return 0;if(st&&st.s===seed&&st.i<n)return st.i;st=ftLast[k]=st||{recent:[]};var free=[],i,best=[],bn=-1;
  for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i);if(!free.length){st.recent=st.recent.slice(-1);for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i)}if(!free.length)for(i=0;i<n;i++)free.push(i);
  free.forEach(function(j){var c=0;if(focus&&focus.length){var w=ftWordsOf(scene,j);focus.forEach(function(f){if(w[f])c++})}if(c>bn){bn=c;best=[j]}else if(c===bn)best.push(j)});
  i=best[(seed>>>0)%best.length];st.recent.push(i);if(st.recent.length>=n)st.recent=st.recent.slice(-(n-1));st.i=i;st.s=seed;return i}
var generateFt=generate;
generate=function(scene,seed,focus){if(!scene.ft||!scene.ft.length)return generateFt(scene,seed,focus);
  var inst=ftMake(scene,ftPick(scene,seed,focus),seed);if(typeof pxFix==='function')pxFix(inst);if(typeof vAmb==='function')vAmb(inst);return inst};
/* pages that have a drawn version and big pictures (sc.ftx: 身体, 房子, 天气, 衣柜 …): drawing, picture, (next picture,) drawing … – every new number is
   the next turn, the same number shows the same one again. A few words asked for on purpose decide first: a version that shows most of them.
   With a word level chosen, 天气 and the look-inside pages show their drawings only (they are made for the level).
   ftxFull: on 身体 and the look-inside pages the drawings go once the pictures show nearly all of their words; they come only for a word
   that no picture has. */
var ftxSc={},ftxLast={};
function ftxScene(sc){var p=ftxSc[sc.id];if(!p){p=ftxSc[sc.id]=Object.create(sc);p.ft=sc.ftx;p.vb=[0,0,1200,800];p.nocol=1;p.variants=p.shuffle=undefined;p.bg=function(inst){return ftImg(inst)}}return p}
var ftxFullC={};
function ftxFull(sc){if(ftxFullC[sc.id]==null){var D=SCENEWORDS[sc.id]||[],n=0,P=ftxScene(sc),W=sc.ftx.map(function(p,i){return ftWordsOf(P,i)});D.forEach(function(w){if(W.some(function(o){return o[w]}))n++});
  ftxFullC[sc.id]=/^(body$|in_)/.test(sc.id)&&D.length>0&&n>=D.length*.85}return ftxFullC[sc.id]}
function ftxTurn(sc,seed,focus){var n=sc.ftx.length+1,st=ftxLast[sc.id],i,c=[],o,m=0;if((sc.inside||sc.id==='weather')&&typeof wBand==='function'&&wBand())return 0;if(st&&st.s===seed)return st.i;
  if(!S.ftx)S.ftx={};i=S.ftx[sc.id]==null?Math.floor(Math.random()*n):(S.ftx[sc.id]+1)%n;if(!i&&ftxFull(sc))i=1;
  if(focus&&focus.length&&focus.length<=4){for(o=0;o<n;o++){var W=o?ftWordsOf(ftxScene(sc),o-1):null,D=SCENEWORDS[sc.id]||[];c[o]=focus.filter(function(f){return o?W[f]:D.indexOf(f)>=0}).length;m=Math.max(m,c[o])}
    for(o=0;o<n&&c[i]<m;o++)i=(i+1)%n}
  S.ftx[sc.id]=i;ftxLast[sc.id]={s:seed,i:i};return i}
var generateFtx=generate;
generate=function(scene,seed,focus){var i=scene.ftx&&!scene.ft&&(typeof FZON==='undefined'||FZON)?ftxTurn(scene,seed,focus):0;if(!i)return generateFtx(scene,seed,focus);
  var inst=ftMake(ftxScene(scene),i-1,seed);if(typeof pxFix==='function')pxFix(inst);return inst};
var renderSceneFt=renderScene;renderScene=function(inst){return inst.ftp?ftImg(inst):renderSceneFt(inst)};
function ftThumb(inst){return inst.ftp?ftImg(inst,1):renderScene(inst)}
/* A person in a real picture is not the generator's figure: what that figure would hold (book, cup, thought clock) is not
   in the picture, so it must not make a real thing "seen twice" (_vd:{} above).
   What a real picture shows: its things and people, the things listed as "also to be seen" and what all of them are a kind of */
if(typeof vInst==='function'){var vInstFt=vInst;vInst=function(inst){if(!inst.ftp)return vInstFt(inst);if(inst._vis)return inst._vis;var got={'z:人':1},o;
  inst.els.forEach(function(e){if(e.t==='sp'&&SP[e.key]&&SP[e.key].ph)got[SP[e.key].ph]=1});inst.ftp.s.forEach(function(k){got[k]=1});o=vWords(got,null);
  inst.els.forEach(function(e){if(e.word)o[e.word]=1;if(e.actW){o[e.actW]=1;var za=e.act.split('_')[0];VZL.forEach(function(x){if(x!==za&&za.indexOf(x)>=0&&VZK[x]&&SP[VZK[x]]&&SP[VZK[x]].w)o[SP[VZK[x]].w]=1})}});return inst._vis=o}}
if(typeof GROOMS!=='undefined')FTNEW.forEach(function(n){if(FTD[n.id]&&GROOMS.indexOf(n.id)<0)GROOMS.push(n.id)});
/* qualities, actions and phrases shown in a real picture (重, 春 … 直走) are asked for by name only: no "A is left of B" with them */
if(typeof pxOKref==='function'){var pxOKrefFt=pxOKref;pxOKref=function(e){return e.ftq?false:pxOKrefFt(e)}}
/* look inside (fridge, cupboard, wardrobe, suitcase, toolbox) also from a real picture */
if(typeof WINSIDE!=='undefined')Object.keys(SP).forEach(function(k){var b=SP[k].ph;if(b&&WINSIDE[b])WINSIDE[k]=WINSIDE[b]});
/* keep all pictures for offline use: twelve at a time, straight into the store the service worker reads them from (PICS in sw.js; the three
   picture drills share it). Only what is not there yet is downloaded, so it goes on where it stopped; a second tap stops it */
var FTPC='drills-pics-v1',FTDL=null,FTHAVE=null;
function ftAll(){var a=[];SCENES.forEach(function(sc){(sc.ft||sc.ftx||[]).forEach(function(p){a.push(FTBASE+p.f+'.webp');a.push(FTBASE+'t/'+p.f+'.webp')})});return a}
function ftURLs(){var h={};return ftAll().map(function(p){return new URL(p,document.baseURI).href}).filter(function(u){return h[u]?false:(h[u]=1)})}
function ftLook(){if(!window.caches)return Promise.resolve(null);return caches.open(FTPC).then(function(c){return c.keys()}).then(function(k){var h={};k.forEach(function(r){h[r.url]=1});return FTHAVE=h}).catch(function(){return null})}
function ftSavePaint(note){var b=document.getElementById('ftsave');if(!b)return;var t=b._t||(b._t=b.textContent.replace(/^\S+\s/,'')),D=FTDL,tx;
  if(D)tx='⬇ '+Math.floor(D.n*100/D.all)+' % · '+D.n+' / '+D.all+' · ✕';
  else{var U=ftURLs(),n=FTHAVE?U.filter(function(u){return FTHAVE[u]}).length:0;tx=n&&n>=U.length?'✓ '+t:'⬇ '+t+(n*100>=U.length?' · '+Math.floor(n*100/U.length)+' %':'')}
  if(b.textContent!==tx)b.textContent=tx;
  if(note!==undefined){var p=document.getElementById('ftsnote');if(!p){p=document.createElement('p');p.id='ftsnote';p.setAttribute('role','status');b.insertAdjacentElement('afterend',p)}p.textContent=note}}
function ftSave(){if(FTDL){FTDL.stop=1;FTDL.ac.forEach(function(a){a.abort()});return}
  if(!window.caches)return;
  var D=FTDL={n:0,all:1,stop:0,why:'',ac:[],row:0},lock=null;ftSavePaint('');
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){if(FTDL===D)lock=l;else l.release()}).catch(function(){})}catch(e){}   /* a sleeping phone pauses downloads */
  Promise.all([caches.open(FTPC),ftLook()]).then(function(x){var c=x[0],U=ftURLs(),todo=U.filter(function(u){return !(FTHAVE&&FTHAVE[u])});D.all=U.length;D.n=U.length-todo.length;ftSavePaint();
    function one(u,t){var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},45000);D.ac.push(ac);
      function end(){clearTimeout(tm);D.ac.splice(D.ac.indexOf(ac),1)}
      return fetch(u,{cache:'no-cache',signal:ac.signal}).then(function(r){if(!r.ok)throw new Error(r.status);return c.put(u,r)}).then(function(){end();FTHAVE[u]=1;D.n++;D.row=0;ftSavePaint()},
        function(e){end();if(D.stop)return;if(e&&e.name==='QuotaExceededError'){D.stop=1;D.why='full';return}
          if(navigator.onLine===false||++D.row>=24){D.stop=1;D.why='net';return}
          if(t<3)return new Promise(function(r){setTimeout(r,800*t)}).then(function(){if(!D.stop)return one(u,t+1)});D.why='net'})}
    function work(){if(D.stop||!todo.length)return;return one(todo.shift(),1).then(work)}
    if(!FTHAVE)FTHAVE={};var W=[];for(var i=0;i<12;i++)W.push(work());return Promise.all(W)
  }).catch(function(e){D.why=e&&e.name==='QuotaExceededError'?'full':'net'}).then(ftLook).then(function(){FTDL=null;try{if(lock)lock.release()}catch(e){}
    ftSavePaint(D.why==='full'?'Auf dem Gerät ist nicht genug Platz frei.':D.why?'Die Verbindung wurde unterbrochen. Tippe noch einmal, dann geht es hier weiter.':'')})}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#ftsave');if(b)ftSave()});
var drawScenesFt=drawScenes;drawScenes=function(){drawScenesFt.apply(this,arguments);var gl=document.querySelector('#v-scenes .goal');if(gl&&!document.querySelector('#v-scenes .ftq'))gl.insertAdjacentHTML('afterend',ftTogHTML());var tq=document.querySelector('#v-scenes .ftq');if(tq&&!document.getElementById('ftfcb')&&typeof ftFcBtn==='function')tq.insertAdjacentHTML('afterend',ftFcBtn());if(FTDL||FTHAVE)ftSavePaint();if(!FTDL)ftLook().then(function(h){if(h)ftSavePaint()})};

/* "What exactly?" – a person who does something to a thing of the picture (photos.txt: P … >thing): 哥哥在擦什么？ → 桌子.
   The German and Russian drills have their own version of this question (de2.js, ru2.js). */
function ftObjQ(e,c,panel,pic,U){if(e._ftq)return ftStQ(e._ftq,e,c,panel,pic,U);var ow=e.objW,ds=uniqWords(c.inst.els.filter(function(x){return x.t==='sp'&&x.word&&WORDS[x.word]&&x.word!==ow&&!x.ftq&&!x.nohs}).map(function(x){return x.word}));
  if(ds.length<3)ds=uniqWords(ds.concat(shuffle(poolAll().filter(function(x){return x!==ow})).slice(0,3)));var os=shuffle(shuffle(ds).slice(0,3).concat([ow]));
  return {render:function(){panel.innerHTML=U.head('obj',wordChip(e.role,'tgt')+'在'+U.hz(e.actW)+'什么？','Schau auf die markierte Person: was genau?')+U.opts(os)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(e.role+'在'+e.actW+'什么？');
    U.bindOpts(ow,function(ok){U.rec(e.actW,ok,1,'obj');var s=e.role+'在'+e.actW+ow+'。';say(s);U.fb(ok,U.hz(s)+' — '+esc(mean(e.actW))+' · '+esc(mean(ow)))})}}}

/* the goal: 3000 words. How many deck words have been learned (answered at least once) and how many are known (review interval of a week or more) */
function ftGoal(){var n=0,k=0,d=0,G=3000;WLIST.forEach(function(w){if(!w.deck)return;d++;var s=status(w.h);if(s!=='new')n++;if(s==='known'||s==='mastered')k++});
  return '<div class="goal" style="margin:10px 0 14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:5px"><b>'+'Ziel: 3000 Wörter'+'</b><small class="muted">'+n+' gelernt · '+k+' gekonnt · '+d+' im Deck'+'</small></div><span class="bar"><i style="width:'+Math.min(100,n/G*100)+'%"></i><i class="k" style="width:'+Math.min(100,k/G*100)+'%"></i></span></div>'}


/* ===== feelings and states (photos.txt: P … f:害怕 · thing … s:脏) =====
   Feelings use the mood questions of the drill (怎么了？, true or false, sentence building) and "谁很害怕？" (tap the person).
   States: "盘子怎么样？" (choose) and "哪个盘子很脏？" (tap). The German and Russian drills have their own wording (de2.js, ru2.js). */
/* moods only the real pictures use: [face, group, sign, 1 = never given to a generated figure] */
var FTMOODX={'累':['tired','F','zz',1],'无聊':['flat','O','dots',1],'冷':['shock','L','shake',1],'热':['worry','M','sweat',1],'疼':['sad','N','bang',1]};
if(typeof WMOOD!=='undefined')Object.keys(FTMOODX).forEach(function(k){if(!WMOOD[k])WMOOD[k]=FTMOODX[k];var d=typeof DEMAP!=='undefined'&&DEMAP[k];if(d&&!WMOOD[d])WMOOD[d]=FTMOODX[k]});
function ftMood(f){if(!f||typeof WMOOD==='undefined')return undefined;var m=f;if(typeof DEMAP!=='undefined'&&DEMAP[f]&&WORDS[DEMAP[f]])m=DEMAP[f];
  if(!WMOOD[m]&&FTMOODX[f]&&WORDS[m])WMOOD[m]=FTMOODX[f];   /* German and Russian names of the picture-only moods: known only once their drill has renamed the words */
  return WMOOD[m]&&WORDS[m]?m:undefined}
/* the word that is graded (in the German and Russian drills the deck word has their name) */
function ftStW(st){var k=typeof DEMAP!=='undefined'&&DEMAP[st]?DEMAP[st]:st;return WORDS[k]?k:''}
function ftLang(){return typeof RUS!=='undefined'?'ru':(typeof DEMAP!=='undefined'&&Object.keys(DEMAP).length?'de':'zh')}
function ftCap(x){x=String(x);return x.charAt(0).toUpperCase()+x.slice(1)}
/* four states to choose from: the right one, its opposite, others of the picture, others – never two of one near group,
   never another state the same thing is also in (a T-shirt that is dirty and stained) */
function ftStOpts(st,inst,e){var S0=FTST[st],o=[st],g={},not=(e&&e.sts)||[];if(S0.g)g[S0.g]=1;
  function ok(x){var X=FTST[x];return X&&x!==st&&o.indexOf(x)<0&&not.indexOf(x)<0&&ftStW(x)&&!(X.g&&g[X.g])}
  function add(x){if(o.length<4&&ok(x)){o.push(x);if(FTST[x].g)g[FTST[x].g]=1}}
  if(S0.a)add(S0.a);var inP=[];inst.els.forEach(function(x){(x.sts||[]).forEach(function(y){if(inP.indexOf(y)<0)inP.push(y)})});shuffle(inP).forEach(add);shuffle(Object.keys(FTST)).forEach(add);return shuffle(o)}
function ftStSent(n,st){var k=FTST[st]?FTST[st].k:'很';return n+(k==='很'?'很'+st:k==='了'?st+'了':k==='有'?'有'+st:'是'+st+'的')+'。'}
function ftStAsk(n,st,mw){var k=FTST[st].k,wh='哪'+(mw||'个')+n;return k==='很'?wh+'很'+st+'？':k==='了'?wh+st+'了？':k==='有'?wh+'有'+st+'？':wh+'是'+st+'的？'}
/* a tap answer: right if inside the box of e */
function ftTap(e,h,t,panel,pic,U,html){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e&&pic.add)pic.add(x,'badr');U.rec(h,ok,1,t);U.fb(ok,html)}}
function ftStQ(t,e,c,panel,pic,U){var st=e.st,n=e.word;
  if(FTXT[t])return ftXQ(t,e,c,panel,pic,U);
  if(t==='howis'){var os=ftStOpts(st,c.inst,e);return {render:function(){panel.innerHTML=U.head(t,wordChip(n,'tgt')+'怎么样？','Wie ist das markierte Ding?')+U.opts(os)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(n+'怎么样？');
    U.bindOpts(st,function(ok){U.rec(st,ok,1,t);var s=ftStSent(n,st);say(s);U.fb(ok,U.hz(s)+' — '+esc(mean(st)))})}}}
  if(t==='state'){var p=ftStAsk(n,st,typeof MW!=='undefined'&&MW[e.key]);
    return {render:function(){panel.innerHTML=U.head(t,U.hz(p),'Tippe es im Bild an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(p)},tap:ftTap(e,st,t,panel,pic,U,U.hz(ftStSent(n,st))+' — '+esc(mean(st)))}}
  var m=e.mood,p2='谁很'+m+'？';
  return {render:function(){panel.innerHTML=U.head(t,U.hz(p2),'Tippe die Person an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(p2)},tap:ftTap(e,m,t,panel,pic,U,U.hz(e.role+'很'+m+'。')+' — '+esc(mean(m)))}}
/* which state and feeling questions a picture can give: things with a state (asked for by tapping only when no other thing of
   its kind has that state) and people with a feeling no one else in the picture has. Returns [element, state] */
function ftStPick(t,inst,used,A){
  if(t==='whomood'){var pm=inst.els.filter(function(e){return e.t==='person'&&e.mood&&WORDS[e.mood]&&e.box&&!used['m:'+e.mood]&&A(e.mood)&&inst.els.filter(function(x){return x.t==='person'&&x.mood===e.mood}).length===1});
    if(!pm.length)return null;var em=pm[Math.floor(Math.random()*pm.length)];used['m:'+em.mood]=1;return [em]}
  var c=[];inst.els.forEach(function(e){if(e.t!=='sp'||!e.box||e.nohs||!WORDS[e.word])return;(e.sts||[]).forEach(function(st){var w=ftStW(st);if(!w||used['s:'+e.word+st]||!A(w))return;
    if(t==='state'&&inst.els.filter(function(x){return x.t==='sp'&&x.word===e.word&&(x.sts||[]).indexOf(st)>=0}).length!==1)return;c.push([e,st])})});
  if(!c.length)return null;var r=c[Math.floor(Math.random()*c.length)];used['s:'+r[0].word+r[1]]=1;return r}
/* true or false and sentence building with the states (Chinese) */
if(typeof statements==='function'&&typeof FTST!=='undefined'&&ftLang()==='zh'){var statementsSt=statements;statements=function(inst){var T=statementsSt(inst);
  inst.els.forEach(function(e){if(e.t!=='sp'||!e.st||!WORDS[e.st]||!e.box||e.nohs)return;if(inst.els.filter(function(x){return x.t==='sp'&&x.word===e.word}).length>1)return;var a=FTST[e.st].a;
    T.push({s:ftStSent(e.word,e.st),ok:1,e:e,h:e.st,mark:1});if(a&&WORDS[a]&&(e.sts||[]).indexOf(a)<0)T.push({s:ftStSent(e.word,a),ok:0,e:e,h:e.st,mark:1,fix:ftStSent(e.word,e.st)})});return T};
  var buildItemsSt=buildItems;buildItems=function(inst){var out=buildItemsSt(inst);
    inst.els.forEach(function(e){if(e.t!=='sp'||!e.st||!WORDS[e.st]||!e.uniq)return;var k=FTST[e.st].k;
      out.push({h:e.st,tiles:k==='很'?[e.word,'很',e.st]:k==='了'?[e.word,e.st,'了']:k==='有'?[e.word,'有',e.st]:[e.word,'是',e.st,'的'],e:e,de:gl1([e.word,e.st]),src:'state',extra:k==='很'?['了','是']:['很','在']})});return out}}

/* ===== questions about the whole picture and about how things in it relate (all three drills) =====
   whereis  where is this? (photos.txt: = loc:码头, else the usual word for the place)
   season · time · weather · atmo   what season / time of day / weather is it, what is it like here (photos.txt: = 冬天 安静 …, tags.tsv)
   near     what is right next to the marked thing? (from the boxes: the nearest thing must be clearly nearer than the next one)
   tapcol   tap something red (any thing of that colour is right)
   odd      which one does not belong? (three things of the picture from one group, one from another) */
var FTXT={whereis:1,season:1,time:1,weather:1,atmo:1,near:1,tapcol:1,odd:1,part:1,tapside:1,whatside:1,nearfar:1,onwhat:1};
var FTLOC={kitchen:'厨房',bedroom:'卧室',bathroom:'浴室',living:'客厅',street:'街道',park:'公园',farm:'农场',market:'市场',restaurant:'饭馆',clothes:'商店',classroom:'教室',hospital:'医院',bank:'银行',
  office:'办公室',station:'火车站',airport:'机场',room:'房间',hotel:'酒店',post:'邮局',beach:'海边',zoopark:'动物园',garden:'花园',library:'图书馆'};
var FTXS={whereis:{zh:['这是哪儿？','Wo ist das? Wähle den Ort.'],de:['Wo ist das?','Wähle den Ort.'],ru:['Где это?','Выбери место.']},
  season:{zh:['现在是什么季节？','Welche Jahreszeit ist es?'],de:['Welche Jahreszeit ist es?','Schau dir das ganze Bild an.'],ru:['Какое сейчас время года?','Посмотри на всю картинку.']},
  time:{zh:['现在是什么时候？','Welche Tageszeit ist es?'],de:['Welche Tageszeit ist es?','Schau dir das ganze Bild an.'],ru:['Какое сейчас время суток?','Посмотри на всю картинку.']},
  weather:{zh:['天气怎么样？','Wie ist das Wetter?'],de:['Wie ist das Wetter?','Schau dir das ganze Bild an.'],ru:['Какая погода?','Посмотри на всю картинку.']},
  atmo:{zh:['这儿怎么样？','Wie ist die Stimmung an diesem Ort?'],de:['Wie ist es hier?','Wie wirkt der Ort?'],ru:['Как здесь?','Какая здесь атмосфера?']},
  near:{zh:['旁边有什么？','Was ist direkt neben dem markierten Ding?'],de:['Was ist direkt daneben?','Schau auf das markierte Ding.'],ru:['Что рядом?','Посмотри на отмеченную вещь.']},
  tapcol:{zh:['','Tippe etwas in dieser Farbe an.'],de:['','Irgendein Ding in dieser Farbe ist richtig.'],ru:['','Подойдёт любая вещь этого цвета.']},
  part:{zh:['','Wo im Bild ist das markierte Ding?'],de:['Wo im Bild ist das markierte Ding?','Links, in der Mitte, rechts – oder oben, unten.'],ru:['Где на картинке отмеченный предмет?','Слева, посередине, справа — или вверху, внизу.']},
  tapside:{zh:['','Tippe irgendwo in diesen Teil des Bildes.'],de:['','Irgendeine Stelle dort ist richtig.'],ru:['','Подойдёт любое место в этой части.']},
  whatside:{zh:['','Schau auf das markierte Ding: was ist auf dieser Seite direkt daneben?'],de:['','Schau auf das markierte Ding.'],ru:['','Посмотри на отмеченный предмет.']},
  nearfar:{zh:['','Vergleiche die beiden gestrichelt markierten Dinge mit dem markierten.'],de:['','Vergleiche die beiden gestrichelt markierten Dinge.'],ru:['','Сравни два предмета в пунктирной рамке.']},
  onwhat:{zh:['','Schau auf das markierte Ding.'],de:['','Schau auf das markierte Ding.'],ru:['','Посмотри на отмеченный предмет.']},
  odd:{zh:['哪个不一样？','Drei gehören zusammen – welches nicht?'],de:['Was passt nicht dazu?','Drei gehören zu einer Gruppe.'],ru:['Что здесь лишнее?','Три слова из одной группы.']}};
if(typeof TYPES!=='undefined'){TYPES.howis='Wie ist es?';TYPES.state='Welches ist es?';TYPES.whomood='Wer fühlt sich so?';TYPES.whereis='Wo ist das?';TYPES.season='Jahreszeit';TYPES.time='Tageszeit';
  TYPES.weather='Wetter';TYPES.atmo='Stimmung';TYPES.near='Was ist daneben?';TYPES.part='Wo im Bild?';TYPES.tapside='Seite antippen';TYPES.whatside='Was ist auf dieser Seite?';TYPES.nearfar='Näher oder weiter?';TYPES.onwhat='Was ist darauf?';TYPES.tapcol='Farbe finden';TYPES.odd='Was passt nicht?'}
/* answers that could both be right: never offered against each other */
var FTTGRP={'冷':'c','下雪':'c','冬天':'c','热':'h','晴天':'h','夏天':'h','阴天':'g','下雨':'g','刮风':'g','热闹':'b','忙':'b','乱':'b','安静':'q','舒服':'q'};
var FTNEAR={'码头':['海边'],'咖啡馆':['饭馆'],'药店':['商店','医院'],'体育馆':['教室','房间'],'公园':['花园','动物园'],'花园':['公园','农场','动物园'],'农场':['花园'],'动物园':['公园','花园'],
  '房间':['厨房','卧室','客厅','浴室','教室','办公室'],'厨房':['房间','饭馆'],'卧室':['房间','酒店'],'客厅':['房间'],'浴室':['房间'],'教室':['房间'],'办公室':['房间'],'酒店':['卧室'],'饭馆':['厨房']};
function ftShow(w,L){return L==='zh'?wordChip(w,'tgt'):'<span class="hz tgt">'+esc(w)+'</span>'}
function ftGap(a,b){var A=a.box,B=b.box,dx=Math.max(0,A[0]-(B[0]+B[2]),B[0]-(A[0]+A[2])),dy=Math.max(0,A[1]-(B[1]+B[3]),B[1]-(A[1]+A[3]));return Math.sqrt(dx*dx+dy*dy)}
function ftThings(inst){return inst.els.filter(function(x){return x.t==='sp'&&x.box&&!x.nohs&&!x.ftq&&x.word&&WORDS[x.word]&&x.uniq})}
/* German and Russian: "etwas Rotes" / "что-нибудь красное" */
function ftColDe(w){w=String(w).replace(/\s*\(.*$/,'');return /^(rosa|lila|orange|beige)$/.test(w)?ftCap(w)+'farbenes':ftCap(w)+'es'}
function ftColRu(w){return String(w).replace(/о(\u0301?)й$/,'о$1е').replace(/([гкхжшчщ])ий$/,'$1ое').replace(/ий$/,'ее').replace(/ый$/,'ое')}
/* what a picture can ask: returns a question item or null */
/* ===== where in the picture, and where from each other (25 December 2026) =====
   Five more questions that need no notes beyond the boxes (and the on: / in: / under: notes where there are any):
     part      where in the picture is the marked thing?  左边 · 中间 · 右边 (or 上面 · 中间 · 下面)
     tapside   tap the left / right / top / bottom / middle of the picture (any spot there is right)
     whatside  what is left of / right of the marked thing?  (the one clear neighbour on that side, nothing boxed in between)
     nearfar   which of two things is nearer to (or farther from) the marked thing?  (one clearly nearer)
     onwhat    what is on / in / under the marked thing?  (from the notes of photos.txt)
   A question is only made where the answer is plain: a thing well inside one third of the picture, a neighbour with nothing else
   between, distances that differ by more than double. In Chinese the position word (左边, 近 …) is the word that is graded where the
   question is about it; in the German and the Russian pictures, whose decks have no such words, it is the thing. */
var FTLOCT={part:1,tapside:1,whatside:1,nearfar:1,onwhat:1};
var FTDIR={'左边':['links','слева'],'右边':['rechts','справа'],'中间':['in der Mitte','посередине'],'上面':['oben','вверху'],'下面':['unten','внизу']};
var FTZONE={'左边':[0,0,420,800],'右边':[780,0,420,800],'上面':[0,0,1200,280],'下面':[0,520,1200,280],'中间':[380,250,440,300]};
function ftDirW(d){var L=ftLang();return L==='zh'?d:FTDIR[d][L==='de'?0:1]}
function ftLocRec(d,alt){return ftLang()==='zh'&&WORDS[d]?d:alt}
/* which third of the picture a box lies in: [axis, word] or null when it is not plain */
function ftPartOf(b){var x0=b[0],x1=b[0]+b[2],y0=b[1],y1=b[1]+b[3],cx=(x0+x1)/2,cy=(y0+y1)/2;if(b[2]>520||b[3]>460)return null;
  if(x1<=470)return ['h','左边'];if(x0>=730)return ['h','右边'];if(x0>=340&&x1<=860&&cx>=480&&cx<=720)return ['h','中间'];
  if(y1<=290)return ['v','上面'];if(y0>=510)return ['v','下面'];return null}
/* the things on one side of a: beside it (left, right) or over / under it, nearest first */
function ftSideOf(a,d,th){var A=a.box,out=[];th.forEach(function(x){if(x===a||!x.box||x.ftq||(x.t==='sp'&&x.word===a.word))return;var B=x.box,g,ov;if(B[2]*B[3]>A[2]*A[3]*12)return;
    if(d==='左边'||d==='右边'){ov=Math.min(A[1]+A[3],B[1]+B[3])-Math.max(A[1],B[1]);if(ov<0.4*Math.min(A[3],B[3]))return;
      g=d==='左边'?A[0]-(B[0]+B[2]):B[0]-(A[0]+A[2]);if(g<-0.15*Math.min(A[2],B[2]))return;if((d==='左边')!==(B[0]+B[2]/2<A[0]+A[2]/2))return}
    else{ov=Math.min(A[0]+A[2],B[0]+B[2])-Math.max(A[0],B[0]);if(ov<0.4*Math.min(A[2],B[2]))return;
      g=d==='上面'?A[1]-(B[1]+B[3]):B[1]-(A[1]+A[3]);if(g<-0.15*Math.min(A[3],B[3]))return;if((d==='上面')!==(B[1]+B[3]/2<A[1]+A[3]/2))return}
    out.push([Math.max(0,g),x])});return out.sort(function(p,q){return p[0]-q[0]})}
function ftLocPick(t,inst,used,A){var ph=inst.ftp;if(!ph||used['x:'+t]||inst.scene.id==='body')return null;var th=ftThings(inst),c=[],box=[0,0,1200,800];
  function one(L){return L[Math.floor(Math.random()*L.length)]}
  if(t==='part'){th.forEach(function(e){var z=ftPartOf(e.box);if(z&&!used['p:'+e.word]&&(A(ftLocRec(z[1],e.word))||A(e.word)))c.push([e,z])});if(!c.length)return null;
    var r=one(c);used['x:'+t]=1;used['p:'+r[0].word]=1;var w=Object.create(r[0]);w._ax=r[1][0];w._v=r[1][1];return w}
  if(t==='tapside'){var d0=one(Object.keys(FTZONE)),rw=ftLocRec(d0,'');if(!rw||!A(rw))return null;used['x:'+t]=1;return {t:'scene',word:rw,box:box,_v:d0}}
  if(t==='whatside'){var all=inst.els.filter(function(x){return x.box&&(x.t==='sp'||x.t==='person')});
    th.forEach(function(e){['左边','右边'].forEach(function(d){var L=ftSideOf(e,d,all),n0=L[0]&&L[0][1];   /* in a flat picture "above" is often "behind": only left and right */
      if(n0&&th.indexOf(n0)>=0&&L[0][0]<=240&&(L.length<2||L[1][0]>=Math.max(L[0][0]*1.8,L[0][0]+70))&&A(n0.word)&&!used['n:'+n0.word]&&!used['p:'+e.word]){
        var no=L.map(function(x){return x[1].word||''});if(th.filter(function(x){return x!==e&&no.indexOf(x.word)<0}).length>=3)c.push([e,d,L])}})});
    if(!c.length)return null;var r2=one(c);used['x:'+t]=1;used['n:'+r2[2][0][1].word]=1;used['p:'+r2[0].word]=1;var w2=Object.create(r2[0]);w2._v=r2[1];w2._n=r2[2][0][1];w2._no=r2[2].map(function(x){return x[1].word||''});return w2}
  if(t==='nearfar'){th.forEach(function(e){var d=th.filter(function(x){return x!==e&&x.word!==e.word}).map(function(x){return [ftGap(e,x),x]}).sort(function(p,q){return p[0]-q[0]});
      if(d.length<3||d[0][0]>170)return;var far=d.filter(function(x){return x[0]>=Math.max(320,d[0][0]*2.6)});if(!far.length||(d[1][0]<d[0][0]*1.5&&d[1][0]<d[0][0]+60))return;
      var f=one(far);if(A(d[0][1].word)||A(f[1].word)||A('近')||A('远'))c.push([e,d[0][1],f[1]])});
    if(!c.length)return null;var r3=one(c);used['x:'+t]=1;var w3=Object.create(r3[0]);w3._n=r3[1];w3._f=r3[2];w3._v=Math.random()<.5?'近':'远';return w3}
  if(t==='onwhat'){inst.els.forEach(function(x){if(x.t!=='sp'||!x.uniq||x.nohs||x.ftq||!x.box||!WORDS[x.word]||!x.relOn||!/^(on|in|under)$/.test(x.relKind||'')||!A(x.word)||used['n:'+x.word])return;
      var R=inst.els.filter(function(y){return y.t==='sp'&&y.word===x.relOn&&y.box&&!y.nohs})[0];if(R&&R.uniq)c.push([R,x])});
    if(!c.length)return null;var r4=one(c);used['x:'+t]=1;used['n:'+r4[1].word]=1;var w4=Object.create(r4[0]);w4._n=r4[1];w4._v=r4[1].relKind;
    w4._no=inst.els.filter(function(y){return y.relOn===r4[0].word&&y.relKind===r4[1].relKind}).map(function(y){return y.word});return w4}
  return null}
function ftLocQ(t,e,c,panel,pic,U){var L=ftLang(),S1=FTXS[t][L],inst=c.inst,th=ftThings(inst);
  function wd(o){return L==='zh'?wordChip(o):esc(o)}
  function four(ans,no){var ds=uniqWords(th.filter(function(x){return x.word!==ans&&x.word!==e.word&&no.indexOf(x.word)<0}).map(function(x){return x.word}));return shuffle(shuffle(ds).slice(0,3).concat([ans]))}
  if(t==='part'){var v=e._v,os=e._ax==='h'?['左边','中间','右边']:['上面','中间','下面'],rw=ftLocRec(v,e.word),
      p=L==='zh'?wordChip(e.word,'tgt')+U.hz('在图片的哪儿？'):U.hz(S1[0]),fs=L==='zh'?e.word+'在图片的'+v+'。':L==='de'?ftCap(e.word)+': '+ftDirW(v)+(v==='中间'?' des Bildes.':' im Bild.'):ftCap(e.word)+' — '+ftDirW(v)+'.';
    return {render:function(){panel.innerHTML=U.head(t,p,S1[1])+U.opts(os,function(o){return L==='zh'?U.hz(o):esc(ftDirW(o))})+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(L==='zh'?e.word+'在图片的哪儿？':S1[0]);
      U.bindOpts(v,function(ok){U.rec(rw,ok,1,t);if(L==='zh')say(fs);U.fb(ok,U.hz(fs)+(L==='zh'?' — '+esc(mean(v)):''))})}}}
  if(t==='tapside'){var d=e._v,Z=FTZONE[d],PZ={zh:'点一下图片的'+d+'。',de:{'左边':'Tippe auf die linke Seite des Bildes.','右边':'Tippe auf die rechte Seite des Bildes.','上面':'Tippe oben ins Bild.','下面':'Tippe unten ins Bild.','中间':'Tippe in die Mitte des Bildes.'}[d],
        ru:{'左边':'Нажми на левую часть картинки.','右边':'Нажми на правую часть картинки.','上面':'Нажми на верхнюю часть картинки.','下面':'Нажми на нижнюю часть картинки.','中间':'Нажми на середину картинки.'}[d]}[L];
    return {render:function(){panel.innerHTML=U.head(t,U.hz(PZ),S1[1])+'<div id="fb" class="fb"></div>';if(S.set.speak)say(PZ)},
      tap:function(x,pt){if(panel.dataset.lock||!pt)return;panel.dataset.lock=1;var ok=pt.x>=Z[0]&&pt.x<=Z[0]+Z[2]&&pt.y>=Z[1]&&pt.y<=Z[1]+Z[3];
        if(pic.add)pic.add({t:'zone',box:[Z[0]+6,Z[1]+6,Z[2]-12,Z[3]-12]},ok?'good':'refr');U.rec(e.word,ok,1,t);U.fb(ok,U.hz(L==='zh'?'这是图片的'+d+'。':ftCap(ftDirW(d))+'.')+(L==='zh'?' — '+esc(mean(d)):''))}}}
  if(t==='whatside'){var n=e._n,d2=e._v,k2=['左边','右边','上面','下面'].indexOf(d2),os2=four(n.word,e._no),
      p2=L==='zh'?wordChip(e.word,'tgt')+U.hz('的'+d2+'是什么？'):U.hz(L==='de'?['Was ist links vom markierten Ding?','Was ist rechts vom markierten Ding?','Was ist über dem markierten Ding?','Was ist unter dem markierten Ding?'][k2]:['Что слева от отмеченного предмета?','Что справа от отмеченного предмета?','Что над отмеченным предметом?','Что под отмеченным предметом?'][k2]),
      f2=L==='zh'?n.word+'在'+e.word+'的'+d2+'。':L==='de'?ftCap(n.word)+': '+['links davon','rechts davon','darüber','darunter'][k2]+'.':ftCap(n.word)+' — '+['слева','справа','сверху','снизу'][k2]+'.';
    return {render:function(){panel.innerHTML=U.head(t,p2,S1[1])+U.opts(os2,wd)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak&&L==='zh')say(e.word+'的'+d2+'是什么？');
      U.bindOpts(n.word,function(ok){U.rec(n.word,ok,1,t);pic.add&&pic.add(n,'good');if(L==='zh')say(f2);U.fb(ok,U.hz(f2)+(L==='zh'?' — '+esc(mean(d2)):''))})}}}
  if(t==='nearfar'){var nr=e._n,fr=e._f,q3=e._v,ans=q3==='近'?nr:fr,os3=shuffle([nr.word,fr.word]),
      p3=L==='zh'?U.hz('哪个离')+wordChip(e.word,'tgt')+U.hz('更'+q3+'？'):U.hz(L==='de'?(q3==='近'?'Was ist näher am markierten Ding?':'Was ist weiter weg vom markierten Ding?'):(q3==='近'?'Что ближе к отмеченному предмету?':'Что дальше от отмеченного предмета?')),
      f3=L==='zh'?nr.word+'离'+e.word+'近，'+fr.word+'离'+e.word+'远。':L==='de'?'Näher: '+nr.word+'. Weiter weg: '+fr.word+'.':ftCap(nr.word)+' — ближе, '+fr.word+' — дальше.';
    return {render:function(){panel.innerHTML=U.head(t,p3,S1[1])+U.opts(os3,wd)+'<div id="fb" class="fb"></div>';pic.mark(e);if(pic.add){pic.add(nr,'refr');pic.add(fr,'refr')}if(S.set.speak&&L==='zh')say('哪个离'+e.word+'更'+q3+'？');
      U.bindOpts(ans.word,function(ok){U.rec(ftLocRec(q3,ans.word),ok,1,t);pic.add&&pic.add(ans,'good');if(L==='zh')say(f3);U.fb(ok,U.hz(f3))})}}}
  var x4=e._n,k4=['on','in','under'].indexOf(e._v),os4=four(x4.word,e._no),
    p4=L==='zh'?wordChip(e.word,'tgt')+U.hz(['上有什么？','里有什么？','下面有什么？'][k4]):U.hz(L==='de'?['Was ist auf dem markierten Ding?','Was ist in dem markierten Ding?','Was ist unter dem markierten Ding?'][k4]:['Что на отмеченном предмете?','Что в отмеченном предмете?','Что под отмеченным предметом?'][k4]),
    f4=L==='zh'?x4.word+'在'+e.word+['上','里','下面'][k4]+'。':L==='de'?ftCap(x4.word)+': '+['darauf','darin','darunter'][k4]+'.':ftCap(x4.word)+' — '+['сверху','внутри','снизу'][k4]+'.';
  return {render:function(){panel.innerHTML=U.head(t,p4,S1[1])+U.opts(os4,wd)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak&&L==='zh')say(e.word+['上有什么？','里有什么？','下面有什么？'][k4]);
    U.bindOpts(x4.word,function(ok){U.rec(x4.word,ok,1,t);pic.add&&pic.add(x4,'good');if(L==='zh')say(f4);U.fb(ok,U.hz(f4))})}}}
function ftXPick(t,inst,used,A){if(FTLOCT[t])return ftLocPick(t,inst,used,A);var ph=inst.ftp;if(!ph||used['x:'+t])return null;var L=ftLang(),box=[0,0,1200,800];
  if(t==='whereis'){var lo=ph.loc||FTLOC[inst.scene.id];if(!lo||lo==='-'||!ftStW(lo)||!A(ftStW(lo)))return null;used['x:'+t]=1;return {t:'scene',word:ftStW(lo),box:box,_v:lo}}
  if(t==='season'||t==='time'||t==='weather'||t==='atmo'){var g=(ph.g||[]).filter(function(w){return FTTAG[w]&&FTTAG[w].k===t&&ftStW(w)&&A(ftStW(w))})[0];if(!g)return null;used['x:'+t]=1;return {t:'scene',word:ftStW(g),box:box,_v:g}}
  var th=ftThings(inst);
  if(t==='near'){if(inst.scene.id==='body')return null;var c=[];function side(a,b){var A0=a.box,B0=b.box,oy=Math.min(A0[1]+A0[3],B0[1]+B0[3])-Math.max(A0[1],B0[1]),ox=Math.min(A0[0]+A0[2],B0[0]+B0[2])-Math.max(A0[0],B0[0]);
      return oy>=0.4*Math.min(A0[3],B0[3])&&ox<=0.15*Math.min(A0[2],B0[2])}
    th.forEach(function(e){var d=th.filter(function(x){return x!==e&&x.word!==e.word}).map(function(x){return [ftGap(e,x),x]}).sort(function(a,b){return a[0]-b[0]});
      if(d.length>=4&&d[0][0]<40&&side(e,d[0][1])&&d[1][0]>=Math.max(60,d[0][0]*2.5)&&A(d[0][1].word)&&!used['n:'+d[0][1].word])c.push([e,d[0][1]])});
    if(!c.length)return null;var r=c[Math.floor(Math.random()*c.length)];used['x:'+t]=1;used['n:'+r[1].word]=1;var w=Object.create(r[0]);w._n=r[1];return w}
  if(t==='tapcol'){var by={};th.forEach(function(x){if(x.cw&&WORDS[x.cw]&&!(x.n>1))(by[x.cw]=by[x.cw]||[]).push(x)});var cs=Object.keys(by).filter(function(k){return by[k].length<=3&&A(k)&&th.filter(function(x){return x.cw&&x.cw!==k}).length>=3});
    if(!cs.length)return null;var col=cs[Math.floor(Math.random()*cs.length)];used['x:'+t]=1;return {t:'scene',word:col,box:box,_v:col,_hits:by[col]}}
  if(t==='odd'){var NO={hsk3:1,verb:1,adj:1,col:1,emo:1,extra:1},GR={food:1,animal:1,cloth:1,trans:1,body:1},grp={};function cs(w){var o=[];(W(w).c||[]).forEach(function(k){o.push(k)});return o}
    th.forEach(function(x){cs(x.word).forEach(function(k){if(GR[k])(grp[k]=grp[k]||[]).push(x.word)})});
    var gs=Object.keys(grp).filter(function(k){grp[k]=uniqWords(grp[k]);return grp[k].length>=3});if(!gs.length)return null;var k0=gs[Math.floor(Math.random()*gs.length)];
    var OK={animal:1,cloth:1,trans:1,body:1,home:1,school:1},FAR={food:'animal',animal:'food'},odd=th.filter(function(x){var c2=cs(x.word);return c2.indexOf(k0)<0&&c2.indexOf(FAR[k0]||'-')<0&&c2.some(function(k){return OK[k]})&&grp[k0].indexOf(x.word)<0}).map(function(x){return x.word});if(!odd.length)return null;
    var ow=odd[Math.floor(Math.random()*odd.length)];if(!A(ow))return null;used['x:'+t]=1;return {t:'scene',word:ow,box:box,_v:ow,_g:shuffle(grp[k0]).slice(0,3),_k:k0}}
  return null}
function ftXQ(t,e,c,panel,pic,U){if(FTLOCT[t])return ftLocQ(t,e,c,panel,pic,U);var L=ftLang(),S1=FTXS[t][L],inst=c.inst,ph=inst.ftp;
  function lab(k){return L==='zh'?k:(t==='whereis'?ftStW(k):(FTTAG[k]&&FTTAG[k][L])||ftStW(k))}
  function fmtK(o){return L==='zh'?wordChip(o):esc(lab(o))}
  function sentT(k){var T=FTTAG[k];return L==='zh'?T.zh:T[L+'s']}
  if(t==='whereis'||t==='season'||t==='time'||t==='weather'||t==='atmo'){var v=e._v,os;
    if(t==='whereis'){var pl=[];SCENES.forEach(function(sc){var w=FTLOC[sc.id];if(sc.ft&&w&&w!==v&&ftStW(w)&&pl.indexOf(w)<0)pl.push(w)});pl=pl.filter(function(w){return w!==FTLOC[inst.scene.id]&&!(FTNEAR[v]&&FTNEAR[v].indexOf(w)>=0)});os=shuffle([v].concat(shuffle(pl).slice(0,3)))}
    else os=shuffle([v].concat(shuffle(Object.keys(FTTAG).filter(function(k){return FTTAG[k].k===t&&k!==v&&ftStW(k)&&(ph.g||[]).indexOf(k)<0&&!(FTTGRP[k]&&(ph.g||[]).some(function(g){return FTTGRP[g]===FTTGRP[k]}))})).slice(0,3)));
    var fbS=t==='whereis'?(L==='zh'?'这是'+v+'。':L==='de'?'Das ist '+ftStW(v)+'.':'Это '+ftStW(v)+'.'):sentT(v);
    return {render:function(){panel.innerHTML=U.head(t,U.hz(S1[0]),S1[1])+U.opts(os,fmtK)+'<div id="fb" class="fb"></div>';if(S.set.speak)say(S1[0]);
      U.bindOpts(v,function(ok){U.rec(e.word,ok,1,t);say(fbS);U.fb(ok,U.hz(fbS)+(L==='zh'?' — '+esc(mean(v)):''))})}}}
  if(t==='near'){var n2=e._n,ds=uniqWords(ftThings(inst).filter(function(x){return x.word!==n2.word&&x.word!==e.word&&ftGap(e,x)>=60}).map(function(x){return x.word}));
    var os2=shuffle(shuffle(ds).slice(0,3).concat([n2.word])),p=L==='zh'?wordChip(e.word,'tgt')+'旁边有什么？':U.hz(S1[0]),
      fs=L==='zh'?n2.word+'在'+e.word+'旁边。':L==='de'?ftCap(n2.word)+' ist direkt daneben.':ftCap(n2.word)+' — рядом.';
    return {render:function(){panel.innerHTML=U.head(t,p,S1[1])+U.opts(os2,function(o){return L==='zh'?wordChip(o):esc(o)})+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(L==='zh'?e.word+'旁边有什么？':S1[0]);
      U.bindOpts(n2.word,function(ok){U.rec(n2.word,ok,1,t);pic.add&&pic.add(n2,'good');say(fs);U.fb(ok,U.hz(fs))})}}}
  if(t==='tapcol'){var col=e._v,hits=e._hits,p3=L==='zh'?'找一个'+col+'的东西。':L==='de'?'Tippe etwas '+ftColDe(col)+' an.':'Нажми на что-нибудь '+ftColRu(col)+'.';
    return {render:function(){panel.innerHTML=U.head(t,U.hz(p3),S1[1])+'<div id="fb" class="fb"></div>';if(S.set.speak)say(p3)},
      tap:function(x,pt){if(panel.dataset.lock)return;panel.dataset.lock=1;var h=hits.filter(function(z){return pic.inside(z,pt)})[0],ok=!!h;
        if(ok)pic.mark(h,'good');else{pic.mark(hits[0],'ring');if(x&&pic.add)pic.add(x,'badr')}U.rec(col,ok,1,t);
        U.fb(ok,hits.map(function(z){return L==='zh'?U.hz(col+'的'+z.word):U.hz(z.word)}).join(' · ')+(L==='zh'?' — '+esc(mean(col)):''))}}}
  var gw=e._g,ow=e._v,os4=shuffle(gw.concat([ow])),cn=(typeof CATN!=='undefined'&&CATN[e._k])||'';
  return {render:function(){panel.innerHTML=U.head(t,U.hz(S1[0]),S1[1])+U.opts(os4,function(o){return L==='zh'?wordChip(o):esc(o)})+'<div id="fb" class="fb"></div>';
    U.bindOpts(ow,function(ok){U.rec(ow,ok,1,t);U.fb(ok,gw.map(function(w){return U.hz(w)}).join(' · ')+(cn?' → '+esc(cn):'')+' · '+U.hz(ow)+(L==='zh'?' — '+esc(mean(ow)):''))})}}}

/* the new questions go into the plan of a real picture (as 'obj' items carrying their own type, so the question code finds them) */
function ftWrap(e,t,st){var w=Object.create(e);w._ftq=t;if(st)w.st=st;return w}
function ftStAdd(q,inst,n,allow){if(!inst.ftp)return q;var A=allow||function(){return true},used={},add=[],xs=[];
  ['howis','whomood','state','howis','state'].forEach(function(t){if(!ftOn(t))return;var r=ftStPick(t,inst,used,A);if(r)add.push({type:'obj',e:ftWrap(r[0],t,r[1])})});
  /* where-questions first: up to three of them in a round (whatside may come twice), then the others */
  var loc=[];shuffle(['part','tapside','whatside','nearfar','onwhat','near','whatside']).forEach(function(t){if(!ftOn(t)||loc.length>=3)return;var e=ftXPick(t,inst,used,A);if(e)loc.push({type:'obj',e:ftWrap(e,t)});if(t==='whatside')delete used['x:'+t]});
  xs=loc.slice();
  shuffle(['tapcol','odd','whereis','atmo','weather','season','time','near']).forEach(function(t){if(!ftOn(t))return;var e=ftXPick(t,inst,used,A);if(e)xs.push({type:'obj',e:ftWrap(e,t)})});
  /* at most six new questions: states and feelings first (two of them if there are), then the others */
  var pick=[];while(pick.length<6&&(add.length||xs.length))pick.push(add.length&&(pick.length%2===0||!xs.length)?add.shift():xs.shift());pick.forEach(function(it,k){q.splice(Math.min(q.length,1+k*2),0,it)});return q.slice(0,Math.max(n||10,1))}
if(typeof buildQuiz==='function'){var buildQuizSt=buildQuiz;buildQuiz=function(inst,targets,n,allow){return ftStAdd(buildQuizSt(inst,targets,n,allow),inst,n,allow)}}


/* ===== choose what to practise on the pictures (picture list: "Welche Aufgaben?") =====
   Each group can be switched off (S.set.qoff); a round then has only the chosen kinds of questions. A picture that has none of
   them gets the usual mixed round, so a round is never empty. */
var FTGRP=[['things',['find','listen','name','type','see','mean'],{de:'Dinge finden & benennen',ru:'Найти и назвать вещи'}],
  ['people',['doing','who','obj'],{de:'Personen & Tätigkeiten',ru:'Люди и действия'}],
  ['feel',['mood','emo','whomood'],{de:'Gefühle',ru:'Чувства'}],
  ['state',['howis','state'],{de:'Zustand & Oberfläche (schmutzig, nass, kaputt …)',ru:'Состояние и поверхность (грязный, мокрый …)'}],
  ['colour',['color','tapcol'],{de:'Farben',ru:'Цвета'}],
  ['where',['where','pos','mid','near','part','tapside','whatside','nearfar','onwhat'],{de:'Wo im Bild? (auf, links, daneben …)',ru:'Где на картинке? (на, слева, рядом …)'}],
  ['scene',['whereis','season','time','weather','atmo','wx'],{de:'Ort, Wetter, Jahreszeit, Stimmung',ru:'Место, погода, время года, атмосфера'}],
  ['odd',['odd'],{de:'Was passt nicht dazu?',ru:'Что лишнее?'}],
  ['tf',['tf'],{de:'Richtig oder falsch?',ru:'Верно или неверно?'}],
  ['sent',['build','describe'],{de:'Sätze bauen',ru:'Составить предложение'}],
  ['count',['count'],{de:'Zählen',ru:'Счёт'}],
  ['lang',['mw','coll','tone','art','plural'],{zh:'Zählwörter, Töne, Verb + Nomen',de:'der, die, das & Plural',ru:'Род и множественное число'}]];
var FTGOF={};FTGRP.forEach(function(g){g[1].forEach(function(t){FTGOF[t]=g[0]})});
function ftOff(){var o=(typeof S!=='undefined'&&S.set&&S.set.qoff)||{},n=0;FTGRP.forEach(function(g){if(o[g[0]])n++});return n>=FTGRP.length?{}:o}
function ftOn(t){var g=FTGOF[t];return !g||!ftOff()[g]}
function ftItemType(it){return it.type==='obj'&&it.e&&it.e._ftq?it.e._ftq:it.type}
function ftTogInstall(){if(typeof buildQuiz!=='function'||buildQuiz._tg)return;var prev=buildQuiz;
  buildQuiz=function(inst,targets,n,allow){n=n||10;var off=ftOff();if(!Object.keys(off).length)return prev(inst,targets,n,allow);
    function key(it){var t=ftItemType(it),e=it.e||{};return t+'|'+(e.word||'')+(e.st||'')+(e._v||'')+(e.mood&&(t==='mood'||t==='whomood')?e.mood:'')+(it.b?it.b.tiles.join(''):'')}
    var all=prev(inst,targets,n*3,allow),seen={},q=all.filter(function(it){var t=ftItemType(it),k=key(it);if(!ftOn(t)||seen[k])return false;seen[k]=1;return true});
    if(q.length<n&&ftOn('mood'))inst.els.forEach(function(e){if(q.length>=n||e.t!=='person'||!e.mood||!e.uniq||!WORDS[e.role])return;var it={type:'mood',e:e},k=key(it);if(!seen[k]){seen[k]=1;q.push(it)}});
    if(q.length<n&&inst.ftp){var A=allow||function(){return true},used={},more=1;
      while(q.length<n&&more){more=0;['howis','state','whomood','near','part','whatside','nearfar','onwhat','tapside','tapcol','odd','whereis','atmo','weather','season','time'].forEach(function(t){if(q.length>=n||!ftOn(t))return;if(t==='part'||t==='whatside')delete used['x:'+t];
        var r=(t==='howis'||t==='state'||t==='whomood')?ftStPick(t,inst,used,A):ftXPick(t,inst,used,A);if(!r)return;more=1;var it={type:'obj',e:t==='howis'||t==='state'||t==='whomood'?ftWrap(r[0],t,r[1]):ftWrap(r,t)},k=key(it);if(!seen[k]){seen[k]=1;q.push(it)}})}}
    return q.length?q.slice(0,n):prev(inst,targets,n,allow)};buildQuiz._tg=1}
setTimeout(ftTogInstall,0);if(typeof window!=='undefined')window.addEventListener('load',ftTogInstall);
function ftTogHTML(){var L0=ftLang(),L=L0==='ru'?'ru':'de',off=ftOff(),T=L==='ru'?['Какие задания?','Выключи то, что не хочешь сейчас тренировать. Если на картинке нет ни одного выбранного задания, будут обычные вопросы.','Все','Ничего, кроме …']:
  ['Welche Aufgaben?','Schalte aus, was du gerade nicht üben willst. Hat ein Bild keine der gewählten Aufgaben, kommen die üblichen gemischten Fragen.','Alle','Nur …'];
  return '<details class="ftq" style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:600">⚙ '+T[0]+' <small class="muted">'+(FTGRP.length-Object.keys(off).length)+' / '+FTGRP.length+'</small></summary><p class="muted" style="font-size:.85rem;margin:6px 0">'+T[1]+'</p>'+
    '<div class="chips">'+FTGRP.map(function(g){return '<label class="tog"><input type="checkbox" data-ftq="'+g[0]+'" '+(off[g[0]]?'':'checked')+'> '+esc(g[2][L0]||g[2][L])+'</label>'}).join('')+
    '</div><div class="row" style="margin-top:8px"><button type="button" class="ghost" data-ftqall="1">'+T[2]+'</button></div></details>'}
document.addEventListener('change',function(ev){var x=ev.target;if(!x||!x.dataset||!x.dataset.ftq)return;S.set.qoff=S.set.qoff||{};
  if(x.checked)delete S.set.qoff[x.dataset.ftq];else S.set.qoff[x.dataset.ftq]=1;
  var n=0;FTGRP.forEach(function(g){if(S.set.qoff[g[0]])n++});if(n>=FTGRP.length){delete S.set.qoff[x.dataset.ftq];x.checked=true}
  if(typeof save==='function')save();var s=x.closest('details');if(s){var m=s.querySelector('summary small');if(m)m.textContent=(FTGRP.length-Object.keys(ftOff()).length)+' / '+FTGRP.length}});
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ftqall]');if(!b)return;S.set.qoff={};if(typeof save==='function')save();
  var d=b.closest('details');if(d)Array.prototype.forEach.call(d.querySelectorAll('[data-ftq]'),function(c){c.checked=true});var m=d&&d.querySelector('summary small');if(m)m.textContent=FTGRP.length+' / '+FTGRP.length});
/* ---- the picture fits the screen; zooming keeps the task and the answers in view ----
   Phone: unchanged (the picture is sized around the question there; only landscape keeps the question pinned).
   Wider screens: the picture is never wider or higher than the screen, so it is always seen whole next to
   (or above) the question and the answers. ⛶ opens the picture large to zoom and drag, with the question,
   the answers and the feedback beside it (below it on an upright screen); you answer right there. */
function ftWideOK(){return !(typeof PH==='function'&&PH())}
var FTFS=null,FTSB=null,FTFQ=0;
function ftFitQ(){if(FTFQ)return;FTFQ=requestAnimationFrame(function(){FTFQ=0;ftFit()})}
function ftFit(){var v=document.getElementById('v-scenes'),sb=v&&v.querySelector('.sbody'),on=!!sb&&ftWideOK()&&v.offsetParent!==null;
  document.body.classList.toggle('ftsc',on);if(!on||FTFS)return;
  var host=sb.querySelector('#picHost'),wrap=host&&host.querySelector('.picw'),svg=wrap&&wrap.querySelector('svg.pic');if(!svg||svg.classList.contains('infs'))return;
  var vb=(svg.getAttribute('viewBox')||'0 0 1200 800').split(/[ ,]+/).map(Number),r=vb[2]/vb[3],panel=sb.querySelector('#panel'),two=getComputedStyle(sb).display==='grid';
  var vh=window.innerHeight,gap=14,col;
  if(two){sb.style.gridTemplateColumns='';col=Math.floor((sb.clientWidth-gap)*1.75/2.75)}else{sb.style.gridTemplateColumns='';col=host.clientWidth}
  var nat=col/r,P=0;
  if(!two&&panel){P=panel.offsetHeight+12;var f=panel.querySelector('#fb');if(f&&!f.textContent.trim())P+=110}
  var top=wrap.getBoundingClientRect().top+window.scrollY,H=Math.min(nat,vh-top-P-12),fresh=sb!==FTSB;FTSB=sb;
  var scroll=H<Math.min(nat,Math.max(300,nat*.7));
  if(scroll)H=Math.min(nat,vh-16-P);
  H=Math.max(H,Math.min(nat,240));
  var W=Math.max(200,Math.floor(Math.min(col,H*r)));
  wrap.style.maxWidth=W+'px';wrap.style.marginLeft=two?'':'auto';wrap.style.marginRight=two?'':'auto';
  if(two)sb.style.gridTemplateColumns=W+'px minmax(320px,1fr)';
  var wr=wrap.getBoundingClientRect(),low=two?wr.bottom:(panel?panel.getBoundingClientRect().bottom:wr.bottom);
  if(fresh&&scroll)window.scrollTo(0,Math.max(0,top-8));
  else if(low>vh+1&&wr.top>8)window.scrollBy(0,Math.min(low-vh+8,wr.top-8))}
(function(){var v=document.getElementById('v-scenes');if(!v)return;
  new MutationObserver(function(m){for(var i=0;i<m.length;i++){var t=m[i].target;if(!(t.closest&&t.closest('svg')))return ftFitQ()}}).observe(v,{childList:true,subtree:true,characterData:true});
  window.addEventListener('resize',ftFitQ);document.addEventListener('click',function(){setTimeout(ftFitQ,30)},true)})();
/* the large picture with the task beside it */
function ftFSOpen(api,wrap,inst){if(FTFS)return;var svg=api.svg,panel=document.getElementById('panel'),ph=document.createComment('ftpanel'),RU=ftLang()==='ru';
  var fs=document.createElement('div');fs.className='fsov ftfs';
  fs.innerHTML='<div class="fstop"><div class="fsq">'+esc(inst.scene.place)+(RU?'':' <small>'+esc(inst.scene.en||'')+'</small>')+'</div><button type="button" class="fsx" aria-label="'+(RU?'Закрыть':'Vollbild schließen')+'">✕</button></div>'+
    '<div class="ftfsb"><div class="fsst"></div><div class="ftfsp"></div></div>'+
    '<div class="fsbar"><button type="button" data-z="1">＋</button><button type="button" data-z="-1">－</button><button type="button" data-z="0">⤢ '+(RU?'целиком':'ganz')+'</button><span>'+(RU?'Масштаб: двумя пальцами или колёсиком мыши · перетаскивай картинку':'Mit zwei Fingern oder Mausrad zoomen · ziehen zum Verschieben')+'</span></div>';
  document.body.appendChild(fs);var st=fs.querySelector('.fsst'),side=fs.querySelector('.ftfsp');
  st.appendChild(svg);svg.classList.add('infs');if(panel){panel.parentNode.insertBefore(ph,panel);side.appendChild(panel)}
  document.body.classList.add('noscroll');
  var zs=1,tx=0,ty=0,pts={},startD=0,startZ=1,last=null,moved=0;
  function apply(){svg.style.transform='translate('+tx+'px,'+ty+'px) scale('+zs+')'}
  function zoomAt(cx,cy,f){var nz=Math.max(1,Math.min(6,zs*f));tx=cx-(cx-tx)*nz/zs;ty=cy-(cy-ty)*nz/zs;zs=nz;if(zs===1){tx=0;ty=0}}
  fs.querySelectorAll('.fsbar [data-z]').forEach(function(b){b.onclick=function(){var d=+b.dataset.z;if(!d){zs=1;tx=0;ty=0}else zoomAt(st.clientWidth/2,st.clientHeight/2,d>0?1.4:1/1.4);apply()}});
  st.addEventListener('pointerdown',function(e){pts[e.pointerId]=[e.clientX,e.clientY];moved=0;last=[e.clientX,e.clientY];var k=Object.keys(pts);if(k.length===2){var a=pts[k[0]],b=pts[k[1]];startD=Math.hypot(a[0]-b[0],a[1]-b[1]);startZ=zs}});
  st.addEventListener('pointermove',function(e){if(!pts[e.pointerId])return;pts[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(pts),rr=st.getBoundingClientRect();
    if(k.length===2){var a=pts[k[0]],b=pts[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(startD){zoomAt((a[0]+b[0])/2-rr.left,(a[1]+b[1])/2-rr.top,startZ*d/startD/zs);apply();moved=99}return}
    var dx=e.clientX-last[0],dy=e.clientY-last[1];moved+=Math.abs(dx)+Math.abs(dy);last=[e.clientX,e.clientY];if(zs>1&&moved>6){tx+=dx;ty+=dy;apply()}});
  function up(e){delete pts[e.pointerId];if(Object.keys(pts).length<2)startD=0}
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  /* a drag is not a tap */
  st.addEventListener('click',function(e){if(moved>8){e.stopPropagation();e.preventDefault();moved=0}},true);
  st.addEventListener('wheel',function(e){e.preventDefault();var rr=st.getBoundingClientRect();zoomAt(e.clientX-rr.left,e.clientY-rr.top,e.deltaY<0?1.15:1/1.15);apply()},{passive:false});
  function key(e){if(e.key==='Escape')close()}document.addEventListener('keydown',key);
  /* the scene was drawn anew (next picture, other mode): the large view is no longer this one */
  var view=document.getElementById('v-scenes'),mo=new MutationObserver(function(){if(!wrap.isConnected)close(true)});if(view)mo.observe(view,{childList:true,subtree:true});
  function close(gone){if(!FTFS)return;FTFS=null;mo.disconnect();document.removeEventListener('keydown',key);svg.classList.remove('infs');svg.style.transform='';
    if(!gone){wrap.insertBefore(svg,wrap.firstChild);if(panel&&ph.parentNode){ph.parentNode.insertBefore(panel,ph)}}
    if(ph.parentNode)ph.remove();fs.remove();document.body.classList.remove('noscroll');ftFitQ()}
  fs.querySelector('.fsx').onclick=function(){close()};
  FTFS={close:close}}
var ftPicB=Pic;
Pic=function(host,inst,opt){var api=ftPicB(host,inst,opt);if(!ftWideOK())return api;var wrap=host.querySelector('.picw'),b=wrap&&wrap.querySelector('.fsb');if(!b)return api;
  var nb=b.cloneNode(true);b.replaceWith(nb);nb.addEventListener('click',function(){ftFSOpen(api,wrap,inst)});
  api.enter=function(){ftFSOpen(api,wrap,inst)};
  api.exit=function(){};          /* the drills close the large view after an answer: here it stays open, the task is in it */
  api.isFS=function(){return !!FTFS};ftFitQ();return api};
(function(){var s=document.createElement('style');s.textContent=
  '.sbody svg.pic{min-width:0}body.ftsc .wrap{max-width:1500px}.sbody .picw{overflow:hidden}'+
  '@media (min-width:980px){.sbody .panel .qp{position:sticky;top:-14px;z-index:2;background:var(--sheet);padding:4px 0;margin-top:-4px}}'+
  '.ftfsb{flex:1;display:flex;min-height:0}.ftfsb .fsst{flex:1;min-width:0}'+
  '.ftfsp{flex:none;width:min(420px,36vw);overflow:auto;background:var(--bg);color:var(--ink);overscroll-behavior:contain}'+
  '.ftfsp .panel{margin:0!important;border:0;border-radius:0;min-height:100%;box-sizing:border-box;position:static!important;max-height:none!important;overflow:visible!important}'+
  '.ftfsp .panel .qp{position:sticky;top:-14px;z-index:2;background:var(--sheet);padding:4px 0}.ftfsp .opts{grid-template-columns:1fr 1fr}'+
  '.ftfs .fsq small{font-weight:500;color:#97a6a0;font-size:.8em;margin-left:6px}'+
  '@media (max-aspect-ratio:1/1){.ftfsb{flex-direction:column}.ftfsp{width:auto;max-height:44vh;flex:none}}'+
  '@media (min-width:560px) and (max-height:500px) and (pointer:coarse){body.zvs .sbody .panel .qp{position:sticky;top:-4px;z-index:3;background:var(--bg);padding:2px 0}}';
  document.head.appendChild(s)})();
/* ---- 🃏 picture cards: you choose how many words and which levels and categories (one, several or all); each card shows a picture and a word,
   and you tap the thing (or the person doing it) in the picture. The cards move from picture to picture:
   each time the picture with most of the words still to come. ---- */
function ftFcT(){return ftLang()==='ru'?{
  t:'🃏 Карточки с картинками',s:'Ты выбираешь, сколько слов, какой уровень и какие темы. Появляется картинка и слово — найди и нажми его на картинке.',
  cat:'Темы',many:'можно несколько',all:'Все темы',lv:'Уровень',lvAll:'Все уровни',which:'Какие слова',mix:'Вперемешку',nw:'Новые',old:'Уже изучал',miss:'Ошибки',n:'Сколько слов',allw:'Все',show:'Показывать',word:'Слово',mean:'Значение',
  go:function(n){return 'Начать: '+n+' '+(n%10===1&&n%100!==11?'карточка':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'карточки':'карточек')+' →'},none:'Для этого выбора нет слов.',close:'Закрыть',
  stop:'Стоп',done:'Готово',right:'верно',again:'Ещё раз те же слова',onlyMiss:'Только ошибки',newR:'Новая подборка',back:'К картинкам',skipped:'Не нашлось на картинке:',of:'из'}:{
  t:'🃏 Bildkarten',s:'Du wählst, wie viele Wörter, welches Niveau und welche Kategorien. Dann kommt ein Bild und ein Wort: Tippe im Bild an, was gemeint ist.',
  cat:'Kategorien',many:'mehrere möglich',all:'Alle Kategorien',lv:'Niveau',lvAll:'Alle Niveaus',which:'Welche Wörter',mix:'Gemischt',nw:'Neue',old:'Schon gelernt',miss:'Fehler',n:'Wie viele Wörter',allw:'Alle',show:'Zeigen als',word:'Wort',mean:'Bedeutung',
  go:function(n){return 'Los: '+n+' Karte'+(n===1?'':'n')+' →'},none:'In dieser Auswahl gibt es keine solchen Wörter.',close:'Schließen',
  stop:'Stopp',done:'Fertig',right:'richtig',again:'Nochmal dieselben Wörter',onlyMiss:'Nur die Fehler',newR:'Neue Auswahl',back:'Zu den Bildern',skipped:'Nicht im Bild gefunden:',of:'von'}}
/* cats: the chosen categories, none = all. cat is the single choice of older versions: read once, and kept for a device that still has one */
function ftFcO(){if(!S.set.fc)S.set.fc={cat:'all',which:'mix',n:10,show:'word'};var o=S.set.fc;
  if(!Array.isArray(o.cats))o.cats=o.cat&&o.cat!=='all'?[o.cat]:[];
  o.cats=o.cats.filter(function(k){return CATN[k]&&k!=='extra'});
  /* lvls: the chosen levels 1 … 7 (7 = 7–9), the ones lvl() gives everywhere else; none = all */
  o.lvls=(Array.isArray(o.lvls)?o.lvls:[]).filter(function(l){return l>=1&&l<=7});return o}
function ftFcLvl(l){var o=ftFcO(),i=o.lvls.indexOf(l);if(!l)o.lvls=[];else if(i<0)o.lvls.push(l);else o.lvls.splice(i,1);o.lvls.sort()}
/* the chosen levels in short: HSK 1–3, 5 */
function ftFcLvlT(){var L=ftFcO().lvls,out=[],i=0,j;while(i<L.length){j=i;while(L[j+1]===L[j]+1)j++;var a=L[i],b=L[j]===7?9:L[j];out.push(a===b?a:a+'–'+b);i=j+1}
  return out.length?lvlName(1).replace(/1$/,'')+out.join(', '):''}
function ftFcCat(k){var o=ftFcO(),i=o.cats.indexOf(k);if(k==='all')o.cats=[];else if(i<0)o.cats.push(k);else o.cats.splice(i,1);
  o.cat=o.cats.length===1?o.cats[0]:'all'}
/* for the bar above the cards: the levels, then all names, or the first one and how many more */
function ftFcSelT(full){var l=ftFcLvlT(),c=ftFcCatT(full);return !l?c:ftFcO().cats.length?l+' · '+c:l}
function ftFcCatT(full){var o=ftFcO(),L=Object.keys(CATN).filter(function(k){return o.cats.indexOf(k)>=0}).map(function(k){return CATN[k]});
  return !L.length?ftFcT().all:full||L.length===1?L.join(' · '):L[0]+' +'+(L.length-1)}
/* words you can tap: in a picture, not a colour, a place or a sentence */
var FTFCX=null;
function ftFcSkip(){if(FTFCX)return FTFCX;FTFCX={};[typeof COLORKEYS!=='undefined'?COLORKEYS:[],typeof EXTKEYS!=='undefined'?EXTKEYS:[]].forEach(function(L){L.forEach(function(k){FTFCX[k]=1})});
  SCENES.forEach(function(sc){if(sc.place)FTFCX[sc.place]=1});return FTFCX}
function ftFcPool(cats,which,lvls){var X=ftFcSkip(),I=ftFcIndex().by;return WLIST.filter(function(w){var h=w.h;if(!I[h]||X[h]||isSent(h))return false;
    if(cats.length&&!cats.some(function(c){return w.c.indexOf(c)>=0}))return false;if(lvls&&lvls.length&&lvls.indexOf(Math.min(lvl(h),7))<0)return false;var st=status(h);
    if(which==='new'&&st!=='new')return false;if(which==='old'&&st==='new')return false;if(which==='miss'&&!S.miss[h])return false;return true}).map(function(w){return w.h})}
/* mistakes first, then words that are due, then new words (easier levels first), then the rest; several categories or levels take turns */
function ftFcPick(pool,n){var sc=function(h){var c=S.cards[h];return (S.miss[h]?0:(c&&!c.q&&isDue(h))?1:status(h)==='new'?2+lvl(h)/10:3.2)+Math.random()*.6};
  var o=ftFcO(),C=o.cats,V=o.lvls,L=pool.map(function(h){return [sc(h),h]}).sort(function(a,b){return a[0]-b[0]});
  if((C.length>1||V.length>1)&&L.length>n){
    /* several categories or levels: after the mistakes and the due words (below 2) the next word always comes from the category and level with the fewest so far */
    var out=[],cn={},vn={},of={},i=0;C.forEach(function(c){cn[c]=0});V.forEach(function(v){vn[v]=0});
    if(C.length>1)WLIST.forEach(function(w){of[w.h]=w.c.filter(function(c){return cn[c]!=null})});
    L=L.map(function(x){return {s:x[0],h:x[1],c:of[x[1]]||[],v:V.length>1?Math.min(lvl(x[1]),7):0}});
    var take=function(x){x.used=1;out.push([x.s,x.h]);x.c.forEach(function(c){cn[c]++});if(x.v)vn[x.v]++},
      cost=function(x){var m=x.c.length?1e9:0;x.c.forEach(function(c){if(cn[c]<m)m=cn[c]});return m+(x.v?vn[x.v]:0)};
    while(i<L.length&&L[i].s<2&&out.length<n)take(L[i++]);
    while(out.length<n){var best=null,bv=1e9;for(var k=i;k<L.length;k++){if(L[k].used)continue;var v=cost(L[k]);if(v<bv){bv=v;best=L[k]}}if(!best)break;take(best)}
    L=out}
  return shuffle(L.slice(0,n).map(function(x){return x[1]}))}
function ftFcSetup(){var T=ftFcT(),o=ftFcO(),old=document.getElementById('ftfcs');if(old)old.remove();
  var b=document.createElement('div');b.className='sheetb';b.id='ftfcs';document.body.appendChild(b);
  function chip(k,v,lab,on){return '<button type="button" class="chip" data-'+k+'="'+esc(v)+'" aria-pressed="'+on+'">'+lab+'</button>'}
  function draw(){var pool=ftFcPool(o.cats,o.which,o.lvls),cnt=function(c){return ftFcPool(c,o.which,o.lvls).length},cntL=function(l){return ftFcPool(o.cats,o.which,l).length};
    var cats=Object.keys(CATN).filter(function(k){return k!=='extra'}).map(function(k){return [k,cnt([k])]}).filter(function(x){return x[1]>0||o.cats.indexOf(x[0])>=0});
    var n=Math.min(o.n==='all'?pool.length:o.n,pool.length);
    b.innerHTML='<div class="sheet ftfc" role="dialog" aria-modal="true"><h3 style="margin:0 0 4px">'+T.t+'</h3><p class="muted" style="margin:0 0 10px">'+T.s+'</p>'+
      '<h4>'+T.lv+' <small>'+T.many+'</small></h4><div class="chips">'+chip('l',0,T.lvAll+' <small>'+cntL([])+'</small>',!o.lvls.length)+[1,2,3,4,5,6,7].map(function(l){return chip('l',l,lvlName(l)+' <small>'+cntL([l])+'</small>',o.lvls.indexOf(l)>=0)}).join('')+'</div>'+
      '<h4>'+T.cat+' <small>'+T.many+'</small></h4><div class="chips">'+chip('c','all',T.all+' <small>'+cnt([])+'</small>',!o.cats.length)+cats.map(function(x){return chip('c',x[0],esc(CATN[x[0]])+' <small>'+x[1]+'</small>',o.cats.indexOf(x[0])>=0)}).join('')+'</div>'+
      '<h4>'+T.which+'</h4><div class="chips">'+[['mix',T.mix],['new',T.nw],['old',T.old],['miss',T.miss]].map(function(x){return chip('w',x[0],x[1],o.which===x[0])}).join('')+'</div>'+
      '<h4>'+T.n+'</h4><div class="chips">'+[5,10,20,30,50].map(function(x){return chip('n',x,x,o.n===x)}).join('')+chip('n','all',T.allw+' <small>'+pool.length+'</small>',o.n==='all')+
        '<input id="ftfcn" type="number" min="1" max="'+Math.max(1,pool.length)+'" value="'+(o.n==='all'?pool.length:o.n)+'" aria-label="'+T.n+'" style="width:5.5em;font-size:1rem;padding:6px 8px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)"></div>'+
      '<h4>'+T.show+'</h4><div class="chips">'+chip('s','word',T.word,o.show!=='mean')+chip('s','mean',T.mean,o.show==='mean')+'</div>'+
      (pool.length?'':'<p class="fb bad">'+T.none+'</p>')+
      '<div class="row ftgo"><button type="button" class="pri" id="ftfcgo"'+(n?'':' disabled')+'>'+T.go(n)+'</button><button type="button" class="ghost" id="ftfcx">'+T.close+'</button></div></div>'}
  /* after a tap the list stays where it was, and the keyboard stays on the same button */
  function redraw(t){var sh=b.querySelector('.sheet'),y=sh?sh.scrollTop:0,y2=b.scrollTop,k=['l','c','w','n','s'].filter(function(k){return t&&t.dataset[k]!=null})[0],v=k&&t.dataset[k];
    draw();sh=b.querySelector('.sheet');sh.scrollTop=y;b.scrollTop=y2;
    if(k)[].some.call(b.querySelectorAll('[data-'+k+']'),function(x){if(x.dataset[k]===v){x.focus({preventScroll:true});return true}})}
  draw();
  b.addEventListener('click',function(e){var t=e.target.closest('button');if(e.target===b||(t&&t.id==='ftfcx')){b.remove();return}if(!t)return;
    if(t.dataset.l!=null)ftFcLvl(+t.dataset.l);else if(t.dataset.c!=null)ftFcCat(t.dataset.c);else if(t.dataset.w!=null)o.which=t.dataset.w;else if(t.dataset.n!=null)o.n=t.dataset.n==='all'?'all':+t.dataset.n;else if(t.dataset.s!=null)o.show=t.dataset.s;
    else if(t.id==='ftfcgo'){var pool=ftFcPool(o.cats,o.which,o.lvls),n=Math.min(o.n==='all'?pool.length:o.n,pool.length);if(!n)return;b.remove();save();ftFcStart(ftFcPick(pool,n));return}
    else return;save();redraw(t)});
  b.addEventListener('change',function(e){if(e.target.id!=='ftfcn')return;var v=Math.max(1,Math.round(+e.target.value||1));o.n=v;save();redraw()});
  b.addEventListener('keydown',function(e){if(e.key==='Escape')b.remove()})}
var FTFC=null;
function ftFcStart(words){FTFC={all:words.slice(),rem:words.slice(),log:[],skip:[],bad:{},show:ftFcO().show,last:null};ftFcNext()}
/* the tappable things in a picture for the words still to come (rem: word -> 1; null = every word) */
function ftFcItems(inst,rem,M){var n={},items=[],got={},want=function(h){return h&&(!rem||rem[h])&&!got[h]};
  inst.els.forEach(function(e){if(e.t==='person'){if(e.role)n['r'+e.role]=(n['r'+e.role]||0)+1;if(e.actW)n['a'+e.actW]=(n['a'+e.actW]||0)+1}});
  inst.els.forEach(function(e){if(!e.box)return;
    if(e.t==='sp'&&e.word&&want(e.word)&&e.uniq&&!e.nohs&&!isSent(e.word)&&WORDS[e.word]){items.push({type:'find',e:e,m:M});got[e.word]=1;return}
    if(e.t==='person')[[e.anon?'':e.role,'r'],[e.actW,'a']].forEach(function(x){var h=x[0];if(want(h)&&WORDS[h]&&n[x[1]+h]===1){var o=Object.create(e);o.word=h;items.push({type:'find',e:o,m:M});got[h]=1}})});
  return items}
/* every picture the cards can use: each photo of a place and each fixed variant of a drawn picture, with the words you can tap in it */
var FTFCI=null;
function ftFcMake(key,seed){var p=key.split('|'),sc=sceneById(p[0]),inst;if(!sc)return null;
  if(p[1]==='f'){inst=ftMake(sc,+p[2],seed);if(typeof pxFix==='function')pxFix(inst);if(typeof vAmb==='function')vAmb(inst);return inst}
  if(p[1]==='z'){var L=fzList(sc);if(!L||!L[+p[2]])return null;inst=fzMake(sc,L[+p[2]]);inst.seed=seed;return inst}
  return generate(sc,seed,[])}
function ftFcIndex(){var band=typeof wBand==='function'?wBand():0;if(FTFCI&&FTFCI.band===band)return FTFCI;var by={},keys={};
  SCENES.forEach(function(sc){var K=[];
    if(sc.ft&&sc.ft.length)sc.ft.forEach(function(x,i){K.push(sc.id+'|f|'+i)});
    else{var L=typeof fzList==='function'&&FZON?fzList(sc):null;if(L)L.forEach(function(x,j){K.push(sc.id+'|z|'+j)})}
    K.forEach(function(k){var inst=null;try{inst=ftFcMake(k,1)}catch(e){}if(!inst)return;var ws=ftFcItems(inst,null,false).map(function(it){return it.e.word});
      if(!ws.length)return;keys[k]=ws;ws.forEach(function(h){(by[h]=by[h]||[]).push(k)})})});
  FTFCI={band:band,by:by,keys:keys};return FTFCI}
function ftFcHead(stop,k){var F=FTFC,T=ftFcT(),d=F.log.length,tot=F.all.length-F.skip.length;
  return '<div class="todaybar"><b>'+T.t+'</b><span>'+(k?(k>1?(d+1)+'–'+(d+k):(d+1))+' / '+tot:d+' / '+tot)+'</span><span class="muted" title="'+esc(ftFcSelT(1))+'">'+esc(ftFcSelT())+'</span>'+'<button class="ghost" id="tstop">'+(stop?T.stop:'✕')+'</button></div>'}
function ftFcNext(){var F=FTFC;if(!F)return;var I=ftFcIndex();
  for(var guard=0;guard<40;guard++){
    if(!F.rem.length)return ftFcDone();
    var rem={};F.rem.forEach(function(h){rem[h]=1});
    /* the picture with most of the words still to come (not the one just shown, if there is another) */
    var score={};F.rem.forEach(function(h){(I.by[h]||[]).forEach(function(k){if(!F.bad[h+'|'+k])score[k]=(score[k]||0)+1})});
    var best=null,bn=0;shuffle(Object.keys(score)).forEach(function(k){var v=score[k]-(k===F.last?.5:0);if(v>bn){bn=v;best=k}});
    if(!best){F.skip=F.skip.concat(F.rem);F.rem=[];return ftFcDone()}
    var inst=null;try{inst=ftFcMake(best,newSeed())}catch(e){inst=null}
    var items=inst?ftFcItems(inst,rem,F.show==='mean'):[],got={};items.forEach(function(it){got[it.e.word]=1});
    F.rem.forEach(function(h){if(got[h]||(I.by[h]||[]).indexOf(best)<0)return;F.bad[h+'|'+best]=1;
      if(!(I.by[h]||[]).some(function(k){return !F.bad[h+'|'+k]}))F.skip.push(h)});
    F.rem=F.rem.filter(function(h){return !got[h]&&F.skip.indexOf(h)<0});
    if(!items.length)continue;
    F.last=best;var tg={};Object.keys(got).forEach(function(h){tg[h]=1});
    CUR={view:'scene',mode:'quiz',targets:tg,inst:inst};go('scenes');
    var v=$('#v-scenes');v.innerHTML=ftFcHead(1,items.length)+'<div class="sbody"><div id="picHost"></div><div id="panel" class="panel"></div></div>';
    var st=$('#tstop',v);if(st)st.onclick=function(){ftFcDone()};
    quiz(shuffle(items),function(log){if(FTFC!==F)return;F.log=F.log.concat(log||[]);ftFcNext()},{quick:1,head:'',allow:function(h){return !!tg[h]}});
    return}
  F.skip=F.skip.concat(F.rem);F.rem=[];ftFcDone()}
function ftFcDone(){var F=FTFC;if(!F)return;var T=ftFcT(),v=$('#v-scenes');
  /* a round stopped halfway: what was answered so far counts */
  var ok=F.log.filter(function(x){return x.ok}).length,wrong=F.log.filter(function(x){return !x.ok}).map(function(x){return x.h});
  if(!CUR||CUR.view!=='scene')CUR={view:'scene',mode:'cards',targets:{},inst:null};go('scenes');
  v.innerHTML=ftFcHead(0)+'<div class="panel done"><h3>'+(F.log.length&&ok===F.log.length&&ftLang()==='zh'?'完美！ ':'')+T.done+': '+ok+' '+T.of+' '+F.log.length+' '+T.right+'</h3><ul class="rev">'+
    F.log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' '+wordChip(x.h)+' <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+
    (F.skip.length?'<p class="muted">'+T.skipped+' '+F.skip.map(function(h){return '<span class="hz">'+esc(h)+'</span>'}).join(' ')+'</p>':'')+
    '<div class="row" style="flex-wrap:wrap"><button class="pri" id="fcagain">'+T.again+'</button>'+(wrong.length?'<button class="ghost" id="fcmiss">'+T.onlyMiss+' ('+wrong.length+')</button>':'')+
    '<button class="ghost" id="fcnew">'+T.newR+'</button><button class="ghost" id="fcback">'+T.back+'</button></div></div>';
  var all=F.all.filter(function(h){return F.skip.indexOf(h)<0});FTFC=null;
  var cl=$('#tstop',v);if(cl){cl.title=T.back;cl.onclick=function(){CUR=null;go('scenes')}}
  $('#fcagain').onclick=function(){ftFcStart(shuffle(all.length?all:F.all))};
  var m=$('#fcmiss');if(m)m.onclick=function(){ftFcStart(shuffle(wrong.filter(function(h,i){return wrong.indexOf(h)===i})))};
  $('#fcnew').onclick=function(){CUR=null;go('scenes');ftFcSetup()};
  $('#fcback').onclick=function(){CUR=null;go('scenes')}}
/* the button on the picture list, under the goal bar and the task switches */
function ftFcBtn(){var T=ftFcT();return '<button type="button" class="gcard" id="ftfcb"><span class="gci" aria-hidden="true">🃏</span><span><b>'+T.t+'</b><small>'+T.s+'</small></span><span class="gcp" aria-hidden="true">▶</span></button>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#ftfcb');if(b){e.preventDefault();ftFcSetup()}});
(function(){var s=document.createElement('style');s.textContent='.ftfc h4{margin:12px 0 6px;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.ftfc h4 small{font-weight:400;letter-spacing:0;text-transform:none;margin-left:4px}.ftfc .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ftfc .chip small{color:var(--muted);margin-left:2px}.ftfc .chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on)}.ftfc .chip[aria-pressed=true] small{color:inherit;opacity:.8}.ftfc .pri[disabled]{opacity:.5}.sheetb .sheet.ftfc{padding-bottom:0!important}.ftfc .ftgo{position:sticky;bottom:0;margin-top:8px;padding:10px 0 calc(14px + env(safe-area-inset-bottom,0px));background:var(--sheet)}';document.head.appendChild(s)})();
