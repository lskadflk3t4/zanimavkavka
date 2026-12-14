(function(){
"use strict";
var IT=CFG.items,BYID={};IT.forEach(function(x){BYID[x.id]=x});
var SECS=CFG.secs,SEC={};SECS.forEach(function(s){SEC[s.id]=s});
/* ---------- storage ---------- */
var STORE=(function(){if(!CFG.shared)return window.localStorage;try{for(var w=window;;w=w.parent){if(w.__dpShell)return w.localStorage;if(w===w.parent)break}}catch(e){}try{return window.top.localStorage}catch(e){}return window.localStorage})();
var KEY=CFG.shared?CFG.shared:'state-v1';
var S;function load(){try{S=JSON.parse(STORE.getItem(KEY)||'null')}catch(e){S=null}if(!S||typeof S!=='object')S={};S.it=S.it||{};S.o=S.o||{};S.log=S.log||{}}
function save(){try{STORE.setItem(KEY,JSON.stringify(S))}catch(e){}}
load();
var O=S.o;if(!O.secs)O.secs=SECS.map(function(s){return s.id});if(O.py===undefined)O.py=true;if(O.fade===undefined)O.fade=false;if(!O.n)O.n=12;if(!O.langs)O.langs='both';
/* ---------- helpers ---------- */
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function today(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function st(id){return S.it[id]||(S.it[id]={b:0,d:0,n:0,w:0,m:0})}
var GAPS=[0,1,3,7,16,35];
function grade(id,ok){var s=st(id);s.n++;if(ok){s.b=Math.min(s.b+1,5);s.d=addDays(GAPS[s.b]);if(s.m)s.m=0}else{s.b=0;s.d=today();s.w++;s.m=1}
  var t=today();S.log[t]=S.log[t]||[0,0];S.log[t][ok?0:1]++;var ks=Object.keys(S.log);if(ks.length>120)delete S.log[ks.sort()[0]];
  if(CUR&&CUR.x&&CUR.x._vi!=null&&CUR.x.id===id){s.lv=CUR.x._vi;if(ok){s.vs=s.vs||[];if(s.vs.indexOf(CUR.x._vi)<0)s.vs.push(CUR.x._vi)}}
  save();head()}
function isDue(id){var s=S.it[id];return !!(s&&s.n&&s.d<=today())}
function dueCount(){return IT.filter(function(x){return isDue(x.id)}).length}
window.__dpDue=dueCount;
function missList(){return IT.filter(function(x){return S.it[x.id]&&S.it[x.id].m})}
function head(){document.getElementById('hDue').textContent=dueCount();var m=missList().length;document.getElementById('hMiss').textContent=m;
  document.getElementById('hSeen').textContent=IT.filter(function(x){return S.it[x.id]&&S.it[x.id].n}).length+'/'+IT.length;
  var b=document.querySelector('[data-tab=mi] .n');b.hidden=!m;b.textContent=m}
var INST='a';
function known(x){var s=x&&S.it[x.id];if(!s)return false;return x._vi!=null?((s.vs||[]).length>=2):s.b>=2}
function PY(x){return !!(CFG.pinyin&&O.py&&!(CFG.fade&&O.fade&&known(x)))}
function flag(l){return '<span class="flag f-'+l+'"></span>'}
function isZh(l){return l==='zh'}
/* ---------- tabs ---------- */
var TAB='pr';
document.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(b)tab(b.dataset.tab)});
function tab(t){TAB=t;document.querySelectorAll('.tabs [data-tab]').forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.tab===t))});
  ['pr','mi','rf','st'].forEach(function(v){document.getElementById('v-'+v).hidden=v!==t});
  if(t==='pr'&&!RUN)home();if(t==='mi')mist();if(t==='rf')ref();if(t==='st')stats();scrollTo(0,0)}
