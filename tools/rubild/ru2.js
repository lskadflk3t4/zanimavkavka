/* ===== Русский · Картинки, part 2: Russian questions (gender, plural, where, what are they doing …), Russian voice ===== */
voices=function(){try{var vs=speechSynthesis.getVoices();VOICE=vs.filter(function(v){return /ru[-_]RU/i.test(v.lang)})[0]||vs.filter(function(v){return /^ru/i.test(v.lang)})[0]||null}catch(e){}};
try{voices();speechSynthesis.onvoiceschanged=voices}catch(e){}
function ruS(s){return String(s==null?'':s).replace(/\u0301/g,'')}
say=function(t){sayAt(t,.9)};sayAt=function(t,rate){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(ruS(t).replace(/[。]/g,'.'));u.lang='ru-RU';if(VOICE)u.voice=VOICE;u.rate=rate||.9;speechSynthesis.speak(u)}catch(e){}};
py=function(){return ''};
function ruGen(h){return RUN[h]||''}
var RUPRO={m:'он',f:'она',n:'оно',p:'они'},RUGN={m:'masculine',f:'feminine',n:'neuter',p:'plural only'};
/* accusative of a thing (inanimate): only feminine words change – шапка → шапку, стиральная машина → стиральную машину;
   adjectives and the first noun are declined, what follows (для обуви) is not */
/* animals and people (masculine, one word): accusative = genitive (показывает на жирафа) */
function ruAnim(h){var w=WORDS[h];return !!ROLES[h]||!!(w&&w.c&&w.c.some(function(c){return c==='animal'||c==='fam'||c==='work'}))}
function ruAcc(h){if(RUN[h]==='m'&&String(h).indexOf(' ')<0&&ruAnim(h)){if(/ь$/.test(h))return h.replace(/ь$/,'я');if(/й$/.test(h))return h.replace(/й$/,'я');if(/[бвгджзклмнпрстфхцчшщ]$/.test(h))return h+'а';return h}
  if(RUN[h]!=='f')return h;var ws=String(h).split(' '),go=1;
  return ws.map(function(w){if(!go)return w;if(/(а\u0301?я|яя)$/.test(w))return w.replace(/а(\u0301?)я$/,'у$1ю').replace(/яя$/,'юю');go=0;return w.replace(/а(\u0301?)$/,'у$1').replace(/я(\u0301?)$/,'ю$1')}).join(' ')}
function ruCap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function rulc(h){var s=ruS(h);return /^[А-ЯЁ][а-яё]/.test(s)&&/^(Тихий|Атлант|Индий|Север|Южный|Мерк|Венер|Марс|Юпит|Сатурн|Уран|Нептун|Плутон)/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)}
function dePl(h){return ruGen(h)&&DEPL[ruS(h)]||''}
function ruLoc(h){return RULOC[ruS(h)]||null}
function deWhere(e,k){k=k||e.relKind;var L=ruLoc(e.relOn);if(!L)return '';var P=L[0],I=L[1];
  if(k==='on')return 'на '+P;if(k==='in')return (/^(в|ф)[^аеёиоуыэюя]/.test(P)?'во ':'в ')+P;if(k==='under')return 'под '+I;
  if(k==='next')return 'рядом '+(/^(с|з|ш|ж)[^аеёиоуыэюя]/.test(I)?'со ':'с ')+I;if(k==='front')return 'перед '+I;return ''}
