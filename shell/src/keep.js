/* Keeping what is saved on this device (Jan 2027).
   Everything a site saves is "best effort" until the browser grants it persistent storage: when the device runs low on space, Chrome deletes all of it
   at once (pictures, recordings, offline files, progress), about five minutes after it was started and also while the app is open. Chrome shows no question for
   persistent storage; it says yes by itself to apps it trusts, for example those allowed to send notifications. So:
   - ⚙ → Updates says whether the saved files are protected and has a button that asks for it (if need be through the notification permission;
     the app never sends a notification);
   - the same offer appears when pictures or recordings are being saved without protection (at most once a day);
   - when the browser did delete everything (shell/store.js notices it), a notice says what is gone. It stays until OK, also after a restart.
   drillpack:shell:kept = {a: recordings saved, p: pictures saved, w: notice to show, d: day of the last offer} */
(function(W){var D=W.document,K='drillpack:shell:kept',S=W.navigator.storage,safe=null,bar=null;
if(!W.caches||!/^https?:$/.test(W.location.protocol))return;
function rd(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}}
function wr(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
async function count(n){try{return (await (await caches.open(n)).keys()).length}catch(e){return 0}}
/* what is saved now; not while a notice waits, which still needs the old numbers */
async function note(){var a=await count('drills-audio-v1'),p=await count('drills-pics-v1'),o=rd();if(o.w||((o.a||0)===a&&(o.p||0)===p))return;
  if(!a&&!p){var st=W.__dpStore;if(st&&st.rescue&&await st.rescue()||rd().w)return}      /* all gone at once: deleted by the browser, or removed by you? */
  o.a=a;o.p=p;wr(o)}

/* ---------- a message that stays until it is answered ---------- */
function say(t,btns){if(bar)bar.remove();bar=D.createElement('div');bar.className='sy-toast dp-keep';bar.setAttribute('role','alert');
  var s=D.createElement('span');s.textContent=t;bar.appendChild(s);var r=D.createElement('span');r.className='kb';bar.appendChild(r);
  btns.forEach(function(x){var b=D.createElement('button');b.type='button';b.textContent=x[0];b.addEventListener('click',function(){if(bar){bar.remove();bar=null}if(x[1])x[1]()});r.appendChild(b)});D.body.appendChild(bar)}

/* ---------- protection ---------- */
async function look(){try{safe=S&&S.persisted?await S.persisted():null}catch(e){safe=null}paint();return safe}
async function ask(){try{safe=S&&S.persist?await S.persist():null}catch(e){}paint();return safe}
/* from a tap only: the browser may show its question about notifications */
async function protect(){if(await ask())return done(true);
  var N=W.Notification;if(N&&N.permission==='default')try{await N.requestPermission()}catch(e){}
  return done(await ask())}
function done(ok){if(ok)say('✓ Protected. The browser will not delete your saved files and progress by itself any more.',[['OK']]);
  else say('The browser did not agree. Install the app on the home screen or allow notifications for it in the browser’s site settings, then try again. Until then, keep a few GB free on this device.',[['OK']]);
  return ok}
function paint(){var b=D.getElementById('updBtn');if(!b||safe===null)return;var s=D.getElementById('keepSt'),t=D.getElementById('keepBtn');
  if(!s){var sec=b.closest('.bk-sec');s=D.createElement('p');s.id='keepSt';s.className='bk-stat';t=D.createElement('button');t.id='keepBtn';t.type='button';t.className='b g';t.textContent='Protect my saved files';
    t.addEventListener('click',protect);sec.appendChild(s);sec.appendChild(t)}
  s.textContent=safe?'✓ Protected: the browser does not delete your saved files and progress by itself.':
    '⚠ Not protected: when this device runs low on space, the browser may delete saved pictures, recordings and progress. If it asks about notifications, tap Allow: that is how Chrome decides which apps to protect. This app never sends any.';
  t.hidden=safe}
/* pictures or recordings are being saved */
async function offer(){if(await ask()!==false)return;var o=rd(),d=new Date().toDateString();if(o.w||o.d===d)return;o.d=d;wr(o);
  say('What you save is not protected: if this device runs low on space, the browser may delete it. If it asks about notifications, tap Allow. This app never sends any.',[['Protect',protect],['Not now']])}
var BTN='#ftsave,#dpSave,[data-sv],[data-svcat]';
function bind(d){if(d.__dpKeep)return;d.__dpKeep=1;d.addEventListener('click',function(e){var b=e.target.closest&&(e.target.closest(BTN)||(/^zhmw/.test(d.defaultView&&d.defaultView.__dpFID||'')&&e.target.closest('#dl')));if(b&&!b.classList.contains('on')&&b.getAttribute('aria-pressed')!=='true')offer()},true)}
function frames(d){bind(d);[].forEach.call(d.querySelectorAll('iframe'),function(f){try{if(f.contentDocument&&f.contentDocument.body)frames(f.contentDocument)}catch(e){}})}
bind(D);setInterval(function(){if(!D.hidden&&safe===false)try{frames(D)}catch(e){}},2000);

/* ---------- it happened ---------- */
function told(){var o=rd();if(!o.w)return;var what=[o.p?'pictures':'',o.a?'recordings':''].filter(Boolean).join(' and ');
  say('The browser deleted '+(what?'the '+what+' saved here':'the files saved here')+(o.w==='start'?', and the progress kept on this device':'')+'. This happens when a device is low on space. '+
    (o.w==='start'?'To get your progress back, connect the sync again (⚙) or restore a backup file. ':W.__dpStore.info().failing?'':'Your progress is safe. ')+'Free a few GB first, then save '+(what?'the '+what:'them')+' again.',
    [['OK',function(){var x=rd();delete x.w;wr(x);note();try{W.dispatchEvent(new Event('dp-wiped-ok'))}catch(e){}}]])}
function wiped(when){var o=rd();if(when==='open'&&!o.a&&!o.p)return;if(o.w!=='start')o.w=when;wr(o);told()}      /* nothing was saved and progress was rescued: nothing to report */
W.addEventListener('dp-wiped',function(e){wiped(e.detail)});

W.__dpKeep={note:note};
(async function(){var st=W.__dpStore;if(st&&st.ready)await st.ready;
  if(st&&st.wiped==='start')wiped('start');else told();
  await note();await look()})();
D.addEventListener('visibilitychange',function(){note();if(!D.hidden)look()});
setInterval(function(){if(!D.hidden)note()},60000);
})(window);
