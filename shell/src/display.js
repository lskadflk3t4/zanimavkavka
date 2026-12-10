/* Settings → Display: everything about the look of the program in one place (the buttons that were spread over the top bar live here now) */
(function(){var D=document,look=D.querySelector('.bk .look');if(!look)return;
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var box=D.createElement('div');box.className='v6disp';
box.innerHTML='<div class="v6row v6desk"><b>Side menu<small>languages and drills on the left</small></b><button type="button" class="v6sw" role="switch" data-sw="side"></button></div>'+
  '<div class="v6row v6desk"><b>Key hints in drills<small>the strip of keyboard keys at the bottom</small></b><button type="button" class="v6sw" role="switch" data-sw="kh"></button></div>'+
  '<div class="v6row v6desk"><b>Keyboard shortcuts<small>? in a drill · Ctrl+K jumps to any drill, part or section · Alt+G 💡 grammar (中文, Deutsch, Русский)</small></b><button type="button" class="b g" data-keys="1" style="min-height:36px;padding:0 14px">Show</button></div>';
var anchor=D.querySelector('.bk .v4zoom')||look;anchor.parentNode.insertBefore(box,anchor.nextSibling);
function paint(){box.querySelector('[data-sw="side"]').setAttribute('aria-checked',String(lg('drillpack:shell:side')!=='off'));
  box.querySelector('[data-sw="kh"]').setAttribute('aria-checked',String(lg('drillpack:shell:khints')!=='0'))}
box.addEventListener('click',function(e){var s=e.target.closest('[data-sw]'),k=e.target.closest('[data-keys]');
  if(k){var bk=D.getElementById('bkClose');if(bk)bk.click();setTimeout(function(){if(window.__dpKeys)window.__dpKeys()},150);return}
  if(!s)return;var on=s.getAttribute('aria-checked')!=='true';
  if(s.dataset.sw==='side'){ls('drillpack:shell:side',on?'on':'off');var b=D.querySelector(on?'.v3open':'.v3side .v3x');if(b)b.click()}
  if(s.dataset.sw==='kh'){ls('drillpack:shell:khints',on?'1':'0');[].forEach.call(D.querySelectorAll('#stage iframe'),function(f){try{var x=f.contentDocument.querySelector('.dp-khb');if(x&&!on)x.hidden=true}catch(e){}})}
  paint()});
var m=D.getElementById('menu');if(m)m.addEventListener('click',function(){setTimeout(paint,0)});paint()})();
