/* Language Drills — shell code. Built by tools/build_shell.py from shell/src/*.js; do not edit by hand. */

/* ======================= media.js — audio and video come from the audio site (zanimavkavka-audio) ======================= */
/* All audio and video live on two media sites; this site holds only code and data.
   Any file in an audio-…/ or video-…/ folder ("audio-de/01.webm", "video-ru/x.mp4") comes from zanimavkavka-audio,
   except the files listed in MEDIA2_FILES in sw.js, which come from zanimavkavka-audio2 (new recordings).
   The drills keep asking for the short path; this turns it into the media site's address. It runs in the shell and,
   injected first, in every drill (as DP_MEDIA). sw.js uses the same rule and saves files under the short path,
   so nothing already downloaded is fetched again.
   The second site's list is copied here from sw.js by tools/build_shell.py (edit it in sw.js only). */
(function(W){if(W.__dpMedia)return;
var BASE='https://lskadflk3t4.github.io/zanimavkavka-audio/';
var M2={"base": "https://lskadflk3t4.github.io/zanimavkavka-audio2/", "files": ["audio-6/066.webm", "audio-6/067.webm", "audio-6/068.webm", "audio-6/069.webm", "audio-6/070.webm", "audio-6/071.webm", "audio-6/072.webm", "audio-6/073.webm", "audio-6/074.webm", "audio-6/075.webm", "audio-6/076.webm", "audio-6/077.webm", "audio-6/078.webm", "audio-6/079.webm", "audio-6/080.webm", "audio-6/081.webm", "audio-6/082.webm", "audio-6/083.webm", "audio-6/084.webm", "audio-de/v19.webm", "audio-de/v20.webm", "audio-de/v21.webm", "audio-de/v22.webm", "audio-de/v23.webm", "audio-de/v24.webm", "audio-de/v25.webm", "audio-de/v26.webm", "audio-ru/erzhenkov-bezdna-2-41.mp3", "audio-ru/kommersant-40.mp3", "audio-ru/kutepov-bolgariya-39.mp3", "audio-ru/levye-pravye-38.mp3", "audio-ru/serbiya-37.mp3"]};   /* filled in from sw.js by tools/build_shell.py */
var ON2={};for(var i=0;i<M2.files.length;i++)ON2[M2.files[i]]=1;
var MEDIA=/^((?:audio|video)-[a-z0-9]+)\/[^\/?#]+\.(webm|mp3|mp4|m4a|ogg|opus)$/i;
var D=W.document;
function fix(u){if(typeof u!=='string'&&!(W.URL&&u instanceof W.URL))return u;
  try{var app=new W.URL('./',D.baseURI),x=new W.URL(String(u),D.baseURI);
    if(x.origin!==app.origin||x.pathname.indexOf(app.pathname)!==0)return u;
    var rel=x.pathname.slice(app.pathname.length),m=MEDIA.exec(rel);
    return m?(ON2[rel]?M2.base:BASE)+rel+x.search+x.hash:u}catch(e){return u}}
W.__dpMedia=fix;
/* fetch('audio-1/001.webm') — used for clips, waveforms and exports */
var F=W.fetch;
if(F)W.fetch=function(i,o){try{if(i&&typeof i==='object'&&!(W.URL&&i instanceof W.URL)&&i.url){var f=fix(i.url);if(f!==i.url)i=new W.Request(f,i)}else i=fix(i)}catch(e){}return F.call(this,i,o)};
/* audio.src=…, source.src=…, el.setAttribute('src',…), new Audio(…) */
function hook(C){if(!C)return;var d=Object.getOwnPropertyDescriptor(C.prototype,'src');if(!d||!d.set)return;
  Object.defineProperty(C.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,fix(v))}})}
hook(W.HTMLMediaElement);hook(W.HTMLSourceElement);
var SA=W.Element.prototype.setAttribute;
function media(e){return (W.HTMLMediaElement&&e instanceof W.HTMLMediaElement)||(W.HTMLSourceElement&&e instanceof W.HTMLSourceElement)}
W.Element.prototype.setAttribute=function(n,v){if(media(this)&&String(n).toLowerCase()==='src')v=fix(String(v));return SA.call(this,n,v)};
var A=W.Audio;if(A){var NA=function Audio(s){return arguments.length?new A(fix(s)):new A()};NA.prototype=A.prototype;W.Audio=NA}
/* players written straight into the page (<audio src="…"> in the markup or in innerHTML) */
var SEL='audio[src],video[src],source[src]';
function one(e){var v=e.getAttribute('src'),f=fix(v);if(f===v)return;SA.call(e,'src',f);
  if(e.tagName==='SOURCE'&&e.parentNode&&typeof e.parentNode.load==='function')e.parentNode.load()}
function scan(n){if(!n||n.nodeType!==1)return;if(n.matches&&n.matches(SEL))one(n);if(n.firstElementChild)[].forEach.call(n.querySelectorAll(SEL),one)}
try{new W.MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)scan(a[j])}})
  .observe(D.documentElement,{childList:true,subtree:true})}catch(e){}
D.addEventListener('error',function(ev){var e=ev.target;if(e&&media(e))one(e)},true);   /* last resort */
})(window);
;

/* ======================= sound.js — one sound on/off switch for everything (also injected into every drill) ======================= */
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
;

/* ======================= drill-code.js — code and fonts injected into every drill ======================= */
const FONTCSS={"Caveat": "@font-face{font-family:'Caveat';font-style:normal;font-weight:400 700;font-display:swap;src:url(fonts/caveat-ea9ad85a.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'Caveat';font-style:normal;font-weight:400 700;font-display:swap;src:url(fonts/caveat-afe89756.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;}\n@font-face{font-family:'Caveat';font-style:normal;font-weight:400 700;font-display:swap;src:url(fonts/caveat-5b59be73.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Caveat';font-style:normal;font-weight:400 700;font-display:swap;src:url(fonts/caveat-8a01467a.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Literata": "@font-face{font-family:'Literata';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/literata-3a540963.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'Literata';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/literata-6fcebb59.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;}\n@font-face{font-family:'Literata';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/literata-73bca12f.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Literata';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/literata-41df91de.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Manrope": "@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/manrope-5d8e0798.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/manrope-d8fc94bf.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;}\n@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/manrope-1f62546f.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/manrope-b4295101.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Gloock": "@font-face{font-family:'Gloock';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/gloock-7247c68b.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'Gloock';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/gloock-6d30574b.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Gloock';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/gloock-a2ca3226.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Figtree": "@font-face{font-family:'Figtree';font-style:normal;font-weight:300 900;font-display:swap;src:url(fonts/figtree-a310474d.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Figtree';font-style:normal;font-weight:300 900;font-display:swap;src:url(fonts/figtree-57fd1acf.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Bricolage Grotesque": "@font-face{font-family:'Bricolage Grotesque';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/bricolage-grotesque-094ba9c3.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Bricolage Grotesque';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/bricolage-grotesque-11f6ab2d.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Source Sans 3": "@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/source-sans-3-d37f02e3.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/source-sans-3-a65c3b53.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;}\n@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/source-sans-3-ea449cc6.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/source-sans-3-114a0e5e.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Newsreader": "@font-face{font-family:'Newsreader';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/newsreader-a40c6200.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Newsreader';font-style:normal;font-weight:200 800;font-display:swap;src:url(fonts/newsreader-5d70b133.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n@font-face{font-family:'Newsreader';font-style:italic;font-weight:200 800;font-display:swap;src:url(fonts/newsreader-ee0be582.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'Newsreader';font-style:italic;font-weight:200 800;font-display:swap;src:url(fonts/newsreader-3e7cd790.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "IBM Plex Sans Condensed": "@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-83696d50.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-7c943d3a.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-e78f94e2.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-0352a661.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-b40f24a1.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-0d1197be.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:600;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-924b8b74.woff2) format('woff2');unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:600;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-9cd3677a.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}\n@font-face{font-family:'IBM Plex Sans Condensed';font-style:normal;font-weight:600;font-display:swap;src:url(fonts/ibm-plex-sans-condensed-3b6cf2bb.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}", "Noto Serif SC": "@font-face{font-family:'Noto Serif SC';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/noto-serif-sc-58c9219d.woff2) format('woff2')}\n@font-face{font-family:'Noto Serif SC';font-style:normal;font-weight:700;font-display:swap;src:url(fonts/noto-serif-sc-ca0866e3.woff2) format('woff2')}", "Libre Caslon Text": "@font-face{font-family:'Libre Caslon Text';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/libre-caslon-text-ce4653dc.woff2) format('woff2')}\n@font-face{font-family:'Libre Caslon Text';font-style:italic;font-weight:400;font-display:swap;src:url(fonts/libre-caslon-text-f9fcb1b0.woff2) format('woff2')}\n@font-face{font-family:'Libre Caslon Text';font-style:normal;font-weight:700;font-display:swap;src:url(fonts/libre-caslon-text-3ddbe223.woff2) format('woff2')}", "Libre Caslon Display": "@font-face{font-family:'Libre Caslon Display';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/libre-caslon-display-e2536aff.woff2) format('woff2')}", "IBM Plex Sans": "@font-face{font-family:'IBM Plex Sans';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/ibm-plex-sans-24828974.woff2) format('woff2')}\n@font-face{font-family:'IBM Plex Sans';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/ibm-plex-sans-4d42c785.woff2) format('woff2')}\n@font-face{font-family:'IBM Plex Sans';font-style:normal;font-weight:600;font-display:swap;src:url(fonts/ibm-plex-sans-90d9c226.woff2) format('woff2')}", "IBM Plex Mono": "@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:400;font-display:swap;src:url(fonts/ibm-plex-mono-bb87500e.woff2) format('woff2')}\n@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:500;font-display:swap;src:url(fonts/ibm-plex-mono-d32f0e07.woff2) format('woff2')}"};
const APPS=[{"id": "ru", "label": "Русский", "sub": "Grammar Drill", "title": "DRILL Russian Grammar Drill", "fonts": ["Caveat", "Literata", "Manrope"], "file": "apps/ru.html"}, {"id": "de", "label": "Deutsch", "sub": "Grammar Drill", "title": "DRILL German Grammar Drill", "fonts": ["Caveat", "Literata", "Manrope"], "file": "apps/de.html"}, {"id": "satz", "label": "Satzbau", "sub": "Deutsch", "title": "DRILL Satzbau Deutsch", "fonts": ["Gloock", "Literata", "Figtree"], "file": "apps/satz.html"}, {"id": "hsk", "label": "HSK 1–4", "sub": "中文 Trainer", "title": "中文 · HSK 1–4 · Integrated trainer", "fonts": ["Bricolage Grotesque", "Noto Serif SC", "Source Sans 3"], "file": "apps/hsk.html"}, {"id": "fr", "label": "Français", "sub": "Grammaire", "title": "DRILL exercices grammaire francaise", "fonts": ["Libre Caslon Display", "Libre Caslon Text", "IBM Plex Sans", "IBM Plex Mono"], "file": "apps/fr.html"}, {"id": "en", "label": "English C2", "sub": "Grammar Drill", "title": "English C2 Grammar Drill", "fonts": ["Libre Caslon Display", "Libre Caslon Text", "IBM Plex Sans", "IBM Plex Mono"], "file": "apps/en.html"}, {"id": "wf", "label": "Word formation", "sub": "EN · FR · RU · DE", "title": "Word Formation Drill", "fonts": ["Literata", "Manrope"], "hidden": true, "file": "apps/wf.html"}, {"id": "case", "label": "Prepositions", "sub": "RU · DE", "title": "Prepositions + case", "fonts": ["Literata", "Manrope"], "hidden": true, "file": "apps/case.html"}, {"id": "zhl", "label": "听力", "sub": "Listening", "title": "Mandarin Listening 001–136", "fonts": [], "file": "apps/zhl.html"}, {"id": "zhl2", "label": "听力 2", "sub": "Listening 2", "title": "Mandarin Listening 2 001–174", "fonts": [], "file": "apps/zhl2.html"}, {"id": "by", "title": "Беларуская · Grammar", "label": "Беларуская", "fonts": [], "file": "apps/by.html"}, {"id": "cu", "title": "Словѣньскъ · Old Church Slavonic", "label": "Словѣньскъ", "fonts": [], "file": "apps/cu.html"}, {"id": "zhv", "title": "中文 · 看图 · Picture words", "label": "看图", "fonts": [], "file": "apps/zhv.html"}, {"id": "debild", "title": "Deutsch · Bilder · Picture words", "label": "Bilder", "fonts": [], "file": "apps/debild.html"}, {"id": "rubild", "title": "Русский · Картинки · Picture words", "label": "Картинки", "fonts": [], "file": "apps/rubild.html"}, {"id": "deirr", "title": "Deutsch · Verben · Irregular verbs", "label": "Verben", "fonts": [], "file": "apps/deirr.html"}, {"id": "derek", "title": "Deutsch · Verb + Präp. · DE↔RU", "label": "Präpositionen", "fonts": [], "file": "apps/derek.html"}, {"id": "dehoer", "title": "Deutsch · Hören · Listening", "label": "Hören", "fonts": ["Literata", "Manrope"], "file": "apps/dehoer.html"}, {"id": "desatz", "title": "Deutsch · Sätze · Sentences", "label": "Sätze", "fonts": ["Literata", "Manrope"], "file": "apps/desatz.html"}, {"id": "dekarten", "title": "Deutsch · Karten · Word cards", "label": "Karten", "fonts": ["Literata", "Manrope"], "file": "apps/dekarten.html"}, {"id": "zhkarten", "title": "中文 · 生词卡 · Word cards", "label": "生词卡", "fonts": ["Literata", "Manrope"], "file": "apps/zhkarten.html"}, {"id": "zhprep", "title": "中文 · 介词 · Prepositions", "label": "介词", "fonts": [], "file": "apps/zhprep.html"}, {"id": "zhpat", "title": "中文 · 句型 · Sentence patterns", "label": "句型", "fonts": [], "file": "apps/zhpat.html"}, {"id": "zhkou", "title": "中文 · 口语 · Daily phrases", "label": "口语", "fonts": [], "file": "apps/zhkou.html"}, {"id": "zhmy", "title": "中文 · 神秘的电话 · Audiobook", "label": "电话", "fonts": [], "file": "apps/zhmy.html"}, {"id": "zhpod", "title": "中文 · 播客 · Podcasts", "label": "播客", "fonts": [], "file": "apps/zhpod.html"}, {"id": "zhfog", "title": "中文 · 雾中信 · Your story", "label": "雾中信", "fonts": [], "file": "apps/zhfog.html"}, {"id": "zhalien", "title": "中文 · 外星人在上海 · Audiobook", "label": "外星人", "fonts": [], "file": "apps/zhalien.html"}, {"id": "zhsent", "title": "中文 · 句子 · Sentences", "label": "句子", "fonts": ["Literata", "Manrope"], "file": "apps/zhsent.html"}, {"id": "zhtone", "title": "中文 · 声调 · Tones by ear", "label": "声调", "fonts": ["Literata", "Manrope"], "file": "apps/zhtone.html"}, {"id": "ruconn", "title": "Русский · Связки · Connectors", "label": "Связки", "fonts": ["Literata", "Manrope"], "file": "apps/ruconn.html"}, {"id": "rusatz", "title": "Русский · Фразы · Sentence builder", "label": "Фразы", "fonts": ["Literata", "Manrope"], "file": "apps/rusatz.html"}, {"id": "ruth", "title": "Русский · Теория · Théorie", "label": "Теория", "fonts": [], "file": "apps/ruth.html"}, {"id": "ruff", "title": "Русский · Найди ошибку · Find & fix", "label": "Ошибки", "fonts": [], "file": "apps/ruff.html"}, {"id": "rubg", "title": "Русский · Ложные друзья · False friends with Bulgarian", "label": "Ложные друзья", "fonts": [], "file": "apps/rubg.html"}, {"id": "deff", "title": "Deutsch · Fehlerjagd · Find & fix", "label": "Fehlerjagd", "fonts": [], "file": "apps/deff.html"}, {"id": "zhff", "title": "中文 · 改错 · Find & fix", "label": "改错", "fonts": [], "file": "apps/zhff.html"}, {"id": "motion", "title": "Русский · Движение · 趋向 · Bewegung", "label": "Движение", "fonts": [], "file": "apps/motion.html"}, {"id": "deconn", "title": "Deutsch · Konnektoren · Connectors", "label": "Konnektoren", "fonts": ["Literata", "Manrope"], "file": "apps/deconn.html"}, {"id": "denat", "title": "Deutsch · Natürlich · Natural German", "label": "Natürlich", "fonts": [], "file": "apps/denat.html"}, {"id": "frnat", "title": "Français · Naturel · Natural French", "label": "Naturel", "fonts": [], "file": "apps/frnat.html"}, {"id": "ennat", "title": "English · Natural English", "label": "Natural", "fonts": [], "file": "apps/ennat.html"}, {"id": "frconn", "title": "Français · Connecteurs · Connectors", "label": "Connecteurs", "fonts": ["Literata", "Manrope"], "file": "apps/frconn.html"}, {"id": "enconn", "title": "English · Connectors", "label": "Connectors", "fonts": ["Literata", "Manrope"], "file": "apps/enconn.html"}, {"id": "zhconn", "title": "中文 · 关联词 · Connectors", "label": "关联词", "fonts": ["Literata", "Manrope"], "file": "apps/zhconn.html"}, {"id": "zhpart", "title": "中文 · 助词 · Particles", "label": "助词", "fonts": ["Literata", "Manrope"], "file": "apps/zhpart.html"}, {"id": "zhhom", "title": "中文 · 同音字 · Homophones", "label": "同音字", "fonts": ["Literata", "Manrope"], "file": "apps/zhhom.html"}, {"id": "zhrad", "title": "中文 · 部首 · Radicals & character building", "label": "部首", "fonts": ["Literata", "Manrope"], "file": "apps/zhrad.html"}, {"id": "zhzi", "title": "中文 · 写字 · Character writing", "label": "写字", "fonts": ["Literata", "Manrope"], "file": "apps/zhzi.html"}, {"id": "zhmw", "title": "中文 · 量词 · Measure words", "label": "量词", "fonts": ["Literata", "Manrope"], "file": "apps/zhmw.html"}, {"id": "rudeprep", "title": "Русский · Предлоги · RU↔DE", "label": "Предлоги", "fonts": [], "file": "apps/rudeprep.html"}, {"id": "ruend", "title": "Русский · Окончания · Endings & prepositions", "label": "Окончания", "fonts": ["Literata", "Manrope"], "file": "apps/ruend.html"}, {"id": "rul", "title": "Русский · Аудирование · Listening", "label": "Аудирование", "fonts": [], "file": "apps/rul.html"}, {"id": "derupre", "title": "Deutsch · Präpositionen DE↔RU", "label": "Präp. DE↔RU", "fonts": [], "hidden": true, "file": "apps/rudeprep.html"}, {"id": "bridge", "label": "Мосты", "sub": "EN · DE · RU · FR · 中文", "title": "Мосты · Bridges — Redemittel, phrasal verbs and collocations in EN DE RU FR 中文", "fonts": ["Literata", "Manrope"], "file": "apps/bridge.html"}, {"id": "deredem", "title": "Deutsch · Redemittel · Phrases for speaking & writing (Мосты)", "label": "Redemittel", "fonts": ["Literata", "Manrope"], "file": "apps/bridge.html"}, {"id": "enpv", "title": "English C2 · Phrasal verbs (Мосты)", "label": "Phrasal verbs", "fonts": ["Literata", "Manrope"], "file": "apps/bridge.html"}, {"id": "encol", "title": "English C2 · Collocations (Мосты)", "label": "Collocations", "fonts": ["Literata", "Manrope"], "file": "apps/bridge.html"}, {"id": "deakad", "title": "Deutsch · Akademisch · Academic writing", "label": "Akademisch", "fonts": ["Literata", "Manrope"], "file": "apps/deakad.html"}, {"id": "frakad", "title": "Français · Mémoire · Academic writing", "label": "Mémoire", "fonts": ["Literata", "Manrope"], "file": "apps/frakad.html"}, {"id": "ruan", "title": "Русский · Анализ · Film & book analysis", "label": "Анализ", "fonts": ["Literata", "Manrope"], "file": "apps/analiz.html"}, {"id": "dean", "title": "Deutsch · Analyse · Film & book analysis", "label": "Analyse", "fonts": ["Literata", "Manrope"], "file": "apps/analiz.html"}, {"id": "fran", "title": "Français · Analyse · Film & book analysis", "label": "Analyse", "fonts": ["Literata", "Manrope"], "file": "apps/analiz.html"}, {"id": "zhan", "title": "中文 · 影评 · Film & book analysis", "label": "影评", "fonts": ["Literata", "Manrope"], "file": "apps/analiz.html"}, {"id": "ruwr", "title": "Русский · Письмо · Writing", "label": "Письмо", "fonts": ["Literata", "Manrope"], "file": "apps/write.html"}, {"id": "dewr", "title": "Deutsch · Schreiben · Writing", "label": "Schreiben", "fonts": ["Literata", "Manrope"], "file": "apps/write.html"}, {"id": "zhret", "title": "中文 · 课文复述 · Retell the texts", "label": "课文复述", "fonts": ["Literata", "Manrope"], "file": "apps/zhret.html"}, {"id": "zhwr", "title": "中文 · 写作 · Writing", "label": "写作", "fonts": ["Literata", "Manrope"], "file": "apps/write.html"}, {"id": "deend", "title": "Deutsch · Endungen · Endings & prepositions", "label": "Endungen", "fonts": ["Literata", "Manrope"], "file": "apps/deend.html"}, {"id": "zhreal", "title": "中文 · 语料 · Real speech", "label": "语料", "fonts": ["Literata", "Manrope"], "file": "apps/real.html"}, {"id": "dereal", "title": "Deutsch · Echt · Real speech", "label": "Echt", "fonts": ["Literata", "Manrope"], "file": "apps/real.html"}, {"id": "rureal", "title": "Русский · Живая речь · Real speech", "label": "Живая речь", "fonts": ["Literata", "Manrope"], "file": "apps/real.html"}, {"id": "wf-ru", "title": "Русский · Словообразование · Word formation", "label": "Словообразование", "fonts": ["Literata", "Manrope"], "file": "apps/wf.html"}, {"id": "wf-de", "title": "Deutsch · Wortbildung · Word formation", "label": "Wortbildung", "fonts": ["Literata", "Manrope"], "file": "apps/wf.html"}, {"id": "wf-fr", "title": "Français · Formation des mots · Word formation", "label": "Formation des mots", "fonts": ["Literata", "Manrope"], "file": "apps/wf.html"}, {"id": "wf-en", "title": "English C2 · Word formation", "label": "Word formation", "fonts": ["Literata", "Manrope"], "file": "apps/wf.html"}, {"id": "wf-by", "title": "Беларуская · Словаўтварэнне · Word formation", "label": "Словаўтварэнне", "fonts": ["Literata", "Manrope"], "file": "apps/wf.html"}];
const THEMES={"ru": ":root{--bg:#f2f4f0;--sheet:#ffffff;--ink:#1c2421;--muted:#5d6b65;--line:#d5ddd8;--grid:rgba(47,122,95,.09);--accent:#2f7a5f;--accent-soft:#e2efe9;--on-accent:#ffffff;--red:#b4442f;--red-soft:#f8e6e1;--green:#2f7a4a;--green-soft:#e3f2e7;--margin:#dca395;--gold:#9a6a12;--gold-soft:#f6ecd6;}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--bg:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--grid:rgba(108,196,160,.07);--accent:#6cc4a0;--accent-soft:#1d3029;--on-accent:#0f1a15;--red:#f08f78;--red-soft:#3a221d;--green:#7fd49a;--green-soft:#1d3326;--margin:#6e3d33;--gold:#e0b45e;--gold-soft:#2f2717;}}:root[data-theme=\"dark\"]{--bg:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--grid:rgba(108,196,160,.07);--accent:#6cc4a0;--accent-soft:#1d3029;--on-accent:#0f1a15;--red:#f08f78;--red-soft:#3a221d;--green:#7fd49a;--green-soft:#1d3326;--margin:#6e3d33;--gold:#e0b45e;--gold-soft:#2f2717;}", "de": ":root{--bg:#f2f4f0;--sheet:#ffffff;--ink:#1c2421;--muted:#5d6b65;--line:#d5ddd8;--grid:rgba(47,122,95,.09);--accent:#2f7a5f;--accent-soft:#e2efe9;--on-accent:#ffffff;--red:#b4442f;--red-soft:#f8e6e1;--green:#2f7a4a;--green-soft:#e3f2e7;--margin:#dca395;--gold:#9a6a12;--gold-soft:#f6ecd6;}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--bg:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--grid:rgba(108,196,160,.07);--accent:#6cc4a0;--accent-soft:#1d3029;--on-accent:#0f1a15;--red:#f08f78;--red-soft:#3a221d;--green:#7fd49a;--green-soft:#1d3326;--margin:#6e3d33;--gold:#e0b45e;--gold-soft:#2f2717;}}:root[data-theme=\"dark\"]{--bg:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--grid:rgba(108,196,160,.07);--accent:#6cc4a0;--accent-soft:#1d3029;--on-accent:#0f1a15;--red:#f08f78;--red-soft:#3a221d;--green:#7fd49a;--green-soft:#1d3326;--margin:#6e3d33;--gold:#e0b45e;--gold-soft:#2f2717;}", "satz": ":root{--bg:#f2f4f0;--surface:#ffffff;--fg:#1c2421;--muted:#5d6b65;--line:#d5ddd8;--stick:#e7ece8;--accent:#2f7a5f;--accent-ink:#ffffff;--hi:#9a6a12;--ok:#2f7a4a;--ok-bg:#e3f2e7;--bad:#b4442f;--bad-bg:#f8e6e1;--soft:#e2efe9;--r-S:#3567b5;--r-V:#c23b2b;--r-O:#4d6a8a;--r-A:#2a8f8f;--r-G:#5d6b65;--r-K:#8a4fb0;}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--bg:#141a18;--surface:#1c2422;--fg:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--stick:#222b28;--accent:#6cc4a0;--accent-ink:#0f1a15;--hi:#e0b45e;--ok:#7fd49a;--ok-bg:#1d3326;--bad:#f08f78;--bad-bg:#3a221d;--soft:#1d3029;--r-S:#7fa7ec;--r-V:#f2786a;--r-O:#94b2d4;--r-A:#5fc8c8;--r-G:#97a6a0;--r-K:#c393e6;}}:root[data-theme=\"dark\"]{--bg:#141a18;--surface:#1c2422;--fg:#e6ece8;--muted:#97a6a0;--line:#2f3b37;--stick:#222b28;--accent:#6cc4a0;--accent-ink:#0f1a15;--hi:#e0b45e;--ok:#7fd49a;--ok-bg:#1d3326;--bad:#f08f78;--bad-bg:#3a221d;--soft:#1d3029;--r-S:#7fa7ec;--r-V:#f2786a;--r-O:#94b2d4;--r-A:#5fc8c8;--r-G:#97a6a0;--r-K:#c393e6;}", "fr": ":root{--paper:#f2f4f0;--sheet:#ffffff;--ink:#1c2421;--muted:#5d6b65;--rule:#d5ddd8;--rule-strong:#bcc8c2;--accent:#2f7a5f;--accent-ink:#ffffff;--accent-soft:#e2efe9;--margin-line:#dca395;--ok:#2f7a4a;--ok-soft:#e3f2e7;--bad:#b4442f;--bad-soft:#f8e6e1;}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--paper:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--rule:#2f3b37;--rule-strong:#3d4b46;--accent:#6cc4a0;--accent-ink:#0f1a15;--accent-soft:#1d3029;--margin-line:#6e3d33;--ok:#7fd49a;--ok-soft:#1d3326;--bad:#f08f78;--bad-soft:#3a221d;}}:root[data-theme=\"dark\"]{--paper:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--rule:#2f3b37;--rule-strong:#3d4b46;--accent:#6cc4a0;--accent-ink:#0f1a15;--accent-soft:#1d3029;--margin-line:#6e3d33;--ok:#7fd49a;--ok-soft:#1d3326;--bad:#f08f78;--bad-soft:#3a221d;}", "hsk": "", "en": ":root{--paper:#f2f4f0;--sheet:#ffffff;--ink:#1c2421;--muted:#5d6b65;--rule:#d5ddd8;--rule-strong:#bcc8c2;--accent:#2f7a5f;--accent-ink:#ffffff;--accent-soft:#e2efe9;--margin-line:#dca395;--ok:#2f7a4a;--ok-soft:#e3f2e7;--bad:#b4442f;--bad-soft:#f8e6e1;}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--paper:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--rule:#2f3b37;--rule-strong:#3d4b46;--accent:#6cc4a0;--accent-ink:#0f1a15;--accent-soft:#1d3029;--margin-line:#6e3d33;--ok:#7fd49a;--ok-soft:#1d3326;--bad:#f08f78;--bad-soft:#3a221d;}}:root[data-theme=\"dark\"]{--paper:#141a18;--sheet:#1c2422;--ink:#e6ece8;--muted:#97a6a0;--rule:#2f3b37;--rule-strong:#3d4b46;--accent:#6cc4a0;--accent-ink:#0f1a15;--accent-soft:#1d3029;--margin-line:#6e3d33;--ok:#7fd49a;--ok-soft:#1d3326;--bad:#f08f78;--bad-soft:#3a221d;}"};
const SHIM="(function(){window.__dpSID='__ID__';try{var S=null;try{S=window.top.__dpStore}catch(e){}var ls=S||window.localStorage,P='drillpack:__ID__:';function ks(){if(S&&S.keys)return S.keys(P).map(function(k){return k.slice(P.length)});var a=[];for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&k.indexOf(P)===0)a.push(k.slice(P.length))}return a}\nvar s={getItem:function(k){return ls.getItem(P+k)},setItem:function(k,v){ls.setItem(P+k,String(v))},removeItem:function(k){ls.removeItem(P+k)},clear:function(){ks().forEach(function(k){ls.removeItem(P+k)})},key:function(i){var a=ks();return i<a.length?a[i]:null}};\nObject.defineProperty(s,'length',{get:function(){return ks().length}});Object.defineProperty(window,'localStorage',{configurable:true,get:function(){return s}})}catch(e){}\naddEventListener('message',function(e){if(e.origin!==self.origin)e.stopImmediatePropagation()},true)})();";
window.__dpShell=1;
const NOTEJS={ru:"(function(){var CSS=\".dp-note{margin:22px 0 8px;border:1px solid var(--line);border-radius:12px;background:var(--sheet,#fff)}\\n.dp-note>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:12px 16px;font-weight:600;min-height:48px;user-select:none}\\n.dp-note>summary::-webkit-details-marker{display:none}\\n.dp-note>summary::after{content:\\\"Show\\\";margin-left:auto;font-size:.8rem;font-weight:600;color:var(--accent);border:1px solid var(--line);border-radius:999px;padding:3px 12px}\\n.dp-note[open]>summary::after{content:\\\"Hide\\\"}\\n.dp-note>summary small{font-weight:400;color:var(--muted);font-size:.82rem}\\n.dp-note .dn-in{padding:0 16px 14px}\\n.dn-h{font-family:var(--f-display,serif);font-size:1.05rem;margin:10px 0 6px}\\n.dn-sc{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:8px}\\n.dn-t{border-collapse:collapse;font-size:.86rem;min-width:100%;font-variant-numeric:tabular-nums}\\n.dn-t th,.dn-t td{border:1px solid var(--line);padding:5px 7px;vertical-align:top;text-align:left}\\n.dn-t td{white-space:nowrap;font-family:var(--f-display,serif);line-height:1.45}\\n.dn-t thead th{background:var(--accent-soft);font-weight:600;font-size:.78rem}\\n.dn-t .dn-pre th{font-weight:500;font-size:.74rem;min-width:150px;line-height:1.4;white-space:normal}\\n.dn-t .dn-case th{font-size:.9rem;color:var(--accent);text-align:center}\\n.dn-t .dn-emo th,.dn-t .dn-pm th{text-align:center}\\n.dn-t .dn-g{position:sticky;left:0;background:var(--sheet,#fff);z-index:1;text-align:center;min-width:34px;white-space:normal}\\n.dn-t thead .dn-g{background:var(--accent-soft);font-weight:400;font-size:.72rem;min-width:34px}\\n.dn-t .dn-ref{color:var(--muted);font-style:italic;text-align:center;vertical-align:middle;font-family:inherit}\\n.dn-t th{text-transform:none!important;letter-spacing:normal!important}\\n.dn-t tbody .dn-g{font-size:1.15rem;vertical-align:middle}\\n.dn-foot{margin:8px 0 0;font-size:.8rem;color:var(--muted)}\\nbody.dp-alt .dp-note{display:none}\",BODY=\"<h3 class=\\\"dn-h\\\">Singular<\/h3><div class=\\\"dn-sc\\\"><table class=\\\"dn-t\\\"><thead><tr class=\\\"dn-pre\\\"><th class=\\\"dn-g\\\">//Gyuluska<\/th><th colspan=\\\"3\\\">без / вдоль / возле / вокруг / для / до / из(o) / из-за / из-под / кроме / мимо / на / напротив / недалеко от / около / от / позади / после / посреди / с (von) / со / у<\/th><th colspan=\\\"3\\\">благодаря / вопреки / вслед / к(о) / навстречу / наперекор / по / подобно / согласно,  / соответственно<\/th><th colspan=\\\"6\\\">в(о) ➡ / включая / за (für) / на ➡ / несмотря на / про / сквозь / спустя / через / чрез<\/th><th colspan=\\\"3\\\">за (hinter) / между / над(о) / перед(о) / по сравнению с(о) / под(о) / рядом с / с(o) (mit)<\/th><th colspan=\\\"3\\\">в(о) 📍 / на 📍 / о(б[о]) / при<\/th><\/tr><tr class=\\\"dn-case\\\"><th class=\\\"dn-g\\\"><\/th><th colspan=\\\"3\\\">Genitiv<\/th><th colspan=\\\"3\\\">Dativ<\/th><th colspan=\\\"6\\\">Akkusativ<\/th><th colspan=\\\"3\\\">Instrumental<\/th><th colspan=\\\"3\\\">Präpositiv<\/th><\/tr><tr class=\\\"dn-emo\\\"><th class=\\\"dn-g\\\"><\/th><th colspan=\\\"6\\\"><\/th><th colspan=\\\"3\\\">💀<\/th><th colspan=\\\"3\\\">😎<\/th><th colspan=\\\"6\\\"><\/th><\/tr><tr class=\\\"dn-kind\\\"><th class=\\\"dn-g\\\"><\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><\/tr><tr class=\\\"dn-pm\\\"><th class=\\\"dn-g\\\"><\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><\/tr><\/thead><tbody><tr><th class=\\\"dn-g\\\">♂<\/th><td>его<br>ого<\/td><td>--<br>й<br>ь<\/td><td>а<br>я<br>я<\/td><td>ему<br>ому<\/td><td>--<br>а<br>й<br>ь<\/td><td>у<br>е<br>ю<br>ю<\/td><td>ий<br>ый<br>ой<\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Sing.<\/td><td>его<br>ого<\/td><td>--<br>а<br>й<br>ь<br>я<\/td><td>а<br>у<br>я<br>я<br>ю<\/td><td>им<br>ым<\/td><td>--<br>а<br>й<br>ь<br>я<\/td><td>ом<br>ой<br>ем<br>ем<br>ей<\/td><td>ем<br>ом<\/td><td>--<br>а<br>й<br>ий<br>(--)<\/td><td>е<br>е<br>е<br>ии<br>(у)<\/td><\/tr><tr><th class=\\\"dn-g\\\">♀️<\/th><td>ей<br>ой<\/td><td>а<br>[кгхшж]а<br>я<br>ь<\/td><td>ы<br>и<br>и<br>и<\/td><td>ей<br>ой<\/td><td>а<br>ь<br>я<\/td><td>е<br>и<br>и<\/td><td>а → у<br>я → ю<br> ая → ую<br>яя → юю<\/td><td>а<br>я<\/td><td>у<br>ю<\/td><td>а → у<br>я → ю<br> ая → ую<br>яя → юю<\/td><td>а<br>ь<br>я<\/td><td>у<br>ь<br>ю<\/td><td>ей<br>ой<\/td><td>а<br>ь<br>я<\/td><td>ой<br>ью<br>ей<\/td><td>ей<br>ой<\/td><td>а<br>ь<br>я<\/td><td>е<br>и<br>е<\/td><\/tr><tr><th class=\\\"dn-g\\\">-<\/th><td>его<br>ого<\/td><td>е<br>о<\/td><td>я<br>а<\/td><td>ему<br>ому<\/td><td>е<br>о<\/td><td>ю<br>у<\/td><td>ое<\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Sing.<\/td><td>ое<\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Sing.<\/td><td>им<br>ым<\/td><td>е<br>о<\/td><td>ем<br>ом<\/td><td>ем<br>ом<\/td><td>е<br>о<br>ие<\/td><td>е<br>е<br>ии<\/td><\/tr><\/tbody><\/table><\/div><h3 class=\\\"dn-h\\\">Plural<\/h3><div class=\\\"dn-sc\\\"><table class=\\\"dn-t\\\"><thead><tr class=\\\"dn-pre\\\"><th class=\\\"dn-g\\\"><\/th><th colspan=\\\"3\\\">без / вдоль / возле / вокруг / для / до / из(o) / из-за / из-под / кроме / мимо / на / напротив / недалеко от / около / от / позади / после / посреди / с (von) / со / у<\/th><th colspan=\\\"3\\\">благодаря / вопреки / вслед / к(о) / навстречу / наперекор / по / подобно / согласно,  / соответственно<\/th><th colspan=\\\"6\\\">в(о) ➡ / включая / за (für) / на ➡ / несмотря на / про / сквозь / спустя / через / чрез<\/th><th colspan=\\\"3\\\">за (hinter) / между / над(о) / перед(о) / по сравнению с(о) / под(о) / рядом с / с(o) (mit)<\/th><th colspan=\\\"3\\\">в(о) 📍 / на 📍 / о(бо) / при<\/th><\/tr><tr class=\\\"dn-case\\\"><th class=\\\"dn-g\\\"><\/th><th colspan=\\\"3\\\">Genitiv<\/th><th colspan=\\\"3\\\">Dativ<\/th><th colspan=\\\"6\\\">Akkusativ<\/th><th colspan=\\\"3\\\">Instrumental<\/th><th colspan=\\\"3\\\">Präpositiv<\/th><\/tr><tr class=\\\"dn-emo\\\"><th class=\\\"dn-g\\\"><\/th><th colspan=\\\"6\\\"><\/th><th colspan=\\\"3\\\">💀<\/th><th colspan=\\\"3\\\">😎<\/th><th colspan=\\\"6\\\"><\/th><\/tr><tr class=\\\"dn-kind\\\"><th class=\\\"dn-g\\\"><\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><th>Adjektiv<\/th><th colspan=\\\"2\\\">Substantiv<\/th><\/tr><tr class=\\\"dn-pm\\\"><th class=\\\"dn-g\\\"><\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><th><\/th><th>➖<\/th><th>➕<\/th><\/tr><\/thead><tbody><tr><th class=\\\"dn-g\\\">♂<\/th><td>их<br>ых<\/td><td>--<br>й<br>й*<br>жчшщ<br>ь<\/td><td>ов<br>ев<br>ёв<br>ей<br>ей<\/td><td>им<br>ым<\/td><td>--<br>й<br>я<br>ь<\/td><td>ам<br>ям<br>ям<br>ям<\/td><td>ие<br>ые<\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Pl.<\/td><td>их<br>ых<\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Gen. Pl.<\/td><td>ими<br>ыми<\/td><td>--<br>й<br>ь<\/td><td>ами<br>ями<br>ями<\/td><td>их<br>ых<\/td><td>--<br>й<br>ь<\/td><td>ах<br>ях<br>ях<\/td><\/tr><tr><th class=\\\"dn-g\\\">♀️<\/th><td><\/td><td>а<br>[жчшщ]a*<br>[жчшщ]a<br>ь<br>я<br>я*<\/td><td>--<br>--<br>ей<br>ей<br>й<br>--<\/td><td><\/td><td>а<br>я<br>ь<\/td><td>ам<br>ям<br>ям<\/td><td><\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Pl.<\/td><td><\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Gen. Pl.<\/td><td><\/td><td>а<br>ь<br>я<\/td><td>ами<br>ями<br>ями<\/td><td><\/td><td>а<br>я<\/td><td>ах<br>ях<\/td><\/tr><tr><th class=\\\"dn-g\\\">-<\/th><td><\/td><td>е<br>о<br>(е)<\/td><td>й<br>--<br>(ей)<\/td><td><\/td><td>е<br>о<\/td><td>ям<br>ам<\/td><td><\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Nom. Pl.<\/td><td><\/td><td colspan=\\\"2\\\" class=\\\"dn-ref\\\">Gen. Pl.<\/td><td><\/td><td>е<br>о<\/td><td>ями<br>ами<\/td><td><\/td><td>e<br>o<\/td><td>ях<br>ах<\/td><\/tr><\/tbody><\/table><\/div><p class=\\\"dn-foot\\\">*Betonung am Wortstamm<\/p>\";\nfunction go(){var w=document.querySelector('.wrap');if(!w||document.querySelector('.dp-note'))return;\nvar s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);\nvar d=document.createElement('details');d.className='dp-note';\nd.innerHTML='<summary>📋 Russisch Deklination <small>— declension table<\/small><\/summary><div class=\"dn-in\">'+BODY+'<\/div>';\ntry{if(localStorage.getItem('dp-note-open')==='1')d.open=true}catch(e){}\nd.addEventListener('toggle',function(){try{localStorage.setItem('dp-note-open',d.open?'1':'0')}catch(e){}});\nw.appendChild(d)}\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();"};
const HELPER="(function(){\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return parent}\nvar FID=__FID__,MOB=function(){return innerWidth<=640};\nfunction lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}\nfunction lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}\n/* --- return to the same spot: remember scroll position --- */\nvar st;addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(function(){lss('__dp_scroll',String(Math.round(scrollY)))},300)},{passive:true});\nvar y0=+(lsg('__dp_scroll')||0),moved=false;\n['touchstart','wheel','keydown'].forEach(function(ev){addEventListener(ev,function(){moved=true},{passive:true,once:true})});\nif(y0>40)[350,900,1700].forEach(function(ms){setTimeout(function(){if(!moved&&Math.abs(scrollY-y0)>40)scrollTo(0,y0)},ms)});\n/* --- keep the gap visible above the on-screen keyboard --- */\nfunction isField(el){return !!el&&(el.tagName==='TEXTAREA'||el.isContentEditable||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|color|file)$/i.test(el.type)))}\nfunction reveal(){var el=document.activeElement;if(!isField(el))return;if(el._dpFill)return;/* a writing box that fills the screen places itself (drill-polish.js) */var r=el.getBoundingClientRect(),vh=innerHeight;\n  if(r.top<vh*0.22||r.bottom>vh*0.62)scrollBy({top:r.top-vh*0.42,behavior:'smooth'})}\naddEventListener('focusin',function(e){if(!isField(e.target))return;try{SH().postMessage({dp:'kb',on:true},'*')}catch(x){}setTimeout(reveal,320);setTimeout(reveal,800)});\naddEventListener('focusout',function(){setTimeout(function(){if(!isField(document.activeElement)){try{SH().postMessage({dp:'kb',on:false},'*')}catch(x){}}},250)});\naddEventListener('resize',function(){setTimeout(reveal,80)});\naddEventListener('message',function(e){if(e.data&&e.data.dp==='reveal'){reveal();var nf=document.querySelector('#dpHost iframe:not([hidden])');if(nf)try{nf.contentWindow.postMessage({dp:'reveal'},'*')}catch(x){}}});\n/* --- swipe: left = next / skip, right = show the explanation again --- */\nvar toastEl;function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.setAttribute('aria-live','polite');\n  toastEl.style.cssText='position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:2147483000;padding:10px 18px;border-radius:999px;background:rgba(28,36,33,.88);color:#fff;font:700 15px system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .18s';document.body.appendChild(toastEl)}\n  toastEl.textContent=t;toastEl.style.opacity='1';clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.style.opacity='0'},650)}\nfunction vis(b){if(!b||b.disabled)return false;var r=b.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(b).visibility!=='hidden'}\nfunction findBtn(res){var bs=[].slice.call(document.querySelectorAll('button,[role=button],a.btn')).filter(vis);\n  for(var i=0;i<res.length;i++)for(var j=0;j<bs.length;j++){var t=(bs[j].textContent||'').replace(/\\s+/g,' ').trim();if(t.length<40&&res[i].test(t))return bs[j]}return null}\nvar NEXT=[/^(next|weiter|nächste|далее|дальше|следующ|suivant|continuer|下一|继续|finish|fertig)/i,/(→|›|»)$/,/^(new round|nouvelle série|neue runde|новый раунд)/i];\nvar SKIP=[/^(skip|überspringen|пропуст|passer|跳过)/i];\nfunction next(){var b=findBtn(NEXT);if(b){b.click();toast('Next →');return}b=findBtn(SKIP);if(b){b.click();toast('Skipped →')}}\nfunction explain(){var sels=['#fb .fb','.fb:not(:empty)','.feedback','#feedback','.rule','.exp','.explain','.expl','.why'];\n  for(var i=0;i<sels.length;i++){var els=document.querySelectorAll(sels[i]);for(var j=0;j<els.length;j++){var el=els[j];if(vis(el)&&(el.textContent||'').trim().length>8){\n    el.scrollIntoView({block:'center',behavior:'smooth'});var o=el.style.outline;el.style.outline='3px solid #2f7a5f';el.style.outlineOffset='3px';setTimeout(function(){el.style.outline=o},900);toast('← Explanation');return}}}\n  toast('No explanation yet')}\nfunction hScroll(el){for(;el&&el!==document.body&&el.nodeType===1;el=el.parentElement){var cs=getComputedStyle(el);\n  if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;if(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable)return true}return false}\nvar sx,sy,stt,ok=false;\naddEventListener('touchstart',function(e){ok=e.touches.length===1&&!hScroll(e.target);if(!ok)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;stt=Date.now()},{passive:true});\naddEventListener('touchend',function(e){if(!ok)return;ok=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;\n  if(Date.now()-stt>700||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.8)return;if(String(getSelection&&getSelection()||'').length)return;\n  if(dx<0)next();else explain()},{passive:true});\n\n/* --- extra sections (word formation, prepositions + case) inside the drill's own tab row --- */\nvar ALT=__ALT__;\nif(ALT)(function(){\n var active=null,frames={},host=null,busy=false,was=-1;\n var st=document.createElement('style');st.textContent=\n  'body.dp-alt{overflow:hidden!important}body.dp-alt .main,body.dp-alt .layout{display:none!important}'+\n  '#dpHost iframe{position:fixed;left:0;right:0;width:100%;border:0;z-index:30;background:var(--bg,#f2f4f0)}'+\n  '.dp-strip{display:flex;gap:4px;border-bottom:1px solid var(--line,var(--rule,#d5ddd8));margin-top:6px;margin-bottom:10px;overflow-x:auto;scrollbar-width:none}'+\n  '.dp-strip button{appearance:none;border:0;background:none;font:600 .95rem system-ui,-apple-system,\"Segoe UI\",sans-serif;color:var(--muted,#5d6b65);padding:10px 14px 9px;border-bottom:3px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap;min-height:44px}'+\n  '.dp-strip button[aria-selected=\"true\"]{color:var(--accent,#2f7a5f);border-bottom-color:var(--accent,#2f7a5f)}';\n (document.head||document.documentElement).appendChild(st);\n function esc(t){return String(t).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\n function q(s,r){return (r||document).querySelector(s)}\n function nav(){return document.getElementById('tabs')}\n function bnav(){return q('.bnav')}\n function mkTab(it){var tpl=q('#tabs .tab:not([data-dp-alt])'),b=document.createElement('button');b.type='button';b.className=tpl?tpl.className:'tab';b.setAttribute('role','tab');\n  b.dataset.dpAlt=it.kind;b.innerHTML=esc(it.label)+'<small>'+esc(it.small)+'<\/small>';b.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();activate(it.kind)},true);return b}\n function mkB(it){var tpl=q('.bnav button:not([data-dp-alt])'),b=document.createElement('button');b.type='button';b.className=tpl?tpl.className:'';\n  b.dataset.dpAlt=it.kind;b.innerHTML='<span class=\"bi\">'+it.icon+'<\/span><span class=\"bl\">'+esc(it.short)+'<\/span>';b.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();activate(it.kind)},true);return b}\n\n var orig=null;\n function ntabs(){var n=nav();return n?[].filter.call(n.children,function(t){return t.tagName==='BUTTON'||t.getAttribute('role')==='tab'}):[]}\n function snapB(){var bn=bnav();if(orig||!bn)return;var ts=ntabs(),bs=bn.children;if(bs.length!==ts.length||!bs.length)return;orig=[];\n  for(var i=0;i<bs.length;i++){var bi=q('.bi',bs[i]),bl=q('.bl',bs[i]);orig.push([bi?bi.innerHTML:'',bl?bl.textContent:''])}}\n function fixB(){var bn=bnav();if(!bn)return;var ts=ntabs(),bs=bn.children,k=0;\n  for(var i=0;i<bs.length&&i<ts.length;i++){var t=ts[i],bi=q('.bi',bs[i]),bl=q('.bl',bs[i]),want=null;\n   if(t.dataset.dpAlt){var it=ALT.items.filter(function(x){return x.kind===t.dataset.dpAlt})[0];if(it)want=[it.icon,it.short]}else{if(orig&&orig[k])want=orig[k];k++}\n   if(want&&bi&&bl){if(bi.innerHTML!==want[0])bi.innerHTML=want[0];if(bl.textContent!==want[1])bl.textContent=want[1]}}}\n function inject(){\n  if(ALT.mode==='tabs'){var n=nav();if(n&&!q('[data-dp-alt]',n)){snapB();var bef=q('[data-mode=\"miss\"]',n)||null;ALT.items.forEach(function(it){n.insertBefore(mkTab(it),bef)})}\n   fixB()}\n  else if(!q('.dp-strip')){var hd=q('header.top')||q('header');if(!hd)return;var sp=document.createElement('nav');sp.className='dp-strip wrap';sp.setAttribute('role','tablist');\n   var b0=document.createElement('button');b0.type='button';b0.setAttribute('role','tab');b0.dataset.dpDrill='1';b0.textContent=ALT.drillLabel;b0.addEventListener('click',function(){deactivate()});sp.appendChild(b0);\n   ALT.items.forEach(function(it){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.dpAlt=it.kind;b.textContent=it.label;b.addEventListener('click',function(){activate(it.kind)});sp.appendChild(b)});\n   hd.parentNode.insertBefore(sp,hd.nextSibling)}\n  mark()}\n function mark(){if(busy)return;busy=true;try{\n  [].forEach.call(document.querySelectorAll('[data-dp-alt]'),function(b){var on=b.dataset.dpAlt===active;\n   if(b.closest('.bnav')){if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}else if(b.getAttribute('aria-selected')!==String(on))b.setAttribute('aria-selected',String(on))});\n  if(active){[].forEach.call(document.querySelectorAll('#tabs .tab:not([data-dp-alt])'),function(b,i){if(b.getAttribute('aria-selected')==='true')was=i;if(b.getAttribute('aria-selected')!=='false')b.setAttribute('aria-selected','false')});\n   [].forEach.call(document.querySelectorAll('.bnav button:not([data-dp-alt])'),function(b){if(b.hasAttribute('aria-current'))b.removeAttribute('aria-current')})}\n  var d0=q('.dp-strip [data-dp-drill]');if(d0)d0.setAttribute('aria-selected',String(!active));\n }finally{setTimeout(function(){busy=false},0)}}\n function place(){var f=active&&frames[active];if(!f)return;var top=0,n=nav(),sp=q('.dp-strip'),bn=bnav();\n  var r=(sp&&sp.getBoundingClientRect().height?sp:(n&&n.getBoundingClientRect().height?n:null));if(r)top=Math.max(0,Math.round(r.getBoundingClientRect().bottom));\n  var bot=0;if(bn){var br=bn.getBoundingClientRect();if(br.height&&getComputedStyle(bn).display!=='none')bot=Math.round(innerHeight-br.top)}\n  f.style.top=top+'px';f.style.bottom='auto';f.style.height=Math.max(120,innerHeight-top-bot)+'px'}\n function ensureHost(){if(!host){host=document.createElement('div');host.id='dpHost';document.body.appendChild(host)}}\n addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='html'||!frames[m.kind]||frames[m.kind].srcdoc)return;frames[m.kind].srcdoc=m.html});\n function activate(kind){active=kind;lss('__dp_alt',kind);ensureHost();\n  Object.keys(frames).forEach(function(k){frames[k].hidden=k!==kind});\n  if(!frames[kind]){var f=document.createElement('iframe');f.setAttribute('allow','clipboard-write');f.dataset.kind=kind;f.title=kind;host.appendChild(f);frames[kind]=f;try{SH().postMessage({dp:'need',kind:kind,lang:ALT.lang},'*')}catch(x){}}\n  scrollTo(0,0);document.body.classList.add('dp-alt');mark();place();setTimeout(place,80);setTimeout(place,400);\n  try{SH().postMessage({dp:'alt',fid:FID,kind:kind},'*')}catch(x){}}\n function deactivate(){if(!active)return;active=null;lss('__dp_alt','');document.body.classList.remove('dp-alt');Object.keys(frames).forEach(function(k){frames[k].hidden=true});\n  /* the section you came from is the marked one again */\n  var T0=document.querySelectorAll('#tabs .tab:not([data-dp-alt])')[was],B0=document.querySelectorAll('.bnav button:not([data-dp-alt])')[was];if(T0)T0.setAttribute('aria-selected','true');if(B0)B0.setAttribute('aria-current','page');was=-1;mark();\n  try{SH().postMessage({dp:'alt',fid:FID,kind:null},'*')}catch(x){}}\n window.__dpAltOff=deactivate;window.__dpAltOn=function(k){if(active!==k&&ALT.items.some(function(i){return i.kind===k}))activate(k)};\n document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#tabs .tab, .bnav button');if(t&&!t.dataset.dpAlt&&active)deactivate()},true);\n addEventListener('resize',function(){place()});\n var mo=new MutationObserver(function(){requestAnimationFrame(function(){if(ALT.mode==='tabs')fixB();if(active)place();if(busy)return;inject();if(active)mark()})});\n mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','aria-current']});\n inject();var saved=lsg('__dp_alt');if(saved&&ALT.items.some(function(i){return i.kind===saved}))setTimeout(function(){activate(saved)},450);\n})();\n/* --- Word formation / Prep. + phrase inside a drill: a visible way back to the other sections --- */\nif(/^(wf|case)-/.test(FID))(function(){var P=null;try{P=parent!==window&&parent.__dpAltOff?parent:null}catch(e){}if(!P)return;\n var sp=P.document.querySelector('.dp-strip');if(sp&&sp.getBoundingClientRect().height)return;\n var w=document.querySelector('.wrap')||document.body,n='';try{n=SH().__dpNameOf(FID.replace(/^(wf|case)-/,''))}catch(e){}\n var b=document.createElement('button');b.type='button';b.className='dp-altback';b.innerHTML='<span aria-hidden=\"true\">‹</span> ';b.appendChild(document.createTextNode(n||'Back'));b.title='Back to the other sections of this drill';\n b.style.cssText='display:inline-flex;align-self:flex-start;justify-self:start;width:max-content;max-width:100%;align-items:center;gap:8px;min-height:40px;margin:8px 0 2px;padding:6px 16px 6px 12px;border:1px solid var(--line,currentColor);border-radius:999px;background:var(--sheet,var(--card,transparent));color:inherit;font:600 .95rem/1.2 system-ui,-apple-system,sans-serif;cursor:pointer';\n b.addEventListener('click',function(){P.__dpAltOff()});w.insertBefore(b,w.firstChild)})();\n/* --- per-drill extras (pinned buttons, short labels) --- */\nvar PIN=__PIN__;if(PIN){var s=document.createElement('style');s.textContent=PIN;(document.head||document.documentElement).appendChild(s)}\nvar SHORT=__SHORT__;\nif(SHORT){var apply=function(){if(!MOB())return;Object.keys(SHORT).forEach(function(id){var b=document.getElementById(id);if(b&&b.textContent!==SHORT[id]&&!b.dataset.dpLong){b.dataset.dpLong=b.textContent;b.textContent=SHORT[id]}})};\n  new MutationObserver(apply).observe(document.documentElement,{childList:true,subtree:true});apply()}\n})();\n";
const PIN={"en": "@media (max-width:640px){#actions{position:sticky;bottom:0;z-index:6;flex-wrap:nowrap!important;gap:6px!important;background:var(--sheet);padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 14px -12px rgba(0,0,0,.3)}#actions .btn{flex:1 1 0;min-width:0;padding-left:4px!important;padding-right:4px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:46px}}", "ru": "@media (max-width:820px){.sheet>.actions{position:sticky;bottom:var(--bnav-h,0px);z-index:4;background:var(--sheet);padding:10px 0 8px;margin-bottom:-4px;box-shadow:0 -10px 14px -12px rgba(0,0,0,.3)}}", "fr": "@media (max-width:640px){#actions{position:sticky;bottom:0;z-index:6;flex-wrap:nowrap!important;gap:6px!important;background:var(--sheet);padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 14px -12px rgba(0,0,0,.3)}#actions .btn{flex:1 1 0;min-width:0;padding-left:4px!important;padding-right:4px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:46px}}", "de": "@media (max-width:820px){.sheet>.actions{position:sticky;bottom:var(--bnav-h,0px);z-index:4;background:var(--sheet);padding:10px 0 8px;margin-bottom:-4px;box-shadow:0 -10px 14px -12px rgba(0,0,0,.3)}}"};
const ALTCFG={"ru": {"mode": "tabs", "lang": "ru", "items": [{"kind": "case", "label": "Prep. + full phrase", "small": "предлог + падеж", "icon": "🧭", "short": "Предл.+пад."}]}, "de": {"mode": "tabs", "lang": "de", "items": [{"kind": "case", "label": "Prep. + full phrase", "small": "Präposition + Kasus", "icon": "🧭", "short": "Präp.+Kasus"}]}};
const SHORT={"en": {"showBtn": "Answer", "checkBtn": "Check", "zeroBtn": "Ø"}, "fr": {"showBtn": "R\u00e9ponse", "checkBtn": "Corriger"}};

;
const DP_MOBILE="(function(){\n/* ===== phone comfort layer (added): bigger tap targets, readable small print, swipeable tab rows with an edge fade,\n   tap feedback, no accidental pull-to-refresh, and the bundle bars step aside while you scroll down ===== */\nif(window.__dpMob)return;window.__dpMob=1;\nvar MQ=matchMedia('(pointer:coarse) and (max-width:640px)');\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH(),root=document.documentElement;\nvar css='@media (pointer:coarse) and (max-width:640px){'+\n 'html,body{overscroll-behavior-y:contain;-webkit-tap-highlight-color:transparent}'+\n 'button,a,[role=button],[role=tab],summary,label,select,.tile,.chip,.tg{touch-action:manipulation}'+\n 'button:not(:disabled):active,[role=button]:active,[role=tab]:active,.tile:active,.chip:active,summary:active{filter:brightness(.88)}'+\n '.dp-tap{min-height:var(--dp-h)!important}.dp-tapw{min-width:var(--dp-w)!important}'+\n 'a.dp-tapa{padding-top:calc(var(--dp-h)*.2);padding-bottom:calc(var(--dp-h)*.2)}'+\n 'input.dp-cb{width:var(--dp-cb)!important;height:var(--dp-cb)!important;flex:none}'+\n '.dp-hs{-webkit-mask-image:linear-gradient(90deg,var(--dp-l,#000) 0,#000 22px,#000 calc(100% - 26px),var(--dp-r,#000) 100%);mask-image:linear-gradient(90deg,var(--dp-l,#000) 0,#000 22px,#000 calc(100% - 26px),var(--dp-r,#000) 100%)}'+\n '.dp-hs.dp-more-r{--dp-r:transparent}.dp-hs.dp-more-l{--dp-l:transparent}'+\n '}';\nvar st=document.createElement('style');st.id='dp-mobile';st.textContent=css;(document.head||document.documentElement).appendChild(st);\nfunction Z(){return parseFloat(getComputedStyle(root).zoom)||1}\nfunction vis(e){var r=e.getBoundingClientRect();if(!r.width||!r.height)return false;var c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'}\n/* ---------- one pass over the page (and again whenever the drill redraws) ---------- */\nvar TAPSEL='button,select,[role=button],[role=tab],summary,a[href]';\nfunction pass(scope){if(!MQ.matches)return;var z=Z(),H=40/z,W=40/z,TXT=11.5/z,IN=15.5/z;\n  root.style.setProperty('--dp-h',H.toFixed(1)+'px');root.style.setProperty('--dp-w',W.toFixed(1)+'px');root.style.setProperty('--dp-cb',(22/z).toFixed(1)+'px');\n  scope=scope||document.body;if(!scope||!scope.querySelectorAll)return;\n  /* 1. tap targets: controls that sit on their own (not inside running text) get at least 40 px */\n  [].forEach.call(scope.querySelectorAll(TAPSEL),function(e){if(e.dataset.dpT)return;if(!vis(e))return;e.dataset.dpT='1';\n    var c=getComputedStyle(e),r=e.getBoundingClientRect();\n    if(e.tagName==='A'){var nv=e.closest('nav,[role=tablist],.jump');if(nv&&r.height<34){[].forEach.call(nv.querySelectorAll('a'),function(x){x.classList.add('dp-tapa');x.dataset.dpT='1'})}else if(c.display!=='inline'&&r.height<36)e.classList.add('dp-tap');return}  /* links inside sentences stay as they are */\n    if(e.closest('svg,.dp-kbrow,.dp-sheet'))return;\n    if(r.height<36)e.classList.add('dp-tap');\n    if(r.width<34&&c.position!=='absolute')e.classList.add('dp-tapw')});\n  /* 2. plain checkboxes / radio buttons become finger-sized (styled switches are left alone) */\n  [].forEach.call(scope.querySelectorAll('input[type=checkbox],input[type=radio]'),function(e){if(e.dataset.dpT)return;e.dataset.dpT='1';\n    var c=getComputedStyle(e);if((c.appearance||c.webkitAppearance)==='none')return;var r=e.getBoundingClientRect();if(r.width&&r.width<20)e.classList.add('dp-cb')});\n  /* 3. typing: answer boxes at least ~15 px on screen */\n  [].forEach.call(scope.querySelectorAll('input:not([type]),input[type=text],input[type=search],textarea'),function(e){if(e.dataset.dpI)return;e.dataset.dpI='1';\n    var fs=parseFloat(getComputedStyle(e).fontSize);if(fs&&fs<IN)e.style.setProperty('font-size',IN.toFixed(1)+'px','important')});\n  /* 4. small print: nothing under ~11.5 px on screen (pictures and their labels excluded) */\n  var tw=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),n;\n  while(n=tw.nextNode()){var el=n.parentElement;if(!el||el.dataset.dpF)continue;if(n.data.trim().length<2)continue;el.dataset.dpF='1';\n    if(el.closest('svg,script,style,.dp-sheet,kbd'))continue;\n    var fs=parseFloat(getComputedStyle(el).fontSize);if(fs&&fs<TXT)el.style.setProperty('font-size',TXT.toFixed(1)+'px','important')}\n  hs(scope)}\n/* ---------- rows that scroll sideways: fade the edge that has more, keep the chosen tab in view ---------- */\nvar rows=[];\nfunction hs(scope){[].forEach.call((scope||document).querySelectorAll('nav,[role=tablist],div,ul,.tabs,.seg,.chips'),function(e){if(e.dataset.dpS)return;\n    var c=getComputedStyle(e);if(!(c.overflowX==='auto'||c.overflowX==='scroll'))return;e.dataset.dpS='1';\n    if((c.webkitMaskImage&&c.webkitMaskImage!=='none')||(c.maskImage&&c.maskImage!=='none'))return;\n    if(e.getBoundingClientRect().height>140)return;                 /* tables and long lists keep their own look */\n    var fx=e.querySelectorAll('*');for(var fi=0;fi<fx.length;fi++){var fp=getComputedStyle(fx[fi]).position;if(fp==='fixed'||fp==='sticky')return}   /* a mask would clip a player bar pinned inside the row */\n    e.classList.add('dp-hs');rows.push(e);e.addEventListener('scroll',function(){edge(e)},{passive:true});edge(e);center(e,false)})}\nfunction edge(e){var m=e.scrollWidth-e.clientWidth;e.classList.toggle('dp-more-r',m>4&&e.scrollLeft<m-4);e.classList.toggle('dp-more-l',m>4&&e.scrollLeft>4)}\nfunction center(e,smooth){var a=e.querySelector('[aria-selected=\"true\"],[aria-current=\"page\"],[aria-current=\"true\"],[aria-pressed=\"true\"],.on,.active,.sel');if(!a||!e.contains(a))return;\n  var er=e.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.left>=er.left+8&&ar.right<=er.right-8)return;\n  var to=e.scrollLeft+(ar.left-er.left)-(er.width-ar.width)/2;try{e.scrollTo({left:to,behavior:smooth?'smooth':'auto'})}catch(x){e.scrollLeft=to}}\ndocument.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('button,[role=tab],a');if(!t)return;\n  setTimeout(function(){rows.forEach(function(e){if(e.isConnected){edge(e);if(e.contains(t))center(e,true)}})},60)},true);\n/* ---------- run now and after every redraw (batched) ---------- */\nvar pend=[],tm=0;\nfunction queue(n){if(n&&n.nodeType===1)pend.push(n);if(!tm)tm=setTimeout(flush,180)}\nfunction flush(){tm=0;var p=pend;pend=[];if(p.length>40){pass(document.body)}else p.forEach(function(x){if(x.isConnected)pass(x)});rows=rows.filter(function(e){return e.isConnected});rows.forEach(edge)}\nfunction start(){pass(document.body);new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,queue)});}).observe(document.body,{childList:true,subtree:true});\n  /* elements that were hidden at first get checked when they appear */\n  document.addEventListener('click',function(){setTimeout(function(){pass(document.body)},350)},true)}\nif(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(start,50)});else setTimeout(start,50);\naddEventListener('message',function(e){if(e.data&&e.data.dp==='zoom')setTimeout(function(){[].forEach.call(document.querySelectorAll('[data-dp-t],[data-dp-f],[data-dp-i]'),function(x){delete x.dataset.dpT;delete x.dataset.dpF;delete x.dataset.dpI});pass(document.body)},120)});\n/* ---------- the bundle's bars step aside while you read down, and come back when you scroll up ---------- */\nif(sh&&sh!==window){var lastY=scrollY,acc=0,hidden=false,lastTouch=0,quiet=0;\n  addEventListener('touchmove',function(){lastTouch=Date.now()},{passive:true});\n  function tell(h){if(h===hidden)return;hidden=h;quiet=Date.now()+500;acc=0;try{sh.postMessage({dp:'chrome',hide:h},'*')}catch(x){}}\n  addEventListener('scroll',function(){var y=scrollY,d=y-lastY;lastY=y;if(!MQ.matches)return;\n    if(y<60){tell(false);return}\n    if(Date.now()<quiet||Date.now()-lastTouch>1200)return;      /* only real finger scrolling, never the drill's own jumps */\n    if(root.classList.contains('dp-typing'))return;\n    acc=(d>0)===(acc>0)?acc+d:d;\n    if(acc>48)tell(true);else if(acc<-36)tell(false)},{passive:true});\n  addEventListener('pagehide',function(){tell(false)})}\n})();\n";
;
const DP_THEME="(function(){\n/* ===== Themes (Dec 2026): \u2600 Sun (default), \ud83c\udf38 Spring morning (light), \ud83c\udf0c Cosmic violet (dark), Classic.\n   Recolours the bundle and every drill by swapping the shared palette colours in their stylesheets\n   (custom properties, plus a few interface colours written directly into rules); pictures keep their own colours.\n   Spring morning always uses the light styles and Cosmic violet always the dark ones, whatever the device is set to:\n   the drills' own \"dark mode\" rules are switched on or off for them. Classic brings the original colours back exactly.\n   This file is the single source: tools/build_shell.py puts it into shell/app.js and into every drill. ===== */\nif(window.__dpTheme||window.__dpScan)return;\nvar D=document,root=D.documentElement;\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH();\nfunction store(){try{return (sh||window).localStorage}catch(e){return null}}\nfunction theme(){var L=store(),v=null;try{v=L&&L.getItem('drillpack:shell:theme')}catch(e){}return v==='classic'||v==='spring'||v==='cosmic'?v:'sun'}\nfunction isOn(){return theme()!=='classic'}\n/* classic palette keys: light, then dark */\nvar LIGHT={bg:['#f2f4f0','#f2f5f3','#f7f5ef'],bg2:['#fbfbf8'],bar:['#ffffff','#fff'],fg:['#1c2421','#1b2421'],muted:['#5d6b65','#5d6b66'],\n  line:['#d5ddd8','#d8e0dc'],line2:['#bcc8c2'],line3:['#e3e9e5'],line4:['#e7ece8'],acc:['#2f7a5f','#2b7a5e'],soft:['#e2efe9','#e1efe9'],\n  gold:['#9a6a12'],goldS:['#f6ecd6'],ok:['#2f7a4a'],okS:['#e3f2e7'],bad:['#f8e6e1','#f7e5e0'],badL:['#dca395'],tint:['rgba(47,122,95,.09)','rgba(47,122,95,0.09)']};\nvar DARK={bg:['#141a18','#111715'],bg3:['#0f1a15'],bar:['#1c2422','#19211f'],fg:['#e6ece8','#e3ebe7'],muted:['#97a6a0','#93a39c'],\n  line:['#2f3b37','#2b3632'],line2:['#3d4b46'],line3:['#25302c'],acc:['#6cc4a0','#62c39c'],soft:['#1d3029','#1d3229'],\n  gold:['#e0b357','#e0b45e'],goldS:['#3a2f17','#2f2717'],ok:['#7fd49a'],okS:['#1d3326']};\n/* other drills' own palettes: recoloured by Spring morning and Cosmic violet only (Sun stays as it always was) */\nvar LIGHTX={'bg': ['#f3f4f1'], 'fg': ['#1d2320'], 'muted': ['#5e6a64'], 'line': ['#d9dfdb'], 'acc': ['#2b6f8f'], 'soft': ['#e2eef4']},DARKX={'bg': ['#121615', '#0f121b'], 'bar': ['#1a201e', '#171b28'], 'line': ['#2c3633', '#2c3346'], 'fg': ['#e5e9f4'], 'muted': ['#9aa2bc'], 'acc': ['#7cc0e0', '#8fa8ff'], 'soft': ['#1c2c34', '#232c4a']};\n/* drills with their own cream paper (\u0410\u0443\u0434\u0438\u0440\u043e\u0432\u0430\u043d\u0438\u0435): softened by Spring morning only */\nvar SPRINGX={bg:['#f6f3ec','#eef1f6','#f4f2ee'],bar:['#fffdf8'],line:['#d5dbe8','#dedad3']};\nvar PAL={\n sun:{l:{bg:'#fbf2e2',bg2:'#fdf7ec',bar:'#fffaf0',fg:'#33281c',muted:'#7b6a52',line:'#ecd9b8',line2:'#dcc196',line3:'#f3e4c8',line4:'#f6e8cf',acc:'#4a8636',soft:'#fde2cc',\n        gold:'#b7790a',goldS:'#ffefb8',ok:'#3f7f2f',okS:'#e8f3d6',bad:'#fde3d6',badL:'#f0a879',tint:'rgba(222,146,70,.13)'},\n      d:{bg:'#1c1611',bg3:'#1d1610',bar:'#271f17',fg:'#f4e7d2',muted:'#c0a98a',line:'#45372a',line2:'#5a4733',line3:'#33291f',acc:'#a8d27a',soft:'#4a2f22',\n        gold:'#f5c242',goldS:'#47360f',ok:'#a8d27a',okS:'#2c3a1b'}},\n spring:{l:{bg:'#e1dccd',bg2:'#e5e0d2',bar:'#e9e4d7',fg:'#2d2c26',muted:'#57584d',line:'#ccc5b1',line2:'#b4ab93',line3:'#d8d2c1',line4:'#ddd7c8',acc:'#33694b',soft:'#e8d9d1',\n        gold:'#765612',goldS:'#e8d6ab',ok:'#316a49',okS:'#d3dcc0',bad:'#ecd3cd',badL:'#cc9a8f',tint:'rgba(196,140,110,.13)'},force:'light'},\n cosmic:{d:{bg:'#0c0915',bg2:'#120d20',bg3:'#0e0a19',bar:'#171127',fg:'#ece6ff',muted:'#a99dcc',line:'#2c2347',line2:'#3c3062',line3:'#1f1836',line4:'#1f1836',acc:'#b39bff',soft:'#2b1e52',\n        gold:'#f0c46a',goldS:'#3a2c12',ok:'#7ee0b5',okS:'#16332a',bad:'#3d1a2c',badL:'#e88aa8',tint:'rgba(179,155,255,.14)'},force:'dark'}};\nfunction mapFor(t){var P=PAL[t],M={};if(!P)return M;\n  function put(src,dst){if(!dst)return;for(var k in src){var to=dst[k]||(k==='bg2'||k==='bg3'?dst.bg:k==='line4'?dst.line3:null);if(!to)continue;src[k].forEach(function(c){M[c]=to})}}\n  if(P.force==='light'){put(DARK,P.l);put(DARKX,P.l);put(LIGHT,P.l);put(LIGHTX,P.l);if(t==='spring')put(SPRINGX,P.l)}else if(P.force==='dark'){put(LIGHT,P.d);put(LIGHTX,P.d);put(DARK,P.d);put(DARKX,P.d)}else{put(LIGHT,P.l);put(DARK,P.d)}\n  return M}\n/* colours written directly into rules (not pictures): swapped too */\nvar LIT={'#2f7a5f':1,'#2b7a5e':1,'#6cc4a0':1,'#62c39c':1,'#f2f4f0':1,'#141a18':1,'#e2efe9':1,'#1d3029':1,'#d5ddd8':1,'#2f3b37':1};\nvar RE=/#[0-9a-f]{6}\\b|#[0-9a-f]{3}\\b|rgba?\\(\\s*[0-9.]+\\s*,\\s*[0-9.]+\\s*,\\s*[0-9.]+\\s*(?:,\\s*[0-9.]+\\s*)?\\)/gi;\nfunction norm(c){return c.toLowerCase().replace(/\\s+/g,'')}\nvar MAP={},CUR='';\nfunction swap(v,all){return v.replace(RE,function(c){var k=norm(c),n=MAP[k];if(n&&(all||LIT[k]))return n;return c})}\nvar DK=/\\(\\s*prefers-color-scheme\\s*:\\s*dark\\s*\\)/i,LT=/\\(\\s*prefers-color-scheme\\s*:\\s*light\\s*\\)/i,YES='(min-width: 0px)',NO='(max-width: 0.001px)';\nfunction media(r,force){var m=r.media;if(!m)return;var o=r.__dpm!=null?r.__dpm:m.mediaText;if(!DK.test(o)&&!LT.test(o))return;\n  var want=o;if(force==='dark')want=o.replace(DK,YES).replace(LT,NO);else if(force==='light')want=o.replace(DK,NO).replace(LT,YES);\n  if(want!==m.mediaText){if(r.__dpm==null)r.__dpm=o;try{m.mediaText=want}catch(e){}}}\nfunction rules(list,force){for(var i=0;i<list.length;i++){var r=list[i];\n    if(r.media&&r.cssRules)media(r,force);\n    if(r.cssRules&&!r.style){rules(r.cssRules,force);continue}\n    if(r.cssRules&&r.style)try{rules(r.cssRules,force)}catch(e){}\n    var s=r.style;if(!s)continue;\n    if(r.__dpo){for(var p in r.__dpo)s.setProperty(p,r.__dpo[p][0],r.__dpo[p][1]);r.__dpo=null}\n    if(!CUR||CUR==='classic')continue;\n    for(var j=0;j<s.length;j++){var p2=s[j],v=s.getPropertyValue(p2);if(!v||v.length>600)continue;\n      var nv=swap(v,p2.indexOf('--')===0);if(nv!==v){if(!r.__dpo)r.__dpo={};if(!r.__dpo[p2])r.__dpo[p2]=[v,s.getPropertyPriority(p2)];s.setProperty(p2,nv,s.getPropertyPriority(p2))}}}}\nfunction apply(){var t=theme();CUR=t;MAP=mapFor(t);var P=PAL[t]||{},force=P.force||'';\n  root.classList.toggle('dp-sun',t==='sun');root.classList.toggle('dp-spring',t==='spring');root.classList.toggle('dp-cosmic',t==='cosmic');\n  try{root.style.colorScheme=force||''}catch(e){}\n  [].forEach.call(D.styleSheets,function(sh2){var o=sh2.ownerNode;if(o&&o.id==='dp-sun-extra')return;var L;try{L=sh2.cssRules}catch(e){return}if(L)rules(L,force)});\n  if(D===(sh||window).document){var m=D.querySelectorAll('meta[name=theme-color]'),c={sun:['#fbf2e2','#1c1611'],spring:['#e1dccd','#e1dccd'],cosmic:['#0c0915','#0c0915'],classic:['#f2f4f0','#141a18']}[t];\n    if(m[0])m[0].content=c[0];if(m[1])m[1].content=c[1]}}\nif(!D.getElementById('dp-sun-extra')&&D!==(sh||window).document){var x=D.createElement('style');x.id='dp-sun-extra';\n  x.textContent='html.dp-sun .dp-khb{background:rgba(255,250,240,.95);border-color:#ecd9b8;color:#6b5a44}html.dp-sun .dp-khb kbd{background:#fff3dc;border-color:#e3c99c;color:#33281c}'+\n  '@media (prefers-color-scheme:dark){html.dp-sun .dp-khb{background:rgba(39,31,23,.95);border-color:#45372a;color:#d9c6a8}html.dp-sun .dp-khb kbd{background:#33291f;border-color:#5a4733;color:#f4e7d2}}'+\n  'html.dp-spring .dp-khb{background:rgba(233,228,215,.96);border-color:#ccc5b1;color:#57584d}html.dp-spring .dp-khb kbd{background:#e1dccd;border-color:#b4ab93;color:#2d2c26}'+\n  'html.dp-cosmic .dp-khb{background:rgba(23,17,39,.95);border-color:#2c2347;color:#a99dcc}html.dp-cosmic .dp-khb kbd{background:#1f1836;border-color:#3c3062;color:#ece6ff}';\n  (D.head||root).appendChild(x)}\nvar t=0;function soon(){if(!t)t=setTimeout(function(){t=0;if(isOn())apply()},60)}\nwindow.__dpTheme={apply:apply,on:isOn,theme:theme};\nfunction start(){apply();\n  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){if(ms[i].target&&ms[i].target.nodeName==='STYLE'){soon();return}var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeName==='STYLE'||n.nodeName==='LINK'){soon();return}}}}).observe(D.documentElement,{childList:true,subtree:true})}\nif(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();\naddEventListener('load',function(){if(isOn())apply()});\naddEventListener('message',function(e){if(e.data&&e.data.dp==='theme'){apply();[].forEach.call(D.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(x){}})}});\n})();";
const DP_MEDIA="/* All audio and video live on two media sites; this site holds only code and data.\n   Any file in an audio-\u2026/ or video-\u2026/ folder (\"audio-de/01.webm\", \"video-ru/x.mp4\") comes from zanimavkavka-audio,\n   except the files listed in MEDIA2_FILES in sw.js, which come from zanimavkavka-audio2 (new recordings).\n   The drills keep asking for the short path; this turns it into the media site's address. It runs in the shell and,\n   injected first, in every drill (as DP_MEDIA). sw.js uses the same rule and saves files under the short path,\n   so nothing already downloaded is fetched again.\n   The second site's list is copied here from sw.js by tools/build_shell.py (edit it in sw.js only). */\n(function(W){if(W.__dpMedia)return;\nvar BASE='https://lskadflk3t4.github.io/zanimavkavka-audio/';\nvar M2={\"base\": \"https://lskadflk3t4.github.io/zanimavkavka-audio2/\", \"files\": [\"audio-6/066.webm\", \"audio-6/067.webm\", \"audio-6/068.webm\", \"audio-6/069.webm\", \"audio-6/070.webm\", \"audio-6/071.webm\", \"audio-6/072.webm\", \"audio-6/073.webm\", \"audio-6/074.webm\", \"audio-6/075.webm\", \"audio-6/076.webm\", \"audio-6/077.webm\", \"audio-6/078.webm\", \"audio-6/079.webm\", \"audio-6/080.webm\", \"audio-6/081.webm\", \"audio-6/082.webm\", \"audio-6/083.webm\", \"audio-6/084.webm\", \"audio-de/v19.webm\", \"audio-de/v20.webm\", \"audio-de/v21.webm\", \"audio-de/v22.webm\", \"audio-de/v23.webm\", \"audio-de/v24.webm\", \"audio-de/v25.webm\", \"audio-de/v26.webm\", \"audio-ru/erzhenkov-bezdna-2-41.mp3\", \"audio-ru/kommersant-40.mp3\", \"audio-ru/kutepov-bolgariya-39.mp3\", \"audio-ru/levye-pravye-38.mp3\", \"audio-ru/serbiya-37.mp3\"]};   /* filled in from sw.js by tools/build_shell.py */\nvar ON2={};for(var i=0;i<M2.files.length;i++)ON2[M2.files[i]]=1;\nvar MEDIA=/^((?:audio|video)-[a-z0-9]+)\\/[^\\/?#]+\\.(webm|mp3|mp4|m4a|ogg|opus)$/i;\nvar D=W.document;\nfunction fix(u){if(typeof u!=='string'&&!(W.URL&&u instanceof W.URL))return u;\n  try{var app=new W.URL('./',D.baseURI),x=new W.URL(String(u),D.baseURI);\n    if(x.origin!==app.origin||x.pathname.indexOf(app.pathname)!==0)return u;\n    var rel=x.pathname.slice(app.pathname.length),m=MEDIA.exec(rel);\n    return m?(ON2[rel]?M2.base:BASE)+rel+x.search+x.hash:u}catch(e){return u}}\nW.__dpMedia=fix;\n/* fetch('audio-1/001.webm') \u2014 used for clips, waveforms and exports */\nvar F=W.fetch;\nif(F)W.fetch=function(i,o){try{if(i&&typeof i==='object'&&!(W.URL&&i instanceof W.URL)&&i.url){var f=fix(i.url);if(f!==i.url)i=new W.Request(f,i)}else i=fix(i)}catch(e){}return F.call(this,i,o)};\n/* audio.src=\u2026, source.src=\u2026, el.setAttribute('src',\u2026), new Audio(\u2026) */\nfunction hook(C){if(!C)return;var d=Object.getOwnPropertyDescriptor(C.prototype,'src');if(!d||!d.set)return;\n  Object.defineProperty(C.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,fix(v))}})}\nhook(W.HTMLMediaElement);hook(W.HTMLSourceElement);\nvar SA=W.Element.prototype.setAttribute;\nfunction media(e){return (W.HTMLMediaElement&&e instanceof W.HTMLMediaElement)||(W.HTMLSourceElement&&e instanceof W.HTMLSourceElement)}\nW.Element.prototype.setAttribute=function(n,v){if(media(this)&&String(n).toLowerCase()==='src')v=fix(String(v));return SA.call(this,n,v)};\nvar A=W.Audio;if(A){var NA=function Audio(s){return arguments.length?new A(fix(s)):new A()};NA.prototype=A.prototype;W.Audio=NA}\n/* players written straight into the page (<audio src=\"\u2026\"> in the markup or in innerHTML) */\nvar SEL='audio[src],video[src],source[src]';\nfunction one(e){var v=e.getAttribute('src'),f=fix(v);if(f===v)return;SA.call(e,'src',f);\n  if(e.tagName==='SOURCE'&&e.parentNode&&typeof e.parentNode.load==='function')e.parentNode.load()}\nfunction scan(n){if(!n||n.nodeType!==1)return;if(n.matches&&n.matches(SEL))one(n);if(n.firstElementChild)[].forEach.call(n.querySelectorAll(SEL),one)}\ntry{new W.MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)scan(a[j])}})\n  .observe(D.documentElement,{childList:true,subtree:true})}catch(e){}\nD.addEventListener('error',function(ev){var e=ev.target;if(e&&media(e))one(e)},true);   /* last resort */\n})(window);\n;\n/* One switch for every sound of the program (the speaker button in the bar, Alt+M).\n   Runs in the shell and, injected right after media.js, in every drill before the drill's own code, so nothing in a drill has to know about it:\n   - recordings and clips keep playing (the transcript still follows), but muted\n   - the device's voice is not started; the drill is told at once that the sentence is over, so nothing waits for it\n   - Web Audio (clips and effects) goes through a volume that is 0 while the sound is off\n   The choice is kept per device: \"drillpack:shell:sound\" = \"off\". */\n(function(W){if(W.__dpSound)return;\nvar K='drillpack:shell:sound',off=false,els=[],gains=[];\nfunction shell(){try{for(var w=W;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return W}\nfunction read(){try{return shell().localStorage.getItem(K)==='off'}catch(e){return false}}\nfunction each(list,fn){for(var i=list.length-1;i>=0;i--){var x=list[i].deref?list[i].deref():list[i];if(x)fn(x);else list.splice(i,1)}}\nfunction ref(x){return W.WeakRef?new W.WeakRef(x):x}\nfunction one(el){try{if(off){if(!el.__dpMu){el.__dpMu=1;el.__dpWas=el.muted}el.muted=true}else if(el.__dpMu){el.__dpMu=0;el.muted=!!el.__dpWas}}catch(e){}}\nfunction add(el){if(!el.__dpSnd){el.__dpSnd=1;els.push(ref(el))}one(el)}\n/* you pressed play and hear nothing: the shell says why */\nfunction hint(){try{var u=W.navigator.userActivation;if(u&&!u.isActive)return;shell().postMessage({dp:'muted'},'*')}catch(e){}}\nvar MP=W.HTMLMediaElement&&W.HTMLMediaElement.prototype,play=MP&&MP.play;\nif(play)MP.play=function(){add(this);if(off)hint();return play.apply(this,arguments)};\nW.document.addEventListener('play',function(e){if(e.target&&e.target.play)add(e.target)},true);\nvar SP=W.SpeechSynthesis&&W.SpeechSynthesis.prototype,speak=SP&&SP.speak;\nif(speak)SP.speak=function(u){if(!off)return speak.call(this,u);hint();\n  var say=function(n){try{u.dispatchEvent(new W.Event(n))}catch(e){}};W.setTimeout(function(){say('start');W.setTimeout(function(){say('end')},120)},10)};\nvar AN=W.AudioNode&&W.AudioNode.prototype,connect=AN&&AN.connect;\nif(connect)AN.connect=function(to){\n  if(!(W.AudioDestinationNode&&to instanceof W.AudioDestinationNode)||(W.OfflineAudioContext&&to.context instanceof W.OfflineAudioContext))return connect.apply(this,arguments);\n  var c=to.context,g=c.__dpG;if(!g){g=c.__dpG=c.createGain();g.gain.value=off?0:1;connect.call(g,to);gains.push(ref(g))}\n  connect.call(this,g);return to};\nfunction apply(){off=read();each(els,one);each(gains,function(g){try{g.gain.value=off?0:1}catch(e){}});\n  if(off)try{W.speechSynthesis.cancel()}catch(e){}\n  [].forEach.call(W.document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'sound'},'*')}catch(e){}})}\nW.addEventListener('message',function(e){if(e.data&&e.data.dp==='sound')apply()});\nW.addEventListener('keydown',function(e){if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&e.code==='KeyM'){var s=shell();if(s.__dpSoundToggle){e.preventDefault();e.stopPropagation();s.__dpSoundToggle()}}},true);\nW.__dpSound={off:function(){return off},apply:apply};\noff=read();\n})(window);";   /* shell/src/media.js: audio from the audio site; runs first in every drill */
;
const DP_V3="(function(){\n/* ===== v3 (Dec 2026), inside every drill except Беларуская and Словѣньскъ:\n   one main button in the same place everywhere — full width at the bottom on phones, bottom right on a computer.\n   It mirrors the drill's own Check / Next button (which steps aside while mirrored), and after Check the feedback is scrolled into view. ===== */\nif(window.__dpV3||window.__dpScan)return;window.__dpV3=1;\nvar FID=String(window.__dpFID||''),KIND=FID.split('-')[0];\nif(/^(by|cu)$/.test(KIND))return;\nvar D=document,root=D.documentElement;\nvar PHONE=matchMedia('(max-width:640px)');\nfunction vis(el){if(!el||el.hidden)return false;var r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;var cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'}\nfunction txt(e){return (e&&e.textContent||'').replace(/\\s+/g,' ').trim()}\nvar css=\n'.dp-dock{position:fixed;z-index:2147481500;display:flex;gap:8px;align-items:center;pointer-events:none}'+\n'.dp-dock[hidden]{display:none}'+\n'.dp-dock button{pointer-events:auto;appearance:none;border:0;cursor:pointer;font:700 1rem/1.1 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;border-radius:14px;min-height:52px;padding:0 26px;'+\n  'background:var(--jade,var(--accent,#2f7a5f));color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))));box-shadow:0 8px 22px -8px rgba(0,0,0,.45);touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+\n'.dp-dock button:disabled{opacity:.45;cursor:default;box-shadow:none}'+\n'.dp-dock button:focus-visible{outline:3px solid var(--gold,#c99a2e);outline-offset:2px}'+\n'.dp-dock kbd{margin-left:10px;font:600 .7rem/1 ui-monospace,Menlo,monospace;opacity:.8;color:inherit!important;background:none!important;border:1px solid currentColor!important;border-radius:5px;padding:2px 5px}'+\n'@media (min-width:641px){.dp-dock{right:24px;bottom:22px}}'+\n'@media (max-width:640px){.dp-dock{left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom,0px))}.dp-dock button{flex:1;min-height:54px}.dp-dock kbd{display:none}'+\n  'html.dp-docked body{padding-bottom:84px!important}}'+\n'[data-dp-docked]{position:absolute!important;left:-10000px!important;opacity:0!important;pointer-events:none!important}'+\n'@media (hover:none){.dp-dock kbd{display:none}}'+\n'.dp-mini{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:2147481400;display:flex;align-items:center;gap:4px;padding:5px 6px;border-radius:14px;'+\n  'background:var(--surface,var(--paper,#fff));color:var(--ink,#1c2421);border:1.5px solid var(--jade,var(--accent,#2f7a5f));box-shadow:0 8px 22px -8px rgba(0,0,0,.4);font:600 13px/1 system-ui,sans-serif}'+\n'.dp-mini[hidden]{display:none}.dp-mini button{appearance:none;border:0;background:none;color:inherit;min-width:42px;height:42px;border-radius:10px;font-size:17px;cursor:pointer;touch-action:manipulation}'+\n'.dp-mini .pp{background:var(--jade,var(--accent,#2f7a5f));color:var(--surface,#fff);font-size:15px}.dp-mini .rt{font-size:12.5px;font-weight:700;min-width:48px;border:1px solid var(--line,#d5ddd8)}'+\n'.dp-mini .tm{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;padding:0 6px}.dp-mini .tm b{font-variant-numeric:tabular-nums;font-weight:600;opacity:.75}'+\n'.dp-mini .tm i{display:block;height:4px;border-radius:2px;background:var(--jade,var(--accent,#2f7a5f));width:0;box-shadow:0 0 0 999px rgba(0,0,0,0)}'+\n'html.dp-typing .dp-mini{display:none}';\nvar st=D.createElement('style');st.id='dp-v3';st.textContent=css;(D.head||root).appendChild(st);\n\nvar dock=null,btn=null,src=null,phase='',lastCheckAt=0;\nfunction SH(){try{for(var w=window.parent;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH();\nfunction bar(){try{return sh&&sh.__dpBarAct&&sh.__dpBarAct.inBar()?sh.__dpBarAct:null}catch(e){return null}}\nfunction fire(){var s=src;if(!s)return;var k=phase;release();if(!s.isConnected){soon();return}s.click();if(k==='check'){lastCheckAt=Date.now();setTimeout(showFeedback,140)}else setTimeout(function(){try{scrollTo({top:0,behavior:'smooth'})}catch(e){}},60);soon()}\nfunction A(){return window.__dpA||null}\nfunction enabled(b){return b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'}\nfunction pick(){var a=A();if(!a)return null;var c=null,n=null;\n  try{c=a.check()}catch(e){}try{n=a.next()}catch(e){}\n  if(c&&c===src&&src.hasAttribute('data-dp-docked'))return {b:c,k:'check'};\n  if(n&&n===src&&src.hasAttribute('data-dp-docked')&&phase==='next')return {b:n,k:'next'};\n  /* restore the source for an honest visibility test */\n  var was=src;if(was)was.removeAttribute('data-dp-docked');\n  var cv=c&&vis(c),nv=n&&vis(n);\n  if(was)was.setAttribute('data-dp-docked','');\n  if(cv)return {b:c,k:'check'};\n  if(nv&&(window.__dpDockNext||Date.now()-lastCheckAt<15*60000||phase==='next'))return {b:n,k:'next'};\n  return null}\nfunction label(b){var t=txt(b).replace(/\\s*(↵|⏎|Enter)$/i,'').replace(/[›→▸]+$/,'').trim();if(!t||t.length>26)t=/next|weiter|suivant|далее|下一/i.test(t)?t.slice(0,24):'OK';return t}\nfunction release(){if(src){src.removeAttribute('data-dp-docked');src=null}}\nfunction paint(){paint.t=0;var p=pick(),B=bar();\n  if(!p){release();if(dock)dock.hidden=true;root.classList.remove('dp-docked');phase='';try{if(sh&&sh.__dpBarAct)sh.__dpBarAct.hide(FID)}catch(e){}mini();return}\n  if(!dock){dock=D.createElement('div');dock.className='dp-dock';dock.innerHTML='<button type=\"button\"><\/button>';btn=dock.firstChild;D.body.appendChild(dock);\n    btn.addEventListener('click',fire);dock.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true})}\n  if(src!==p.b){release();src=p.b}\n  phase=p.k;src.setAttribute('data-dp-docked','');\n  var l=label(src);btn.innerHTML='';btn.appendChild(D.createTextNode(l));if(matchMedia('(hover:hover)').matches){var k=D.createElement('kbd');k.textContent='Enter';btn.appendChild(k)}\n  btn.disabled=!enabled(src);\n  if(B){dock.hidden=true;root.classList.remove('dp-docked');try{B.show(FID,l,!enabled(src),fire)}catch(e){}}\n  else{try{if(sh&&sh.__dpBarAct)sh.__dpBarAct.hide(FID)}catch(e){}dock.hidden=false;root.classList.add('dp-docked')}\n  mini()}\nwindow.__dpV3Paint=function(){release();phase=phase;paint()};\nfunction soon(){if(!paint.t)paint.t=setTimeout(paint,120)}\n/* the drill's own check/next keep working by keyboard: a click on the hidden original still counts as a check */\nD.addEventListener('click',function(e){var a=A();if(!a)return;try{var c=a.check();if(c&&(e.target===c||c.contains(e.target))){lastCheckAt=Date.now()}}catch(x){}},true);\nD.addEventListener('keydown',function(e){if(e.key==='Enter'&&phase==='check'){lastCheckAt=Date.now();setTimeout(showFeedback,160)}},true);\n/* feedback into view (phones) */\nvar FB='#fb,.fb,#feedback,.feedback,#res,#result,.result,.verdict,.explain,#explain,.expl,.answer-box,[aria-live=\"polite\"],[role=\"status\"]';\nfunction showFeedback(){if(!PHONE.matches)return;var c=[].slice.call(D.querySelectorAll(FB)).filter(function(x){return vis(x)&&txt(x).length>2&&!x.closest('.dp-dock,.dp-khb,.dp-swt,.dp-ktoast')});\n  if(!c.length)return;var el=c[0],r=el.getBoundingClientRect(),bottom=innerHeight-90;\n  if(r.top<0||r.top>bottom-40)try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){el.scrollIntoView()}}\n/* ---------- phones: a slim player that stays at the bottom while you read the transcript ---------- */\nvar LIS={zhl:1,zhl2:1,zhmy:1,zhpod:1,zhfog:1,zhalien:1,dehoer:1,rul:1},mp=null;\nfunction au(){var a=[].slice.call(D.querySelectorAll('audio'));return a.filter(function(x){return !x.paused})[0]||a.filter(function(x){return x.currentSrc||x.src})[0]||null}\nfunction starts(){var s=[];try{if(typeof LINES!=='undefined'&&LINES&&LINES.length)s=LINES.map(function(L){return +L.s})}catch(e){}\n  if(!s.length)[].forEach.call(D.querySelectorAll('.pb[data-s],.ln[data-s],[data-start]'),function(b){s.push(+(b.dataset.s||b.dataset.start))});\n  s=s.filter(function(x){return !isNaN(x)}).sort(function(a,b){return a-b});return s}\nfunction stepL(d){var a=au();if(!a)return;var S=starts(),t=a.currentTime,to=null;\n  if(S.length){if(d>0){for(var i=0;i<S.length;i++)if(S[i]>t+0.3){to=S[i];break}}else{for(var j=S.length-1;j>=0;j--)if(S[j]<t-1.2){to=S[j];break}if(to==null)to=S[0]}}\n  else to=Math.max(0,t+(d>0?5:-5));\n  if(to!=null)try{a.currentTime=Math.max(0,to-0.05)}catch(e){}if(a.paused)toggle()}\nfunction toggle(){var a=au();if(!a)return;var pm=D.getElementById('pm');if(pm&&vis(pm)){pm.click();return}\n  /* the big play button is off screen: the drill still listens to its own button */\n  if(pm){pm.click();return}if(a.paused)a.play();else a.pause()}\nvar RATES=[0.75,0.9,1,1.15,1.3];\nfunction rate(){var s=D.getElementById('spd');if(s&&s.tagName==='SELECT'){var i=(s.selectedIndex+1)%s.options.length;s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));return s.options[i].text}\n  var a=au();if(!a)return '';var r=a.playbackRate||1,i2=RATES.indexOf(Math.round(r*100)/100),n=RATES[(i2+1)%RATES.length];[].forEach.call(D.querySelectorAll('audio'),function(x){x.playbackRate=n;x.defaultPlaybackRate=n});return n+'×'}\nfunction fmt(t){t=Math.floor(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}\nfunction mini(){if(!LIS[KIND]||!PHONE.matches){if(mp)mp.hidden=true;return}var a=au();\n  var big=D.getElementById('pm'),bigVis=big&&vis(big)&&(function(){var r=big.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight-60})();\n  var show=!!a&&(a.currentSrc||a.src)&&!bigVis&&scrollY>120&&!root.classList.contains('dp-typing');\n  if(!mp){if(!show)return;mp=D.createElement('div');mp.className='dp-mini';mp.innerHTML='<button type=\"button\" data-m=\"p\" aria-label=\"Previous line\">⏮<\/button><button type=\"button\" data-m=\"t\" class=\"pp\" aria-label=\"Play or pause\">▶<\/button><button type=\"button\" data-m=\"n\" aria-label=\"Next line\">⏭<\/button><span class=\"tm\"><i><\/i><b><\/b><\/span><button type=\"button\" data-m=\"r\" class=\"rt\" aria-label=\"Speed\">1×<\/button>';\n    D.body.appendChild(mp);mp.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});\n    mp.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;var m=b.dataset.m;if(m==='p')stepL(-1);else if(m==='n')stepL(1);else if(m==='t')toggle();else if(m==='r'){var r=rate();if(r)b.textContent=r}setTimeout(mini,80)})}\n  mp.hidden=!show;if(!show)return;var dk=D.querySelector('.dp-dock');mp.style.bottom=dk&&!dk.hidden?'76px':'';\n  mp.querySelector('.pp').textContent=a.paused?'▶':'❚❚';var d=a.duration||0;mp.querySelector('.tm b').textContent=fmt(a.currentTime)+(d?' / '+fmt(d):'');mp.querySelector('.tm i').style.width=(d?Math.min(100,a.currentTime/d*100):0)+'%';\n  var rt=mp.querySelector('.rt'),sp=D.getElementById('spd');rt.textContent=sp&&sp.tagName==='SELECT'&&sp.selectedOptions[0]?sp.selectedOptions[0].text:(Math.round((a.playbackRate||1)*100)/100)+'×'}\nif(LIS[KIND]){addEventListener('scroll',function(){if(!mini.t)mini.t=setTimeout(function(){mini.t=0;mini()},80)},{passive:true});\n  D.addEventListener('play',mini,true);D.addEventListener('pause',mini,true);D.addEventListener('timeupdate',function(){if(mp&&!mp.hidden)mini()},true)}\nfunction start(){new MutationObserver(soon).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','class','style','aria-disabled']});addEventListener('resize',soon);soon()}\nif(D.body)start();else addEventListener('DOMContentLoaded',start);\n})();\n";
;
const DP_UP="(function(){\n/* ===== interface upgrade (Nov 2026), inside every drill:\n   1. task first: long intros fold to one line, long chip rows fold to the chosen one\n   3. listening lists: status per part, lesson groups, Continue, mark as done\n   4. index of tabs and parts for the bundle's Ctrl+K and Today\n   6. key hints always visible on keyboard devices\n   9. phones: the bundle's bottom bar can be swiped to change section (stepSection) ===== */\nif(window.__dpUp)return;window.__dpUp=1;\nvar FID=String(window.__dpFID||''),KIND=FID.split('-')[0],SCAN=!!window.__dpScan;\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH(),root=document.documentElement,D=document;\nfunction RLS(){try{return sh?sh.localStorage:null}catch(e){return null}}\nfunction sg(k){var L=RLS();try{return L?L.getItem(k):null}catch(e){return null}}\nfunction ss(k,v){var L=RLS();try{if(L)L.setItem(k,v)}catch(e){}}\nfunction lg(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}\nfunction ls(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}\nfunction $(id){return D.getElementById(id)}\nfunction $$(s,r){return [].slice.call((r||D).querySelectorAll(s))}\nfunction vis(el){if(!el||el.hidden||el.disabled)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'}\nfunction txt(e){return (e&&e.textContent||'').replace(/\\s+/g,' ').trim()}\nfunction esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\nfunction ready(fn){if(D.body)fn();else addEventListener('DOMContentLoaded',fn)}\nvar PHONE=matchMedia('(max-width:640px)'),FINE=matchMedia('(hover:hover) and (pointer:fine)');\nvar PLAYER={zhl:1,zhl2:1,zhmy:1,zhpod:1,zhfog:1,zhalien:1,dehoer:1};\n\n/* ---------- starting today's review from outside (Today → Start session) ---------- */\nfunction clickWhen(find,tries,done){var el=null;try{el=find()}catch(e){}if(el){el.click();if(done)setTimeout(done,250);return}if(tries<=0)return;setTimeout(function(){clickWhen(find,tries-1,done)},150)}\nfunction byText(re){return $$('button,[role=tab]').filter(function(b){return vis(b)&&re.test(txt(b))})[0]||null}\nvar OWNDUE=window.__dpStartDue;   /* a drill that knows best how to start its review */\nwindow.__dpStartDue=function(){\n  if(typeof OWNDUE==='function'){try{if(OWNDUE())return true}catch(e){console.error(e)}}\n  if(PLAYER[KIND]&&KIND!=='dehoer'){clickWhen(function(){return D.querySelector('.ztab[data-tab=\"build\"]')},20,function(){clickWhen(function(){return D.querySelector('[data-mode=\"due\"]')},20)});return true}\n  if(KIND==='hsk'){clickWhen(function(){return $$('.tab').filter(function(t){return /错题/.test(t.textContent)})[0]},20,function(){clickWhen(function(){return byText(/^\\s*(Start review|Today)/i)},12)});return true}\n  var b=D.querySelector('#sdue,#godue,#rDue:not([disabled])');if(b){b.click();return true}\n  var t=byText(/^(review|wiederhol|nur wiederhol)/i)||byText(/\\bdue\\b/i);if(t){t.click();return true}\n  return false};\n\n/* ---------- index for Ctrl+K and Today (tabs and parts of this drill) ---------- */\nfunction tablist(){var t=D.querySelector('[role=tablist][data-dp-lifted]')||$$('[role=tablist]').filter(function(x){return x.querySelector('[role=tab]')})[0];return t||null}\nfunction tabLabel(b){var te=b.querySelector('.te');if(te)return txt(te);var c=b.cloneNode(true);$$('small,.n,sup,b',c).forEach(function(x){x.remove()});return txt(c).replace(/^[^\\p{L}\\p{N}]+/u,'').replace(/\\s+\\d+$/,'')}\nvar ixT=0,lastIx='';\nfunction index(){ixT=0;if(KIND==='case')return;var o={t:[],p:[],at:Date.now()},tl=tablist();\n  if(tl)$$('[role=tab]',tl).forEach(function(b){if(b.hidden||b.style.display==='none')return;var l=tabLabel(b);if(l&&o.t.indexOf(l)<0)o.t.push(l)});\n  var ps=$('psel');if(ps)$$('option',ps).forEach(function(op){if(!op.value)return;var g=op.parentNode&&op.parentNode.tagName==='OPTGROUP'?op.parentNode.label:'';o.p.push([op.value,txt(op),g])});\n  if(KIND==='rul'){var cs=$$('#lessonList .lesson[data-id]');if(cs.length)o.p=cs.map(function(c){var n=c.querySelector('.num'),h=c.querySelector('h3');return [c.dataset.id,(n?txt(n)+' · ':'')+(h?txt(h):c.dataset.id),'']});\n    else{try{var old=JSON.parse(sg('drillpack:shell:idx:rul')||'null');if(old&&old.p)o.p=old.p}catch(e){}}}\n  if(KIND==='dehoer'){if(!index.dh){index.dh=1;fetch('dehoer-data.json').then(function(r){return r.json()}).then(function(d){index.dhp=(d.parts||[]).map(function(x){return [x.id,x.id+' · '+(x.group?x.group+' — ':'')+(x.title||''),x.ex||'Goethe-Zertifikat B2']});soonIndex()}).catch(function(){})}\n    if(index.dhp)o.p=index.dhp}\n  var j=JSON.stringify([o.t,o.p]);if(j===lastIx&&!SCAN)return;lastIx=j;ss('drillpack:shell:idx:'+FID,JSON.stringify(o))}\nfunction soonIndex(){if(!ixT)ixT=setTimeout(index,SCAN?100:4000)}\nready(function(){setTimeout(index,SCAN?1500:2500)});\nwindow.__dpIndex=index;\nif(SCAN)return;   /* a drill opened quietly by Today to read its numbers needs nothing else */\n\n/* ---------- styles ---------- */\nvar css=\n/* 1. folded intros */\n'.dp-clamp{display:-webkit-box!important;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer;position:relative;padding-right:5.5em!important}'+\n'.dp-clamp::after{content:\"more ▾\";position:absolute;right:0;bottom:0;padding-left:1.6em;color:var(--accent,var(--jade,#2f7a5f));font-weight:600;font-size:.85em;background:linear-gradient(90deg,transparent,var(--bg,var(--paper,#f2f4f0)) 1.2em)}'+\n'.dp-clamp.dp-open{display:block!important;-webkit-line-clamp:unset;padding-right:0!important}'+\n'.dp-clamp.dp-open::after{content:\"less ▴\";position:static;padding-left:.5em;background:none}'+\n'nav.chips.dp-fold>button.chip:not([aria-pressed=\"true\"]):not(.dp-more){display:none!important}'+\n'nav.chips .dp-more{border-style:dashed!important}'+\n/* 3. listening lists */\n'#parts.dp-grouped{display:block!important}'+\n'.dp-grp{margin:0 0 12px}.dp-grph{display:flex;align-items:baseline;gap:10px;margin:4px 0 6px;font:600 12.5px/1.3 system-ui,-apple-system,\"Segoe UI\",sans-serif;color:var(--muted,#5d6b65);letter-spacing:.02em}'+\n'.dp-grph b{color:var(--ink,#1c2421);font-weight:700}.dp-grph .dp-bar{flex:0 0 90px;height:5px;border-radius:3px;background:var(--line,#d5ddd8);overflow:hidden;align-self:center}.dp-grph .dp-bar i{display:block;height:100%;background:var(--jade,var(--accent,#2f7a5f))}'+\n'.dp-grpb{display:flex;flex-wrap:wrap;gap:6px}'+\n'#parts a{position:relative}'+\n'#parts a.dp-ps1{box-shadow:inset 3px 0 0 var(--gold,#c99a2e)}'+\n'#parts a.dp-ps2{background:var(--jade-soft,#e2efe9)!important;border-color:var(--jade,#2f7a5f)!important}'+\n'#parts a.dp-ps2::before{content:\"✓\";position:absolute;top:3px;right:6px;font:700 11px/1 system-ui,sans-serif;color:var(--jade,#2f7a5f)}'+\n'#parts a .dp-mb{position:absolute;top:-6px;right:-6px;min-width:17px;height:17px;border-radius:9px;background:#b4442f;color:#fff;font:700 10px/17px system-ui,sans-serif;text-align:center;padding:0 4px;box-shadow:0 0 0 2px var(--bg,#fff)}'+\n'.dp-legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin:2px 0 10px;font:12px/1.3 system-ui,sans-serif;color:var(--muted,#5d6b65)}.dp-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:5px;border:1px solid var(--line,#ccc)}'+\n'.dp-legend .l1{box-shadow:inset 3px 0 0 var(--gold,#c99a2e)}.dp-legend .l2{background:var(--jade-soft,#e2efe9);border-color:var(--jade,#2f7a5f)}.dp-legend .l3{background:#b4442f;border-color:#b4442f;border-radius:50%}'+\n'.picker .dp-cont{background:var(--jade,#2f7a5f)!important;color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))))!important;border-color:var(--jade,#2f7a5f)!important;font-weight:600;white-space:nowrap}'+\n'.picker .dp-cont[hidden],.picker .dp-done[hidden]{display:none!important}'+\n'.picker .dp-done[aria-pressed=\"true\"]{background:var(--jade-soft,#e2efe9)!important;border-color:var(--jade,#2f7a5f)!important;color:var(--jade,#2f7a5f)!important;font-weight:700}'+\n'@media (max-width:640px){.picker .dp-cont .dpl,.picker .dp-done .dpl{display:none}}'+\n/* 6. key hints */\n'.dp-khb{position:fixed;left:12px;bottom:12px;z-index:2147482000;display:flex;align-items:center;gap:2px;flex-wrap:wrap;max-width:min(760px,calc(100vw - 24px));background:rgba(255,255,255,.94);color:#3b4a44;border:1px solid #d5ddd8;border-radius:10px;padding:4px 4px 4px 8px;box-shadow:0 4px 14px rgba(0,0,0,.08);font:12px/1.2 system-ui,-apple-system,\"Segoe UI\",sans-serif;pointer-events:none;transition:opacity .2s}'+\n'.dp-khb[hidden]{display:none}.dp-khb span{white-space:nowrap;padding:2px 6px}.dp-khb kbd{font:600 11px/1.5 ui-monospace,Menlo,monospace;border:1px solid #c9d2cd;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#f6f8f7;margin-right:4px;color:#1c2421}'+\n'.dp-khb button{pointer-events:auto;appearance:none;border:0;background:none;color:#7a8781;cursor:pointer;font:600 13px/1 system-ui,sans-serif;border-radius:6px;padding:4px 6px}.dp-khb button:hover{background:#eef2f0;color:#1c2421}'+\n'.dp-khb.dp-dim{opacity:.35}'+\n'@media (prefers-color-scheme:dark){html:not([data-theme=light]) .dp-khb{background:rgba(25,33,31,.94);color:#c9d6d0;border-color:#2f3b37}html:not([data-theme=light]) .dp-khb kbd{background:#24302c;border-color:#3d4b46;color:#e3ebe7}}'+\n'body:has(.bar .bar-in) .dp-khb,body:has(#actions[style*=\"sticky\"]) .dp-khb{bottom:74px}'+\n/* 9. swipe */\n'.dp-swt{position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:2147482500;background:rgba(28,36,33,.92);color:#fff;border-radius:14px;padding:12px 18px;font:600 15px/1.3 system-ui,-apple-system,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .18s}'+\n'.dp-swt small{display:block;font-weight:500;font-size:12px;opacity:.75;margin-top:3px}.dp-swt.on{opacity:1}'+\n'html.dp-swiping body{transition:transform .12s ease-out}'+\n/* 10. phones: the part picker gets its own full-width row, buttons below */\n'@media (max-width:640px){.picker:has(>#psel){flex-wrap:wrap!important;row-gap:8px!important}.picker>#psel{flex:1 1 100%!important;order:-1;width:100%!important;max-width:none!important;min-width:0}}';\nvar st=D.createElement('style');st.id='dp-up';st.textContent=css;(D.head||root).appendChild(st);\n\n/* =============== 1. task first =============== */\nvar CLAMP='header.top .lede,.wrap>header .lede,p.lede,#panel>.phead>p.sub,#panel>p.lvsub,.tabpane>p.lede,header p.intro,.hero p.sub';\nvar OPEN={};try{OPEN=JSON.parse(sg('drillpack:shell:intro-open:'+FID)||'{}')||{}}catch(e){OPEN={}}\nfunction keyOf(p){return txt(p).slice(0,40)}\nfunction clampAll(){$$(CLAMP).forEach(function(p){if(p.dataset.dpC)return;if(!vis(p))return;var lh=parseFloat(getComputedStyle(p).lineHeight)||20;\n    if(p.getBoundingClientRect().height<lh*1.8)return;p.dataset.dpC='1';p.classList.add('dp-clamp');if(OPEN[keyOf(p)])p.classList.add('dp-open');\n    p.title='Tap to show or hide the explanation'});\n  /* chip rows with many options: show only the chosen one until you ask for the rest */\n  $$('nav.chips').forEach(function(n){var B=$$('button.chip',n).filter(function(b){return !b.classList.contains('dp-more')});if(B.length<8||n.dataset.dpF)return;\n    if(!B.some(function(b){return b.getAttribute('aria-pressed')==='true'}))return;n.dataset.dpF='1';\n    var m=D.createElement('button');m.type='button';m.className='chip dp-more';n.appendChild(m);\n    function lab(){var on=n.classList.contains('dp-fold');m.textContent=on?'▾ '+(B.length-1)+' more':'▴ fewer';m.setAttribute('aria-expanded',String(!on))}\n    if(sg('drillpack:shell:chips-open:'+FID)!=='1')n.classList.add('dp-fold');lab();\n    m.addEventListener('click',function(e){e.stopPropagation();n.classList.toggle('dp-fold');ss('drillpack:shell:chips-open:'+FID,n.classList.contains('dp-fold')?'0':'1');lab()});\n    n.addEventListener('click',function(e){var b=e.target.closest('button.chip');if(b&&b!==m&&!n.classList.contains('dp-fold'))setTimeout(function(){if(n.isConnected){n.classList.add('dp-fold');ss('drillpack:shell:chips-open:'+FID,'0');lab()}},50)})})}\nD.addEventListener('click',function(e){var p=e.target.closest&&e.target.closest('.dp-clamp');if(!p)return;if(e.target.closest('a,button,.w,[data-w]'))return;\n  if(getSelection&&String(getSelection()).length)return;p.classList.toggle('dp-open');OPEN[keyOf(p)]=p.classList.contains('dp-open')?1:0;ss('drillpack:shell:intro-open:'+FID,JSON.stringify(OPEN))});\n\n/* =============== 3. listening lists =============== */\nvar GROUPS={\n  zhl:[[1,12],[13,23],[24,35],[36,45],[46,53],[54,63],[64,71],[72,82],[83,91],[92,101],[102,109],[110,119],[120,128],[129,136]].map(function(r,i){return {a:r[0],b:r[1],l:'Lesson '+(i+1)}}),\n  zhl2:[[1,'家庭 Family'],[18,'住房 Housing'],[34,'教育 Education'],[51,'消费 Spending'],[68,'健康 Health'],[85,'聊天 Chatting'],[93,'南北差异 North and south'],[110,'送礼 Giving gifts'],[125,'中国与世界 China and the world'],[140,'城市化 Urbanisation'],[155,'生活中的科技 Technology'],[170,'求职 Job hunting']].map(function(r,i,A){return {a:r[0],b:A[i+1]?A[i+1][0]-1:9999,l:'Lesson '+(i+1)+' · '+r[1]}})\n};\nvar PK='dp-parts',PS=lg(PK,{})||{},MISSK='zhl-miss';\nvar curP=null,bits=null,dirty=false,BUCKET=5;\nfunction b64(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}\nfunction unb64(s,n){var u=new Uint8Array(n);try{var b=atob(s||'');for(var i=0;i<b.length&&i<n;i++)u[i]=b.charCodeAt(i)}catch(e){}return u}\nfunction cnt(u){var c=0;for(var i=0;i<u.length;i++){var x=u[i];while(x){c+=x&1;x>>=1}}return c}\nfunction pid(){var ps=$('psel');return ps&&ps.value?ps.value:null}\nfunction rec(id){return PS[id]||(PS[id]={})}\nfunction save(){ls(PK,PS);dirty=false}\nfunction missBy(){var o=lg(MISSK,{})||{},m={};Object.keys(o).forEach(function(k){var p=k.split(':')[1];if(p)m[p]=(m[p]||0)+1});return m}\nfunction au(){return $('au')}\nfunction nB(){var a=au();return a&&isFinite(a.duration)&&a.duration>0?Math.ceil(a.duration/BUCKET):0}\nfunction loadBits(){var n=nB();if(!n||!curP){bits=null;return}var r=rec(curP);bits=unb64(r.b,Math.ceil(n/8))}\nfunction track(){var a=au(),n=nB();if(!a||a.paused||!curP||!n)return;if(!bits||bits.length!==Math.ceil(n/8))loadBits();if(!bits)return;\n  var i=Math.floor(a.currentTime/BUCKET);if(i>=n)return;var by=i>>3,bt=1<<(i&7);if(bits[by]&bt)return;bits[by]|=bt;\n  var r=rec(curP),c=Math.min(1,cnt(bits)/n);r.c=Math.round(c*100)/100;r.t=Date.now();if(!r.s)r.s=1;\n  if(c>=0.85&&r.s!==2){r.s=2;delete r.b;paint();toast('✓ Part '+curP+' listened'+(nextUndone(curP)?' · Continue with '+nextUndone(curP):''))}\n  if(r.s!==2)r.b=b64(bits);dirty=true;if(!track.t)track.t=setTimeout(function(){track.t=0;if(dirty)save();paint()},4000)}\nfunction switchTo(id){if(id===curP)return;if(dirty)save();curP=id;bits=null;paint()}\nfunction nextUndone(from){var ids=$$('#psel option').map(function(o){return o.value});var i=ids.indexOf(from);for(var k=i+1;k<ids.length;k++)if(!PS[ids[k]]||PS[ids[k]].s!==2)return ids[k];return null}\nfunction contTarget(){var ids=$$('#psel option').map(function(o){return o.value}),cur=pid();\n  var prog=ids.filter(function(i){return PS[i]&&PS[i].s===1&&i!==cur}).sort(function(a,b){return (PS[b].t||0)-(PS[a].t||0)})[0];if(prog)return prog;\n  var lastDone=-1;ids.forEach(function(i,k){if(PS[i]&&PS[i].s===2)lastDone=k});\n  for(var k=lastDone+1;k<ids.length;k++)if(!PS[ids[k]]||PS[ids[k]].s!==2)return ids[k]===cur?null:ids[k];\n  return null}\nvar grouped=false,legend=null,contB=null,doneB=null,sumBase=null;\nfunction setupList(){var parts=$('parts'),pick=D.querySelector('.picker'),all=$('allparts');if(!parts||!pick||!all||!$('psel'))return false;\n  var A=$$('#parts > a[data-id]');if(!A.length)return false;\n  var G=GROUPS[KIND];if(G&&!grouped){grouped=true;parts.classList.add('dp-grouped');\n    G.forEach(function(g,gi){var box=D.createElement('div');box.className='dp-grp';box.dataset.g=gi;box.innerHTML='<div class=\"dp-grph\"><b></b><span class=\"dp-n\"></span><span class=\"dp-bar\"><i></i></span></div><div class=\"dp-grpb\"></div>';\n      box.querySelector('b').textContent=g.l;var body=box.lastChild;A.forEach(function(a){var n=+a.dataset.id;if(n>=g.a&&n<=g.b)body.appendChild(a)});if(body.children.length)parts.appendChild(box)});\n    A.filter(function(a){return a.parentNode===parts}).forEach(function(a){var box=parts.querySelector('.dp-grp:last-child .dp-grpb');if(box)box.appendChild(a)})}\n  if(!legend){legend=D.createElement('div');legend.className='dp-legend';legend.innerHTML='<span><i class=\"l1\"></i>started</span><span><i class=\"l2\"></i>listened (85 %+) or marked done</span><span><i class=\"l3\"></i>mistakes to redo</span>';parts.parentNode.insertBefore(legend,parts)}\n  var su=all.querySelector('summary');if(su&&sumBase==null)sumBase=txt(su);\n  contB=D.createElement('button');contB.type='button';contB.className='nbtn dp-cont';contB.hidden=true;\n  contB.addEventListener('click',function(){var t=contB.dataset.p;if(t)location.hash='#p'+t});\n  doneB=D.createElement('button');doneB.type='button';doneB.className='nbtn dp-done';doneB.title='Mark this part as done (or not)';\n  doneB.addEventListener('click',function(){var p=pid();if(!p)return;var r=rec(p);if(r.s===2){r.s=r.c>0?1:0;if(!r.s)delete PS[p]}else{r.s=2;r.m=1;r.t=Date.now();delete r.b}save();paint();\n    if(r.s===2){var nx=nextUndone(p);toast('✓ Part '+p+' done'+(nx?' · next: '+nx:''))}});\n  var nt=$('nextTop');(nt&&nt.parentNode===pick?nt:pick.lastChild).after(contB);contB.after(doneB);\n  /* the list stays shut once you have progress, so the player and text come first */\n  var any=Object.keys(PS).length>0,pref=sg('drillpack:shell:grid-open:'+FID);\n  all.open=pref==null?(!any&&!PHONE.matches):pref==='1';\n  all.addEventListener('toggle',function(){ss('drillpack:shell:grid-open:'+FID,all.open?'1':'0')});\n  return true}\nfunction paint(){var parts=$('parts');if(!parts)return;var M=missBy(),done=0,prog=0,ids=[];\n  $$('#parts a[data-id]').forEach(function(a){var id=a.dataset.id,r=PS[id],s=r&&r.s||0;ids.push(id);a.classList.toggle('dp-ps1',s===1);a.classList.toggle('dp-ps2',s===2);if(s===2)done++;else if(s===1)prog++;\n    var mb=a.querySelector('.dp-mb'),m=M[id]||0;if(m){if(!mb){mb=D.createElement('span');mb.className='dp-mb';a.appendChild(mb)}mb.textContent=m;mb.title=m+' mistakes to redo'}else if(mb)mb.remove();\n    var t=a.getAttribute('data-dp-t0');if(t==null){t=a.title||'';a.setAttribute('data-dp-t0',t)}\n    a.title=(s===2?'Done':s===1?'Started · '+Math.round((r.c||0)*100)+' % listened':'Not started')+(m?' · '+m+' mistakes':'')});\n  $$('.dp-grp').forEach(function(g){var a=$$('a[data-id]',g),d=a.filter(function(x){return x.classList.contains('dp-ps2')}).length;g.querySelector('.dp-n').textContent=d+' / '+a.length;g.querySelector('.dp-bar i').style.width=(a.length?Math.round(d/a.length*100):0)+'%'});\n  var su=$('allparts')&&$('allparts').querySelector('summary');if(su&&sumBase!=null)su.textContent=sumBase+' · '+done+' done'+(prog?' · '+prog+' started':'');\n  var p=pid();if(doneB){var on=!!(p&&PS[p]&&PS[p].s===2);doneB.setAttribute('aria-pressed',String(on));doneB.innerHTML=on?'✓<span class=\"dpl\"> Done</span>':'○<span class=\"dpl\"> Mark done</span>'}\n  if(contB){var t=contTarget();contB.hidden=!t;if(t){contB.dataset.p=t;var lab=$$('#psel option').filter(function(o){return o.value===t})[0];contB.innerHTML='▶<span class=\"dpl\"> Continue '+esc(t)+'</span>';contB.title='Continue: '+(lab?txt(lab):t)}}}\nfunction startList(){if(!PLAYER[KIND]||KIND==='dehoer')return;var n=0;(function wait(){if(setupList()){curP=pid();paint();\n      var a=au();if(a){a.addEventListener('timeupdate',track);a.addEventListener('loadedmetadata',function(){bits=null});a.addEventListener('pause',function(){if(dirty)save()})}\n      addEventListener('hashchange',function(){setTimeout(function(){switchTo(pid())},60)});\n      var ps=$('psel');if(ps)new MutationObserver(function(){switchTo(pid())}).observe(ps,{attributes:true});setInterval(function(){var p=pid();if(p!==curP)switchTo(p);else paint()},5000);\n      addEventListener('pagehide',function(){if(dirty)save()});D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden'&&dirty)save()});\n      D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#main')){var p=pid();if(p&&!PS[p]){rec(p).s=1;PS[p].t=Date.now();save();paint()}}},true);\n      return}if(++n<80)setTimeout(wait,150)})()}\n\n/* =============== 6. key hints =============== */\nvar khb=null,KHK='drillpack:shell:khints';\nfunction khOn(){return sg(KHK)!=='0'}\nfunction K(k,l){return '<span><kbd>'+k+'</kbd>'+l+'</span>'}\nfunction khPaint(){khPaint.t=0;if(!khb)return;var A=window.__dpA;if(!A||!khOn()||PHONE.matches){khb.hidden=true;return}\n  var h='',inBox=D.activeElement&&/^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName),pre=inBox?'Alt+':'';\n  var player=PLAYER[KIND]&&vis($('pm'))&&!$$('.tile:not(.used)').some(vis)&&!$$('.opt,button[data-v]').some(vis);\n  try{\n    if(player){h+=K('Space','Play / pause')+K('← →','Lines')+K('R','Repeat line')+K('T','Transcript')+K('Alt+↑↓','Speed')}\n    else{\n      var c=A.check(),n=A.next(),hi=A.hint(),sw=A.show(),sk=A.skip(),pl=A.play(),fl=A.flip&&A.flip();\n      if(fl)h+=K('Space','Flip')+K('1','Again')+K('2','Got it');\n      if(c)h+=K('Enter','Check');else if(n)h+=K('Enter',txt(n).length<14?txt(n):'Next');\n      if(hi)h+=K(pre+'H','Hint');if(sw)h+=K(pre+'S','Answer');if(sk&&sk!==n)h+=K('Alt+→','Skip');\n      if(pl)h+=K(inBox?'Alt+R':'Space','Audio');\n      var L=window.__dpList&&window.__dpList();if(L&&L.els&&L.els.length&&!inBox)h+=K(L.kind==='tile'?'1–9 / letters':'1–'+Math.min(9,L.els.length),L.kind==='tile'?'Blocks':'Choose');\n      if(D.querySelector('[role=tablist]'))h+=K('[ ]','Tabs')}\n  }catch(e){}\n  if(!h||D.body.classList.contains('dp-alt')){khb.hidden=true;return}\n  h+=K('?','All keys')+'<button type=\"button\" class=\"dp-khx\" title=\"Hide these hints (bring them back with ? → Show key hints)\" aria-label=\"Hide key hints\">×</button>';\n  if(khb._h!==h){khb.innerHTML=h;khb._h=h}khb.hidden=false}\nfunction khSoon(){if(!khPaint.t)khPaint.t=setTimeout(khPaint,250)}\nfunction startHints(){if(!FINE.matches)return;root.classList.add('dp-kused');\n  khb=D.createElement('div');khb.className='dp-khb';khb.hidden=true;khb.setAttribute('aria-hidden','true');D.body.appendChild(khb);\n  khb.addEventListener('click',function(e){if(e.target.closest('.dp-khx')){ss(KHK,'0');khb.hidden=true;tip('Key hints hidden. Press ? to see every key, or Alt+K to show the hints again.')}});\n  new MutationObserver(khSoon).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','disabled']});\n  D.addEventListener('focusin',khSoon);D.addEventListener('focusout',khSoon);addEventListener('resize',khSoon);\n  /* dim the hints while the pointer is near them, so they never cover anything you want to click */\n  D.addEventListener('mousemove',function(e){if(!khb||khb.hidden)return;var r=khb.getBoundingClientRect();khb.classList.toggle('dp-dim',e.clientX<r.right+30&&e.clientY>r.top-30)},{passive:true});\n  addEventListener('keydown',function(e){if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyK'){e.preventDefault();var on=!khOn();ss(KHK,on?'1':'0');khPaint();tip(on?'Key hints on':'Key hints off')}},true);\n  addEventListener('storage',khSoon);khSoon()}\n\n/* =============== 9. one section forward / back (the bundle calls this when you swipe its bottom bar) =============== */\nvar swt=null;\nfunction tip(t,s){if(!swt){swt=D.createElement('div');swt.className='dp-swt';swt.setAttribute('role','status');D.body.appendChild(swt)}\n  swt.innerHTML=esc(t)+(s?'<small>'+esc(s)+'</small>':'');swt.classList.add('on');clearTimeout(swt._t);swt._t=setTimeout(function(){swt.classList.remove('on')},1100)}\nfunction toast(t){tip(t)}\nfunction tabsNow(){var tl=tablist();if(!tl)return null;var lift=tl.hasAttribute('data-dp-lifted');var T=$$('[role=tab]',tl).filter(function(x){return lift?!(x.hidden||x.style.display==='none'):vis(x)});return T.length>1?T:null}\nfunction stepSection(d){var T=tabsNow();if(!T)return false;var i=T.findIndex(function(x){return x.getAttribute('aria-selected')==='true'||x.getAttribute('aria-current')==='page'||x.classList.contains('on')});\n  var j=Math.max(0,i)+d;if(j<0||j>=T.length){tip(d>0?'Last section':'First section');return true}\n  T[j].click();tip(tabLabel(T[j]),(j+1)+' / '+T.length);try{if(sh)sh.postMessage({dp:'n2r'},'*')}catch(e){}return true}\nfunction scrollsX(el){for(var e=el;e&&e!==D.body;e=e.parentElement){var c=getComputedStyle(e);if((c.overflowX==='auto'||c.overflowX==='scroll')&&e.scrollWidth>e.clientWidth+4)return true}return false}\nwindow.__dpStepSection=stepSection;\n\n/* =============== start =============== */\nvar mT=0;function onMut(){if(!mT)mT=setTimeout(function(){mT=0;clampAll();soonIndex()},300)}\nready(function(){clampAll();startList();startHints();\n  new MutationObserver(onMut).observe(D.body,{childList:true,subtree:true});\n  D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[role=tab]'))soonIndex()},true)});\n})();\n";
;

const DP_EXTRA="(function(){\nvar FID=__FID__;window.__dpFID=FID;\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH(),touch=matchMedia('(pointer:coarse)').matches;\n/* --- 3. compact score panels on phones (French / English drills) --- */\nvar css='@media (max-width:640px){header.top.wrap{flex-wrap:nowrap!important;align-items:center!important;gap:8px 12px!important;padding-top:10px!important;padding-bottom:10px!important;margin-bottom:12px!important}'+\n 'header.top.wrap .eyebrow,header.top.wrap .sub{display:none!important}header.top.wrap>div:first-child{min-width:0;flex:1}'+\n 'header.top.wrap h1{font-size:1.1rem!important;line-height:1.2!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+\n 'header.top.wrap .stats{flex-wrap:nowrap!important;gap:10px!important}header.top.wrap .stat{min-width:0!important;text-align:center}'+\n 'header.top.wrap .stat b{font-size:.95rem!important}header.top.wrap .stat span{font-size:8.5px!important;letter-spacing:.03em!important}}'+\n/* 6. keyboard action row */\n '.dp-kbrow{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;display:flex;gap:6px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:rgba(250,251,250,.97);border-top:1px solid rgba(0,0,0,.12);box-shadow:0 -6px 14px -10px rgba(0,0,0,.35)}'+\n '.dp-kbrow[hidden]{display:none}.dp-kbrow button{flex:1;min-height:44px;border-radius:10px;border:1.5px solid #2f7a5f;background:#fff;color:#2f7a5f;font:700 15px system-ui,sans-serif;touch-action:manipulation}'+\n '.dp-kbrow button.pri{background:#2f7a5f;color:#fff}'+\n '@media (prefers-color-scheme:dark){.dp-kbrow{background:rgba(28,36,34,.97)}.dp-kbrow button{background:#1c2422;color:#6cc4a0;border-color:#6cc4a0}.dp-kbrow button.pri{background:#6cc4a0;color:#0f1a15}}'+\n/* 13. e-ink */\n 'html.dp-eink{filter:grayscale(1) contrast(1.1)!important;--line:#555;--rule:#555;--rule-strong:#000;--muted:#2a2a2a;--stick:#ddd}'+'html.dp-eink body{background:#fff!important}'+'html.dp-eink [aria-pressed=\"true\"],html.dp-eink [aria-selected=\"true\"],html.dp-eink [aria-current=\"page\"]{border:2px solid #000!important;font-weight:800!important}'+'html.dp-eink input:not([type=checkbox]):not([type=radio]):not([type=range]),html.dp-eink textarea,html.dp-eink select{border:2px solid #000!important;background:#fff!important;color:#000!important}'+'html.dp-eink button,html.dp-eink .chip,html.dp-eink .tile,html.dp-eink .btn{border-color:#000!important}'+'html.dp-eink details,html.dp-eink .sheet,html.dp-eink .card,html.dp-eink .panel,html.dp-eink .answer{border-color:#444!important}'+'html.dp-einkhtml.dp-eink *,html.dp-eink *::before,html.dp-eink *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;text-shadow:none!important}'+\n 'html.dp-eink .ok,html.dp-eink .correct,html.dp-eink [class*=\"ok\"]{font-weight:700}html.dp-eink .bad,html.dp-eink .mark-bad{text-decoration:line-through}';\n/* phones: everything 10% smaller so more of the task fits on screen */\ncss='@media (max-width:640px){html{zoom:.9}}'+css;\nvar st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);\n/* 13. e-ink: follow the shell's setting */\nfunction eink(on){var r=document.documentElement;r.classList.toggle('dp-eink',!!on);if(on)r.setAttribute('data-theme','light');else if(r.getAttribute('data-theme')==='light'&&r.dataset.dpEinkSet)r.removeAttribute('data-theme');if(on)r.dataset.dpEinkSet='1'}\ntry{if(sh&&sh.__dpEink)eink(true)}catch(e){}\naddEventListener('message',function(e){var m=e.data;if(m&&m.dp==='eink'){eink(m.on);[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage(m,'*')}catch(x){}})}});\n/* 6. action row above the on-screen keyboard (only when the drill's own Check button is out of view) */\nif(touch){\n var CHECK=/^(check( all)?|corriger|prüfen|vérifier|проверить|检查)/i,HINT=/^(hint|indice|tipp|подсказка|提示)/i,NEXT=/^(next|weiter|suivant|далее|下一|skip|passer|überspringen|пропуст|new one|nouvelle)/i;\n function vis(b){if(!b||b.disabled||b.closest('.dp-kbrow'))return false;var r=b.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(b).visibility!=='hidden'}\n function inView(b){var r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}\n function find(re){var bs=document.querySelectorAll('button,[role=button]');for(var i=0;i<bs.length;i++){var t=(bs[i].textContent||'').replace(/\\s+/g,' ').trim();if(t.length<30&&re.test(t)&&vis(bs[i]))return bs[i]}return null}\n var row=document.createElement('div');row.className='dp-kbrow';row.hidden=true;\n function mk(label,re,pri){var b=document.createElement('button');b.type='button';b.textContent=label;if(pri)b.className='pri';\n  b.addEventListener('mousedown',function(e){e.preventDefault()});b.addEventListener('touchstart',function(e){},{passive:true});\n  b.addEventListener('click',function(e){e.preventDefault();var t=find(re);if(t)t.click();if(window.__dpAct)window.__dpAct();setTimeout(upd,60)});b._re=re;return b}\n var bH=mk('Hint',HINT),bN=mk('Next ›',NEXT),bC=mk('Check',CHECK,true);row.append(bH,bN,bC);\n function field(el){return !!el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|color|file)$/i.test(el.type)))}\n function upd(){var f=field(document.activeElement);if(!f){row.hidden=true;return}\n  var c=find(CHECK);var needed=!c||!inView(c);\n  bC.hidden=!c;bH.hidden=!find(HINT);bN.hidden=!find(NEXT);\n  row.hidden=!needed||(bC.hidden&&bH.hidden&&bN.hidden);}\n function attach(){if(!row.isConnected&&document.body)document.body.appendChild(row)}\n addEventListener('focusin',function(){attach();setTimeout(upd,350)});addEventListener('focusout',function(){setTimeout(upd,200)});\n addEventListener('resize',function(){setTimeout(upd,120)});addEventListener('scroll',function(){if(!row.hidden||field(document.activeElement))upd()},{passive:true});\n}\n\n/* --- calm typing on phones: while a text field has focus, only the browser itself moves the page.\n   The drill's and the bundle's own \"bring the box into view\" scrolls fight with the keyboard and make the page jump. --- */\nif(touch){\n var root=document.documentElement,typingNow=false;\n function isF(el){return !!el&&(el.tagName==='TEXTAREA'||el.isContentEditable||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|color|file)$/i.test(el.type)))}\n document.addEventListener('focusin',function(e){if(isF(e.target)){typingNow=true;root.classList.add('dp-typing')}},true);\n ['touchstart','pointerdown'].forEach(function(t){document.addEventListener(t,function(e){var x=e.target&&e.target.closest?e.target.closest('input,textarea,[contenteditable]'):null;if(isF(x)){typingNow=true;root.classList.add('dp-typing')}},{capture:true,passive:true})});\n document.addEventListener('focusout',function(e){typingNow=isF(e.relatedTarget);if(!typingNow)setTimeout(function(){if(!isF(document.activeElement)){typingNow=false;root.classList.remove('dp-typing')}},120)},true);\n var oSIV=Element.prototype.scrollIntoView,oSB=window.scrollBy,oST=window.scrollTo,holdUntil=0;\n function blocked(){return (typingNow&&isF(document.activeElement))||Date.now()<holdUntil}\n Element.prototype.scrollIntoView=function(){if(blocked())return;return oSIV.apply(this,arguments)};\n window.scrollBy=function(){if(blocked())return;return oSB.apply(window,arguments)};\n window.scrollTo=function(){if(blocked())return;return oST.apply(window,arguments)};\n /* keep the exercise card in one place: after Check / Next / Skip the card's top sits at the top of the screen,\n    and the drill's own \"jump to the feedback\" scrolls are skipped for that moment */\n var ANCH=['#sheet','#card','#panel .card','.sheet','.card'];\n function anchorEl(){for(var i=0;i<ANCH.length;i++){var c=document.querySelector(ANCH[i]);if(c){var r=c.getBoundingClientRect();if(r.width&&r.height)return c}}return null}\n var ACT=/^(check( all)?|corriger|prüfen|vérifier|проверить|检查|next|weiter|suivant|phrase suivante|next sentence|see results|voir les résultats|skip|passer|überspringen|пропустить|new one|nouvelle|show answer|answer|réponse|i don.t know)/i;\n function pin(){var c=anchorEl();if(!c)return;var t=c.getBoundingClientRect().top;if(Math.abs(t-8)>6){try{oSB.call(window,{top:Math.round(t-8),behavior:'auto'})}catch(x){oSB.call(window,0,Math.round(t-8))}}}\n function act(){if(!matchMedia('(max-width:820px)').matches||!anchorEl())return;holdUntil=Date.now()+1200;[60,250,600,1000].forEach(function(ms){setTimeout(pin,ms)})}\n document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,[role=button]');if(!b||b.closest('.dp-kbrow'))return;\n   var t=(b.textContent||'').replace(/\\s+/g,' ').trim();if(t.length<40&&ACT.test(t))act()},true);\n document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&isF(e.target))act()},true);\n window.__dpAct=act;\n /* instant green (tiles, der/die/das): when a tap completes the answer, anchor too */\n var DONE='.answer.ok,.feedback.ok,#fb .mark.ok,#fb .mark,.fb .mark,.feedback:not([hidden])';\n document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.chip[data-ci],.tile,#bank button,.bank button');if(!b)return;\n   var before=document.querySelectorAll(DONE).length;holdUntil=Date.now()+700;\n   setTimeout(function(){if(document.querySelectorAll(DONE).length>before)act()},320)},true);\n /* one small, final nudge if the box ended up hidden once the keyboard has settled */\n var settleT=0;function settle(){clearTimeout(settleT);settleT=setTimeout(function(){var el=document.activeElement;if(!typingNow||!isF(el))return;\n   var r=el.getBoundingClientRect(),vh=innerHeight;if(r.bottom>vh-90||r.top<0){try{oSB.call(window,0,Math.round(r.top-vh*0.35))}catch(x){}}},450)}\n addEventListener('resize',settle);document.addEventListener('focusin',function(e){if(isF(e.target))settle()},true);\n var tcss=document.createElement('style');\n tcss.textContent='@media (max-width:820px){html.dp-typing .bnav,html.dp-typing .player,html.dp-typing .log,html.dp-typing .helpbtn{display:none!important}html.dp-typing{scroll-behavior:auto!important}}';\n (document.head||document.documentElement).appendChild(tcss);\n}\n})();\n\n/* ===== desktop & keyboard layer (added): number keys for tiles, shared shortcuts, [ ] tabs, Alt+1…7 / Ctrl+K forwarding,\n   shortcut sheet, cursor placement, two-column layout on wide screens, text size, summary for the overview ===== */\n(function(){\nvar FID=window.__dpFID,KIND=String(FID||'').split('-')[0];\nfunction SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}\nvar sh=SH(),root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;\nfunction RLS(){try{return sh?sh.localStorage:null}catch(e){return null}}\nif(fine)root.classList.add('dp-kbd');\naddEventListener('keydown',function(e){if(!e.ctrlKey&&!e.metaKey)root.classList.add('dp-kbd')},true);\n/* ---------- styles ---------- */\nvar TWO={ru:[['#sheet','#fb']],de:[['#sheet','#fb']],fr:[['#sheet','#fb']],en:[['#sheet','#fb']],satz:[['#card','#fb']],\n  hsk:[['#panel .card .bw','.feedback'],['#panel .card .cw','.feedback']],wf:[['#card','#fb']],case:[['#card','#fb']],zhl:[['#bcard','.bld-res'],['#zr','.bld-res']]};\nvar WIDE={ru:'.wrap',de:'.wrap',fr:'.wrap',en:'.wrap',satz:'#app',hsk:'#app',wf:'.wrap',case:'.wrap',zhl:'.wrap:has(#bcard:not(:empty)) ,.wrap:has(#zr)'};\nvar css='html.dp-kbd [data-kn]{position:relative}'+\n 'html.dp-kbd [data-kn]::after{content:attr(data-kn);position:absolute;top:-8px;left:-8px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#2b7a5e;color:#fff;font:700 11px/18px system-ui,-apple-system,sans-serif;text-align:center;pointer-events:none;z-index:3;box-shadow:0 1px 2px rgba(0,0,0,.3);letter-spacing:0;text-transform:none}'+\n 'html.dp-kbd .used[data-kn]::after,html.dp-kbd [data-kn][disabled]::after,html.dp-kbd [data-kn][hidden]::after{display:none}'+\n 'html.dp-kbd :focus-visible{outline:3px solid #2b7a5e!important;outline-offset:2px!important}'+\n '.dp-sheet h3{margin:14px 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#2b7a5e}'+'html.dp-kused [data-kh]::after{content:attr(data-kh);position:absolute;right:-6px;bottom:-9px;padding:0 5px;height:16px;border-radius:5px;background:#fff;color:#4b5a54;border:1px solid #c9d2cd;font:600 10px/15px ui-monospace,Menlo,monospace;pointer-events:none;z-index:3;white-space:nowrap;letter-spacing:0;text-transform:none}'+'@media (hover:none),(pointer:coarse){html.dp-kused [data-kh]::after{display:none}}'+'.dp-cand{outline:3px solid #b5442f!important;outline-offset:2px}'+'#dp-buf{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:2147483100;background:#1b2421;color:#fff;border-radius:10px;padding:6px 14px;font:600 16px ui-monospace,Menlo,monospace;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.25)}'+'.dp-ktoast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483100;background:rgba(28,36,33,.9);color:#fff;border-radius:999px;padding:7px 15px;font:600 14px system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .18s}'+'html.dp-tr input:focus,html.dp-tr textarea:focus{box-shadow:0 0 0 3px #3d5a99!important}'+'.dp-sheet-back{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,18,.5);display:grid;place-items:center;padding:16px}'+\n '.dp-sheet{width:min(560px,100%);max-height:88vh;overflow:auto;background:#fff;color:#1b2421;border-radius:16px;padding:18px 20px;box-shadow:0 18px 50px rgba(0,0,0,.3);font:14.5px/1.45 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif}'+\n '.dp-sheet h2{margin:0 0 4px;font-size:19px;text-transform:none;letter-spacing:0;color:inherit}.dp-sheet p{margin:0 0 10px;color:#5a6762}'+\n '.dp-sheet table{width:100%;border-collapse:collapse}.dp-sheet td{padding:5px 0;border-top:1px solid #e3e8e5;vertical-align:top}.dp-sheet td:first-child{width:42%;padding-right:10px;white-space:nowrap}'+\n '.dp-sheet kbd{display:inline-block;min-width:1.5em;text-align:center;font:600 12px/1.6 ui-monospace,Menlo,monospace;border:1px solid #c9d2cd;border-bottom-width:2px;border-radius:5px;padding:0 5px;background:#f6f8f7;margin:0 1px}'+\n '.dp-sheet .x{float:right;border:1px solid #c9d2cd;background:#fff;border-radius:8px;min-height:34px;padding:0 12px;cursor:pointer;font:inherit}'+\n '@media (prefers-color-scheme:dark){html:not([data-theme=light]) .dp-sheet{background:#19211f;color:#e3ebe7}html:not([data-theme=light]) .dp-sheet p{color:#a9b8b1}html:not([data-theme=light]) .dp-sheet td{border-color:#2f3b37}html:not([data-theme=light]) .dp-sheet kbd{background:#24302c;border-color:#3d4b46;color:#e3ebe7}html:not([data-theme=light]) .dp-sheet .x{background:#19211f;color:#e3ebe7;border-color:#3d4b46}}';\nvar two='';(TWO[KIND]||[]).forEach(function(p){var C=p[0],F=p[1];\n  two+=C+'{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(300px,38%);column-gap:28px;align-items:start}'+\n   C+'>*{grid-column:1;min-width:0}'+C+'>'+F+'{grid-column:2;grid-row:1/span 60;position:sticky;top:12px;margin-top:0!important;max-height:calc(100vh - 24px);overflow:auto}'+\n   C+'::after{content:\"Feedback and the explanation appear here.\";grid-column:2;grid-row:1/span 60;align-self:start;color:#7a8781;font:14px/1.45 system-ui,sans-serif;border:1.5px dashed rgba(120,135,128,.45);border-radius:12px;padding:16px 18px}'+\n   C+':has(>'+F+':not(:empty):not([hidden]))::after{display:none}'});\nif(two)css+='@media (min-width:1280px) and (hover:hover){'+(WIDE[KIND]?WIDE[KIND]+'{max-width:min(1480px,96vw)!important}':'')+two+'}';\nvar st=document.createElement('style');st.id='dp-desk';st.textContent=css;(document.head||document.documentElement).appendChild(st);\n/* ---------- text size (set in the bundle header) ---------- */\nfunction zoom(){var f=1;try{var L=RLS();f=parseFloat(L&&L.getItem('drillpack:shell:zoom'))||1}catch(e){}\n  var base=innerWidth<=640?0.9:1,z=Math.round(base*f*100)/100;root.style.zoom=(z===base&&f===1)?'':String(z)}\nzoom();addEventListener('resize',zoom);addEventListener('message',function(e){if(e.data&&e.data.dp==='zoom')zoom()});\n/* ---------- helpers ---------- */\nfunction vis(el){if(!el||el.disabled||el.hidden)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'}\nfunction isF(el){return !!el&&(el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|color|file|reset)$/i.test(el.type)))}\nfunction isText(el){return !!el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&/^(text|search|)$/i.test(el.type||'')))}\nfunction first(sels){for(var i=0;i<sels.length;i++){var a=document.querySelectorAll(sels[i]);for(var j=0;j<a.length;j++)if(vis(a[j])&&!a[j].closest('.dp-sheet,.mg-back,.cfg:not([open])'))return a[j]}return null}\nfunction txt(b){return (b.textContent||'').replace(/\\s+/g,' ').trim()}\nfunction byText(res,not){var bs=document.querySelectorAll('button,[role=button]');for(var i=0;i<bs.length;i++){if(!vis(bs[i])||bs[i].closest('.dp-sheet,.mg-back,.dp-kbrow'))continue;var t=txt(bs[i]);if(t.length<40&&res.test(t)&&!(not&&not.test(t)))return bs[i]}return null}\nfunction fold(s){return String(s||'').toLowerCase().replace(/ß/g,'ss').replace(/ё/g,'е').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9\\u0400-\\u04ff\\u3400-\\u9fff]/g,'')}\nvar PLAYERK={zhl:1,zhl2:1,zhmy:1,zhpod:1,zhfog:1,zhalien:1,dehoer:1},CARDK={zhkarten:1,dekarten:1};\nvar LANG=/^(zh|hsk)/.test(KIND)?'zh':/^(de|satz)/.test(KIND)||KIND==='desatz'?'de':/^(ru|by|cu)$/.test(KIND)?KIND:'';\n/* ---------- what is on screen ---------- */\nvar TILES={satz:'#bank .tile',hsk:'#panel .bank .tile',zhl:'#bcard .bld-bank .tile,#zr .bld-bank .tile'};\nvar CHOICE={ru:'#sheet .chip[data-ci]',de:'#sheet .chip[data-ci]',hsk:'#panel .opts4 > button'};\nvar GTILES='#bank .tile,.bank .tile,.bld-bank .tile,.tiles:not(.ans) > .tile';\nvar GPLACED='#ans .tile,.ans .tile,.bld-ans .tile,.tiles.ans .tile';\nvar GCHOICE='.opts:not(.multi) > .opt,.zw-opts > button,.chip[data-ci],.opts4 > button,button[data-v=\"r\"],button[data-v=\"f\"],button[data-v=\"n\"],.rate > button[data-r]';\nfunction tiles(){var sel=TILES[KIND]||GTILES;var a=[].slice.call(document.querySelectorAll(sel)).filter(function(t){return !t.closest('.dp-sheet,.mg-back')});return a.some(vis)?a:null}\nfunction freeTiles(){var a=tiles();return a?a.filter(function(t){return vis(t)&&!t.classList.contains('used')&&!t.disabled}):[]}\nfunction placed(){return [].slice.call(document.querySelectorAll(GPLACED)).filter(vis)}\nfunction choiceGroups(){var sel=CHOICE[KIND]||GCHOICE,els=[].slice.call(document.querySelectorAll(sel)).filter(function(b){return vis(b)&&!b.closest('.dp-sheet,.mg-back,.cfg')});\n  var G=[];els.forEach(function(b){var p=b.closest('.q,.qcard,.card,.zw-card,[data-q]')||b.parentElement;var g=G.filter(function(x){return x.p===p})[0];if(!g){g={p:p,els:[]};G.push(g)}g.els.push(b)});return G}\nfunction curChoices(){var G=choiceGroups();if(!G.length)return null;if(G.length===1)return G[0].els;\n  var a=document.activeElement;for(var i=0;i<G.length;i++)if(a&&G[i].p.contains(a))return G[i].els;\n  /* several questions on the page: the first one on screen that still takes an answer */\n  var on=G.filter(function(g){var r=g.p.getBoundingClientRect();return r.bottom>40&&r.top<innerHeight-40});\n  var open=on.filter(function(g){return g.els.some(function(b){return !b.disabled})&&!g.els.some(function(b){return /\\b(ok|bad|correct|wrong|right|picked)\\b/.test(b.className)||b.getAttribute('aria-pressed')==='true'})});\n  return ((open[0]||on[0]||G[0]).els)}\nfunction list(){var t=tiles();if(t)return {kind:'tile',els:t};var c=curChoices();return c?{kind:'choice',els:c}:null}\nfunction player(){return PLAYERK[KIND]&&vis(document.getElementById('pm'))&&!tiles()}\nfunction audioEl(){var a=[].slice.call(document.querySelectorAll('audio'));return a.filter(function(x){return !x.paused})[0]||a.filter(function(x){return x.currentSrc})[0]||a[0]||null}\n/* ---------- buttons by meaning ---------- */\nvar RE={\n check:/^(check( all| answer)?|corriger|prüfen|vérifier|проверить|проверка|праверыць|检查|检查答案)$/i,\n next:/^(next|weiter|nächste|далее|дальше|следующ|suivant|phrase suivante|continuer|下一|继续|finish|fertig|see results|voir les résultats|ergebnis)/i,\n skip:/^(skip|überspringen|пропуст|passer|跳过)/i,\n hint:/^(hint|indice|tipp|подсказка|падказка|提示)/i,\n show:/^(show( answer)?|zeigen|lösung|voir la réponse|показать( ответ)?|паказаць|显示答案|答案)$/i,\n clear:/^(clear|leeren|löschen|effacer|очистить|ачысціць|清除)$/i,\n back:/^(←|‹)\\s|^(back|zurück|назад|retour|返回)$/i\n};\nvar A={\n check:function(){return first(['#b-check','#chk','#ck','#go','#start','#check','#mq-go','#bcard [data-a=\"check\"]','#zr [data-z=\"check\"]','[data-a=\"check\"]'])||byText(RE.check)},\n next:function(){return first(['#nx','#nextBtn','#next','#bcard [data-a=\"next\"]','#zr [data-z=\"next\"]'])||byText(RE.next,RE.skip)},\n skip:function(){return first(['#sk','#skip','#skipBtn','#mq-skip'])||byText(RE.skip)||A.next()},\n clear:function(){return first(['#b-clear','#cl','#clr','#bcard [data-a=\"clear\"]','#zr [data-z=\"clear\"]'])||byText(RE.clear)},\n show:function(){return first(['#b-reveal','#sh','#shw','#showBtn','#show','#bcard [data-a=\"show\"]','#zr [data-z=\"show\"]'])||byText(RE.show)||byText(/^(show answer|voir la réponse|lösung|показать ответ|显示答案)/i)},\n hint:function(){return first(['#hint','#hintBtn','#hintb','#ht','#mq-hint','[data-a=\"hint\"]'])||byText(RE.hint)},\n back:function(){return first(['#bk','#back','#pBack','#quit','#exitrv'])||byText(RE.back)},\n play:function(){return first(['#pl','#bcard .pb','#zr .pb','.card .pb','#panel .card .prompt .spk','#panel .card .spk','#card .spk','#sheet .spk','button.play'])},\n whole:function(){return first(['#whole'])||byText(/^▶?\\s*(ganzen abschnitt|whole (line|section)|整句)/i)},\n flip:function(){return first(['[data-a=\"flip\"]'])},\n no:function(){return first(['.grade [data-a=\"no\"]'])},\n yes:function(){return first(['.grade [data-a=\"yes\"]'])}\n};\nwindow.__dpA=A;window.__dpList=list;\nfunction press(b){if(!b)return false;b.click();return true}\nvar toastEl;function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.className='dp-ktoast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl)}\n  toastEl.textContent=t;toastEl.style.opacity='1';clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.style.opacity='0'},900)}\nfunction tablist(){var lf=document.querySelector('[role=tablist][data-dp-lifted]'),tl=lf||[].slice.call(document.querySelectorAll('[role=tablist]')).filter(vis)[0];if(!tl)return null;var t=[].slice.call(tl.querySelectorAll('[role=tab]')).filter(lf?function(x){return !x.hidden&&x.style.display!=='none'}:vis);return t.length?t:null}\nfunction stepTab(d){var t=tablist();if(!t)return false;var i=t.findIndex(function(x){return x.getAttribute('aria-selected')==='true'||x.getAttribute('aria-current')==='page'||x.classList.contains('on')});\n  var n=t[(Math.max(0,i)+d+t.length)%t.length];if(n){n.click();try{n.focus({preventScroll:true})}catch(e){}toast(txt(n))}return true}\nfunction toShell(m){try{if(sh&&sh!==window)sh.postMessage(m,'*')}catch(e){}}\n/* ---------- speed ---------- */\nfunction speed(d){var s=document.getElementById('spd');\n  if(s&&s.tagName==='SELECT'){var i=Math.max(0,Math.min(s.options.length-1,s.selectedIndex+d));if(i!==s.selectedIndex){s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}))}toast('Speed '+s.options[i].text);return true}\n  var ch=[].slice.call(document.querySelectorAll('[data-o=\"rate\"]'));if(ch.length){ch.sort(function(a,b){return +a.dataset.v-+b.dataset.v});var k=ch.findIndex(function(b){return b.getAttribute('aria-pressed')==='true'});var n=ch[Math.max(0,Math.min(ch.length-1,(k<0?ch.length-1:k)+d))];n.click();toast('Speed '+txt(n));return true}\n  var a=[].slice.call(document.querySelectorAll('audio'));if(!a.length)return false;var r=Math.round(Math.max(0.5,Math.min(1.5,(a[0].playbackRate||1)+d*0.1))*100)/100;a.forEach(function(x){x.playbackRate=r;x.defaultPlaybackRate=r});toast('Speed '+r+'×');return true}\n/* ---------- listening players: lines ---------- */\nfunction lineStarts(){var s=[];try{if(typeof LINES!=='undefined'&&LINES&&LINES.length)s=LINES.map(function(L){return +L.s})}catch(e){}\n  if(!s.length)[].forEach.call(document.querySelectorAll('.pb[data-s],.ln[data-s]'),function(b){if(vis(b))s.push(+b.dataset.s)});\n  s=s.filter(function(x){return !isNaN(x)}).sort(function(a,b){return a-b});return s.filter(function(x,i){return i===0||x!==s[i-1]})}\nfunction lineBtnAt(t){var best=null,bd=1e9;[].forEach.call(document.querySelectorAll('.pb'),function(b){if(!vis(b))return;var s=b.dataset.s!=null?+b.dataset.s:null;\n  if(s==null){var ln=b.closest('.ln');if(ln&&ln.dataset.k!=null)try{s=+LINES[+ln.dataset.k].s}catch(e){}}if(s==null)return;var d=Math.abs(s-t);if(d<bd){bd=d;best=b}});return bd<0.05?best:null}\nfunction stepLine(d){var au=audioEl();if(!au)return false;var S=lineStarts();if(!S.length)return false;var t=au.currentTime,target=null;\n  if(d>0){for(var i=0;i<S.length;i++)if(S[i]>t+0.3){target=S[i];break}}else{for(var j=S.length-1;j>=0;j--)if(S[j]<t-1.2){target=S[j];break}if(target==null)target=S[0]}\n  if(target==null)return true;\n  if(au.paused){var b=lineBtnAt(target);if(b){b.click();b.scrollIntoView({block:'center',behavior:'smooth'});return true}}\n  try{au.currentTime=Math.max(0,target-0.05)}catch(e){}if(au.paused){var pm=document.getElementById('pm');if(pm)pm.click();else au.play()}return true}\nfunction replayLine(){var au=audioEl();var cur=document.querySelector('.ln.live .pb,.ln.cur .pb,.pb.on');if(cur){cur.click();return true}\n  if(!au)return false;var S=lineStarts(),t=au.currentTime,s=null;for(var i=S.length-1;i>=0;i--)if(S[i]<=t+0.05){s=S[i];break}if(s==null)return false;var b=lineBtnAt(s);if(b){b.click();return true}try{au.currentTime=s}catch(e){}return true}\n/* ---------- tiles: type the start of a word ---------- */\nvar buf='',bufT=0,eat='',lastPlace=0;\nfunction tileKey(t){if(!t._dpk){var py=t.dataset.py||t.getAttribute('data-py')||'';var s=t.querySelector('.py,small,rt');if(!py&&s)py=s.textContent;t._dpk={a:fold(t.textContent),p:fold(py),i:fold(py.split(/[\\s'’-]+/).map(function(x){return x.charAt(0)}).join(''))}}return t._dpk}\nfunction cands(q){return freeTiles().filter(function(t){var k=tileKey(t);return (k.a&&k.a.indexOf(q)===0)||(k.p&&k.p.indexOf(q)===0)||(k.i&&q.length>1&&k.i.indexOf(q)===0)})}\nfunction paintCands(c){[].forEach.call(document.querySelectorAll('.dp-cand'),function(x){x.classList.remove('dp-cand')});(c||[]).forEach(function(x){x.classList.add('dp-cand')});\n  var tip=document.getElementById('dp-buf');if(!buf){if(tip)tip.remove();return}if(!tip){tip=document.createElement('div');tip.id='dp-buf';document.body.appendChild(tip)}tip.textContent=buf+(c&&c.length?'  ·  '+c.length:'  ·  –')}\nfunction resetBuf(){buf='';paintCands(null)}\nfunction placeTile(t){var k=tileKey(t);eat=(k.a.indexOf(buf)===0?k.a:k.p.indexOf(buf)===0?k.p:'').slice(buf.length);lastPlace=Date.now();resetBuf();t.click()}\nfunction typeLetter(ch){clearTimeout(bufT);\n  if(eat&&Date.now()-lastPlace<1500&&fold(ch)===eat.charAt(0)){eat=eat.slice(1);lastPlace=Date.now();return true}eat='';\n  var q=buf+fold(ch);var c=cands(q);if(!c.length&&buf){toast('No block starts with “'+q+'”');return true}\n  buf=q;if(c.length===1){placeTile(c[0]);return true}\n  paintCands(c);bufT=setTimeout(resetBuf,1800);return true}\n/* ---------- typing helpers ---------- */\nfunction setVal(el,start,end,str){el.setRangeText(str,start,end,'end');el.dispatchEvent(new Event('input',{bubbles:true}))}\nvar conv=null;/* last automatic change, undone by Backspace */\nvar UML={a:'ä',o:'ö',u:'ü',A:'Ä',O:'Ö',U:'Ü',s:'ß'};\nvar TONE={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};\nfunction toneSyl(s,n){s=s.replace(/v|u:/g,'ü').replace(/V|U:/g,'Ü');if(n===5||n===0)return s;var low=s.toLowerCase(),i=-1;\n  if(low.indexOf('a')>=0)i=low.indexOf('a');else if(low.indexOf('e')>=0)i=low.indexOf('e');else if(low.indexOf('ou')>=0)i=low.indexOf('o');else{for(var k=low.length-1;k>=0;k--)if('iouü'.indexOf(low[k])>=0){i=k;break}}\n  if(i<0)return s;var c=low[i],m=TONE[c];if(!m)return s;var r=m[n-1];if(s[i]!==c)r=r.toUpperCase();return s.slice(0,i)+r+s.slice(i+1)}\nvar PYF=/^(hsk|zhl|zhl2|zhmy|zhpod|zhfog|zhalien|zhsent|zhprep|zhpat|zhkou|zhv|zhkarten)$/;\nfunction pinyinField(el){var h=((el.placeholder||'')+' '+(el.getAttribute('aria-label')||'')+' '+(el.lang||'')).toLowerCase();return PYF.test(KIND)&&(/pinyin|拼音|zh/.test(h)||KIND==='zhsent')}\ndocument.addEventListener('input',function(e){var el=e.target;if(!isText(el)||e.isComposing||e.inputType!=='insertText'||!e.data)return;var p=el.selectionStart;if(p==null)return;var v=el.value;\n  if(LANG==='de'&&e.data===':'&&p>=2&&UML[v[p-2]]){var ch=v[p-2],to=UML[ch];if(ch==='s'&&!(p>=3&&/[a-zäöü]/i.test(v[p-3])))return;\n    setVal(el,p-2,p,to);conv={el:el,pos:p-1,from:ch+':',to:to};return}\n  if(PYF.test(KIND)&&/^[1-5]$/.test(e.data)&&pinyinField(el)){var m=v.slice(0,p-1).match(/([a-zü:]+)$/i);if(!m||!/[aeiouüv]/i.test(m[1]))return;var syl=toneSyl(m[1],+e.data),st=p-1-m[1].length;setVal(el,st,p,syl);conv={el:el,pos:st+syl.length,from:m[1]+e.data,to:syl};return}\n  conv=null},true);\n/* Cyrillic from Latin keys (Alt+L) */\nvar TRK='drillpack:dp:translit:'+KIND;function trOn(){try{return localStorage.getItem(TRK)==='1'}catch(e){return false}}\nfunction trSet(on){try{localStorage.setItem(TRK,on?'1':'0')}catch(e){}root.classList.toggle('dp-tr',on);toast(on?'Latin keys → Cyrillic: on (Alt+L)':'Latin keys → Cyrillic: off')}\nif(trOn())root.classList.add('dp-tr');\nvar TR1={a:'а',b:'б',v:'в',g:'г',d:'д',e:'е',z:'з',i:'и',j:'й',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',r:'р',s:'с',t:'т',u:'у',f:'ф',h:'х',x:'х',c:'ц',y:'ы',w:'ш',q:'я',\"'\":'ь','#':'ъ'};\nvar TR2={'зh':'ж','сh':'ш','цh':'ч','шh':'щ','кh':'х','йa':'я','йu':'ю','йo':'ё','йe':'э','ыa':'я','ыu':'ю','ыo':'ё','ыe':'э',\"е'\":'э'};\nif(KIND==='by'){TR1.i='і';TR1.w='ў';TR1['`']='’';TR2['шh']=null}\nif(KIND==='cu'){TR2['е^']='ѣ';TR2['и^']='і';TR2['у^']='ѫ';TR2['я^']='ѧ';TR2['ф^']='ѳ';TR2['ы^']='ѵ';TR2['о^']='ѡ'}\nfunction translit(e){var el=e.target,k=e.key;if(!isText(el)||k.length!==1||e.ctrlKey||e.altKey||e.metaKey)return false;var lk=k.toLowerCase(),up=k!==lk;\n  if(!TR1[lk]&&lk!=='^'&&lk!=='`')return false;var p=el.selectionStart,q=el.selectionEnd,prev=p>0&&p===q?el.value[p-1]:'',pl=prev.toLowerCase(),pu=prev!==pl;\n  var two=TR2[pl+lk];if(two){setVal(el,p-1,p,pu?two.toUpperCase():two);return true}\n  if(lk==='^')return false;var one=TR1[lk];if(!one)return false;setVal(el,p,q,up?one.toUpperCase():one);return true}\n/* ---------- shortcut sheet ---------- */\nvar sheet=null;\nfunction row(k,t){return '<tr><td>'+k+'<\/td><td>'+t+'<\/td><\/tr>'}\nfunction K(s){return s.split('+').map(function(x){return '<kbd>'+x+'<\/kbd>'}).join('+')}\nfunction showSheet(){if(sheet){closeSheet();return}var d=document.createElement('div');d.className='dp-sheet-back';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Keyboard shortcuts');\n  var h='<div class=\"dp-sheet\"><button class=\"x\" type=\"button\">Close<\/button><h2>Keyboard shortcuts<\/h2><p>In a text box (or while you build from blocks), hold <kbd>Alt<\/kbd> with the letter, e.g. <kbd>Alt<\/kbd>+<kbd>H<\/kbd>.<\/p>';\n  h+='<h3>Every drill<\/h3><table>'+row(K('Enter'),'Check, then next')+row(K('Esc'),'Leave the text box · clear the blocks · back to the list')+row(K('Alt')+'+'+K('→')+' / '+K('Alt')+'+'+K('←'),'Skip · back to the list')+\n   row(K('H')+' / '+K('S'),'Hint · show the answer')+row(K('Space')+' or '+K('R'),'Play the audio again')+row(K('Shift')+'+'+K('Space'),'Hear the whole section')+row(K('Alt')+'+'+K('↑')+' '+K('↓'),'Faster / slower audio')+row(K('?'),'This list')+'<\/table>';\n  h+='<h3>Answers<\/h3><table>'+row(K('1')+'…'+K('4')+' or '+K('A')+'…'+K('D'),'Pick an answer option')+row(K('R')+' '+K('F')+' '+K('N'),'True (richtig) · false · not mentioned')+\n   row(K('1')+'…'+K('9')+' '+K('0'),'Place block 1–10 (⇧ for 11–19)')+row('letters','Type the start of a word to pick its block (pinyin for Chinese); '+K('Enter')+' takes the first match')+row(K('⌫')+' · '+K('Ctrl')+'+'+K('⌫'),'Take back the last block · clear all')+row(K('Tab'),'Next gap; '+K('Enter')+' in the last gap checks')+'<\/table>';\n  h+='<h3>Listening (听力 · Hören · 电话)<\/h3><table>'+row(K('Space'),'Play / pause')+row(K('←')+' '+K('→'),'Previous / next line')+row(K('Shift')+'+'+K('←')+' '+K('→'),'Back / forward 5 seconds')+row(K('R'),'Repeat the current line')+row(K('T')+' '+K('E')+' '+K('P'),'Transcript or characters · English · pinyin')+row(K('M'),'My words')+'<\/table>';\n  h+='<h3>Word cards<\/h3><table>'+row(K('Space'),'Flip')+row(K('1')+' or '+K('←'),'Again')+row(K('2')+' or '+K('→'),'Got it')+'<\/table>';\n  h+='<h3>Moving around<\/h3><table>'+row(K('Alt')+'+'+K('1')+'…'+K('9'),'Switch language')+row(K('Alt')+'+'+K('[')+' '+K(']'),'Previous / next sub-tab (e.g. 听力 → 句子)')+row(K('[')+' '+K(']'),'Previous / next tab inside the drill')+row(K('Ctrl')+'+'+K('K'),'Jump anywhere')+row(K('Alt')+'+'+K('K'),'Show / hide the key hints at the bottom')+row(K('Alt')+'+'+K('G'),'💡 Quick grammar explanations (中文, Deutsch, Русский; or tap 💡). Select a word in the drill first to look it up')+(innerWidth<=640?row('swipe the bottom bar ← →','Next / previous section (phones)'):'')+'<\/table>';\n  h+='<h3>Typing<\/h3><table>'+row('<kbd>ni3 hao3<\/kbd>','Chinese: tone numbers turn into tone marks in pinyin boxes')+row('<kbd>a:<\/kbd> <kbd>o:<\/kbd> <kbd>u:<\/kbd> <kbd>s:<\/kbd>','German: ä ö ü ß (⌫ right after undoes it)')+row(K('Alt')+'+'+K('L'),'Russian, Belarusian, Church Slavonic: Latin keys type Cyrillic (zh→ж, ch→ч, sh→ш, ya→я, \\'→ь, #→ъ'+(KIND==='by'?', i→і, w→ў':KIND==='cu'?', e^→ѣ, u^→ѫ, a^/я^→ѧ, i^→і':'')+')')+'<\/table><\/div>';\n  d.innerHTML=h;document.body.appendChild(d);sheet=d;d.querySelector('.x').onclick=closeSheet;d.addEventListener('click',function(e){if(e.target===d)closeSheet()});\n  setTimeout(function(){try{d.querySelector('.x').focus()}catch(e){}},20)}\nfunction closeSheet(){if(sheet){sheet.remove();sheet=null}}\nwindow.__dpSheet=showSheet;\naddEventListener('message',function(e){if(e.data&&e.data.dp==='sheet')showSheet()});\n/* ---------- number labels on blocks and options ---------- */\nvar lt=0;function label(){lt=0;document.querySelectorAll('[data-kn]').forEach(function(e){e.removeAttribute('data-kn')});if(!root.classList.contains('dp-kbd'))return;\n  var L=list();if(L)L.els.forEach(function(e,i){var n=i+1;if(n>19)return;e.setAttribute('data-kn',L.kind==='choice'&&n>9?'':n<=9?String(n):n===10?'0':'⇧'+(n-10))});\n  labelActs()}\nfunction relabel(){if(!lt)lt=setTimeout(label,60)}\n/* small key hints on the action buttons, once a key has been pressed */\nfunction labelActs(){document.querySelectorAll('[data-kh]').forEach(function(e){e.removeAttribute('data-kh')});if(!root.classList.contains('dp-kused'))return;\n  var c=A.check(),n=A.next(),sk=first(['#sk','#skip','#skipBtn'])||byText(RE.skip),pairs=[[c,'↵'],[c?null:n,'↵'],[sk&&sk!==n?sk:null,'Alt →'],[A.hint(),'H'],[A.show(),'S'],[A.back(),'Esc'],[A.play(),'␣'],[A.flip(),'␣'],[A.no(),'1'],[A.yes(),'2']];\n  pairs.forEach(function(p){var b=p[0];if(!b||b.hasAttribute('data-kn')||b.hasAttribute('data-kh'))return;if(getComputedStyle(b).position==='static')b.style.position='relative';b.setAttribute('data-kh',p[1])})}\nvar mo=new MutationObserver(function(m){for(var i=0;i<m.length;i++){var a=m[i].attributeName;if(m[i].type==='attributes'&&(a==='data-kn'||a==='data-kh'||a==='style'))continue;relabel();return}});\nvar changed=new MutationObserver(function(){});\nfunction startMO(){mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','disabled']});\n  changed.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden','disabled','aria-pressed','aria-selected','value']});label()}\nif(document.body)startMO();else addEventListener('DOMContentLoaded',startMO);\n/* ---------- the key handler ---------- */\nfunction blocked(t){return document.querySelector('.mg-back,.zw-sheet,.dpo-back')||(t&&t.closest&&t.closest('select,[contenteditable],.dp-sheet'))}\n/* phase 1 (before the drill sees the key): keys this layer owns */\nfunction early(e){\n  var k=e.key,code=e.code||'',t=e.target,inF=isF(t),alt=e.altKey&&!e.ctrlKey&&!e.metaKey;\n  if(sheet){if(k==='Escape'||k==='?'){closeSheet();return true}return false}\n  if((e.ctrlKey||e.metaKey)&&!e.altKey&&(k==='k'||k==='K')){toShell({dp:'palette'});return true}\n  if(alt&&code==='Digit0'){toShell({dp:'today'});return true}if(alt&&/^Digit[1-9]$/.test(code)){toShell({dp:'alttab',n:+code.slice(5)});return true}\n  if(alt&&(code==='BracketLeft'||code==='BracketRight')){toShell({dp:'subtab',d:code==='BracketRight'?1:-1});return true}\n  if(alt&&code==='KeyG'){toShell({dp:'gram'});return true}\n  if(alt&&(k==='ArrowUp'||k==='ArrowDown'))return speed(k==='ArrowUp'?1:-1);\n  if(alt&&k==='ArrowRight')return press(A.skip());\n  if(alt&&k==='ArrowLeft')return press(A.back());\n  if(alt&&!e.shiftKey){\n    if(code==='KeyS')return press(A.show());if(code==='KeyH')return press(A.hint());\n    if(code==='KeyR'){if(player())return replayLine();return press(A.play())}\n    if(code==='KeyL'&&(LANG==='ru'||LANG==='by'||LANG==='cu'||/ru/.test(KIND))){trSet(!trOn());return true}}\n  if(alt&&e.shiftKey&&code==='KeyR')return press(A.whole());\n  if(e.ctrlKey&&!e.altKey&&k==='Backspace'&&!inF){if(placed().length)return press(A.clear());return false}\n  if(e.ctrlKey||e.metaKey||e.altKey)return false;\n  if(inF){if(k==='Escape'){t.blur();resetBuf();return true}\n    if(k==='Backspace'&&conv&&conv.el===t&&t.selectionStart===conv.pos&&t.selectionEnd===conv.pos){var c=conv;conv=null;setVal(t,c.pos-c.to.length,c.pos,c.from);return true}\n    if(root.classList.contains('dp-tr'))return translit(e);\n    return false}\n  if(blocked(t))return false;\n  if(buf&&/^[0-9]$/.test(k)&&!e.shiftKey)return typeLetter(k);\n  /* per-drill numbers that the drill itself doesn't know */\n  if(/^(Digit|Numpad)[0-9]$/.test(code)&&(TILES[KIND]||CHOICE[KIND])&&!(KIND==='wf'||KIND==='case')){var L=list();if(!L)return false;var d=+code.slice(-1),n=d===0?10:d;if(e.shiftKey)n+=10;var el=L.els[n-1];\n    if(el&&!el.classList.contains('used')&&!el.disabled&&vis(el)){el.click();return true}return false}\n  /* letters pick blocks */\n  if(k.length===1&&/\\S/.test(k)&&!/[0-9?\\[\\]]/.test(k)&&freeTiles().length){return typeLetter(k)}\n  if(buf&&k==='Backspace'){buf=buf.slice(0,-1);if(buf)paintCands(cands(buf));else resetBuf();return true}\n  if(buf&&k==='Enter'){var c0=cands(buf)[0];if(c0)placeTile(c0);else resetBuf();return true}\n  if(buf&&k==='Escape'){resetBuf();return true}\n  return false}\n/* phase 2 (after the drill): only if the drill did nothing with the key */\nfunction late(e){\n  var k=e.key,code=e.code||'',t=e.target,inF=isF(t),sh2=e.shiftKey;\n  if(e.ctrlKey||e.metaKey||e.altKey)return false;\n  var onBtn=t&&t.closest&&t.closest('button,a,summary,[role=button],[role=tab],label,input[type=checkbox],input[type=radio]');\n  if(k==='Enter'){if(onBtn)return false;\n    if(inF){if(t.tagName==='TEXTAREA'||t.tagName==='SELECT')return false;\n      var box=t.closest('.q,.card,form,#card,#sheet,#panel,.gx,main')||document.body,ins=[].slice.call(box.querySelectorAll('input[type=text],input:not([type]),textarea')).filter(function(x){return vis(x)&&!x.readOnly&&!x.disabled});\n      var i=ins.indexOf(t);for(var j=i+1;j<ins.length;j++)if(!ins[j].value.trim()){ins[j].focus();return true}\n      return press(A.check())||press(A.next())}\n    if(CARDK[KIND]&&press(A.flip()))return true;\n    return press(A.check())||press(A.next())}\n  if(inF)return false;\n  if(blocked(t))return false;\n  if(k==='Escape'){if(placed().length&&press(A.clear()))return true;return press(A.back())}\n  if(k==='?'){showSheet();return true}\n  if(code==='BracketLeft'||code==='BracketRight'){return stepTab(code==='BracketRight'?1:-1)}\n  /* word cards */\n  if(CARDK[KIND]){if(k===' ')return press(A.flip());if(code==='Digit1'||code==='Numpad1'||k==='ArrowLeft')return press(A.no());if(code==='Digit2'||code==='Numpad2'||k==='ArrowRight')return press(A.yes());if(code==='KeyH')return press(A.hint())}\n  /* blocks and options */\n  if(k==='Backspace'){var P=placed();if(P.length){P[P.length-1].click();return true}return false}\n  if(/^(Digit|Numpad)[0-9]$/.test(code)){var L=list();if(!L)return false;var d=+code.slice(-1),n=d===0?10:d;if(sh2)n+=10;var el=L.els[n-1];if(el&&!el.classList.contains('used')&&!el.disabled&&vis(el)){el.click();return true}return false}\n  var C=curChoices();\n  if(C&&C.length){var lk=k.toLowerCase();\n    var tf={r:/^(richtig|wahr|true|right|对|正确|верно|правда|vrai)$/i,w:/^(richtig|wahr)$/i,f:/^(falsch|false|wrong|错|错误|неверно|ложь|faux)$/i,n:/^(nicht erwähnt|nicht genannt|not mentioned|not given|没提到|没有提到|не упомянуто|non mentionné)$/i};\n    if(tf[lk]){var hit=C.filter(function(b){return tf[lk].test(txt(b))})[0];if(hit){hit.click();return true}}\n    if(/^[a-d]$/.test(lk)){var o=C['abcd'.indexOf(lk)];if(o&&!o.disabled){o.click();return true}}}\n  /* listening players */\n  if(player()){\n    if(k===' '){return press(document.getElementById('pm'))}\n    if(k==='ArrowRight'||k==='ArrowLeft'){var au=audioEl();if(sh2){if(!au)return false;try{au.currentTime=Math.max(0,au.currentTime+(k==='ArrowRight'?5:-5))}catch(x){}toast((k==='ArrowRight'?'+':'−')+'5 s');return true}return stepLine(k==='ArrowRight'?1:-1)}\n    if(code==='KeyR')return replayLine();\n    if(code==='KeyT')return press(first(['#t-tr','#t-han']));\n    if(code==='KeyE')return press(first(['#t-en']));\n    if(code==='KeyP')return press(first(['#t-py']));\n    if(code==='KeyM')return press(first(['#wordsBtn']));\n  }\n  if(sh2&&k===' ')return press(A.whole());\n  if(code==='KeyS'&&!sh2)return press(A.show());\n  if(code==='KeyH'&&!sh2)return press(A.hint());\n  if((k===' '||code==='KeyR')&&!sh2&&!onBtn){var p=A.play();if(p){p.click();return true}return false}\n  return false}\nfunction handle(e,forwarded){if(e.isComposing||e.keyCode===229)return false;if(!forwarded&&e.defaultPrevented)return false;\n  if(e.key&&e.key.length&&!e.ctrlKey&&!e.metaKey&&e.key!=='Shift'&&e.key!=='Alt'&&e.key!=='Control')root.classList.add('dp-kused');\n  if(early(e))return true;if(forwarded)return late(e);return false}\naddEventListener('keydown',function(e){changed.takeRecords();if(handle(e)){e.preventDefault();e.stopPropagation()}},true);\naddEventListener('keydown',function(e){if(e.defaultPrevented||e.isComposing||e.keyCode===229)return;\n  /* the drill reacted to the key itself (changed the page): leave it */\n  if(changed.takeRecords().length)return;\n  if(late(e))e.preventDefault()});\n/* keys pressed while the bundle's own bar has focus arrive here */\nwindow.__dpKey=function(o){var ev={key:o.key,code:o.code,shiftKey:o.shiftKey,altKey:o.altKey,ctrlKey:o.ctrlKey,metaKey:o.metaKey,isComposing:false,keyCode:0,target:document.activeElement&&document.activeElement!==document.documentElement?document.activeElement:document.body,defaultPrevented:false,preventDefault:function(){}};\n  var r=handle(ev,true);if(r)setTimeout(relabel,30);return r};\naddEventListener('keydown',function(){setTimeout(relabel,0)},true);\ndocument.addEventListener('click',function(){setTimeout(relabel,30)},true);\n/* ---------- cursor goes to the answer box after Next (keyboard / mouse devices) ---------- */\nvar NEXTRE=/^(next|weiter|suivant|далее|下一|see results|voir les résultats|skip|passer|überspringen|пропуст|new round|nouvelle|another round|start again|commencer|start|nächste)/i;\nvar CARD=['#sheet','#card','#panel .card','#bcard','#zr','#app .card','#main .card','.card'];\nfunction focusAnswer(){if(!root.classList.contains('dp-kbd')||matchMedia('(pointer:coarse)').matches)return;var a=document.activeElement;if(isF(a))return;\n  for(var i=0;i<CARD.length;i++){var c=document.querySelector(CARD[i]);if(!c||!vis(c))continue;var f=[].slice.call(c.querySelectorAll('input:not([type]),input[type=text],input[type=search],textarea')).filter(function(x){return vis(x)&&!x.readOnly&&!x.disabled})[0];\n    if(f){try{f.focus({preventScroll:true})}catch(x){}return}}}\ndocument.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,[role=button]');if(!b)return;var t=txt(b);\n  if(t.length<40&&NEXTRE.test(t)){setTimeout(focusAnswer,90);setTimeout(focusAnswer,380)}},true);\ndocument.addEventListener('keydown',function(e){if(e.key==='Enter'){setTimeout(focusAnswer,120);setTimeout(focusAnswer,420)}});\n/* ---------- summary for the bundle's overview ---------- */\nvar ACTRE=/^(check|corriger|prüfen|vérifier|проверить|检查|next|weiter|suivant|show answer|voir|skip|passer)/i;\nfunction today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}\nvar late=0;function summary(active){var L=RLS();if(!L||!FID)return;var o={};try{o=JSON.parse(L.getItem('drillpack:shell:sum:'+FID)||'{}')||{}}catch(e){o={}}\n  try{if(window.__mgate)o.m=window.__mgate.count()}catch(e){}\n  try{if(typeof window.__dpDue==='function'){o.d=window.__dpDue();if(o.d===null&&(late=late+1||1)<12){clearTimeout(sT);sT=setTimeout(function(){summary(active)},900);return}   /* the drill is still loading its words: count again in a moment */\n    if(typeof window.__dpNew==='function')o.n=window.__dpNew()}else if(typeof dueKeys==='function'){var dk=dueKeys();o.d=Array.isArray(dk)?dk.length:null}}catch(e){}\n  if(active){o.t=Date.now();try{var days=JSON.parse(L.getItem('drillpack:shell:days')||'[]');var t=today();if(days[days.length-1]!==t){days.push(t);if(days.length>400)days=days.slice(-400);L.setItem('drillpack:shell:days',JSON.stringify(days))}}catch(e){}}\n  o.u=Date.now();o.v=2;try{L.setItem('drillpack:shell:sum:'+FID,JSON.stringify(o))}catch(e){}}\nvar sT=0;function soon(a){clearTimeout(sT);sT=setTimeout(function(){summary(a)},700)}\nsetTimeout(function(){summary(false)},1800);setInterval(function(){if(document.visibilityState==='visible')summary(false)},30000);\ndocument.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,[role=button],.tile');if(!b)return;var t=(b.textContent||'').replace(/\\s+/g,' ').trim();\n  if(b.classList.contains('tile')||(t.length<40&&ACTRE.test(t)))soon(true)},true);\ndocument.addEventListener('keydown',function(e){if(e.key==='Enter')soon(true)});\n})();\n";
;

/* ======================= drill-polish.js — inside every drill: Enter key label, lock-screen controls for recordings, writing boxes that grow ======================= */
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
;

/* ======================= drill-clear.js — inside every drill, before its own code: a mistake got right in the Mistakes log comes off the drill's own list ======================= */
/* Runs inside every drill before the drill's own code (added by core.js right after the storage wrapper).  Jan 2027.
   A mistake you got right in the Mistakes log is taken off the drill's own mistakes list as well, so the two agree.
   It works on the saved progress only (the shapes the drills use: miss, sr, items, it[..].m, res), never on anything else,
   and only for the answers the log hands over (window.__dpClrFor in shell/src/today.js). */
const DP_CLR='('+function(FID){
try{var sh=null;for(var w=window;;w=w.parent){try{if(w.__dpClrFor){sh=w;break}}catch(e){}if(w===w.parent)break}
  if(!sh)return;var ks=sh.__dpClrFor(FID);if(!ks||!ks.length)return;
  var ls=window.localStorage,names=[],i;for(i=0;i<ls.length;i++)names.push(ls.key(i));
  var cands=function(k){var a=[k];['w:','ph:','card:','lx:'].forEach(function(p){if(k.indexOf(p)===0)a.push(k.slice(p.length))});if(k.indexOf('>')>0)a.push(k.split('>')[0]);return a};
  names.forEach(function(n){if(!n||/^__dp_/.test(n))return;var raw=ls.getItem(n);if(!raw||raw.length>3e6||!/^[\[{]/.test(raw))return;
    var o;try{o=JSON.parse(raw)}catch(e){return}if(!o||typeof o!=='object')return;var ch=false;
    if(Array.isArray(o)){                                  /* Беларуская: a list of {key:'mode|word|form|…|answer'} */
      if(!/mistake/i.test(n))return;
      ks.forEach(function(k){var p=k.split('|');if(p.length<5)return;var pre=p[0]+'|'+(p[2]||p[1])+'|'+p.slice(3).join('|')+'|';
        for(var j=o.length-1;j>=0;j--)if(o[j]&&typeof o[j].key==='string'&&o[j].key.indexOf(pre)===0){o.splice(j,1);ch=true}});
    }else ks.forEach(function(k){cands(k).forEach(function(c){
      if(/miss|mistake/i.test(n)&&!o.miss&&Object.prototype.hasOwnProperty.call(o,c)){delete o[c];ch=true}
      if(o.miss&&typeof o.miss==='object'&&Object.prototype.hasOwnProperty.call(o.miss,c)){delete o.miss[c];ch=true;
        if(o.sr&&o.sr[c])delete o.sr[c];if(o.sr&&o.items&&o.items[c])delete o.items[c]}
      if(!o.miss&&o.items&&o.items[c]&&o.items[c].n>0&&'due' in o.items[c]){delete o.items[c];ch=true}
      if(o.it&&o.it[c]&&o.it[c].m){o.it[c].m=0;ch=true}
      if(o.res&&typeof o.res==='object'){if(typeof o.res[c]==='number'&&o.res[c]<2){o.res[c]=2;ch=true}
        var j=c.indexOf(':');if(j>0){var r=o.res[c.slice(0,j)],q=c.slice(j+1);if(r&&typeof r==='object'&&typeof r[q]==='number'&&r[q]<2){r[q]=2;ch=true}}}
    })});
    if(ch)ls.setItem(n,JSON.stringify(o))})
}catch(e){}
}+')(__FID__)';
;

/* ======================= merge.js — combining two copies of a drill’s progress entry by entry (for the sync) ======================= */
/* Combining two copies of a drill's progress, entry by entry (used by the sync in core.js).
   merge(base, mine, theirs) takes three JSON texts: what both devices had at the last sync (or null), this device's copy and the synced copy.
   - What only one side changed since the last sync is taken from that side, removals included.
   - What both sides changed is combined one level deeper. A single card or task (an object without objects inside) is never mixed:
     the copy that was practised later or more often is kept whole.
   - Settings (o, opt, set …) stay as they are on this device. Counters take the higher number.
   Returns {v: the combined text, got: how many entries came from the other copy}. */
(function(W){
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function eq(a,b){return a===b||JSON.stringify(a)===JSON.stringify(b)}
function has(o,k){return isObj(o)&&Object.prototype.hasOwnProperty.call(o,k)}
/* one card or task: plain values (it may also carry a short list); a map whose values are all lists (answers per day) is not one */
function leaf(o){var plain=0,n=0;for(var k in o){n++;if(isObj(o[k])||(Array.isArray(o[k])&&o[k].some(function(x){return x&&typeof x==='object'})))return false;if(!Array.isArray(o[k]))plain++}return !n||plain>0}
var OPTS={o:1,O:1,opt:1,opts:1,set:1,prefs:1,view:1,settings:1};
/* which copy of one card was practised later / more: times first, then counters, then the later due date */
var ORDER=['t','ts','last','at','u','s','n','r','a','due','d'];
function pick(l,r){for(var i=0;i<ORDER.length;i++){var k=ORDER[i],x=+l[k],y=+r[k];if(isFinite(x)&&isFinite(y)&&x!==y)return y>x?r:l}
  var sum=function(o){var n=0;for(var k in o)if(typeof o[k]==='number')n+=o[k];return n},a=sum(l),b=sum(r);return b>a?r:l}
function nums(a){return a.every(function(x){return typeof x==='number'})}
function ided(a){return a.length>0&&a.every(function(x){return isObj(x)&&x.id!=null})}
function arr(b,l,r,c){
  if(nums(l)&&nums(r)){var s=function(a){return a.reduce(function(x,y){return x+y},0)};if(s(r)>s(l)){c.got++;return r}return l}
  var B=Array.isArray(b)?b:[];
  if((ided(l)||!l.length)&&(ided(r)||!r.length)&&(l.length||r.length)){   /* a list of records with an id: one record at a time, in this device's order */
    var by=function(a){var m={};a.forEach(function(x){m[x.id]=x});return m},bl=by(l),br=by(r),bb=ided(B)?by(B):{},out=[];
    l.forEach(function(x){if(has(br,x.id))out.push(m3(bb[x.id],x,br[x.id],c,''));else if(!(has(bb,x.id)&&eq(bb[x.id],x)))out.push(x);else c.got++});
    r.forEach(function(x){if(has(bl,x.id))return;if(has(bb,x.id)&&eq(bb[x.id],x))return;out.push(x);c.got++});return out}
  var key=function(x){return JSON.stringify(x)},inL={},inR={},inB={},o2=[];l.forEach(function(x){inL[key(x)]=1});r.forEach(function(x){inR[key(x)]=1});B.forEach(function(x){inB[key(x)]=1});
  l.forEach(function(x){var k=key(x);if(inB[k]&&!inR[k]){c.got++;return}o2.push(x)});
  r.forEach(function(x){var k=key(x);if(inL[k]||inB[k])return;o2.push(x);c.got++});return o2}
function m3(b,l,r,c,name){
  if(eq(l,r))return l;
  if(b!==undefined&&eq(l,b)){c.got++;return r}
  if(b!==undefined&&eq(r,b))return l;
  if(OPTS[name])return l;
  if(isObj(l)&&isObj(r)){
    if(leaf(l)&&leaf(r)&&name!==null){var p=pick(l,r);if(p===r)c.got++;return p}
    var out={},k;
    for(k in l){if(!has(l,k))continue;
      if(has(r,k))out[k]=m3(has(b,k)?b[k]:undefined,l[k],r[k],c,k);
      else if(has(b,k)&&eq(b[k],l[k]))c.got++;            /* removed on the other device, untouched here */
      else out[k]=l[k]}
    for(k in r){if(!has(r,k)||has(l,k))continue;
      if(has(b,k)&&eq(b[k],r[k]))continue;                /* removed here, untouched there */
      out[k]=r[k];c.got++}
    return out}
  if(Array.isArray(l)&&Array.isArray(r))return arr(b,l,r,c);
  if(typeof l==='number'&&typeof r==='number'){if(r>l){c.got++;return r}return l}
  return l}
function parse(s){if(s==null)return undefined;try{return JSON.parse(s)}catch(e){return undefined}}
function merge(base,mine,theirs){
  if(mine==null)return {v:theirs,got:1};if(theirs==null)return {v:mine,got:0};if(mine===theirs)return {v:mine,got:0};
  var l=parse(mine),r=parse(theirs),b=parse(base),c={got:0};
  if(!((isObj(l)&&isObj(r))||(Array.isArray(l)&&Array.isArray(r))))return {v:mine,got:0};       /* a plain value (a flag, a tab name): this device's */
  var m=m3(b,l,r,c,null);
  return {v:eq(m,l)?mine:eq(m,r)?theirs:JSON.stringify(m),got:c.got}}
/* how many entries (cards, tasks, days …) differ between two copies: for the line that says what a sync brought */
function diffN(a,b){if(eq(a,b))return 0;if(isObj(a)&&isObj(b)&&!(leaf(a)&&leaf(b))){var n=0,k;for(k in a)if(has(a,k))n+=has(b,k)?diffN(a[k],b[k]):1;for(k in b)if(has(b,k)&&!has(a,k))n++;return n}
  if(Array.isArray(a)&&Array.isArray(b)&&!nums(a))return Math.max(1,Math.abs(a.length-b.length));return 1}
merge.diff=function(x,y){var a=parse(x),b=parse(y);return a===undefined||b===undefined?1:diffN(a,b)};
W.__dpMerge3=merge;
if(typeof module!=='undefined')module.exports=merge;
})(typeof window!=='undefined'?window:globalThis);
;

/* ======================= core.js — flags, tab groups, app shortcuts, keyboard mode, sync, language picker, storage, offline ======================= */
(function(){
  function F(inner){return '<svg class="fl" viewBox="0 0 24 16">'+inner+'</svg>'}
  var DE=F('<rect width="24" height="5.34" y="0" fill="#000"/><rect width="24" height="5.34" y="5.33" fill="#DD0000"/><rect width="24" height="5.34" y="10.66" fill="#FFCE00"/>');
  var ICONS={
    ru:F('<rect width="24" height="5.34" fill="#fff"/><rect width="24" height="5.34" y="5.33" fill="#0039A6"/><rect width="24" height="5.34" y="10.66" fill="#D52B1E"/>'),
    de:DE,
    by:F('<rect width="24" height="10.67" fill="#C8313E"/><rect width="24" height="5.33" y="10.67" fill="#4AA657"/><rect width="4" height="16" fill="#fff"/><path d="M2 1l1.3 1.6L2 4.2.7 2.6zM2 5.4l1.3 1.6L2 8.6.7 7zM2 9.8l1.3 1.6L2 13 .7 11.4z" fill="#C8313E"/>'),
    cu:F('<rect width="24" height="16" fill="#0C0708"/><rect x="6" y="1.5" width="12" height="13" rx="1" fill="#ECE3D6"/><text x="12" y="12.6" font-size="11" text-anchor="middle" fill="#A3271B" font-family="serif">\u046A</text>'),
    satz:DE+'<span class="bdg">S</span>',
    hsk:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/><circle cx="9" cy="1.8" r=".75"/><circle cx="10.4" cy="3.6" r=".75"/><circle cx="10.4" cy="6" r=".75"/><circle cx="9" cy="7.8" r=".75"/></g>'),
    zhl:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/></g>')+'<span class="bdg">听</span>',
    zhl2:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/></g>')+'<span class="bdg">听2</span>',
    fr:F('<rect width="8" height="16" fill="#0055A4"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#EF4135"/>'),
    bridge:'<svg class="fl" viewBox="0 0 24 16"><rect width="24" height="16" fill="#F4F1EA"/><rect width="4.8" height="16" fill="#1F4E8C"/><rect x="4.8" width="4.8" height="16" fill="#E2B100"/><rect x="9.6" width="4.8" height="16" fill="#C9372C"/><rect x="14.4" width="4.8" height="16" fill="#2E5FA8"/><rect x="19.2" width="4.8" height="16" fill="#DE2910"/><path d="M1 13 Q12 2 23 13" fill="none" stroke="#fff" stroke-width="2.2"/></svg><span class="bdg">⇄</span>',
    en:F('<rect width="24" height="16" fill="#012169"/><path d="M0,0L24,16M24,0L0,16" stroke="#fff" stroke-width="3.4"/><path d="M0,0L24,16M24,0L0,16" stroke="#C8102E" stroke-width="1.2"/><path d="M12,0V16M0,8H24" stroke="#fff" stroke-width="5.4"/><path d="M12,0V16M0,8H24" stroke="#C8102E" stroke-width="3.2"/>')+'<span class="bdg">C2</span>'
  };
  var tabs=document.getElementById('tabs'),stage=document.getElementById('stage'),frames={},LAST='drillpack:shell:tab';
  /* word formation: one page (apps/wf.html), one drill per language: wf-ru, wf-de, wf-fr, wf-en, wf-by (26 Dec 2026; before that a tab inside the grammar drills) */
  var VIS=APPS.filter(function(a){return !a.hidden}),WF=APPS.filter(function(a){return a.id==='wf'})[0];
  var SUBL={ru:'ru',de:'de',fr:'fr',en:'en',by:'by'};
  var WFNAME={ru:'Словообразование',de:'Wortbildung',fr:'Formation des mots',en:'Word formation',by:'Словаўтварэнне'};
  var CASEL={ru:'ru',de:'de'},CASEAPP=APPS.filter(function(a){return a.id==='case'})[0];
  var CASENAME={ru:'Предлоги + падеж',de:'Präpositionen + Kasus'},SHORTN={ru:['Грамматика','Словообраз.','Предлоги'],de:['Grammatik','Wortbildung','Präpositionen']};
  var subbar=document.getElementById('subbar'),curTab=null;
  addEventListener('resize',function(){if(curTab&&!subbar.hidden){var l=SUBL[curTab],sh=SHORTN[l],nw=innerWidth<=460;if(sh){subbar.querySelector('[data-sub="drill"] span').textContent=nw?sh[0]:'Grammar drill';subbar.querySelector('.wfl').textContent=nw?sh[1]:WFNAME[l];subbar.querySelector('.csl').textContent=nw?sh[2]:CASENAME[l]}}});
  /* one-time split of progress saved by the former separate Word formation tab */
  try{var oldK='drillpack:wf:wf-drill-v1',old=localStorage.getItem(oldK);
    if(old){var o=JSON.parse(old)||{};['en','fr','ru','de'].forEach(function(l){var k='drillpack:wf-'+l+':wf-drill-v1';if(localStorage.getItem(k))return;
      var n={lang:l,cats:o.cats,traps:o.traps||0,mode:o.mode||'type',tab:'practice',miss:{},it:{},st:{},best:o.best||0,mf:'all'};
      Object.keys(o.miss||{}).forEach(function(m){if(m.indexOf(l+':')===0)n.miss[m]=o.miss[m]});
      Object.keys(o.it||{}).forEach(function(m){if(m.indexOf(l+':')===0)n.it[m]=o.it[m]});
      if(o.st&&o.st[l])n.st[l]=o.st[l];localStorage.setItem(k,JSON.stringify(n))});
      localStorage.removeItem(oldK)}}catch(e){}
  /* each drill is its own file (apps/…html), fetched the first time it is opened (offline: from the saved copy) */
  var PAGES={};
  function page(app){if(!PAGES[app.file])PAGES[app.file]=fetch(app.file).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()}).catch(function(e){delete PAGES[app.file];throw e});return PAGES[app.file]}
  function makeHTML(app,fid,pre){return page(app).then(function(html){return assemble(html,app,fid,pre)})}
  /* values the command palette reads from a drill (no eval needed) */
  var DPG='<script>window.__dpG=function(n){try{if(n==="PARTS")return typeof PARTS!=="undefined"?PARTS:null;if(n==="SECS")return typeof SECTIONS!=="undefined"&&typeof SECLABEL==="function"?SECTIONS.map(function(s,i){return SECLABEL(i+1)}):null}catch(e){}return null}<\/script>';
  function failPage(app){return '<!doctype html><meta charset="utf-8"><body style="font:16px/1.5 system-ui,sans-serif;padding:32px;color:#3b4a44"><h2 style="margin:0 0 8px">Could not open '+String(app.label).replace(/</g,'&lt;')+'</h2><p>This drill has not been saved on this device yet. Connect to the internet once and open it again.</p><button type="button" style="font:inherit;padding:8px 14px;border-radius:10px;border:1.5px solid #2f7a5f;background:#2f7a5f;color:#fff" onclick="parent.location.reload()">Try again</button></body>'}
  function assemble(html,app,fid,pre){
    var inject='<script>'+DP_MEDIA+'<\/script>'+(pre||'')+'<script>'+SHIM.split('__ID__').join(fid)+'<\/script>'+(typeof DP_CLR==='string'?'<script>'+DP_CLR.replace('__FID__',JSON.stringify(fid))+'<\/script>':'')+'<style>'+app.fonts.map(function(f){return FONTCSS[f]}).join('\n')+'<\/style>';
    var m=html.match(/<meta charset=[^>]*>/i)||html.match(/<head[^>]*>/i);
    if(m){var at=html.indexOf(m[0])+m[0].length;html=html.slice(0,at)+inject+html.slice(at)}else html=inject+html;
    if(THEMES[app.id])html+='<style data-drillpack-theme>'+THEMES[app.id]+'<\/style>';
    var key=fid.indexOf('wf-')===0?'wf':fid.indexOf('case-')===0?'case':app.id;
    html+='<script>'+HELPER.replace('__FID__',JSON.stringify(fid)).replace('__PIN__',JSON.stringify(PIN[key]||'')).replace('__SHORT__',JSON.stringify(SHORT[key]||null)).replace('__ALT__',JSON.stringify(ALTCFG[fid]||null))+'<\/script>';
    html+='<script>'+DP_EXTRA.replace('__FID__',JSON.stringify(fid))+'<\/script>';
    if(typeof DP_MOBILE==='string')html+='<script>'+DP_MOBILE+'<\/script>';
    if(typeof DP_UP==='string')html+='<script>'+DP_UP+'<\/script>';
    if(typeof DP_THEME==='string')html+='<script>'+DP_THEME+'<\/script>';
    if(typeof DP_V3==='string'&&!/^(by|cu)$/.test(fid))html+='<script>'+DP_V3+'<\/script>';
    if(typeof DP_POLISH==='string')html+='<script>'+DP_POLISH.replace('__FID__',JSON.stringify(fid))+'<\/script>';
    if(fid==='dekarten'||fid==='zhkarten')html+='<script>window.PHR_APP='+JSON.stringify(fid==='dekarten'?'dehoer':'zhl')+'<\/script><script src="phrases.js"><\/script>';
    if(NOTEJS[fid])html+='<script>'+NOTEJS[fid]+'<\/script>';
    if(/^(zhl|zhl2|zhmy|zhpod|zhfog|zhalien|dehoer|rul)$/.test(fid))html+='<script>window.PHR_APP='+JSON.stringify(fid)+'<\/script><script src="phrases.js"><\/script>';   /* phrases: save constructions from the listenings */
    html+=DPG;
    return html;
  }
  /* (added) the same page, built for a quiet background read by Today */
  window.__dpMake=function(fid,pre){var b=String(fid),k=b.split('-')[0];
    if(k==='wf'&&WF&&b.length>3)return makeHTML(WF,b,(pre||'')+'<script>window.WF_LANG='+JSON.stringify(b.slice(3))+'<\/script>');
    if(k==='case'&&CASEAPP&&b.length>5)return makeHTML(CASEAPP,b,(pre||'')+'<script>window.CASE_LANG='+JSON.stringify(b.slice(5))+'<\/script>');
    var app=APPS.filter(function(a){return a.id===b})[0];return app?makeHTML(app,b,pre):Promise.reject(new Error('no drill '+b))};
  function build(app,fid,pre){
    var f=document.createElement('iframe');
    f.title=app.title;f.setAttribute('allow','clipboard-write; microphone');f.dataset.id=fid;stage.appendChild(f);
    makeHTML(app,fid,pre).then(function(html){f.srcdoc=html},function(){f.srcdoc=failPage(app)});
    return f;
  }
  /* drills you have not used for a while are closed to free memory (progress is saved; it reopens where you were) */
  var used={},KEEP=4,IDLE=20*60*1000;
  function busy(f){try{var d=f.contentDocument;if([].some.call(d.querySelectorAll('audio,video'),function(m){return !m.paused}))return true;
    return [].some.call(d.querySelectorAll('iframe'),function(x){try{return [].some.call(x.contentDocument.querySelectorAll('audio,video'),function(m){return !m.paused})}catch(e){return false}})}catch(e){return false}}
  function tidy(cur){var now=Date.now(),ks=Object.keys(frames).filter(function(k){return k!==cur}).sort(function(a,b){return (used[a]||0)-(used[b]||0)});
    var extra=ks.length-KEEP;ks.forEach(function(k){if((extra>0||now-(used[k]||0)>IDLE)&&!busy(frames[k])){frames[k].remove();delete frames[k];extra--}})}
  setInterval(function(){if(curTab&&document.visibilityState==='visible'){var c=Object.keys(frames).filter(function(k){return !frames[k].hidden})[0];tidy(c)}},5*60*1000);
  addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='need'||!e.source)return;var lang=SUBL[m.lang]?m.lang:null;if(!lang)return;
    var src=e.source,p=null;if(m.kind==='wf'&&WF)p=makeHTML(WF,'wf-'+lang,'<script>window.WF_LANG='+JSON.stringify(lang)+'<\/script>');
    else if(m.kind==='case'&&CASEAPP&&CASEL[lang])p=makeHTML(CASEAPP,'case-'+lang,'<script>window.CASE_LANG='+JSON.stringify(lang)+'<\/script>');
    if(p)p.then(function(html){try{src.postMessage({dp:'html',kind:m.kind,html:html},location.origin)}catch(x){}},function(){})});
  /* a prepositions drill opened on its own sends its mistakes here: pass them on to the Russian drill (added) */
  addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='xmiss'||m.lang!=='ru')return;var f=frames.ru;if(f&&f.contentWindow&&e.source!==f.contentWindow)try{f.contentWindow.postMessage(m,'*')}catch(x){}});
  function getSub(id){return 'drill';var v='drill';try{v=localStorage.getItem('drillpack:shell:sub:'+id)||'drill'}catch(e){}if(v==='case'&&!(CASEL[id]&&CASEAPP))v='drill';if(v!=='wf'&&v!=='case')v='drill';return v}
  function setSub(id,v){try{localStorage.setItem('drillpack:shell:sub:'+id,v)}catch(e){}}
  function show(id,focus){
    curTab=id;
    VIS.forEach(function(a){var on=a.id===id,btn=document.getElementById('t-'+a.id);btn.setAttribute('aria-selected',on);btn.tabIndex=on?0:-1});
    var app=VIS.filter(function(a){return a.id===id})[0],lang=SUBL[id],mode=lang&&WF?getSub(id):'drill';
    subbar.hidden=true;
    if(lang&&WF){
      subbar.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.sub===mode))});
      var narrow=innerWidth<=460,sh=SHORTN[lang];
      subbar.querySelector('[data-sub="drill"] span').textContent=narrow&&sh?sh[0]:'Grammar drill';
      subbar.querySelector('.wfl').textContent=narrow&&sh?sh[1]:WFNAME[lang];
      var cb=subbar.querySelector('[data-sub="case"]');cb.hidden=!(CASEL[id]&&CASEAPP);subbar.querySelector('.csl').textContent=narrow&&sh?sh[2]:(CASENAME[lang]||'');
      document.getElementById('subhint').textContent=mode==='wf'?'Derive the right word for each gap':mode==='case'?'Decline the phrase after the preposition':app.title;
    }
    var fid=mode==='wf'?'wf-'+lang:mode==='case'?'case-'+lang:id;
    if(!frames[fid])frames[fid]=mode==='wf'?build(WF,fid,'<script>window.WF_LANG='+JSON.stringify(lang)+'<\/script>'):mode==='case'?build(CASEAPP,fid,'<script>window.CASE_LANG='+JSON.stringify(lang)+'<\/script>'):/^wf-/.test(id)&&WF?build(Object.assign({},WF,{title:app.title}),id,'<script>window.WF_LANG='+JSON.stringify(id.slice(3))+'<\/script>'):build(app,fid);
    Object.keys(frames).forEach(function(k){frames[k].hidden=k!==fid});used[fid]=Date.now();tidy(fid);
    document.title=mode==='wf'?'Word formation · '+app.label:mode==='case'?(CASENAME[lang]||'Prepositions')+' · '+app.label:app.title;
    try{localStorage.setItem(LAST,id)}catch(e){}
    if(focus){try{frames[fid].contentWindow.focus()}catch(e){}}
    try{window.dispatchEvent(new Event('drillpack:switch'))}catch(e){}
  }
  subbar.addEventListener('click',function(e){var b=e.target.closest('button[data-sub]');if(!b||!curTab)return;setSub(curTab,b.dataset.sub);show(curTab,true)});
  VIS.forEach(function(a,i){
    var b=document.createElement('button');
    b.className='t';b.id='t-'+a.id;b.setAttribute('role','tab');b.title=a.title;
    b.setAttribute('aria-label',a.title);
    b.innerHTML='<span class="ic" aria-hidden="true">'+ICONS[a.id]+'</span><span class="lb"></span>';b.lastChild.textContent=a.label;
    b.addEventListener('click',function(){show(a.id,true)});
    b.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
      var n=VIS[(i+d+VIS.length)%VIS.length];show(n.id,false);document.getElementById('t-'+n.id).focus();e.preventDefault();
    });
    tabs.appendChild(b);
  });
  /* marked words changed (another drill, window or device): open drills redraw their underlines and counts, nothing is reloaded */
  addEventListener('dp-marks',function(e){[].forEach.call(stage.querySelectorAll('iframe'),function(f){try{var w=f.contentWindow;w.dispatchEvent(new w.CustomEvent('dp-marks',{detail:e.detail}))}catch(x){}})});
  window.__dpRefresh=function(ids){ids.forEach(function(fid){var f=frames[fid],app=APPS.filter(function(a){return a.id===fid})[0];if(f&&app)window.__dpMake(fid).then(function(h){f.srcdoc=h},function(){})})};
  var start=VIS[0].id;try{var s=localStorage.getItem(LAST);if(s&&VIS.some(function(a){return a.id===s}))start=s}catch(e){}
  /* drills open only once saved progress has been loaded */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){
    show(start,false);
    var cur=document.getElementById('t-'+start);if(cur&&cur.scrollIntoView)cur.scrollIntoView({inline:'nearest',block:'nearest'});});
})();

;

/* Tab groups: 中文 = sentence building + listening + picture words; Deutsch = grammar + Satzbau.
   The original tabs stay (hidden) so every drill keeps its own frame, progress, shortcuts and links; the group tab opens the last-used one. */
(function(){
  var GROUPS=[
    {id:'g-zh',label:'中文',title:'中文 Chinese — 句型 sentence patterns · 口语 daily phrases · HSK 1–4 integrated trainer · 听力 listening · 听力 2 listening 2 · 句子 sentence drill · 声调 tones · 关联词 connectors · 助词 particles · 神秘的电话 audiobook · 外星人在上海 audiobook · 播客 podcasts · 生词卡 word cards · 看图 picture words · 介词 prepositions · 影评 film & book analysis · 同音字 homophones · 部首 radicals & characters · 写字 character writing · 量词 measure words · 写作 writing · 课文复述 retell the texts · 语料 real speech',members:[['zhpat','句型 · Sentence patterns','句型',0],['zhff','改错 · Find & fix','改错',0],['zhkou','口语 · Daily phrases','口语',0],['zhreal','语料 · Real speech','语料',0],['zhpart','助词 · Particles','助词',0],['zhconn','关联词 · Connectors','关联词',0],['zhprep','介词 · Prepositions','介词',0],['zhhom','同音字 · Homophones','同音字',1],['zhrad','部首 · Radicals & characters','部首',1],['zhzi','写字 · Character writing','写字',1],['zhmw','量词 · Measure words','量词',1],['hsk','HSK 1–4 · Integrated trainer','HSK 1–4',1],['zhv','看图 · Picture words','看图',1],['zhkarten','生词卡 · Word cards','生词卡',1],['zhl','听力 · Listening 1','听力',2],['zhl2','听力 2 · Listening 2','听力 2',2],['zhmy','神秘的电话 · Audiobook','电话',2],['zhpod','播客 · Podcasts','播客',2],['zhfog','雾中信 · Your story','雾中信',2],['zhalien','外星人在上海 · Audiobook','外星人',2],['zhtone','声调 · Tones by ear','声调',2],['zhsent','句子 · Sentences','句子',3],['zhret','课文复述 · Retell the texts','复述',3],['zhan','影评 · Film & book analysis','影评',3],['zhwr','写作 · Writing','写作',3]]},
{id:'g-ru',label:'Русский',title:'Русский Russian — Грамматика · Предлоги RU↔DE · Связки connectors · Аудирование listening · Окончания и предлоги endings & prepositions · Живая речь real speech · Словообразование word formation · Ложные друзья false friends with Bulgarian · Анализ фильма и книги · Письмо writing',members:[['ru','Грамматика · Grammar','Грамм.',0],['ruth','Теория · Théorie','Теория',0],['ruff','Найди ошибку · Find & fix','Ошибки',0],['motion','Движение · 趋向 · Bewegung','Движение',0],['rudeprep','Предлоги · RU↔DE','RU↔DE',0],['ruconn','Связки · Connectors','Связки',0],['rusatz','Фразы · Sentence builder','Фразы',0],['ruend','Окончания · Endings & prepositions','Оконч.',0],['rureal','Живая речь · Real speech','Живая',0],['rubild','Картинки · Picture words','Картинки',1],['rubg','Ложные друзья · False friends (BG)','БГ ≠ РУ',1],['wf-ru','Словообразование · Word formation','Словообр.',1],['rul','Аудирование · Listening','Аудир.',2],['ruan','Анализ · Film & book analysis','Анализ',3],['ruwr','Письмо · Writing','Письмо',3]]},
{id:'g-fr',label:'Français',title:'Français French — Grammaire · Connecteurs · Formation des mots · Écrire un mémoire · Analyse de film et de livre',members:[['fr','Grammaire · Grammar','Grammaire',0],['frconn','Connecteurs · Connectors','Connect.',0],['frnat','Naturel · Natural French','Naturel',0],['wf-fr','Formation des mots · Word formation','Form. mots',1],['frakad','Mémoire · Academic writing','Mémoire',3],['fran','Analyse · Film & book analysis','Analyse',3]]},
{id:'g-en',label:'English C2',title:'English C2 — Grammar · Connectors · Phrasal verbs · Collocations · Word formation',members:[['en','Grammar','Grammar',0],['enconn','Connectors','Connectors',0],['ennat','Natural English','Natural',0],['enpv','Phrasal verbs','Phr. verbs',1],['encol','Collocations','Colloc.',1],['wf-en','Word formation','Word form.',1]]},
{id:'g-by',label:'Беларуская',title:'Беларуская Belarusian — Граматыка · Словаўтварэнне word formation',members:[['by','Граматыка · Grammar','Грамат.',0],['wf-by','Словаўтварэнне · Word formation','Словаўтв.',1]]},
{id:'g-de',label:'Deutsch',title:'Deutsch German — Grammatik · Satzbau · unregelmäßige Verben · Verben mit Präpositionen · Hören · Sätze nachbauen · Konnektoren · Karten · Präpositionen DE↔RU · Endungen und Präpositionen · Echte Sprache · Redemittel · Wortbildung · Akademisch schreiben · Film- und Literaturanalyse · Schreiben',members:[['de','Grammatik · Grammar','Grammatik',0],['deff','Fehlerjagd · Find & fix','Fehlerjagd',0],['satz','Satzbau · Word order','Satzbau',0],['deirr','Verben · Irregular verbs','Verben',0],['derek','Verb + Präp. · DE↔RU','Präp.',0],['deconn','Konnektoren · Connectors','Konnekt.',0],['deend','Endungen · Endings & prepositions','Endung.',0],['dereal','Echt · Real speech','Echt',0],['dekarten','Karten · Word cards','Karten',1],['debild','Bilder · Picture words','Bilder',1],['deredem','Redemittel · Phrases','Redemittel',1],['wf-de','Wortbildung · Word formation','Wortbild.',1],['denat','Natürlich · Natural German','Natürlich',0],['dehoer','Hören · Listening','Hören',2],['desatz','Sätze · Sentences','Sätze',3],['deakad','Akademisch · Academic writing','Akad.',3],['dean','Analyse · Film & book analysis','Analyse',3],['dewr','Schreiben · Writing','Schreiben',3]]}];
  var tabs=document.getElementById('tabs'),sb=document.getElementById('subbar');if(!tabs||!sb)return;
  var st=document.createElement('style');st.textContent='.grpbar{justify-content:center}.grpbar .seg2 button{font-size:.84rem}@media (min-width:641px){.grpbar{justify-content:flex-start}}';document.head.appendChild(st);
  var bar=document.createElement('div');bar.className='subbar grpbar';bar.id='grpbar';bar.hidden=true;bar.innerHTML='<div class="seg2" role="group" aria-label="Section"></div>';
  sb.parentNode.insertBefore(bar,sb.nextSibling);
  var seg=bar.firstChild,live=[];
  function T(id){return document.getElementById('t-'+id)}
  /* the picture-vocabulary tab has no icon of its own in the shell */
  [['zhv','zhl','图'],['debild','de','B'],['rubild','ru','К'],['deirr','de','V'],['derek','de','P'],['dehoer','de','H'],['desatz','de','S'],['dekarten','de','K'],['zhkarten','zhl','卡'],['zhprep','zhl','介'],['zhpat','zhl','型'],['zhkou','zhl','口'],['zhmy','zhl','话'],['zhpod','zhl','播'],['zhfog','zhl','雾'],['zhalien','zhl','星'],['zhsent','zhl','句'],['zhtone','zhl','调'],['zhconn','zhl','连'],['zhpart','zhl','助'],['zhhom','zhl','音'],['zhrad','zhl','部'],['zhzi','zhl','字'],['zhmw','zhl','量'],['ruconn','ru','С'],['rusatz','ru','Ф'],['ruth','ru','Т'],['ruff','ru','✓'],['rubg','ru','≠'],['deff','de','✓'],['zhff','zhl','错'],['motion','ru','Д'],['rul','ru','А'],['ruend','ru','Ок'],['deconn','de','K'],['frconn','fr','C'],['denat','de','N'],['frnat','fr','N'],['ennat','en','N'],['enconn','en','C'],['deakad','de','A'],['frakad','fr','M'],['rudeprep','ru','DE'],['derupre','de','RU'],['ruan','ru','Ан'],['dean','de','An'],['fran','fr','An'],['zhan','zhl','评'],['ruwr','ru','Пс'],['dewr','de','Sc'],['zhwr','zhl','写'],['zhret','zhl','述'],['deend','de','En'],['zhreal','zhl','语'],['dereal','de','Ec'],['deredem','de','R'],['enpv','en','PV'],['encol','en','Co'],['rureal','ru','Жр'],['wf-ru','ru','Сл'],['wf-de','de','Wb'],['wf-fr','fr','Fm'],['wf-en','en','Wf'],['wf-by','by','Сл']].forEach(function(f){var a=T(f[0]),s=T(f[1]);if(!a||!s)return;var ic=a.querySelector('.ic');ic.innerHTML=s.querySelector('.ic').innerHTML;var bd=ic.querySelector('.bdg');if(!bd){bd=document.createElement('span');bd.className='bdg';ic.appendChild(bd)}bd.textContent=f[2]});
  GROUPS.forEach(function(g){
    var ms=g.members.filter(function(m){return T(m[0])});if(ms.length<2)return;
    var first=T(ms[0][0]),b=document.createElement('button');
    b.type='button';b.className='t';b.id='t-'+g.id;b.title=g.title;b.setAttribute('aria-label',g.title);b.setAttribute('aria-selected','false');
    var ic=first.querySelector('.ic').cloneNode(true),bd=ic.querySelector('.bdg');if(bd)bd.remove();
    var lb=document.createElement('span');lb.className='lb';lb.textContent=g.label;b.appendChild(ic);b.appendChild(lb);
    tabs.insertBefore(b,first);
    ms.forEach(function(m){var t=T(m[0]);t.classList.remove('t');t.classList.add('tm');t.hidden=true;t.tabIndex=-1});
    g.ms=ms;g.btn=b;live.push(g);
    b.addEventListener('click',function(){var last=null;try{last=localStorage.getItem('drillpack:shell:grp:'+g.id)}catch(e){}
      var m=ms.filter(function(x){return x[0]===last})[0]||ms[0];T(m[0]).click()});
  });
  window.__dpGroups=live;if(!live.length)return;
  function sync(){var on=null,mid=null;
    live.forEach(function(g){var sel=g.ms.filter(function(m){return T(m[0]).getAttribute('aria-selected')==='true'})[0];
      g.btn.setAttribute('aria-selected',String(!!sel));g.btn.tabIndex=sel?0:-1;if(sel){on=g;mid=sel[0]}});
    if(!on){bar.hidden=true;return}
    try{localStorage.setItem('drillpack:shell:grp:'+on.id,mid)}catch(e){}
    var narrow=innerWidth<=460;
    seg.innerHTML=on.ms.map(function(m){return '<button type="button" data-m="'+m[0]+'" aria-pressed="'+(m[0]===mid)+'"><span>'+(narrow?m[2]:m[1])+'</span></button>'}).join('');
    bar.hidden=false}
  seg.addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;var t=T(b.dataset.m);if(t&&t.getAttribute('aria-selected')!=='true')t.click()});
  addEventListener('drillpack:switch',sync);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(sync,150)});
  /* arrow keys move between the visible tabs only */
  tabs.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
    var vis=[].slice.call(tabs.querySelectorAll('.t')).filter(function(x){return !x.hidden}),i=vis.indexOf(document.activeElement);if(i<0)return;
    e.preventDefault();e.stopPropagation();var n=vis[(i+d+vis.length)%vis.length];n.click();n.focus()},true);
  sync();
})();

;

/* App shortcuts (manifest "shortcuts", long-press the app icon): index.html?open=<group or drill id> opens that language section */
(function(){var id=null;try{id=new URLSearchParams(location.search).get('open')}catch(e){}if(!id)return;
  /* after the saved progress has loaded and the last drill was restored, otherwise that one would win */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){var b=document.getElementById('t-'+id);if(b)b.click()});
  try{history.replaceState(history.state,'',location.pathname)}catch(e){}})();

;

/* Keyboard mode (hide bottom bars while typing on phones) */
(function(){
  var kbBase=innerHeight;addEventListener('orientationchange',function(){setTimeout(function(){kbBase=innerHeight},600)});
  addEventListener('resize',function(){if(!document.body.classList.contains('kb')&&innerHeight>kbBase)kbBase=innerHeight});
  addEventListener('message',function(e){if(!e.data||e.data.dp!=='kb')return;
    if(!e.data.on){document.body.classList.remove('kb');return}
    /* wait for the keyboard, then hide the bar only if the page really got shorter */
    setTimeout(function(){var shrunk=innerHeight<kbBase*0.8||(window.visualViewport&&visualViewport.height<kbBase*0.8&&innerHeight<kbBase*0.95);if(shrunk)document.body.classList.add('kb')},350)});
  /* the keyboard closed without the field losing focus (Android back): bring the bar back */
  function kbOff(){var h=window.visualViewport?visualViewport.height:innerHeight;if(document.body.classList.contains('kb')&&h>=kbBase*0.9)document.body.classList.remove('kb')}
  addEventListener('resize',kbOff);if(window.visualViewport)visualViewport.addEventListener('resize',function(){setTimeout(kbOff,120)});
  addEventListener('touchstart',function(){setTimeout(kbOff,300)},{passive:true});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){var f=document.querySelector('#stage iframe:not([hidden])');try{f&&f.contentWindow.postMessage({dp:'reveal'},'*')}catch(x){}});
})();
/* Backup & restore of all saved progress */
(function(){
  var back=document.getElementById('bkBack'),msg=document.getElementById('bkMsg'),PFX='drillpack:';
  function say(t,err){msg.textContent=t;msg.className='msg'+(err?' err':'')}
  function keys(){var a=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(PFX)===0)a.push(k)}}catch(e){}return a}
  function collect(){var d={};keys().forEach(function(k){if(/^drillpack:sync(base|old):/.test(k))return;try{d[k]=localStorage.getItem(k)}catch(e){}});
    return JSON.stringify({app:'language-drills',version:1,saved:new Date().toISOString(),count:Object.keys(d).length,data:d})}
  function info(){var mine=keys().filter(function(k){return !/^drillpack:sync(base|old):/.test(k)}),n=mine.length,size=0;mine.forEach(function(k){try{size+=(localStorage.getItem(k)||'').length}catch(e){}});
    document.getElementById('bkInfo').textContent=n?('Saved data on this device: '+n+' entries, about '+Math.max(1,Math.round(size/1024))+' KB.'):'Nothing has been saved on this device yet.'}
  function open(){say('');info();back.hidden=false;var sc=back.querySelector('.bk');if(sc)sc.scrollTop=0;try{document.getElementById('bkSave').focus({preventScroll:true})}catch(e){}}
  function close(){back.hidden=true;pending=null;loadB.textContent='Restore from backup file…';var c=document.getElementById('bkPaste');delete c.dataset.armed;c.textContent='Restore from pasted text'}
  document.getElementById('menu').addEventListener('click',open);
  document.getElementById('bkClose').addEventListener('click',close);
  back.addEventListener('click',function(e){if(e.target===back)close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden)close()});
  var fname=function(){return 'language-drills-backup-'+new Date().toISOString().slice(0,10)+'.json'};
  document.getElementById('bkSave').addEventListener('click',async function(){
    var data=collect();say('Preparing…');
    var dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(e){dl=null}
    if(dl){try{await dl.save({filename:fname(),data:data});say('Backup saved.')}catch(e){var c=e&&e.code;
        say(c==='declined'?'Saving was cancelled.':c==='rate_limited'?'Please wait a moment and try again.':'Saving a file is not possible here — use Copy & paste below.',c!=='declined')}
      return}
    try{var url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=fname();document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(url);a.remove()},2000);say('Backup file downloaded ('+fname()+').')}
    catch(e){say('Saving a file is not possible here — use Copy & paste below.',true)}
  });
  function restore(text){var o;try{o=JSON.parse(text)}catch(e){say('That is not a valid backup.',true);return}
    if(!o||o.app!=='language-drills'||typeof o.data!=='object'){say('That is not a Language Drills backup.',true);return}
    var ks=Object.keys(o.data).filter(function(k){return k.indexOf(PFX)===0&&typeof o.data[k]==='string'});
    if(!ks.length){say('The backup is empty.',true);return}
    say('Restoring '+ks.length+' entries…');
    var st=document.getElementById('stage');st.innerHTML='';
    setTimeout(function(){try{
      /* marked words: written over the present list, so that words missing from the backup count as removed (and stay removed after a sync) */
      var MK=window.__dpStore&&window.__dpStore.marks,isLog=function(k){return !!MK&&MK.is(k)&&MK.list(k)!==k};ks=ks.filter(function(k){return !isLog(k)});
      keys().forEach(function(k){if(isLog(k)||(MK&&MK.is(k)&&ks.indexOf(k)>=0))return;localStorage.removeItem(k)});ks.forEach(function(k){localStorage.setItem(k,o.data[k])})}
      catch(e){say('Could not write the backup on this device (storage blocked or full).',true);return}
      say('Restored. Reloading…');setTimeout(function(){location.reload()},500)},150)}
  var file=document.getElementById('bkFile'),loadB=document.getElementById('bkLoad'),pending=null;
  loadB.addEventListener('click',function(){if(pending){var t=pending;pending=null;loadB.textContent='Restore from backup file…';restore(t);return}file.value='';file.click()});
  file.addEventListener('change',function(){var f=file.files&&file.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){var t=String(r.result),o=null;try{o=JSON.parse(t)}catch(e){}
      if(!o||o.app!=='language-drills'||typeof o.data!=='object'){say('That file is not a Language Drills backup.',true);return}
      pending=t;loadB.textContent='Confirm: replace current progress with this backup';
      say('Backup from '+String(o.saved||'').slice(0,10)+' with '+(o.count||Object.keys(o.data).length)+' entries is ready. Press the button again to restore.')};
    r.onerror=function(){say('Could not read that file.',true)};r.readAsText(f)});
  document.getElementById('bkCopy').addEventListener('click',async function(){var t=collect(),ta=document.getElementById('bkText');ta.value=t;
    try{await navigator.clipboard.writeText(t);say('Backup text copied — paste it into a note or message to keep it.')}
    catch(e){ta.focus();ta.select();say('Select the text above and copy it.')}});
  document.getElementById('bkPaste').addEventListener('click',function(){var b=this,t=document.getElementById('bkText').value.trim();
    if(!t){say('Paste a backup into the box first.',true);return}
    if(!b.dataset.armed){b.dataset.armed='1';b.textContent='This replaces current progress — press again';return}
    restore(t)});
})();

;

/* Sync between devices (only when you press Sync now), plus full screen. */
(function(){
  var PFX='drillpack:',DEV='dpsync:dev',NULLH='~';
  var st=document.getElementById('syState'),dot=document.getElementById('syDot'),fsB=document.getElementById('fsBtn'),syNow=document.getElementById('syNow');
  function lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function hash(s){if(s==null)return NULLH;var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+s.length}
  var DAYS=PFX+'shell:days';
  var SHSYNC={};['libpins','libplists','pins','mlog','mlog-ev','mlog-set','libdone','theme','night','eink','use','tab','sesmin','liblang','psnap'].forEach(function(n){SHSYNC[PFX+'shell:'+n]=1});
  function shSync(k){return !!SHSYNC[k]||k.indexOf(PFX+'shell:grp:')===0}
  /* keys that two devices both change: combined entry by entry instead of the newest copy winning */
  function jp(v,d){try{var o=JSON.parse(v);return o==null?d:o}catch(e){return d}}
  function mlTouch(x){if(!x)return 0;if(x.del)return x.del;var h=x.h&&x.h.length?x.h[x.h.length-1][0]:0;return Math.max(+x.t||0,+x.gone||0,+x.u||0,+h||0)}
  var MERGERS={};
  MERGERS[DAYS]=function(a,b){var u={};days(a).concat(days(b)).forEach(function(d){if(typeof d==='string')u[d]=1});return JSON.stringify(Object.keys(u).sort().slice(-400))};
  MERGERS[PFX+'shell:mlog']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};if(typeof A!=='object'||Array.isArray(A))A={};if(typeof B!=='object'||Array.isArray(B))B={};
    Object.keys(A).concat(Object.keys(B)).forEach(function(k){if(o[k])return;var x=A[k],y=B[k];o[k]=!x?y:!y?x:(mlTouch(y)>mlTouch(x)?y:x)});
    var ks=Object.keys(o).sort();var out={};ks.forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};
  MERGERS[PFX+'shell:mlog-ev']=function(a,b){var A=jp(a,[]),B=jp(b,[]),seen={},out=[];[].concat(Array.isArray(A)?A:[],Array.isArray(B)?B:[]).forEach(function(e){if(!Array.isArray(e))return;var k=e[0]+'|'+e[1];if(seen[k]){if(e[3]===2)seen[k][3]=2;return}seen[k]=e.slice();out.push(seen[k])});
    out.sort(function(x,y){return x[0]-y[0]});if(out.length>6000)out=out.slice(-6000);return JSON.stringify(out)};
  MERGERS[PFX+'shell:use']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};[A,B].forEach(function(S){if(S&&typeof S==='object')Object.keys(S).forEach(function(k){var x=S[k]||{},r=o[k]||(o[k]={n:0,t:0});r.n=Math.max(r.n,+x.n||0);r.t=Math.max(r.t,+x.t||0)})});var out={};Object.keys(o).sort().forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};
  MERGERS[PFX+'shell:libdone']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};[A,B].forEach(function(S){if(S&&typeof S==='object')Object.keys(S).forEach(function(k){o[k]=Math.max(+o[k]||0,+S[k]||0)})});var out={};Object.keys(o).sort().forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};

  /* marked words and saved phrases: combined word by word (store.js), so no device can wipe another one's marks */
  var MK=window.__dpStore&&window.__dpStore.marks||null;
  /* daily count of known cards (Progress page): every day from both devices, the fuller count of a day wins */
  MERGERS[PFX+'shell:psnap']=function(a,b){var A=jp(a,null),B=jp(b,null);if(!A)return b;if(!B)return a;var ch=false,sum=function(o){var n=0;for(var k in o||{})n+=(o[k]||[]).reduce(function(s,x){return s+x},0);return n};
    Object.keys(A).forEach(function(d){if(sum(A[d])>sum(B[d])){B[d]=A[d];ch=true}});return ch?JSON.stringify(B):b};
  function skip(k){return (k.indexOf(PFX+'shell:')===0&&k!==DAYS&&!shSync(k))||k.indexOf(':__dp_')>0||/:dp-note-open$/.test(k)||k.indexOf(PFX+'syncbase:')===0||k.indexOf(PFX+'syncold:')===0}
  function localKeys(){var a=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(PFX)===0&&!skip(k))a.push(k)}}catch(e){}return a}
  function enc(k){var b=new TextEncoder().encode(k),s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  var dev=lsg(DEV);if(!dev){dev=Math.random().toString(36).slice(2,10);lss(DEV,dev)}
  /* ---------- GitHub gist storage (for copies hosted outside Claude) ---------- */
  var GHK='dpsync:gh',GHFILE='language-drills-sync.json';
  function ghGet(){var S=window.__dpStore;return S&&S.getSecret?S.getSecret(GHK):lsg(GHK)}
  function ghSet(v){var S=window.__dpStore;if(S&&S.setSecret)return S.setSecret(GHK,v);if(v==null){try{localStorage.removeItem(GHK)}catch(e){}}else lss(GHK,v);return Promise.resolve(true)}
  function ghCfg(){try{var c=JSON.parse(ghGet()||'null');return c&&c.token&&c.id?c:null}catch(e){return null}}
  function ghE(c){var e=new Error(c);e.code=c;return e}
  /* GitHub asked us to slow down: wait as long as it says (or a minute), on every device separately */
  var ghHold=0;function ghSlow(r){var ra=+r.headers.get('retry-after')||0,rs=+r.headers.get('x-ratelimit-reset')||0,w=ra?ra*1000:(r.headers.get('x-ratelimit-remaining')==='0'&&rs?rs*1000-Date.now():60000);ghHold=Date.now()+Math.min(Math.max(w,15000),3600000);var e=ghE('unavailable');e.slow=1;return e}
  async function ghFetch(token,path,opt){opt=opt||{};var h={'Accept':'application/vnd.github+json','Authorization':'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'};
    if(opt.body)h['Content-Type']='application/json';var r;
    try{r=await fetch('https://api.github.com'+path,{method:opt.method||'GET',headers:h,body:opt.body,cache:'no-store'})}catch(e){throw ghE('unavailable')}
    if(r.status===401)throw ghE('not_granted');
    if(r.status===403||r.status===429){if(r.headers.get('x-ratelimit-remaining')==='0'||r.status===429||r.headers.get('retry-after'))throw ghSlow(r);
      var bt='';try{bt=await r.clone().text()}catch(e){}if(/rate limit|abuse|try again/i.test(bt))throw ghSlow(r);throw ghE('not_granted')}
    if(r.status===404)throw ghE('not_found');
    if(r.status===422)throw ghE('invalid_argument');
    if(!r.ok)throw ghE('unavailable');return r}
  /* is the token really refused? (a single 401/403/404 can be a hiccup) */
  async function ghReallyRefused(cfg){try{await ghFetch(cfg.token,'/user');}catch(e){return e&&e.code==='not_granted'?'not_granted':null}
    try{await ghFetch(cfg.token,'/gists/'+cfg.id);return null}catch(e){return e&&(e.code==='not_found'||e.code==='not_granted')?e.code:null}}
  async function ghConnect(token){
    var me=await (await ghFetch(token,'/user')).json(),id=null;
    for(var page=1;page<=5&&!id;page++){var list=await (await ghFetch(token,'/gists?per_page=100&page='+page)).json();
      list.forEach(function(g){if(!id&&g.files&&g.files[GHFILE])id=g.id});if(list.length<100)break}
    if(!id){var files={};files[GHFILE]={content:JSON.stringify({v:1,docs:{}})};
      var g=await (await ghFetch(token,'/gists',{method:'POST',body:JSON.stringify({description:'Language Drills progress (sync file, do not edit)',public:false,files:files})})).json();id=g.id}
    await ghSet(JSON.stringify({token:token,id:id,login:me.login||''}));return me.login||''}
  /* ---------- full screen ---------- */
  var de=document.documentElement,canFs=!!(de.requestFullscreen||de.webkitRequestFullscreen);
  function inFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
  function fsLabel(){if(fsB)fsB.textContent=inFs()?'Exit full screen':'⛶ Full screen'}
  if(fsB){if(!canFs)fsB.hidden=true;
    fsB.addEventListener('click',function(){var m=document.getElementById('bkMsg');
      try{var p=inFs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(de.requestFullscreen||de.webkitRequestFullscreen).call(de);
        if(p&&p.then)p.then(function(){var b=document.getElementById('bkBack');if(b&&inFs())b.hidden=true},function(){if(m){m.className='msg err';m.textContent='Full screen is blocked here. On a PC press F11, or install the page as an app (see the tips below).'}})}
      catch(e){if(m){m.className='msg err';m.textContent='Full screen is blocked here. On a PC press F11.'}}});
    document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);fsLabel()}
  /* ---------- toast ---------- */
  var toast=null;function say(t,btn,fn){if(!toast){toast=document.createElement('div');toast.className='sy-toast';document.body.appendChild(toast)}
    toast.innerHTML='';var s=document.createElement('span');s.textContent=t;toast.appendChild(s);
    if(btn){var b=document.createElement('button');b.type='button';b.textContent=btn;b.onclick=function(){toast.hidden=true;fn()};toast.appendChild(b)}
    var x=document.createElement('button');x.type='button';x.className='x';x.setAttribute('aria-label','Close');x.textContent='×';x.onclick=function(){toast.hidden=true};toast.appendChild(x);
    toast.hidden=false;clearTimeout(toast._t);if(!btn)toast._t=setTimeout(function(){toast.hidden=true},4000)}
  /* ---------- refresh the drills whose data changed ---------- */
  function fidOf(k){var f=k.slice(PFX.length).split(':')[0];return f.replace(/^case-/,'')}
  function refresh(fids){if(!fids.length)return;
    try{var sk=PFX+'shell:sum:',ks=window.__dpStore?window.__dpStore.keys(sk):[];
      ks.forEach(function(k){var id=k.slice(sk.length).replace(/^case-/,'');if(fids.indexOf(id)>=0){var o=JSON.parse(localStorage.getItem(k)||'{}')||{};o.u=0;localStorage.setItem(k,JSON.stringify(o))}})}catch(e){}
    if(window.__dpRefresh)window.__dpRefresh(fids);
    if(window.__dpRescan)setTimeout(function(){try{window.__dpRescan(fids)}catch(e){}},0)}

  /* ====================== Sync: only when you press "Sync now" (24 Dec 2026) ======================
     Nothing is sent or fetched by itself: not when the app opens, not while you practise, not when you leave.
     Pressing Sync now reads the synced copy, combines it with this device entry by entry (merge.js; marked words and saved
     phrases word by word, store.js), writes the result to both sides, and says what it did.
     - "drillpack:syncbase:<key>" keeps what both sides had after the last sync here, so the next one knows which side changed what
       (for the lists with their own merger only a fingerprint).
     - "drillpack:syncold:<time>" keeps this device's copy of everything a sync (or a restore) changed, for 14 days: Settings → Sync → Earlier copies.
     Neither is synced or put into backup files. */
  var BASE=PFX+'syncbase:',OLD=PFX+'syncold:',LAST='dpsync:last',KEEP=14*864e5;
  function days(v){try{var a=JSON.parse(v||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function baseKey(k){return BASE+k.slice(PFX.length)}
  function light(k){return !!MERGERS[k]||(MK&&MK.is(k))}                 /* combined without a base: a fingerprint is enough */
  function baseGet(k){return lsg(baseKey(k))}
  function baseSet(k,v){try{if(v==null)localStorage.removeItem(baseKey(k));else localStorage.setItem(baseKey(k),light(k)?'#'+hash(v):v)}catch(e){}}
  function unchanged(k,v){var b=baseGet(k);if(b==null)return v==null;return light(k)?b==='#'+hash(v):b===v}
  function pending(){var f={};localKeys().forEach(function(k){if(!unchanged(k,lsg(k)))f[fidOf(k)]=1});return Object.keys(f)}
  var NOISE={shell:1,mins:1,lmins:1,where:1,marklog:1};
  function nameOf(f){if(f==='phrases')return 'Saved phrases';if(f==='prep-rude')return 'Предлоги · RU↔DE';return window.__dpNameOf?window.__dpNameOf(f):f}
  function names(fs){fs=fs.filter(function(f){return !NOISE[f]}).map(nameOf).filter(function(x,i,a){return a.indexOf(x)===i});return fs}
  function listTxt(a,max){return a.slice(0,max).join(', ')+(a.length>max?' and '+(a.length-max)+' more':'')}
  function clock(t){var d=new Date(t),td=new Date();return (d.toDateString()===td.toDateString()?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', ')+d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}

  var backend=null,busy=false,SRC='GitHub';
  function setState(s,txt){if(dot)dot.dataset.s=s;var d2=document.getElementById('syDot2');if(d2)d2.dataset.s=s;if(st)st.textContent=txt;
    var m=document.getElementById('menu');if(m)m.title='Settings — '+txt}
  function lastInfo(){try{return JSON.parse(lsg(LAST)||'null')}catch(e){return null}}
  /* the line under the button: what the last sync did */
  function paintLast(){var el=document.getElementById('syLast'),L=lastInfo();if(!el)return;if(!L){el.hidden=true;return}
    var b=[];if(L.got.length)b.push('From your other devices: '+listTxt(L.got.map(function(x){return x[0]+(x[1]>1?' ('+x[1]+' entries)':'')}),4)+'.');
    if(L.sent.length)b.push('Sent from this device: '+listTxt(L.sent,4)+'.');
    if(!b.length)b.push(L.other?'Only settings and practice time differed.':'Both sides were already the same.');
    el.textContent='Last sync '+clock(L.t)+'. '+b.join(' ');el.hidden=false}
  function paintState(){if(busy)return;paintLast();
    if(!backend){setState('off',window.claude&&window.claude.use?'Sync is unavailable here. Progress is saved on this device.':'Saved on this device only. Connect GitHub below to sync between devices.');return}
    var p=names(pending()),L=lastInfo();
    if(!L)setState('busy','Connected to '+SRC+'. Nothing is sent by itself: press Sync now.');
    else if(p.length)setState('busy',p.length+(p.length===1?' drill has':' drills have')+' progress that is not synced yet: '+listTxt(p,3)+'.');
    else setState('ok','Everything on this device is synced.')}

  /* ---------- the two places a synced copy can live ---------- */
  function ghBackend(cfg){
    async function load(){var j=await (await ghFetch(cfg.token,'/gists/'+cfg.id)).json(),f=j.files&&j.files[GHFILE];if(!f)return {v:1,docs:{}};
      var txt=f.content;if(f.truncated||txt==null){try{txt=await (await fetch(f.raw_url,{cache:'no-store'})).text()}catch(e){throw ghE('unavailable')}}
      try{var o=JSON.parse(txt||'{}');if(!o.docs)o.docs={};return o}catch(e){return {v:1,docs:{}}}}
    return {
      read:async function(){var o=await load(),out={};Object.keys(o.docs).forEach(function(id){var d=o.docs[id];if(d&&typeof d.k==='string'&&!d.of&&d.v!=null)out[d.k]=String(d.v)});return out},
      /* written onto the newest copy, so that what another device sent a moment ago for other drills stays */
      write:async function(ch){var o=await load(),now=Date.now();Object.keys(ch).forEach(function(k){var id=enc(k);o.docs[id]={k:k,v:ch[k],t:now,d:dev};
          Object.keys(o.docs).forEach(function(x){if(o.docs[x]&&o.docs[x].of===id)delete o.docs[x]})});
        o.v=1;o.saved=new Date().toISOString();var files={};files[GHFILE]={content:JSON.stringify(o)};
        await ghFetch(cfg.token,'/gists/'+cfg.id,{method:'PATCH',body:JSON.stringify({files:files})})}}}
  /* a page opened inside Claude keeps the copy in the viewer's Claude account (long values in parts of 50,000 characters) */
  function claudeBackend(col){
    return {
      read:async function(){var snap=await col.get(),main={},parts={},out={};
        snap.docs.forEach(function(d){var o=d.data();if(!o)return;if(o.of)(parts[o.of]=parts[o.of]||{})[o.p]=o;else if(typeof o.k==='string')main[d.id]=o});
        Object.keys(main).forEach(function(id){var o=main[id],v=o.v;
          if(o.n){var ps=parts[id]||{},s='';for(var i=0;i<o.n;i++){var p=ps[i];if(!p||p.t!==o.t){s=null;break}s+=p.s}if(s===null)return;v=s}
          if(v!=null)out[o.k]=String(v)});return out},
      write:async function(ch){var ks=Object.keys(ch),t=Date.now();for(var j=0;j<ks.length;j++){var k=ks[j],v=ch[k],id=enc(k);
          if(v!=null&&new TextEncoder().encode(v).length>180000){var n=Math.ceil(v.length/50000);
            for(var i=0;i<n;i++)await col.doc(id+'~p'+i).set({of:id,p:i,t:t,s:v.slice(i*50000,(i+1)*50000)});
            await col.doc(id).set({k:k,t:t,d:dev,n:n})}
          else await col.doc(id).set({k:k,v:v,t:t,d:dev})}}}}

  /* ---------- working out what goes where ---------- */
  function plan(R,mode){var loc={},rem={},base={},got={},sent={},other=false,seen={};
    function note(k,L,Rv,M,n){var f=fidOf(k);if(M!==L){loc[k]=M;if(NOISE[f])other=true;else got[f]=(got[f]||0)+Math.max(1,n||0)}
      if(M!==Rv){rem[k]=M;if(NOISE[f])other=true;else sent[f]=1}base[k]=M}
    var ks=localKeys();Object.keys(R).forEach(function(k){if(k.indexOf(PFX)===0&&!skip(k))ks.push(k)});
    try{window.__dpStore.keys(BASE).forEach(function(b){ks.push(PFX+b.slice(BASE.length))})}catch(e){}
    ks.forEach(function(k){if(seen[k])return;seen[k]=1;var L=lsg(k),Rv=has(R,k)?R[k]:null;
      if(MK&&MK.is(k)){var lk=MK.list(k);if(lk!==k){seen[lk]||ks.push(lk);return}          /* a list's log goes with its list */
        var g=MK.log(k);seen[g]=1;var Ll=lsg(g),Rl=has(R,g)?R[g]:null,r=MK.merge(k,L,Ll,Rv,Rl);
        if(r.v!==L||r.log!==Ll)(loc.__marks=loc.__marks||[]).push([k,r,L,Ll]);
        if(r.v!==L)got[fidOf(k)]=(got[fidOf(k)]||0)+1;
        if(r.v!=null&&r.v!==Rv){rem[k]=r.v;sent[fidOf(k)]=1}if(r.log!=null&&r.log!==Rl)rem[g]=r.log;
        base[k]=r.v;base[g]=r.log;return}
      if(L===Rv){base[k]=L;return}
      if(L==null){note(k,L,Rv,baseGet(k)!=null&&unchanged(k,Rv)?null:Rv,1);return}                 /* removed here and untouched there: removed for good; otherwise it comes from the other side */
      var hb=baseGet(k)!=null,M,n=0;
      if(MERGERS[k]){M=Rv==null?L:MERGERS[k](L,Rv)}
      else if(Rv==null)M=L;                                 /* gone from the synced copy: this device's copy is sent again, nothing is deleted here */
      else if(hb&&unchanged(k,L)){M=Rv;n=window.__dpMerge3.diff(L,Rv)}                       /* only the other side changed it */
      else if(hb&&baseGet(k)===Rv)M=L;                                                        /* only this device changed it */
      else if(mode==='send')M=L;else if(mode==='get')M=Rv;
      else{var m=window.__dpMerge3(hb?baseGet(k):null,L,Rv);M=m.v;n=m.got}
      note(k,L,Rv,M,n)});
    return {loc:loc,rem:rem,base:base,got:got,sent:sent,other:other}}
  function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

  /* ---------- earlier copies ---------- */
  function oldKeys(){try{return window.__dpStore.keys(OLD).sort()}catch(e){return []}}
  function oldPurge(){var now=Date.now();oldKeys().forEach(function(k){if(now-(+k.slice(OLD.length)||0)>KEEP)try{localStorage.removeItem(k)}catch(e){}})}
  function oldKeep(vals,why){var ks=Object.keys(vals);if(!ks.length)return;var t=Date.now();while(lsg(OLD+t)!=null)t++;
    try{localStorage.setItem(OLD+t,JSON.stringify({t:t,why:why,k:vals}))}catch(e){}}
  function oldList(){var out=[];oldKeys().reverse().forEach(function(sk){var o=jp(lsg(sk),null);if(!o||!o.k)return;var by={};
      Object.keys(o.k).forEach(function(k){var f=fidOf(k);(by[f]=by[f]||[]).push(k)});
      Object.keys(by).forEach(function(f){if(!NOISE[f])out.push({sk:sk,t:o.t,why:o.why,f:f,keys:by[f]})})});return out}
  function oldRestore(sk,f){var o=jp(lsg(sk),null);if(!o)return false;var now={},n=0;
    Object.keys(o.k).forEach(function(k){if(fidOf(k)!==f)return;now[k]=lsg(k);n++});
    oldKeep(now,'restore');
    Object.keys(o.k).forEach(function(k){if(fidOf(k)!==f)return;try{if(o.k[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,o.k[k])}catch(e){}});
    refresh([f]);return n>0}
  function paintOld(){var box=document.getElementById('syOld'),ul=document.getElementById('syOldList');if(!box||!ul)return;var L=oldList();box.hidden=!L.length;
    ul.innerHTML='';L.slice(0,40).forEach(function(x){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');
      s.textContent=nameOf(x.f)+' — as it was here before the '+(x.why==='restore'?'restore':'sync')+' of '+clock(x.t);b.type='button';b.className='b g';b.textContent='Restore';
      b.onclick=function(){if(b.dataset.armed){if(oldRestore(x.sk,x.f)){say(nameOf(x.f)+' is back as it was. Press Sync now to send it to your other devices.');paintOld();paintState()}return}
        b.dataset.armed='1';b.textContent='Tap again to restore';setTimeout(function(){delete b.dataset.armed;b.textContent='Restore'},4000)};
      li.appendChild(s);li.appendChild(b);ul.appendChild(li)})}

  /* ---------- Sync now ---------- */
  function errText(e){var c=e&&e.code;
    if(e&&e.slow)return 'GitHub asked to slow down. Try again in '+Math.max(1,Math.round((ghHold-Date.now())/60000))+' min. Nothing was changed.';
    if(c==='not_found')return 'The sync gist was deleted. Disconnect and connect again below.';
    if(c==='not_granted'||c==='revoked')return 'GitHub refused the token (expired or missing “gist”). Disconnect and connect again below.';
    if(c==='quota_exceeded')return 'The account storage for this page is full. Nothing was changed.';
    if(c==='invalid_argument')return 'The synced copy would not take the data. Nothing was changed on this device.';
    return 'Could not reach '+SRC+'. Check the internet connection and press Sync now again. Nothing was changed.'}
  async function syncNow(mode){if(busy)return;
    if(!backend){await connect();if(!backend){var hw=document.querySelector('#ghOff details');if(hw)hw.open=true;return}}
    busy=true;setState('busy','Syncing…');var bs=[syNow,document.getElementById('sySend'),document.getElementById('syGet')];bs.forEach(function(b){if(b)b.disabled=true});
    try{
      if(window.__dpStore&&window.__dpStore.flush)await window.__dpStore.flush();
      var R=await backend.read(),P=plan(R,mode||'both'),marks=P.loc.__marks||[];delete P.loc.__marks;
      if(Object.keys(P.rem).length)await backend.write(P.rem);
      var old={},fids={};
      marks.forEach(function(m){old[m[0]]=m[2];MK.save(m[0],m[1]);fids[fidOf(m[0])]=1});
      Object.keys(P.loc).forEach(function(k){old[k]=lsg(k);fids[fidOf(k)]=1;if(P.loc[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,P.loc[k])});
      Object.keys(old).forEach(function(k){if(old[k]==null)delete old[k]});oldKeep(old,'sync');oldPurge();
      Object.keys(P.base).forEach(function(k){baseSet(k,P.base[k])});
      var nm=function(f){return nameOf(f)},got=Object.keys(P.got).map(function(f){return [nm(f),P.got[f]]}),sent=Object.keys(P.sent).map(nm);
      lss(LAST,JSON.stringify({t:Date.now(),got:got,sent:sent,other:P.other}));
      busy=false;var ch=Object.keys(fids);if(ch.indexOf('shell')>=0&&window.__dpShellSynced)setTimeout(function(){try{window.__dpShellSynced()}catch(e){}},0);
      refresh(ch.filter(function(f){return f!=='shell'}));paintState();paintOld();
      say(got.length?'Synced. New from your other devices: '+listTxt(got.map(function(x){return x[0]}),3)+'.':sent.length?'Synced. This device’s progress was sent.':'Synced. Nothing was different.')}
    catch(e){busy=false;var c=e&&e.code,cf=ghCfg();
      if((c==='not_granted'||c==='not_found')&&cf&&!(await ghReallyRefused(cf)))setState('err','GitHub was busy. Press Sync now again in a moment. Nothing was changed.');
      else setState('err',errText(e));paintLast()}
    bs.forEach(function(b){if(b)b.disabled=false})}

  /* ---------- finding the synced copy (no data is read or sent here) ---------- */
  async function connect(){backend=null;ghUI();
    if(!(window.claude&&window.claude.use)){var cfg=ghCfg();
      if(!cfg&&window.__dpStore&&window.__dpStore.getSecretAsync){try{var sv=await window.__dpStore.getSecretAsync(GHK);cfg=sv?JSON.parse(sv):null;if(!(cfg&&cfg.token&&cfg.id))cfg=null}catch(e){cfg=null}}
      if(cfg){SRC='your GitHub'+(cfg.login?' ('+cfg.login+')':'');backend=ghBackend(cfg)}ghUI()}
    else{try{var db=await window.claude.use('db'),user=await window.claude.use('user'),uid=user?await user.id():null;if(db&&uid){SRC='your Claude account';backend=claudeBackend(db.collection('data/users/'+uid))}}catch(e){}}
    paintState();paintOld()}
  /* ---------- GitHub connect / disconnect ---------- */
  function ghUI(){var box=document.getElementById('ghBox');if(!box)return;
    if(window.claude&&window.claude.use){box.hidden=true;return}
    box.hidden=false;var cfg=ghCfg();document.getElementById('ghOff').hidden=!!cfg;document.getElementById('ghOn').hidden=!cfg;
    if(cfg)document.getElementById('ghWho').textContent='Connected to GitHub'+(cfg.login?' as '+cfg.login:'')+'. Your progress is kept in a private gist. Every device connected with the same token shares it when you press Sync now on it.'}
  function ghMsg(x,err){var m=document.getElementById('ghMsg');if(m){m.textContent=x;m.className='msg'+(err?' err':'')}}
  async function ghJoin(t){t=(t||'').trim();if(!t){ghMsg('Paste your token first.',1);return false}
    ghMsg('Connecting…');
    try{var who=await ghConnect(t);await connect();ghMsg('Connected'+(who?' as '+who:'')+'. Press Sync now to combine this device with the others.');return true}
    catch(e){var c=e&&e.code;ghMsg(c==='not_granted'?'GitHub did not accept this token. Check that you copied all of it and that “gist” was ticked.':c==='unavailable'?'Could not reach GitHub. Check your connection and try again.':'Something went wrong ('+(c||e.message)+'). Try again.',1);return false}}
  var ghGo=document.getElementById('ghGo'),ghOut=document.getElementById('ghOut');
  if(ghGo)ghGo.addEventListener('click',async function(){var inp=document.getElementById('ghTok');ghGo.disabled=true;if(await ghJoin(inp.value))inp.value='';ghGo.disabled=false});
  if(ghOut)ghOut.addEventListener('click',function(){ghSet(null).then(function(){location.reload()})});
  if(syNow)syNow.addEventListener('click',function(){syncNow('both')});
  [['sySend','send'],['syGet','get']].forEach(function(p){var b=document.getElementById(p[0]);if(!b)return;var txt=b.textContent;
    b.addEventListener('click',function(){if(b.dataset.armed){delete b.dataset.armed;b.textContent=txt;syncNow(p[1]);return}
      b.dataset.armed='1';b.textContent='Tap again to confirm';setTimeout(function(){if(b.dataset.armed){delete b.dataset.armed;b.textContent=txt}},4000)})});
  /* for the QR code (sync-qr.js): the token of this device, and connecting with a scanned one */
  window.__dpSync={token:function(){var c=ghCfg();return c?c.token:null},join:ghJoin,now:syncNow,pending:pending};
  var mb=document.getElementById('menu');if(mb)mb.addEventListener('click',function(){paintState();paintOld()});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')paintState()});
  setInterval(function(){if(document.visibilityState==='visible')paintState()},20000);
  try{window.localStorage.removeItem('dpsync:meta')}catch(e){}   /* bookkeeping of the automatic sync (before 24 Dec 2026) */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){oldPurge();return connect()});
})();


;

/* Phone language picker: mirrors the tab buttons; tapping an option clicks the real tab. */
(function(){
  var lp=document.getElementById('lp'),back=document.getElementById('lpkBack'),grid=document.getElementById('lpkGrid'),tabs=document.getElementById('tabs');
  if(!lp||!tabs)return;
  function cur(){return tabs.querySelector('.t[aria-pressed="true"]')||tabs.querySelector('.t[aria-selected="true"]:not(.t-today)')||tabs.querySelector('.t')}
  function sync(){var t=cur();if(!t)return;lp.querySelector('.ic').innerHTML=t.querySelector('.ic').innerHTML;lp.querySelector('.lpt').textContent=t.querySelector('.lb').textContent;lp.title=t.title}
  function started(id){var S=window.__dpStore;try{return S.keys('drillpack:'+id+':').some(function(k){return k.indexOf(':__dp_')<0&&!/:dp-note-open$/.test(k)})}catch(e){return false}}
  function drillsOf(t){var id=t.id.slice(2),g=(window.__dpGroups||[]).filter(function(x){return x.id===id})[0];return g?g.ms.map(function(m){return m[0]}):[id]}
  function build(){grid.innerHTML='';var c=cur();[].forEach.call(tabs.querySelectorAll('.t'),function(t){var b=document.createElement('button');b.type='button';
    b.innerHTML='<span class="ic" aria-hidden="true">'+t.querySelector('.ic').innerHTML+'</span><span class="tx"><span class="nm"></span></span>';
    b.querySelector('.nm').textContent=t.querySelector('.lb').textContent;b.title=(t.title||'').replace(/^DRILL\s*/,'');
    if(!t.classList.contains('t-today')){var d=drillsOf(t),n=d.filter(started).length,pr=document.createElement('span');pr.className='lpk-pr';
      pr.setAttribute('role','img');pr.setAttribute('aria-label',n+' of '+d.length+' drills started');pr.innerHTML='<i style="width:'+Math.round(n/d.length*100)+'%"></i>';
      var sm=document.createElement('small');sm.textContent=d.length>1?n+' / '+d.length+' drills started':(n?'started':'not started');
      b.querySelector('.tx').appendChild(pr);b.querySelector('.tx').appendChild(sm)}
    if(t===c)b.setAttribute('aria-current','true');b.addEventListener('click',function(){pick(t)});grid.appendChild(b)})}
  var last=null;
  function open(){build();back.hidden=false;last=document.activeElement;var c=grid.querySelector('[aria-current]')||grid.firstChild;if(c)c.focus();try{history.pushState({lpk:1},'')}catch(e){}}
  function close(fromPop){if(back.hidden)return;back.hidden=true;if(last&&last.focus)last.focus();if(!fromPop){try{if(history.state&&history.state.lpk)history.back()}catch(e){}}}
  /* choosing a drill: close the sheet first (its history step), then switch once that back-step has finished */
  var pending=null;
  function pick(t){var same=t===cur();var hs=null;try{hs=history.state}catch(e){}
    if(hs&&hs.lpk&&!back.hidden){pending=same?null:t;back.hidden=true;try{history.back()}catch(e){if(pending){var x=pending;pending=null;x.click()}}}
    else{close();if(!same)t.click()}}
  lp.addEventListener('click',open);
  back.addEventListener('click',function(e){if(e.target===back)close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden)close()});
  addEventListener('popstate',function(){if(!back.hidden)close(true);if(pending){var x=pending;pending=null;setTimeout(function(){x.click()},0)}});
  addEventListener('drillpack:switch',sync);
  new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed']});
  sync();
})();

;

/* 12. ask the browser to keep saved progress */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist()})}catch(e){}
/* 13. e-ink mode + night mode (e-ink look, inverted) */
(function(){
  var KE='drillpack:shell:eink',KN='drillpack:shell:night',be=document.getElementById('einkBtn'),bn=document.getElementById('nightBtn');
  function rd(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function wr(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function getE(){var v=rd(KE);return v===null?!!window.__EINK_DEFAULT:v==='1'}
  function getN(){return rd(KN)==='1'}
  function send(on){[].forEach.call(document.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'eink',on:on},'*')}catch(e){}})}
  function apply(){var n=getN(),e=getE()&&!n,on=e||n,r=document.documentElement;window.__dpEink=on;
    r.classList.toggle('dp-eink',on);r.classList.toggle('dp-night',n);if(on)r.setAttribute('data-theme','light');
    var mt=document.querySelectorAll('meta[name="theme-color"]');[].forEach.call(mt,function(m){if(!m.dataset.orig)m.dataset.orig=m.content;m.content=n?'#000000':m.dataset.orig});
    if(be){be.setAttribute('aria-pressed',String(e));be.textContent='E-ink mode (Boox): '+(e?'on':'off')}
    if(bn){bn.setAttribute('aria-pressed',String(n));bn.textContent='Night mode (black): '+(n?'on':'off')}
    send(on)}
  apply();window.__dpLookApply=apply;
  if(be)be.addEventListener('click',function(){var on=!(getE()&&!getN());wr(KE,on?'1':'0');if(on)wr(KN,'0');apply()});
  if(bn)bn.addEventListener('click',function(){var on=!getN();wr(KN,on?'1':'0');if(on)wr(KE,'0');apply()});
  new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='IFRAME'&&window.__dpEink)n.addEventListener('load',function(){try{n.contentWindow.postMessage({dp:'eink',on:true},'*')}catch(e){}})})})}).observe(document.getElementById('stage'),{childList:true});
})();
/* 4. Android back button: the steps themselves are in back.js; here only the ⋮ menu */
(function(){
  if(!history.pushState)return;
  addEventListener('popstate',function(){var bk=document.getElementById('bkBack');if(bk&&!bk.hidden)bk.hidden=true});
  /* the ⋮ menu also closes with back */
  var menu=document.getElementById('menu'),bk=document.getElementById('bkBack');
  if(menu&&bk)menu.addEventListener('click',function(){setTimeout(function(){if(!bk.hidden)try{history.pushState(Object.assign({},history.state||{},{dpMenu:1}),'')}catch(e){}},0)});
  var cl=document.getElementById('bkClose');if(cl)cl.addEventListener('click',function(){try{if(history.state&&history.state.dpMenu)history.back()}catch(e){}});
})();

;

/* installable app: offline cache + update notice.
   An installed app is usually resumed from memory rather than reloaded, so it also looks for a new version
   whenever it comes back on screen (at most every 2 minutes) and every 30 minutes while open.
   ⋮ → Check for updates shows the version this device is running. */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){(function(){
  var reg=null,last=0,shown=false,hadCtl=!!navigator.serviceWorker.controller,ver='';
  function toast(){if(shown)return;shown=true;var t=document.createElement('div');t.className='sy-toast';t.innerHTML='A new version is ready. <button type="button">Reload</button>';t.querySelector('button').onclick=function(){location.reload()};document.body.appendChild(t)}
  function askVer(){var c=navigator.serviceWorker.controller;if(c)try{c.postMessage('version')}catch(e){}}
  function paint(msg){var b=document.getElementById('updBtn');if(b)b.textContent=msg||('Check for updates'+(ver?' · '+ver:''))}
  navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.dpVersion){ver=e.data.dpVersion;paint()}if(e.data&&e.data.dpOffline)off(e.data.dpOffline)});
  /* Settings → Updates says whether the whole app is on this device. The service worker downloads what is missing when it is asked ("fill"):
     at the start, when the app comes back on screen or online, and every minute until everything is there */
  var OFF=null,hold=false;
  function fill(){var c=navigator.serviceWorker.controller;if(c&&!hold&&!(OFF&&OFF.n>=OFF.all))try{c.postMessage('fill')}catch(e){}}
  function off(m){if(m)OFF=m;var b=document.getElementById('updBtn'),s=document.getElementById('offSt');if(!b)return;
    if(!s){s=document.createElement('p');s.id='offSt';s.className='bk-stat';b.closest('.row').insertAdjacentElement('afterend',s)}
    var o=OFF,pc=o?Math.floor(o.n*100/o.all):0;
    s.textContent=hold?'The browser deleted the offline files. Free some space on this device, then open the app again to save them.':
      o&&o.n>=o.all?'✓ Every drill is saved on this device and works offline. Pictures and recordings are saved separately, with their own buttons.':
      o&&o.why==='full'?'Not everything could be saved for offline use ('+pc+' %): there is not enough free space on this device.':
      !navigator.onLine?'Offline. '+(o?pc+' % of the app is saved; the':'The')+' rest is downloaded when you are online again.':
      o?'Saving the drills for offline use: '+pc+' %. Keep the app open until it is done.':'Preparing offline use… Keep the app open for a moment.'}
  setInterval(function(){if(!document.hidden&&!(OFF&&OFF.n>=OFF.all)){fill();off()}},60000);
  addEventListener('offline',function(){off()});
  addEventListener('dp-wiped-ok',function(){if(hold){hold=false;fill();off()}});
  function watch(r){r.addEventListener('updatefound',function(){var w=r.installing;if(!w)return;w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)toast();
    if(w.state==='redundant'&&!r.active){reg=null;setTimeout(start,20000)}})})}   /* the very first download failed: once more */
  function check(force){if(!reg)return Promise.resolve();var n=Date.now();if(!force&&n-last<120000)return Promise.resolve();last=n;return reg.update().catch(function(){})}
  /* skipWaiting + clients.claim: the new version takes over at once, so this is the most reliable moment to offer a reload */
  /* no controller any more = no new version: the browser has deleted everything the app saved (the device is low on storage). Start again with the
     small frame of the app; the other 100 MB wait for OK on the notice (keep.js) or the next start, or a full device would download them again and again */
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(!navigator.serviceWorker.controller){hadCtl=false;hold=true;OFF=null;off();if(window.__dpStore&&window.__dpStore.rescue)window.__dpStore.rescue();setTimeout(start,1500);return}
    if(hadCtl)toast();hadCtl=true;askVer();fill()});
  function start(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){reg=r;watch(r);last=Date.now();askVer();fill();off();
    if(r.waiting&&navigator.serviceWorker.controller)toast()}).catch(function(){})}
  addEventListener('load',start);
  document.addEventListener('visibilitychange',function(){if(!document.hidden){check(false);fill()}});
  addEventListener('focus',function(){check(false)});addEventListener('online',function(){check(true);fill();off()});
  setInterval(function(){if(!document.hidden)check(true)},30*60000);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#updBtn');if(!b)return;
    if(!navigator.onLine){paint('Offline · '+(ver||'?'));return}
    paint('Checking…');check(true).then(function(){setTimeout(function(){var r=reg;
      if(r&&(r.installing||r.waiting)){paint('Updating…');return}askVer();paint('Up to date'+(ver?' · '+ver:''));setTimeout(function(){paint()},4000)},1500)})});
})()}
;

/* ======================= sync-qr.js — QR code to connect a second device ======================= */
/* Connecting a second device without typing the token: a connected device shows a QR code (Settings → Sync), the new one scans it with its camera.
   The code holds the GitHub token, so it is drawn only when you ask for it and hidden again after a minute. Nothing goes over the network for this.
   Libraries (loaded only when needed): shell/vendor/qrcode.js (drawing, MIT) and shell/vendor/jsqr.js (reading, Apache 2.0). */
(function(){var D=document,S=window.__dpSync,show=D.getElementById('qrShow'),box=D.getElementById('qrBox'),scan=D.getElementById('qrScan'),PRE='LDSYNC1:';
if(!S||!show||!box||!scan)return;
function lib(src,ok){return new Promise(function(res,rej){if(ok())return res();var s=D.createElement('script');s.src=src;s.onload=function(){res()};s.onerror=function(){rej(new Error('load'))};D.head.appendChild(s)})}
function msg(t,err){var m=D.getElementById('ghMsg');if(m){m.textContent=t;m.className='msg'+(err?' err':'')}}
/* ---------- show ---------- */
var hideT=0;
function hide(){clearTimeout(hideT);box.hidden=true;var c=D.getElementById('qrCv');c.width=c.width;show.textContent='Show the code'}
show.addEventListener('click',function(){if(!box.hidden){hide();return}var t=S.token();if(!t){msg('Connect this device first.',1);return}
  lib('shell/vendor/qrcode.js',function(){return !!window.qrcode}).then(function(){var q=window.qrcode(0,'M');q.addData(PRE+t);q.make();
    var n=q.getModuleCount(),cell=Math.max(3,Math.floor(300/(n+8))),c=D.getElementById('qrCv'),x=c.getContext('2d');c.width=c.height=(n+8)*cell;
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*cell,(r+4)*cell,cell,cell);
    box.hidden=false;show.textContent='Hide the code';clearTimeout(hideT);hideT=setTimeout(hide,60000)},function(){msg('The code could not be drawn. Paste the token on the other device.',1)})});
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden'){if(!box.hidden)hide();stop()}});
var bk=D.getElementById('bkClose');if(bk)bk.addEventListener('click',function(){if(!box.hidden)hide()});
/* ---------- scan ---------- */
var ov=null,stream=null,timer=0;
function stop(){clearInterval(timer);timer=0;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}if(ov){ov.remove();ov=null}}
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)scan.hidden=false;
scan.addEventListener('click',function(){if(ov)return;msg('');
  ov=D.createElement('div');ov.className='qr-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Scan the sync code');
  ov.innerHTML='<video playsinline muted></video><p>Point the camera at the code on your connected device (Settings → Sync → Connect another device).</p><button type="button" class="b">Cancel</button>';
  D.body.appendChild(ov);ov.querySelector('button').onclick=stop;var v=ov.querySelector('video'),note=ov.querySelector('p'),cv=D.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  Promise.all([navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}),lib('shell/vendor/jsqr.js',function(){return !!window.jsQR})]).then(function(a){
    if(!ov){a[0].getTracks().forEach(function(t){t.stop()});return}stream=a[0];v.srcObject=stream;var p=v.play();if(p)p.catch(function(){});
    timer=setInterval(function(){if(!v.videoWidth)return;var w=Math.min(640,v.videoWidth),h=Math.round(v.videoHeight*w/v.videoWidth);cv.width=w;cv.height=h;cx.drawImage(v,0,0,w,h);
      var r=null;try{r=window.jsQR(cx.getImageData(0,0,w,h).data,w,h)}catch(e){}
      if(!r||!r.data)return;if(r.data.indexOf(PRE)!==0){note.textContent='That is a different QR code. Show the one from Settings → Sync on your connected device.';return}
      stop();S.join(r.data.slice(PRE.length))},220)},
    function(e){stop();msg(e&&e.name==='NotAllowedError'?'The camera is blocked for this site. Allow it in the browser, or paste the token instead.':'The camera could not be opened here. Paste the token instead.',1)})});
})();
;

/* ======================= tags.js — tags on every drill (skill, topic, session) for the filter chips ======================= */
/* Tags: what each drill trains, across languages.
   Every drill keeps its one place in the menu (Learn · Words · Listen · Write); tags only filter.
   Skill = what you practise, Topic = the same kind of drill in every language, Session = when it suits you.
   A new drill needs one line in DRILL below (its id from drill-code.js / core.js, then its tags).
   'silent' is not written by hand: every drill without 'audio' gets it. */
(function(){
var TAGS=[
  ['grammar','Grammar','skill'],['usage','Usage','skill'],['words','Words','skill'],
  ['listening','Listening','skill'],['pron','Pronunciation','skill'],['writing','Writing','skill'],['speaking','Speaking','skill'],
  ['connectors','Connectors','topic'],['preps','Prepositions','topic'],['endings','Endings & cases','topic'],
  ['wordorder','Word order','topic'],['particles','Particles','topic'],['verbs','Verbs','topic'],
  ['phrases','Phrases & chunks','topic'],['real','Real speech','topic'],['academic','Academic & analysis','topic'],
  ['quick','⏱ Quick','session'],['silent','🔇 No sound','session'],['audio','🎧 Audio','session'],['typing','⌨ Typing','session']];
var HINT={grammar:'how sentences are built',usage:'what people actually say: phrases, connectors, register',words:'vocabulary and characters',
  listening:'recordings and audiobooks',pron:'tones, sounds and homophones',writing:'texts you write yourself',speaking:'you tell it aloud',
  real:'sentences from your own recordings',quick:'rounds of about 10 tasks, a few minutes',silent:'works without sound (bus, library)',
  audio:'needs sound or headphones',typing:'you type answers: best with a keyboard'};
var DRILL={
  /* 中文 */
  zhpat:'grammar wordorder quick typing', zhkou:'usage phrases particles quick', zhreal:'grammar listening real quick typing',
  zhpart:'grammar usage particles quick', zhconn:'usage connectors quick typing', zhprep:'grammar preps quick',
  zhhom:'words pron quick', zhrad:'words writing quick', zhzi:'words writing quick typing', zhmw:'words grammar quick typing', hsk:'words grammar usage quick', zhv:'words quick', zhkarten:'words quick',
  zhl:'listening audio', zhl2:'listening audio', zhmy:'listening audio', zhpod:'listening audio', zhfog:'listening audio', zhalien:'listening audio',
  zhtone:'pron listening audio quick', zhsent:'listening grammar wordorder real audio quick', zhan:'writing usage academic phrases typing', zhwr:'writing typing', zhret:'speaking writing audio',
  /* Русский */
  ru:'grammar endings quick typing', rudeprep:'grammar preps quick', ruconn:'usage connectors quick typing', rusatz:'grammar wordorder listening real audio quick', ruth:'grammar academic quick typing', ruff:'grammar typing quick', rubg:'words usage quick typing', deff:'grammar typing quick', zhff:'grammar typing quick', motion:'grammar verbs preps quick typing',
  ruend:'grammar listening endings preps real typing', rureal:'grammar listening real quick typing', rul:'listening audio',
  ruan:'writing usage academic phrases typing', ruwr:'writing typing',
  /* Deutsch */
  de:'grammar endings quick typing', satz:'grammar wordorder quick', deirr:'grammar words verbs quick', derek:'grammar usage verbs preps quick',
  deconn:'usage connectors quick typing', denat:'usage particles phrases writing quick', frnat:'usage phrases writing quick', ennat:'usage phrases writing quick', deend:'grammar listening endings preps real typing', dereal:'grammar listening real quick typing',
  dekarten:'words quick', debild:'words quick', rubild:'words quick', dehoer:'listening audio', desatz:'listening grammar wordorder real audio quick',
  deakad:'writing usage academic phrases typing', dean:'writing usage academic phrases typing', dewr:'writing typing',
  /* Français · English */
  fr:'grammar quick typing', frconn:'usage connectors quick typing', frakad:'writing usage academic phrases typing', fran:'writing usage academic phrases typing',
  en:'grammar quick typing', enconn:'usage connectors quick typing',
  /* word formation, one per language */
  'wf-ru':'words quick typing', 'wf-de':'words quick typing', 'wf-fr':'words quick typing', 'wf-en':'words quick typing', 'wf-by':'words quick typing',
  /* on their own */
  by:'grammar endings quick typing', cu:'grammar words endings quick typing', bridge:'usage words phrases quick',
  deredem:'usage words phrases academic quick', enpv:'usage words phrases verbs quick', encol:'usage words phrases quick'};
var OF={};Object.keys(DRILL).forEach(function(f){var t=DRILL[f].split(/\s+/);if(t.indexOf('audio')<0)t.push('silent');OF[f]=t});
var LAB={},KIND={};TAGS.forEach(function(t){LAB[t[0]]=t[1];KIND[t[0]]=t[2]});
function base(f){return String(f||'').replace(/^case-/,'')}
function of(f){f=base(f);return OF[f]||(f==='derupre'?OF.derek:[])}
var SK='drillpack:shell:tagf';
function lg(){try{return JSON.parse(localStorage.getItem(SK)||'[]')||[]}catch(e){return []}}
function sel(){return lg().filter(function(t){return LAB[t]})}
function set(a){a=(a||[]).filter(function(t){return LAB[t]});try{localStorage.setItem(SK,JSON.stringify(a))}catch(e){}
  try{dispatchEvent(new CustomEvent('drillpack:tags',{detail:a}))}catch(e){}}
function toggle(t){var a=sel(),i=a.indexOf(t);if(i>=0)a.splice(i,1);else{
    if(t==='silent'){a=a.filter(function(x){return x!=='audio'})}else if(t==='audio'){a=a.filter(function(x){return x!=='silent'})}
    a.push(t)}set(a)}
function match(f,a){a=a||sel();if(!a.length)return true;var T=of(f);return a.every(function(t){return T.indexOf(t)>=0})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* the chip panel, the same in the side menu and the phone directory */
function chips(a,n){a=a||sel();var h='<div class="tg-chips" role="group" aria-label="Filter drills by tag">';
  [['skill','Skill'],['topic','Topic'],['session','Session']].forEach(function(k){
    h+='<div class="tg-row"><span class="tg-k">'+k[1]+'</span>'+TAGS.filter(function(t){return t[2]===k[0]}).map(function(t){
      return '<button type="button" class="tg-c" data-tag="'+t[0]+'" aria-pressed="'+(a.indexOf(t[0])>=0)+'"'+(HINT[t[0]]?' title="'+esc(HINT[t[0]])+'"':'')+'>'+esc(t[1])+'</button>'}).join('')+'</div>'});
  if(a.length)h+='<div class="tg-row tg-foot"><span class="tg-n">'+(n==null?'':n===0?'No drill has all of these':(n+' drill'+(n===1?'':'s')))+'</span><button type="button" class="tg-clear" data-tagclear="1">Clear</button></div>';
  return h+'</div>'}
function summary(a){a=a||sel();return a.map(function(t){return LAB[t]}).join(' + ')}
window.__dpTags={TAGS:TAGS,HINT:HINT,LAB:LAB,KIND:KIND,DRILL:OF,of:of,sel:sel,set:set,toggle:toggle,match:match,chips:chips,summary:summary,label:function(t){return LAB[t]||t}};
})();
;

/* ======================= desk.js — computer: Ctrl+K palette, keys, text size ======================= */
(function(){
  var bar=document.querySelector('header.bar'),menu=document.getElementById('menu');if(!bar||!menu)return;
  var LS=window.localStorage;function lg(k){try{return LS.getItem(k)}catch(e){return null}}function ls(k,v){try{LS.setItem(k,v)}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  /* ---------- frames & tabs ---------- */
  function tabs(){return [].slice.call(document.querySelectorAll('#tabs [role=tab]')).filter(function(b){return b.id&&b.id.indexOf('t-')===0})}
  /* the languages, in the order of the menu (Alt+1 … Alt+9) */
  function langTabs(){return [].slice.call(document.querySelectorAll('#tabs .t')).filter(function(b){return !b.hidden&&!b.classList.contains('tm')&&!/^t-(today|bridge)$/.test(b.id)})}
  function tabId(b){return b.id.slice(2)}
  function tabName(b){var txt=[].slice.call(b.childNodes).filter(function(n){return n.nodeType===3}).map(function(n){return n.data}).join('').trim();
    if(!txt){var t=b.cloneNode(true);[].forEach.call(t.querySelectorAll('small,[aria-hidden],.ic,.flag,.badge,b,i,svg'),function(x){x.remove()});txt=(t.textContent||'').trim()}return txt||b.title||tabId(b)}
  function frameOf(id){return document.querySelector('#stage iframe[data-id="'+id+'"]')}
  function curFrame(){var f=[].slice.call(document.querySelectorAll('#stage iframe')).filter(function(x){return !x.hidden})[0];return f||null}
  function curWin(){var f=curFrame();if(!f)return null;try{var w=f.contentWindow;var inner=w.document.querySelector('#dpHost iframe:not([hidden])');return inner&&w.document.body.classList.contains('dp-alt')?inner.contentWindow:w}catch(e){return null}}
  function openTab(id){var b=document.getElementById('t-'+id);if(b)b.click()}
  function whenReady(id,test,fn){openTab(id);var n=0;(function poll(){var f=frameOf(id),w=null;try{w=f&&f.contentWindow}catch(e){}
    var ok=false;try{ok=!!(w&&w.document.readyState==='complete'&&(!test||test(w)))}catch(e){}
    if(ok){setTimeout(function(){fn(w)},60);return}if(++n<120)setTimeout(poll,100)})()}
  function ev(w,n){try{return typeof w.__dpG==='function'?w.__dpG(n):null}catch(e){return null}}
  /* ---------- text size ---------- */
  var Z=[0.8,0.9,1,1.1,1.2,1.35,1.5];
  function setZoom(d){var cur=parseFloat(lg('drillpack:shell:zoom'))||1,i=Z.indexOf(cur);if(i<0)i=2;i=Math.max(0,Math.min(Z.length-1,i+d));if(d===0)i=2;ls('drillpack:shell:zoom',String(Z[i]));
    [].forEach.call(document.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'zoom'},'*');[].forEach.call(f.contentWindow.document.querySelectorAll('iframe'),function(g){try{g.contentWindow.postMessage({dp:'zoom'},'*')}catch(x){}})}catch(x){}});
    toast('Text size '+Math.round(Z[i]*100)+' %')}
  var tt;function toast(t){var el=document.getElementById('dpToast');if(!el){el=document.createElement('div');el.id='dpToast';el.setAttribute('role','status');el.style.cssText='position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483200;background:rgba(28,36,33,.9);color:#fff;border-radius:999px;padding:8px 16px;font:600 14px system-ui,sans-serif;pointer-events:none;transition:opacity .2s';document.body.appendChild(el)}
    el.textContent=t;el.style.opacity='1';clearTimeout(tt);tt=setTimeout(function(){el.style.opacity='0'},900)}
  
  window.__dpKeys=function(){var w=curWin();if(w)try{w.postMessage({dp:'sheet'},'*')}catch(e){}};
  /* ---------- palette (Ctrl+K) ---------- */
  var LESS=[[1,12],[13,23],[24,35],[36,45],[46,53],[54,63],[64,71],[72,82],[83,91],[92,101],[102,109],[110,119],[120,128],[129,136]];
  var pal=null;
  function entries(){var E=[];var T=tabs();
    var TG=window.__dpTags;
    function tagK(id){if(!TG)return '';var t=TG.of(id);return t.length?' '+t.map(function(x){return '#'+x+' #'+norm0(TG.label(x))}).join(' '):''}
    langTabs().forEach(function(b,i){E.push({l:tabName(b),s:'Language'+(i<9?' · Alt+'+(i+1):''),k:b.title||'',run:function(){b.click()}})});
    T.forEach(function(b,i){var id=tabId(b),nm=window.__dpNameOf?window.__dpNameOf(id):tabName(b),LO=window.__dpLangOf?window.__dpLangOf(id):null,lnm=LO&&LO.id!==id?LO.label:'';E.push({l:nm,s:'Drill'+(lnm?' · '+lnm:''),k:id+tagK(id)+(lnm?' '+lnm:''),tg:TG?TG.of(id):[],ln:lnm,run:function(){openTab(id)}});
      E.push({l:nm+' · redo my mistakes',s:'Mistakes',k:id+' mistakes fehler review',run:function(){whenReady(id,function(w){return w.__mgate},function(w){try{w.__mgate.start()}catch(e){}})}});
      var f=frameOf(id),w=null;try{w=f&&f.contentWindow}catch(e){}
      if(w&&w.document&&w.document.readyState==='complete'){
        var tl=[].slice.call(w.document.querySelectorAll('[role=tablist]'))[0];
        if(tl)[].slice.call(tl.querySelectorAll('[role=tab]')).forEach(function(t){var tx=(t.textContent||'').replace(/\s+/g,' ').trim();if(!tx)return;
          E.push({l:nm+' · '+tx,s:'Tab',k:id+' '+tx,run:function(){openTab(id);setTimeout(function(){t.click()},80)}})});
        if(id==='hsk'){var secs=ev(w,'SECS');if(secs)secs.forEach(function(sx){E.push({l:'HSK builder · '+sx,s:'Grammar section',k:'hsk 造句 builder '+sx,run:function(){openTab('hsk');setTimeout(function(){try{var tb=w.document.querySelector('#tabs [role=tab]');if(tb)tb.click();setTimeout(function(){var c=[].slice.call(w.document.querySelectorAll('#panel .chips.sec .chip')).filter(function(x){return x.textContent.trim().indexOf(sx)===0})[0];if(c)c.click()},120)}catch(e){}},80)}})})}
        if(id==='zhl'){var P=ev(w,'PARTS');if(P)P.forEach(function(p){E.push({l:'听力 part '+p[0]+' · '+(p[2]||p[1]||''),s:'Listening part',k:'zhl listening part '+p[0]+' '+(+p[0])+' '+(p[1]||'')+' '+(p[2]||''),run:function(){goPart(p[0])}})});
          E.push({l:'听力 · my mistakes',s:'Listening',k:'zhl listening mistakes 错题',run:function(){whenReady('zhl',function(w){return typeof w.showMiss==='function'},function(w){try{w.showMiss()}catch(e){}})}})}
      }});
    /* (added) sections and parts remembered from every drill, so they can be found before the drill is open */
    var seen={};E.forEach(function(x){seen[x.l]=1});
    T.forEach(function(b){var id=tabId(b),ix=null;try{ix=JSON.parse(lg('drillpack:shell:idx:'+id)||'null')}catch(e){}if(!ix)return;
      var nm=window.__dpNameOf?window.__dpNameOf(id):tabName(b),L=window.__dpLangOf?window.__dpLangOf(id):null,ln=L&&L.ms&&L.ms.length>1?' ('+L.label+')':'';
      var f=frameOf(id),live=false;try{live=!!(f&&f.contentWindow.document.readyState==='complete')}catch(e){}
      if(!live)(ix.t||[]).forEach(function(t){var l=nm+' · '+t;if(seen[l])return;seen[l]=1;E.push({l:l,s:'Section'+ln,k:id+' '+tabName(b)+' '+t,run:function(){openSec(id,t)}})});
      if(!(id==='zhl'&&live))(ix.p||[]).forEach(function(p){E.push({l:nm+' · '+p[1],s:(p[2]?p[2]+' · ':'')+'Part'+ln,k:id+' '+tabName(b)+' part '+p[0]+' '+(+p[0]||'')+' '+p[1]+' '+(p[2]||''),run:function(){openPart(id,p[0],p[2])}})})});
    var PN=window.__dpPins?window.__dpPins():[];PN.forEach(function(id){var nm=window.__dpNameOf?window.__dpNameOf(id):id;E.unshift({l:'★ '+nm,s:'Pinned',k:id+' pinned pin '+nm,run:function(){openTab(id)}})});
    var cf=curFrame();if(cf&&window.__dpTogglePin){var cid=String(cf.dataset.id).replace(/^case-/,''),pinned=PN.indexOf(cid)>=0,cnm=window.__dpNameOf?window.__dpNameOf(cid):cid;
      E.push({l:(pinned?'Unpin ':'Pin ')+cnm,s:'Tool',k:'pin unpin favourite favorite star '+cnm,run:function(){window.__dpTogglePin(cid)}})}
    if(T.some(function(b){return tabId(b)==='zhl'})){
      LESS.forEach(function(r,i){E.push({l:'听力 Lesson '+(i+1)+' · parts '+String(r[0]).padStart(3,'0')+'–'+String(r[1]).padStart(3,'0'),s:'Listening lesson',k:'zhl listening lesson '+(i+1),run:function(){goPart(String(r[0]).padStart(3,'0'))}})});
      [['part','This part'],['due','Today’s review'],['lesson','Lesson mix'],['pat','By pattern']].forEach(function(m){E.push({l:'听力 builder · '+m[1],s:'Listening builder',k:'zhl builder 造句 '+m[1]+' '+m[0],run:function(){zhlBuild(m[0])}})});
      var FEAT={ba:'把 sentences',bei:'被 passive',shide:'是…的',le:'了',guo:'过 (experience)',zhe:'着',de2:'得 complements',bi:'比 comparisons',yiyang:'跟…一样',yueyue:'越…越',yinwei:'因为… 所以',suiran:'虽然… 但是',ruguo:'如果 / 要是',yijiu:'一…就',lian:'连…都 / 也',chule:'除了…',budan:'不但 / 不光… 而且',youyou:'又…又 / 既…又',jiran:'既然…就',zhiyao:'只要 / 只有',buguan:'不管 / 无论 / 即使',jiucai:'就 and 才',zaiyou:'再 and 又',neg:'不 / 没',q:'Questions',cong:'从…到 / 离',prep:'给 / 对 / 跟 / 向',mw:'Measure words',time:'Time words',modal:'会 / 能 / 要 / 想',de1:'的 descriptions'};
      Object.keys(FEAT).forEach(function(f){E.push({l:'听力 builder · pattern '+FEAT[f],s:'Grammar point',k:'zhl builder pattern grammar '+FEAT[f]+' '+f,run:function(){zhlBuild('pat',f)}})})}
    /* tags: #grammar, #connectors, #quick … list the drills; the 🏷 entry filters the menu */
    if(TG)TG.TAGS.forEach(function(t){E.push({l:'🏷 '+t[1]+' — filter the menu',s:'Tag · '+({skill:'skill',topic:'topic',session:'session'})[t[2]],k:'#'+t[0]+' #'+norm0(t[1])+' tag filter '+(TG.HINT[t[0]]||''),tagOf:t[0],run:function(){TG.set([t[0]]);showMenu()}})});
    E.push({l:'Today',s:'Tool · Alt+0',k:'today home due review streak continue',run:function(){if(window.__dpToday)window.__dpToday()}});
    E.push({l:'Progress',s:'Tool',k:'progress statistics stats streak minutes calendar city towers skyline',run:function(){window.__dpExt('prog')}},{l:'Find a word',s:'Tool',k:'find a word search dictionary recordings',run:function(){window.__dpExt('find')}},{l:'Sound on / off',s:'Tool · Alt+M',k:'sound mute silent audio volume',run:function(){if(window.__dpSoundToggle)window.__dpSoundToggle()}});
    E.push({l:'Overview of all languages',s:'Tool',k:'overview dashboard progress',run:dash});
    E.push({l:'Keyboard shortcuts',s:'Tool · ?',k:'keyboard shortcuts help keys',run:function(){var w=curWin();if(w)w.postMessage({dp:'sheet'},'*')}});
    E.push({l:'Bigger text',s:'Tool',k:'text size zoom bigger larger',run:function(){setZoom(1)}},{l:'Smaller text',s:'Tool',k:'text size zoom smaller',run:function(){setZoom(-1)}},{l:'Normal text size',s:'Tool',k:'text size zoom reset normal',run:function(){setZoom(0)}});
    return E}
  function norm0(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,'').replace(/\s+/g,'-').replace(/^-+|-+$/g,'')}
  function showMenu(){var sm=matchMedia('(max-width:640px)').matches;try{localStorage.setItem('drillpack:shell:tagopen','1')}catch(e){}
    if(sm){var lp=document.getElementById('lp');if(lp)lp.click();return}
    if(document.body.classList.contains('v3s-off')){var o=document.querySelector('.v3open');if(o)o.click()}
    if(window.__dpSidePaint)window.__dpSidePaint()}
  function openSec(id,t){whenReady(id,function(w){return w.document.querySelector('[role=tab]')},function(w){var tb=[].slice.call(w.document.querySelectorAll('[role=tab]')).filter(function(x){var c=x.cloneNode(true);[].forEach.call(c.querySelectorAll('small,.n,sup,b'),function(y){y.remove()});var tx=(c.querySelector('.te')||c).textContent.replace(/\s+/g,' ').trim();return tx===t||tx.indexOf(t)>=0})[0];if(tb)tb.click()})}
  function openPart(id,pid,grp){whenReady(id,function(w){var p=w.document.getElementById('psel');return p&&p.options.length>1},function(w){var p=w.document.getElementById('psel');
    if(w.document.getElementById('allparts')||/^#p\d/.test(w.location.hash||'')){w.location.hash='#p'+pid;return}
    var go=function(){p=w.document.getElementById('psel');p.value=pid;p.dispatchEvent(new Event('change',{bubbles:true}))};
    if(!p.querySelector('option[value="'+pid+'"]')&&grp){var x=w.document.querySelector('[data-ex="'+String(grp).replace(/"/g,'\"')+'"]');if(x){x.click();setTimeout(go,250);return}}
    p.value=pid;p.dispatchEvent(new Event('change',{bubbles:true}));p.dispatchEvent(new Event('input',{bubbles:true}))})}
  function goPart(pid){whenReady('zhl',function(w){return w.document.getElementById('jump')},function(w){w.location.hash='#p'+pid})}
  function zhlBuild(mode,pat){whenReady('zhl',function(w){return w.document.getElementById('jump')},function(w){var t=w.document.querySelector('.ztab[data-tab="build"]');if(t)t.click();setTimeout(function(){var b=w.document.querySelector('[data-mode="'+mode+'"]');if(b)b.click();
    if(pat){var n=0;(function f(){var c=w.document.querySelector('.patb[data-pat="'+pat+'"]');if(c){c.click();setTimeout(function(){var h=w.document.getElementById('build');if(h)h.scrollIntoView({block:'start'})},60);return}if(++n<60)setTimeout(f,100)})()}
    else setTimeout(function(){var h=w.document.getElementById('build');if(h)h.scrollIntoView({block:'start'})},200)},150)})}
  function openPal(){if(pal){closePal();return}closeDash();var E=entries(),sel=0,shown=[];
    var d=document.createElement('div');d.className='dpo-back';d.innerHTML='<div class="dpo" role="dialog" aria-modal="true" aria-label="Jump to"><input type="text" placeholder="Jump to… a drill, section, part (091), any word — or #tag (#grammar, #connectors, #quick)" aria-label="Jump to" autocomplete="off" spellcheck="false"><ul role="listbox"></ul><div class="foot"><kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>Enter</kbd> go · <kbd>Esc</kbd> close</div></div>';
    document.body.appendChild(d);pal=d;var inp=d.querySelector('input'),ul=d.querySelector('ul');
    function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
    function tagTok(t){var TG=window.__dpTags,w=t.slice(1);if(!TG||!w)return null;var hit=TG.TAGS.filter(function(x){return x[0].indexOf(w)===0||norm0(x[1]).indexOf(w)===0});return hit.length?hit.map(function(x){return x[0]}):[]}
    function draw(){var q=norm(inp.value.trim()),toks=q.split(/\s+/).filter(Boolean);shown=[];
      if(toks.some(function(t){return t.charAt(0)==='#'})){var tt=toks.filter(function(t){return t.charAt(0)==='#'}),rest=toks.filter(function(t){return t.charAt(0)!=='#'}),want=tt.map(tagTok);
        if(tt.length===1&&tt[0]==='#')shown=E.filter(function(x){return x.tagOf});
        else{shown=E.filter(function(x){return x.tagOf&&want.length===1&&want[0]&&want[0].indexOf(x.tagOf)>=0&&!rest.length});
          shown=shown.concat(E.filter(function(x){if(!x.tg||!x.tg.length||x.s.indexOf('Drill')!==0)return false;if(!want.every(function(w){return w&&w.some(function(t){return x.tg.indexOf(t)>=0})}))return false;var hay=norm(x.l+' '+(x.k||''));return rest.every(function(t){return hay.indexOf(t)>=0})}).map(function(x){var TG=window.__dpTags;return {l:x.l+(x.ln?' · '+x.ln:''),s:x.tg.filter(function(t){return TG.KIND[t]!=='session'||t==='quick'}).map(TG.label).join(', '),run:x.run}}))}
        shown=shown.slice(0,60);if(sel>=shown.length)sel=0;
        ul.innerHTML=shown.length?shown.map(function(x,i){return '<li role="option" data-i="'+i+'" aria-selected="'+(i===sel)+'"><span>'+esc(x.l)+'</span><small>'+esc(x.s||'')+'</small></li>'}).join(''):'<li class="empty">No tag starts with that. Type # alone to see every tag.</li>';
        var a0=ul.querySelector('[aria-selected="true"]');if(a0)a0.scrollIntoView({block:'nearest'});return}
      var m=q.match(/^(?:part\s*|p)?(\d{1,3})$/);if(m&&+m[1]>=1&&+m[1]<=136){var pid=String(+m[1]).padStart(3,'0');shown.push({l:'听力 part '+pid,s:'Listening part',run:function(){goPart(pid)}})}
      E.forEach(function(x){var hay=norm(x.l+' '+(x.k||'')+' '+(x.s||''));if(toks.every(function(t){return hay.indexOf(t)>=0}))shown.push(x)});
      if(!q)shown=shown.filter(function(x){return x.s&&(/^(Language|Drill)/.test(x.s)||x.s==='Tool'||x.s==='Mistakes'||x.s==='Pinned')});
      shown=shown.slice(0,60);var raw=inp.value.trim();if(raw&&!/^\d+$/.test(raw)&&raw.charAt(0)!=='#')shown.push({l:'🔎 Find “'+raw+'” in your words and recordings',s:'Word search',run:function(){window.__dpFindQ=raw;window.__dpExt('find')}});
      if(sel>=shown.length)sel=0;
      ul.innerHTML=shown.length?shown.map(function(x,i){return '<li role="option" data-i="'+i+'" aria-selected="'+(i===sel)+'"><span>'+esc(x.l)+'</span><small>'+esc(x.s||'')+'</small></li>'}).join(''):'<li class="empty">Nothing found. Try a language, “mistakes”, a part number or a grammar word.</li>';
      var a=ul.querySelector('[aria-selected="true"]');if(a)a.scrollIntoView({block:'nearest'})}
    function go(i){var x=shown[i];closePal();if(x&&x.run)setTimeout(x.run,10)}
    inp.addEventListener('input',function(){sel=0;draw()});
    inp.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(shown.length-1,sel+1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'){e.preventDefault();go(sel)}else if(e.key==='Escape'){e.preventDefault();closePal()}});
    ul.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)go(+li.dataset.i)});
    d.addEventListener('mousedown',function(e){if(e.target===d)closePal()});
    draw();setTimeout(function(){inp.focus()},10)}
  function closePal(){if(pal){pal.remove();pal=null;var f=curFrame();try{if(f)f.contentWindow.focus()}catch(e){}}}
  /* ---------- overview ---------- */
  var dsh=null;
  function rel(t){if(!t)return 'not yet';var m=Math.round((Date.now()-t)/60000);if(m<2)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';var d=Math.round(h/24);return d===1?'yesterday':d+' days ago'}
  function sumOf(fid){if(window.__dpSumOf)return window.__dpSumOf(fid);var o=null;try{o=JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){}
    var f=frameOf(fid);if(f){try{var w=f.contentWindow;if(w.__mgate){o=o||{};o.m=w.__mgate.count()}if(typeof w.__dpDue==='function'){o=o||{};o.d=w.__dpDue()}}catch(e){}}return o}
  function streak(){var days=[];try{days=JSON.parse(lg('drillpack:shell:days')||'[]')}catch(e){}var set={};days.forEach(function(d){set[d]=1});
    var n=0,d=new Date();function k(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
    if(!set[k(d)])d.setDate(d.getDate()-1);while(set[k(d)]){n++;d.setDate(d.getDate()-1)}return {n:n,total:days.length,today:!!set[k(new Date())]}}
  var SUBN={case:'Prepositions + case'};
  function dash(){if(window.__dpToday)window.__dpToday()}   /* the old overview is now Today */
  function closeDash(){if(dsh){dsh.remove();dsh=null}}
  /* ---------- keys in the bundle window and from the drills ---------- */
  function altTab(n){var b=langTabs()[n-1];if(b){b.click();toast(tabName(b))}}
  addEventListener('keydown',function(e){if(e.isComposing)return;
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();openPal();return}
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^Digit[1-9]$/.test(e.code||'')){e.preventDefault();altTab(+e.code.slice(5));return}
    if(e.key==='Escape'){if(pal){e.preventDefault();closePal()}else if(dsh){e.preventDefault();closeDash()}}});
  function subTab(d){if(window.__dpStepDrill){var nm=window.__dpStepDrill(d);if(nm){toast(nm);setTimeout(function(){var f=curFrame();try{if(f)f.contentWindow.focus()}catch(x){}},120)}return}var B=[].slice.call(document.querySelectorAll('#grpbar button[data-m]')).filter(function(x){return x.offsetWidth>0});if(B.length<2)return;
    var i=B.findIndex(function(x){return x.getAttribute('aria-pressed')==='true'});var n=B[(Math.max(0,i)+d+B.length)%B.length];n.click();toast((n.textContent||'').trim());
    setTimeout(function(){var f=curFrame();try{if(f)f.contentWindow.focus()}catch(x){}},120)}
  addEventListener('message',function(e){var m=e.data;if(!m||!m.dp)return;if(m.dp==='palette')openPal();else if(m.dp==='alttab')altTab(m.n);else if(m.dp==='dash')dash();else if(m.dp==='subtab')subTab(m.d)});
  /* keys pressed while the bundle's own bar has focus go to the open drill */
  addEventListener('keydown',function(e){if(e.defaultPrevented||e.isComposing||pal||dsh)return;
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.code==='BracketLeft'||e.code==='BracketRight')){e.preventDefault();subTab(e.code==='BracketRight'?1:-1);return}
    var a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.tagName==='IFRAME'||a.isContentEditable))return;
    if(/^(Tab|Shift|Alt|Control|Meta|CapsLock)$/.test(e.key))return;
    var onCtl=a&&a!==document.body&&a.closest&&a.closest('button,a,[role=tab],summary,[role=dialog]');if(onCtl&&/^(Enter| |ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End|Escape)$/.test(e.key))return;
    var f=curFrame(),w=curWin();if(!f||!w)return;var r=false;try{if(w.__dpKey)r=w.__dpKey({key:e.key,code:e.code,shiftKey:e.shiftKey,altKey:e.altKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey})}catch(x){}
    if(r)e.preventDefault();try{f.contentWindow.focus()}catch(x){}});
})();
;

/* ======================= mobile.js — phone: bars ======================= */
(function(){
  var MQ=matchMedia('(pointer:coarse) and (max-width:640px)'),body=document.body;
  /* bars: hide/show on the drills' request */
  function set(h){/* the bars stay put while scrolling (Dec 2026): hiding them on scroll felt like a bug; focus mode (˅) still gives the full screen */h=false;body.classList.toggle('dp-hc',!!h)}
  addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='chrome')set(m.hide)});
  addEventListener('drillpack:switch',function(){set(false);setTimeout(fit,30)});
  MQ.addEventListener&&MQ.addEventListener('change',function(){if(!MQ.matches)set(false)});
  /* section switcher: fade the side that has more, keep the chosen one in view */
  function fit(){var s=document.querySelector('#grpbar .seg2');if(!s||!MQ.matches)return;
    var m=s.scrollWidth-s.clientWidth;s.classList.toggle('dp-more-r',m>4&&s.scrollLeft<m-4);s.classList.toggle('dp-more-l',m>4&&s.scrollLeft>4);
    if(!s.dataset.dpS){s.dataset.dpS='1';s.addEventListener('scroll',function(){var m=s.scrollWidth-s.clientWidth;s.classList.toggle('dp-more-r',m>4&&s.scrollLeft<m-4);s.classList.toggle('dp-more-l',m>4&&s.scrollLeft>4)},{passive:true})}
    var a=s.querySelector('[aria-pressed="true"]');if(a){var sr=s.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.left<sr.left+8||ar.right>sr.right-8)s.scrollLeft+=ar.left-sr.left-(sr.width-ar.width)/2}}
  var g=document.getElementById('grpbar');if(g)new MutationObserver(function(){setTimeout(fit,0)}).observe(g,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',function(){setTimeout(fit,160)});setTimeout(fit,300);
})();
;

/* ======================= today.js — navigation bar, Today, sessions, mistakes, pins, Listen library ======================= */
(function(){
var D=document,stage=D.getElementById('stage'),bar=D.querySelector('header.bar'),tabs=D.getElementById('tabs'),rv=D.getElementById('rv');
if(!stage||!bar||!tabs)return;
var PHONE=matchMedia('(max-width:640px)');
function T(id){return D.getElementById('t-'+id)}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function curFrame(){return stage.querySelector('iframe:not([hidden])')}
function frameOf(id){return stage.querySelector('iframe[data-id="'+id+'"]')}

/* ---------- names: one name per drill, the same in the strip, the header and Today ---------- */
var GROUPS=window.__dpGroups||[];
function lb(b){var l=b&&b.querySelector('.lb');return l?l.textContent:(b?b.textContent.trim():'')}
function baseOf(fid){return String(fid).replace(/^case-/,'')}
function langOf(fid){var b=baseOf(fid);
  for(var i=0;i<GROUPS.length;i++){var g=GROUPS[i];if(g.ms.some(function(m){return m[0]===b}))return {id:g.id,label:g.label,btn:g.btn,ms:g.ms}}
  var t=T(b);return t?{id:b,label:lb(t),btn:t,ms:[[b,lb(t),lb(t)]]}:null}
var SUBN={'case':'Prepositions + case'};
var CATN=['Grammar & usage','Words','Listening','Writing'];window.__dpCATN=CATN;
function nameOf(fid){var b=baseOf(fid),L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0],n=m?m[1]:fid;
  if(L&&L.ms.length<2)n=L.label;var k=String(fid).split('-')[0];if(SUBN[k]&&k!==fid)n+=' · '+SUBN[k];return n}
function iconOf(fid){var t=T(baseOf(fid)),ic=t&&t.querySelector('.ic');return ic?ic.innerHTML:''}

/* ---------- which tab row inside each drill is its list of sections ---------- */
function liftList(doc){var t=doc.querySelector('[role=tablist][data-dp-lifted]');if(t)return t;
  t=doc.querySelector('[role=tablist]:not(.dps-tabs *):not(.dpg *)');if(t)t.setAttribute('data-dp-lifted','');return t}
function secLabel(b){var te=b.querySelector('.te');if(te)return {l:te.textContent.trim()};
  var c=b.cloneNode(true);[].forEach.call(c.querySelectorAll('small,.n,sup'),function(x){x.remove()});
  var s=c.textContent.replace(/\s+/g,' ').trim().replace(/^[^\p{L}\p{N}]+/u,'');
  var m=s.match(/^(.*?)\s+(\d+)$/);if(!m)return {l:s};var l=m[1].replace(/[\s·:]+$/,'');return {l:l,n:m[2]==='0'?'':m[2],bad:/mistake|fehler|ошибк|错/i.test(l)}}
var curTabs=[];
function sections(f){curTabs=[];var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return [];
  var tl=liftList(doc);if(!tl)return [];var out=[];
  [].forEach.call(tl.querySelectorAll('[role=tab]'),function(b){if(b.hidden||b.style.display==='none')return;var s=secLabel(b);if(!s.l)return;
    s.on=b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-current')==='page';curTabs.push(b);out.push(s)});
  return out}

/* ---------- level 2 strip ---------- */
var wrap=D.createElement('div');wrap.id='nav2';wrap.className='nav2';wrap.setAttribute('role','navigation');wrap.setAttribute('aria-label','Drills and sections');
wrap.innerHTML='<div class="n2s"></div>';var sc=wrap.firstChild,lastHtml=null,todayOn=false;
function place(){if(PHONE.matches){if(wrap.parentNode!==bar)bar.insertBefore(wrap,rv||D.getElementById('menu'))}
  else if(wrap.parentNode!==bar.parentNode||wrap.previousElementSibling!==bar)bar.parentNode.insertBefore(wrap,bar.nextSibling)}
function fade(){var m=sc.scrollWidth-sc.clientWidth;sc.classList.toggle('dp-more-r',m>4&&sc.scrollLeft<m-4);sc.classList.toggle('dp-more-l',m>4&&sc.scrollLeft>4)}
function reveal(){if(!PHONE.matches)return;var a=sc.querySelector('.n2x[aria-pressed="true"]')||sc.querySelector('.n2d[aria-current="page"]');if(!a)return;
  var sr=sc.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.left<sr.left+8||ar.right>sr.right-8)sc.scrollLeft+=ar.left-sr.left-(sr.width-ar.width)/2;fade()}
sc.addEventListener('scroll',fade,{passive:true});
/* phone: the sections of the open drill as a row of chips above the bar (Dec 2026) — what swiping the bar does, in plain sight */
var chips=D.createElement('div');chips.className='v7secs';chips.hidden=true;chips.setAttribute('role','group');chips.setAttribute('aria-label','Sections of this drill');bar.insertBefore(chips,bar.firstChild);
var lastChips='';
function chipsPaint(secs){var on=!!(secs&&secs.length>1);D.body.classList.toggle('v7c',on);if(!on){chips.hidden=true;lastChips='';return}
  var h=secs.map(function(s,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(s.on?'true':'false')+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join('');
  chips.hidden=false;if(h===lastChips)return;var keep=chips.scrollLeft;chips.innerHTML=h;lastChips=h;chips.scrollLeft=keep;
  var a=chips.querySelector('[aria-pressed="true"]');if(a){var cr=chips.getBoundingClientRect(),ar=a.getBoundingClientRect();if(cr.width&&(ar.left<cr.left+8||ar.right>cr.right-8))chips.scrollLeft+=ar.left-cr.left-(cr.width-ar.width)/2}}
chips.addEventListener('click',function(e){var x=e.target.closest('button[data-i]');if(!x)return;var b=curTabs[+x.dataset.i];if(!b)return;
  [].forEach.call(chips.querySelectorAll('button'),function(c){c.setAttribute('aria-pressed',String(c===x))});
  b.click();setTimeout(function(){lastHtml=null;lastChips='';render()},60)});
function render(){place();crumbs();
  var f=curFrame();if(todayOn||!f||!PHONE.matches){wrap.hidden=true;chipsPaint(null);return}
  var fid=f.dataset.id,L=langOf(fid);if(!L){wrap.hidden=true;chipsPaint(sections(f));return}
  var narrow=PHONE.matches,secs=sections(f),html='';chipsPaint(secs);
  var cm=L.ms.filter(function(m){return m[0]===baseOf(fid)})[0]||L.ms[0];
  if(L.ms.length>1)html+='<button type="button" class="n2d" aria-haspopup="menu" aria-expanded="'+(!menu.hidden)+'" title="'+esc(cm[1])+' — switch to another '+esc(L.label)+' drill (Alt+[ / Alt+])">'+
    '<span>'+esc(cm[1])+'</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>';
  else if(secs.length)html+='<span class="n2t">'+esc(cm[1])+'</span>';
  if(secs.length&&narrow){var ci=Math.max(0,secs.findIndex(function(s){return s.on})),cs=secs[ci];
    html+='<button type="button" class="n2x n2p" aria-haspopup="menu" aria-pressed="true" title="Sections of '+esc(cm[1])+' — or swipe this bar sideways">'+'<span class="n2l">'+esc(cs.l)+'</span>'+(cs.n?'<b'+(cs.bad?' class="bad"':'')+'>'+esc(cs.n)+'</b>':'')+
      '<small>'+(ci+1)+'/'+secs.length+'</small><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>'}
  else if(secs.length)html+='<span class="n2g" role="group" aria-label="Sections of '+esc(cm[1])+'">'+secs.map(function(s,i){
      return '<button type="button" class="n2x" data-i="'+i+'" aria-pressed="'+(s.on?'true':'false')+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join('')+'</span>';
  if(html&&!narrow){var pn=isPinned(baseOf(fid));html+='<button type="button" class="n2pin" aria-pressed="'+pn+'" title="'+(pn?'Unpin':'Pin')+' '+esc(cm[1])+(pn?'':' to the top bar')+'">'+(pn?'★':'☆')+'</button>'}
  wrap.hidden=!html;
  if(html!==lastHtml){var keep=sc.scrollLeft;sc.innerHTML=html;lastHtml=html;sc.scrollLeft=keep;reveal()}fade()}
sc.addEventListener('click',function(e){var pp=e.target.closest('.n2p');if(pp){if(menu.hidden)openSecs(pp);else closeMenu();return}
  var pn=e.target.closest('.n2pin');if(pn){var cf=curFrame();if(cf)togglePin(cf.dataset.id);return}
  var d=e.target.closest('.n2d');
  if(d){closeMenu();var lp=D.getElementById('lp');if(lp)lp.click();return}
  var x=e.target.closest('.n2x');if(!x)return;var b=curTabs[+x.dataset.i];if(!b)return;
  b.click();var f=curFrame();setTimeout(function(){render();try{f.contentWindow.focus()}catch(err){}},40)});
/* ---------- computer: where you are (Deutsch › Hören › Teil 01) and search, in the top bar ---------- */
var crumb=D.createElement('nav');crumb.id='crumbs';crumb.className='crumbs';crumb.setAttribute('aria-label','You are here');
var srch=D.createElement('button');srch.type='button';srch.id='srch';srch.className='srch';srch.title='Search every drill, part and word list (Ctrl+K)';
srch.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><span>Search</span><kbd>Ctrl K</kbd>';
srch.addEventListener('click',function(){try{window.postMessage({dp:'palette'},'*')}catch(e){}});
(function(){var m=D.getElementById('menu');bar.insertBefore(srch,m&&m.nextSibling);bar.insertBefore(crumb,srch)})();
var lastCr=null,PAGEN={today:'Today',mlog:'Mistakes log',lib:'Listening library',prog:'Progress',find:'Find a word'};
/* pages with their own file (progress.js, find.js): window.__dpPages[id]={render:function(section){…}} */
var EXT=null;window.__dpPages=window.__dpPages||{};
function openExt(id){if(!window.__dpPages[id])return;LIB=null;MLV=null;var same=todayOn&&EXT===id;EXT=id;if(!same)pg.innerHTML='';setToday(true)}
window.__dpExt=openExt;
function page(){return EXT?EXT:MLV?'mlog':LIB?'lib':'today'}window.__dpPage=page;
function partOf(f){try{var d=f.contentDocument,ps=d&&d.getElementById('psel'),o=ps&&ps.selectedOptions&&ps.selectedOptions[0];return o?o.text.replace(/\s+/g,' ').trim():''}catch(e){return ''}}
function crumbs(){if(PHONE.matches){crumb.hidden=srch.hidden=true;return}srch.hidden=false;crumb.hidden=false;
  var f=curFrame(),bits=[];
  if(todayOn||!f)bits.push([PAGEN[page()],1]);
  else{var fid=f.dataset.id,L=langOf(fid);if(L){var cm=L.ms.filter(function(m){return m[0]===baseOf(fid)})[0]||L.ms[0];
      bits.push([L.label]);if(L.ms.length>1)bits.push([cm[1]]);
      var pt=partOf(f);if(pt)bits.push([pt]);else{var on=sections(f).filter(function(x){return x.on})[0];if(on)bits.push([on.l])}}
    else bits.push([nameOf(fid)])}
  var html=bits.map(function(b,i){var last=i===bits.length-1;return '<span class="cr'+(last?' cr-on':'')+'"'+(last?' aria-current="page"':'')+'>'+esc(b[0])+'</span>'}).join('<span class="cr-s" aria-hidden="true">›</span>');
  if(html!==lastCr){crumb.innerHTML=html;lastCr=html}}
/* drill switcher: the language's drills in a small menu (opens upwards from the phone's bottom bar) */
var menu=D.createElement('div');menu.className='n2m';menu.setAttribute('role','menu');menu.hidden=true;D.body.appendChild(menu);
function closeMenu(back){if(menu.hidden)return;menu.hidden=true;var b=sc.querySelector('.n2d');if(b){b.setAttribute('aria-expanded','false');if(back)b.focus()}}
function openSecs(btn){var f=curFrame();if(!f)return;var secs=sections(f);if(!secs.length)return;
  menu.innerHTML='<p class="n2m-h">Sections · or swipe the bottom bar ← →</p>'+secs.map(function(s,i){return '<button type="button" role="menuitem" data-s="'+i+'"'+(s.on?' aria-current="true"':'')+'><span>'+esc(s.l)+'</span>'+(s.n?'<small>'+esc(s.n)+'</small>':'')+'</button>'}).join('');
  menu.hidden=false;var r=btn.getBoundingClientRect(),w=menu.offsetWidth;menu.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
  if(PHONE.matches){menu.style.top='';menu.style.bottom=(innerHeight-r.top+8)+'px'}else{menu.style.bottom='';menu.style.top=(r.bottom+6)+'px'}
  var c=menu.querySelector('[aria-current]')||menu.querySelector('button');if(c)c.focus()}
menu.addEventListener('click',function(e){var sb=e.target.closest('button[data-s]');if(sb){closeMenu();var tb=curTabs[+sb.dataset.s];if(tb){tb.click();var cf=curFrame();setTimeout(function(){lastHtml=null;render();try{cf.contentWindow.focus()}catch(x){}},40)}return}
  var pm=e.target.closest('button[data-pinme]');if(pm){closeMenu();togglePin(pm.dataset.pinme);return}});
menu.addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;closeMenu();var t=T(b.dataset.m);if(t&&t.getAttribute('aria-selected')!=='true')t.click()});
menu.addEventListener('keydown',function(e){var B=[].slice.call(menu.querySelectorAll('button')),i=B.indexOf(D.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:-1)+B.length)%B.length].focus()}
  else if(e.key==='Escape'){e.preventDefault();closeMenu(true)}else if(e.key==='Tab')closeMenu()});
D.addEventListener('pointerdown',function(e){if(!menu.hidden&&!menu.contains(e.target)&&!e.target.closest('.n2d'))closeMenu()},true);
addEventListener('blur',function(){closeMenu()});
/* Alt+[ / Alt+] step to the previous / next drill of the open language */
window.__dpStepDrill=function(d){var f=curFrame();if(!f||todayOn)return null;var L=langOf(f.dataset.id);if(!L||L.ms.length<2)return null;
  var i=L.ms.findIndex(function(m){return m[0]===baseOf(f.dataset.id)}),m=L.ms[(Math.max(0,i)+d+L.ms.length)%L.ms.length],t=T(m[0]);if(t)t.click();return m[1]};

/* ---------- shared header + stats inside every drill ---------- */
var SC4=[['#sc-ok','Correct'],['#sc-all','Answered'],['#sc-pct','Accuracy'],['#sc-streak','Streak']],
    ST4=[['#stCorrect','Correct'],['#stDone','Answered'],['#stAcc','Accuracy'],['#stStreak','Streak']],
    DMP=[['#hDue','Due'],['#hMiss','Mistakes'],['#hMet','Practised']],DMS=[['#hDue','Due'],['#hMiss','Mistakes'],['#hSeen','Practised']],
    CARDS=[['#nDue','Due'],['#nAll','Words']];
var GRAM={h:'.wrap>header',hide:'.wrap>header',st:SC4},TOP={h:'header.top',hide:'header.top',st:DMS},HD={h:'header#hd',hide:'header#hd>.eyebrow,header#hd>h1'},LIS={h:'header.top'};
var ADAPT={ru:GRAM,de:GRAM,by:GRAM,
  cu:{h:'.wrap>header',hide:'.wrap>header>.brand,.wrap>header .score',st:SC4},
  satz:{h:'#app>header',hide:'#app>header',st:[['#sc-right','Correct'],['#sc-done','Answered'],['#sc-streak','Streak']]},
  hsk:{h:'#app>header',hide:'#app>header',st:[['#stats .stat:nth-child(1)>b','Points'],['#stats .stat:nth-child(2)>b','Day streak'],['#stats .stat:nth-child(3)>b','Today'],['#stats .stat:nth-child(4)>b','Words','of']]},
  fr:{h:'body>header.top',hide:'body>header.top',st:ST4},en:{h:'body>header.top',hide:'body>header.top',st:ST4},
  zhl:LIS,zhl2:LIS,zhmy:LIS,zhpod:LIS,zhfog:LIS,zhalien:LIS,dehoer:LIS,
  zhv:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  rubild:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  debild:{h:'header.top',hide:'header.top>h1,header.top>.stats',st:[['#hDue','Due'],['#hMiss','Mistakes'],['#hNew','New']]},
  deirr:{h:'header.top',hide:'header.top',st:DMP},derek:{h:'header.top',hide:'header.top',st:DMP},
  zhprep:TOP,zhpat:TOP,zhkou:TOP,ruth:TOP,motion:TOP,denat:TOP,frnat:TOP,ennat:TOP,deff:TOP,ruff:TOP,rubg:TOP,zhff:TOP,rudeprep:TOP,derupre:TOP,
  bridge:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},deredem:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},enpv:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},encol:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},
  rul:{h:'body>header',css:'body>.dp-head{max-width:860px;margin-left:auto;margin-right:auto;padding-left:16px;padding-right:16px}@media (max-width:640px){body>.dp-head{padding-left:12px;padding-right:12px}}'},
  deakad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},frakad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruan:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},dean:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},fran:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},zhan:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruwr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},dewr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},zhret:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Can retell'],['#sMiss','Weak parts']]},zhwr:{h:'header#hd',hide:'header#hd',st:[['#sDue','Due'],['#sKnown','Solid'],['#sMiss','Errors']]},desatz:HD,zhsent:HD,zhtone:HD,ruconn:HD,rusatz:{h:'header#hd',hide:'header#hd'},deconn:HD,frconn:HD,enconn:HD,zhconn:HD,zhpart:{h:'header#hd',hide:'header#hd>.eyebrow,header#hd>h1,.stats',pairs:'.stats>div'},zhhom:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Mastered'],['#sMiss','Mistakes']]},zhrad:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Radicals known'],['#sMiss','Mistakes']]},zhzi:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Mastered'],['#sMiss','Mistakes']]},zhmw:{h:'header#hd',hide:'header#hd',st:[['#sDue','Practised'],['#sKnown','Learned'],['#sMiss','Mistakes']]},ruend:{h:'header#hd',hide:'header#hd',st:[['#sDue','Gaps done'],['#sKnown','Correct'],['#sMiss','Mistakes']]},deend:{h:'header#hd',hide:'header#hd',st:[['#sDue','Gaps done'],['#sKnown','Correct'],['#sMiss','Mistakes']]},zhreal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},dereal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},rureal:{h:'header#hd',hide:'header#hd',st:[['#sDue','Done'],['#sKnown','Right'],['#sMiss','Mistakes']]},
  dekarten:{h:'header.top',hide:'header.top',st:CARDS},zhkarten:{h:'header.top',hide:'header.top',st:CARDS}};
var FCSS='[data-dp-lifted]{display:none!important}nav.bnav{display:none!important}html{--bnav-h:0px!important}'+
  '.dp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px 24px;flex-wrap:wrap;box-sizing:border-box;margin:0 0 14px;padding:18px 0 12px;'+
  'border-bottom:1px solid color-mix(in srgb,currentColor 14%,transparent);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}'+
  '.dp-head .dph-h{margin:0;min-width:0;font:700 1.6rem/1.15 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:-.01em}'+
  '.dp-head .dph-s{display:flex;gap:6px;flex-wrap:wrap}.dp-head .dph-s:empty{display:none}'+
  '.dp-head .dph-p{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:66px;padding:6px 10px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:10px}'+
  '.dp-head .dph-p b{font:700 1.05rem/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums}'+
  '.dp-head .dph-p span{font:600 .64rem/1.2 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.05em;opacity:.62;white-space:nowrap}'+
  '@media (max-width:640px){.dp-head{display:block;padding:10px 0 9px;margin-bottom:10px}'+
  '.dp-head .dph-h{font-size:1.08rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.dp-head .dph-s{gap:2px 14px;margin-top:4px}.dp-head .dph-p{flex-direction:row;align-items:baseline;gap:4px;min-width:0;padding:0;border:0;border-radius:0}'+
  '.dp-head .dph-p b{font-size:.92rem}.dp-head .dph-p span{font-size:.74rem;text-transform:none;letter-spacing:0;font-weight:500}}';
var CANON={correct:'Correct',answered:'Answered',accuracy:'Accuracy',streak:'Streak',due:'Due',mistakes:'Mistakes',practised:'Practised',words:'Words'};
function canon(t){t=String(t||'').trim();var k=t.toLowerCase();return CANON[k]||(t.charAt(0).toUpperCase()+t.slice(1))}
var INNER={h:'.wrap>header',hide:'.wrap>header',pairs:'#stats>div'};
['ru','de','fr','en','by'].forEach(function(l){ADAPT['wf-'+l]=INNER});   /* word formation, a drill of its own in each language */
function readStats(f,A){var doc=f.contentDocument,out=[];
  if(A.pairs){[].forEach.call(doc.querySelectorAll(A.pairs),function(d){var b=d.querySelector('b'),l=d.querySelector('span');if(b)out.push({v:b.textContent.trim()||'–',l:canon(l?l.textContent:'')})});return out}
  (A.st||[]).forEach(function(s){var e=doc.querySelector(s[0]);if(!e)return;var v=e.textContent.trim();
    if(s[2]==='of'){var p=e.parentNode,rest=p?p.textContent.replace(e.textContent,''):'',n=rest.match(/\d[\d,.]*/);if(n)v+='/'+n[0]}
    out.push({v:v||'–',l:s[1]})});
  if(!(A.st&&A.st.length)){var w=f.contentWindow;
    try{if(typeof w.__dpDue==='function'){var d=w.__dpDue();if(d!=null)out.push({v:String(d),l:'Due'})}}catch(e){}
    try{if(w.__mgate&&typeof w.__mgate.count==='function')out.push({v:String(w.__mgate.count()),l:'Mistakes'})}catch(e){}}
  return out}
var PHRBTN={dekarten:'Phrasen',zhkarten:'Phrases'};
var GEARRE=/settings|r[ée]glages|einstellung|настройк|filter|how it works|mode d.emploi|hilfe|anleitung|so geht|how to use|help|设置|说明|用法/i,
    GEARID='#settings,#cfg,#manual,#helpBox',GEARNOT='#allparts,#rail,.ref,.mw-paste,.dp-note,.rules,.dpg *';
var GCSS='.dp-head{display:flex!important;align-items:center!important;gap:10px;order:-99}.dp-head .dph-tt{flex:1;min-width:0}.dp-head .dph-h{flex:none}.dp-head .dph-line{margin:3px 0 0;font:500 .8rem/1.3 system-ui,sans-serif;opacity:.65;font-variant-numeric:tabular-nums}.dp-head .dph-line:empty{display:none}'+
  '.dph-phr{flex:none;appearance:none;border:1.5px solid color-mix(in srgb,currentColor 18%,transparent);background:none;color:inherit;border-radius:12px;height:40px;padding:0 12px;font:600 .85rem system-ui,sans-serif;cursor:pointer}.dph-phr:hover{background:color-mix(in srgb,currentColor 7%,transparent)}#phrFab{display:none!important}'+
  '.dph-g{flex:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;border:1.5px solid color-mix(in srgb,currentColor 18%,transparent);background:none;color:inherit;cursor:pointer;padding:0;touch-action:manipulation}'+
  '.dph-g{display:none!important}'+
  '.dps-tabs{display:flex;gap:4px;padding:10px 0 4px;margin:0}.dps-tabs button{flex:1;appearance:none;border:1.5px solid color-mix(in srgb,currentColor 16%,transparent);background:none;color:inherit;border-radius:10px;min-height:42px;padding:6px 10px;font:600 .9rem system-ui,sans-serif;cursor:pointer}'+
  '.dps-tabs button[aria-pressed="true"]{background:color-mix(in srgb,currentColor 9%,transparent);border-color:currentColor}'+
  '.dph-secs{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 16px;box-sizing:border-box}.dph-secs[hidden]{display:none}'+
  '.dph-secs button{appearance:none;display:inline-flex;align-items:center;gap:6px;border:1.5px solid color-mix(in srgb,currentColor 16%,transparent);background:none;color:inherit;border-radius:999px;min-height:36px;padding:5px 14px;font:600 .85rem system-ui,sans-serif;cursor:pointer}'+
  '.dph-secs button:hover{background:color-mix(in srgb,currentColor 6%,transparent)}.dph-secs button[aria-pressed="true"]{background:var(--jade,var(--accent,#2f7a5f));border-color:var(--jade,var(--accent,#2f7a5f));color:var(--on-accent,var(--accent-ink,var(--surface,var(--sheet,var(--paper,#fff)))))}'+
  '.dph-secs b{font-size:.75rem;font-weight:700;opacity:.8}.dph-secs b.bad{color:#b5442f;opacity:1}.dph-secs button[aria-pressed="true"] b.bad{color:inherit}'+
  '@media (max-width:640px){.dph-secs{display:none!important}}'+
  '.dph-g svg{width:20px;height:20px}.dph-g:hover{background:color-mix(in srgb,currentColor 7%,transparent)}'+
  '.dpg-back{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.32);display:flex;align-items:flex-end;justify-content:center}.dpg-back[hidden]{display:none!important}'+
  '.dpg{box-sizing:border-box;width:100%;max-width:640px;max-height:82vh;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--sheet,var(--paper,var(--bg,#fff)));color:var(--ink,var(--fg,inherit));border-radius:18px 18px 0 0;padding:6px 16px calc(84px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 34px rgba(0,0,0,.25);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'+
  '@media (min-width:641px){.dpg-back{align-items:stretch;justify-content:flex-end}.dpg{max-width:420px;max-height:none;height:100%;border-radius:0;padding-top:12px}}'+
  '.dpg-h{position:sticky;top:-6px;z-index:2;display:flex;align-items:center;gap:8px;background:inherit;padding:10px 0 8px;margin-bottom:4px;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent)}'+
  '.dpg-h b{flex:1;font:700 1.05rem/1.2 system-ui,sans-serif}.dpg-x{appearance:none;border:0;background:none;color:inherit;font:400 1.5rem/1 system-ui;width:40px;height:40px;cursor:pointer;border-radius:10px}'+
  '.dpg-sh{margin:14px 0 6px;font:700 .72rem/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.6}'+
  '.dpg-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(82px,1fr));gap:6px}.dpg-st:empty,.dpg-st:empty+.dpg-sh{display:none}'+
  '.dpg-st div{border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:10px;padding:8px 6px;text-align:center}'+
  '.dpg-st b{display:block;font:700 1.15rem/1.2 system-ui,sans-serif;font-variant-numeric:tabular-nums}.dpg-st span{font:600 .66rem/1.2 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;opacity:.62}'+
  '.dpg-body>details{margin:8px 0!important;max-width:none!important;width:auto!important;position:static!important}.dpg-body:empty{display:none}';
var GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
function gearItems(doc){var out=[];[].forEach.call(doc.querySelectorAll('details'),function(d){if(d.dataset.dpg||d.closest(GEARNOT)||d.matches(GEARNOT))return;
  if(d.closest('details:not([data-dpg])')!==d)return;      /* only outermost boxes */
  var su=d.querySelector(':scope>summary');var t=su?su.textContent.replace(/\s+/g,' ').trim():'';
  if(d.matches(GEARID)||(t&&t.length<60&&GEARRE.test(t)))out.push(d)});return out}
function secList(doc){var tl=doc.querySelector('[role=tablist][data-dp-lifted]'),out=[];if(!tl)return out;
  [].forEach.call(tl.querySelectorAll('[role=tab]'),function(b){if(b.hidden||b.style.display==='none')return;var s=secLabel(b);if(!s.l)return;
    s.on=b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-current')==='page';s.b=b;out.push(s)});return out}
function drawSecs(doc,head){var bx=doc.getElementById('dp-secs');
  if(!bx){bx=doc.createElement('div');bx.id='dp-secs';bx.className='dph-secs';bx.setAttribute('role','group');bx.setAttribute('aria-label','Sections');
    bx.addEventListener('click',function(e){var x=e.target.closest('button[data-i]');if(!x)return;var L=secList(doc),s=L[+x.dataset.i];if(s){s.b.click();setTimeout(function(){drawSecs(doc,doc.getElementById('dp-head'))},30)}})}
  if(head&&bx.previousElementSibling!==head)head.parentNode.insertBefore(bx,head.nextSibling);
  if(head&&head.classList.contains('wrap'))bx.classList.add('wrap');
  var L=secList(doc),h=L.length>1?L.map(function(s,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+s.on+'">'+esc(s.l)+(s.n?'<b'+(s.bad?' class="bad"':'')+'>'+esc(s.n)+'</b>':'')+'</button>'}).join(''):'';
  if(bx._h!==h){bx.innerHTML=h;bx._h=h}bx.hidden=!h}
function decorate(f,o){o=o||{};var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return;f._dpO=o;
  var fid=o.fid||f.dataset.id,A=o.A||ADAPT[fid]||{h:null};
  if(!doc.getElementById('dp-u-css')){var s=doc.createElement('style');s.id='dp-u-css';s.textContent=FCSS+GCSS+(A.hide?A.hide+'{display:none!important}':'')+(A.css||'');(doc.head||doc.documentElement).appendChild(s)}
  if(!o.inner)liftList(doc);
  var anchor=A.h?doc.querySelector(A.h):null,head=doc.getElementById('dp-head');
  if(!head){head=doc.createElement('div');head.id='dp-head';head.className='dp-head';
    head.innerHTML='<div class="dph-tt"><p class="dph-h" role="heading" aria-level="1"></p><p class="dph-line"></p></div>'+(PHRBTN[fid]?'<button type="button" class="dph-phr" title="My phrases (saved in the listenings)">⧉ '+PHRBTN[fid]+'</button>':'')+'<button type="button" class="dph-g" aria-haspopup="dialog" aria-label="Settings and score" title="Settings and score">'+GEAR+'</button>';
    if(PHRBTN[fid])head.querySelector('.dph-phr').addEventListener('click',function(){try{f.contentWindow.__phr.open()}catch(e){}});
    head.lastChild.addEventListener('click',function(){openGear(f,o)})}
  var par=anchor?anchor.parentNode:doc.body;
  if(par.firstElementChild!==head)par.insertBefore(head,par.firstElementChild);
  if(anchor&&anchor.classList.contains('wrap')&&!head.classList.contains('wrap'))head.classList.add('wrap');
  if(!o.inner)drawSecs(doc,head);
  var h=head.querySelector('.dph-h'),t=o.title||nameOf(fid);if(h.textContent!==t)h.textContent=t;
  var ln=head.querySelector('.dph-line');if(ln){var stx=readStats(f,A).filter(function(x){return x.v&&x.v!=='–'&&x.v!=='-'&&!/^0(\D|$)/.test(String(x.v).trim())}).slice(0,3).map(function(x){return x.v+' '+String(x.l).toLowerCase()}).join(' · ');if(ln.textContent!==stx)ln.textContent=stx}
  var back=doc.getElementById('dpg-back');
  if(!back){back=doc.createElement('div');back.id='dpg-back';back.className='dpg-back';back.hidden=true;
    back.innerHTML='<div class="dpg" role="dialog" aria-modal="true" aria-label="Settings and score"><div class="dps-tabs" role="group" aria-label="Settings"><button type="button" aria-pressed="true">This drill</button><button type="button" aria-pressed="false" data-w="app">App</button></div><div class="dpg-h"><b></b><button type="button" class="dpg-x" aria-label="Close">×</button></div><p class="dpg-sh">Your score</p><div class="dpg-st"></div><div class="dpg-body"></div></div>';
    back.addEventListener('click',function(e){if(e.target===back||e.target.closest('.dpg-x'))closeGear(doc);
      else if(e.target.closest('[data-w="app"]')){closeGear(doc);setTimeout(openApp,0)}});
    doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden){e.stopPropagation();closeGear(doc)}},true);
    doc.body.appendChild(back)}
  var body=back.querySelector('.dpg-body');
  gearItems(doc).forEach(function(d){var par=d.parentNode;d.dataset.dpg='1';body.appendChild(d);
    /* the box was a column of a grid (grammar drills on a computer): the exercise takes the whole width */
    try{if(par&&par.nodeType===1&&doc.defaultView.getComputedStyle(par).display==='grid')par.style.setProperty('grid-template-columns','minmax(0,1fr)','important')}catch(e){}});
  head.lastChild.hidden=!body.children.length&&!readStats(f,A).length}
function openGear(f,o){var doc=f.contentDocument,A=o.A||ADAPT[o.fid||f.dataset.id]||{},back=doc.getElementById('dpg-back');if(!back)return;
  back.querySelector('.dpg-h b').textContent=o.title||nameOf(o.fid||f.dataset.id);
  back.querySelector('.dpg-st').innerHTML=readStats(f,A).map(function(x){return '<div><b>'+esc(x.v)+'</b><span>'+esc(x.l)+'</span></div>'}).join('');
  [].forEach.call(back.querySelectorAll('.dpg-body>details'),function(d){if(d.matches(GEARID+',[data-dpg]')&&back.querySelectorAll('.dpg-body>details').length<3)d.open=true});
  back.hidden=false;D.body.classList.add('dpg-on');try{back.querySelector('.dpg-x').focus()}catch(e){}}
/* which drill frame owns the settings now: a page opened inside the drill (word formation, prepositions) or the drill */
function gearFrame(){var f=curFrame();if(todayOn||!f)return null;try{var d=f.contentDocument,fi=d&&d.querySelector('#dpHost iframe:not([hidden])');
  if(fi&&fi._dpO&&d.body.classList.contains('dp-alt'))f=fi}catch(e){}
  try{var g=f.contentDocument.querySelector('#dp-head .dph-g');if(!g||g.hidden)return null}catch(e){return null}return f}
var appForce=false,menuBtn=D.getElementById('menu');
function openApp(){appForce=true;try{menuBtn.click()}finally{appForce=false}}
function openDrillSet(){var f=gearFrame();if(f)openGear(f,f._dpO||{});return !!f}
window.__dpSettings={drill:openDrillSet,app:openApp,hasDrill:function(){return !!gearFrame()}};
if(menuBtn){menuBtn.title='Settings';menuBtn.setAttribute('aria-label','Settings');
  menuBtn.addEventListener('click',function(e){if(appForce||!gearFrame())return;e.stopImmediatePropagation();openDrillSet()},true);
  /* the app dialog gets the same two tabs */
  var bk=D.querySelector('#bkBack .bk'),bt=D.createElement('div');bt.className='dps-tabs';bt.setAttribute('role','group');bt.setAttribute('aria-label','Settings');
  bt.innerHTML='<button type="button" aria-pressed="false" data-w="drill"></button><button type="button" aria-pressed="true" data-w="app">App</button>';
  if(bk)bk.insertBefore(bt,bk.firstChild);
  menuBtn.addEventListener('click',function(){var f=gearFrame();bt.hidden=!f;if(f)bt.firstChild.textContent='This drill · '+nameOf(f._dpO&&f._dpO.fid||f.dataset.id)});
  bt.addEventListener('click',function(e){var b=e.target.closest('[data-w="drill"]');if(!b)return;var c=D.getElementById('bkClose');if(c)c.click();setTimeout(openDrillSet,0)})}
function closeGear(doc){D.body.classList.remove('dpg-on');var b=doc.getElementById('dpg-back');if(b)b.hidden=true;try{var m=D.getElementById('menu');if(m&&m.offsetWidth)m.focus({preventScroll:true})}catch(e){}}

/* ---------- keep every drill frame decorated and the strip in step ---------- */
function setup(f){var doc=null;try{doc=f.contentDocument}catch(e){}if(!doc||!doc.body)return;
  if(doc._dpU)return;doc._dpU=1;var t=0;
  var run=function(){t=0;if(f===curFrame())actDom=Date.now();decorate(f);[].forEach.call(doc.querySelectorAll('#dpHost iframe[data-kind]'),hookInner);if(f===curFrame())render()};
  new MutationObserver(function(){if(!t)t=setTimeout(run,90)}).observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-selected','aria-current','hidden']});
  run();setTimeout(run,400);setTimeout(run,1500)}
/* word formation / prepositions + case open as a page inside the Russian and German drills: same header there */
function setupInner(fi){var doc=null;try{doc=fi.contentDocument}catch(e){}if(!doc||!doc.body||doc._dpU)return;doc._dpU=1;var t=0,k=fi.dataset.kind;
  var run=function(){t=0;var w=fi.contentWindow,lang=(w&&(w.WF_LANG||w.CASE_LANG))||'';decorate(fi,{inner:1,A:INNER,fid:k+'-'+lang,title:SUBN[k]||k})};
  new MutationObserver(function(){if(!t)t=setTimeout(run,90)}).observe(doc.body,{childList:true,subtree:true,characterData:true});run();setTimeout(run,500)}
function hookInner(fi){if(fi._dpH)return;fi._dpH=1;fi.addEventListener('load',function(){setupInner(fi)});try{if(fi.contentDocument&&fi.contentDocument.readyState==='complete')setupInner(fi)}catch(e){}}
function hook(f){if(f._dpH)return;f._dpH=1;f.addEventListener('load',function(){setup(f)});
  try{if(f.contentDocument&&f.contentDocument.readyState==='complete')setup(f)}catch(e){}}
[].forEach.call(stage.querySelectorAll('iframe'),hook);
new MutationObserver(function(){[].forEach.call(stage.querySelectorAll('iframe'),hook)}).observe(stage,{childList:true});
var bootSw=true;setTimeout(function(){bootSw=false},5000);['pointerdown','keydown'].forEach(function(t){addEventListener(t,function(){bootSw=false},true)});   /* a real tap is never the start-up restore */
addEventListener('drillpack:switch',function(){closeMenu();if(todayOn&&!bootSw)setToday(false);bootSw=false;lastHtml=null;render();var f=curFrame();if(f){hook(f);try{if(f.contentDocument.readyState==='complete')setup(f)}catch(e){}}});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){lastHtml=null;render()},150)});
PHONE.addEventListener&&PHONE.addEventListener('change',function(){lastHtml=null;render()});

/* ---------- Today ---------- */
var HOUSE='<svg class="hm" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 7.5 12 2l6.5 5.5"/><path d="M7.5 6.3V14h9V6.3"/><path d="M10.5 14v-4h3v4"/></svg>';
var tb=D.createElement('button');tb.type='button';tb.className='t t-today';tb.id='t-today';tb.setAttribute('aria-pressed','false');
tb.title='Today — pinned drills, reviews due and mistakes to redo · Alt+0';tb.innerHTML='<span class="ic" aria-hidden="true">'+HOUSE+'</span><span class="lb">Today</span>';
tabs.insertBefore(tb,tabs.firstChild);
var pg=D.createElement('section');pg.id='today';pg.hidden=true;pg.tabIndex=-1;pg.setAttribute('aria-label','Today');stage.appendChild(pg);
function rel(t){if(!t)return 'not yet';var m=Math.round((Date.now()-t)/60000);if(m<2)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';var d=Math.round(h/24);return d===1?'yesterday':d+' days ago'}
function sumOf(fid){var o=null;try{o=JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){}
  var f=frameOf(fid);if(f){try{var w=f.contentWindow;if(w.__mgate){o=o||{};o.m=w.__mgate.count()}if(typeof w.__dpDue==='function'){o=o||{};o.d=w.__dpDue()}}catch(e){}}
  var mn=0;try{mn=mlBy()[fid]||0}catch(e){}if(o||mn){o=o||{};o.m=mn;if(MISDUE[fid])o.d=0}return o}
window.__dpSumOf=sumOf;
function dayKey(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function appIds(){return [].slice.call(tabs.querySelectorAll('[role=tab][id^="t-"]')).map(function(b){return b.id.slice(2)})}
function allFids(){var a=appIds(),out=a.slice();a.forEach(function(id){['case'].forEach(function(k){if(lg('drillpack:shell:sum:'+k+'-'+id))out.push(k+'-'+id)})});return out}
function langs(){return [].slice.call(tabs.querySelectorAll('.t')).filter(function(b){return b!==tb&&!b.classList.contains('tm')&&!b.hidden})}
function langKey(b){return b.id.slice(2)}
/* ===== Today (Nov 2026 v2): where you left off, one Review button, what is new, time practised ===== */
var ST=window.__dpStore;
function jget(k,d){try{var v=JSON.parse(lg(k)||'null');return v==null?d:v}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function devId(){var d=null;try{d=window.localStorage.getItem('dpsync:dev')}catch(e){}if(!d){d=Math.random().toString(36).slice(2,10);try{window.localStorage.setItem('dpsync:dev',d)}catch(e){}}return d}
/* activity: input, saved progress or playing audio in the open drill */
var actIn=0,actSave={},actDom=0;
['pointerdown','keydown','touchstart'].forEach(function(ev){addEventListener(ev,function(){actIn=Date.now()},{capture:true,passive:true})});
if(ST&&ST.setItem&&!ST.__dpAct){var _set=ST.setItem;ST.__dpAct=1;ST.setItem=function(k,v){_set.apply(ST,arguments);var m=/^drillpack:([^:]+):(?!__dp_)/.exec(String(k));if(m&&!/^(shell|dp|where|mins)$/.test(m[1]))actSave[m[1]]=Date.now()}}
function playing(f){try{return [].some.call(f.contentDocument.querySelectorAll('audio,video'),function(a){return !a.paused&&!a.ended})}catch(e){return false}}
function hookInput(f){try{var d=f.contentDocument;if(!d||d._dpIn)return;d._dpIn=1;['pointerdown','keydown','touchstart'].forEach(function(ev){d.addEventListener(ev,function(){actIn=Date.now()},{capture:true,passive:true})})}catch(e){}}
function active(){if(todayOn)return false;var f=curFrame(),now=Date.now();if(!f)return false;
  if(D.visibilityState!=='visible')return playing(f);   /* listening with the screen off counts too */
  hookInput(f);
  return now-actIn<120000||now-(actSave[baseOf(f.dataset.id)]||0)<120000||playing(f)||(now-actDom<20000&&now-actIn<1800000)}
/* minutes practised, per device (synced, so every device shows the total) */
var MK='drillpack:mins:'+devId(),LMK='drillpack:lmins:'+devId();
setInterval(function(){if(!active())return;var o=jget(MK,{}),k=dayKey(new Date());o[k]=(o[k]||0)+1;var dd=jget('drillpack:shell:days',[]);if(Array.isArray(dd)&&dd.indexOf(k)<0){dd.push(k);jset('drillpack:shell:days',dd.slice(-400))}
  var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];jset(MK,o);
  /* the same minute for the language of the open drill (since 24 Dec 2026) */
  var f=curFrame(),L=f&&langOf(f.dataset.id);if(L){var q=jget(LMK,{}),t=q[k]||(q[k]={});var li=L.id==='g-by'?'by':L.id;   /* Belarusian became a group (26 Dec 2026); its minutes go on under the old name */
    t[li]=(t[li]||0)+1;ks=Object.keys(q).sort();while(ks.length>400)delete q[ks.shift()];jset(LMK,q)}},60000);
/* where you are in the open drill (synced: Continue works from any device) */
var WK='drillpack:where';
function q1(d,sel){var e=d.querySelector(sel);return e?e.textContent.replace(/\s+/g,' ').trim():''}
function tfmt(t){t=Math.floor(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function whereOf(f){var fid=f.dataset.id,w=f.contentWindow,d=f.contentDocument,h='',o={f:fid,t:Date.now()};if(!d)return null;
  try{h=w.location.hash||''}catch(e){}
  var ps=d.getElementById('psel'),opt=ps&&ps.selectedOptions&&ps.selectedOptions[0];
  if(fid==='rul'){if(!/^#l\//.test(h))return null;var tf=q1(d,'#titleFr'),m=/Leçon\s*\d+/.exec(tf);o.l=(m?m[0]+' · ':'')+q1(d,'#title');o.x=q1(d,'#tCur');o.r={h:h};return o}
  if(fid==='dehoer'){if(!opt)return null;o.l=opt.text;var au=d.querySelector('audio');if(au&&au.currentTime>5)o.x=tfmt(au.currentTime);o.r={dh:ps.value};return o}
  if(ps&&opt&&/^#p/.test(h)){o.l=opt.text;var a2=d.querySelector('audio');if(a2&&a2.currentTime>5)o.x=tfmt(a2.currentTime);o.r={h:h};return o}
  var sc=sections(f),on=sc.filter(function(x){return x.on})[0];if(on){o.l=on.l;o.r={s:on.l}}return o}
var lastW='';
setInterval(function(){if(!active())return;var f=curFrame();if(!f)return;var o=null;try{o=whereOf(f)}catch(e){}if(!o)return;
  var k=JSON.stringify([o.f,o.l,o.x,o.r]);if(k===lastW)return;lastW=k;jset(WK,o)},5000);
/* go to a saved place, or start an item */
function goTo(fid,r){openFid(fid,false);if(!r)return;
  if(r.dh){try{var k='drillpack:dehoer:dh-state',S=jget(k,{});if(S.last!==r.dh){S.last=r.dh;if(r.ex){S.ex=r.ex;S['last:'+r.ex]=r.dh}jset(k,S);if(window.__dpRefresh)window.__dpRefresh(['dehoer'])}}catch(e){}return}
  whenReady(fid,function(w){return !!w.document.body},function(w){
    if(r.h){try{if(w.location.hash!==r.h)w.location.hash=r.h}catch(e){}}
    else if(r.s){var f=frameOf(fid);if(f){var sc=sections(f),i=sc.findIndex(function(x){return x.l===r.s});if(i>=0&&curTabs[i])curTabs[i].click();setTimeout(function(){lastHtml=null;render()},60)}}})}
/* new lessons: items added to a listening course that you have not started */
var NEWSEED={rul:['dima-nova-26','locked-club-tehno-25','locked-club-24','varna-23','bratushki-22','maidan-21','video-poezd-taiga-30','video-elektrichka-29','video-staraya-kvartira-28','video-chat-podezda-27','video-babushka-pakety-26','video-ne-otkryvai-25','video-zombi-apokalipsis-24','video-matvei-larek-23','video-kotenok-luchshaya-versiya-22','video-koty-sovety-21','referendumy-donbass-20','putch-19'],dehoer:['v18','v17','v16','s21','s01'],zhpod:['065','064','063','062','061','060','059','058','057','056','055','054','053','052','051','050','049','048'],zhfog:['002','001'],zhalien:['012','011','010','009','008','007','006','005','004','003','002','001']};
function items(fid){var ix=jget('drillpack:shell:idx:'+fid,null);return ix&&ix.p&&ix.p.length?ix.p:null}
function startedItem(fid,id){var W=jget(WK,null);if(W&&W.f===fid&&W.r&&(W.r.h==='#l/'+id||W.r.h==='#p'+id||W.r.dh===id))return true;
  if(fid==='rul')return lg('drillpack:rul:ruLearn.pos.'+id)!=null||lg('drillpack:rul:ruLearn.quiz.'+id)!=null;
  if(fid==='dehoer'){var S=jget('drillpack:dehoer:dh-state',{});return !!(S.ans&&S.ans[id]&&Object.keys(S.ans[id]).length)||S.last===id}
  var P=jget('drillpack:'+fid+':dp-parts',{});return !!(P&&P[id])}
function itemGo(it){if(it.f==='rul')goTo('rul',{h:'#l/'+it.id});else if(it.f==='dehoer')goTo('dehoer',{dh:it.id,ex:it.g});else goTo(it.f,{h:'#p'+it.id})}
function renderToday(){if(todayOn)pageTick();if(EXT){window.__dpPages[EXT].render(pg);return}if(!LIB&&window.__dpLibOn){window.__dpLibOn=0;setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}if(MLV){if(!MLV.rv&&!MLV.fin)mlRender();return}if(LIB){libRender();return}var F=allFids(),data=F.map(function(f){return {f:f,o:sumOf(f)||{}}});
  var due=data.filter(function(x){return x.o.d>0||x.o.n>0}).sort(function(a,b){return (b.o.d||0)-(a.o.d||0)||(b.o.n||0)-(a.o.n||0)}),
      mby=mlBy(),mis=Object.keys(mby).map(function(f){return {f:f,o:{m:mby[f]}}}).sort(function(a,b){return b.o.m-a.o.m});
  var date=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}),h='<div class="td td7">';
  h+='<div class="td-top"><p class="td-date">'+esc(date)+'</p><h1>Today</h1><p class="td-quick"><button type="button" data-ext="prog"><span aria-hidden="true">🌃</span> Progress</button><button type="button" data-ext="find"><span aria-hidden="true">🔎</span> Find a word</button></p></div>';
  h+=contHTML();
  /* the front page has two things only: your pinned drills, and what is waiting to be reviewed */
  h+=pinHTML(data);
  if(SES)h+=sesHTML();else h+=revHTML(mis,due);
  h+='<p class="td-note"><span id="tdScan" hidden></span></p></div>';
  pg.innerHTML=h;scanNote();if(!scanning)setTimeout(scanNext,500)}
/* ---------- Continue (Dec 2026): the drill you had open last, at the place you left it (drillpack:where, so it follows the sync) ---------- */
function contW(){var W=jget(WK,null);if(!W||!W.f||!T(baseOf(W.f)))return null;return W}
function contHTML(){var W=contW();if(!W)return '';var b=baseOf(W.f),L=langOf(W.f),nm=nameOf(b),sub=[L&&L.label!==nm?L.label:'',W.l||'',W.x||''].filter(Boolean).join(' · ');
  return '<button type="button" class="td7-cont" data-cont="1"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span class="tx"><small>Continue</small><b>'+esc(nm)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</span><span class="go" aria-hidden="true">▸</span></button>'}
pg.addEventListener('click',function(e){if(!e.target.closest('[data-cont]'))return;var W=contW();if(W)goTo(W.f,W.r)});
/* ---------- focus: one tag (Grammar, Listening, ⏱ Quick …) whose drills come first in the lists and in sessions ---------- */
var FOCUS=lg('drillpack:shell:focus')||'',FOCN=['grammar','usage','words','listening','pron','writing','quick','silent'];
function fOk(f){var TG=window.__dpTags;return !FOCUS||!TG||TG.match(f,[FOCUS])}
function fFirst(a){if(!FOCUS)return a;return a.filter(function(x){return fOk(x.f)}).concat(a.filter(function(x){return !fOk(x.f)}))}
function focusHTML(){var TG=window.__dpTags;if(!TG)return '';
  return '<div class="td-focus" role="group" aria-label="Focus"><span class="tg-k">Focus</span><button type="button" class="tg-c" data-focus="" aria-pressed="'+!FOCUS+'">Off</button>'+
    FOCN.map(function(t){return '<button type="button" class="tg-c" data-focus="'+t+'" aria-pressed="'+(FOCUS===t)+'" title="'+esc(TG.HINT[t]||'')+'">'+esc(TG.label(t))+'</button>'}).join('')+'</div>'}
pg.addEventListener('click',function(e){var b=e.target.closest('[data-focus]');if(!b)return;FOCUS=b.dataset.focus;try{localStorage.setItem('drillpack:shell:focus',FOCUS)}catch(x){}renderToday()});
function fMark(f){return FOCUS&&fOk(f)?'<span class="tg-mark">'+esc(window.__dpTags.label(FOCUS))+'</span>':''}
function revHTML(mis0,due){mis0=fFirst(mis0);due=fFirst(due);var mis=mis0.filter(function(x){return misPass(x.f)}),sum=function(a,k){return a.reduce(function(s,x){return s+(+x.o[k]||0)},0)},
    totM0=sum(mis0,'m'),totM=sum(mis,'m'),totD=sum(due,'d'),totN=sum(due,'n'),filt=!!(MISF.l||(MISF.a!==''&&MISF.a!=null));
  var h='<section class="td7-rev"><h2 class="sec">To review</h2>'+focusHTML()+mlTodayHTML(),mlNow=mlStats(mlLoad()).now;
  if(!totM0&&!totD&&!totN)return h+(mlNow?'':scanList().some(function(x){return x.n===2})?'<div class="td-rev"><p class="td-look">Looking through your drills for reviews…</p></div>':'<div class="td-rev td6-ok"><p>Nothing waiting — no mistakes and nothing due ✓</p></div>')+'</section>';
  var list=function(arr,fn){var top=arr.slice(0,4),rest=arr.slice(4);return '<ul class="td-list">'+top.map(fn).join('')+'</ul>'+(rest.length?'<details class="rv-by"><summary>'+plural(rest.length,'more drill')+'</summary><ul class="td-list">'+rest.map(fn).join('')+'</ul></details>':'')};
  if(totM0)h+='<div class="td-rev td6-mis"><div class="rv-top"><div class="tx"><h2>Mistakes</h2><p>'+plural(totM,'mistake')+' to redo today in '+plural(mis.length,'drill')+(filt?' · filtered':'')+'</p></div>'+
    '<label class="ml-n" title="How many in one round"><select data-mlsel aria-label="Mistakes in one round">'+(function(){var s=mlSet().n,a=[10,20,30,50,0];if(a.indexOf(s)<0)a.unshift(s);return a.map(function(n){return '<option value="'+n+'"'+(n===s?' selected':'')+'>'+(n?n+' a round':'all')+'</option>'}).join('')})()+'</select></label>'+
    '<button type="button" class="td6-link" data-mfo="1" aria-expanded="'+!!(MISF.open||filt)+'">Filter</button><button type="button" class="td-btn" data-ses="redo"'+(totM?'':' disabled')+'>Redo '+(totM?mlRound(totM):'')+' ▸</button></div>'+
    (MISF.open||filt?misChips(mis0):'')+(totM?list(mis,function(x){return row(x.f,plural(x.o.m,'mistake'),'redo','Redo').replace(esc(nameOf(x.f)),esc(mlName(x.f)))}):'<p class="mf-none">No mistakes in this filter.</p>')+'</div>';
  if(totD||totN)h+='<div class="td-rev td7-due"><div class="rv-top"><div class="tx"><h2>'+(totD?'Due for review':'New cards waiting')+'</h2><p>'+[totD?plural(totD,'card')+' due':'',totN?totN+' new':''].filter(Boolean).join(' · ')+' in '+plural(due.length,'drill')+'</p></div>'+
    (totD?'<button type="button" class="td-btn" data-ses="due">Review ▸</button>':'')+'</div>'+list(due,function(x){return row(x.f,[x.o.d>0?x.o.d+' due':'',x.o.n>0?x.o.n+' new':''].filter(Boolean).join(' · '),'due',x.o.d>0?'Review':'Learn')})+'</div>';
  return h+'</section>'}
pg.addEventListener('click',function(e){var b=e.target.closest('[data-mfo]');if(!b)return;MISF.open=!MISF.open;if(!MISF.open){MISF.l='';MISF.a=''}jset('drillpack:shell:misf',MISF);renderToday()});
function row(fid,n,act,lab){var L=langOf(fid);
  return '<li><span class="ic" aria-hidden="true">'+iconOf(fid)+'</span><span class="nm"><b>'+esc(nameOf(fid))+fMark(fid)+'</b><small>'+(L&&L.label!==nameOf(fid)?esc(L.label)+' · ':'')+esc(n)+'</small></span>'+
    '<button type="button" class="td-btn g" data-'+act+'="'+esc(fid)+'">'+lab+'</button></li>'}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
/* ===== Today (Dec 2026 v3): mistakes first, then your pinned drills ===== */
function pinHTML(data){var a=pins(),by={};data.forEach(function(x){by[x.f]=x.o});
  var h='<section class="td6-pins"><div class="td6-h"><h2 class="sec">Pinned drills</h2>'+(a.length?'<button type="button" class="td6-link" data-pk="1">Edit pins</button>':'')+'</div>';
  if(!a.length)return h+'<button type="button" class="td6-empty" data-pk="1"><b>＋ Pin the drills you use most</b><small>They wait for you here with their reviews and mistakes, one tap away.</small></button></section>';
  return h+'<div class="td6-grid">'+a.map(function(b){var o=by[b]||{},L=langOf(b),nm=nameOf(b),bd='';
    if(o.m>0)bd+='<span class="bd m">'+plural(o.m,'mistake')+'</span>';if(o.d>0)bd+='<span class="bd d">'+o.d+' due</span>';
    return '<div class="td6-pin" data-pid="'+esc(b)+'"><button type="button" class="pmain" data-open="'+esc(b)+'"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span class="nm"><b>'+esc(nm)+'</b>'+
      (L&&L.label!==nm?'<small>'+esc(L.label)+'</small>':'')+(bd?'<span class="bds">'+bd+'</span>':'')+'</span></button>'+
      '<button type="button" class="punpin" data-unpin="'+esc(b)+'" title="Unpin" aria-label="Unpin '+esc(nm)+'">★</button></div>'}).join('')+
    '<button type="button" class="td6-add" data-pk="1"><span aria-hidden="true">＋</span> Pin a drill</button></div>'+(a.length>1?'<p class="td6-hint">Drag a card to change the order (on a phone: hold it, then drag).</p>':'')+'</section>'}
/* choose drills to pin: every drill, grouped by language, a star on each */
var pk=null;
function pickGroups(){var out=[],gi={};appIds().forEach(function(id){var t=T(id);if(!t||t===tb)return;
  if(t.hidden&&!GROUPS.some(function(g){return g.ms.some(function(m){return m[0]===id})}))return;var L=langOf(id),k=L?L.label:id;
  if(!(k in gi)){gi[k]=out.length;out.push({l:k,ids:[]})}out[gi[k]].ids.push(id)});return out}
function pickPaint(){if(!pk)return;var a=pins(),G=pickGroups(),q=(pk._q||'').toLowerCase(),list=pk.querySelector('.pk6-list');
  pk.querySelector('.pk6-n').textContent=a.length+' of '+MAXPIN+' pinned';
  var ord=(!q&&a.length>1)?'<h3>Order on Today</h3><ol class="pk6-ord">'+a.map(function(id,i){return '<li><span class="ic" aria-hidden="true">'+iconOf(id)+'</span><span class="nm">'+esc(nameOf(id))+'</span><button type="button" data-mv="'+esc(id)+'|-1"'+(i?'':' disabled')+' aria-label="Move up">↑</button><button type="button" data-mv="'+esc(id)+'|1"'+(i<a.length-1?'':' disabled')+' aria-label="Move down">↓</button></li>'}).join('')+'</ol>':'';
  list.innerHTML=ord+(G.map(function(g){var ids=g.ids.filter(function(id){return !q||(nameOf(id)+' '+g.l+' '+id).toLowerCase().indexOf(q)>=0});if(!ids.length)return '';
    var lastA=-1;ids.sort(function(x,y){return actOf(x)-actOf(y)});
    return '<h3>'+esc(g.l)+'</h3><ul>'+ids.map(function(id){var on=a.indexOf(id)>=0,nm=nameOf(id),ac=actOf(id),hd='';if(g.ids.length>3&&ac!==lastA){lastA=ac;hd='<li class="pk6-act">'+ACTN[ac]+'</li>'}
      return hd+'<li><button type="button" class="pk6-row" data-tg="'+esc(id)+'" aria-pressed="'+on+'"><span class="ic" aria-hidden="true">'+iconOf(id)+'</span><span class="nm">'+esc(nm)+'</span><span class="st" aria-hidden="true">'+(on?'★':'☆')+'</span></button></li>'}).join('')+'</ul>'}).join('')||'<p class="pk6-none">No drill matches.</p>')}
function pickOpen(){if(!pk){pk=D.createElement('div');pk.className='pk6-back';pk.hidden=true;
    pk.innerHTML='<div class="pk6" role="dialog" aria-modal="true" aria-labelledby="pk6t"><div class="pk6-top"><div><h2 id="pk6t">Pin drills</h2><small class="pk6-n"></small></div><button type="button" class="td-btn" data-pkx="1">Done</button></div>'+
      '<input type="search" class="pk6-q" placeholder="Find a drill…" aria-label="Find a drill"><div class="pk6-list"></div></div>';
    D.body.appendChild(pk);
    pk.addEventListener('click',function(e){if(e.target===pk||e.target.closest('[data-pkx]')){pickClose();return}var mv=e.target.closest('[data-mv]');if(mv){var p=mv.dataset.mv.split('|');movePin(p[0],+p[1]);return}var b=e.target.closest('[data-tg]');if(b){togglePin(b.dataset.tg);pickPaint();if(todayOn)renderToday()}});
    pk.querySelector('.pk6-q').addEventListener('input',function(e){pk._q=e.target.value;pickPaint()});
    pk.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();pickClose()}})}
  pk._q='';pk.querySelector('.pk6-q').value='';pickPaint();pk.hidden=false;D.body.classList.add('pk6-on');pk.querySelector('.pk6-list').scrollTop=0;
  setTimeout(function(){try{(matchMedia('(max-width:640px)').matches?pk.querySelector('[data-pkx]'):pk.querySelector('.pk6-q')).focus()}catch(e){}},30)}
function pickClose(){if(!pk||pk.hidden)return;pk.hidden=true;D.body.classList.remove('pk6-on');var b=pg.querySelector('[data-pk]');if(b)try{b.focus({preventScroll:true})}catch(e){}}
window.__dpPickPins=pickOpen;
pg.addEventListener('click',function(e){var p=e.target.closest('[data-pk]');if(p){pickOpen();return}
  var u=e.target.closest('[data-unpin]');if(u){e.stopPropagation();togglePin(u.dataset.unpin);renderToday()}});
/* ===== v6 (Dec 2026): mistake filters, Listen library, pin order ===== */
var ACTN=['Learn','Words','Listen','Write'];
function actOf(fid){if(/^case-/.test(fid))return 0;var b=baseOf(fid),L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0];return m&&m[3]!=null?m[3]:0}
var MISF=jget('drillpack:shell:misf',{l:'',a:''})||{l:'',a:''};
function misPass(f){var L=langOf(f);if(MISF.l&&(!L||L.id!==MISF.l))return false;if(MISF.a!==''&&MISF.a!=null&&String(actOf(f))!==String(MISF.a))return false;return true}
function misChips(all){var ls=[],li={},as={};all.forEach(function(x){var L=langOf(x.f);if(L&&!(L.id in li)){li[L.id]=1;ls.push(L)}as[actOf(x.f)]=1});
  if(ls.length<2&&Object.keys(as).length<2)return '';
  var h='<div class="mf" role="group" aria-label="Filter mistakes">';
  if(ls.length>1)h+='<button type="button" data-mfl="" aria-pressed="'+(!MISF.l)+'">All languages</button>'+ls.map(function(L){return '<button type="button" data-mfl="'+esc(L.id)+'" aria-pressed="'+(MISF.l===L.id)+'">'+esc(L.label)+'</button>'}).join('');
  var ak=Object.keys(as).sort();if(ak.length>1)h+='<span class="mf-sep" aria-hidden="true"></span><button type="button" data-mfa="" aria-pressed="'+(MISF.a===''||MISF.a==null)+'">All types</button>'+ak.map(function(a){return '<button type="button" data-mfa="'+a+'" aria-pressed="'+(String(MISF.a)===a)+'">'+ACTN[+a]+'</button>'}).join('');
  return h+'</div>'}
pg.addEventListener('click',function(e){var l=e.target.closest('[data-mfl]'),a=e.target.closest('[data-mfa]');if(!l&&!a)return;
  if(l)MISF.l=l.dataset.mfl;if(a)MISF.a=a.dataset.mfa;jset('drillpack:shell:misf',MISF);renderToday()});

/* ---------- pins: drag to reorder (mouse: drag; touch: hold, then drag) ---------- */
(function(){var drag=null,hold=0,sx=0,sy=0,moved=false,justDragged=0;
  function cards(){return [].slice.call(pg.querySelectorAll('.td6-pin'))}
  function start(c){drag={el:c};c.classList.add('dragging');pg.classList.add('pin-dragging');if(navigator.vibrate)try{navigator.vibrate(10)}catch(e){}}
  function over(x,y){var C=cards();for(var i=0;i<C.length;i++){var r=C[i].getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return C[i]}return null}
  function end(save){clearTimeout(hold);hold=0;if(!drag)return;var el=drag.el;el.classList.remove('dragging');pg.classList.remove('pin-dragging');drag=null;justDragged=Date.now();
    if(save){var order=cards().map(function(c){return c.dataset.pid});try{localStorage.setItem('drillpack:shell:pins',JSON.stringify(order))}catch(x){}paintPins();sesToast('Pin order saved')}}
  pg.addEventListener('pointerdown',function(e){var c=e.target.closest('.td6-pin');if(!c||e.target.closest('.punpin')||e.button>0)return;sx=e.clientX;sy=e.clientY;moved=false;
    if(e.pointerType==='mouse')drag=null;else hold=setTimeout(function(){start(c)},380);
    pg._pc=c});
  pg.addEventListener('pointermove',function(e){if(!pg._pc)return;var dx=e.clientX-sx,dy=e.clientY-sy;
    if(!drag){if(e.pointerType==='mouse'&&Math.abs(dx)+Math.abs(dy)>6&&e.buttons===1)start(pg._pc);else{if(Math.abs(dx)+Math.abs(dy)>8){clearTimeout(hold);hold=0}return}}
    moved=true;var t=over(e.clientX,e.clientY);if(t&&t!==drag.el){var C=cards();if(C.indexOf(t)>C.indexOf(drag.el))t.after(drag.el);else t.before(drag.el)}});
  pg.addEventListener('touchmove',function(e){if(drag)e.preventDefault()},{passive:false});
  addEventListener('pointerup',function(){if(pg._pc){pg._pc=null;end(moved)}});
  addEventListener('pointercancel',function(){if(pg._pc){pg._pc=null;end(false)}});
  pg.addEventListener('click',function(e){if(Date.now()-justDragged<350&&e.target.closest('.td6-pin')){e.stopPropagation();e.preventDefault()}},true);
  pg.addEventListener('contextmenu',function(e){if(e.target.closest('.td6-pin')&&(hold||drag))e.preventDefault()})})();
function movePin(id,d){var a=pins(),i=a.indexOf(id),j=i+d;if(i<0||j<0||j>=a.length)return;a.splice(j,0,a.splice(i,1)[0]);setPins(a);if(todayOn)renderToday();pickPaint()}

/* ---------- Listening library (Dec 2026 v2): category tabs + your pinned recordings; a tab opens its recordings in a drawer ---------- */
var LIB=null,LIBX=null,LIBSRC={zhl:1,zhl2:1,zhmy:1,zhpod:1,zhfog:1,zhalien:1,dehoer:1,rul:1};
window.__dpLibSrc=LIBSRC;
function libLoad(cb){if(LIBX){cb();return}fetch('listen-index.json').then(function(r){return r.json()}).then(function(d){LIBX=(d.items||[]).filter(function(x){return T(x.f)});cb()}).catch(function(){LIBX=[];cb()})}
function fmtD(s){s=Math.round(s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'):m+':'+String(x).padStart(2,'0')}
function fmtH(s){var h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?h+' h '+m+' min':m+' min'}
function libState(){var mk=jget('drillpack:shell:libdone',{})||{},PS={};
  return function(it){var k=it.f+'|'+it.p;if(mk[k])return {s:2,t:mk[k]};
    if(it.f==='rul'){var p=parseFloat(lg('drillpack:rul:ruLearn.pos.'+it.p));if(!(p>3))return {s:0};return {s:it.d&&p>=it.d*0.85?2:1,t:0,pos:p}}
    if(!PS[it.f])PS[it.f]=jget('drillpack:'+it.f+':dp-parts',{})||{};var r=PS[it.f][it.p];return r?{s:r.s===2?2:(r.s||r.c?1:0),t:r.t||0}:{s:0}}}
/* the category tabs: level for 播客, the coursebooks and audiobooks by name, the exam or series for Hören, audio / video for Аудирование */
var CATORD=['HSK 1–3','HSK 3','HSK 4','HSK 5+','HSK 样卷 · Sample papers','Native · intermediate','Native · hard','听力 1 · coursebook','听力 2 · coursebook','Audiobooks','Your story'];
var CATNOTE={'HSK 1–3':'播客 · slow scripted dialogues','HSK 3':'播客 · short recordings, slow','HSK 4':'播客 · dramas, announcements, talks','HSK 5+':'播客 · longer and more formal','HSK 样卷 · Sample papers':'播客 · listening tests of the official sample papers','Native · intermediate':'播客 · real podcasts, natural speed','Native · hard':'播客 · fast, news, interviews',
  '听力 1 · coursebook':'136 parts in 14 lessons','听力 2 · coursebook':'174 parts in 12 lessons','Audiobooks':'神秘的电话 · 外星人在上海','Your story':'雾中的第十三封信 · read by you'};
function libCat(it){if(it.f==='zhpod')return it.lv||'播客';if(it.f==='zhl')return '听力 1 · coursebook';if(it.f==='zhl2')return '听力 2 · coursebook';if(it.f==='zhmy'||it.f==='zhalien')return 'Audiobooks';if(it.f==='zhfog')return 'Your story';
  if(it.f==='dehoer')return it.lv||'Hören';if(it.f==='rul')return it.g==='Video'?'Videos':'Audio lessons';return nameOf(it.f)}
function libSub(it){if(it.f==='zhl'||it.f==='zhl2'||it.f==='dehoer')return it.g||'';if(it.f==='zhmy'||it.f==='zhalien')return nameOf(it.f);return ''}
function libGroups(){var out=[],by={};LIBX.forEach(function(it){var L=langOf(it.f);if(!L)return;if(!by[L.id]){by[L.id]={id:L.id,label:L.label,btn:L.btn,items:[]};out.push(by[L.id])}by[L.id].items.push(it)});return {list:out,by:by}}
var LPK='drillpack:shell:libpins';
function libPins(){var a=jget(LPK,[]);return Array.isArray(a)?a:[]}
function libPinToggle(k){var a=libPins(),i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.unshift(k);jset(LPK,a);return i<0}
/* playlists of pinned recordings: [{id, n:name, k:[recording keys]}] */
var LPL='drillpack:shell:libplists',PLAY=null,plBar=null;
function plAll(){var a=jget(LPL,[]);return Array.isArray(a)?a.filter(function(x){return x&&x.id&&Array.isArray(x.k)}):[]}
function plSave(a){jset(LPL,a)}
function plGet(id){return plAll().filter(function(x){return x.id===id})[0]||null}
function plEdit(id,fn){var a=plAll(),x=a.filter(function(y){return y.id===id})[0];if(!x)return null;fn(x,a);plSave(a);return x}
function plByK(){var m={};(LIBX||[]).forEach(function(it){m[it.f+'|'+it.p]=it});return m}
function plItems(x){var m=plByK();return x.k.map(function(k){return m[k]}).filter(Boolean)}
function plName(x){return x.n||'Playlist'}
function plMeta(x){var it=plItems(x);return it.length+(it.length===1?' recording':' recordings')+' · '+fmtH(it.reduce(function(a,b){return a+(b.d||0)},0))}
/* play: open the recording, press its Play, and go on to the next one when it has been listened to the end */
function plStart(id,i){var x=plGet(id);if(!x)return;var it=plItems(x);if(!it.length){sesToast('This playlist is empty');return}
  i=Math.max(0,Math.min(i||0,it.length-1));PLAY={id:id,i:i,ks:it.map(function(r){return r.f+'|'+r.p})};plPlayCur()}
function plPlayCur(){if(!PLAY)return;var m=plByK(),k=PLAY.ks[PLAY.i],it=m[k];if(!it){plStop();return}
  if(ldr&&!ldr.hidden)libDrawerClose(true);PLAY.min=Infinity;PLAY.cur=k;plPaint();libOpen(it.f,it.p);var b=baseOf(it.f),my=k;
  whenReady(b,function(w){return w.document.getElementById('au')},function(w){
    if(!w.__dpPlHook){w.__dpPlHook=1;var d=w.document;
      d.addEventListener('play',function(e){if(PLAY&&e.target&&e.target.id==='au')PLAY.min=Math.min(PLAY.min,e.target.currentTime||0)},true);
      d.addEventListener('ended',function(e){if(!PLAY||!e.target||e.target.id!=='au')return;var du=e.target.duration||0;
        if(PLAY.min<=Math.max(3,du*0.5))setTimeout(plNext,1200)},true)}
    setTimeout(function(){if(!PLAY||PLAY.cur!==my)return;try{var a=w.document.getElementById('au'),pm=w.document.getElementById('pm');
      if(a&&a.paused){if(pm)pm.click();else{var r=a.play();if(r&&r.catch)r.catch(function(){})}}}catch(e){}},700)})}
function plNext(){if(!PLAY)return;if(PLAY.i+1>=PLAY.ks.length){var x=plGet(PLAY.id);sesToast('Playlist finished'+(x?' · '+plName(x):''));plStop();return}PLAY.i++;plPlayCur()}
function plPrev(){if(!PLAY)return;if(PLAY.i>0)PLAY.i--;plPlayCur()}
function plStop(){PLAY=null;plPaint()}
function plPaint(){if(!PLAY){if(plBar){plBar.hidden=true;D.body.classList.remove('pl-on')}return}
  if(!plBar){plBar=D.createElement('div');plBar.className='plbar';plBar.setAttribute('role','region');plBar.setAttribute('aria-label','Playlist');var st=D.getElementById('stage');if(st&&st.parentNode)st.parentNode.insertBefore(plBar,st.nextSibling);else D.body.appendChild(plBar);
    plBar.addEventListener('click',function(e){var b=e.target.closest('[data-plb]');if(!b)return;var a=b.dataset.plb;if(a==='prev')plPrev();else if(a==='next')plNext();else if(a==='stop')plStop();else if(a==='list'&&PLAY)plOpenView(PLAY.id)})}
  var x=plGet(PLAY.id),it=plByK()[PLAY.ks[PLAY.i]];
  plBar.innerHTML='<button type="button" class="plb-i" data-plb="list" title="Show the playlist"><span class="plb-n">♫ '+esc(x?plName(x):'Playlist')+' · '+(PLAY.i+1)+' / '+PLAY.ks.length+'</span><b>'+esc(it?(it.t||it.e):'')+'</b></button>'+
    '<button type="button" data-plb="prev" aria-label="Previous recording"'+(PLAY.i?'':' disabled')+'>⏮</button><button type="button" data-plb="next" aria-label="Next recording">⏭</button><button type="button" data-plb="stop" aria-label="Stop the playlist">✕</button>';
  plBar.hidden=false;D.body.classList.add('pl-on')}
window.__dpPlay=function(){return PLAY};
function libOpenLang(lang){var last=jget('drillpack:shell:liblang',null);LIB={lang:lang||last||'g-zh',cat:null,q:'',st:''};MLV=null;EXT=null;setToday(true)}
window.__dpLib=libOpenLang;
function flagOf(L){return L&&L.btn&&L.btn.querySelector('.ic')?L.btn.querySelector('.ic').innerHTML:''}
function libRender(){if(!window.__dpLibOn){window.__dpLibOn=1;setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}
  if(!LIBX){pg.innerHTML='<div class="td lib"><p class="td-date">Listening library</p><h1>Loading…</h1></div>';libLoad(function(){if(LIB&&todayOn)renderToday()});return}
  var G=libGroups();if(!G.list.length){pg.innerHTML='<div class="td lib"><h1>Listen</h1><p>No recordings found.</p></div>';return}
  if(!G.by[LIB.lang])LIB.lang=G.list[0].id;jset('drillpack:shell:liblang',LIB.lang);
  var g=G.by[LIB.lang],st=libState();g.items.forEach(function(it){var o=st(it);it._s=o.s;it._t=o.t||0;it._c=libCat(it)});
  var cats=[],ci={};g.items.forEach(function(it){if(!(it._c in ci)){ci[it._c]={n:it._c,items:[]};cats.push(ci[it._c])}ci[it._c].items.push(it)});
  cats.sort(function(a,b){var A=CATORD.indexOf(a.n),B=CATORD.indexOf(b.n);return (A<0?99:A)-(B<0?99:B)});
  var h='<div class="td lib lib2"><div class="td-top"><div><p class="td-date">Listening library</p><h1>Listen</h1></div></div>'+(window.__dpSave?window.__dpSave.sum():'');
  if(G.list.length>1)h+='<div class="lib-langs" role="tablist" aria-label="Language">'+G.list.map(function(x){return '<button type="button" role="tab" data-lib-lang="'+esc(x.id)+'" aria-selected="'+(x.id===g.id)+'"><span class="ic" aria-hidden="true">'+flagOf(x)+'</span>'+esc(x.label)+'</button>'}).join('')+'</div>';
  /* 1. the category tabs */
  h+='<h2 class="sec">Categories</h2><div class="lib-cats">'+cats.map(function(c){var done=c.items.filter(function(it){return it._s===2}).length,tot=c.items.reduce(function(a,it){return a+it.d},0),pc=Math.round(done*100/c.items.length);
    return '<button type="button" class="lib-cat" data-cat="'+esc(c.n)+'"><b>'+esc(c.n)+'</b><small>'+(CATNOTE[c.n]?esc(CATNOTE[c.n])+' · ':'')+c.items.length+' · '+fmtH(tot)+'</small><span class="lib-pc" aria-label="'+done+' of '+c.items.length+' done"><i style="width:'+pc+'%"></i></span><span class="lib-cn">'+(done?done+' / '+c.items.length+' done':'not started')+'</span></button>'}).join('')+'</div>';
  /* 2. your playlists */
  var PLs=plAll();h+='<h2 class="sec">Playlists'+(PLs.length?' <small>'+PLs.length+'</small>':'')+'</h2><div class="pl-grid">'+PLs.map(function(x){var n=plItems(x).length;
    return '<div class="pl-card'+(PLAY&&PLAY.id===x.id?' on':'')+'"><button type="button" class="pl-open" data-pl="'+esc(x.id)+'"><b>'+esc(plName(x))+'</b><small>'+esc(plMeta(x))+'</small></button><button type="button" class="pl-play" data-plplay="'+esc(x.id)+'" aria-label="Play '+esc(plName(x))+'"'+(n?'':' disabled')+'>▶</button></div>'}).join('')+
    '<button type="button" class="pl-new" data-plnew="1">＋ New playlist</button></div>';
  /* 3. your pinned recordings */
  var P=libPins(),byK={};LIBX.forEach(function(it){byK[it.f+'|'+it.p]=it});var mine=P.map(function(k){return byK[k]}).filter(function(it){return it&&langOf(it.f)&&langOf(it.f).id===g.id});
  h+='<h2 class="sec">Pinned recordings</h2>';
  h+=mine.length?'<ul class="lib-list lib-pinned">'+mine.map(function(it){if(it._c==null){var o=st(it);it._s=o.s;it._c=libCat(it)}return libRow(it,true,true)}).join('')+'</ul>':
    '<p class="lib-empty">Open a category and tap ☆ next to a recording to keep it here.</p>';
  h+='</div>';pg.innerHTML=h;pg._libcats=ci;if(LIB.cat&&ci[LIB.cat]&&(!ldr||ldr.hidden))libDrawer(LIB.cat)}
/* official HSK levels (listen-index.json "h", from tools/hsk3/grade.py): how much of a Chinese recording is within your level */
function hkLv(){var l=+jget('drillpack:shell:hsklv',2);return l>=1&&l<=6?l:2}
function hkTxt(it){if(!it.h)return '';var l=hkLv(),p=it.h[l-1],ab=100-p;
  return ' · <span class="hk hk'+(ab<=12?0:ab<=22?1:2)+'" title="'+p+' % of the words are within HSK '+(l>1?'1–'+l:'1')+' (official list)">'+ab+' % above HSK '+l+'</span>'}
function libRow(it,showCat,canAdd){var pinned=libPins().indexOf(it.f+'|'+it.p)>=0,S=['○','◐','✓'][it._s]||'○';
  return '<li class="s'+it._s+'"><button type="button" class="lib-row" data-lp="'+esc(it.f+'|'+it.p)+'"><span class="st" aria-label="'+['New','Started','Done'][it._s]+'">'+S+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b>'+(it.e&&it.t?'<small>'+esc(it.e)+'</small>':'')+
    '<small class="mt">'+esc(it.p)+(showCat?' · '+esc(it._c):'')+hkTxt(it)+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button>'+
    (canAdd?'<button type="button" class="lib-add" data-pladd="'+esc(it.f+'|'+it.p)+'" title="Add to a playlist" aria-label="Add '+esc(it.t||it.e)+' to a playlist">＋</button>':'')+
    (window.__dpSave?window.__dpSave.row(it.f+'|'+it.p):'')+
    '<button type="button" class="lib-pin" data-lpin="'+esc(it.f+'|'+it.p)+'" aria-pressed="'+pinned+'" title="'+(pinned?'Unpin':'Pin')+'" aria-label="'+(pinned?'Unpin ':'Pin ')+esc(it.t||it.e)+'">'+(pinned?'★':'☆')+'</button></li>'}
/* the drawer: one category's recordings */
var ldr=null;
function ldrMake(){if(ldr)return;ldr=D.createElement('div');ldr.className='ldr-back';ldr.hidden=true;D.body.appendChild(ldr);
    ldr.addEventListener('click',function(e){if(e.target===ldr||e.target.closest('[data-ldx]')){libDrawerClose();return}
      if(plClick(e))return;
      var s=e.target.closest('[data-lst]');if(s){LIB.st=s.dataset.lst;libDrawerList();ldr.querySelectorAll('[data-lst]').forEach(function(b){b.setAttribute('aria-pressed',String(b===s))});return}
      var hk=e.target.closest('[data-lhk]');if(hk){jset('drillpack:shell:hsklv',+hk.dataset.lhk);ldr.querySelectorAll('[data-lhk]').forEach(function(b){b.setAttribute('aria-pressed',String(b===hk))});libDrawerList();ldr._dirty=1;return}
      var hs=e.target.closest('[data-lhks]');if(hs){LIB.hs=!LIB.hs;hs.setAttribute('aria-pressed',String(!!LIB.hs));libDrawerList();return}
      var pn=e.target.closest('[data-lpin]');if(pn){var on=libPinToggle(pn.dataset.lpin);pn.setAttribute('aria-pressed',String(on));pn.textContent=on?'★':'☆';pn.title=on?'Unpin':'Pin';sesToast(on?'Pinned':'Unpinned');ldr._dirty=1;return}
      var r=e.target.closest('[data-lp]');if(r){var a=r.dataset.lp.split('|');libDrawerClose(true);libOpen(a[0],a.slice(1).join('|'))}});
    ldr.addEventListener('input',function(e){if(e.target.closest('.ldr-q')){LIB.q=e.target.value;libDrawerList()}});
    ldr.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();libDrawerClose();return}
      if(e.key==='Enter'&&e.target.closest('.pl-name')){e.preventDefault();var b=ldr.querySelector('[data-plmk],[data-plrnok]');if(b)b.click()}})}
function ldrShow(html){ldrMake();ldr.innerHTML='<div class="ldr" role="dialog" aria-modal="true">'+html+'</div>';ldr.hidden=false;D.body.classList.add('ldr-on');
  setTimeout(function(){try{var f=ldr.querySelector('.pl-name')||ldr.querySelector('.ldr-x');f.focus({preventScroll:true})}catch(e){}},30)}
function ldrTop(t,sub){return '<div class="ldr-grip" aria-hidden="true"></div><div class="ldr-top"><div><h2>'+esc(t)+'</h2>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div><button type="button" class="ldr-x" data-ldx="1" aria-label="Close">✕</button></div>'}
function libDrawer(cat){var c=pg._libcats&&pg._libcats[cat];if(!c)return;LIB.cat=cat;ldrMake();ldr._mode='cat';
  var done=c.items.filter(function(it){return it._s===2}).length;LIB.q='';
  ldr.innerHTML='<div class="ldr" role="dialog" aria-modal="true" aria-label="'+esc(cat)+'"><div class="ldr-grip" aria-hidden="true"></div><div class="ldr-top"><div><h2>'+esc(cat)+'</h2><small>'+c.items.length+' recordings · '+fmtH(c.items.reduce(function(a,it){return a+it.d},0))+' · '+done+' done</small></div><button type="button" class="ldr-x" data-ldx="1" aria-label="Close">✕</button></div>'+
    '<div class="ldr-f">'+(c.items.length>12?'<input type="search" class="ldr-q lib-q" placeholder="Find a title…" aria-label="Find a title">':'')+'<div class="lib-st" role="group" aria-label="Status">'+[['','All'],['0','New'],['1','Started'],['2','Done']].map(function(x){return '<button type="button" data-lst="'+x[0]+'" aria-pressed="'+((LIB.st||'')===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'+(c.items.some(function(it){return it.h})?'<div class="lib-st lib-hk" role="group" aria-label="My HSK level"><span class="lib-hkl">My level · HSK</span>'+[1,2,3,4,5,6].map(function(l){return '<button type="button" data-lhk="'+l+'" aria-pressed="'+(hkLv()===l)+'">'+l+'</button>'}).join('')+'<button type="button" class="lib-hks" data-lhks="1" aria-pressed="'+!!LIB.hs+'" title="Sort by the share of words above your level">Easiest first</button></div>':'')+(window.__dpSave?window.__dpSave.cat(LIB.lang+'|'+cat,c.items.map(function(it){return it.f+'|'+it.p})):'')+'</div><div class="ldr-list"></div></div>';
  ldr._c=c;ldr._mode='cat';ldr.hidden=false;D.body.classList.add('ldr-on');libDrawerList();ldr.querySelector('.ldr-list').scrollTop=0;
  setTimeout(function(){try{ldr.querySelector('.ldr-x').focus({preventScroll:true})}catch(e){}},30)}
function libDrawerList(){var c=ldr._c,q=(LIB.q||'').toLowerCase().trim(),out=ldr.querySelector('.ldr-list');
  var it=c.items.filter(function(x){if(LIB.st&&String(x._s)!==LIB.st)return false;if(q&&(x.t+' '+x.e+' '+x.g+' '+x.p).toLowerCase().indexOf(q)<0)return false;return true});
  if(!it.length){out.innerHTML='<p class="lib-none">Nothing matches.</p>';return}
  if(LIB.hs){var hl=hkLv()-1;it=it.slice().sort(function(a,b){return (b.h?b.h[hl]:-1)-(a.h?a.h[hl]:-1)})}
  var G=[],gi={};it.forEach(function(x){var s=libSub(x);if(!(s in gi)){gi[s]=G.length;G.push({s:s,l:[]})}G[gi[s]].l.push(x)});
  out.innerHTML=G.map(function(g){return (g.s?'<h3>'+esc(g.s)+' <small>'+g.l.length+'</small></h3>':'')+'<ul class="lib-list">'+g.l.map(function(x){return libRow(x,false)}).join('')+'</ul>'}).join('')}
function libDrawerClose(keep){if(!ldr||ldr.hidden)return;ldr.hidden=true;D.body.classList.remove('ldr-on');if(!keep){LIB.cat=null;if(ldr._dirty&&todayOn&&LIB)renderToday()}ldr._dirty=0;ldr._mode=null}
/* the playlist sheets: one playlist · add a recording to playlists · new / rename · add recordings to a playlist */
function plRowHTML(it,i,n){return '<li><button type="button" class="lib-row" data-plgo="'+i+'"><span class="st pl-no">'+(i+1)+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b><small class="mt">'+esc(it.p)+' · '+esc(libCat(it))+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button>'+
  '<span class="pl-ed"><button type="button" data-plmv="-1" data-i="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button type="button" data-plmv="1" data-i="'+i+'" aria-label="Move down"'+(i<n-1?'':' disabled')+'>↓</button><button type="button" data-plrm="'+i+'" aria-label="Remove from the playlist">✕</button></span></li>'}
function plOpenView(id){var x=plGet(id);if(!x){libDrawerClose();return}var it=plItems(x);
  if(it.length!==x.k.length)plEdit(id,function(y){var m=plByK();y.k=y.k.filter(function(k){return m[k]})});
  ldrShow(ldrTop(plName(x),plMeta(x))+'<div class="ldr-f pl-act"><button type="button" class="pl-go" data-plgo="0"'+(it.length?'':' disabled')+'>▶ Play</button><button type="button" data-plshuf="1"'+(it.length>1?'':' disabled')+'>⇄ Shuffle</button><button type="button" data-pladdto="1">＋ Add recordings</button><button type="button" data-plren="1">Rename</button><button type="button" class="pl-del" data-pldel="1">Delete</button></div>'+
    '<div class="ldr-list">'+(it.length?'<ul class="lib-list pl-list">'+it.map(function(r,i){return plRowHTML(r,i,it.length)}).join('')+'</ul>':'<p class="lib-empty">No recordings yet. Tap “＋ Add recordings”, or ＋ next to a pinned recording.</p>')+'</div>');
  ldr._mode='pl';ldr._pl=id;ldr.querySelector('.ldr').setAttribute('aria-label',plName(x))}
function plNameSheet(title,val,btn,attr,sub){ldrShow(ldrTop(title,sub)+'<div class="ldr-f pl-nm"><input type="text" class="pl-name lib-q" maxlength="60" placeholder="Playlist name" aria-label="Playlist name" value="'+esc(val||'')+'"><button type="button" class="pl-go" '+attr+'>'+btn+'</button></div>')}
function plNew(addK){ldr&&(ldr._addK=null);plNameSheet('New playlist','','Create','data-plmk="1"',addK?'The recording will be added to it':'');ldr._mode='plnew';ldr._addK=addK||null}
function plAddSheet(k){var it=plByK()[k],P=plAll();
  ldrShow(ldrTop('Add to a playlist',it?(it.t||it.e):'')+'<div class="ldr-list">'+(P.length?'<ul class="lib-list pl-pick">'+P.map(function(x){var on=x.k.indexOf(k)>=0;
    return '<li><button type="button" class="lib-row" data-plt="'+esc(x.id)+'" aria-pressed="'+on+'"><span class="st">'+(on?'✓':'＋')+'</span><span class="nm"><b>'+esc(plName(x))+'</b><small class="mt">'+esc(plMeta(x))+'</small></span></button></li>'}).join('')+'</ul>':'')+
    '<button type="button" class="pl-new" data-plnew="1">＋ New playlist</button></div>');ldr._mode='pladd';ldr._addK=k;ldr.querySelector('.ldr').setAttribute('aria-label','Add to a playlist')}
function plAddTo(id){var x=plGet(id);if(!x)return;var m=plByK(),P=libPins().map(function(k){return m[k]}).filter(Boolean);
  ldrShow(ldrTop('Add to '+plName(x),'Your pinned recordings')+'<div class="ldr-list">'+(P.length?'<ul class="lib-list pl-pick">'+P.map(function(it){var k=it.f+'|'+it.p,on=x.k.indexOf(k)>=0;
    return '<li><button type="button" class="lib-row" data-plt2="'+esc(k)+'" aria-pressed="'+on+'"><span class="st">'+(on?'✓':'＋')+'</span><span class="nm"><b>'+esc(it.t||it.e)+'</b><small class="mt">'+esc(it.p)+' · '+esc(libCat(it))+'</small></span><span class="dur">'+fmtD(it.d)+'</span></button></li>'}).join('')+'</ul>':'<p class="lib-empty">Pin recordings first: open a category and tap ☆.</p>')+
    '<div class="pl-done"><button type="button" class="pl-go" data-plback="1">Done</button></div></div>');ldr._mode='pladdto';ldr._pl=id}
function plClick(e){var t=e.target,b;if(!ldr||!ldr._mode||ldr._mode==='cat')return false;var id=ldr._pl;
  if((b=t.closest('[data-plmk]'))){var v=(ldr.querySelector('.pl-name').value||'').trim()||'Playlist '+(plAll().length+1),nx={id:'pl'+Date.now().toString(36),n:v,k:ldr._addK?[ldr._addK]:[]},a=plAll();a.push(nx);plSave(a);ldr._dirty=1;
    sesToast(ldr._addK?'Added to '+v:'Playlist created');if(ldr._addK)libDrawerClose();else plOpenView(nx.id);return true}
  if(t.closest('[data-plnew]')){plNew(ldr._mode==='pladd'?ldr._addK:null);return true}
  if((b=t.closest('[data-plt]'))){var on;plEdit(b.dataset.plt,function(x){var i=x.k.indexOf(ldr._addK);if(i>=0)x.k.splice(i,1);else x.k.push(ldr._addK);on=i<0});ldr._dirty=1;plAddSheet(ldr._addK);sesToast(on?'Added':'Removed');return true}
  if((b=t.closest('[data-plt2]'))){var k=b.dataset.plt2,on2;plEdit(id,function(x){var i=x.k.indexOf(k);if(i>=0)x.k.splice(i,1);else x.k.push(k);on2=i<0});ldr._dirty=1;b.setAttribute('aria-pressed',String(on2));b.querySelector('.st').textContent=on2?'✓':'＋';return true}
  if(t.closest('[data-plback]')){plOpenView(id);return true}
  if((b=t.closest('[data-plgo]'))){plStart(id,+b.dataset.plgo);return true}
  if(t.closest('[data-plshuf]')){var x=plGet(id);if(x){var ks=plItems(x).map(function(r){return r.f+'|'+r.p});for(var i=ks.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=ks[i];ks[i]=ks[j];ks[j]=tmp}
    if(ks.length){PLAY={id:id,i:0,ks:ks};plPlayCur()}}return true}
  if((b=t.closest('[data-plmv]'))){var i0=+b.dataset.i,d=+b.dataset.plmv;plEdit(id,function(x){var j=i0+d;if(j<0||j>=x.k.length)return;var q=x.k[i0];x.k[i0]=x.k[j];x.k[j]=q});ldr._dirty=1;plOpenView(id);
    var f=ldr.querySelector('[data-plmv="'+d+'"][data-i="'+(i0+d)+'"]');if(f&&!f.disabled)try{f.focus({preventScroll:false})}catch(e){}return true}
  if((b=t.closest('[data-plrm]'))){plEdit(id,function(x){x.k.splice(+b.dataset.plrm,1)});ldr._dirty=1;plOpenView(id);sesToast('Removed from the playlist');return true}
  if(t.closest('[data-pladdto]')){plAddTo(id);return true}
  if(t.closest('[data-plren]')){var x2=plGet(id);plNameSheet('Rename playlist',x2?plName(x2):'','Save','data-plrnok="1"');ldr._mode='plren';ldr._pl=id;return true}
  if(t.closest('[data-plrnok]')){var v2=(ldr.querySelector('.pl-name').value||'').trim();if(v2)plEdit(id,function(x){x.n=v2});ldr._dirty=1;plOpenView(id);if(PLAY&&PLAY.id===id)plPaint();return true}
  if((b=t.closest('[data-pldel]'))){if(b.dataset.sure){var a2=plAll().filter(function(x){return x.id!==id});plSave(a2);if(PLAY&&PLAY.id===id)plStop();ldr._dirty=1;libDrawerClose();sesToast('Playlist deleted');}
    else{b.dataset.sure='1';b.textContent='Tap again to delete';b.classList.add('sure')}return true}
  return false}
window.__dpOpenRec=function(f,p){libOpen(f,p)};   /* used by 语料 / Echt / Живая речь → "Open the recording" */
window.__dpOpenSec=function(f,sec){if(todayOn)setToday(false);openFid(f,false);if(sec)whenReady(f,function(w){return typeof w.__dpJump==='function'},function(w){try{w.__dpJump(sec)}catch(e){}})};   /* 💡 card → ▶ Practise: open a drill at one section */
function libOpen(f,p){var b=baseOf(f);openFid(f,false);
  if(f==='rul')whenReady(b,function(w){return w.document.getElementById('lessonList')},function(w){w.location.hash='#l/'+encodeURIComponent(p)});
  else whenReady(b,function(w){var s=w.document.getElementById('psel');return s&&s.options.length>1},function(w){var s=w.document.getElementById('psel');
    if(w.document.getElementById('allparts')||/^#p/.test(w.location.hash||'')){w.location.hash='#p'+p;
      /* drills without hash routing (Deutsch → Hören): pick the part in the list as well */
      setTimeout(function(){try{if(s.value!==p){s.value=p;s.dispatchEvent(new Event('change',{bubbles:true}))}}catch(e){}},300);return}
    s.value=p;s.dispatchEvent(new Event('change',{bubbles:true}))})}
addEventListener('drillpack:switch',function(){if(ldr&&!ldr.hidden)libDrawerClose(true)});
pg.addEventListener('click',function(e){if(!LIB)return;
  var lg_=e.target.closest('[data-lib-lang]');if(lg_){LIB={lang:lg_.dataset.libLang,cat:null,q:'',st:''};renderToday();return}
  var c=e.target.closest('[data-cat]');if(c){libDrawer(c.dataset.cat);return}
  var pn=e.target.closest('[data-lpin]');if(pn){libPinToggle(pn.dataset.lpin);renderToday();return}
  var q;if((q=e.target.closest('[data-pladd]'))){plAddSheet(q.dataset.pladd);return}
  if((q=e.target.closest('[data-plplay]'))){plStart(q.dataset.plplay,0);return}
  if((q=e.target.closest('[data-pl]'))){plOpenView(q.dataset.pl);return}
  if(e.target.closest('[data-plnew]')){plNew(null);return}
  var r=e.target.closest('[data-lp]');if(r){var a=r.dataset.lp.split('|');libOpen(a[0],a.slice(1).join('|'))}});
function whenReady(id,test,fn){var n=0;(function poll(){var f=frameOf(id),w=null,ok=false;try{w=f&&f.contentWindow;ok=!!(w&&w.document.readyState==='complete'&&test(w))}catch(e){}
  if(ok){setTimeout(function(){fn(w)},80);return}if(++n<120)setTimeout(poll,100)})()}
pg.addEventListener('click',function(e){var x=e.target.closest('[data-ext]');if(x){openExt(x.dataset.ext);return}if(e.target.closest('[data-home]'))window.__dpToday()});
/* open a drill and start its review (or its new cards) right away */
function startDue(fid){openFid(fid,false);if(!/^case-/.test(fid))whenReady(baseOf(fid),function(w){return typeof w.__dpStartDue==='function'},function(w){try{w.__dpStartDue()}catch(e){}})}
function openFid(fid,redo){var b=baseOf(fid),k=fid!==b?String(fid).split('-')[0]:null,t=T(b);if(!t)return;t.click();
  if(k)whenReady(b,function(w){return w.document.querySelector('[data-dp-alt="'+k+'"]')},function(w){var x=w.document.querySelector('[data-dp-alt="'+k+'"]');if(x)x.click()});
  else if(redo)whenReady(b,function(w){return w.__mgate},function(w){try{w.__mgate.start()}catch(e){}})}
pg.addEventListener('click',function(e){var g=e.target.closest('[data-go]'),nw=e.target.closest('[data-new]');if(g&&pg._w){goTo(pg._w.f,pg._w.r);return}if(nw&&pg._new){var it=pg._new[+nw.dataset.new];if(it)itemGo(it);return}
  var o=e.target.closest('[data-open]'),r=e.target.closest('[data-redo]'),l=e.target.closest('[data-lang]');
  var du=e.target.closest('[data-due]');
  if(du)startDue(du.dataset.due);else if(o)openFid(o.dataset.open,false);else if(r)mlStartReview({f:r.dataset.redo,from:'today'});else if(l){var b=T(l.dataset.lang);if(b){if(b.getAttribute('aria-selected')==='true')setToday(false);else b.click()}}});
/* which page of the home screen is open: the bar at the top, the side menu and the window title all say the same */
var lastPage='';
function pageTick(){var p=page();if(p===lastPage)return;lastPage=p;D.title=PAGEN[p]+' · Language Drills';crumbs();pageEv();setTimeout(function(){if(window.__dpSidePaint)window.__dpSidePaint()},0)}
function pageEv(){pillName();try{dispatchEvent(new Event('drillpack:page'))}catch(e){}}
/* phone: the pill in the bar names the page you are on (Progress, Listening library …), not always "Today" (Dec 2026) */
function pillName(){if(!todayOn)return;var s=D.querySelector('#lp .lpt'),n=PAGEN[page()];if(s&&n&&s.textContent!==n)s.textContent=n}
(function(){var s=D.querySelector('#lp .lpt');if(s)new MutationObserver(pillName).observe(s,{childList:true,characterData:true,subtree:true})})();   /* back.js notes the step */
function setToday(on){lastPage='';todayOn=!!on;pg.hidden=!on;D.body.classList.toggle('dp-today',todayOn);tb.setAttribute('aria-pressed',String(todayOn));
  if(on){renderToday();pg.scrollTop=0;try{pg.focus({preventScroll:true})}catch(e){}}
  else{var f=curFrame();if(f)D.title=f.title}
  render();pageEv()}
/* ===== interface upgrade (Nov 2026), in the bundle: Today reads every drill, today's session, pinned drills ===== */
window.__dpNameOf=nameOf;window.__dpLangOf=langOf;
/* ---------- 2a. Today knows every drill: drills with saved progress are opened quietly in the background
   (once a day, or after 6 hours) so their reviews and mistakes are counted without you opening them ---------- */
var scanBox=D.createElement('div');scanBox.setAttribute('aria-hidden','true');scanBox.inert=true;
scanBox.style.cssText='position:fixed;left:-30000px;top:0;width:1100px;height:800px;opacity:0;pointer-events:none;overflow:hidden';D.body.appendChild(scanBox);
var scanning=null,scanned={},scanLeft=0;
function sumRaw(fid){try{return JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){return null}}
/* drills whose cards (also) live in another drill's storage: words marked in the listenings, saved phrases, shared preposition progress */
var ALSO={rudeprep:['prep-rude:'],zhkarten:['zhl:zhl-words','zhl2:zhl-words','zhmy:zhl-words','zhpod:zhl-words','zhfog:zhl-words','zhalien:zhl-words','phrases:zh'],dekarten:['dehoer:dh-words','phrases:de'],rul:['phrases:ru']};
function hasProgress(fid){var S=window.__dpStore;try{if(S&&S.keys)return S.keys('drillpack:'+fid+':').length>0||(ALSO[fid]||[]).some(function(k){return S.keys('drillpack:'+k).length>0})}catch(e){}
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('drillpack:'+fid+':')===0)return true}}catch(e){}return false}
function scanFids(){var a=appIds(),out=a.slice();a.forEach(function(id){['case'].forEach(function(k){var f=k+'-'+id;if(hasProgress(f))out.push(f)})});return out}
function needs(fid){if(scanned[fid]||frameOf(fid))return false;  var o=sumRaw(fid),now=Date.now();
  if(hasProgress(fid)&&(!o||!o.u||o.v!==2||dayKey(new Date(o.u))!==dayKey(new Date())||now-o.u>6*36e5))return 2;
  if(!/^case-/.test(fid)&&!lg('drillpack:shell:idx:'+fid)){var c=navigator.connection;if(c&&c.saveData)return false;return 1}
  return false}
function scanList(){return scanFids().map(function(f){return {f:f,n:needs(f)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n})}
var SCANPRE='<script>window.__dpScan=1;try{HTMLMediaElement.prototype.play=function(){return Promise.resolve()};if(window.speechSynthesis)speechSynthesis.speak=function(){};window.focus=function(){};HTMLElement.prototype.focus=function(){}}catch(e){}<\/script>';
function scanNext(){if(scanning||!todayOn||!window.__dpMake)return;var L=scanList();scanLeft=L.filter(function(x){return x.n===2}).length;
  if(!L.length){scanNote();return}var x=L[0],fid=x.f,t0=Date.now(),f=D.createElement('iframe');scanning=fid;f.tabIndex=-1;f.title='';scanBox.appendChild(f);scanNote();
  var end=function(){if(scanning!==fid)return;scanning=null;scanned[fid]=1;try{f.src='about:blank'}catch(e){}f.remove();if(todayOn){renderToday();setTimeout(scanNext,250)}};
  window.__dpMake(fid,SCANPRE).then(function(h){f.srcdoc=h},end);
  (function poll(){if(scanning!==fid)return;var o=sumRaw(fid),ix=null;try{ix=JSON.parse(lg('drillpack:shell:idx:'+fid)||'null')}catch(e){}
    var okS=x.n!==2||(o&&o.u>=t0),okI=/^case-/.test(fid)||(ix&&ix.at>=t0);
    if((okS&&okI)||Date.now()-t0>14000){end();return}setTimeout(poll,300)})()}
/* progress for these drills just arrived from another device: count their reviews and mistakes again */
window.__dpRescan=function(fids){(fids||[]).forEach(function(f){delete scanned[f];['case'].forEach(function(k){delete scanned[k+'-'+f]})});if(todayOn){renderToday();setTimeout(scanNext,300)}};
/* words or phrases marked in a listening: the word-card drills count again the next time Today is open */
addEventListener('dp-marks',function(e){var k=String(e.detail||'');[['zhkarten',/zhl-words|phrases:zh/],['dekarten',/dh-words|phrases:de/],['rul',/phrases:ru/]].forEach(function(r){if(!r[1].test(k))return;delete scanned[r[0]];var o=sumRaw(r[0]);if(o){o.u=0;jset('drillpack:shell:sum:'+r[0],o)}})});
function scanNote(){var n=D.getElementById('tdScan');if(!n)return;n.textContent=scanLeft?'Checking '+scanLeft+' drill'+(scanLeft>1?'s':'')+' for reviews…':'';n.hidden=!scanLeft}

/* ---------- 2b. one button: today's session — reviews and mistakes from every language, mixed, about 15 minutes ---------- */
var SES=null,sesBar=null,SESMIN=15;
function sesSteps(only){var F=allFids(),steps=[];
  F.forEach(function(f){var o=sumOf(f)||{};if(o.d>0&&only!=='redo')steps.push({f:f,k:'due',n:o.d});});
  var by={},order=[];steps.forEach(function(s){var L=langOf(s.f),id=L?L.id:s.f;if(!by[id]){by[id]=[];order.push(id)}by[id].push(s)});
  order.forEach(function(id){by[id].sort(function(a,b){return (a.k===b.k?0:a.k==='due'?-1:1)||b.n-a.n})});
  order.sort(function(a,b){return by[b].reduce(function(s,x){return s+x.n},0)-by[a].reduce(function(s,x){return s+x.n},0)});
  var out=[],more=true;for(var r=0;more;r++){more=false;order.forEach(function(id){if(by[id][r]){out.push(by[id][r]);more=true}})}
  out=fFirst(out);
  return out.slice(0,only?30:12)}
function sesHTML(){var S=sesSteps(),mlN=mlRound(mlDueN());
  if(SES)return '<div class="td-ses on"><span class="ses-ic" aria-hidden="true">▶</span><div class="tx"><b>Today’s session is running</b><small>Step '+(SES.i+1)+' of '+SES.q.length+' · '+fmtLeft()+' left</small></div><button type="button" class="td-btn" data-ses="resume">Resume</button><button type="button" class="td-btn g" data-ses="stop">End</button></div>';
  if(!S.length&&!mlN)return '';
  var nd=S.filter(function(s){return s.k==='due'}).reduce(function(a,s){return a+s.n},0),nm=mlN,
      langsN={};S.forEach(function(s){var L=langOf(s.f);langsN[L?L.label:s.f]=1});var ln=Object.keys(langsN);
  var bits=[];if(nd)bits.push(nd+' review'+(nd>1?'s':''));if(nm)bits.push(nm+' mistake'+(nm>1?'s':''));
  return '<div class="td-ses"><span class="ses-ic" aria-hidden="true">▶</span><div class="tx"><b>Start today’s session</b><small>About '+SESMIN+' min · '+esc(bits.join(' and '))+(nm?' · mistakes first':'')+(S.length?' · reviews in '+ln.length+' language'+(ln.length>1?'s':'')+': '+esc(ln.join(', ')):'')+'</small></div>'+
    '<label class="ses-min" title="Length of the session">'+'<select data-ses-min aria-label="Session length">'+[10,15,20,30,45].map(function(m){return '<option value="'+m+'"'+(m===SESMIN?' selected':'')+'>'+m+' min</option>'}).join('')+'</select></label>'+
    '<button type="button" class="td-btn" data-ses="start">Start ▸</button></div>'}
try{SESMIN=+lg('drillpack:shell:sesmin')||15}catch(e){}
function fmtLeft(){if(!SES)return '';var s=Math.max(0,Math.round((SES.end-Date.now())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function sesStart(only){var q=sesSteps(only);if(!q.length)return;SES={q:q,i:0,end:Date.now()+(only==='redo'?240:SESMIN)*60000,t0:Date.now(),done:0,only:only||'',open:!matchMedia('(max-width:640px)').matches};sesRun()}
function sesRun(){if(!SES)return;var s=SES.q[SES.i];if(!s){sesFinish(true);return}
  s.start=s.n;openFid(s.f,s.k==='redo');
  if(s.k==='due'&&!/^case-/.test(s.f))whenReady(baseOf(s.f),function(w){return typeof w.__dpStartDue==='function'},function(w){try{w.__dpStartDue()}catch(e){}});
  sesPaint()}
function sesCount(s){var f=frameOf(baseOf(s.f));if(!f)return null;var o=sumOf(s.f)||{};var v=s.k==='due'?o.d:o.m;return typeof v==='number'?v:null}
function sesNext(auto){if(!SES)return;var c0=sesCount(SES.q[SES.i]);if(c0!=null)SES.q[SES.i].left=c0;SES.done++;SES.i++;if(SES.i>=SES.q.length||(auto&&Date.now()>SES.end)){sesFinish(true);return}sesRun()}
function sesFinish(ok){if(!SES)return;var m=Math.max(1,Math.round((Date.now()-SES.t0)/60000)),n=SES.done;SES=null;if(sesBar)sesBar.hidden=true;setToday(true);
  if(ok)sesToast('Session done · '+n+' step'+(n===1?'':'s')+' in '+m+' min. 加油!')}
function sesToast(t){var el=D.getElementById('sesT');if(!el){el=D.createElement('div');el.id='sesT';el.className='ses-toast';el.setAttribute('role','status');D.body.appendChild(el)}
  el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(function(){el.hidden=true},3500)}
function MISL(){if(!SES||!SES.open)return '';return '<ol class="ses-list">'+SES.q.map(function(q,k){var c=k===SES.i?sesCount(q):null,n=c!=null?c:(q.left!=null?q.left:q.n);
  return '<li'+(k===SES.i?' aria-current="true"':'')+(n===0?' class="ok"':'')+'><button type="button" data-sbj="'+k+'"><span class="ic" aria-hidden="true">'+iconOf(q.f)+'</span><span class="nm">'+esc(nameOf(q.f))+'</span><b>'+(n===0?'✓':n)+'</b></button></li>'}).join('')+'</ol>'}
function sesPaint(){if(!SES){if(sesBar)sesBar.hidden=true;return}
  if(!sesBar){sesBar=D.createElement('div');sesBar.className='ses-bar';sesBar.setAttribute('role','region');sesBar.setAttribute('aria-label','Today’s session');D.body.appendChild(sesBar);
    sesBar.addEventListener('click',function(e){var b=e.target.closest('button[data-sb]');if(!b)return;var a=b.dataset.sb;if(a==='next')sesNext(false);else if(a==='end')sesFinish(false);else if(a==='today')setToday(true);else if(a==='list'){SES.open=!SES.open;sesPaint()}})
    sesBar.addEventListener('click',function(e){var j=e.target.closest('[data-sbj]');if(!j||!SES)return;var c=sesCount(SES.q[SES.i]);if(c!=null)SES.q[SES.i].left=c;SES.i=+j.dataset.sbj;sesRun()})}
  var s=SES.q[SES.i],L=langOf(s.f),c=sesCount(s),over=Date.now()>SES.end;
  if(SES.only==='redo')sesBar.innerHTML='<span class="sb-n">'+(SES.i+1)+'/'+SES.q.length+'</span><span class="sb-t"><b>Mistakes to redo</b><small>'+(c!=null?c+' left in this drill':esc(nameOf(s.f)))+'</small></span>'+
    '<button type="button" data-sb="list" class="sb-l" aria-expanded="'+!!SES.open+'" title="All drills in this run">☰</button>'+
    '<button type="button" data-sb="next" class="sb-go">'+(SES.i+1>=SES.q.length?'Finish':'Next ▸')+'</button><button type="button" data-sb="end" class="sb-x" title="End" aria-label="End">✕</button>'+MISL();
  else sesBar.innerHTML='<span class="sb-n">'+(SES.i+1)+'/'+SES.q.length+'</span><span class="ic" aria-hidden="true">'+iconOf(s.f)+'</span><span class="sb-t"><b>'+esc(nameOf(s.f))+'</b><small>'+(s.k==='due'?'Reviews':'Mistakes')+(c!=null?' · '+c+' left':'')+'</small></span>'+
    '<span class="sb-time'+(over?' over':'')+'" title="Time left in the session">'+(over?'Time’s up':fmtLeft())+'</span>'+
    '<button type="button" data-sb="next" class="sb-go">'+(SES.i+1>=SES.q.length||over?'Finish':'Next ▸')+'</button><button type="button" data-sb="end" class="sb-x" title="End the session" aria-label="End the session">✕</button>';
  sesBar.classList.toggle('ses-mis',SES.only==='redo');
  sesBar.hidden=todayOn}
setInterval(function(){if(!SES)return;var s=SES.q[SES.i],c=sesCount(s);
  if(c===0&&!s.zero){s.zero=Date.now();sesToast('✓ '+nameOf(s.f)+' — done')}
  if(s.zero&&Date.now()-s.zero>1600){s.zero=0;sesNext(true);return}
  sesPaint();if(todayOn){var r=D.querySelector('.td-ses.on small');if(r)r.textContent='Step '+(SES.i+1)+' of '+SES.q.length+' · '+fmtLeft()+' left'}},1000);
pg.addEventListener('click',function(e){var b=e.target.closest('[data-ses]');if(!b)return;e.stopPropagation();var a=b.dataset.ses;
  if(a==='start'){if(mlDueN())mlStartReview({from:'today',ses:1});else sesStart()}else if(a==='redo')mlStartReview({pass:misPass,from:'today'});else if(a==='due')sesStart('due');else if(a==='resume'){var s=SES&&SES.q[SES.i];if(s)openFid(s.f,false)}else if(a==='stop'){SES=null;sesPaint();renderToday()}},true);
pg.addEventListener('change',function(e){var s=e.target.closest('[data-ses-min]');if(!s)return;SESMIN=+s.value||15;try{localStorage.setItem('drillpack:shell:sesmin',String(SESMIN))}catch(x){}renderToday()});
addEventListener('drillpack:switch',function(){setTimeout(sesPaint,50)});

/* ---------- 4. pinned drills: up to 6, in the top bar (computer) and at the top of the language sheet (phone) ---------- */
var PINK='drillpack:shell:pins',MAXPIN=12;
function pins(){try{var a=JSON.parse(lg(PINK)||'[]');return Array.isArray(a)?a.filter(function(x){return T(x)}):[]}catch(e){return []}}
function setPins(a){try{localStorage.setItem(PINK,JSON.stringify(a))}catch(e){}paintPins()}
function isPinned(b){return pins().indexOf(b)>=0}
function togglePin(b){b=String(b).replace(/^case-/,'');var a=pins(),i=a.indexOf(b);if(i>=0){a.splice(i,1);sesToast('Unpinned '+nameOf(b))}else{a.push(b);if(a.length>MAXPIN){var old=a.shift();sesToast('Pinned '+nameOf(b)+' · unpinned '+nameOf(old)+' ('+MAXPIN+' at most)')}else sesToast('Pinned '+nameOf(b))}setPins(a);lastHtml=null;render();if(todayOn&&!LIB)renderToday()}
window.__dpPins=pins;window.__dpTogglePin=togglePin;
function shortName(b){var L=langOf(b),m=L&&L.ms.filter(function(x){return x[0]===b})[0];return m?m[2]:nameOf(b)}
function paintPins(){if(window.__dpSidePaint)window.__dpSidePaint()}
addEventListener('drillpack:switch',function(){setTimeout(paintPins,30)});
/* phone: pinned drills on top of the language sheet */
var lpkBack=D.getElementById('lpkBack');
if(lpkBack)new MutationObserver(function(){if(lpkBack.hidden)return;var g=lpkBack.querySelector('.lpk-grid');if(!g)return;var old=lpkBack.querySelector('.lpk-pins');if(old)old.remove();var a=pins();if(!a.length)return;
  var box=D.createElement('div');box.className='lpk-pins';box.innerHTML='<h2>Pinned</h2><div class="lpk-pg">'+a.map(function(b){return '<button type="button" data-pin="'+esc(b)+'"><span class="ic" aria-hidden="true">'+iconOf(b)+'</span><span>'+esc(shortName(b))+'<small>'+esc(langOf(b)?langOf(b).label:'')+'</small></span></button>'}).join('')+'</div>';
  g.parentNode.insertBefore(box,g.previousElementSibling&&g.previousElementSibling.tagName==='H2'?g.previousElementSibling:g);
  box.addEventListener('click',function(e){var b=e.target.closest('[data-pin]');if(!b)return;var t=T(b.dataset.pin);lpkBack.hidden=true;try{if(history.state&&history.state.lpk)history.back()}catch(x){}setTimeout(function(){if(t)t.click()},250)})}).observe(lpkBack,{attributes:true,attributeFilter:['hidden']});
paintPins();
addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='n2r'){lastHtml=null;render()}});
/* ---------- 9. phones: swipe the bottom bar sideways to step through the open drill's sections
   (swiping the exercise itself keeps its own meaning: next question / explanation) ---------- */
(function(){var x0=0,y0=0,t0=0,ok=false;
  bar.addEventListener('touchstart',function(e){ok=false;if(!PHONE.matches||e.touches.length!==1||todayOn)return;if(e.target.closest('.n2m,.v7secs'))return;
    if(sc.scrollWidth>sc.clientWidth+4&&sc.contains(e.target))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();ok=true},{passive:true});
  bar.addEventListener('touchend',function(e){if(!ok)return;ok=false;var c=e.changedTouches[0],dx=c.clientX-x0,dy=c.clientY-y0;
    if(Date.now()-t0>700||Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;var f=curFrame();if(!f)return;
    var w=null;try{w=f.contentWindow;var inner=w.document.querySelector('#dpHost iframe:not([hidden])');if(inner&&w.document.body.classList.contains('dp-alt'))w=inner.contentWindow}catch(x){}
    try{if(w&&w.__dpStepSection&&w.__dpStepSection(dx<0?1:-1)){closeMenu();setTimeout(function(){lastHtml=null;render()},80);if(navigator.vibrate)try{navigator.vibrate(8)}catch(x){}}}catch(x){}},{passive:true})})();
/* ===== end upgrade ===== */
/* ===== Mistakes log (Dec 2026): one record per mistake from every connected drill =====
   A drill reports  __dpLog.wrong({f,k, pre,post,stem,tail | q, a, y, acc,loose,opts, ty,tl, src, ex, au, card})  and  __dpLog.right({f,k}).
   A mistake "graduates" only after it is right three times, spaced: now → 1 day later → 4 days later. A wrong answer starts it over. */
var MLK='drillpack:shell:mlog',MLE='drillpack:shell:mlog-ev',MLV=null;
/* ===== Mistakes log, Jan 2027: the one place for mistakes =====
   Today counts mistakes from the log only (every drill reports there), so nothing is counted twice and no drill is left out.
   Schedule: a mistake is redone today, then on day 1, 3, 7 and 14 after it (the days can be changed); a wrong answer starts it over.
   Settings: drillpack:shell:mlog-set = {n: how many in one round (0 = all), iv: [1,3,7,14]}. */
var MLSK='drillpack:shell:mlog-set',MLCK='drillpack:shell:mlog-clr',MLIV0=[1,3,7,14],
    MLPRE=[['1,3,7,14','Standard'],['1,2,4,7','Intensive'],['1,3,7,14,30,60','Long-term']];
function mlIvOk(a){var out=[],last=0;(a||[]).forEach(function(x){x=Math.round(+x);if(x>last&&x<=365&&out.length<8){out.push(x);last=x}});return out}
function mlSet(){var s=jget(MLSK,{})||{},iv=mlIvOk(s.iv);return {n:s.n===0?0:(+s.n>0?Math.min(500,Math.floor(+s.n)):20),iv:iv.length?iv:MLIV0.slice()}}
function mlSetSave(s){jset(MLSK,{n:s.n,iv:s.iv,u:Date.now()})}
function mlDaysTxt(iv){return 'today, then '+iv.map(function(d){return d===1?'the next day':'day '+d}).join(', ')}
/* how many mistakes are waiting today, per drill (read again only when the log changed) */
var mlC=null;
function mlBy(){var raw=lg(MLK)||'',td=dayN(Date.now());if(mlC&&mlC.raw===raw&&mlC.td===td)return mlC.by;var o=mlLoad(),by={},n=0;
  for(var k in o){var x=o[k];if(x.gone||(x.due||0)>td)continue;by[x.f]=(by[x.f]||0)+1;n++}mlC={raw:raw,td:td,by:by,n:n};return by}
function mlDueN(){mlBy();return mlC.n}
function mlRound(n){var s=mlSet();return s.n?Math.min(s.n,n):n}
/* drills whose own "due" list is nothing but their mistakes coming back: the log brings those back, so Today does not count them again */
var MISDUE={ru:1,de:1,satz:1,hsk:1,cu:1};
/* a mistake answered right in the log comes off the drill's own list the next time that drill is loaded (shell/src/drill-clear.js) */
function mlClr(f,k,on){var o=jget(MLCK,{})||{},m=o[f]||{};if(on)m[k]=Date.now();else{if(!(k in m))return;delete m[k]}if(Object.keys(m).length)o[f]=m;else delete o[f];jset(MLCK,o)}
window.__dpClrFor=function(fid){var o=jget(MLCK,{})||{},m=o[fid];if(!m)return [];var now=Date.now(),out=[],ch=0;
  for(var k in m){if(now-m[k]>3*864e5){delete m[k];ch=1}else out.push(k)}if(!Object.keys(m).length)delete o[fid];if(ch)jset(MLCK,o);return out};
function mlWk(x){var L=langOf(x.f);return (L?L.label+' · ':'')+(x.tl||'')}
function mlSim(x){return x&&x.f==='ru'&&/^(noun|adj|combo|trio|endg)\|/.test(String(x.k))}
/* start a round: opt.f one drill · opt.pass(f) a filter · opt.tg a tag · opt.wk one weak spot (all its open mistakes, due or not) */
function mlStartReview(opt){opt=opt||{};var o=mlLoad(),td=dayN(Date.now()),TG=window.__dpTags;
  var q=Object.keys(o).filter(function(k){var x=o[k];if(x.gone)return false;if(opt.f&&x.f!==opt.f)return false;if(opt.pass&&!opt.pass(x.f))return false;
    if(opt.tg&&TG&&!TG.match(x.f,[opt.tg]))return false;if(opt.wk)return mlWk(x)===opt.wk;return (x.due||0)<=td});
  q.sort(function(a,b){return ((o[a].due||0)<=td?0:1)-((o[b].due||0)<=td?0:1)||(o[b].n||0)-(o[a].n||0)||(o[a].t||0)-(o[b].t||0)});
  var all=q.length;q=q.slice(0,mlRound(all));
  if(!q.length){sesToast('Nothing to redo here right now');return}
  LIB=null;EXT=null;MLV=MLV||{f:'now',l:'',ty:''};MLV.from=opt.from||'log';MLV.fin=0;MLV.rv={q:q,i:0,ok:0,done:0,n0:q.length,re:{},opt:opt,ses:!!opt.ses};
  if(!todayOn)setToday(true);mlRvShow();pg.scrollTop=0}
function mlSetHTML(){var s=mlSet(),cur=s.iv.join(','),pre=MLPRE.some(function(p){return p[0]===cur});
  return '<details class="ml-set"'+(MLV&&MLV.so?' open':'')+'><summary>⚙ How much and how often · '+(s.n?s.n+' in a round':'all in one round')+' · '+esc(mlDaysTxt(s.iv))+'</summary>'+
    '<div class="ml-sr"><span>In one round</span><div class="mf">'+[10,20,30,50,0].map(function(n){return '<button type="button" data-mlsn="'+n+'" aria-pressed="'+(s.n===n)+'">'+(n||'All')+'</button>'}).join('')+
      '<label class="ml-cu">other <input type="number" min="1" max="500" inputmode="numeric" data-mlsnc value="'+([10,20,30,50,0].indexOf(s.n)<0?s.n:'')+'" aria-label="Mistakes in one round"></label></div></div>'+
    '<div class="ml-sr"><span>Redo a mistake</span><div class="mf">'+MLPRE.map(function(p){return '<button type="button" data-mliv="'+p[0]+'" aria-pressed="'+(p[0]===cur)+'">'+p[1]+' <small>0 · '+p[0].split(',').join(' · ')+'</small></button>'}).join('')+
      '<label class="ml-cu">my own days <input type="text" inputmode="numeric" data-mlivc placeholder="1, 3, 7, 14" value="'+(pre?'':esc(s.iv.join(', ')))+'" aria-label="Days after the mistake, separated by commas"></label></div></div>'+
    '<p class="ml-sn">Day 0 is the day of the mistake. Each right answer moves a mistake to its next day; after the last one it counts as learned. A wrong answer starts it over. A new schedule applies from the next answer on.</p></details>'}

/* a mistake removed as a typo leaves a small marker {del:time}, so a synced device does not bring it back */
function mlLoad(){var r=jget(MLK,{})||{},o={};for(var k in r)if(r[k]&&!r[k].del)o[k]=r[k];return o}
function mlSave(o){var r=jget(MLK,{})||{},now=Date.now();for(var k in r)if(r[k]&&r[k].del&&!(k in o)&&now-r[k].del<90*864e5)o[k]=r[k];jset(MLK,o)}
window.__dpShellSynced=function(){try{if(window.__dpLookSync)window.__dpLookSync();paintPins();if(todayOn)renderToday();if(window.__dpSidePaint)window.__dpSidePaint()}catch(e){}};
function dayN(t){var d=new Date(t);return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function mlEv(f,tl,ok,t){var e=jget(MLE,[])||[];e.push([t||Date.now(),f,tl||'',ok?1:0]);if(e.length>6000)e=e.slice(-6000);jset(MLE,e)}
var MLF=['q','pre','post','stem','tail','a','acc','loose','opts','ty','tl','src','ex','au','card','sub'];
function mlCap(o){var ks=Object.keys(o);if(ks.length<=3000)return;ks.sort(function(a,b){var A=o[a],B=o[b];return (A.gone?0:1)-(B.gone?0:1)||(A.t||0)-(B.t||0)});ks.slice(0,ks.length-3000).forEach(function(k){delete o[k]})}
function mlStep(x,ok){var td=dayN(Date.now());x.h=x.h||[];x.h.push([Date.now(),ok?1:0]);if(x.h.length>14)x.h=x.h.slice(-14);
  if(!ok){x.st=0;x.due=td;x.n=(x.n||0)+1;x.t=Date.now();delete x.gone;return}
  x.ok=(x.ok||0)+1;if(td<(x.due||0))return;               /* right again before it is due: counted, no step */
  var iv=mlSet().iv;x.st=(x.st||0)+1;if(x.st>iv.length){x.gone=Date.now();return}x.due=td+Math.max(1,iv[x.st-1]-(x.st>1?iv[x.st-2]:0))}
var mlT=0;function mlChanged(){clearTimeout(mlT);mlT=setTimeout(function(){if(todayOn&&!LIB)renderToday();if(window.__dpSidePaint)window.__dpSidePaint()},400)}
window.__dpLog={
  wrong:function(r){try{if(!r||!r.f||r.k==null)return;var o=mlLoad(),id=r.f+'|'+r.k,x=o[id]||{f:r.f,k:String(r.k),n:0,ok:0,t0:Date.now(),h:[]};
    mlClr(r.f,String(r.k),false);MLF.forEach(function(k){if(r[k]!=null)x[k]=r[k]});if(r.y!=null)x.y=String(r.y);x.n++;x.t=Date.now();x.st=0;x.due=dayN(x.t);delete x.gone;
    x.h.push([x.t,0,r.y!=null?String(r.y).slice(0,60):null]);if(x.h.length>14)x.h=x.h.slice(-14);
    o[id]=x;mlCap(o);mlSave(o);mlEv(r.f,x.tl,0,x.t);mlChanged()}catch(e){}},
  right:function(r){try{if(!r||!r.f||r.k==null)return;var o=mlLoad(),id=r.f+'|'+r.k,x=o[id];if(!x||x.gone)return;mlStep(x,true);o[id]=x;mlSave(o);mlEv(r.f,x.tl,1);mlChanged()}catch(e){}}};
function mlStats(o){var td=dayN(Date.now()),now=0,back=0,done=0,flag=0;for(var k in o){var x=o[k];if(x.gone){done++;continue}if((x.due||0)<=td)now++;else back++;if(x.n>=3)flag++}return {now:now,back:back,done:done,flag:flag}}
/* comparing answers: case, spaces, ё/е and punctuation don't matter; pinyin may be typed without tones */
function mlNorm(s){return String(s==null?'':s).toLowerCase().replace(/ё/g,'е').replace(/[\s.,!?;:«»"'“”„()\[\]…–—-]+/g,' ').trim()}
function mlLoose(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v').replace(/[^a-z一-鿿]/gi,'').toLowerCase()}
function mlOk(x,v){var n=mlNorm(v);if(!n)return false;if([x.a].concat(x.acc||[]).some(function(a){return mlNorm(a)===n}))return true;
  return (x.loose||[]).some(function(a){return mlLoose(a)===mlLoose(v)})}
/* what you wrote next to what was right, the difference marked */
function mlDiff(y,a){y=String(y||'');a=String(a||'');var n=y.length,m=a.length,L=[];for(var i=0;i<=n;i++){L.push(new Array(m+1).fill(0))}
  for(i=n-1;i>=0;i--)for(var j=m-1;j>=0;j--)L[i][j]=y[i]===a[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  var Y='',A='';i=0;j=0;while(i<n||j<m){if(i<n&&j<m&&y[i]===a[j]){Y+=esc(y[i]);A+=esc(a[j]);i++;j++}
    else if(j<m&&(i>=n||L[i][j+1]>=L[i+1][j])){A+='<ins>'+esc(a[j])+'</ins>';j++}else{Y+='<del>'+esc(y[i])+'</del>';i++}}
  return {y:Y.replace(/<\/del><del>/g,''),a:A.replace(/<\/ins><ins>/g,'')}}
function mlName(f){f=String(f);var m=/^(case)-/.exec(f);if(m)return SUBN[m[1]]+' · '+shortName(baseOf(f));if(f==='derupre')return 'Präp. DE↔RU';return shortName(f)}
function mlLang(x){var L=langOf(x.f==='derupre'?'de':x.f);return L?L.label:''}
function mlCtx(x,mode,val){var gap;
  if(mode==='input')gap='<input class="ml-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" style="width:'+Math.max(3,String(x.a||'').length+2)+'ch">';
  else if(mode==='blank')gap='<span class="ml-gap">'+(x.stem||x.tail?'':'＿＿')+'</span>';
  else gap='<mark>'+esc(val!=null?val:x.a)+'</mark>';
  if(x.pre!=null||x.post!=null){var pre=String(x.pre||''),post=String(x.post||''),st=x.stem||'',tl=x.tail||'';
    if(st&&pre.slice(-st.length)===st)pre=pre.slice(0,-st.length);if(tl&&post.slice(0,tl.length)===tl)post=post.slice(tl.length);
    return esc(pre)+'<b class="ml-w">'+esc(st)+gap+esc(tl)+'</b>'+esc(post)}
  return esc(x.q||'')+(mode==='input'?'<div class="ml-qin">'+gap+'</div>':'')}
function mlWhen(x){var td=dayN(Date.now());if(x.gone)return 'learned ✓';if((x.due||0)<=td)return 'redo now';var d=x.due-td;return d===1?'back tomorrow':'back in '+d+' days'}
var MLWK=['mlweek'];
function mlWeekly(ev){var now=Date.now(),wk=6048e5,start=now-8*wk,B=[];for(var i=0;i<8;i++)B.push({});
  ev.forEach(function(e){if(e[3]||e[0]<start)return;var i=Math.min(7,Math.floor((e[0]-start)/wk));var L=langOf(e[1]),l=L?L.label:'other';B[i][l]=(B[i][l]||0)+1});return B}
function mlWeak(ev){var now=Date.now(),wk=6048e5,A={},P={};ev.forEach(function(e){if(e[3]||!e[2])return;var L=langOf(e[1]),k=(L?L.label+' · ':'')+e[2];if(e[0]>now-wk)A[k]=(A[k]||0)+1;else if(e[0]>now-2*wk)P[k]=(P[k]||0)+1});
  return Object.keys(A).map(function(k){return {k:k,n:A[k],p:P[k]||0}}).sort(function(a,b){return b.n-a.n}).slice(0,6)}
var MLC={'中文':'#d0463b','Русский':'#3b6fd0','Deutsch':'#d9a520','Français':'#6a4fc4','English C2':'#2f9a7a'};
function mlOpen(){LIB=null;EXT=null;MLV=MLV||{f:'now',l:'',ty:''};setToday(true)}
window.__dpMlog=mlOpen;
/* for the Progress page: what goes wrong most, last 7 days against the 7 before */
window.__dpWeak=function(){return mlWeak(jget(MLE,[])||[])};
function mlRender(){var o=mlLoad(),S=mlStats(o),ev=jget(MLE,[])||[],td=dayN(Date.now());var all=Object.keys(o).map(function(k){var x=o[k];x.id=k;return x});
  var h='<div class="td ml"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-mlx="1">‹ Today</button></p><h1>Mistakes log</h1>'+
    '<p class="td-line">'+S.now+' to redo now · '+S.back+' coming back · '+S.done+' learned</p></div>'+(function(){var TG=window.__dpTags,tg=MLV&&MLV.tg,n=S.now;if(tg&&TG){n=0;for(var k in o){var x=o[k];if(!x.gone&&(x.due||0)<=td&&TG.match(x.f,[tg]))n++}}
      return n?'<button type="button" class="td-btn" data-mlr="1">Redo '+mlRound(n)+(mlRound(n)<n?' of '+n:'')+(tg&&TG?' · '+esc(TG.label(tg)):'')+' ▸</button>':''})()+'</div>';
  if(!all.length)return pg.innerHTML=h+'<div class="td-rev td6-ok"><p>No mistakes logged yet. Every wrong answer in any drill appears here.</p></div></div>';
  var W=mlWeak(ev);if(W.length)h+='<h2 class="sec">Weak spots · last 7 days</h2><ul class="ml-weak">'+W.map(function(w){var d=w.n-w.p;var op=all.filter(function(x){return !x.gone&&mlWk(x)===w.k}).length;return '<li><button type="button" data-mlw="'+esc(w.k)+'"'+(op?'':' disabled')+' title="'+(op?'Practise the '+op+' open mistake'+(op>1?'s':'')+' of this kind':'Nothing open of this kind')+'"><span>'+esc(w.k)+'</span><b>'+w.n+'</b><small class="'+(d>0?'up':d<0?'down':'')+'">'+(w.p?(d>0?'▲ '+d:d<0?'▼ '+(-d):'='):'new')+'</small>'+(op?'<i aria-hidden="true">▸</i>':'')+'</button></li>'}).join('')+'</ul><p class="ml-sn">Tap a weak spot to practise every open mistake of that kind, whether it is due or not.</p>';
  var B=mlWeekly(ev),mx=Math.max(1,Math.max.apply(null,B.map(function(b){return Object.keys(b).reduce(function(s,k){return s+b[k]},0)}))),langsU={};B.forEach(function(b){for(var k in b)langsU[k]=1});
  h+='<h2 class="sec">Mistakes per week</h2><div class="ml-chart" role="img" aria-label="Mistakes per week, last 8 weeks">'+B.map(function(b,i){var tot=0,seg='';Object.keys(b).forEach(function(k){tot+=b[k];seg+='<i style="height:'+(b[k]/mx*100)+'%;background:'+(MLC[k]||'#888')+'" title="'+esc(k)+': '+b[k]+'"></i>'});
    return '<div class="ml-bar"><span class="ml-col">'+seg+'</span><small>'+(tot||'')+'</small><em>'+(i===7?'this wk':(7-i)+' wk')+'</em></div>'}).join('')+'</div><p class="ml-leg">'+Object.keys(langsU).map(function(k){return '<span><i style="background:'+(MLC[k]||'#888')+'"></i>'+esc(k)+'</span>'}).join('')+'</p>';
  var F=MLV;var langs={},types={},tags={},TG=window.__dpTags;all.forEach(function(x){langs[mlLang(x)]=1;if(x.tl)types[x.tl]=1;if(TG)TG.of(x.f).forEach(function(t){if(TG.KIND[t]!=='session')tags[t]=1})});
  h+=mlSetHTML();
  h+='<div class="ml-f"><div class="mf">'+[['now','To redo'],['back','Coming back'],['flag','⚑ Repeat'],['gone','Learned'],['all','All']].map(function(s){return '<button type="button" data-mlf="'+s[0]+'" aria-pressed="'+(F.f===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>'+
    '<label><select data-mll aria-label="Language"><option value="">All languages</option>'+Object.keys(langs).filter(Boolean).map(function(l){return '<option'+(F.l===l?' selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></label>'+
    '<label><select data-mlt aria-label="Type"><option value="">All types</option>'+Object.keys(types).sort().map(function(t){return '<option'+(F.ty===t?' selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>'+
    (TG?'<label><select data-mltg aria-label="Tag"><option value="">All tags</option>'+TG.TAGS.filter(function(t){return tags[t[0]]}).map(function(t){return '<option value="'+t[0]+'"'+(F.tg===t[0]?' selected':'')+'>🏷 '+esc(t[1])+'</option>'}).join('')+'</select></label>':'')+'</div>';
  var L=all.filter(function(x){if(F.l&&mlLang(x)!==F.l)return false;if(F.ty&&x.tl!==F.ty)return false;if(F.tg&&TG&&!TG.match(x.f,[F.tg]))return false;
    if(F.f==='now')return !x.gone&&(x.due||0)<=td;if(F.f==='back')return !x.gone&&(x.due||0)>td;if(F.f==='flag')return !x.gone&&x.n>=3;if(F.f==='gone')return !!x.gone;return true})
    .sort(function(a,b){return (b.n>=3)-(a.n>=3)||(b.t||0)-(a.t||0)});
  h+='<ul class="ml-list">'+L.slice(0,200).map(mlItem).join('')+'</ul>'+(L.length>200?'<p class="lib-n">Showing 200 of '+L.length+'.</p>':'')+(L.length?'':'<p class="lib-none">Nothing here.</p>');
  h+='<p class="ml-foot"><button type="button" class="td-btn g" data-mlcsv="1">⬇ Export for Anki (CSV)</button> <small>A mistake is redone '+esc(mlDaysTxt(mlSet().iv))+' after it. After the last right answer it is learned; a wrong answer starts it over.</small></p></div>';
  pg.innerHTML=h}
function mlItem(x){var d=x.y!=null&&x.y!==''&&!x.opts?mlDiff(x.y,x.a):null,flag=x.n>=3&&!x.gone,st=x.stem||'',tl=x.tail||'';
  var you=x.opts&&x.y!=null&&x.y!==''?'<p class="ml-you">You chose <s>'+esc(x.opts[+x.y]!=null?x.opts[+x.y]:x.y)+'</s> · answer <b>'+esc(x.opts[+x.a]!=null?x.opts[+x.a]:x.a)+'</b></p>':
    d?'<p class="ml-you"><span>You: <span class="ml-d">'+esc(st)+d.y+esc(tl)+'</span></span><span>Right: <span class="ml-d">'+esc(st)+d.a+esc(tl)+'</span></span></p>':
    (x.y===''?'<p class="ml-you">Left empty · right: <b>'+esc(st+x.a+tl)+'</b></p>':'');
  return '<li class="ml-it'+(flag?' flag':'')+(x.gone?' gone':'')+'" data-mid="'+esc(x.id)+'"><div class="ml-h"><span class="ic" aria-hidden="true">'+iconOf(x.f)+'</span><span class="ml-src">'+esc(mlName(x.f))+(x.src?' · '+esc(x.src):'')+'</span>'+
    (x.tl?'<span class="ml-ty">'+esc(x.tl)+'</span>':'')+(flag?'<span class="ml-flag" title="Wrong '+x.n+' times">⚑ '+x.n+'×</span>':'')+'<span class="ml-when">'+mlWhen(x)+'</span></div>'+
    '<p class="ml-ctx" lang="'+(/^zh/.test(x.f)?'zh':/^(ru|rul)/.test(x.f)?'ru':/^de/.test(x.f)?'de':'')+'">'+mlCtx(x,'show')+'</p>'+(x.sub?'<p class="ml-sub">'+esc(x.sub)+'</p>':'')+you+
    (x.note?'<p class="ml-note">✎ '+esc(x.note)+'</p>':'')+(x.ex&&flag?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+
    '<div class="ml-act">'+(x.au?'<button type="button" data-mla="1">▶ Listen</button>':'')+'<button type="button" data-mln="1">✎ Note</button>'+
    (x.ex&&!flag?'<button type="button" data-mle="1">Explain</button>':'')+(x.card&&mlCardOk(x)?'<button type="button" data-mlc="1"'+(mlHasCard(x)?' disabled':'')+'>'+(mlHasCard(x)?'✓ Word card':'＋ Word card')+'</button>':'')+
    (mlSim(x)?'<button type="button" data-mlsim="1" title="Other words of the same declension type and stem pattern, in the drill">▶ Similar words</button>':'')+(x.gone?'':'<button type="button" class="ml-typo" data-mlt0="1" title="Remove it from the log: it was only a typo">Typo</button>')+'</div></li>'}
/* word cards: Chinese → 生词卡 (through the listening drill's word list), Russian → Аудирование vocabulary (and its cards), German → Meine Wörter */
function mlCardOk(x){return x.card&&/^(zh|ru|de)$/.test(x.card.lang)}
function mlCardKey(x){var c=x.card;return c.lang==='zh'?'drillpack:'+(c.fid||'zhpod')+':zhl-words':c.lang==='ru'?'drillpack:rul:ruLearn.vocab.v1':'drillpack:dehoer:dh-words'}
function mlHasCard(x){var c=x.card,v=jget(mlCardKey(x),c.lang==='ru'?[]:{});if(c.lang==='ru')return (v||[]).some(function(e){return e&&e.lemma===c.w});return !!(v&&v[c.w])}
function mlAddCard(x){var c=x.card,k=mlCardKey(x);
  if(c.lang==='ru'){var v=jget(k,[])||[];v.unshift({lemma:c.w,form:c.form||c.w,gloss:c.gloss||'',gram:c.gram||'',alts:[],ru:c.ru||'',fr:c.fr||'',a:c.a||0,b:c.b||0,lesson:c.lesson||'',lessonTitle:c.lessonTitle||'',t:c.s||0,te:c.e||0,ss:c.s||0,se:c.e||0,added:Date.now(),note:x.note||'',box:0});jset(k,v)}
  else{var W=jget(k,{})||{};W[c.w]=c.lang==='zh'?{py:c.py||'',en:c.en||'',c:[],pid:c.pid||'',t:Date.now(),b:0,d:0}:Object.assign({t:Date.now(),b:0,d:0},c.rec||{});jset(k,W)}
  sesToast('Added '+c.w+' to your word cards')}
function mlAudio(x){var a=x.au;if(!a||!a.u)return;try{if(!mlAudio.el)mlAudio.el=new Audio();var el=mlAudio.el;if(el._u!==a.u){el.src=a.u;el._u=a.u}
  var go=function(){el.currentTime=Math.max(0,(a.s||0)-.05);el.play().catch(function(){});clearTimeout(mlAudio.t);mlAudio.t=setTimeout(function(){el.pause()},Math.max(800,((a.e||a.s+4)-(a.s||0)+.3)*1000))};
  if(el.readyState>=1)go();else el.addEventListener('loadedmetadata',go,{once:true})}catch(e){}}
function mlCSV(){var o=mlLoad(),rows=[['Front','Back','Tags']],q=function(s){return '"'+String(s).replace(/"/g,'""')+'"'};
  Object.keys(o).forEach(function(k){var x=o[k];if(x.gone)return;var front=x.pre!=null||x.post!=null?String(x.pre||'')+'[…]'+String(x.post||''):String(x.q||'');
    var ans=x.opts?(x.opts[+x.a]!=null?x.opts[+x.a]:x.a):x.a,back=ans+(x.y!=null&&x.y!==''&&!x.opts?'<br>(I wrote: '+x.y+')':'')+(x.ex?'<br>'+x.ex:'')+(x.note?'<br>✎ '+x.note:'');
    rows.push([front+(x.tl?' ('+x.tl+')':''),back,['mistakes',mlLang(x).replace(/\s+/g,'_'),baseOf(x.f),(x.tl||'').replace(/[\s·]+/g,'_')].filter(Boolean).join(' ')])});
  var csv=rows.map(function(r){return r.map(q).join(',')}).join('\n'),b=new Blob(['﻿'+csv],{type:'text/csv'}),u=URL.createObjectURL(b),a=D.createElement('a');a.href=u;a.download='mistakes-log-'+new Date().toISOString().slice(0,10)+'.csv';D.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)}
/* review inside the log: the mistakes due today, one after another */
function mlReview(){mlStartReview({tg:MLV&&MLV.tg,from:'log'})}
function mlRvShow(){var R=MLV.rv,o=mlLoad();while(R.i<R.q.length&&!o[R.q[R.i]])R.i++;
  if(R.i>=R.q.length){MLV.rv=null;MLV.fin=1;var left=R.opt&&R.opt.wk?0:mlDueN(),more=sesSteps().length,iv=mlSet().iv;
    pg.innerHTML='<div class="td ml"><h1>Done ✓</h1><p class="td-line">'+R.ok+' of '+R.done+' answers right'+(R.n0?' · '+R.n0+' mistake'+(R.n0>1?'s':'')+' redone':'')+'. Each one comes back on its next day ('+esc(mlDaysTxt(iv))+').</p><p class="ml-done">'+
      (left?'<button type="button" class="td-btn" data-mlmore="1">Next round · '+mlRound(left)+(mlRound(left)<left?' of '+left:'')+' ▸</button> ':'')+
      (R.ses&&more?'<button type="button" class="td-btn'+(left?' g':'')+'" data-mlses="1">Go on with today’s reviews ▸</button> ':'')+
      '<button type="button" class="td-btn g" data-mlback="1">'+(MLV.from==='today'?'Back to Today':'Back to the log')+'</button></p></div>';pg._R=R;return}
  var x=o[R.q[R.i]];x.id=R.q[R.i];var mode=x.opts?'opts':(x.a!=null&&x.a!==''&&(x.pre!=null||x.post!=null||x.acc||x.loose))?'input':'self';
  var h='<div class="td ml ml-rv"><p class="td-date"><button type="button" class="td6-link" data-mlback="1">‹ '+(MLV.from==='today'?'Today':'Log')+'</button> · '+(R.i+1)+' / '+R.q.length+(R.re[x.id]?' · again':'')+'</p>'+
    '<div class="td-rev" data-rid="'+esc(x.id)+'"><div class="ml-h"><span class="ic" aria-hidden="true">'+iconOf(x.f)+'</span><span class="ml-src">'+esc(mlName(x.f))+(x.src?' · '+esc(x.src):'')+'</span>'+(x.tl?'<span class="ml-ty">'+esc(x.tl)+'</span>':'')+'</div>'+
    '<p class="ml-ctx big">'+mlCtx(x,mode==='input'?'input':'blank')+'</p>'+(x.sub?'<p class="ml-sub">'+esc(x.sub)+'</p>':'')+
    (mode==='opts'?'<div class="ml-opts">'+x.opts.map(function(t,i){return '<button type="button" data-mlo="'+i+'">'+esc(t)+'</button>'}).join('')+'</div>':'')+
    '<div class="ml-res" hidden></div><div class="ml-act">'+(x.au?'<button type="button" data-mla="1">▶ Listen</button>':'')+
    (mode==='input'?'<button type="button" class="td-btn" data-mlk="1">Check</button>':'')+(mode==='self'?'<button type="button" class="td-btn" data-mls="1">Show answer</button>':'')+'</div></div></div>';
  pg.innerHTML=h;pg._x=x;pg._mode=mode;var inp=pg.querySelector('.ml-in');if(inp)setTimeout(function(){try{inp.focus()}catch(e){}},50)}
function mlRvAnswer(ok,y){var R=MLV.rv,x=pg._x,o=mlLoad(),r=o[x.id];if(!r)return;if(y!=null&&!ok)r.y=String(y);mlStep(r,ok);o[x.id]=r;mlSave(o);mlEv(r.f,r.tl,ok?1:0);R.done++;if(ok)R.ok++;
  if(ok)mlClr(r.f,r.k,true);else{R.re[x.id]=(R.re[x.id]||0)+1;if(R.re[x.id]<=2)R.q.push(x.id)}   /* wrong: once more at the end of this round (today) */
  var res=pg.querySelector('.ml-res'),d=!ok&&y!=null&&!x.opts?mlDiff(y,x.a):null;res.hidden=false;
  res.innerHTML=(ok?'<b class="ok">✓ Right</b>':'<b class="bad">✗ Not yet</b>')+(d?'<p class="ml-you"><span>You: <span class="ml-d">'+esc(x.stem||'')+d.y+esc(x.tail||'')+'</span></span><span>Right: <span class="ml-d">'+esc(x.stem||'')+d.a+esc(x.tail||'')+'</span></span></p>':'')+
    (!ok&&x.opts?'<p>Answer: <b>'+esc(x.opts[+x.a])+'</b></p>':'')+(x.ex?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+(ok?'<p class="ml-sn">'+(r.gone?'Learned ✓':'Comes back '+mlWhen(r).replace(/^back /,''))+'</p>':'<p class="ml-sn">Once more at the end of this round.</p>')+'<p><button type="button" class="td-btn" data-mlnx="1">Next ▸</button>'+(mlSim(x)?' <button type="button" class="td-btn g" data-mlsim="1">▶ Similar words</button>':'')+'</p>';
  pg.querySelectorAll('.ml-act [data-mlk],.ml-act [data-mls]').forEach(function(b){b.remove()});pg.querySelectorAll('[data-mlo]').forEach(function(b){b.disabled=true;if(+b.dataset.mlo===+x.a)b.classList.add('ok');else if(String(b.dataset.mlo)===String(y))b.classList.add('bad')});
  var inp=pg.querySelector('.ml-in');if(inp){inp.readOnly=true;inp.classList.add(ok?'ok':'bad')}var nx=pg.querySelector('[data-mlnx]');if(nx)try{nx.focus()}catch(e){}}
pg.addEventListener('click',function(e){if(!MLV)return;var t=e.target,c=function(s){return t.closest(s)},li=c('[data-mid]'),id=li&&li.dataset.mid,o,x;
  if(c('[data-mlx]')){MLV=null;renderToday();return}
  if(c('[data-mlback]')){if(MLV.from==='today')MLV=null;else{MLV.rv=null;MLV.fin=0}renderToday();return}
  if(c('[data-mlmore]')){var R0=pg._R||{};mlStartReview(Object.assign({},R0.opt||{},{from:MLV.from}));return}
  if(c('[data-mlses]')){MLV=null;sesStart();return}
  var sm=c('[data-mlsim]');if(sm){var sx=MLV.rv?pg._x:(li&&mlLoad()[li.dataset.mid]);if(sx){var sk=sx.k;openFid('ru',false);whenReady('ru',function(w){return typeof w.__dpSimilar==='function'},function(w){try{w.__dpSimilar(sk)}catch(e){}})}return}
  var wk=c('[data-mlw]');if(wk){mlStartReview({wk:wk.dataset.mlw,from:'log'});return}
  var sn=c('[data-mlsn]');if(sn){var s1=mlSet();s1.n=+sn.dataset.mlsn;mlSetSave(s1);MLV.so=1;renderToday();return}
  var si=c('[data-mliv]');if(si){var s2=mlSet();s2.iv=mlIvOk(si.dataset.mliv.split(','));mlSetSave(s2);MLV.so=1;renderToday();return}
  if(c('[data-mlr]')){mlReview();return}
  if(c('[data-mlcsv]')){mlCSV();return}
  var f=c('[data-mlf]');if(f){MLV.f=f.dataset.mlf;renderToday();return}
  if(MLV.rv){x=pg._x;if(c('[data-mla]')){mlAudio(x);return}
    if(c('[data-mlk]')){var inp=pg.querySelector('.ml-in');mlRvAnswer(mlOk(x,inp.value),inp.value);return}
    var op=c('[data-mlo]');if(op&&!op.disabled){mlRvAnswer(String(op.dataset.mlo)===String(x.a),op.dataset.mlo);return}
    if(c('[data-mls]')){var res=pg.querySelector('.ml-res');res.hidden=false;res.innerHTML='<p>'+mlCtx(x,'show')+'</p>'+(x.ex?'<p class="ml-ex">'+esc(x.ex)+'</p>':'')+'<p><button type="button" class="td-btn" data-mlself="1">I knew it</button> <button type="button" class="td-btn g" data-mlself="0">Not yet</button></p>';c('[data-mls]').remove();return}
    var sf=c('[data-mlself]');if(sf){mlRvAnswer(sf.dataset.mlself==='1',null);return}
    if(c('[data-mlnx]')){MLV.rv.i++;mlRvShow();return}return}
  if(!id)return;o=mlLoad();x=o[id];if(!x)return;
  if(c('[data-mla]')){mlAudio(x);return}
  if(c('[data-mle]')){var p=li.querySelector('.ml-ex');if(p)p.remove();else li.querySelector('.ml-act').insertAdjacentHTML('beforebegin','<p class="ml-ex">'+esc(x.ex)+'</p>');return}
  if(c('[data-mln]')){var n=prompt('Note for this mistake (empty to remove):',x.note||'');if(n==null)return;x.note=n.trim();if(!x.note)delete x.note;x.u=Date.now();o[id]=x;mlSave(o);renderToday();return}
  if(c('[data-mlc]')){mlAddCard(x);renderToday();return}
  if(c('[data-mlt0]')){var ev=jget(MLE,[])||[];for(var i=ev.length-1;i>=0;i--){if(ev[i][1]===x.f&&!ev[i][3]&&Math.abs(ev[i][0]-(x.t||0))<1500){ev[i][3]=2;break}}jset(MLE,ev);
    if((x.n||0)>1){x.n--;var hh=x.h||[];for(var j=hh.length-1;j>=0;j--)if(!hh[j][1]){hh.splice(j,1);break}x.st=Math.max(x.st||0,1);x.due=dayN(Date.now())+1;x.u=Date.now();o[id]=x}else o[id]={del:Date.now()};
    mlSave(o);sesToast('Removed from the log (typo)');renderToday();return}});
pg.addEventListener('change',function(e){var q=e.target.closest('[data-mlsel]');if(q){var s=mlSet();s.n=+q.value||0;mlSetSave(s);renderToday();return}
  var a=e.target.closest('[data-mlsnc]'),b=e.target.closest('[data-mlivc]');if(!a&&!b)return;var s3=mlSet();
  if(a){var v=Math.floor(+a.value);if(!(v>0))return;s3.n=Math.min(500,v)}else{var iv=mlIvOk(String(b.value).split(/[^0-9]+/).filter(Boolean));if(!iv.length){b.value='';return}s3.iv=iv}
  mlSetSave(s3);if(MLV)MLV.so=1;renderToday()});
pg.addEventListener('toggle',function(e){var d=e.target;if(MLV&&d.classList&&d.classList.contains('ml-set'))MLV.so=d.open?1:0},true);
pg.addEventListener('change',function(e){if(!MLV)return;var l=e.target.closest('[data-mll]'),t=e.target.closest('[data-mlt]'),g=e.target.closest('[data-mltg]');if(l){MLV.l=l.value;renderToday()}if(t){MLV.ty=t.value;renderToday()}if(g){MLV.tg=g.value;renderToday()}});
pg.addEventListener('keydown',function(e){if(!MLV||!MLV.rv||e.key!=='Enter')return;var nx=pg.querySelector('[data-mlnx]');if(nx){e.preventDefault();nx.click();return}var k=pg.querySelector('[data-mlk]');if(k&&e.target.closest('.ml-in')){e.preventDefault();k.click()}});
function mlTodayHTML(){var o=mlLoad(),S=mlStats(o);if(!S.now&&!S.back&&!S.done)return '';
  return '<button type="button" class="td-rev ml-card" data-mlopen="1"><span class="ml-ic" aria-hidden="true">📒</span><span class="tx"><b>Mistakes log</b><small>'+S.now+' to redo now · '+S.back+' coming back'+(S.flag?' · ⚑ '+S.flag+' repeat':'')+' · '+S.done+' learned</small></span><span class="go" aria-hidden="true">›</span></button>'}
pg.addEventListener('click',function(e){if(e.target.closest('[data-mlopen]'))mlOpen()});

window.__dpToday=function(){LIB=null;MLV=null;EXT=null;setToday(true)};
tb.addEventListener('click',function(){LIB=null;MLV=null;EXT=null;setToday(true)});
addEventListener('keydown',function(e){if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='Digit0'){e.preventDefault();LIB=null;MLV=null;EXT=null;setToday(true)}});
addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='today'){LIB=null;MLV=null;EXT=null;setToday(true)}});
addEventListener('storage',function(){if(todayOn)renderToday()});
/* the app opens on Today, unless it was opened from an app shortcut (?open=…) */
var viaShortcut=false;try{var nv=performance.getEntriesByType('navigation')[0];viaShortcut=!!(nv&&/[?&]open=/.test(nv.name))}catch(e){}
render();if(!viaShortcut)setToday(true);
})();
;

/* ======================= save.js — "Save this recording" buttons ======================= */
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
;

/* ======================= keep.js — protects what is saved on the device; says so when the browser has deleted it ======================= */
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
;

/* ======================= theme.js — themes (from theme-engine.js), focus mode, look switch ======================= */
(function(){
/* ===== Themes (Dec 2026): ☀ Sun (default), 🌸 Spring morning (light), 🌌 Cosmic violet (dark), Classic.
   Recolours the bundle and every drill by swapping the shared palette colours in their stylesheets
   (custom properties, plus a few interface colours written directly into rules); pictures keep their own colours.
   Spring morning always uses the light styles and Cosmic violet always the dark ones, whatever the device is set to:
   the drills' own "dark mode" rules are switched on or off for them. Classic brings the original colours back exactly.
   This file is the single source: tools/build_shell.py puts it into shell/app.js and into every drill. ===== */
if(window.__dpTheme||window.__dpScan)return;
var D=document,root=D.documentElement;
function SH(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
var sh=SH();
function store(){try{return (sh||window).localStorage}catch(e){return null}}
function theme(){var L=store(),v=null;try{v=L&&L.getItem('drillpack:shell:theme')}catch(e){}return v==='classic'||v==='spring'||v==='cosmic'?v:'sun'}
function isOn(){return theme()!=='classic'}
/* classic palette keys: light, then dark */
var LIGHT={bg:['#f2f4f0','#f2f5f3','#f7f5ef'],bg2:['#fbfbf8'],bar:['#ffffff','#fff'],fg:['#1c2421','#1b2421'],muted:['#5d6b65','#5d6b66'],
  line:['#d5ddd8','#d8e0dc'],line2:['#bcc8c2'],line3:['#e3e9e5'],line4:['#e7ece8'],acc:['#2f7a5f','#2b7a5e'],soft:['#e2efe9','#e1efe9'],
  gold:['#9a6a12'],goldS:['#f6ecd6'],ok:['#2f7a4a'],okS:['#e3f2e7'],bad:['#f8e6e1','#f7e5e0'],badL:['#dca395'],tint:['rgba(47,122,95,.09)','rgba(47,122,95,0.09)']};
var DARK={bg:['#141a18','#111715'],bg3:['#0f1a15'],bar:['#1c2422','#19211f'],fg:['#e6ece8','#e3ebe7'],muted:['#97a6a0','#93a39c'],
  line:['#2f3b37','#2b3632'],line2:['#3d4b46'],line3:['#25302c'],acc:['#6cc4a0','#62c39c'],soft:['#1d3029','#1d3229'],
  gold:['#e0b357','#e0b45e'],goldS:['#3a2f17','#2f2717'],ok:['#7fd49a'],okS:['#1d3326']};
/* other drills' own palettes: recoloured by Spring morning and Cosmic violet only (Sun stays as it always was) */
var LIGHTX={'bg': ['#f3f4f1'], 'fg': ['#1d2320'], 'muted': ['#5e6a64'], 'line': ['#d9dfdb'], 'acc': ['#2b6f8f'], 'soft': ['#e2eef4']},DARKX={'bg': ['#121615', '#0f121b'], 'bar': ['#1a201e', '#171b28'], 'line': ['#2c3633', '#2c3346'], 'fg': ['#e5e9f4'], 'muted': ['#9aa2bc'], 'acc': ['#7cc0e0', '#8fa8ff'], 'soft': ['#1c2c34', '#232c4a']};
/* drills with their own cream paper (Аудирование): softened by Spring morning only */
var SPRINGX={bg:['#f6f3ec','#eef1f6','#f4f2ee'],bar:['#fffdf8'],line:['#d5dbe8','#dedad3']};
var PAL={
 sun:{l:{bg:'#fbf2e2',bg2:'#fdf7ec',bar:'#fffaf0',fg:'#33281c',muted:'#7b6a52',line:'#ecd9b8',line2:'#dcc196',line3:'#f3e4c8',line4:'#f6e8cf',acc:'#4a8636',soft:'#fde2cc',
        gold:'#b7790a',goldS:'#ffefb8',ok:'#3f7f2f',okS:'#e8f3d6',bad:'#fde3d6',badL:'#f0a879',tint:'rgba(222,146,70,.13)'},
      d:{bg:'#1c1611',bg3:'#1d1610',bar:'#271f17',fg:'#f4e7d2',muted:'#c0a98a',line:'#45372a',line2:'#5a4733',line3:'#33291f',acc:'#a8d27a',soft:'#4a2f22',
        gold:'#f5c242',goldS:'#47360f',ok:'#a8d27a',okS:'#2c3a1b'}},
 spring:{l:{bg:'#e1dccd',bg2:'#e5e0d2',bar:'#e9e4d7',fg:'#2d2c26',muted:'#57584d',line:'#ccc5b1',line2:'#b4ab93',line3:'#d8d2c1',line4:'#ddd7c8',acc:'#33694b',soft:'#e8d9d1',
        gold:'#765612',goldS:'#e8d6ab',ok:'#316a49',okS:'#d3dcc0',bad:'#ecd3cd',badL:'#cc9a8f',tint:'rgba(196,140,110,.13)'},force:'light'},
 cosmic:{d:{bg:'#0c0915',bg2:'#120d20',bg3:'#0e0a19',bar:'#171127',fg:'#ece6ff',muted:'#a99dcc',line:'#2c2347',line2:'#3c3062',line3:'#1f1836',line4:'#1f1836',acc:'#b39bff',soft:'#2b1e52',
        gold:'#f0c46a',goldS:'#3a2c12',ok:'#7ee0b5',okS:'#16332a',bad:'#3d1a2c',badL:'#e88aa8',tint:'rgba(179,155,255,.14)'},force:'dark'}};
function mapFor(t){var P=PAL[t],M={};if(!P)return M;
  function put(src,dst){if(!dst)return;for(var k in src){var to=dst[k]||(k==='bg2'||k==='bg3'?dst.bg:k==='line4'?dst.line3:null);if(!to)continue;src[k].forEach(function(c){M[c]=to})}}
  if(P.force==='light'){put(DARK,P.l);put(DARKX,P.l);put(LIGHT,P.l);put(LIGHTX,P.l);if(t==='spring')put(SPRINGX,P.l)}else if(P.force==='dark'){put(LIGHT,P.d);put(LIGHTX,P.d);put(DARK,P.d);put(DARKX,P.d)}else{put(LIGHT,P.l);put(DARK,P.d)}
  return M}
/* colours written directly into rules (not pictures): swapped too */
var LIT={'#2f7a5f':1,'#2b7a5e':1,'#6cc4a0':1,'#62c39c':1,'#f2f4f0':1,'#141a18':1,'#e2efe9':1,'#1d3029':1,'#d5ddd8':1,'#2f3b37':1};
var RE=/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(\s*[0-9.]+\s*,\s*[0-9.]+\s*,\s*[0-9.]+\s*(?:,\s*[0-9.]+\s*)?\)/gi;
function norm(c){return c.toLowerCase().replace(/\s+/g,'')}
var MAP={},CUR='';
function swap(v,all){return v.replace(RE,function(c){var k=norm(c),n=MAP[k];if(n&&(all||LIT[k]))return n;return c})}
var DK=/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/i,LT=/\(\s*prefers-color-scheme\s*:\s*light\s*\)/i,YES='(min-width: 0px)',NO='(max-width: 0.001px)';
function media(r,force){var m=r.media;if(!m)return;var o=r.__dpm!=null?r.__dpm:m.mediaText;if(!DK.test(o)&&!LT.test(o))return;
  var want=o;if(force==='dark')want=o.replace(DK,YES).replace(LT,NO);else if(force==='light')want=o.replace(DK,NO).replace(LT,YES);
  if(want!==m.mediaText){if(r.__dpm==null)r.__dpm=o;try{m.mediaText=want}catch(e){}}}
function rules(list,force){for(var i=0;i<list.length;i++){var r=list[i];
    if(r.media&&r.cssRules)media(r,force);
    if(r.cssRules&&!r.style){rules(r.cssRules,force);continue}
    if(r.cssRules&&r.style)try{rules(r.cssRules,force)}catch(e){}
    var s=r.style;if(!s)continue;
    if(r.__dpo){for(var p in r.__dpo)s.setProperty(p,r.__dpo[p][0],r.__dpo[p][1]);r.__dpo=null}
    if(!CUR||CUR==='classic')continue;
    for(var j=0;j<s.length;j++){var p2=s[j],v=s.getPropertyValue(p2);if(!v||v.length>600)continue;
      var nv=swap(v,p2.indexOf('--')===0);if(nv!==v){if(!r.__dpo)r.__dpo={};if(!r.__dpo[p2])r.__dpo[p2]=[v,s.getPropertyPriority(p2)];s.setProperty(p2,nv,s.getPropertyPriority(p2))}}}}
function apply(){var t=theme();CUR=t;MAP=mapFor(t);var P=PAL[t]||{},force=P.force||'';
  root.classList.toggle('dp-sun',t==='sun');root.classList.toggle('dp-spring',t==='spring');root.classList.toggle('dp-cosmic',t==='cosmic');
  try{root.style.colorScheme=force||''}catch(e){}
  [].forEach.call(D.styleSheets,function(sh2){var o=sh2.ownerNode;if(o&&o.id==='dp-sun-extra')return;var L;try{L=sh2.cssRules}catch(e){return}if(L)rules(L,force)});
  if(D===(sh||window).document){var m=D.querySelectorAll('meta[name=theme-color]'),c={sun:['#fbf2e2','#1c1611'],spring:['#e1dccd','#e1dccd'],cosmic:['#0c0915','#0c0915'],classic:['#f2f4f0','#141a18']}[t];
    if(m[0])m[0].content=c[0];if(m[1])m[1].content=c[1]}}
if(!D.getElementById('dp-sun-extra')&&D!==(sh||window).document){var x=D.createElement('style');x.id='dp-sun-extra';
  x.textContent='html.dp-sun .dp-khb{background:rgba(255,250,240,.95);border-color:#ecd9b8;color:#6b5a44}html.dp-sun .dp-khb kbd{background:#fff3dc;border-color:#e3c99c;color:#33281c}'+
  '@media (prefers-color-scheme:dark){html.dp-sun .dp-khb{background:rgba(39,31,23,.95);border-color:#45372a;color:#d9c6a8}html.dp-sun .dp-khb kbd{background:#33291f;border-color:#5a4733;color:#f4e7d2}}'+
  'html.dp-spring .dp-khb{background:rgba(233,228,215,.96);border-color:#ccc5b1;color:#57584d}html.dp-spring .dp-khb kbd{background:#e1dccd;border-color:#b4ab93;color:#2d2c26}'+
  'html.dp-cosmic .dp-khb{background:rgba(23,17,39,.95);border-color:#2c2347;color:#a99dcc}html.dp-cosmic .dp-khb kbd{background:#1f1836;border-color:#3c3062;color:#ece6ff}';
  (D.head||root).appendChild(x)}
var t=0;function soon(){if(!t)t=setTimeout(function(){t=0;if(isOn())apply()},60)}
window.__dpTheme={apply:apply,on:isOn,theme:theme};
function start(){apply();
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){if(ms[i].target&&ms[i].target.nodeName==='STYLE'){soon();return}var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeName==='STYLE'||n.nodeName==='LINK'){soon();return}}}}).observe(D.documentElement,{childList:true,subtree:true})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
addEventListener('load',function(){if(isOn())apply()});
addEventListener('message',function(e){if(e.data&&e.data.dp==='theme'){apply();[].forEach.call(D.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(x){}})}});
})();

;

/* focus mode: ˅ in the bar hides it, the tab at the bottom (tap or swipe up) shows it again; remembered on this device */
(function(){
  var b=document.body,K='dp-focus',hide=document.getElementById('fcsHide'),show=document.getElementById('fcsShow');
  if(!hide||!show)return;
  function set(on){b.classList.toggle('dp-focus',on);try{on?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch(e){}
    try{dispatchEvent(new Event('resize'))}catch(e){}}
  try{if(localStorage.getItem(K)==='1')b.classList.add('dp-focus')}catch(e){}
  hide.addEventListener('click',function(){set(true);show.focus({preventScroll:true})});
  show.addEventListener('click',function(){set(false);hide.focus({preventScroll:true})});
  var y0=null;
  show.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
  show.addEventListener('touchmove',function(e){if(y0!=null&&y0-e.touches[0].clientY>12){y0=null;set(false)}},{passive:true});
  show.addEventListener('touchend',function(){y0=null},{passive:true});
})();

;

/* ⋮ → Display: one choice of look — colour themes (Sun, Spring morning, Cosmic violet, Classic) or the Night / E-ink filters */
(function(){var box=document.querySelector('.look');if(!box)return;var E=document.getElementById('einkBtn'),N=document.getElementById('nightBtn');
  function on(b){return b&&b.getAttribute('aria-pressed')==='true'}
  function th(){return window.__dpTheme&&window.__dpTheme.theme?window.__dpTheme.theme():'sun'}
  function cur(){return on(N)?'night':on(E)?'eink':th()}
  function paint(){var c=cur();[].forEach.call(box.querySelectorAll('[data-look]'),function(b){b.setAttribute('aria-checked',String(b.dataset.look===c))})}
  function tell(){[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(e){}})}
  box.addEventListener('click',function(e){var b=e.target.closest('[data-look]');if(!b)return;var x=b.dataset.look;
    if(x==='eink'){if(on(N))N.click();if(!on(E))E.click()}else if(x==='night'){if(!on(N))N.click()}
    else{if(on(N))N.click();if(on(E))E.click();try{localStorage.setItem('drillpack:shell:theme',x)}catch(err){}if(window.__dpTheme)window.__dpTheme.apply();tell()}
    paint()});
  document.getElementById('menu').addEventListener('click',function(){setTimeout(paint,0)});paint();
  /* a look chosen on another device arrived through sync */
  window.__dpLookSync=function(){if(window.__dpLookApply)window.__dpLookApply();if(window.__dpTheme)window.__dpTheme.apply();tell();paint()}})();
;

/* ======================= side.js — side menu (computer) and drill list (phone) ======================= */
(function(){
var D=document,tabs=D.getElementById('tabs'),bar=D.querySelector('header.bar'),stage=D.getElementById('stage');
if(!tabs||!bar||!stage)return;
var ACT=window.__dpCATN||['Learn','Words','Listen','Write'];
function T(id){return D.getElementById('t-'+id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function icon(b){var ic=b&&b.querySelector('.ic');return ic?ic.innerHTML:''}
function langs(){var G=window.__dpGroups||[];
  return [].slice.call(tabs.querySelectorAll('.t')).filter(function(b){return b.id!=='t-today'&&!b.classList.contains('tm')&&!b.hidden}).map(function(b){
    var id=b.id.slice(2),g=G.filter(function(x){return x.id===id})[0],lb=b.querySelector('.lb');lb=lb?lb.textContent:id;
    return {id:id,btn:b,label:lb,ms:g?g.ms:null}})}
function cur(){if(D.body.classList.contains('dp-today'))return null;var f=stage.querySelector('iframe:not([hidden])');return f?String(f.dataset.id).replace(/^case-/,''):null}
function curLang(c){c=c||cur();if(!c)return null;var L=langs();for(var i=0;i<L.length;i++){if(L[i].id===c||(L[i].ms&&L[i].ms.some(function(m){return m[0]===c})))return L[i].id}return null}
function byAct(ms){var out=[];ms.forEach(function(m){var a=m[3]||0;(out[a]=out[a]||[]).push(m)});return out}
/* ---------- Dec 2026: one switch, two views of the same drills (By language · By drill type) and one search field ---------- */
var TG=window.__dpTags||null;
/* Dec 2026: drills that are not a language (Мосты) show only in the By-drill-type view and in search */
var NOTLANG={bridge:1};
var VK='drillpack:shell:menuview';function view(){return lg(VK)==='type'?'type':'lang'}
var TYPES=[['grammar','Grammar',['ru','ruth','rusatz','de','satz','deirr','zhpat','zhpart','hsk','fr','en','by','cu']],
  ['preps','Prepositions & endings',['zhprep','derek','ruend','deend']],
  ['conn','Connectors',['zhconn','ruconn','deconn','frconn','enconn']],
  ['words','Words & phrases',['zhv','zhkarten','zhhom','zhrad','zhzi','zhmw','zhkou','debild','rubild','dekarten','deredem','enpv','encol']],
  ['wform','Word formation',['wf-ru','wf-de','wf-fr','wf-en','wf-by']],
  ['listen','Listening',['zhl','zhl2','zhmy','zhpod','zhfog','zhalien','zhtone','rul','dehoer']],
  ['real','Real speech',['zhreal','dereal','rureal','zhsent','desatz']],
  ['write','Writing, speaking & analysis',['zhret','zhwr','ruwr','dewr','deakad','frakad','zhan','ruan','dean','fran']],
  ['natural','Natural & idiomatic',['denat','frnat','ennat']],
  ['findfix','Find & fix',['deff','ruff','zhff']],
  ['cross','Cross-language',['bridge','motion','rudeprep','rubg']]];
function allDrills(){var out=[];langs().forEach(function(L){if(L.ms)L.ms.forEach(function(m){out.push({id:m[0],name:m[1],lang:L.label,lid:L.id})});else out.push({id:L.id,name:L.label,lang:'',lid:L.id,solo:1})});return out}
function byType(){var A=allDrills(),by={},used={};A.forEach(function(d){by[d.id]=d});
  var out=TYPES.map(function(t){var ds=t[2].map(function(id){return by[id]}).filter(Boolean);ds.forEach(function(d){used[d.id]=1});return {id:t[0],label:t[1],ds:ds}});
  var rest=A.filter(function(d){return !used[d.id]});if(rest.length)out.push({id:'other',label:'Other',ds:rest});return out.filter(function(t){return t.ds.length})}
var QS='';
function qMatch(d,q){q=String(q||'').trim().toLowerCase();if(!q)return true;var ps=q.split(/\s+/),tags=ps.filter(function(x){return x.charAt(0)==='#'}).map(function(x){return x.slice(1)}).filter(Boolean),ws=ps.filter(function(x){return x.charAt(0)!=='#'});
  if(tags.length){if(!TG)return false;var labs=TG.of(d.id).map(function(t){return (t+' '+TG.label(t)).toLowerCase()});if(!tags.every(function(t){return labs.some(function(l){return l.indexOf(t)>=0})}))return false}
  var hay=(d.name+' '+d.lang+' '+d.id).toLowerCase();return ws.every(function(w){return hay.indexOf(w)>=0})}
function recentIds(){var o={};try{o=JSON.parse(lg(UK)||'{}')||{}}catch(e){}var P=pinsNow(),ids={};allDrills().forEach(function(d){ids[d.id]=1});
  return Object.keys(o).filter(function(k){return ids[k]&&P.indexOf(k)<0&&o[k]&&o[k].t}).sort(function(a,b){return o[b].t-o[a].t}).slice(0,3)}
function nameOf(id){return window.__dpNameOf?window.__dpNameOf(id):id}
function viewSw(cls){var v=view();return '<div class="v3view '+(cls||'')+'" role="group" aria-label="Arrange the menu"><button type="button" data-view="lang" aria-pressed="'+(v==='lang')+'">By language</button><button type="button" data-view="type" aria-pressed="'+(v==='type')+'">By drill type</button></div>'}
function searchBox(cls){return '<input type="search" class="v3q '+(cls||'')+'" data-q="1" enterkeyhint="search" placeholder="Find a drill · #tag" aria-label="Find a drill by name or #tag" value="'+esc(QS)+'">'}
function go(id){if(/^ext:/.test(id)){if(window.__dpExt)window.__dpExt(id.slice(4));return}if(id==='mlog'){if(window.__dpMlog)window.__dpMlog();return}if(/^lib:/.test(id)){if(window.__dpLib)window.__dpLib(id.slice(4));return}var t=T(id);if(t)t.click()}
/* ---------- v6: a star on every drill (pin from anywhere), the Listen library per language ---------- */
function pinsNow(){return window.__dpPins?window.__dpPins():[]}
function star(id,nm){var on=pinsNow().indexOf(id)>=0;return '<button type="button" class="v3st" data-star="'+esc(id)+'" aria-pressed="'+on+'" title="'+(on?'Unpin':'Pin to Today')+'" aria-label="'+(on?'Unpin ':'Pin ')+esc(nm||id)+'">'+(on?'★':'☆')+'</button>'}
function hasLib(L){var S=window.__dpLibSrc||{};return L.ms&&L.ms.some(function(m){return S[m[0]]})}
function starClick(b){var id=b.dataset.star;if(window.__dpTogglePin)window.__dpTogglePin(id);var on=pinsNow().indexOf(id)>=0;
  [].forEach.call(D.querySelectorAll('[data-star="'+id.replace(/"/g,'')+'"]'),function(x){x.setAttribute('aria-pressed',String(on));x.textContent=on?'★':'☆';x.title=on?'Unpin':'Pin to Today'});lastSide='';paintSide()}
window.__dpSidePaint=function(){lastSide='';paintSide()};

/* ---------- usage, for the home shortcuts ---------- */
var UK='drillpack:shell:use';
addEventListener('drillpack:switch',function(){setTimeout(function(){var c=cur();if(!c)return;var o={};try{o=JSON.parse(lg(UK)||'{}')||{}}catch(e){}
  var r=o[c]||(o[c]={n:0,t:0});r.n++;r.t=Date.now();ls(UK,JSON.stringify(o));paintSide()},80)});

/* ---------- desktop sidebar ---------- */
var side=D.createElement('aside');side.className='v3side';side.setAttribute('aria-label','Languages and drills');D.body.appendChild(side);
var opener=D.createElement('button');opener.type='button';opener.className='v3open';opener.title='Show the side menu';opener.setAttribute('aria-label','Show the side menu');opener.textContent='☰';
bar.insertBefore(opener,bar.firstChild);
var SK='drillpack:shell:side';
function sideOn(){return lg(SK)!=='off'}
function applySide(){var on=sideOn();D.body.classList.toggle('v3s',on);D.body.classList.toggle('v3s-off',!on);try{dispatchEvent(new Event('resize'))}catch(e){}}
opener.addEventListener('click',function(){ls(SK,'on');applySide();paintSide()});
var openL={};
function rowD(d,c,lang){return '<div class="v3r"><button type="button" class="v3d v3pd" data-go="'+esc(d.id)+'" aria-current="'+(d.id===c)+'"><span class="ic" aria-hidden="true">'+icon(T(d.id))+'</span><span>'+esc(d.name)+(lang&&d.lang?'<small class="v3lg">'+esc(d.lang)+'</small>':'')+'</span></button>'+star(d.id,d.name)+'</div>'}
function listHTML(c,cl){var h='';
  if(QS.trim()){var M=allDrills().filter(function(d){return qMatch(d,QS)});
    return '<p class="v3h">'+M.length+' found</p>'+(M.length?M.map(function(d){return rowD(d,c,true)}).join(''):'<p class="tg-none">No drill matches. Tags: '+(TG?TG.TAGS.map(function(t){return '#'+t[0]}).join(' '):'')+'</p>')}
  if(view()==='type'){byType().forEach(function(t){var open=openT[t.id]!=null?openT[t.id]:t.ds.some(function(d){return d.id===c});
      h+='<details class="v3l" data-t="'+esc(t.id)+'"'+(open?' open':'')+'><summary class="v3a"><span class="ic v3ti" aria-hidden="true">'+TICON[t.id]+'</span><span>'+esc(t.label)+'</span><small class="tg-cnt">'+t.ds.length+'</small><span class="chev" aria-hidden="true">▶</span></summary><div class="v3body">'+
        t.ds.map(function(d){return rowD(d,c,true)}).join('')+'</div></details>'});return h}
  langs().forEach(function(L){if(NOTLANG[L.id])return;
    if(!L.ms){h+='<button type="button" class="v3a" data-go="'+esc(L.id)+'" aria-current="'+(c===L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span></button>';return}
    var open=openL[L.id]!=null?openL[L.id]:L.id===cl;
    h+='<details class="v3l" data-l="'+esc(L.id)+'"'+(open?' open':'')+'><summary class="v3a" aria-current="'+(L.id===cl)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><span class="chev" aria-hidden="true">▶</span></summary><div class="v3body">';
    byAct(L.ms).forEach(function(list,a){if(!list)return;h+='<p class="v3h">'+esc(ACT[a]||'')+'</p>'+
      list.map(function(m){return '<div class="v3r"><button type="button" class="v3d" data-go="'+esc(m[0])+'" aria-current="'+(m[0]===c)+'">'+esc(m[1])+'</button>'+star(m[0],m[1])+'</div>'}).join('')});
    h+='</div></details>'});
  return h}
var TICON={grammar:'📐',preps:'🔗',conn:'🧩',words:'🗂',wform:'🌱',listen:'🎧',real:'🎙',write:'✍',natural:'🗣',findfix:'🔍',cross:'🌉',other:'•'};
function sideHTML(){var c=cur(),cl=curLang(c),h='<div class="v3brand"><span>Drills</span><button type="button" class="v3x" data-x="1" title="Hide the side menu" aria-label="Hide the side menu">«</button></div>';
  var tb=T('today'),pg=window.__dpPage?window.__dpPage():'today';h+='<button type="button" class="v3a" data-go="today" aria-current="'+(!c&&pg==='today')+'"><span class="ic" aria-hidden="true">'+icon(tb)+'</span><span>Today</span></button><button type="button" class="v3a v3ml" data-go="mlog" aria-current="'+(!c&&pg==='mlog')+'"><span class="ic" aria-hidden="true">📒</span><span>Mistakes log</span></button>'+
    '<button type="button" class="v3a v3libtop" data-go="lib:" aria-current="'+(!c&&pg==='lib')+'"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span></button>'+
    ['prog','find'].map(function(x){return '<button type="button" class="v3a v3x-'+x+'" data-go="ext:'+x+'" aria-current="'+(!c&&pg===x)+'"><span class="ic" aria-hidden="true">'+(x==='prog'?'🌃':'🔎')+'</span><span>'+(x==='prog'?'Progress':'Find a word')+'</span></button>'}).join('')+'<div class="v3sep"></div>';
  var P=pinsNow(),R=recentIds(),by={};allDrills().forEach(function(d){by[d.id]=d});
  if(P.length)h+='<p class="v3h v3ph">Pinned</p>'+P.map(function(id){var d=by[id]||{id:id,name:nameOf(id),lang:''};return rowD(d,c,false)}).join('');
  if(R.length)h+='<p class="v3h">Recent</p>'+R.map(function(id){return rowD(by[id],c,false)}).join('');
  if(P.length||R.length)h+='<div class="v3sep"></div>';
  h+=viewSw()+searchBox()+'<div class="v3res">'+listHTML(c,cl)+'</div>';
  return h}
var openT={};
var lastSide='';
function paintSide(){if(!sideOn())return;var h=sideHTML();if(h===lastSide)return;var st=side.scrollTop,ae=D.activeElement,typing=ae&&ae.classList&&ae.classList.contains('v3q')&&side.contains(ae),pos=typing?ae.selectionStart:0;side.innerHTML=h;lastSide=h;side.scrollTop=st;
  if(typing){var q=side.querySelector('.v3q');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(e){}}}}
side.addEventListener('click',function(e){var vw=e.target.closest('[data-view]');if(vw){ls(VK,vw.dataset.view);lastSide='';paintSide();return}var x=e.target.closest('[data-x]');if(x){ls(SK,'off');applySide();return}
  var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}
  var g=e.target.closest('[data-go]');if(!g)return;e.preventDefault();var id=g.dataset.go;
  if(id==='today'){if(window.__dpToday)window.__dpToday();setTimeout(paintSide,60);return}go(id);setTimeout(paintSide,60)});
/* only what you open or close yourself is remembered; the open drill's language opens by itself and closes again when you leave it */
side.addEventListener('click',function(e){var s=e.target.closest('summary'),d=s&&s.parentNode;if(!d||!d.classList.contains('v3l'))return;if(d.dataset.t)openT[d.dataset.t]=!d.open;else openL[d.dataset.l]=!d.open;lastSide=''});
side.addEventListener('input',function(e){if(!e.target.classList.contains('v3q'))return;QS=e.target.value;var r=side.querySelector('.v3res');if(r){var c=cur();r.innerHTML=listHTML(c,curLang(c))}lastSide=''});
side.addEventListener('keydown',function(e){if(e.target.classList&&e.target.classList.contains('v3q')&&e.key==='Enter'){var b=side.querySelector('.v3res [data-go]');if(b){e.preventDefault();b.click()}}});
addEventListener('drillpack:switch',function(){setTimeout(paintSide,40)});
new MutationObserver(function(){setTimeout(paintSide,30)}).observe(D.body,{attributes:true,attributeFilter:['class']});
applySide();paintSide();

/* ---------- phone: the language sheet becomes one directory ---------- */
function dirList(openId){var c=cur(),h='';
  function row(d,lang){return '<div class="v3r"><button type="button" class="v3c" data-go="'+esc(d.id)+'" aria-current="'+(d.id===c)+'">'+esc(d.name)+(lang&&d.lang?' <small class="v3lg">'+esc(d.lang)+'</small>':'')+'</button>'+star(d.id,d.name)+'</div>'}
  if(QS.trim()){var M=allDrills().filter(function(d){return qMatch(d,QS)});return '<div class="v3dl on"><div class="v3dr"><b>'+M.length+' found</b><div class="v3rows">'+M.map(function(d){return row(d,true)}).join('')+'</div></div></div>'}
  if(view()==='type'){byType().forEach(function(t){h+='<details class="v3dl"'+(t.ds.some(function(d){return d.id===c})?' open':'')+'><summary><span class="ic v3ti" aria-hidden="true">'+TICON[t.id]+'</span><span>'+esc(t.label)+'</span><small>'+t.ds.length+' drills</small></summary><div class="v3dr"><div class="v3rows">'+t.ds.map(function(d){return row(d,true)}).join('')+'</div></div></details>'});return h}
  langs().forEach(function(L){if(NOTLANG[L.id])return;
    if(!L.ms){h+='<div class="v3dl"><button type="button" class="v3one" data-go="'+esc(L.id)+'"><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>open ›</small></button></div>';return}
    h+='<details class="v3dl"'+(L.id===openId?' open':'')+'><summary><span class="ic" aria-hidden="true">'+icon(L.btn)+'</span><span>'+esc(L.label)+'</span><small>'+L.ms.length+' drills</small></summary><div class="v3dr">';
    byAct(L.ms).forEach(function(list,a){if(!list)return;h+='<b>'+esc(ACT[a]||'')+'</b><div class="v3rows">'+list.map(function(m){return row({id:m[0],name:m[1]},false)}).join('')+'</div>'});
    h+='</div></details>'});
  return h}
function dirHTML(openId,cls){var h='<div class="v3dir'+(cls?' '+cls:'')+'">';
  var P=pinsNow(),R=recentIds(),by={};allDrills().forEach(function(d){by[d.id]=d});
  if(R.length)h+='<div class="v3dl v3rec"><div class="v3dr"><b>Recent</b><div class="v3rows">'+R.map(function(id){var d=by[id];return '<div class="v3r"><button type="button" class="v3c" data-go="'+esc(id)+'">'+esc(d.name)+(d.lang?' <small class="v3lg">'+esc(d.lang)+'</small>':'')+'</button>'+star(id,d.name)+'</div>'}).join('')+'</div></div></div>';
  h+='<div class="v3dl"><button type="button" class="v3one v3libtop" data-go="lib:"><span class="ic" aria-hidden="true">🎧</span><span>Listening library</span><small>中文 · Deutsch · Русский ›</small></button></div>'+
    '';
  /* Dec 2026: the list comes first — Progress and Find a word live on Today, and the search field opens from the 🔍 button */
  h+='<div class="v7tools'+(QS.trim()?' v7q':'')+'">'+viewSw('v3view-m')+'<button type="button" class="v7sb" data-qopen="1" aria-label="Find a drill by name or #tag" title="Find a drill" aria-expanded="'+!!QS.trim()+'"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg></button>'+searchBox('v3q-m')+'</div><div class="v3dres">'+dirList(openId)+'</div>';
  return h+'</div>'}
var back=D.getElementById('lpkBack');
function closeSheetThen(fn){if(back&&!back.hidden){back.hidden=true;var hs=null;try{hs=history.state}catch(e){}if(hs&&hs.lpk){try{history.back()}catch(e){}setTimeout(fn,260);return}}fn()}
if(back)new MutationObserver(function(){if(back.hidden)return;var g=back.querySelector('.lpk-grid');if(!g)return;var old=back.querySelector('.v3dir');if(old)old.remove();
  var box=D.createElement('div');box.innerHTML=dirHTML(curLang());var dir=box.firstChild;g.parentNode.insertBefore(dir,g);g.classList.add('v3hide');
  var hh=g.previousElementSibling;if(hh&&hh.tagName==='H2'&&!hh.dataset.v3){hh.dataset.v3='1';hh.textContent='Languages · tap a drill'}
  dir.addEventListener('input',function(e){if(!e.target.classList.contains('v3q'))return;QS=e.target.value;dir.querySelector('.v3dres').innerHTML=dirList(curLang())});
  var tapT=0;dir.addEventListener('click',function(e){if(e.target.closest('summary'))tapT=Date.now()},true);
  dir.addEventListener('toggle',function(e){var d=e.target;if(!d.open||!d.classList||!d.classList.contains('v3dl'))return;
    [].forEach.call(dir.querySelectorAll('details.v3dl[open]'),function(o){if(o!==d)o.open=false});
    var sh=dir.closest('.lpk');if(!sh||Date.now()-tapT>800)return;requestAnimationFrame(function(){var top=d.getBoundingClientRect().top-sh.getBoundingClientRect().top+sh.scrollTop-8;try{sh.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}catch(x){sh.scrollTop=Math.max(0,top)}})},true);
  dir.addEventListener('click',function(e){var qo=e.target.closest('[data-qopen]');if(qo){var tl=qo.parentNode,q=tl.querySelector('.v3q'),on=!tl.classList.contains('v7q');tl.classList.toggle('v7q',on);qo.setAttribute('aria-expanded',String(on));
      if(on){try{q.focus()}catch(x){}}else if(QS){QS='';q.value='';dir.querySelector('.v3dres').innerHTML=dirList(curLang())}return}
    var vw=e.target.closest('[data-view]');if(vw){ls(VK,vw.dataset.view);dir.querySelectorAll('[data-view]').forEach(function(x){x.setAttribute('aria-pressed',String(x===vw))});dir.querySelector('.v3dres').innerHTML=dirList(curLang());lastSide='';paintSide();return}var st=e.target.closest('[data-star]');if(st){e.preventDefault();starClick(st);return}var b=e.target.closest('[data-go]');if(!b)return;e.preventDefault();var id=b.dataset.go;closeSheetThen(function(){go(id)})})}).observe(back,{attributes:true,attributeFilter:['hidden']});

})();
;

/* ======================= phone-bar.js — phone: main button, menu tab, gestures ======================= */
(function(){
var D=document,body=D.body,bar=D.querySelector('header.bar'),stage=D.getElementById('stage');
if(!bar||!stage)return;
var PHONE=matchMedia('(max-width:640px)');
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}

/* ---------- 3. the drill's main button sits in the bottom bar ---------- */
var act=D.createElement('button');act.type='button';act.className='v4act';var menu=D.getElementById('menu');bar.insertBefore(act,menu);
var owner=null,fn=null;
window.__dpBarAct={
  inBar:function(){return PHONE.matches&&!body.classList.contains('dp-focus')&&!body.classList.contains('dp-today')},
  show:function(fid,label,dis,f){var c=curF();if(!c||String(c.dataset.id)!==String(fid))return;owner=fid;fn=f;if(act.textContent!==label)act.textContent=label;act.disabled=!!dis;body.classList.add('v4a')},
  hide:function(fid){if(owner!==fid)return;owner=null;fn=null;body.classList.remove('v4a')}};
act.addEventListener('click',function(){if(fn)try{fn()}catch(e){}});act.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
function repaint(){owner=null;fn=null;body.classList.remove('v4a');var f=curF();if(!f)return;try{if(f.contentWindow.__dpV3Paint)f.contentWindow.__dpV3Paint()}catch(e){}}
addEventListener('drillpack:switch',function(){setTimeout(repaint,60)});
PHONE.addEventListener&&PHONE.addEventListener('change',repaint);
/* avoid an endless loop: the observer above reacts to class changes, so it only repaints when focus/today changed */
(function(){var last='';new MutationObserver(function(){var k=body.classList.contains('dp-focus')+'|'+body.classList.contains('dp-today');if(k===last)return;last=k;setTimeout(repaint,40)}).observe(body,{attributes:true,attributeFilter:['class']})})();

/* ---------- the menu tab in full-screen mode: big, labelled ---------- */
var fs=D.getElementById('fcsShow');if(fs&&!fs.querySelector('.fl')){var sp=D.createElement('span');sp.className='fl';sp.textContent='Menu';fs.appendChild(sp)}

/* ---------- 6. text size in ⋮ (phones too) ---------- */
var Z=[0.8,0.9,1,1.1,1.2,1.35,1.5];
function zcur(){var v=parseFloat(lg('drillpack:shell:zoom'))||1;return Z.indexOf(v)<0?1:v}
function zset(d){var i=Z.indexOf(zcur());if(i<0)i=2;i=d===0?2:Math.max(0,Math.min(Z.length-1,i+d));ls('drillpack:shell:zoom',String(Z[i]));
  [].forEach.call(D.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'zoom'},'*');[].forEach.call(f.contentWindow.document.querySelectorAll('iframe'),function(g){try{g.contentWindow.postMessage({dp:'zoom'},'*')}catch(x){}})}catch(x){}});zpaint()}
function zpaint(){var o=D.querySelector('.v4zoom output');if(o)o.textContent=Math.round(zcur()*100)+' %'}
var look=D.querySelector('.look');
if(look){var z=D.createElement('div');z.className='v4zoom';z.innerHTML='<b>Text size</b><button type="button" data-z="-1" aria-label="Smaller text">A−</button><output></output><button type="button" data-z="1" aria-label="Larger text">A+</button><button type="button" data-z="0" aria-label="Normal size" title="Normal size">↺</button>';
  look.parentNode.insertBefore(z,look.nextSibling);z.addEventListener('click',function(e){var b=e.target.closest('[data-z]');if(b)zset(+b.dataset.z)});zpaint();
  if(menu)menu.addEventListener('click',function(){setTimeout(zpaint,0)})}

/* ---------- 8. gestures: shown once on the phone, and again from ⋮ ---------- */
var gb=D.createElement('div');gb.className='v4g-back';gb.hidden=true;
/* Dec 2026: everything has a button now; the swipes are shortcuts and sit in one last line */
gb.innerHTML='<div class="v4g" role="dialog" aria-modal="true" aria-label="Getting around on the phone"><h2>Getting around on the phone</h2><ul>'+
  '<li><i>▴</i><span>Tap ▴ at the bottom<small>while you work, the bar folds to one row. ▴ opens the menu: the sections of the drill (Nouns, Verbs, Mistakes …) as a row of buttons, the list of drills, sound and settings. Android Back does the same.</small></span></li>'+
  '<li><i>🏳</i><span>Tap the flag or the drill name<small>every language and drill in one list — tap ☆ to pin a drill to Today</small></span></li>'+
  '<li><i>˅</i><span>Full screen<small>hides the bar; tap <b>Menu</b> at the bottom to bring it back</small></span></li>'+
  '<li><i>⇆</i><span>Shortcuts, if you like swiping<small>exercise to the left: next question or skip · to the right: back to the explanation · bottom bar sideways: next or previous section</small></span></li>'+
  '</ul><p style="margin:0 0 12px;color:var(--muted);font-size:.85rem">Swipes on the player and on the main button never count as exercise swipes.</p><button type="button" class="ok">Got it</button></div>';
body.appendChild(gb);
function gOpen(){gb.hidden=false;try{gb.querySelector('.ok').focus()}catch(e){}}
function gClose(){gb.hidden=true;ls('drillpack:shell:gest','1')}
gb.addEventListener('click',function(e){if(e.target===gb||e.target.closest('.ok'))gClose()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&!gb.hidden)gClose()});
if(look){var gbtn=D.createElement('button');gbtn.type='button';gbtn.className='b g';gbtn.textContent='Getting around on the phone';gbtn.style.marginBottom='10px';
  var row=D.createElement('div');row.className='row';row.style.margin='0 0 10px';row.appendChild(gbtn);var zz=D.querySelector('.v4zoom');(zz||look).parentNode.insertBefore(row,(zz||look).nextSibling);
  gbtn.addEventListener('click',function(){var bk=D.getElementById('bkBack');if(bk&&!bk.hidden){bk.click();if(!bk.hidden)bk.hidden=true}setTimeout(gOpen,200)})}
addEventListener('drillpack:switch',function(){if(PHONE.matches&&!lg('drillpack:shell:gest')&&curF())setTimeout(function(){if(!lg('drillpack:shell:gest')&&curF())gOpen()},900)});
})();
;

/* ======================= phone-fold.js — phone: bottom bar folds while you work ======================= */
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
;

/* ======================= display.js — Settings → Display ======================= */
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
;

/* ======================= gram.js — 💡 quick explanations for 中文, Deutsch, Русский (lamp button, Alt+G) ======================= */
/* 💡 Quick explanations (Dec 2026), like 💡 Бързи обяснения in Инглишко на шиш — for 中文, Deutsch and Русский.
   A lamp button on every drill of those languages opens a sheet with that language's grammar cards:
   中文: HSK 1–6 (zh-gram.json); Deutsch and Русский: a full taxonomy from A1 to native-level nuances (de-gram.json, ru-gram.json).
   The cards are built from tools/grammar/<lang>/*.txt by tools/build_grammar.py and load the first time the sheet opens.
   Each card can be marked ○ not yet / ◐ learning / ● mastered (self-assessment; counts per topic), saved with ☆,
   filtered by level, "hardest" and status, and listed by topic or in learning order (A1 → native).
   Alt+G opens it from the keyboard (also from inside a drill); text selected in the drill is looked up straight away. */
(function(){
var D=document,body=D.body,stage=D.getElementById('stage'),bar=D.querySelector('header.bar');
if(!stage||!body)return;
function lg(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function jg(k){try{return JSON.parse(lg(k,'{}'))||{}}catch(e){return {}}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var K_Y='drillpack:shell:zgY',K_PY='drillpack:shell:zgPy',K_SEEN='drillpack:shell:zgSeen';

/* ---------- the three languages ---------- */
var CEFR=[['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2'],['C1','C1'],['C2','C2'],['N','Native']];
var L={
  zh:{file:'zh-gram.json',group:'g-zh',name:'中文',tts:'zh-CN',voice:/^(zh|cmn)([-_]|$)/i,levels:[1,2,3,4,5,6].map(function(n){return [String(n),'HSK '+n]}),
    sub:'中文 grammar · HSK 1–6 · tap a card to open it',ph:'Search: 了, 把, ba, measure word, complement, although…',star:'drillpack:shell:zgStar',num:false,
    empty:'Try a shorter word, the Chinese characters, or toneless pinyin (e.g. <b>bei</b>, <b>yinwei</b>).'},
  de:{file:'de-gram.json',group:'g-de',name:'Deutsch',tts:'de-DE',voice:/^de([-_]|$)/i,levels:CEFR,
    sub:'German grammar · A1 → native · tap a card to open it',ph:'Search: Konjunktiv, Dativ, weil, Mittelfeld, word order…',star:'drillpack:shell:gramStar:de',num:true,
    empty:'Try a shorter word, a German term (Kasus, Nebensatz) or an English one (case, subordinate clause).'},
  ru:{file:'ru-gram.json',group:'g-ru',name:'Русский',tts:'ru-RU',voice:/^ru([-_]|$)/i,levels:CEFR,
    sub:'Russian grammar · A1 → native · tap a card to open it',ph:'Search: вид, падеж, ни, деепричастие, aspect, genitive…',star:'drillpack:shell:gramStar:ru',num:true,
    empty:'Try a shorter word, a Russian term (вид, падеж) or an English one (aspect, genitive).'}};
var LEVEL_ORDER={'1':1,'2':2,'3':3,'4':4,'5':5,'6':6,A1:1,A2:2,B1:3,B2:4,C1:5,C2:6,N:7};

/* which language is on screen: the open language group, else the drill's own id */
function curF(){return body.classList.contains('dp-today')?null:stage.querySelector('iframe:not([hidden])')}
var FORCE=null;   /* a card opened from "Find a word": no drill is open, the language comes with the card */
function curLang(){if(FORCE)return FORCE;var f=curF();if(!f)return null;
  var g=(window.__dpGroups||[]).filter(function(x){return x.btn&&x.btn.getAttribute('aria-selected')==='true'})[0];
  if(g)for(var k in L)if(L[k].group===g.id)return k;
  var id=String(f.dataset.id||'');
  if(/^(zh|hsk)/.test(id))return 'zh';if(/^(de|satz)|-de$/.test(id))return 'de';if(/^(ru)|-ru$/.test(id))return 'ru';return null}

/* ---------- styles ---------- */
var css=''+
'.zg-fab{position:fixed;right:max(12px,env(safe-area-inset-right,0px));z-index:2147481000;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);'+
  'background:var(--bar);color:var(--fg);font-size:21px;line-height:1;display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;'+
  'box-shadow:0 4px 14px rgba(0,0,0,.18);transition:transform .15s,opacity .2s;opacity:.94;padding:0}'+
'.zg-fab:hover{transform:scale(1.06);opacity:1}.zg-fab:focus-visible{outline:3px solid var(--accent);outline-offset:2px}'+
'.zg-fab[hidden]{display:none}.zg-fab.drag{transform:scale(1.12);opacity:1;cursor:grabbing}'+
'.zg-fab .zg-new{position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:var(--accent);border:2px solid var(--bar)}'+
'body.kb .zg-fab,body.dpg-on .zg-fab,body:has(#bkBack:not([hidden])) .zg-fab,body:has(#lpkBack:not([hidden])) .zg-fab{display:none}'+
'.zg-back{position:fixed;inset:0;z-index:2147483150;background:rgba(10,16,14,.45);display:flex;align-items:flex-end;justify-content:center}'+
'.zg-back[hidden]{display:none}'+
'.zg{background:var(--bar);color:var(--fg);width:min(780px,100vw);height:min(90vh,100%);border-radius:20px 20px 0 0;display:flex;flex-direction:column;'+
  'box-shadow:0 -8px 30px rgba(0,0,0,.25);animation:zgUp .22s ease-out;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden}'+
'@media (min-width:700px){.zg-back{align-items:center}.zg{border-radius:20px;height:min(88vh,920px)}}'+
'@keyframes zgUp{from{transform:translateY(28px);opacity:0}to{transform:none;opacity:1}}'+
'@media (prefers-reduced-motion:reduce){.zg{animation:none}}html.dp-eink .zg{animation:none}'+
'.zg-h{display:flex;align-items:center;gap:8px;padding:12px 14px 8px;border-bottom:1px solid var(--line)}'+
'.zg-h h2{flex:1;margin:0;font-size:1.15em;line-height:1.2}.zg-h h2 small{display:block;font-size:.68em;font-weight:500;color:var(--muted);margin-top:2px}'+
'.zg-x,.zg-ib{min-width:40px;height:40px;border-radius:20px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:1em;cursor:pointer;padding:0 10px}'+
'.zg-ib[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}.zg-ib[hidden]{display:none}'+
'.zg-ctl{padding:10px 14px 8px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--line)}'+
'.zg-q{width:100%;box-sizing:border-box;height:42px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);font:inherit;font-size:1em;padding:0 12px}'+
'.zg-q:focus{outline:2px solid var(--accent);outline-offset:0;border-color:var(--accent)}'+
'.zg-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
'@media (max-width:640px){#zgLv{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}#zgLv::-webkit-scrollbar{display:none}}'+
'.zg-chip{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 11px;cursor:pointer;white-space:nowrap}'+
'.zg-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bar);font-weight:600}'+
'.zg-sel{height:32px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:.86em;padding:0 8px;max-width:100%;flex:1 1 150px;min-width:0}'+
'.zg-sel.sm{flex:0 1 auto}'+
'.zg-n{font-size:.8em;color:var(--muted);margin-left:auto;white-space:nowrap}'+
'.zg-ctl>*{flex-shrink:0}.zg-prog{height:5px;border-radius:3px;background:var(--line);overflow:hidden;flex:none}.zg-prog i{display:block;height:100%;width:0;background:var(--accent)}'+
'.zg-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 14px calc(18px + env(safe-area-inset-bottom,0px));overscroll-behavior:contain}'+
'.zg-sec{margin:16px 2px 6px;font-size:.95em;color:var(--accent);display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}'+
'.zg-sec small{color:var(--muted);font-weight:400;font-size:.85em}.zg-sec .zg-sm{margin-left:auto;font-weight:600;color:var(--muted);font-size:.8em}'+
'.zg-c{border:1px solid var(--line);border-radius:14px;margin:7px 0;background:var(--bg);overflow:hidden;display:flex;flex-wrap:wrap}'+
'.zg-c.hl{outline:3px solid var(--accent);outline-offset:-1px}'+
'.zg-ch{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-align:left;background:none;border:0;color:inherit;font:inherit;padding:10px 12px;cursor:pointer}'+
'.zg-mk{flex:none;width:46px;border:0;border-left:1px solid var(--line);background:none;color:var(--muted);font:700 1.45em/1 system-ui,sans-serif;cursor:pointer;padding:0}'+
'.zg-mk[data-st="1"]{color:#d99a1b}.zg-mk[data-st="2"]{color:var(--accent)}'+
'.zg-dot{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box;vertical-align:-3px}'+
'.zg-dot[data-v="1"]{background:linear-gradient(90deg,currentColor 50%,transparent 50%)}.zg-dot[data-v="2"]{background:currentColor}'+
'.zg-st .zg-dot{width:13px;height:13px;margin-right:4px;vertical-align:-2px}'+
'.zg-t{font-size:1.12em;font-weight:700;line-height:1.3}.zg-nm{font-size:.88em;color:var(--muted);line-height:1.3}.zg-no{font-size:.72em;color:var(--muted);font-weight:600;margin-right:6px}'+
'body.dp-ov .zg-fab{display:none!important}.zg-ct{flex:1;min-width:0}.zg-lv{flex:none;font-size:.72em;font-weight:700;border-radius:8px;padding:2px 7px;background:var(--accent-soft);color:var(--accent);white-space:nowrap}'+
'.zg-hd{flex:none;font-size:.8em}'+
'.zg-ar{flex:none;color:var(--muted);transition:transform .15s}.zg-c.open .zg-ar{transform:rotate(90deg)}'+
'.zg-d{padding:0 12px 12px;display:none;flex:1 1 100%;min-width:0}.zg-c.open .zg-d{display:block}'+
'.zg-d p{margin:6px 0}.zg-d ul{margin:6px 0;padding-left:20px}.zg-d li{margin:3px 0}'+
'.zg-w,.zg-f,.zg-u,.zg-xc{margin:8px 0;padding:8px 10px;border-radius:10px;font-size:.94em}'+
'.zg-w{background:var(--accent-soft);background:color-mix(in srgb,#d99a1b 15%,var(--bar));border-left:4px solid #d99a1b}'+
'.zg-f{background:color-mix(in srgb,#7a5cc7 12%,var(--bar));border-left:4px solid #7a5cc7}'+
'.zg-u{background:color-mix(in srgb,#2b7bb9 12%,var(--bar));border-left:4px solid #2b7bb9}'+
'.zg-xc{background:color-mix(in srgb,#c0392b 9%,var(--bar));border-left:4px solid #c0392b}'+
'.zg-w b,.zg-f b,.zg-u b,.zg-xc b{display:block;font-size:.8em;letter-spacing:.02em;text-transform:uppercase;color:var(--muted)}'+
'.zg-xc ul{margin:2px 0 0;padding-left:18px}'+
'.zg-ex{margin:8px 0 0;display:flex;flex-direction:column;gap:6px}'+
'.zg-e{display:flex;gap:8px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:var(--bar);border:1px solid var(--line)}'+
'.zg-e .zh{font-size:1.1em;line-height:1.45}.zg-e .py{font-size:.86em;color:var(--accent);line-height:1.35}.zg-e .en{font-size:.88em;color:var(--muted);line-height:1.35}'+
'.zg-e>div{flex:1;min-width:0}.zg-nopy .zg-e .py{display:none}'+
'.zg-sp{flex:none;width:34px;height:34px;border-radius:17px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;display:grid;place-items:center;padding:0}'+
'.zg-sp svg{width:17px;height:17px}.zg-sp.on{background:var(--accent);color:var(--bar);border-color:var(--accent)}'+
'.zg-x2{margin:8px 0 0;display:flex;flex-direction:column;gap:5px}'+
'.zg-m{padding:6px 9px;border-radius:10px;border:1px dashed var(--line);font-size:.95em}'+
'.zg-m .no{color:#c0392b;text-decoration:line-through;text-decoration-color:rgba(192,57,43,.6)}.zg-m .ok{color:var(--accent);font-weight:600}'+
'.zg-m .why{display:block;font-size:.85em;color:var(--muted)}'+
'.zg-see{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:.85em;color:var(--muted)}'+'.zg-pr button{font-weight:600;border-width:1.5px}'+
'.zg-see button{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:1em;padding:0 10px;cursor:pointer}'+
'.zg-tools{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}'+
'.zg-star,.zg-st{height:30px;border-radius:15px;border:1px solid var(--line);background:var(--bar);color:var(--fg);font:inherit;font-size:.85em;padding:0 10px;cursor:pointer}'+
'.zg-star[aria-pressed="true"]{border-color:#d99a1b;color:#b07a0c}.zg-st[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bar)}'+
'.zg-empty{padding:30px 10px;text-align:center;color:var(--muted)}'+
'.zg mark{background:color-mix(in srgb,var(--accent) 22%,transparent);color:inherit;border-radius:3px;padding:0 1px}'+
'.zg-more{display:block;margin:12px auto;height:38px;border-radius:19px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;padding:0 18px;cursor:pointer}';
var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);

/* ---------- the lamp ---------- */
var fab=D.createElement('button');fab.type='button';fab.className='zg-fab';fab.hidden=true;
fab.setAttribute('aria-expanded','false');fab.innerHTML='<span aria-hidden="true">💡</span>'+(lg(K_SEEN,'')==='2'?'':'<i class="zg-new" aria-hidden="true"></i>');
body.appendChild(fab);
function barGap(){var r=bar&&bar.getBoundingClientRect();if(r&&r.height&&r.top>innerHeight/2&&getComputedStyle(bar).display!=='none')return innerHeight-r.top;return 0}
/* computer: the drill's main button sits higher when there is a player under it */
function dockGap(){if(innerWidth<=640)return 0;try{var f=D.querySelector('#stage iframe:not([hidden])'),b=f&&f.contentDocument.querySelector('.dp-dock:not([hidden]) button');if(!b)return 0;
  var r=b.getBoundingClientRect();return r.height?innerHeight-(f.getBoundingClientRect().top+r.top)+14:0}catch(e){return 0}}
function place(){
  var y=parseFloat(lg(K_Y,''));var min=8+(innerWidth>640?(bar?bar.getBoundingClientRect().bottom:0):0),max=innerHeight-barGap()-46-12;
  if(isNaN(y)){var g=barGap();fab.style.top='';fab.style.bottom=Math.max(g?g+14:96,dockGap())+'px';return}   /* computer: above the drills' own bottom-right buttons (Check) */
  var top=Math.max(min,Math.min(max,y*innerHeight));fab.style.bottom='auto';fab.style.top=top+'px'}
var shownLang=null;
function paintFab(){var lang=curLang();fab.hidden=!lang;
  if(lang&&lang!==shownLang){shownLang=lang;var t='Quick explanations: '+L[lang].name+' grammar (Alt+G)';fab.setAttribute('aria-label',t);fab.title='💡 '+t+'. Drag to move.'}
  if(lang)place();if(open&&lang!==LANG)closeG()}
addEventListener('drillpack:switch',function(){setTimeout(paintFab,30)});
addEventListener('resize',function(){if(!fab.hidden)place()});
new MutationObserver(function(){paintFab()}).observe(body,{attributes:true,attributeFilter:['class']});
setTimeout(paintFab,400);
setInterval(function(){if(!fab.hidden&&!drag&&D.visibilityState==='visible'&&innerWidth>640)place()},1200);   /* the main button comes and goes */
/* drag up / down (tap = open) */
var drag=null;
fab.addEventListener('pointerdown',function(e){if(e.button)return;drag={y0:e.clientY,t0:fab.getBoundingClientRect().top,moved:false,id:e.pointerId}});
fab.addEventListener('pointermove',function(e){if(!drag)return;var dy=e.clientY-drag.y0;if(!drag.moved&&Math.abs(dy)<8)return;
  if(!drag.moved){drag.moved=true;fab.classList.add('drag');try{fab.setPointerCapture(drag.id)}catch(x){}}
  var top=Math.max(8,Math.min(innerHeight-58,drag.t0+dy));fab.style.bottom='auto';fab.style.top=top+'px'});
function endDrag(){if(!drag)return;var m=drag.moved;drag=null;fab.classList.remove('drag');
  if(m){ls(K_Y,String(fab.getBoundingClientRect().top/innerHeight));fab.dataset.dragged='1';setTimeout(function(){delete fab.dataset.dragged},250)}}
fab.addEventListener('pointerup',endDrag);fab.addEventListener('pointercancel',endDrag);
fab.addEventListener('click',function(){if(fab.dataset.dragged)return;open?closeG():openG()});

/* ---------- data, per language ---------- */
var LANG=null,DB={};   /* DB[lang] = {data, items, byId, loading} */
function fold(s){return String(s||'').toLowerCase().replace(/ß/g,'ss').replace(/ё/g,'е').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'v')}
function load(lang){var d=DB[lang]||(DB[lang]={});if(d.data)return Promise.resolve(d);if(d.loading)return d.loading;
  d.loading=fetch(L[lang].file).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
    d.data=j;d.items=[];d.byId={};j.s.forEach(function(s,si){s.i.forEach(function(it,ii){it.si=si;it.no=(si+1)+'.'+(ii+1);it.ord=d.items.length;d.items.push(it);d.byId[it.id]=it;
      var head=[it.t,it.n,it.k||''].join(' ');
      var bodyTxt=[(it.p||[]).join(' '),(it.b||[]).join(' '),(it.c||[]).join(' '),(it.w||[]).join(' '),(it.f||[]).join(' '),(it.u||[]).join(' '),
        (it.e||[]).map(function(e){return e[0]+' '+e[e.length-1]}).join(' '),(it.x||[]).map(function(x){return x.join(' ')}).join(' ')].join(' ');
      it._h=fold(head);it._hp=fold(head).replace(/\s+/g,'');it._b=fold(bodyTxt);
      it._bp=lang==='zh'?(it.e||[]).map(function(e){return fold(e[1]).replace(/[^a-z]/g,'')}).join(' '):''})});return d}).catch(function(e){d.loading=null;throw e});
  return d.loading}
function cur(){return DB[LANG]||{}}
function stars(){return jg(L[LANG].star)}
function setStar(id,on){var s=stars();if(on)s[id]=1;else delete s[id];ls(L[LANG].star,JSON.stringify(s))}
function stKey(){return 'drillpack:gram:st:'+LANG}
function statuses(){return jg(stKey())}
function setStatus(id,v){var s=statuses();if(v)s[id]=v;else delete s[id];ls(stKey(),JSON.stringify(s))}
var STN=['Not yet','Learning','Mastered'];function dot(v){return '<span class="zg-dot" data-v="'+v+'" aria-hidden="true"></span>'}

/* ---------- the sheet ---------- */
var back=D.createElement('div');back.className='zg-back';back.hidden=true;
back.innerHTML='<div class="zg" role="dialog" aria-modal="true" aria-labelledby="zgT">'+
  '<div class="zg-h"><h2 id="zgT">💡 Quick explanations<small id="zgSub"></small></h2>'+
  '<button type="button" class="zg-ib" id="zgPy" aria-pressed="true" title="Show pinyin under the examples">拼音</button>'+
  '<button type="button" class="zg-x" id="zgX" aria-label="Close (Esc)">✕</button></div>'+
  '<div class="zg-ctl"><input class="zg-q" id="zgQ" type="search" autocomplete="off" spellcheck="false" aria-label="Search the explanations">'+
  '<div class="zg-row" id="zgLv" role="group" aria-label="Level"></div>'+
  '<div class="zg-row"><select class="zg-sel" id="zgSec" aria-label="Topic"></select>'+
  '<select class="zg-sel sm" id="zgSt" aria-label="Show cards"><option value="">All cards</option><option value="0">○ Not yet</option><option value="1">◐ Learning</option><option value="2">● Mastered</option><option value="star">★ Saved</option></select>'+
  '<select class="zg-sel sm" id="zgOrd" aria-label="Order"><option value="topic">By topic</option><option value="seq">Learning order</option></select>'+
  '<span class="zg-n" id="zgN"></span></div><div class="zg-prog" id="zgProg" title="Cards marked mastered"><i></i></div></div>'+
  '<div class="zg-b" id="zgB"></div></div>';
body.appendChild(back);
var $=function(s){return back.querySelector(s)};
var Q=$('#zgQ'),LV=$('#zgLv'),SEC=$('#zgSec'),STS=$('#zgSt'),ORD=$('#zgOrd'),N=$('#zgN'),B=$('#zgB'),PY=$('#zgPy'),SHEET=$('.zg'),PROG=$('#zgProg');
var STATE={},S=null,open=false,lastFocus=null;
function state(lang){return STATE[lang]||(STATE[lang]={q:'',lv:{},hard:false,sec:'',st:'',ord:'topic',openIds:{},limit:60})}
function setupLang(lang){LANG=lang;S=state(lang);var c=L[lang];
  $('#zgSub').textContent=c.sub;Q.placeholder=c.ph;PY.hidden=lang!=='zh';SHEET.setAttribute('lang',lang==='zh'?'en':'en');
  LV.innerHTML='<button type="button" class="zg-chip" data-lv="all">All</button>'+c.levels.map(function(l){return '<button type="button" class="zg-chip" data-lv="'+l[0]+'">'+l[1]+'</button>'}).join('')+
    (lang!=='zh'?'<button type="button" class="zg-chip" data-lv="hard" title="The distinctions advanced learners find hardest">⚠ Hardest</button>':'');
  Q.value=S.q;STS.value=S.st;ORD.value=S.ord;ORD.hidden=false}
function paintLv(){var any=Object.keys(S.lv).length;[].forEach.call(LV.querySelectorAll('[data-lv]'),function(b){var v=b.dataset.lv;
  b.setAttribute('aria-pressed',String(v==='all'?(!any&&!S.hard):v==='hard'?S.hard:!!S.lv[v]))})}
LV.addEventListener('click',function(e){var b=e.target.closest('[data-lv]');if(!b)return;var v=b.dataset.lv;
  if(v==='all'){S.lv={};S.hard=false}else if(v==='hard')S.hard=!S.hard;else{if(S.lv[v])delete S.lv[v];else S.lv[v]=1}
  S.limit=60;paintLv();draw(true)});
function pyOn(){return lg(K_PY,'1')==='1'}
function paintPy(){var on=pyOn();PY.setAttribute('aria-pressed',String(on));SHEET.classList.toggle('zg-nopy',!on)}
PY.addEventListener('click',function(){ls(K_PY,pyOn()?'0':'1');paintPy()});
SEC.addEventListener('change',function(){S.sec=SEC.value;S.limit=60;draw(true)});
STS.addEventListener('change',function(){S.st=STS.value;S.limit=60;draw(true)});
ORD.addEventListener('change',function(){S.ord=ORD.value;S.limit=60;draw(true)});
var qt=null;Q.addEventListener('input',function(){clearTimeout(qt);qt=setTimeout(function(){S.q=Q.value;S.limit=60;draw(true)},140)});
Q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var c=B.querySelector('.zg-c');if(c&&!c.classList.contains('open'))toggle(c);if(c)c.querySelector('.zg-ch').focus()}});
$('#zgX').addEventListener('click',function(){closeG()});
back.addEventListener('click',function(e){if(e.target===back)closeG()});

/* search: the language itself, English, or (中文) toneless pinyin */
function score(it,q,qp){if(!q)return 1;var s=0;
  if(LANG==='zh'){var tp=it.tp||'',tj=tp.replace(/ /g,'');
    if(qp&&qp.length>1){if(tj===qp)return 50;if((' '+tp+' ').indexOf(' '+qp+' ')>=0)s+=20;else if(tj.indexOf(qp)===0)s+=8}}   /* the exact pinyin of the term wins; then the lower level */
  var t=fold(it.t);if(t===q)s+=30;else if(t.indexOf(q)>=0)s+=12;
  if(it._h.indexOf(q)>=0)s+=6;if(qp&&qp.length>1&&it._hp.indexOf(qp)>=0)s+=4;if(it._b.indexOf(q)>=0)s+=2;
  if(LANG==='zh'&&qp&&qp.length>2&&it._bp.indexOf(qp)>=0)s+=1;return s}
function hl(txt,q){var t=esc(txt);if(!q)return t;var f=fold(txt);
  /* folding keeps the length except for ß → ss; find the match in the folded text and mark the same span */
  if(/ß/.test(txt))return t;var i=f.indexOf(q);if(i<0)return t;
  return esc(String(txt).slice(0,i))+'<mark>'+esc(String(txt).slice(i,i+q.length))+'</mark>'+esc(String(txt).slice(i+q.length))}
function list(){var c=cur();if(!c.items)return [];var q=fold(S.q.trim()),qp=q.replace(/[^a-z]/g,''),lv=Object.keys(S.lv),stars_=S.st==='star'?stars():null,sts=S.st&&S.st!=='star'?statuses():null;
  var r=c.items.filter(function(it){return (!lv.length||S.lv[String(it.l)])&&(!S.hard||it.h)&&(!stars_||stars_[it.id])&&(!sts||String(sts[it.id]||0)===S.st)&&(S.sec===''||String(it.si)===S.sec)});
  if(q)return r.map(function(it){return {it:it,s:score(it,q,LANG==='zh'&&/[a-z]/.test(q)?qp:qp)}}).filter(function(x){return x.s>0})
    .sort(function(a,b){return b.s-a.s||LEVEL_ORDER[a.it.l]-LEVEL_ORDER[b.it.l]||a.it.ord-b.it.ord}).map(function(x){return x.it});
  if(S.ord==='seq')r=r.slice().sort(function(a,b){return LEVEL_ORDER[a.l]-LEVEL_ORDER[b.l]||a.ord-b.ord});
  return r}
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function lvName(l){var x=L[LANG].levels.filter(function(v){return v[0]===String(l)})[0];return x?x[1]:String(l)}
function box(cls,title,arr,q){return arr.map(function(w){return '<div class="'+cls+'"><b>'+title+'</b>'+hl(w,q)+'</div>'}).join('')}
function detail(it){var q=fold(S.q.trim()),h='',ln=LANG==='zh'?'zh-CN':LANG;
  (it.p||[]).forEach(function(p){h+='<p>'+hl(p,q)+'</p>'});
  if(it.b&&it.b.length)h+='<ul>'+it.b.map(function(b){return '<li>'+hl(b,q)+'</li>'}).join('')+'</ul>';
  if(it.c&&it.c.length)h+='<div class="zg-xc"><b>Exceptions</b>'+(it.c.length>1?'<ul>'+it.c.map(function(c){return '<li>'+hl(c,q)+'</li>'}).join('')+'</ul>':hl(it.c[0],q))+'</div>';
  h+=box('zg-w','Not like English',it.w||[],q)+box('zg-f','Fine point',it.f||[],q)+box('zg-u','In real usage',it.u||[],q);
  if(it.e&&it.e.length)h+='<div class="zg-ex">'+it.e.map(function(e,i){var en=e[e.length-1];
    return '<div class="zg-e"><div><div class="zh" lang="'+ln+'">'+hl(e[0],q)+'</div>'+(e.length>2?'<div class="py">'+esc(e[1])+'</div>':'')+'<div class="en">'+hl(en,q)+'</div></div>'+
    (TTS.ok?'<button type="button" class="zg-sp" data-say="'+i+'" aria-label="Listen" title="Listen">'+SPK+'</button>':'')+'</div>'}).join('')+'</div>';
  if(it.x&&it.x.length)h+='<div class="zg-x2">'+it.x.map(function(x){return '<div class="zg-m"><span class="no" lang="'+ln+'">✗ '+esc(x[0])+'</span><br><span class="ok" lang="'+ln+'">✓ '+esc(x[1])+'</span>'+(x[2]?'<span class="why">'+esc(x[2])+'</span>':'')+'</div>'}).join('')+'</div>';
  var by=cur().byId;
  if(it.s&&it.s.length)h+='<div class="zg-see">See also:'+it.s.filter(function(id){return by[id]}).map(function(id){return '<button type="button" data-go="'+esc(id)+'" lang="'+ln+'">'+esc(by[id].t)+'</button>'}).join('')+'</div>';
  if(it.dr&&it.dr.length&&window.__dpOpenSec)h+='<div class="zg-see zg-pr">▶ Practise:'+it.dr.map(function(d){return '<button type="button" data-pr="'+esc(d[0]+'|'+d[1])+'" lang="'+ln+'">'+esc(d[2])+'</button>'}).join('')+'</div>';
  var on=!!stars()[it.id],sv=statuses()[it.id]||0;
  h+='<div class="zg-tools">'+[0,1,2].map(function(v){return '<button type="button" class="zg-st" data-set="'+v+'" aria-pressed="'+(sv===v)+'">'+dot(v)+STN[v]+'</button>'}).join('')+
    '<button type="button" class="zg-star" data-star="1" aria-pressed="'+on+'">'+(on?'★ Saved':'☆ Save')+'</button></div>';
  return h}
function card(it,openIt){var q=fold(S.q.trim()),o=openIt||S.openIds[it.id],sv=statuses()[it.id]||0,ln=LANG==='zh'?'zh-CN':LANG;
  return '<article class="zg-c'+(o?' open':'')+'" data-id="'+esc(it.id)+'"><button type="button" class="zg-ch" aria-expanded="'+!!o+'">'+
    '<span class="zg-ct"><span class="zg-t" lang="'+ln+'">'+(L[LANG].num?'<span class="zg-no">'+it.no+'</span>':'')+hl(it.t,q)+'</span><br><span class="zg-nm">'+hl(it.n,q)+'</span></span>'+
    (it.h?'<span class="zg-hd" title="One of the hardest distinctions">⚠</span>':'')+'<span class="zg-lv">'+esc(lvName(it.l))+'</span><span class="zg-ar" aria-hidden="true">›</span></button>'+
    '<button type="button" class="zg-mk" data-mk="1" data-st="'+sv+'" aria-label="Self-assessment: '+STN[sv]+' (tap to change)" title="'+STN[sv]+' — tap to change">'+dot(sv)+'</button>'+
    '<div class="zg-d">'+(o?detail(it):'')+'</div></article>'}
function progress(){var c=cur();if(!c.items)return;var s=statuses(),m=c.items.filter(function(it){return s[it.id]===2}).length,l=c.items.filter(function(it){return s[it.id]===1}).length;
  PROG.firstChild.style.width=(c.items.length?Math.round(m/c.items.length*100):0)+'%';PROG.title=m+' of '+c.items.length+' cards mastered, '+l+' learning'}
function draw(top){var c=cur();if(!c.data)return;var r=list(),h='',lastS=-1,few=S.q.trim()&&r.length<=3,sts=statuses(),bySec=!S.q.trim()&&S.ord==='topic',lastL=null;
  N.textContent=r.length+(r.length===1?' card':' cards');progress();
  var shown=r.slice(0,S.limit);
  shown.forEach(function(it){
    if(bySec&&it.si!==lastS){lastS=it.si;var s=c.data.s[it.si],all=s.i,m=all.filter(function(x){return sts[x.id]===2}).length;
      h+='<h3 class="zg-sec">'+(L[LANG].num?(it.si+1)+'. ':'')+esc(s.t)+(s.b?' <small>'+esc(s.b)+'</small>':'')+'<span class="zg-sm" title="mastered in this topic">'+m+'/'+all.length+'</span></h3>'}
    if(!S.q.trim()&&S.ord==='seq'&&it.l!==lastL){lastL=it.l;h+='<h3 class="zg-sec">'+esc(lvName(it.l))+'</h3>'}
    h+=card(it,few)});
  if(r.length>shown.length)h+='<button type="button" class="zg-more" data-more="1">Show more ('+(r.length-shown.length)+')</button>';
  if(!r.length)h='<p class="zg-empty">'+(S.st==='star'?'No saved cards yet — open a card and tap ☆ Save.':S.st?'No cards with this mark here.':'Nothing found. '+L[LANG].empty)+'</p>';
  B.innerHTML=h;if(top)B.scrollTop=0}
function toggle(cEl){var id=cEl.dataset.id,it=cur().byId[id],o=!cEl.classList.contains('open');cEl.classList.toggle('open',o);cEl.querySelector('.zg-ch').setAttribute('aria-expanded',String(o));
  if(o){S.openIds[id]=1;var d=cEl.querySelector('.zg-d');if(!d.innerHTML)d.innerHTML=detail(it)}else delete S.openIds[id]}
function repaintMark(cEl,v){var mk=cEl.querySelector('.zg-mk');mk.dataset.st=v;mk.innerHTML=dot(v);mk.title=STN[v]+' — tap to change';mk.setAttribute('aria-label','Self-assessment: '+STN[v]+' (tap to change)');
  [].forEach.call(cEl.querySelectorAll('[data-set]'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.set===v))});progress()}
function goTo(id){var c=cur();if(!c.byId||!c.byId[id])return;var el=B.querySelector('.zg-c[data-id="'+id+'"]');
  if(!el){S.q='';Q.value='';S.lv={};S.hard=false;S.sec='';SEC.value='';S.st='';STS.value='';S.limit=c.items.length;paintLv();draw(false);el=B.querySelector('.zg-c[data-id="'+id+'"]')}
  if(!el)return;if(!el.classList.contains('open'))toggle(el);
  [].forEach.call(B.querySelectorAll('.zg-c.hl'),function(x){x.classList.remove('hl')});el.classList.add('hl');
  el.scrollIntoView({block:'start',behavior:D.documentElement.classList.contains('dp-eink')?'auto':'smooth'});setTimeout(function(){el.classList.remove('hl')},1800);
  try{el.querySelector('.zg-ch').focus({preventScroll:true})}catch(e){}}
B.addEventListener('click',function(e){var t=e.target,c=cur();
  var sp=t.closest('.zg-sp');if(sp){var it=c.byId[sp.closest('.zg-c').dataset.id];if(sp.classList.contains('on')){ttsStop();return}say(it.e[+sp.dataset.say][0],sp);return}
  var g=t.closest('[data-go]');if(g){goTo(g.dataset.go);return}
  var pr=t.closest('[data-pr]');if(pr){var d=pr.dataset.pr.split('|');closeG();setTimeout(function(){window.__dpOpenSec(d[0],d[1])},60);return}
  var s=t.closest('[data-star]');if(s){var id=s.closest('.zg-c').dataset.id,on=s.getAttribute('aria-pressed')!=='true';setStar(id,on);s.setAttribute('aria-pressed',String(on));s.textContent=on?'★ Saved':'☆ Save';if(S.st==='star'&&!on)draw(false);return}
  var mk=t.closest('[data-mk]');if(mk){var ce=mk.closest('.zg-c'),v=((+mk.dataset.st||0)+1)%3;setStatus(ce.dataset.id,v);repaintMark(ce,v);return}
  var ss=t.closest('[data-set]');if(ss){var ce2=ss.closest('.zg-c'),v2=+ss.dataset.set;setStatus(ce2.dataset.id,v2);repaintMark(ce2,v2);return}
  if(t.closest('[data-more]')){S.limit+=120;var y=B.scrollTop;draw(false);B.scrollTop=y;return}
  var h=t.closest('.zg-ch');if(h)toggle(h.parentNode)});

/* ---------- reading the examples aloud (the device's voice for the language) ---------- */
var TTS={ok:'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined',btn:null,gen:0,all:[]};
function voices(){if(!TTS.ok)return;try{TTS.all=speechSynthesis.getVoices()||[]}catch(e){TTS.all=[]}}
function voiceFor(lang){var c=L[lang],sc=function(v){return (v.lang.replace('_','-').toLowerCase()===c.tts.toLowerCase()?6:3)+(v.localService?1:0)+(/google|natural|enhanced|premium|neural|xiaoxiao|tingting|yunxi|anna|milena|katja/i.test(v.name)?2:0)};
  return TTS.all.filter(function(v){return c.voice.test(v.lang)}).sort(function(a,b){return sc(b)-sc(a)})[0]||null}
if(TTS.ok){voices();try{speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}}
function ttsStop(){if(!TTS.ok)return;TTS.gen++;try{speechSynthesis.cancel()}catch(e){}if(TTS.btn){TTS.btn.classList.remove('on');TTS.btn=null}}
function say(text,btn){if(!TTS.ok)return;ttsStop();var g=TTS.gen;btn.classList.add('on');TTS.btn=btn;
  var done=function(){if(g!==TTS.gen)return;btn.classList.remove('on');if(TTS.btn===btn)TTS.btn=null};
  var u=new SpeechSynthesisUtterance(String(text).replace(/[—–]/g,LANG==='zh'?'，':', ').replace(/\s*\/\s*/g,', '));var v=voiceFor(LANG);
  if(v){u.voice=v;u.lang=v.lang}else u.lang=L[LANG].tts;u.rate=0.9;u.onend=done;u.onerror=done;
  try{speechSynthesis.resume()}catch(e){}try{speechSynthesis.speak(u)}catch(e){done()}}

/* ---------- open / close ---------- */
function zoom(){var z=parseFloat(lg('drillpack:shell:zoom','1'))||1;SHEET.style.fontSize=(15*z)+'px'}
function selected(){var f=curF();try{var s=String(f&&f.contentWindow.getSelection()||'').trim();if(s&&s.length<=30&&!/\n/.test(s))return s}catch(e){}return ''}
function openG(){if(open)return;var lang=curLang();if(!lang)return;open=true;lastFocus=D.activeElement;
  var sel=selected();ls(K_SEEN,'2');var nw=fab.querySelector('.zg-new');if(nw)nw.remove();
  setupLang(lang);back.hidden=false;fab.setAttribute('aria-expanded','true');fab.firstChild.textContent='✕';
  try{history.pushState(Object.assign({},history.state||{},{zg:1}),'')}catch(e){}
  zoom();paintPy();paintLv();
  if(sel){S.q=sel;Q.value=sel;S.limit=60}
  var c=cur();
  if(!c.data){B.innerHTML='<p class="zg-empty">Loading…</p>';SEC.innerHTML='';
    load(lang).then(function(d){if(LANG!==lang)return;fillSec(d);draw(true)},
      function(){if(LANG===lang)B.innerHTML='<p class="zg-empty">The explanations could not be loaded. Connect to the internet once so they are saved on this device.</p>'})}
  else{fillSec(c);draw(!!sel)}
  setTimeout(function(){if(!open)return;if(matchMedia('(pointer:fine)').matches||sel)Q.focus();else $('#zgX').focus()},60)}
function fillSec(d){SEC.innerHTML='<option value="">All topics ('+d.items.length+' cards)</option>'+d.data.s.map(function(s,i){return '<option value="'+i+'">'+(L[LANG].num?(i+1)+'. ':'')+esc(s.t)+' · '+s.i.length+'</option>'}).join('');SEC.value=S.sec}
function closeG(fromPop){if(!open)return;open=false;FORCE=null;ttsStop();back.hidden=true;
  if(fromPop!==true){try{if(history.state&&history.state.zg)history.back()}catch(e){}}
  fab.setAttribute('aria-expanded','false');fab.firstChild.textContent='💡';
  try{if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}catch(e){}}
window.__dpGram={open:openG,close:closeG,go:function(id,lang){FORCE=lang||null;openG();load(LANG).then(function(){setTimeout(function(){goTo(id)},50)})}};
window.__dpZhGram=window.__dpGram;
/* keys: Alt+G (here and, forwarded, from inside a drill), Esc, / to search */
function key(e){var alt=e.altKey&&!e.ctrlKey&&!e.metaKey;
  if(alt&&e.code==='KeyG'){if(open){e.preventDefault();closeG();return}if(curLang()){e.preventDefault();openG()}return}
  if(!open)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(D.activeElement===Q&&Q.value){Q.value='';S.q='';draw(true);return}closeG();return}
  if(e.key==='/'&&D.activeElement!==Q&&!/^(INPUT|SELECT|TEXTAREA)$/.test(D.activeElement.tagName)){e.preventDefault();Q.focus();Q.select()}}
addEventListener('keydown',key,true);
addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='gram')return;if(open)closeG();else openG()});
/* keep Tab inside the sheet */
back.addEventListener('keydown',function(e){if(e.key!=='Tab')return;var f=[].filter.call(SHEET.querySelectorAll('button,input,select'),function(x){return x.offsetParent!==null});if(!f.length)return;
  var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus()}});
/* Android back button closes the sheet */
addEventListener('popstate',function(){if(open)closeG(true)});
})();
;

/* ======================= sound-button.js — the speaker button in the bar ======================= */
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
;

/* ======================= progress.js — the Progress page ======================= */
/* Progress (side menu, phone drill list, Today): what you know, when you practised, whether your answers get better, how much you have heard.
   Everything is read from the progress the drills already keep; nothing is sent anywhere. The styles are in shell/pages.css.
   - The city: one neon tower per language. Every card or task you have practised is a window, lit by how long you can already wait
     before it comes back (booting: under a week, charging: 1 to 3 weeks, online: 3 weeks or more). Cards never answered are dark windows on top.
   - A new drill with spaced repetition needs one line in SRC below. */
(function(){
var D=document;
var LANGS=[['g-zh','中文','zh'],['g-ru','Русский','ru'],['g-de','Deutsch','de'],['g-fr','Français','fr'],['g-en','English','en'],['by','Беларуская','by'],['cu','Словѣньскъ','cu']];
var PF='drillpack:',LN={};LANGS.forEach(function(l){LN[l[0]]=l[1]});
function get(k){try{var v=localStorage.getItem(PF+k);return v==null?null:JSON.parse(v)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function p2(n){return String(n).padStart(2,'0')}
function key(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function norm(k){k=String(k);var m=/^(\d{4})(\d\d)(\d\d)$/.exec(k);return m?m[1]+'-'+m[2]+'-'+m[3]:k}
function back(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d}
function nf(n){return n.toLocaleString('en-GB')}
function mins(m){m=Math.round(m);if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')}
function pl(n,w){return nf(n)+' '+w+(n===1?'':'s')}
function nameOf(f){return f==='phr'?'Saved phrases':window.__dpNameOf?window.__dpNameOf(f):f}

/* ---------- where each drill keeps its cards; each reader calls add(days until it comes back, or -1 for never answered) ---------- */
var G=[0,1,3,7,16,35],W=[0,1,3,7,14,30,60,120],C=[1,3,7,14,30,60,120];
function vals(o){return o&&typeof o==='object'?Object.keys(o).map(function(k){return o[k]}).filter(function(x){return x&&typeof x==='object'}):[]}
function tasks(o,add){vals(o&&o.it).forEach(function(r){if(r.n)add(G[r.b]||0)})}
function sm2(o,add){vals(o&&o.cards).forEach(function(c){add(c.q||(!c.n&&!c.s)?-1:c.i||0)})}
function boxes(o,add){vals(o&&o.srs).forEach(function(r){add(G[r.b]||0)})}
function deck(fid,lists){return function(o,add){o=o||{};var seen={};lists.forEach(function(k){var L=get(k);if(L)Object.keys(L).forEach(function(w){if(!L[w]||seen['$'+w])return;seen['$'+w]=1;var r=o[w];if(r&&r.a)add(120);else add(r&&r.n?W[r.b]||0:-1)})})}}
function phr(o,add){vals(o&&o.items).forEach(function(r){var s=r.srs||{};add(s.n?(s.need>0?0:C[s.b]||0):-1)})}
function conn(o,add){vals(o&&o.P&&o.P.rv).forEach(function(r){add(C[r.n]||0)})}
function book(src){return function(o,add){var S=o&&o.srs||{};Object.keys(S).forEach(function(k){if(k.split(':')[0]!==src)return;add(S[k].r?S[k].i||0:-1)})}}
var ZW=['zhl','zhl2','zhmy','zhpod','zhfog','zhalien'];
var SRC=[
 ['g-zh','zhkarten','zhkarten:wk-srs',deck('zhkarten',ZW.map(function(f){return f+':zhl-words'})),1],['g-zh','phr','phrases:zh',phr],['g-zh','zhv','zhv:zhv-v1',sm2],
 ['g-zh','hsk','hsk:zh-hsk4-trainer-v1',function(o,add){var w=o&&o.w||{};Object.keys(w).forEach(function(k){add(w[k]>=4?30:w[k]>=2?7:0)})}],
 ['g-zh','zhpat','zhpat:state-v1',tasks],['g-zh','zhzi','zhzi:zhzi-v1',tasks],['g-zh','zhmw','zhmw:zhmw-v1',tasks],['g-zh','zhkou','zhkou:state-v1',tasks],['g-zh','zhprep','zhprep:state-v1',tasks],['g-zh','zhff','zhff:zhff-v1',tasks],['g-zh','zhconn','zhconn:conn-zh-v1',conn],
 ['g-zh','zhan','zhan:analiz-zh-v1',boxes],['g-zh','zhwr','zhwr:write-zh-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-zh','zhret','zhret:zhret-v1',function(o,add){vals(o&&o.t).forEach(function(r){if(r.last)add([1,1,2,4,7,14,30][r.lv]||0)})}],
 ['g-ru','rul','rul:ruLearn.vocab.v1',function(o,add){(Array.isArray(o)?o:[]).forEach(function(r){add(r&&r.box?[0,1,3,7,14,30][Math.min(5,r.box)]:-1)})}],['g-ru','phr','phrases:ru',phr],['g-ru','rubild','rubild:rubild-v1',sm2],
 ['g-ru','ruth','ruth:ruth-v1',tasks],['g-ru','motion','motion:motion-v1',tasks],['g-ru','ruff','ruff:ruff-v1',tasks],['g-ru','rubg','rubg:rubg-v1',tasks],['g-ru','rudeprep','prep-rude:v1',tasks],['g-ru','ruconn','ruconn:conn-ru-v1',conn],['g-ru','ruan','ruan:analiz-ru-v1',boxes],
 ['g-ru','ruwr','ruwr:write-ru-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-de','dekarten','dekarten:wk-srs',deck('dekarten',['dehoer:dh-words']),1],['g-de','phr','phrases:de',phr],['g-de','debild','debild:debild-v1',sm2],['g-de','deirr','deirr:irr-v1',sm2],['g-de','derek','derek:rek-v1',sm2],
 ['g-de','deredem','bridge:bridge-v1',book('rm')],['g-de','denat','denat:denat-v1',tasks],['g-de','deff','deff:deff-v1',tasks],['g-de','deconn','deconn:conn-de-v1',conn],['g-de','deakad','deakad:akad-de-v1',boxes],['g-de','dean','dean:analiz-de-v1',boxes],
 ['g-de','dewr','dewr:write-de-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-fr','frnat','frnat:frnat-v1',tasks],['g-fr','frconn','frconn:conn-fr-v1',conn],['g-fr','frakad','frakad:akad-fr-v1',boxes],['g-fr','fran','fran:analiz-fr-v1',boxes],
 ['g-en','enpv','bridge:bridge-v1',book('pv')],['g-en','encol','bridge:bridge-v1',book('col')],['g-en','ennat','ennat:ennat-v1',tasks],['g-en','enconn','enconn:conn-en-v1',conn]];
/* answers per day: [language, key, field, answered, right] (right: null when the drill only counts answers) */
function ac(d){return d&&typeof d==='object'?[+d.a||+d.n||0,+d.c||0]:[+d||0,null]}
function wr(d){return Array.isArray(d)?[(+d[0]||0)+(+d[1]||0),+d[0]||0]:[0,null]}
var LOGS=[['g-zh','hsk:zh-hsk4-trainer-v1','days',ac],['g-zh','zhv:zhv-v1','days',ac],['g-zh','zhpat:state-v1','log',wr],['g-zh','zhkou:state-v1','log',wr],['g-zh','zhprep:state-v1','log',wr],['g-zh','zhff:zhff-v1','log',wr],['g-zh','zhzi:zhzi-v1','log',wr],['g-zh','zhmw:zhmw-v1','log',wr],
 ['g-ru','ru:rgd-progress-v1','days',ac],['g-ru','rubild:rubild-v1','days',ac],['g-ru','ruth:ruth-v1','log',wr],['g-ru','motion:motion-v1','log',wr],['g-ru','ruff:ruff-v1','log',wr],['g-ru','rubg:rubg-v1','log',wr],['g-ru','prep-rude:v1','log',wr],
 ['g-de','de:dgd-progress','days',ac],['g-de','satz:de-satzbau-progress-v1','days',ac],['g-de','debild:debild-v1','days',ac],['g-de','deirr:irr-v1','days',ac],['g-de','derek:rek-v1','days',ac],['g-de','denat:denat-v1','log',wr],['g-de','deff:deff-v1','log',wr],
 ['g-fr','frnat:frnat-v1','log',wr],['g-en','ennat:ennat-v1','log',wr],['cu','cu:ocs-progress-v1','days',ac]];

function cards(){var out={};LANGS.forEach(function(l){out[l[0]]={c:[0,0,0,0],dr:[]}});
  SRC.forEach(function(s){var o=get(s[2]);if(o==null&&!s[4])return;var c=[0,0,0,0];
    try{s[3](o,function(iv){c[iv<0?0:iv<7?1:iv<21?2:3]++})}catch(e){}
    if(!(c[0]+c[1]+c[2]+c[3]))return;var L=out[s[0]];for(var i=0;i<4;i++)L.c[i]+=c[i];L.dr.push({f:s[1],c:c})});
  return out}
function perDay(){var A={},days={},M={},LM={};
  function put(l,d,n,ok){var x=A[l]=A[l]||{},y=x[d]=x[d]||[0,0,0];y[0]+=n;if(ok!=null){y[1]+=n;y[2]+=ok}}
  LOGS.forEach(function(g){var o=get(g[1]),d=o&&o[g[2]];if(d)Object.keys(d).forEach(function(k){var v=g[3](d[k]),q=norm(k);if(v[0]&&/^\d{4}-\d\d-\d\d$/.test(q))put(g[0],q,v[0],v[1])})});
  (get('shell:days')||[]).forEach(function(d){days[d]=1});
  var ks=[];try{ks=window.__dpStore.keys(PF+'mins:').concat(window.__dpStore.keys(PF+'lmins:'))}catch(e){}
  ks.forEach(function(k){k=k.slice(PF.length);var o=get(k)||{},lm=k.indexOf('lmins:')===0;Object.keys(o).forEach(function(d){if(lm){Object.keys(o[d]||{}).forEach(function(l){var x=LM[l]=LM[l]||{};x[d]=(x[d]||0)+(+o[d][l]||0)})}else{M[d]=(M[d]||0)+(+o[d]||0);days[d]=1}})});
  Object.keys(A).forEach(function(l){Object.keys(A[l]).forEach(function(d){days[d]=1})});
  return {ans:A,days:days,min:M,lmin:LM}}

/* ---------- one count a day, for the growth line ---------- */
var SN='shell:psnap';
function snap(){var o=get(SN)||{},t=key(new Date()),c=cards(),x={};Object.keys(c).forEach(function(l){var v=c[l].c;if(v[1]+v[2]+v[3])x[l]=v});
  if(!Object.keys(x).length)return;o[t]=x;var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];try{localStorage.setItem(PF+SN,JSON.stringify(o))}catch(e){}}
(window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){setTimeout(function(){try{if(!(get(SN)||{})[key(new Date())])snap()}catch(e){}},20000)});
function known(x,l){x=x||{};return l?(x[l]||[0,0,0,0])[3]:Object.keys(x).reduce(function(s,k){return s+x[k][3]},0)}

/* ---------- the city ---------- */
var ST=[['new','Dark','never answered yet'],['learn','Booting','come back within a week'],['grow','Charging','1 to 3 weeks'],['know','Online','known: 3 weeks or more']];
var UN=[1,2,5,10,20,25,50,100,200,250,500,1000],COLS=4,MAXC=72;
function unitOf(c){var m=1;LANGS.forEach(function(l){var v=c[l[0]].c;m=Math.max(m,v[1]+v[2]+v[3])});for(var i=0;i<UN.length;i++)if(m/UN[i]<=MAXC)return UN[i];return 2000}
function cell(k,x,y,r){return '<rect class="pg-c k'+k+'" x="'+x+'" y="'+y+'" width="14" height="7" rx="1" style="--d:'+(r*45)+'ms"/>'}
/* one tower: windows fill from the ground up, four to a floor: online, charging, booting, then up to two dark floors still to be wired */
function tower(l,v,u,ix){
  var n=v.map(function(x){return x?Math.max(1,Math.round(x/u)):0}),kinds=[],i,g=236,cw=14,ch=7,gx=3,gy=4,W=COLS*cw+(COLS-1)*gx,x0=(100-W)/2;
  [3,2,1].forEach(function(k){for(i=0;i<n[k];i++)kinds.push(k)});var lit=kinds.length;for(i=0;i<Math.min(n[0],COLS*2);i++)kinds.push(0);
  var N=kinds.length,rows=Math.ceil(N/COLS),H=rows?10+ch+(rows-1)*(ch+gy):12,top=g-H,h='',on='',rest='';
  h+='<rect class="pg-bd'+(lit?'':' off')+'" x="'+(x0-5)+'" y="'+top+'" width="'+(W+10)+'" height="'+H+'"/>';
  kinds.forEach(function(k,j){var r=Math.floor(j/COLS),c=cell(k,x0+(j%COLS)*(cw+gx),g-5-ch-r*(ch+gy),r);if(k===3)on+=c;else rest+=c});
  h+=rest+(on?'<g class="pg-glow">'+on+'</g>':'');
  if(lit){var ax=ix%3===1?x0+4:ix%3===2?x0+W-4:50,ah=10+(ix*5)%9;   /* every tower has its own roof */
    h+='<path class="pg-an" d="M'+ax+' '+top+'v-'+ah+(ix%2?'M'+(ax-4)+' '+(top-ah+4)+'h8':'')+'"/><circle class="pg-bl" cx="'+ax+'" cy="'+(top-ah)+'" r="1.6" style="--d:'+(ix*230)+'ms"/>';
    if(ix%3===0)h+='<rect class="pg-bd" x="'+(x0+W-16)+'" y="'+(top-5)+'" width="14" height="5"/>'}
  h+='<path class="pg-gr" d="M0 '+g+'H100"/>';
  var top0=Math.min(190,top-24);return '<svg viewBox="0 '+top0+' 100 '+(240-top0)+'" aria-hidden="true">'+h+'</svg>'}
function cityHTML(c,sel,u){
  return '<div class="pg-city"><div class="pg-sky" role="group" aria-label="What you know, by language">'+LANGS.map(function(l,ix){var v=c[l[0]].c,t=v[1]+v[2]+v[3],any=t+v[0];
    return '<button type="button" class="pg-tw'+(any?'':' none')+'" data-pgl="'+l[0]+'" data-l="'+l[2]+'" aria-pressed="'+(sel===l[0])+'" aria-label="'+esc(l[1]+': '+(any?v[3]+' known, '+v[2]+' growing, '+v[1]+' learning, '+v[0]+' new':'no cards yet'))+'">'+
      tower(l[0],v,u,ix)+'<b>'+esc(l[1])+'</b><small>'+(any?nf(v[3])+' known':/^(by|cu)$/.test(l[0])?'no cards':'offline')+'</small></button>'}).join('')+'</div>'+
    '<p class="pg-key">'+[0,1,2,3].map(function(i){return '<span><svg viewBox="-2 -2 18 11"><g'+(i===3?' class="pg-glow"':'')+'><rect class="pg-c k'+i+'" width="14" height="7" rx="1"/></g></svg><b>'+ST[i][1]+'</b> '+ST[i][2]+'</span>'}).join('')+
    '<span class="pg-un">One window = '+(u>1?'about '+nf(u)+' cards':'one card')+'.</span></p></div>'}
function bar(c,big){var t=c[0]+c[1]+c[2]+c[3]||1;return '<span class="pg-bar'+(big?' big':'')+'">'+[3,2,1,0].map(function(i){return c[i]?'<i class="s'+i+'" style="flex-grow:'+(c[i]/t)+'" title="'+esc(ST[i][1]+': '+c[i])+'"></i>':''}).join('')+'</span>'}
function detHTML(c,l,sn){var v=c[l].c,L=LANGS.filter(function(x){return x[0]===l})[0],any=v[0]+v[1]+v[2]+v[3];
  if(!any)return '<div class="pg-det" data-l="'+L[2]+'"><h3>'+esc(L[1])+'</h3><p class="pg-mut">'+(/^(by|cu)$/.test(l)?'This drill has no word cards; its practice counts in the calendar below.':'Practise a drill with cards here, and the first windows light up.')+'</p></div>';
  var ks=Object.keys(sn).sort(),old=null,w=key(back(7));ks.forEach(function(k){if(k<=w)old=k});if(!old&&ks[0]&&ks[0]<=key(back(2)))old=ks[0];
  var df=old?v[3]-known(sn[old],l):0;
  return '<div class="pg-det" data-l="'+L[2]+'"><div class="pg-dh"><h3>'+esc(L[1])+'</h3>'+(df>0?'<span class="pg-up">'+nf(df)+' more known since '+new Date(old+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'</span>':'')+'</div>'+bar(v,1)+
    '<ul class="pg-nums">'+[3,2,1,0].map(function(i){return '<li><i class="s'+i+'"></i><b>'+nf(v[i])+'</b> '+['new','learning','growing','known'][i]+'</li>'}).join('')+'</ul>'+
    '<ul class="pg-dr">'+c[l].dr.slice().sort(function(a,b){var s=function(x){return x.c[0]+x.c[1]+x.c[2]+x.c[3]};return s(b)-s(a)}).map(function(d){var t=d.c[0]+d.c[1]+d.c[2]+d.c[3],f=d.f==='phr'?{'g-zh':'zhkarten','g-de':'dekarten','g-ru':'rul'}[l]:d.f;
      return '<li><button type="button" data-open="'+esc(f)+'"><span>'+esc(nameOf(d.f))+'</span>'+bar(d.c)+'<small>'+nf(d.c[3])+' of '+nf(t)+'</small></button></li>'}).join('')+'</ul></div>'}

/* ---------- calendar ---------- */
var V={sel:null,m:'t',l:'',day:null};
function calData(P,l,m){if(m==='a'){var o={};Object.keys(P.ans).forEach(function(k){if(l&&k!==l)return;Object.keys(P.ans[k]).forEach(function(d){o[d]=(o[d]||0)+P.ans[k][d][0]})});return o}
  return l?P.lmin[l]||{}:P.min}
function lvl(v,m){var s=m==='a'?[1,30,100,250]:[1,15,35,60];return !v?0:v>=s[3]?4:v>=s[2]?3:v>=s[1]?2:1}
function calHTML(P,w){var o=calData(P,V.l,V.m),n=Math.max(12,Math.min(52,Math.floor((w-30)/16))),t=new Date();t.setHours(12,0,0,0);var wd=(t.getDay()+6)%7,s=back(wd+(n-1)*7),h='',mo='',last=-1,seen=0;
  for(var c=0;c<n;c++){var col='';for(var r=0;r<7;r++){var d=new Date(s);d.setDate(s.getDate()+c*7+r);if(r===0&&d.getMonth()!==last){if(c-seen>2||last<0){mo+='<span style="grid-column:'+(c+2)+'">'+d.toLocaleDateString('en-GB',{month:'short'})+'</span>';seen=c}last=d.getMonth()}
      if(d>t){col+='<i class="x"></i>';continue}var k=key(d),v=o[k]||0,q=lvl(v,V.m);col+='<i data-d="'+k+'" class="q'+q+(!q&&!V.l&&P.days[k]?' q-on':'')+(k===V.day?' sel':'')+'"></i>'}h+='<span class="pg-w">'+col+'</span>'}
  return '<div class="pg-cal" style="--n:'+n+'"><div class="pg-mo">'+mo+'</div><div class="pg-days"><span class="pg-wd"><em>Mon</em><em></em><em>Wed</em><em></em><em>Fri</em><em></em><em>Sun</em></span>'+h+'</div></div>'}
function unit(v,m){return m==='a'?pl(v,'answer'):mins(v)}
function dayTxt(P,k){var d=new Date(k+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),m=P.min[k]||0,a=[],tot=0;
  LANGS.forEach(function(l){var x=(P.ans[l[0]]||{})[k];if(x){a.push(l[1]+' '+nf(x[0]));tot+=x[0]}});
  return '<b>'+d+'</b> '+(m||tot?[m?mins(m):'',tot?pl(tot,'answer')+(a.length>1?' ('+a.join(', ')+')':a.length?' in '+a[0].replace(/ [\d,]+$/,''):''):''].filter(Boolean).join(', '):P.days[k]?'practised, time not recorded':'no practice')}
function streaks(days){var n=0,d=back(0);if(!days[key(d)])d.setDate(d.getDate()-1);while(days[key(d)]){n++;d.setDate(d.getDate()-1)}
  var best=0,run=0,prev=null,ks=Object.keys(days).sort();ks.forEach(function(k){var x=new Date(k+'T12:00');run=prev&&Math.round((x-prev)/864e5)===1?run+1:1;prev=x;best=Math.max(best,run)});return {now:n,best:best,all:ks.length}}
function monthsHTML(P){var M={};function at(k){return M[k.slice(0,7)]=M[k.slice(0,7)]||{d:0,m:0,a:0,c:0,k:0}}Object.keys(P.days).forEach(function(k){at(k).d++});Object.keys(P.min).forEach(function(k){at(k).m+=P.min[k]});
  Object.keys(P.ans).forEach(function(l){Object.keys(P.ans[l]).forEach(function(k){var x=P.ans[l][k],y=at(k);y.a+=x[0];y.c+=x[1];y.k+=x[2]})});
  return '<details class="pg-tab"><summary>Show month by month</summary><table><thead><tr><th>Month</th><th>Days</th><th>Time</th><th>Answers</th><th>Right</th></tr></thead><tbody>'+Object.keys(M).sort().reverse().slice(0,12).map(function(k){var x=M[k];
    return '<tr><td>'+new Date(k+'-15T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</td><td>'+x.d+'</td><td>'+(x.m?mins(x.m):'–')+'</td><td>'+(x.a?nf(x.a):'–')+'</td><td>'+(x.c?Math.round(x.k*100/x.c)+' %':'–')+'</td></tr>'}).join('')+'</tbody></table></details>'}

/* ---------- are the answers getting better? ---------- */
function accRows(P){return LANGS.map(function(l){var A=P.ans[l[0]]||{},W8=[];for(var w=7;w>=0;w--){var n=0,ok=0;for(var i=0;i<7;i++){var x=A[key(back(w*7+i))];if(x){n+=x[1];ok+=x[2]}}W8.push(n>=10?{n:n,p:ok*100/n}:null)}
    var have=W8.filter(Boolean);if(!have.length)return null;
    var li=-1;W8.forEach(function(x,i){if(x)li=i});var cur=W8[li],pn=0,po=0;W8.slice(0,li).forEach(function(x){if(x){pn+=x.n;po+=x.p*x.n/100}});
    return {l:l,w:W8,i:li,p:Math.round(cur.p),d:pn>=10?Math.round(cur.p-po*100/pn):null}}).filter(Boolean)}
function spark(r){var w=innerWidth<=640?160:330,lo=40,hi=100,X=function(i){return 6+i*((w-12)/7)},Y=function(p){return 34-(Math.max(lo,p)-lo)/(hi-lo)*28},h='',run=[];
  r.w.forEach(function(x,i){if(x)run.push([X(i),Y(x.p)])});
  h='<line x1="6" x2="'+(w-6)+'" y1="'+Y(100)+'" y2="'+Y(100)+'" class="g"/><line x1="6" x2="'+(w-6)+'" y1="'+Y(70)+'" y2="'+Y(70)+'" class="g"/>';
  if(run.length>1)h+='<polyline points="'+run.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'"/>';
  r.w.forEach(function(x,i){if(x)h+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.p).toFixed(1)+'" r="'+(i===r.i?4:2.5)+'"><title>'+(i===7?'Last 7 days':(7-i)+' week'+(i===6?'':'s')+' ago')+': '+Math.round(x.p)+' % of '+nf(x.n)+' right</title></circle>'});
  return '<svg viewBox="0 0 '+w+' 40" role="img" aria-label="'+esc(r.w.map(function(x){return x?Math.round(x.p)+' %':'no data'}).join(', '))+'">'+h+'</svg>'}
function accHTML(P){var R=accRows(P);if(!R.length)return '';
  return '<section><h2>Right answers, week by week</h2><ul class="pg-acc">'+R.map(function(r){return '<li data-l="'+r.l[2]+'"><b>'+esc(r.l[1])+'</b>'+spark(r)+'<span><strong>'+r.p+' %</strong><small class="'+(r.d>0?'up':'')+'">'+(r.d==null?(r.i===7?'last 7 days':'last active week'):r.d===0?'no change':(r.d>0?'▲ ':'▼ ')+pl(Math.abs(r.d),'point'))+'</small></span></li>'}).join('')+'</ul>'+
    '<p class="pg-mut">The last 8 weeks, for drills that count right and wrong. The lines mark 70 % and 100 %. New material pulls the number down, so a dip isn’t a step back.</p></section>'}

/* ---------- listening ---------- */
var IX=null;
function listenHTML(){if(!IX)return '<section id="pgLis" hidden></section>';var by={},done=get('shell:libdone')||{},PS={};
  IX.forEach(function(it){var l=/^zh/.test(it.f)?'g-zh':it.f==='dehoer'?'g-de':'g-ru',b=by[l]=by[l]||{h:0,t:0,n:0,N:0},d=+it.d||0,c=0;
    if(it.f==='rul'){var p=parseFloat(localStorage.getItem(PF+'rul:ruLearn.pos.'+it.p));c=p>3&&d?Math.min(1,p/d):0}
    else{var S=PS[it.f]=PS[it.f]||get(it.f+':dp-parts')||{},r=S[it.p];c=r?r.s===2?1:+r.c||0:0}
    if(done[it.f+'|'+it.p]||c>=.85)c=1;b.h+=d*c;b.t+=d;b.N++;if(c===1)b.n++});
  return '<section id="pgLis"><h2>Heard so far</h2><ul class="pg-lis">'+LANGS.filter(function(l){return by[l[0]]}).map(function(l){var b=by[l[0]],p=b.h/b.t*100;
    return '<li data-l="'+l[2]+'"><button type="button" data-pglib="'+l[0]+'"><b>'+esc(l[1])+'</b><span class="pg-tr"><i style="width:'+Math.max(b.h?1.5:0,p).toFixed(1)+'%"></i></span><span class="pg-v"><strong>'+mins(b.h/60)+'</strong><small>of '+Math.round(b.t/3600)+' h, '+b.n+' of '+b.N+' recordings finished</small></span></button></li>'}).join('')+'</ul></section>'}

/* ---------- growth ---------- */
function growHTML(sn){var ks=Object.keys(sn).sort().slice(-120);if(ks.length<5)return '';var v=ks.map(function(k){return known(sn[k])}),t0=new Date(ks[0]+'T12:00'),t1=new Date(ks[ks.length-1]+'T12:00'),mx=Math.max.apply(null,v),mn=Math.min.apply(null,v);
  if(mx===mn)return '';var W0=640,H=150,X=function(k){return 8+(new Date(k+'T12:00')-t0)/(t1-t0)*(W0-70)},Y=function(x){return H-26-(x-mn)/(mx-mn)*(H-56)},pts=ks.map(function(k,i){return X(k).toFixed(1)+','+Y(v[i]).toFixed(1)}),f=function(d){return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
  return '<section><h2>Known cards, all languages</h2><svg class="pg-grow" viewBox="0 0 '+W0+' '+H+'" role="img" aria-label="Known cards from '+nf(v[0])+' on '+f(t0)+' to '+nf(v[v.length-1])+' on '+f(t1)+'"><line class="g" x1="8" x2="'+(W0-62)+'" y1="'+(H-26)+'" y2="'+(H-26)+'"/><path class="a" d="M'+pts.join('L')+'L'+X(ks[ks.length-1]).toFixed(1)+' '+(H-26)+'L8 '+(H-26)+'z"/><polyline points="'+pts.join(' ')+'"/><circle r="5" cx="'+X(ks[ks.length-1])+'" cy="'+Y(v[v.length-1])+'"/>'+
    '<text x="'+(X(ks[ks.length-1])+10)+'" y="'+(Y(v[v.length-1])+5)+'" class="b">'+nf(v[v.length-1])+'</text><text x="8" y="'+(Y(v[0])-10)+'">'+nf(v[0])+'</text><text x="8" y="'+(H-8)+'">'+f(t0)+'</text><text x="'+(W0-62)+'" y="'+(H-8)+'" text-anchor="end">'+f(t1)+'</text></svg></section>'}

/* ---------- the page ---------- */
function lead(P){var a=0,b=0,n=0,nb=0,x=0,xb=0;for(var i=0;i<14;i++){var k=key(back(i)),t=0;Object.keys(P.ans).forEach(function(l){t+=(P.ans[l][k]||[0])[0]});if(i<7){a+=P.min[k]||0;x+=t;n+=P.days[k]?1:0}else{b+=P.min[k]||0;xb+=t;nb+=P.days[k]?1:0}}
  if(!n)return nb||Object.keys(P.days).length?'No practice in the last 7 days. One short round today starts a new streak.':'Nothing recorded yet. Practise in any drill and this page fills itself.';
  var d=a-b;return 'You practised on <b>'+n+' of the last 7 days</b>'+(a?', <b>'+mins(a)+'</b> in all':'')+(x?(a?' and ':', ')+pl(x,'answer'):'')+'.'+(b&&Math.abs(d)>=5?' That is '+mins(Math.abs(d))+(d>0?' more':' less')+' than the week before.':'')}
function langSel(P){var A=LANGS.filter(function(l){return P.ans[l[0]]||P.lmin[l[0]]});return A.length<2?'':'<label class="pg-sel"><select data-pgls aria-label="Language"><option value="">All languages</option>'+A.map(function(l){return '<option value="'+l[0]+'"'+(V.l===l[0]?' selected':'')+'>'+esc(l[1])+'</option>'}).join('')+'</select></label>'}
var cur=null;
function calSec(P,w){var s=streaks(P.days),o=calData(P,V.l,V.m),none=!Object.keys(o).length;
  return '<h2>Practice days</h2><div class="pg-ctl"><span class="pg-seg" role="group" aria-label="Show"><button type="button" data-pgm="t" aria-pressed="'+(V.m==='t')+'">Time</button><button type="button" data-pgm="a" aria-pressed="'+(V.m==='a')+'">Answers</button></span>'+langSel(P)+'</div>'+calHTML(P,w)+
    '<div class="pg-cf"><p class="pg-day" aria-live="polite">'+(V.day?dayTxt(P,V.day):none&&V.l&&V.m==='t'?'Time per language is counted from 24 December 2026.':'Tap a day to see what you did.')+'</p><p class="pg-lg" aria-hidden="true">less <i class="q0"></i><i class="q1"></i><i class="q2"></i><i class="q3"></i><i class="q4"></i> more</p></div>'+
    '<dl class="pg-st3"><div><dt>Current streak</dt><dd>'+pl(s.now,'day')+'</dd></div><div><dt>Longest streak</dt><dd>'+pl(s.best,'day')+'</dd></div><div><dt>Days practised</dt><dd>'+nf(s.all)+'</dd></div></dl>'+monthsHTML(P)}
function width(pg){var e=pg.querySelector('.pg');return Math.min(720,(e?e.clientWidth:pg.clientWidth)-(innerWidth<=640?28:48)-4)}
function draw(pg,grow){snap();var c=cards(),P=perDay(),sn=get(SN)||{},u=unitOf(c);cur={c:c,P:P,sn:sn,u:u};
  if(!V.sel||!LN[V.sel]){var best=null,m=-1;LANGS.forEach(function(l){var v=c[l[0]].c,t=v[3]*3+v[2]*2+v[1];if(t>m){m=t;best=l[0]}});V.sel=best}
  var weak=window.__dpWeak?window.__dpWeak().slice(0,4):[];
  pg.innerHTML='<div class="td pg'+(grow?' pg-in':'')+'"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-home="1">‹ Today</button></p><h1>Progress</h1><p class="pg-lead">'+lead(P)+'</p></div></div>'+
    '<section class="pg-g"><h2>What you know</h2>'+cityHTML(c,V.sel,u)+'<div id="pgDet">'+detHTML(c,V.sel,sn)+'</div></section>'+growHTML(sn)+
    '<section id="pgCal"></section>'+accHTML(P)+listenHTML()+
    (weak.length?'<section><h2>What trips you up this week</h2><ul class="pg-weak">'+weak.map(function(w){return '<li><span>'+esc(w.k)+'</span><b>'+pl(w.n,'mistake')+'</b><small>'+(w.p?w.n>w.p?(w.n-w.p)+' more than last week':w.n<w.p?(w.p-w.n)+' fewer than last week':'same as last week':'new this week')+'</small></li>'}).join('')+'</ul><button type="button" class="td-btn g" data-pgml="1">Open the mistakes log</button></section>':'')+
    '</div>';
  pg.querySelector('#pgCal').innerHTML=calSec(P,width(pg));
  if(!IX)fetch('listen-index.json').then(function(r){return r.json()}).then(function(d){IX=d.items||[];var e=pg.querySelector('#pgLis');if(e)e.outerHTML=listenHTML()}).catch(function(){})}
window.__dpPages.prog={render:function(pg){if(pg.querySelector('.pg'))return;V.day=null;draw(pg,true)}};
function recal(pg){var e=pg.querySelector('#pgCal');if(e&&cur){var o=!!e.querySelector('details[open]');e.innerHTML=calSec(cur.P,width(pg));if(o)e.querySelector('details').open=true}}
D.addEventListener('click',function(e){var pg=D.getElementById('today');if(!pg||!pg.contains(e.target)||!pg.querySelector('.pg'))return;var t=function(s){return e.target.closest(s)},x;
  if(x=t('[data-pgl]')){V.sel=x.dataset.pgl;[].forEach.call(pg.querySelectorAll('[data-pgl]'),function(b){b.setAttribute('aria-pressed',String(b===x))});pg.querySelector('#pgDet').innerHTML=detHTML(cur.c,V.sel,cur.sn)}
  else if(x=t('[data-pgm]')){V.m=x.dataset.pgm;recal(pg)}
  else if(x=t('i[data-d]')){V.day=x.dataset.d;recal(pg)}
  else if(x=t('[data-pglib]')){if(window.__dpLib)window.__dpLib(x.dataset.pglib)}
  else if(t('[data-pgml]')&&window.__dpMlog)window.__dpMlog()});
D.addEventListener('change',function(e){var s=e.target.closest&&e.target.closest('[data-pgls]');if(!s)return;V.l=s.value;recal(D.getElementById('today'));var n=D.querySelector('[data-pgls]');if(n)n.focus()});
D.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse'||!cur)return;var x=e.target.closest&&e.target.closest('.pg-cal i[data-d]');if(!x)return;var p=D.querySelector('.pg-day');if(p)p.innerHTML=dayTxt(cur.P,x.dataset.d)});
var rz=0;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var pg=D.getElementById('today');if(pg&&!pg.hidden&&pg.querySelector('.pg'))recal(pg)},200)});
})();
;

/* ======================= find.js — the Find a word page ======================= */
/* Find a word (side menu, phone drill list, Today, Ctrl+K): one search over the word lists of all recordings, your own cards, every transcript,
   the 💡 grammar cards and the phrase books (Мосты). Type in any of the languages, in toneless pinyin or in the language of the translations.
   Chinese and German sentences come from the listening data, Russian ones from find-ru.json (python3 tools/find_index.py). Styles: shell/pages.css. */
(function(){
var D=document,PF='drillpack:';
var LN={zh:'中文',ru:'Русский',de:'Deutsch',en:'English',fr:'Français'},GR={zh:'g-zh',ru:'g-ru',de:'g-de'};
var ZW=['zhl','zhl2','zhmy','zhpod','zhfog','zhalien'];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(k,d){try{var v=localStorage.getItem(PF+k);return v==null?d:JSON.parse(v)||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(PF+k,JSON.stringify(v));return true}catch(e){return false}}
function low(s){return String(s||'').toLowerCase().replace(/ё/g,'е').normalize('NFC')}
/* without accents and tones: "huánjìng" and "huanjing", "prüfen" and "prufen" */
function bare(s){return low(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').normalize('NFC')}
var HAN=/[\u3400-\u9fff]/,CYR=/[а-яё]/i;
function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
var CACHE={};function load(f){return CACHE[f]||(CACHE[f]=fetch(f).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).catch(function(e){delete CACHE[f];throw e}))}

/* ---------- words ---------- */
var VOC={};
/* official HSK level of a Chinese word (hsk-official.json; 7 = levels 7–9), shown beside the word */
var HSKO=null,HSKP=null;function hsk(){return HSKP||(HSKP=load('hsk-official.json').then(function(d){var m={};Object.keys(d.w).forEach(function(l){d.w[l].split('\n').forEach(function(r){var w=r.split('|')[0];if(!m[w]||+l<m[w])m[w]=+l})});HSKO=m},function(){HSKP=null}))}
function hskTxt(x){var l=x&&x.l==='zh'&&HSKO&&HSKO[x.w];return l?'HSK '+(l>=7?'7–9':l):''}
function vocab(l){return l==='zh'&&!HSKO?hsk().then(function(){return vocab0(l)}):vocab0(l)}
function vocab0(l){return VOC[l]?Promise.resolve(VOC[l]):load('real-'+l+'-vocab.json').then(function(v){var W=v.w.map(function(w,i){return {l:l,i:i,w:w[0],g:w[1]||'',n:w[2],k:w[3],p:w[4]||'',a:low(w[0]),b:l==='zh'?bare(w[4]).replace(/[\s'’-]/g,''):bare(w[0]),t:bare(w[1])}});return VOC[l]={v:v,W:W}})}
/* word form → dictionary form */
var FORMS={};
function forms(l){if(FORMS[l])return Promise.resolve(FORMS[l]);
  if(l==='zh')return Promise.resolve(FORMS.zh={});
  return load(l==='de'?'dehoer-data.json':'find-ru.json').then(function(d){if(l==='ru')return FORMS.ru=d.f||{};var f=d.lex&&d.lex.f||{},o={};Object.keys(f).forEach(function(k){o[low(k)]=low(f[k])});return FORMS.de=o})}
function rank(x,q,b,lem){
  if(x.a===q)return 100;if(lem&&x.a===lem)return 95;if(x.l==='zh'&&x.b===b.replace(/\s/g,''))return 90;if(x.b===b)return 88;
  if(b.length>1||HAN.test(q)){var ws=x.t.split(/[;,/()]+/).map(function(s){return s.trim().replace(/^(to|a|an|the|le|la|les|un|une|se) /,'')});if(ws.indexOf(b)>=0)return 70}
  if(x.a.indexOf(q)===0)return 60;if(b.length>2&&x.l!=='zh'&&x.b.indexOf(b)===0)return 58;if(HAN.test(q)&&x.a.indexOf(q)>=0)return 50;
  if(b.length>2&&new RegExp('(^|[^a-zа-я])'+rx(b)+'($|[^a-zа-я])').test(x.t))return 40;
  if(b.length>3&&x.l!=='zh'&&x.a.indexOf(q)>0)return 30;return 0}

/* ---------- your cards ---------- */
function myCard(l,w){var s=null,i;
  if(l==='zh'){for(i=0;i<ZW.length;i++){var W=get(ZW[i]+':zhl-words',{});if(W[w]){s=get('zhkarten:wk-srs',{})[w]||{};break}}return s&&{d:s.d,n:s.n,a:s.a,f:'zhkarten'}}
  if(l==='de'){var G=get('dehoer:dh-words',{}),k=G[w]?w:Object.keys(G).filter(function(x){return low(x)===low(w)})[0];if(!k)return null;s=get('dekarten:wk-srs',{})[k]||{};return {d:s.d,n:s.n,a:s.a,f:'dekarten'}}
  var A=get('rul:ruLearn.vocab.v1',[]);for(i=0;i<A.length;i++)if(A[i]&&low(A[i].lemma)===low(w))return {f:'rul',box:A[i].box||0};return null}
function day(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function cardTxt(c){if(c.a)return 'In your cards, filed as known';if(c.f==='rul')return 'In your word list';if(!c.n)return 'In your cards, not practised yet';var d=(c.d||0)-day();return d<=0?'In your cards, due now':'In your cards, back '+(d===1?'tomorrow':'in '+d+' days')}
function addCard(x){var V=VOC[x.l].v,e=V.ex[x.i],r=e?V.recs[e[0]]:null,w=x.w,t=Date.now(),W;
  if(x.l==='zh'){var k=(r?r[0]:'zhpod')+':zhl-words';W=get(k,{});if(!W[w])W[w]={py:x.p,en:x.g,c:e?[{pid:r[1],s:e[1],e:e[2],h:e[3],p:'',en:e[4]||''}]:[],pid:r?r[1]:'',t:t,b:0,d:0};return put(k,W)}
  if(x.l==='de'){W=get('dehoer:dh-words',{});if(!W[w])W[w]={w:w,h:w,g:x.g,c:e?[{pid:r[1],s:e[1],e:e[2],t:e[3],w:w}]:[],pid:r?r[1]:'',t:t,b:0,d:day()};return put('dehoer:dh-words',W)}
  W=get('rul:ruLearn.vocab.v1',[]);W.unshift({lemma:w,form:w,gloss:x.g,gram:'',alts:[],ru:e?e[3]:'',fr:e?e[4]:'',a:0,b:0,lesson:r?r[1]:'',lessonTitle:r?r[3]:'',t:e?e[1]:0,te:e?e[2]:0,ss:e?e[1]:0,se:e?e[2]:0,added:t,note:'',box:0});return put('rul:ruLearn.vocab.v1',W)}

/* ---------- sentences ---------- */
var LINES={},ZSRC=[['zhl','listening-data.json',function(i){return 'audio-'+(+i<=68?1:2)+'/'+i+'.webm'}],['zhl2','listening2-data.json',function(i){return 'audio-'+(+i<=87?3:4)+'/'+i+'.webm'}],['zhmy','story-data.json',function(i){return 'audio-5/'+i+'.webm'}],
  ['zhalien','alien-data.json',function(i){return 'audio-8/'+i+'.webm'}],['zhfog','fog-data.json',function(i){return 'audio-7/'+i+'.webm'}],['zhpod','podcast-data.json',function(i){return 'audio-6/'+i+'.webm'}]];
var ZN={zhl:'听力 1',zhl2:'听力 2',zhpod:'播客',zhmy:'神秘的电话',zhalien:'外星人在上海',zhfog:'雾中信'};
function chunks(l){return l==='zh'?ZSRC.map(function(s){return s[0]}):[l]}
function lines(c){if(LINES[c])return Promise.resolve(LINES[c]);var out=[];
  if(c==='de')return load('dehoer-data.json').then(function(d){d.parts.forEach(function(p){(p.blocks||[]).forEach(function(b){(b.lines||[]).forEach(function(x){if(x&&x[2]&&!/\(EN\)$/.test(x[3]||''))out.push({f:'dehoer',p:p.id,n:p.title,s:x[0],e:x[1],t:x[2],u:(p.video?'video-de/'+p.id+'.mp4':'audio-de/'+p.id+'.webm')})})})});return LINES.de=out});
  if(c==='ru')return load('find-ru.json').then(function(d){d.lines.forEach(function(x){var r=d.recs[x[0]];out.push({f:'rul',p:r[1],n:r[2],s:x[1],e:x[2],t:x[3],r:x[4],u:'audio-ru/'+r[1]+'.mp3',mp3:1})});return LINES.ru=out});
  var S=ZSRC.filter(function(s){return s[0]===c})[0];
  return load(S[1]).then(function(d){delete CACHE[S[1]];Object.keys(d.p).sort().forEach(function(id){var p=d.p[id];(p.blocks||[]).forEach(function(b){(b.lines||[]).forEach(function(x){if(x&&x[0]!=null&&x[2])out.push({f:c,p:id,n:ZN[c]+' '+(p.zh||p.title||id),s:x[0],e:x[1],t:x[2],y:x[3]||'',r:x[4]||'',u:S[2](id)})})})});return LINES[c]=out})}
function matcher(l,q,lem){
  /* 一…就, je … desto: the parts in this order, not too far apart */
  if(/…|\.{3}/.test(q)){var ps=q.split(/\s*(?:…|\.{3})\s*/).filter(Boolean),gx=new RegExp(ps.map(function(s){return '('+rx(s)+')'}).join(l==='zh'?'([^。！？]{0,14}?)':'([^.!?]{0,70}?)'),'g');
    return function(t){var o=[],m,s=low(t);if(s.length!==t.length||!ps.length)return o;gx.lastIndex=0;while((m=gx.exec(s))&&m[0]){var x=m.index;for(var i=1;i<m.length;i++){if(i%2)o.push([x,x+m[i].length]);x+=m[i].length}}return o}}
  if(l==='zh')return function(t){var o=[],i=t.indexOf(q);while(i>=0){o.push([i,i+q.length]);i=t.indexOf(q,i+q.length)}return o};
  var F=FORMS[l]||{},set={};set[q]=1;if(lem){set[lem]=1;Object.keys(F).forEach(function(k){if(F[k]===lem)set[k]=1})}
  if(/\s/.test(q)){var re=new RegExp('(^|[^\\p{L}])('+rx(q)+')','gu');return function(t){var o=[],m,s=low(t);if(s.length!==t.length)return o;re.lastIndex=0;while((m=re.exec(s)))o.push([m.index+m[1].length,m.index+m[0].length]);return o}}
  return function(t){var o=[],m,w=/[\p{L}][\p{L}\-]*/gu;while((m=w.exec(t)))if(set[low(m[0])])o.push([m.index,m.index+m[0].length]);return o}}
function hl(t,R){var h='',p=0;R.forEach(function(r){h+=esc(t.slice(p,r[0]))+'<mark>'+esc(t.slice(r[0],r[1]))+'</mark>';p=r[1]});return h+esc(t.slice(p))}

/* ---------- play one sentence ---------- */
var au=null,end=0,btn=null;
function stop(){if(au)try{au.pause()}catch(e){}if(btn){btn.classList.remove('on');btn=null}}
function play(x,b){var same=btn===b;stop();if(same)return;if(!au){au=new Audio();au.preload='auto';au.addEventListener('timeupdate',function(){if(end&&au.currentTime>=end)stop()});au.addEventListener('ended',stop);
    au.addEventListener('error',function(){if(btn){btn.classList.remove('on');btn.classList.add('bad');btn.title='This recording needs the internet, or save it first in the Listening library';btn=null}})}
  btn=b;b.classList.remove('bad');b.classList.add('on');end=0;
  if(x.mp3){ /* the Russian mp3s have a fixed bit rate (120 bytes for every 0.024 s): fetch just this sentence */
    var a=Math.max(0,Math.floor((x.s-.1)/.024))*120,z=Math.ceil((x.e+.25)/.024)*120;
    fetch(x.u,{headers:{Range:'bytes='+a+'-'+(z-1)}}).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer().then(function(q){return r.status===200?q.slice(a,z):q})}).then(function(q){if(btn!==b)return;if(au._o)URL.revokeObjectURL(au._o);au._o=URL.createObjectURL(new Blob([q],{type:'audio/mpeg'}));au.src=au._o;var p=au.play();if(p)p.catch(function(){})}).catch(function(){if(btn===b){b.classList.add('bad');stop()}});return}
  var go=function(){if(btn!==b)return;au.currentTime=Math.max(0,x.s-.12);end=x.e+.2;var p=au.play();if(p)p.catch(function(){})};
  if(au._u===x.u&&au.readyState>0)go();else{au._u=x.u;au.src=x.u;au.addEventListener('loadedmetadata',go,{once:true});au.load()}
  if(x.u!==au._u)au._u=x.u}

/* ---------- the page ---------- */
var ST={q:'',l:''},RUN=0,HITS=[],OPEN=null,SHOWN=[];
function wordHTML(x,j,open){var c=myCard(x.l,x.w);
  return '<article class="fw-w'+(open?' open':'')+'" data-l="'+x.l+'" data-j="'+j+'"><button type="button" class="fw-h" data-fw="'+j+'" aria-expanded="'+!!open+'"><b lang="'+x.l+'">'+esc(x.w)+'</b>'+(x.p?'<em>'+esc(x.p)+'</em>':'')+'<span>'+esc(x.g)+'</span><small>'+LN[x.l]+(hskTxt(x)?' · '+hskTxt(x):'')+(c?' ✓':'')+'</small></button>'+(open?'<div class="fw-b" id="fwB"></div>':'')+'</article>'}
function countIn(x){return VOC[x.l].v.recs.length}
function openWord(j){OPEN=j;var pg=D.getElementById('today'),x=HITS[j];if(!x)return;stop();
  [].forEach.call(pg.querySelectorAll('.fw-w'),function(a){var i=+a.dataset.j,on=i===j;if(on!==a.classList.contains('open')){var t=D.createElement('div');t.innerHTML=wordHTML(HITS[i],i,on);a.replaceWith(t.firstChild)}});
  var b=pg.querySelector('#fwB');if(!b)return;var c=myCard(x.l,x.w);
  b.innerHTML='<p class="fw-m">In '+x.n+' of '+countIn(x)+' recordings, '+x.k.toLocaleString('en-GB')+' time'+(x.k===1?'':'s')+(x.l==='zh'&&HSKO?' · '+(hskTxt(x)?hskTxt(x)+' in the official word list':'not in the official HSK word list'):'')+'</p><p class="fw-a">'+(c?'<span class="fw-c">✓ '+cardTxt(c)+'</span>':'<button type="button" class="td-btn" data-fwadd="'+j+'">＋ Add to my cards</button>')+
    (x.p||x.l?' <button type="button" class="td-btn g" data-fwsay="'+j+'" aria-label="Hear the word">🔊 Hear it</button>':'')+'</p><div id="fwS"></div>';
  sentences(D.getElementById('fwS'),x.l,x.a,x.a)}
/* sentences: chunk by chunk, so the first ones are there at once */
function sentences(box,l,q,lem){var run=++RUN,C=chunks(l),i=0,seen={},want=8,all=[],shown=0,recs={};SHOWN=[];
  box.innerHTML='<h3>In your recordings</h3><ol class="fw-s"></ol><p class="fw-n" role="status">Looking through the recordings…</p>';
  var ol=box.querySelector('ol'),nt=box.querySelector('.fw-n'),M=null;
  function row(x,R){SHOWN.push(x);return '<li><button type="button" class="fw-p" data-fwp="'+(SHOWN.length-1)+'" aria-label="Play the sentence"></button><div><p lang="'+l+'">'+hl(x.t,R)+'</p>'+(x.y?'<p class="y">'+esc(x.y)+'</p>':'')+(x.r?'<p class="r">'+esc(x.r)+'</p>':'')+'<button type="button" class="fw-o" data-fwo="'+(SHOWN.length-1)+'">'+esc(x.n)+'</button></div></li>'}
  function flush(){var h='';while(shown<want&&shown<all.length){h+=row(all[shown][0],all[shown][1]);shown++}if(h)ol.insertAdjacentHTML('beforeend',h)}
  function note(done){var n=all.length;if(!n)nt.textContent=done?'No sentence with it in the recordings.':'Looking through the recordings…';
    else{nt.innerHTML=(done?'':'At least ')+n.toLocaleString('en-GB')+' sentence'+(n===1?'':'s')+' in '+Object.keys(recs).length+' recording'+(Object.keys(recs).length===1?'':'s')+(done?'':', still looking…')+(shown<n?' <button type="button" class="td-btn g" data-fwmore="1">Show more</button>':'')}}
  box._more=function(){want+=20;flush();note(i>=C.length)};
  function next(){if(run!==RUN||!box.isConnected)return;if(i>=C.length){note(true);return}
    lines(C[i]).then(function(L){if(run!==RUN||!box.isConnected)return;var part=[];L.forEach(function(x){var R=M(x.t);if(!R.length||seen[x.t])return;seen[x.t]=1;recs[x.f+x.p]=1;part.push([x,R])});
      /* short sentences are the clearest examples; the ones on screen stay where they are */
      part.sort(function(a,b){var s=function(y){var n=y[0].t.length;return n<(l==='zh'?6:22)?300:n};return s(a)-s(b)});all=all.concat(part);
      flush();i++;note(i>=C.length);setTimeout(next,0)}).catch(function(){i++;if(i>=C.length&&!all.length)nt.textContent='The recordings’ texts could not be loaded. Connect to the internet once and try again.';else next()})}
  forms(l).then(function(){M=matcher(l,q,lem);next()},function(){M=matcher(l,q,null);next()})}

function results(){var pg=D.getElementById('today'),R=pg.querySelector('#fwR');if(!R)return;var raw=ST.q.trim(),q=low(raw),b=bare(raw),run=++RUN;stop();OPEN=null;
  if(!q){HITS=[];R.innerHTML='<p class="fw-hint">Try 环境, huanjing, Entscheidung, поехать or “environment”.</p>';return}
  var ls=ST.l?[ST.l]:HAN.test(raw)?['zh']:CYR.test(raw)?['ru']:['de','zh','ru'],phr=!ST.l||ST.l==='de'||ST.l==='ru'||ST.l==='zh';
  if(!R.querySelector('.fw-w'))R.innerHTML='<p class="fw-hint">Searching…</p>';
  Promise.all(ls.map(function(l){return Promise.all([vocab(l),l==='zh'?{}:forms(l).catch(function(){return {}})]).then(function(a){var lem=a[1][q];return a[0].W.map(function(x){return [rank(x,q,b,lem),x]}).filter(function(y){return y[0]>0})},function(){return null})})).then(function(P){
    if(run!==RUN)return;if(P.every(function(p){return !p})){R.innerHTML='<p class="fw-hint">The word lists could not be loaded. Connect to the internet once and try again.</p>';return}
    var A=[].concat.apply([],P.filter(Boolean)).sort(function(x,y){return y[0]-x[0]||y[1].k-x[1].k});HITS=A.slice(0,12).map(function(y){return y[1]});var top=A.length?A[0][0]:0,only=ST.l||(ls.length===1?ls[0]:'');
    /* a phrase of several words is looked up as it stands, not as the one word it contains */
    var multi=HITS.length&&top>=(/\s|…/.test(q)?88:70);
    R.innerHTML=(HITS.length?'<div class="fw-l">'+HITS.map(function(x,j){return wordHTML(x,j,false)}).join('')+'</div>':'')+'<div id="fwG"></div><div id="fwB2"></div>'+(multi?'':'<div id="fwT"></div>');
    if(multi)openWord(0);
    else{var l=only||(HITS[0]&&top>=70?HITS[0].l:'de');sentences(R.querySelector('#fwT'),l,l==='zh'?raw:q,null)}
    grammar(R.querySelector('#fwG'),only?[only]:['zh','de','ru'],q,b);if(phr)phrases(R.querySelector('#fwB2'),q,b)})}
function grammar(box,ls,q,b){if(b.length<2&&!HAN.test(q))return;Promise.all(ls.map(function(l){return load(l+'-gram.json').then(function(d){var o=[];d.s.forEach(function(s){(s.i||[]).forEach(function(i){var t=low(i.t),n=bare(i.n),k=bare(i.k),s=t===q?9:t.indexOf(q)>=0?7:n===b?8:new RegExp('(^|[^a-zа-я])'+rx(b)).test(n)?6:(' '+k+' ').indexOf(' '+b+' ')>=0||HAN.test(q)&&low(i.k).indexOf(q)>=0?4:0;if(s)o.push([s,l,i])})});return o},function(){return []})})).then(function(A){if(!box.isConnected)return;
    var H=[].concat.apply([],A).sort(function(x,y){return y[0]-x[0]}).slice(0,5);if(H.length)box.innerHTML='<h3>Grammar cards</h3><ul class="fw-g">'+H.map(function(h){return '<li><button type="button" data-fwg="'+esc(h[1]+'|'+h[2].id)+'" data-l="'+h[1]+'"><b>'+esc(h[2].t)+'</b><span>'+esc(h[2].n||'')+'</span><small>'+LN[h[1]]+'</small></button></li>'}).join('')+'</ul>'})}
var BK=[['rm','Redemittel','deredem'],['pv','Phrasal verbs','enpv'],['col','Collocations','encol']];
function phrases(box,q,b){if(b.length<3&&!HAN.test(q))return;var re=HAN.test(q)?null:new RegExp('(^|[^a-zа-я])'+rx(b));
  Promise.all(BK.map(function(k){return load('bridge-'+k[0]+'.json').then(function(d){var o=[];d.sections.forEach(function(s){(s.items||[]).forEach(function(i){var h=['en','de','fr','ru','zh'].filter(function(l){return i[l]&&(re?re.test(bare(i[l])):i[l].indexOf(q)>=0)});if(h.length)o.push({b:k,i:i,h:h,s:s})})});return o},function(){return []})})).then(function(A){if(!box.isConnected)return;
    var H=[].concat.apply([],A).sort(function(x,y){return x.i[x.h[0]].length-y.i[y.h[0]].length}).slice(0,6);if(!H.length)return;
    box.innerHTML='<h3>Phrases in five languages</h3><ul class="fw-f">'+H.map(function(x){return '<li><dl>'+x.h.concat(['de','en','fr','ru','zh'].filter(function(l){return x.i[l]&&x.h.indexOf(l)<0})).map(function(l){return '<div'+(x.h.indexOf(l)>=0?' class="hit"':'')+'><dt>'+l.toUpperCase()+'</dt><dd lang="'+l+'">'+esc(x.i[l])+'</dd></div>'}).join('')+'</dl><button type="button" class="fw-o" data-fwb="'+x.b[2]+'">'+esc(x.b[1])+', '+esc(x.s.e||x.s.t)+'</button></li>'}).join('')+'</ul>'})}

window.__dpPages=window.__dpPages||{};
window.__dpPages.find={render:function(pg){var nq=window.__dpFindQ;window.__dpFindQ=null;
  if(pg.querySelector('.fw')){if(nq!=null){ST.q=nq;pg.querySelector('#fwQ').value=nq;results()}return}
  if(nq!=null)ST.q=nq;
  pg.innerHTML='<div class="td fw"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-home="1">‹ Today</button></p><h1>Find a word</h1></div></div>'+
    '<input id="fwQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="A word, pinyin or its meaning" aria-label="Find a word" value="'+esc(ST.q)+'">'+
    '<div class="mf fw-ls" role="group" aria-label="Language">'+[['','All'],['zh','中文'],['de','Deutsch'],['ru','Русский']].map(function(l){return '<button type="button" data-fwl="'+l[0]+'" aria-pressed="'+(ST.l===l[0])+'">'+l[1]+'</button>'}).join('')+'</div><div id="fwR" aria-live="off"></div></div>';
  var i=pg.querySelector('#fwQ'),t=0;i.addEventListener('input',function(){ST.q=i.value;clearTimeout(t);t=setTimeout(results,HAN.test(i.value)?180:320)});
  i.addEventListener('keydown',function(e){if(e.key==='Enter'){clearTimeout(t);results();if(matchMedia('(pointer:coarse)').matches)i.blur()}});
  setTimeout(function(){try{i.focus({preventScroll:true});i.select()}catch(e){}},60);results()}};
D.addEventListener('click',function(e){var pg=D.getElementById('today');if(!pg||!pg.contains(e.target)||!pg.querySelector('.fw'))return;var t=function(s){return e.target.closest(s)},x;
  if(x=t('[data-fwl]')){ST.l=x.dataset.fwl;[].forEach.call(pg.querySelectorAll('[data-fwl]'),function(b){b.setAttribute('aria-pressed',String(b===x))});results()}
  else if(x=t('[data-fwadd]')){var w=HITS[+x.dataset.fwadd];if(addCard(w)){x.outerHTML='<span class="fw-c">✓ '+cardTxt(myCard(w.l,w.w)||{})+'</span>'}}
  else if(x=t('[data-fwsay]')){var v=HITS[+x.dataset.fwsay];try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(v.w);u.lang={zh:'zh-CN',de:'de-DE',ru:'ru-RU'}[v.l];speechSynthesis.speak(u)}catch(er){}}
  else if(x=t('[data-fwp]'))play(SHOWN[+x.dataset.fwp],x)
  else if(x=t('[data-fwo]')){var s=SHOWN[+x.dataset.fwo];stop();if(window.__dpOpenRec)window.__dpOpenRec(s.f,s.p)}
  else if(t('[data-fwmore]')){var bx=t('#fwS,#fwT');if(bx&&bx._more)bx._more()}
  else if(x=t('[data-fwg]')){var g=x.dataset.fwg.split('|');if(window.__dpGram)window.__dpGram.go(g[1],g[0])}
  else if(x=t('[data-fwb]')){var tb=D.getElementById('t-'+x.dataset.fwb);if(tb)tb.click()}
  else if(x=t('[data-fw]')){var j=+x.dataset.fw;if(OPEN===j){OPEN=null;RUN++;stop();var a=x.closest('.fw-w'),n=D.createElement('div');n.innerHTML=wordHTML(HITS[j],j,false);a.replaceWith(n.firstChild)}else openWord(j)}});
addEventListener('drillpack:page',function(){var pg=D.getElementById('today');if(!pg||pg.hidden||!pg.querySelector('.fw'))stop()});addEventListener('drillpack:switch',stop);
})();
;

/* ======================= back.js — Back (Android, browser): one step per screen ======================= */
/* Back (Android button or gesture, browser arrow): one step per screen.
   Home pages (Today, Listening library, Mistakes log) → drill → its Prep. + phrase page.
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
;