function deWhereS(e){var w=deWhere(e);return w&&ruGen(e.word)&&!(e.n>1)?ruCap(ruS(e.word))+' '+w+'.':''}
function deDoS(e){var v=DEACT[e.actW];return v&&WORDS[e.role]?ruCap(ruS(e.role))+' '+v+'.':''}
var RUMV={'скучающий':'скучает','холодный':'мёрзнет','горячий':'изнывает от жары','болеть':'чувствует боль','сердиться':'сердится','бояться':'боится','беспокоиться':'беспокоится','хочется пить':'хочет пить','неловкий':'чувствует себя неловко'};
function ruMoodF(m,g){var s=ruS(m);if(RUMV[s])return RUMV[s];if(g==='f')return s.replace(/(ый|ий|ой)$/,'ая');return s}
function deMoodS(e){return e.mood&&WORDS[e.role]?ruCap(ruS(e.role))+' '+ruMoodF(e.mood,ruGen(e.role))+'.':''}
function deIsS(e){return ruGen(e.word)?'Это '+rulc(e.word)+'.':''}
function deNorm(s){return ruS(s).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'')}
function deSent(e,inst){if(!e)return '';if(e.t==='person')return deDoS(e);var sp=SP[e.key];if(sp.card&&sp.sent)return sp.sent;return deWhereS(e)||deIsS(e)}
lvlTxt=function(h){var w=W(h);return w.L?'Уровень '+(w.L>=7?'7–9':w.L):''};
wordCard=function(h,e,inst){var pl=dePl(h),s1=deSent(e,inst),ex=(examplesFor(h)||[]).filter(function(x){return x[0]!==s1})[0],ins=e&&e.t==='sp'&&WINSIDE[e.key];
  return '<div class="wcard"><div class="big"><span class="hz">'+esc(h)+'</span><button class="spk" data-say="'+esc(h)+'" aria-label="Послушать">🔊</button>'+(lvlTxt(h)?'<span class="lvl">'+lvlTxt(h)+'</span>':'')+'</div>'+
    (mean(h)?'<div class="mn">'+esc(mean(h))+'</div>':'')+(ruGen(h)?'<p class="sub muted">'+RUGN[ruGen(h)]+' · <b>'+RUPRO[ruGen(h)]+'</b>'+(pl?' · мн. ч.: <b>'+esc(pl)+'</b>':'')+'</p>':'')+
    (s1?'<div class="sent"><button class="spk" data-say="'+esc(s1)+'" aria-label="Послушать">🔊</button> <span class="hz">'+esc(s1)+'</span></div>':'')+
    (e&&e.t==='person'&&WORDS[e.actW]?'<p class="sub"><b>'+esc(e.actW)+'</b> — '+esc(mean(e.actW))+'</p>':'')+(e&&e.mood?'<p class="sub">'+esc(deMoodS(e))+' <span class="muted">'+esc(mean(e.mood))+'</span></p>':'')+
    (e&&e.cw&&WORDS[e.cw]?'<p class="sub"><b>'+esc(e.cw)+'</b> — '+esc(mean(e.cw))+'</p>':'')+
    (ex?'<p class="sub"><button class="spk" data-say="'+esc(ex[0])+'" aria-label="Послушать">🔊</button> '+esc(ex[0])+'</p>':'')+'</div>'+
    (ins&&inst&&inst.scene.id!==ins?'<div class="row"><button class="pri wins" data-inside="'+ins+'">🔍 Заглянуть внутрь</button></div>':'')};