/* ---------- practise: setup ---------- */
var RUN=null,VP=document.getElementById('v-pr');
function slotsOf(x){if(x.k!=='dual')return null;var a=[x.a,x.b];if(INST==='b')a=[x.b,x.a];if(O.langs!=='both')a=a.filter(function(s){return s.lang===O.langs});return a}
function home(){RUN=null;
  var h='<div class="panel"><div class="lbl">Sections</div><div class="modes">'+SECS.map(function(s){var all=IT.filter(function(x){return x.sec===s.id}),seen=all.filter(function(x){return S.it[x.id]&&S.it[x.id].n}).length,due=all.filter(function(x){return isDue(x.id)}).length;
    var np=all.filter(function(x){return x.k==='pat'}).length,lp=np?all.filter(learnedPat).length:0;
    return '<button class="mode" data-sec="'+s.id+'" aria-pressed="'+(O.secs.indexOf(s.id)>=0)+'"><b>'+esc(s.t)+'</b><small>'+esc(s.d)+'</small><i>'+(np?lp+'/'+np+' patterns learned':seen+'/'+all.length+' practised')+(due?' · '+due+' due':'')+'</i></button>'}).join('')+'</div>';
  h+='<div class="row"><button class="ghost" id="all">All sections</button><button class="ghost" id="none">None</button></div>';
  h+='<div class="lbl">Round length</div><div class="sw" id="len">'+[8,12,20,30].map(function(n){return '<button class="ghost" data-n="'+n+'" aria-pressed="'+(O.n===n)+'">'+n+'</button>'}).join('')+'</div>';
  if(CFG.dualLangs){var L=CFG.dualLangs;if(INST==='b')L=[L[1],L[0]];h+='<div class="lbl">Languages in each card</div><div class="sw" id="langs"><button class="ghost" data-l="both" aria-pressed="'+(O.langs==='both')+'">'+flag(L[0])+' + '+flag(L[1])+' both</button>'+L.map(function(l){return '<button class="ghost" data-l="'+l+'" aria-pressed="'+(O.langs===l)+'">'+flag(l)+' '+CFG.langName[l]+' only</button>'}).join('')+'</div>'}
  if(CFG.pinyin)h+='<div class="lbl">Pinyin</div><div class="sw"><button class="ghost" id="pyt" aria-pressed="'+O.py+'">'+(O.py?'Pinyin shown':'Pinyin hidden')+'</button>'+(CFG.fade&&O.py?'<button class="ghost" id="pyf" aria-pressed="'+O.fade+'" title="Pinyin disappears from a task (and a pattern) once you have got it right twice">'+(O.fade?'Fades once known ✓':'Fade once known')+'</button>':'')+'</div>';
  var d=dueCount();h+='<div class="row" style="margin-top:18px"><button class="pri" id="go">Start round ▶</button>'+(d?'<button class="ghost" id="godue">Review '+d+' due</button>':'')+'</div></div>';
  if(CFG.pairs&&CFG.pairs.length)h+=cxHTML();
  if(CFG.intro)h+='<div class="panel note" style="margin-top:12px">'+CFG.intro+'</div>';
  VP.innerHTML=h;
  VP.querySelectorAll('[data-sec]').forEach(function(b){b.onclick=function(){var i=O.secs.indexOf(b.dataset.sec);if(i>=0)O.secs.splice(i,1);else O.secs.push(b.dataset.sec);save();home()}});
  VP.querySelector('#all').onclick=function(){O.secs=SECS.map(function(s){return s.id});save();home()};
  VP.querySelector('#none').onclick=function(){O.secs=[];save();home()};
  VP.querySelectorAll('[data-n]').forEach(function(b){b.onclick=function(){O.n=+b.dataset.n;save();home()}});
  VP.querySelectorAll('[data-l]').forEach(function(b){b.onclick=function(){O.langs=b.dataset.l;save();home()}});
  var p=VP.querySelector('#pyt');if(p)p.onclick=function(){O.py=!O.py;save();home()};
  var pf=VP.querySelector('#pyf');if(pf)pf.onclick=function(){O.fade=!O.fade;save();home()};
  VP.querySelectorAll('[data-cx]').forEach(function(b){b.onclick=function(){start(cxRound(b.dataset.cx))}});
  VP.querySelector('#go').onclick=function(){start(pick(O.secs,O.n))};
  var g=VP.querySelector('#godue');if(g)g.onclick=function(){start(shuf(IT.filter(function(x){return isDue(x.id)})).slice(0,30))};
  VP.querySelector('#go').disabled=!O.secs.length}
function pick(secs,n){var pool=IT.filter(function(x){return secs.indexOf(x.sec)>=0});
  var due=shuf(pool.filter(function(x){return isDue(x.id)})),neu=shuf(pool.filter(function(x){return !(S.it[x.id]&&S.it[x.id].n)})),rest=shuf(pool.filter(function(x){return S.it[x.id]&&S.it[x.id].n&&!isDue(x.id)})).sort(function(a,b){return S.it[a.id].d-S.it[b.id].d});
  var out=due.slice(0,Math.ceil(n*.6));out=out.concat(neu.slice(0,n-out.length));if(out.length<n)out=out.concat(due.slice(out.length,n));if(out.length<n)out=out.concat(rest.slice(0,n-out.length));return shuf(out.slice(0,n))}
function start(list){if(!list.length)return;RUN={q:list,i:0,res:[]};tab('pr');q()}
/* ---------- practise: question ---------- */
var CUR=null;
function gapHTML(s,fill,cls,l){var p=s.split('＿');return esc(p[0])+'<span class="gap '+(cls||'')+'">'+(fill==null?'?':esc(fill)||'∅')+'</span>'+esc(p.slice(1).join('＿'))}
function q(){if(RUN.i>=RUN.q.length)return done();
  var x=RUN.q[RUN.i];if(x.k==='pat')x=inst(x);CUR={x:x,ans:{},okAll:true,fin:false};var sec=SEC[x.sec];
  var h='<div class="panel"><div class="qh"><span>'+esc(sec.t)+'</span><span>'+(RUN.i+1)+' / '+RUN.q.length+'</span></div><div class="bar"><i style="width:'+(RUN.i/RUN.q.length*100)+'%"></i></div>';
  h+='<div class="qp">'+esc(x.en)+'</div>';if(x.src)h+='<div class="qsrc">'+x.src+'</div>';
  if(x.k==='build'){h+=buildHTML(x)}
  else if(x.k==='type'){h+=typeHTML(x)}
  else if(x.k==='fix'){h+=fixHTML(x)}
  else{var sl=x.k==='dual'?slotsOf(x):[x];CUR.slots=sl;sl.forEach(function(s,i){h+=slotHTML(s,i,x.k==='dual')})}
  h+='<div class="fb" id="fb"></div><div class="row"><button class="ghost" id="quit">✕ End round</button></div></div>';
  VP.innerHTML=h;VP.querySelector('#quit').onclick=function(){done()};
  if(x.k==='build')buildWire(x);else if(x.k==='type')typeWire(x);else if(x.k==='fix')fixWire(x);else VP.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){answer(+b.dataset.s,+b.dataset.o)}})}
