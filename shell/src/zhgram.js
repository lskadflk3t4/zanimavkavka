/* 中文 → 💡 Quick explanations (Dec 2026), like 💡 Бързи обяснения in Инглишко на шиш:
   a lamp button on every Chinese drill opens a sheet with every grammar point of HSK 1–6 —
   word order, aspect, complements, measure words, 把 / 被, questions, particles, connectors, written Chinese, confusable words.
   The cards are in zh-gram.json (built from tools/zhgram/*.txt by tools/build_zhgram.py) and load the first time the sheet opens.
   Alt+G opens it from the keyboard (also from inside a drill); text selected in the drill is looked up straight away. */
(function(){
var D=document,body=D.body,stage=D.getElementById('stage'),bar=D.querySelector('header.bar');
if(!stage||!body)return;
function lg(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var K_Y='drillpack:shell:zgY',K_PY='drillpack:shell:zgPy',K_STAR='drillpack:shell:zgStar',K_SEEN='drillpack:shell:zgSeen';

/* ---------- which drills count as Chinese ---------- */
var ZH={};
function zhIds(){ZH={};var g=(window.__dpGroups||[]).filter(function(x){return x.id==='g-zh'})[0];if(g)g.ms.forEach(function(m){ZH[m[0]]=1})}
zhIds();
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
function onZh(){var f=curF();if(!f)return false;var id=String(f.dataset.id||'');return !!ZH[id]||/^(zh|hsk)/.test(id)}

/* ---------- styles ---------- */
var css=''+
'.zg-fab{position:fixed;right:max(12px,env(safe-area-inset-right,0px));z-index:2147481000;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);'+
  'background:var(--bar);color:var(--fg);font-size:21px;line-height:1;display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;'+
  'box-shadow:0 4px 14px rgba(0,0,0,.18);transition:transform .15s,opacity .2s;opacity:.94;padding:0}'+
'.zg-fab:hover{transform:scale(1.06);opacity:1}.zg-fab:focus-visible{outline:3px solid var(--accent);outline-offset:2px}'+
'.zg-fab[hidden]{display:none}.zg-fab.drag{transform:scale(1.12);opacity:1;cursor:grabbing}'+
'.zg-fab .zg-new{position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:var(--accent);border:2px solid var(--bar)}'+
'body.kb .zg-fab{display:none}'+
'.zg-back{position:fixed;inset:0;z-index:2147483150;background:rgba(10,16,14,.45);display:flex;align-items:flex-end;justify-content:center}'+
'.zg-back[hidden]{display:none}'+
'.zg{background:var(--bar);color:var(--fg);width:min(760px,100vw);height:min(90vh,100%);border-radius:20px 20px 0 0;display:flex;flex-direction:column;'+
  'box-shadow:0 -8px 30px rgba(0,0,0,.25);animation:zgUp .22s ease-out;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden}'+
'@media (min-width:700px){.zg-back{align-items:center}.zg{border-radius:20px;height:min(86vh,900px)}}'+
'@keyframes zgUp{from{transform:translateY(28px);opacity:0}to{transform:none;opacity:1}}'+
'@media (prefers-reduced-motion:reduce){.zg{animation:none}}html.dp-eink .zg{animation:none}'+
'.zg-h{display:flex;align-items:center;gap:8px;padding:12px 14px 8px;border-bottom:1px solid var(--line)}'+
'.zg-h h2{flex:1;margin:0;font-size:1.15em;line-height:1.2}.zg-h h2 small{display:block;font-size:.68em;font-weight:500;color:var(--muted);margin-top:2px}'+
'.zg-x,.zg-ib{min-width:40px;height:40px;border-radius:20px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:1em;cursor:pointer;padding:0 10px}'+
'.zg-ib[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}'+
'.zg-ctl{padding:10px 14px 8px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--line)}'+
'.zg-q{width:100%;box-sizing:border-box;height:42px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);font:inherit;font-size:1em;padding:0 12px}'+
'.zg-q:focus{outline:2px solid var(--accent);outline-offset:0;border-color:var(--accent)}'+
'.zg-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
'@media (max-width:640px){#zgLv{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}#zgLv::-webkit-scrollbar{display:none}}'+
'.zg-chip{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 11px;cursor:pointer;white-space:nowrap}'+
'.zg-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bar);font-weight:600}'+
'.zg-sel{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 8px;max-width:100%;flex:1 1 180px}'+
'.zg-n{font-size:.8em;color:var(--muted);margin-left:auto}'+
'.zg-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 14px calc(18px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain}'+
'.zg-sec{margin:16px 2px 6px;font-size:.95em;color:var(--accent);display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}'+
'.zg-sec small{color:var(--muted);font-weight:400;font-size:.85em}'+
'.zg-c{border:1px solid var(--line);border-radius:14px;margin:7px 0;background:var(--bg);overflow:hidden}'+
'.zg-c.hl{outline:3px solid var(--accent);outline-offset:-1px}'+
'.zg-ch{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;color:inherit;font:inherit;padding:10px 12px;cursor:pointer}'+
'.zg-t{font-size:1.12em;font-weight:700;line-height:1.3}.zg-nm{font-size:.88em;color:var(--muted);line-height:1.3}'+
'.zg-ct{flex:1;min-width:0}.zg-lv{flex:none;font-size:.72em;font-weight:700;border-radius:8px;padding:2px 7px;background:var(--accent-soft);color:var(--accent);white-space:nowrap}'+
'.zg-ar{flex:none;color:var(--muted);transition:transform .15s}.zg-c.open .zg-ar{transform:rotate(90deg)}'+
'.zg-d{padding:0 12px 12px;display:none}.zg-c.open .zg-d{display:block}'+
'.zg-d p{margin:6px 0}.zg-d ul{margin:6px 0;padding-left:20px}.zg-d li{margin:3px 0}'+
'.zg-w{margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--accent-soft);background:color-mix(in srgb,#d99a1b 15%,var(--bar));border-left:4px solid #d99a1b;font-size:.94em}'+
'.zg-w b{display:block;font-size:.8em;letter-spacing:.02em;text-transform:uppercase;color:var(--muted)}'+
'.zg-ex{margin:8px 0 0;display:flex;flex-direction:column;gap:6px}'+
'.zg-e{display:flex;gap:8px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:var(--bar);border:1px solid var(--line)}'+
'.zg-e .zh{font-size:1.14em;line-height:1.45}.zg-e .py{font-size:.86em;color:var(--accent);line-height:1.35}.zg-e .en{font-size:.88em;color:var(--muted);line-height:1.35}'+
'.zg-e>div{flex:1;min-width:0}.zg-nopy .zg-e .py{display:none}'+
'.zg-sp{flex:none;width:34px;height:34px;border-radius:17px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;display:grid;place-items:center;padding:0}'+
'.zg-sp svg{width:17px;height:17px}.zg-sp.on{background:var(--accent);color:var(--bar);border-color:var(--accent)}'+
'.zg-x2{margin:8px 0 0;display:flex;flex-direction:column;gap:5px}'+
'.zg-m{padding:6px 9px;border-radius:10px;border:1px dashed var(--line);font-size:.95em}'+
'.zg-m .no{color:#c0392b;text-decoration:line-through;text-decoration-color:rgba(192,57,43,.6)}.zg-m .ok{color:var(--accent);font-weight:600}'+
'.zg-m .why{display:block;font-size:.85em;color:var(--muted)}'+
'.zg-see{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.85em;color:var(--muted)}'+
'.zg-see button{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:1em;padding:0 10px;cursor:pointer}'+
'.zg-tools{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}'+
'.zg-star{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:.85em;padding:0 10px;cursor:pointer}'+
'.zg-star[aria-pressed="true"]{border-color:#d99a1b;color:#b07a0c}'+
'.zg-empty{padding:30px 10px;text-align:center;color:var(--muted)}'+
'.zg mark{background:color-mix(in srgb,var(--accent) 22%,transparent);color:inherit;border-radius:3px;padding:0 1px}'+
'.zg-more{display:block;margin:12px auto;height:38px;border-radius:19px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;padding:0 18px;cursor:pointer}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- the lamp ---------- */
var fab=D.createElement('button');fab.type='button';fab.className='zg-fab';fab.hidden=true;
fab.setAttribute('aria-label','Quick explanations: Chinese grammar (Alt+G)');fab.title='💡 Quick explanations — Chinese grammar HSK 1–6 (Alt+G). Drag to move.';
fab.setAttribute('aria-expanded','false');fab.innerHTML='<span aria-hidden="true">💡</span>'+(lg(K_SEEN,'')?'':'<i class="zg-new" aria-hidden="true"></i>');
body.appendChild(fab);
function barGap(){var r=bar&&bar.getBoundingClientRect();if(r&&r.height&&r.top>innerHeight/2&&getComputedStyle(bar).display!=='none')return innerHeight-r.top;return 0}
function place(){
  var y=parseFloat(lg(K_Y,''));var min=8+(innerWidth>640?(bar?bar.getBoundingClientRect().bottom:0):0),max=innerHeight-barGap()-46-12;
  if(isNaN(y)){fab.style.top='';fab.style.bottom=(barGap()+14)+'px';return}
  var top=Math.max(min,Math.min(max,y*innerHeight));fab.style.bottom='auto';fab.style.top=top+'px'}
function paintFab(){var on=onZh();fab.hidden=!on;if(on)place();if(!on&&open)closeG()}
addEventListener('drillpack:switch',function(){zhIds();setTimeout(paintFab,30)});
addEventListener('resize',function(){if(!fab.hidden)place()});
new MutationObserver(function(){paintFab()}).observe(body,{attributes:true,attributeFilter:['class']});
setTimeout(paintFab,400);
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
fab.addEventListener('dblclick',function(e){e.preventDefault()});

/* ---------- data ---------- */
var DATA=null,loading=null,ITEMS=[],BYID={};
function strip(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v').toLowerCase()}
function load(){if(DATA)return Promise.resolve(DATA);if(loading)return loading;
  loading=fetch('zh-gram.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){
    DATA=d;ITEMS=[];d.s.forEach(function(s,si){s.i.forEach(function(it){it.si=si;ITEMS.push(it);BYID[it.id]=it;
      var head=[it.t,it.n,it.k||''].join(' ');var bodyTxt=[(it.p||[]).join(' '),(it.b||[]).join(' '),(it.w||[]).join(' '),
        (it.e||[]).map(function(e){return e[0]+' '+e[2]}).join(' '),(it.x||[]).map(function(x){return x.join(' ')}).join(' ')].join(' ');
      it._h=head.toLowerCase();it._hp=strip(head).replace(/\s+/g,'');it._b=bodyTxt.toLowerCase();
      it._bp=(it.e||[]).map(function(e){return strip(e[1]).replace(/[^a-z]/g,'')}).join(' ')})});return d}).catch(function(e){loading=null;throw e});
  return loading}

/* ---------- the sheet ---------- */
var back=D.createElement('div');back.className='zg-back';back.hidden=true;
back.innerHTML='<div class="zg" role="dialog" aria-modal="true" aria-labelledby="zgT">'+
  '<div class="zg-h"><h2 id="zgT">💡 Quick explanations<small>中文 grammar · HSK 1–6 · tap a card to open it</small></h2>'+
  '<button type="button" class="zg-ib" id="zgPy" aria-pressed="true" title="Show pinyin under the examples">拼音</button>'+
  '<button type="button" class="zg-x" id="zgX" aria-label="Close (Esc)">✕</button></div>'+
  '<div class="zg-ctl"><input class="zg-q" id="zgQ" type="search" autocomplete="off" spellcheck="false" placeholder="Search: 了, 把, ba, measure word, complement, although…" aria-label="Search the explanations">'+
  '<div class="zg-row" id="zgLv" role="group" aria-label="HSK level"></div>'+
  '<div class="zg-row"><select class="zg-sel" id="zgSec" aria-label="Topic"></select><span class="zg-n" id="zgN"></span></div></div>'+
  '<div class="zg-b" id="zgB"></div></div>';
body.appendChild(back);
var Q=back.querySelector('#zgQ'),LV=back.querySelector('#zgLv'),SEC=back.querySelector('#zgSec'),N=back.querySelector('#zgN'),B=back.querySelector('#zgB'),PY=back.querySelector('#zgPy'),SHEET=back.querySelector('.zg');
var S={q:'',lv:{},sec:'',star:false,openIds:{},limit:60},open=false,lastFocus=null;
function stars(){try{return JSON.parse(lg(K_STAR,'{}'))||{}}catch(e){return {}}}
function setStar(id,on){var s=stars();if(on)s[id]=1;else delete s[id];ls(K_STAR,JSON.stringify(s))}
LV.innerHTML='<button type="button" class="zg-chip" data-lv="all">All</button>'+[1,2,3,4,5,6].map(function(n){return '<button type="button" class="zg-chip" data-lv="'+n+'">HSK '+n+'</button>'}).join('')+
  '<button type="button" class="zg-chip" data-lv="star" title="Cards you saved with ☆">★ Saved</button>';
function paintLv(){var any=Object.keys(S.lv).length;[].forEach.call(LV.querySelectorAll('[data-lv]'),function(b){var v=b.dataset.lv;
  b.setAttribute('aria-pressed',String(v==='all'?(!any&&!S.star):v==='star'?S.star:!!S.lv[v]))})}
LV.addEventListener('click',function(e){var b=e.target.closest('[data-lv]');if(!b)return;var v=b.dataset.lv;
  if(v==='all'){S.lv={};S.star=false}else if(v==='star')S.star=!S.star;else{if(S.lv[v])delete S.lv[v];else S.lv[v]=1}
  S.limit=60;paintLv();draw(true)});
function pyOn(){return lg(K_PY,'1')==='1'}
function paintPy(){var on=pyOn();PY.setAttribute('aria-pressed',String(on));SHEET.classList.toggle('zg-nopy',!on)}
PY.addEventListener('click',function(){ls(K_PY,pyOn()?'0':'1');paintPy()});
SEC.addEventListener('change',function(){S.sec=SEC.value;S.limit=60;draw(true)});
var qt=null;Q.addEventListener('input',function(){clearTimeout(qt);qt=setTimeout(function(){S.q=Q.value;S.limit=60;draw(true)},140)});
Q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var c=B.querySelector('.zg-c');if(c&&!c.classList.contains('open'))toggle(c);if(c)c.querySelector('.zg-ch').focus()}});
back.querySelector('#zgX').addEventListener('click',function(){closeG()});
back.addEventListener('click',function(e){if(e.target===back)closeG()});

