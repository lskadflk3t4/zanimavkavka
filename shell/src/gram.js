/* 💡 Quick explanations (Dec 2026), like 💡 Бързи обяснения in Инглишко на шиш — for 中文, Deutsch and Русский.
   A lamp button on every drill of those languages opens a sheet with that language's grammar cards:
   中文: HSK 1–6 (zh-gram.json); Deutsch and Русский: a full taxonomy from A1 to native-level nuances (de-gram.json, ru-gram.json).
   The cards are built from tools/grammar/<lang>/*.txt by tools/build_grammar.py and load the first time the sheet opens.
   Each card can be marked ○ not yet / ◐ learning / ● mastered (self-assessment; counts per topic), saved with ☆,
   filtered by level, "hardest" and status, and listed by topic or in learning order (A1 → native).
   Alt+G opens it from the keyboard (also from inside a drill); text selected in the drill is looked up straight away. */
(function(){
var D=document,body=D.body,stage=D.getElementById('stage'),bar=D.querySelector('header.bar');
if(!stage||!body)return;
function lg(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function jg(k){try{return JSON.parse(lg(k,'{}'))||{}}catch(e){return {}}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var K_Y='drillpack:shell:zgY',K_PY='drillpack:shell:zgPy',K_SEEN='drillpack:shell:zgSeen';

/* ---------- the three languages ---------- */
var CEFR=[['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2'],['C1','C1'],['C2','C2'],['N','Native']];
var L={
  zh:{file:'zh-gram.json',group:'g-zh',name:'中文',tts:'zh-CN',voice:/^(zh|cmn)([-_]|$)/i,levels:[1,2,3,4,5,6].map(function(n){return [String(n),'HSK '+n]}),
    sub:'中文 grammar · HSK 1–6 · tap a card to open it',ph:'Search: 了, 把, ba, measure word, complement, although…',star:'drillpack:shell:zgStar',num:false,
    empty:'Try a shorter word, the Chinese characters, or toneless pinyin (e.g. <b>bei</b>, <b>yinwei</b>).'},
  de:{file:'de-gram.json',group:'g-de',name:'Deutsch',tts:'de-DE',voice:/^de([-_]|$)/i,levels:CEFR,
    sub:'German grammar · A1 → native · tap a card to open it',ph:'Search: Konjunktiv, Dativ, weil, Mittelfeld, word order…',star:'drillpack:shell:gramStar:de',num:true,
    empty:'Try a shorter word, a German term (Kasus, Nebensatz) or an English one (case, subordinate clause).'},
  ru:{file:'ru-gram.json',group:'g-ru',name:'Русский',tts:'ru-RU',voice:/^ru([-_]|$)/i,levels:CEFR,
    sub:'Russian grammar · A1 → native · tap a card to open it',ph:'Search: вид, падеж, ни, деепричастие, aspect, genitive…',star:'drillpack:shell:gramStar:ru',num:true,
    empty:'Try a shorter word, a Russian term (вид, падеж) or an English one (aspect, genitive).'}};
var LEVEL_ORDER={'1':1,'2':2,'3':3,'4':4,'5':5,'6':6,A1:1,A2:2,B1:3,B2:4,C1:5,C2:6,N:7};

/* which language is on screen: the open language group, else the drill's own id */
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
var FORCE=null;   /* a card opened from "Find a word": no drill is open, the language comes with the card */
function curLang(){if(FORCE)return FORCE;var f=curF();if(!f)return null;
  var g=(window.__dpGroups||[]).filter(function(x){return x.btn&&x.btn.getAttribute('aria-selected')==='true'})[0];
  if(g)for(var k in L)if(L[k].group===g.id)return k;
  var id=String(f.dataset.id||'');
  if(/^(zh|hsk)/.test(id))return 'zh';if(/^(de|satz)|-de$/.test(id))return 'de';if(/^(ru)|-ru$/.test(id))return 'ru';return null}

/* ---------- styles ---------- */
var css=''+
'.zg-fab{position:fixed;right:max(12px,env(safe-area-inset-right,0px));z-index:2147481000;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);'+
  'background:var(--bar);color:var(--fg);font-size:21px;line-height:1;display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;'+
  'box-shadow:0 4px 14px rgba(0,0,0,.18);transition:transform .15s,opacity .2s;opacity:.94;padding:0}'+
'.zg-fab:hover{transform:scale(1.06);opacity:1}.zg-fab:focus-visible{outline:3px solid var(--accent);outline-offset:2px}'+
'.zg-fab[hidden]{display:none}.zg-fab.drag{transform:scale(1.12);opacity:1;cursor:grabbing}'+
'.zg-fab .zg-new{position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:var(--accent);border:2px solid var(--bar)}'+
'body.kb .zg-fab,body.dpg-on .zg-fab,body:has(#bkBack:not([hidden])) .zg-fab,body:has(#lpkBack:not([hidden])) .zg-fab{display:none}'+
'.zg-back{position:fixed;inset:0;z-index:2147483150;background:rgba(10,16,14,.45);display:flex;align-items:flex-end;justify-content:center}'+
'.zg-back[hidden]{display:none}'+
'.zg{background:var(--bar);color:var(--fg);width:min(780px,100vw);height:min(90vh,100%);border-radius:20px 20px 0 0;display:flex;flex-direction:column;'+
  'box-shadow:0 -8px 30px rgba(0,0,0,.25);animation:zgUp .22s ease-out;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden}'+
'@media (min-width:700px){.zg-back{align-items:center}.zg{border-radius:20px;height:min(88vh,920px)}}'+
'@keyframes zgUp{from{transform:translateY(28px);opacity:0}to{transform:none;opacity:1}}'+
'@media (prefers-reduced-motion:reduce){.zg{animation:none}}html.dp-eink .zg{animation:none}'+
'.zg-h{display:flex;align-items:center;gap:8px;padding:12px 14px 8px;border-bottom:1px solid var(--line)}'+
'.zg-h h2{flex:1;margin:0;font-size:1.15em;line-height:1.2}.zg-h h2 small{display:block;font-size:.68em;font-weight:500;color:var(--muted);margin-top:2px}'+
'.zg-x,.zg-ib{min-width:40px;height:40px;border-radius:20px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:1em;cursor:pointer;padding:0 10px}'+
'.zg-ib[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}.zg-ib[hidden]{display:none}'+
'.zg-ctl{padding:10px 14px 8px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--line)}'+
'.zg-q{width:100%;box-sizing:border-box;height:42px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);font:inherit;font-size:1em;padding:0 12px}'+
'.zg-q:focus{outline:2px solid var(--accent);outline-offset:0;border-color:var(--accent)}'+
'.zg-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
'@media (max-width:640px){#zgLv{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}#zgLv::-webkit-scrollbar{display:none}}'+
'.zg-chip{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 11px;cursor:pointer;white-space:nowrap}'+
'.zg-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bar);font-weight:600}'+
'.zg-sel{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 8px;max-width:100%;flex:1 1 150px;min-width:0}'+
'.zg-sel.sm{flex:0 1 auto}'+
'.zg-n{font-size:.8em;color:var(--muted);margin-left:auto;white-space:nowrap}'+
'.zg-ctl>*{flex-shrink:0}.zg-prog{height:5px;border-radius:3px;background:var(--line);overflow:hidden;flex:none}.zg-prog i{display:block;height:100%;width:0;background:var(--accent)}'+
'.zg-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 14px calc(18px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain}'+
'.zg-sec{margin:16px 2px 6px;font-size:.95em;color:var(--accent);display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}'+
'.zg-sec small{color:var(--muted);font-weight:400;font-size:.85em}.zg-sec .zg-sm{margin-left:auto;font-weight:600;color:var(--muted);font-size:.8em}'+
'.zg-c{border:1px solid var(--line);border-radius:14px;margin:7px 0;background:var(--bg);overflow:hidden;display:flex;flex-wrap:wrap}'+
'.zg-c.hl{outline:3px solid var(--accent);outline-offset:-1px}'+
'.zg-ch{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-align:left;background:none;border:0;color:inherit;font:inherit;padding:10px 12px;cursor:pointer}'+
'.zg-mk{flex:none;width:46px;border:0;border-left:1px solid var(--line);background:none;color:var(--muted);font:700 1.45em/1 system-ui,sans-serif;cursor:pointer;padding:0}'+
'.zg-mk[data-st="1"]{color:#d99a1b}.zg-mk[data-st="2"]{color:var(--accent)}'+
'.zg-dot{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box;vertical-align:-3px}'+
'.zg-dot[data-v="1"]{background:linear-gradient(90deg,currentColor 50%,transparent 50%)}.zg-dot[data-v="2"]{background:currentColor}'+
'.zg-st .zg-dot{width:13px;height:13px;margin-right:4px;vertical-align:-2px}'+
'.zg-t{font-size:1.12em;font-weight:700;line-height:1.3}.zg-nm{font-size:.88em;color:var(--muted);line-height:1.3}.zg-no{font-size:.72em;color:var(--muted);font-weight:600;margin-right:6px}'+
'body.dp-ov .zg-fab{display:none!important}.zg-ct{flex:1;min-width:0}.zg-lv{flex:none;font-size:.72em;font-weight:700;border-radius:8px;padding:2px 7px;background:var(--accent-soft);color:var(--accent);white-space:nowrap}'+
'.zg-hd{flex:none;font-size:.8em}'+
'.zg-ar{flex:none;color:var(--muted);transition:transform .15s}.zg-c.open .zg-ar{transform:rotate(90deg)}'+
'.zg-d{padding:0 12px 12px;display:none;flex:1 1 100%;min-width:0}.zg-c.open .zg-d{display:block}'+
'.zg-d p{margin:6px 0}.zg-d ul{margin:6px 0;padding-left:20px}.zg-d li{margin:3px 0}'+
'.zg-w,.zg-f,.zg-u,.zg-xc{margin:8px 0;padding:8px 10px;border-radius:10px;font-size:.94em}'+
'.zg-w{background:var(--accent-soft);background:color-mix(in srgb,#d99a1b 15%,var(--bar));border-left:4px solid #d99a1b}'+
'.zg-f{background:color-mix(in srgb,#7a5cc7 12%,var(--bar));border-left:4px solid #7a5cc7}'+
'.zg-u{background:color-mix(in srgb,#2b7bb9 12%,var(--bar));border-left:4px solid #2b7bb9}'+
'.zg-xc{background:color-mix(in srgb,#c0392b 9%,var(--bar));border-left:4px solid #c0392b}'+
'.zg-w b,.zg-f b,.zg-u b,.zg-xc b{display:block;font-size:.8em;letter-spacing:.02em;text-transform:uppercase;color:var(--muted)}'+
'.zg-xc ul{margin:2px 0 0;padding-left:18px}'+
'.zg-ex{margin:8px 0 0;display:flex;flex-direction:column;gap:6px}'+
'.zg-e{display:flex;gap:8px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:var(--bar);border:1px solid var(--line)}'+
'.zg-e .zh{font-size:1.1em;line-height:1.45}.zg-e .py{font-size:.86em;color:var(--accent);line-height:1.35}.zg-e .en{font-size:.88em;color:var(--muted);line-height:1.35}'+
'.zg-e>div{flex:1;min-width:0}.zg-nopy .zg-e .py{display:none}'+
'.zg-sp{flex:none;width:34px;height:34px;border-radius:17px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;display:grid;place-items:center;padding:0}'+
'.zg-sp svg{width:17px;height:17px}.zg-sp.on{background:var(--accent);color:var(--bar);border-color:var(--accent)}'+
'.zg-x2{margin:8px 0 0;display:flex;flex-direction:column;gap:5px}'+
'.zg-m{padding:6px 9px;border-radius:10px;border:1px dashed var(--line);font-size:.95em}'+
'.zg-m .no{color:#c0392b;text-decoration:line-through;text-decoration-color:rgba(192,57,43,.6)}.zg-m .ok{color:var(--accent);font-weight:600}'+
'.zg-m .why{display:block;font-size:.85em;color:var(--muted)}'+
'.zg-see{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.85em;color:var(--muted)}'+'.zg-pr button{font-weight:600;border-width:1.5px}'+
'.zg-see button{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:1em;padding:0 10px;cursor:pointer}'+
'.zg-tools{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}'+
'.zg-star,.zg-st{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:.85em;padding:0 10px;cursor:pointer}'+
'.zg-star[aria-pressed="true"]{border-color:#d99a1b;color:#b07a0c}.zg-st[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bar)}'+
'.zg-empty{padding:30px 10px;text-align:center;color:var(--muted)}'+
'.zg mark{background:color-mix(in srgb,var(--accent) 22%,transparent);color:inherit;border-radius:3px;padding:0 1px}'+
'.zg-more{display:block;margin:12px auto;height:38px;border-radius:19px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;padding:0 18px;cursor:pointer}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- the lamp ---------- */
var fab=D.createElement('button');fab.type='button';fab.className='zg-fab';fab.hidden=true;
fab.setAttribute('aria-expanded','false');fab.innerHTML='<span aria-hidden="true">💡</span>'+(lg(K_SEEN,'')==='2'?'':'<i class="zg-new" aria-hidden="true"></i>');
body.appendChild(fab);
function barGap(){var r=bar&&bar.getBoundingClientRect();if(r&&r.height&&r.top>innerHeight/2&&getComputedStyle(bar).display!=='none')return innerHeight-r.top;return 0}
/* computer: the drill's main button sits higher when there is a player under it */
function dockGap(){if(innerWidth<=640)return 0;try{var f=D.querySelector('#stage iframe:not([hidden])'),b=f&&f.contentDocument.querySelector('.dp-dock:not([hidden]) button');if(!b)return 0;
  var r=b.getBoundingClientRect();return r.height?innerHeight-(f.getBoundingClientRect().top+r.top)+14:0}catch(e){return 0}}
function place(){
  var y=parseFloat(lg(K_Y,''));var min=8+(innerWidth>640?(bar?bar.getBoundingClientRect().bottom:0):0),max=innerHeight-barGap()-46-12;
  if(isNaN(y)){var g=barGap();fab.style.top='';fab.style.bottom=Math.max(g?g+14:96,dockGap())+'px';return}   /* computer: above the drills' own bottom-right buttons (Check) */
  var top=Math.max(min,Math.min(max,y*innerHeight));fab.style.bottom='auto';fab.style.top=top+'px'}
var shownLang=null;
function paintFab(){var lang=curLang();fab.hidden=!lang;
  if(lang&&lang!==shownLang){shownLang=lang;var t='Quick explanations: '+L[lang].name+' grammar (Alt+G)';fab.setAttribute('aria-label',t);fab.title='💡 '+t+'. Drag to move.'}
  if(lang)place();if(open&&lang!==LANG)closeG()}
addEventListener('drillpack:switch',function(){setTimeout(paintFab,30)});
addEventListener('resize',function(){if(!fab.hidden)place()});
new MutationObserver(function(){paintFab()}).observe(body,{attributes:true,attributeFilter:['class']});
setTimeout(paintFab,400);
setInterval(function(){if(!fab.hidden&&!drag&&D.visibilityState==='visible'&&innerWidth>640)place()},1200);   /* the main button comes and goes */
/* drag up / down (tap = open) */
var drag=null;
fab.addEventListener('pointerdown',function(e){if(e.button)return;drag={y0:e.clientY,t0:fab.getBoundingClientRect().top,moved:false,id:e.pointerId}});
fab.addEventListener('pointermove',function(e){if(!drag)return;var dy=e.clientY-drag.y0;if(!drag.moved&&Math.abs(dy)<8)return;
  if(!drag.moved){drag.moved=true;fab.classList.add('drag');try{fab.setPointerCapture(drag.id)}catch(x){}}
  var top=Math.max(8,Math.min(innerHeight-58,drag.t0+dy));fab.style.bottom='auto';fab.style.top=top+'px'});
function endDrag(){if(!drag)return;var m=drag.moved;drag=null;fab.classList.remove('drag');
  if(m){ls(K_Y,String(fab.getBoundingClientRect().top/innerHeight));fab.dataset.dragged='1';setTimeout(function(){delete fab.dataset.dragged},250)}}
fab.addEventListener('pointerup',endDrag);fab.addEventListener('pointercancel',endDrag);
fab.addEventListener('click',function(){if(fab.dataset.dragged)return;open?closeG():openG()});

/* ---------- data, per language ---------- */
var LANG=null,DB={};   /* DB[lang] = {data, items, byId, loading} */
function fold(s){return String(s||'').toLowerCase().replace(/ß/g,'ss').replace(/ё/g,'е').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v')}
function load(lang){var d=DB[lang]||(DB[lang]={});if(d.data)return Promise.resolve(d);if(d.loading)return d.loading;
  d.loading=fetch(L[lang].file).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
    d.data=j;d.items=[];d.byId={};j.s.forEach(function(s,si){s.i.forEach(function(it,ii){it.si=si;it.no=(si+1)+'.'+(ii+1);it.ord=d.items.length;d.items.push(it);d.byId[it.id]=it;
      var head=[it.t,it.n,it.k||''].join(' ');
      var bodyTxt=[(it.p||[]).join(' '),(it.b||[]).join(' '),(it.c||[]).join(' '),(it.w||[]).join(' '),(it.f||[]).join(' '),(it.u||[]).join(' '),
        (it.e||[]).map(function(e){return e[0]+' '+e[e.length-1]}).join(' '),(it.x||[]).map(function(x){return x.join(' ')}).join(' ')].join(' ');
      it._h=fold(head);it._hp=fold(head).replace(/\s+/g,'');it._b=fold(bodyTxt);
      it._bp=lang==='zh'?(it.e||[]).map(function(e){return fold(e[1]).replace(/[^a-z]/g,'')}).join(' '):''})});return d}).catch(function(e){d.loading=null;throw e});
  return d.loading}
function cur(){return DB[LANG]||{}}
function stars(){return jg(L[LANG].star)}
function setStar(id,on){var s=stars();if(on)s[id]=1;else delete s[id];ls(L[LANG].star,JSON.stringify(s))}
function stKey(){return 'drillpack:gram:st:'+LANG}
function statuses(){return jg(stKey())}
function setStatus(id,v){var s=statuses();if(v)s[id]=v;else delete s[id];ls(stKey(),JSON.stringify(s))}
var STN=['Not yet','Learning','Mastered'];function dot(v){return '<span class="zg-dot" data-v="'+v+'" aria-hidden="true"></span>'}

/* ---------- the sheet ---------- */
var back=D.createElement('div');back.className='zg-back';back.hidden=true;
back.innerHTML='<div class="zg" role="dialog" aria-modal="true" aria-labelledby="zgT">'+
  '<div class="zg-h"><h2 id="zgT">💡 Quick explanations<small id="zgSub"></small></h2>'+
  '<button type="button" class="zg-ib" id="zgPy" aria-pressed="true" title="Show pinyin under the examples">拼音</button>'+
  '<button type="button" class="zg-x" id="zgX" aria-label="Close (Esc)">✕</button></div>'+
  '<div class="zg-ctl"><input class="zg-q" id="zgQ" type="search" autocomplete="off" spellcheck="false" aria-label="Search the explanations">'+
  '<div class="zg-row" id="zgLv" role="group" aria-label="Level"></div>'+
  '<div class="zg-row"><select class="zg-sel" id="zgSec" aria-label="Topic"></select>'+
  '<select class="zg-sel sm" id="zgSt" aria-label="Show cards"><option value="">All cards</option><option value="0">○ Not yet</option><option value="1">◐ Learning</option><option value="2">● Mastered</option><option value="star">★ Saved</option></select>'+
  '<select class="zg-sel sm" id="zgOrd" aria-label="Order"><option value="topic">By topic</option><option value="seq">Learning order</option></select>'+
  '<span class="zg-n" id="zgN"></span></div><div class="zg-prog" id="zgProg" title="Cards marked mastered"><i></i></div></div>'+
  '<div class="zg-b" id="zgB"></div></div>';
body.appendChild(back);
var $=function(s){return back.querySelector(s)};
var Q=$('#zgQ'),LV=$('#zgLv'),SEC=$('#zgSec'),STS=$('#zgSt'),ORD=$('#zgOrd'),N=$('#zgN'),B=$('#zgB'),PY=$('#zgPy'),SHEET=$('.zg'),PROG=$('#zgProg');
var STATE={},S=null,open=false,lastFocus=null;
function state(lang){return STATE[lang]||(STATE[lang]={q:'',lv:{},hard:false,sec:'',st:'',ord:'topic',openIds:{},limit:60})}
function setupLang(lang){LANG=lang;S=state(lang);var c=L[lang];
  $('#zgSub').textContent=c.sub;Q.placeholder=c.ph;PY.hidden=lang!=='zh';SHEET.setAttribute('lang',lang==='zh'?'en':'en');
  LV.innerHTML='<button type="button" class="zg-chip" data-lv="all">All</button>'+c.levels.map(function(l){return '<button type="button" class="zg-chip" data-lv="'+l[0]+'">'+l[1]+'</button>'}).join('')+
    (lang!=='zh'?'<button type="button" class="zg-chip" data-lv="hard" title="The distinctions advanced learners find hardest">⚠ Hardest</button>':'');
  Q.value=S.q;STS.value=S.st;ORD.value=S.ord;ORD.hidden=false}
function paintLv(){var any=Object.keys(S.lv).length;[].forEach.call(LV.querySelectorAll('[data-lv]'),function(b){var v=b.dataset.lv;
  b.setAttribute('aria-pressed',String(v==='all'?(!any&&!S.hard):v==='hard'?S.hard:!!S.lv[v]))})}
LV.addEventListener('click',function(e){var b=e.target.closest('[data-lv]');if(!b)return;var v=b.dataset.lv;
  if(v==='all'){S.lv={};S.hard=false}else if(v==='hard')S.hard=!S.hard;else{if(S.lv[v])delete S.lv[v];else S.lv[v]=1}
  S.limit=60;paintLv();draw(true)});
function pyOn(){return lg(K_PY,'1')==='1'}
function paintPy(){var on=pyOn();PY.setAttribute('aria-pressed',String(on));SHEET.classList.toggle('zg-nopy',!on)}
PY.addEventListener('click',function(){ls(K_PY,pyOn()?'0':'1');paintPy()});
SEC.addEventListener('change',function(){S.sec=SEC.value;S.limit=60;draw(true)});
STS.addEventListener('change',function(){S.st=STS.value;S.limit=60;draw(true)});
ORD.addEventListener('change',function(){S.ord=ORD.value;S.limit=60;draw(true)});
var qt=null;Q.addEventListener('input',function(){clearTimeout(qt);qt=setTimeout(function(){S.q=Q.value;S.limit=60;draw(true)},140)});
Q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var c=B.querySelector('.zg-c');if(c&&!c.classList.contains('open'))toggle(c);if(c)c.querySelector('.zg-ch').focus()}});
$('#zgX').addEventListener('click',function(){closeG()});
back.addEventListener('click',function(e){if(e.target===back)closeG()});

