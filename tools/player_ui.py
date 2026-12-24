#!/usr/bin/env python3
"""Adds one shared block to every listening player (Deutsch → Hören and the six 中文 listenings):

  phone   · the part picker is one row: the list of parts and a ⋯ button. Done, Mistakes, My words, Save this recording
            and “All parts” open under it when you tap ⋯ (and close again when you choose something), so the text starts
            near the top of the screen. The ‹ › beside the picker are gone on phones: the player bar has them.
          · the view options (汉字 / Pinyin / EN / Follow …, Transkript / Mitlesen …) live in one “Aa” sheet
            in the player bar, so the strip of chips above the text is gone
  computer · on a wide screen the transcript stays on the left and the exercises sit on the right,
            with the player fixed at the bottom of the column

The block sits between <!-- dp-pui --> markers; run again after editing it:  python3 tools/player_ui.py
"""
import re

FILES = ['zhl', 'zhl2', 'zhmy', 'zhpod', 'zhalien', 'zhfog', 'dehoer']

BLOCK = r'''<!-- dp-pui -->
<style id="dp-pui">
/* phone: words on the buttons under the part picker */
@media (max-width:640px){
  .picker{flex-wrap:wrap!important;row-gap:8px!important}
  .picker select,html .picker>#psel{flex:1 1 0!important;min-width:0!important;order:-2!important;width:auto!important;min-height:46px}
  .picker .nbtn{flex:1 1 auto;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:5px}
  /* one row: the part list and ⋯ — the other buttons wait behind ⋯; ‹ › are in the player bar */
  .picker #prevTop,.picker #nextTop{display:none!important}
  .picker .dpm-more{display:inline-flex!important;flex:0 0 52px!important;order:-1;min-height:46px;font-size:22px;line-height:1;position:relative;padding:0!important}
  .picker .dpm-more[aria-expanded="true"]{border-color:var(--jade,var(--accent,#2f7a5f))!important;color:var(--jade,var(--accent,#2f7a5f))!important}
  .picker .dpm-more.dpm-dot::after{content:"";position:absolute;top:8px;right:9px;width:9px;height:9px;border-radius:50%;background:var(--seal,var(--red,#b4442f))}
  .picker .dpm-br{display:block;flex:0 0 100%;height:0;order:-1}
  html:not(.dpm-open) .picker .nbtn:not(.dpm-more),html:not(.dpm-open) .picker .dpm-br,html:not(.dpm-open) #dpSave,html:not(.dpm-open) #allparts{display:none!important}
  html:not(.dpm-open) .picker{margin-bottom:10px}
  .top .eyebrow{display:none!important}
  .picker .missbtn .ml,.picker .lg{display:inline!important}
  /* the chips moved into the Aa sheet: no strip above the text */
  html.dpv-on .bar{position:static!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;min-height:0!important}
}
.dpm-more,.dpm-br{display:none}
.dpv-aa{display:none;font-weight:700;letter-spacing:-.02em;min-width:44px}
@media (max-width:640px){html.dpv-on .player .dpv-aa{display:inline-flex;align-items:center;justify-content:center}}
.dpv-back{position:fixed;inset:0;z-index:60;background:rgba(10,16,14,.42);display:flex;align-items:flex-end;justify-content:center}
.dpv-back[hidden]{display:none}
.dpv{box-sizing:border-box;width:100%;max-width:560px;max-height:80vh;overflow:auto;overscroll-behavior:contain;background:var(--surface,#fff);color:var(--ink,inherit);
  border-radius:18px 18px 0 0;padding:6px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 34px rgba(0,0,0,.25)}
.dpv-h{display:flex;align-items:center;gap:8px;padding:10px 0 8px;border-bottom:1px solid var(--line);margin-bottom:12px}
.dpv-h b{flex:1;font-size:17px}
.dpv-x{appearance:none;border:0;background:none;color:inherit;font-size:26px;line-height:1;width:44px;height:44px;border-radius:10px;cursor:pointer}
.dpv .toggles{display:flex!important;flex-direction:column;gap:8px;flex-wrap:nowrap!important}
.dpv .tg{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:50px;border-radius:12px!important;padding:8px 14px!important;font-size:15.5px!important;text-align:left;white-space:normal!important}
.dpv .tg[hidden]{display:none!important}
.dpv .tg .lg{display:inline!important}.dpv .tg .sh{display:none!important}
.dpv .tg::after{content:"Off";flex:none;font-size:12.5px;font-weight:700;border-radius:999px;padding:3px 10px;border:1px solid var(--line);color:var(--muted)}
.dpv .tg[aria-pressed="true"]::after{content:"On";background:var(--jade);border-color:var(--jade);color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))))}
.dpv[data-de] .tg::after{content:"Aus"}.dpv[data-de] .tg[aria-pressed="true"]::after{content:"An"}
.dpv .gapbox{display:grid!important;grid-template-columns:1fr 1fr;align-items:center;gap:8px;padding:10px 12px 12px 14px;border:1px solid var(--line);border-radius:12px;font-size:15.5px}
.dpv .gapbox .gl{grid-column:1/-1}
.dpv .gapbox select{width:100%;min-height:42px;font-size:15px}
.dpv-ok{display:block;width:100%;margin-top:14px;min-height:48px;border-radius:12px;border:0;background:var(--jade);color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))));font:600 16px var(--f-ui,system-ui);cursor:pointer}
/* computer, wide screen: transcript left, exercises right, player at the bottom */
html.dp-split .wrap{max-width:min(1400px,calc(100vw - 120px))!important}
html.dp-split #main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 36px;align-items:start;padding-bottom:calc(var(--dps-bot,72px) + 24px)}
html.dp-split #main>.tabpane[data-tab="transcript"],html.dp-split #main>.tabpane[data-tab="tr"]{display:block!important;grid-column:1;grid-row:1;position:sticky;top:12px;
  max-height:calc(100vh - var(--dps-bot,72px) - 28px);overflow:auto;overscroll-behavior:contain;padding-right:14px;border-right:1px solid var(--line)}
html.dp-split #main>.tabpane:not([data-tab="transcript"]):not([data-tab="tr"]){grid-column:2;grid-row:1;min-width:0;overflow-x:auto}
html.dp-split .bar{position:fixed!important;top:auto!important;bottom:0!important;margin:0!important;z-index:30;border-bottom:0!important;border-top:1px solid var(--line);
  border-radius:14px 14px 0 0;box-shadow:0 -8px 20px -14px rgba(0,0,0,.35);box-sizing:border-box}
html.dp-split .dp-khb,html.dp-split .dp-dock{bottom:calc(var(--dps-bot,72px) + 12px)!important}
</style>
<script id="dp-pui-js">
(function(){
var D=document,$=function(id){return D.getElementById(id)},DE=!!$('t-tr'),TR=DE?'tr':'transcript';
function fileKey(){return String(window.__dpFID||D.title||'player')}
var PH=matchMedia('(max-width:640px)'),WIDE=matchMedia('(min-width:1100px) and (hover:hover) and (pointer:fine)');
function lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- phone: one row under the title (part list + ⋯); the rest opens from ⋯ ---------- */
(function(){var pk=D.querySelector('.picker'),ps=$('psel');if(!pk||!ps)return;var H=D.documentElement;
  var mb=D.createElement('button');mb.type='button';mb.className='nbtn dpm-more';mb.textContent='⋯';mb.setAttribute('aria-expanded','false');
  mb.setAttribute('aria-label',DE?'Mehr: erledigt, Fehler, Meine Wörter, speichern, alle Teile':'More: done, mistakes, my words, save, all parts');mb.title=mb.getAttribute('aria-label');
  var br=D.createElement('span');br.className='dpm-br';br.setAttribute('aria-hidden','true');
  pk.insertBefore(mb,ps.nextSibling);pk.insertBefore(br,mb.nextSibling);
  function set(on){H.classList.toggle('dpm-open',!!on);mb.setAttribute('aria-expanded',String(!!on));
    if(on&&PH.matches){var ap=$('allparts');if(ap&&!ap.open&&!lsg('dpui:seen:'+fileKey())){ap.open=true;lss('dpui:seen:'+fileKey(),'1')}}}
  mb.addEventListener('click',function(){set(!H.classList.contains('dpm-open'))});
  /* choosing a part, or opening Mistakes / My words, folds it again */
  D.addEventListener('click',function(e){if(!H.classList.contains('dpm-open')||!PH.matches||!e.target.closest)return;
    if(e.target.closest('#parts a,#parts button,#missBtn,#wordsBtn,.picker .dp-cont'))setTimeout(function(){set(false)},0)},true);
  addEventListener('hashchange',function(){if(PH.matches)set(false)});
  /* a dot on ⋯ while there are mistakes to redo */
  var mn=$('missN');function dot(){mb.classList.toggle('dpm-dot',!!(mn&&/[1-9]/.test(mn.textContent)))}
  if(mn){new MutationObserver(dot).observe(mn,{childList:true,characterData:true,subtree:true});dot()}
})();

/* ---------- phone: view options in one sheet ---------- */
var tg=D.querySelector('.bar .toggles'),pl=D.querySelector('.bar .player');
if(tg&&pl){var home=tg.parentNode;
  var aa=D.createElement('button');aa.type='button';aa.className='nbtn dpv-aa';aa.textContent='Aa';aa.setAttribute('aria-haspopup','dialog');
  aa.setAttribute('aria-label',DE?'Ansicht: Transkript, Mitlesen, Pausen':'View: characters, pinyin, English, follow');aa.title=aa.getAttribute('aria-label');
  var nx=$('nextDock');if(nx&&nx.parentNode===pl)pl.insertBefore(aa,nx);else pl.appendChild(aa);
  var back=D.createElement('div');back.className='dpv-back';back.hidden=true;
  back.innerHTML='<div class="dpv" role="dialog" aria-modal="true" aria-label="'+(DE?'Ansicht':'View')+'"'+(DE?' data-de':'')+'><div class="dpv-h"><b>'+(DE?'Ansicht':'View')+'</b><button type="button" class="dpv-x" aria-label="'+(DE?'Schließen':'Close')+'">×</button></div><div class="dpv-slot"></div><button type="button" class="dpv-ok">'+(DE?'Fertig':'Done')+'</button></div>';
  D.body.appendChild(back);var slot=back.querySelector('.dpv-slot');
  function close(){if(back.hidden)return;back.hidden=true;try{aa.focus({preventScroll:true})}catch(e){}}
  aa.addEventListener('click',function(){back.hidden=false;try{back.querySelector('.dpv-x').focus()}catch(e){}});
  back.addEventListener('click',function(e){if(e.target===back||e.target.closest('.dpv-x,.dpv-ok'))close()});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden){e.stopPropagation();close()}},true);
  function place(){if(PH.matches){D.documentElement.classList.add('dpv-on');if(tg.parentNode!==slot)slot.appendChild(tg)}
    else{close();D.documentElement.classList.remove('dpv-on');if(tg.parentNode!==home)home.appendChild(tg)}}
  place();PH.addEventListener&&PH.addEventListener('change',place)}

/* ---------- computer: transcript and exercises side by side ---------- */
function panes(){return [].slice.call(D.querySelectorAll('#main>.tabpane'))}
function tabs(){return [].slice.call(D.querySelectorAll('#jump .ztab'))}
var bar=D.querySelector('.bar'),wrap=D.querySelector('.wrap');
function dock(){if(!bar)return;if(!D.documentElement.classList.contains('dp-split')){bar.style.left=bar.style.width='';return}
  var r=wrap?wrap.getBoundingClientRect():{left:0,width:innerWidth};bar.style.left=Math.round(r.left)+'px';bar.style.width=Math.round(r.width)+'px';
  D.documentElement.style.setProperty('--dps-bot',bar.offsetHeight+'px')}
var busy=false;
function split(){if(busy)return;busy=true;try{
  var P=panes(),on=WIDE.matches&&P.length>1&&P.some(function(x){return x.dataset.tab===TR});
  D.documentElement.classList.toggle('dp-split',on);
  tabs().forEach(function(b){if(b.dataset.tab===TR){if(b.hidden!==on)b.hidden=on}});
  if(on){var sel=tabs().filter(function(b){return b.getAttribute('aria-selected')==='true'})[0];
    if(!sel||sel.dataset.tab===TR){var o=tabs().filter(function(b){return b.dataset.tab!==TR})[0];
      if(o){if(typeof window.setTab==='function')window.setTab(o.dataset.tab,false);else o.click()}}}
  dock()}finally{busy=false}}
var st=0;function soon(){clearTimeout(st);st=setTimeout(split,30)}
var mo=new MutationObserver(soon);
function watch(){var m=$('main'),j=$('jump');if(m)mo.observe(m,{childList:true});if(j)mo.observe(j,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected']})}
watch();split();window.__dpPui={split:split};
WIDE.addEventListener&&WIDE.addEventListener('change',split);addEventListener('resize',dock);
/* in the left column, “keep the line on screen” scrolls the transcript only, not the page */
var oSIV=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(a){
  if(D.documentElement.classList.contains('dp-split')&&this.closest){var pane=this.closest('#main>.tabpane[data-tab="'+TR+'"]');
    if(pane&&pane!==this){var r=this.getBoundingClientRect(),pr=pane.getBoundingClientRect(),blk=a&&typeof a==='object'?a.block:(a===false?'end':'start');
      if(blk==='nearest'||blk==='center'){if(r.top>=pr.top+pr.height*.15&&r.bottom<=pr.bottom-pr.height*.2)return}
      var d=blk==='start'?r.top-pr.top-8:blk==='end'?r.bottom-pr.bottom+8:(r.top+r.height/2)-(pr.top+pr.height/2);
      if(Math.abs(d)>2)pane.scrollBy({top:d,behavior:(a&&a.behavior)||'auto'});return}}
  return oSIV.apply(this,arguments)};
/* the section links at the top of the transcript (Deutsch) */
D.addEventListener('click',function(e){if(!D.documentElement.classList.contains('dp-split'))return;var b=e.target.closest&&e.target.closest('.bj');if(!b)return;
  var el=$('b'+b.dataset.b);if(!el)return;e.stopPropagation();e.preventDefault();el.scrollIntoView({block:'start',behavior:'smooth'})},true);
})();
</script>
<!-- /dp-pui -->'''

for f in FILES:
    p = f'apps/{f}.html'
    s = open(p, encoding='utf-8').read()
    s = re.sub(r'\n?<!-- dp-pui -->.*?<!-- /dp-pui -->\n?', '\n', s, flags=re.S)
    i = s.rfind('</body>')
    s = (s[:i] + BLOCK + '\n' + s[i:]) if i >= 0 else s + '\n' + BLOCK + '\n'
    open(p, 'w', encoding='utf-8').write(s)
    print(p)