/* search: Chinese, English, or toneless pinyin (ba, bei, yinwei) */
function score(it,q,qp){if(!q)return 1;var s=0,tp=it.tp||'',tj=tp.replace(/ /g,'');
  if(qp&&qp.length>1){if(tj===qp||(' '+tp+' ').indexOf(' '+qp+' ')>=0)s+=20;else if(tj.indexOf(qp)===0)s+=8}
  if(it.t.toLowerCase().indexOf(q)>=0)s+=12;if(it._h.indexOf(q)>=0)s+=6;
  if(qp&&qp.length>1&&it._hp.indexOf(qp)>=0)s+=4;if(it._b.indexOf(q)>=0)s+=2;
  if(qp&&qp.length>2&&it._bp.indexOf(qp)>=0)s+=1;return s}
function hl(txt,q){var t=esc(txt);if(!q||q.length<1)return t;var i=String(txt).toLowerCase().indexOf(q);if(i<0)return t;
  return esc(String(txt).slice(0,i))+'<mark>'+esc(String(txt).slice(i,i+q.length))+'</mark>'+esc(String(txt).slice(i+q.length))}
function list(){var q=S.q.trim().toLowerCase(),qp=strip(q).replace(/[^a-z]/g,''),lv=Object.keys(S.lv),st=S.star?stars():null;
  var r=ITEMS.filter(function(it){return (!lv.length||S.lv[it.l])&&(!st||st[it.id])&&(S.sec===''||String(it.si)===S.sec)});
  if(!q)return r;
  return r.map(function(it){return {it:it,s:score(it,q,/[a-z]/.test(q)?qp:'')}}).filter(function(x){return x.s>0})
    .sort(function(a,b){return b.s-a.s||a.it.l-b.it.l||ITEMS.indexOf(a.it)-ITEMS.indexOf(b.it)}).map(function(x){return x.it})}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function detail(it){var q=S.q.trim().toLowerCase(),h='';
  (it.p||[]).forEach(function(p){h+='<p>'+hl(p,q)+'</p>'});
  if(it.b&&it.b.length)h+='<ul>'+it.b.map(function(b){return '<li>'+hl(b,q)+'</li>'}).join('')+'</ul>';
  (it.w||[]).forEach(function(w){h+='<div class="zg-w"><b>Not like English</b>'+hl(w,q)+'</div>'});
  if(it.e&&it.e.length)h+='<div class="zg-ex">'+it.e.map(function(e,i){return '<div class="zg-e"><div><div class="zh" lang="zh-CN">'+hl(e[0],q)+'</div><div class="py">'+esc(e[1])+'</div><div class="en">'+hl(e[2],q)+'</div></div>'+
    (TTS.ok?'<button type="button" class="zg-sp" data-say="'+i+'" aria-label="Listen" title="Listen">'+SPK+'</button>':'')+'</div>'}).join('')+'</div>';
  if(it.x&&it.x.length)h+='<div class="zg-x2">'+it.x.map(function(x){return '<div class="zg-m"><span class="no" lang="zh-CN">✗ '+esc(x[0])+'</span><br><span class="ok" lang="zh-CN">✓ '+esc(x[1])+'</span>'+(x[2]?'<span class="why">'+esc(x[2])+'</span>':'')+'</div>'}).join('')+'</div>';
  if(it.s&&it.s.length)h+='<div class="zg-see">See also:'+it.s.filter(function(id){return BYID[id]}).map(function(id){return '<button type="button" data-go="'+esc(id)+'" lang="zh-CN">'+esc(BYID[id].t)+'</button>'}).join('')+'</div>';
  var on=!!stars()[it.id];h+='<div class="zg-tools"><button type="button" class="zg-star" data-star="1" aria-pressed="'+on+'">'+(on?'★ Saved':'☆ Save')+'</button></div>';
  return h}
