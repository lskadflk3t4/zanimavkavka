/* ===== 看图 · Dec 2026: the 59-second game =====
   Two kinds of task take turns: 1 a word (characters, pinyin, voice) – tap the thing;
   2 a phrase – where the thing is ("桌子上的东西") or a clue ("用它喝汤") – tap what fits.
   ⏱ off (S.set.gt=0): no clock, you play until you press Fertig; after a mistake the answer stays until you go on.
   Every thing that fits counts as right. Clues: tools/zhv/game_hints.txt → HINTS, built by tools/zhv/game.py. */
var HINTS=/*@@HINTS@@*/[];
DPTY.game='59-Sekunden-Spiel';
var GSEC=59,GROOMS=['kitchen','bedroom','bathroom','living','street','market','restaurant','park','farm','classroom','clothes','hospital','bank','office','station','airport','body'];
/* a general word also covers the special ones beside it in the picture */
var GALSO={'桌子':['餐桌','书桌','办公桌'],'床':['病床'],'树':['松树','苹果树'],'包':['书包','购物袋','行李箱'],'汽车':['出租车'],'钟':['闹钟'],'灯':['台灯'],'纸币':['人民币','美元','欧元'],'水果':['苹果','香蕉','橙子','葡萄','西瓜','草莓','柠檬','梨'],
 '锅':['平底锅'],'书':['词典'],'裤子':['牛仔裤','短裤'],'裙子':['连衣裙'],'杯子':['水','茶','咖啡','果汁'],'水':['杯子'],'植物':['花','树','松树','苹果树','草'],'椅子':['长椅','轮椅'],'商店':['超市'],'鸟':['鸭','鹅'],'橱柜':['衣柜'],'画':['照片'],'照片':['画'],'房子':['高楼'],'手':['手指'],'机票':['登机牌'],'登机牌':['机票'],'苹果树':['树'],'松树':['树']};
var GPY={'上':'shang','里':'li','下面':'xiàmian','旁边':'pángbiān','前面':'qiánmiàn','左边':'zuǒbian','右边':'yòubian','上面':'shàngmian','中间':'zhōngjiān','天上':'tiānshàng','的':'de','和':'hé','东西':'dōngxi','人':'rén','图片':'túpiàn','正在':'zhèngzài','“':'','”':''};
var GDE={'上':'auf','里':'in','下面':'unter','旁边':'neben','前面':'vor','左边':'links von','右边':'rechts von','上面':'über / auf','中间':'zwischen'};
function gPy(p){return p.map(function(t){return GPY[t]!=null?GPY[t]:tp(t)}).filter(Boolean).join(' ')}
function gIn(b,p,pad){pad=pad||0;return p.x>=b[0]-pad&&p.x<=b[0]+b[2]+pad&&p.y>=b[1]-pad&&p.y<=b[1]+b[3]+pad}
function gDist(b,p){var dx=Math.max(b[0]-p.x,0,p.x-b[0]-b[2]),dy=Math.max(b[1]-p.y,0,p.y-b[1]-b[3]);return Math.hypot(dx,dy)}
function gArea(e){return e.box[2]*e.box[3]}
function gSpots(inst){return inst.els.filter(function(e){return e.word&&!e.nohs&&e.box&&WORDS[e.word]})}
function gCard(e){return e.t==='sp'&&!!SP[e.key].card}
/* things that can be asked for by name */
function gNamed(inst){var sp=gSpots(inst),body=inst.scene.id==='body';
  return sp.filter(function(e){if(e.t!=='sp'||isSent(e.word))return false;var s=SP[e.key];if(s.zone&&!body)return false;if(e.box[2]>620||e.box[3]>460)return false;
    var also=GALSO[e.word]||[];return !sp.some(function(o){return o.word!==e.word&&also.indexOf(o.word)<0&&conf(o.word,e.word)})})}
function gByWord(inst,w){var A=[w].concat(GALSO[w]||[]);return gSpots(inst).filter(function(e){return e.t==='sp'&&A.indexOf(e.word)>=0})}
/* ---------- phrases ---------- */
/* what lies on, under, in or beside a thing: the generator's own facts plus what the eye sees */
function gAt(inst,ref,rel){var R=ref.box;return gSpots(inst).filter(function(e){if(e===ref||e.t!=='sp'||SP[e.key].zone)return false;
    if(e.relOn===ref.word&&e.relKind===rel)return true;var b=e.box,cx=b[0]+b[2]/2,bot=b[1]+b[3],over=cx>R[0]-6&&cx<R[0]+R[2]+6,inside=over&&b[1]>=R[1]-4&&bot<=R[1]+R[3]+4&&gArea(e)<gArea(ref)*.5;
    if(rel==='on')return (over&&b[1]<R[1]&&bot>=R[1]-12&&bot<=R[1]+R[3]*.45)||(inside&&e.relKind!=='under');
    if(rel==='in')return inside;
    if(rel==='under')return over&&b[1]>R[1]+R[3]*.4&&gArea(e)<gArea(ref)&&e.relKind!=='on'&&!e.fixed;
    if(rel==='next'){var gap=Math.max(R[0]-b[0]-b[2],b[0]-R[0]-R[2]),v=Math.min(bot,R[1]+R[3])-Math.max(b[1],R[1]);return gap>-30&&gap<130&&v>0}
    return false})}
