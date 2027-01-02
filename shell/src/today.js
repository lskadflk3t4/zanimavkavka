(function(){
var D=document,stage=D.getElementById('stage'),bar=D.querySelector('header.bar'),tabs=D.getElementById('tabs'),rv=D.getElementById('rv');
if(!stage||!bar||!tabs)return;
var PHONE=matchMedia('(max-width:640px)');
function T(id){return D.getElementById('t-'+id)}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function curFrame(){return stage.querySelector('iframe:not([hidden])')}
function frameOf(id){return stage.querySelector('iframe[data-id="'+id+'"]')}

/* ---------- names: one name per drill, the same in the strip, the header and Today ---------- */
var GROUPS=window.__dpGroups||[];
function lb(b){var l=b&&b.querySelector('.lb');return l?l.textContent:(b?b.textContent.trim():'')}
function baseOf(fid){return String(fid).replace(/^case-/,'')}
function langOf(fid){var b=baseOf(fid);
  for(var i=0;i<GROUPS.length;i++){var g=GROUPS[i];if(g.ms.some(function(m){return m[0]===b}))return {id:g.id,label:g.label,btn:g.btn,ms:g.ms}}
  var t=T(b);return t?{id:b,label:lb(t),btn:t,ms:[[b,lb(t),lb(t)]]}:null}
var SUBN={'case':'Prepositions + case'};
var CATN=['Grammar & usage','Words','Listening','Writing'];window.__dpCATN=CATN;
function nameOf(fid){var b=baseOf(fid),L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0],n=m?m[1]:fid;
  if(L&&L.ms.length<2)n=L.label;var k=String(fid).split('-')[0];if(SUBN[k]&&k!==fid)n+=' · '+SUBN[k];return n}
function iconOf(fid){var t=T(baseOf(fid)),ic=t&&t.querySelector('.ic');return ic?ic.innerHTML:''}

/* ---------- which tab row inside each drill is its list of sections ---------- */
function liftList(doc){var t=doc.querySelector('[role=tablist][data-dp-lifted]');if(t)return t;
  t=doc.querySelector('[role=tablist]:not(.dps-tabs *):not(.dpg *)');if(t)t.setAttribute('data-dp-lifted','');return t}
function secLabel(b){var te=b.querySelector('.te');if(te)return {l:te.textContent.trim()};
  var c=b.cloneNode(true);[].forEach.call(c.querySelectorAll('small,.n,sup'),function(x){x.remove()});
  var s=c.textContent.replace(/\s+/g,' ').trim().replace(/^[^\p{L}\p{N}]+/u,'');
  var m=s.match(/^(.*?)\s+(\d+)$/);if(!m)return {l:s};var l=m[1].replace(/[\s·:]+$/,'');return {l:l,n:m[2]==='0'?'':m[2],bad:/mistake|fehler|ошибк|错/i.test(l)}}
var curTabs=[];
function sections(f){curTabs=[];var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return [];
  var tl=liftList(doc);if(!tl)return [];var out=[];
  [].forEach.call(tl.querySelectorAll('[role=tab]'),function(b){if(b.hidden||b.style.display==='none')return;var s=secLabel(b);if(!s.l)return;
    s.on=b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-current')==='page';curTabs.push(b);out.push(s)});
  return out}

/* ---------- level 2 strip ---------- */
var wrap=D.createElement('div');wrap.id='nav2';wrap.className='nav2';wrap.setAttribute('role','navigation');wrap.setAttribute('aria-label','Drills and sections');
wrap.innerHTML='<div class="n2s"></div>';var sc=wrap.firstChild,lastHtml=null,todayOn=false;
function place(){if(PHONE.matches){if(wrap.parentNode!==bar)bar.insertBefore(wrap,rv||D.getElementById('menu'))}
  else if(wrap.parentNode!==bar.parentNode||wrap.previousElementSibling!==bar)bar.parentNode.insertBefore(wrap,bar.nextSibling)}
function fade(){var m=sc.scrollWidth-sc.clientWidth;sc.classList.toggle('dp-more-r',m>4&&sc.scrollLeft<m-4);sc.classList.toggle('dp-more-l',m>4&&sc.scrollLeft>4)}
function reveal(){if(!PHONE.matches)return;var a=sc.querySelector('.n2x[aria-pressed="true"]')||sc.querySelector('.n2d[aria-current="page"]');if(!a)return;
  var sr=sc.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.left<sr.left+8||ar.right>sr.right-8)sc.scrollLeft+=ar.left-sr.left-(sr.width-ar.width)/2;fade()}
sc.addEventListener('scroll',fade,{passive:true});
/* phone: the sections of the open drill as a row of chips above the bar (Dec 2026) — what swiping the bar does, in plain sight */
var chips=D.createElement('div');chips.className='v7secs';chips.hidden=true;chips.setAttribute('role','group');chips.setAttribute('aria-label','Sections of this drill');bar.insertBefore(chips,bar.firstChild);
var lastChips='';
function chipsPaint(secs){var on=!!(secs&&secs.length>1);D.body.classList.toggle('v7c',on);if(!on){chips.hidden=true;lastChips='';return}
  var h=secs.map(function(s,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(s.on?'true':'false')+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join('');
  chips.hidden=false;if(h===lastChips)return;var keep=chips.scrollLeft;chips.innerHTML=h;lastChips=h;chips.scrollLeft=keep;
  var a=chips.querySelector('[aria-pressed="true"]');if(a){var cr=chips.getBoundingClientRect(),ar=a.getBoundingClientRect();if(cr.width&&(ar.left<cr.left+8||ar.right>cr.right-8))chips.scrollLeft+=ar.left-cr.left-(cr.width-ar.width)/2}}
chips.addEventListener('click',function(e){var x=e.target.closest('button[data-i]');if(!x)return;var b=curTabs[+x.dataset.i];if(!b)return;
  [].forEach.call(chips.querySelectorAll('button'),function(c){c.setAttribute('aria-pressed',String(c===x))});
  b.click();setTimeout(function(){lastHtml=null;lastChips='';render()},60)});
function render(){place();crumbs();
  var f=curFrame();if(todayOn||!f||!PHONE.matches){wrap.hidden=true;chipsPaint(null);return}
  var fid=f.dataset.id,L=langOf(fid);if(!L){wrap.hidden=true;chipsPaint(sections(f));return}
  var narrow=PHONE.matches,secs=sections(f),html='';chipsPaint(secs);
  var cm=L.ms.filter(function(m){return m[0]===baseOf(fid)})[0]||L.ms[0];
  if(L.ms.length>1)html+='<button type="button" class="n2d" aria-haspopup="menu" aria-expanded="'+(!menu.hidden)+'" title="'+esc(cm[1])+' — switch to another '+esc(L.label)+' drill (Alt+[ / Alt+])">'+
    '<span>'+esc(cm[1])+'</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>';
  else if(secs.length)html+='<span class="n2t">'+esc(cm[1])+'</span>';
  if(secs.length&&narrow){var ci=Math.max(0,secs.findIndex(function(s){return s.on})),cs=secs[ci];
    html+='<button type="button" class="n2x n2p" aria-haspopup="menu" aria-pressed="true" title="Sections of '+esc(cm[1])+' — or swipe this bar sideways">'+'<span class="n2l">'+esc(cs.l)+'</span>'+(cs.n?'<b'+(cs.bad?' class="bad"':'')+'>'+esc(cs.n)+'</b>':'')+
      '<small>'+(ci+1)+'/'+secs.length+'</small><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>'}
  else if(secs.length)html+='<span class="n2g" role="group" aria-label="Sections of '+esc(cm[1])+'">'+secs.map(function(s,i){
      return '<button type="button" class="n2x" data-i="'+i+'" aria-pressed="'+(s.on?'true':'false')+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join('')+'</span>';
  if(html&&!narrow){var pn=isPinned(baseOf(fid));html+='<button type="button" class="n2pin" aria-pressed="'+pn+'" title="'+(pn?'Unpin':'Pin')+' '+esc(cm[1])+(pn?'':' to the top bar')+'">'+(pn?'★':'☆')+'</button>'}
  wrap.hidden=!html;
  if(html!==lastHtml){var keep=sc.scrollLeft;sc.innerHTML=html;lastHtml=html;sc.scrollLeft=keep;reveal()}fade()}
sc.addEventListener('click',function(e){var pp=e.target.closest('.n2p');if(pp){if(menu.hidden)openSecs(pp);else closeMenu();return}
  var pn=e.target.closest('.n2pin');if(pn){var cf=curFrame();if(cf)togglePin(cf.dataset.id);return}
  var d=e.target.closest('.n2d');
  if(d){closeMenu();var lp=D.getElementById('lp');if(lp)lp.click();return}
  var x=e.target.closest('.n2x');if(!x)return;var b=curTabs[+x.dataset.i];if(!b)return;
  b.click();var f=curFrame();setTimeout(function(){render();try{f.contentWindow.focus()}catch(err){}},40)});
/* ---------- computer: where you are (Deutsch › Hören › Teil 01) and search, in the top bar ---------- */
var crumb=D.createElement('nav');crumb.id='crumbs';crumb.className='crumbs';crumb.setAttribute('aria-label','You are here');
var srch=D.createElement('button');srch.type='button';srch.id='srch';srch.className='srch';srch.title='Search every drill, part and word list (Ctrl+K)';
srch.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><span>Search</span><kbd>Ctrl K</kbd>';
srch.addEventListener('click',function(){try{window.postMessage({dp:'palette'},'*')}catch(e){}});
(function(){var m=D.getElementById('menu');bar.insertBefore(srch,m&&m.nextSibling);bar.insertBefore(crumb,srch)})();
var lastCr=null,PAGEN={today:'Today',mlog:'Mistakes log',lib:'Listening library',prog:'Progress',find:'Find a word'};
/* pages with their own file (progress.js, find.js): window.__dpPages[id]={render:function(section){…}} */
var EXT=null;window.__dpPages=window.__dpPages||{};
function openExt(id){if(!window.__dpPages[id])return;LIB=null;MLV=null;var same=todayOn&&EXT===id;EXT=id;if(!same)pg.innerHTML='';setToday(true)}
window.__dpExt=openExt;
function page(){return EXT?EXT:MLV?'mlog':LIB?'lib':'today'}window.__dpPage=page;
function partOf(f){try{var d=f.contentDocument,ps=d&&d.getElementById('psel'),o=ps&&ps.selectedOptions&&ps.selectedOptions[0];return o?o.text.replace(/\s+/g,' ').trim():''}catch(e){return ''}}
function crumbs(){if(PHONE.matches){crumb.hidden=srch.hidden=true;return}srch.hidden=false;crumb.hidden=false;
  var f=curFrame(),bits=[];
  if(todayOn||!f)bits.push([PAGEN[page()],1]);
  else{var fid=f.dataset.id,L=langOf(fid);if(L){var cm=L.ms.filter(function(m){return m[0]===baseOf(fid)})[0]||L.ms[0];
      bits.push([L.label]);if(L.ms.length>1)bits.push([cm[1]]);
      var pt=partOf(f);if(pt)bits.push([pt]);else{var on=sections(f).filter(function(x){return x.on})[0];if(on)bits.push([on.l])}}
    else bits.push([nameOf(fid)])}
  var html=bits.map(function(b,i){var last=i===bits.length-1;return '<span class="cr'+(last?' cr-on':'')+'"'+(last?' aria-current="page"':'')+'>'+esc(b[0])+'</span>'}).join('<span class="cr-s" aria-hidden="true">›</span>');
  if(html!==lastCr){crumb.innerHTML=html;lastCr=html}}
/* drill switcher: the language's drills in a small menu (opens upwards from the phone's bottom bar) */
var menu=D.createElement('div');menu.className='n2m';menu.setAttribute('role','menu');menu.hidden=true;D.body.appendChild(menu);
function closeMenu(back){if(menu.hidden)return;menu.hidden=true;var b=sc.querySelector('.n2d');if(b){b.setAttribute('aria-expanded','false');if(back)b.focus()}}
function openSecs(btn){var f=curFrame();if(!f)return;var secs=sections(f);if(!secs.length)return;
  menu.innerHTML='<p class="n2m-h">Sections · or swipe the bottom bar ← →</p>'+secs.map(function(s,i){return '<button type="button" role="menuitem" data-s="'+i+'"'+(s.on?' aria-current="true"':'')+'><span>'+esc(s.l)+'</span>'+(s.n?'<small>'+esc(s.n)+'</small>':'')+'</button>'}).join('');
  menu.hidden=false;var r=btn.getBoundingClientRect(),w=menu.offsetWidth;menu.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
  if(PHONE.matches){menu.style.top='';menu.style.bottom=(innerHeight-r.top+8)+'px'}else{menu.style.bottom='';menu.style.top=(r.bottom+6)+'px'}
  var c=menu.querySelector('[aria-current]')||menu.querySelector('button');if(c)c.focus()}
menu.addEventListener('click',function(e){var sb=e.target.closest('button[data-s]');if(sb){closeMenu();var tb=curTabs[+sb.dataset.s];if(tb){tb.click();var cf=curFrame();setTimeout(function(){lastHtml=null;render();try{cf.contentWindow.focus()}catch(x){}},40)}return}
  var pm=e.target.closest('button[data-pinme]');if(pm){closeMenu();togglePin(pm.dataset.pinme);return}});
menu.addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;closeMenu();var t=T(b.dataset.m);if(t&&t.getAttribute('aria-selected')!=='true')t.click()});
menu.addEventListener('keydown',function(e){var B=[].slice.call(menu.querySelectorAll('button')),i=B.indexOf(D.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:-1)+B.length)%B.length].focus()}
  else if(e.key==='Escape'){e.preventDefault();closeMenu(true)}else if(e.key==='Tab')closeMenu()});
D.addEventListener('pointerdown',function(e){if(!menu.hidden&&!menu.contains(e.target)&&!e.target.closest('.n2d'))closeMenu()},true);
addEventListener('blur',function(){closeMenu()});
/* Alt+[ / Alt+] step to the previous / next drill of the open language */
window.__dpStepDrill=function(d){var f=curFrame();if(!f||todayOn)return null;var L=langOf(f.dataset.id);if(!L||L.ms.length<2)return null;
  var i=L.ms.findIndex(function(m){return m[0]===baseOf(f.dataset.id)}),m=L.ms[(Math.max(0,i)+d+L.ms.length)%L.ms.length],t=T(m[0]);if(t)t.click();return m[1]};

/* ---------- shared header + stats inside every drill ---------- */
var SC4=[['#sc-ok','Correct'],['#sc-all','Answered'],['#sc-pct','Accuracy'],['#sc-streak','Streak']],
    ST4=[['#stCorrect','Correct'],['#stDone','Answered'],['#stAcc','Accuracy'],['#stStreak','Streak']],
    DMP=[['#hDue','Due'],['#hMiss','Mistakes'],['#hMet','Practised']],DMS=[['#hDue','Due'],['#hMiss','Mistakes'],['#hSeen','Practised']],
    CARDS=[['#nDue','Due'],['#nAll','Words']];
var GRAM={h:'.wrap>header',hide:'.wrap>header',st:SC4},TOP={h:'header.top',hide:'header.top',st:DMS},HD={h:'header#hd',hide:'header#hd>.eyebrow,header#hd>h1'},LIS={h:'header.top'};
var ADAPT={ru:GRAM,de:GRAM,by:GRAM,
  cu:{h:'.wrap>header',hide:'.wrap>header>.brand,.wrap>header .score',st:SC4},
  satz:{h:'#app>header',hide:'#app>header',st:[['#sc-right','Correct'],['#sc-done','Answered'],['#sc-streak','Streak']]},
  hsk:{h:'#app>header',hide:'#app>header',st:[['#stats .stat:nth-child(1)>b','Points'],['#stats .stat:nth-child(2)>b','Day streak'],['#stats .stat:nth-child(3)>b','Today'],['#stats .stat:nth-child(4)>b','Words','of']]},
  fr:{h:'body>header.top',hide:'body>header.top',st:ST4},en:{h:'body>header.top',hide:'body>header.top',st:ST4},
  zhl:LIS,zhl2:LIS,zhmy:LIS,zhpod:LIS,zhfog:LIS,zhalien:LIS,dehoer:LIS,
  zhv:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  rubild:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  debild:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  deirr:{h:'header.top',hide:'header.top',st:DMP},derek:{h:'header.top',hide:'header.top',st:DMP},
  zhprep:TOP,zhpat:TOP,zhkou:TOP,ruth:TOP,motion:TOP,denat:TOP,frnat:TOP,ennat:TOP,deff:TOP,ruff:TOP,rubg:TOP,zhff:TOP,rudeprep:TOP,derupre:TOP,
  bridge:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},deredem:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},enpv:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},encol:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},
  rul:{h:'body>header',css:'body>.dp-head{max-width:860px;margin-left:auto;margin-right:auto;padding-left:16px;padding-right:16px}@media (max-width:640px){body>.dp-head{padding-left:12px;padding-right:12px}}'},
  deakad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},frakad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruan:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},dean:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},fran:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},zhan:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruwr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},dewr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},zhret:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Can retell'],['#sMiss','Weak parts']]},zhwr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},desatz:HD,zhsent:HD,zhtone:HD,ruconn:HD,rusatz:{h:'header#hd',hide:'header#hd'},deconn:HD,frconn:HD,enconn:HD,zhconn:HD,zhpart:{h:'header#hd',hide:'header#hd>.eyebrow,header#hd>h1,.stats',pairs:'.stats>div'},zhhom:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Mastered'],['#sMiss','Mistakes']]},zhrad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Radicals known'],['#sMiss','Mistakes']]},zhzi:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Mastered'],['#sMiss','Mistakes']]},zhmw:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruend:{h:'header#hd',hide:'header#hd',st:[['#sDue','Gaps done'],['#sKnown','Correct'],['#sMiss','Mistakes']]},deend:{h:'header#hd',hide:'header#hd',st:[['#sDue','Gaps done'],['#sKnown','Correct'],['#sMiss','Mistakes']]},zhreal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},dereal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},rureal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},
  dekarten:{h:'header.top',hide:'header.top',st:CARDS},zhkarten:{h:'header.top',hide:'header.top',st:CARDS}};
var FCSS='[data-dp-lifted]{display:none!important}nav.bnav{display:none!important}html{--bnav-h:0px!important}'+
  '.dp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px 24px;flex-wrap:wrap;box-sizing:border-box;margin:0 0 14px;padding:18px 0 12px;'+
  'border-bottom:1px solid color-mix(in srgb,currentColor 14%,transparent);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}'+
  '.dp-head .dph-h{margin:0;min-width:0;font:700 1.6rem/1.15 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:-.01em}'+
  '.dp-head .dph-s{display:flex;gap:6px;flex-wrap:wrap}.dp-head .dph-s:empty{display:none}'+
  '.dp-head .dph-p{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:66px;padding:6px 10px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:10px}'+
  '.dp-head .dph-p b{font:700 1.05rem/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums}'+
  '.dp-head .dph-p span{font:600 .64rem/1.2 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;opacity:.62;white-space:nowrap}'+
  '@media (max-width:640px){.dp-head{display:block;padding:10px 0 9px;margin-bottom:10px}'+
  '.dp-head .dph-h{font-size:1.08rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.dp-head .dph-s{gap:2px 14px;margin-top:4px}.dp-head .dph-p{flex-direction:row;align-items:baseline;gap:4px;min-width:0;padding:0;border:0;border-radius:0}'+
  '.dp-head .dph-p b{font-size:.92rem}.dp-head .dph-p span{font-size:.74rem;text-transform:none;letter-spacing:0;font-weight:500}}';