function card(it,openIt){var q=S.q.trim().toLowerCase(),o=openIt||S.openIds[it.id];
  return '<article class="zg-c'+(o?' open':'')+'" data-id="'+esc(it.id)+'"><button type="button" class="zg-ch" aria-expanded="'+!!o+'">'+
    '<span class="zg-ct"><span class="zg-t" lang="zh-CN">'+hl(it.t,q)+'</span><br><span class="zg-nm">'+hl(it.n,q)+'</span></span>'+
    '<span class="zg-lv">HSK '+it.l+'</span><span class="zg-ar" aria-hidden="true">›</span></button><div class="zg-d">'+(o?detail(it):'')+'</div></article>'}
function draw(top){if(!DATA)return;var r=list(),h='',lastS=-1,few=S.q.trim()&&r.length<=3;
  N.textContent=r.length+(r.length===1?' card':' cards');
  var shown=r.slice(0,S.limit);
  shown.forEach(function(it){if(!S.q.trim()&&it.si!==lastS){lastS=it.si;var s=DATA.s[it.si];h+='<h3 class="zg-sec">'+esc(s.t)+(s.b?' <small>'+esc(s.b)+'</small>':'')+'</h3>'}
    h+=card(it,few)});
  if(r.length>shown.length)h+='<button type="button" class="zg-more" data-more="1">Show more ('+(r.length-shown.length)+')</button>';
  if(!r.length)h='<p class="zg-empty">'+(S.star?'No saved cards yet — open a card and tap ☆ Save.':'Nothing found. Try a shorter word, the Chinese characters, or toneless pinyin (e.g. <b>bei</b>, <b>yinwei</b>).')+'</p>';
  B.innerHTML=h;if(top)B.scrollTop=0}