/* is it clearly beside it: same height, close by? (the list of right answers is wider than what is asked) */
function gBeside(e,ref,side){var b=e.box,R=ref.box,gap=side==='左边'?R[0]-b[0]-b[2]:b[0]-R[0]-R[2],v=(Math.min(b[1]+b[3],R[1]+R[3])-Math.max(b[1],R[1]))/Math.min(b[3],R[3]);return gap>-6&&gap<230&&v>.5&&Math.abs(b[1]+b[3]-R[1]-R[3])<130}
function gPpl(inst,e){return e.t==='person'||inst.scene.id==='familytree'}
function gSide(inst,ref,side,ppl){var R=ref.box;return gSpots(inst).filter(function(e){if(e===ref||gPpl(inst,e)!==ppl||(e.t==='sp'&&SP[e.key].zone))return false;var b=e.box;
    if(side==='左边'||side==='右边'){var gap=side==='左边'?R[0]-b[0]-b[2]:b[0]-R[0]-R[2],v=Math.min(b[1]+b[3],R[1]+R[3])-Math.max(b[1],R[1]);return gap>-20&&gap<380&&v>0}
    var h=Math.min(b[0]+b[2],R[0]+R[2])-Math.max(b[0],R[0]);if(h<=0)return false;
    return side==='上面'?b[1]+b[3]/2<R[1]:b[1]+b[3]/2>R[1]+R[3]})}
function gPhrases(inst){var out=[],sp=gSpots(inst),objs=sp.filter(function(e){return e.t==='sp'&&!SP[e.key].zone&&!SP[e.key].face}),refs=objs.filter(function(e){return e.uniq&&okEl(e)&&!gCard(e)});
  function add(o){if(o.ok.length)out.push(o)}
  var has={};sp.forEach(function(e){has[e.word]=1});
  /* clues */
  HINTS.forEach(function(h){var ok=sp.filter(function(e){return e.t==='sp'&&h[0].indexOf(e.word)>=0});if(ok.length&&ok.length<=5&&(!gCard(ok[0])))add({k:'hint',t:h[1],p:h[2],de:h[3],ok:ok,refs:[]})});
  sp.filter(function(e){return e.t==='person'&&WORDS[e.actW]}).forEach(function(e,i,L){var ok=L.filter(function(x){return x.actW===e.actW||conf(x.actW,e.actW)});if(ok[0]!==e)return;
    var P=['正在',e.actW,'的','人'];add({k:'act',t:P.join(''),p:gPy(P),de:'die Person, die gerade „'+m1(e.actW)+'“',ok:ok,refs:[],w:e.actW})});
  /* places */
  objs.forEach(function(e){if(!e.relOn||!RELW[e.relKind]||!WORDS[e.relOn])return;var ref=refs.filter(function(r){return r.word===e.relOn})[0]||objs.filter(function(r){return r.word===e.relOn&&r.uniq})[0];if(!ref)return;
    var ok=gAt(inst,ref,e.relKind);if(ok.indexOf(e)<0)ok.push(e);var w=RELW[e.relKind];if(ok.length>4)return;
    var P=[e.relOn,w,'的','东西'];add({k:'loc',t:P.join(''),p:gPy(P),de:'das, was '+GDE[w]+' „'+m1(e.relOn)+'“ ist',f:1,ok:ok,refs:[ref]});
    if(e.cw&&WORDS[e.cw]&&ok.length>1){var same=ok.filter(function(x){return x.cw===e.cw||x.cw==null});if(same.length<ok.length&&same.filter(function(x){return x.cw==null}).length===0){var Q=[e.relOn,w,e.cw,'的','东西'];add({k:'loc',t:Q.join(''),p:gPy(Q),de:'das Ding in „'+m1(e.cw)+'“ '+GDE[w]+' „'+m1(e.relOn)+'“',f:1,ok:same,refs:[ref]})}}});
  var sky=objs.filter(function(e){return e.relKind==='sky'});if(sky.length&&sky.length<4){var all=objs.filter(function(e){return e.relKind==='sky'||/太阳|月亮|云|飞机|鸟|风筝/.test(e.word)&&e.box[1]+e.box[3]<330});add({k:'loc',t:'天上的东西',p:'tiānshàng de dōngxi',de:'das, was am Himmel ist',f:1,ok:all,refs:[]})}
  var fam=inst.scene.id==='familytree';
  refs.forEach(function(r){(fam?['左边','右边','上面','下面']:['左边','右边']).forEach(function(s){[false,true].forEach(function(ppl){if(fam&&!ppl)return;var ok=gSide(inst,r,s,ppl);if(!ok.length||ok.length>4||(!fam&&!ok.some(function(e){return gBeside(e,r,s)})))return;
    var P=[r.word,s,'的',ppl?'人':'东西'];add({k:'loc',t:P.join(''),p:gPy(P),de:(ppl?'die Person ':'das, was ')+GDE[s].split(' /')[0]+' „'+m1(r.word)+'“'+(ppl?'':' ist'),ok:ok,best:fam?null:ok.filter(function(e){return gBeside(e,r,s)}),refs:[r]})})})});
  middles(inst).forEach(function(m){if(m.a.t==='person'||m.b.t==='person'||gCard(m.x)||SP[m.a.key].zone||fam)return;var ab=m.a.box,bb=m.b.box;if(bb[0]-ab[0]-ab[2]>430||Math.abs(ab[1]+ab[3]-bb[1]-bb[3])>110||Math.abs(m.x.box[1]+m.x.box[3]-Math.max(ab[1]+ab[3],bb[1]+bb[3]))>150)return;var a=nameOf(m.a),b=nameOf(m.b),L=m.a.box[0]+m.a.box[2],Rr=m.b.box[0],ppl=m.x.t==='person';
    var ok=sp.filter(function(e){var c=e.box[0]+e.box[2]/2;return e!==m.a&&e!==m.b&&(e.t==='person')===ppl&&c>L&&c<Rr&&Math.min(e.box[1]+e.box[3],Math.max(m.a.box[1]+m.a.box[3],m.b.box[1]+m.b.box[3]))>Math.max(e.box[1],Math.min(m.a.box[1],m.b.box[1]))});if(ok.indexOf(m.x)<0)ok.push(m.x);if(ok.length>3)return;
    var P=[a,'和',b,'中间','的',ppl?'人':'东西'];add({k:'loc',t:P.join(''),p:gPy(P),de:(ppl?'die Person':'das')+' zwischen „'+m1(a)+'“ und „'+m1(b)+'“',ok:ok,best:[m.x],refs:[m.a,m.b]})});
  /* picture cards: the card beside a card */
  var cards=sp.filter(function(e){return e.t==='sp'&&(gCard(e)||SP[e.key].face)});cards.forEach(function(r){if(isSent(r.word))return;[['左边',-1,0],['右边',1,0],['上面',0,-1],['下面',0,1]].forEach(function(d){
    var ok=cards.filter(function(e){var dx=e.box[0]-r.box[0],dy=e.box[1]-r.box[1];return d[1]?dx*d[1]>60&&dx*d[1]<360&&Math.abs(dy)<60:dy*d[2]>60&&Math.abs(dx)<60});if(ok.length!==1)return;
    var f=SP[r.key].face,P=['“',r.word,'”',d[0],'的',f?'人':'图片'];add({k:'loc',t:P.join(''),p:gPy(P),de:(f?'die Person ':'das Bild ')+GDE[d[0]].split(' ')[0]+' „'+m1(r.word)+'“',ok:ok,refs:[r],card:1})})});
  return out}
