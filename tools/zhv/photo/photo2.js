/* ===== 看图: real pictures, part 2 (put in last, after the fixed generated pictures) =====
   generate() for a place with real pictures: choose a picture (the one that shows most of the words being reviewed; "Neues
   Bild" goes through all pictures of the place before repeating; the same number gives the same picture again), then hand
   out its things and people with their boxes. Nothing is drawn but the picture itself. */
var ftLast={},ftWordsC={};
function ftCol(h){if(!h)return null;var k;for(k in COLORS)if(COLORS[k]===h)return k;for(k in EXTCOL)if(EXTCOL[k]===h)return k;return null}
function ftMake(scene,i,seed){var ph=scene.ft[i],els=[],rnd=rng((seed>>>0)+i*7919+1);
  ph.t.forEach(function(t){var b=t.b.slice(),w=SP[t.k].w;if(!w)return;var cw=t.n>1?null:ftCol(t.hex);
    els.push({t:'sp',key:t.k,x:b[0]+b[2]/2,y:b[1]+b[3],sc:1,n:t.n,f:0,z:b[1]+b[3],hex:t.hex,cw:cw&&WORDS[cw]?cw:null,word:w,box:b,nohs:t.x?1:undefined,fixed:1,ftk:t,st:t.st&&FTST[t.st]?t.st:undefined,zw:t.zw,ftq:SP[t.k].q||typeof pxNoun==='function'&&!pxNoun(w)?1:undefined})});
  ph.t.forEach(function(t,n){if(!t.rk)return;var e=els.filter(function(x){return x.ftk===t})[0];if(!e)return;var ref=t.ro>=0?els.filter(function(x){return x.ftk===ph.t[t.ro]})[0]:null;
    if(t.ro>=0&&!ref)return;if(!REL[t.rk])return;e.rel=REL[t.rk](ref?ref.word:'');e.relOn=ref?ref.word:'';e.relKind=t.rk});
  var used={};
  ph.p.forEach(function(p){var role=p.sp.roles[0];if(!role||!WORDS[role]||used[role])return;used[role]=1;var act=p.act||'等',A=ACTS[act],lk=look(role,rnd),b=p.b.slice();
    lk.sc=1;if(p.top){lk.top=p.top;lk.coat=0;lk.apron=0}else lk.top='#d0cbc2';
    els.push({t:'person',x:b[0]+b[2]/2,y:b[1]+b[3],f:0,z:b[1]+b[3]+2,role:role,act:act,actW:p.act?(A.w||act):'',lk:lk,word:role,box:b,_vd:{},mood:ftMood(p.f),objW:(function(){var oe=p.ob>=0?els.filter(function(x){return x.ftk===ph.t[p.ob]})[0]:null;return oe?oe.word:''})()})});
  els.forEach(function(e){delete e.ftk});
  var c={};els.forEach(function(e){if(e.word&&!e.nohs)c[e.word]=(c[e.word]||0)+1});els.forEach(function(e){e.uniq=!!(e.word&&c[e.word]===1&&!e.nohs)});
  return {scene:scene,seed:seed,els:els,ftp:ph,ft:i}}
function ftWordsOf(scene,i){var k=scene.id+'|'+i;if(!ftWordsC[k]){var o={};ftMake(scene,i,1).els.forEach(function(e){if(e.nohs)return;[e.word,e.actW,e.cw].forEach(function(w){if(w)o[w]=1})});ftWordsC[k]=o}return ftWordsC[k]}
function ftPick(scene,seed,focus){var n=scene.ft.length,k=scene.id,st=ftLast[k];if(n===1)return 0;if(st&&st.s===seed&&st.i<n)return st.i;st=ftLast[k]=st||{recent:[]};var free=[],i,best=[],bn=-1;
  for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i);if(!free.length){st.recent=st.recent.slice(-1);for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i)}
  free.forEach(function(j){var c=0;if(focus&&focus.length){var w=ftWordsOf(scene,j);focus.forEach(function(f){if(w[f])c++})}if(c>bn){bn=c;best=[j]}else if(c===bn)best.push(j)});
  i=best[(seed>>>0)%best.length];st.recent.push(i);if(st.recent.length>=n)st.recent=st.recent.slice(-(n-1));st.i=i;st.s=seed;return i}
