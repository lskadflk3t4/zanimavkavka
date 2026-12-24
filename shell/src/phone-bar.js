(function(){
var D=document,body=D.body,bar=D.querySelector('header.bar'),stage=D.getElementById('stage');
if(!bar||!stage)return;
var PHONE=matchMedia('(max-width:640px)');
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- 3. the drill's main button sits in the bottom bar ---------- */
var act=D.createElement('button');act.type='button';act.className='v4act';var menu=D.getElementById('menu');bar.insertBefore(act,menu);
var owner=null,fn=null;
window.__dpBarAct={
  inBar:function(){return PHONE.matches&&!body.classList.contains('dp-focus')&&!body.classList.contains('dp-today')},
  show:function(fid,label,dis,f){var c=curF();if(!c||String(c.dataset.id)!==String(fid))return;owner=fid;fn=f;if(act.textContent!==label)act.textContent=label;act.disabled=!!dis;body.classList.add('v4a')},
  hide:function(fid){if(owner!==fid)return;owner=null;fn=null;body.classList.remove('v4a')}};
act.addEventListener('click',function(){if(fn)try{fn()}catch(e){}});act.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
function repaint(){owner=null;fn=null;body.classList.remove('v4a');var f=curF();if(!f)return;try{if(f.contentWindow.__dpV3Paint)f.contentWindow.__dpV3Paint()}catch(e){}}
addEventListener('drillpack:switch',function(){setTimeout(repaint,60)});
PHONE.addEventListener&&PHONE.addEventListener('change',repaint);
/* avoid an endless loop: the observer above reacts to class changes, so it only repaints when focus/today changed */
(function(){var last='';new MutationObserver(function(){var k=body.classList.contains('dp-focus')+'|'+body.classList.contains('dp-today');if(k===last)return;last=k;setTimeout(repaint,40)}).observe(body,{attributes:true,attributeFilter:['class']})})();

/* ---------- the menu tab in full-screen mode: big, labelled ---------- */
var fs=D.getElementById('fcsShow');if(fs&&!fs.querySelector('.fl')){var sp=D.createElement('span');sp.className='fl';sp.textContent='Menu';fs.appendChild(sp)}

/* ---------- 6. text size in ⋮ (phones too) ---------- */
var Z=[0.8,0.9,1,1.1,1.2,1.35,1.5];
function zcur(){var v=parseFloat(lg('drillpack:shell:zoom'))||1;return Z.indexOf(v)<0?1:v}
function zset(d){var i=Z.indexOf(zcur());if(i<0)i=2;i=d===0?2:Math.max(0,Math.min(Z.length-1,i+d));ls('drillpack:shell:zoom',String(Z[i]));
  [].forEach.call(D.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'zoom'},'*');[].forEach.call(f.contentWindow.document.querySelectorAll('iframe'),function(g){try{g.contentWindow.postMessage({dp:'zoom'},'*')}catch(x){}})}catch(x){}});zpaint()}
function zpaint(){var o=D.querySelector('.v4zoom output');if(o)o.textContent=Math.round(zcur()*100)+' %'}
var look=D.querySelector('.look');
if(look){var z=D.createElement('div');z.className='v4zoom';z.innerHTML='<b>Text size</b><button type="button" data-z="-1" aria-label="Smaller text">A−</button><output></output><button type="button" data-z="1" aria-label="Larger text">A+</button><button type="button" data-z="0" aria-label="Normal size" title="Normal size">↺</button>';
  look.parentNode.insertBefore(z,look.nextSibling);z.addEventListener('click',function(e){var b=e.target.closest('[data-z]');if(b)zset(+b.dataset.z)});zpaint();
  if(menu)menu.addEventListener('click',function(){setTimeout(zpaint,0)})}

/* ---------- 8. gestures: shown once on the phone, and again from ⋮ ---------- */
var gb=D.createElement('div');gb.className='v4g-back';gb.hidden=true;
/* Dec 2026: everything has a button now; the swipes are shortcuts and sit in one last line */
gb.innerHTML='<div class="v4g" role="dialog" aria-modal="true" aria-label="Getting around on the phone"><h2>Getting around on the phone</h2><ul>'+
  '<li><i>▴</i><span>Tap ▴ at the bottom<small>while you work, the bar folds to one row. ▴ opens the menu: the sections of the drill (Nouns, Verbs, Mistakes …) as a row of buttons, the list of drills, sound and settings. Android Back does the same.</small></span></li>'+
  '<li><i>🏳</i><span>Tap the flag or the drill name<small>every language and drill in one list — tap ☆ to pin a drill to Today</small></span></li>'+
  '<li><i>˅</i><span>Full screen<small>hides the bar; tap <b>Menu</b> at the bottom to bring it back</small></span></li>'+
  '<li><i>⇆</i><span>Shortcuts, if you like swiping<small>exercise to the left: next question or skip · to the right: back to the explanation · bottom bar sideways: next or previous section</small></span></li>'+
  '</ul><p style="margin:0 0 12px;color:var(--muted);font-size:.85rem">Swipes on the player and on the main button never count as exercise swipes.</p><button type="button" class="ok">Got it</button></div>';
body.appendChild(gb);
function gOpen(){gb.hidden=false;try{gb.querySelector('.ok').focus()}catch(e){}}
function gClose(){gb.hidden=true;ls('drillpack:shell:gest','1')}
gb.addEventListener('click',function(e){if(e.target===gb||e.target.closest('.ok'))gClose()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&!gb.hidden)gClose()});
if(look){var gbtn=D.createElement('button');gbtn.type='button';gbtn.className='b g';gbtn.textContent='Getting around on the phone';gbtn.style.marginBottom='10px';
  var row=D.createElement('div');row.className='row';row.style.margin='0 0 10px';row.appendChild(gbtn);var zz=D.querySelector('.v4zoom');(zz||look).parentNode.insertBefore(row,(zz||look).nextSibling);
  gbtn.addEventListener('click',function(){var bk=D.getElementById('bkBack');if(bk&&!bk.hidden){bk.click();if(!bk.hidden)bk.hidden=true}setTimeout(gOpen,200)})}
addEventListener('drillpack:switch',function(){if(PHONE.matches&&!lg('drillpack:shell:gest')&&curF())setTimeout(function(){if(!lg('drillpack:shell:gest')&&curF())gOpen()},900)});
})();
