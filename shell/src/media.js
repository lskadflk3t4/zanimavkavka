/* Audio and video that live on the second site (github.com/lskadflk3t4/zanimavkavka-audio), so this site stays well
   under the 1 GB GitHub Pages limit. The drills keep asking for "audio-de/01.webm" and so on; this turns those requests
   into the audio site's address. It runs in the shell and, injected first, in every drill (as DP_MEDIA).
   The service worker (sw.js) does the same mapping and keeps saved files under their old address,
   so nothing already downloaded is fetched again.
   To move another folder later: copy it into the audio repo, then add its name to MOVED here AND in sw.js. */
(function(W){if(W.__dpMedia)return;
var BASE='https://lskadflk3t4.github.io/zanimavkavka-audio/';
var MOVED=/^(audio-[1-8]|audio-de|video-de)\/[^\/?#]+\.(webm|mp3|mp4|m4a|ogg|opus)$/i;
var D=W.document;
function fix(u){if(typeof u!=='string'&&!(W.URL&&u instanceof W.URL))return u;
  try{var app=new W.URL('./',D.baseURI),x=new W.URL(String(u),D.baseURI);
    if(x.origin!==app.origin||x.pathname.indexOf(app.pathname)!==0)return u;
    var rel=x.pathname.slice(app.pathname.length);
    return MOVED.test(rel)?BASE+rel+x.search+x.hash:u}catch(e){return u}}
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
