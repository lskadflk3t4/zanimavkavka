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
