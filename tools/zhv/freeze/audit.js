/* 看图 frozen pictures: the checks run on every candidate picture (tools/zhv/freeze/pick.py, check.py).
   fzAudit(inst) → {issues:[[kind,weight,text,elementIndex]], words:[askable words], n:number of askable things} */
var FZSEAT=/^(椅子|沙发|长椅|凳子|床|病床|座位|自行车|马|摩托车|三轮车|轮椅|电动车)$/;
function fzAsk(e){var n=e.t==='person'?e.role:e.word;return !!(e.box&&n&&!e.nohs&&WORDS[n]&&okEl(e))}
function fzArea(b){return Math.max(0,b[2])*Math.max(0,b[3])}
function fzOv(a,b){var x=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])),y=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return x*y}
function fzAudit(inst){var els=inst.els,vb=inst.scene.vb||[0,0,1200,760],I=[],words={},n=0,cnt={};
  els.forEach(function(e){var w=e.t==='person'?e.role:e.word;if(w)cnt[w]=(cnt[w]||0)+1});
  els.forEach(function(e,i){if(!fzAsk(e))return;var nm=e.t==='person'?e.role:e.word,b=e.box,A=fzArea(b);n++;words[nm]=1;if(e.t==='person'&&e.actW&&WORDS[e.actW])words[e.actW]=1;if(e.mood&&WORDS[e.mood])words[e.mood]=1;
    /* hidden behind something drawn later */
    for(var j=i+1;j<els.length;j++){var o=els[j];if(!o.box||o===e)continue;if(o.relOn&&o.relOn===nm&&o.t!=='person')continue;if(e.relOn&&(o.word===e.relOn||o.role===e.relOn))continue;if(o.t==='person'&&(o.seat||ACTS[o.act]&&(ACTS[o.act].pose==='sit'||ACTS[o.act].bike||ACTS[o.act].lie)))continue;if(/^(glass|curtain|rack|hanger)$/.test(o.key)||o.nohs&&!SP[o.key])continue;
      var c=fzOv(b,o.box)/A;if(c>.55&&fzArea(o.box)>A*.25){I.push(['hidden',1,nm+' behind '+(o.word||o.role||o.key)+' '+Math.round(c*100)+'%',fzId(e)]);break}}
    /* people on top of each other */
    if(e.t==='person')els.forEach(function(o,j){if(j<=i||o.t!=='person'||!o.box)return;var c=fzOv(b,o.box)/Math.min(A,fzArea(o.box));if(c>.3)I.push(['people',1,nm+' / '+o.role+' '+Math.round(c*100)+'%',fzId(e)])});
    /* too small to see and tap */
    if(e.t==='sp'&&(Math.min(b[2],b[3])<12||A<600))I.push(['tiny',1,nm+' '+Math.round(b[2])+'×'+Math.round(b[3]),fzId(e)]);
    /* cut off at the edge */
    var ins=fzOv(b,vb)/A;if(ins<.7)I.push(['edge',1,nm+' '+Math.round(ins*100)+'% inside',fzId(e)]);
    /* a hint that names something which is there twice */
    if(e.relOn&&cnt[e.relOn]>1)I.push(['refdup',.2,nm+' '+e.rel,fzId(e)]);
    /* the same person twice */
    if(e.t==='person'&&cnt[nm]>1&&els.indexOf(els.filter(function(x){return x.role===nm})[0])===i)I.push(['role2',1,nm+' ×'+cnt[nm],fzId(e)])});
  return {issues:I,words:Object.keys(words),n:n}}
/* how much of each askable thing can really be seen: drawn pixels with and without it, compared with the thing on the bare
   background. Async; used by check.py. → [[elementIndex, name, visibleShare]] */
function fzSee(inst,minShare){minShare=minShare||.5;var vb=inst.scene.vb||[0,0,1200,760],N=40,cv=document.createElement('canvas');cv.width=N;cv.height=N;var cx=cv.getContext('2d',{willReadFrequently:true});
  function svg(els,b){var I={};for(var k in inst)I[k]=inst[k];I.els=els;return '<svg xmlns="http://www.w3.org/2000/svg" width="'+N+'" height="'+N+'" viewBox="'+b.join(' ')+'" preserveAspectRatio="none">'+renderScene(I)+'</svg>'}
  function px(s){return new Promise(function(res){var im=new Image();im.onload=function(){cx.clearRect(0,0,N,N);cx.drawImage(im,0,0,N,N);res(cx.getImageData(0,0,N,N).data)};im.onerror=function(){res(null)};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
  function diff(a,b){if(!a||!b)return -1;var n=0;for(var i=0;i<a.length;i+=4){if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++}return n}
  var see=inst.els.filter(function(o){return !/^(glass)$/.test(o.key)}),L=inst.els.map(function(e,i){return [e,i]}).filter(function(x){var e=x[0];return fzAsk(e)&&!(e.t==='person'&&ACTS[e.act]&&ACTS[e.act].lie)}),out=[];
  return L.reduce(function(p,x){return p.then(function(){var e=x[0],b=e.box,pad=4,bb=[b[0]-pad,b[1]-pad,b[2]+2*pad,b[3]+2*pad],rest=see.filter(function(o){return o!==e});
      return Promise.all([px(svg(see,bb)),px(svg(rest,bb)),px(svg([],bb)),px(svg([e],bb))]).then(function(r){var own=diff(r[2],r[3]),vis=diff(r[0],r[1]);if(own>8&&vis>=0&&!e.fzok){var s=vis/own;if(s<minShare)out.push([fzId(e),e.t==='person'?e.role:e.word,Math.round(s*100)/100])}})})},Promise.resolve()).then(function(){return out})}