/* search: the language itself, English, or (中文) toneless pinyin */
function score(it,q,qp){if(!q)return 1;var s=0;
  if(LANG==='zh'){var tp=it.tp||'',tj=tp.replace(/ /g,'');
    if(qp&&qp.length>1){if(tj===qp)return 50;if((' '+tp+' ').indexOf(' '+qp+' ')>=0)s+=20;else if(tj.indexOf(qp)===0)s+=8}}   /* the exact pinyin of the term wins; then the lower level */
  var t=fold(it.t);if(t===q)s+=30;else if(t.indexOf(q)>=0)s+=12;
  if(it._h.indexOf(q)>=0)s+=6;if(qp&&qp.length>1&&it._hp.indexOf(qp)>=0)s+=4;if(it._b.indexOf(q)>=0)s+=2;
  if(LANG==='zh'&&qp&&qp.length>2&&it._bp.indexOf(qp)>=0)s+=1;return s}
function hl(txt,q){var t=esc(txt);if(!q)return t;var f=fold(txt);
  /* folding keeps the length except for ß → ss; find the match in the folded text and mark the same span */
  if(/ß/.test(txt))return t;var i=f.indexOf(q);if(i<0)return t;
  return esc(String(txt).slice(0,i))+'<mark>'+esc(String(txt).slice(i,i+q.length))+'</mark>'+esc(String(txt).slice(i+q.length))}