function slotHTML(s,i,dual){var h='<div class="slot" data-slot="'+i+'">';
  if(dual)h+='<div class="slh">'+flag(s.lang)+' '+esc(CFG.langName[s.lang])+'</div>';
  var cls=isZh(s.lang)?' zh':'';
  if(s.s)h+='<div class="qsent'+cls+'" id="sent'+i+'">'+gapHTML(s.s,null,'',s.lang)+'</div>';
  if(s.q)h+='<div class="qsent'+cls+'">'+esc(s.q)+'</div>';
  if(PY(s)&&s.py)h+='<div class="py">'+esc(s.py)+'</div>';
  var ord=shuf(s.o.map(function(o,j){return j}));s._ord=ord;var wide=s.o.some(function(o){return o[0].length>26});
  h+='<div class="opts'+(wide?' wide':'')+'">'+ord.map(function(j,n){var o=s.o[j];return '<button class="opt'+cls+'" data-s="'+i+'" data-o="'+j+'"><kbd>'+(n+1)+'</kbd>'+(o[0]==='∅'?'— (nothing)':esc(o[0]))+'</button>'}).join('')+'</div>';
  return h+'</div>'}
function answer(si,oi){if(CUR.fin||CUR.ans[si]!=null)return;var s=CUR.slots[si],o=s.o[oi];CUR.ans[si]=oi;
  var good=o[1]>0;if(!good)CUR.okAll=false;
  VP.querySelectorAll('.opt[data-s="'+si+'"]').forEach(function(b){var j=+b.dataset.o,f=s.o[j][1];b.disabled=true;
    if(j===oi)b.classList.add(f===2?'right':f===1?'alt':'wrong');else if(f===2)b.classList.add('right');else if(f===1)b.classList.add('alt');else b.classList.add('dim')});
  if(s.s){var best=s.o.filter(function(z){return z[1]===2})[0][0],e=VP.querySelector('#sent'+si);if(e)e.innerHTML=gapHTML(s.s,good?o[0]==='∅'?'':o[0]:best==='∅'?'':best,good?'ok':'bad')}
  if(Object.keys(CUR.ans).length===CUR.slots.length)finish()}