function toggle(c){var id=c.dataset.id,it=BYID[id],o=!c.classList.contains('open');c.classList.toggle('open',o);c.querySelector('.zg-ch').setAttribute('aria-expanded',String(o));
  if(o){S.openIds[id]=1;var d=c.querySelector('.zg-d');if(!d.innerHTML)d.innerHTML=detail(it)}else delete S.openIds[id]}
function goTo(id){if(!BYID[id])return;var c=B.querySelector('.zg-c[data-id="'+id+'"]');
  if(!c){S.q='';Q.value='';S.lv={};S.star=false;S.sec='';SEC.value='';S.limit=ITEMS.length;paintLv();draw(false);c=B.querySelector('.zg-c[data-id="'+id+'"]')}
  if(!c)return;if(!c.classList.contains('open'))toggle(c);
  [].forEach.call(B.querySelectorAll('.zg-c.hl'),function(x){x.classList.remove('hl')});c.classList.add('hl');
  c.scrollIntoView({block:'start',behavior:D.documentElement.classList.contains('dp-eink')?'auto':'smooth'});setTimeout(function(){c.classList.remove('hl')},1800);
  try{c.querySelector('.zg-ch').focus({preventScroll:true})}catch(e){}}
B.addEventListener('click',function(e){var t=e.target;
  var sp=t.closest('.zg-sp');if(sp){var it=BYID[sp.closest('.zg-c').dataset.id];if(sp.classList.contains('on')){ttsStop();return}say(it.e[+sp.dataset.say][0],sp);return}
  var g=t.closest('[data-go]');if(g){goTo(g.dataset.go);return}
  var s=t.closest('[data-star]');if(s){var id=s.closest('.zg-c').dataset.id,on=s.getAttribute('aria-pressed')!=='true';setStar(id,on);s.setAttribute('aria-pressed',String(on));s.textContent=on?'★ Saved':'☆ Save';if(S.star&&!on)draw(false);return}
  if(t.closest('[data-more]')){S.limit+=120;var y=B.scrollTop;draw(false);B.scrollTop=y;return}
  var h=t.closest('.zg-ch');if(h)toggle(h.parentNode)});