function list(){var c=cur();if(!c.items)return [];var q=fold(S.q.trim()),qp=q.replace(/[^a-z]/g,''),lv=Object.keys(S.lv),stars_=S.st==='star'?stars():null,sts=S.st&&S.st!=='star'?statuses():null;
  var r=c.items.filter(function(it){return (!lv.length||S.lv[String(it.l)])&&(!S.hard||it.h)&&(!stars_||stars_[it.id])&&(!sts||String(sts[it.id]||0)===S.st)&&(S.sec===''||String(it.si)===S.sec)});
  if(q)return r.map(function(it){return {it:it,s:score(it,q,LANG==='zh'&&/[a-z]/.test(q)?qp:qp)}}).filter(function(x){return x.s>0})
    .sort(function(a,b){return b.s-a.s||LEVEL_ORDER[a.it.l]-LEVEL_ORDER[b.it.l]||a.it.ord-b.it.ord}).map(function(x){return x.it});
  if(S.ord==='seq')r=r.slice().sort(function(a,b){return LEVEL_ORDER[a.l]-LEVEL_ORDER[b.l]||a.ord-b.ord});
  return r}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function lvName(l){var x=L[LANG].levels.filter(function(v){return v[0]===String(l)})[0];return x?x[1]:String(l)}
function box(cls,title,arr,q){return arr.map(function(w){return '<div class="'+cls+'"><b>'+title+'</b>'+hl(w,q)+'</div>'}).join('')}
function detail(it){var q=fold(S.q.trim()),h='',ln=LANG==='zh'?'zh-CN':LANG;
  (it.p||[]).forEach(function(p){h+='<p>'+hl(p,q)+'</p>'});
  if(it.b&&it.b.length)h+='<ul>'+it.b.map(function(b){return '<li>'+hl(b,q)+'</li>'}).join('')+'</ul>';
  if(it.c&&it.c.length)h+='<div class="zg-xc"><b>Exceptions</b>'+(it.c.length>1?'<ul>'+it.c.map(function(c){return '<li>'+hl(c,q)+'</li>'}).join('')+'</ul>':hl(it.c[0],q))+'</div>';
  h+=box('zg-w','Not like English',it.w||[],q)+box('zg-f','Fine point',it.f||[],q)+box('zg-u','In real usage',it.u||[],q);
  if(it.e&&it.e.length)h+='<div class="zg-ex">'+it.e.map(function(e,i){var en=e[e.length-1];
    return '<div class="zg-e"><div><div class="zh" lang="'+ln+'">'+hl(e[0],q)+'</div>'+(e.length>2?'<div class="py">'+esc(e[1])+'</div>':'')+'<div class="en">'+hl(en,q)+'</div></div>'+
    (TTS.ok?'<button type="button" class="zg-sp" data-say="'+i+'" aria-label="Listen" title="Listen">'+SPK+'</button>':'')+'</div>'}).join('')+'</div>';
  if(it.x&&it.x.length)h+='<div class="zg-x2">'+it.x.map(function(x){return '<div class="zg-m"><span class="no" lang="'+ln+'">✗ '+esc(x[0])+'</span><br><span class="ok" lang="'+ln+'">✓ '+esc(x[1])+'</span>'+(x[2]?'<span class="why">'+esc(x[2])+'</span>':'')+'</div>'}).join('')+'</div>';
  var by=cur().byId;
  if(it.s&&it.s.length)h+='<div class="zg-see">See also:'+it.s.filter(function(id){return by[id]}).map(function(id){return '<button type="button" data-go="'+esc(id)+'" lang="'+ln+'">'+esc(by[id].t)+'</button>'}).join('')+'</div>';
  if(it.dr&&it.dr.length&&window.__dpOpenSec)h+='<div class="zg-see zg-pr">▶ Practise:'+it.dr.map(function(d){return '<button type="button" data-pr="'+esc(d[0]+'|'+d[1])+'" lang="'+ln+'">'+esc(d[2])+'</button>'}).join('')+'</div>';
  var on=!!stars()[it.id],sv=statuses()[it.id]||0;
  h+='<div class="zg-tools">'+[0,1,2].map(function(v){return '<button type="button" class="zg-st" data-set="'+v+'" aria-pressed="'+(sv===v)+'">'+dot(v)+STN[v]+'</button>'}).join('')+
    '<button type="button" class="zg-star" data-star="1" aria-pressed="'+on+'">'+(on?'★ Saved':'☆ Save')+'</button></div>';
  return h}
