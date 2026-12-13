/* All audio and video live on two media sites; this site holds only code and data.
   Any file in an audio-…/ or video-…/ folder ("audio-de/01.webm", "video-ru/x.mp4") comes from zanimavkavka-audio,
   except the files listed in MEDIA2_FILES in sw.js, which come from zanimavkavka-audio2 (new recordings).
   The drills keep asking for the short path; this turns it into the media site's address. It runs in the shell and,
   injected first, in every drill (as DP_MEDIA). sw.js uses the same rule and saves files under the short path,
   so nothing already downloaded is fetched again.
   The second site's list is copied here from sw.js by tools/build_shell.py (edit it in sw.js only). */
(function(W){if(W.__dpMedia)return;
var BASE='https://lskadflk3t4.github.io/zanimavkavka-audio/';
var M2=/*@@MEDIA2@@*/{base:'',files:[]};   /* filled in from sw.js by tools/build_shell.py */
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