/* ---------- reading the examples aloud (the device's Chinese voice) ---------- */
var TTS={ok:'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',v:null,btn:null,gen:0};
function voices(){if(!TTS.ok)return;var all=[];try{all=speechSynthesis.getVoices()||[]}catch(e){}
  var sc=function(v){return (/zh[-_]CN|cmn/i.test(v.lang)?6:/zh[-_](TW|HK)/i.test(v.lang)?2:3)+(v.localService?1:0)+(/google|natural|enhanced|premium|neural|xiaoxiao|tingting|yunxi/i.test(v.name)?2:0)};
  TTS.v=all.filter(function(v){return /^(zh|cmn)([-_]|$)/i.test(v.lang)}).sort(function(a,b){return sc(b)-sc(a)})[0]||null}
if(TTS.ok){voices();try{speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}}
function ttsStop(){if(!TTS.ok)return;TTS.gen++;try{speechSynthesis.cancel()}catch(e){}if(TTS.btn){TTS.btn.classList.remove('on');TTS.btn=null}}
function say(text,btn){if(!TTS.ok)return;ttsStop();var g=TTS.gen;btn.classList.add('on');TTS.btn=btn;
  var done=function(){if(g!==TTS.gen)return;btn.classList.remove('on');if(TTS.btn===btn)TTS.btn=null};
  var u=new SpeechSynthesisUtterance(String(text).replace(/[—–]/g,'，'));if(TTS.v){u.voice=TTS.v;u.lang=TTS.v.lang}else u.lang='zh-CN';u.rate=0.9;u.onend=done;u.onerror=done;
  try{speechSynthesis.resume()}catch(e){}try{speechSynthesis.speak(u)}catch(e){done()}}

