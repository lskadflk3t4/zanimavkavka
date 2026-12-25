/* ===== Deutsch · Bilder, part 2: German questions (article, plural, where, what are they doing …), German voice ===== */
voices=function(){try{var vs=speechSynthesis.getVoices();VOICE=vs.filter(function(v){return /de[-_]DE/i.test(v.lang)})[0]||vs.filter(function(v){return /^de/i.test(v.lang)})[0]||null}catch(e){}};
try{voices();speechSynthesis.onvoiceschanged=voices}catch(e){}
say=function(t){sayAt(t,.9)};sayAt=function(t,rate){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/[。]/g,'.'));u.lang='de-DE';if(VOICE)u.voice=VOICE;u.rate=rate||.9;speechSynthesis.speak(u)}catch(e){}};
py=function(){return ''};
function deP(h){var m=/^(der|die|das) (.+)$/.exec(h);return m?{a:m[1],n:m[2]}:null}
function deAcc(h){return String(h).replace(/^der /,'den ')}
function deCap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function deDat(h){var p=deP(h);return p?(p.a==='die'?'der ':'dem ')+p.n:''}
function deEin(h){var p=deP(h);return p?(p.a==='die'?'eine ':'ein ')+p.n:h}
function dePl(h){var p=deP(h);return p&&DEPL[p.n]||''}
var DEPREP={on:'auf',under:'unter','in':'in',next:'neben',front:'vor'};
function deWhere(e,k){k=k||e.relKind;var d=deDat(e.relOn);if(!DEPREP[k]||!d)return '';return (DEPREP[k]+' '+d).replace(/^in dem /,'im ')}
function deWhereS(e){var w=deWhere(e);return w&&deP(e.word)&&!(e.n>1)?deCap(e.word)+' ist '+w+'.':''}
function deDoS(e){var v=DEACT[e.actW];return v&&WORDS[e.role]?deCap(e.role)+' '+v+'.':''}
/* feelings said with a verb rather than "ist …" */
var DEMV={'sich ärgern':'ärgert sich','Angst haben':'hat Angst','sich Sorgen machen':'macht sich Sorgen','kalt':'friert','heiß':'schwitzt','wehtun':'hat Schmerzen','gelangweilt':'langweilt sich'};
function deMoodS(e){return e.mood&&WORDS[e.role]?deCap(e.role)+' '+(DEMV[e.mood]||'ist '+e.mood)+'.':''}
function deIsS(e){return deP(e.word)?'Das ist '+deEin(e.word)+'.':''}
function deNorm(s){return String(s||'').toLowerCase().replace(/^(der|die|das|ein|eine)\s+/,'').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'')}
function deSent(e,inst){if(!e)return '';if(e.t==='person')return deDoS(e);var sp=SP[e.key];if(sp.card&&sp.sent)return sp.sent;return deWhereS(e)||deIsS(e)}
lvlTxt=function(h){var w=W(h);return w.L?'Stufe '+(w.L>=7?'7–9':w.L):''};
wordCard=function(h,e,inst){var pl=dePl(h),s1=deSent(e,inst),ex=(examplesFor(h)||[]).filter(function(x){return x[0]!==s1})[0],ins=e&&e.t==='sp'&&WINSIDE[e.key];
  return '<div class="wcard"><div class="big"><span class="hz">'+esc(h)+'</span><button class="spk" data-say="'+esc(h)+'" aria-label="Anhören">🔊</button>'+(lvlTxt(h)?'<span class="lvl">'+lvlTxt(h)+'</span>':'')+'</div>'+
    (mean(h)?'<div class="mn">'+esc(mean(h))+'</div>':'')+(pl?'<p class="sub muted">Plural: <b>die '+esc(pl)+'</b></p>':'')+
    (s1?'<div class="sent"><button class="spk" data-say="'+esc(s1)+'" aria-label="Anhören">🔊</button> <span class="hz">'+esc(s1)+'</span></div>':'')+
    (e&&e.t==='person'&&WORDS[e.actW]?'<p class="sub"><b>'+esc(e.actW)+'</b> — '+esc(mean(e.actW))+'</p>':'')+(e&&e.mood?'<p class="sub">'+esc(deMoodS(e))+' <span class="muted">'+esc(mean(e.mood))+'</span></p>':'')+
    (e&&e.cw&&WORDS[e.cw]?'<p class="sub"><b>'+esc(e.cw)+'</b> — '+esc(mean(e.cw))+'</p>':'')+
    (ex?'<p class="sub"><button class="spk" data-say="'+esc(ex[0])+'" aria-label="Anhören">🔊</button> '+esc(ex[0])+'</p>':'')+'</div>'+
    (ins&&inst&&inst.scene.id!==ins?'<div class="row"><button class="pri wins" data-inside="'+ins+'">🔍 Hineinschauen</button></div>':'')};
