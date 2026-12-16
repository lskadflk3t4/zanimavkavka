/* ===== 看图 · Dec 2026: two skills per word, sentence track, sentences in reviews, scene talk, daily limit =====
   1 Recognise ● / produce ●● : a right recognition answer (tap, pick, listen) takes a word to its first step (1 day);
     after that only producing it (typing it from the picture, from a gap sentence or from its meaning) moves it further.
     A recognised word that is due gets production questions in ▶ Heute.
   2 Sentence track: words whose only picture is a symbol card (the w_* card scenes) learn and review through the deck's
     sentences — gap sentence, build the sentence, type the word — with the picture as a hint you can open.
   3 Picture-word reviews add a sentence task (build it / fill the gap) for each word at least every third review.
   4 Scene talk: ▶ Heute ends with three sentences about one picture with today's words, from tiles, then typed or spoken.
   7 Daily time limit and tomorrow's forecast; tone questions skip words the device voice reads wrongly (一, 不, polyphones).
   Code: tools/zhv/skills.js, put into apps/zhv.html by tools/zhv/skills.py. Existing functions are wrapped, not changed. */
if(!S.mig3){Object.keys(S.cards).forEach(function(h){var c=S.cards[h];if(!c.q&&c.ok>0)c.rc=1});S.mig3=1}
if(S.set.dayMin==null)S.set.dayMin=15;
save();
TYPES.ctyp='Wort in den Satz tippen';TYPES.cbuild='Satz bauen';TYPES.prod='Wort abrufen';TYPES.teachS='Neues Wort';TYPES.talk='Bild beschreiben';
try{DPTY.ctyp=TYPES.ctyp;DPTY.cbuild=TYPES.cbuild;DPTY.prod=TYPES.prod;DPTY.talk=TYPES.talk;DPTY.context=DPTY.context||'Lückensatz';DPTY.h2m=DPTY.h2m||'Wort → Bedeutung'}catch(e){}

/* ---------- which scenes show a word; sentence-track words ---------- */
var SKBY={},W_ONLY={};
SCENES.forEach(function(sc){(SCENEWORDS[sc.id]||[]).forEach(function(h){(SKBY[h]=SKBY[h]||[]).push(sc.id)})});
Object.keys(SKBY).forEach(function(h){if(WORDS[h]&&SKBY[h].every(function(id){return id.indexOf('w_')===0})&&clozeFor(h).length)W_ONLY[h]=1});
function sentTrack(h){return !!W_ONLY[h]}
function isPicWord(h){return !!PICT[h]&&!W_ONLY[h]}
function rcOf(h){var c=S.cards[h];return !!(c&&!c.q&&c.rc)}
/* ready to be asked to produce it: recognised and not just forgotten (a mistake sends it back to recognising first) */
function prodReady(h){var c=S.cards[h];return rcOf(h)&&c.n>=1}
function skill(h){var c=S.cards[h];if(!c||c.q||!c.rc)return 0;return c.pd?2:1}
function skDots(h){var k=skill(h);return '<span class="skd" title="'+(k===2?'erkannt und selbst abgerufen':k===1?'erkannt – noch nicht selbst abgerufen':'noch nicht gelernt')+'">'+(k>=1?'●':'○')+(k>=2?'●':'○')+'</span>'}

/* ---------- 1 · grading: recognition holds a recognised word, production moves it ---------- */
var grade0=grade;
grade=function(h,ok,q,type){if(!WORDS[h])return;var c=S.cards[h],now=Date.now();
  if(TODAY&&TODAY.words)TODAY.words[h]=1;
  if(ok&&(q||0)<2&&c&&!c.q&&c.rc&&c.n>=1&&c.d<=now){
    dpGrade(h,ok,type);c.s++;c.t=now;c.ok++;c.st=(c.st||0)+1;
    var d=S.days[today()]=S.days[today()]||{a:0,c:0,n:0,ty:{}};d.a++;d.c++;var t=d.ty[type]=d.ty[type]||[0,0];t[0]++;t[1]++;
    if(S.miss[h]){S.miss[h]--;if(S.miss[h]<=0)delete S.miss[h]}
    save();upd();return}
  grade0(h,ok,q,type);c=S.cards[h];if(!c)return;
  if(ok){c.rc=1;if((q||0)>=2)c.pd=(c.pd||0)+1}
  if(/^(context|cbuild|ctyp)$/.test(type))c.cx=0;
  save()};

/* ---------- 7 · tone questions only for words the device voice reads right ---------- */
var POLY='了着得地的还行长重只都为乐好数觉种传少要应当便降角和差相发干分空量调教背倒假间落难省朝漂薄露';
function ttsRisky(h){h=String(h||'');return /[一不]/.test(h)||(h.length===1&&POLY.indexOf(h)>=0)}
var buildQuiz0=buildQuiz;
buildQuiz=function(inst,targets,n,allow){return buildQuiz0(inst,targets,n,allow).map(function(it){return it.type==='tone'&&it.e&&ttsRisky(it.e.word)?{type:'listen',e:it.e}:it})};
var okPair0=okPairWord;okPairWord=function(h){return okPair0(h)&&!ttsRisky(h)};