function card(it,openIt){var q=fold(S.q.trim()),o=openIt||S.openIds[it.id],sv=statuses()[it.id]||0,ln=LANG==='zh'?'zh-CN':LANG;
  return '<article class="zg-c'+(o?' open':'')+'" data-id="'+esc(it.id)+'"><button type="button" class="zg-ch" aria-expanded="'+!!o+'">'+
    '<span class="zg-ct"><span class="zg-t" lang="'+ln+'">'+(L[LANG].num?'<span class="zg-no">'+it.no+'</span>':'')+hl(it.t,q)+'</span><br><span class="zg-nm">'+hl(it.n,q)+'</span></span>'+
    (it.h?'<span class="zg-hd" title="One of the hardest distinctions">⚠</span>':'')+'<span class="zg-lv">'+esc(lvName(it.l))+'</span><span class="zg-ar" aria-hidden="true">›</span></button>'+
    '<button type="button" class="zg-mk" data-mk="1" data-st="'+sv+'" aria-label="Self-assessment: '+STN[sv]+' (tap to change)" title="'+STN[sv]+' — tap to change">'+dot(sv)+'</button>'+
    '<div class="zg-d">'+(o?detail(it):'')+'</div></article>'}
function progress(){var c=cur();if(!c.items)return;var s=statuses(),m=c.items.filter(function(it){return s[it.id]===2}).length,l=c.items.filter(function(it){return s[it.id]===1}).length;
  PROG.firstChild.style.width=(c.items.length?Math.round(m/c.items.length*100):0)+'%';PROG.title=m+' of '+c.items.length+' cards mastered, '+l+' learning'}
