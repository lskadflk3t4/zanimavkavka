/* ===== 看图: fair taps, true place hints, a clear marker (tools/zhv/precise.py puts this file into apps/zhv.html, last) =====
   1. A tap counts when it lands on ANY thing that shows the word asked for: the second chair, the dog on the 喂狗 card,
      the book in someone's hand, a second person doing the same thing. The one tapped turns green as well.
   2. "在…旁边 / 上 / 下 / 前面" is checked against where the things really are in this picture. A hint that is not true here is
      replaced by the nearest thing or dropped; wrong answers that happen to be true as well are not offered.
   3. The marked thing gets a strong ring, the rest of the picture is dimmed a little, small things are shown enlarged in a
      corner, and a person the question calls by name (弟弟, 爸爸) wears a name tag.
   4. Left / right / middle questions use things you can recognise: no abstract picture cards.
   Works unchanged in Deutsch · Bilder and Русский · Картинки. */
var PXW={'踢':['足球']};
function pxShows(x,h){if(!x||!h)return false;if(x.word===h)return true;var d=null;try{d=vDrawn(x)}catch(_){}if(d&&d[h])return true;var w=x.word||x.actW;return !!(PXW[w]&&PXW[w].indexOf(h)>=0)}
function pxAlts(inst,e){if(e.t==='person')return inst.els.filter(function(x){return x!==e&&x.t==='person'&&x.box&&e.actW&&x.actW===e.actW});
  return inst.els.filter(function(x){return x!==e&&x.box&&pxShows(x,e.word)})}
function pxNoun(h){var w=WORDS[h],m=w&&w.m&&w.m[0]||'';return /^(der|die|das)\s/.test(m)||/^(der|die|das)\s/.test(h)||(typeof RUN!=='undefined'&&!!RUN[h])}
function pxOKref(e){return e.t==='person'||!SP[e.key]||!SP[e.key].card||pxNoun(e.word)}
function pxGap(b,q){return [Math.max(0,q[0]-(b[0]+b[2]),b[0]-(q[0]+q[2])),Math.max(0,q[1]-(b[1]+b[3]),b[1]-(q[1]+q[3]))]}
function pxHolds(b,q,kd,tol){tol=tol||1;var cx=b[0]+b[2]/2,by=b[1]+b[3],g=pxGap(b,q),m=Math.max(12,b[2]*.3)*tol;
  if(kd==='on'||kd==='hang')return cx>=q[0]-m&&cx<=q[0]+q[2]+m&&by<=q[1]+q[3]*.75+(tol-1)*40&&by>=q[1]-45*tol;
  if(kd==='next'||kd==='nextb')return g[0]<=80*tol&&g[1]<=90*tol;
  if(kd==='under')return cx>=q[0]-m&&cx<=q[0]+q[2]+m&&by>=q[1]+q[3]*.5;
  if(kd==='in')return cx>=q[0]-30*tol&&cx<=q[0]+q[2]+30*tol&&b[1]>=q[1]-30*tol&&by<=q[1]+q[3]+30*tol;
  if(kd==='front')return g[0]<=80*tol&&by>=q[1]+q[3]-40*tol;
  return true}
function pxFix(inst){var els=inst.els,roles=els.filter(function(x){return x.t==='person'&&x.role}).map(function(x){return x.role});
  function drop(e){e.rel='';e.relKind=null;delete e.relOn}
  function near(e){var best=null,bd=1e9;els.forEach(function(c){if(c===e||c.t!=='sp'||!c.uniq||c.nohs||!c.box||!WORDS[c.word]||!SP[c.key]||SP[c.key].zone||SP[c.key].face||SP[c.key].card||!pxNoun(c.word))return;
      if(c.box[2]*c.box[3]<e.box[2]*e.box[3]*.6||c.box[2]>520||!pxHolds(e.box,c.box,'next',.6))return;var d=pxGap(e.box,c.box);d=d[0]+d[1];if(d<bd){bd=d;best=c}});
    if(best&&/^在/.test(e.rel||'在')){e.rel='在'+best.word+'旁边';e.relKind='next';e.relOn=best.word}else drop(e)}
  els.forEach(function(e){var kd=e.relKind;if(e.t!=='sp'||!e.box||!/^(on|next|nextb|under|in|front|hang)$/.test(kd||'')||(!e.rel&&!e.relOn))return;
    if(!e.relOn){if(roles.some(function(r){return (e.rel||'').indexOf(r)>=0}))return;if(/^在(上|下|里|旁边|前面|后面)$/.test(e.rel||'')){if(kd==='next'||kd==='front')near(e);else drop(e)}return}
    var R=els.filter(function(x){return x!==e&&x.box&&x.word===e.relOn});
    if(!R.length){if(kd==='next'||kd==='nextb'||kd==='front')near(e);return}
    if(R.some(function(r){return pxHolds(e.box,r.box,kd)}))return;
    if(kd==='next'||kd==='nextb'||kd==='front')near(e);else drop(e)});
  return inst}