/* ---------- small helpers ---------- */
function skNorm(t){return String(t||'').replace(/[\s，。？！：；、…,.!?"“”‘’（）()「」·-]/g,'')}
function skAccept(a,h){a=String(a||'').trim();return !!a&&(skNorm(a)===skNorm(h)||(!!normPy(a)&&normPy(a)===normPy(W(h).p)))}
function simWords(h,k,avoid){var w0=W(h),c=w0.c[0],L=h.length;var pool=WLIST.filter(function(w){return w.deck&&!w.s&&w.h!==h&&!isSent(w.h)&&(!avoid||avoid.indexOf(w.h)<0)});
  var same=pool.filter(function(w){return w.h.length===L&&w.c.indexOf(c)>=0}),len=pool.filter(function(w){return w.h.length===L&&same.indexOf(w)<0});
  return shuffle(same).concat(shuffle(len)).map(function(w){return w.h}).slice(0,k)}
function segTiles(sent,h){var body=skNorm(sent),out=[],i=0;
  while(i<body.length){if(h&&body.indexOf(h,i)===i){out.push(h);i+=h.length;continue}
    var hit='';for(var L=Math.min(4,body.length-i);L>1;L--){var x=body.substr(i,L);if(x!==h&&(WORDS[x]||TILEPY[x])){hit=x;break}}
    if(!hit)hit=body.charAt(i);out.push(hit);i+=hit.length}
  /* at most 8 tiles: join neighbouring short tiles (never the word itself) */
  while(out.length>8){var best=-1;for(var k=0;k<out.length-1;k++){if(out[k]===h||out[k+1]===h)continue;if(best<0||out[k].length+out[k+1].length<out[best].length+out[best+1].length)best=k}
    if(best<0)break;out.splice(best,2,out[best]+out[best+1])}
  return out}
function exFor(h){var L=clozeFor(h);return L.length?pick(L,Math.random):null}
function hintPic(h){var ids=SKBY[h]||[];if(!ids.length)return '';var sc=sceneById(ids[0]);if(!sc)return '';
  try{var inst=generate(sc,Math.floor(Math.random()*1e9),[h]);var e=inst.els.filter(function(x){return (nameOf(x)===h||x.actW===h)&&x.box})[0];if(!e)return '';
    var b=e.box,p=36,vb=[b[0]-p,b[1]-p,b[2]+2*p,b[3]+2*p];
    return '<svg class="hintpic" viewBox="'+vb.join(' ')+'" role="img" aria-label="Bild">'+renderScene(inst)+'</svg>'}catch(x){return ''}}

/* ---------- 2/3 · rounds with sentences: teach, gap (choose), build, type the word, recall from the meaning ---------- */
function srRound(items,done,opt){opt=opt||{};var v=$('#v-scenes'),i=0,log=[];
  items=items.filter(function(it){return WORDS[it.h]});if(!items.length){done&&done();return}
  CUR={view:'scene',text:1};go('scenes');
  function shell(t,body){return (opt.head||'')+'<div class="panel" id="panel"><div class="qh"><span class="qn">'+(i+1)+' / '+items.length+'</span><span class="qt">'+esc(TYPES[t]||t)+'</span></div>'+body+'<div id="fb" class="fb"></div></div>'}
  function rec(h,ok,q,t){log.push({h:h,ok:ok});grade(h,ok,q,t)}
  function fb(ok,h,html){var f=$('#fb');f.className='fb '+(ok?'ok':'bad');f.innerHTML=(ok?'✓ 对了！ ':'✗ ')+html+(isLeech(h)?memHelp(h):'')+' <button class="pri" id="nx">Weiter →</button>';bindSpk(f);
    $('#nx').addEventListener('click',function(){i++;next()});try{$('#nx').focus({preventScroll:true})}catch(e){}}
  function exHTML(ex,h){return '<span class="hz">'+esc(ex[0])+'</span> '+spkB(ex[0])+(ex[1]?'<br><small>'+toneHTML(ex[1])+'</small>':'')+(ex[2]?'<br><small>'+esc(ex[2])+'</small>':'')}
  function gapHTML(ex,h){return esc(ex[0]).split(esc(h)).join('<span class="gap">＿＿</span>')}
  function hintRow(h,more){return '<div class="row skhint">'+(more||'')+(SKBY[h]?'<button class="ghost" type="button" id="hpic">🖼 Bild als Hilfe</button>':'')+'</div><div id="hpv"></div>'}
  function bindHint(h,onUse){var b=$('#hpic');if(b)b.onclick=function(){$('#hpv').innerHTML=hintPic(h)||'<p class="muted">Kein Bild.</p>';b.disabled=true;onUse&&onUse()}}
  function typeTask(h,t,prompt,ex){var helped=false;
    $('#v-scenes').innerHTML=shell(t,prompt+'<form class="tin" id="f"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="汉字 oder Pinyin"><button class="pri">Prüfen</button></form>'+
      hintRow(h,'<button class="ghost" type="button" id="hpy">💡 Anfang zeigen</button>'));
    bindHint(h,function(){helped=true});
    $('#hpy').onclick=function(){helped=true;var p=W(h).p.split(/\s+/)[0]||'';$('#hpv').insertAdjacentHTML('beforeend','<p class="muted">'+esc(p.charAt(0))+'… · '+h.length+' Zeichen · '+esc(mean(h))+'</p>');this.disabled=true};
    $('#f').addEventListener('submit',function(e){e.preventDefault();var P=$('#panel');if(P.dataset.lock)return;var a=$('#ans').value.trim();if(!a)return;P.dataset.lock=1;
      var ok=skAccept(a,h);rec(h,ok,ok?(helped?1:2):0,t);say(ex?ex[0]:h);
      fb(ok,h,wordChip(h)+' — '+esc(mean(h))+(ex?'<br>'+exHTML(ex,h):'')+(ok?(helped?'<br><small>Mit Hilfe – zählt als erkannt.</small>':''):'<br><small>Du hast geschrieben: '+esc(a)+'</small>'))});
    setTimeout(function(){try{$('#ans').focus({preventScroll:true})}catch(x){}},40)}
  function choice(os,correct,fmt,cb){return '<div class="opts">'+os.map(function(o,k){return '<button class="opt" data-v="'+esc(o)+'"><kbd>'+(k+1)+'</kbd>'+fmt(o)+'</button>'}).join('')+'</div>'}
  function bindChoice(correct,cb){$$('#panel .opt').forEach(function(b){b.addEventListener('click',function(){var P=$('#panel');if(P.dataset.lock)return;P.dataset.lock=1;var ok=b.dataset.v===correct;
      b.classList.add(ok?'ok':'bad');$$('#panel .opt').forEach(function(x){if(x.dataset.v===correct)x.classList.add('ok');x.disabled=true});cb(ok)})})}
  function render(it){var h=it.h,t=it.t,ex=exFor(h);
    if((t==='context'||t==='cbuild'||t==='ctyp')&&!ex)t=rcOf(h)?'prod':'h2m';
    if(t==='teachS'){introduce(h);save();var exs=examplesFor(h).slice(0,2);
      $('#v-scenes').innerHTML=shell(t,'<div class="wcard"><div class="big">'+wordChip(h,'tgt')+' '+spkB(h,1)+'</div><div class="mn">'+esc(mean(h))+' <small class="muted">'+esc(lvlTxt(h))+'</small></div>'+
        exs.map(function(x){return '<p>'+exHTML(x,h)+'</p>'}).join('')+'</div>'+hintRow(h)+'<div class="row"><button class="pri" id="go">Weiter →</button></div>');
      bindSpk($('#v-scenes'));bindHint(h);if(S.set.speak)say(h);$('#go').onclick=function(){i++;next()};return}
    if(t==='h2m'){var ds=simWords(h,3).map(function(x){return mean(x)}),os=shuffle(ds.concat([mean(h)]));
      $('#v-scenes').innerHTML=shell(t,'<div class="qp">'+wordChip(h,'tgt')+' '+spkB(h)+'</div><div class="qs">Was bedeutet das?</div>'+choice(os,mean(h),function(o){return esc(o)}));bindSpk($('#v-scenes'));
      bindChoice(mean(h),function(ok){rec(h,ok,1,t);say(h);fb(ok,h,wordChip(h)+' — '+esc(mean(h)))});return}
    if(t==='context'){var os2=shuffle(simWords(h,8,[]).filter(function(o){return ex[0].indexOf(o)<0}).slice(0,3).concat([h]));
      $('#v-scenes').innerHTML=shell(t,'<div class="qp ctx">'+gapHTML(ex,h)+'</div><div class="qs">'+esc(ex[2]||'')+'</div>'+choice(os2,h,function(o){return '<span class="hz">'+esc(o)+'</span>'}));
      bindChoice(h,function(ok){rec(h,ok,1,t);say(ex[0]);fb(ok,h,exHTML(ex,h)+'<br>'+wordChip(h)+' — '+esc(mean(h)))});return}
    if(t==='cbuild'){var tiles=segTiles(ex[0],h),ans=tiles.join(''),ext=simWords(h,2,tiles),bt=shuffle(tiles.concat(ext)),built=[];
      $('#v-scenes').innerHTML=shell(t,'<div class="qp" style="font-size:1.05rem">'+esc(ex[2]||mean(h))+'</div><div class="qs">Bau den Satz mit <span class="hz">'+esc(h)+'</span> — zwei Kärtchen gehören nicht dazu.</div>'+
        '<div class="build" id="bd"><span class="ph">Kärtchen der Reihe nach antippen…</span></div><div class="tiles">'+bt.map(function(x,k){return '<button class="tile" data-k="'+k+'">'+esc(x)+(S.set.py&&tilePy(x)?'<small class="tpy">'+toneHTML(tilePy(x))+'</small>':'')+'</button>'}).join('')+'</div>'+
        '<div class="row"><button class="ghost" id="undo">⌫ Zurück</button><button class="pri" id="chk">Prüfen</button></div>');
      function draw(){$('#bd').innerHTML=built.length?built.map(function(k){return '<span class="bt">'+esc(bt[k])+'</span>'}).join(''):'<span class="ph">Kärtchen der Reihe nach antippen…</span>';$$('.tiles .tile').forEach(function(b){b.disabled=built.indexOf(+b.dataset.k)>=0})}
      $$('.tiles .tile').forEach(function(b){b.onclick=function(){if($('#panel').dataset.lock)return;built.push(+b.dataset.k);draw()}});
      $('#undo').onclick=function(){if($('#panel').dataset.lock)return;built.pop();draw()};
      $('#chk').onclick=function(){var P=$('#panel');if(P.dataset.lock||!built.length)return;P.dataset.lock=1;var a=built.map(function(k){return bt[k]}).join(''),ok=a===ans;rec(h,ok,1,t);say(ex[0]);fb(ok,h,exHTML(ex,h))};return}
    if(t==='ctyp'){typeTask(h,t,'<div class="qp ctx">'+gapHTML(ex,h)+'</div><div class="qs">'+esc(ex[2]||'')+' · Welches Wort fehlt? Tipp es ein.</div>',ex);return}
    /* prod: from the meaning */
    typeTask(h,'prod','<div class="qp" style="font-size:1.35rem">'+esc(mean(h))+'</div><div class="qs">Wie heißt das auf Chinesisch? '+(ex&&ex[2]?'<br><small>z. B.: '+esc(ex[2])+'</small>':'')+'</div>',ex)}
  function next(){if(i>=items.length)return finish();render(items[i])}
  function finish(){var ok=log.filter(function(x){return x.ok}).length;
    $('#v-scenes').innerHTML=(opt.head||'')+'<div class="panel done"><h3>'+(log.length&&ok===log.length?'完美！':'Fertig')+'</h3><p>'+ok+' / '+log.length+' richtig</p><ul class="rev">'+log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' '+wordChip(x.h)+' '+skDots(x.h)+' <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul><div class="row"><button class="pri" id="again">'+(opt.nextLabel||'Weiter →')+'</button></div></div>';
    $('#again').addEventListener('click',function(){if(done)done();else{CUR=null;go('review')}})}
  next()}

/* ---------- 1 · production with the picture: the thing is marked, you type its name ---------- */
function prodPicture(list,done,head){var tg={};list.forEach(function(h){tg[h]=1});var sc=bestScene(tg);if(!sc){done(list);return}
  var inst=generate(sc,Math.floor(Math.random()*1e9),list),q=[],got={};
  inst.els.forEach(function(e){
    if(e.t==='sp'&&e.uniq&&!e.nohs&&e.box&&tg[e.word]&&!got[e.word]&&!isSent(e.word)&&!(SP[e.key]&&SP[e.key].zone&&inst.v)){q.push({type:'type',e:e});got[e.word]=1}
    else if(e.t==='person'&&e.uniq&&e.box&&e.actW&&tg[e.actW]&&!got[e.actW]&&WORDS[e.actW]&&WORDS[e.role]){q.push({type:'describe',e:e});got[e.actW]=1}});
  var rest=list.filter(function(h){return !got[h]});if(!q.length){done(list);return}
  CUR={view:'scene',mode:'quiz',targets:tg,inst:inst};go('scenes');
  $('#v-scenes').innerHTML=(head||'')+'<div class="sbody"><div id="picHost"></div><div id="panel" class="panel"></div></div>';
  quiz(shuffle(q).slice(0,10),function(){done(rest)},{nextLabel:'Weiter →',head:'',allow:allowFor(tg)})}

/* ---------- 4 · scene talk: three sentences about one picture, from tiles, then typed or spoken ---------- */
function talkRound(words,done,head){var tg={};words.filter(isPicWord).forEach(function(h){tg[h]=1});var ks=Object.keys(tg);if(ks.length<1){done();return}
  var sc=bestScene(tg);if(!sc){done();return}var inst=generate(sc,Math.floor(Math.random()*1e9),ks);
  var all=descItems(inst).filter(function(x){return x.tiles&&x.tiles.length>=3&&x.tiles.length<=8});
  var mine=shuffle(all.filter(function(x){return tg[x.h]||x.tiles.some(function(t){return tg[t]})})),q=[],seen={};
  mine.concat(shuffle(all)).forEach(function(x){var k=x.tiles.join('');if(q.length<3&&!seen[k]&&!seen['h'+x.h]){seen[k]=1;seen['h'+x.h]=1;q.push(x)}});
  if(!q.length){done();return}
  CUR={view:'scene',mode:'talk',targets:tg,inst:inst};go('scenes');
  var v=$('#v-scenes');v.innerHTML=(head||'')+'<div class="sbody"><div id="picHost"></div><div id="panel" class="panel"></div></div>';
  var panel=$('#panel'),pic=Pic($('#picHost'),inst,{onTap:function(){}});pic.labels(false);var i=0,log=[];
  function pyOf(tiles){var p=tiles.map(tilePy);return p.every(Boolean)?p.join(' '):''}
  function okText(a,x){var A=[x.tiles.join('')].concat(x.alts||[]);return A.some(function(s){return skNorm(a)===skNorm(s)})||(pyOf(x.tiles)&&normPy(a)===normPy(pyOf(x.tiles)))}
  function close(a,x){var s=skNorm(x.tiles.join('')),b=skNorm(a),m=0;for(var k=0;k<s.length;k++)if(b.indexOf(s.charAt(k))>=0)m++;return s.length&&m/s.length>=.8&&Math.abs(b.length-s.length)<=2}
  function headQ(step){return '<div class="qh"><span class="qn">Satz '+(i+1)+' / '+q.length+' · '+(step===1?'mit Kärtchen':'ohne Kärtchen')+'</span><span class="qt">🗣 '+esc(TYPES.talk)+'</span></div><div class="qs">'+esc(q[i].de||'')+'</div>'}
  function mark(x){pic.clear();[x.e,x.e2,x.e3].forEach(function(e){if(e&&e.box)pic.mark(e)})}
  function step1(){var x=q[i];mark(x);var ext=(x.extra||[]).filter(function(t){return x.tiles.indexOf(t)<0}).slice(0,2),bt=shuffle(x.tiles.concat(ext)),built=[];
    panel.innerHTML=headQ(1)+'<div class="build" id="bd"><span class="ph">Kärtchen der Reihe nach antippen…</span></div><div class="tiles">'+bt.map(function(t,k){return '<button class="tile" data-k="'+k+'">'+esc(t)+(S.set.py&&tilePy(t)?'<small class="tpy">'+toneHTML(tilePy(t))+'</small>':'')+'</button>'}).join('')+'</div><div class="row"><button class="ghost" id="undo">⌫ Zurück</button><button class="pri" id="chk">Prüfen</button></div><div id="fb" class="fb"></div>';
    function draw(){$('#bd').innerHTML=built.length?built.map(function(k){return '<span class="bt">'+esc(bt[k])+'</span>'}).join(''):'<span class="ph">Kärtchen der Reihe nach antippen…</span>';$$('#panel .tile').forEach(function(b){b.disabled=built.indexOf(+b.dataset.k)>=0})}
    $$('#panel .tile').forEach(function(b){b.onclick=function(){if(panel.dataset.lock)return;built.push(+b.dataset.k);draw()}});$('#undo').onclick=function(){if(!panel.dataset.lock){built.pop();draw()}};
    $('#chk').onclick=function(){if(panel.dataset.lock||!built.length)return;panel.dataset.lock=1;var a=built.map(function(k){return bt[k]}).join(''),ok=okText(a,x);grade(x.h,ok,1,'talk');var s=x.tiles.join('');say(s);
      var f=$('#fb',panel);f.className='fb '+(ok?'ok':'bad');f.innerHTML=(ok?'✓ 对了！ ':'✗ So: ')+hzs(s+'。')+' '+spkB(s)+(pyOf(x.tiles)?'<br><small>'+toneHTML(pyOf(x.tiles))+'</small>':'')+' <button class="pri" id="nx">Jetzt ohne Kärtchen →</button>';bindSpk(f);
      $('#nx').onclick=function(){delete panel.dataset.lock;step2()}}}
  function step2(){var x=q[i];panel.innerHTML=headQ(2)+'<form class="tin" id="tf"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="汉字 oder Pinyin"><button class="pri">Prüfen</button></form>'+(SRX?'<div class="row"><button class="ghost" type="button" id="mic">🎤 Sprechen</button></div>':'')+'<div id="fb" class="fb"></div>';
    function check(a,spoken){if(panel.dataset.lock)return;panel.dataset.lock=1;var ok=spoken?(okText(a,x)||close(a,x)):okText(a,x);grade(x.h,ok,ok?2:0,'talk');log.push({h:x.tiles.join('')+'。',ok:ok});var s=x.tiles.join('');say(s);
      var f=$('#fb',panel);f.className='fb '+(ok?'ok':'bad');f.innerHTML=(ok?'✓ 对了！ ':'✗ Nicht ganz. ')+hzs(s+'。')+' '+spkB(s)+(ok?'':'<br><small>'+(spoken?'Gehört':'Du hast geschrieben')+': '+esc(a)+'</small>')+' <button class="pri" id="nx">'+(i+1<q.length?'Nächster Satz →':'Fertig →')+'</button>';bindSpk(f);
      $('#nx').onclick=function(){delete panel.dataset.lock;i++;if(i<q.length)step1();else finish()}}
    $('#tf').addEventListener('submit',function(e){e.preventDefault();var a=$('#ans').value.trim();if(a)check(a,false)});
    var m=$('#mic');if(m)m.onclick=function(){try{var r=new SRX();r.lang='zh-CN';r.interimResults=false;r.maxAlternatives=1;m.textContent='🎤 …';
      r.onresult=function(ev){var t=ev.results[0][0].transcript;$('#ans').value=t;check(t,true)};r.onend=function(){m.textContent='🎤 Sprechen'};r.onerror=function(){m.textContent='🎤 Sprechen'};r.start()}catch(e){}};
    setTimeout(function(){try{$('#ans').focus({preventScroll:true})}catch(x){}},40)}
  function finish(){pic.clear();pic.labels(true);var ok=log.filter(function(x){return x.ok}).length;
    panel.innerHTML='<div class="done"><h3>🗣 '+ok+' / '+log.length+'</h3><ul class="rev">'+log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' <span class="hz">'+esc(x.h)+'</span></li>'}).join('')+'</ul><div class="row"><button class="pri" id="tdone">Weiter →</button></div></div>';
    $('#tdone').onclick=function(){done()}}
  step1()}

/* ---------- ▶ Heute with all of the above ---------- */
function forecast(){var t1=sod()+2*DAY,n=Object.keys(S.cards).filter(function(h){var c=S.cards[h];return !c.q&&c.d<t1}).length,nw=Math.min(S.set.newPerDay,levelLeft());
  return {due:n,nw:nw,min:Math.max(1,Math.round((n*15+nw*50)/60))}}
runToday=function(only){var stages=[];TODAY={stage:'',left:0,t0:Date.now(),words:{},tried:{},cut:0};
  function minsLeft(){return S.set.dayMin?Math.max(0,Math.ceil((TODAY.t0+S.set.dayMin*60000-Date.now())/60000)):null}
  function timeUp(){return !!S.set.dayMin&&!only&&Date.now()-TODAY.t0>S.set.dayMin*60000}
  function head(){var d=dueList().length,m=Object.keys(S.miss).length,ml=minsLeft();return '<div class="todaybar"><b>▶ Heute</b><span>'+esc(TODAY.stage)+'</span><span class="muted">'+d+' fällig · '+newLeft()+' neu übrig · '+m+' Fehler'+(ml!=null&&!only?' · noch '+ml+' Min.':'')+'</span><button class="ghost" id="tstop">Stopp</button></div>'}
  function bindStop(){var b=$('#tstop');if(b)b.onclick=function(){TODAY=null;CUR=null;go('review')}}
  function picOK(h){return isPicWord(h)&&(TODAY.tried[h]||0)<2}
  function afterPic(L,cb){L.forEach(function(h){TODAY.tried[h]=(TODAY.tried[h]||0)+1});
    var ctx=L.filter(function(h){var c=S.cards[h];if(!c||!clozeFor(h).length)return false;c.cx=c.cx==null?3:c.cx+1;return c.cx>=3});save();
    if(!ctx.length||timeUp())return cb();TODAY.stage='Im Satz · '+ctx.length;
    srRound(shuffle(ctx).slice(0,5).map(function(h){return {h:h,t:prodReady(h)?'cbuild':'context'}}),cb,{head:head()});bindStop()}
  function reviewStage(kind){return function(next){var rounds=0;
    (function loop(){if(!TODAY)return;if(timeUp()){TODAY.cut=1;return next()}
      var list=kind==='miss'?Object.keys(S.miss).filter(function(h){return WORDS[h]}):dueList();if(!list.length||++rounds>(kind==='miss'?6:12))return next();
      TODAY.stage=(kind==='miss'?'Fehler':'Wiederholungen')+' · noch '+list.length;
      var recP=list.filter(function(h){return !prodReady(h)&&picOK(h)}),proP=list.filter(function(h){return prodReady(h)&&picOK(h)}),txt=list.filter(function(h){return !picOK(h)});
      if(proP.length){var L=proP.slice(0,10);TODAY.stage+=' · selbst benennen';prodPicture(L,function(rest){rest.forEach(function(h){TODAY.tried[h]=9});
          var go2=function(){afterPic(L.filter(function(h){return rest.indexOf(h)<0}),loop)};
          if(rest.length){srRound(rest.map(function(h){return {h:h,t:'prod'}}),go2,{head:head()});bindStop()}else go2()},head());bindStop();return}
      if(recP.length){var L2=recP.slice(0,10);pictureRound(L2,function(){afterPic(L2,loop)},head());bindStop();return}
      var T=txt.slice(0,10);TODAY.stage+=' · im Satz';
      srRound(T.map(function(h){return {h:h,t:prodReady(h)?(clozeFor(h).length?'ctyp':'prod'):(clozeFor(h).length?'context':'h2m')}}),function(){T.forEach(function(h){TODAY.tried[h]=(TODAY.tried[h]||0)+1});loop()},{head:head()});bindStop()})()}}
  function newStage(next){if(timeUp()){TODAY.cut=1;return next()}var k=newLeft();if(!k)return next();var nw=pickNew(k);if(!nw.length)return next();
    var pictL=nw.filter(isPicWord),sentL=nw.filter(function(h){return !isPicWord(h)});
    function doSent(rest){var tl=sentL.concat(rest||[]);if(!tl.length)return next();TODAY.stage='Neue Wörter im Satz · '+tl.length;
      var items=[];tl.forEach(function(h){items.push({h:h,t:'teachS'})});shuffle(tl).forEach(function(h){items.push({h:h,t:clozeFor(h).length?'context':'h2m'})});
      srRound(items,next,{head:head()});bindStop()}
    if(pictL.length){TODAY.stage='Neue Wörter · '+pictL.length;teachPicture(pictL,doSent,head());bindStop()}else doSent([])}
  if(!only||only.indexOf('due')>=0)stages.push(reviewStage('due'));
  if(!only||only.indexOf('new')>=0)stages.push(newStage);
  if(!only||only.indexOf('miss')>=0)stages.push(reviewStage('miss'));
  if(only&&only.indexOf('leech')>=0)stages.push(function(next){var L=leeches().slice(0,12);if(!L.length)return next();TODAY.stage='Schwere Wörter · '+L.length;
    srRound(L.map(function(h){return {h:h,t:clozeFor(h).length?'ctyp':'prod'}}),next,{head:head()});bindStop()});
  if(!only)stages.push(function(next){if(TODAY.cut)return next();var ws=Object.keys(TODAY.words).filter(isPicWord);if(!ws.length)return next();TODAY.stage='Bild beschreiben';talkRound(ws,next,head());bindStop()});
  var si=0;function run(){if(!TODAY)return;if(si>=stages.length)return finished();var f=stages[si++];f(run)}
  function finished(){var cut=TODAY&&TODAY.cut,ws=TODAY?Object.keys(TODAY.words).filter(isPicWord):[];TODAY=null;CUR={view:'scene',text:1};go('scenes');var d=S.days[today()]||{a:0,c:0},fc=forecast();
    $('#v-scenes').innerHTML='<div class="panel done"><h3>'+(cut?'⏱ Zeit um – gut gemacht!':'今天完成了！Fertig für heute 🎉')+'</h3><p>'+d.a+' Antworten heute · '+(d.a?Math.round(d.c/d.a*100):0)+'% richtig · '+newToday()+' neue Wörter gelernt · '+streakDays()+' Tage in Folge</p>'+
      (cut?'<p class="muted">Dein Tageslimit ('+S.set.dayMin+' Min.) ist erreicht. '+(function(n){return n===1?'1 Wiederholung wartet':n+' Wiederholungen warten'})(dueList().length)+' noch – du kannst weitermachen oder morgen weiter.</p>':'')+
      '<p class="muted">Morgen: etwa <b>'+fc.due+'</b> '+(fc.due===1?'Wiederholung':'Wiederholungen')+(fc.nw?' und bis zu <b>'+fc.nw+'</b> neue Wörter':'')+' · ca. '+fc.min+' Min.</p>'+
      '<p class="muted">'+(Object.keys(S.miss).length?Object.keys(S.miss).length+' Fehler warten: Sie kommen ein paar Minuten nach einer falschen Antwort wieder. ':'')+(levelLeft()?'':'Alle Wörter bis '+lvlName(maxL())+' sind schon eingeführt – stell in „Wiederholen“ ein höheres Niveau ein. ')+'</p>'+
      '<div class="row"><button class="pri" id="tp">Bilder</button>'+(cut?'<button class="ghost" id="tmore">Weitermachen</button>':'')+(cut&&ws.length?'<button class="ghost" id="ttalk">🗣 Bild beschreiben</button>':'')+'<button class="ghost" id="tr">Einstellungen</button></div></div>';
    $('#tp').onclick=function(){CUR=null;drawScenes()};$('#tr').onclick=function(){CUR=null;go('review')};
    if($('#tmore'))$('#tmore').onclick=function(){runToday(['due','miss'])};
    if($('#ttalk'))$('#ttalk').onclick=function(){talkRound(ws,function(){CUR=null;go('scenes');drawScenes()})};upd()}
  run()};

/* ---------- settings, word list and stats ---------- */
var drawReview0=drawReview;
drawReview=function(){drawReview0();var v=$('#v-review'),row=$('.setrow',v),fc=forecast();
  if(row)row.insertAdjacentHTML('beforeend','<label>Zeit pro Tag <select id="dmin">'+[0,10,15,20,30,45].map(function(n){return '<option value="'+n+'"'+(n===(S.set.dayMin||0)?' selected':'')+'>'+(n?n+' Min.':'ohne Limit')+'</option>'}).join('')+'</select></label>');
  var tc=$('.todaycard span',v);if(tc)tc.insertAdjacentHTML('afterend','<small class="muted" style="display:block">Morgen: ~'+fc.due+(fc.due===1?' Wiederholung':' Wiederholungen')+(fc.nw?' + '+fc.nw+' neue':'')+' · ca. '+fc.min+' Min.</small>');
  $$('p.muted',v).forEach(function(p){if(/Richtige Antworten schieben/.test(p.textContent))p.innerHTML='Wörter, die du nur im Erkunden ansiehst, warten als <b>neu</b>; sie zählen nicht als fällig. Jeden Tag bringt <b>Heute</b> deine Wiederholungen, dann bis zu deiner Tageszahl neue Wörter (niedrigstes HSK-Niveau zuerst), dann deine Fehler und zum Schluss 🗣 drei Sätze über ein Bild – bis zu deinem Zeitlimit. Eine richtige Antwort bringt ein neues Wort auf 1 Tag; weiter hinaus (3 Tage, dann × Leichtigkeit) geht es nur mit <b>selbst abgerufenen</b> Antworten (eintippen im Bild, in der Satzlücke oder aus der Bedeutung). Falsch → nach 10 Minuten wieder da, auf der Fehlerliste und zuerst wieder als Erkennen. Ein Wort, das 4-mal falsch war, wird ein <b>schweres Wort</b>: Es bekommt eine Merkhilfe und bleibt höchstens 2 Tage weg, bis du es dreimal hintereinander richtig hast.'});
  var dm=$('#dmin');if(dm)dm.onchange=function(){S.set.dayMin=+this.value;save();drawReview()};
  var ws=Object.keys(S.cards).filter(function(h){return !S.cards[h].q}),r1=ws.filter(function(h){return skill(h)===1}).length,r2=ws.filter(function(h){return skill(h)===2}).length;
  v.insertAdjacentHTML('beforeend','<h3>Erkennen ● und Abrufen ●●</h3><p class="muted"><b>'+r2+'</b> Wörter kannst du selbst abrufen ●●, <b>'+r1+'</b> erkennst du bisher nur ●○. Eine richtige Antwort beim Antippen, Wählen oder Hören bringt ein Wort auf die erste Stufe (1 Tag). Weiter hinaus geht es nur, wenn du es <b>selbst</b> eintippst – im Bild markiert, in einer Satzlücke oder aus der Bedeutung. Fällige Wörter, die du schon erkennst, kommen in ▶ Heute deshalb als Abruf-Fragen. Mit Hilfe (Bild oder Anfang gezeigt) zählt eine Antwort nur als erkannt.</p>'+
    '<p class="muted"><b>'+Object.keys(W_ONLY).length+'</b> Wörter haben nur ein Symbolbild (abstrakte Wörter wie 于是, 减少, 一旦). Sie werden über die Beispielsätze deines Decks gelernt und wiederholt: Lücke füllen, Satz bauen, Wort eintippen; das Bild gibt es als Hilfe. Bildwörter bekommen mindestens jede dritte Wiederholung eine Satzaufgabe. ▶ Heute endet mit 🗣 drei Sätzen über ein Bild mit den Wörtern des Tages.</p>')};
(function(){var wl=null;var mo=new MutationObserver(function(){$$('#wl .wrow').forEach(function(b){if(b.querySelector('.skd'))return;var p=b.querySelector('.pill');if(p)p.insertAdjacentHTML('afterend',skDots(b.dataset.h))})});
  var drawWords0=drawWords;drawWords=function(){drawWords0();var el=$('#wl');if(el&&el!==wl){wl=el;mo.observe(el,{childList:true})}$$('#wl .wrow').forEach(function(b){if(!b.querySelector('.skd')){var p=b.querySelector('.pill');if(p)p.insertAdjacentHTML('afterend',skDots(b.dataset.h))}})}})();
var drawStats0=drawStats;
drawStats=function(){drawStats0();var ws=Object.keys(S.cards).filter(function(h){return !S.cards[h].q}),r1=ws.filter(function(h){return skill(h)===1}).length,r2=ws.filter(function(h){return skill(h)===2}).length;
  var v=$('#v-stats');if(v)v.insertAdjacentHTML('afterbegin','<div class="panel"><b>Erkennen und Abrufen</b><p>●● selbst abrufen: <b>'+r2+'</b> · ●○ nur erkennen: <b>'+r1+'</b> · Satzwörter (nur Symbolbild): '+Object.keys(W_ONLY).filter(function(h){return S.cards[h]&&!S.cards[h].q}).length+' gelernt</p></div>')};
(function(){var st=document.createElement('style');st.textContent='.skd{font-size:.8rem;letter-spacing:1px;color:var(--accent,#2b7a5e);margin-left:6px;white-space:nowrap}.hintpic{display:block;max-width:220px;max-height:220px;margin:8px 0;border-radius:12px;border:1px solid var(--line);background:#fff}.skhint{margin-top:6px}.wcard .big{font-size:2rem}.wcard p{margin:8px 0}';document.head.appendChild(st)})();