function draw(top){var c=cur();if(!c.data)return;var r=list(),h='',lastS=-1,few=S.q.trim()&&r.length<=3,sts=statuses(),bySec=!S.q.trim()&&S.ord==='topic',lastL=null;
  N.textContent=r.length+(r.length===1?' card':' cards');progress();
  var shown=r.slice(0,S.limit);
  shown.forEach(function(it){
    if(bySec&&it.si!==lastS){lastS=it.si;var s=c.data.s[it.si],all=s.i,m=all.filter(function(x){return sts[x.id]===2}).length;
      h+='<h3 class="zg-sec">'+(L[LANG].num?(it.si+1)+'. ':'')+esc(s.t)+(s.b?' <small>'+esc(s.b)+'</small>':'')+'<span class="zg-sm" title="mastered in this topic">'+m+'/'+all.length+'</span></h3>'}
    if(!S.q.trim()&&S.ord==='seq'&&it.l!==lastL){lastL=it.l;h+='<h3 class="zg-sec">'+esc(lvName(it.l))+'</h3>'}
    h+=card(it,few)});
  if(r.length>shown.length)h+='<button type="button" class="zg-more" data-more="1">Show more ('+(r.length-shown.length)+')</button>';
  if(!r.length)h='<p class="zg-empty">'+(S.st==='star'?'No saved cards yet — open a card and tap ☆ Save.':S.st?'No cards with this mark here.':'Nothing found. '+L[LANG].empty)+'</p>';
  B.innerHTML=h;if(top)B.scrollTop=0}
