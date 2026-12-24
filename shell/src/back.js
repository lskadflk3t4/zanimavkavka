/* Back (Android button or gesture, browser arrow): one step per screen.
   Home pages (Today, Listening library, Mistakes log) → drill → its Word formation / Prep. + phrase page.
   Each step is written to the history when the screen opens, so Back returns to the screen before it and the app
   closes only from the first one. On the phone the folded menu (phone-fold.js, v5f) is a step of its own. */
(function(){
if(!history.pushState)return;
var D=document,stage=D.getElementById('stage'),ready=false,tm=0,leaving=false,again=false;if(!stage)return;
function st(){try{return history.state||{}}catch(e){return {}}}
function home(){return D.body.classList.contains('dp-today')?(window.__dpPage?window.__dpPage():'today'):null}
function frame(){return stage.querySelector('iframe:not([hidden])')}
function fid(){var f=frame();return f?String(f.dataset.id):null}
function alt(){try{var d=frame().contentDocument;if(!d.body.classList.contains('dp-alt'))return null;var i=d.querySelector('#dpHost iframe:not([hidden])');return i?i.dataset.kind:null}catch(e){return null}}
function push(o){try{history.pushState(o,'')}catch(e){}}
function swap(o){try{history.replaceState(o,'')}catch(e){}}
/* write the screen you see now as a step, unless it already is the current one */
function note(){tm=0;var h=home(),f=fid(),s=st(),a=h?null:alt();
  if(!ready){ready=true;swap(h?{dpHome:h}:{dpTab:f});if(!a)return;s=st()}
  if(h){if(s.dpHome!==h)push({dpHome:h});return}
  if(!f)return;
  if(s.dpTab!==f){push({dpTab:f});s=st()}
  if(a&&s.dpAlt!==a)(s.dpAlt?swap:push)(Object.assign({},s,{dpAlt:a}))}
/* while a game fills the drill, the 💡 lamp steps aside (it would lie on the picture) */
function lamp(){var on=false;try{on=!home()&&!!frame().contentWindow.__dpOvClose}catch(e){}D.body.classList.toggle('dp-ov',on)}
function soon(){if(!tm)tm=setTimeout(note,0)}
addEventListener('drillpack:switch',soon);addEventListener('drillpack:page',soon);['drillpack:switch','drillpack:page'].forEach(function(n){addEventListener(n,function(){setTimeout(lamp,0)})});
addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='alt'||home()||m.fid!==fid())return;
  if(m.kind)soon();else if(st().dpAlt&&st().dpTab===m.fid)history.back()});   /* left by its button or the menu: take its step away */
/* a game or another full-screen layer inside a drill: Back closes it first */
addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='overlay')lamp();if(!m||m.dp!=='overlay'||home()||m.fid!==fid())return;
  if(m.on){if(leaving)again=true;else if(!st().dpOv)push(Object.assign({},st(),{dpOv:1}))}else if(st().dpOv&&!leaving){leaving=true;again=false;history.back();setTimeout(function(){leaving=false},700)}});
/* Back or Forward: show the screen of that step */
/* a layer was closed by its own button and its step is being taken away (leaving): that Back must not close the next layer, which may
   already be open (after the 59-second game "practise these words" opens a picture at once – it was closed again) */
addEventListener('popstate',function(e){var s=e.state;if(!s||!ready)return;
  if(leaving){leaving=false;if(again){again=false;try{if(frame().contentWindow.__dpOvClose&&!st().dpOv)push(Object.assign({},st(),{dpOv:1}))}catch(x){}}lamp();return}
  if(s.dpHome){if(home()!==s.dpHome){var h=s.dpHome;if(window.__dpPages&&window.__dpPages[h])window.__dpExt(h);else{var go=h==='mlog'?window.__dpMlog:h==='lib'?window.__dpLib:window.__dpToday;if(go)go()}}return}
  if(!s.dpTab||!D.getElementById('t-'+s.dpTab))return;
  if((home()||fid()!==s.dpTab)&&window.__dpOpenSec)window.__dpOpenSec(s.dpTab);
  try{var o=frame().contentWindow;if(!s.dpOv&&o.__dpOvClose)o.__dpOvClose()}catch(x){}
  try{var w=frame().contentWindow;if(s.dpAlt){if(w.__dpAltOn)w.__dpAltOn(s.dpAlt)}else if(alt()&&w.__dpAltOff)w.__dpAltOff()}catch(x){}});
setTimeout(note,0);
})();
