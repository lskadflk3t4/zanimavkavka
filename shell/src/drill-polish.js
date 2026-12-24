/* Runs inside every drill (added to the page by core.js, after the other helpers). Written as a plain function so it stays readable;
   the bundle carries it as text.  Dec 2026 — phone polish:
   1. the keyboard's Enter key says what it does (✓ in answer fields, 🔍 in search fields) in every drill
   2. the recording that is playing shows on the lock screen and answers to the headset buttons (play / pause, ±10 s, previous / next part)
   3. writing boxes grow with the text, and the big ones fill the screen while you write on a phone */
const DP_POLISH='('+function(FID){
if(window.__dpPolish)return;window.__dpPolish=1;
var D=document;
function SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
var PHONE=matchMedia('(max-width:640px)');

/* ---------- 1. Enter key label ---------- */
var TXT=/^(text|search|)$/;
function hint(el){if(!el||el.tagName!=='INPUT'||el.hasAttribute('enterkeyhint'))return;var t=(el.getAttribute('type')||'').toLowerCase();if(!TXT.test(t))return;
  el.setAttribute('enterkeyhint',t==='search'||/search|find|such|cherch|поиск|искать|найти|搜|查/i.test((el.getAttribute('placeholder')||'')+' '+(el.getAttribute('aria-label')||''))?'search':'done')}
function sweep(){try{[].forEach.call(D.querySelectorAll('input:not([enterkeyhint])'),hint)}catch(e){}}
D.addEventListener('focusin',function(e){hint(e.target)},true);
var st=0;try{new MutationObserver(function(){if(st)return;st=setTimeout(function(){st=0;sweep()},400)}).observe(D.documentElement,{childList:true,subtree:true})}catch(e){}
sweep();

/* ---------- 2. lock screen and headset buttons for the recordings ---------- */
(function(){var MS=navigator.mediaSession;if(!MS||typeof MediaMetadata==='undefined'||FID==='rul')return;   /* the Russian course sets its own */
  var cur=null,lastT='';
  function txt(e){return e?String(e.textContent||'').replace(/\s+/g,' ').trim():''}
  function title(){var ps=D.getElementById('psel'),o=ps&&ps.selectedOptions&&ps.selectedOptions[0];return txt(o)||txt(D.querySelector('h1'))||D.title||''}
  function drill(){var s=SH();try{if(s&&s.__dpNameOf)return s.__dpNameOf(FID)}catch(e){}return D.title||''}
  function art(){try{return [{src:new URL('icons/icon-512.png',D.baseURI).href,sizes:'512x512',type:'image/png'}]}catch(e){return []}}
  function meta(){var t=title();if(t===lastT)return;lastT=t;try{MS.metadata=new MediaMetadata({title:t,artist:drill(),album:'Language Drills',artwork:art()})}catch(e){}}
  function pos(){if(!cur||!isFinite(cur.duration)||!cur.duration||!MS.setPositionState)return;try{MS.setPositionState({duration:cur.duration,playbackRate:cur.playbackRate||1,position:Math.min(cur.currentTime,cur.duration)})}catch(e){}}
  function step(id){var b=D.getElementById(id);if(b&&!b.disabled){b.click();return true}return false}
  function set(a,f){try{MS.setActionHandler(a,f)}catch(e){}}
  function bind(m){if(cur===m){meta();return}cur=m;lastT='';meta();
    set('play',function(){try{cur.play()}catch(e){}});
    set('pause',function(){try{cur.pause()}catch(e){}});
    set('seekbackward',function(d){cur.currentTime=Math.max(0,cur.currentTime-((d&&d.seekOffset)||10));pos()});
    set('seekforward',function(d){cur.currentTime=Math.min(cur.duration||1e9,cur.currentTime+((d&&d.seekOffset)||10));pos()});
    set('seekto',function(d){if(d&&d.seekTime!=null){cur.currentTime=d.seekTime;pos()}});
    var hasNav=!!(D.getElementById('prevDock')||D.getElementById('nextDock'));
    set('previoustrack',hasNav?function(){step('prevDock')||step('prevTop')}:null);
    set('nexttrack',hasNav?function(){step('nextDock')||step('nextTop')}:null)}
  /* only real recordings: a clip of a few seconds (a word, a sound effect) does not take over the lock screen */
  function real(m){return m&&(m.tagName==='AUDIO'||m.tagName==='VIDEO')&&(!isFinite(m.duration)||m.duration>=20)}
  D.addEventListener('play',function(e){var m=e.target;if(!real(m))return;bind(m);try{MS.playbackState='playing'}catch(x){}pos()},true);
  D.addEventListener('pause',function(e){if(e.target===cur)try{MS.playbackState='paused'}catch(x){}},true);
  D.addEventListener('loadedmetadata',function(e){if(e.target===cur){lastT='';meta();pos()}},true);
  D.addEventListener('ratechange',function(e){if(e.target===cur)pos()},true);
  D.addEventListener('seeked',function(e){if(e.target===cur)pos()},true);
  addEventListener('hashchange',function(){if(cur)setTimeout(function(){lastT='';meta()},300)});
})();

/* ---------- 3. writing boxes ---------- */
(function(){
  function base(t){if(t._dpBase==null){var h=t.style.height;t.style.height='';t._dpBase=parseFloat(getComputedStyle(t).minHeight)||t.offsetHeight||0;t.style.height=h}return t._dpBase}
  function fit(t){if(!t||t.tagName!=='TEXTAREA')return;var b=base(t),want=Math.max(b,t._dpFill||0);
    var y=D.scrollingElement?D.scrollingElement.scrollTop:0;t.style.height='auto';var h=Math.max(want,t.scrollHeight+2);t.style.height=h+'px';
    if(D.scrollingElement&&D.scrollingElement.scrollTop!==y)D.scrollingElement.scrollTop=y}
  /* a phone, a box meant for a text (not a single sentence): it takes the screen while you write */
  function big(t){return PHONE.matches&&base(t)>=100}
  /* the drill's own button row that stays above the keyboard, if it has one */
  function dock(){var k=D.querySelector('.dp-kbrow');if(!k)return 0;var r=k.getBoundingClientRect();return r.height&&r.bottom>=innerHeight-4?r.height:0}
  function fill(t){if(!big(t)||D.activeElement!==t)return;
    /* text size (Settings) scales the page: sizes on screen and sizes in the style sheet differ by k */
    var r0=t.getBoundingClientRect(),k=t.offsetHeight?r0.height/t.offsetHeight:1;if(!(k>0.3&&k<3))k=1;
    var room=innerHeight-dock()-140;   /* the line above the box (Listen, the task) stays in view */t._dpFill=Math.max(base(t),Math.round(room/k));fit(t);
    try{var r=t.getBoundingClientRect(),end=innerHeight-dock()-8,S=D.scrollingElement;if(S&&(r.bottom>end||r.top<40))S.scrollTop+=r.bottom-end}catch(e){}}
  D.addEventListener('input',function(e){if(PHONE.matches)fit(e.target)},true);
  D.addEventListener('focusin',function(e){var t=e.target;if(!t||t.tagName!=='TEXTAREA')return;if(big(t)){fill(t);setTimeout(function(){fill(t)},350);setTimeout(function(){fill(t)},900)}else if(PHONE.matches)fit(t)},true);
  D.addEventListener('focusout',function(e){var t=e.target;if(!t||t.tagName!=='TEXTAREA'||!t._dpFill)return;t._dpFill=0;setTimeout(function(){if(D.activeElement!==t)fit(t)},150)},true);
  /* the keyboard opening or closing changes the room there is */
  addEventListener('resize',function(){var t=D.activeElement;if(t&&t.tagName==='TEXTAREA')fill(t)});
})();
}+')(__FID__)';