function dpLog(){try{for(var w=window;;w=w.parent){if(w.__dpLog)return w.__dpLog;if(w===w.parent)break}}catch(e){}return null}
function dpTxt(h){return String(h||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim()}
function dpRec(x,ok,slot,info){try{var lg=dpLog();if(!lg)return;var f=window.__dpFID||'zhprep',k=x.id+(slot?'|'+slot:'');
  if(ok){lg.right({f:f,k:k});return}var sec=SEC[x.sec]||{};
  lg.wrong(Object.assign({f:f,k:k,tl:sec.t||x.sec,src:sec.t||'',sub:x.en||'',ex:dpTxt(x.note)},info))}catch(e){}}
function dpSlots(x){try{CUR.slots.forEach(function(s,i){var typ=!!CUR.typ,ok,sent,y,acc,a,opts=null;
    if(typ){var g=CUR.got[i]||{};ok=!!g.hit;sent=tSent(s);acc=tAns(s).map(function(z){return z[0]});a=(g.best||[acc[0]])[0];y=g.v==null?'':g.v}
    else{var o=s.o[CUR.ans[i]];ok=!!(o&&o[1]>0);sent=s.s;opts=s.o.map(function(z){return z[0]});a=s.o.map(function(z){return z[1]}).indexOf(2);y=CUR.ans[i]}
    var p=sent&&sent.indexOf('＿')>=0?sent.split('＿'):null,info={a:a,y:y};
    if(p){info.pre=p[0];info.post=p.slice(1).join('＿')}else info.q=s.q||sent||x.en;
    if(opts)info.opts=opts;else{info.acc=acc}
    dpRec(x,ok,x.k==='dual'?s.lang:'',info)})}catch(e){}}
function finish(){CUR.fin=true;var x=CUR.x,ok=CUR.okAll;grade(x.id,ok);dpSlots(x);RUN.res.push([x,ok]);
  var h='<b>'+(ok?'✓ Right':'✗ Not quite')+'</b>';
  CUR.slots.forEach(function(s,i){var pickd=s.o[CUR.ans[i]];
    if(pickd&&pickd[1]===1&&s.altn)h+='<div class="note">'+s.altn+'</div>';
    if(s.full||s.fix||s.c){h+='<div class="full'+(isZh(s.lang)?' zh':'')+'">'+(x.k==='dual'?flag(s.lang)+' ':'')+esc(s.fix||s.full||'')+(s.c?' <span class="tag">'+esc(s.c)+'</span>':'')+'</div>';
      if(PY(CUR.x)&&(s.pyf))h+='<div class="py">'+esc(s.pyf)+'</div>'}
    if(s.n)h+='<div class="note">'+s.n+'</div>'});
  if(x.note)h+='<div class="note">'+x.note+'</div>';
  h+=xtra(x,(CUR.slots[0]&&(CUR.slots[0].full||(CUR.slots[0].fix||'').replace(/^→\s*/,'')))||'');
  var fb=VP.querySelector('#fb');fb.className='fb '+(ok?'ok':'bad');fb.innerHTML=h;wireX(x);
  VP.querySelector('#nx').onclick=next;try{VP.querySelector('#nx').focus({preventScroll:true})}catch(e){}
  fb.scrollIntoView({block:'nearest',behavior:'smooth'})}
function next(){RUN.i++;q();scrollTo(0,0)}
/* ---------- tile builder ---------- */
function tilesOf(x){return x.t.concat(x.dec||[])}
function tpOf(x){return (x.tp||[]).concat(x.dtp||[])}
function tileHTML(x,j,cls){var T=tilesOf(x),P=tpOf(x);return '<button class="tile'+(cls||'')+' zh" data-j="'+j+'">'+esc(T[j])+(PY(x)&&P[j]?'<small>'+esc(P[j])+'</small>':'')+'</button>'}
function buildHTML(x){var ord=shuf(tilesOf(x).map(function(t,j){return j}));CUR.ord=ord;CUR.seq=[];
  return (x.do?'<div class="do">'+x.do+'</div>':'')+(x.q?'<div class="qsent zh">'+esc(x.q)+'</div>':'')+'<div class="lbl">Your sentence</div><div class="tiles ans" id="ta"></div><div class="lbl">'+(x.dec&&x.dec.length?'Tap the pieces in order — not every piece belongs':'Tap the pieces in order')+'</div><div class="tiles" id="tp">'+ord.map(function(j){return tileHTML(x,j)}).join('')+'</div><div class="row"><button class="pri" id="chk" disabled>Check</button><button class="ghost" id="clr">Clear</button><button class="ghost" id="shw">Show answer</button></div>'}
function norm(t){return t.replace(/[\s，。？！、,.?!]/g,'')}
function buildWire(x){var ta=VP.querySelector('#ta'),tp=VP.querySelector('#tp');
  function draw(){ta.innerHTML=CUR.seq.map(function(j){return tileHTML(x,j)}).join('');tp.querySelectorAll('.tile').forEach(function(b){b.classList.toggle('used',CUR.seq.indexOf(+b.dataset.j)>=0)});VP.querySelector('#chk').disabled=x.dec&&x.dec.length?!CUR.seq.length:CUR.seq.length!==x.t.length}
  tp.onclick=function(e){if(CUR.fin)return;var b=e.target.closest('.tile');if(!b||b.classList.contains('used'))return;CUR.seq.push(+b.dataset.j);draw()};
  ta.onclick=function(e){if(CUR.fin)return;var b=e.target.closest('.tile');if(!b)return;CUR.seq.splice(CUR.seq.indexOf(+b.dataset.j),1);draw()};
  VP.querySelector('#clr').onclick=function(){if(CUR.fin)return;CUR.seq=[];draw()};
  VP.querySelector('#chk').onclick=function(){bCheck(x,false)};VP.querySelector('#shw').onclick=function(){bCheck(x,true)}}
function bCheck(x,gave){if(CUR.fin)return;var TT=tilesOf(x),mine=CUR.seq.map(function(j){return TT[j]}).join('');
  var hit=!gave&&x.ans.some(function(a){return norm(a)===norm(mine)});CUR.okAll=hit;CUR.fin=true;
  VP.querySelector('#ta').classList.add(hit?'ok':'bad');VP.querySelectorAll('#chk,#clr,#shw').forEach(function(b){b.disabled=true});
  grade(x.id,hit);dpRec(x,hit,'',{q:x.en,a:x.ans[0],acc:x.ans,loose:x.ans,y:mine});RUN.res.push([x,hit]);
  var h='<b>'+(hit?'✓ Right':'✗ Not quite')+'</b>';
  var others=x.ans.filter(function(a){return norm(a)!==norm(mine)});
  h+='<div class="full zh">'+esc(hit?x.ans.filter(function(a){return norm(a)===norm(mine)})[0]:x.ans[0])+'</div>';
  if(PY(x)&&x.pyf)h+='<div class="py">'+esc(hit?(x.pya[x.ans.map(norm).indexOf(norm(mine))]||x.pyf):x.pyf)+'</div>';
  if(others.length&&(hit?others.length:others.length>1))h+='<div class="muted">Also correct: <span class="zh">'+(hit?others:others.slice(1)).map(esc).join(' · ')+'</span></div>';
  if(x.note)h+='<div class="note">'+x.note+'</div>';
  h+=xtra(x,hit?x.ans.filter(function(a){return norm(a)===norm(mine)})[0]:x.ans[0]);
  var fb=VP.querySelector('#fb');fb.className='fb '+(hit?'ok':'bad');fb.innerHTML=h;wireX(x);VP.querySelector('#nx').onclick=next;try{VP.querySelector('#nx').focus({preventScroll:true})}catch(e){}}
/* ---------- typing: characters or toneless pinyin ---------- */
function typeHTML(x){return (x.do?'<div class="do">'+x.do+'</div>':'')+(x.q?'<div class="qsent zh">'+esc(x.q)+'</div>'+(PY(x)&&x.qpy?'<div class="py">'+esc(x.qpy)+'</div>':''):'')+
  '<div class="lbl">Type it — 汉字 or pinyin without tones</div><input class="tin" id="tin" lang="zh-CN" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer">'+
  '<div class="row"><button class="pri" id="chk">Check</button><button class="ghost" id="shw">Show answer</button></div>'}
function pyN(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü|v/g,'u').replace(/[^a-z]/g,'')}
function typeWire(x){var i=VP.querySelector('#tin');try{i.focus({preventScroll:true})}catch(e){}
  i.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(CUR.fin){var nx=VP.querySelector('#nx');if(nx)nx.click()}else tCheck(x,false)}});
  VP.querySelector('#chk').onclick=function(){tCheck(x,false)};VP.querySelector('#shw').onclick=function(){tCheck(x,true)}}
