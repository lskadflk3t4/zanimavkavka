/* ===== Order of the exercises (December 2026): recognise first, everything else afterwards =====
   In a picture, 练习 Üben starts with step 1: every word the picture shows is asked once ("find it" for things, "who is doing it?" for
   actions). Words you miss come back until each one was right once. Only then the picture is passed (S.ord[picture] = day) and step 2,
   the usual mix of the other question types, begins; Zuordnen, Sprechen, Beschreiben and Hören open at the same moment.
   A passed picture starts at step 2 the next time; "↺ Wörter erkennen" repeats step 1. "Überspringen" lets you go on once without passing.
   In ▶ Heute the rounds keep their questions, but the recognition questions of a round come first. */
(function(){
if(typeof quiz!=='function'||quiz._ord)return;
var REC={find:0,who:0,doing:1,see:1,name:1,listen:1,emo:1},LOCK={match:1,say:1,desc:1,hear:1};
function ordId(inst){return inst.scene.id+'|'+(inst.ftp?inst.ft:'s'+inst.seed)}
function ordDay(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function ordPassed(pid){return !!(S.ord&&S.ord[pid])}
/* the German and the Russian pictures have no "tap the person" question: there the action is recognised by choosing it */
var ACT=typeof DEACT==='undefined'?'who':'doing';
function ordKey(it){return it.k||(it.type===ACT?it.e.actW:it.e.word)}
/* the words you can tap in this picture: the same things and people the usual questions use */
function ordItems(inst){var out=[],seen={};
  if(typeof lvStep1==='function')out=lvStep1(inst);else inst.els.forEach(function(e){var it=null;
    if(e.t==='sp'&&e.uniq&&!e.nohs&&e.word&&WORDS[e.word]&&!(SP[e.key]&&SP[e.key].zone))it={type:'find',e:e};
    else if(e.t==='person'&&e.uniq&&e.actW&&WORDS[e.actW]&&(ACT==='who'||DEACT[e.actW]))it={type:ACT,e:e};
    if(!it||seen[ordKey(it)])return;seen[ordKey(it)]=1;out.push(it)});
  return out.map(function(it){return [priority(ordKey(it),null),it]}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]})}
/* a thing that is in the picture twice (two chairs): tapping any of them is right, and all of them are shown afterwards */
if(typeof Pic==='function'&&!Pic._any){var PicOrd=Pic;Pic=function(){var api=PicOrd.apply(this,arguments),in0=api.inside,mk0=api.mark;
  api.inside=function(e,p,pad){return e&&e._any?e._any.some(function(x){return in0.call(api,x,p,pad)}):in0.call(api,e,p,pad)};
  api.mark=function(e,cls){if(!e||!e._any)return mk0.apply(api,arguments);mk0.call(api,e._any[0],cls);if(api.add)e._any.slice(1).forEach(function(x){api.add(x,cls||'ring')})};
  return api};Pic._any=1}
function ordSort(q){return q.map(function(it,i){return [REC[it.type]!=null?REC[it.type]:2,i,it]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(x){return x[2]})}
function ordHead(o){var left=o.list.length,done=o.total-left;
  return '<div class="ordh"><b>1 · Wörter erkennen</b><span class="ordn">'+done+' / '+o.total+' erkannt</span><button type="button" class="ghost ordb" data-ord="skip">Überspringen</button>'+
    '<span class="ordbar"><i style="width:'+Math.round(done/o.total*100)+'%"></i></span>'+
    '<small>'+(o.round>1?'Noch einmal: die Wörter, die nicht geklappt haben.':'Tippe jedes Wort im Bild an. Die anderen Übungen kommen, wenn du alle erkannt hast.')+'</small></div>'}
function ordHead2(o){return '<div class="ordh ordh2"><b>2 · Andere Übungen</b>'+(o.total?'<button type="button" class="ghost ordb" data-ord="redo">↺ Wörter erkennen</button>':'')+'</div>'}
/* ▶ Heute and the review rounds: a word that is in the picture but that the usual questions cannot ask – a person (警察, 妈妈), a thing
   that is there twice – was shown as a new word and then never asked, so it stayed "new" and came back every day. Now such a
   word gets its step-1 question. */
function ordAsked(it,inst){var t=it.type==='obj'&&it.e&&it.e._ftq?it.e._ftq:it.type,e=it.e;if(it.k)return it.k;if(it.b)return it.b.h;if(!e)return t==='wx'?inst.v:'';
  return t==='doing'||t==='who'||t==='describe'?e.actW:t==='color'?e.cw:t==='mood'||t==='whomood'?e.mood:e.word}
if(typeof lvStep1==='function'&&!buildQuiz._ord){var buildQuizOrd=buildQuiz;
  buildQuiz=function(inst,targets,n,allow){var q=buildQuizOrd.apply(this,arguments);if(!targets||!inst||!inst.els)return q;
    var cov={},S1=null,add=[];q.forEach(function(it){var k=ordAsked(it,inst);if(k)cov[k]=1});
    Object.keys(targets).forEach(function(h){if(cov[h]||(allow&&!allow(h)))return;S1=S1||lvStep1(inst,1);var it=S1.filter(function(x){return x.k===h})[0];if(it)add.push(it)});
    return add.length?add.concat(q):q};buildQuiz._ord=1}
/* the picture cards: a thing that is in the picture twice can be a card too (any of them is right) */
if(typeof ftFcItems==='function'&&!ftFcItems._ord){var ftFcItemsOrd=ftFcItems;
  ftFcItems=function(inst,rem,M){var items=ftFcItemsOrd.apply(this,arguments),got={},grp={};items.forEach(function(it){got[it.e.word]=1});
    inst.els.forEach(function(e){if(e.t==='sp'&&!e.nohs&&e.word&&e.box)(grp[e.word]=grp[e.word]||[]).push(e)});
    Object.keys(grp).forEach(function(h){var g=grp[h];if(got[h]||g.length<2||(rem&&!rem[h])||!WORDS[h]||isSent(h)||g.some(function(x){return x.amb||(SP[x.key]&&(SP[x.key].zone||SP[x.key].face))}))return;
      var o=Object.create(g[0]);o._any=g;items.push({type:'find',e:o,m:M})});return items};ftFcItems._ord=1}
var quizOrd=quiz;
quiz=function(q,done,opt){var c=CUR;
  if(done||(opt&&opt.quick)||!c||!c.inst||c.mode!=='quiz'||TODAY)return quizOrd(done?ordSort(q):q,done,opt);
  var pid=ordId(c.inst),o=c.ord&&c.ord.pid===pid?c.ord:null;
  if(!o){var items=ordItems(c.inst);o=c.ord={pid:pid,total:items.length,list:items,round:1,stage:items.length&&!ordPassed(pid)?1:2}}
  if(o.stage===1){var asked=o.list.slice();
    return quizOrd(asked,function(log){var bad={},got={};(log||[]).forEach(function(x){if(x.ok)got[x.h]=1;else bad[x.h]=1});
      if(!log||!log.length){o.stage=2;renderSceneView();return}
      o.list=asked.filter(function(it){var k=ordKey(it);return bad[k]||!got[k]});
      if(o.list.length){o.round++;renderSceneView();return}
      S.ord=S.ord||{};S.ord[pid]=ordDay();save();o.stage=2;
      var p=$('#panel');if(!p){renderSceneView();return}
      p.innerHTML='<div class="done ordok"><h3>Alle Wörter dieses Bildes erkannt ✓</h3><p>'+o.total+' / '+o.total+' erkannt</p><div class="row"><button type="button" class="pri" data-ord="go">Jetzt die anderen Übungen →</button></div></div>';
      if(c.pic&&c.pic.labels)c.pic.labels(true);try{$('[data-ord=go]',p).focus({preventScroll:true})}catch(e){}},{quick:1,head:ordHead(o)})}
  /* step 2: the other kinds of question; plain "find it" is left out when enough others are there */
  var rest=q.filter(function(it){return it.type!=='find'});
  return quizOrd(rest.length>=4?rest:q,done,Object.assign({},opt||{},{head:ordHead2(o)+((opt&&opt.head)||'')}))};
quiz._ord=1;
/* the other modes of a picture wait for step 1 as well */
var renderSceneViewOrd=renderSceneView;
renderSceneView=function(){var c=CUR;
  if(c&&c.inst&&!TODAY&&LOCK[c.mode]&&!ordPassed(ordId(c.inst))&&c.ordSkip!==ordId(c.inst)&&ordItems(c.inst).length)c.mode='quiz';
  renderSceneViewOrd();c=CUR;if(!c||!c.inst||TODAY)return;
  var open=ordPassed(ordId(c.inst))||c.ordSkip===ordId(c.inst)||!ordItems(c.inst).length;
  $$('#v-scenes .seg button').forEach(function(b){if(LOCK[b.dataset.m]){b.classList.toggle('ordlock',!open);if(!open)b.title='Zuerst alle Wörter des Bildes erkennen (练习 Üben)';else b.removeAttribute('title')}})};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ord]');if(!b)return;var c=CUR,o=c&&c.ord;if(!o)return;var a=b.dataset.ord;
  if(a==='skip'){o.stage=2;c.ordSkip=o.pid}
  else if(a==='redo'){o.list=ordItems(c.inst);o.total=o.list.length;o.round=1;o.stage=o.list.length?1:2}
  else if(a==='go')o.stage=2;
  renderSceneView()});
var st=document.createElement('style');st.textContent='.ordh{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 10px;margin:0 0 10px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--accent-soft,rgba(47,122,95,.09));font-size:.9rem}'+
  '.ordh b{font-size:.95rem}.ordh .ordn{color:var(--muted);font-variant-numeric:tabular-nums}.ordh small{grid-column:1/-1;color:var(--muted);line-height:1.35}.ordh .ordb{min-height:34px;padding:0 10px;font-size:.85rem;justify-self:end}'+
  '.ordbar{grid-column:1/-1;height:6px;border-radius:3px;background:var(--line);overflow:hidden}.ordbar i{display:block;height:100%;background:var(--accent)}'+
  '.ordh2{grid-template-columns:1fr auto;background:none}.seg button.ordlock{opacity:.45}.seg button.ordlock::after{content:" 🔒";font-size:.8em}'+
  '@media (max-width:640px){.ordh{padding:6px 10px;margin-bottom:6px}.ordh small{display:none}}';
document.head.appendChild(st);
})();
