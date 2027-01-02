/* dp-store — where your progress lives.
   Progress ("drillpack:…" keys) is kept in IndexedDB, which has far more room than localStorage
   and is not shared with the small localStorage quota of the other apps on this address.
   Reads are instant from memory; every change is written to the database within a moment. Phones sometimes
   close the database connection while the app is in the background: the next save then reconnects on its own,
   and a warning appears only if saving still fails after a few tries (or the device is out of space). Small display settings ("drillpack:shell:…",
   "drillpack:dp:…") are also kept in localStorage so they can be read before the database opens.
   The GitHub sync key is kept in its own place in the database: it is no longer in localStorage,
   in backups or in the list of saved keys. */
(function(){
var RL;try{RL=window.localStorage}catch(e){RL=null}
var PFX='drillpack:',MIRROR=/^drillpack:(shell|dp):/,SECRET={'dpsync:gh':1},DEL={},FLAG='drillpack:shell:idb',OLDNAMES=['ruth','motion','denat','frnat','ennat','deff','ruff','zhff'];
var mem=new Map(),queue=new Map(),secrets={},keyCache=null,db=null,mode='ls',timer=0,failing=false,lastErr='',migrating=false,fails=0,reopening=null;
function isP(k){return typeof k==='string'&&k.indexOf(PFX)===0}
function rlGet(k){try{return RL?RL.getItem(k):null}catch(e){return null}}
function rlSet(k,v){try{if(RL){RL.setItem(k,v);return true}}catch(e){}return false}
function rlDel(k){try{if(RL)RL.removeItem(k)}catch(e){}}
function rlKeys(){var a=[];try{for(var i=0;RL&&i<RL.length;i++){var k=RL.key(i);if(k!=null)a.push(k)}}catch(e){}return a}

/* 1. right away: whatever localStorage holds (all progress on the first run, settings afterwards) */
rlKeys().forEach(function(k){if(isP(k))mem.set(k,rlGet(k))});
var wasMigrated=rlGet(FLAG)==='1';

/* ---------- warning when progress cannot be saved ---------- */
var bar=null;
function warn(on,why){failing=on;lastErr=why||lastErr;
  var put=function(){if(!document.body)return setTimeout(put,50);
    if(!on){if(bar)bar.hidden=true;return}
    if(!bar){bar=document.createElement('div');bar.id='dpSaveWarn';bar.setAttribute('role','alert');
      bar.style.cssText='position:fixed;left:50%;top:max(10px,env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:200;max-width:min(560px,calc(100vw - 20px));'+
        'background:#b4442f;color:#fff;border-radius:12px;padding:10px 12px 10px 14px;box-shadow:0 10px 28px rgba(0,0,0,.28);font:600 14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;gap:10px;align-items:center';
      bar.innerHTML='<span style="flex:1"></span><button type="button" style="appearance:none;border:1.5px solid #fff;background:none;color:#fff;border-radius:8px;min-height:34px;padding:0 10px;font:inherit;cursor:pointer">OK</button>';
      bar.lastChild.addEventListener('click',function(){bar.hidden=true});document.body.appendChild(bar)}
    bar.firstChild.textContent=lastErr==='quota'
      ?'⚠ This device is out of storage space, so your latest progress could not be saved. Free some space, then keep going — the app will try again. To be safe, make a backup (⋮ → Backup).'
      :lastErr==='open'
      ?'⚠ Your saved progress could not be opened on this device. Please reload the page. Nothing you do now will be saved until then.'
      :'⚠ Your latest progress could not be saved on this device. The app keeps trying; to be safe, make a backup (⋮ → Backup).';
    bar.hidden=false};
  put()}

/* ---------- the database ---------- */
function openDB(){return new Promise(function(res,rej){var rq;
  try{rq=indexedDB.open('language-drills',1)}catch(e){return rej(e)}
  rq.onupgradeneeded=function(){var d=rq.result;['kv','meta','secret'].forEach(function(n){if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};
  rq.onsuccess=function(){res(rq.result)};rq.onerror=function(){rej(rq.error)};rq.onblocked=function(){rej(new Error('blocked'))}})}
function withTimeout(p,ms){return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},ms)})])}
function loadAll(d){return new Promise(function(res,rej){var out={keys:[],vals:[],sk:[],sv:[]};
  var tx=d.transaction(['kv','meta','secret'],'readonly'),kv=tx.objectStore('kv'),sc=tx.objectStore('secret');
  kv.getAllKeys().onsuccess=function(e){out.keys=e.target.result};kv.getAll().onsuccess=function(e){out.vals=e.target.result};
  sc.getAllKeys().onsuccess=function(e){out.sk=e.target.result};sc.getAll().onsuccess=function(e){out.sv=e.target.result};
  tx.objectStore('meta').get('migrated').onsuccess=function(e){out.migrated=e.target.result};
  tx.oncomplete=function(){res(out)};tx.onerror=tx.onabort=function(){rej(tx.error)}})}

