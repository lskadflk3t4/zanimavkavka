/* One switch for every sound of the program (the speaker button in the bar, Alt+M).
   Runs in the shell and, injected right after media.js, in every drill before the drill's own code, so nothing in a drill has to know about it:
   - recordings and clips keep playing (the transcript still follows), but muted
   - the device's voice is not started; the drill is told at once that the sentence is over, so nothing waits for it
   - Web Audio (clips and effects) goes through a volume that is 0 while the sound is off
   The choice is kept per device: "drillpack:shell:sound" = "off". */
(function(W){if(W.__dpSound)return;
var K='drillpack:shell:sound',off=false,els=[],gains=[];
function shell(){try{for(var w=W;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return W}
function read(){try{return shell().localStorage.getItem(K)==='off'}catch(e){return false}}
function each(list,fn){for(var i=list.length-1;i>=0;i--){var x=list[i].deref?list[i].deref():list[i];if(x)fn(x);else list.splice(i,1)}}
function ref(x){return W.WeakRef?new W.WeakRef(x):x}
function one(el){try{if(off){if(!el.__dpMu){el.__dpMu=1;el.__dpWas=el.muted}el.muted=true}else if(el.__dpMu){el.__dpMu=0;el.muted=!!el.__dpWas}}catch(e){}}
function add(el){if(!el.__dpSnd){el.__dpSnd=1;els.push(ref(el))}one(el)}
/* you pressed play and hear nothing: the shell says why */
function hint(){try{var u=W.navigator.userActivation;if(u&&!u.isActive)return;shell().postMessage({dp:'muted'},'*')}catch(e){}}
var MP=W.HTMLMediaElement&&W.HTMLMediaElement.prototype,play=MP&&MP.play;
if(play)MP.play=function(){add(this);if(off)hint();return play.apply(this,arguments)};
W.document.addEventListener('play',function(e){if(e.target&&e.target.play)add(e.target)},true);
var SP=W.SpeechSynthesis&&W.SpeechSynthesis.prototype,speak=SP&&SP.speak;
if(speak)SP.speak=function(u){if(!off)return speak.call(this,u);hint();
  var say=function(n){try{u.dispatchEvent(new W.Event(n))}catch(e){}};W.setTimeout(function(){say('start');W.setTimeout(function(){say('end')},120)},10)};
var AN=W.AudioNode&&W.AudioNode.prototype,connect=AN&&AN.connect;
if(connect)AN.connect=function(to){
  if(!(W.AudioDestinationNode&&to instanceof W.AudioDestinationNode)||(W.OfflineAudioContext&&to.context instanceof W.OfflineAudioContext))return connect.apply(this,arguments);
  var c=to.context,g=c.__dpG;if(!g){g=c.__dpG=c.createGain();g.gain.value=off?0:1;connect.call(g,to);gains.push(ref(g))}
  connect.call(this,g);return to};
function apply(){off=read();each(els,one);each(gains,function(g){try{g.gain.value=off?0:1}catch(e){}});
  if(off)try{W.speechSynthesis.cancel()}catch(e){}
  [].forEach.call(W.document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'sound'},'*')}catch(e){}})}
W.addEventListener('message',function(e){if(e.data&&e.data.dp==='sound')apply()});
W.addEventListener('keydown',function(e){if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&e.code==='KeyM'){var s=shell();if(s.__dpSoundToggle){e.preventDefault();e.stopPropagation();s.__dpSoundToggle()}}},true);
W.__dpSound={off:function(){return off},apply:apply};
off=read();
})(window);