function toggle(cEl){var id=cEl.dataset.id,it=cur().byId[id],o=!cEl.classList.contains('open');cEl.classList.toggle('open',o);cEl.querySelector('.zg-ch').setAttribute('aria-expanded',String(o));
  if(o){S.openIds[id]=1;var d=cEl.querySelector('.zg-d');if(!d.innerHTML)d.innerHTML=detail(it)}else delete S.openIds[id]}
function repaintMark(cEl,v){var mk=cEl.querySelector('.zg-mk');mk.dataset.st=v;mk.innerHTML=dot(v);mk.title=STN[v]+' — tap to change';mk.setAttribute('aria-label','Self-assessment: '+STN[v]+' (tap to change)');
  [].forEach.call(cEl.querySelectorAll('[data-set]'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.set===v))});progress()}
function goTo(id){var c=cur();if(!c.byId||!c.byId[id])return;var el=B.querySelector('.zg-c[data-id="'+id+'"]');
  if(!el){S.q='';Q.value='';S.lv={};S.hard=false;S.sec='';SEC.value='';S.st='';STS.value='';S.limit=c.items.length;paintLv();draw(false);el=B.querySelector('.zg-c[data-id="'+id+'"]')}
  if(!el)return;if(!el.classList.contains('open'))toggle(el);
  [].forEach.call(B.querySelectorAll('.zg-c.hl'),function(x){x.classList.remove('hl')});el.classList.add('hl');
  el.scrollIntoView({block:'start',behavior:D.documentElement.classList.contains('dp-eink')?'auto':'smooth'});setTimeout(function(){el.classList.remove('hl')},1800);
  try{el.querySelector('.zg-ch').focus({preventScroll:true})}catch(e){}}
