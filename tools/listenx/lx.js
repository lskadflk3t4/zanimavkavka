/* ===== 🎧 From your listenings (December 2026) =====
   More exercises for a drill, made from real lines of the recordings (tools/listenx). One extra tab; the drill's own code and progress are not touched.
   LXC: fid data file lx-<fid>.json · lang · tab its name · alone 1 = the page has nothing else. Progress: localStorage 'lx-<fid>'. */
(function(){
var C=window.LXC,HAN=C.lang==='zh',BASE=/\/apps\/[^/]*$/.test(location.pathname)?'../':'',KEY='lx-'+C.fid;
var S;try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){S={}}
S.res=S.res||{};S.o=Object.assign({ans:'mc',tr:1,au:'after'},S.o||{});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
var D=null,R=null,ON=false,box=null,KEYH=null,loading=false;
var q=function(s){return box.querySelector(s)},qa=function(s){return [].slice.call(box.querySelectorAll(s))};
function get(u){var f=function(x){return fetch(x).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};return f(BASE+u).catch(function(){return f(u)})}
function load(){if(D||loading)return;loading=true;get('lx-'+C.fid+'.json').then(function(d){D=d;d.topics.forEach(function(t){t.items.forEach(function(it){var r=d.recs[it.r];it.T=t;it.id=t.id+':'+r[1]+':'+it.s+':'+(it.a!=null?it.a:'b')})});if(ON)home()},function(){loading=false;if(ON)box.innerHTML='<p class="lx-n">These exercises couldn’t be loaded. Open them once online; after that they also work offline.</p>'})}

/* ---------- audio ---------- */
var AU=null,stopAt=null;
function tick(){if(stopAt!=null&&AU&&!AU.paused){if(AU.currentTime>=stopAt){AU.pause();stopAt=null;return}requestAnimationFrame(tick)}}
function play(it){if(!AU){AU=document.createElement('audio');AU.preload='none';box.parentNode.appendChild(AU);AU.addEventListener('timeupdate',function(){if(stopAt!=null&&AU.currentTime>=stopAt){AU.pause();stopAt=null}})}
  var url=D.recs[it.r][2];var go=function(){try{AU.currentTime=Math.max(0,it.s-0.08)}catch(x){}stopAt=it.e+0.2;var p=AU.play();if(p&&p.then)p.then(function(){requestAnimationFrame(tick)},function(){})};
  if(AU._u!==url){AU.src=BASE+url;AU._u=url;AU.addEventListener('loadedmetadata',go,{once:true});AU.load()}else if(AU.readyState>=1)go();else AU.addEventListener('loadedmetadata',go,{once:true})}
function stop(){stopAt=null;try{AU&&AU.pause()}catch(e){}}

/* ---------- mistakes log of the bundle ---------- */
function log(it,ok,given){try{var lg=null;for(var w=window;;w=w.parent){if(w.__dpLog){lg=w.__dpLog;break}if(w===w.parent)break}if(!lg)return;
  var f=window.__dpFID||C.fid,k='lx:'+it.id;if(ok){lg.right({f:f,k:k});return}
  var Q=it.bt?(it.tr||'🎧 '+it.bt.slice().sort().join(' · ')):it.w?it.w.join(HAN?'':' ')+' ← '+it.ans:it.t.slice(0,it.a)+'＿＿'+it.t.slice(it.b);
  lg.wrong({f:f,k:k,q:Q,sub:it.tr||null,a:it.bt||it.w?it.t:it.ans,y:given||null,tl:it.T.n,src:'🎧 '+it.T.n,ex:it.x||''})}catch(e){}}

/* ---------- list of topics ---------- */
function cnt(L){var ok=0,bad=0;L.forEach(function(it){var r=S.res[it.id];if(r>=1)ok++;else if(r===0)bad++});return [ok,bad]}
function all(){return D.topics.reduce(function(a,t){return a.concat(t.items)},[])}
function home(){stop();R=null;KEYH=null;document.body.classList.remove('lx-round');if(!D){box.innerHTML='<p class="lx-n">Loading …</p>';load();return}
  var A=all(),c=cnt(A),O=S.o;
  var chip=function(k,v,l){return '<button type="button" class="lx-chip" data-o="'+k+'" data-v="'+v+'" aria-pressed="'+(String(O[k])===String(v))+'">'+l+'</button>'};
  var ty=A.some(function(it){return it.ty}),tr=A.some(function(it){return it.tr});
  box.innerHTML='<p class="lx-n">'+esc(C.lede||'Real sentences from your recordings, each with its audio.')+'</p>'+
    '<button type="button" class="lx-mix" data-t="*"><span>🔀 Mix everything<small>'+A.length+' exercises · '+D.topics.length+' topics</small></span><b>▶</b></button>'+
    (c[1]?'<button type="button" class="lx-btn lx-miss" data-t="!">↺ Practise mistakes ('+c[1]+')</button>':'')+
    '<div class="lx-list">'+D.topics.map(function(t){var k=cnt(t.items);return '<button type="button" class="lx-row" data-t="'+t.id+'"><span class="lx-t">'+esc(t.n)+'<small>'+esc(t.d)+'</small></span><span class="lx-c">'+k[0]+'/'+t.items.length+'</span><i style="width:'+Math.round(100*k[0]/t.items.length)+'%"></i></button>'}).join('')+'</div>'+
    '<details class="lx-set"'+(S.open?' open':'')+'><summary>⚙︎ Options</summary>'+
      (ty?'<div><span>Answer by</span>'+chip('ans','mc','choosing')+chip('ans','ty','typing')+'</div>':'')+
      (tr?'<div><span>Translation</span>'+chip('tr',1,'show')+chip('tr',0,'after answering')+'</div>':'')+
      '<div><span>Audio</span>'+chip('au','before','play first')+chip('au','after','after answering')+chip('au','off','only on ▶')+'</div></details>';
  qa('[data-t]').forEach(function(b){b.onclick=function(){start(b.dataset.t)}});
  qa('[data-o]').forEach(function(b){b.onclick=function(){var v=b.dataset.v;S.o[b.dataset.o]=b.dataset.o==='tr'?+v:v;save();home()}});
  var d=q('.lx-set');d.addEventListener('toggle',function(){S.open=d.open;save()})}
function start(k){var A=k==='*'||k==='!'?all():D.topics.filter(function(t){return t.id===k})[0].items,L;
  if(k==='!')L=shuffle(A.filter(function(it){return S.res[it.id]===0}));
  else{var fresh=shuffle(A.filter(function(it){return S.res[it.id]==null})),bad=shuffle(A.filter(function(it){return S.res[it.id]===0})),old=shuffle(A.filter(function(it){return S.res[it.id]>=1}));
    if(k==='*'){/* the topics take turns */var by={};fresh.forEach(function(it){(by[it.T.id]=by[it.T.id]||[]).push(it)});fresh=[];var ks=shuffle(Object.keys(by)),more=true;while(more){more=false;ks.forEach(function(x){if(by[x].length){fresh.push(by[x].shift());more=true}})}}
    L=bad.slice(0,3).concat(fresh,bad.slice(3),old)}
  L=shuffle(L.slice(0,10));if(!L.length)return home();R={k:k,L:L,i:0,ok:0,log:[]};document.body.classList.add('lx-round');task()}

/* ---------- one exercise ---------- */
var norm=function(s){s=String(s==null?'':s).toLowerCase().replace(/ё/g,'е').replace(/[.,!?;:«»"„“”()，。！？、；：…]/g,' ').trim().replace(/\s+/g,' ');return HAN?s.replace(/\s/g,''):s};
function src(it){var r=D.recs[it.r];return (C.lang==='ru'?'':r[4]&&r[4]!==r[3]?r[4]+' · ':'')+r[3]}
function task(){stop();KEYH=null;if(R.i>=R.L.length)return done();
  var it=R.L[R.i],kind=it.bt?'build':it.w?'place':S.o.ans==='ty'&&it.ty?'type':'mc',fin=false,o=S.o;
  var trl=it.tr?'<div class="lx-tr">'+esc(it.tr)+'</div>':'';
  var h='<button type="button" class="lx-back">← Topics</button><div class="lx-card"><div class="lx-prog"><span>'+(R.i+1)+' / '+R.L.length+'</span><span class="lx-bar"><i style="width:'+(100*R.i/R.L.length)+'%"></i></span><button type="button" class="lx-pl" title="P">▶ listen</button></div><div class="lx-src">'+esc(it.T.n.split(' · ')[0])+' · '+esc(src(it))+'</div>';
  if(kind==='build')h+='<div class="lx-q">'+(it.tr&&o.tr?esc(it.tr):'Listen, then build the sentence.')+' <small>Two blocks are too many.</small></div><div class="lx-ans"></div><div class="lx-bank"></div>';
  else if(kind==='place')h+='<div class="lx-q">Tap the place for <b>'+esc(it.ans)+'</b></div><div class="lx-slots'+(HAN?' zh':'')+'">'+it.w.map(function(w,i){return '<button type="button" class="lx-s" data-k="'+i+'" aria-label="place '+(i+1)+'">·</button><span>'+esc(w)+'</span>'}).join('')+(/[。？！.?!]$/.test(it.w[it.w.length-1])?'':'<button type="button" class="lx-s" data-k="'+it.w.length+'">·</button>')+'</div>'+(o.tr?trl:'');
  else h+='<div class="lx-x'+(HAN?' zh':'')+'">'+esc(it.t.slice(0,it.a))+(kind==='type'?'<input class="lx-in" autocomplete="off" autocapitalize="off" spellcheck="false" lang="'+C.lang+'" style="width:'+(Math.max(3,it.ans.length)+2)+'ch" aria-label="gap">':'<span class="lx-gap">'+(HAN?'　　':'      ')+'</span>')+esc(it.t.slice(it.b))+'</div>'+(it.h?'<div class="lx-h">'+esc(it.h)+'</div>':'')+(o.tr?trl:'')+
    (kind==='mc'?'<div class="lx-opts'+(HAN?' zh':'')+'">'+shuffle(it.o).map(function(x,i){return '<button type="button" data-v="'+esc(x)+'"><small>'+(i+1)+'</small>'+esc(x)+'</button>'}).join('')+'</div>':'');
  h+='<div class="lx-fb"></div><div class="lx-acts"></div></div>';box.innerHTML=h;
  q('.lx-back').onclick=home;q('.lx-pl').onclick=function(){play(it)};
  var acts=q('.lx-acts'),fb=q('.lx-fb');
  var nxt=function(){R.i++;task()};
  var finish=function(ok,given,msg){if(fin)return;fin=true;var pr=S.res[it.id];S.res[it.id]=ok?(pr===0?1:2):0;save();if(ok)R.ok++;R.log.push([it,ok]);log(it,ok,given);
    fb.innerHTML='<div class="lx-f '+(ok?'ok':'bad')+'"><b>'+(ok?'✓ Right':'✗ '+(msg||'Not quite'))+'</b>'+(kind==='mc'&&ok?'':'<div class="lx-full'+(HAN?' zh':'')+'">'+esc(it.t)+'</div>')+(it.py?'<div class="lx-py">'+esc(it.py)+'</div>':'')+(it.tr&&!(o.tr)?'<div class="lx-tr">'+esc(it.tr)+'</div>':'')+(it.x?'<div class="lx-ex">💡 '+esc(it.x)+'</div>':'')+'</div>';
    acts.innerHTML='<button type="button" class="lx-btn pri lx-next">'+(R.i+1<R.L.length?'Next →':'Finish')+'</button>';var n=q('.lx-next');n.onclick=nxt;try{n.focus({preventScroll:true})}catch(e){}
    if(o.au!=='off')play(it);var r=n.getBoundingClientRect();if(r.bottom>innerHeight)n.scrollIntoView({block:'end'})};
  var skip='<button type="button" class="lx-btn lx-show">Show</button>';
  if(kind==='mc'){acts.innerHTML=skip;q('.lx-show').onclick=function(){reveal();finish(false,'','Here it is')};
    var reveal=function(){qa('.lx-opts button').forEach(function(b){b.disabled=true;if(b.dataset.v===it.o[0])b.classList.add('ok')});var g=q('.lx-gap');g.textContent=it.ans;g.classList.add('on')};
    qa('.lx-opts button').forEach(function(b){b.onclick=function(){if(fin)return;var ok=b.dataset.v===it.o[0];if(!ok)b.classList.add('bad');reveal();finish(ok,b.dataset.v)}});
    KEYH=function(e){if(/^[1-5]$/.test(e.key)&&!fin){var b=qa('.lx-opts button')[+e.key-1];if(b)b.click();return true}if(e.key==='Enter'&&fin){nxt();return true}}}
  if(kind==='type'){var inp=q('.lx-in');acts.innerHTML='<button type="button" class="lx-btn pri lx-ck">Check</button>'+skip;
    var ck=function(v){if(fin)return;var ok=norm(inp.value)===norm(it.ans);if(!v&&!inp.value.trim())return;var g=inp.value;inp.readOnly=true;inp.classList.add(ok?'ok':'bad');finish(ok&&!v,g,v?'Here it is':'')};
    q('.lx-ck').onclick=function(){ck()};q('.lx-show').onclick=function(){ck(1)};setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},30);
    KEYH=function(e){if(e.key==='Enter'){fin?nxt():ck();return true}}}
  if(kind==='place'){acts.innerHTML=skip;var mark=function(){var r=q('.lx-s[data-k="'+it.k+'"]');r.textContent=it.ans;r.classList.add('ok');qa('.lx-s').forEach(function(b){b.disabled=true})};
    q('.lx-show').onclick=function(){mark();finish(false,'','Here it is')};
    qa('.lx-s').forEach(function(b){b.onclick=function(){if(fin)return;var ok=+b.dataset.k===it.k;if(!ok){b.classList.add('bad');b.textContent='✕'}mark();finish(ok,ok?'':'place '+(+b.dataset.k+1),'The speaker put it here')}});
    KEYH=function(e){if(e.key==='Enter'&&fin){nxt();return true}}}
  if(kind==='build'){var T=shuffle(it.bt.map(function(w,i){return {w:w,i:i,p:(it.bp||[])[i]}}).concat(it.d.map(function(w,i){return {w:w,i:-1-i,p:(it.dp||[])[i]}}))),P=[];
    var A=q('.lx-ans'),B=q('.lx-bank');var tile=function(j,c){return '<button type="button" class="lx-tile'+(HAN?' zh':'')+(c||'')+'" data-j="'+j+'">'+esc(T[j].w)+(HAN&&T[j].p?'<small>'+esc(T[j].p)+'</small>':'')+'</button>'};
    var draw=function(){A.innerHTML=P.map(function(j){return tile(j)}).join('');B.innerHTML=T.map(function(t,j){return tile(j,P.indexOf(j)>=0?' used':'')}).join('');
      [].forEach.call(A.querySelectorAll('.lx-tile'),function(b){b.onclick=function(){if(fin)return;P.splice(P.indexOf(+b.dataset.j),1);fb.innerHTML='';draw()}});
      [].forEach.call(B.querySelectorAll('.lx-tile'),function(b){b.onclick=function(){var j=+b.dataset.j;if(fin||P.indexOf(j)>=0)return;P.push(j);fb.innerHTML='';draw()}})};
    draw();acts.innerHTML='<button type="button" class="lx-btn pri lx-ck">Check</button><button type="button" class="lx-btn lx-cl">Clear</button>'+skip;
    var tries=0,txt=function(L){return norm(L.join(HAN?'':' '))};
    var end=function(ok,g,m){qa('.lx-tile').forEach(function(b){b.disabled=true});finish(ok,g,m)};
    var chk=function(){if(fin||!P.length)return;var my=P.map(function(j){return T[j].w});if(txt(my)===txt(it.bt)){return end(tries===0,tries?my.join(HAN?'':' '):'',tries?'Right, on try '+(tries+1):'')}
      tries++;var same=P.length===it.bt.length&&P.every(function(j){return T[j].i>=0||it.bt.map(norm).indexOf(norm(T[j].w))>=0});
      [].forEach.call(A.querySelectorAll('.lx-tile'),function(b,k){b.classList.add(it.bt[k]!=null&&norm(it.bt[k])===norm(my[k])?'ok':'bad')});
      fb.innerHTML='<div class="lx-f bad"><b>'+(same?'The words are right, the order is different from the recording.':P.length<it.bt.length?'Something is missing or in another place.':'Not quite: a block is wrong or in another place.')+'</b><div class="lx-ex">Green blocks are in place. Tap a block to take it back.'+(same?' Word order can vary: if yours is correct too, count it.':'')+'</div>'+(same?'<button type="button" class="lx-btn lx-mine">Count mine as right</button>':'')+'</div>';
      var mi=q('.lx-mine');if(mi)mi.onclick=function(){end(true,'')}};
    q('.lx-ck').onclick=chk;q('.lx-cl').onclick=function(){if(!fin){P=[];fb.innerHTML='';draw()}};q('.lx-show').onclick=function(){end(false,'','Here it is')};
    KEYH=function(e){if(e.key==='Enter'){fin?nxt():chk();return true}if(e.key==='Backspace'&&!fin&&P.length){P.pop();draw();return true}}}
  if(o.au==='before'||it.au||(kind==='build'&&!(it.tr&&o.tr)))setTimeout(function(){if(ON&&R&&R.L[R.i]===it&&!fin)play(it)},200);
  var top=box.getBoundingClientRect().top;if(top<0||C.alone)window.scrollTo(0,Math.max(0,scrollY+top-8))}
function done(){KEYH=function(e){if(e.key==='Enter'){q('.lx-more').click();return true}};var bad=R.log.filter(function(x){return !x[1]}),k=R.k;document.body.classList.remove('lx-round');
  box.innerHTML='<button type="button" class="lx-back">← Topics</button><div class="lx-card lx-done"><div class="lx-big">'+R.ok+'/'+R.L.length+'</div><div>right first time</div><div class="lx-acts"><button type="button" class="lx-btn pri lx-more">'+(k==='!'?'↺ More mistakes':'Another 10')+'</button>'+(bad.length?'<button type="button" class="lx-btn lx-again">Practise the '+bad.length+' again</button>':'')+'</div><ul>'+R.log.map(function(x){return '<li class="'+(x[1]?'ok':'bad')+'">'+esc(x[0].t)+'</li>'}).join('')+'</ul></div>';
  q('.lx-back').onclick=home;q('.lx-more').onclick=function(){start(k)};var a=q('.lx-again');if(a)a.onclick=function(){R={k:k,L:shuffle(bad.map(function(x){return x[0]})),i:0,ok:0,log:[]};document.body.classList.add('lx-round');task()}}

/* ---------- the extra tab ---------- */
function list(){return [].slice.call(document.querySelectorAll('[role=tablist]')).filter(function(t){return !t.closest('#lx,.dps-tabs,.dpg')&&t.querySelector('[role=tab]')})[0]}
var saved=[];
function on(){var TL=list();if(!TL)return;if(!box.isConnected||box.previousElementSibling!==TL)TL.parentNode.insertBefore(box,TL.nextSibling);
  if(!ON){ON=true;saved=[].slice.call(TL.querySelectorAll('[role=tab]:not(.lx-tab)')).map(function(t){var s=t.getAttribute('aria-selected');t.setAttribute('aria-selected','false');return [t,s]})}
  hide();box.hidden=false;var b=TL.querySelector('.lx-tab');if(b){b.setAttribute('aria-selected','true');var p=b.parentNode;p.scrollLeft=b.offsetLeft-p.offsetLeft}home()}
function hide(){for(var n=box.nextElementSibling;n;n=n.nextElementSibling)if(!/^(SCRIPT|STYLE|AUDIO)$/.test(n.tagName))n.classList.add('lx-hide')}
function off(){if(!ON)return;ON=false;stop();R=null;KEYH=null;document.body.classList.remove('lx-round');box.hidden=true;[].forEach.call(document.querySelectorAll('.lx-hide'),function(n){n.classList.remove('lx-hide')});
  saved.forEach(function(x){if(x[1]!=null)x[0].setAttribute('aria-selected',x[1]);else x[0].removeAttribute('aria-selected')});saved=[];
  var b=document.querySelector('.lx-tab');if(b)b.setAttribute('aria-selected','false')}
/* the grammar drills repeat their tabs in a bar at the bottom of the phone: give ours its icon there too */
function bar(){[].forEach.call(document.querySelectorAll('.bnav button'),function(b){if((b.getAttribute('aria-label')||'')!==C.tab)return;var i=b.querySelector('.bi'),l=b.querySelector('.bl');if(i&&i.textContent!=='🎧')i.textContent='🎧';if(l&&l.textContent!==C.tab.slice(3))l.textContent=C.tab.slice(3)})}
function ensure(){bar();var TL=list();if(!TL||TL.querySelector('.lx-tab'))return;if(ON)off();
  var m=TL.querySelector('[role=tab]'),b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected','false');b.className=(m.className||'').replace(/\b(on|active|sel|selected)\b/g,'')+' lx-tab';b.textContent=C.tab||'🎧 Listenings';
  b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();on()},true);TL.appendChild(b)}