var generateFt=generate;
generate=function(scene,seed,focus){if(!scene.ft||!scene.ft.length)return generateFt(scene,seed,focus);
  var inst=ftMake(scene,ftPick(scene,seed,focus),seed);if(typeof pxFix==='function')pxFix(inst);if(typeof vAmb==='function')vAmb(inst);return inst};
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
/* keep all pictures for offline use: fetched one after another, the service worker stores them */
function ftAll(){var a=[];SCENES.forEach(function(sc){(sc.ft||[]).forEach(function(p){a.push(FTBASE+p.f+'.webp');a.push(FTBASE+'t/'+p.f+'.webp')})});return a}
function ftSave(btn){var a=ftAll(),n=0,bad=0,t=btn.textContent;btn.disabled=true;(function next(){if(n>=a.length){btn.disabled=false;btn.textContent=bad?('⚠ '+(a.length-bad)+' / '+a.length):'✓ '+t.replace(/^\S+\s/,'');try{localStorage.setItem('zhv-pic-saved',bad?'':String(a.length))}catch(e){}return}
  btn.textContent='⬇ '+Math.round(n/a.length*100)+' %';fetch(a[n++],{cache:'force-cache'}).then(function(r){if(!r.ok)bad++;return r.blob()}).catch(function(){bad++}).then(next)})()}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('#ftsave');if(b)ftSave(b)});
var drawScenesFt=drawScenes;drawScenes=function(){drawScenesFt.apply(this,arguments);var b=document.getElementById('ftsave'),n='';try{n=localStorage.getItem('zhv-pic-saved')}catch(e){}
  if(b&&n===String(ftAll().length))b.textContent='✓ '+b.textContent.replace(/^\S+\s/,'')};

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
function ftMood(f){if(!f||typeof WMOOD==='undefined')return undefined;var m=f;if(!WMOOD[m]&&typeof DEMAP!=='undefined'&&DEMAP[m])m=DEMAP[m];return WMOOD[m]&&WORDS[m]?m:undefined}
/* the state word that is graded (in the German and Russian drills the deck word has their name) */
function ftStW(st){var k=typeof DEMAP!=='undefined'&&DEMAP[st]?DEMAP[st]:st;return WORDS[k]?k:''}
/* four states to choose from: the right one, its opposite, others of the picture, others – never two of one near group */
function ftStOpts(st,inst){var S0=FTST[st],o=[st],g={};if(S0.g)g[S0.g]=1;
  function ok(x){var X=FTST[x];return X&&x!==st&&o.indexOf(x)<0&&ftStW(x)&&!(X.g&&g[X.g])}
  function add(x){if(o.length<4&&ok(x)){o.push(x);if(FTST[x].g)g[FTST[x].g]=1}}
  if(S0.a)add(S0.a);shuffle(uniqWords(inst.els.filter(function(x){return x.st}).map(function(x){return x.st}))).forEach(add);shuffle(Object.keys(FTST)).forEach(add);return shuffle(o)}