var DETY={find:'Finde es',listen:'Hören und tippen',name:'Was ist das?',mean:'Bedeutung',art:'der, die oder das?',plural:'Plural',type:'Wort eintippen',where:'Wo ist es?',doing:'Was macht die Person?',obj:'Was genau?',mood:'Wie fühlt sich die Person?',howis:'Wie ist es?',state:'Welches ist es?',whomood:'Wer fühlt sich so?',whereis:'Wo ist das?',season:'Jahreszeit',time:'Tageszeit',weather:'Wetter',atmo:'Stimmung',near:'Was ist daneben?',part:'Wo im Bild?',tapside:'Seite antippen',whatside:'Was ist auf dieser Seite?',nearfar:'Näher oder weiter?',onwhat:'Was ist darauf?',tapcol:'Farbe finden',odd:'Was passt nicht?',tf:'Richtig oder falsch?',build:'Satz bauen',count:'Wie viele?'};
Object.keys(DETY).forEach(function(k){TYPES[k]=DETY[k]});
buildQuiz=function(inst,targets,n,allow){n=n||10;var A=allow||function(){return true},q=[],used={};
  var objs=inst.els.filter(function(e){return e.t==='sp'&&e.uniq&&!e.nohs&&e.box&&WORDS[e.word]&&!(SP[e.key].zone&&inst.v)&&A(e.word)}),ppl=inst.els.filter(function(e){return e.t==='person'&&e.uniq&&e.box});
  var F={find:function(e){return !isSent(e.word)},listen:function(e){return !isSent(e.word)},name:function(){return true},mean:function(e){return !!mean(e.word)},art:function(e){return !!deP(e.word)},plural:function(e){return !!dePl(e.word)},
    type:function(e){return !isSent(e.word)},where:function(e){return !!deWhereS(e)},build:function(e){var s=SP[e.key];return s.card&&s.tiles&&s.tiles.length>=3&&s.tiles.length<=9},count:function(e){return e.n>1&&!!dePl(e.word)},tf:function(e){return !!deSent(e,inst)}};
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
if(typeof ftStAdd==='function'){var deBQ=buildQuiz;buildQuiz=function(inst,targets,n,allow){return ftStAdd(deBQ(inst,targets,n,allow),inst,n,allow)}}
quiz=function(q,done,opt){opt=opt||{};var c=CUR,panel=$('#panel'),pic,i=0,log=[],cur=null,AL=opt.allow||function(){return true};
  pic=Pic($('#picHost'),c.inst,{onTap:function(e,p){if(cur&&cur.tap)cur.tap(e,p)}});c.pic=pic;
  var allW=uniqWords(c.inst.els.filter(function(e){return e.t==='sp'&&e.word&&WORDS[e.word]}).map(function(e){return e.word}).concat(poolAll()));
  function next(){pic.clear();pic.labels(false);if(i>=q.length)return finish();delete panel.dataset.lock;if(pic.want)pic.want(q[i]);cur=mk(q[i]);cur.render()}
  function finish(){if(opt.quick&&done){done(log);return}var tot=log.length,ok=log.filter(function(x){return x.ok}).length;
    panel.innerHTML='<div class="done"><h3>'+(ok===tot?'Perfekt!':ok>=tot*.7?'Gut gemacht!':'Weiter so!')+'</h3><p>'+ok+' / '+tot+' richtig</p><ul class="rev">'+log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' <span class="hz">'+esc(x.h)+'</span> <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+
      '<div class="row"><button class="pri" id="again">'+(opt.nextLabel||'Nächstes Bild →')+'</button>'+(done?'':'<button class="ghost" id="ex">Dieses Bild erkunden</button>')+'</div></div>';
    $('#again').addEventListener('click',function(){if(done)done();else openScene(c.inst.scene.id,'quiz',c.targets,newSeed())});var ex=$('#ex');if(ex)ex.addEventListener('click',function(){c.mode='explore';renderSceneView()});pic.labels(true)}
  function head(t,prompt,sub){return (opt.head||'')+'<div class="qh"><span class="qn">'+(i+1)+' / '+q.length+'</span><span class="qt">'+esc(DETY[t])+'</span></div><div class="qp">'+prompt+'</div>'+(sub?'<div class="qs">'+sub+'</div>':'')}
  function fb(ok,html){var f=$('#fb',panel);f.className='fb '+(ok?'ok':'bad');f.innerHTML=(ok?'✓ Richtig! ':'✗ Nicht ganz. ')+html+' <button class="pri" id="nx">Weiter →</button>';bindSpk(f);$('#nx').addEventListener('click',function(){i++;next()});try{$('#nx').focus({preventScroll:true})}catch(e){}}
  function rec(h,ok,qv,type){if(!AL(h))return;log.push({h:h,ok:ok});grade(h,ok,qv,type)}
  function opts(list,fmt){return '<div class="opts">'+list.map(function(o,k){return '<button class="opt" data-v="'+esc(o)+'"><kbd>'+(k+1)+'</kbd>'+(fmt?fmt(o):esc(o))+'</button>'}).join('')+'</div><div id="fb" class="fb"></div>'}
  function bind(correct,cb){$$('.opt',panel).forEach(function(b){b.addEventListener('click',function(){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=b.dataset.v===correct;$$('.opt',panel).forEach(function(x){if(x.dataset.v===correct)x.classList.add('right');else if(x===b)x.classList.add('wrong');x.disabled=true});cb(ok,b.dataset.v)})})}
  function full(h){return '<b class="hz">'+esc(h)+'</b>'+(mean(h)?' — '+esc(mean(h)):'')+(dePl(h)?' <small class="muted">· Pl. die '+esc(dePl(h))+'</small>':'')}
  function spk(t){return canSpeak()?'<button class="spk big" data-say="'+esc(t)+'" aria-label="Nochmal anhören">🔊</button>':''}
  function tapper(e,h,type){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e)pic.add(x,'badr');rec(h,ok,1,type);say(h);fb(ok,full(h))}}
  function four(right,pool){var o=[];shuffle(pool).forEach(function(x){if(o.length<3&&x&&x!==right&&o.indexOf(x)<0)o.push(x)});return shuffle(o.concat([right]))}
  /* states and feelings: "Wie ist der Teller?" · "Welcher Teller ist schmutzig?" · "Wer friert?" */
  function stQ(t,e){var st=e.st,key=(st&&ftStW(st))||e.word;function dS(x){var X=FTST[x],b=X.by&&X.by[e.zw];return b?b[0]:X.de}
    function tap(h,s){return function(x,p){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=pic.inside(e,p);pic.mark(e,ok?'good':'ring');if(!ok&&x&&x!==e)pic.add(x,'badr');rec(h,ok,1,t);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span>')}}
    if(t==='whomood'){var m=e.mood,q2='Wer '+(DEMV[m]||'ist '+m)+'?';return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(q2)+'</span>','Tippe die Person an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(q2)},tap:tap(m,deMoodS(e))}}
    var pl=!!DEPLN[e.word],s1=deCap(e.word)+(pl?' sind ':' ist ')+dS(st)+'.';
    if(t==='howis'){var os=ftStOpts(st,c.inst,e);return {render:function(){panel.innerHTML=head(t,(pl?'Wie sind':'Wie ist')+' <span class="hz tgt">'+esc(e.word)+'</span>?','Wähle das passende Wort für das markierte Ding.')+opts(os,function(o){return esc(dS(o))});pic.mark(e);bind(st,function(ok){rec(key,ok,1,t);say(s1);fb(ok,'<span class="hz">'+esc(s1)+'</span>')})}}}
    var a=/^(der|die|das)\s+(.+)$/.exec(e.word),wl=a?{der:'Welcher',die:'Welche',das:'Welches'}[a[1]]:'Welche',q3=(pl?'Welche':wl)+' '+(a?a[2]:e.word)+(pl?' sind ':' ist ')+dS(st)+'?';
    return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(q3)+'</span>','Tippe es im Bild an.')+'<div id="fb" class="fb"></div>';if(S.set.speak)say(q3)},tap:tap(key,s1)}}
  function mk(item){var t=item.type,e=item.e,h=e.word,P=deP(h);if(e._ftq)return FTXT[e._ftq]?ftXQ(e._ftq,e,c,panel,pic,{head:head,opts:function(l,f){return opts(l,f).replace('<div id="fb" class="fb"></div>','')},bindOpts:bind,rec:rec,fb:fb,hz:function(x){return '<span class="hz">'+esc(x)+'</span>'}}):stQ(e._ftq,e);
    if(t==='find')return {render:function(){panel.innerHTML=head(t,'Wo ist … <span class="hz tgt">'+(item.m?esc(mean(h)):esc(h))+'</span>?','Tippe es im Bild an.')+'<div id="fb" class="fb"></div>';if(S.set.speak&&!item.m)say(h)},tap:tapper(e,h,t)};
    if(t==='listen'){var v=canSpeak();return {render:function(){panel.innerHTML=head(t,v?'Hör zu '+spk(h):'<span class="hz tgt">'+esc(mean(h)||h)+'</span>',v?'Hör zu und tippe an, was du gehört hast.':'Auf diesem Gerät gibt es keine deutsche Stimme – tippe an, was das bedeutet.')+'<div id="fb" class="fb"></div>';bindSpk(panel);if(v)say(h)},tap:tapper(e,h,t)}}
    if(t==='name'){var os=shuffle(distract(h,allW,3).concat([h]));return {render:function(){panel.innerHTML=head(t,'Was ist das?','Wähle das Wort für das markierte Ding.')+opts(os);pic.mark(e);bind(h,function(ok){rec(h,ok,1,t);say(h);fb(ok,full(h))})}}}
    if(t==='mean'){var m=mean(h),os2=four(m,distract(h,allW,6).map(mean));return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(h)+'</span> '+spk(h),'Was bedeutet das? Wähle die englische Bedeutung.')+opts(os2);bindSpk(panel);pic.mark(e);if(S.set.speak)say(h);bind(m,function(ok){rec(h,ok,1,t);fb(ok,full(h))})}}}
    if(t==='art')return {render:function(){panel.innerHTML=head(t,'<span class="gap">___</span> <span class="hz tgt">'+esc(P.n)+'</span>','der, die oder das?')+opts(['der','die','das']);pic.mark(e);bind(P.a,function(ok){rec(h,ok,1,t);say(h);fb(ok,full(h))})}};
    if(t==='plural'){var pl=dePl(h),n0=P.n,um=n0.replace(/a(?!.*[aou])/,'ä').replace(/o(?!.*[aou])/,'ö').replace(/u(?!.*[aou])/,'ü'),os3=four(pl,[n0+'e',n0+'en',n0+'er',n0+'s',n0+'n',um+'e',um+'er',um,n0]);
      return {render:function(){panel.innerHTML=head(t,'ein'+(P.a==='die'?'e':'')+' '+esc(n0)+' → zwei <span class="gap">___</span>','Wähle den Plural.')+opts(os3);pic.mark(e);bind(pl,function(ok){rec(h,ok,1,t);say('zwei '+pl);fb(ok,full(h))})}}}
    if(t==='type')return {render:function(){panel.innerHTML=head(t,'Was ist das?','Tippe das Wort ein (Artikel freiwillig; ae, oe, ue, ss sind in Ordnung).')+'<form class="tin"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Deutsch"><button class="pri">Prüfen</button></form><div id="fb" class="fb"></div>';pic.mark(e);
      $('.tin',panel).addEventListener('submit',function(ev){ev.preventDefault();if(panel.dataset.lock)return;var a=$('#ans').value.trim();if(!a)return;panel.dataset.lock=1;var ok=deNorm(a)===deNorm(h);rec(h,ok,2,t);say(h);fb(ok,full(h)+(ok?'':'<br><small>Du hast geschrieben: '+esc(a)+'</small>'))});setTimeout(function(){try{$('#ans').focus({preventScroll:true})}catch(x){}},50)}};
    if(t==='where'){var w=deWhere(e),pool=[];['on','under','in','next','front'].forEach(function(k){var x=deWhere(e,k);if(x)pool.push(x)});c.inst.els.forEach(function(x){if(x.relOn&&x.relOn!==e.relOn){var y=deWhere(x);if(y)pool.push(y)}});var os4=four(w,pool);
      return {render:function(){panel.innerHTML=head(t,'Wo ist <span class="hz tgt">'+esc(h)+'</span>?','Schau aufs Bild. (auf, in, unter, neben, vor + Dativ)')+opts(os4);pic.mark(e);if(S.set.speak)say('Wo ist '+h+'?');bind(w,function(ok){rec(h,ok,1,t);var s=deWhereS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span>')})}}}
    if(t==='count'){var os5=[2,3,4,5,6].filter(function(x){return Math.abs(x-e.n)<=2}).slice(0,4).map(String);if(os5.indexOf(String(e.n))<0)os5[0]=String(e.n);
      return {render:function(){panel.innerHTML=head(t,'Wie viele <span class="hz tgt">'+esc(dePl(h))+'</span> siehst du?','Zähle sie.')+opts(os5);pic.mark(e);bind(String(e.n),function(ok){rec(h,ok,1,t);fb(ok,e.n+' '+esc(dePl(h))+' · '+full(h))})}}}
    if(t==='obj'){var tm=DEOBJ[e.actW],ra=deAcc(e.objW),os9=four(ra,c.inst.els.filter(function(x){return x.t==='sp'&&x.word&&x.word!==e.objW&&deP(x.word)&&!x.ftq&&!x.nohs}).map(function(x){return deAcc(x.word)}).concat(shuffle(poolAll().filter(function(x){return deP(x)&&x!==e.objW&&!ROLES[x]})).slice(0,3).map(deAcc))),s9=deCap(e.role)+' '+tm.replace('…',ra)+'.';
      return {render:function(){panel.innerHTML=head(t,'<span class="hz tgt">'+esc(deCap(e.role))+'</span> '+esc(tm.replace('…','___'))+'.','Schau auf die markierte Person: was genau? (Akkusativ)')+opts(os9);pic.mark(e);bind(ra,function(ok){rec(e.actW,ok,1,t);say(s9);fb(ok,'<span class="hz">'+esc(s9)+'</span> <small>'+esc(e.actW)+' — '+esc(mean(e.actW))+'</small>')})}}}
    if(t==='doing'){var s6=DEACT[e.actW],os6=four(s6,Object.keys(DEACT).filter(function(a){return !conf(a,e.actW)}).map(function(a){return DEACT[a]}));
      return {render:function(){panel.innerHTML=head(t,'Was macht <span class="hz tgt">'+esc(e.role)+'</span>?','Was macht die markierte Person?')+opts(os6);pic.mark(e);if(S.set.speak)say('Was macht '+e.role+'?');bind(s6,function(ok){rec(e.actW,ok,1,t);var s=deDoS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span> <small>'+esc(e.actW)+' — '+esc(mean(e.actW))+'</small>')})}}}
    if(t==='mood'){var g=WMOOD[e.mood][1],seen={},os7=[];seen[g]=1;shuffle(Object.keys(WMOOD)).forEach(function(w){var gg=WMOOD[w][1];if(os7.length<3&&!seen[gg]&&WORDS[w]){seen[gg]=1;os7.push(w)}});os7=shuffle(os7.concat([e.mood]));
      return {render:function(){panel.innerHTML=head(t,'Wie fühlt sich <span class="hz tgt">'+esc(e.role)+'</span>?','Schau auf das Gesicht und das Zeichen daneben.')+opts(os7);pic.mark(e);bind(e.mood,function(ok){rec(e.mood,ok,1,t);var s=deMoodS(e);say(s);fb(ok,'<span class="hz">'+esc(s)+'</span> — '+esc(mean(e.mood)))})}}}
    if(t==='tf'){var tr=deSent(e,c.inst),okS=Math.random()<.5,st=tr;
      if(!okS){var sp=SP[e.key],o=pick(c.inst.els.filter(function(x){return x!==e&&x.t==='sp'&&WORDS[x.word]&&!conf(x.word,h)&&deP(x.word)}),Math.random);
        if(sp.card&&sp.sent){var oc=pick(Object.keys(SP).filter(function(k){return SP[k].card&&SP[k].sent&&SP[k].w&&SP[k].w!==h&&!conf(SP[k].w,h)&&k.split('_')[1]===e.key.split('_')[1]}),Math.random);st=oc?SP[oc].sent:tr}
        else if(deWhereS(e)){var ks=['on','under','in','next'].filter(function(k){return k!==e.relKind});st=deCap(h)+' ist '+deWhere(e,pick(ks,Math.random))+'.'}
        else st=o?'Das ist '+deEin(o.word)+'.':tr;if(st===tr)okS=true}
      return {render:function(){panel.innerHTML=head(t,'<span class="hz">'+esc(st)+'</span> '+spk(st),'Schau auf das Markierte. Stimmt das?')+opts(['richtig','falsch']);bindSpk(panel);pic.mark(e);if(S.set.speak)say(st);
        bind(okS?'richtig':'falsch',function(ok){rec(h,ok,1,t);fb(ok,(okS?'Das stimmt: ':'Richtig ist: ')+'<span class="hz">'+esc(tr)+'</span>')})}}}
    if(t==='build'){var sp2=SP[e.key],ti=sp2.tiles,bt=shuffle(ti.map(function(x,k){return k})),built=[];
      return {render:function(){panel.innerHTML=head(t,'Bilde den Satz','Tippe die Wörter in der richtigen Reihenfolge an – der Satz zum markierten Bild.')+'<div class="build" id="bd"><span class="ph">…</span></div><div class="tiles">'+bt.map(function(k){return '<button class="tile" data-k="'+k+'">'+esc(ti[k])+'</button>'}).join('')+'</div><div class="row"><button class="ghost" id="undo">⌫ Zurück</button><button class="pri" id="chk">Prüfen</button></div><div id="fb" class="fb"></div>';pic.mark(e);
        function draw(){$('#bd').innerHTML=built.length?built.map(function(k){return '<span class="bt">'+esc(ti[k])+'</span>'}).join(' '):'<span class="ph">…</span>';$$('.tile',panel).forEach(function(b){b.disabled=built.indexOf(+b.dataset.k)>=0||!!panel.dataset.lock})}
        $$('.tile',panel).forEach(function(b){b.addEventListener('click',function(){if(panel.dataset.lock)return;built.push(+b.dataset.k);draw()})});$('#undo').addEventListener('click',function(){if(panel.dataset.lock)return;built.pop();draw()});
        $('#chk').addEventListener('click',function(){if(panel.dataset.lock||!built.length)return;panel.dataset.lock=1;var ok=built.map(function(k){return ti[k]}).join(' ')===ti.join(' ');rec(h,ok,2,t);say(sp2.sent);draw();fb(ok,'<span class="hz">'+esc(sp2.sent)+'</span><br>'+full(h))})}}}
    return {render:function(){i++;next()}}}
  c.redraw=function(){};next()};
/* ▶ Heute: reviews, new words and mistakes, all in pictures */
runToday=function(only){var stages=[],rounds={};TODAY={stage:'',left:0,t0:Date.now(),words:{},tried:{}};
  function head(){var d=dueList().length,m=Object.keys(S.miss).length;return '<div class="todaybar"><b>▶ Heute</b><span>'+esc(TODAY.stage)+'</span><span class="muted">'+d+' fällig · '+newLeft()+' neu · '+m+' Fehler</span><button class="ghost" id="tstop">Stopp</button></div>'}
  function bindStop(){var b=$('#tstop');if(b)b.onclick=function(){TODAY=null;CUR=null;go('review')}}
  function rev(kind){return function(next){var list=(kind==='miss'?Object.keys(S.miss):dueList()).filter(function(h){return PICT[h]});rounds[kind]=(rounds[kind]||0)+1;if(!list.length||rounds[kind]>8)return next();
    TODAY.stage=(kind==='miss'?'Fehler':'Wiederholungen')+' · noch '+list.length;pictureRound(list,function(){rev(kind)(next)},head());bindStop()}}
  function neu(next){var k=newLeft();if(!k)return next();var nw=pickNew(k).filter(function(h){return PICT[h]});if(!nw.length)return next();TODAY.stage='Neue Wörter · '+nw.length;teachPicture(nw,function(){next()},head());bindStop()}
  if(!only||only.indexOf('due')>=0)stages.push(rev('due'));if(!only||only.indexOf('new')>=0)stages.push(neu);if(!only||only.indexOf('miss')>=0||only.indexOf('leech')>=0)stages.push(rev('miss'));
  var si=0;(function run(){if(!TODAY)return;if(si>=stages.length){TODAY=null;CUR={view:'scene',text:1};go('scenes');var d=S.days[today()]||{a:0,c:0};
      $('#v-scenes').innerHTML='<div class="panel done"><h3>Fertig für heute 🎉</h3><p>'+d.a+' Antworten heute · '+(d.a?Math.round(d.c/d.a*100):0)+'% richtig · '+newToday()+' neue Wörter</p><div class="row"><button class="pri" id="tp">Bilder</button></div></div>';$('#tp').onclick=function(){CUR=null;drawScenes()};upd();return}
    stages[si++](run)})()};
/* the modes that need Chinese sentences are not offered here */
var renderSceneViewD=renderSceneView;renderSceneView=function(){if(CUR&&/^(say|desc|hear)$/.test(CUR.mode))CUR.mode='quiz';renderSceneViewD();$$('#v-scenes .seg button').forEach(function(b){if(/^(say|desc|hear)$/.test(b.dataset.m))b.remove()})};
if(typeof PHMODES!=='undefined')PHMODES=PHMODES.filter(function(m){return !/^(say|desc|hear)$/.test(m[0])}).map(function(m){return [m[0],{explore:'Erkunden',quiz:'Üben',match:'Zuordnen'}[m[0]],'',{explore:'Antippen und Wörter ansehen',quiz:'10 gemischte Fragen',match:'Wort und Bild verbinden'}[m[0]]]});
var drawReviewD=drawReview;drawReview=function(){drawReviewD();['rPair','rText','rLeech'].forEach(function(id){var b=$('#'+id);if(b){var c=b.closest('.rc')||b;c.remove()}})};
/* 59 seconds: the word, or its English meaning */
gPhrases=function(inst){return gNamed(inst).filter(function(e){return mean(e.word)}).map(function(e){return {k:'hint',t:mean(e.word),p:'',de:e.word,ok:gByWord(inst,e.word),refs:[],mute:1}})};
(function(){var s=document.createElement('style');s.textContent='.hz{font-family:inherit}.qp{font-size:1.5rem}.chip{font-size:.95rem}@media(max-width:560px){body.zvs .chips.mt{grid-template-columns:repeat(2,minmax(0,1fr))}body.zvs .chips.mt .chip.big{font-size:1rem;min-width:0;overflow-wrap:anywhere}}.wcard .big{font-size:1.9rem;flex-wrap:wrap;overflow-wrap:anywhere}.opt{font-size:1.08rem}svg.pic .tag text{font-size:19px}.py,.pyl{display:none}#setPy,#setTc,label.tog:has(#expy),.phsw[data-sw=py],.phsw[data-sw=tc]{display:none}';document.head.appendChild(s)})();