/* ---------- which word next: due and mistakes first, then known, then new from the lowest level ---------- */
function gWeight(h){var c=S.cards[h];if(S.miss[h])return 5;if(c&&!c.q)return isDue(h)?4:3;var l=lvl(h)||7;return l<=2?2.4:l<=maxL()?1.8:.5}
function gPick(list,w){var s=0,a=list.map(function(x){var v=Math.max(.05,w(x));s+=v;return v}),r=Math.random()*s;for(var i=0;i<list.length;i++){r-=a[i];if(r<=0)return list[i]}return list[list.length-1]}
/* ---------- the game ---------- */
var GAME=null;
function gTimed(){return S.set.gt!==0}
function gTitle(){return gTimed()?'59-Sekunden-Spiel':'Spiel ohne Zeit'}
function gSetTime(on){S.set.gt=on?1:0;save()}
function gBest(id){return (S.game&&S.game.best&&S.game.best[id])||0}
function startGame(id){if(GAME)GAME.close();var one=id!=='all',app=$('#app'),sy=window.scrollY,ov=document.createElement('div');ov.className='gov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','59-Sekunden-Spiel');
  ov.innerHTML='<div class="ghud"><button type="button" class="gx" aria-label="Spiel beenden">✕</button><b class="gt" role="timer" aria-label="Sekunden übrig">'+GSEC+'</b><span class="gbar"><i></i></span><span class="gsc" aria-label="Punkte">✓ <b>0</b></span><span class="gco"></span><button type="button" class="gfin">Fertig</button><button type="button" class="gtm" aria-label="Auf Zeit spielen"><i>⏱</i></button><button type="button" class="gsnd" aria-label="Ton"></button></div>'+
    '<div class="gq" aria-live="polite"><div class="gqt"></div><div class="gqb"><button type="button" class="spk big grep" aria-label="Nochmal anhören">🔊</button><div class="gqm"><div class="hz gz"></div><div class="gp"></div></div><button type="button" class="gskip" title="Weiß ich nicht (Leertaste)">⏭<small>weiter</small></button></div></div>'+
    '<div class="gst"><svg class="pic gpic" preserveAspectRatio="xMidYMid meet" role="img"></svg><div class="gmsg"></div></div>';
  document.body.appendChild(ov);app.style.display='none';document.body.classList.add('noscroll','ggame');
  var svg=$('svg',ov),hl=null,lab=null,msg=$('.gmsg',ov),T=$('.gt',ov),inst=null,cam=null,q=null,k=0,left=GSEC*1000,last=0,state='count',lock=true,score=0,combo=0,maxCo=0,log=[],used={},inPic=0,scenes=[],timers=[],iv=0,recent=[],timed=true,wait=0;
  function later(f,ms){var t=setTimeout(f,ms);timers.push(t);return t}
  function snd(){return S.set.gs!==0}
  function paintSnd(){var b=$('.gsnd',ov);b.textContent=snd()?'🔊':'🔇';b.setAttribute('aria-pressed',String(snd()));$('.grep',ov).style.display=canSpeak()?'':'none'}
  function paintTime(){ov.classList.toggle('gfree',!timed);ov.setAttribute('aria-label',timed?'59-Sekunden-Spiel':'Spiel ohne Zeit');var b=$('.gtm',ov);b.setAttribute('aria-pressed',String(timed));b.title=timed?'Zeit läuft – antippen: ohne Zeit weiterspielen':'Ohne Zeit – antippen: neue Runde auf Zeit'}
  function paintScore(){$('.gsc b',ov).textContent=timed||!log.length?score:score+' / '+log.length}
  function paintSkip(){var b=$('.gskip',ov);b.classList.toggle('go',!!wait);b.innerHTML=(wait?'→':'⏭')+'<small>weiter</small>';b.title=wait?'Nächste Aufgabe (Leertaste)':'Weiß ich nicht (Leertaste)'}
  function goOn(){if(!wait||Date.now()-wait<350)return;wait=0;paintSkip();ask()}
  function speak(t,r){if(snd()&&canSpeak())sayAt(t,r||.95)}
  function nextScene(){if(one)return sceneById(id);if(!scenes.length)scenes=shuffle(GROOMS.slice());return sceneById(scenes.pop())}
  function newPic(){for(var i=0;i<8;i++){var sc=nextScene(),seed=newSeed(),foc=Object.keys(S.miss).concat(dueList()).slice(0,60);inst=generate(sc,seed,foc);inst._n=gNamed(inst);inst._p=gPhrases(inst);if(inst._n.length>=3&&(inst._p.length>=3||one))break}
    svg.setAttribute('aria-label',inst.scene.en);svg.innerHTML=renderScene(inst)+'<g class="lab"></g><g class="hl"></g>';lab=$('.lab',svg);hl=$('.hl',svg);used={};inPic=0;cam=null}
  /* the camera: on a narrow screen only the part of the picture with the answer is shown, so things stay big enough to tap */
  function fits(els){var v=frameW();var a=1e9,b=-1e9;els.forEach(function(e){a=Math.min(a,e.box[0]);b=Math.max(b,e.box[0]+e.box[2])});return b-a<=v-16}
  function frameW(){var vb=inst.scene.vb||[0,0,1200,760],st=$('.gst',ov),r=st.clientWidth/Math.max(1,st.clientHeight),w=Math.max(620,vb[3]*r);return w>vb[2]*.85?vb[2]:w}
  function aim(els){var vb=inst.scene.vb||[0,0,1200,760],w=frameW(),x=vb[0];
    if(w<vb[2]){var a=1e9,b=-1e9;els.forEach(function(e){a=Math.min(a,e.box[0]);b=Math.max(b,e.box[0]+e.box[2])});
      if(cam&&cam[2]===w&&cam[0]<=a-4&&cam[0]+w>=b+4&&Math.random()<.6)return;
      var lo=b+14-w,hi=a-14;x=lo<hi?lo+Math.random()*(hi-lo):(a+b)/2-w/2;x=Math.max(vb[0],Math.min(vb[0]+vb[2]-w,x))}
    var to=[x,vb[1],w,vb[3]],from=cam;cam=to;
    if(!from||from[2]!==w||matchMedia('(prefers-reduced-motion:reduce)').matches){svg.setAttribute('viewBox',to.join(' '));return}
    var t0=performance.now();(function step(t){if(cam!==to)return;var f=Math.min(1,(t-t0)/240);f=f*(2-f);if(f<0)f=0;svg.setAttribute('viewBox',[from[0]+(to[0]-from[0])*f,vb[1],w,vb[3]].join(' '));if(f<1)requestAnimationFrame(step)})(t0)}
  function ask(){if(state!=='run')return;if(inPic>=6)newPic();
    for(var tries=0;tries<6;tries++){q=k%2===0?askWord():askPhrase();if(q)break;newPic()}
    if(!q){q=askWord()||askPhrase();if(!q)return finish()}
    k++;inPic++;recent.push(q.t);if(recent.length>14)recent.shift();hl.innerHTML='';lab.innerHTML='';aim([q.main].concat(q.refs));
    $('.gqt',ov).textContent=q.kind==='word'?'词 Wort':q.k==='loc'?'哪儿？ Wo ist es?':'提示 Hinweis';ov.dataset.kind=q.kind;
    $('.gz',ov).textContent=q.t;$('.gp',ov).innerHTML=S.set.py||!canSpeak()?toneHTML(q.p):'';lock=false;speak(q.t,q.kind==='word'?.85:.95)}
  function askWord(){var L=inst._n.filter(function(e){return !used['w'+e.word]&&recent.indexOf(e.word)<0});if(!L.length)return null;var e=gPick(L,function(x){return gWeight(x.word)});used['w'+e.word]=1;
    return {kind:'word',t:e.word,p:W(e.word).p,de:mean(e.word),main:e,ok:gByWord(inst,e.word),refs:[],h:e.word}}
  function askPhrase(){var L=inst._p.filter(function(x){return !used[x.t]&&recent.indexOf(x.t)<0&&(x.best||x.ok).some(function(e){return fits([e].concat(x.refs))})});if(!L.length)return null;
    /* clues and places take turns too */
    var want=(k>>1)%2?'loc':'hint',M=L.filter(function(x){return (x.k==='loc')===(want==='loc')});if(!M.length)M=L;
    var x=gPick(M,function(o){return o.k==='loc'?(o.f?4:1):Math.max.apply(null,o.ok.map(function(e){return gWeight(e.word)}))/Math.sqrt(o.ok.length)});used[x.t]=1;
    var B=x.best||x.ok,c=B.filter(function(e){return fits([e].concat(x.refs))}),m=c.filter(function(e){return recent.indexOf(e.word)<0});
    return {kind:'phrase',k:x.k,t:x.t,p:x.p,de:x.de,main:pick(m.length?m:c,Math.random),ok:x.ok,refs:x.refs}}
  function mark(e,cls){var b=e.box;hl.insertAdjacentHTML('beforeend','<rect class="'+cls+'" x="'+(b[0]-6)+'" y="'+(b[1]-6)+'" width="'+(b[2]+12)+'" height="'+(b[3]+12)+'" rx="12"/>')}
  function tag(e,cls){var n=nameOf(e);if(!WORDS[n]||!cam)return;var b=e.box,w=Math.max(46,n.length*24+18),p=W(n).p;w=Math.max(w,p.length*10.5+22);var x=Math.max(cam[0]+w/2+4,Math.min(cam[0]+cam[2]-w/2-4,b[0]+b[2]/2)),y=Math.max(cam[1]+56,b[1]-8);
    lab.insertAdjacentHTML('beforeend','<g class="tag '+cls+'"><rect x="'+(x-w/2)+'" y="'+(y-52)+'" width="'+w+'" height="54" rx="18"/><text x="'+x+'" y="'+(y-29)+'">'+esc(n)+'</text><text class="tpy" x="'+x+'" y="'+(y-8)+'">'+esc(p)+'</text></g>')}
  /* which thing was meant: the one under the finger, otherwise the closest one */
  function hit(p,pad){var sp=gSpots(inst),A=q.ok.filter(function(e){return gIn(e.box,p)});if(A.length)return A[0];
    var under=sp.filter(function(e){return gIn(e.box,p)}).sort(function(a,b){return gArea(a)-gArea(b)})[0],near=q.ok.slice().sort(function(a,b){return gDist(a.box,p)-gDist(b.box,p)})[0];
    if(near&&gDist(near.box,p)<=pad&&(!under||gArea(under)>gArea(near)*1.4))return near;if(under)return under;
    var o=sp.slice().sort(function(a,b){return gDist(a.box,p)-gDist(b.box,p)})[0];return o&&gDist(o.box,p)<=pad?o:null}
  function answer(e){if(lock||state!=='run')return;lock=true;var ok=!!e&&q.ok.indexOf(e)>=0;
    log.push({t:q.t,p:q.p,de:q.de,kind:q.kind,ok:ok,skip:!e,a:ok?nameOf(e):nameOf(q.main),h:q.h});
    if(q.kind==='word'){dpGrade(q.h,ok,'game');if(!ok){introduce(q.h);S.miss[q.h]=(S.miss[q.h]||0)+1;save()}}
    if(ok){score++;combo++;maxCo=Math.max(maxCo,combo);mark(e,'good');tag(e,'ok')}
    else{combo=0;if(e){mark(e,'badr');tag(e,'');try{navigator.vibrate&&navigator.vibrate(40)}catch(x){}}if(cam&&(q.main.box[0]<cam[0]||q.main.box[0]+q.main.box[2]>cam[0]+cam[2]))aim([q.main]);mark(q.main,'ring');tag(q.main,'ok')}
    paintScore();var co=$('.gco',ov);co.textContent=combo>=3?'🔥'+combo:'';ov.classList.remove('gok','gbad');void ov.offsetWidth;ov.classList.add(ok?'gok':'gbad');
    if(timed||ok)later(ask,ok?(timed?380:650):1300);
    else{wait=Date.now();paintSkip();$('.gp',ov).innerHTML=toneHTML(q.p)+'<br>'+esc(q.de)}}
  svg.addEventListener('click',function(ev){if(wait&&state==='run'){goOn();return}if(lock||state!=='run')return;var m=svg.getScreenCTM();if(!m)return;var pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;var p=pt.matrixTransform(m.inverse()),e=hit(p,Math.max(14,22/m.a));if(e)answer(e)});
  $('.gskip',ov).addEventListener('click',function(){if(state!=='run')return;if(wait)goOn();else answer(null)});$('.grep',ov).addEventListener('click',function(){if(q&&canSpeak())sayAt(q.t,.8)});
  $('.gsnd',ov).addEventListener('click',function(){S.set.gs=snd()?0:1;save();paintSnd();if(!snd())hush()});$('.gx',ov).addEventListener('click',close);
  $('.gfin',ov).addEventListener('click',function(){if(state!=='run')return;if(log.length)finish();else close()});
  /* off in the middle of a round: the clock goes away and the round goes on; on: a new round with the full time */
  $('.gtm',ov).addEventListener('click',function(){gSetTime(!timed);if(!timed||state==='count'){begin();return}timed=false;paintTime();paintScore();ov.classList.remove('glow');if(state==='pause')$('#gres',ov).click()});
  function hush(){try{speechSynthesis.cancel()}catch(e){}}
  function clock(){var s=Math.max(0,Math.ceil(left/1000));if(T.textContent!==String(s))T.textContent=s;$('.gbar i',ov).style.width=(left/GSEC/10)+'%';ov.classList.toggle('glow',left<=10000&&state!=='over')}
  /* another app, another drill or the Today page in front: the clock must not run on unseen */
  function away(){if(document.hidden||!document.documentElement.clientWidth)return true;try{if(window.frameElement&&frameElement.hidden)return true;for(var w=window;;w=w.parent){if(w.__dpShell)return w.document.body.classList.contains('dp-today');if(w===w.parent)break}}catch(e){}return false}
  function tick(){var now=performance.now(),d=now-last;last=now;if(state!=='run'||!timed)return;if(away()||d>1500){pause();return}left-=d;clock();if(left<=0)finish()}
  function pause(){if(state!=='run')return;if(!timed){hush();return}state='pause';hush();msg.innerHTML='<div class="gbox"><h3>⏸ Pause</h3><p>Noch '+Math.ceil(left/1000)+' Sekunden.</p><button type="button" class="pri" id="gres">Weiterspielen</button></div>';msg.hidden=false;
    $('#gres',ov).addEventListener('click',function(){msg.hidden=true;msg.innerHTML='';state='run';last=performance.now();if(lock&&hl.innerHTML)ask();else if(q)speak(q.t)})}
  function begin(){timers.forEach(clearTimeout);timers=[];timed=gTimed();wait=0;paintTime();paintSkip();state='count';lock=true;left=GSEC*1000;score=0;combo=0;maxCo=0;k=0;log=[];recent=[];q=null;scenes=[];ov.classList.remove('gover','glow');paintScore();$('.gco',ov).textContent='';$('.gz',ov).textContent='';$('.gp',ov).textContent='';$('.gqt',ov).textContent='';clock();paintSnd();newPic();aim(inst._n.slice(0,1));
    if(!timed){msg.hidden=true;msg.innerHTML='';state='run';ask();return}
    msg.hidden=false;var n=3;speak('三，二，一！',1);(function c(){if(!n){msg.hidden=true;msg.innerHTML='';state='run';last=performance.now();ask();return}msg.innerHTML='<div class="gstartm"><div class="gcount">'+n+'</div><p>Tippe das Richtige im Bild an.</p>'+(canSpeak()?'':'<p class="muted">Auf diesem Gerät gibt es keine chinesische Stimme, deshalb läuft das Spiel ohne Ton.</p>')+'</div>';n--;later(c,700)})()}
  function finish(){state='over';lock=true;wait=0;left=0;clock();hush();timers.forEach(clearTimeout);timers=[];ov.classList.add('gover');ov.classList.remove('glow');
    S.game=S.game||{};S.game.best=S.game.best||{};var old=gBest(id),rec=timed&&score>old;if(rec)S.game.best[id]=score;S.game.n=(S.game.n||0)+1;save();upd();
    var bad=log.filter(function(x){return !x.ok}),ws=uniqWords(bad.filter(function(x){return x.h&&PICT[x.h]}).map(function(x){return x.h})),wl=log.filter(function(x){return x.kind==='word'}),pl=log.filter(function(x){return x.kind==='phrase'});
    function r(a){return a.filter(function(x){return x.ok}).length+' / '+a.length}
    msg.innerHTML='<div class="gbox gend"><h3>'+(!timed?'很好！ Runde beendet':rec&&old?'新纪录！ Neuer Rekord!':'时间到！ Zeit um!')+'</h3><div class="gbig">'+score+'</div><p>'+(timed?'richtig in '+GSEC+' Sekunden · Bestwert '+Math.max(score,old):'von '+log.length+' richtig · ohne Zeit')+'</p><p class="muted">Wörter '+r(wl)+' · Sätze '+r(pl)+(maxCo>2?' · längste Serie 🔥'+maxCo:'')+'</p>'+
      '<div class="row"><button type="button" class="pri" id="gagain">Nochmal spielen</button>'+(ws.length?'<button type="button" class="ghost" id="gprac">Fehler üben ('+ws.length+')</button>':'')+'<button type="button" class="ghost" id="gend">Fertig</button></div>'+
      (bad.length?'<h4>Das war schwierig</h4><ul class="grev">'+bad.map(function(x){return '<li>'+(canSpeak()?spkB(x.t):'')+'<div><span class="hz">'+esc(x.t)+'</span> <small>'+toneHTML(x.p)+'</small><br><small class="muted">'+esc(x.de)+(x.kind==='phrase'?' → <span class="hz">'+esc(x.a)+'</span> '+esc(WORDS[x.a]?W(x.a).p:''):'')+'</small></div></li>'}).join('')+'</ul>'+(wl.some(function(x){return !x.ok})?'<p class="muted">Die falschen Wörter stehen jetzt in deiner Fehlerliste. Dein Wiederholungsplan bleibt, wie er ist.</p>':''):(log.length?'<p>完美！ Alles richtig.</p>':''))+'</div>';
    msg.hidden=false;bindSpk(msg);$('#gagain',ov).addEventListener('click',begin);$('#gend',ov).addEventListener('click',close);var gp=$('#gprac',ov);if(gp)gp.addEventListener('click',function(){close();var tg={};ws.forEach(function(h){tg[h]=1});var sc=bestScene(tg);if(sc)openScene(sc.id,'quiz',tg,newSeed())});
    try{$('#gagain',ov).focus({preventScroll:true})}catch(e){}}
  function key(ev){if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();close()}else if(wait&&state==='run'&&ev.target.tagName!=='BUTTON'&&(ev.key===' '||ev.key==='ArrowRight'||ev.key==='Enter')){ev.preventDefault();goOn()}else if((ev.key===' '||ev.key==='ArrowRight')&&state==='run'&&ev.target.tagName!=='BUTTON'){ev.preventDefault();answer(null)}}
  function vis(){if(document.hidden)pause()}
  function resize(){if(state==='run'&&q){cam=null;aim([q.main].concat(q.refs))}else if(inst){cam=null;aim(inst._n.slice(0,1))}}
  function shell(on){try{for(var w=window;;w=w.parent){if(w.__dpShell){w.postMessage({dp:'overlay',fid:window.__dpFID||'zhv',on:on},'*');break}if(w===w.parent)break}}catch(e){}}
  function close(){if(!GAME)return;GAME=null;window.__dpOvClose=null;shell(false);state='over';timers.forEach(clearTimeout);clearInterval(iv);hush();removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',vis);removeEventListener('resize',resize);ov.remove();app.style.display='';document.body.classList.remove('noscroll','ggame');window.scrollTo(0,sy);if(!CUR)drawScenes()}
  addEventListener('keydown',key,true);document.addEventListener('visibilitychange',vis);addEventListener('resize',resize);iv=setInterval(tick,100);
  GAME={close:close,get q(){return q},get state(){return state},get inst(){return inst},get left(){return left},set left(v){left=v},get score(){return score},get timed(){return timed},get waiting(){return !!wait},svg:svg,ask:ask,log:function(){return log}};window.__dpOvClose=close;shell(true);begin()}