function ftStSent(n,st){var k=FTST[st]?FTST[st].k:'很';return n+(k==='很'?'很'+st:k==='了'?st+'了':'是'+st+'的')+'。'}
/* a tap answer: right if inside the box of e */
function ftTap(e,h,t,panel,pic,U,html){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e&&pic.add)pic.add(x,'badr');U.rec(h,ok,1,t);U.fb(ok,html)}}
function ftStQ(t,e,c,panel,pic,U){var st=e.st,n=e.word;
  if(t==='howis'){var os=ftStOpts(st,c.inst);return {render:function(){panel.innerHTML=U.head(t,wordChip(n,'tgt')+'怎么样？','Wie ist das markierte Ding?')+U.opts(os)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(n+'怎么样？');
    U.bindOpts(st,function(ok){U.rec(st,ok,1,t);var s=ftStSent(n,st);say(s);U.fb(ok,U.hz(s)+' — '+esc(mean(st)))})}}}
  if(t==='state'){var k=FTST[st].k,mw=(typeof MW!=='undefined'&&MW[e.key])||'个',wh='哪'+mw+n,p=k==='很'?wh+'很'+st+'？':k==='了'?wh+st+'了？':wh+'是'+st+'的？';
    return {render:function(){panel.innerHTML=U.head(t,U.hz(p),'Tippe es im Bild an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(p)},tap:ftTap(e,st,t,panel,pic,U,U.hz(ftStSent(n,st))+' — '+esc(mean(st)))}}
  var m=e.mood,p2='谁很'+m+'？';
  return {render:function(){panel.innerHTML=U.head(t,U.hz(p2),'Tippe die Person an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(p2)},tap:ftTap(e,m,t,panel,pic,U,U.hz(e.role+'很'+m+'。')+' — '+esc(mean(m)))}}
/* which questions a picture can give: things with a state (the one asked for by tapping must be the only one of its kind in that state)
   and people with a feeling no one else in the picture has */
function ftStPick(t,inst,used,A){
  if(t==='whomood'){var pm=inst.els.filter(function(e){return e.t==='person'&&e.mood&&WORDS[e.mood]&&e.box&&!used['m:'+e.mood]&&A(e.mood)&&inst.els.filter(function(x){return x.t==='person'&&x.mood===e.mood}).length===1});
    if(!pm.length)return null;var em=pm[Math.floor(Math.random()*pm.length)];used['m:'+em.mood]=1;return em}
  var sx=inst.els.filter(function(e){var w=e.st&&ftStW(e.st);return e.t==='sp'&&w&&e.box&&!e.nohs&&WORDS[e.word]&&!used['s:'+e.word+e.st]&&A(w)});
  if(t==='state')sx=sx.filter(function(e){return inst.els.filter(function(x){return x.t==='sp'&&x.word===e.word&&x.st===e.st}).length===1});
  if(!sx.length)return null;var es=sx[Math.floor(Math.random()*sx.length)];used['s:'+es.word+es.st]=1;return es}
/* true or false and sentence building with the states (Chinese) */
if(typeof statements==='function'&&typeof FTST!=='undefined'&&!(typeof DEMAP!=='undefined'&&Object.keys(DEMAP).length)){var statementsSt=statements;statements=function(inst){var T=statementsSt(inst);
  inst.els.forEach(function(e){if(e.t!=='sp'||!e.st||!WORDS[e.st]||!e.box||e.nohs)return;if(inst.els.filter(function(x){return x.t==='sp'&&x.word===e.word}).length>1)return;var a=FTST[e.st].a;
    T.push({s:ftStSent(e.word,e.st),ok:1,e:e,h:e.st,mark:1});if(a&&WORDS[a])T.push({s:ftStSent(e.word,a),ok:0,e:e,h:e.st,mark:1,fix:ftStSent(e.word,e.st)})});return T};
  var buildItemsSt=buildItems;buildItems=function(inst){var out=buildItemsSt(inst);
    inst.els.forEach(function(e){if(e.t!=='sp'||!e.st||!WORDS[e.st]||!e.uniq)return;var k=FTST[e.st].k;
      out.push({h:e.st,tiles:k==='很'?[e.word,'很',e.st]:k==='了'?[e.word,e.st,'了']:[e.word,'是',e.st,'的'],e:e,de:gl1([e.word,e.st]),src:'state',extra:k==='很'?['了','是']:['很','在']})});return out}}

/* the new questions go into the plan of a real picture (as 'obj' items carrying their own type, so the question code finds them) */
if(typeof TYPES!=='undefined'){TYPES.howis='Wie ist es?';TYPES.state='Welches ist es?';TYPES.whomood='Wer fühlt sich so?'}
function ftWrap(e,t){var w=Object.create(e);w._ftq=t;return w}
function ftStAdd(q,inst,n,allow){if(!inst.ftp)return q;var A=allow||function(){return true},used={},add=[];
  ['howis','whomood','state','howis','state'].forEach(function(t){var e=ftStPick(t,inst,used,A);if(e)add.push({type:'obj',e:ftWrap(e,t)})});
  add.forEach(function(it,k){q.splice(Math.min(q.length,1+k*2),0,it)});return q.slice(0,Math.max(n||10,1))}
if(typeof buildQuiz==='function'){var buildQuizSt=buildQuiz;buildQuiz=function(inst,targets,n,allow){return ftStAdd(buildQuizSt(inst,targets,n,allow),inst,n,allow)}}
