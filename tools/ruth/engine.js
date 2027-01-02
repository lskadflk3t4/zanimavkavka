(function(){
"use strict";
/* ===== Shared engine of Теория · Théorie (tools/ruth/build.py) and Движение · Motion (tools/motion/build.py).
   CFG.meta: key (storage), f (Mistakes-log id), src, langs (false = no Russian/French toggle), ql (language of questions), ui (label overrides). ===== */
var M=CFG.meta||{};
var T={sections:'Разделы · Sections',all:'Все · Tout',none:'Ничего · Rien',perRound:'Заданий за раз · Questions par série',langLbl:'Язык пояснений · Langue des explications',
 langs:[['both','Русский + français'],['ru','Только русский'],['fr','Français seulement']],start:'Начать · Commencer ▶',review:'Повторить · Réviser',due:'к повторению',
 pickSec:'Выберите хотя бы один раздел · Choisissez au moins une section.',check:'Проверить · Vérifier',skip:'Пропустить · Passer',next:'Дальше · Suivant ▶',card:'💡 Карточка · Fiche',
 right:'Верно · Exact',wrong:'Неверно · Inexact',typeHere:'Введите ответ · Tapez la réponse',roundDone:'Серия окончена · Série terminée',again:'Ещё · Encore ▶',
 noMist:'Ошибок нет · Aucune erreur 👍',redo:'Повторить ошибки · Refaire',stSec:'Раздел · Section',stSeen:'Пройдено',stKnown:'Усвоено',stAcc:'Точность',
 stTotal:'Всего ответов · Réponses',stNote:'«Усвоено» = верно дважды подряд · « acquis » = juste deux fois de suite.',buildHint:'Нажимайте на блоки по порядку · Touchez les blocs dans l’ordre',
 h1:'Теория грамматики <small>· Théorie de la grammaire russe</small>',
 exam:'Экзаменационный вопрос: ответьте связным текстом по-русски (10–15 предложений) · Question d’examen : répondez en russe, en texte suivi.',
 taPh:'Ваше объяснение (по-русски или по-французски) · Votre explication (en russe ou en français)',copy:'📋 Скопировать для проверки · Copier pour correction',copied:'✓ Скопировано · Copié',
 copyIntro:'Проверь, пожалуйста, моё объяснение (грамматика русского языка) / Corrige mon explication, s’il te plaît.',copyQ:'Вопрос: ',copyA:'Мой ответ:',
 huntQ:'Find the error and fix it',huntHow:'Tap a wrong word and type the correction. Some sentences are correct.',huntHowP:'Several errors are hidden in this text. Tap each wrong word and type the correction.',huntHowL:'Listen: the voice reads the correct text. Tap the word that differs and type what you heard.',huntLoc:'Tap the part of the sentence where the error is — or ✓ No error.',
 noErr:'✓ No error',fixLbl:'Correction',okFix:'OK',unmark:'Not an error',found:'errors found and fixed',falsePos:'marked by mistake',correctTxt:'Correct',wasRight:'The sentence was correct.',
 typeQ:'What kind of error is it?',nameT:'Name the error type',timed:'⏱ Timed round',timeOff:'off',timeUp:'⏱ Time is up',
 plan:'План ответа · Plan',model:'Образец · Modèle',tick:'Отметьте, что вы сказали · Cochez ce que vous avez dit',assess:'Оценить · Évaluer',need:'нужно · il faut',listen:'🔊'};
if(M.ui)for(var k in M.ui)T[k]=M.ui[k];
var IT=CFG.items,BYID={};IT.forEach(function(x){BYID[x.id]=x});
var SECS=CFG.secs,SEC={};SECS.forEach(function(s){SEC[s.id]=s});
var STORE=(function(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w.localStorage;if(w===w.parent)break}}catch(e){}return window.localStorage})();
var KEY=M.key||'ruth-v1',S;var FID=M.f||'ruth';
function load(){try{S=JSON.parse(STORE.getItem(KEY)||'null')}catch(e){S=null}if(!S||typeof S!=='object')S={};S.it=S.it||{};S.o=S.o||{};S.log=S.log||{}}
function save(){try{STORE.setItem(KEY,JSON.stringify(S))}catch(e){}}
load();var O=S.o;if(!O.secs)O.secs=SECS.map(function(s){return s.id});if(!O.n)O.n=12;if(!O.lang)O.lang='both';if(O.nt==null)O.nt=1;if(O.tm==null)O.tm=0;
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function md(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,'<mark>$1</mark>')}
function today(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[́]/g,'').replace(/[«»"“”.,!?;:]/g,'').replace(/\s+/g,' ').trim()}
function st(id){return S.it[id]||(S.it[id]={b:0,d:0,n:0,w:0,m:0})}
var GAPS=[0,1,3,7,16,35];
function grade(id,ok){var s=st(id);s.n++;if(ok){s.b=Math.min(s.b+1,5);s.d=addDays(GAPS[s.b]);s.m=0}else{s.b=0;s.d=today();s.w++;s.m=1}
  var t=today();S.log[t]=S.log[t]||[0,0];S.log[t][ok?0:1]++;var ks=Object.keys(S.log);if(ks.length>120)delete S.log[ks.sort()[0]];save();head();logShell(id,ok)}
function isDue(id){var s=S.it[id];return !!(s&&s.n&&s.d<=today())}
function dueCount(){return IT.filter(function(x){return isDue(x.id)}).length}
window.__dpDue=dueCount;
function missList(){return IT.filter(function(x){return S.it[x.id]&&S.it[x.id].m})}
function head(){document.getElementById('hDue').textContent=dueCount();var m=missList().length;document.getElementById('hMiss').textContent=m;
  document.getElementById('hSeen').textContent=IT.filter(function(x){return S.it[x.id]&&S.it[x.id].n}).length+'/'+IT.length;
  var b=document.querySelector('[data-tab=mi] .n');b.hidden=!m;b.textContent=m}
function shellW(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
function dpLog(){try{for(var w=window;;w=w.parent){if(w.__dpLog)return w.__dpLog;if(w===w.parent)break}}catch(e){}return null}
var LASTY=null;
function logShell(id,ok){var lg=dpLog();if(!lg)return;var x=BYID[id];if(!x)return;
  try{if(ok){lg.right({f:FID,k:id});return}
    var r={f:FID,k:id,q:plainQ(x),ty:x.sec,tl:SEC[x.sec].t,src:M.src||'Théorie',ex:(x.ex&&(x.ex.fr||x.ex.ru))||''};
    if(x.k==='mc'){r.opts=x.opts.map(function(o){return o.ru});r.a=x.a;r.y=LASTY}
    else if(x.k==='type'){r.a=x.acc[0];r.acc=x.acc;r.y=LASTY}
    else if(x.k==='fix'||x.k==='hunt'){r.a=x.full;r.acc=[x.full];r.y=LASTY}
    else if(x.k==='build'){r.a=x.acc[0];r.acc=x.acc;r.y=LASTY}
    else if(x.k==='seg'){r.opts=x.opts.map(segText);r.a=x.a;r.y=LASTY}
    else {r.a=x.mru?x.mru.slice(0,200):'';r.y=LASTY}
    lg.wrong(r)}catch(e){}}
function plainQ(x){var q=(x.q||'')+(x.ctx?' — '+x.ctx:'');if(x.k==='parse')q='Разбор: '+x.w+' — '+x.s.replace(/\[|\]/g,'');if(x.k==='seg')q='Морфемный разбор: '+x.w;if(x.k==='fix')q='Найдите ошибку: '+x.words.join(' ');if(x.k==='hunt')q=(x.q||T.huntQ)+': '+x.words.join(x.sep==null?' ':x.sep);return q.replace(/\*\*|\[\[|\]\]/g,'')}
/* ---------- language of explanations ---------- */
function SR(){return M.langs===false||O.lang!=='fr'}function SF(){return M.langs===false||O.lang!=='ru'}
function bi(ru,fr,cls){var h='';if(SR()&&ru)h+='<div class="'+(cls||'')+' lru" lang="'+(M.exl||'ru')+'">'+md(ru)+'</div>';if(SF()&&fr)h+='<div class="'+(cls||'')+' lfr" lang="fr">'+md(fr)+'</div>';return h}
/* ---------- tabs ---------- */
var TAB='pr';
document.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(b)tab(b.dataset.tab)});
function tab(t){TAB=t;document.querySelectorAll('.tabs [data-tab]').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.tab===t))});
  ['pr','mi','rf','st'].forEach(function(v){document.getElementById('v-'+v).hidden=v!==t});
  if(t==='pr'&&!RUN)home();if(t==='mi')mist();if(t==='rf')ref();if(t==='st')stats();scrollTo(0,0)}
