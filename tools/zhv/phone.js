/* ===== 看图 · Dec 2026: phone layout (reference: Galaxy S25, 360 × 780 CSS px) =====
   One screen per picture: a slim bar, the picture, the question and the answers, nothing to scroll for.
   - the picture is as big as the question leaves room for; the camera goes to what is asked or marked;
   - drag, pinch and ⤢ work right in the picture (no separate full screen);
   - a tap takes the thing closest to the finger; where several small things sit together it zooms in first;
   - labels keep a readable size and show up as you zoom in;
   - modes, new picture, game and pinyin / sound switches are in one sheet (button on the right of the bar);
   - the picture list has two columns and groups.
   Wider screens are unchanged: every wrapper below falls through to the original there. */
var PHQ=matchMedia('(max-width:640px),(pointer:coarse) and (max-height:500px)'),PHL=matchMedia('(min-width:560px) and (max-height:500px)');
function PH(){return PHQ.matches}
var PHMODES=[['explore','探索','Erkunden','Antippen und Wörter ansehen'],['quiz','练习','Üben','10 gemischte Aufgaben'],['match','配对','Zuordnen','Wort und Bild verbinden'],['say','说','Sprechen','Markiertes Wort sagen'],['desc','描述','Beschreiben','Sätze zum Bild bauen'],['hear','听','Hören','Hören und antippen']];
var ICZ='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6"/><path class="pl" d="M10.5 7.5v6"/></svg>',
    ICN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4L3.5 9.5M4 13a8 8 0 0 0 14.3 4l2.2-2.5M3.5 4.5v5h5M20.5 19.5v-5h-5"/></svg>',
    ICB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',ICD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