function tCheck(x,gave){if(CUR.fin)return;var inp=VP.querySelector('#tin'),mine=inp.value.trim();if(!gave&&!mine){inp.focus();return}
  var k=-1;if(!gave){x.ans.forEach(function(a,j){if(k<0&&norm(a)===norm(mine))k=j});
    if(k<0&&/[a-z]/i.test(mine)&&!/[㐀-鿿]/.test(mine))(x.pya||[]).forEach(function(a,j){if(k<0&&pyN(a)===pyN(mine))k=j})}
  var hit=k>=0;CUR.okAll=hit;CUR.fin=true;inp.disabled=true;inp.classList.add(hit?'ok':'bad');VP.querySelectorAll('#chk,#shw').forEach(function(b){b.disabled=true});
  grade(x.id,hit);dpRec(x,hit,'',{q:x.q||x.en,a:x.ans[0],acc:x.ans,loose:x.pya||[],y:mine});RUN.res.push([x,hit]);
  var best=hit?x.ans[k]:x.ans[0],h='<b>'+(hit?'✓ Right':gave?'The answer':'✗ Not quite')+'</b>';
  h+='<div class="full zh">'+esc(best)+'</div>';if(PY(x)&&x.pya)h+='<div class="py">'+esc(x.pya[hit?k:0]||'')+'</div>';
  var others=x.ans.filter(function(a){return a!==best});if(others.length)h+='<div class="muted">Also correct: <span class="zh">'+others.map(esc).join(' · ')+'</span></div>';
  if(!hit&&mine&&!gave)h+='<div class="muted">You wrote: <span class="zh">'+esc(mine)+'</span></div>';
  if(x.note)h+='<div class="note">'+x.note+'</div>';h+=xtra(x,best);
  var fb=VP.querySelector('#fb');fb.className='fb '+(hit?'ok':'bad');fb.innerHTML=h;wireX(x);VP.querySelector('#nx').onclick=next;try{VP.querySelector('#nx').focus({preventScroll:true})}catch(e){}
  fb.scrollIntoView({block:'nearest',behavior:'smooth'})}
/* ---------- under every answer: 🔊 listen, 💡 the card that explains it, Next ---------- */
function shellW(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
var TTSOK='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
function say(t){if(!TTSOK||!t)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t),v=(speechSynthesis.getVoices()||[]).filter(function(v){return /^zh[-_](CN|Hans)/i.test(v.lang)})[0];u.lang='zh-CN';if(v)u.voice=v;u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
function xtra(x,zh){CUR.say=zh;var sh=shellW(),c=x.card||(SEC[x.sec]||{}).card;
  return patLine(x)+'<div class="row"><button class="pri" id="nx">Next ▶</button>'+(TTSOK&&zh?'<button class="ghost" id="say" title="Listen (L)">🔊 Listen</button>':'')+(c&&sh&&sh.__dpGram?'<button class="ghost" id="exp" data-card="'+esc(c)+'" title="Open the explanation">💡 Explain</button>':'')+'</div>'+realHTML(x,c)}
function wireX(x){var s=VP.querySelector('#say');if(s)s.onclick=function(){say(CUR.say)};realWire();var e=VP.querySelector('#exp');if(e)e.onclick=function(){var sh=shellW();try{sh.__dpGram.go(e.dataset.card)}catch(z){}}}
/* ---------- 🔄 fresh sentences: each review shows a sentence you haven't got right yet ---------- */
var LEARN=CFG.learnN||3;
function learnedPat(x){var s=S.it[x.id];return x.k==='pat'&&!!s&&(s.vs||[]).length>=LEARN}
function inst(x){var s=S.it[x.id]||{},vs=s.vs||[],all=x.v.map(function(v,i){return i});
  var cand=all.filter(function(i){return vs.indexOf(i)<0&&i!==s.lv});if(!cand.length)cand=all.filter(function(i){return i!==s.lv});if(!cand.length)cand=[0];
  var vi=cand[Math.floor(Math.random()*cand.length)],v=x.v[vi],lv=vs.length,f;
  if(lv===0)f=v.g?'gap':'build';else if(lv===1)f='build';else f=Math.random()<.7?'type':'build';
  var b={id:x.id,sec:x.sec,card:x.card,note:x.note,lang:'zh',_pat:x,_vi:vi,en:v.en};
  if(f==='gap')return Object.assign(b,{k:'mc',s:v.g.s,o:v.g.o,py:v.g.py,full:v.ans[0],pyf:v.pya[0]});
  if(f==='build')return Object.assign(b,{k:'build',t:v.t,tp:v.tp,dec:v.dec,dtp:v.dtp,ans:v.ans,pya:v.pya,pyf:v.pya[0],do:'🔄 '+esc(x.name)});
  return Object.assign(b,{k:'type',ans:v.ans,pya:v.pya,do:'🔄 '+esc(x.name)+' — say it in Chinese'})}
function patLine(x){if(x._vi==null)return '';var s=S.it[x.id]||{},n=(s.vs||[]).length;
  return '<div class="patl">🔄 '+esc(x._pat.name)+' · <b>'+Math.min(n,LEARN)+'/'+LEARN+'</b> different sentences right'+(n>=LEARN?' · learned ✓':'')+'</div>'}
/* ---------- ✍ find & fix: tap the mistake, then type the corrected sentence ---------- */
function fixHTML(x){return '<div class="do">Tap the word that’s wrong — or choose “Nothing wrong”.</div><div class="tiles fxw" id="fxw">'+x.w.map(function(w,i){return '<button class="tile zh" data-w="'+i+'">'+esc(w)+(PY(x)&&x.wp&&x.wp[i]?'<small>'+esc(x.wp[i])+'</small>':'')+'</button>'}).join('')+'</div>'+
  '<div class="row" id="fx1"><button class="ghost" id="fxok">✓ Nothing wrong</button></div><div id="fx2"></div>'}
function fixWire(x){var W=VP.querySelector('#fxw');
  function mark(){W.querySelectorAll('[data-w]').forEach(function(b){var i=+b.dataset.w;b.disabled=true;if((x.bad||[]).indexOf(i)>=0)b.classList.add('fxbad');if(i===CUR.tap)b.classList.add((x.bad||[]).indexOf(i)>=0?'fxhit':'fxmiss')});VP.querySelector('#fx1').style.display='none'}
  W.onclick=function(e){var b=e.target.closest('[data-w]');if(!b||CUR.tap!=null||CUR.fin)return;CUR.tap=+b.dataset.w;CUR.tapOk=!x.ok&&(x.bad||[]).indexOf(CUR.tap)>=0;mark();
    if(x.ok){fDone(x,false,'');return}
    VP.querySelector('#fx2').innerHTML='<div class="lbl">'+(CUR.tapOk?'✓ That’s the mistake. ':'✗ The mistake is marked. ')+'Now type the corrected sentence — 汉字 or toneless pinyin</div><input class="tin" id="tin" lang="zh-CN" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Corrected sentence"><div class="row"><button class="pri" id="chk">Check</button><button class="ghost" id="shw">Show answer</button></div>';
    var i=VP.querySelector('#tin');try{i.focus({preventScroll:true})}catch(z){}
    i.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(CUR.fin){var nx=VP.querySelector('#nx');if(nx)nx.click()}else fType(x,false)}});
    VP.querySelector('#chk').onclick=function(){fType(x,false)};VP.querySelector('#shw').onclick=function(){fType(x,true)}};
  VP.querySelector('#fxok').onclick=function(){if(CUR.tap!=null||CUR.fin)return;CUR.tap=-1;mark();fDone(x,!!x.ok,'')}}
