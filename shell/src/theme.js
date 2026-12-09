(function(){
/* ===== ☀ Sun theme (Nov 2026): warm green, peach and golden yellow.
   Recolours the bundle and every drill by swapping the shared palette colours in their stylesheets
   (custom properties on :root, plus a few interface colours); pictures keep their own colours.
   Switch: ⋮ menu → Sun theme. "Classic" brings the original colours back exactly. ===== */
if(window.__dpTheme||window.__dpScan)return;
var D=document,root=D.documentElement;
function SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
var sh=SH();
function store(){try{return (sh||window).localStorage}catch(e){return null}}
function isOn(){var L=store();var v=null;try{v=L&&L.getItem('drillpack:shell:theme')}catch(e){}return v!=='classic'}
/* classic → sun, for custom properties (the palette) */
var VARMAP={
 /* light */
 '#f2f4f0':'#fbf2e2','#f2f5f3':'#fbf2e2','#f7f5ef':'#fbf2e2','#fbfbf8':'#fdf7ec',
 '#ffffff':'#fffaf0','#fff':'#fffaf0',
 '#1c2421':'#33281c','#1b2421':'#33281c',
 '#5d6b65':'#7b6a52','#5d6b66':'#7b6a52',
 '#d5ddd8':'#ecd9b8','#d8e0dc':'#ecd9b8','#bcc8c2':'#dcc196','#e3e9e5':'#f3e4c8','#e7ece8':'#f6e8cf',
 '#2f7a5f':'#4a8636','#2b7a5e':'#4a8636',
 '#e2efe9':'#fde2cc','#e1efe9':'#fde2cc',
 '#9a6a12':'#b7790a','#f6ecd6':'#ffefb8',
 '#2f7a4a':'#3f7f2f','#e3f2e7':'#e8f3d6',
 '#f8e6e1':'#fde3d6','#f7e5e0':'#fde3d6',
 '#dca395':'#f0a879',
 'rgba(47,122,95,.09)':'rgba(222,146,70,.13)','rgba(47,122,95,0.09)':'rgba(222,146,70,.13)',
 /* dark */
 '#141a18':'#1c1611','#111715':'#1c1611','#0f1a15':'#1d1610',
 '#1c2422':'#271f17','#19211f':'#271f17',
 '#e6ece8':'#f4e7d2','#e3ebe7':'#f4e7d2',
 '#97a6a0':'#c0a98a','#93a39c':'#c0a98a',
 '#2f3b37':'#45372a','#2b3632':'#45372a','#3d4b46':'#5a4733','#25302c':'#33291f',
 '#6cc4a0':'#a8d27a','#62c39c':'#a8d27a',
 '#1d3029':'#4a2f22','#1d3229':'#4a2f22',
 '#e0b357':'#f5c242','#e0b45e':'#f5c242','#3a2f17':'#47360f','#2f2717':'#47360f',
 '#7fd49a':'#a8d27a','#1d3326':'#2c3a1b'
};
/* the same swap for a few interface colours written directly into rules (not pictures) */
var LIT={'#2f7a5f':1,'#2b7a5e':1,'#6cc4a0':1,'#62c39c':1,'#f2f4f0':1,'#141a18':1,'#e2efe9':1,'#1d3029':1,'#d5ddd8':1,'#2f3b37':1};
var RE=/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(\s*[0-9.]+\s*,\s*[0-9.]+\s*,\s*[0-9.]+\s*(?:,\s*[0-9.]+\s*)?\)/gi;
function norm(c){return c.toLowerCase().replace(/\s+/g,'')}
function swap(v,all){return v.replace(RE,function(c){var k=norm(c),n=VARMAP[k];if(n&&(all||LIT[k]))return n;return c})}
var touched=[];
function rules(list,on){for(var i=0;i<list.length;i++){var r=list[i];
    if(r.cssRules&&!r.style){rules(r.cssRules,on);continue}
    if(r.cssRules&&r.style)try{rules(r.cssRules,on)}catch(e){}
    var s=r.style;if(!s)continue;
    if(!on){if(r.__dpo){for(var p in r.__dpo)s.setProperty(p,r.__dpo[p][0],r.__dpo[p][1]);r.__dpo=null}continue}
    for(var j=0;j<s.length;j++){var p=s[j],v=s.getPropertyValue(p);if(!v||v.length>600)continue;
      var nv=swap(v,p.indexOf('--')===0);if(nv!==v){if(!r.__dpo){r.__dpo={};touched.push(r)}if(!r.__dpo[p])r.__dpo[p]=[v,s.getPropertyPriority(p)];s.setProperty(p,nv,s.getPropertyPriority(p))}}}}
function apply(){var on=isOn();root.classList.toggle('dp-sun',on);
  [].forEach.call(D.styleSheets,function(sh2){var o=sh2.ownerNode;if(o&&o.id==='dp-sun-extra')return;var L;try{L=sh2.cssRules}catch(e){return}if(L)rules(L,on)});
  if(!on)touched=[];
  if(D===(sh||window).document){var m=D.querySelectorAll('meta[name=theme-color]');if(m[0])m[0].content=on?'#fbf2e2':'#f2f4f0';if(m[1])m[1].content=on?'#1c1611':'#141a18'}}
if(!D.getElementById('dp-sun-extra')&&D!==(sh||window).document){var x=D.createElement('style');x.id='dp-sun-extra';
  x.textContent='html.dp-sun .dp-khb{background:rgba(255,250,240,.95);border-color:#ecd9b8;color:#6b5a44}html.dp-sun .dp-khb kbd{background:#fff3dc;border-color:#e3c99c;color:#33281c}'+
  '@media (prefers-color-scheme:dark){html.dp-sun .dp-khb{background:rgba(39,31,23,.95);border-color:#45372a;color:#d9c6a8}html.dp-sun .dp-khb kbd{background:#33291f;border-color:#5a4733;color:#f4e7d2}}';
  (D.head||root).appendChild(x)}
var t=0;function soon(){if(!t)t=setTimeout(function(){t=0;if(isOn())apply()},60)}
window.__dpTheme={apply:apply,on:isOn};
function start(){apply();
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){if(ms[i].target&&ms[i].target.nodeName==='STYLE'){soon();return}var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeName==='STYLE'||n.nodeName==='LINK'){soon();return}}}}).observe(D.documentElement,{childList:true,subtree:true})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
addEventListener('load',function(){if(isOn())apply()});
addEventListener('message',function(e){if(e.data&&e.data.dp==='theme'){apply();[].forEach.call(D.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(x){}})}});
})();

