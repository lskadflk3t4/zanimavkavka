/* ===== 看图: a fixed, checked set of pictures (tools/zhv/freeze/freeze.py puts this file into apps/zhv.html, last) =====
   The generator can make endless versions of every place; only the versions listed in tools/zhv/freeze/frozen.txt are shown.
   Each was checked (tools/zhv/freeze/check.py: nothing hidden, cut off, too small, no untrue hint, no person twice) and looked
   at; small corrections are stored with it (move, resize, remove a thing, make it not askable).
   A version is "place level number fingerprint corrections": the number feeds the generator, which always gives the same
   picture for the same number; the fingerprint (positions of all things) lets check.py notice when the generator changed.
   German and Russian pick another item at a few places (their word lists differ): corrections then do nothing there,
   and check.py checks those drills on their own.
   Review words still decide: of the versions of a place (at the chosen level), the one that shows most of them is taken. */
var FZ=/*@@FZ@@*/{},FZON=true,fzLast={},fzWords={};
function fzFP(inst){var h=0,s=inst.els.length+':'+inst.els.map(function(e){return Math.round(e.x||0)+','+Math.round(e.y||0)}).join(';');for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}return (h>>>0).toString(36)}
function fzVis(inst){var vb=inst.scene.vb||[0,0,1200,760];inst.els.forEach(function(e){if(!e.box||e.nohs)return;var b=e.box,x=Math.max(0,Math.min(b[0]+b[2],vb[0]+vb[2])-Math.max(b[0],vb[0])),y=Math.max(0,Math.min(b[1]+b[3],vb[1]+vb[3])-Math.max(b[1],vb[1]));
    if(b[2]*b[3]>0&&x*y/(b[2]*b[3])<.5){e.nohs=1;e.offpic=1}})}
function fzUniq(inst){var c={};inst.els.forEach(function(e){if(e.word&&!e.nohs)c[e.word]=(c[e.word]||0)+1});inst.els.forEach(function(e){if(e.t==='sp')e.uniq=!!(e.word&&c[e.word]===1&&!e.amb)})}
/* corrections, each aimed at one drawing by its name and place, so it works in all three drills and does nothing if another
   drawing stands there: "chair@380,735:drop" "…:nohs" "…:move=20,-10" "…:size=1.2" "…:ok" (looked at: seen well enough).
   A person is "P/act" (P/睡觉@560,560). */
function fzId(e){return (e.t==='person'?'P/'+e.act:e.key)+'@'+Math.round(e.x)+','+Math.round(e.y)}
function fzApply(inst,ops){var drop=[],by={};inst.els.forEach(function(e){by[fzId(e)]=e});ops.forEach(function(op){var m=/^(.+@-?\d+,-?\d+):(\w+)(?:=(.*))?$/.exec(op);if(!m)return;var e=by[m[1]];if(!e)return;var a=(m[3]||'').split(',').map(Number);
    if(m[2]==='ok')e.fzok=1;else if(m[2]==='drop')drop.push(e);else if(m[2]==='nohs')e.nohs=1;
    else if(m[2]==='move'){e.x+=a[0]||0;e.y+=a[1]||0;if(e.box){e.box[0]+=a[0]||0;e.box[1]+=a[1]||0}if(e.z!=null&&a[1])e.z+=a[1]}
    else if(m[2]==='size'&&e.t==='sp'&&a[0]>0){var f=a[0],b=e.box;e.sc*=f;if(e.dx)e.dx*=f;if(b){var cx=b[0]+b[2]/2,bot=b[1]+b[3];b[2]*=f;b[3]*=f;b[0]=cx-b[2]/2;b[1]=bot-b[3]}}});
  if(drop.length)inst.els=inst.els.filter(function(e){return drop.indexOf(e)<0});return inst}
/* picture cards that look absurd in a place (a window lying on the bedroom floor, a giant ¥1 apple in the bank, a mountain on
   the lawn, a flight board in the train station): never shown there */
