(function(){
/* ===== Themes (Dec 2026): ☀ Sun (default), 🌸 Spring morning (light), 🌌 Cosmic violet (dark), Classic.
   Recolours the bundle and every drill by swapping the shared palette colours in their stylesheets
   (custom properties, plus a few interface colours written directly into rules); pictures keep their own colours.
   Spring morning always uses the light styles and Cosmic violet always the dark ones, whatever the device is set to:
   the drills' own "dark mode" rules are switched on or off for them. Classic brings the original colours back exactly.
   This file is the single source: tools/build_shell.py puts it into shell/app.js and into every drill. ===== */
if(window.__dpTheme||window.__dpScan)return;
var D=document,root=D.documentElement;
function SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
var sh=SH();
function store(){try{return (sh||window).localStorage}catch(e){return null}}
function theme(){var L=store(),v=null;try{v=L&&L.getItem('drillpack:shell:theme')}catch(e){}return v==='classic'||v==='spring'||v==='cosmic'?v:'sun'}
function isOn(){return theme()!=='classic'}
/* classic palette keys: light, then dark */
var LIGHT={bg:['#f2f4f0','#f2f5f3','#f7f5ef'],bg2:['#fbfbf8'],bar:['#ffffff','#fff'],fg:['#1c2421','#1b2421'],muted:['#5d6b65','#5d6b66'],
  line:['#d5ddd8','#d8e0dc'],line2:['#bcc8c2'],line3:['#e3e9e5'],line4:['#e7ece8'],acc:['#2f7a5f','#2b7a5e'],soft:['#e2efe9','#e1efe9'],
  gold:['#9a6a12'],goldS:['#f6ecd6'],ok:['#2f7a4a'],okS:['#e3f2e7'],bad:['#f8e6e1','#f7e5e0'],badL:['#dca395'],tint:['rgba(47,122,95,.09)','rgba(47,122,95,0.09)']};
var DARK={bg:['#141a18','#111715'],bg3:['#0f1a15'],bar:['#1c2422','#19211f'],fg:['#e6ece8','#e3ebe7'],muted:['#97a6a0','#93a39c'],
  line:['#2f3b37','#2b3632'],line2:['#3d4b46'],line3:['#25302c'],acc:['#6cc4a0','#62c39c'],soft:['#1d3029','#1d3229'],
  gold:['#e0b357','#e0b45e'],goldS:['#3a2f17','#2f2717'],ok:['#7fd49a'],okS:['#1d3326']};
/* other drills' own palettes: recoloured by Spring morning and Cosmic violet only (Sun stays as it always was) */
var LIGHTX={'bg': ['#f3f4f1'], 'fg': ['#1d2320'], 'muted': ['#5e6a64'], 'line': ['#d9dfdb'], 'acc': ['#2b6f8f'], 'soft': ['#e2eef4']},DARKX={'bg': ['#121615', '#0f121b'], 'bar': ['#1a201e', '#171b28'], 'line': ['#2c3633', '#2c3346'], 'fg': ['#e5e9f4'], 'muted': ['#9aa2bc'], 'acc': ['#7cc0e0', '#8fa8ff'], 'soft': ['#1c2c34', '#232c4a']};
/* drills with their own cream paper (Аудирование): softened by Spring morning only */
var SPRINGX={bg:['#f6f3ec','#eef1f6','#f4f2ee'],bar:['#fffdf8'],line:['#d5dbe8','#dedad3']};
var PAL={
 sun:{l:{bg:'#fbf2e2',bg2:'#fdf7ec',bar:'#fffaf0',fg:'#33281c',muted:'#7b6a52',line:'#ecd9b8',line2:'#dcc196',line3:'#f3e4c8',line4:'#f6e8cf',acc:'#4a8636',soft:'#fde2cc',
        gold:'#b7790a',goldS:'#ffefb8',ok:'#3f7f2f',okS:'#e8f3d6',bad:'#fde3d6',badL:'#f0a879',tint:'rgba(222,146,70,.13)'},
      d:{bg:'#1c1611',bg3:'#1d1610',bar:'#271f17',fg:'#f4e7d2',muted:'#c0a98a',line:'#45372a',line2:'#5a4733',line3:'#33291f',acc:'#a8d27a',soft:'#4a2f22',
        gold:'#f5c242',goldS:'#47360f',ok:'#a8d27a',okS:'#2c3a1b'}},
 spring:{l:{bg:'#e1dccd',bg2:'#e5e0d2',bar:'#e9e4d7',fg:'#2d2c26',muted:'#57584d',line:'#ccc5b1',line2:'#b4ab93',line3:'#d8d2c1',line4:'#ddd7c8',acc:'#33694b',soft:'#e8d9d1',
        gold:'#765612',goldS:'#e8d6ab',ok:'#316a49',okS:'#d3dcc0',bad:'#ecd3cd',badL:'#cc9a8f',tint:'rgba(196,140,110,.13)'},force:'light'},
 cosmic:{d:{bg:'#0c0915',bg2:'#120d20',bg3:'#0e0a19',bar:'#171127',fg:'#ece6ff',muted:'#a99dcc',line:'#2c2347',line2:'#3c3062',line3:'#1f1836',line4:'#1f1836',acc:'#b39bff',soft:'#2b1e52',
        gold:'#f0c46a',goldS:'#3a2c12',ok:'#7ee0b5',okS:'#16332a',bad:'#3d1a2c',badL:'#e88aa8',tint:'rgba(179,155,255,.14)'},force:'dark'}};
function mapFor(t){var P=PAL[t],M={};if(!P)return M;
  function put(src,dst){if(!dst)return;for(var k in src){var to=dst[k]||(k==='bg2'||k==='bg3'?dst.bg:k==='line4'?dst.line3:null);if(!to)continue;src[k].forEach(function(c){M[c]=to})}}
  if(P.force==='light'){put(DARK,P.l);put(DARKX,P.l);put(LIGHT,P.l);put(LIGHTX,P.l);if(t==='spring')put(SPRINGX,P.l)}else if(P.force==='dark'){put(LIGHT,P.d);put(LIGHTX,P.d);put(DARK,P.d);put(DARKX,P.d)}else{put(LIGHT,P.l);put(DARK,P.d)}
  return M}
/* colours written directly into rules (not pictures): swapped too */
var LIT={'#2f7a5f':1,'#2b7a5e':1,'#6cc4a0':1,'#62c39c':1,'#f2f4f0':1,'#141a18':1,'#e2efe9':1,'#1d3029':1,'#d5ddd8':1,'#2f3b37':1};
var RE=/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(\s*[0-9.]+\s*,\s*[0-9.]+\s*,\s*[0-9.]+\s*(?:,\s*[0-9.]+\s*)?\)/gi;
function norm(c){return c.toLowerCase().replace(/\s+/g,'')}
var MAP={},CUR='';
function swap(v,all){return v.replace(RE,function(c){var k=norm(c),n=MAP[k];if(n&&(all||LIT[k]))return n;return c})}
var DK=/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/i,LT=/\(\s*prefers-color-scheme\s*:\s*light\s*\)/i,YES='(min-width: 0px)',NO='(max-width: 0.001px)';
function media(r,force){var m=r.media;if(!m)return;var o=r.__dpm!=null?r.__dpm:m.mediaText;if(!DK.test(o)&&!LT.test(o))return;
  var want=o;if(force==='dark')want=o.replace(DK,YES).replace(LT,NO);else if(force==='light')want=o.replace(DK,NO).replace(LT,YES);
  if(want!==m.mediaText){if(r.__dpm==null)r.__dpm=o;try{m.mediaText=want}catch(e){}}}
function rules(list,force){for(var i=0;i<list.length;i++){var r=list[i];
    if(r.media&&r.cssRules)media(r,force);
    if(r.cssRules&&!r.style){rules(r.cssRules,force);continue}
    if(r.cssRules&&r.style)try{rules(r.cssRules,force)}catch(e){}
    var s=r.style;if(!s)continue;
    if(r.__dpo){for(var p in r.__dpo)s.setProperty(p,r.__dpo[p][0],r.__dpo[p][1]);r.__dpo=null}
    if(!CUR||CUR==='classic')continue;
    for(var j=0;j<s.length;j++){var p2=s[j],v=s.getPropertyValue(p2);if(!v||v.length>600)continue;
      var nv=swap(v,p2.indexOf('--')===0);if(nv!==v){if(!r.__dpo)r.__dpo={};if(!r.__dpo[p2])r.__dpo[p2]=[v,s.getPropertyPriority(p2)];s.setProperty(p2,nv,s.getPropertyPriority(p2))}}}}
function apply(){var t=theme();CUR=t;MAP=mapFor(t);var P=PAL[t]||{},force=P.force||'';
  root.classList.toggle('dp-sun',t==='sun');root.classList.toggle('dp-spring',t==='spring');root.classList.toggle('dp-cosmic',t==='cosmic');
  try{root.style.colorScheme=force||''}catch(e){}
  [].forEach.call(D.styleSheets,function(sh2){var o=sh2.ownerNode;if(o&&o.id==='dp-sun-extra')return;var L;try{L=sh2.cssRules}catch(e){return}if(L)rules(L,force)});
  if(D===(sh||window).document){var m=D.querySelectorAll('meta[name=theme-color]'),c={sun:['#fbf2e2','#1c1611'],spring:['#e1dccd','#e1dccd'],cosmic:['#0c0915','#0c0915'],classic:['#f2f4f0','#141a18']}[t];
    if(m[0])m[0].content=c[0];if(m[1])m[1].content=c[1]}}
if(!D.getElementById('dp-sun-extra')&&D!==(sh||window).document){var x=D.createElement('style');x.id='dp-sun-extra';
  x.textContent='html.dp-sun .dp-khb{background:rgba(255,250,240,.95);border-color:#ecd9b8;color:#6b5a44}html.dp-sun .dp-khb kbd{background:#fff3dc;border-color:#e3c99c;color:#33281c}'+
  '@media (prefers-color-scheme:dark){html.dp-sun .dp-khb{background:rgba(39,31,23,.95);border-color:#45372a;color:#d9c6a8}html.dp-sun .dp-khb kbd{background:#33291f;border-color:#5a4733;color:#f4e7d2}}'+
  'html.dp-spring .dp-khb{background:rgba(233,228,215,.96);border-color:#ccc5b1;color:#57584d}html.dp-spring .dp-khb kbd{background:#e1dccd;border-color:#b4ab93;color:#2d2c26}'+
  'html.dp-cosmic .dp-khb{background:rgba(23,17,39,.95);border-color:#2c2347;color:#a99dcc}html.dp-cosmic .dp-khb kbd{background:#1f1836;border-color:#3c3062;color:#ece6ff}';
  (D.head||root).appendChild(x)}
var t=0;function soon(){if(!t)t=setTimeout(function(){t=0;if(isOn())apply()},60)}
window.__dpTheme={apply:apply,on:isOn,theme:theme};
function start(){apply();
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){if(ms[i].target&&ms[i].target.nodeName==='STYLE'){soon();return}var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeName==='STYLE'||n.nodeName==='LINK'){soon();return}}}}).observe(D.documentElement,{childList:true,subtree:true})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
addEventListener('load',function(){if(isOn())apply()});
addEventListener('message',function(e){if(e.data&&e.data.dp==='theme'){apply();[].forEach.call(D.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(x){}})}});
})();