B.addEventListener('click',function(e){var t=e.target,c=cur();
  var sp=t.closest('.zg-sp');if(sp){var it=c.byId[sp.closest('.zg-c').dataset.id];if(sp.classList.contains('on')){ttsStop();return}say(it.e[+sp.dataset.say][0],sp);return}
  var g=t.closest('[data-go]');if(g){goTo(g.dataset.go);return}
  var pr=t.closest('[data-pr]');if(pr){var d=pr.dataset.pr.split('|');closeG();setTimeout(function(){window.__dpOpenSec(d[0],d[1])},60);return}
  var s=t.closest('[data-star]');if(s){var id=s.closest('.zg-c').dataset.id,on=s.getAttribute('aria-pressed')!=='true';setStar(id,on);s.setAttribute('aria-pressed',String(on));s.textContent=on?'★ Saved':'☆ Save';if(S.st==='star'&&!on)draw(false);return}
  var mk=t.closest('[data-mk]');if(mk){var ce=mk.closest('.zg-c'),v=((+mk.dataset.st||0)+1)%3;setStatus(ce.dataset.id,v);repaintMark(ce,v);return}
  var ss=t.closest('[data-set]');if(ss){var ce2=ss.closest('.zg-c'),v2=+ss.dataset.set;setStatus(ce2.dataset.id,v2);repaintMark(ce2,v2);return}
  if(t.closest('[data-more]')){S.limit+=120;var y=B.scrollTop;draw(false);B.scrollTop=y;return}
  var h=t.closest('.zg-ch');if(h)toggle(h.parentNode)});