/* ---------- where it starts: a card above the pictures, a button on every picture ---------- */
var drawScenes1=drawScenes;drawScenes=function(){drawScenes1();drawGameCard()};
function drawGameCard(){var v=$('#v-scenes');if(!v||(CUR&&CUR.view==='scene')||$('.gcard',v))return;var g=$('.phgr',v)||$('.grid',v);if(!g)return;var b=gBest('all');
  g.insertAdjacentHTML('beforebegin','<button type="button" class="gcard" id="gstart"><span class="gci" aria-hidden="true">⏱</span><span><b>'+(gTimed()?'59 秒 · Das 59-Sekunden-Spiel':'不限时 · Spiel ohne Zeit')+'</b><small>Abwechselnd ein Wort (mit Ton) und ein Satz mit Ort oder Hinweis: Tippe das Richtige im Bild an.'+(!gTimed()?' Du hast so viel Zeit, wie du willst.':b?' Bestwert: '+b:'')+'</small></span><span class="gcp" aria-hidden="true">▶</span></button>');$('#gstart',v).insertAdjacentHTML('afterend','<button type="button" class="gtime" id="gtog" role="switch" aria-checked="'+gTimed()+'"><span>⏱ Auf Zeit spielen <small>'+(gTimed()?'an · 59 Sekunden':'aus · ohne Countdown')+'</small></span><i></i></button>');
  $('#gstart',v).addEventListener('click',function(){startGame('all')});$('#gtog',v).addEventListener('click',function(){gSetTime(!gTimed());$('#gtog',v).remove();$('#gstart',v).remove();drawGameCard();var g=$('#gtog',v);if(g)g.focus({preventScroll:true})})};