/* ---------- the picture on the phone ---------- */
var PHV=null;   /* the picture now on screen */
function phDist(b,p){var dx=Math.max(b[0]-p.x,0,p.x-b[0]-b[2]),dy=Math.max(b[1]-p.y,0,p.y-b[1]-b[3]);return Math.hypot(dx,dy)}
var PicWide=Pic;
Pic=function(host,inst,opt){if(!PH())return PicWide(host,inst,opt);opt=opt||{};
  var vb=inst.scene.vb||[0,0,1200,760],dragged=false,tapAt=0,api,F=null,anim=0,tm=0,curH=0,
    Q={marks:[],want:null,tap:false,user:false,big:null,rnd:Math.random(),fresh:true,ans:false,at:0},hidden=0,LB=null;
  api=PicWide(host,inst,{onTap:function(e,p,ev){tapAt=Date.now();var r=aimTap(p);if(r.zoom)return;if(opt.onTap)opt.onTap(r.e,p,ev)}});
  var wrap=$('.picw',host),svg=api.svg,lab=$('.lab',svg),fsb=$('.fsb',wrap),spots=api.spots;if(fsb)fsb.remove();
  wrap.classList.add('phs');svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  wrap.insertAdjacentHTML('beforeend','<div class="phmsg" hidden></div>');var msg=$('.phmsg',wrap);
  function mode(){return CUR&&CUR.mode}
  function free(){return mode()==='explore'||mode()==='match'}                 /* you look around yourself: the camera stays where you put it */
  /* the bundle zooms the page (text size): k and the sizes below are px on the glass */
  function zo(){return wrap.offsetWidth?wrap.getBoundingClientRect().width/wrap.offsetWidth:1}
  function k(){return F?wrap.clientWidth*zo()/F[2]:.3}                         /* px per picture unit */
  function ratio(){return Math.max(.2,wrap.clientWidth/Math.max(1,wrap.clientHeight))}
  function clampF(f){var w=f[2],h=f[3];
    return [w>=vb[2]?vb[0]-(w-vb[2])/2:Math.max(vb[0],Math.min(vb[0]+vb[2]-w,f[0])),h>=vb[3]?vb[1]-(h-vb[3])/2:Math.max(vb[1],Math.min(vb[1]+vb[3]-h,f[1])),w,h]}
  function whole(){var r=ratio(),w=Math.max(vb[2],vb[3]*r);return clampF([vb[0],vb[1],w,w/r])}
  function coverW(){return Math.min(vb[2],vb[3]*ratio())}
  function around(cx,cy,w){var h=w/ratio();return clampF([cx-w/2,cy-h/2,w,h])}
  function isWhole(){return !F||(F[2]>=vb[2]-2&&F[3]>=vb[3]-2)}
  function put(f){F=f;svg.setAttribute('viewBox',f.map(function(x){return Math.round(x*10)/10}).join(' '))}
  function settle(){fixLabels();var z=$('#phZoom');if(z){var w=isWhole();z.classList.toggle('out',!w);z.setAttribute('aria-label',w?'Bild vergrößern':'Ganzes Bild zeigen');z.title=z.getAttribute('aria-label')}
    wrap.style.touchAction=F[3]>=vb[3]-2?'pan-y':'none';wrap.classList.toggle('morel',F[0]>vb[0]+3);wrap.classList.toggle('morer',F[0]+F[2]<vb[0]+vb[2]-3)}
  function moveTo(to,quick){cancelAnimationFrame(anim);if(!F||quick||matchMedia('(prefers-reduced-motion:reduce)').matches||Math.abs(F[2]/F[3]-to[2]/to[3])>.02){put(to);settle();return}
    var a=F.slice(),t0=performance.now();(function step(t){var f=Math.max(0,Math.min(1,(t-t0)/260));f=f*(2-f);put(a.map(function(v,i){return v+(to[i]-v)*f}));if(f<1)anim=requestAnimationFrame(step);else settle()})(t0)}
  /* ---- where the camera goes ---- */
  function union(L){var a=1e9,b=1e9,c=-1e9,d=-1e9;L.forEach(function(e){var x=e.box;a=Math.min(a,x[0]);b=Math.min(b,x[1]);c=Math.max(c,x[0]+x[2]);d=Math.max(d,x[1]+x[3])});return [a,b,c-a,d-b]}
  function seen(L){var u=union(L),m=Math.min.apply(null,L.map(function(e){return Math.min(e.box[2],e.box[3])}));
    return !!F&&u[0]>=F[0]-4&&u[1]>=F[1]-4&&u[0]+u[2]<=F[0]+F[2]+4&&u[1]+u[3]<=F[1]+F[3]+4&&(m*k()>=24||F[2]<vb[2]/2.4)}
  function focus(L){var r=ratio(),u=union(L),m=Math.min.apply(null,L.map(function(e){return Math.min(e.box[2],e.box[3])})),w0=coverW();
    var w=Math.max(Math.min(w0,m/46*wrap.clientWidth*zo()),vb[2]/2.1,u[2]*1.3+50,(u[3]*1.3+50)*r);w=Math.min(w,Math.max(w0,Math.min(vb[2],Math.max(u[2]+30,(u[3]+30)*r))));
    return around(u[0]+u[2]/2,u[1]+u[3]/2,w)}
  /* a thing to find: in view, but not always in the middle */
  function hide1(L){var w=coverW(),u=union(L),lo=u[0]+u[2]+16-w,hi=u[0]-16;if(lo>hi+1)return around(u[0]+u[2]/2,u[1]+u[3]/2,Math.max(w,Math.min(vb[2],u[2]+32)));var r=ratio();lo=Math.max(lo,vb[0]);hi=Math.min(hi,vb[0]+vb[2]-w);if(hi<lo)hi=lo;
    return clampF([lo+(hi-lo)*Q.rnd,u[1]+u[3]/2-w/r/2,w,w/r])}
  /* ---- how high the picture is: what the question and the answers leave free ---- */
  function height(){var z=zo(),W=wrap.clientWidth,all=Math.round(W*vb[3]/vb[2]),vh=window.innerHeight/z,top=(wrap.getBoundingClientRect().top+(PHL.matches?0:window.scrollY))/z;
    if(wrap._stuck!=null)top=wrap._stuck;else wrap._stuck=top;
    if(PHL.matches)return Math.max(120,vh-top);
    var panel=$('#panel'),P=panel?panel.offsetHeight:0,fb=panel&&$('#fb',panel),done=panel&&$('.done',panel),left=vh-top-P-6,small=window.innerHeight<470;
    if(small)return Math.max(110,Math.min(all,vh*.42));                       /* keyboard open */
    if(Q.big===false||done)return all;
    if(Q.big===true)return Math.max(all,Math.min(Math.round(vh*.56),Math.round(all*2)));
    if(mode()==='explore')return all;
    if(Q.ans)return Math.round(Math.max(all,Math.min(left,curH||left)));
    var room=fb?left-104:left;                                                 /* keep room for the answer text */
    if(mode()==='match')return all;
    if(Q.tap){var u=Q.want||Q.marks.length?union(Q.want||Q.marks):null,fit=u?W*vb[3]/Math.min(vb[2],u[2]+40):all;   /* two things far apart: lower, so that both are in view */
      return Math.round(Math.max(all,Math.min(room,vh*.62,fit)))}
    if(Q.marks.length)return Math.round(Math.max(all,Math.min(room,vh*.46)));
    return all}
  function layout(){clearTimeout(tm);tm=0;if(!wrap.isConnected||!wrap.clientWidth)return;document.documentElement.style.setProperty('--phvh',Math.floor(window.innerHeight/zo())+'px');
    var panel=$('#panel'),fb=panel&&$('#fb',panel),ht=panel&&$('.hint',panel);if(ht&&ht.textContent.indexOf('⛶')>=0)ht.textContent='Tippe auf etwas im Bild: Du siehst das Wort, einen Satz dazu und ein Beispiel. Zum Vergrößern zwei Finger oder die Lupe oben.';
    Q.ans=!!(fb&&fb.textContent);
    var H=height(),re=H!==curH;if(re)wrap.style.height=H+'px';curH=H;
    var mk=Q.marks.filter(function(e){return e&&e.box}),to;
    if(Q.user&&F){var cx=F[0]+F[2]/2,cy=F[1]+F[3]/2;to=isWhole()&&Q.big!==true?whole():around(cx,cy,Math.min(F[2],coverW()));if(Q.ans&&mk.length&&!seen(mk))to=focus(mk)}
    else if(Q.big===false)to=whole();
    else if(Q.ans&&F&&mk.length){to=around(F[0]+F[2]/2,F[1]+F[3]/2,Math.min(F[2],coverW()));var old=F;F=to;if(!seen(mk))to=focus(mk);F=old}
    else if(Q.ans&&F)to=isWhole()?whole():around(F[0]+F[2]/2,F[1]+F[3]/2,Math.min(F[2],coverW()));
    else if(mode()==='match')to=whole();
    else if(mode()==='explore')to=mk.length&&F&&!Q.chip?around(F[0]+F[2]/2,F[1]+F[3]/2,Math.min(F[2],coverW())):mk.length&&!(F&&seen(mk))?focus(mk):Q.big?around(vb[0]+vb[2]/2,vb[1]+vb[3]/2,coverW()):F&&mk.length?F:whole();
    else if(Q.tap&&Q.want&&Q.want.length)to=hide1(Q.want);
    else if(mk.length)to=focus(mk);
    else if(Q.want&&Q.want.length)to=focus(Q.want);
    else to=whole();
    Q.chip=false;moveTo(to,re||Q.fresh);Q.fresh=false;
    if(Q.ans&&PHL.matches&&fb&&!Q.shown){Q.shown=true;panel.scrollTo({top:Math.max(0,fb.offsetTop-panel.offsetTop-6),behavior:'smooth'})}
    if(Q.ans&&!PHL.matches&&fb){var r=fb.getBoundingClientRect();if(r.bottom>window.innerHeight+2)window.scrollBy({top:Math.min(r.bottom-window.innerHeight+8,Math.max(0,r.top-wrap.getBoundingClientRect().bottom-4)),behavior:'smooth'})}}
  function soon(){if(!tm)tm=setTimeout(layout,0)}
  /* ---- taps ---- */
  function near1(p){var K=k(),c=spots.filter(function(e){return phDist(e.box,p)===0}).sort(function(a,b){return gArea(a)-gArea(b)})[0],
      n=spots.filter(function(e){var d=phDist(e.box,p);return d>0&&d<=20/K}).sort(function(a,b){return phDist(a.box,p)-phDist(b.box,p)})[0];
    if(c&&n&&phDist(n.box,p)<=9/K&&gArea(c)>6*gArea(n))return n;return c||n||null}
  function aimTap(p){var K=k(),tiny=spots.filter(function(e){return phDist(e.box,p)<=11/K&&Math.min(e.box[2],e.box[3])*K<23});
    if((Q.tap||mode()==='match')&&!Q.ans&&tiny.length>1&&F[2]>vb[2]/2.6){Q.user=true;moveTo(around(p.x,p.y,Math.max(vb[2]/3.6,F[2]/2.2)));note('Jetzt genau antippen');return {zoom:true}}
    return {e:near1(p)}}
  function note(t){msg.textContent=t;msg.hidden=false;clearTimeout(note.t);note.t=setTimeout(function(){msg.hidden=true},1700)}
  /* right if the finger is on it or beside it, unless another small thing is closer */
  api.inside=function(e,p,pad){var d=phDist(e.box,p),K=k(),b=e.box;if(d===0)return true;
    if(d>Math.max(pad||8,14/K,(44/K-Math.min(b[2],b[3]))/2))return false;
    return !spots.some(function(s){return s!==e&&s.word!==e.word&&phDist(s.box,p)<d&&gArea(s)<=2.5*gArea(e)})};
  /* ---- the exercises talk to the picture through these ---- */
  var mark0=api.mark,add0=api.add,clear0=api.clear,labels0=api.labels,tag0=api.tag;
  function marked(e){var n=Date.now();if(n-Q.at>40&&!Q.ans)Q.marks=[];Q.at=n;if(Q.marks.indexOf(e)<0)Q.marks.push(e);soon()}
  api.reveal=function(){};api.enter=api.exit=function(){};api.isFS=function(){return false};
  api.mark=function(e,cls){mark0(e,cls);if(!e)return;if(mode()==='explore'&&Date.now()-tapAt>60){Q.chip=true;Q.user=false;window.scrollTo({top:0,behavior:'smooth'})}marked(e)};
  api.add=function(e,cls){add0(e,cls);if(cls==='good')Q.user=false;if(cls!=='badr'&&!free())marked(e)};
  api.clear=function(){clear0();if(free())return;Q={marks:[],want:null,tap:false,user:false,big:null,rnd:Math.random(),fresh:!F,ans:false,at:0};soon()};
  /* called by the exercises before a question: which things it is about (tap = to be found by tapping) */
  api.want=function(it){var t=it.type,L=[];if(t==='hear'){var h=it.t;(h.seq||[]).forEach(function(s){L=L.concat(s)});
      (h.words||[]).forEach(function(w){var e=inst.els.filter(function(x){return x.box&&x.uniq&&(x.word===w||x.role===w)})[0];if(e&&L.indexOf(e)<0)L.push(e)});Q.tap=!h.ops}
    else if(it.e){L=[it.e];Q.tap=t==='find'||t==='listen'||t==='who';if(!Q.tap)L=null}else if(t==='mid')Q.tap=true;
    Q.want=L&&L.length?L:null;soon()};
  /* ---- labels: same size on the glass at every zoom; where there is no room they wait until you zoom in ---- */
  api.tag=function(e,txt,cls,p){tag0(e,txt,cls,p);if(!LB)fixLabels()};
  api.labels=function(on,wpy){LB=1;labels0(on,wpy);LB=null;lab.dataset.all=on?'1':'';fixLabels()};
  function fixLabels(){if(!F)return;var K=k(),f=Math.max(1,13/(21*K)),placed=[];hidden=0;
    $$('.tag',lab).forEach(function(g){var r=$('rect',g),x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),h=+r.getAttribute('height'),cx=x+w/2,by=y+h;
      var W=w*f,H=h*f,nx=cx,ny=by;if(W<F[2]&&cx>F[0]&&cx<F[0]+F[2])nx=Math.max(F[0]+W/2+3/K,Math.min(F[0]+F[2]-W/2-3/K,cx));if(by>F[1]&&by-H<F[1])ny=F[1]+H+2/K;
      g.setAttribute('transform','translate('+nx.toFixed(1)+' '+ny.toFixed(1)+') scale('+f.toFixed(3)+') translate('+(-cx).toFixed(1)+' '+(-by).toFixed(1)+')');
      var bx=[nx-W/2,ny-H,W,H],clash=!g.classList.contains('ok')&&placed.some(function(q){return bx[0]<q[0]+q[2]&&q[0]<bx[0]+bx[2]&&bx[1]<q[1]+q[3]&&q[1]<bx[1]+bx[3]});
      g.style.display=clash?'none':'';if(clash)hidden++;else placed.push(bx)});
    if(hidden&&lab.dataset.all&&isWhole())note('+'+hidden+' Wörter beim Vergrößern')}
  /* ---- fingers: drag, pinch ---- */
  var pts={},start=null,raf=0;
  function ids(){return Object.keys(pts)}
  function begin(){var i=ids(),r=wrap.getBoundingClientRect();cancelAnimationFrame(anim);if(!F)return;
    var a=pts[i[0]],b=pts[i[1]]||a,mx=(a[0]+b[0])/2-r.left,my=(a[1]+b[1])/2-r.top;start={f:F.slice(),mx:mx,my:my,d:i.length>1?Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])):0}}
  wrap.addEventListener('pointerdown',function(e){if(ids().length>1)return;if(!ids().length)dragged=false;pts[e.pointerId]=[e.clientX,e.clientY];begin();if(ids().length>1)dragged=true});
  wrap.addEventListener('pointermove',function(e){if(!pts[e.pointerId]||!start||!F)return;pts[e.pointerId]=[e.clientX,e.clientY];var i=ids(),r=wrap.getBoundingClientRect(),a=pts[i[0]],b=pts[i[1]]||a,mx=(a[0]+b[0])/2-r.left,my=(a[1]+b[1])/2-r.top;
    if(i.length<2&&!dragged){if(Math.hypot(mx-start.mx,my-start.my)<9)return;if(isWhole())return;dragged=true;start.mx=mx;start.my=my;start.f=F.slice();try{wrap.setPointerCapture(e.pointerId)}catch(x){}}
    var f=start.f,W=r.width,H=r.height,w=f[2];if(i.length>1&&start.d){w=f[2]*start.d/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]));w=Math.max(vb[2]/6,Math.min(whole()[2],w))}
    var h=w*H/W,ux=f[0]+start.mx/W*f[2],uy=f[1]+start.my/H*f[3],to=clampF([ux-mx/W*w,uy-my/H*h,w,h]);Q.user=true;
    cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){put(to)})});
  function up(e){if(!pts[e.pointerId])return;delete pts[e.pointerId];if(ids().length)begin();else{start=null;if(dragged){setTimeout(function(){if(F)settle()},30);setTimeout(function(){dragged=false},350)}}}
  ['pointerup','pointercancel'].forEach(function(t){wrap.addEventListener(t,up);});
  wrap.addEventListener('click',function(e){if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true);
  wrap.addEventListener('touchmove',function(e){if(e.touches.length>1||(dragged&&e.cancelable))e.preventDefault()},{passive:false});
  /* a swipe on the picture moves the picture; it must not count as "next question" */
  ['touchstart','touchend'].forEach(function(t){wrap.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
  api.toggle=function(){Q.user=false;var w=isWhole();Q.big=w;if(mode()==='explore'){S.set.phBig=w?1:0;save()}
    var c=Q.marks.filter(function(e){return e.box}),u=c.length?union(c):null;var H=height();wrap.style.height=H+'px';curH=H;
    if(w){var cw=coverW();if(cw>vb[2]*.86)cw=vb[2]*.6;moveTo(u?around(u[0]+u[2]/2,u[1]+u[3]/2,cw):Q.tap&&Q.want&&union(Q.want)[2]+32<=cw?hide1(Q.want):around(vb[0]+vb[2]/2,vb[1]+vb[3]/2,cw),true);Q.user=true}else{moveTo(whole(),true);Q.user=true}};
  api.relayout=function(){wrap._stuck=null;soon()};api.view=function(){return F&&F.slice()};api.scale=k;
  if(CUR&&CUR.mode==='explore'&&S.set.phBig)Q.big=true;
  if(PHV&&PHV.off)PHV.off();PHV=api;phSync();
  var pn=$('#panel'),mo=new MutationObserver(function(){soon()});if(pn)mo.observe(pn,{childList:true,subtree:true});
  function rs(){if(!wrap.isConnected){api.off();return}api.relayout()}addEventListener('resize',rs);api.off=function(){mo.disconnect();removeEventListener('resize',rs)};
  put(whole());soon();return api};
/* ---------- the slim bar above the picture ---------- */
function phIc(id,ic,lb,cls){return '<button type="button" class="phi '+(cls||'')+'" id="'+id+'" aria-label="'+lb+'" title="'+lb+'">'+ic+'</button>'}
function phBar(){if(!PH()||!CUR||CUR.view!=='scene')return;var v=$('#v-scenes'),sh=$('.shead',v),td=$('.todaybar',v);
  if(sh&&!$('.phb',v)){var sc=CUR.inst.scene,m=PHMODES.filter(function(x){return x[0]===CUR.mode})[0]||PHMODES[0];
    sh.insertAdjacentHTML('beforebegin','<div class="phb">'+phIc('phBack',ICB,'Zurück zu den Bildern')+'<div class="pht"><b class="hz">'+esc(sc.place)+'</b><small>'+(S.set.py&&WORDS[sc.place]&&W(sc.place).p?toneHTML(W(sc.place).p)+' · ':'')+esc(sc.en)+'</small></div>'+phIc('phZoom',ICZ,'Bild vergrößern')+phIc('phNew',ICN,'Neues Bild')+
      '<button type="button" class="phm" id="phMode" aria-haspopup="dialog"><span class="hz">'+m[1]+'</span> '+m[2]+ICD+'</button></div>');
    $('#phBack').onclick=function(){$('#back').click()};$('#phNew').onclick=function(){$('#newpic').click()};$('#phMode').onclick=phSheet}
  else if(td&&!$('.phi',td)&&!td.closest('#panel')){td.classList.add('phd');$('#tstop',td).insertAdjacentHTML('beforebegin',($('#picHost',v)?phIc('phZoom',ICZ,'Bild vergrößern'):'')+phIc('phMore','⋯','Einstellungen'));$('#phMore').onclick=phSheet}
  var z=$('#phZoom');if(z)z.onclick=function(){if(PHV)PHV.toggle()}}
function phShell(){try{for(var w=window;;w=w.parent){if(w.__dpShell)return w;if(w===w.parent)break}}catch(e){}return null}
/* ---------- the sheet: modes, new picture, game, switches ---------- */
var PHS=null;
function phSheetClose(){if(PHS){PHS.remove();PHS=null}}
function phSheet(){phSheetClose();var c=CUR,modes=!!$('#v-scenes .shead'),sh=phShell(),fab=null;try{fab=sh&&sh.document.querySelector('.zg-fab')}catch(e){}
  function sw(id,on,t){return '<button type="button" class="phsw" data-sw="'+id+'" aria-pressed="'+on+'"><span>'+t+'</span><i></i></button>'}
  PHS=document.createElement('div');PHS.className='sheetb phsheet';
  PHS.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="'+(modes?'Modus wählen':'Einstellungen')+'"><div class="phg" aria-hidden="true"></div>'+
    (modes?'<div class="phmodes">'+PHMODES.map(function(m){return '<button type="button" data-m="'+m[0]+'" aria-pressed="'+(m[0]===c.mode)+'"><b><span class="hz">'+m[1]+'</span> '+m[2]+'</b><small>'+m[3]+'</small></button>'}).join('')+'</div>':'')+
    (modes&&!c.inst.scene.static||modes&&c.inst.scene.inside?'<div class="wband"><span>Wörter im Bild</span>'+WBANDS.map(function(x,i){return '<button type="button" data-b="'+i+'" aria-pressed="'+(i===wBand())+'">'+(i?x:'Alle')+'</button>'}).join('')+'</div>':'')+
    '<div class="phacts">'+(modes&&$('#gone')?'<button type="button" class="ghost" data-a="game">'+$('#gone').textContent+'</button>':'')+(fab?'<button type="button" class="ghost" data-a="gram">💡 Grammatik</button>':'')+'</div>'+
    (modes&&$('#gone')?sw('gt',gTimed(),'⏱ Spiel auf Zeit (59 Sekunden)'):'')+sw('py',!!S.set.py,'拼音 Pinyin zeigen')+sw('tc',!!S.set.tc,'声调 Pinyin nach Ton färben')+sw('speak',!!S.set.speak,'🔊 Automatisch vorlesen')+'</div>';
  document.body.appendChild(PHS);
  PHS.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===PHS)return phSheetClose();if(!b)return;
    if(b.dataset.m){phSheetClose();if(c.mode!==b.dataset.m){c.mode=b.dataset.m;renderSceneView();window.scrollTo(0,0)}return}
    if(b.dataset.b){phSheetClose();wSetBand(+b.dataset.b);return}
    if(b.dataset.a==='game'){phSheetClose();$('#gone').click();return}
    if(b.dataset.a==='gram'){phSheetClose();if(fab)fab.click();return}
    if(b.dataset.sw){$({py:'#setPy',tc:'#setTc',speak:'#setSp',gt:'#gtog'}[b.dataset.sw]).click();b.setAttribute('aria-pressed',String(!!S.set[b.dataset.sw]));if(b.dataset.sw==='gt')$('[data-a=game]',PHS).textContent=$('#gone').textContent}});
  addEventListener('keydown',function esc1(e){if(!PHS){removeEventListener('keydown',esc1,true);return}if(e.key==='Escape'){e.stopPropagation();phSheetClose()}},true)}