/* ---------- reading the examples aloud (the device's voice for the language) ---------- */
var TTS={ok:'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',btn:null,gen:0,all:[]};
function voices(){if(!TTS.ok)return;try{TTS.all=speechSynthesis.getVoices()||[]}catch(e){TTS.all=[]}}
function voiceFor(lang){var c=L[lang],sc=function(v){return (v.lang.replace('_','-').toLowerCase()===c.tts.toLowerCase()?6:3)+(v.localService?1:0)+(/google|natural|enhanced|premium|neural|xiaoxiao|tingting|yunxi|anna|milena|katja/i.test(v.name)?2:0)};
  return TTS.all.filter(function(v){return c.voice.test(v.lang)}).sort(function(a,b){return sc(b)-sc(a)})[0]||null}
if(TTS.ok){voices();try{speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}}
function ttsStop(){if(!TTS.ok)return;TTS.gen++;try{speechSynthesis.cancel()}catch(e){}if(TTS.btn){TTS.btn.classList.remove('on');TTS.btn=null}}
function say(text,btn){if(!TTS.ok)return;ttsStop();var g=TTS.gen;btn.classList.add('on');TTS.btn=btn;
  var done=function(){if(g!==TTS.gen)return;btn.classList.remove('on');if(TTS.btn===btn)TTS.btn=null};
  var u=new SpeechSynthesisUtterance(String(text).replace(/[—–]/g,LANG==='zh'?'，':', ').replace(/\s*\/\s*/g,', '));var v=voiceFor(LANG);
  if(v){u.voice=v;u.lang=v.lang}else u.lang=L[LANG].tts;u.rate=0.9;u.onend=done;u.onerror=done;
  try{speechSynthesis.resume()}catch(e){}try{speechSynthesis.speak(u)}catch(e){done()}}

/* ---------- open / close ---------- */
function zoom(){var z=parseFloat(lg('drillpack:shell:zoom','1'))||1;SHEET.style.fontSize=(15*z)+'px'}
function selected(){var f=curF();try{var s=String(f&&f.contentWindow.getSelection()||'').trim();if(s&&s.length<=30&&!/\n/.test(s))return s}catch(e){}return ''}
function openG(){if(open)return;var lang=curLang();if(!lang)return;open=true;lastFocus=D.activeElement;
  var sel=selected();ls(K_SEEN,'2');var nw=fab.querySelector('.zg-new');if(nw)nw.remove();
  setupLang(lang);back.hidden=false;fab.setAttribute('aria-expanded','true');fab.firstChild.textContent='✕';
  try{history.pushState(Object.assign({},history.state||{},{zg:1}),'')}catch(e){}
  zoom();paintPy();paintLv();
  if(sel){S.q=sel;Q.value=sel;S.limit=60}
  var c=cur();
  if(!c.data){B.innerHTML='<p class="zg-empty">Loading…</p>';SEC.innerHTML='';
    load(lang).then(function(d){if(LANG!==lang)return;fillSec(d);draw(true)},
      function(){if(LANG===lang)B.innerHTML='<p class="zg-empty">The explanations could not be loaded. Connect to the internet once so they are saved on this device.</p>'})}
  else{fillSec(c);draw(!!sel)}
  setTimeout(function(){if(!open)return;if(matchMedia('(pointer:fine)').matches||sel)Q.focus();else $('#zgX').focus()},60)}
function fillSec(d){SEC.innerHTML='<option value="">All topics ('+d.items.length+' cards)</option>'+d.data.s.map(function(s,i){return '<option value="'+i+'">'+(L[LANG].num?(i+1)+'. ':'')+esc(s.t)+' · '+s.i.length+'</option>'}).join('');SEC.value=S.sec}
function closeG(fromPop){if(!open)return;open=false;FORCE=null;ttsStop();back.hidden=true;
  if(fromPop!==true){try{if(history.state&&history.state.zg)history.back()}catch(e){}}
  fab.setAttribute('aria-expanded','false');fab.firstChild.textContent='💡';
  try{if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}catch(e){}}
window.__dpGram={open:openG,close:closeG,go:function(id,lang){FORCE=lang||null;openG();load(LANG).then(function(){setTimeout(function(){goTo(id)},50)})}};
window.__dpZhGram=window.__dpGram;
/* keys: Alt+G (here and, forwarded, from inside a drill), Esc, / to search */
function key(e){var alt=e.altKey&&!e.ctrlKey&&!e.metaKey;
  if(alt&&e.code==='KeyG'){if(open){e.preventDefault();closeG();return}if(curLang()){e.preventDefault();openG()}return}
  if(!open)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(D.activeElement===Q&&Q.value){Q.value='';S.q='';draw(true);return}closeG();return}
  if(e.key==='/'&&D.activeElement!==Q&&!/^(INPUT|SELECT|TEXTAREA)$/.test(D.activeElement.tagName)){e.preventDefault();Q.focus();Q.select()}}
addEventListener('keydown',key,true);
addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='gram')return;if(open)closeG();else openG()});
/* keep Tab inside the sheet */
back.addEventListener('keydown',function(e){if(e.key!=='Tab')return;var f=[].filter.call(SHEET.querySelectorAll('button,input,select'),function(x){return x.offsetParent!==null});if(!f.length)return;
  var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus()}});
/* Android back button closes the sheet */
addEventListener('popstate',function(){if(open)closeG(true)});
})();
