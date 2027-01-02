(function(){
var D=document,tabs=D.getElementById('tabs'),bar=D.querySelector('header.bar'),stage=D.getElementById('stage');
if(!tabs||!bar||!stage)return;
var ACT=window.__dpCATN||['Learn','Words','Listen','Write'];
function T(id){return D.getElementById('t-'+id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function icon(b){var ic=b&&b.querySelector('.ic');return ic?ic.innerHTML:''}
function langs(){var G=window.__dpGroups||[];
  return [].slice.call(tabs.querySelectorAll('.t')).filter(function(b){return b.id!=='t-today'&&!b.classList.contains('tm')&&!b.hidden}).map(function(b){
    var id=b.id.slice(2),g=G.filter(function(x){return x.id===id})[0],lb=b.querySelector('.lb');lb=lb?lb.textContent:id;
    return {id:id,btn:b,label:lb,ms:g?g.ms:null}})}
function cur(){if(D.body.classList.contains('dp-today'))return null;var f=stage.querySelector('iframe:not([hidden])');return f?String(f.dataset.id).replace(/^case-/,''):null}
function curLang(c){c=c||cur();if(!c)return null;var L=langs();for(var i=0;i<L.length;i++){if(L[i].id===c||(L[i].ms&&L[i].ms.some(function(m){return m[0]===c})))return L[i].id}return null}
function byAct(ms){var out=[];ms.forEach(function(m){var a=m[3]||0;(out[a]=out[a]||[]).push(m)});return out}
/* ---------- Dec 2026: one switch, two views of the same drills (By language · By drill type) and one search field ---------- */
var TG=window.__dpTags||null;
/* Dec 2026: drills that are not a language (Мосты) show only in the By-drill-type view and in search */
var NOTLANG={bridge:1};
var VK='drillpack:shell:menuview';function view(){return lg(VK)==='type'?'type':'lang'}
var TYPES=[['grammar','Grammar',['ru','ruth','rusatz','de','satz','deirr','zhpat','zhpart','hsk','fr','en','by','cu']],
  ['preps','Prepositions & endings',['zhprep','derek','ruend','deend']],
  ['conn','Connectors',['zhconn','ruconn','deconn','frconn','enconn']],
  ['words','Words & phrases',['zhv','zhkarten','zhhom','zhrad','zhzi','zhmw','zhkou','debild','rubild','dekarten','deredem','enpv','encol']],
  ['wform','Word formation',['wf-ru','wf-de','wf-fr','wf-en','wf-by']],
  ['listen','Listening',['zhl','zhl2','zhmy','zhpod','zhfog','zhalien','zhtone','rul','dehoer']],
  ['real','Real speech',['zhreal','dereal','rureal','zhsent','desatz']],
  ['write','Writing, speaking & analysis',['zhret','zhwr','ruwr','dewr','deakad','frakad','zhan','ruan','dean','fran']],
  ['natural','Natural & idiomatic',['denat','frnat','ennat']],
  ['findfix','Find & fix',['deff','ruff','zhff']],
  ['cross','Cross-language',['bridge','motion','rudeprep','rubg']]];
function allDrills(){var out=[];langs().forEach(function(L){if(L.ms)L.ms.forEach(function(m){out.push({id:m[0],name:m[1],lang:L.label,lid:L.id})});else out.push({id:L.id,name:L.label,lang:'',lid:L.id,solo:1})});return out}
function byType(){var A=allDrills(),by={},used={};A.forEach(function(d){by[d.id]=d});
  var out=TYPES.map(function(t){var ds=t[2].map(function(id){return by[id]}).filter(Boolean);ds.forEach(function(d){used[d.id]=1});return {id:t[0],label:t[1],ds:ds}});
  var rest=A.filter(function(d){return !used[d.id]});if(rest.length)out.push({id:'other',label:'Other',ds:rest});return out.filter(function(t){return t.ds.length})}
var QS='';
function qMatch(d,q){q=String(q||'').trim().toLowerCase();if(!q)return true;var ps=q.split(/\s+/),tags=ps.filter(function(x){return x.charAt(0)==='#'}).map(function(x){return x.slice(1)}).filter(Boolean),ws=ps.filter(function(x){return x.charAt(0)!=='#'});
  if(tags.length){if(!TG)return false;var labs=TG.of(d.id).map(function(t){return (t+' '+TG.label(t)).toLowerCase()});if(!tags.every(function(t){return labs.some(function(l){return l.indexOf(t)>=0})}))return false}
  var hay=(d.name+' '+d.lang+' '+d.id).toLowerCase();return ws.every(function(w){return hay.indexOf(w)>=0})}
function recentIds(){var o={};try{o=JSON.parse(lg(UK)||'{}')||{}}catch(e){}var P=pinsNow(),ids={};allDrills().forEach(function(d){ids[d.id]=1});
  return Object.keys(o).filter(function(k){return ids[k]&&P.indexOf(k)<0&&o[k]&&o[k].t}).sort(function(a,b){return o[b].t-o[a].t}).slice(0,3)}
function nameOf(id){return window.__dpNameOf?window.__dpNameOf(id):id}
function viewSw(cls){var v=view();return '<div class="v3view '+(cls||'')+'" role="group" aria-label="Arrange the menu"><button type="button" data-view="lang" aria-pressed="'+(v==='lang')+'">By language</button><button type="button" data-view="type" aria-pressed="'+(v==='type')+'">By drill type</button></div>'}
function searchBox(cls){return '<input type="search" class="v3q '+(cls||'')+'" data-q="1" enterkeyhint="search" placeholder="Find a drill · #tag" aria-label="Find a drill by name or #tag" value="'+esc(QS)+'">'}
function go(id){if(/^ext:/.test(id)){if(window.__dpExt)window.__dpExt(id.slice(4));return}if(id==='mlog'){if(window.__dpMlog)window.__dpMlog();return}if(/^lib:/.test(id)){if(window.__dpLib)window.__dpLib(id.slice(4));return}var t=T(id);if(t)t.click()}
/* ---------- v6: a star on every drill (pin from anywhere), the Listen library per language ---------- */
function pinsNow(){return window.__dpPins?window.__dpPins():[]}
function star(id,nm){var on=pinsNow().indexOf(id)>=0;return '<button type="button" class="v3st" data-star="'+esc(id)+'" aria-pressed="'+on+'" title="'+(on?'Unpin':'Pin to Today')+'" aria-label="'+(on?'Unpin ':'Pin ')+esc(nm||id)+'">'+(on?'★':'☆')+'</button>'}
function hasLib(L){var S=window.__dpLibSrc||{};return L.ms&&L.ms.some(function(m){return S[m[0]]})}
function starClick(b){var id=b.dataset.star;if(window.__dpTogglePin)window.__dpTogglePin(id);var on=pinsNow().indexOf(id)>=0;
  [].forEach.call(D.querySelectorAll('[data-star="'+id.replace(/"/g,'')+'"]'),function(x){x.setAttribute('aria-pressed',String(on));x.textContent=on?'★':'☆';x.title=on?'Unpin':'Pin to Today'});lastSide='';paintSide()}
window.__dpSidePaint=function(){lastSide='';paintSide()};

/* ---------- usage, for the home shortcuts ---------- */
var UK='drillpack:shell:use';
addEventListener('drillpack:switch',function(){setTimeout(function(){var c=cur();if(!c)return;var o={};try{o=JSON.parse(lg(UK)||'{}')||{}}catch(e){}
  var r=o[c]||(o[c]={n:0,t:0});r.n++;r.t=Date.now();ls(UK,JSON.stringify(o));paintSide()},80)});

/* ---------- desktop sidebar ---------- */
var side=D.createElement('aside');side.className='v3side';side.setAttribute('aria-label','Languages and drills');D.body.appendChild(side);
var opener=D.createElement('button');opener.type='button';opener.className='v3open';opener.title='Show the side menu';opener.setAttribute('aria-label','Show the side menu');opener.textContent='☰';
bar.insertBefore(opener,bar.firstChild);
var SK='drillpack:shell:side';
function sideOn(){return lg(SK)!=='off'}
function applySide(){var on=sideOn();D.body.classList.toggle('v3s',on);D.body.classList.toggle('v3s-off',!on);try{dispatchEvent(new Event('resize'))}catch(e){}}
opener.addEventListener('click',function(){ls(SK,'on');applySide();paintSide()});
var openL={};
function rowD(d,c,lang){return '<div class="v3r"><button type="button" class="v3d v3pd" data-go="'+esc(d.id)+'" aria-current="'+(d.id===c)+'"><span class="ic" aria-hidden="true">'+icon(T(d.id))+'</span><span>'+esc(d.name)+(lang&&d.lang?'<small class="v3lg">'+esc(d.lang)+'</small>':'')+'</span></button>'+star(d.id,d.name)+'</div>'}
function listHTML(c,cl){var h='';
  if(QS.trim()){var M=allDrills().filter(function(d){return qMatch(d,QS)});
    return '<p class="v3h">'+M.length+' found</p>'+(M.length?M.map(function(d){return rowD(d,c,true)}).join(''):'<p class="tg-none">No drill matches. Tags: '+(TG?TG.TAGS.map(function(t){return '#'+t[0]}).join(' '):'')+'</p>')}
  if(view()==='type'){byType().forEach(function(t){var open=openT[t.id]!=null?openT[t.id]:t.ds.some(function(d){return d.id===c});
      h+='<details class="v3l" data-t="'+esc(t.id)+'"'+(open?' open':'')+'><summary class="v3a"><span class="ic v3ti" aria-hidden="true">'+TICON[t.id]+'</span><span>'+esc(t.label)+'</span><small class="tg-cnt">'+t.ds.length+'</small><span class="chev" aria-hidden="true">▶</span></summary><div class="v3body">'+
        t.ds.map(function(d){return rowD(d,c,true)}).join('')+'</div></details>'});return h}
  langs().forEach(function(L){if(NOTLANG[L.id])return;
    if(!L.ms){h+='<button type="button" class="v3a" data-go="'+esc(L.id)+'" aria-current="'+(c===L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span></button>';return}
    var open=openL[L.id]!=null?openL[L.id]:L.id===cl;
    h+='<details class="v3l" data-l="'+esc(L.id)+'"'+(open?' open':'')+'><summary class="v3a" aria-current="'+(L.id===cl)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><span class="chev" aria-hidden="true">▶</span></summary><div class="v3body">';
    byAct(L.ms).forEach(function(list,a){if(!list)return;h+='<p class="v3h">'+esc(ACT[a]||'')+'</p>'+
      list.map(function(m){return '<div class="v3r"><button type="button" class="v3d" data-go="'+esc(m[0])+'" aria-current="'+(m[0]===c)+'">'+esc(m[1])+'</button>'+star(m[0],m[1])+'</div>'}).join('')});
    h+='</div></details>'});
  return h}
var TICON={grammar:'📐',preps:'🔗',conn:'🧩',words:'🗂',wform:'🌱',listen:'🎧',real:'🎙',write:'✍',natural:'🗣',findfix:'🔍',cross:'🌉',other:'•'};
function sideHTML(){var c=cur(),cl=curLang(c),h='<div class="v3brand"><span>Drills</span><button type="button" class="v3x" data-x="1" title="Hide the side menu" aria-label="Hide the side menu">«</button></div>';
  var tb=T('today'),pg=window.__dpPage?window.__dpPage():'today';h+='<button type="button" class="v3a" data-go="today" aria-current="'+(!c&&pg==='today')+'"><span class="ic" aria-hidden="true">'+icon(tb)+'</span><span>Today</span></button><button type="button" class="v3a v3ml" data-go="mlog" aria-current="'+(!c&&pg==='mlog')+'"><span class="ic" aria-hidden="true">📒</span><span>Mistakes log</span></button>'+
    '<button type="button" class="v3a v3libtop" data-go="lib:" aria-current="'+(!c&&pg==='lib')+'"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span></button>'+
    ['prog','find'].map(function(x){return '<button type="button" class="v3a v3x-'+x+'" data-go="ext:'+x+'" aria-current="'+(!c&&pg===x)+'"><span class="ic" aria-hidden="true">'+(x==='prog'?'🌃':'🔎')+'</span><span>'+(x==='prog'?'Progress':'Find a word')+'</span></button>'}).join('')+'<div class="v3sep"></div>';
  var P=pinsNow(),R=recentIds(),by={};allDrills().forEach(function(d){by[d.id]=d});
  if(P.length)h+='<p class="v3h v3ph">Pinned</p>'+P.map(function(id){var d=by[id]||{id:id,name:nameOf(id),lang:''};return rowD(d,c,false)}).join('');
  if(R.length)h+='<p class="v3h">Recent</p>'+R.map(function(id){return rowD(by[id],c,false)}).join('');
  if(P.length||R.length)h+='<div class="v3sep"></div>';
  h+=viewSw()+searchBox()+'<div class="v3res">'+listHTML(c,cl)+'</div>';
  return h}
var openT={};
var lastSide='';
function paintSide(){if(!sideOn())return;var h=sideHTML();if(h===lastSide)return;var st=side.scrollTop,ae=D.activeElement,typing=ae&&ae.classList&&ae.classList.contains('v3q')&&side.contains(ae),pos=typing?ae.selectionStart:0;side.innerHTML=h;lastSide=h;side.scrollTop=st;
  if(typing){var q=side.querySelector('.v3q');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(e){}}}}
side.addEventListener('click',function(e){var vw=e.target.closest('[data-view]');if(vw){ls(VK,vw.dataset.view);lastSide='';paintSide();return}var x=e.target.closest('[data-x]');if(x){ls(SK,'off');applySide();return}
  var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}
  var g=e.target.closest('[data-go]');if(!g)return;e.preventDefault();var id=g.dataset.go;
  if(id==='today'){if(window.__dpToday)window.__dpToday();setTimeout(paintSide,60);return}go(id);setTimeout(paintSide,60)});
/* only what you open or close yourself is remembered; the open drill's language opens by itself and closes again when you leave it */
side.addEventListener('click',function(e){var s=e.target.closest('summary'),d=s&&s.parentNode;if(!d||!d.classList.contains('v3l'))return;if(d.dataset.t)openT[d.dataset.t]=!d.open;else openL[d.dataset.l]=!d.open;lastSide=''});
side.addEventListener('input',function(e){if(!e.target.classList.contains('v3q'))return;QS=e.target.value;var r=side.querySelector('.v3res');if(r){var c=cur();r.innerHTML=listHTML(c,curLang(c))}lastSide=''});
side.addEventListener('keydown',function(e){if(e.target.classList&&e.target.classList.contains('v3q')&&e.key==='Enter'){var b=side.querySelector('.v3res [data-go]');if(b){e.preventDefault();b.click()}}});
addEventListener('drillpack:switch',function(){setTimeout(paintSide,40)});
new MutationObserver(function(){setTimeout(paintSide,30)}).observe(D.body,{attributes:true,attributeFilter:['class']});
applySide();paintSide();

/* ---------- phone: the language sheet becomes one directory ---------- */
function dirList(openId){var c=cur(),h='';
  function row(d,lang){return '<div class="v3r"><button type="button" class="v3c" data-go="'+esc(d.id)+'" aria-current="'+(d.id===c)+'">'+esc(d.name)+(lang&&d.lang?' <small class="v3lg">'+esc(d.lang)+'</small>':'')+'</button>'+star(d.id,d.name)+'</div>'}
  if(QS.trim()){var M=allDrills().filter(function(d){return qMatch(d,QS)});return '<div class="v3dl on"><div class="v3dr"><b>'+M.length+' found</b><div class="v3rows">'+M.map(function(d){return row(d,true)}).join('')+'</div></div></div>'}
  if(view()==='type'){byType().forEach(function(t){h+='<details class="v3dl"'+(t.ds.some(function(d){return d.id===c})?' open':'')+'><summary><span class="ic v3ti" aria-hidden="true">'+TICON[t.id]+'</span><span>'+esc(t.label)+'</span><small>'+t.ds.length+' drills</small></summary><div class="v3dr"><div class="v3rows">'+t.ds.map(function(d){return row(d,true)}).join('')+'</div></div></details>'});return h}
  langs().forEach(function(L){if(NOTLANG[L.id])return;
    if(!L.ms){h+='<div class="v3dl"><button type="button" class="v3one" data-go="'+esc(L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>open ›</small></button></div>';return}
    h+='<details class="v3dl"'+(L.id===openId?' open':'')+'><summary><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>'+L.ms.length+' drills</small></summary><div class="v3dr">';
    byAct(L.ms).forEach(function(list,a){if(!list)return;h+='<b>'+esc(ACT[a]||'')+'</b><div class="v3rows">'+list.map(function(m){return row({id:m[0],name:m[1]},false)}).join('')+'</div>'});
    h+='</div></details>'});
  return h}
function dirHTML(openId,cls){var h='<div class="v3dir'+(cls?' '+cls:'')+'">';
  var P=pinsNow(),R=recentIds(),by={};allDrills().forEach(function(d){by[d.id]=d});
  if(R.length)h+='<div class="v3dl v3rec"><div class="v3dr"><b>Recent</b><div class="v3rows">'+R.map(function(id){var d=by[id];return '<div class="v3r"><button type="button" class="v3c" data-go="'+esc(id)+'">'+esc(d.name)+(d.lang?' <small class="v3lg">'+esc(d.lang)+'</small>':'')+'</button>'+star(id,d.name)+'</div>'}).join('')+'</div></div></div>';
  h+='<div class="v3dl"><button type="button" class="v3one v3libtop" data-go="lib:"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span><small>中文 · Deutsch · Русский ›</small></button></div>'+
    '';
  /* Dec 2026: the list comes first — Progress and Find a word live on Today, and the search field opens from the 🔍 button */
  h+='<div class="v7tools'+(QS.trim()?' v7q':'')+'">'+viewSw('v3view-m')+'<button type="button" class="v7sb" data-qopen="1" aria-label="Find a drill by name or #tag" title="Find a drill" aria-expanded="'+!!QS.trim()+'"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg></button>'+searchBox('v3q-m')+'</div><div class="v3dres">'+dirList(openId)+'</div>';
  return h+'</div>'}
var back=D.getElementById('lpkBack');
function closeSheetThen(fn){if(back&&!back.hidden){back.hidden=true;var hs=null;try{hs=history.state}catch(e){}if(hs&&hs.lpk){try{history.back()}catch(e){}setTimeout(fn,260);return}}fn()}
if(back)new MutationObserver(function(){if(back.hidden)return;var g=back.querySelector('.lpk-grid');if(!g)return;var old=back.querySelector('.v3dir');if(old)old.remove();
  var box=D.createElement('div');box.innerHTML=dirHTML(curLang());var dir=box.firstChild;g.parentNode.insertBefore(dir,g);g.classList.add('v3hide');
  var hh=g.previousElementSibling;if(hh&&hh.tagName==='H2'&&!hh.dataset.v3){hh.dataset.v3='1';hh.textContent='Languages · tap a drill'}
  dir.addEventListener('input',function(e){if(!e.target.classList.contains('v3q'))return;QS=e.target.value;dir.querySelector('.v3dres').innerHTML=dirList(curLang())});
  var tapT=0;dir.addEventListener('click',function(e){if(e.target.closest('summary'))tapT=Date.now()},true);
  dir.addEventListener('toggle',function(e){var d=e.target;if(!d.open||!d.classList||!d.classList.contains('v3dl'))return;
    [].forEach.call(dir.querySelectorAll('details.v3dl[open]'),function(o){if(o!==d)o.open=false});
    var sh=dir.closest('.lpk');if(!sh||Date.now()-tapT>800)return;requestAnimationFrame(function(){var top=d.getBoundingClientRect().top-sh.getBoundingClientRect().top+sh.scrollTop-8;try{sh.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}catch(x){sh.scrollTop=Math.max(0,top)}})},true);
  dir.addEventListener('click',function(e){var qo=e.target.closest('[data-qopen]');if(qo){var tl=qo.parentNode,q=tl.querySelector('.v3q'),on=!tl.classList.contains('v7q');tl.classList.toggle('v7q',on);qo.setAttribute('aria-expanded',String(on));
      if(on){try{q.focus()}catch(x){}}else if(QS){QS='';q.value='';dir.querySelector('.v3dres').innerHTML=dirList(curLang())}return}
    var vw=e.target.closest('[data-view]');if(vw){ls(VK,vw.dataset.view);dir.querySelectorAll('[data-view]').forEach(function(x){x.setAttribute('aria-pressed',String(x===vw))});dir.querySelector('.v3dres').innerHTML=dirList(curLang());lastSide='';paintSide();return}var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}var b=e.target.closest('[data-go]');if(!b)return;e.preventDefault();var id=b.dataset.go;closeSheetThen(function(){go(id)})})}).observe(back,{attributes:true,attributeFilter:['hidden']});

})();