/* could the place of x be said about e as well? then it is no wrong answer */
function pxAlso(inst,e,x){if(!e.box)return false;if(!x.relOn)return !!x.relKind&&x.relKind===e.relKind;
  return inst.els.some(function(r){return r!==e&&r.box&&r.word===x.relOn&&pxHolds(e.box,r.box,x.relKind,1.6)})}
var generatePx=generate;generate=function(a,b,c){return pxFix(generatePx(a,b,c))};
if(typeof gByWord==='function'){gByWord=function(inst,w){var A=[w].concat(GALSO[w]||[]);return inst.els.filter(function(e){return e.box&&(e.word||e.t==='person')&&A.some(function(a){return pxShows(e,a)})&&(e.t==='person'||WORDS[e.word])})}}
var PicPx=Pic;
Pic=function(host,inst,opt){var api=PicPx(host,inst,opt),in0=api.inside,mark0=api.mark,add0=api.add,clear0=api.clear,alt=null,svg=api.svg,vb=inst.scene.vb||[0,0,1200,760];
  function hl(){return svg.querySelector('.hl')}
  function lOff(){var w=host.querySelector('.pxl');if(w)w.remove()}
  function tOff(){[].slice.call(svg.querySelectorAll('.tag.pxt')).forEach(function(t){t.remove()})}
  function spot(e){var b=e.box,h=hl();if(!h)return;var x=b[0]-6,y=b[1]-6,w=b[2]+12,ht=b[3]+12,s='';
    if(b[2]*b[3]<vb[2]*vb[3]*.3)s+='<path class="pxdim" fill-rule="evenodd" d="M'+(vb[0]-2000)+' '+(vb[1]-2000)+'h'+(vb[2]+4000)+'v'+(vb[3]+4000)+'h'+(-(vb[2]+4000))+'z M'+x+' '+y+'h'+w+'v'+ht+'h'+(-w)+'z"/>';
    s+='<rect class="pxhalo" x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" rx="12"/>';h.insertAdjacentHTML('afterbegin',s)}
  function loupe(e){lOff();if(typeof PH==='function'&&PH())return;if(api.isFS&&api.isFS())return;var wrap=host.querySelector('.picw');if(!wrap)return;
    var r=svg.getBoundingClientRect(),v=svg.viewBox.baseVal,k=r.width/(v&&v.width||vb[2]),b=e.box,bw=b[2]+28,bh=b[3]+28;
    var rich=e.t==='person'||(SP[e.key]&&(SP[e.key].card||SP[e.key].face));if(rich?(b[3]*k>=120&&b[2]*k>=80):Math.max(b[2],b[3])*k>=46)return;var z=Math.min(3.4,Math.min(210/(bw*k),190/(bh*k)));if(z<1.5)return;
    var W=Math.round(bw*k*z),H=Math.round(bh*k*z),left=(b[0]+b[2]/2-(v&&v.x||vb[0]))*k>r.width/2,d=document.createElement('div');
    d.className='pxl';d.style.cssText=(left?'left:8px;':'right:8px;')+((b[1]+b[3]/2-(v&&v.y||vb[1]))*k<H+30?'bottom:8px;':'top:8px;')+'width:'+W+'px;height:'+H+'px';
    d.innerHTML='<svg viewBox="'+(b[0]-14)+' '+(b[1]-14)+' '+bw+' '+bh+'" width="'+W+'" height="'+H+'" aria-hidden="true">'+renderScene(inst)+'</svg>';wrap.appendChild(d)}
  function tags(e){setTimeout(function(){var qp=document.querySelector('#panel .qp');if(!qp||!api.tag)return;var t=qp.textContent||'';tOff();
      inst.els.forEach(function(p){if(p.t==='person'&&p.box&&p.role&&(t.indexOf(p.role)>=0||(e&&e.rel&&e.rel.indexOf(p.role)>=0)))api.tag(p,p.role,'pxt')})},0)}
  api.inside=function(e,p,pad){alt=null;if(in0(e,p,pad))return true;var A=pxAlts(inst,e);for(var i=0;i<A.length;i++)if(in0(A[i],p,pad)){alt=A[i];return true}return false};
  api.mark=function(e,cls){mark0(e,cls);lOff();if(!e){tOff();return}if(cls==='good'){if(alt){add0(alt,'good');alt=null}return}if(!cls||cls==='ring'){spot(e);loupe(e);tags(e)}};
  api.add=function(e,cls){add0(e,cls);if(cls!=='badr'&&cls!=='good'){lOff();tags(e)}};
  api.clear=function(){clear0();lOff();tOff()};
  return api};
(function(){var s=document.createElement('style');s.id='zhv-precise';
  s.textContent='svg.pic .ring{stroke:#ff9500;stroke-width:7}svg.pic .pxhalo{fill:none;stroke:#fff;stroke-width:13;opacity:.9;pointer-events:none}svg.pic .pxdim{fill:rgba(22,30,44,.26);pointer-events:none}'+
    '.picw{position:relative}.pxl{position:absolute;z-index:3;border:3px solid #ff9500;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.3);pointer-events:none;line-height:0}'+
    'svg.pic .tag.pxt rect{fill:#1f4f8a;stroke:#fff;stroke-width:2}svg.pic .tag.pxt text{fill:#fff}';document.head.appendChild(s)})();