var ready=(async function(){
  if(!('indexedDB' in window))return false;
  var d=null;
  /* some Safari versions never answer the first open: try twice before giving up */
  for(var t=0;t<2&&!d;t++){try{d=await withTimeout(openDB(),t?6000:3000)}catch(e){d=null}}
  if(!d){if(wasMigrated){mode='broken';warn(true,'open')}return false}
  var all;try{all=await loadAll(d)}catch(e){if(wasMigrated){mode='broken';warn(true,'open')}return false}
  attach(d);mode='idb';
  all.sk.forEach(function(k,i){secrets[k]=all.sv[i]});
  var inDB=new Set(all.keys);
  all.keys.forEach(function(k,i){mem.set(k,all.vals[i])});           /* the database is the record */
  mem.forEach(function(v,k){if(!inDB.has(k))queue.set(k,v)});         /* first run, or written by an older copy of the app: adopt */
  /* the GitHub key moves out of localStorage */
  Object.keys(SECRET).forEach(function(k){var v=rlGet(k);if(v!=null){if(secrets[k]==null)secrets[k]=v;putSecret(k,secrets[k]).then(function(){rlDel(k)})}});
  migrating=!all.migrated;keyCache=null;
  if(wasMigrated&&!all.migrated)wiped('start');                     /* this device had a database and now it is an empty one */
  /* eight drills used to save under a name without "drillpack:", so their progress was never synced or backed up: move it (Dec 2026) */
  var moved=OLDNAMES.filter(function(f){var o=rlGet(f+'-v1'),k=PFX+f+':'+f+'-v1';if(o==null)return false;if(!mem.has(k)){mem.set(k,o);queue.set(k,o)}return true});
  if(await flush())moved.forEach(function(f){rlDel(f+'-v1')});
  return true})();

/* the connection can be closed by the browser (app in the background, low memory, storage settings): forget it, open a new one */
function attach(d){db=d;d.onversionchange=function(){try{d.close()}catch(e){}if(db===d)db=null};d.onclose=function(){if(db===d)db=null;setTimeout(rescue,400)}}
/* When a device runs low on storage the browser deletes everything a site has saved (database, pictures, recordings, offline files), even while the
   app is open. Only localStorage stays. The mark "migrated" goes with the database, so a database without it is a new, empty one:
   what is in memory is then written back at once, and the app says what happened (shell/src/keep.js). */
function wiped(when){store.wiped=when;try{window.dispatchEvent(new CustomEvent('dp-wiped',{detail:when}))}catch(e){}}
var rescuing=null;
function rescue(){if(mode!=='idb')return Promise.resolve(false);if(rescuing)return rescuing;
  rescuing=(async function(){if(!db&&!(await reopen()))return false;
    var mark=await new Promise(function(res,rej){var tx=db.transaction('meta','readonly'),rq=tx.objectStore('meta').get('migrated');rq.onsuccess=function(){res(rq.result)};tx.onerror=tx.onabort=function(){rej(tx.error)}});
    if(mark||migrating)return false;
    migrating=true;mem.forEach(function(v,k){if(!queue.has(k))queue.set(k,v)});
    await Promise.all(Object.keys(secrets).map(function(k){return putSecret(k,secrets[k])}));
    await flush();wiped('open');return true})().catch(function(){return false});
  rescuing.then(function(){rescuing=null});return rescuing}
function reopen(){if(reopening)return reopening;
  var old=db;db=null;if(old)try{old.close()}catch(e){}
  reopening=(async function(){for(var t=0;t<3;t++){try{attach(await withTimeout(openDB(),4000+t*4000));return true}catch(e){await new Promise(function(r){setTimeout(r,1200)})}}return false})();
  reopening.then(function(){reopening=null},function(){reopening=null});return reopening}