var RUN=null,CUR=null,VP=document.getElementById('v-pr');
function home(){RUN=null;CUR=null;
  var h='<div class="panel"><div class="lbl">'+T.sections+'</div><div class="modes">'+SECS.map(function(s){var all=IT.filter(function(x){return x.sec===s.id}),seen=all.filter(function(x){return S.it[x.id]&&S.it[x.id].n}).length,due=all.filter(function(x){return isDue(x.id)}).length;
    return '<button class="mode" data-sec="'+s.id+'" aria-pressed="'+(O.secs.indexOf(s.id)>=0)+'"><b>'+esc(s.t)+'</b><small>'+esc(s.d)+'</small><i>'+seen+'/'+all.length+(due?' · '+due+' '+T.due:'')+'</i></button>'}).join('')+'</div>'+
    '<div class="row"><button class="ghost" id="all">'+T.all+'</button><button class="ghost" id="none">'+T.none+'</button></div>'+
    '<div class="lbl">'+T.perRound+'</div><div class="chips">'+[8,12,20,30].map(function(n){return '<button class="ghost" data-n="'+n+'" aria-pressed="'+(O.n===n)+'">'+n+'</button>'}).join('')+'</div>'+
    (M.nameType?'<div class="lbl">'+T.nameT+'</div><div class="chips"><button class="ghost" data-nt="1" aria-pressed="'+(O.nt===1)+'">✓</button><button class="ghost" data-nt="0" aria-pressed="'+(O.nt===0)+'">'+T.timeOff+'</button></div>':'')+
    (M.timed?'<div class="lbl">'+T.timed+'</div><div class="chips">'+[0,3,5,10].map(function(n){return '<button class="ghost" data-tm="'+n+'" aria-pressed="'+(O.tm===n)+'">'+(n?n+' min':T.timeOff)+'</button>'}).join('')+'</div>':'')+
    (M.langs===false?'':'<div class="lbl">'+T.langLbl+'</div><div class="chips">'+T.langs.map(function(l){return '<button class="ghost" data-lang="'+l[0]+'" aria-pressed="'+(O.lang===l[0])+'">'+l[1]+'</button>'}).join('')+'</div>')+
    '<div class="row"><button class="pri" id="go">'+T.start+'</button>'+(dueCount()?'<button class="ghost" id="due">'+T.review+' ('+dueCount()+')</button>':'')+'</div></div>';
  VP.innerHTML=h;
  VP.querySelectorAll('[data-sec]').forEach(function(b){b.onclick=function(){var i=O.secs.indexOf(b.dataset.sec);if(i>=0)O.secs.splice(i,1);else O.secs.push(b.dataset.sec);save();home()}});
  VP.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){O.n=+b.dataset.n;save();home()}});
  VP.querySelectorAll('[data-lang]').forEach(function(b){b.onclick=function(){O.lang=b.dataset.lang;save();home()}});
  VP.querySelectorAll('[data-nt]').forEach(function(b){b.onclick=function(){O.nt=+b.dataset.nt;save();home()}});
  VP.querySelectorAll('[data-tm]').forEach(function(b){b.onclick=function(){O.tm=+b.dataset.tm;save();home()}});
  VP.querySelector('#all').onclick=function(){O.secs=SECS.map(function(s){return s.id});save();home()};
  VP.querySelector('#none').onclick=function(){O.secs=[];save();home()};
  VP.querySelector('#go').onclick=function(){start(pick(O.secs,O.n))};
  var d=VP.querySelector('#due');if(d)d.onclick=function(){start(IT.filter(function(x){return isDue(x.id)}).slice(0,O.n))};
}
function pick(secs,n){var pool=IT.filter(function(x){return secs.indexOf(x.sec)>=0});if(!pool.length)return [];
  var due=shuf(pool.filter(function(x){return isDue(x.id)})),nw=shuf(pool.filter(function(x){return !(S.it[x.id]&&S.it[x.id].n)})),rest=shuf(pool.filter(function(x){return S.it[x.id]&&S.it[x.id].n&&!isDue(x.id)}));
  /* optional: M.lead = new tasks marked x.p come first; x.g = tasks about the same word, at most one of them in a round while there are others */
  if(M.lead)nw.sort(function(a,b){return (b.p||0)-(a.p||0)});
  var seen={},grp={},out=[],all=due.concat(nw).concat(rest);[0,1].forEach(function(again){all.forEach(function(x){if(out.length<n&&!seen[x.id]&&(again||!x.g||!grp[x.g])){seen[x.id]=1;if(x.g)grp[x.g]=1;out.push(x)}})});return out}
