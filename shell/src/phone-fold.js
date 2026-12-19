(function(){
var D=document,body=D.body,stage=D.getElementById('stage'),bar=D.querySelector('header.bar');if(!stage||!bar)return;
var PHONE=matchMedia('(max-width:640px)');
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
var row=D.createElement('div');row.className='v5f v5n';row.setAttribute('role','toolbar');row.setAttribute('aria-label','Drill controls');
row.innerHTML='<button type="button" class="v5up" aria-label="Show the menu"><b aria-hidden="true">▴</b><span class="v5w"></span></button><button type="button" class="v5go"></button>';
bar.parentNode.insertBefore(row,bar.nextSibling);
var up=row.firstChild,goB=row.lastChild,act=D.querySelector('.v4act');
function folded(){return body.classList.contains('v5fold')}
function where(){var d=D.querySelector('#nav2 .n2d span'),s=D.querySelector('#nav2 .n2p .n2l'),t=D.querySelector('#nav2 .n2t');var f=curF();
  var a=d?d.textContent:(t?t.textContent:(f&&window.__dpNameOf?window.__dpNameOf(f.dataset.id):''));return a+(s&&s.textContent?' · '+s.textContent:'')}
function sync(){var on=body.classList.contains('v4a')&&act;row.classList.toggle('v5n',!on);
  if(on){if(goB.textContent!==act.textContent)goB.textContent=act.textContent;goB.disabled=act.disabled}
  var w=where();var sp=up.querySelector('.v5w');if(sp.textContent!==w)sp.textContent=w;up.title=w?'Menu · '+w:'Menu'}
goB.addEventListener('click',function(){if(act)act.click()});
if(act)new MutationObserver(sync).observe(act,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});
new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']});
var n2=D.getElementById('nav2');if(n2)new MutationObserver(sync).observe(n2,{childList:true,subtree:true,characterData:true});

/* ---------- fold / unfold ---------- */
function fold(){if(!PHONE.matches||!curF()||folded())return;body.classList.add('v5fold');body.classList.remove('v5open');sync();
  /* on the Word formation page Back goes straight to the drill, so the fold is no step of its own there */
  try{var s=history.state||{};if(!s.v5f)history[s.dpAlt?'replaceState':'pushState'](Object.assign({},s,{v5f:1}),'')}catch(e){}}
function unfold(){if(!folded())return;body.classList.remove('v5fold');body.classList.add('v5open');setTimeout(function(){body.classList.remove('v5open')},300)}
window.__dpFold=fold;window.__dpUnfold=unfold;
up.addEventListener('click',unfold);
/* swipe up on the row also brings the menu */
var y0=null;row.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
row.addEventListener('touchmove',function(e){if(y0!=null&&y0-e.touches[0].clientY>18){y0=null;unfold()}},{passive:true});
row.addEventListener('touchend',function(){y0=null},{passive:true});
/* Android back: first the folded menu comes up, then back steps as before */
addEventListener('popstate',function(e){if(folded()&&!(e.state&&e.state.v5f))unfold()});
/* fold again after choosing: another drill, another section, or a tap in the exercise */
addEventListener('drillpack:switch',function(){setTimeout(function(){if(curF()&&!body.classList.contains('dp-today'))fold()},120)});
D.addEventListener('click',function(e){if(folded())return;if(e.target.closest&&e.target.closest('#nav2 .n2x,.n2m button[data-s],.n2m button[data-m]'))setTimeout(fold,250)},true);
function hookFrame(f){try{var d=f.contentDocument;if(!d||d._v5)return;d._v5=1;d.addEventListener('pointerdown',function(){if(!folded()&&PHONE.matches)setTimeout(fold,60)},true)}catch(e){}}
function hookAll(){[].forEach.call(stage.querySelectorAll('iframe'),function(f){hookFrame(f);if(!f._v5l){f._v5l=1;f.addEventListener('load',function(){hookFrame(f)})}})}
new MutationObserver(hookAll).observe(stage,{childList:true});hookAll();addEventListener('drillpack:switch',function(){setTimeout(hookAll,300)});
PHONE.addEventListener&&PHONE.addEventListener('change',function(){if(!PHONE.matches)body.classList.remove('v5fold')});
/* first start straight into a drill (app shortcut) */
setTimeout(function(){if(curF()&&!body.classList.contains('dp-today'))fold()},1500);
sync();
})();