var renderSceneView1=renderSceneView;renderSceneView=function(){renderSceneView1();var n=$('#newpic'),c=CUR;if(!n||!c||$('#gone'))return;if(gNamed(c.inst).length<3)return;n.insertAdjacentHTML('afterend','<button class="ghost" id="gone" title="59 Sekunden: abwechselnd Wörter und Sätze im Bild antippen">⏱ 59-Sekunden-Spiel</button>');var go1=$('#gone');go1.addEventListener('click',function(){startGame(c.inst.scene.id)});
  go1.insertAdjacentHTML('afterend','<button class="ghost" id="gtog" aria-pressed="true"></button>');var t=$('#gtog');
  function paint(){go1.textContent=(gTimed()?'⏱ ':'🎯 ')+gTitle();go1.title=(gTimed()?'59 Sekunden: abwechselnd':'Ohne Zeit: abwechselnd')+' Wörter und Sätze im Bild antippen';t.textContent='Zeit: '+(gTimed()?'an':'aus');t.setAttribute('aria-pressed',String(gTimed()));t.title='Das Spiel mit oder ohne Countdown spielen'}
  t.addEventListener('click',function(){gSetTime(!gTimed());paint()});paint()};
(function(){var s=document.createElement('style');s.textContent=
 '.gcard{appearance:none;width:100%;display:flex;gap:14px;align-items:center;text-align:left;border:1.5px solid var(--accent);background:var(--accent-soft);color:var(--ink);border-radius:16px;padding:14px 16px;margin:0 0 14px;cursor:pointer;font:inherit}.gcard>span:nth-child(2){flex:1;min-width:0}.gcard b{display:block;font-size:1.08rem}.gcard small{color:var(--muted);font-size:.88rem;line-height:1.35;display:block;margin-top:2px}.gci{font-size:1.9rem;line-height:1}.gcp{width:44px;height:44px;border-radius:50%;background:var(--accent);color:var(--on);display:grid;place-items:center;flex:none}'+
 '.ggame .dp-khb{display:none!important}.gov{position:fixed;inset:0;z-index:1000;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;-webkit-user-select:none;user-select:none;touch-action:manipulation}'+
 '.ghud{display:flex;align-items:center;gap:10px;padding:8px 10px 6px}.ghud button{appearance:none;width:42px;height:42px;border-radius:12px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);font-size:1.05rem;cursor:pointer;flex:none}.gt{font:800 1.9rem/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;min-width:1.35em;text-align:center}.gbar{flex:1;height:10px;border-radius:99px;background:var(--line);overflow:hidden}.gbar i{display:block;height:100%;width:100%;background:var(--accent);border-radius:99px}.gsc{font-weight:700;font-size:1.1rem;white-space:nowrap;color:var(--green)}.gco{font-weight:700;white-space:nowrap}.gco:empty{display:none}'+
 '.glow .gt{color:var(--red);animation:gpu 1s ease-in-out infinite}.glow .gbar i{background:var(--red)}@keyframes gpu{50%{transform:scale(1.14)}}@media (prefers-reduced-motion:reduce){.glow .gt{animation:none}}'+
 '.gq{margin:2px 10px 8px;padding:8px 12px 10px;border-radius:16px;background:var(--sheet);border:1.5px solid var(--line)}.gov[data-kind=phrase] .gq{border-color:var(--gold)}.gov[data-kind=word] .gq{border-color:var(--accent)}.gqt{font-size:.74rem;font-weight:700;letter-spacing:.04em;color:var(--muted);min-height:1.2em}.gov[data-kind=phrase] .gqt{color:var(--gold)}.gov[data-kind=word] .gqt{color:var(--accent)}.gqb{display:flex;align-items:center;gap:12px}.gstartm{text-align:center;background:var(--sheet);border:1px solid var(--line);border-radius:18px;padding:10px 22px 14px;max-width:330px}.gstartm p{margin:4px 0 0}.gqm{flex:1;min-width:0;min-height:62px;display:flex;flex-direction:column;justify-content:center}.gz{font-size:1.35rem;font-weight:700;line-height:1.25}.gov[data-kind=word] .gz{font-size:1.9rem}.gp{color:var(--muted);font-size:.92rem;line-height:1.3}.grep{flex:none}'+
 '.gskip{appearance:none;flex:none;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;min-width:52px;min-height:48px;font-size:1.1rem;line-height:1.05;cursor:pointer}.gskip small{display:block;font-size:.64rem;color:var(--muted)}'+
 '.gst{flex:1;min-height:0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0 0 env(safe-area-inset-bottom,0px)}svg.gpic{width:100%!important;height:100%!important;min-width:0!important;max-width:100%;touch-action:manipulation}.gok .gst{animation:gokk .38s}.gbad .gst{animation:gbadd .4s}@keyframes gokk{40%{background:var(--green-soft)}}@keyframes gbadd{40%{background:var(--red-soft)}}'+
 '.gmsg{position:absolute;inset:0;display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:14px;background:color-mix(in srgb,var(--bg) 60%,transparent)}.gmsg[hidden]{display:none}.gcount{font:800 7rem/1 system-ui,sans-serif;color:var(--accent);text-shadow:0 2px 0 var(--sheet)}.gbox{background:var(--sheet);border:1px solid var(--line);border-radius:18px;padding:18px;width:min(520px,100%);text-align:center}.gbox h3{margin:0 0 6px;font-size:1.25rem}.gbox p{margin:4px 0}.gbox .row{justify-content:center}.gbig{font:800 3.6rem/1.05 system-ui,sans-serif;color:var(--accent)}.gbox h4{margin:18px 0 6px;text-align:left}'+
 '.grev{list-style:none;margin:0;padding:0;text-align:left;display:grid;gap:6px}.grev li{display:flex;gap:10px;align-items:center;background:var(--bg);border-radius:12px;padding:8px 10px}.grev .hz{font-size:1.08rem;font-weight:600}.grev .spk{flex:none}.gover .gq{display:none}.gover .gskip{display:none}'+
 '@media (max-width:640px) and (min-height:521px){.gqm{min-height:96px}}@media (max-height:520px){.gq{padding:4px 10px 6px;margin-bottom:4px}.gqm{min-height:0}.gqt{display:none}.ghud{padding:4px 10px}.gov[data-kind=word] .gz{font-size:1.4rem}.gz{font-size:1.1rem}}@media (min-width:900px){.gq{width:min(760px,96%);margin:2px auto 10px}.ghud{width:min(1100px,100%);margin:0 auto}}';document.head.appendChild(s)})();
