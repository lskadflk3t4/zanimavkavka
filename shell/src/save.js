/* "Save this recording" (Dec 2026). Nothing is downloaded by itself any more: a recording is played over the internet
   unless you have saved it. The button stands on every recording's own page (the eight listening drills) and, as ⤓,
   in every row of the Listening library; each category there has "Save all …". Saved files go where sw.js looks for them: the cache drills-audio-v1, under the short
   path ("audio-de/01.webm"), so recordings saved by earlier versions count as saved.
   media-size.json ({path: bytes}, made by tools/media_sizes.py) says which files exist and how big they are. */
(function(W){var D=W.document,CACHE='drills-audio-v1';
if(!W.caches||!/^https?:$/.test(W.location.protocol))return;
var SIZE=null,HAVE={},BUSY={},OPEN={},ready=false;
var TX={en:{save:'Save this recording',saved:'Saved on this device',rm:'Remove',sure:'Tap again to remove',busy:'Saving…'},
  de:{save:'Diese Aufnahme speichern',saved:'Auf diesem Gerät gespeichert',rm:'Entfernen',sure:'Zum Entfernen noch einmal tippen',busy:'Wird gespeichert…'},
  fr:{save:'Enregistrer cet audio',saved:'Enregistré sur cet appareil',rm:'Supprimer',sure:'Touchez encore pour supprimer',busy:'Enregistrement…'}};
var FIDS={zhl:'en',zhl2:'en',zhmy:'en',zhpod:'en',zhfog:'en',zhalien:'en',dehoer:'de',rul:'fr'};
function key(p){return new URL(p,D.baseURI).href}
/* the file or files of one recording ("dehoer|s10"); a Russian video lesson has its sound and its picture in two files */
function files(k){var i=k.indexOf('|'),f=k.slice(0,i),p=k.slice(i+1),n=+p,S=SIZE||{};
  if(f==='zhl')return ['audio-'+(n<=68?1:2)+'/'+p+'.webm'];
  if(f==='zhl2')return ['audio-'+(n<=87?3:4)+'/'+p+'.webm'];
  var d={zhmy:5,zhpod:6,zhfog:7,zhalien:8}[f];if(d)return ['audio-'+d+'/'+p+'.webm'];
  if(f==='dehoer')return [S['video-de/'+p+'.mp4']?'video-de/'+p+'.mp4':'audio-de/'+p+'.webm'];
  if(f==='rul'){var a=['audio-ru/'+p+'.mp3'];if(S['video-ru/'+p+'.mp4'])a.push('video-ru/'+p+'.mp4');return a}
  return []}
function has(k){var F=files(k);return F.length>0&&F.every(function(p){return HAVE[p]})}
function bytes(F){return F.reduce(function(a,p){return a+((SIZE||{})[p]||0)},0)}
function mb(n){if(!n)return '';var m=n/1e6;return m>=1000?(m/1000).toFixed(1)+' GB':(m<10?m.toFixed(1):Math.round(m))+' MB'}
function toast(t){var el=D.getElementById('sesT');if(!el){el=D.createElement('div');el.id='sesT';el.className='ses-toast';el.setAttribute('role','status');D.body.appendChild(el)}
  el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2600)}
async function look(){var m={};try{var c=await caches.open(CACHE),b=new URL('./',D.baseURI).href;(await c.keys()).forEach(function(r){if(r.url.indexOf(b)===0)m[decodeURI(r.url.slice(b.length))]=1})}catch(e){}HAVE=m;paint()}
async function getOne(p,tick,sig){var r=await W.fetch(p,{cache:'no-cache',signal:sig});if(r.status!==200)throw new Error('http');
  var tot=+r.headers.get('Content-Length')||0,type=r.headers.get('Content-Type')||(/\.mp4$/.test(p)?'video/mp4':/\.mp3$/.test(p)?'audio/mpeg':'audio/webm'),parts=[],n=0;
  if(r.body&&r.body.getReader){var rd=r.body.getReader();for(;;){var x=await rd.read();if(x.done)break;if(sig&&sig.aborted){rd.cancel().catch(function(){});throw new DOMException('','AbortError')}parts.push(x.value);n+=x.value.length;tick(n)}}
  else{var ab=await r.arrayBuffer();parts.push(ab);n=ab.byteLength}
  if(!n||(tot&&n!==tot))throw new Error('short');                /* a cut-off download is never kept */
  var c=await caches.open(CACHE);await c.put(key(p),new Response(new Blob(parts,{type:type}),{headers:{'Content-Type':type,'Content-Length':String(n)}}));HAVE[p]=1}
/* one recording (all its files); the caller says what went wrong */
async function load(k,sig){var F=files(k).filter(function(p){return !HAVE[p]}),tot=bytes(F),done=0,z=BUSY[k]={pc:0,n:0};paint();
  try{for(var i=0;i<F.length;i++){var got=0;await getOne(F[i],function(n){got=n;z.n=done+n;if(tot){var pc=Math.min(99,Math.floor((done+n)*100/tot));if(pc!==z.pc){z.pc=pc;paint()}}},sig);done+=got}}
  finally{delete BUSY[k];paint()}}
function why(e){return e&&e.name==='QuotaExceededError'?'there is not enough free space on this device':navigator.onLine===false?'you are offline':'the download was interrupted. Try again'}
async function save(k){if(BUSY[k]||has(k))return;
  try{await load(k);toast('Saved. It now plays without internet')}catch(e){toast('Not saved: '+why(e))}}

/* ---------- a whole category, one recording after another ---------- */
var CAT={},ALL=null;              /* CAT: the recordings of each category shown · ALL: the one being saved */
function rest(id){return (CAT[id]||[]).filter(function(k){return !has(k)})}
function sizeOf(K){return bytes(K.reduce(function(a,k){return a.concat(files(k).filter(function(p){return !HAVE[p]}))},[]))}
async function saveAll(id){if(ALL)return;var K=rest(id),lock=null;if(!K.length)return;
  var A=ALL={id:id,name:id.slice(id.indexOf('|')+1),n:K.length,i:0,tot:sizeOf(K),got:0,k:null,ac:new AbortController()},bad=0,row=0,stop='';paint();
  try{var q=navigator.storage&&navigator.storage.estimate&&await navigator.storage.estimate();if(q&&q.quota&&q.quota-q.usage<A.tot)stop='there is not enough free space on this device'}catch(e){}
  try{if(navigator.wakeLock)lock=await navigator.wakeLock.request('screen')}catch(e){}        /* a sleeping phone pauses downloads */
  for(var j=0;j<K.length&&!stop&&!A.ac.signal.aborted;j++){var k=K[j],sz=sizeOf([k]);A.i=j+1;A.k=k;
    while(BUSY[k]&&!A.ac.signal.aborted)await new Promise(function(r){setTimeout(r,300)});                        /* it is being saved by its own button */
    for(var t=0;t<2&&!has(k)&&!A.ac.signal.aborted&&!stop;t++)try{await load(k,A.ac.signal)}
      catch(e){if(A.ac.signal.aborted)break;if((e&&e.name==='QuotaExceededError')||navigator.onLine===false)stop=why(e)}
    if(has(k)){A.got+=sz;row=0}else if(!A.ac.signal.aborted&&!stop){bad++;if(++row>=3)stop='the connection keeps failing. Try again later'}}
  try{if(lock)lock.release()}catch(e){}
  var left=rest(id).length;ALL=null;paint();
  toast(A.ac.signal.aborted?'Stopped. What is already saved stays saved':stop?'Stopped: '+stop:left?left+(left===1?' recording':' recordings')+' could not be saved. Try again':A.name+': all recordings saved')}
function allPc(){var z=ALL&&ALL.k&&BUSY[ALL.k];return ALL&&ALL.tot?Math.min(99,Math.floor((ALL.got+(z?z.n:0))*100/ALL.tot)):0}
function tapAll(id){if(!ready)return;if(ALL){if(ALL.id===id)ALL.ac.abort();return}
  if(rest(id).length){ask=null;saveAll(id);return}
  if(ask==='cat:'+id){ask=null;clearTimeout(askT);drop(CAT[id].reduce(function(a,k){return a.concat(files(k))},[])).then(function(){toast('Removed from this device')});return}
  ask='cat:'+id;clearTimeout(askT);askT=setTimeout(function(){ask=null;paint()},4000);paint()}
function allState(b){var id=b.dataset.svcat,K=CAT[id]||[],R=rest(id),me=ALL&&ALL.id===id,sure=ask==='cat:'+id,on=!R.length,r=K.length===1?' recording':' recordings',L,S,pc=0;
  if(me){pc=allPc();L='Saving '+Math.max(1,ALL.i)+' of '+ALL.n+'…';S=pc+'% · Stop'}
  else if(ALL){L='Saving “'+ALL.name+'” first…';S=''}
  else if(on){L=sure?'Tap again to remove all '+K.length:'All '+K.length+r+' saved';S=sure?'':'Remove'}
  else{L=R.length===K.length?'Save all '+K.length+r:'Save the other '+R.length+(R.length===1?' recording':' recordings');S=mb(sizeOf(R))}
  b.disabled=!ready||!K.length||!!(ALL&&!me);b.classList.toggle('on',on);b.classList.toggle('sure',sure);
  var q=b.children,ic=on?'✓':'⤓';if(q[0].textContent!==ic)q[0].textContent=ic;if(q[1].textContent!==L)q[1].textContent=L;if(q[2].textContent!==S)q[2].textContent=S;q[3].style.width=pc+'%'}
async function drop(F){var c=await caches.open(CACHE);for(var i=0;i<F.length;i++){await c.delete(key(F[i]));delete HAVE[F[i]]}paint();if(W.__dpKeep)W.__dpKeep.note()}
/* saved → the first tap asks, the second one removes */
var ask=null,askT=0;
function tap(k){if(!ready||BUSY[k])return;if(!has(k)){ask=null;save(k);return}
  if(ask===k){ask=null;clearTimeout(askT);drop(files(k)).then(function(){toast('Removed from this device')});return}
  ask=k;clearTimeout(askT);askT=setTimeout(function(){ask=null;paint()},4000);paint()}

/* ---------- Listening library: ⤓ in each row, and what is saved altogether ---------- */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function rowState(b){var k=b.dataset.sv,on=has(k),z=BUSY[k],s=mb(bytes(files(k)));
  b.setAttribute('aria-pressed',String(on));b.classList.toggle('sure',ask===k);b.disabled=!ready;
  var t=z?z.pc+'%':ask===k?'✕':'⤓';if(b.textContent!==t)b.textContent=t;b.classList.toggle('busy',!!z);
  b.title=z?'Saving…':ask===k?'Tap again to remove':on?'Saved on this device · tap to remove':'Save this recording'+(s?' · '+s:'');b.setAttribute('aria-label',b.title)}
function sumHTML(){if(!ready)return '';if(ALL)return '<span>Saving <b>'+esc(ALL.name)+'</b>: '+Math.max(1,ALL.i)+' of '+ALL.n+' · '+allPc()+'%</span><button type="button" data-svstop="1">Stop</button>';var P=Object.keys(HAVE);
  if(!P.length)return '<span>Recordings play over the internet. Tap ⤓ next to one to save it for offline use.</span>';
  var n=P.filter(function(p){return !/^video-ru\//.test(p)||!HAVE[p.replace('video-ru','audio-ru').replace('.mp4','.mp3')]}).length,s=mb(bytes(P));
  return '<span>⤓ <b>'+n+(n===1?' recording':' recordings')+'</b> saved on this device'+(s?' · '+s:'')+'</span><button type="button" data-svall="1">'+(ask==='*'?'Tap again to remove all':'Remove all')+'</button>'}
W.__dpSave={cat:function(id,keys){CAT[id]=keys;return '<button type="button" class="lib-svall" data-svcat="'+esc(id)+'" disabled><span class="i" aria-hidden="true">⤓</span><span class="l"></span><span class="r"></span><span class="p"></span></button>'},row:function(k){return '<button type="button" class="lib-sv" data-sv="'+esc(k)+'">⤓</button>'},sum:function(){return '<div class="lib-saved" data-svsum="1">'+sumHTML()+'</div>'},paint:function(){paint()},files:files,has:has};
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sv]');if(b){e.stopPropagation();e.preventDefault();tap(b.dataset.sv);return}
  b=e.target.closest&&e.target.closest('[data-svcat]');if(b){e.stopPropagation();tapAll(b.dataset.svcat);return}
  if(e.target.closest&&e.target.closest('[data-svstop]')){e.stopPropagation();if(ALL)ALL.ac.abort();return}
  if(e.target.closest&&e.target.closest('[data-svall]')){e.stopPropagation();if(ask==='*'){ask=null;clearTimeout(askT);drop(Object.keys(HAVE)).then(function(){toast('All recordings removed from this device')})}
    else{ask='*';clearTimeout(askT);askT=setTimeout(function(){ask=null;paint()},4000);paint()}}},true);