function boot(){box=document.createElement('section');box.id='lx';box.className='lx';
  if(C.alone){document.getElementById('app').appendChild(box);ON=true;home()}
  else{box.hidden=true;ensure();new MutationObserver(function(){ensure();if(ON&&!box.isConnected)off();else if(ON)hide()}).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[role=tab]');if(t&&!t.classList.contains('lx-tab')&&!t.closest('#lx')&&list()&&list().contains(t))off()},true)}
  /* keys belong to the open exercise, not to the drill behind it */
  window.addEventListener('keydown',function(e){if(!ON||e.ctrlKey||e.metaKey||e.altKey)return;var inp=e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if(inp&&!e.target.closest('#lx'))return;if(e.key==='Enter'&&e.target.closest&&e.target.closest('button,summary')&&!e.target.closest('.lx-next'))return;
    if(inp&&e.key!=='Enter')return;
    if(R&&(e.key==='p'||e.key==='P'||e.key===' ')&&!inp&&R.L[R.i]&&!(e.key===' '&&e.target.closest&&e.target.closest('button'))){play(R.L[R.i]);e.preventDefault();e.stopImmediatePropagation();return}
    if(R&&e.key==='Escape'){home();e.preventDefault();e.stopImmediatePropagation();return}
    if(KEYH&&KEYH(e)){e.preventDefault();e.stopImmediatePropagation()}},true)}
var st=document.createElement('style');st.textContent='/*@@CSS@@*/';document.head.appendChild(st);
window.__lx={on:on,off:off,start:function(k){on();start(k)},state:function(){return {R:R,D:D,S:S,ON:ON}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