function fType(x,gave){var inp=VP.querySelector('#tin'),mine=inp.value.trim();if(!gave&&!mine){inp.focus();return}
  var k=-1;if(!gave){x.ans.forEach(function(a,j){if(k<0&&norm(a)===norm(mine))k=j});if(k<0&&/[a-z]/i.test(mine)&&!/[㐀-鿿]/.test(mine))(x.pya||[]).forEach(function(a,j){if(k<0&&pyN(a)===pyN(mine))k=j})}
  inp.disabled=true;inp.classList.add(k>=0?'ok':'bad');VP.querySelectorAll('#chk,#shw').forEach(function(b){b.disabled=true});fDone(x,CUR.tapOk&&k>=0,mine,k,gave)}
function fDone(x,ok,mine,k,gave){if(CUR.fin)return;CUR.fin=true;CUR.okAll=ok;grade(x.id,ok);dpRec(x,ok,'',{q:x.w.join(''),a:x.ans[0],acc:x.ans,loose:x.pya||[],y:mine||(CUR.tap===-1?'✓ Nothing wrong':x.w[CUR.tap]||'')});RUN.res.push([x,ok]);
  var best=k>=0?x.ans[k]:x.ans[0],h='<b>'+(ok?'✓ Right':'✗ Not quite')+'</b>';
  if(x.ok)h+='<div class="muted">'+(ok?'Nothing wrong — it only looks odd.':'This sentence is correct.')+'</div>';
  else if(CUR.tap===-1)h+='<div class="muted">There was a mistake (marked above).</div>';
  h+='<div class="full zh">'+esc(best)+'</div>';if(PY(x)&&x.pya)h+='<div class="py">'+esc(x.pya[k>=0?k:0]||'')+'</div>';
  if(!x.ok&&x.ans.length>1)h+='<div class="muted">Also correct: <span class="zh">'+x.ans.filter(function(a){return a!==best}).map(esc).join(' · ')+'</span></div>';
  if(mine&&!gave&&!(k>=0))h+='<div class="muted">You wrote: <span class="zh">'+esc(mine)+'</span></div>';
  if(x.note)h+='<div class="note">'+x.note+'</div>';h+=xtra(x,best);
  var fb=VP.querySelector('#fb');fb.className='fb '+(ok?'ok':'bad');fb.innerHTML=h;wireX(x);VP.querySelector('#nx').onclick=next;try{VP.querySelector('#nx').focus({preventScroll:true})}catch(e){}
  fb.scrollIntoView({block:'nearest',behavior:'smooth'})}
/* ---------- ⚖ contrast rounds: one confusable pair at a time ---------- */
function cxHTML(){return '<div class="panel" style="margin-top:12px"><div class="lbl">⚖ Contrast rounds — one pair per round, the context decides</div><div class="modes cxm">'+CFG.pairs.map(function(p){var all=IT.filter(function(x){return x.pair===p.id}),n=0,w=0;all.forEach(function(x){var s=S.it[x.id];if(s){n+=s.n;w+=s.w}});
    return '<button class="mode" data-cx="'+p.id+'"><b>'+esc(p.t)+'</b><small>'+esc(p.d)+'</small><i>'+all.length+' sentences'+(n?' · '+Math.round((n-w)/n*100)+'% right':'')+'</i></button>'}).join('')+'</div></div>'}