function putSecret(k,v){return new Promise(function(res){if(!db)return res(false);try{var tx=db.transaction('secret','readwrite');
  if(v==null)tx.objectStore('secret').delete(k);else tx.objectStore('secret').put(v,k);tx.oncomplete=function(){res(true)};tx.onerror=tx.onabort=function(){res(false)}}catch(e){res(false)}})}

function flush(){
  if(mode!=='idb'||(!queue.size&&!migrating))return Promise.resolve(true);
  if(!db)return reopen().then(function(ok){if(ok&&db)return write();failed(null);return false});
  return write()}
function write(){return new Promise(function(res){
  var batch=queue,mig=migrating;queue=new Map();var tx;
  function fail(e){batch.forEach(function(v,k){if(!queue.has(k))queue.set(k,v)});     /* keep every change for the next try */
    failed(e);res(false)}
  try{tx=db.transaction(['kv','meta'],'readwrite')}catch(e){db=null;return fail(e)}    /* connection closed: reconnect on the next try */
  try{var st=tx.objectStore('kv');batch.forEach(function(v,k){if(v===DEL)st.delete(k);else st.put(v,k)});
    if(mig)tx.objectStore('meta').put(Date.now(),'migrated')}
  catch(e){try{tx.abort()}catch(x){}tx.onerror=tx.onabort=null;return fail(e)}
  tx.oncomplete=function(){fails=0;if(failing)warn(false);
    if(mig){migrating=false;rlSet(FLAG,'1');
      /* progress now lives in the database: free the shared localStorage (keep only the small settings) */
      rlKeys().forEach(function(k){if(isP(k)&&!MIRROR.test(k)&&k!==FLAG)rlDel(k)})}
    res(true)};
  tx.onerror=tx.onabort=function(){fail(tx.error)}})}
/* a failed save: out of space → say so at once; anything else → reconnect and try again, quietly at first */
function failed(e){fails++;
  var quota=e&&(e.name==='QuotaExceededError'||/quota/i.test(e.message||''));
  if(!quota)db=null;
  if(quota||fails>=3)warn(true,quota?'quota':'');
  retry()}
var rt=0;function retry(){clearTimeout(rt);rt=setTimeout(flush,Math.min(30000,1000*Math.pow(2,Math.min(fails,5))))}
/* written a quarter of a second after the first change. (Until 24 Dec 2026 every further change put the write off again, so while drills kept
   saving, for example during Today's background count, nothing reached the database and closing the app then could lose it.) */
function schedule(){if(mode!=='idb'||timer)return;timer=setTimeout(function(){timer=0;flush()},250)}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'||queue.size||failing)flush()});   /* back in the app: catch up at once */
addEventListener('pagehide',function(){flush()});

/* ---------- other open windows of the app stay in step ---------- */
var bc=null;try{bc=new BroadcastChannel('language-drills-store')}catch(e){}
if(bc)bc.onmessage=function(e){var m=e.data;if(!m||typeof m.k!=='string'||!isP(m.k))return;
  if(m.v===null){if(mem.delete(m.k))keyCache=null}else{if(!mem.has(m.k))keyCache=null;mem.set(m.k,String(m.v))}
  if(markKind(m.k))tell(m.k)};

/* ---------- marked words: every word is kept on its own ----------
   The lists of words marked in the listenings (Chinese, German, Russian) and the saved phrases are changed on several
   devices and by several drills. Next to each list a small log ("drillpack:marklog:…") notes when each entry last
   changed, or (as a negative time) when it was removed. Two copies of a list are then combined entry by entry:
   a word only disappears when you removed it yourself, never because another copy of the list did not have it yet. */
var LOGP=PFX+'marklog:';
function markKind(k){return /^drillpack:[^:]+:(zhl|dh)-words$/.test(k)?'map':/^drillpack:phrases:[a-z]+$/.test(k)?'items':k==='drillpack:rul:ruLearn.vocab.v1'?'list':null}
function logKey(k){return LOGP+k.slice(PFX.length)}
function listKey(k){return isP(k)&&k.indexOf(LOGP)===0?PFX+k.slice(LOGP.length):k}
function isMark(k){return isP(k)&&!!markKind(listKey(k))}
function obj(s){try{var o=JSON.parse(s);return o&&typeof o==='object'?o:null}catch(e){return null}}
function lemKey(l){return String(l).toLowerCase().replace(/ё/g,'е')}
function toMap(kind,s){var o=s==null?null:obj(s),m=new Map();if(!o)return m;
  if(kind==='list'){if(Array.isArray(o))o.forEach(function(r){if(r&&r.lemma!=null&&!m.has(lemKey(r.lemma)))m.set(lemKey(r.lemma),r)});return m}
  if(kind==='items')o=o.items||{};if(Array.isArray(o))return m;
  Object.keys(o).forEach(function(w){if(o[w]&&typeof o[w]==='object')m.set(w,o[w])});return m}
