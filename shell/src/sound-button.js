/* The speaker button in the bar (computer: top right; phone: bottom bar, next to ⚙): sound on or off for the whole program. The switch itself is sound.js. */
(function(){var D=document,m=D.getElementById('menu'),K='drillpack:shell:sound';if(!m||!window.__dpSound)return;
var b=D.createElement('button');b.type='button';b.id='snd';b.className='menu snd';
var S='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fill-opacity=".16"/>';
var ON=S+'<path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',OFF=S+'<path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
function paint(){var o=window.__dpSound.off();b.innerHTML=o?OFF:ON;b.classList.toggle('is-off',o);b.setAttribute('aria-pressed',String(o));b.setAttribute('aria-label','Sound off');b.title=(o?'Sound is off. Turn it on':'Turn all sound off')+' (Alt+M)'}
var t=null,tm=0;
function toast(text,btn){if(!t){t=D.createElement('div');t.className='snd-t';t.setAttribute('role','status');D.body.appendChild(t);t.addEventListener('click',function(e){if(e.target.closest('button'))toggle()})}
  t.innerHTML='<span></span>'+(btn?'<button type="button">Turn on</button>':'');t.firstChild.textContent=text;t.hidden=false;clearTimeout(tm);tm=setTimeout(function(){t.hidden=true},btn?5000:1800)}
function toggle(){var o=!window.__dpSound.off();try{localStorage.setItem(K,o?'off':'on')}catch(e){}window.__dpSound.apply();paint();toast(o?'Sound off everywhere':'Sound on',false)}
window.__dpSoundToggle=toggle;b.addEventListener('click',toggle);
var last=0;addEventListener('message',function(e){if(!e.data||e.data.dp!=='muted'||!window.__dpSound.off()||Date.now()-last<45000)return;last=Date.now();toast('Sound is off',true)});
m.parentNode.insertBefore(b,m);
/* the saved choice arrives with the database a moment after the start */
(window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){window.__dpSound.apply();paint()});paint()})();
