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
function cur(){if(D.body.classList.contains('dp-today'))return null;var f=stage.querySelector('iframe:not([hidden])');return f?String(f.dataset.id).replace(/^(wf|case)-/,''):null}
function curLang(c){c=c||cur();if(!c)return null;var L=langs();for(var i=0;i<L.length;i++){if(L[i].id===c||(L[i].ms&&L[i].ms.some(function(m){return m[0]===c})))return L[i].id}return null}
function byAct(ms){var out=[];ms.forEach(function(m){var a=m[3]||0;(out[a]=out[a]||[]).push(m)});return out}
/* ---------- tags: chips filter the drill list (same filter in the side menu and the phone directory) ---------- */
var TG=window.__dpTags||null;
function tSel(){return TG?TG.sel():[]}
function tOk(id,a){return !TG||TG.match(id,a)}
function tMs(L,a){return L.ms?L.ms.filter(function(m){return tOk(m[0],a)}):null}
function tCount(a){var n=0;langs().forEach(function(L){if(L.ms)n+=tMs(L,a).length;else if(tOk(L.id,a))n++});return n}
var tgOpen=false;try{tgOpen=localStorage.getItem('drillpack:shell:tagopen')==='1'}catch(e){}
function tgHead(a,cls){var on=a.length,n=on?tCount(a):0;
  return '<button type="button" class="'+cls+' tg-tog" data-tagtog="1" aria-expanded="'+tgOpen+'"><span class="ic" aria-hidden="true">🏷</span><span class="tg-lb">'+(on?esc(TG.summary(a)):'Filter by tag')+'</span>'+(on?'<small class="tg-cnt">'+n+'</small>':'<span class="chev" aria-hidden="true">▶</span>')+'</button>'}
function tgPanel(a){return tgOpen?TG.chips(a,a.length?tCount(a):null):''}
function tgClick(e,after){var c=e.target.closest('[data-tag]'),x=e.target.closest('[data-tagclear]'),t=e.target.closest('[data-tagtog]');
  if(!c&&!x&&!t)return false;e.preventDefault();
  if(t){tgOpen=!tgOpen;try{localStorage.setItem('drillpack:shell:tagopen',tgOpen?'1':'0')}catch(z){}}
  else if(c)TG.toggle(c.dataset.tag);else TG.set([]);
  after();return true}