/* ---------- open / close ---------- */
function zoom(){var z=parseFloat(lg('drillpack:shell:zoom','1'))||1;SHEET.style.fontSize=(15*z)+'px'}
function selected(){var f=curF();try{var s=String(f&&f.contentWindow.getSelection()||'').trim();if(s&&s.length<=14&&!/\n/.test(s))return s}catch(e){}return ''}
function openG(){if(open)return;if(!onZh()&&fab.hidden)return;open=true;lastFocus=D.activeElement;
  var sel=selected();ls(K_SEEN,'1');var nw=fab.querySelector('.zg-new');if(nw)nw.remove();
  back.hidden=false;fab.setAttribute('aria-expanded','true');try{history.pushState(Object.assign({},history.state||{},{zg:1}),'')}catch(e){}fab.firstChild.textContent='✕';zoom();paintPy();paintLv();
  if(sel){S.q=sel;Q.value=sel;S.limit=60}
  if(!DATA){B.innerHTML='<p class="zg-empty">Loading…</p>';
    load().then(function(){SEC.innerHTML='<option value="">All topics ('+ITEMS.length+' cards)</option>'+DATA.s.map(function(s,i){return '<option value="'+i+'">'+esc(s.t)+' · '+s.i.length+'</option>'}).join('');SEC.value=S.sec;draw(true)},
      function(){B.innerHTML='<p class="zg-empty">The explanations could not be loaded. Connect to the internet once so they are saved on this device.</p>'})}
  else draw(!!sel);
  setTimeout(function(){if(!open)return;if(matchMedia('(pointer:fine)').matches||sel)Q.focus();else back.querySelector('#zgX').focus()},60)}