function fromMap(kind,m){if(kind==='list'){var a=Array.from(m.values());a.sort(function(x,y){return (+y.added||0)-(+x.added||0)});return JSON.stringify(a)}
  var o={};m.forEach(function(r,w){o[w]=r});return JSON.stringify(kind==='items'?{v:1,items:o}:o)}
function sameMap(a,b){if(a.size!==b.size)return false;var ok=true;a.forEach(function(r,w){if(ok&&(!b.has(w)||(r!==b.get(w)&&JSON.stringify(r)!==JSON.stringify(b.get(w)))))ok=false});return ok}
function born(r){return +r.t||+r.added||0}
/* the state of one entry in one copy: {t: when, r: the entry, or null when removed}; null = this copy knows nothing about it */
function entry(m,log,w){var r=m.get(w),l=+log[w]||0;
  if(r){var b=born(r);return l<0&&b<=-l?{t:-l,r:null}:{t:Math.max(l,b),r:r}}
  return l<0?{t:-l,r:null}:null}
function better(x,y){if(!x||!y)return x||y;if(x.t!==y.t)return x.t>y.t?x:y;if(!x.r||!y.r)return x.r?x:y;
  var p=function(r){var s=r.srs||r;return [+s.n||0,+s.b||+r.box||0,+s.k||0,+s.d||+s.due||0]},a=p(x.r),b=p(y.r);   /* same moment: the one practised more */
  for(var i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i]?x:y;
  return JSON.stringify(x.r)>=JSON.stringify(y.r)?x:y}
/* combine this copy (v, log) with another one (v2, log2); gives back the other copy's own text when nothing differs from it */
function mergeMarks(k,v,log,v2,log2){var kind=markKind(k),A=toMap(kind,v),B=toMap(kind,v2),la=obj(log)||{},lb=obj(log2)||{},M=new Map(),L={},seen={};
  [Array.from(B.keys()),Array.from(A.keys()),Object.keys(lb),Object.keys(la)].forEach(function(ks){ks.forEach(function(w){if(seen['$'+w])return;seen['$'+w]=1;
    var e=better(entry(B,lb,w),entry(A,la,w));if(!e)return;
    if(!e.r)L[w]=-e.t;else{M.set(w,e.r);if(e.t>born(e.r))L[w]=e.t}})});
  var pick=function(same,other,own,make){return same(other)?other:same(own)?own:make()};
  var eqL=function(s){var o=obj(s)||{},x=Object.keys(o),y=Object.keys(L);return x.length===y.length&&y.every(function(w){return o[w]===L[w]})};
  return {v:pick(function(s){return s==null?!M.size:sameMap(M,toMap(kind,s))},v2,v,function(){return fromMap(kind,M)}),
    log:pick(eqL,log2,log,function(){return JSON.stringify(L)}),changed:!sameMap(M,A)}}
/* a drill saved a list: note which entries it added, changed or removed */
function noteMarks(k,old,v){var kind=markKind(k),A=toMap(kind,old),B=toMap(kind,v),lk=logKey(k),L=obj(mem.has(lk)?mem.get(lk):null)||{},now=Date.now(),ch=false;
  function at(w){return Math.max(now,Math.abs(+L[w]||0)+1)}
  B.forEach(function(r,w){var o=A.get(w);if(!o||JSON.stringify(o)!==JSON.stringify(r)){L[w]=at(w);ch=true}});
  A.forEach(function(r,w){if(!B.has(w)){L[w]=-at(w);ch=true}});
  if(ch)put(lk,JSON.stringify(L));return ch}
/* tell the open drills, so the underlines and counts follow at once */
var told={},tellT=0;function tell(k){told[k]=1;if(!tellT)tellT=setTimeout(function(){tellT=0;var ks=Object.keys(told);told={};try{window.dispatchEvent(new CustomEvent('dp-marks',{detail:ks}))}catch(e){}},40)}