(function(){var s=document.createElement('style');s.textContent=
 '.gcard:has(+.gtime){margin-bottom:0;border-radius:16px 16px 0 0}.gtime{appearance:none;width:100%;display:flex;align-items:center;gap:12px;text-align:left;border:1.5px solid var(--accent);border-top:0;border-radius:0 0 16px 16px;background:var(--sheet);color:var(--ink);font:600 .95rem system-ui,sans-serif;padding:8px 16px;min-height:46px;margin:0 0 14px;cursor:pointer}.gtime span{flex:1}.gtime small{color:var(--muted);font-weight:500;margin-left:4px}'+
 '.gtime i{flex:none;width:44px;height:26px;border-radius:99px;background:var(--line);position:relative;transition:background .15s}.gtime i:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:var(--sheet);transition:transform .15s}.gtime[aria-checked=true] i{background:var(--accent)}.gtime[aria-checked=true] i:after{transform:translateX(18px)}'+
 '.gtm i{font-style:normal;position:relative;display:inline-block}.gtm[aria-pressed=true]{border-color:var(--accent)!important;background:var(--accent-soft)!important}.gtm[aria-pressed=false] i{opacity:.75}.gtm[aria-pressed=false] i:after{content:"";position:absolute;left:-4px;right:-4px;top:calc(50% - 1px);height:2.5px;border-radius:2px;background:var(--red);transform:rotate(-45deg)}'+
 '.ghud .gfin{display:none;width:auto;padding:0 14px;font-weight:700;font-size:.92rem;border-color:var(--accent);color:var(--accent)}.gfree .gfin{display:block}.gfree .gt{display:none}.gfree .gbar{visibility:hidden}.gover .gfin{display:none}.gskip.go{background:var(--accent);border-color:var(--accent);color:var(--on)}.gskip.go small{color:inherit}';document.head.appendChild(s)})();