function closeG(fromPop){if(!open)return;open=false;ttsStop();back.hidden=true;
  if(fromPop!==true){try{if(history.state&&history.state.zg)history.back()}catch(e){}}fab.setAttribute('aria-expanded','false');fab.firstChild.textContent='💡';
  try{if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}catch(e){}}
window.__dpZhGram={open:openG,close:closeG,go:function(id){openG();load().then(function(){setTimeout(function(){goTo(id)},50)})}};
/* keys: Alt+G (here and, forwarded, from inside a drill), Esc, / to search */
function key(e){var alt=e.altKey&&!e.ctrlKey&&!e.metaKey;
  if(alt&&e.code==='KeyG'){if(open){e.preventDefault();closeG();return}if(onZh()){e.preventDefault();openG()}return}
  if(!open)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(D.activeElement===Q&&Q.value){Q.value='';S.q='';draw(true);return}closeG();return}
  if(e.key==='/'&&D.activeElement!==Q){e.preventDefault();Q.focus();Q.select()}}
addEventListener('keydown',key,true);
addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='gram')return;if(open)closeG();else if(onZh())openG()});
/* keep Tab inside the sheet */
back.addEventListener('keydown',function(e){if(e.key!=='Tab')return;var f=[].filter.call(SHEET.querySelectorAll('button,input,select'),function(x){return x.offsetParent!==null});if(!f.length)return;
  var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus()}});
/* Android back button closes the sheet */
addEventListener('popstate',function(){if(open)closeG(true)});
})();