function cxRound(id){return shuf(IT.filter(function(x){return x.pair===id}))}
/* ---------- 🎧 heard in your recordings (once you know a pattern) ---------- */
var RX=null,RAU=null,RSTOP=null;
function realHTML(x,c){RX=null;if(!CFG.real||!c||!CFG.real[c])return '';var s=S.it[x.id]||{},ok=x._vi!=null?(s.vs||[]).length>=LEARN:s.b>=3;if(!ok)return '';
  var L=CFG.real[c],e=L[Math.floor(Math.random()*L.length)];RX=e;var t=e.t,g=(e.g||[]).slice().sort(function(a,b){return b[0]-a[0]}),hl=esc(t);
  if(g.length){hl='';var pos=0;g.slice().reverse().forEach(function(z){hl+=esc(t.slice(pos,z[0]))+'<mark>'+esc(t.slice(z[0],z[1]))+'</mark>';pos=z[1]});hl+=esc(t.slice(pos))}
  return '<div class="realx"><div class="lbl">🎧 Heard in your recordings</div><div class="zh rxz">'+hl+'</div>'+(PY(x)&&e.py?'<div class="py">'+esc(e.py)+'</div>':'')+(e.tr?'<div class="muted">'+esc(e.tr)+'</div>':'')+
    '<div class="row"><button class="ghost" id="rxp">▶ Play the clip</button>'+(shellW()&&shellW().__dpOpenRec?'<button class="ghost" id="rxo">Open the recording</button>':'')+'</div><small class="muted">'+esc(e.src||'')+'</small></div>'}
function realWire(){if(!RX)return;var e=RX,p=VP.querySelector('#rxp'),o=VP.querySelector('#rxo');
  if(p)p.onclick=function(){try{var base=/\/apps\/[^/]*$/.test(location.pathname)?'../':'';if(!RAU){RAU=new Audio();RAU.addEventListener('timeupdate',function(){if(RSTOP!=null&&RAU.currentTime>=RSTOP){RAU.pause();RSTOP=null}})}
    var go=function(){try{RAU.currentTime=Math.max(0,e.s-.08)}catch(z){}RSTOP=e.e+.2;RAU.play().catch(function(){})};
    if(RAU._u!==e.u){RAU.src=base+e.u;RAU._u=e.u;RAU.addEventListener('loadedmetadata',go,{once:true});RAU.load()}else go()}catch(z){}};
  if(o)o.onclick=function(){try{shellW().__dpOpenRec(e.f,e.p)}catch(z){}}}
/* ---------- jump to one section (from a 💡 card's ▶ Practise button) ---------- */
function jump(sec){if(!SEC[sec])return;O.secs=[sec];save();start(pick([sec],O.n))}
window.__dpJump=jump;
/* ---------- end of round ---------- */
function label(x){if(x.k==='pat')return '<span>'+esc(x.name)+'</span> · <span class="zh">'+esc(x.v[0].ans[0])+'</span>';if(x.k==='fix')return '<span class="zh">'+esc(x.ans[0])+'</span>';if(x.k==='dual'){var sl=[x.a,x.b];return sl.map(function(s){return flag(s.lang)+' '+esc(s.full)}).join('<br>')}
  if(x.k==='build'||x.k==='type')return '<span class="zh">'+esc(x.ans[0])+'</span>';return '<span class="'+(isZh(x.lang)?'zh':'')+'">'+esc(x.fix||x.full||x.q||'')+'</span>'}
function done(){var r=RUN?RUN.res:[];RUN=null;var ok=r.filter(function(z){return z[1]}).length;
  var h='<div class="panel done"><h3>'+(r.length?ok+' / '+r.length+' right':'Round ended')+'</h3><p class="muted">'+(r.length&&ok===r.length?'Clean round. Items you got right come back later and later.':'Missed items are in ✗ Mistakes and come back tomorrow.')+'</p>';
  h+='<ul class="rev">'+r.map(function(z){return '<li class="'+(z[1]?'':'x')+'"><small>'+esc(z[0].en)+'</small><br>'+label(z[0])+'</li>'}).join('')+'</ul>';
  h+='<div class="row"><button class="pri" id="again">Another round ▶</button><button class="ghost" id="back">Sections</button></div></div>';
  VP.innerHTML=h;VP.querySelector('#again').onclick=function(){start(pick(O.secs,O.n))};VP.querySelector('#back').onclick=home;scrollTo(0,0)}
/* ---------- mistakes ---------- */
function mist(){var V=document.getElementById('v-mi'),m=missList();
  if(!m.length){V.innerHTML='<div class="panel"><p>No open mistakes. Anything you miss shows up here until you get it right.</p></div>';return}
  V.innerHTML='<div class="panel"><div class="row" style="margin-top:0"><button class="pri" id="pm">Practise these '+m.length+' ▶</button></div><ul class="rev ml">'+m.map(function(x){return '<li class="x"><div><small>'+esc(SEC[x.sec].t)+' · '+esc(x.k==='pat'?x.name:x.en)+'</small><br>'+label(x)+'</div></li>'}).join('')+'</ul></div>';
  V.querySelector('#pm').onclick=function(){start(shuf(m).slice(0,30))}}