function start(list){if(!list.length){VP.innerHTML='<div class="panel">'+T.pickSec+'</div>';return}
  RUN={list:list,i:0,res:[]};if(M.timed&&O.tm){RUN.end=Date.now()+O.tm*60000;RUN.list=list.concat(pick(O.secs,400).filter(function(x){return list.indexOf(x)<0}))}show()}
var TICK=setInterval(function(){if(!RUN||!RUN.end)return;var el=VP.querySelector('#tmr'),left=Math.max(0,RUN.end-Date.now());if(el)el.textContent='⏱ '+Math.floor(left/60000)+':'+('0'+Math.floor(left%60000/1000)).slice(-2);
  if(!left&&(!CUR||CUR.ok!==null||CUR.step===0)){RUN.timeUp=1;done()}},500);
window.__dpJump=function(sec){if(sec&&SEC[sec]){O.secs=[sec];save()}tab('pr');start(pick(O.secs,O.n))};
/* ---------- one task ---------- */
function show(){if(RUN.i>=RUN.list.length)return done();var x=RUN.list[RUN.i];CUR={x:x,ok:null,step:0};LASTY=null;
  var h='<div class="panel card"><div class="qh"><span>'+esc(SEC[x.sec].t)+'</span><span>'+(RUN.end?'<b id="tmr"></b> · '+(RUN.i+1):(RUN.i+1)+' / '+RUN.list.length)+'</span></div><div class="bar"><i style="width:'+(100*RUN.i/RUN.list.length)+'%"></i></div>';
  h+=RENDER[x.k](x)+'<div class="fb" id="fb"></div><div class="row" id="acts"></div></div>';VP.innerHTML=h;WIRE[x.k](x);acts();}
function acts(){var x=CUR.x,a=VP.querySelector('#acts');if(!a)return;var h='';
  if(CUR.ok===null){if(NEEDCHK[x.k])h+='<button class="pri" id="chk">'+T.check+'</button>';h+='<button class="ghost" id="sk">'+T.skip+'</button>'}
  else{h+='<button class="pri" id="nx">'+T.next+'</button>';var sh=shellW();if(x.card&&sh&&sh.__dpGram)h+='<button class="ghost" id="exp" data-card="'+esc(x.card)+'">'+T.card+'</button>'}
  a.innerHTML=h;var c=a.querySelector('#chk');if(c)c.onclick=function(){CHECK[x.k](x)};var s=a.querySelector('#sk');if(s)s.onclick=function(){RUN.i++;show()};
  var n=a.querySelector('#nx');if(n){n.onclick=function(){RUN.i++;show()};setTimeout(function(){try{n.focus({preventScroll:true})}catch(e){}},30)}
  var e=a.querySelector('#exp');if(e)e.onclick=function(){try{shellW().__dpGram.go(e.dataset.card)}catch(z){}}}
function finish(ok,extra){var x=CUR.x;CUR.ok=ok;RUN.res.push({x:x,ok:ok});grade(x.id,ok);
  var fb=VP.querySelector('#fb');fb.className='fb '+(ok?'ok':'bad');
  fb.innerHTML='<b>'+(ok?T.right:T.wrong)+'</b>'+(extra||'')+(x.fs?'<div class="qsent fs" lang="'+(x.cl||'ru')+'">'+md(x.fs)+sayBtn(x.fs)+'</div>':'')+(x.ex?bi(x.ex.ru,x.ex.fr,'exl'):'');acts()}