/* ---------- the button on the recording's own page ---------- */
var CSS='.dp-save{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:8px 0 0;min-height:44px;padding:8px 14px;border-radius:10px;font:inherit;font-size:.92rem;text-align:left;cursor:pointer;position:relative;overflow:hidden;background:var(--card,var(--surface,transparent));color:inherit;border:1px solid var(--line,rgba(128,128,128,.4))}'+
  '.dp-save .i{font-weight:800;font-size:1.15em;line-height:1;color:var(--dps,#4b8735)}.dp-save .l{flex:1;min-width:0}.dp-save .r{opacity:.75;font-size:.86em;white-space:nowrap}'+
  '.dp-save .p{position:absolute;left:0;bottom:0;height:3px;background:#4b8735;width:0}.dp-save.on{border-color:#4b8735}.dp-save.sure{border-color:#b3402c}.dp-save:focus-visible{outline:3px solid #4b8735;outline-offset:2px}'+
  '#t-text .dp-save{margin:0 0 12px}';
function wins(){var out=[];function add(f){try{var w=f.contentWindow,id=String(w.__dpFID||'').split('-')[0];if(FIDS[id]&&w.document.body)out.push([id,w]);[].forEach.call(w.document.querySelectorAll('iframe'),add)}catch(e){}}
  [].forEach.call(D.querySelectorAll('#stage iframe'),function(f){if(!f.hidden)add(f)});return out}