/* ---------- the Storage-like object the rest of the app uses ---------- */
function getItem(k){k=String(k);if(isP(k))return mem.has(k)?mem.get(k):null;if(SECRET[k])return null;return rlGet(k)}
function setItem(k,v){k=String(k);v=String(v);
  if(!isP(k)){if(SECRET[k])return;if(RL)RL.setItem(k,v);return}
  if(mode==='broken')return;
  if(mem.get(k)===v)return;
  if(markKind(k)){noteMarks(k,mem.has(k)?mem.get(k):null,v);tell(k)}
  put(k,v)}
function put(k,v){if(mode==='broken'||mem.get(k)===v)return;if(!mem.has(k))keyCache=null;mem.set(k,v);
  if(mode==='idb'){queue.set(k,v);schedule();if(MIRROR.test(k))rlSet(k,v)}
  else if(!rlSet(k,v))warn(true,'quota');                       /* no database on this device: localStorage as before, but say so when it is full */
  if(bc)try{bc.postMessage({k:k,v:v})}catch(e){}}
function removeItem(k){k=String(k);if(!isP(k)){if(!SECRET[k])rlDel(k);return}
  if(mode==='broken')return;
  if(markKind(k)&&mem.has(k)){noteMarks(k,mem.get(k),null);tell(k)}
  if(mem.delete(k))keyCache=null;rlDel(k);if(mode==='idb'){queue.set(k,DEL);schedule()}
  if(bc)try{bc.postMessage({k:k,v:null})}catch(e){}}
function pKeys(){if(!keyCache)keyCache=Array.from(mem.keys());return keyCache}
function allKeys(){return pKeys().concat(rlKeys().filter(function(k){return !isP(k)&&!SECRET[k]}))}
var store={getItem:getItem,setItem:setItem,removeItem:removeItem,
  clear:function(){pKeys().slice().forEach(removeItem);try{RL&&RL.clear()}catch(e){}},
  key:function(i){var a=allKeys();return i>=0&&i<a.length?a[i]:null}};
Object.defineProperty(store,'length',{get:function(){return allKeys().length}});
/* for the drills: their saved keys, without scanning everything */
store.keys=function(prefix){prefix=prefix||'';return pKeys().filter(function(k){return k.indexOf(prefix)===0})};
store.ready=ready;store.flush=flush;store.rescue=rescue;
/* for the sync: combine marked words instead of replacing them, and save the result without noting it as a change of yours */
store.marks={is:isMark,list:listKey,log:logKey,merge:mergeMarks,save:function(k,r){if(r.v!=null)put(k,r.v);if(r.log!=null)put(logKey(k),r.log);if(r.changed)tell(k)}};
store.getSecret=function(k){if(secrets[k]!=null)return secrets[k];return mode==='idb'?null:rlGet(k)};
store.setSecret=function(k,v){if(v==null)delete secrets[k];else secrets[k]=String(v);rlDel(k);
  if(mode==='idb')return putSecret(k,v==null?null:String(v));if(v==null)return Promise.resolve(true);
  return Promise.resolve(rlSet(k,String(v)))};                     /* no database: keep the old place */
/* the GitHub key, also when the database was slow to open at start-up: open it again (patiently) and read just the key */
store.getSecretAsync=async function(k){if(secrets[k]!=null)return secrets[k];if(!('indexedDB' in window))return rlGet(k);
  for(var t=0;t<3;t++){try{var d=db||await withTimeout(openDB(),8000+t*4000);var v=await new Promise(function(res,rej){var tx=d.transaction('secret','readonly'),rq=tx.objectStore('secret').get(k);rq.onsuccess=function(){res(rq.result)};tx.onerror=tx.onabort=function(){rej(tx.error)}});
    if(!db)try{d.close()}catch(e){}if(v!=null){secrets[k]=String(v);return secrets[k]}return rlGet(k)}catch(e){await new Promise(function(r){setTimeout(r,1500)})}}
  return rlGet(k)};
store.info=function(){return {mode:mode,keys:pKeys().length,pending:queue.size,failing:failing}};
window.__dpStore=store;
try{Object.defineProperty(window,'localStorage',{configurable:true,get:function(){return store}})}catch(e){}

/* ---------- only this app's own pages may send it messages ---------- */
addEventListener('message',function(e){if(e.origin!==self.origin)e.stopImmediatePropagation()},true);
})();