/* mc */
var RENDER={},WIRE={},CHECK={},NEEDCHK={type:1,parse:1,fix:1,expl:1,build:1,hunt:1};
function say(t,l){try{var u=new SpeechSynthesisUtterance(String(t).replace(/\*\*|\[\[|\]\]/g,'').replace(/[＿_]{1,}/g,'…'));u.lang=l;var v=speechSynthesis.getVoices().filter(function(z){return z.lang&&z.lang.replace('_','-').toLowerCase().indexOf(l.slice(0,2).toLowerCase())===0});if(v.length)u.voice=v[0];u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-say]');if(!b)return;e.preventDefault();say(b.dataset.say,b.dataset.sl||M.tts)});
function sayBtn(t,l){return M.tts&&window.speechSynthesis?' <button class="say" type="button" data-say="'+esc(String(t).replace(/\*\*|\[\[|\]\]/g,''))+'" data-sl="'+esc(l||M.tts)+'" title="Listen" aria-label="Listen">🔊</button>':''}
function qHead(x){return '<div class="qp" lang="'+(x.ql||M.ql||'ru')+'">'+md(x.q)+'</div>'+(x.qf&&SF()?'<div class="qsrc" lang="'+(x.qfl||'fr')+'">'+md(x.qf)+'</div>':'')+(x.ctx?'<div class="qsent" lang="'+(x.cl||'ru')+'">'+md(x.ctx)+(x.say?sayBtn(x.say):'')+'</div>':'')+(x.ctx2?'<div class="py">'+md(x.ctx2)+'</div>':'')}
RENDER.mc=function(x){CUR.ord=shuf(x.opts.map(function(o,i){return i}));
  return qHead(x)+'<div class="opts wide">'+CUR.ord.map(function(oi,j){var o=x.opts[oi];return '<button class="opt" data-oi="'+oi+'"><kbd>'+(j+1)+'</kbd><span lang="'+(x.ol||'ru')+'">'+md(o.ru)+'</span>'+(o.fr&&SF()?'<small lang="'+(x.ofl||'fr')+'">'+md(o.fr)+'</small>':'')+'</button>'}).join('')+'</div>'};
WIRE.mc=function(x){VP.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){if(CUR.ok!==null)return;var oi=+b.dataset.oi;LASTY=oi;
  VP.querySelectorAll('.opt').forEach(function(c){c.disabled=true;var ci=+c.dataset.oi;if(ci===x.a)c.classList.add('right');else if(ci===oi)c.classList.add('wrong');else c.classList.add('dim')});
  finish(oi===x.a,oi===x.a?'':' — <span lang="'+(x.ol||'ru')+'">'+md(x.opts[x.a].ru)+'</span>')}})};
/* type */
RENDER.type=function(x){return qHead(x)+'<input class="inp" id="ti" lang="ru" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+T.typeHere+'">'};
WIRE.type=function(x){var i=VP.querySelector('#ti');setTimeout(function(){try{i.focus()}catch(e){}},30);i.addEventListener('keydown',function(e){if(e.key==='Enter'&&CUR.ok===null){e.preventDefault();e.stopPropagation();CHECK.type(x)}})};
CHECK.type=function(x){var i=VP.querySelector('#ti'),v=i.value;if(!v.trim())return;LASTY=v;var ok=x.acc.some(function(a){return norm(a)===norm(v)});i.readOnly=true;i.classList.add(ok?'ok':'bad');finish(ok,' — <span lang="ru">'+esc(x.acc[0])+'</span>')};
/* parse (морфологический разбор): typed initial form + one chip row per feature */
RENDER.parse=function(x){var h='<div class="qp">Морфологический разбор <small>· analyse morphologique</small></div><div class="qsent" lang="ru">'+md(x.s.replace(/\[(.+?)\]/,'[[$1]]'))+'</div>';
  h+='<div class="pf"><label>Начальная форма · forme de base</label><input class="inp" id="pnf" lang="ru" autocomplete="off" spellcheck="false"></div>';
  h+='<div class="pf"><label>Часть речи · partie du discours</label><div class="chips" data-f="pos">'+x.posOpts.map(function(o,i){return '<button class="ghost" data-i="'+i+'">'+esc(o)+'</button>'}).join('')+'</div></div>';
  x.fields.forEach(function(f,k){h+='<div class="pf"><label>'+esc(f.l)+(f.lf?' · '+esc(f.lf):'')+'</label><div class="chips" data-f="'+k+'">'+f.o.map(function(o,i){return '<button class="ghost" data-i="'+i+'">'+esc(o)+'</button>'}).join('')+'</div></div>'});
  return h};
WIRE.parse=function(x){VP.querySelectorAll('.pf .chips').forEach(function(c){c.addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(!b||CUR.ok!==null)return;c.querySelectorAll('[data-i]').forEach(function(z){z.setAttribute('aria-pressed',String(z===b))})})})};
CHECK.parse=function(x){var all=true,y=[];var nf=VP.querySelector('#pnf');var nfok=x.nf.some(function(a){return norm(a)===norm(nf.value)});nf.readOnly=true;nf.classList.add(nfok?'ok':'bad');if(!nfok)all=false;y.push(nf.value);
  var rows=[['pos',x.pos]].concat(x.fields.map(function(f,k){return [String(k),f.a]}));
  rows.forEach(function(r){var c=VP.querySelector('.chips[data-f="'+r[0]+'"]'),sel=c.querySelector('[aria-pressed=true]'),si=sel?+sel.dataset.i:-1;y.push(si);
    c.querySelectorAll('[data-i]').forEach(function(b){b.disabled=true;var i=+b.dataset.i;if(i===r[1])b.classList.add('okc');else if(i===si)b.classList.add('badc')});if(si!==r[1])all=false});
  LASTY=y.join(' · ');finish(all,all?'':' — <span lang="ru">'+esc(x.nf[0])+'</span>: правильные ответы отмечены зелёным · les bonnes réponses sont en vert')};