var CANON={correct:'Correct',answered:'Answered',accuracy:'Accuracy',streak:'Streak',due:'Due',mistakes:'Mistakes',practised:'Practised',words:'Words'};
function canon(t){t=String(t||'').trim();var k=t.toLowerCase();return CANON[k]||(t.charAt(0).toUpperCase()+t.slice(1))}
var INNER={h:'.wrap>header',hide:'.wrap>header',pairs:'#stats>div'};
['ru','de','fr','en','by'].forEach(function(l){ADAPT['wf-'+l]=INNER});   /* word formation, a drill of its own in each language */
function readStats(f,A){var doc=f.contentDocument,out=[];
  if(A.pairs){[].forEach.call(doc.querySelectorAll(A.pairs),function(d){var b=d.querySelector('b'),l=d.querySelector('span');if(b)out.push({v:b.textContent.trim()||'–',l:canon(l?l.textContent:'')})});return out}
  (A.st||[]).forEach(function(s){var e=doc.querySelector(s[0]);if(!e)return;var v=e.textContent.trim();
    if(s[2]==='of'){var p=e.parentNode,rest=p?p.textContent.replace(e.textContent,''):'',n=rest.match(/\d[\d,.]*/);if(n)v+='/'+n[0]}
    out.push({v:v||'–',l:s[1]})});
  if(!(A.st&&A.st.length)){var w=f.contentWindow;
    try{if(typeof w.__dpDue==='function'){var d=w.__dpDue();if(d!=null)out.push({v:String(d),l:'Due'})}}catch(e){}
    try{if(w.__mgate&&typeof w.__mgate.count==='function')out.push({v:String(w.__mgate.count()),l:'Mistakes'})}catch(e){}}
  return out}
var PHRBTN={dekarten:'Phrasen',zhkarten:'Phrases'};
var GEARRE=/settings|r[ée]glages|einstellung|настройк|filter|how it works|mode d.emploi|hilfe|anleitung|so geht|how to use|help|设置|说明|用法/i,
    GEARID='#settings,#cfg,#manual,#helpBox',GEARNOT='#allparts,#rail,.ref,.mw-paste,.dp-note,.rules,.dpg *';
var GCSS='.dp-head{display:flex!important;align-items:center!important;gap:10px;order:-99}.dp-head .dph-tt{flex:1;min-width:0}.dp-head .dph-h{flex:none}.dp-head .dph-line{margin:3px 0 0;font:500 .8rem/1.3 system-ui,sans-serif;opacity:.65;font-variant-numeric:tabular-nums}.dp-head .dph-line:empty{display:none}'+
  '.dph-phr{flex:none;appearance:none;border:1.5px solid color-mix(in srgb,currentColor 18%,transparent);background:none;color:inherit;border-radius:12px;height:40px;padding:0 12px;font:600 .85rem system-ui,sans-serif;cursor:pointer}.dph-phr:hover{background:color-mix(in srgb,currentColor 7%,transparent)}#phrFab{display:none!important}'+
  '.dph-g{flex:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;border:1.5px solid color-mix(in srgb,currentColor 18%,transparent);background:none;color:inherit;cursor:pointer;padding:0;touch-action:manipulation}'+
  '.dph-g{display:none!important}'+
  '.dps-tabs{display:flex;gap:4px;padding:10px 0 4px;margin:0}.dps-tabs button{flex:1;appearance:none;border:1.5px solid color-mix(in srgb,currentColor 16%,transparent);background:none;color:inherit;border-radius:10px;min-height:42px;padding:6px 10px;font:600 .9rem system-ui,sans-serif;cursor:pointer}'+
  '.dps-tabs button[aria-pressed="true"]{background:color-mix(in srgb,currentColor 9%,transparent);border-color:currentColor}'+
  '.dph-secs{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 16px;box-sizing:border-box}.dph-secs[hidden]{display:none}'+
  '.dph-secs button{appearance:none;display:inline-flex;align-items:center;gap:6px;border:1.5px solid color-mix(in srgb,currentColor 16%,transparent);background:none;color:inherit;border-radius:999px;min-height:36px;padding:5px 14px;font:600 .85rem system-ui,sans-serif;cursor:pointer}'+
  '.dph-secs button:hover{background:color-mix(in srgb,currentColor 6%,transparent)}.dph-secs button[aria-pressed="true"]{background:var(--jade,var(--accent,#2f7a5f));border-color:var(--jade,var(--accent,#2f7a5f));color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))))}'+
  '.dph-secs b{font-size:.75rem;font-weight:700;opacity:.8}.dph-secs b.bad{color:#b5442f;opacity:1}.dph-secs button[aria-pressed="true"] b.bad{color:inherit}'+
  '@media (max-width:640px){.dph-secs{display:none!important}}'+
  '.dph-g svg{width:20px;height:20px}.dph-g:hover{background:color-mix(in srgb,currentColor 7%,transparent)}'+
  '.dpg-back{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.32);display:flex;align-items:flex-end;justify-content:center}.dpg-back[hidden]{display:none!important}'+
  '.dpg{box-sizing:border-box;width:100%;max-width:640px;max-height:82vh;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--sheet,var(--paper,var(--bg,#fff)));color:var(--ink,var(--fg,inherit));border-radius:18px 18px 0 0;padding:6px 16px calc(84px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 34px rgba(0,0,0,.25);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'+
  '@media (min-width:641px){.dpg-back{align-items:stretch;justify-content:flex-end}.dpg{max-width:420px;max-height:none;height:100%;border-radius:0;padding-top:12px}}'+
  '.dpg-h{position:sticky;top:-6px;z-index:2;display:flex;align-items:center;gap:8px;background:inherit;padding:10px 0 8px;margin-bottom:4px;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent)}'+
  '.dpg-h b{flex:1;font:700 1.05rem/1.2 system-ui,sans-serif}.dpg-x{appearance:none;border:0;background:none;color:inherit;font:400 1.5rem/1 system-ui;width:40px;height:40px;cursor:pointer;border-radius:10px}'+
  '.dpg-sh{margin:14px 0 6px;font:700 .72rem/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.6}'+
  '.dpg-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:6px}.dpg-st:empty,.dpg-st:empty+.dpg-sh{display:none}'+
  '.dpg-st div{border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:10px;padding:8px 6px;text-align:center}'+
  '.dpg-st b{display:block;font:700 1.15rem/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums}.dpg-st span{font:600 .66rem/1.2 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;opacity:.62}'+
  '.dpg-body>details{margin:8px 0!important;max-width:none!important;width:auto!important;position:static!important}.dpg-body:empty{display:none}';
var GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
function gearItems(doc){var out=[];[].forEach.call(doc.querySelectorAll('details'),function(d){if(d.dataset.dpg||d.closest(GEARNOT)||d.matches(GEARNOT))return;
  if(d.closest('details:not([data-dpg])')!==d)return;      /* only outermost boxes */
  var su=d.querySelector(':scope>summary');var t=su?su.textContent.replace(/\s+/g,' ').trim():'';
  if(d.matches(GEARID)||(t&&t.length<60&&GEARRE.test(t)))out.push(d)});return out}
function secList(doc){var tl=doc.querySelector('[role=tablist][data-dp-lifted]'),out=[];if(!tl)return out;
  [].forEach.call(tl.querySelectorAll('[role=tab]'),function(b){if(b.hidden||b.style.display==='none')return;var s=secLabel(b);if(!s.l)return;
    s.on=b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-current')==='page';s.b=b;out.push(s)});return out}
function drawSecs(doc,head){var bx=doc.getElementById('dp-secs');
  if(!bx){bx=doc.createElement('div');bx.id='dp-secs';bx.className='dph-secs';bx.setAttribute('role','group');bx.setAttribute('aria-label','Sections');
    bx.addEventListener('click',function(e){var x=e.target.closest('button[data-i]');if(!x)return;var L=secList(doc),s=L[+x.dataset.i];if(s){s.b.click();setTimeout(function(){drawSecs(doc,doc.getElementById('dp-head'))},30)}})}
  if(head&&bx.previousElementSibling!==head)head.parentNode.insertBefore(bx,head.nextSibling);
  if(head&&head.classList.contains('wrap'))bx.classList.add('wrap');
  var L=secList(doc),h=L.length>1?L.map(function(s,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+s.on+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join(''):'';
  if(bx._h!==h){bx.innerHTML=h;bx._h=h}bx.hidden=!h}
function decorate(f,o){o=o||{};var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return;f._dpO=o;
  var fid=o.fid||f.dataset.id,A=o.A||ADAPT[fid]||{h:null};
  if(!doc.getElementById('dp-u-css')){var s=doc.createElement('style');s.id='dp-u-css';s.textContent=FCSS+GCSS+(A.hide?A.hide+'{display:none!important}':'')+(A.css||'');(doc.head||doc.documentElement).appendChild(s)}
  if(!o.inner)liftList(doc);
  var anchor=A.h?doc.querySelector(A.h):null,head=doc.getElementById('dp-head');
  if(!head){head=doc.createElement('div');head.id='dp-head';head.className='dp-head';
    head.innerHTML='<div class="dph-tt"><p class="dph-h" role="heading" aria-level="1"></p><p class="dph-line"></p></div>'+(PHRBTN[fid]?'<button type="button" class="dph-phr" title="My phrases (saved in the listenings)">⧉ '+PHRBTN[fid]+'</button>':'')+'<button type="button" class="dph-g" aria-haspopup="dialog" aria-label="Settings and score" title="Settings and score">'+GEAR+'</button>';
    if(PHRBTN[fid])head.querySelector('.dph-phr').addEventListener('click',function(){try{f.contentWindow.__phr.open()}catch(e){}});
    head.lastChild.addEventListener('click',function(){openGear(f,o)})}
  var par=anchor?anchor.parentNode:doc.body;
  if(par.firstElementChild!==head)par.insertBefore(head,par.firstElementChild);
  if(anchor&&anchor.classList.contains('wrap')&&!head.classList.contains('wrap'))head.classList.add('wrap');
  if(!o.inner)drawSecs(doc,head);
  var h=head.querySelector('.dph-h'),t=o.title||nameOf(fid);if(h.textContent!==t)h.textContent=t;
  var ln=head.querySelector('.dph-line');if(ln){var stx=readStats(f,A).filter(function(x){return x.v&&x.v!=='–'&&x.v!=='-'&&!/^0(\D|$)/.test(String(x.v).trim())}).slice(0,3).map(function(x){return x.v+' '+String(x.l).toLowerCase()}).join(' · ');if(ln.textContent!==stx)ln.textContent=stx}
  var back=doc.getElementById('dpg-back');
  if(!back){back=doc.createElement('div');back.id='dpg-back';back.className='dpg-back';back.hidden=true;
    back.innerHTML='<div class="dpg" role="dialog" aria-modal="true" aria-label="Settings and score"><div class="dps-tabs" role="group" aria-label="Settings"><button type="button" aria-pressed="true">This drill</button><button type="button" aria-pressed="false" data-w="app">App</button></div><div class="dpg-h"><b></b><button type="button" class="dpg-x" aria-label="Close">×</button></div><p class="dpg-sh">Your score</p><div class="dpg-st"></div><div class="dpg-body"></div></div>';
    back.addEventListener('click',function(e){if(e.target===back||e.target.closest('.dpg-x'))closeGear(doc);
      else if(e.target.closest('[data-w="app"]')){closeGear(doc);setTimeout(openApp,0)}});
    doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden){e.stopPropagation();closeGear(doc)}},true);
    doc.body.appendChild(back)}
  var body=back.querySelector('.dpg-body');
  gearItems(doc).forEach(function(d){var par=d.parentNode;d.dataset.dpg='1';body.appendChild(d);
    /* the box was a column of a grid (grammar drills on a computer): the exercise takes the whole width */
    try{if(par&&par.nodeType===1&&doc.defaultView.getComputedStyle(par).display==='grid')par.style.setProperty('grid-template-columns','minmax(0,1fr)','important')}catch(e){}});
  head.lastChild.hidden=!body.children.length&&!readStats(f,A).length}
function openGear(f,o){var doc=f.contentDocument,A=o.A||ADAPT[o.fid||f.dataset.id]||{},back=doc.getElementById('dpg-back');if(!back)return;
  back.querySelector('.dpg-h b').textContent=o.title||nameOf(o.fid||f.dataset.id);
  back.querySelector('.dpg-st').innerHTML=readStats(f,A).map(function(x){return '<div><b>'+esc(x.v)+'</b><span>'+esc(x.l)+'</span></div>'}).join('');
  [].forEach.call(back.querySelectorAll('.dpg-body>details'),function(d){if(d.matches(GEARID+',[data-dpg]')&&back.querySelectorAll('.dpg-body>details').length<3)d.open=true});
  back.hidden=false;D.body.classList.add('dpg-on');try{back.querySelector('.dpg-x').focus()}catch(e){}}
/* which drill frame owns the settings now: a page opened inside the drill (word formation, prepositions) or the drill */
function gearFrame(){var f=curFrame();if(todayOn||!f)return null;try{var d=f.contentDocument,fi=d&&d.querySelector('#dpHost iframe:not([hidden])');
  if(fi&&fi._dpO&&d.body.classList.contains('dp-alt'))f=fi}catch(e){}
  try{var g=f.contentDocument.querySelector('#dp-head .dph-g');if(!g||g.hidden)return null}catch(e){return null}return f}
var appForce=false,menuBtn=D.getElementById('menu');
function openApp(){appForce=true;try{menuBtn.click()}finally{appForce=false}}
function openDrillSet(){var f=gearFrame();if(f)openGear(f,f._dpO||{});return !!f}
window.__dpSettings={drill:openDrillSet,app:openApp,hasDrill:function(){return !!gearFrame()}};
if(menuBtn){menuBtn.title='Settings';menuBtn.setAttribute('aria-label','Settings');
  menuBtn.addEventListener('click',function(e){if(appForce||!gearFrame())return;e.stopImmediatePropagation();openDrillSet()},true);
  /* the app dialog gets the same two tabs */
  var bk=D.querySelector('#bkBack .bk'),bt=D.createElement('div');bt.className='dps-tabs';bt.setAttribute('role','group');bt.setAttribute('aria-label','Settings');
  bt.innerHTML='<button type="button" aria-pressed="false" data-w="drill"></button><button type="button" aria-pressed="true" data-w="app">App</button>';
  if(bk)bk.insertBefore(bt,bk.firstChild);
  menuBtn.addEventListener('click',function(){var f=gearFrame();bt.hidden=!f;if(f)bt.firstChild.textContent='This drill · '+nameOf(f._dpO&&f._dpO.fid||f.dataset.id)});
  bt.addEventListener('click',function(e){var b=e.target.closest('[data-w="drill"]');if(!b)return;var c=D.getElementById('bkClose');if(c)c.click();setTimeout(openDrillSet,0)})}
function closeGear(doc){D.body.classList.remove('dpg-on');var b=doc.getElementById('dpg-back');if(b)b.hidden=true;try{var m=D.getElementById('menu');if(m&&m.offsetWidth)m.focus({preventScroll:true})}catch(e){}}

/* ---------- keep every drill frame decorated and the strip in step ---------- */
function setup(f){var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return;
  if(doc._dpU)return;doc._dpU=1;var t=0;
  var run=function(){t=0;if(f===curFrame())actDom=Date.now();decorate(f);[].forEach.call(doc.querySelectorAll('#dpHost iframe[data-kind]'),hookInner);if(f===curFrame())render()};
  new MutationObserver(function(){if(!t)t=setTimeout(run,90)}).observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-selected','aria-current','hidden']});
  run();setTimeout(run,400);setTimeout(run,1500)}
/* word formation / prepositions + case open as a page inside the Russian and German drills: same header there */
function setupInner(fi){var doc=null;try{doc=fi.contentDocument}catch(e){}if(!doc||!doc.body||doc._dpU)return;doc._dpU=1;var t=0,k=fi.dataset.kind;
  var run=function(){t=0;var w=fi.contentWindow,lang=(w&&(w.WF_LANG||w.CASE_LANG))||'';decorate(fi,{inner:1,A:INNER,fid:k+'-'+lang,title:SUBN[k]||k})};
  new MutationObserver(function(){if(!t)t=setTimeout(run,90)}).observe(doc.body,{childList:true,subtree:true,characterData:true});run();setTimeout(run,500)}
function hookInner(fi){if(fi._dpH)return;fi._dpH=1;fi.addEventListener('load',function(){setupInner(fi)});try{if(fi.contentDocument&&fi.contentDocument.readyState==='complete')setupInner(fi)}catch(e){}}
function hook(f){if(f._dpH)return;f._dpH=1;f.addEventListener('load',function(){setup(f)});
  try{if(f.contentDocument&&f.contentDocument.readyState==='complete')setup(f)}catch(e){}}
[].forEach.call(stage.querySelectorAll('iframe'),hook);
new MutationObserver(function(){[].forEach.call(stage.querySelectorAll('iframe'),hook)}).observe(stage,{childList:true});
var bootSw=true;setTimeout(function(){bootSw=false},5000);['pointerdown','keydown'].forEach(function(t){addEventListener(t,function(){bootSw=false},true)});   /* a real tap is never the start-up restore */
addEventListener('drillpack:switch',function(){closeMenu();if(todayOn&&!bootSw)setToday(false);bootSw=false;lastHtml=null;render();var f=curFrame();if(f){hook(f);try{if(f.contentDocument.readyState==='complete')setup(f)}catch(e){}}});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){lastHtml=null;render()},150)});
PHONE.addEventListener&&PHONE.addEventListener('change',function(){lastHtml=null;render()});