var FZNO={bedroom:/^q_(a_bright|a_dim|whomec_7|whomec_28)$/,bank:/^q_(a_cheap|a_exp)$/,park:/^q_hb_photo$/,station:/^q_tv_delay$/};
function fzNo(inst){var r=FZNO[inst.scene.id];if(r)inst.els=inst.els.filter(function(e){return !(e.t==='sp'&&r.test(e.key))})}
function fzList(scene){var L=FZ[scene.id];if(!L)return null;var b=typeof wBand==='function'?wBand():0;return L[b]&&L[b].length?L[b]:L[0]&&L[0].length?L[0]:null}
function fzMake(scene,v){var S0=S.set.band;S.set.band=v.b;var inst;try{inst=generateFz(scene,v.s,[])}finally{S.set.band=S0}
  fzNo(inst);if(v.o&&v.o.length)fzApply(inst,v.o);fzUniq(inst);if(typeof pxFix==='function')pxFix(inst);
  fzFront(inst);fzVis(inst);fzUniq(inst);inst.fz=v;return inst}
/* a thing that lies on something is drawn after it (the cat on the sofa was hidden behind the sofa) */
function fzFront(inst){var els=inst.els,moved=1,g=0;while(moved&&g++<4){moved=0;els.slice().forEach(function(e){if(e.relKind!=='on'||!e.relOn)return;var i=els.indexOf(e),R=els.filter(function(x){return x!==e&&x.word===e.relOn&&x.box&&e.box&&x.box[0]<=e.box[0]+e.box[2]&&e.box[0]<=x.box[0]+x.box[2]});
    var j=Math.max.apply(null,R.map(function(x){return els.indexOf(x)}).concat([-1]));if(j>i){els.splice(i,1);els.splice(j,0,e);if(e.z!=null&&R[0].z!=null&&e.z<=R[0].z)e.z=R[0].z+1;moved=1}})}}
function fzWordsOf(scene,i,v){var k=scene.id+'|'+v.b+'|'+i;if(!fzWords[k]){var o={};fzMake(scene,v).els.forEach(function(e){if(e.nohs)return;[e.word,e.role,e.actW,e.mood,e.cw].forEach(function(w){if(w)o[w]=1})});fzWords[k]=o}return fzWords[k]}
/* which version: the same number gives the same version again (reopening a picture); a new number gives a version not shown
   lately, the one with most review words first – so "Neues Bild" goes through all versions of a place before repeating */
function fzPick(scene,seed,focus){var L=fzList(scene);if(!L)return -1;var n=L.length,k=scene.id+'|'+(typeof wBand==='function'?wBand():0),st=fzLast[k];
  if(st&&st.s===seed&&st.i<n)return st.i;st=fzLast[k]=st||{recent:[]};var free=[],i,best=[],bn=-1;
  for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i);if(!free.length){st.recent=st.recent.slice(-1);free=[];for(i=0;i<n;i++)if(st.recent.indexOf(i)<0)free.push(i)}if(!free.length)for(i=0;i<n;i++)free.push(i);
  free.forEach(function(j){var c=0;if(focus&&focus.length){var w=fzWordsOf(scene,j,L[j]);focus.forEach(function(f){if(w[f])c++})}if(c>bn){bn=c;best=[j]}else if(c===bn)best.push(j)});
  i=best[(seed>>>0)%best.length];st.recent.push(i);if(st.recent.length>=n)st.recent=st.recent.slice(-(n-1));st.i=i;st.s=seed;return i}
var generateFz=generate;
generate=function(scene,seed,focus){if(!FZON)return generateFz(scene,seed,focus);var L=fzList(scene);if(!L)return generateFz(scene,seed,focus);
  var i=fzPick(scene,seed,focus),inst=fzMake(scene,L[i]);inst.seed=seed;return inst};