/* seg (морфемный разбор) */
var SEGN={pre:['приставка','préfixe'],root:['корень','racine'],suf:['суффикс','suffixe'],end:['окончание','désinence'],post:['постфикс','postfixe'],int:['соединительная гласная','voyelle de liaison']};
function segHtml(seg){return '<span class="seg">'+seg.map(function(m){return '<span class="m m-'+m[1]+'" title="'+SEGN[m[1]][0]+'">'+(m[0]===''?'∅':esc(m[0]))+'</span>'}).join('')+'</span>'}
function segText(seg){return seg.map(function(m){return (m[0]||'∅')+'('+SEGN[m[1]][0]+')'}).join(' + ')}
RENDER.seg=function(x){CUR.ord=shuf(x.opts.map(function(o,i){return i}));
  return '<div class="qp">Морфемный разбор: <span lang="ru">'+esc(x.w)+'</span></div><div class="qsrc">Какое членение верно? · Quelle segmentation est correcte ?</div><div class="segleg">'+
   ['pre','root','suf','int','end','post'].map(function(k){return '<span class="m m-'+k+'">'+SEGN[k][0]+'</span>'}).join(' ')+'</div><div class="opts wide">'+
   CUR.ord.map(function(oi,j){return '<button class="opt" data-oi="'+oi+'"><kbd>'+(j+1)+'</kbd>'+segHtml(x.opts[oi])+'</button>'}).join('')+'</div>'};
WIRE.seg=function(x){VP.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){if(CUR.ok!==null)return;var oi=+b.dataset.oi;LASTY=oi;
  VP.querySelectorAll('.opt').forEach(function(c){c.disabled=true;var ci=+c.dataset.oi;if(ci===x.a)c.classList.add('right');else if(ci===oi)c.classList.add('wrong');else c.classList.add('dim')});
  finish(oi===x.a,' — '+segText(x.opts[x.a])+(x.base?' · основа · radical : <b lang="ru">'+esc(x.base)+'</b>':''))}})};
/* fix (найти ошибку → исправить → назвать тип) */
RENDER.fix=function(x){return '<div class="qp">Найдите ошибку · Trouvez l’erreur</div><div class="qsrc">1) Нажмите на неверное слово · touchez le mot fautif 2) исправьте · corrigez 3) назовите ошибку · nommez l’erreur</div>'+
  '<div class="words" lang="ru">'+x.words.map(function(w,i){return '<button class="wd" data-wi="'+i+'">'+esc(w)+'</button>'}).join(' ')+'</div><div id="fx2"></div>'};
WIRE.fix=function(x){CUR.pick=null;VP.querySelectorAll('.wd').forEach(function(b){b.onclick=function(){if(CUR.ok!==null||CUR.step>0)return;VP.querySelectorAll('.wd').forEach(function(z){z.classList.toggle('sel',z===b)});CUR.pick=+b.dataset.wi;
  VP.querySelector('#fx2').innerHTML='<div class="pf"><label>Исправление · correction</label><input class="inp" id="fxi" lang="ru" autocomplete="off" spellcheck="false" value="'+esc(x.words[CUR.pick])+'"></div>';
  var i=VP.querySelector('#fxi');i.focus();i.select();i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();CHECK.fix(x)}})}})};
CHECK.fix=function(x){if(CUR.step===0){if(CUR.pick==null)return;var v=VP.querySelector('#fxi').value;LASTY=x.words[CUR.pick]+' → '+v;
    var hitW=x.bad.indexOf(CUR.pick)>=0,hitF=x.acc.some(function(a){return norm(a)===norm(v)});CUR.part=[hitW,hitF];
    VP.querySelectorAll('.wd').forEach(function(z,i){z.disabled=true;if(x.bad.indexOf(i)>=0)z.classList.add('okc');else if(i===CUR.pick)z.classList.add('badc')});
    var fi=VP.querySelector('#fxi');fi.readOnly=true;fi.classList.add(hitF&&hitW?'ok':'bad');CUR.step=1;CUR.ord=shuf(x.types.map(function(o,i){return i}));
    VP.querySelector('#fx2').insertAdjacentHTML('beforeend','<div class="note">Правильно · correct : <b lang="ru">'+esc(x.full)+'</b></div><div class="pf"><label>Какая это ошибка? · De quelle erreur s’agit-il ?</label><div class="opts wide">'+
      CUR.ord.map(function(oi,j){var o=x.types[oi];return '<button class="opt" data-oi="'+oi+'"><kbd>'+(j+1)+'</kbd><span lang="ru">'+esc(o.ru)+'</span>'+(SF()?'<small lang="fr">'+esc(o.fr)+'</small>':'')+'</button>'}).join('')+'</div></div>');
    VP.querySelector('#chk').hidden=true;
    VP.querySelectorAll('#fx2 .opt').forEach(function(b){b.onclick=function(){if(CUR.ok!==null)return;var oi=+b.dataset.oi;
      VP.querySelectorAll('#fx2 .opt').forEach(function(c){c.disabled=true;var ci=+c.dataset.oi;if(ci===x.ta)c.classList.add('right');else if(ci===oi)c.classList.add('wrong');else c.classList.add('dim')});
      finish(CUR.part[0]&&CUR.part[1]&&oi===x.ta,'')}})}};
/* expl / exam: write, compare with the model, tick the key points */
RENDER.expl=function(x){var h=qHead(x);if(x.plan)h+='<div class="note">'+T.exam+'</div>';
  h+='<textarea id="ta" lang="'+(x.tl||M.tl||'ru')+'" rows="7" placeholder="'+esc(x.ph||T.taPh)+'">'+esc((S.dr||{})[x.id]||'')+'</textarea>';
  h+='<div class="row"><button class="ghost" id="cp">'+T.copy+'</button></div><div id="mdl"></div>';return h};