/* ---------- Today ---------- */
var HOUSE='<svg class="hm" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 7.5 12 2l6.5 5.5"/><path d="M7.5 6.3V14h9V6.3"/><path d="M10.5 14v-4h3v4"/></svg>';
var tb=D.createElement('button');tb.type='button';tb.className='t t-today';tb.id='t-today';tb.setAttribute('aria-pressed','false');
tb.title='Today — pinned drills, reviews due and mistakes to redo · Alt+0';tb.innerHTML='<span class="ic" aria-hidden="true">'+HOUSE+'</span><span class="lb">Today</span>';
tabs.insertBefore(tb,tabs.firstChild);
var pg=D.createElement('section');pg.id='today';pg.hidden=true;pg.tabIndex=-1;pg.setAttribute('aria-label','Today');stage.appendChild(pg);
function rel(t){if(!t)return 'not yet';var m=Math.round((Date.now()-t)/60000);if(m<2)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';var d=Math.round(h/24);return d===1?'yesterday':d+' days ago'}
function sumOf(fid){var o=null;try{o=JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){}
  var f=frameOf(fid);if(f){try{var w=f.contentWindow;if(w.__mgate){o=o||{};o.m=w.__mgate.count()}if(typeof w.__dpDue==='function'){o=o||{};o.d=w.__dpDue()}}catch(e){}}
  var mn=0;try{mn=mlBy()[fid]||0}catch(e){}if(o||mn){o=o||{};o.m=mn;if(MISDUE[fid])o.d=0}return o}
window.__dpSumOf=sumOf;
function dayKey(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function appIds(){return [].slice.call(tabs.querySelectorAll('[role=tab][id^="t-"]')).map(function(b){return b.id.slice(2)})}
function allFids(){var a=appIds(),out=a.slice();a.forEach(function(id){['case'].forEach(function(k){if(lg('drillpack:shell:sum:'+k+'-'+id))out.push(k+'-'+id)})});return out}
function langs(){return [].slice.call(tabs.querySelectorAll('.t')).filter(function(b){return b!==tb&&!b.classList.contains('tm')&&!b.hidden})}
function langKey(b){return b.id.slice(2)}
/* ===== Today (Nov 2026 v2): where you left off, one Review button, what is new, time practised ===== */
var ST=window.__dpStore;
function jget(k,d){try{var v=JSON.parse(lg(k)||'null');return v==null?d:v}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function devId(){var d=null;try{d=window.localStorage.getItem('dpsync:dev')}catch(e){}if(!d){d=Math.random().toString(36).slice(2,10);try{window.localStorage.setItem('dpsync:dev',d)}catch(e){}}return d}
/* activity: input, saved progress or playing audio in the open drill */
var actIn=0,actSave={},actDom=0;
['pointerdown','keydown','touchstart'].forEach(function(ev){addEventListener(ev,function(){actIn=Date.now()},{capture:true,passive:true})});
if(ST&&ST.setItem&&!ST.__dpAct){var _set=ST.setItem;ST.__dpAct=1;ST.setItem=function(k,v){_set.apply(ST,arguments);var m=/^drillpack:([^:]+):(?!__dp_)/.exec(String(k));if(m&&!/^(shell|dp|where|mins)$/.test(m[1]))actSave[m[1]]=Date.now()}}
function playing(f){try{return [].some.call(f.contentDocument.querySelectorAll('audio,video'),function(a){return !a.paused&&!a.ended})}catch(e){return false}}
function hookInput(f){try{var d=f.contentDocument;if(!d||d._dpIn)return;d._dpIn=1;['pointerdown','keydown','touchstart'].forEach(function(ev){d.addEventListener(ev,function(){actIn=Date.now()},{capture:true,passive:true})})}catch(e){}}
function active(){if(todayOn)return false;var f=curFrame(),now=Date.now();if(!f)return false;
  if(D.visibilityState!=='visible')return playing(f);   /* listening with the screen off counts too */
  hookInput(f);
  return now-actIn<120000||now-(actSave[baseOf(f.dataset.id)]||0)<120000||playing(f)||(now-actDom<20000&&now-actIn<1800000)}
/* minutes practised, per device (synced, so every device shows the total) */
var MK='drillpack:mins:'+devId(),LMK='drillpack:lmins:'+devId();
setInterval(function(){if(!active())return;var o=jget(MK,{}),k=dayKey(new Date());o[k]=(o[k]||0)+1;var dd=jget('drillpack:shell:days',[]);if(Array.isArray(dd)&&dd.indexOf(k)<0){dd.push(k);jset('drillpack:shell:days',dd.slice(-400))}
  var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];jset(MK,o);
  /* the same minute for the language of the open drill (since 24 Dec 2026) */
  var f=curFrame(),L=f&&langOf(f.dataset.id);if(L){var q=jget(LMK,{}),t=q[k]||(q[k]={});var li=L.id==='g-by'?'by':L.id;   /* Belarusian became a group (26 Dec 2026); its minutes go on under the old name */
    t[li]=(t[li]||0)+1;ks=Object.keys(q).sort();while(ks.length>400)delete q[ks.shift()];jset(LMK,q)}},60000);
/* where you are in the open drill (synced: Continue works from any device) */
var WK='drillpack:where';
function q1(d,sel){var e=d.querySelector(sel);return e?e.textContent.replace(/\s+/g,' ').trim():''}
function tfmt(t){t=Math.floor(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function whereOf(f){var fid=f.dataset.id,w=f.contentWindow,d=f.contentDocument,h='',o={f:fid,t:Date.now()};if(!d)return null;
  try{h=w.location.hash||''}catch(e){}
  var ps=d.getElementById('psel'),opt=ps&&ps.selectedOptions&&ps.selectedOptions[0];
  if(fid==='rul'){if(!/^#l\//.test(h))return null;var tf=q1(d,'#titleFr'),m=/Leçon\s*\d+/.exec(tf);o.l=(m?m[0]+' · ':'')+q1(d,'#title');o.x=q1(d,'#tCur');o.r={h:h};return o}
  if(fid==='dehoer'){if(!opt)return null;o.l=opt.text;var au=d.querySelector('audio');if(au&&au.currentTime>5)o.x=tfmt(au.currentTime);o.r={dh:ps.value};return o}
  if(ps&&opt&&/^#p/.test(h)){o.l=opt.text;var a2=d.querySelector('audio');if(a2&&a2.currentTime>5)o.x=tfmt(a2.currentTime);o.r={h:h};return o}
  var sc=sections(f),on=sc.filter(function(x){return x.on})[0];if(on){o.l=on.l;o.r={s:on.l}}return o}
var lastW='';
setInterval(function(){if(!active())return;var f=curFrame();if(!f)return;var o=null;try{o=whereOf(f)}catch(e){}if(!o)return;
  var k=JSON.stringify([o.f,o.l,o.x,o.r]);if(k===lastW)return;lastW=k;jset(WK,o)},5000);
/* go to a saved place, or start an item */
function goTo(fid,r){openFid(fid,false);if(!r)return;
  if(r.dh){try{var k='drillpack:dehoer:dh-state',S=jget(k,{});if(S.last!==r.dh){S.last=r.dh;if(r.ex){S.ex=r.ex;S['last:'+r.ex]=r.dh}jset(k,S);if(window.__dpRefresh)window.__dpRefresh(['dehoer'])}}catch(e){}return}
  whenReady(fid,function(w){return !!w.document.body},function(w){
    if(r.h){try{if(w.location.hash!==r.h)w.location.hash=r.h}catch(e){}}
    else if(r.s){var f=frameOf(fid);if(f){var sc=sections(f),i=sc.findIndex(function(x){return x.l===r.s});if(i>=0&&curTabs[i])curTabs[i].click();setTimeout(function(){lastHtml=null;render()},60)}}})}
/* new lessons: items added to a listening course that you have not started */
var NEWSEED={rul:['dima-nova-26','locked-club-tehno-25','locked-club-24','varna-23','bratushki-22','maidan-21','video-poezd-taiga-30','video-elektrichka-29','video-staraya-kvartira-28','video-chat-podezda-27','video-babushka-pakety-26','video-ne-otkryvai-25','video-zombi-apokalipsis-24','video-matvei-larek-23','video-kotenok-luchshaya-versiya-22','video-koty-sovety-21','referendumy-donbass-20','putch-19'],dehoer:['v18','v17','v16','s21','s01'],zhpod:['065','064','063','062','061','060','059','058','057','056','055','054','053','052','051','050','049','048'],zhfog:['002','001'],zhalien:['012','011','010','009','008','007','006','005','004','003','002','001']};
function items(fid){var ix=jget('drillpack:shell:idx:'+fid,null);return ix&&ix.p&&ix.p.length?ix.p:null}
function startedItem(fid,id){var W=jget(WK,null);if(W&&W.f===fid&&W.r&&(W.r.h==='#l/'+id||W.r.h==='#p'+id||W.r.dh===id))return true;
  if(fid==='rul')return lg('drillpack:rul:ruLearn.pos.'+id)!=null||lg('drillpack:rul:ruLearn.quiz.'+id)!=null;
  if(fid==='dehoer'){var S=jget('drillpack:dehoer:dh-state',{});return !!(S.ans&&S.ans[id]&&Object.keys(S.ans[id]).length)||S.last===id}
  var P=jget('drillpack:'+fid+':dp-parts',{});return !!(P&&P[id])}
function itemGo(it){if(it.f==='rul')goTo('rul',{h:'#l/'+it.id});else if(it.f==='dehoer')goTo('dehoer',{dh:it.id,ex:it.g});else goTo(it.f,{h:'#p'+it.id})}
function renderToday(){if(todayOn)pageTick();if(EXT){window.__dpPages[EXT].render(pg);return}if(!LIB&&window.__dpLibOn){window.__dpLibOn=0;setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}if(MLV){if(!MLV.rv&&!MLV.fin)mlRender();return}if(LIB){libRender();return}var F=allFids(),data=F.map(function(f){return {f:f,o:sumOf(f)||{}}});
  var due=data.filter(function(x){return x.o.d>0||x.o.n>0}).sort(function(a,b){return (b.o.d||0)-(a.o.d||0)||(b.o.n||0)-(a.o.n||0)}),
      mby=mlBy(),mis=Object.keys(mby).map(function(f){return {f:f,o:{m:mby[f]}}}).sort(function(a,b){return b.o.m-a.o.m});
  var date=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}),h='<div class="td td7">';
  h+='<div class="td-top"><p class="td-date">'+esc(date)+'</p><h1>Today</h1><p class="td-quick"><button type="button" data-ext="prog"><span aria-hidden="true">🌃</span> Progress</button><button type="button" data-ext="find"><span aria-hidden="true">🔎</span> Find a word</button></p></div>';
  h+=contHTML();
  /* the front page has two things only: your pinned drills, and what is waiting to be reviewed */
  h+=pinHTML(data);
  if(SES)h+=sesHTML();else h+=revHTML(mis,due);
  h+='<p class="td-note"><span id="tdScan" hidden></span></p></div>';
  pg.innerHTML=h;scanNote();if(!scanning)setTimeout(scanNext,500)}
/* ---------- Continue (Dec 2026): the drill you had open last, at the place you left it (drillpack:where, so it follows the sync) ---------- */
function contW(){var W=jget(WK,null);if(!W||!W.f||!T(baseOf(W.f)))return null;return W}
function contHTML(){var W=contW();if(!W)return '';var b=baseOf(W.f),L=langOf(W.f),nm=nameOf(b),sub=[L&&L.label!==nm?L.label:'',W.l||'',W.x||''].filter(Boolean).join(' · ');
  return '<button type="button" class="td7-cont" data-cont="1"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span class="tx"><small>Continue</small><b>'+esc(nm)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</span><span class="go" aria-hidden="true">▸</span></button>'}
pg.addEventListener('click',function(e){if(!e.target.closest('[data-cont]'))return;var W=contW();if(W)goTo(W.f,W.r)});
/* ---------- focus: one tag (Grammar, Listening, ⏱ Quick …) whose drills come first in the lists and in sessions ---------- */
var FOCUS=lg('drillpack:shell:focus')||'',FOCN=['grammar','usage','words','listening','pron','writing','quick','silent'];
function fOk(f){var TG=window.__dpTags;return !FOCUS||!TG||TG.match(f,[FOCUS])}
function fFirst(a){if(!FOCUS)return a;return a.filter(function(x){return fOk(x.f)}).concat(a.filter(function(x){return !fOk(x.f)}))}
function focusHTML(){var TG=window.__dpTags;if(!TG)return '';
  return '<div class="td-focus" role="group" aria-label="Focus"><span class="tg-k">Focus</span><button type="button" class="tg-c" data-focus="" aria-pressed="'+!FOCUS+'">Off</button>'+
    FOCN.map(function(t){return '<button type="button" class="tg-c" data-focus="'+t+'" aria-pressed="'+(FOCUS===t)+'" title="'+esc(TG.HINT[t]||'')+'">'+esc(TG.label(t))+'</button>'}).join('')+'</div>'}
pg.addEventListener('click',function(e){var b=e.target.closest('[data-focus]');if(!b)return;FOCUS=b.dataset.focus;try{localStorage.setItem('drillpack:shell:focus',FOCUS)}catch(x){}renderToday()});
function fMark(f){return FOCUS&&fOk(f)?'<span class="tg-mark">'+esc(window.__dpTags.label(FOCUS))+'</span>':''}
function revHTML(mis0,due){mis0=fFirst(mis0);due=fFirst(due);var mis=mis0.filter(function(x){return misPass(x.f)}),sum=function(a,k){return a.reduce(function(s,x){return s+(+x.o[k]||0)},0)},
    totM0=sum(mis0,'m'),totM=sum(mis,'m'),totD=sum(due,'d'),totN=sum(due,'n'),filt=!!(MISF.l||(MISF.a!==''&&MISF.a!=null));
  var h='<section class="td7-rev"><h2 class="sec">To review</h2>'+focusHTML()+mlTodayHTML(),mlNow=mlStats(mlLoad()).now;
  if(!totM0&&!totD&&!totN)return h+(mlNow?'':scanList().some(function(x){return x.n===2})?'<div class="td-rev"><p class="td-look">Looking through your drills for reviews…</p></div>':'<div class="td-rev td6-ok"><p>Nothing waiting — no mistakes and nothing due ✓</p></div>')+'</section>';
  var list=function(arr,fn){var top=arr.slice(0,4),rest=arr.slice(4);return '<ul class="td-list">'+top.map(fn).join('')+'</ul>'+(rest.length?'<details class="rv-by"><summary>'+plural(rest.length,'more drill')+'</summary><ul class="td-list">'+rest.map(fn).join('')+'</ul></details>':'')};
  if(totM0)h+='<div class="td-rev td6-mis"><div class="rv-top"><div class="tx"><h2>Mistakes</h2><p>'+plural(totM,'mistake')+' to redo today in '+plural(mis.length,'drill')+(filt?' · filtered':'')+'</p></div>'+
    '<label class="ml-n" title="How many in one round"><select data-mlsel aria-label="Mistakes in one round">'+(function(){var s=mlSet().n,a=[10,20,30,50,0];if(a.indexOf(s)<0)a.unshift(s);return a.map(function(n){return '<option value="'+n+'"'+(n===s?' selected':'')+'>'+(n?n+' a round':'all')+'</option>'}).join('')})()+'</select></label>'+
    '<button type="button" class="td6-link" data-mfo="1" aria-expanded="'+!!(MISF.open||filt)+'">Filter</button><button type="button" class="td-btn" data-ses="redo"'+(totM?'':' disabled')+'>Redo '+(totM?mlRound(totM):'')+' ▸</button></div>'+
    (MISF.open||filt?misChips(mis0):'')+(totM?list(mis,function(x){return row(x.f,plural(x.o.m,'mistake'),'redo','Redo').replace(esc(nameOf(x.f)),esc(mlName(x.f)))}):'<p class="mf-none">No mistakes in this filter.</p>')+'</div>';
  if(totD||totN)h+='<div class="td-rev td7-due"><div class="rv-top"><div class="tx"><h2>'+(totD?'Due for review':'New cards waiting')+'</h2><p>'+[totD?plural(totD,'card')+' due':'',totN?totN+' new':''].filter(Boolean).join(' · ')+' in '+plural(due.length,'drill')+'</p></div>'+
    (totD?'<button type="button" class="td-btn" data-ses="due">Review ▸</button>':'')+'</div>'+list(due,function(x){return row(x.f,[x.o.d>0?x.o.d+' due':'',x.o.n>0?x.o.n+' new':''].filter(Boolean).join(' · '),'due',x.o.d>0?'Review':'Learn')})+'</div>';
  return h+'</section>'}
pg.addEventListener('click',function(e){var b=e.target.closest('[data-mfo]');if(!b)return;MISF.open=!MISF.open;if(!MISF.open){MISF.l='';MISF.a=''}jset('drillpack:shell:misf',MISF);renderToday()});
function row(fid,n,act,lab){var L=langOf(fid);
  return '<li><span class="ic" aria-hidden="true">'+iconOf(fid)+'</span><span class="nm"><b>'+esc(nameOf(fid))+fMark(fid)+'</b><small>'+(L&&L.label!==nameOf(fid)?esc(L.label)+' · ':'')+esc(n)+'</small></span>'+
    '<button type="button" class="td-btn g" data-'+act+'="'+esc(fid)+'">'+lab+'</button></li>'}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
/* ===== Today (Dec 2026 v3): mistakes first, then your pinned drills ===== */
function pinHTML(data){var a=pins(),by={};data.forEach(function(x){by[x.f]=x.o});
  var h='<section class="td6-pins"><div class="td6-h"><h2 class="sec">Pinned drills</h2>'+(a.length?'<button type="button" class="td6-link" data-pk="1">Edit pins</button>':'')+'</div>';
  if(!a.length)return h+'<button type="button" class="td6-empty" data-pk="1"><b>＋ Pin the drills you use most</b><small>They wait for you here with their reviews and mistakes, one tap away.</small></button></section>';
  return h+'<div class="td6-grid">'+a.map(function(b){var o=by[b]||{},L=langOf(b),nm=nameOf(b),bd='';
    if(o.m>0)bd+='<span class="bd m">'+plural(o.m,'mistake')+'</span>';if(o.d>0)bd+='<span class="bd d">'+o.d+' due</span>';
    return '<div class="td6-pin" data-pid="'+esc(b)+'"><button type="button" class="pmain" data-open="'+esc(b)+'"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span class="nm"><b>'+esc(nm)+'</b>'+
      (L&&L.label!==nm?'<small>'+esc(L.label)+'</small>':'')+(bd?'<span class="bds">'+bd+'</span>':'')+'</span></button>'+
      '<button type="button" class="punpin" data-unpin="'+esc(b)+'" title="Unpin" aria-label="Unpin '+esc(nm)+'">★</button></div>'}).join('')+
    '<button type="button" class="td6-add" data-pk="1"><span aria-hidden="true">＋</span> Pin a drill</button></div>'+(a.length>1?'<p class="td6-hint">Drag a card to change the order (on a phone: hold it, then drag).</p>':'')+'</section>'}
/* choose drills to pin: every drill, grouped by language, a star on each */
var pk=null;
function pickGroups(){var out=[],gi={};appIds().forEach(function(id){var t=T(id);if(!t||t===tb)return;
  if(t.hidden&&!GROUPS.some(function(g){return g.ms.some(function(m){return m[0]===id})}))return;var L=langOf(id),k=L?L.label:id;
  if(!(k in gi)){gi[k]=out.length;out.push({l:k,ids:[]})}out[gi[k]].ids.push(id)});return out}
function pickPaint(){if(!pk)return;var a=pins(),G=pickGroups(),q=(pk._q||'').toLowerCase(),list=pk.querySelector('.pk6-list');
  pk.querySelector('.pk6-n').textContent=a.length+' of '+MAXPIN+' pinned';
  var ord=(!q&&a.length>1)?'<h3>Order on Today</h3><ol class="pk6-ord">'+a.map(function(id,i){return '<li><span class="ic" aria-hidden="true">'+iconOf(id)+'</span><span class="nm">'+esc(nameOf(id))+'</span><button type="button" data-mv="'+esc(id)+'|-1"'+(i?'':' disabled')+' aria-label="Move up">↑</button><button type="button" data-mv="'+esc(id)+'|1"'+(i<a.length-1?'':' disabled')+' aria-label="Move down">↓</button></li>'}).join('')+'</ol>':'';
  list.innerHTML=ord+(G.map(function(g){var ids=g.ids.filter(function(id){return !q||(nameOf(id)+' '+g.l+' '+id).toLowerCase().indexOf(q)>=0});if(!ids.length)return '';
    var lastA=-1;ids.sort(function(x,y){return actOf(x)-actOf(y)});
    return '<h3>'+esc(g.l)+'</h3><ul>'+ids.map(function(id){var on=a.indexOf(id)>=0,nm=nameOf(id),ac=actOf(id),hd='';if(g.ids.length>3&&ac!==lastA){lastA=ac;hd='<li class="pk6-act">'+ACTN[ac]+'</li>'}
      return hd+'<li><button type="button" class="pk6-row" data-tg="'+esc(id)+'" aria-pressed="'+on+'"><span class="ic" aria-hidden="true">'+iconOf(id)+'</span><span class="nm">'+esc(nm)+'</span><span class="st" aria-hidden="true">'+(on?'★':'☆')+'</span></button></li>'}).join('')+'</ul>'}).join('')||'<p class="pk6-none">No drill matches.</p>')}
function pickOpen(){if(!pk){pk=D.createElement('div');pk.className='pk6-back';pk.hidden=true;
    pk.innerHTML='<div class="pk6" role="dialog" aria-modal="true" aria-labelledby="pk6t"><div class="pk6-top"><div><h2 id="pk6t">Pin drills</h2><small class="pk6-n"></small></div><button type="button" class="td-btn" data-pkx="1">Done</button></div>'+
      '<input type="search" class="pk6-q" placeholder="Find a drill…" aria-label="Find a drill"><div class="pk6-list"></div></div>';
    D.body.appendChild(pk);
    pk.addEventListener('click',function(e){if(e.target===pk||e.target.closest('[data-pkx]')){pickClose();return}var mv=e.target.closest('[data-mv]');if(mv){var p=mv.dataset.mv.split('|');movePin(p[0],+p[1]);return}var b=e.target.closest('[data-tg]');if(b){togglePin(b.dataset.tg);pickPaint();if(todayOn)renderToday()}});
    pk.querySelector('.pk6-q').addEventListener('input',function(e){pk._q=e.target.value;pickPaint()});
    pk.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();pickClose()}})}
  pk._q='';pk.querySelector('.pk6-q').value='';pickPaint();pk.hidden=false;D.body.classList.add('pk6-on');pk.querySelector('.pk6-list').scrollTop=0;
  setTimeout(function(){try{(matchMedia('(max-width:640px)').matches?pk.querySelector('[data-pkx]'):pk.querySelector('.pk6-q')).focus()}catch(e){}},30)}
function pickClose(){if(!pk||pk.hidden)return;pk.hidden=true;D.body.classList.remove('pk6-on');var b=pg.querySelector('[data-pk]');if(b)try{b.focus({preventScroll:true})}catch(e){}}
window.__dpPickPins=pickOpen;
pg.addEventListener('click',function(e){var p=e.target.closest('[data-pk]');if(p){pickOpen();return}
  var u=e.target.closest('[data-unpin]');if(u){e.stopPropagation();togglePin(u.dataset.unpin);renderToday()}});
/* ===== v6 (Dec 2026): mistake filters, Listen library, pin order ===== */
var ACTN=['Learn','Words','Listen','Write'];
function actOf(fid){if(/^case-/.test(fid))return 0;var b=baseOf(fid),L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0];return m&&m[3]!=null?m[3]:0}
var MISF=jget('drillpack:shell:misf',{l:'',a:''})||{l:'',a:''};
function misPass(f){var L=langOf(f);if(MISF.l&&(!L||L.id!==MISF.l))return false;if(MISF.a!==''&&MISF.a!=null&&String(actOf(f))!==String(MISF.a))return false;return true}
function misChips(all){var ls=[],li={},as={};all.forEach(function(x){var L=langOf(x.f);if(L&&!(L.id in li)){li[L.id]=1;ls.push(L)}as[actOf(x.f)]=1});
  if(ls.length<2&&Object.keys(as).length<2)return '';
  var h='<div class="mf" role="group" aria-label="Filter mistakes">';
  if(ls.length>1)h+='<button type="button" data-mfl="" aria-pressed="'+(!MISF.l)+'">All languages</button>'+ls.map(function(L){return '<button type="button" data-mfl="'+esc(L.id)+'" aria-pressed="'+(MISF.l===L.id)+'">'+esc(L.label)+'</button>'}).join('');
  var ak=Object.keys(as).sort();if(ak.length>1)h+='<span class="mf-sep" aria-hidden="true"></span><button type="button" data-mfa="" aria-pressed="'+(MISF.a===''||MISF.a==null)+'">All types</button>'+ak.map(function(a){return '<button type="button" data-mfa="'+a+'" aria-pressed="'+(String(MISF.a)===a)+'">'+ACTN[+a]+'</button>'}).join('');
  return h+'</div>'}
pg.addEventListener('click',function(e){var l=e.target.closest('[data-mfl]'),a=e.target.closest('[data-mfa]');if(!l&&!a)return;
  if(l)MISF.l=l.dataset.mfl;if(a)MISF.a=a.dataset.mfa;jset('drillpack:shell:misf',MISF);renderToday()});

/* ---------- pins: drag to reorder (mouse: drag; touch: hold, then drag) ---------- */
(function(){var drag=null,hold=0,sx=0,sy=0,moved=false,justDragged=0;
  function cards(){return [].slice.call(pg.querySelectorAll('.td6-pin'))}
  function start(c){drag={el:c};c.classList.add('dragging');pg.classList.add('pin-dragging');if(navigator.vibrate)try{navigator.vibrate(10)}catch(e){}}
  function over(x,y){var C=cards();for(var i=0;i<C.length;i++){var r=C[i].getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return C[i]}return null}
  function end(save){clearTimeout(hold);hold=0;if(!drag)return;var el=drag.el;el.classList.remove('dragging');pg.classList.remove('pin-dragging');drag=null;justDragged=Date.now();
    if(save){var order=cards().map(function(c){return c.dataset.pid});try{localStorage.setItem('drillpack:shell:pins',JSON.stringify(order))}catch(x){}paintPins();sesToast('Pin order saved')}}
  pg.addEventListener('pointerdown',function(e){var c=e.target.closest('.td6-pin');if(!c||e.target.closest('.punpin')||e.button>0)return;sx=e.clientX;sy=e.clientY;moved=false;
    if(e.pointerType==='mouse')drag=null;else hold=setTimeout(function(){start(c)},380);
    pg._pc=c});
  pg.addEventListener('pointermove',function(e){if(!pg._pc)return;var dx=e.clientX-sx,dy=e.clientY-sy;
    if(!drag){if(e.pointerType==='mouse'&&Math.abs(dx)+Math.abs(dy)>6&&e.buttons===1)start(pg._pc);else{if(Math.abs(dx)+Math.abs(dy)>8){clearTimeout(hold);hold=0}return}}
    moved=true;var t=over(e.clientX,e.clientY);if(t&&t!==drag.el){var C=cards();if(C.indexOf(t)>C.indexOf(drag.el))t.after(drag.el);else t.before(drag.el)}});
  pg.addEventListener('touchmove',function(e){if(drag)e.preventDefault()},{passive:false});
  addEventListener('pointerup',function(){if(pg._pc){pg._pc=null;end(moved)}});
  addEventListener('pointercancel',function(){if(pg._pc){pg._pc=null;end(false)}});
  pg.addEventListener('click',function(e){if(Date.now()-justDragged<350&&e.target.closest('.td6-pin')){e.stopPropagation();e.preventDefault()}},true);
  pg.addEventListener('contextmenu',function(e){if(e.target.closest('.td6-pin')&&(hold||drag))e.preventDefault()})})();
function movePin(id,d){var a=pins(),i=a.indexOf(id),j=i+d;if(i<0||j<0||j>=a.length)return;a.splice(j,0,a.splice(i,1)[0]);setPins(a);if(todayOn)renderToday();pickPaint()}

/* ---------- Listening library (Dec 2026 v2): category tabs + your pinned recordings; a tab opens its recordings in a drawer ---------- */
var LIB=null,LIBX=null,LIBSRC={zhl:1,zhl2:1,zhmy:1,zhpod:1,zhfog:1,zhalien:1,dehoer:1,rul:1};
window.__dpLibSrc=LIBSRC;
function libLoad(cb){if(LIBX){cb();return}fetch('listen-index.json').then(function(r){return r.json()}).then(function(d){LIBX=(d.items||[]).filter(function(x){return T(x.f)});cb()}).catch(function(){LIBX=[];cb()})}
function fmtD(s){s=Math.round(s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'):m+':'+String(x).padStart(2,'0')}
function fmtH(s){var h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?h+' h '+m+' min':m+' min'}
function libState(){var mk=jget('drillpack:shell:libdone',{})||{},PS={};
  return function(it){var k=it.f+'|'+it.p;if(mk[k])return {s:2,t:mk[k]};
    if(it.f==='rul'){var p=parseFloat(lg('drillpack:rul:ruLearn.pos.'+it.p));if(!(p>3))return {s:0};return {s:it.d&&p>=it.d*0.85?2:1,t:0,pos:p}}
    if(!PS[it.f])PS[it.f]=jget('drillpack:'+it.f+':dp-parts',{})||{};var r=PS[it.f][it.p];return r?{s:r.s===2?2:(r.s||r.c?1:0),t:r.t||0}:{s:0}}}
/* the category tabs: level for 播客, the coursebooks and audiobooks by name, the exam or series for Hören, audio / video for Аудирование */
var CATORD=['HSK 1–3','HSK 3','HSK 4','HSK 5+','HSK 样卷 · Sample papers','Native · intermediate','Native · hard','听力 1 · coursebook','听力 2 · coursebook','Audiobooks','Your story'];
var CATNOTE={'HSK 1–3':'播客 · slow scripted dialogues','HSK 3':'播客 · short recordings, slow','HSK 4':'播客 · dramas, announcements, talks','HSK 5+':'播客 · longer and more formal','HSK 样卷 · Sample papers':'播客 · listening tests of the official sample papers','Native · intermediate':'播客 · real podcasts, natural speed','Native · hard':'播客 · fast, news, interviews',
  '听力 1 · coursebook':'136 parts in 14 lessons','听力 2 · coursebook':'174 parts in 12 lessons','Audiobooks':'神秘的电话 · 外星人在上海','Your story':'雾中的第十三封信 · read by you'};
function libCat(it){if(it.f==='zhpod')return it.lv||'播客';if(it.f==='zhl')return '听力 1 · coursebook';if(it.f==='zhl2')return '听力 2 · coursebook';if(it.f==='zhmy'||it.f==='zhalien')return 'Audiobooks';if(it.f==='zhfog')return 'Your story';
  if(it.f==='dehoer')return it.lv||'Hören';if(it.f==='rul')return it.g==='Video'?'Videos':'Audio lessons';return nameOf(it.f)}
function libSub(it){if(it.f==='zhl'||it.f==='zhl2'||it.f==='dehoer')return it.g||'';if(it.f==='zhmy'||it.f==='zhalien')return nameOf(it.f);return ''}
function libGroups(){var out=[],by={};LIBX.forEach(function(it){var L=langOf(it.f);if(!L)return;if(!by[L.id]){by[L.id]={id:L.id,label:L.label,btn:L.btn,items:[]};out.push(by[L.id])}by[L.id].items.push(it)});return {list:out,by:by}}
var LPK='drillpack:shell:libpins';
function libPins(){var a=jget(LPK,[]);return Array.isArray(a)?a:[]}
function libPinToggle(k){var a=libPins(),i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.unshift(k);jset(LPK,a);return i<0}
/* playlists of pinned recordings: [{id, n:name, k:[recording keys]}] */
var LPL='drillpack:shell:libplists',PLAY=null,plBar=null;
function plAll(){var a=jget(LPL,[]);return Array.isArray(a)?a.filter(function(x){return x&&x.id&&Array.isArray(x.k)}):[]}
function plSave(a){jset(LPL,a)}
function plGet(id){return plAll().filter(function(x){return x.id===id})[0]||null}
function plEdit(id,fn){var a=plAll(),x=a.filter(function(y){return y.id===id})[0];if(!x)return null;fn(x,a);plSave(a);return x}
function plByK(){var m={};(LIBX||[]).forEach(function(it){m[it.f+'|'+it.p]=it});return m}
function plItems(x){var m=plByK();return x.k.map(function(k){return m[k]}).filter(Boolean)}
function plName(x){return x.n||'Playlist'}
function plMeta(x){var it=plItems(x);return it.length+(it.length===1?' recording':' recordings')+' · '+fmtH(it.reduce(function(a,b){return a+(b.d||0)},0))}
/* play: open the recording, press its Play, and go on to the next one when it has been listened to the end */
function plStart(id,i){var x=plGet(id);if(!x)return;var it=plItems(x);if(!it.length){sesToast('This playlist is empty');return}
  i=Math.max(0,Math.min(i||0,it.length-1));PLAY={id:id,i:i,ks:it.map(function(r){return r.f+'|'+r.p})};plPlayCur()}
function plPlayCur(){if(!PLAY)return;var m=plByK(),k=PLAY.ks[PLAY.i],it=m[k];if(!it){plStop();return}
  if(ldr&&!ldr.hidden)libDrawerClose(true);PLAY.min=Infinity;PLAY.cur=k;plPaint();libOpen(it.f,it.p);var b=baseOf(it.f),my=k;
  whenReady(b,function(w){return w.document.getElementById('au')},function(w){
    if(!w.__dpPlHook){w.__dpPlHook=1;var d=w.document;
      d.addEventListener('play',function(e){if(PLAY&&e.target&&e.target.id==='au')PLAY.min=Math.min(PLAY.min,e.target.currentTime||0)},true);
      d.addEventListener('ended',function(e){if(!PLAY||!e.target||e.target.id!=='au')return;var du=e.target.duration||0;
        if(PLAY.min<=Math.max(3,du*0.5))setTimeout(plNext,1200)},true)}
    setTimeout(function(){if(!PLAY||PLAY.cur!==my)return;try{var a=w.document.getElementById('au'),pm=w.document.getElementById('pm');
      if(a&&a.paused){if(pm)pm.click();else{var r=a.play();if(r&&r.catch)r.catch(function(){})}}}catch(e){}},700)})}
function plNext(){if(!PLAY)return;if(PLAY.i+1>=PLAY.ks.length){var x=plGet(PLAY.id);sesToast('Playlist finished'+(x?' · '+plName(x):''));plStop();return}PLAY.i++;plPlayCur()}
function plPrev(){if(!PLAY)return;if(PLAY.i>0)PLAY.i--;plPlayCur()}
function plStop(){PLAY=null;plPaint()}
function plPaint(){if(!PLAY){if(plBar){plBar.hidden=true;D.body.classList.remove('pl-on')}return}
  if(!plBar){plBar=D.createElement('div');plBar.className='plbar';plBar.setAttribute('role','region');plBar.setAttribute('aria-label','Playlist');var st=D.getElementById('stage');if(st&&st.parentNode)st.parentNode.insertBefore(plBar,st.nextSibling);else D.body.appendChild(plBar);
    plBar.addEventListener('click',function(e){var b=e.target.closest('[data-plb]');if(!b)return;var a=b.dataset.plb;if(a==='prev')plPrev();else if(a==='next')plNext();else if(a==='stop')plStop();else if(a==='list'&&PLAY)plOpenView(PLAY.id)})}
  var x=plGet(PLAY.id),it=plByK()[PLAY.ks[PLAY.i]];
  plBar.innerHTML='<button type="button" class="plb-i" data-plb="list" title="Show the playlist"><span class="plb-n">♫ '+esc(x?plName(x):'Playlist')+' · '+(PLAY.i+1)+' / '+PLAY.ks.length+'</span><b>'+esc(it?(it.t||it.e):'')+'</b></button>'+
    '<button type="button" data-plb="prev" aria-label="Previous recording"'+(PLAY.i?'':' disabled')+'>⏮</button><button type="button" data-plb="next" aria-label="Next recording">⏭</button><button type="button" data-plb="stop" aria-label="Stop the playlist">✕</button>';
  plBar.hidden=false;D.body.classList.add('pl-on')}
window.__dpPlay=function(){return PLAY};
function libOpenLang(lang){var last=jget('drillpack:shell:liblang',null);LIB={lang:lang||last||'g-zh',cat:null,q:'',st:''};MLV=null;EXT=null;setToday(true)}
window.__dpLib=libOpenLang;
function flagOf(L){return L&&L.btn&&L.btn.querySelector('.ic')?L.btn.querySelector('.ic').innerHTML:''}
function libRender(){if(!window.__dpLibOn){window.__dpLibOn=1;setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}
  if(!LIBX){pg.innerHTML='<div class="td lib"><p class="td-date">Listening library</p><h1>Loading…</h1></div>';libLoad(function(){if(LIB&&todayOn)renderToday()});return}
  var G=libGroups();if(!G.list.length){pg.innerHTML='<div class="td lib"><h1>Listen</h1><p>No recordings found.</p></div>';return}
  if(!G.by[LIB.lang])LIB.lang=G.list[0].id;jset('drillpack:shell:liblang',LIB.lang);
  var g=G.by[LIB.lang],st=libState();g.items.forEach(function(it){var o=st(it);it._s=o.s;it._t=o.t||0;it._c=libCat(it)});
  var cats=[],ci={};g.items.forEach(function(it){if(!(it._c in ci)){ci[it._c]={n:it._c,items:[]};cats.push(ci[it._c])}ci[it._c].items.push(it)});
  cats.sort(function(a,b){var A=CATORD.indexOf(a.n),B=CATORD.indexOf(b.n);return (A<0?99:A)-(B<0?99:B)});
  var h='<div class="td lib lib2"><div class="td-top"><div><p class="td-date">Listening library</p><h1>Listen</h1></div></div>'+(window.__dpSave?window.__dpSave.sum():'');
  if(G.list.length>1)h+='<div class="lib-langs" role="tablist" aria-label="Language">'+G.list.map(function(x){return '<button type="button" role="tab" data-lib-lang="'+esc(x.id)+'" aria-selected="'+(x.id===g.id)+'"><span class="ic" aria-hidden="true">'+flagOf(x)+'</span>'+esc(x.label)+'</button>'}).join('')+'</div>';
  /* 1. the category tabs */
  h+='<h2 class="sec">Categories</h2><div class="lib-cats">'+cats.map(function(c){var done=c.items.filter(function(it){return it._s===2}).length,tot=c.items.reduce(function(a,it){return a+it.d},0),pc=Math.round(done*100/c.items.length);
    return '<button type="button" class="lib-cat" data-cat="'+esc(c.n)+'"><b>'+esc(c.n)+'</b><small>'+(CATNOTE[c.n]?esc(CATNOTE[c.n])+' · ':'')+c.items.length+' · '+fmtH(tot)+'</small><span class="lib-pc" aria-label="'+done+' of '+c.items.length+' done"><i style="width:'+pc+'%"></i></span><span class="lib-cn">'+(done?done+' / '+c.items.length+' done':'not started')+'</span></button>'}).join('')+'</div>';
  /* 2. your playlists */
  var PLs=plAll();h+='<h2 class="sec">Playlists'+(PLs.length?' <small>'+PLs.length+'</small>':'')+'</h2><div class="pl-grid">'+PLs.map(function(x){var n=plItems(x).length;
    return '<div class="pl-card'+(PLAY&&PLAY.id===x.id?' on':'')+'"><button type="button" class="pl-open" data-pl="'+esc(x.id)+'"><b>'+esc(plName(x))+'</b><small>'+esc(plMeta(x))+'</small></button><button type="button" class="pl-play" data-plplay="'+esc(x.id)+'" aria-label="Play '+esc(plName(x))+'"'+(n?'':' disabled')+'>▶</button></div>'}).join('')+
    '<button type="button" class="pl-new" data-plnew="1">＋ New playlist</button></div>';
  /* 3. your pinned recordings */
  var P=libPins(),byK={};LIBX.forEach(function(it){byK[it.f+'|'+it.p]=it});var mine=P.map(function(k){return byK[k]}).filter(function(it){return it&&langOf(it.f)&&langOf(it.f).id===g.id});
  h+='<h2 class="sec">Pinned recordings</h2>';
  h+=mine.length?'<ul class="lib-list lib-pinned">'+mine.map(function(it){if(it._c==null){var o=st(it);it._s=o.s;it._c=libCat(it)}return libRow(it,true,true)}).join('')+'</ul>':
    '<p class="lib-empty">Open a category and tap ☆ next to a recording to keep it here.</p>';
  h+='</div>';pg.innerHTML=h;pg._libcats=ci;if(LIB.cat&&ci[LIB.cat]&&(!ldr||ldr.hidden))libDrawer(LIB.cat)}
/* official HSK levels (listen-index.json "h", from tools/hsk3/grade.py): how much of a Chinese recording is within your level */
function hkLv(){var l=+jget('drillpack:shell:hsklv',2);return l>=1&&l<=6?l:2}
function hkTxt(it){if(!it.h)return '';var l=hkLv(),p=it.h[l-1],ab=100-p;
  return ' · <span class="hk hk'+(ab<=12?0:ab<=22?1:2)+'" title="'+p+' % of the words are within HSK '+(l>1?'1–'+l:'1')+' (official list)">'+ab+' % above HSK '+l+'</span>'}
function libRow(it,showCat,canAdd){var pinned=libPins().indexOf(it.f+'|'+it.p)>=0,S=['○','◐','✓'][it._s]||'○';
  return '<li class="s'+it._s+'"><button type="button" class="lib-row" data-lp="'+esc(it.f+'|'+it.p)+'"><span class="st" aria-label="'+['New','Started','Done'][it._s]+'">'+S+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b>'+(it.e&&it.t?'<small>'+esc(it.e)+'</small>':'')+
    '<small class="mt">'+esc(it.p)+(showCat?' · '+esc(it._c):'')+hkTxt(it)+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button>'+
    (canAdd?'<button type="button" class="lib-add" data-pladd="'+esc(it.f+'|'+it.p)+'" title="Add to a playlist" aria-label="Add '+esc(it.t||it.e)+' to a playlist">＋</button>':'')+
    (window.__dpSave?window.__dpSave.row(it.f+'|'+it.p):'')+
    '<button type="button" class="lib-pin" data-lpin="'+esc(it.f+'|'+it.p)+'" aria-pressed="'+pinned+'" title="'+(pinned?'Unpin':'Pin')+'" aria-label="'+(pinned?'Unpin ':'Pin ')+esc(it.t||it.e)+'">'+(pinned?'★':'☆')+'</button></li>'}
/* the drawer: one category's recordings */
var ldr=null;
function ldrMake(){if(ldr)return;ldr=D.createElement('div');ldr.className='ldr-back';ldr.hidden=true;D.body.appendChild(ldr);
    ldr.addEventListener('click',function(e){if(e.target===ldr||e.target.closest('[data-ldx]')){libDrawerClose();return}
      if(plClick(e))return;
      var s=e.target.closest('[data-lst]');if(s){LIB.st=s.dataset.lst;libDrawerList();ldr.querySelectorAll('[data-lst]').forEach(function(b){b.setAttribute('aria-pressed',String(b===s))});return}
      var hk=e.target.closest('[data-lhk]');if(hk){jset('drillpack:shell:hsklv',+hk.dataset.lhk);ldr.querySelectorAll('[data-lhk]').forEach(function(b){b.setAttribute('aria-pressed',String(b===hk))});libDrawerList();ldr._dirty=1;return}
      var hs=e.target.closest('[data-lhks]');if(hs){LIB.hs=!LIB.hs;hs.setAttribute('aria-pressed',String(!!LIB.hs));libDrawerList();return}
      var pn=e.target.closest('[data-lpin]');if(pn){var on=libPinToggle(pn.dataset.lpin);pn.setAttribute('aria-pressed',String(on));pn.textContent=on?'★':'☆';pn.title=on?'Unpin':'Pin';sesToast(on?'Pinned':'Unpinned');ldr._dirty=1;return}
      var r=e.target.closest('[data-lp]');if(r){var a=r.dataset.lp.split('|');libDrawerClose(true);libOpen(a[0],a.slice(1).join('|'))}});
    ldr.addEventListener('input',function(e){if(e.target.closest('.ldr-q')){LIB.q=e.target.value;libDrawerList()}});
    ldr.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();libDrawerClose();return}
      if(e.key==='Enter'&&e.target.closest('.pl-name')){e.preventDefault();var b=ldr.querySelector('[data-plmk],[data-plrnok]');if(b)b.click()}})}
function ldrShow(html){ldrMake();ldr.innerHTML='<div class="ldr" role="dialog" aria-modal="true">'+html+'</div>';ldr.hidden=false;D.body.classList.add('ldr-on');
  setTimeout(function(){try{var f=ldr.querySelector('.pl-name')||ldr.querySelector('.ldr-x');f.focus({preventScroll:true})}catch(e){}},30)}
function ldrTop(t,sub){return '<div class="ldr-grip" aria-hidden="true"></div><div class="ldr-top"><div><h2>'+esc(t)+'</h2>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div><button type="button" class="ldr-x" data-ldx="1" aria-label="Close">✕</button></div>'}
function libDrawer(cat){var c=pg._libcats&&pg._libcats[cat];if(!c)return;LIB.cat=cat;ldrMake();ldr._mode='cat';
  var done=c.items.filter(function(it){return it._s===2}).length;LIB.q='';
  ldr.innerHTML='<div class="ldr" role="dialog" aria-modal="true" aria-label="'+esc(cat)+'"><div class="ldr-grip" aria-hidden="true"></div><div class="ldr-top"><div><h2>'+esc(cat)+'</h2><small>'+c.items.length+' recordings · '+fmtH(c.items.reduce(function(a,it){return a+it.d},0))+' · '+done+' done</small></div><button type="button" class="ldr-x" data-ldx="1" aria-label="Close">✕</button></div>'+
    '<div class="ldr-f">'+(c.items.length>12?'<input type="search" class="ldr-q lib-q" placeholder="Find a title…" aria-label="Find a title">':'')+'<div class="lib-st" role="group" aria-label="Status">'+[['','All'],['0','New'],['1','Started'],['2','Done']].map(function(x){return '<button type="button" data-lst="'+x[0]+'" aria-pressed="'+((LIB.st||'')===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'+(c.items.some(function(it){return it.h})?'<div class="lib-st lib-hk" role="group" aria-label="My HSK level"><span class="lib-hkl">My level · HSK</span>'+[1,2,3,4,5,6].map(function(l){return '<button type="button" data-lhk="'+l+'" aria-pressed="'+(hkLv()===l)+'">'+l+'</button>'}).join('')+'<button type="button" class="lib-hks" data-lhks="1" aria-pressed="'+!!LIB.hs+'" title="Sort by the share of words above your level">Easiest first</button></div>':'')+(window.__dpSave?window.__dpSave.cat(LIB.lang+'|'+cat,c.items.map(function(it){return it.f+'|'+it.p})):'')+'</div><div class="ldr-list"></div></div>';
  ldr._c=c;ldr._mode='cat';ldr.hidden=false;D.body.classList.add('ldr-on');libDrawerList();ldr.querySelector('.ldr-list').scrollTop=0;
  setTimeout(function(){try{ldr.querySelector('.ldr-x').focus({preventScroll:true})}catch(e){}},30)}
function libDrawerList(){var c=ldr._c,q=(LIB.q||'').toLowerCase().trim(),out=ldr.querySelector('.ldr-list');
  var it=c.items.filter(function(x){if(LIB.st&&String(x._s)!==LIB.st)return false;if(q&&(x.t+' '+x.e+' '+x.g+' '+x.p).toLowerCase().indexOf(q)<0)return false;return true});
  if(!it.length){out.innerHTML='<p class="lib-none">Nothing matches.</p>';return}
  if(LIB.hs){var hl=hkLv()-1;it=it.slice().sort(function(a,b){return (b.h?b.h[hl]:-1)-(a.h?a.h[hl]:-1)})}
  var G=[],gi={};it.forEach(function(x){var s=libSub(x);if(!(s in gi)){gi[s]=G.length;G.push({s:s,l:[]})}G[gi[s]].l.push(x)});
  out.innerHTML=G.map(function(g){return (g.s?'<h3>'+esc(g.s)+' <small>'+g.l.length+'</small></h3>':'')+'<ul class="lib-list">'+g.l.map(function(x){return libRow(x,false)}).join('')+'</ul>'}).join('')}
function libDrawerClose(keep){if(!ldr||ldr.hidden)return;ldr.hidden=true;D.body.classList.remove('ldr-on');if(!keep){LIB.cat=null;if(ldr._dirty&&todayOn&&LIB)renderToday()}ldr._dirty=0;ldr._mode=null}
/* the playlist sheets: one playlist · add a recording to playlists · new / rename · add recordings to a playlist */
function plRowHTML(it,i,n){return '<li><button type="button" class="lib-row" data-plgo="'+i+'"><span class="st pl-no">'+(i+1)+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b><small class="mt">'+esc(it.p)+' · '+esc(libCat(it))+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button>'+
  '<span class="pl-ed"><button type="button" data-plmv="-1" data-i="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button type="button" data-plmv="1" data-i="'+i+'" aria-label="Move down"'+(i<n-1?'':' disabled')+'>↓</button><button type="button" data-plrm="'+i+'" aria-label="Remove from the playlist">✕</button></span></li>'}
function plOpenView(id){var x=plGet(id);if(!x){libDrawerClose();return}var it=plItems(x);
  if(it.length!==x.k.length)plEdit(id,function(y){var m=plByK();y.k=y.k.filter(function(k){return m[k]})});
  ldrShow(ldrTop(plName(x),plMeta(x))+'<div class="ldr-f pl-act"><button type="button" class="pl-go" data-plgo="0"'+(it.length?'':' disabled')+'>▶ Play</button><button type="button" data-plshuf="1"'+(it.length>1?'':' disabled')+'>⇄ Shuffle</button><button type="button" data-pladdto="1">＋ Add recordings</button><button type="button" data-plren="1">Rename</button><button type="button" class="pl-del" data-pldel="1">Delete</button></div>'+
    '<div class="ldr-list">'+(it.length?'<ul class="lib-list pl-list">'+it.map(function(r,i){return plRowHTML(r,i,it.length)}).join('')+'</ul>':'<p class="lib-empty">No recordings yet. Tap “＋ Add recordings”, or ＋ next to a pinned recording.</p>')+'</div>');
  ldr._mode='pl';ldr._pl=id;ldr.querySelector('.ldr').setAttribute('aria-label',plName(x))}
function plNameSheet(title,val,btn,attr,sub){ldrShow(ldrTop(title,sub)+'<div class="ldr-f pl-nm"><input type="text" class="pl-name lib-q" maxlength="60" placeholder="Playlist name" aria-label="Playlist name" value="'+esc(val||'')+'"><button type="button" class="pl-go" '+attr+'>'+btn+'</button></div>')}
function plNew(addK){ldr&&(ldr._addK=null);plNameSheet('New playlist','','Create','data-plmk="1"',addK?'The recording will be added to it':'');ldr._mode='plnew';ldr._addK=addK||null}
function plAddSheet(k){var it=plByK()[k],P=plAll();
  ldrShow(ldrTop('Add to a playlist',it?(it.t||it.e):'')+'<div class="ldr-list">'+(P.length?'<ul class="lib-list pl-pick">'+P.map(function(x){var on=x.k.indexOf(k)>=0;
    return '<li><button type="button" class="lib-row" data-plt="'+esc(x.id)+'" aria-pressed="'+on+'"><span class="st">'+(on?'✓':'＋')+'</span><span class="nm"><b>'+esc(plName(x))+'</b><small class="mt">'+esc(plMeta(x))+'</small></span></button></li>'}).join('')+'</ul>':'')+
    '<button type="button" class="pl-new" data-plnew="1">＋ New playlist</button></div>');ldr._mode='pladd';ldr._addK=k;ldr.querySelector('.ldr').setAttribute('aria-label','Add to a playlist')}
function plAddTo(id){var x=plGet(id);if(!x)return;var m=plByK(),P=libPins().map(function(k){return m[k]}).filter(Boolean);
  ldrShow(ldrTop('Add to '+plName(x),'Your pinned recordings')+'<div class="ldr-list">'+(P.length?'<ul class="lib-list pl-pick">'+P.map(function(it){var k=it.f+'|'+it.p,on=x.k.indexOf(k)>=0;
    return '<li><button type="button" class="lib-row" data-plt2="'+esc(k)+'" aria-pressed="'+on+'"><span class="st">'+(on?'✓':'＋')+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b><small class="mt">'+esc(it.p)+' · '+esc(libCat(it))+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button></li>'}).join('')+'</ul>':'<p class="lib-empty">Pin recordings first: open a category and tap ☆.</p>')+
    '<div class="pl-done"><button type="button" class="pl-go" data-plback="1">Done</button></div></div>');ldr._mode='pladdto';ldr._pl=id}
function plClick(e){var t=e.target,b;if(!ldr||!ldr._mode||ldr._mode==='cat')return false;var id=ldr._pl;
  if((b=t.closest('[data-plmk]'))){var v=(ldr.querySelector('.pl-name').value||'').trim()||'Playlist '+(plAll().length+1),nx={id:'pl'+Date.now().toString(36),n:v,k:ldr._addK?[ldr._addK]:[]},a=plAll();a.push(nx);plSave(a);ldr._dirty=1;
    sesToast(ldr._addK?'Added to '+v:'Playlist created');if(ldr._addK)libDrawerClose();else plOpenView(nx.id);return true}
  if(t.closest('[data-plnew]')){plNew(ldr._mode==='pladd'?ldr._addK:null);return true}
  if((b=t.closest('[data-plt]'))){var on;plEdit(b.dataset.plt,function(x){var i=x.k.indexOf(ldr._addK);if(i>=0)x.k.splice(i,1);else x.k.push(ldr._addK);on=i<0});ldr._dirty=1;plAddSheet(ldr._addK);sesToast(on?'Added':'Removed');return true}
  if((b=t.closest('[data-plt2]'))){var k=b.dataset.plt2,on2;plEdit(id,function(x){var i=x.k.indexOf(k);if(i>=0)x.k.splice(i,1);else x.k.push(k);on2=i<0});ldr._dirty=1;b.setAttribute('aria-pressed',String(on2));b.querySelector('.st').textContent=on2?'✓':'＋';return true}
  if(t.closest('[data-plback]')){plOpenView(id);return true}
  if((b=t.closest('[data-plgo]'))){plStart(id,+b.dataset.plgo);return true}
  if(t.closest('[data-plshuf]')){var x=plGet(id);if(x){var ks=plItems(x).map(function(r){return r.f+'|'+r.p});for(var i=ks.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=ks[i];ks[i]=ks[j];ks[j]=tmp}
    if(ks.length){PLAY={id:id,i:0,ks:ks};plPlayCur()}}return true}
  if((b=t.closest('[data-plmv]'))){var i0=+b.dataset.i,d=+b.dataset.plmv;plEdit(id,function(x){var j=i0+d;if(j<0||j>=x.k.length)return;var q=x.k[i0];x.k[i0]=x.k[j];x.k[j]=q});ldr._dirty=1;plOpenView(id);
    var f=ldr.querySelector('[data-plmv="'+d+'"][data-i="'+(i0+d)+'"]');if(f&&!f.disabled)try{f.focus({preventScroll:false})}catch(e){}return true}
  if((b=t.closest('[data-plrm]'))){plEdit(id,function(x){x.k.splice(+b.dataset.plrm,1)});ldr._dirty=1;plOpenView(id);sesToast('Removed from the playlist');return true}
  if(t.closest('[data-pladdto]')){plAddTo(id);return true}
  if(t.closest('[data-plren]')){var x2=plGet(id);plNameSheet('Rename playlist',x2?plName(x2):'','Save','data-plrnok="1"');ldr._mode='plren';ldr._pl=id;return true}
  if(t.closest('[data-plrnok]')){var v2=(ldr.querySelector('.pl-name').value||'').trim();if(v2)plEdit(id,function(x){x.n=v2});ldr._dirty=1;plOpenView(id);if(PLAY&&PLAY.id===id)plPaint();return true}
  if((b=t.closest('[data-pldel]'))){if(b.dataset.sure){var a2=plAll().filter(function(x){return x.id!==id});plSave(a2);if(PLAY&&PLAY.id===id)plStop();ldr._dirty=1;libDrawerClose();sesToast('Playlist deleted');}
    else{b.dataset.sure='1';b.textContent='Tap again to delete';b.classList.add('sure')}return true}
  return false}
window.__dpOpenRec=function(f,p){libOpen(f,p)};   /* used by 语料 / Echt / Живая речь → "Open the recording" */
window.__dpOpenSec=function(f,sec){if(todayOn)setToday(false);openFid(f,false);if(sec)whenReady(f,function(w){return typeof w.__dpJump==='function'},function(w){try{w.__dpJump(sec)}catch(e){}})};   /* 💡 card → ▶ Practise: open a drill at one section */
function libOpen(f,p){var b=baseOf(f);openFid(f,false);
  if(f==='rul')whenReady(b,function(w){return w.document.getElementById('lessonList')},function(w){w.location.hash='#l/'+encodeURIComponent(p)});
  else whenReady(b,function(w){var s=w.document.getElementById('psel');return s&&s.options.length>1},function(w){var s=w.document.getElementById('psel');
    if(w.document.getElementById('allparts')||/^#p/.test(w.location.hash||'')){w.location.hash='#p'+p;
      /* drills without hash routing (Deutsch → Hören): pick the part in the list as well */
      setTimeout(function(){try{if(s.value!==p){s.value=p;s.dispatchEvent(new Event('change',{bubbles:true}))}}catch(e){}},300);return}
    s.value=p;s.dispatchEvent(new Event('change',{bubbles:true}))})}
addEventListener('drillpack:switch',function(){if(ldr&&!ldr.hidden)libDrawerClose(true)});
pg.addEventListener('click',function(e){if(!LIB)return;
  var lg_=e.target.closest('[data-lib-lang]');if(lg_){LIB={lang:lg_.dataset.libLang,cat:null,q:'',st:''};renderToday();return}
  var c=e.target.closest('[data-cat]');if(c){libDrawer(c.dataset.cat);return}
  var pn=e.target.closest('[data-lpin]');if(pn){libPinToggle(pn.dataset.lpin);renderToday();return}
  var q;if((q=e.target.closest('[data-pladd]'))){plAddSheet(q.dataset.pladd);return}
  if((q=e.target.closest('[data-plplay]'))){plStart(q.dataset.plplay,0);return}
  if((q=e.target.closest('[data-pl]'))){plOpenView(q.dataset.pl);return}
  if(e.target.closest('[data-plnew]')){plNew(null);return}
  var r=e.target.closest('[data-lp]');if(r){var a=r.dataset.lp.split('|');libOpen(a[0],a.slice(1).join('|'))}});
function whenReady(id,test,fn){var n=0;(function poll(){var f=frameOf(id),w=null,ok=false;try{w=f&&f.contentWindow;ok=!!(w&&w.document.readyState==='complete'&&test(w))}catch(e){}
  if(ok){setTimeout(function(){fn(w)},80);return}if(++n<120)setTimeout(poll,100)})()}
pg.addEventListener('click',function(e){var x=e.target.closest('[data-ext]');if(x){openExt(x.dataset.ext);return}if(e.target.closest('[data-home]'))window.__dpToday()});
/* open a drill and start its review (or its new cards) right away */
function startDue(fid){openFid(fid,false);if(!/^case-/.test(fid))whenReady(baseOf(fid),function(w){return typeof w.__dpStartDue==='function'},function(w){try{w.__dpStartDue()}catch(e){}})}
function openFid(fid,redo){var b=baseOf(fid),k=fid!==b?String(fid).split('-')[0]:null,t=T(b);if(!t)return;t.click();
  if(k)whenReady(b,function(w){return w.document.querySelector('[data-dp-alt="'+k+'"]')},function(w){var x=w.document.querySelector('[data-dp-alt="'+k+'"]');if(x)x.click()});
  else if(redo)whenReady(b,function(w){return w.__mgate},function(w){try{w.__mgate.start()}catch(e){}})}
pg.addEventListener('click',function(e){var g=e.target.closest('[data-go]'),nw=e.target.closest('[data-new]');if(g&&pg._w){goTo(pg._w.f,pg._w.r);return}if(nw&&pg._new){var it=pg._new[+nw.dataset.new];if(it)itemGo(it);return}
  var o=e.target.closest('[data-open]'),r=e.target.closest('[data-redo]'),l=e.target.closest('[data-lang]');
  var du=e.target.closest('[data-due]');
  if(du)startDue(du.dataset.due);else if(o)openFid(o.dataset.open,false);else if(r)mlStartReview({f:r.dataset.redo,from:'today'});else if(l){var b=T(l.dataset.lang);if(b){if(b.getAttribute('aria-selected')==='true')setToday(false);else b.click()}}});
/* which page of the home screen is open: the bar at the top, the side menu and the window title all say the same */
var lastPage='';
function pageTick(){var p=page();if(p===lastPage)return;lastPage=p;D.title=PAGEN[p]+' · Language Drills';crumbs();pageEv();setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}
function pageEv(){pillName();try{dispatchEvent(new Event('drillpack:page'))}catch(e){}}
/* phone: the pill in the bar names the page you are on (Progress, Listening library …), not always "Today" (Dec 2026) */
function pillName(){if(!todayOn)return;var s=D.querySelector('#lp .lpt'),n=PAGEN[page()];if(s&&n&&s.textContent!==n)s.textContent=n}
(function(){var s=D.querySelector('#lp .lpt');if(s)new MutationObserver(pillName).observe(s,{childList:true,characterData:true,subtree:true})})();   /* back.js notes the step */
function setToday(on){lastPage='';todayOn=!!on;pg.hidden=!on;D.body.classList.toggle('dp-today',todayOn);tb.setAttribute('aria-pressed',String(todayOn));
  if(on){renderToday();pg.scrollTop=0;try{pg.focus({preventScroll:true})}catch(e){}}
  else{var f=curFrame();if(f)D.title=f.title}
  render();pageEv()}
/* ===== interface upgrade (Nov 2026), in the bundle: Today reads every drill, today's session, pinned drills ===== */
window.__dpNameOf=nameOf;window.__dpLangOf=langOf;
/* ---------- 2a. Today knows every drill: drills with saved progress are opened quietly in the background
   (once a day, or after 6 hours) so their reviews and mistakes are counted without you opening them ---------- */
var scanBox=D.createElement('div');scanBox.setAttribute('aria-hidden','true');scanBox.inert=true;
scanBox.style.cssText='position:fixed;left:-30000px;top:0;width:1100px;height:800px;opacity:0;pointer-events:none;overflow:hidden';D.body.appendChild(scanBox);
var scanning=null,scanned={},scanLeft=0;
function sumRaw(fid){try{return JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){return null}}
/* drills whose cards (also) live in another drill's storage: words marked in the listenings, saved phrases, shared preposition progress */
var ALSO={rudeprep:['prep-rude:'],zhkarten:['zhl:zhl-words','zhl2:zhl-words','zhmy:zhl-words','zhpod:zhl-words','zhfog:zhl-words','zhalien:zhl-words','phrases:zh'],dekarten:['dehoer:dh-words','phrases:de'],rul:['phrases:ru']};
function hasProgress(fid){var S=window.__dpStore;try{if(S&&S.keys)return S.keys('drillpack:'+fid+':').length>0||(ALSO[fid]||[]).some(function(k){return S.keys('drillpack:'+k).length>0})}catch(e){}
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('drillpack:'+fid+':')===0)return true}}catch(e){}return false}
function scanFids(){var a=appIds(),out=a.slice();a.forEach(function(id){['case'].forEach(function(k){var f=k+'-'+id;if(hasProgress(f))out.push(f)})});return out}
function needs(fid){if(scanned[fid]||frameOf(fid))return false;  var o=sumRaw(fid),now=Date.now();
  if(hasProgress(fid)&&(!o||!o.u||o.v!==2||dayKey(new Date(o.u))!==dayKey(new Date())||now-o.u>6*36e5))return 2;
  if(!/^case-/.test(fid)&&!lg('drillpack:shell:idx:'+fid)){var c=navigator.connection;if(c&&c.saveData)return false;return 1}
  return false}
function scanList(){return scanFids().map(function(f){return {f:f,n:needs(f)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n})}
var SCANPRE='<script>window.__dpScan=1;try{HTMLMediaElement.prototype.play=function(){return Promise.resolve()};if(window.speechSynthesis)speechSynthesis.speak=function(){};window.focus=function(){};HTMLElement.prototype.focus=function(){}}catch(e){}<\/script>';
function scanNext(){if(scanning||!todayOn||!window.__dpMake)return;var L=scanList();scanLeft=L.filter(function(x){return x.n===2}).length;
  if(!L.length){scanNote();return}var x=L[0],fid=x.f,t0=Date.now(),f=D.createElement('iframe');scanning=fid;f.tabIndex=-1;f.title='';scanBox.appendChild(f);scanNote();
  var end=function(){if(scanning!==fid)return;scanning=null;scanned[fid]=1;try{f.src='about:blank'}catch(e){}f.remove();if(todayOn){renderToday();setTimeout(scanNext,250)}};
  window.__dpMake(fid,SCANPRE).then(function(h){f.srcdoc=h},end);
  (function poll(){if(scanning!==fid)return;var o=sumRaw(fid),ix=null;try{ix=JSON.parse(lg('drillpack:shell:idx:'+fid)||'null')}catch(e){}
    var okS=x.n!==2||(o&&o.u>=t0),okI=/^case-/.test(fid)||(ix&&ix.at>=t0);
    if((okS&&okI)||Date.now()-t0>14000){end();return}setTimeout(poll,300)})()}
/* progress for these drills just arrived from another device: count their reviews and mistakes again */
window.__dpRescan=function(fids){(fids||[]).forEach(function(f){delete scanned[f];['case'].forEach(function(k){delete scanned[k+'-'+f]})});if(todayOn){renderToday();setTimeout(scanNext,300)}};
/* words or phrases marked in a listening: the word-card drills count again the next time Today is open */
addEventListener('dp-marks',function(e){var k=String(e.detail||'');[['zhkarten',/zhl-words|phrases:zh/],['dekarten',/dh-words|phrases:de/],['rul',/phrases:ru/]].forEach(function(r){if(!r[1].test(k))return;delete scanned[r[0]];var o=sumRaw(r[0]);if(o){o.u=0;jset('drillpack:shell:sum:'+r[0],o)}})});
function scanNote(){var n=D.getElementById('tdScan');if(!n)return;n.textContent=scanLeft?'Checking '+scanLeft+' drill'+(scanLeft>1?'s':'')+' for reviews…':'';n.hidden=!scanLeft}

/* ---------- 2b. one button: today's session — reviews and mistakes from every language, mixed, about 15 minutes ---------- */
var SES=null,sesBar=null,SESMIN=15;
function sesSteps(only){var F=allFids(),steps=[];
  F.forEach(function(f){var o=sumOf(f)||{};if(o.d>0&&only!=='redo')steps.push({f:f,k:'due',n:o.d});});
  var by={},order=[];steps.forEach(function(s){var L=langOf(s.f),id=L?L.id:s.f;if(!by[id]){by[id]=[];order.push(id)}by[id].push(s)});
  order.forEach(function(id){by[id].sort(function(a,b){return (a.k===b.k?0:a.k==='due'?-1:1)||b.n-a.n})});
  order.sort(function(a,b){return by[b].reduce(function(s,x){return s+x.n},0)-by[a].reduce(function(s,x){return s+x.n},0)});
  var out=[],more=true;for(var r=0;more;r++){more=false;order.forEach(function(id){if(by[id][r]){out.push(by[id][r]);more=true}})}
  out=fFirst(out);
  return out.slice(0,only?30:12)}
function sesHTML(){var S=sesSteps(),mlN=mlRound(mlDueN());
  if(SES)return '<div class="td-ses on"><span class="ses-ic" aria-hidden="true">▶</span><div class="tx"><b>Today’s session is running</b><small>Step '+(SES.i+1)+' of '+SES.q.length+' · '+fmtLeft()+' left</small></div><button type="button" class="td-btn" data-ses="resume">Resume</button><button type="button" class="td-btn g" data-ses="stop">End</button></div>';
  if(!S.length&&!mlN)return '';
  var nd=S.filter(function(s){return s.k==='due'}).reduce(function(a,s){return a+s.n},0),nm=mlN,
      langsN={};S.forEach(function(s){var L=langOf(s.f);langsN[L?L.label:s.f]=1});var ln=Object.keys(langsN);
  var bits=[];if(nd)bits.push(nd+' review'+(nd>1?'s':''));if(nm)bits.push(nm+' mistake'+(nm>1?'s':''));
  return '<div class="td-ses"><span class="ses-ic" aria-hidden="true">▶</span><div class="tx"><b>Start today’s session</b><small>About '+SESMIN+' min · '+esc(bits.join(' and '))+(nm?' · mistakes first':'')+(S.length?' · reviews in '+ln.length+' language'+(ln.length>1?'s':'')+': '+esc(ln.join(', ')):'')+'</small></div>'+
    '<label class="ses-min" title="Length of the session">'+'<select data-ses-min aria-label="Session length">'+[10,15,20,30,45].map(function(m){return '<option value="'+m+'"'+(m===SESMIN?' selected':'')+'>'+m+' min</option>'}).join('')+'</select></label>'+
    '<button type="button" class="td-btn" data-ses="start">Start ▸</button></div>'}
try{SESMIN=+lg('drillpack:shell:sesmin')||15}catch(e){}
function fmtLeft(){if(!SES)return '';var s=Math.max(0,Math.round((SES.end-Date.now())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function sesStart(only){var q=sesSteps(only);if(!q.length)return;SES={q:q,i:0,end:Date.now()+(only==='redo'?240:SESMIN)*60000,t0:Date.now(),done:0,only:only||'',open:!matchMedia('(max-width:640px)').matches};sesRun()}
function sesRun(){if(!SES)return;var s=SES.q[SES.i];if(!s){sesFinish(true);return}
  s.start=s.n;openFid(s.f,s.k==='redo');
  if(s.k==='due'&&!/^case-/.test(s.f))whenReady(baseOf(s.f),function(w){return typeof w.__dpStartDue==='function'},function(w){try{w.__dpStartDue()}catch(e){}});
  sesPaint()}
function sesCount(s){var f=frameOf(baseOf(s.f));if(!f)return null;var o=sumOf(s.f)||{};var v=s.k==='due'?o.d:o.m;return typeof v==='number'?v:null}
function sesNext(auto){if(!SES)return;var c0=sesCount(SES.q[SES.i]);if(c0!=null)SES.q[SES.i].left=c0;SES.done++;SES.i++;if(SES.i>=SES.q.length||(auto&&Date.now()>SES.end)){sesFinish(true);return}sesRun()}
function sesFinish(ok){if(!SES)return;var m=Math.max(1,Math.round((Date.now()-SES.t0)/60000)),n=SES.done;SES=null;if(sesBar)sesBar.hidden=true;setToday(true);
  if(ok)sesToast('Session done · '+n+' step'+(n===1?'':'s')+' in '+m+' min. 加油!')}
function sesToast(t){var el=D.getElementById('sesT');if(!el){el=D.createElement('div');el.id='sesT';el.className='ses-toast';el.setAttribute('role','status');D.body.appendChild(el)}
  el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(function(){el.hidden=true},3500)}
function MISL(){if(!SES||!SES.open)return '';return '<ol class="ses-list">'+SES.q.map(function(q,k){var c=k===SES.i?sesCount(q):null,n=c!=null?c:(q.left!=null?q.left:q.n);
  return '<li'+(k===SES.i?' aria-current="true"':'')+(n===0?' class="ok"':'')+'><button type="button" data-sbj="'+k+'"><span class="ic" aria-hidden="true">'+iconOf(q.f)+'</span><span class="nm">'+esc(nameOf(q.f))+'</span><b>'+(n===0?'✓':n)+'</b></button></li>'}).join('')+'</ol>'}
function sesPaint(){if(!SES){if(sesBar)sesBar.hidden=true;return}
  if(!sesBar){sesBar=D.createElement('div');sesBar.className='ses-bar';sesBar.setAttribute('role','region');sesBar.setAttribute('aria-label','Today’s session');D.body.appendChild(sesBar);
    sesBar.addEventListener('click',function(e){var b=e.target.closest('button[data-sb]');if(!b)return;var a=b.dataset.sb;if(a==='next')sesNext(false);else if(a==='end')sesFinish(false);else if(a==='today')setToday(true);else if(a==='list'){SES.open=!SES.open;sesPaint()}})
    sesBar.addEventListener('click',function(e){var j=e.target.closest('[data-sbj]');if(!j||!SES)return;var c=sesCount(SES.q[SES.i]);if(c!=null)SES.q[SES.i].left=c;SES.i=+j.dataset.sbj;sesRun()})}
  var s=SES.q[SES.i],L=langOf(s.f),c=sesCount(s),over=Date.now()>SES.end;
  if(SES.only==='redo')sesBar.innerHTML='<span class="sb-n">'+(SES.i+1)+'/'+SES.q.length+'</span><span class="sb-t"><b>Mistakes to redo</b><small>'+(c!=null?c+' left in this drill':esc(nameOf(s.f)))+'</small></span>'+
    '<button type="button" data-sb="list" class="sb-l" aria-expanded="'+!!SES.open+'" title="All drills in this run">☰</button>'+
    '<button type="button" data-sb="next" class="sb-go">'+(SES.i+1>=SES.q.length?'Finish':'Next ▸')+'</button><button type="button" data-sb="end" class="sb-x" title="End" aria-label="End">✕</button>'+MISL();
  else sesBar.innerHTML='<span class="sb-n">'+(SES.i+1)+'/'+SES.q.length+'</span><span class="ic" aria-hidden="true">'+iconOf(s.f)+'</span><span class="sb-t"><b>'+esc(nameOf(s.f))+'</b><small>'+(s.k==='due'?'Reviews':'Mistakes')+(c!=null?' · '+c+' left':'')+'</small></span>'+
    '<span class="sb-time'+(over?' over':'')+'" title="Time left in the session">'+(over?'Time’s up':fmtLeft())+'</span>'+
    '<button type="button" data-sb="next" class="sb-go">'+(SES.i+1>=SES.q.length||over?'Finish':'Next ▸')+'</button><button type="button" data-sb="end" class="sb-x" title="End the session" aria-label="End the session">✕</button>';
  sesBar.classList.toggle('ses-mis',SES.only==='redo');
  sesBar.hidden=todayOn}
setInterval(function(){if(!SES)return;var s=SES.q[SES.i],c=sesCount(s);
  if(c===0&&!s.zero){s.zero=Date.now();sesToast('✓ '+nameOf(s.f)+' — done')}
  if(s.zero&&Date.now()-s.zero>1600){s.zero=0;sesNext(true);return}
  sesPaint();if(todayOn){var r=D.querySelector('.td-ses.on small');if(r)r.textContent='Step '+(SES.i+1)+' of '+SES.q.length+' · '+fmtLeft()+' left'}},1000);
pg.addEventListener('click',function(e){var b=e.target.closest('[data-ses]');if(!b)return;e.stopPropagation();var a=b.dataset.ses;
  if(a==='start'){if(mlDueN())mlStartReview({from:'today',ses:1});else sesStart()}else if(a==='redo')mlStartReview({pass:misPass,from:'today'});else if(a==='due')sesStart('due');else if(a==='resume'){var s=SES&&SES.q[SES.i];if(s)openFid(s.f,false)}else if(a==='stop'){SES=null;sesPaint();renderToday()}},true);
pg.addEventListener('change',function(e){var s=e.target.closest('[data-ses-min]');if(!s)return;SESMIN=+s.value||15;try{localStorage.setItem('drillpack:shell:sesmin',String(SESMIN))}catch(x){}renderToday()});
addEventListener('drillpack:switch',function(){setTimeout(sesPaint,50)});

/* ---------- 4. pinned drills: up to 6, in the top bar (computer) and at the top of the language sheet (phone) ---------- */
var PINK='drillpack:shell:pins',MAXPIN=12;
function pins(){try{var a=JSON.parse(lg(PINK)||'[]');return Array.isArray(a)?a.filter(function(x){return T(x)}):[]}catch(e){return []}}
function setPins(a){try{localStorage.setItem(PINK,JSON.stringify(a))}catch(e){}paintPins()}
function isPinned(b){return pins().indexOf(b)>=0}
function togglePin(b){b=String(b).replace(/^case-/,'');var a=pins(),i=a.indexOf(b);if(i>=0){a.splice(i,1);sesToast('Unpinned '+nameOf(b))}else{a.push(b);if(a.length>MAXPIN){var old=a.shift();sesToast('Pinned '+nameOf(b)+' · unpinned '+nameOf(old)+' ('+MAXPIN+' at most)')}else sesToast('Pinned '+nameOf(b))}setPins(a);lastHtml=null;render();if(todayOn&&!LIB)renderToday()}
window.__dpPins=pins;window.__dpTogglePin=togglePin;
function shortName(b){var L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0];return m?m[2]:nameOf(b)}
function paintPins(){if(window.__dpSidePaint)window.__dpSidePaint()}
addEventListener('drillpack:switch',function(){setTimeout(paintPins,30)});
/* phone: pinned drills on top of the language sheet */
var lpkBack=D.getElementById('lpkBack');
if(lpkBack)new MutationObserver(function(){if(lpkBack.hidden)return;var g=lpkBack.querySelector('.lpk-grid');if(!g)return;var old=lpkBack.querySelector('.lpk-pins');if(old)old.remove();var a=pins();if(!a.length)return;
  var box=D.createElement('div');box.className='lpk-pins';box.innerHTML='<h2>Pinned</h2><div class="lpk-pg">'+a.map(function(b){return '<button type="button" data-pin="'+esc(b)+'"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span>'+esc(shortName(b))+'<small>'+esc(langOf(b)?langOf(b).label:'')+'</small></span></button>'}).join('')+'</div>';
  g.parentNode.insertBefore(box,g.previousElementSibling&&g.previousElementSibling.tagName==='H2'?g.previousElementSibling:g);
  box.addEventListener('click',function(e){var b=e.target.closest('[data-pin]');if(!b)return;var t=T(b.dataset.pin);lpkBack.hidden=true;try{if(history.state&&history.state.lpk)history.back()}catch(x){}setTimeout(function(){if(t)t.click()},250)})}).observe(lpkBack,{attributes:true,attributeFilter:['hidden']});
paintPins();
addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='n2r'){lastHtml=null;render()}});
/* ---------- 9. phones: swipe the bottom bar sideways to step through the open drill's sections
   (swiping the exercise itself keeps its own meaning: next question / explanation) ---------- */
(function(){var x0=0,y0=0,t0=0,ok=false;
  bar.addEventListener('touchstart',function(e){ok=false;if(!PHONE.matches||e.touches.length!==1||todayOn)return;if(e.target.closest('.n2m,.v7secs'))return;
    if(sc.scrollWidth>sc.clientWidth+4&&sc.contains(e.target))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();ok=true},{passive:true});
  bar.addEventListener('touchend',function(e){if(!ok)return;ok=false;var c=e.changedTouches[0],dx=c.clientX-x0,dy=c.clientY-y0;
    if(Date.now()-t0>700||Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;var f=curFrame();if(!f)return;
    var w=null;try{w=f.contentWindow;var inner=w.document.querySelector('#dpHost iframe:not([hidden])');if(inner&&w.document.body.classList.contains('dp-alt'))w=inner.contentWindow}catch(x){}
    try{if(w&&w.__dpStepSection&&w.__dpStepSection(dx<0?1:-1)){closeMenu();setTimeout(function(){lastHtml=null;render()},80);if(navigator.vibrate)try{navigator.vibrate(8)}catch(x){}}}catch(x){}},{passive:true})})();
/* ===== end upgrade ===== */
/* ===== Mistakes log (Dec 2026): one record per mistake from every connected drill =====
   A drill reports  __dpLog.wrong({f,k, pre,post,stem,tail | q, a, y, acc,loose,opts, ty,tl, src, ex, au, card})  and  __dpLog.right({f,k}).
   A mistake "graduates" only after it is right three times, spaced: now → 1 day later → 4 days later. A wrong answer starts it over. */
var MLK='drillpack:shell:mlog',MLE='drillpack:shell:mlog-ev',MLV=null;
/* ===== Mistakes log, Jan 2027: the one place for mistakes =====
   Today counts mistakes from the log only (every drill reports there), so nothing is counted twice and no drill is left out.
   Schedule: a mistake is redone today, then on day 1, 3, 7 and 14 after it (the days can be changed); a wrong answer starts it over.
   Settings: drillpack:shell:mlog-set = {n: how many in one round (0 = all), iv: [1,3,7,14]}. */
var MLSK='drillpack:shell:mlog-set',MLCK='drillpack:shell:mlog-clr',MLIV0=[1,3,7,14],
    MLPRE=[['1,3,7,14','Standard'],['1,2,4,7','Intensive'],['1,3,7,14,30,60','Long-term']];
function mlIvOk(a){var out=[],last=0;(a||[]).forEach(function(x){x=Math.round(+x);if(x>last&&x<=365&&out.length<8){out.push(x);last=x}});return out}
function mlSet(){var s=jget(MLSK,{})||{},iv=mlIvOk(s.iv);return {n:s.n===0?0:(+s.n>0?Math.min(500,Math.floor(+s.n)):20),iv:iv.length?iv:MLIV0.slice()}}
function mlSetSave(s){jset(MLSK,{n:s.n,iv:s.iv,u:Date.now()})}
function mlDaysTxt(iv){return 'today, then '+iv.map(function(d){return d===1?'the next day':'day '+d}).join(', ')}
/* how many mistakes are waiting today, per drill (read again only when the log changed) */
var mlC=null;
function mlBy(){var raw=lg(MLK)||'',td=dayN(Date.now());if(mlC&&mlC.raw===raw&&mlC.td===td)return mlC.by;var o=mlLoad(),by={},n=0;
  for(var k in o){var x=o[k];if(x.gone||(x.due||0)>td)continue;by[x.f]=(by[x.f]||0)+1;n++}mlC={raw:raw,td:td,by:by,n:n};return by}
function mlDueN(){mlBy();return mlC.n}
function mlRound(n){var s=mlSet();return s.n?Math.min(s.n,n):n}
/* drills whose own "due" list is nothing but their mistakes coming back: the log brings those back, so Today does not count them again */
var MISDUE={ru:1,de:1,satz:1,hsk:1,cu:1};
/* a mistake answered right in the log comes off the drill's own list the next time that drill is loaded (shell/src/drill-clear.js) */
function mlClr(f,k,on){var o=jget(MLCK,{})||{},m=o[f]||{};if(on)m[k]=Date.now();else{if(!(k in m))return;delete m[k]}if(Object.keys(m).length)o[f]=m;else delete o[f];jset(MLCK,o)}
window.__dpClrFor=function(fid){var o=jget(MLCK,{})||{},m=o[fid];if(!m)return [];var now=Date.now(),out=[],ch=0;
  for(var k in m){if(now-m[k]>3*864e5){delete m[k];ch=1}else out.push(k)}if(!Object.keys(m).length)delete o[fid];if(ch)jset(MLCK,o);return out};
function mlWk(x){var L=langOf(x.f);return (L?L.label+' · ':'')+(x.tl||'')}
function mlSim(x){return x&&x.f==='ru'&&/^(noun|adj|combo|trio|endg)\|/.test(String(x.k))}
/* start a round: opt.f one drill · opt.pass(f) a filter · opt.tg a tag · opt.wk one weak spot (all its open mistakes, due or not) */
function mlStartReview(opt){opt=opt||{};var o=mlLoad(),td=dayN(Date.now()),TG=window.__dpTags;
  var q=Object.keys(o).filter(function(k){var x=o[k];if(x.gone)return false;if(opt.f&&x.f!==opt.f)return false;if(opt.pass&&!opt.pass(x.f))return false;
    if(opt.tg&&TG&&!TG.match(x.f,[opt.tg]))return false;if(opt.wk)return mlWk(x)===opt.wk;return (x.due||0)<=td});
  q.sort(function(a,b){return ((o[a].due||0)<=td?0:1)-((o[b].due||0)<=td?0:1)||(o[b].n||0)-(o[a].n||0)||(o[a].t||0)-(o[b].t||0)});
  var all=q.length;q=q.slice(0,mlRound(all));
  if(!q.length){sesToast('Nothing to redo here right now');return}
  LIB=null;EXT=null;MLV=MLV||{f:'now',l:'',ty:''};MLV.from=opt.from||'log';MLV.fin=0;MLV.rv={q:q,i:0,ok:0,done:0,n0:q.length,re:{},opt:opt,ses:!!opt.ses};
  if(!todayOn)setToday(true);mlRvShow();pg.scrollTop=0}
function mlSetHTML(){var s=mlSet(),cur=s.iv.join(','),pre=MLPRE.some(function(p){return p[0]===cur});
  return '<details class="ml-set"'+(MLV&&MLV.so?' open':'')+'><summary>⚙ How much and how often · '+(s.n?s.n+' in a round':'all in one round')+' · '+esc(mlDaysTxt(s.iv))+'</summary>'+
    '<div class="ml-sr"><span>In one round</span><div class="mf">'+[10,20,30,50,0].map(function(n){return '<button type="button" data-mlsn="'+n+'" aria-pressed="'+(s.n===n)+'">'+(n||'All')+'</button>'}).join('')+
      '<label class="ml-cu">other <input type="number" min="1" max="500" inputmode="numeric" data-mlsnc value="'+([10,20,30,50,0].indexOf(s.n)<0?s.n:'')+'" aria-label="Mistakes in one round"></label></div></div>'+
    '<div class="ml-sr"><span>Redo a mistake</span><div class="mf">'+MLPRE.map(function(p){return '<button type="button" data-mliv="'+p[0]+'" aria-pressed="'+(p[0]===cur)+'">'+p[1]+' <small>0 · '+p[0].split(',').join(' · ')+'</small></button>'}).join('')+
      '<label class="ml-cu">my own days <input type="text" inputmode="numeric" data-mlivc placeholder="1, 3, 7, 14" value="'+(pre?'':esc(s.iv.join(', ')))+'" aria-label="Days after the mistake, separated by commas"></label></div></div>'+
    '<p class="ml-sn">Day 0 is the day of the mistake. Each right answer moves a mistake to its next day; after the last one it counts as learned. A wrong answer starts it over. A new schedule applies from the next answer on.</p></details>'}

/* a mistake removed as a typo leaves a small marker {del:time}, so a synced device does not bring it back */
function mlLoad(){var r=jget(MLK,{})||{},o={};for(var k in r)if(r[k]&&!r[k].del)o[k]=r[k];return o}
function mlSave(o){var r=jget(MLK,{})||{},now=Date.now();for(var k in r)if(r[k]&&r[k].del&&!(k in o)&&now-r[k].del<90*864e5)o[k]=r[k];jset(MLK,o)}
window.__dpShellSynced=function(){try{if(window.__dpLookSync)window.__dpLookSync();paintPins();if(todayOn)renderToday();if(window.__dpSidePaint)window.__dpSidePaint()}catch(e){}};
function dayN(t){var d=new Date(t);return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function mlEv(f,tl,ok,t){var e=jget(MLE,[])||[];e.push([t||Date.now(),f,tl||'',ok?1:0]);if(e.length>6000)e=e.slice(-6000);jset(MLE,e)}
var MLF=['q','pre','post','stem','tail','a','acc','loose','opts','ty','tl','src','ex','au','card','sub'];
function mlCap(o){var ks=Object.keys(o);if(ks.length<=3000)return;ks.sort(function(a,b){var A=o[a],B=o[b];return (A.gone?0:1)-(B.gone?0:1)||(A.t||0)-(B.t||0)});ks.slice(0,ks.length-3000).forEach(function(k){delete o[k]})}
function mlStep(x,ok){var td=dayN(Date.now());x.h=x.h||[];x.h.push([Date.now(),ok?1:0]);if(x.h.length>14)x.h=x.h.slice(-14);
  if(!ok){x.st=0;x.due=td;x.n=(x.n||0)+1;x.t=Date.now();delete x.gone;return}
  x.ok=(x.ok||0)+1;if(td<(x.due||0))return;               /* right again before it is due: counted, no step */
  var iv=mlSet().iv;x.st=(x.st||0)+1;if(x.st>iv.length){x.gone=Date.now();return}x.due=td+Math.max(1,iv[x.st-1]-(x.st>1?iv[x.st-2]:0))}
var mlT=0;function mlChanged(){clearTimeout(mlT);mlT=setTimeout(function(){if(todayOn&&!LIB)renderToday();if(window.__dpSidePaint)window.__dpSidePaint()},400)}
window.__dpLog={
  wrong:function(r){try{if(!r||!r.f||r.k==null)return;var o=mlLoad(),id=r.f+'|'+r.k,x=o[id]||{f:r.f,k:String(r.k),n:0,ok:0,t0:Date.now(),h:[]};
    mlClr(r.f,String(r.k),false);MLF.forEach(function(k){if(r[k]!=null)x[k]=r[k]});if(r.y!=null)x.y=String(r.y);x.n++;x.t=Date.now();x.st=0;x.due=dayN(x.t);delete x.gone;
    x.h.push([x.t,0,r.y!=null?String(r.y).slice(0,60):null]);if(x.h.length>14)x.h=x.h.slice(-14);
    o[id]=x;mlCap(o);mlSave(o);mlEv(r.f,x.tl,0,x.t);mlChanged()}catch(e){}},
  right:function(r){try{if(!r||!r.f||r.k==null)return;var o=mlLoad(),id=r.f+'|'+r.k,x=o[id];if(!x||x.gone)return;mlStep(x,true);o[id]=x;mlSave(o);mlEv(r.f,x.tl,1);mlChanged()}catch(e){}}};
function mlStats(o){var td=dayN(Date.now()),now=0,back=0,done=0,flag=0;for(var k in o){var x=o[k];if(x.gone){done++;continue}if((x.due||0)<=td)now++;else back++;if(x.n>=3)flag++}return {now:now,back:back,done:done,flag:flag}}
/* comparing answers: case, spaces, ё/е and punctuation don't matter; pinyin may be typed without tones */
function mlNorm(s){return String(s==null?'':s).toLowerCase().replace(/ё/g,'е').replace(/[\s.,!?;:«»"'“”„()\[\]…–—-]+/g,' ').trim()}
function mlLoose(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v').replace(/[^a-z一-鿿]/gi,'').toLowerCase()}
function mlOk(x,v){var n=mlNorm(v);if(!n)return false;if([x.a].concat(x.acc||[]).some(function(a){return mlNorm(a)===n}))return true;
  return (x.loose||[]).some(function(a){return mlLoose(a)===mlLoose(v)})}
/* what you wrote next to what was right, the difference marked */
function mlDiff(y,a){y=String(y||'');a=String(a||'');var n=y.length,m=a.length,L=[];for(var i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
  for(i=n-1;i>=0;i--)for(var j=m-1;j>=0;j--)L[i][j]=y[i]===a[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  var Y='',A='';i=0;j=0;while(i<n||j<m){if(i<n&&j<m&&y[i]===a[j]){Y+=esc(y[i]);A+=esc(a[j]);i++;j++}
    else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j])){A+='<ins>'+esc(a[j])+'</ins>';j++}else{Y+='<del>'+esc(y[i])+'</del>';i++}}
  return {y:Y.replace(/<\/del><del>/g,''),a:A.replace(/<\/ins><ins>/g,'')}}
function mlName(f){f=String(f);var m=/^(case)-/.exec(f);if(m)return SUBN[m[1]]+' · '+shortName(baseOf(f));if(f==='derupre')return 'Präp. DE↔RU';return shortName(f)}
function mlLang(x){var L=langOf(x.f==='derupre'?'de':x.f);return L?L.label:''}
function mlCtx(x,mode,val){var gap;
  if(mode==='input')gap='<input class="ml-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" style="width:'+Math.max(3,String(x.a||'').length+2)+'ch">';
  else if(mode==='blank')gap='<span class="ml-gap">'+(x.stem||x.tail?'':'＿＿')+'</span>';
  else gap='<mark>'+esc(val!=null?val:x.a)+'</mark>';
  if(x.pre!=null||x.post!=null){var pre=String(x.pre||''),post=String(x.post||''),st=x.stem||'',tl=x.tail||'';
    if(st&&pre.slice(-st.length)===st)pre=pre.slice(0,-st.length);if(tl&&post.slice(0,tl.length)===tl)post=post.slice(tl.length);
    return esc(pre)+'<b class="ml-w">'+esc(st)+gap+esc(tl)+'</b>'+esc(post)}
  return esc(x.q||'')+(mode==='input'?'<div class="ml-qin">'+gap+'</div>':'')}
function mlWhen(x){var td=dayN(Date.now());if(x.gone)return 'learned ✓';if((x.due||0)<=td)return 'redo now';var d=x.due-td;return d===1?'back tomorrow':'back in '+d+' days'}
var MLWK=['mlweek'];
function mlWeekly(ev){var now=Date.now(),wk=6048e5,start=now-8*wk,B=[];for(var i=0;i<8;i++)B.push({});
  ev.forEach(function(e){if(e[3]||e[0]<start)return;var i=Math.min(7,Math.floor((e[0]-start)/wk));var L=langOf(e[1]),l=L?L.label:'other';B[i][l]=(B[i][l]||0)+1});return B}
function mlWeak(ev){var now=Date.now(),wk=6048e5,A={},P={};ev.forEach(function(e){if(e[3]||!e[2])return;var L=langOf(e[1]),k=(L?L.label+' · ':'')+e[2];if(e[0]>now-wk)A[k]=(A[k]||0)+1;else if(e[0]>now-2*wk)P[k]=(P[k]||0)+1});
  return Object.keys(A).map(function(k){return {k:k,n:A[k],p:P[k]||0}}).sort(function(a,b){return b.n-a.n}).slice(0,6)}
var MLC={'中文':'#d0463b','Русский':'#3b6fd0','Deutsch':'#d9a520','Français':'#6a4fc4','English C2':'#2f9a7a'};
function mlOpen(){LIB=null;EXT=null;MLV=MLV||{f:'now',l:'',ty:''};setToday(true)}
window.__dpMlog=mlOpen;
/* for the Progress page: what goes wrong most, last 7 days against the 7 before */
window.__dpWeak=function(){return mlWeak(jget(MLE,[])||[])};
function mlRender(){var o=mlLoad(),S=mlStats(o),ev=jget(MLE,[])||[],td=dayN(Date.now());var all=Object.keys(o).map(function(k){var x=o[k];x.id=k;return x});
  var h='<div class="td ml"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-mlx="1">‹ Today</button></p><h1>Mistakes log</h1>'+
    '<p class="td-line">'+S.now+' to redo now · '+S.back+' coming back · '+S.done+' learned</p></div>'+(function(){var TG=window.__dpTags,tg=MLV&&MLV.tg,n=S.now;if(tg&&TG){n=0;for(var k in o){var x=o[k];if(!x.gone&&(x.due||0)<=td&&TG.match(x.f,[tg]))n++}}
      return n?'<button type="button" class="td-btn" data-mlr="1">Redo '+mlRound(n)+(mlRound(n)<n?' of '+n:'')+(tg&&TG?' · '+esc(TG.label(tg)):'')+' ▸</button>':''})()+'</div>';
  if(!all.length)return pg.innerHTML=h+'<div class="td-rev td6-ok"><p>No mistakes logged yet. Every wrong answer in any drill appears here.</p></div></div>';
  var W=mlWeak(ev);if(W.length)h+='<h2 class="sec">Weak spots · last 7 days</h2><ul class="ml-weak">'+W.map(function(w){var d=w.n-w.p;var op=all.filter(function(x){return !x.gone&&mlWk(x)===w.k}).length;return '<li><button type="button" data-mlw="'+esc(w.k)+'"'+(op?'':' disabled')+' title="'+(op?'Practise the '+op+' open mistake'+(op>1?'s':'')+' of this kind':'Nothing open of this kind')+'"><span>'+esc(w.k)+'</span><b>'+w.n+'</b><small class="'+(d>0?'up':d<0?'down':'')+'">'+(w.p?(d>0?'▲ '+d:d<0?'▼ '+(-d):'='):'new')+'</small>'+(op?'<i aria-hidden="true">▸</i>':'')+'</button></li>'}).join('')+'</ul><p class="ml-sn">Tap a weak spot to practise every open mistake of that kind, whether it is due or not.</p>';
  var B=mlWeekly(ev),mx=Math.max(1,Math.max.apply(null,B.map(function(b){return Object.keys(b).reduce(function(s,k){return s+b[k]},0)}))),langsU={};B.forEach(function(b){for(var k in b)langsU[k]=1});
  h+='<h2 class="sec">Mistakes per week</h2><div class="ml-chart" role="img" aria-label="Mistakes per week, last 8 weeks">'+B.map(function(b,i){var tot=0,seg='';Object.keys(b).forEach(function(k){tot+=b[k];seg+='<i style="height:'+(b[k]/mx*100)+'%;background:'+(MLC[k]||'#888')+'" title="'+esc(k)+': '+b[k]+'"></i>'});
    return '<div class="ml-bar"><span class="ml-col">'+seg+'</span><small>'+(tot||'')+'</small><em>'+(i===7?'this wk':(7-i)+' wk')+'</em></div>'}).join('')+'</div><p class="ml-leg">'+Object.keys(langsU).map(function(k){return '<span><i style="background:'+(MLC[k]||'#888')+'"></i>'+esc(k)+'</span>'}).join('')+'</p>';
  var F=MLV;var langs={},types={},tags={},TG=window.__dpTags;all.forEach(function(x){langs[mlLang(x)]=1;if(x.tl)types[x.tl]=1;if(TG)TG.of(x.f).forEach(function(t){if(TG.KIND[t]!=='session')tags[t]=1})});
  h+=mlSetHTML();
  h+='<div class="ml-f"><div class="mf">'+[['now','To redo'],['back','Coming back'],['flag','⚑ Repeat'],['gone','Learned'],['all','All']].map(function(s){return '<button type="button" data-mlf="'+s[0]+'" aria-pressed="'+(F.f===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>'+
    '<label><select data-mll aria-label="Language"><option value="">All languages</option>'+Object.keys(langs).filter(Boolean).map(function(l){return '<option'+(F.l===l?' selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>'+
    '<label><select data-mlt aria-label="Type"><option value="">All types</option>'+Object.keys(types).sort().map(function(t){return '<option'+(F.ty===t?' selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>'+
    (TG?'<label><select data-mltg aria-label="Tag"><option value="">All tags</option>'+TG.TAGS.filter(function(t){return tags[t[0]]}).map(function(t){return '<option value="'+t[0]+'"'+(F.tg===t[0]?' selected':'')+'>🏷 '+esc(t[1])+'</option>'}).join('')+'</select></label>':'')+'</div>';
  var L=all.filter(function(x){if(F.l&&mlLang(x)!==F.l)return false;if(F.ty&&x.tl!==F.ty)return false;if(F.tg&&TG&&!TG.match(x.f,[F.tg]))return false;
    if(F.f==='now')return !x.gone&&(x.due||0)<=td;if(F.f==='back')return !x.gone&&(x.due||0)>td;if(F.f==='flag')return !x.gone&&x.n>=3;if(F.f==='gone')return !!x.gone;return true})
    .sort(function(a,b){return (b.n>=3)-(a.n>=3)||(b.t||0)-(a.t||0)});
  h+='<ul class="ml-list">'+L.slice(0,200).map(mlItem).join('')+'</ul>'+(L.length>200?'<p class="lib-n">Showing 200 of '+L.length+'.</p>':'')+(L.length?'':'<p class="lib-none">Nothing here.</p>');
  h+='<p class="ml-foot"><button type="button" class="td-btn g" data-mlcsv="1">⬇ Export for Anki (CSV)</button> <small>A mistake is redone '+esc(mlDaysTxt(mlSet().iv))+' after it. After the last right answer it is learned; a wrong answer starts it over.</small></p></div>';
  pg.innerHTML=h}
function mlItem(x){var d=x.y!=null&&x.y!==''&&!x.opts?mlDiff(x.y,x.a):null,flag=x.n>=3&&!x.gone,st=x.stem||'',tl=x.tail||'';
  var you=x.opts&&x.y!=null&&x.y!==''?'<p class="ml-you">You chose <s>'+esc(x.opts[+x.y]!=null?x.opts[+x.y]:x.y)+'</s> · answer <b>'+esc(x.opts[+x.a]!=null?x.opts[+x.a]:x.a)+'</b></p>':
    d?'<p class="ml-you"><span>You: <span class="ml-d">'+esc(st)+d.y+esc(tl)+'</span></span><span>Right: <span class="ml-d">'+esc(st)+d.a+esc(tl)+'</span></span></p>':
    (x.y===''?'<p class="ml-you">Left empty · right: <b>'+esc(st+x.a+tl)+'</b></p>':'');
  return '<li class="ml-it'+(flag?' flag':'')+(x.gone?' gone':'')+'" data-mid="'+esc(x.id)+'"><div class="ml-h"><span class="ic" aria-hidden="true">'+iconOf(x.f)+'</span><span class="ml-src">'+esc(mlName(x.f))+(x.src?' · '+esc(x.src):'')+'</span>'+
    (x.tl?'<span class="ml-ty">'+esc(x.tl)+'</span>':'')+(flag?'<span class="ml-flag" title="Wrong '+x.n+' times">⚑ '+x.n+'×</span>':'')+'<span class="ml-when">'+mlWhen(x)+'</span></div>'+
    '<p class="ml-ctx" lang="'+(/^zh/.test(x.f)?'zh':/^(ru|rul)/.test(x.f)?'ru':/^de/.test(x.f)?'de':'')+'">'+mlCtx(x,'show')+'</p>'+(x.sub?'<p class="ml-sub">'+esc(x.sub)+'</p>':'')+you+
    (x.note?'<p class="ml-note">✎ '+esc(x.note)+'</p>':'')+(x.ex&&flag?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+
    '<div class="ml-act">'+(x.au?'<button type="button" data-mla="1">▶ Listen</button>':'')+'<button type="button" data-mln="1">✎ Note</button>'+
    (x.ex&&!flag?'<button type="button" data-mle="1">Explain</button>':'')+(x.card&&mlCardOk(x)?'<button type="button" data-mlc="1"'+(mlHasCard(x)?' disabled':'')+'>'+(mlHasCard(x)?'✓ Word card':'＋ Word card')+'</button>':'')+
    (mlSim(x)?'<button type="button" data-mlsim="1" title="Other words of the same declension type and stem pattern, in the drill">▶ Similar words</button>':'')+(x.gone?'':'<button type="button" class="ml-typo" data-mlt0="1" title="Remove it from the log: it was only a typo">Typo</button>')+'</div></li>'}
/* word cards: Chinese → 生词卡 (through the listening drill's word list), Russian → Аудирование vocabulary (and its cards), German → Meine Wörter */
function mlCardOk(x){return x.card&&/^(zh|ru|de)$/.test(x.card.lang)}
function mlCardKey(x){var c=x.card;return c.lang==='zh'?'drillpack:'+(c.fid||'zhpod')+':zhl-words':c.lang==='ru'?'drillpack:rul:ruLearn.vocab.v1':'drillpack:dehoer:dh-words'}
function mlHasCard(x){var c=x.card,v=jget(mlCardKey(x),c.lang==='ru'?[]:{});if(c.lang==='ru')return (v||[]).some(function(e){return e&&e.lemma===c.w});return !!(v&&v[c.w])}
function mlAddCard(x){var c=x.card,k=mlCardKey(x);
  if(c.lang==='ru'){var v=jget(k,[])||[];v.unshift({lemma:c.w,form:c.form||c.w,gloss:c.gloss||'',gram:c.gram||'',alts:[],ru:c.ru||'',fr:c.fr||'',a:c.a||0,b:c.b||0,lesson:c.lesson||'',lessonTitle:c.lessonTitle||'',t:c.s||0,te:c.e||0,ss:c.s||0,se:c.e||0,added:Date.now(),note:x.note||'',box:0});jset(k,v)}
  else{var W=jget(k,{})||{};W[c.w]=c.lang==='zh'?{py:c.py||'',en:c.en||'',c:[],pid:c.pid||'',t:Date.now(),b:0,d:0}:Object.assign({t:Date.now(),b:0,d:0},c.rec||{});jset(k,W)}
  sesToast('Added '+c.w+' to your word cards')}
function mlAudio(x){var a=x.au;if(!a||!a.u)return;try{if(!mlAudio.el)mlAudio.el=new Audio();var el=mlAudio.el;if(el._u!==a.u){el.src=a.u;el._u=a.u}
  var go=function(){el.currentTime=Math.max(0,(a.s||0)-.05);el.play().catch(function(){});clearTimeout(mlAudio.t);mlAudio.t=setTimeout(function(){el.pause()},Math.max(800,((a.e||a.s+4)-(a.s||0)+.3)*1000))};
  if(el.readyState>=1)go();else el.addEventListener('loadedmetadata',go,{once:true})}catch(e){}}
function mlCSV(){var o=mlLoad(),rows=[['Front','Back','Tags']],q=function(s){return '"'+String(s).replace(/"/g,'""')+'"'};
  Object.keys(o).forEach(function(k){var x=o[k];if(x.gone)return;var front=x.pre!=null||x.post!=null?String(x.pre||'')+'[…]'+String(x.post||''):String(x.q||'');
    var ans=x.opts?(x.opts[+x.a]!=null?x.opts[+x.a]:x.a):x.a,back=ans+(x.y!=null&&x.y!==''&&!x.opts?'<br>(I wrote: '+x.y+')':'')+(x.ex?'<br>'+x.ex:'')+(x.note?'<br>✎ '+x.note:'');
    rows.push([front+(x.tl?' ('+x.tl+')':''),back,['mistakes',mlLang(x).replace(/\s+/g,'_'),baseOf(x.f),(x.tl||'').replace(/[\s·]+/g,'_')].filter(Boolean).join(' ')])});
  var csv=rows.map(function(r){return r.map(q).join(',')}).join('\n'),b=new Blob(['﻿'+csv],{type:'text/csv'}),u=URL.createObjectURL(b),a=D.createElement('a');a.href=u;a.download='mistakes-log-'+new Date().toISOString().slice(0,10)+'.csv';D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)}
/* review inside the log: the mistakes due today, one after another */
function mlReview(){mlStartReview({tg:MLV&&MLV.tg,from:'log'})}
function mlRvShow(){var R=MLV.rv,o=mlLoad();while(R.i<R.q.length&&!o[R.q[R.i]])R.i++;
  if(R.i>=R.q.length){MLV.rv=null;MLV.fin=1;var left=R.opt&&R.opt.wk?0:mlDueN(),more=sesSteps().length,iv=mlSet().iv;
    pg.innerHTML='<div class="td ml"><h1>Done ✓</h1><p class="td-line">'+R.ok+' of '+R.done+' answers right'+(R.n0?' · '+R.n0+' mistake'+(R.n0>1?'s':'')+' redone':'')+'. Each one comes back on its next day ('+esc(mlDaysTxt(iv))+').</p><p class="ml-done">'+
      (left?'<button type="button" class="td-btn" data-mlmore="1">Next round · '+mlRound(left)+(mlRound(left)<left?' of '+left:'')+' ▸</button> ':'')+
      (R.ses&&more?'<button type="button" class="td-btn'+(left?' g':'')+'" data-mlses="1">Go on with today’s reviews ▸</button> ':'')+
      '<button type="button" class="td-btn g" data-mlback="1">'+(MLV.from==='today'?'Back to Today':'Back to the log')+'</button></p></div>';pg._R=R;return}
  var x=o[R.q[R.i]];x.id=R.q[R.i];var mode=x.opts?'opts':(x.a!=null&&x.a!==''&&(x.pre!=null||x.post!=null||x.acc||x.loose))?'input':'self';
  var h='<div class="td ml ml-rv"><p class="td-date"><button type="button" class="td6-link" data-mlback="1">‹ '+(MLV.from==='today'?'Today':'Log')+'</button> · '+(R.i+1)+' / '+R.q.length+(R.re[x.id]?' · again':'')+'</p>'+
    '<div class="td-rev" data-rid="'+esc(x.id)+'"><div class="ml-h"><span class="ic" aria-hidden="true">'+iconOf(x.f)+'</span><span class="ml-src">'+esc(mlName(x.f))+(x.src?' · '+esc(x.src):'')+'</span>'+(x.tl?'<span class="ml-ty">'+esc(x.tl)+'</span>':'')+'</div>'+
    '<p class="ml-ctx big">'+mlCtx(x,mode==='input'?'input':'blank')+'</p>'+(x.sub?'<p class="ml-sub">'+esc(x.sub)+'</p>':'')+
    (mode==='opts'?'<div class="ml-opts">'+x.opts.map(function(t,i){return '<button type="button" data-mlo="'+i+'">'+esc(t)+'</button>'}).join('')+'</div>':'')+
    '<div class="ml-res" hidden></div><div class="ml-act">'+(x.au?'<button type="button" data-mla="1">▶ Listen</button>':'')+
    (mode==='input'?'<button type="button" class="td-btn" data-mlk="1">Check</button>':'')+(mode==='self'?'<button type="button" class="td-btn" data-mls="1">Show answer</button>':'')+'</div></div></div>';
  pg.innerHTML=h;pg._x=x;pg._mode=mode;var inp=pg.querySelector('.ml-in');if(inp)setTimeout(function(){try{inp.focus()}catch(e){}},50)}
function mlRvAnswer(ok,y){var R=MLV.rv,x=pg._x,o=mlLoad(),r=o[x.id];if(!r)return;if(y!=null&&!ok)r.y=String(y);mlStep(r,ok);o[x.id]=r;mlSave(o);mlEv(r.f,r.tl,ok?1:0);R.done++;if(ok)R.ok++;
  if(ok)mlClr(r.f,r.k,true);else{R.re[x.id]=(R.re[x.id]||0)+1;if(R.re[x.id]<=2)R.q.push(x.id)}   /* wrong: once more at the end of this round (today) */
  var res=pg.querySelector('.ml-res'),d=!ok&&y!=null&&!x.opts?mlDiff(y,x.a):null;res.hidden=false;
  res.innerHTML=(ok?'<b class="ok">✓ Right</b>':'<b class="bad">✗ Not yet</b>')+(d?'<p class="ml-you"><span>You: <span class="ml-d">'+esc(x.stem||'')+d.y+esc(x.tail||'')+'</span></span><span>Right: <span class="ml-d">'+esc(x.stem||'')+d.a+esc(x.tail||'')+'</span></span></p>':'')+
    (!ok&&x.opts?'<p>Answer: <b>'+esc(x.opts[+x.a])+'</b></p>':'')+(x.ex?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+(ok?'<p class="ml-sn">'+(r.gone?'Learned ✓':'Comes back '+mlWhen(r).replace(/^back /,''))+'</p>':'<p class="ml-sn">Once more at the end of this round.</p>')+'<p><button type="button" class="td-btn" data-mlnx="1">Next ▸</button>'+(mlSim(x)?' <button type="button" class="td-btn g" data-mlsim="1">▶ Similar words</button>':'')+'</p>';
  pg.querySelectorAll('.ml-act [data-mlk],.ml-act [data-mls]').forEach(function(b){b.remove()});pg.querySelectorAll('[data-mlo]').forEach(function(b){b.disabled=true;if(+b.dataset.mlo===+x.a)b.classList.add('ok');else if(String(b.dataset.mlo)===String(y))b.classList.add('bad')});
  var inp=pg.querySelector('.ml-in');if(inp){inp.readOnly=true;inp.classList.add(ok?'ok':'bad')}var nx=pg.querySelector('[data-mlnx]');if(nx)try{nx.focus()}catch(e){}}
pg.addEventListener('click',function(e){if(!MLV)return;var t=e.target,c=function(s){return t.closest(s)},li=c('[data-mid]'),id=li&&li.dataset.mid,o,x;
  if(c('[data-mlx]')){MLV=null;renderToday();return}
  if(c('[data-mlback]')){if(MLV.from==='today')MLV=null;else{MLV.rv=null;MLV.fin=0}renderToday();return}
  if(c('[data-mlmore]')){var R0=pg._R||{};mlStartReview(Object.assign({},R0.opt||{},{from:MLV.from}));return}
  if(c('[data-mlses]')){MLV=null;sesStart();return}
  var sm=c('[data-mlsim]');if(sm){var sx=MLV.rv?pg._x:(li&&mlLoad()[li.dataset.mid]);if(sx){var sk=sx.k;openFid('ru',false);whenReady('ru',function(w){return typeof w.__dpSimilar==='function'},function(w){try{w.__dpSimilar(sk)}catch(e){}})}return}
  var wk=c('[data-mlw]');if(wk){mlStartReview({wk:wk.dataset.mlw,from:'log'});return}
  var sn=c('[data-mlsn]');if(sn){var s1=mlSet();s1.n=+sn.dataset.mlsn;mlSetSave(s1);MLV.so=1;renderToday();return}
  var si=c('[data-mliv]');if(si){var s2=mlSet();s2.iv=mlIvOk(si.dataset.mliv.split(','));mlSetSave(s2);MLV.so=1;renderToday();return}
  if(c('[data-mlr]')){mlReview();return}
  if(c('[data-mlcsv]')){mlCSV();return}
  var f=c('[data-mlf]');if(f){MLV.f=f.dataset.mlf;renderToday();return}
  if(MLV.rv){x=pg._x;if(c('[data-mla]')){mlAudio(x);return}
    if(c('[data-mlk]')){var inp=pg.querySelector('.ml-in');mlRvAnswer(mlOk(x,inp.value),inp.value);return}
    var op=c('[data-mlo]');if(op&&!op.disabled){mlRvAnswer(String(op.dataset.mlo)===String(x.a),op.dataset.mlo);return}
    if(c('[data-mls]')){var res=pg.querySelector('.ml-res');res.hidden=false;res.innerHTML='<p>'+mlCtx(x,'show')+'</p>'+(x.ex?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+'<p><button type="button" class="td-btn" data-mlself="1">I knew it</button> <button type="button" class="td-btn g" data-mlself="0">Not yet</button></p>';c('[data-mls]').remove();return}
    var sf=c('[data-mlself]');if(sf){mlRvAnswer(sf.dataset.mlself==='1',null);return}
    if(c('[data-mlnx]')){MLV.rv.i++;mlRvShow();return}return}
  if(!id)return;o=mlLoad();x=o[id];if(!x)return;
  if(c('[data-mla]')){mlAudio(x);return}
  if(c('[data-mle]')){var p=li.querySelector('.ml-ex');if(p)p.remove();else li.querySelector('.ml-act').insertAdjacentHTML('beforebegin','<p class="ml-ex">'+esc(x.ex)+'</p>');return}
  if(c('[data-mln]')){var n=prompt('Note for this mistake (empty to remove):',x.note||'');if(n==null)return;x.note=n.trim();if(!x.note)delete x.note;x.u=Date.now();o[id]=x;mlSave(o);renderToday();return}
  if(c('[data-mlc]')){mlAddCard(x);renderToday();return}
  if(c('[data-mlt0]')){var ev=jget(MLE,[])||[];for(var i=ev.length-1;i>=0;i--){if(ev[i][1]===x.f&&!ev[i][3]&&Math.abs(ev[i][0]-(x.t||0))<1500){ev[i][3]=2;break}}jset(MLE,ev);
    if((x.n||0)>1){x.n--;var hh=x.h||[];for(var j=hh.length-1;j>=0;j--)if(!hh[j][1]){hh.splice(j,1);break}x.st=Math.max(x.st||0,1);x.due=dayN(Date.now())+1;x.u=Date.now();o[id]=x}else o[id]={del:Date.now()};
    mlSave(o);sesToast('Removed from the log (typo)');renderToday();return}});
pg.addEventListener('change',function(e){var q=e.target.closest('[data-mlsel]');if(q){var s=mlSet();s.n=+q.value||0;mlSetSave(s);renderToday();return}
  var a=e.target.closest('[data-mlsnc]'),b=e.target.closest('[data-mlivc]');if(!a&&!b)return;var s3=mlSet();
  if(a){var v=Math.floor(+a.value);if(!(v>0))return;s3.n=Math.min(500,v)}else{var iv=mlIvOk(String(b.value).split(/[^0-9]+/).filter(Boolean));if(!iv.length){b.value='';return}s3.iv=iv}
  mlSetSave(s3);if(MLV)MLV.so=1;renderToday()});
pg.addEventListener('toggle',function(e){var d=e.target;if(MLV&&d.classList&&d.classList.contains('ml-set'))MLV.so=d.open?1:0},true);
pg.addEventListener('change',function(e){if(!MLV)return;var l=e.target.closest('[data-mll]'),t=e.target.closest('[data-mlt]'),g=e.target.closest('[data-mltg]');if(l){MLV.l=l.value;renderToday()}if(t){MLV.ty=t.value;renderToday()}if(g){MLV.tg=g.value;renderToday()}});
pg.addEventListener('keydown',function(e){if(!MLV||!MLV.rv||e.key!=='Enter')return;var nx=pg.querySelector('[data-mlnx]');if(nx){e.preventDefault();nx.click();return}var k=pg.querySelector('[data-mlk]');if(k&&e.target.closest('.ml-in')){e.preventDefault();k.click()}});
function mlTodayHTML(){var o=mlLoad(),S=mlStats(o);if(!S.now&&!S.back&&!S.done)return '';
  return '<button type="button" class="td-rev ml-card" data-mlopen="1"><span class="ml-ic" aria-hidden="true">📒</span><span class="tx"><b>Mistakes log</b><small>'+S.now+' to redo now · '+S.back+' coming back'+(S.flag?' · ⚑ '+S.flag+' repeat':'')+' · '+S.done+' learned</small></span><span class="go" aria-hidden="true">›</span></button>'}
pg.addEventListener('click',function(e){if(e.target.closest('[data-mlopen]'))mlOpen()});

window.__dpToday=function(){LIB=null;MLV=null;EXT=null;setToday(true)};
tb.addEventListener('click',function(){LIB=null;MLV=null;EXT=null;setToday(true)});
addEventListener('keydown',function(e){if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='Digit0'){e.preventDefault();LIB=null;MLV=null;EXT=null;setToday(true)}});
addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='today'){LIB=null;MLV=null;EXT=null;setToday(true)}});
addEventListener('storage',function(){if(todayOn)renderToday()});
/* the app opens on Today, unless it was opened from an app shortcut (?open=…) */
var viaShortcut=false;try{var nv=performance.getEntriesByType('navigation')[0];viaShortcut=!!(nv&&/[?&]open=/.test(nv.name))}catch(e){}
render();if(!viaShortcut)setToday(true);
})();