var DETY={find:'Найди',listen:'Слушай и нажимай',name:'Что это?',mean:'Значение',art:'он, она или оно?',plural:'Множественное число',type:'Напиши слово',where:'Где это?',doing:'Что делает человек?',obj:'Что именно?',howis:'Какой он?',state:'Который?',whomood:'Кто так себя чувствует?',whereis:'Где это?',season:'Время года',time:'Время суток',weather:'Погода',atmo:'Атмосфера',near:'Что рядом?',part:'Где на картинке?',tapside:'Нажми на часть картинки',whatside:'Что с этой стороны?',nearfar:'Ближе или дальше?',onwhat:'Что на нём?',tapcol:'Найди цвет',odd:'Что лишнее?',mood:'Как себя чувствует человек?',tf:'Верно или неверно?',build:'Составь предложение',count:'Сколько?'};
Object.keys(DETY).forEach(function(k){TYPES[k]=DETY[k]});
buildQuiz=function(inst,targets,n,allow){n=n||10;var A=allow||function(){return true},q=[],used={};
  var objs=inst.els.filter(function(e){return e.t==='sp'&&e.uniq&&!e.nohs&&e.box&&WORDS[e.word]&&!(SP[e.key].zone&&inst.v)&&A(e.word)}),ppl=inst.els.filter(function(e){return e.t==='person'&&e.uniq&&e.box});
  var F={find:function(e){return !isSent(e.word)},listen:function(e){return !isSent(e.word)},name:function(){return true},mean:function(e){return !!mean(e.word)},art:function(e){return /^[mfn]$/.test(ruGen(e.word))&&!/ /.test(e.word)},plural:function(e){return !!dePl(e.word)},
    type:function(e){return !isSent(e.word)},where:function(e){return !!deWhereS(e)},build:function(e){var s=SP[e.key];return s.card&&s.tiles&&s.tiles.length>=3&&s.tiles.length<=9},count:function(){return false},tf:function(e){return !!deSent(e,inst)}};
  var plan=['find','name','art','where','doing','obj','listen','mean','tf','type','build','mood','plural','count','find','art','name','type','listen','mean','tf','where','art','find','name'];
  function best(list,f,key){var c=list.filter(function(e){return !used[key(e)]&&f(e)}).map(function(e){return [priority(key(e),targets),e]}).sort(function(a,b){return b[0]-a[0]});return c.length?c[0][1]:null}
  for(var i=0;i<plan.length&&q.length<n;i++){var t=plan[i],e;
    if(t==='obj'){e=best(ppl,function(x){return !!x.objW&&!!DEOBJ[x.actW]&&!!WORDS[x.objW]&&!!WORDS[x.role]&&A(x.actW)},function(x){return 'o:'+x.actW});if(e){used['o:'+e.actW]=1;q.push({type:t,e:e})}continue}
    if(t==='doing'){e=best(ppl,function(x){return !!deDoS(x)&&A(x.actW)},function(x){return x.actW});if(e){used[e.actW]=1;q.push({type:t,e:e})}continue}
    if(t==='mood'){e=best(ppl,function(x){return !!deMoodS(x)&&A(x.mood)},function(x){return x.mood});if(e){used[e.mood]=1;q.push({type:t,e:e})}continue}
    e=best(objs,F[t],function(x){return x.word});if(e){used[e.word]=1;q.push({type:t,e:e})}}
  for(var k=0;q.length<n&&k<30;k++){var tt=['find','name','listen','type'][k%4],e2=best(objs,F[tt],function(x){return x.word});if(!e2){used={};continue}used[e2.word]=1;q.push({type:tt,e:e2})}
  return q};