;

/* ☀ Sun theme switch (⋮ menu): on by default; Classic restores the original colours */
(function(){var b=document.getElementById('sunBtn');if(!b)return;
  function on(){return window.__dpTheme?window.__dpTheme.on():true}
  function paint(){var o=on();b.setAttribute('aria-pressed',String(o));b.textContent=o?'☀ Sun theme: on':'☀ Sun theme: off (classic colours)'}
  function tell(){[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(e){}})}
  b.addEventListener('click',function(){try{localStorage.setItem('drillpack:shell:theme',on()?'classic':'sun')}catch(e){}if(window.__dpTheme)window.__dpTheme.apply();tell();paint()});
  paint()})();

;

/* focus mode: ˅ in the bar hides it, the tab at the bottom (tap or swipe up) shows it again; remembered on this device */
(function(){
  var b=document.body,K='dp-focus',hide=document.getElementById('fcsHide'),show=document.getElementById('fcsShow');
  if(!hide||!show)return;
  function set(on){b.classList.toggle('dp-focus',on);try{on?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch(e){}
    try{dispatchEvent(new Event('resize'))}catch(e){}}
  try{if(localStorage.getItem(K)==='1')b.classList.add('dp-focus')}catch(e){}
  hide.addEventListener('click',function(){set(true);show.focus({preventScroll:true})});
  show.addEventListener('click',function(){set(false);hide.focus({preventScroll:true})});
  var y0=null;
  show.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
  show.addEventListener('touchmove',function(e){if(y0!=null&&y0-e.touches[0].clientY>12){y0=null;set(false)}},{passive:true});
  show.addEventListener('touchend',function(){y0=null},{passive:true});
})();

;

/* ⋮ → Display: one choice of look (Sun, Classic, Night, E-ink) driving the existing switches */
(function(){var box=document.querySelector('.look');if(!box)return;var E=document.getElementById('einkBtn'),N=document.getElementById('nightBtn'),S=document.getElementById('sunBtn');
  function on(b){return b&&b.getAttribute('aria-pressed')==='true'}
  function cur(){return on(E)?'eink':on(N)?'night':on(S)?'sun':'classic'}
  function paint(){var c=cur();[].forEach.call(box.querySelectorAll('[data-look]'),function(b){b.setAttribute('aria-checked',String(b.dataset.look===c))})}
  box.addEventListener('click',function(e){var b=e.target.closest('[data-look]');if(!b)return;var x=b.dataset.look;
    if(x==='eink'){if(!on(E))E.click()}else if(x==='night'){if(!on(N))N.click()}
    else{if(on(E))E.click();if(on(N))N.click();if(on(S)!==(x==='sun'))S.click()}paint()});
  document.getElementById('menu').addEventListener('click',function(){setTimeout(paint,0)});paint()})();