function cur(id,w){var d=w.document;if(id==='rul'){var m=/^#l\/(.+)$/.exec(w.location.hash||'');return m?decodeURIComponent(m[1]):''}
  var s=d.getElementById('psel');return s&&s.value||''}
function page(id,w){var d=w.document,b=d.getElementById('dpSave'),p=cur(id,w);
  if(!b){if(!p)return;var at=id==='rul'?d.querySelector('#t-text .tools'):d.querySelector('.picker');if(!at)return;
    var st=d.createElement('style');st.textContent=CSS;d.head.appendChild(st);
    b=d.createElement('button');b.type='button';b.id='dpSave';b.className='dp-save';b.innerHTML='<span class="i" aria-hidden="true"></span><span class="l"></span><span class="r"></span><span class="p"></span>';
    b.addEventListener('click',function(e){e.stopPropagation();if(b.dataset.k)tap(b.dataset.k)});at.parentNode.insertBefore(b,at.nextSibling)}
  b.hidden=!p||!ready;if(b.hidden){b.style.display='none';return}b.style.display='';
  var k=id+'|'+p,T=TX[FIDS[id]],z=BUSY[k],on=has(k),sure=ask===k,s=mb(bytes(files(k))),sig=[k,on,sure,z?z.pc:'',s].join();
  if(b.dataset.sig===sig)return;b.dataset.sig=sig;b.dataset.k=k;b.classList.toggle('on',on);b.classList.toggle('sure',sure);
  var q=b.children;q[0].textContent=on?'✓':'⤓';q[1].textContent=z?T.busy:sure?T.sure:on?T.saved:T.save;q[2].textContent=z?z.pc+'%':sure?'':on?T.rm:s;q[3].style.width=z?z.pc+'%':'0'}
function paint(){[].forEach.call(D.querySelectorAll('[data-sv]'),rowState);[].forEach.call(D.querySelectorAll('[data-svcat]'),allState);
  [].forEach.call(D.querySelectorAll('[data-svsum]'),function(e){var h=sumHTML();if(e._h!==h){e._h=h;e.innerHTML=h}});
  wins().forEach(function(x){try{page(x[0],x[1])}catch(e){}})}
setInterval(function(){if(!D.hidden)wins().forEach(function(x){try{page(x[0],x[1])}catch(e){}})},600);   /* another recording was opened */
/* rows are drawn by today.js */
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){var n=ms[i].addedNodes[j];
  if(n.nodeType===1&&(n.matches('[data-svsum],[data-sv],[data-svcat]')||n.querySelector('[data-sv],[data-svsum],[data-svcat]'))){paint();return}}}).observe(D.body,{childList:true,subtree:true});
D.addEventListener('visibilitychange',function(){if(!D.hidden&&!Object.keys(BUSY).length)look()});
W.fetch('media-size.json').then(function(r){return r.json()}).catch(function(){return {}}).then(function(j){SIZE=j;return look()}).then(function(){ready=true;paint()});
})(window);