/* states and feelings of the real pictures (photo2.js picks them) */
if(typeof ftStAdd==='function'){var ruBQ=buildQuiz;buildQuiz=function(inst,targets,n,allow){return ftStAdd(ruBQ(inst,targets,n,allow),inst,n,allow)}}
quiz=function(q,done,opt){opt=opt||{};var c=CUR,panel=$('#panel'),pic,i=0,log=[],cur=null,AL=opt.allow||function(){return true};
  pic=Pic($('#picHost'),c.inst,{onTap:function(e,p){if(cur&&cur.tap)cur.tap(e,p)}});c.pic=pic;
  var allW=uniqWords(c.inst.els.filter(function(e){return e.t==='sp'&&e.word&&WORDS[e.word]}).map(function(e){return e.word}).concat(poolAll()));
  function next(){pic.clear();pic.labels(false);if(i>=q.length)return finish();delete panel.dataset.lock;if(pic.want)pic.want(q[i]);cur=mk(q[i]);cur.render()}
  function finish(){if(opt.quick&&done){done(log);return}var tot=log.length,ok=log.filter(function(x){return x.ok}).length;
    panel.innerHTML='<div class="done"><h3>'+(ok===tot?'Отлично!':ok>=tot*.7?'Хорошо!':'Так держать!')+'</h3><p>'+ok+' / '+tot+' правильно</p><ul class="rev">'+log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' <span class="hz">'+esc(x.h)+'</span> <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+
      '<div class="row"><button class="pri" id="again">'+(opt.nextLabel||'Следующая картинка →')+'</button>'+(done?'':'<button class="ghost" id="ex">Рассмотреть эту картинку</button>')+'</div></div>';
    $('#again').addEventListener('click',function(){if(done)done();else openScene(c.inst.scene.id,'quiz',c.targets,newSeed())});var ex=$('#ex');if(ex)ex.addEventListener('click',function(){c.mode='explore';renderSceneView()});pic.labels(true)}
  function head(t,prompt,sub){return (opt.head||'')+'<div class="qh"><span class="qn">'+(i+1)+' / '+q.length+'</span><span class="qt">'+esc(DETY[t])+'</span></div><div class="qp">'+prompt+'</div>'+(sub?'<div class="qs">'+sub+'</div>':'')}
  function fb(ok,html){var f=$('#fb',panel);f.className='fb '+(ok?'ok':'bad');f.innerHTML=(ok?'✓ Верно! ':'✗ Не совсем. ')+html+' <button class="pri" id="nx">Дальше →</button>';bindSpk(f);$('#nx').addEventListener('click',function(){i++;next()});try{$('#nx').focus({preventScroll:true})}catch(e){}}
  function rec(h,ok,qv,type){if(!AL(h))return;log.push({h:h,ok:ok});grade(h,ok,qv,type)}
  function opts(list,fmt){return '<div class="opts">'+list.map(function(o,k){return '<button class="opt" data-v="'+esc(o)+'"><kbd>'+(k+1)+'</kbd>'+(fmt?fmt(o):esc(o))+'</button>'}).join('')+'</div><div id="fb" class="fb"></div>'}
  function bind(correct,cb){$$('.opt',panel).forEach(function(b){b.addEventListener('click',function(){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=b.dataset.v===correct;$$('.opt',panel).forEach(function(x){if(x.dataset.v===correct)x.classList.add('right');else if(x===b)x.classList.add('wrong');x.disabled=true});cb(ok,b.dataset.v)})})}
  function full(h){return '<b class="hz">'+esc(h)+'</b>'+(mean(h)?' — '+esc(mean(h)):'')+(dePl(h)?' <small class="muted">· мн. ч. '+esc(dePl(h))+'</small>':'')}
  function spk(t){return canSpeak()?'<button class="spk big" data-say="'+esc(t)+'" aria-label="Послушать ещё раз">🔊</button>':''}
  function tapper(e,h,type){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e)pic.add(x,'badr');rec(h,ok,1,type);say(h);fb(ok,full(h))}}
  function four(right,pool){var o=[];shuffle(pool).forEach(function(x){if(o.length<3&&x&&x!==right&&o.indexOf(x)<0)o.push(x)});return shuffle(o.concat([right]))}
  /* states and feelings: "Какая тарелка?" · "Какая тарелка грязная?" · "Кто мёрзнет?" (the adjective agrees with the noun) */
  function stQ(t,e){var st=e.st,key=(st&&ftStW(st))||e.word,g=ruGen(e.word)||'m',gi={m:0,f:1,n:2,p:3}[g]||0;
    function dS(x){var X=FTST[x],b=X.by&&X.by[e.zw];return (b?b[1]:X.ru)[gi].replace(/'/g,'\u0301')}
    function tap(h,s){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e)pic.add(x,'badr');rec(h,ok,1,t);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span>')}}
    if(t==='whomood'){var m=e.mood,q2='Кто '+ruMoodF(m,'m')+'?';return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(q2)+'</span>','Нажми на человека.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(q2)},tap:tap(m,deMoodS(e))}}
    var kk={m:'Какой',f:'Какая',n:'Какое',p:'Какие'}[g]||'Какой',s1=ruCap(e.word)+' '+dS(st)+'.';
    if(t==='howis'){var os=ftStOpts(st,c.inst,e);return {render:function(){panel.innerHTML=head(t,kk+' <span class="hz tgt">'+esc(rulc(e.word))+'</span>?','Выбери слово для отмеченной вещи.')+opts(os,function(o){return esc(dS(o))});pic.mark(e);bind(st,function(ok){rec(key,ok,1,t);say(s1);fb(ok,'<span class="hz">'+esc(s1)+'</span>')})}}}
    var q3=kk+' '+rulc(e.word)+' '+dS(st)+'?';
    return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(q3)+'</span>','Нажми на него на картинке.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(q3)},tap:tap(key,s1)}}
  function mk(item){var t=item.type,e=item.e,h=e.word;if(e._ftq)return FTXT[e._ftq]?ftXQ(e._ftq,e,c,panel,pic,{head:head,opts:function(l,f){return opts(l,f).replace('<div id="fb" class="fb"></div>','')},bindOpts:bind,rec:rec,fb:fb,hz:function(x){return '<span class="hz">'+esc(x)+'</span>'}}):stQ(e._ftq,e);
    if(t==='find')return {render:function(){panel.innerHTML=head(t,'Где … <span class="hz tgt">'+(item.m?esc(mean(h)):esc(h))+'</span>?','Нажми на это на картинке.')+'<div id="fb" class="fb"></div>';if(S.set.speak&&!item.m)say(h)},tap:tapper(e,h,t)};
    if(t==='listen'){var v=canSpeak();return {render:function(){panel.innerHTML=head(t,v?'Слушай '+spk(h):'<span class="hz tgt">'+esc(mean(h)||h)+'</span>',v?'Послушай и нажми на то, что услышал(а).':'На этом устройстве нет русского голоса — нажми на то, что это значит.')+'<div id="fb" class="fb"></div>';bindSpk(panel);if(v)say(h)},tap:tapper(e,h,t)}}
    if(t==='name'){var os=shuffle(distract(h,allW,3).concat([h]));return {render:function(){panel.innerHTML=head(t,'Что это?','Выбери слово для отмеченного предмета.')+opts(os);pic.mark(e);bind(h,function(ok){rec(h,ok,1,t);say(h);fb(ok,full(h))})}}}
    if(t==='mean'){var m=mean(h),os2=four(m,distract(h,allW,6).map(mean));return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(h)+'</span> '+spk(h),'Что это значит? Выбери английское значение.')+opts(os2);bindSpk(panel);pic.mark(e);if(S.set.speak)say(h);bind(m,function(ok){rec(h,ok,1,t);fb(ok,full(h))})}}}
    if(t==='art')return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(h)+'</span> — это <span class="gap">___</span>','Мужской, женский или средний род? Выбери местоимение.')+opts(['он','она','оно']);pic.mark(e);bind(RUPRO[ruGen(h)],function(ok){rec(h,ok,1,t);say(h);fb(ok,full(h)+' <small class="muted">· '+RUGN[ruGen(h)]+'</small>')})}};
    if(t==='plural'){var pl=ruS(dePl(h)),n0=ruS(h),st=n0.replace(/[аяоеёьй]$/,''),os3=four(pl,[st+'ы',st+'и',st+'а',st+'я',st+'ья',st+'ов',st+'ей'].filter(function(x){return x!==pl}));
      return {render:function(){panel.innerHTML=head(t,'один: <span class="hz tgt">'+esc(h)+'</span> → много: <span class="gap">___</span>','Выбери множественное число (именительный падеж).')+opts(os3);pic.mark(e);bind(pl,function(ok){rec(h,ok,1,t);say(pl);fb(ok,full(h))})}}}
    if(t==='type')return {render:function(){panel.innerHTML=head(t,'Что это?','Напиши слово (ударения не нужны; вместо ё можно е).')+'<form class="tin"><input id="ans" lang="ru" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="по-русски"><button class="pri">Проверить</button></form><div id="fb" class="fb"></div>';pic.mark(e);
      $('.tin',panel).addEventListener('submit',function(ev){ev.preventDefault();if(panel.dataset.lock)return;var a=$('#ans').value.trim();if(!a)return;panel.dataset.lock=1;var ok=deNorm(a)===deNorm(h);rec(h,ok,2,t);say(h);fb(ok,full(h)+(ok?'':'<br><small>Ты написал(а): '+esc(a)+'</small>'))});setTimeout(function(){try{$('#ans').focus({preventScroll:true})}catch(x){}},50)}};
    if(t==='where'){var w=deWhere(e),pool=[];['on','under','in','next','front'].forEach(function(k){var x=deWhere(e,k);if(x)pool.push(x)});c.inst.els.forEach(function(x){if(x.relOn&&x.relOn!==e.relOn){var y=deWhere(x);if(y)pool.push(y)}});var os4=four(w,pool);
      return {render:function(){panel.innerHTML=head(t,'Где <span class="hz tgt">'+esc(h)+'</span>?','Посмотри на картинку. (на, в + предложный падеж · под, рядом с, перед + творительный)')+opts(os4);pic.mark(e);if(S.set.speak)say('Где '+h+'?');bind(w,function(ok){rec(h,ok,1,t);var s=deWhereS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span>')})}}}
    if(t==='count'){var os5=[2,3,4,5,6].filter(function(x){return Math.abs(x-e.n)<=2}).slice(0,4).map(String);if(os5.indexOf(String(e.n))<0)os5[0]=String(e.n);
      return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(dePl(h))+'</span> — сколько их на картинке?','Посчитай.')+opts(os5);pic.mark(e);bind(String(e.n),function(ok){rec(h,ok,1,t);fb(ok,esc(dePl(h))+': '+e.n+' · '+full(h))})}}}
    if(t==='obj'){var tm=DEOBJ[e.actW],ra=ruAcc(e.objW),os9=four(ra,c.inst.els.filter(function(x){return x.t==='sp'&&x.word&&x.word!==e.objW&&RUN[x.word]&&!x.ftq&&!x.nohs}).map(function(x){return ruAcc(x.word)}).concat(shuffle(poolAll().filter(function(x){return RUN[x]&&x!==e.objW&&!ROLES[x]})).slice(0,3).map(ruAcc))),s9=ruCap(e.role)+' '+tm.replace('…',ra)+'.';
      return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(ruCap(e.role))+'</span> '+esc(tm.replace('…','___'))+'.','Посмотри на отмеченного человека: что именно? (винительный падеж)')+opts(os9);pic.mark(e);bind(ra,function(ok){rec(e.actW,ok,1,t);say(ruS(s9));fb(ok,'<span class="hz">'+esc(s9)+'</span> <small>'+esc(e.actW)+' — '+esc(mean(e.actW))+'</small>')})}}}
    if(t==='doing'){var s6=DEACT[e.actW],os6=four(s6,Object.keys(DEACT).filter(function(a){return !conf(a,e.actW)}).map(function(a){return DEACT[a]}));
      return {render:function(){panel.innerHTML=head(t,'Что делает <span class="hz tgt">'+esc(e.role)+'</span>?','Что делает отмеченный человек?')+opts(os6);pic.mark(e);if(S.set.speak)say('Что делает '+e.role+'?');bind(s6,function(ok){rec(e.actW,ok,1,t);var s=deDoS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span> <small>'+esc(e.actW)+' — '+esc(mean(e.actW))+'</small>')})}}}
    if(t==='mood'){var g=WMOOD[e.mood][1],seen={},os7=[];seen[g]=1;shuffle(Object.keys(WMOOD)).forEach(function(w){var gg=WMOOD[w][1];if(os7.length<3&&!seen[gg]&&WORDS[w]){seen[gg]=1;os7.push(w)}});os7=shuffle(os7.concat([e.mood]));
      return {render:function(){panel.innerHTML=head(t,'Как себя чувствует <span class="hz tgt">'+esc(e.role)+'</span>?','Посмотри на лицо и на значок рядом.')+opts(os7);pic.mark(e);bind(e.mood,function(ok){rec(e.mood,ok,1,t);var s=deMoodS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span> — '+esc(mean(e.mood)))})}}}
    if(t==='tf'){var tr=deSent(e,c.inst),okS=Math.random()<.5,st=tr;
      if(!okS){var sp=SP[e.key],o=pick(c.inst.els.filter(function(x){return x!==e&&x.t==='sp'&&WORDS[x.word]&&!conf(x.word,h)&&ruGen(x.word)}),Math.random);
        if(sp.card&&sp.sent){var oc=pick(Object.keys(SP).filter(function(k){return SP[k].card&&SP[k].sent&&SP[k].w&&SP[k].w!==h&&!conf(SP[k].w,h)&&k.split('_')[1]===e.key.split('_')[1]}),Math.random);st=oc?SP[oc].sent:tr}
        else if(deWhereS(e)){var ks=['on','under','in','next'].filter(function(k){return k!==e.relKind});st=ruCap(ruS(h))+' '+deWhere(e,pick(ks,Math.random))+'.'}
        else st=o?'Это '+rulc(o.word)+'.':tr;if(st===tr)okS=true}
      return {render:function(){panel.innerHTML=head(t,'<span class="hz">'+esc(st)+'</span> '+spk(st),'Посмотри на отмеченное. Это верно?')+opts(['верно','неверно']);bindSpk(panel);pic.mark(e);if(S.set.speak)say(st);
        bind(okS?'верно':'неверно',function(ok){rec(h,ok,1,t);fb(ok,(okS?'Верно: ':'Правильно: ')+'<span class="hz">'+esc(tr)+'</span>')})}}}
    if(t==='build'){var sp2=SP[e.key],ti=sp2.tiles,bt=shuffle(ti.map(function(x,k){return k})),built=[];
      return {render:function(){panel.innerHTML=head(t,'Составь предложение','Нажимай на слова в правильном порядке — предложение к отмеченной картинке.')+'<div class="build" id="bd"><span class="ph">…</span></div><div class="tiles">'+bt.map(function(k){return '<button class="tile" data-k="'+k+'">'+esc(ti[k])+'</button>'}).join('')+'</div><div class="row"><button class="ghost" id="undo">⌫ Назад</button><button class="pri" id="chk">Проверить</button></div><div id="fb" class="fb"></div>';pic.mark(e);
        function draw(){$('#bd').innerHTML=built.length?built.map(function(k){return '<span class="bt">'+esc(ti[k])+'</span>'}).join(' '):'<span class="ph">…</span>';$$('.tile',panel).forEach(function(b){b.disabled=built.indexOf(+b.dataset.k)>=0||!!panel.dataset.lock})}
        $$('.tile',panel).forEach(function(b){b.addEventListener('click',function(){if(panel.dataset.lock)return;built.push(+b.dataset.k);draw()})});$('#undo').addEventListener('click',function(){if(panel.dataset.lock)return;built.pop();draw()});
        $('#chk').addEventListener('click',function(){if(panel.dataset.lock||!built.length)return;panel.dataset.lock=1;var ok=built.map(function(k){return ti[k]}).join(' ')===ti.join(' ');rec(h,ok,2,t);say(sp2.sent);draw();fb(ok,'<span class="hz">'+esc(sp2.sent)+'</span><br>'+full(h))})}}}
    return {render:function(){i++;next()}}}
  c.redraw=function(){};next()};
/* ▶ Heute: reviews, new words and mistakes, all in pictures */
runToday=function(only){var stages=[],rounds={};TODAY={stage:'',left:0,t0:Date.now(),words:{},tried:{}};
  function head(){var d=dueList().length,m=Object.keys(S.miss).length;return '<div class="todaybar"><b>▶ Сегодня</b><span>'+esc(TODAY.stage)+'</span><span class="muted">'+d+' к повторению · '+newLeft()+' новых · '+m+' ошибок</span><button class="ghost" id="tstop">Стоп</button></div>'}
  function bindStop(){var b=$('#tstop');if(b)b.onclick=function(){TODAY=null;CUR=null;go('review')}}
  function rev(kind){return function(next){var list=(kind==='miss'?Object.keys(S.miss):dueList()).filter(function(h){return PICT[h]});rounds[kind]=(rounds[kind]||0)+1;if(!list.length||rounds[kind]>8)return next();
    TODAY.stage=(kind==='miss'?'Ошибки':'Повторение')+' · осталось '+list.length;pictureRound(list,function(){rev(kind)(next)},head());bindStop()}}
  function neu(next){var k=newLeft();if(!k)return next();var nw=pickNew(k).filter(function(h){return PICT[h]});if(!nw.length)return next();TODAY.stage='Новые слова · '+nw.length;teachPicture(nw,function(){next()},head());bindStop()}
  if(!only||only.indexOf('due')>=0)stages.push(rev('due'));if(!only||only.indexOf('new')>=0)stages.push(neu);if(!only||only.indexOf('miss')>=0||only.indexOf('leech')>=0)stages.push(rev('miss'));
  var si=0;(function run(){if(!TODAY)return;if(si>=stages.length){TODAY=null;CUR={view:'scene',text:1};go('scenes');var d=S.days[today()]||{a:0,c:0};
      $('#v-scenes').innerHTML='<div class="panel done"><h3>На сегодня всё 🎉</h3><p>'+d.a+' ответов сегодня · '+(d.a?Math.round(d.c/d.a*100):0)+'% правильно · '+newToday()+' новых слов</p><div class="row"><button class="pri" id="tp">Картинки</button></div></div>';$('#tp').onclick=function(){CUR=null;drawScenes()};upd();return}
    stages[si++](run)})()};
/* the modes that need Chinese sentences are not offered here */
var renderSceneViewD=renderSceneView;renderSceneView=function(){if(CUR&&/^(say|desc|hear)$/.test(CUR.mode))CUR.mode='quiz';renderSceneViewD();$$('#v-scenes .seg button').forEach(function(b){if(/^(say|desc|hear)$/.test(b.dataset.m))b.remove()})};
if(typeof PHMODES!=='undefined')PHMODES=PHMODES.filter(function(m){return !/^(say|desc|hear)$/.test(m[0])}).map(function(m){return [m[0],{explore:'Смотреть',quiz:'Упражнения',match:'Пары'}[m[0]],{explore:'',quiz:'',match:''}[m[0]],{explore:'Нажимай и смотри слова',quiz:'10 разных вопросов',match:'Соедини слово и картинку'}[m[0]]]});
var drawReviewD=drawReview;drawReview=function(){drawReviewD();['rPair','rText','rLeech'].forEach(function(id){var b=$('#'+id);if(b){var c=b.closest('.rc')||b;c.remove()}})};
/* 59 seconds: the word, or its English meaning */
gPhrases=function(inst){return gNamed(inst).filter(function(e){return mean(e.word)}).map(function(e){return {k:'hint',t:mean(e.word),p:'',de:e.word,ok:gByWord(inst,e.word),refs:[],mute:1}})};
(function(){var s=document.createElement('style');s.textContent='.hz{font-family:inherit}.qp{font-size:1.5rem}.chip{font-size:.95rem}@media(max-width:560px){body.zvs .chips.mt{grid-template-columns:repeat(2,minmax(0,1fr))}body.zvs .chips.mt .chip.big{font-size:1rem;min-width:0;overflow-wrap:anywhere}}.wcard .big{font-size:1.9rem;flex-wrap:wrap;overflow-wrap:anywhere}.opt{font-size:1.08rem}svg.pic .tag text{font-size:19px}.py,.pyl{display:none}.lvl{white-space:nowrap}#setPy,#setTc,label.tog:has(#expy),.phsw[data-sw=py],.phsw[data-sw=tc]{display:none}';document.head.appendChild(s)})();