WIRE.expl=function(x){var ta=VP.querySelector('#ta');ta.addEventListener('input',function(){S.dr=S.dr||{};S.dr[x.id]=ta.value;save()});
  VP.querySelector('#cp').onclick=function(){var t=T.copyIntro+'\n\n'+T.copyQ+x.q+(x.qf?'\nQuestion : '+x.qf:'')+(x.ctx?'\n\n'+String(x.ctx).replace(/\*\*|\[\[|\]\]/g,''):'')+'\n\n'+T.copyA+'\n'+ta.value;
    try{navigator.clipboard.writeText(t).then(function(){VP.querySelector('#cp').textContent=T.copied})}catch(e){}}};
CHECK.expl=function(x){if(CUR.step===0){CUR.step=1;LASTY=VP.querySelector('#ta').value.slice(0,200);VP.querySelector('#ta').readOnly=true;
  var h='';if(x.plan)h+='<div class="lbl">'+T.plan+'</div><ol class="plan">'+x.plan.map(function(p){return '<li>'+bi(p.ru,p.fr)+'</li>'}).join('')+'</ol>';
  h+='<div class="lbl">'+T.model+'</div>'+bi(x.mru,x.mfr,'model');
  h+='<div class="lbl">'+T.tick+'</div><div class="pts">'+x.pts.map(function(p,i){return '<label class="pt"><input type="checkbox" data-pi="'+i+'"> '+bi(p.ru,p.fr)+'</label>'}).join('')+'</div>'+
    '<div class="row"><button class="pri" id="sg">'+T.assess+'</button></div>';
  VP.querySelector('#mdl').innerHTML=h;VP.querySelector('#chk').hidden=true;
  VP.querySelector('#sg').onclick=function(){var n=VP.querySelectorAll('.pts input:checked').length,need=Math.ceil(x.pts.length*2/3);VP.querySelector('#sg').hidden=true;
    VP.querySelectorAll('.pts input').forEach(function(c){c.disabled=true});finish(n>=need,' — '+n+' / '+x.pts.length+' ('+T.need+' '+need+')')}}};