/* ---------- rules ---------- */
function ref(){var V=document.getElementById('v-rf');if(!V.dataset.on){V.innerHTML='<div class="panel ref">'+CFG.ref+'</div>';V.dataset.on=1}}
/* ---------- stats ---------- */
function stats(){var V=document.getElementById('v-st');
  var h='<div class="panel"><table class="st"><thead><tr><th>Section</th><th class="n">practised</th><th class="n">accuracy</th><th class="n">due</th><th class="n">open ✗</th></tr></thead><tbody>'+SECS.map(function(s){var all=IT.filter(function(x){return x.sec===s.id}),seen=all.filter(function(x){return S.it[x.id]&&S.it[x.id].n}),n=0,w=0;
    seen.forEach(function(x){n+=S.it[x.id].n;w+=S.it[x.id].w});return '<tr><td>'+esc(s.t)+'</td><td class="n">'+seen.length+'/'+all.length+'</td><td class="n">'+(n?Math.round((n-w)/n*100)+'%':'–')+'</td><td class="n">'+all.filter(function(x){return isDue(x.id)}).length+'</td><td class="n">'+all.filter(function(x){return S.it[x.id]&&S.it[x.id].m}).length+'</td></tr>'}).join('')+'</tbody></table>';
  var PT=IT.filter(function(x){return x.k==='pat'});if(PT.length){h+='<div class="lbl">🔄 Fresh-sentence patterns · '+PT.filter(learnedPat).length+'/'+PT.length+' learned</div><table class="st"><tbody>'+PT.map(function(x){var s=S.it[x.id]||{},n=(s.vs||[]).length;
      return '<tr><td>'+esc(x.name)+'</td><td class="n" title="different sentences right">'+'●●●'.slice(0,Math.min(n,LEARN))+'○○○'.slice(0,Math.max(0,LEARN-n))+'</td><td class="n">'+(isDue(x.id)?'due':s.n?'':'new')+'</td></tr>'}).join('')+'</tbody></table>'}
  var days=Object.keys(S.log).sort().slice(-14);if(days.length){h+='<div class="lbl">Last days</div><table class="st"><tbody>'+days.reverse().map(function(d){var v=S.log[d];d=String(d);return '<tr><td>'+d.slice(6)+'.'+d.slice(4,6)+'.</td><td class="n">'+(v[0]+v[1])+' answers</td><td class="n">'+Math.round(v[0]/(v[0]+v[1])*100)+'% right</td></tr>'}).join('')+'</tbody></table>'}
  h+='<div class="row"><button class="ghost" id="rs">Reset progress…</button></div></div>';V.innerHTML=h;
  V.querySelector('#rs').onclick=function(){var b=V.querySelector('#rs');if(b.dataset.c){S.it={};S.log={};save();head();stats()}else{b.dataset.c=1;b.textContent='Tap again to erase all progress'}}}
/* ---------- keys ---------- */
document.addEventListener('keydown',function(e){if(TAB!=='pr'||!CUR)return;if(e.target.tagName==='INPUT')return;
  if((e.key==='l'||e.key==='L')&&CUR.fin){var sy=VP.querySelector('#say');if(sy){e.preventDefault();sy.click()}return}
  if(e.key==='Enter'){var nx=VP.querySelector('#nx');if(nx){e.preventDefault();nx.click();return}var c=VP.querySelector('#chk');if(c&&!c.disabled){e.preventDefault();c.click()}return}
  var d=+e.key;if(!d||CUR.fin||!CUR.slots)return;var si=0;while(si<CUR.slots.length&&CUR.ans[si]!=null)si++;if(si>=CUR.slots.length)return;
  var b=VP.querySelectorAll('.opt[data-s="'+si+'"]')[d-1];if(b){e.preventDefault();b.click()}});
/* ---------- boot ---------- */
var stl=document.createElement('style');stl.textContent='.tin{width:100%;box-sizing:border-box;font:inherit;font-size:1.3rem;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--sheet);color:var(--ink)}.tin.ok{border-color:var(--green);background:var(--green-soft)}.tin.bad{border-color:var(--red);background:var(--red-soft)}.do{font-weight:600;margin:6px 0 8px;color:var(--accent,inherit)}.qsit{color:var(--muted);font-size:.95rem;margin-top:4px}.patl{margin:8px 0 2px;font-size:.88rem;color:var(--muted)}.patl b{color:var(--ink)}.fxw .tile{cursor:pointer}.fxw .tile.fxbad{border-color:var(--red);background:var(--red-soft)}.fxw .tile.fxhit{border-color:var(--green);background:var(--green-soft);box-shadow:0 0 0 2px var(--green)}.fxw .tile.fxmiss{box-shadow:0 0 0 2px var(--red)}.realx{margin-top:12px;padding:10px 12px;border:1.5px dashed var(--line);border-radius:12px}.realx .rxz{font-size:1.15rem;margin:4px 0}.realx mark{background:var(--accent-soft,#fde68a);color:inherit;border-radius:3px;padding:0 1px}';document.head.appendChild(stl);
function boot(){var fid=window.__dpFID||'';if(CFG.instB&&fid===CFG.instB)INST='b';
  var T=INST==='b'?CFG.titleB:CFG.title;document.getElementById('h1').innerHTML=T;document.title=(INST==='b'?CFG.docTitleB:CFG.docTitle)||document.title;
  head();tab('pr')}
addEventListener('storage',function(e){if(e.key&&e.key.indexOf(KEY)<0)return;var o=O;load();S.o=o;O=o;head()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
</script></body></html>
