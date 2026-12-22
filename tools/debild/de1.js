/* ===== Deutsch · Bilder: the same pictures, German words (tools/debild/build.py makes apps/debild.html from apps/zhv.html) =====
   Every word key becomes the German word ("der Kühlschrank"); meanings are English. Runs just before the app indexes the pictures. */
var DEEN=/*@@EN@@*/{},DEPL=/*@@PL@@*/{},DEV3=/*@@V3@@*/{},DEVO=/*@@VO@@*/{},DEOBJ={},DEMAP={},DEACT={},DEPLN={};
(function(){
function deG(h){var w=WORDS[h],g=String((w.m||[])[0]||'').split(/[;|]/)[0].replace(/\s*\([^)]*\)/g,'').replace(/\s+/g,' ').trim();return /[一-鿿]/.test(g)?'':g}
var DENO=/*@@NOFN@@*/[];/* small words of the Chinese fill-the-gap drill: not in this drill */
Object.keys(WORDS).forEach(function(h){var g=deG(h);if(g&&DENO.indexOf(h)<0)DEMAP[h]=g});
/* nouns that are plural in German (die Socken (Pl.)): "sind", "welche" */
Object.keys(DEMAP).forEach(function(h){if(/\(Pl\.\)/.test(String((WORDS[h].m||[])[0]||'').split(/[;|]/)[0]))DEPLN[DEMAP[h]]=1});
function dm(h){return DEMAP[h]||''}
var W2={},L2=[];WLIST.forEach(function(w){var h=w.h,g=dm(h);if(g&&W2[g]){/* two deck words with one German word (die Bank: bank, bench): keep both meanings */var m2=DEEN[h];if(m2&&W2[g].m[0].split(/ \/ |; /).indexOf(m2)<0)W2[g].m[0]=W2[g].m[0]?W2[g].m[0]+' / '+m2:m2;return}if(!g)return;w.zh=h;w.h=g;w.p='';w.m=[DEEN[h]||''];w.x=(w.x||[]).filter(function(x){return x[2]}).map(function(x){return [x[2],'','']});
  if(w.s&&!/[.?!…]$/.test(g))w.s=0;W2[g]=w;L2.push(w)});
WORDS=W2;WLIST=L2;
Object.keys(DEV3).forEach(function(z){if(dm(z))DEACT[dm(z)]=DEV3[z]});Object.keys(DEVO).forEach(function(z){if(dm(z))DEOBJ[dm(z)]=DEVO[z]});
function tiles(s){return String(s||'').replace(/[.?!,;:„“"]/g,'').split(/\s+/).filter(Boolean)}
Object.keys(SP).forEach(function(k){var s=SP[k];s.w=dm(s.w);if(typeof s.face==='string')s.face=dm(s.face);if(s.card){s.sent=s.de||'';s.tiles=tiles(s.sent);s.de='';s.say=0}});
Object.keys(ACTS).forEach(function(a){var A=ACTS[a];A.w=dm(A.w||a)});
function ren(o){Object.keys(o).forEach(function(k){var g=dm(k);if(g&&g!==k){if(!(g in o))o[g]=o[k];delete o[k]}else if(!g&&/[一-鿿]/.test(k))delete o[k]})}
function arr(a){var m=a.map(dm).filter(Boolean),seen={};a.length=0;m.forEach(function(x){if(!seen[x]){seen[x]=1;a.push(x)}});return a}
ren(ROLES);arr(FAMILY);arr(KIDS);if(typeof OFFICE!=='undefined')arr(OFFICE);
ren(COLORS);COLORKEYS.length=0;Object.keys(COLORS).forEach(function(k){COLORKEYS.push(k)});ren(EXTCOL);EXTKEYS.length=0;Object.keys(EXTCOL).forEach(function(k){EXTKEYS.push(k)});ren(COLGRP);ren(FACEGRP);Object.keys(FACES).forEach(function(k){if(dm(k))FACES[dm(k)]=FACES[k]});ren(WMOOD);ren(CONFM);CONFG.forEach(arr);
for(var i=SCENES.length-1;i>=0;i--)if(/^(sound\d|ba$|w_hsk3)/.test(SCENES[i].id))SCENES.splice(i,1);
SCENES.forEach(function(sc){delete sc.at;sc.place=dm(sc.place)||sc.en.split(' · ')[0];
  sc.items.forEach(function(it){if(it.w)it.w=dm(it.w)});
  sc.spots.concat(sc.ftspots||[]).forEach(function(sp){sp.roles=sp.roles===FAMILY||sp.roles===KIDS?sp.roles:sp.roles.map(dm).filter(function(r,i,a){return r&&a.indexOf(r)===i})})});
})();
var spZ=sp;sp=function(key,w,bw,bh,d,c){spZ(key,DEMAP[w]||(/[一-鿿]/.test(w)?'':w),bw,bh,d,c)};
isSent=function(h){return !!W(h).s||/[.?!…]$/.test(h)||h.split(' ').length>4};
/* writing inside the pictures in this drill's language (tools/zhv/pictext.txt) */
var PICTX=/*@@PX@@*/{};var T0px=T;T=function(x,y,s,txt,fs){var t=PICTX[txt];if(t==null)return T0px.apply(this,arguments);var a=[].slice.call(arguments),z=String(txt),n=z.replace(/[\x00-\u02ff]/g,'').length+(z.length-z.replace(/[\x00-\u02ff]/g,'').length)*.55;a[3]=t;a[4]=Math.max(7,+(fs*Math.min(1,(n+1.5)/(t.length*.56))).toFixed(1));return T0px.apply(this,a)};