addEventListener('drillpack:tags',function(){lastSide='';paintSide()});
function go(id){if(id==='mlog'){if(window.__dpMlog)window.__dpMlog();return}if(/^lib:/.test(id)){if(window.__dpLib)window.__dpLib(id.slice(4));return}var t=T(id);if(t)t.click()}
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
var openL={},openF={};
function sideHTML(){var c=cur(),cl=curLang(c),h='<div class="v3brand"><span>Drills</span><button type="button" class="v3x" data-x="1" title="Hide the side menu" aria-label="Hide the side menu">«</button></div>';
  var tb=T('today');h+='<button type="button" class="v3a" data-go="today" aria-current="'+(!c&&!window.__dpLibOn)+'"><span class="ic" aria-hidden="true">'+icon(tb)+'</span><span>Today</span></button><button type="button" class="v3a v3ml" data-go="mlog"><span class="ic" aria-hidden="true">📒</span><span>Mistakes log</span></button><div class="v3sep"></div>';
  var P=pinsNow();if(P.length)h+='<p class="v3h v3ph">Pinned</p>'+P.map(function(id){var nm=window.__dpNameOf?window.__dpNameOf(id):id;return '<div class="v3r"><button type="button" class="v3d v3pd" data-go="'+esc(id)+'" aria-current="'+(id===c)+'"><span class="ic" aria-hidden="true">'+icon(T(id))+'</span><span>'+esc(nm)+'</span></button>'+star(id,nm)+'</div>'}).join('')+'<div class="v3sep"></div>';
  h+='<button type="button" class="v3a v3libtop" data-go="lib:" aria-current="'+(!c&&!!window.__dpLibOn)+'"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span></button>';
  var TA=tSel(),fil=TA.length>0;
  if(TG)h+=tgHead(TA,'v3a')+tgPanel(TA);
  if(fil&&!tCount(TA))h+='<p class="tg-none">No drill has all of these tags. <button type="button" class="tg-clear" data-tagclear="1">Clear</button></p>';
  langs().forEach(function(L){
    if(!L.ms){if(fil&&!tOk(L.id,TA))return;h+='<button type="button" class="v3a" data-go="'+esc(L.id)+'" aria-current="'+(c===L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span></button>';return}
    var MS=fil?tMs(L,TA):L.ms;if(!MS.length)return;
    var open=fil?(openF[L.id]!=null?openF[L.id]:true):(openL[L.id]!=null?openL[L.id]:L.id===cl);
    h+='<details class="v3l" data-l="'+esc(L.id)+'"'+(open?' open':'')+'><summary class="v3a" aria-current="'+(L.id===cl)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span>'+(fil?'<small class="tg-cnt">'+MS.length+'</small>':'')+'<span class="chev" aria-hidden="true">▶</span></summary><div class="v3body">';
    byAct(MS).forEach(function(list,a){if(!list)return;h+='<p class="v3h">'+esc(ACT[a]||'')+'</p>'+
      list.map(function(m){return '<div class="v3r"><button type="button" class="v3d" data-go="'+esc(m[0])+'" aria-current="'+(m[0]===c)+'">'+esc(m[1])+'</button>'+star(m[0],m[1])+'</div>'}).join('')});
    h+='</div></details>'});
  return h}
var lastSide='';
function paintSide(){if(!sideOn())return;var h=sideHTML();if(h===lastSide)return;var st=side.scrollTop;side.innerHTML=h;lastSide=h;side.scrollTop=st}
side.addEventListener('click',function(e){if(TG&&tgClick(e,function(){lastSide='';paintSide()}))return;var x=e.target.closest('[data-x]');if(x){ls(SK,'off');applySide();return}
  var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}
  var g=e.target.closest('[data-go]');if(!g)return;e.preventDefault();var id=g.dataset.go;
  if(tgOpen&&tSel().length&&id!=='today'){tgOpen=false;lastSide=''}
  if(id==='today'){if(window.__dpToday)window.__dpToday();setTimeout(paintSide,60);return}go(id);setTimeout(paintSide,60)});
side.addEventListener('toggle',function(e){var d=e.target;if(d.classList&&d.classList.contains('v3l')){(tSel().length?openF:openL)[d.dataset.l]=d.open;lastSide=''}},true);
addEventListener('drillpack:tags',function(){openF={}});
addEventListener('drillpack:switch',function(){setTimeout(paintSide,40)});
new MutationObserver(function(){setTimeout(paintSide,30)}).observe(D.body,{attributes:true,attributeFilter:['class']});
applySide();paintSide();

/* ---------- phone: the language sheet becomes one directory ---------- */
function dirHTML(openId,cls){var c=cur();var h='<div class="v3dir'+(cls?' '+cls:'')+'">';
  h+='<div class="v3dl"><button type="button" class="v3one v3libtop" data-go="lib:"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span><small>中文 · Deutsch · Русский ›</small></button></div>';
  var TA=tSel(),fil=TA.length>0;
  if(TG)h+='<div class="v3dl tg-dl'+(tgOpen||fil?' on':'')+'">'+tgHead(TA,'v3one')+tgPanel(TA)+'</div>';
  if(fil&&!tCount(TA))h+='<p class="tg-none">No drill has all of these tags. <button type="button" class="tg-clear" data-tagclear="1">Clear</button></p>';
  langs().forEach(function(L){
    if(!L.ms){if(fil&&!tOk(L.id,TA))return;h+='<div class="v3dl"><button type="button" class="v3one" data-go="'+esc(L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>open ›</small></button></div>';return}
    var MS=fil?tMs(L,TA):L.ms,n=MS.length;if(!n)return;
    h+='<details class="v3dl"'+(fil||L.id===openId?' open':'')+'><summary><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>'+n+(fil?' match':' drills')+'</small></summary><div class="v3dr">';
    byAct(MS).forEach(function(list,a){if(!list)return;h+='<b>'+esc(ACT[a]||'')+'</b><div class="v3rows">'+
      list.map(function(m){return '<div class="v3r"><button type="button" class="v3c" data-go="'+esc(m[0])+'" aria-current="'+(m[0]===c)+'">'+esc(m[1])+'</button>'+star(m[0],m[1])+'</div>'}).join('')+'</div>'});
    h+='</div></details>'});
  return h+'</div>'}
var back=D.getElementById('lpkBack');
function closeSheetThen(fn){if(back&&!back.hidden){back.hidden=true;var hs=null;try{hs=history.state}catch(e){}if(hs&&hs.lpk){try{history.back()}catch(e){}setTimeout(fn,260);return}}fn()}
if(back)new MutationObserver(function(){if(back.hidden)return;var g=back.querySelector('.lpk-grid');if(!g)return;var old=back.querySelector('.v3dir');if(old)old.remove();
  var box=D.createElement('div');box.innerHTML=dirHTML(curLang());var dir=box.firstChild;g.parentNode.insertBefore(dir,g);g.classList.add('v3hide');
  var hh=g.previousElementSibling;if(hh&&hh.tagName==='H2'&&!hh.dataset.v3){hh.dataset.v3='1';hh.textContent='Languages · tap a drill'}
  dir.addEventListener('click',function(e){if(TG&&tgClick(e,function(){var b2=D.createElement('div');b2.innerHTML=dirHTML(curLang());dir.innerHTML=b2.firstChild.innerHTML}))return;var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}var b=e.target.closest('[data-go]');if(!b)return;e.preventDefault();var id=b.dataset.go;closeSheetThen(function(){go(id)})})}).observe(back,{attributes:true,attributeFilter:['hidden']});

})();
