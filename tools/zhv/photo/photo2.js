/* ===== 看图: real pictures, part 2 (put in last, after the fixed generated pictures) =====
   generate() for a place with real pictures: choose a picture (the one that shows most of the words being reviewed; "Neues
   Bild" goes through all pictures of the place before repeating; the same number gives the same picture again), then hand
   out its things and people with their boxes. Nothing is drawn but the picture itself. */
var ftLast={},ftWordsC={};
function ftCol(h){if(!h)return null;var k;for(k in COLORS)if(COLORS[k]===h)return k;for(k in EXTCOL)if(EXTCOL[k]===h)return k;return null}
function ftMake(scene,i,seed){var ph=scene.ft[i],els=[],rnd=rng((seed>>>0)+i*7919+1);
  ph.t.forEach(function(t){var b=t.b.slice(),w=SP[t.k].w;if(!w)return;var cw=t.n>1?null:ftCol(t.hex);
    els.push({t:'sp',key:t.k,x:b[0]+b[2]/2,y:b[1]+b[3],sc:1,n:t.n,f:0,z:b[1]+b[3],hex:t.hex,cw:cw&&WORDS[cw]?cw:null,word:w,box:b,nohs:t.x?1:undefined,fixed:1,ftk:t,ftq:SP[t.k].q||typeof pxNoun==='function'&&!pxNoun(w)?1:undefined})});
  ph.t.forEach(function(t,n){if(!t.rk)return;var e=els.filter(function(x){return x.ftk===t})[0];if(!e)return;var ref=t.ro>=0?els.filter(function(x){return x.ftk===ph.t[t.ro]})[0]:null;
    if(t.ro>=0&&!ref)return;if(!REL[t.rk])return;e.rel=REL[t.rk](ref?ref.word:'');e.relOn=ref?ref.word:'';e.relKind=t.rk});
  var used={};
  ph.p.forEach(function(p){var role=p.sp.roles[0];if(!role||!WORDS[role]||used[role])return;used[role]=1;var act=p.act||'等',A=ACTS[act],lk=look(role,rnd),b=p.b.slice();
    lk.sc=1;if(p.top){lk.top=p.top;lk.coat=0;lk.apron=0}else lk.top='#d0cbc2';
    els.push({t:'person',x:b[0]+b[2]/2,y:b[1]+b[3],f:0,z:b[1]+b[3]+2,role:role,act:act,actW:p.act?(A.w||act):'',lk:lk,word:role,box:b,_vd:{},objW:(function(){var oe=p.ob>=0?els.filter(function(x){return x.ftk===ph.t[p.ob]})[0]:null;return oe?oe.word:''})()})});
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
function ftObjQ(e,c,panel,pic,U){var ow=e.objW,ds=uniqWords(c.inst.els.filter(function(x){return x.t==='sp'&&x.word&&WORDS[x.word]&&x.word!==ow&&!x.ftq&&!x.nohs}).map(function(x){return x.word}));
  if(ds.length<3)ds=uniqWords(ds.concat(shuffle(poolAll().filter(function(x){return x!==ow})).slice(0,3)));var os=shuffle(shuffle(ds).slice(0,3).concat([ow]));
  return {render:function(){panel.innerHTML=U.head('obj',wordChip(e.role,'tgt')+'在'+U.hz(e.actW)+'什么？','Schau auf die markierte Person: was genau?')+U.opts(os)+'<div id="fb" class="fb"></div>';pic.mark(e);if(S.set.speak)say(e.role+'在'+e.actW+'什么？');
    U.bindOpts(ow,function(ok){U.rec(e.actW,ok,1,'obj');var s=e.role+'在'+e.actW+ow+'。';say(s);U.fb(ok,U.hz(s)+' — '+esc(mean(e.actW))+' · '+esc(mean(ow)))})}}}

/* the goal: 3000 words. How many deck words have been learned (answered at least once) and how many are known (review interval of a week or more) */
function ftGoal(){var n=0,k=0,d=0,G=3000;WLIST.forEach(function(w){if(!w.deck)return;d++;var s=status(w.h);if(s!=='new')n++;if(s==='known'||s==='mastered')k++});
  return '<div class="goal" style="margin:10px 0 14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:5px"><b>'+'Ziel: 3000 Wörter'+'</b><small class="muted">'+n+' gelernt · '+k+' gekonnt · '+d+' im Deck'+'</small></div><span class="bar"><i style="width:'+Math.min(100,n/G*100)+'%"></i><i class="k" style="width:'+Math.min(100,k/G*100)+'%"></i></span></div>'}