/* ---------- one screen: what is hidden around it, and Back (Android) returns to the picture list ---------- */
var PHO=false,phListY=0,phRet=false;
function phPost(on){try{var w=phShell();if(w)w.postMessage({dp:'overlay',fid:window.__dpFID||'zhv',on:on},'*')}catch(e){}}
function phLeave(){PHO=false;window.__dpOvClose=null;if(PHS){phSheetClose();setTimeout(phSync,60);return}phPost(false);TODAY=null;CUR=null;go('scenes')}
function phSync(){var on=PH()&&S.tab==='scenes'&&!!CUR&&CUR.view==='scene';document.body.classList.toggle('zvs',on);window.__dpDockNext=on;
  if(on){phBar();if(!PHO&&!GAME){PHO=true;window.__dpOvClose=phLeave;phPost(true)}}
  else{phSheetClose();if(PHO){PHO=false;if(window.__dpOvClose===phLeave)window.__dpOvClose=null;phPost(false)}}}
/* the rounds without a picture (sentences in ▶ Heute) write the page themselves: give their bar the same form */
new MutationObserver(function(){if(document.body.classList.contains('zvs'))phBar()}).observe($('#v-scenes'),{childList:true});
var goW=go;go=function(tab){goW(tab);phSync()};
var renderSceneViewW=renderSceneView;renderSceneView=function(){renderSceneViewW();phSync();if(PHV&&PH())PHV.relayout()};
var openSceneW=openScene;openScene=function(a,b,c,d){if(!(CUR&&CUR.view==='scene'))phListY=window.scrollY;phRet=true;openSceneW(a,b,c,d)};
var startGameW=startGame;startGame=function(id){PHO=false;startGameW(id);if(!PH())return;var iv=setInterval(function(){if(!GAME){clearInterval(iv);setTimeout(phSync,350)}},200)};
PHQ.addEventListener&&PHQ.addEventListener('change',function(){if(PH()&&CUR&&CUR.view==='scene'&&$('#v-scenes .shead')&&!TODAY)renderSceneView();phSync()});
/* ---------- the picture list: groups, two columns ---------- */
var PHG=[['place','Orte'],['theme','Themen'],['a','HSK 1–3'],['b','HSK 4–5'],['c','HSK 6–9'],['pair','Verwechselbar'],['in','Innen']];
function phGroup(id){if(/^in_/.test(id))return 'in';if(/^w_/.test(id))return id.slice(-1);if(/^(look_|sound|familytree)/.test(id))return 'pair';return id==='weather'||(GROOMS.indexOf(id)>=0&&id!=='body')?'place':'theme'}
var drawScenesW=drawScenes;drawScenes=function(){if(!PH()||(CUR&&CUR.view==='scene')){drawScenesW();return}
  var all=SCENES,g=S.set.phGrp||'place';SCENES=all.filter(function(s){return phGroup(s.id)===g});try{drawScenesW()}finally{SCENES=all}
  var v=$('#v-scenes'),grid=$('.grid',v),lead=$('.lead',v);if(!grid)return;if(lead)lead.innerHTML='<b>▶ Heute</b> mischt Wiederholungen, neue Wörter (bis '+lvlName(maxL())+') und Fehler. Oder wähle ein Bild:';
  grid.insertAdjacentHTML('beforebegin','<div class="phgr" role="group" aria-label="Bilder nach Gruppe">'+PHG.map(function(x){return '<button type="button" data-g="'+x[0]+'" aria-pressed="'+(x[0]===g)+'">'+x[1]+'</button>'}).join('')+'</div>');
  $$('.phgr button',v).forEach(function(b){b.onclick=function(){var r=$('.phgr',v),x=r.scrollLeft,y=window.scrollY,top=r.offsetTop;S.set.phGrp=b.dataset.g;save();drawScenes();$('.phgr',v).scrollLeft=x;window.scrollTo(0,Math.min(y,top))}});
  if(phRet){phRet=false;var y=phListY;window.scrollTo(0,y);setTimeout(function(){if(!CUR)window.scrollTo(0,y)},30)}phSync()};
(function(){var s=document.createElement('style');s.id='zhv-phone';s.textContent=/*@@CSS@@*/'';document.head.appendChild(s)})();