/* build: put tiles in order (Chinese / German / Russian word order) */
function cmpS(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[\s.,!?;:。，！？、“”«»"'—-]/g,'')}
RENDER.build=function(x){CUR.ans=[];CUR.bank=shuf(x.tiles.concat(x.extra||[]));
  return qHead(x)+'<div class="qsrc">'+T.buildHint+'</div><div class="tiles ans" id="bans" lang="'+(x.tl||'ru')+'"></div><div class="tiles bank" id="bank" lang="'+(x.tl||'ru')+'">'+
   CUR.bank.map(function(t,i){return '<button class="tile" data-bi="'+i+'">'+esc(t)+'</button>'}).join('')+'</div>'};
function drawAns(){var a=VP.querySelector('#bans');a.innerHTML=CUR.ans.map(function(bi,j){return '<button class="tile" data-aj="'+j+'">'+esc(CUR.bank[bi])+'</button>'}).join('');
  VP.querySelectorAll('#bank .tile').forEach(function(b){b.classList.toggle('used',CUR.ans.indexOf(+b.dataset.bi)>=0)})}
WIRE.build=function(x){VP.querySelector('#bank').addEventListener('click',function(e){var b=e.target.closest('[data-bi]');if(!b||CUR.ok!==null)return;var i=+b.dataset.bi;if(CUR.ans.indexOf(i)<0){CUR.ans.push(i);drawAns()}});
  VP.querySelector('#bans').addEventListener('click',function(e){var b=e.target.closest('[data-aj]');if(!b||CUR.ok!==null)return;CUR.ans.splice(+b.dataset.aj,1);drawAns()})};
CHECK.build=function(x){if(!CUR.ans.length)return;var got=CUR.ans.map(function(i){return CUR.bank[i]}).join(x.sep==null?' ':x.sep);LASTY=got;
  var ok=x.acc.some(function(a){return cmpS(a)===cmpS(got)});VP.querySelector('#bans').classList.add(ok?'ok':'bad');
  finish(ok,' — <span lang="'+(x.tl||'ru')+'">'+esc(x.acc[0])+'</span>'+(x.py?'<div class="py">'+esc(x.py)+'</div>':'')+(x.tr?'<div class="muted">'+esc(x.tr)+'</div>':''))};
/* hunt (find & fix): tap the wrong word(s), type the correction, or say there is no error; optional: name the error type.
   x.words tokens · x.bad {index: [accepted fixes]} (empty = the sentence is correct) · x.loc [indices] = sentence-level error: tap anywhere in it, no typing
   x.full the correct text · x.multi = a text with several errors · x.listen = the voice reads the correct text · x.types + x.ta = error types */
function huntHow(x){return x.listen?T.huntHowL:x.loc?T.huntLoc:x.multi?T.huntHowP:T.huntHow}
RENDER.hunt=function(x){CUR.fx={};CUR.sel=null;
  return '<div class="qp" lang="'+(M.ql||'en')+'">'+md(x.q||T.huntQ)+'</div><div class="qsrc">'+md(huntHow(x))+'</div>'+(x.ctx?'<div class="py">'+md(x.ctx)+'</div>':'')+
   (x.listen?'<div class="row" style="margin:6px 0"><button class="ghost say big" type="button" data-say="'+esc(x.full)+'">🔊 Listen</button></div>':'')+
   '<div class="words'+(x.sep===''?' cjk':'')+'" lang="'+(x.cl||M.tl||'ru')+'">'+x.words.map(function(w,i){return /^[\s.,!?;:。，！？、：；“”„«»"'()（）—–-]+$/.test(w)?'<span class="wp">'+esc(w)+'</span>':'<button class="wd" data-wi="'+i+'">'+esc(w)+'</button>'}).join(x.sep===''?'':' ')+'</div>'+
   '<div id="hed"></div><div class="row"><button class="ghost" id="noerr">'+T.noErr+'</button></div><div id="fx2"></div>'};
function huntMark(){VP.querySelectorAll('.wd').forEach(function(b){var i=+b.dataset.wi,f=CUR.fx[i];b.classList.toggle('sel',f!=null||CUR.sel===i);var s=b.querySelector('sup');if(s)s.remove();
  if(f!=null&&!CUR.x.loc&&norm(f)!==norm(CUR.x.words[i]))b.insertAdjacentHTML('beforeend','<sup>'+esc(f)+'</sup>')})}
function huntCommit(){var i=VP.querySelector('#hfi');if(!i||CUR.sel==null)return;CUR.fx[CUR.sel]=i.value;CUR.sel=null;VP.querySelector('#hed').innerHTML='';huntMark()}
WIRE.hunt=function(x){if(x.listen)setTimeout(function(){say(x.full,M.tts)},250);
  VP.querySelector('.words').addEventListener('click',function(e){var b=e.target.closest('.wd');if(!b||CUR.ok!==null||CUR.step>0)return;var i=+b.dataset.wi;
    if(x.loc){CUR.fx={};CUR.fx[i]=x.words[i];huntMark();return}
    huntCommit();if(!x.multi){var keep=CUR.fx[i];CUR.fx={};if(keep!=null)CUR.fx[i]=keep}CUR.sel=i;huntMark();
    VP.querySelector('#hed').innerHTML='<div class="pf"><label>'+T.fixLbl+': <b lang="'+(x.cl||'ru')+'">'+esc(x.words[i])+'</b> →</label><div class="row" style="margin:4px 0"><input class="inp" id="hfi" lang="'+(x.cl||'ru')+'" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(CUR.fx[i]!=null?CUR.fx[i]:x.words[i])+'" style="flex:1;min-width:8em"><button class="ghost" id="hok">'+T.okFix+'</button><button class="ghost" id="hun">'+T.unmark+'</button></div></div>';
    var inp=VP.querySelector('#hfi');setTimeout(function(){try{inp.focus();inp.select()}catch(z){}},20);
    inp.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ev.stopPropagation();huntCommit();if(!x.multi)CHECK.hunt(x)}});
    VP.querySelector('#hok').onclick=huntCommit;VP.querySelector('#hun').onclick=function(){delete CUR.fx[CUR.sel];CUR.sel=null;VP.querySelector('#hed').innerHTML='';huntMark()}});
  VP.querySelector('#noerr').onclick=function(){if(CUR.ok!==null||CUR.step>0)return;CUR.fx={};CUR.sel=null;VP.querySelector('#hed').innerHTML='';CHECK.hunt(x)}};
function huntFull(x){var bad=x.bad||{};return x.words.map(function(w,i){var a=bad[i];return a?'[['+a[0]+']]':w}).join(x.sep==null?' ':x.sep).replace(/ ([,.!?;:])/g,'$1')}
CHECK.hunt=function(x){if(CUR.step>0)return;huntCommit();var bad=x.bad||{},bk=Object.keys(bad).map(Number),picks=Object.keys(CUR.fx).map(Number),ok,extra='';
  LASTY=picks.length?picks.map(function(i){return x.words[i]+' → '+CUR.fx[i]}).join('; '):T.noErr;
  if(x.loc){var hit=picks.length===1&&x.loc.indexOf(picks[0])>=0;ok=x.loc.length?hit:!picks.length;
    VP.querySelectorAll('.wd').forEach(function(b){var i=+b.dataset.wi;b.disabled=true;if(x.loc.indexOf(i)>=0)b.classList.add('okc');else if(picks.indexOf(i)>=0)b.classList.add('badc')})}
  else{var good=0,fp=0;bk.forEach(function(i){if(picks.indexOf(i)>=0&&bad[i].some(function(a){return norm(a)===norm(CUR.fx[i])}))good++});
    picks.forEach(function(i){if(bk.indexOf(i)<0&&norm(CUR.fx[i])!==norm(x.words[i]))fp++;else if(bk.indexOf(i)<0&&norm(CUR.fx[i])===norm(x.words[i]))fp++});
    ok=good===bk.length&&!fp;if(bk.length>1||fp)extra=' — '+good+' / '+bk.length+' '+T.found+(fp?' · '+fp+' '+T.falsePos:'');
    VP.querySelectorAll('.wd').forEach(function(b){var i=+b.dataset.wi;b.disabled=true;if(bk.indexOf(i)>=0){b.classList.add(picks.indexOf(i)>=0&&bad[i].some(function(a){return norm(a)===norm(CUR.fx[i])})?'okc':'miss');var s=b.querySelector('sup');if(s)s.remove();b.insertAdjacentHTML('beforeend','<sup class="fixc">'+esc(bad[i][0])+'</sup>')}else if(picks.indexOf(i)>=0)b.classList.add('badc')})}
  VP.querySelector('#noerr').disabled=true;VP.querySelector('#hed').innerHTML='';
  var none=!(bk.length||(x.loc&&x.loc.length));
  var txt=none?'<div class="note">'+T.wasRight+'</div>':'<div class="note">'+T.correctTxt+': <span lang="'+(x.cl||'ru')+'">'+md(x.full||huntFull(x))+'</span>'+sayBtn((x.full||huntFull(x)).replace(/\[\[|\]\]/g,''))+'</div>';
  if(x.notes&&x.notes.length)txt+='<ul class="hnotes">'+x.notes.map(function(n){return '<li>'+md(n)+'</li>'}).join('')+'</ul>';
  if(O.nt&&x.types&&x.ta!=null&&!none){CUR.step=1;CUR.hok=ok;CUR.ord=shuf(x.types.map(function(o,i){return i}));VP.querySelector('#chk').hidden=true;
    VP.querySelector('#fx2').innerHTML=txt+'<div class="pf"><label>'+T.typeQ+'</label><div class="opts wide">'+CUR.ord.map(function(oi,j){return '<button class="opt" data-oi="'+oi+'"><kbd>'+(j+1)+'</kbd><span>'+md(x.types[oi])+'</span></button>'}).join('')+'</div></div>';
    VP.querySelectorAll('#fx2 .opt').forEach(function(b){b.onclick=function(){if(CUR.ok!==null)return;var oi=+b.dataset.oi;LASTY+=' · '+x.types[oi];
      VP.querySelectorAll('#fx2 .opt').forEach(function(c){c.disabled=true;var ci=+c.dataset.oi;if(ci===x.ta)c.classList.add('right');else if(ci===oi)c.classList.add('wrong');else c.classList.add('dim')});
      finish(CUR.hok&&oi===x.ta,extra)}});return}
  VP.querySelector('#fx2').innerHTML=txt;finish(ok,extra)};
var KEYS=['mc','type','parse','seg','fix','expl','build','hunt'];KEYS.forEach(function(k){if(!WIRE[k])WIRE[k]=function(){}});
/* digits choose an option, Enter checks or goes on */
document.addEventListener('keydown',function(e){if(TAB!=='pr'||!CUR||e.ctrlKey||e.metaKey||e.altKey)return;var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  if(e.key==='Backspace'&&CUR.x&&CUR.x.k==='build'&&CUR.ok===null&&CUR.ans.length){e.preventDefault();CUR.ans.pop();drawAns();return}
  var n=+e.key;if(n>=1&&n<=9){var o=[].slice.call(VP.querySelectorAll('.opt:not(:disabled)'));if(o[n-1]){e.preventDefault();o[n-1].click()}}});
function done(){var ok=RUN.res.filter(function(r){return r.ok}).length;var h='<div class="panel done"><h3>'+ok+' / '+RUN.res.length+'</h3><p class="muted">'+(RUN.timeUp?T.timeUp+' · ':'')+T.roundDone+'</p><ul class="rev">'+
  RUN.res.map(function(r){return '<li class="'+(r.ok?'':'x')+'"><small>'+esc(SEC[r.x.sec].t)+'</small><br>'+esc(plainQ(r.x).slice(0,140))+'</li>'}).join('')+'</ul><div class="row"><button class="pri" id="again">'+T.again+'</button><button class="ghost" id="hm">'+T.sections+'</button></div></div>';
  VP.innerHTML=h;VP.querySelector('#again').onclick=function(){start(pick(O.secs,O.n))};VP.querySelector('#hm').onclick=home;RUN=null;CUR=null}
/* ---------- mistakes, reference, stats ---------- */
function mist(){var m=missList(),v=document.getElementById('v-mi');if(!m.length){v.innerHTML='<div class="panel">'+T.noMist+'</div>';return}
  v.innerHTML='<div class="panel"><div class="row" style="margin-top:0"><button class="pri" id="pm">'+T.redo+' ('+m.length+') ▶</button></div><ul class="rev ml">'+m.map(function(x){return '<li class="x"><div><small>'+esc(SEC[x.sec].t)+'</small><br>'+esc(plainQ(x).slice(0,160))+'</div></li>'}).join('')+'</ul></div>';
  v.querySelector('#pm').onclick=function(){tab('pr');start(shuf(m).slice(0,30))}}
function ref(){var v=document.getElementById('v-rf');if(v.dataset.done)return;v.innerHTML='<div class="panel ref">'+CFG.ref+'</div>';v.dataset.done=1;
  v.querySelectorAll('.rnav a').forEach(function(a){a.onclick=function(e){e.preventDefault();var t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}});
  v.querySelectorAll('[data-card]').forEach(function(b){b.onclick=function(){try{shellW().__dpGram.go(b.dataset.card)}catch(z){}}})}
function stats(){var v=document.getElementById('v-st');var h='<div class="panel"><div class="sc"><table class="st"><thead><tr><th>'+T.stSec+'</th><th class="n">'+T.stSeen+'</th><th class="n">'+T.stKnown+'</th><th class="n">'+T.stAcc+'</th></tr></thead><tbody>';
  var TT={n:0,w:0};SECS.forEach(function(s){var all=IT.filter(function(x){return x.sec===s.id}),n=0,k=0,ans=0,wr=0;all.forEach(function(x){var q=S.it[x.id];if(q&&q.n){n++;ans+=q.n;wr+=q.w;if(q.b>=2)k++}});TT.n+=ans;TT.w+=wr;
    h+='<tr><td>'+esc(s.t)+'</td><td class="n">'+n+'/'+all.length+'</td><td class="n">'+k+'</td><td class="n">'+(ans?Math.round(100*(ans-wr)/ans)+'%':'–')+'</td></tr>'});
  h+='</tbody></table></div><p class="muted">'+T.stTotal+' : '+TT.n+(TT.n?' · '+Math.round(100*(TT.n-TT.w)/TT.n)+'%':'')+'. '+T.stNote+'</p></div>';v.innerHTML=h}
document.getElementById('h1').innerHTML=T.h1;
head();tab('pr');
})();
