/* ===== The word level and the real pictures (December 2026) =====
   The buttons "Wörter in den Bildern: Alle · HSK 1–3 · HSK 4–5 · HSK 6–9" were made for the drawn rooms, which are drawn again with
   other things. Since the places show real pictures, the buttons changed nothing there. Now, with a level chosen:
   - a real picture shows and asks only its words of that level (the other things stay in the picture, without a name);
     words being reviewed on purpose always stay. A picture with fewer than three words of the level shows all its words and says so;
   - "Neues Bild" prefers the pictures of the place with most words of the level;
   - the list counts each place by the words of the level, and places without such words are greyed and moved to the end;
   - the level can be changed inside a real picture too (computer: the select beside "Neues Bild"; phone: the menu of the picture).
   Every word, sooner or later (25 December 2026):
   - which picture comes next: "Neues Bild" goes through all pictures of the place once before any comes again, and this round is kept
     (S.ftr) when the app is closed. Before, every start began again with the same few pictures. The picture with most words you have
     not met yet comes first; with a level chosen, pictures without a word of that level are left out;
   - lvStep1: step 1 of a real picture asks every word it names – also the person (妈妈, 厨师; not one whose name the picture does not show, e.anon – see
     ftAnon in photo1.js), a thing that is there twice (any of them is right) and the colours (找一个红色的东西);
   - the list counts for each place the words its pictures really ask, and the picture says how far you are.
   The same for the drawn pages (topic pages, word cards, look-inside): their round is kept too, and step 1 asks people, colours,
   doubles, the weather and things that could not be tapped fairly (marked: choose the name). */
/* every word of a picture that step 1 can ask: things (tap; a thing that is there twice: any of them; a thing that is also drawn inside
   another one: it is marked and you choose its name), the action of a person and the person, the colours, the weather of the 天气 page,
   the place a real picture shows.
   all = also colours you know already (for counting) */
function lvStep1(inst,all){var out=[],seen={},ACT=typeof DEACT==='undefined'?'who':'doing',grp={},roles={};
  function put(k,it){if(!k||seen[k]||!WORDS[k])return;seen[k]=1;it.k=k;out.push(it)}
  if(inst.v&&typeof WX!=='undefined'&&WX.indexOf(inst.v)>=0)put(inst.v,{type:'wx'});
  inst.els.forEach(function(e){if(e.t==='sp'&&!e.nohs&&e.word&&e.box)(grp[e.word]=grp[e.word]||[]).push(e);if(e.t==='person'&&e.role)roles[e.role]=(roles[e.role]||0)+1});
  inst.els.forEach(function(e){
    if(e.t==='sp'){if(e.nohs||!e.word||!WORDS[e.word]||(SP[e.key]&&SP[e.key].zone))return;
      if(e.uniq)put(e.word,{type:'find',e:e});
      else if(!e.box||(SP[e.key]&&SP[e.key].face))return;
      else if(grp[e.word].some(function(x){return x.amb})){if(!(typeof isSent==='function'&&isSent(e.word)))put(e.word,{type:'name',e:e})}
      else if(grp[e.word].length>1){var o=Object.create(e);o._any=grp[e.word];put(e.word,{type:'find',e:o})}}
    else if(e.t==='person'){
      if(e.uniq&&e.actW&&WORDS[e.actW]&&(ACT==='who'||DEACT[e.actW]))put(e.actW,{type:ACT,e:e});
      if(e.box&&e.role&&roles[e.role]===1&&e.word===e.role&&!e.anon)put(e.role,{type:'find',e:e})}});
  if(typeof ftWrap==='function'&&inst.scene.id!=='faces'&&(typeof ftOn!=='function'||ftOn('tapcol'))){var by={},nb=0,band=typeof wBand==='function'?wBand():0;
    inst.els.forEach(function(e){if(e.t!=='sp'||!e.box)return;nb++;if(e.cw&&WORDS[e.cw]&&!(e.n>1)&&!(SP[e.key]&&SP[e.key].face))(by[e.cw]=by[e.cw]||[]).push(e)});
    Object.keys(by).forEach(function(col){var st=status(col);if(nb-by[col].length<2||(band&&!inst.lvNone&&!wInB(col,band)&&!S.miss[col]))return;
      if(!all&&(st==='known'||st==='mastered')&&!isDue(col)&&!S.miss[col])return;
      put(col,{type:'obj',e:ftWrap({t:'scene',word:col,box:[0,0,1200,800],_v:col,_hits:by[col]},'tapcol')})})}
  /* where is this? (厨房, 公园 …) – until you know the word */
  if(inst.ftp&&typeof ftXPick==='function'&&(typeof ftOn!=='function'||ftOn('whereis'))){var we=ftXPick('whereis',inst,{},function(){return true}),lw=we&&we.word,b2=typeof wBand==='function'?wBand():0;
    if(lw&&WORDS[lw]&&(!b2||inst.lvNone||wInB(lw,b2)||S.miss[lw])){var s2=status(lw);if(all||!((s2==='known'||s2==='mastered')&&!isDue(lw)&&!S.miss[lw]))put(lw,{type:'obj',e:ftWrap(we,'whereis')})}}
  return out}
function lvKey(it){return it.k||(it.type==='who'||it.type==='doing'?it.e.actW:it.e.word)}
(function(){
if(typeof generate!=='function'||generate._lv||typeof wInB!=='function')return;
function lvWords(e){return [e.word,e.t==='person'?e.actW:null].filter(function(w){return w&&WORDS[w]})}
function lvCut(inst,band,foc){if(!inst||!inst.ftp||!band||inst._lv)return inst;inst._lv=1;var out=[],keep=0;
  inst.els.forEach(function(e){if(e.nohs||!(e.t==='sp'||e.t==='person'))return;var ws=lvWords(e);if(!ws.length)return;
    if(ws.some(function(w){return wInB(w,band)||foc[w]}))keep++;else out.push(e)});
  if(keep<3){inst.lvNone=1;return inst}
  out.forEach(function(e){e.nohs=1;e.offband=1});inst.lvCut=out.length;
  var c={};inst.els.forEach(function(e){if(e.t==='sp'&&e.word&&!e.nohs)c[e.word]=(c[e.word]||0)+1});
  inst.els.forEach(function(e){if(e.t==='sp'&&!e.nohs&&e.word&&c[e.word]===1&&!e.amb&&!e.uniq)e.uniq=true});return inst}
var generateLv=generate;
generate=function(scene,seed,focus){var band=wBand(),foc={};(focus||[]).forEach(function(w){foc[w]=1});
  if(!band||!scene.ft||!scene.ft.length||(typeof TODAY!=='undefined'&&TODAY))return generateLv(scene,seed,focus);
  var f2=focus&&focus.length?focus:(SCENEWORDS[scene.id]||[]).filter(function(w){return wInB(w,band)});
  return lvCut(generateLv(scene,seed,f2),band,foc)};
generate._lv=1;
/* every picture a page can show at a level: f = real picture of a place, z = fixed drawing, x = big picture of a page that also has
   drawings (身体, 房子, 天气, 冰箱 …); the words each one asks (of the level), and all of them for the page */
var lvNC={};
function lvBand(band,fn){var sv=S.set.band;S.set.band=band;try{return fn()}finally{S.set.band=sv}}
function lvVers(sc,band){var k=sc.id+'|v|'+band;if(!lvNC[k]){var o=[];
    if(sc.ft&&sc.ft.length)sc.ft.forEach(function(x,i){o.push('f'+i)});
    else{var L=lvBand(band,function(){return typeof fzList==='function'&&FZON?fzList(sc):null});if(L)L.forEach(function(x,i){o.push('z'+i)});
      if(sc.ftx&&!(band&&(sc.inside||sc.id==='weather')))sc.ftx.forEach(function(x,i){o.push('x'+i)})}lvNC[k]=o}return lvNC[k]}
function lvNames(sc,v,band){if(typeof v==='number')v='f'+v;var k=sc.id+'|'+v+'|'+band;if(!lvNC[k])lvNC[k]=lvBand(band,function(){var i=+v.slice(1),inst;
    try{if(v.charAt(0)==='f'){inst=ftMake(sc,i,1);if(typeof pxFix==='function')pxFix(inst);if(typeof vAmb==='function')vAmb(inst);lvCut(inst,band,{})}
      else if(v.charAt(0)==='x'){inst=ftMake(ftxScene(sc),i,1);if(typeof pxFix==='function')pxFix(inst)}
      else inst=fzMake(sc,fzList(sc)[i])}catch(e){return []}
    return lvStep1(inst,1).map(lvKey).filter(function(w){return !band||wInB(w,band)})});return lvNC[k]}
function lvReach(sc,band){var k=sc.id+'||'+band;if(!lvNC[k]){var o={};lvVers(sc,band).forEach(function(v){lvNames(sc,v,band).forEach(function(w){o[w]=1})});lvNC[k]=Object.keys(o)}return lvNC[k]}
/* the pictures of one kind that take their turn: with a level chosen only those with a word of the level (all, if none has one) */
function lvElig(sc,band,kind){kind=kind||'f';var all=[],el=[];lvVers(sc,band).forEach(function(v){if(v.charAt(0)!==kind)return;var i=+v.slice(1);all.push(i);if(!band||lvNames(sc,v,band).length)el.push(i)});return el.length?el:all}
/* which picture comes next when you open a page or press "Neues Bild" (not in ▶ Heute, the cards or the game: they look for their own
   words): one whole round before any picture comes again, kept in S.ftr; most words not met yet first, then most review words */
var LVB=0;
function lvTurn(sc,kind,key,n,seed,focus,old){var R=S.ftr&&S.ftr[key];
  if(n>1&&R&&R.s===seed&&R.i<n)return R.i;
  if(!LVB||n<2)return old();
  S.ftr=S.ftr||{};R=S.ftr[key]=S.ftr[key]||{r:[]};var band=wBand(),el=lvElig(sc,band,kind).filter(function(j){return j<n}),foc={},best=[],bv=-1,free,i;(focus||[]).forEach(function(w){foc[w]=1});
  if(!el.length)return old();
  R.r=(R.r||[]).filter(function(j){return el.indexOf(j)>=0});free=el.filter(function(j){return R.r.indexOf(j)<0});
  if(!free.length){R.r=[];free=el.filter(function(j){return j!==R.i});if(!free.length)free=el.slice()}
  free.forEach(function(j){var nw=0,du=0;lvNames(sc,kind+j,band).forEach(function(w){if(status(w)==='new')nw++;else if(foc[w])du++});var v=nw*100+du;if(v>bv){bv=v;best=[j]}else if(v===bv)best.push(j)});
  i=best[(seed>>>0)%best.length];R.r.push(i);R.i=i;R.s=seed;save();return i}
var ftPickLv=ftPick;
ftPick=function(scene,seed,focus){return lvTurn(scene,'f',scene.id,scene.ft.length,seed,focus,function(){return ftPickLv(scene,seed,focus)})};
function lvZKey(sc){var F=typeof FZ!=='undefined'&&FZ[sc.id],b=wBand();return 'z:'+sc.id+'|'+(F&&F[b]&&F[b].length?b:0)}
if(typeof fzPick==='function'){var fzPickLv=fzPick;
  fzPick=function(scene,seed,focus){var L=fzList(scene);if(!L)return -1;if(LVZ&&LVZ.id===scene.id&&LVZ.s===seed&&LVZ.i<L.length){var z=LVZ.i;LVZ=null;return z}return lvTurn(scene,'z',lvZKey(scene),L.length,seed,focus,function(){return fzPickLv(scene,seed,focus)})}}
/* pages with drawings and big pictures (身体, 房子, 天气, 冰箱 …): before, the drawing came once between all the pictures, so a round
   through all drawings took very long. Now drawings and pictures are one round: most words not met yet first. On 身体 and the
   look-inside pages a drawing takes part only if it asks a word no big picture asks. */
function lvMix(sc,band){var k=sc.id+'|m|'+band;if(!lvNC[k]){var V=lvVers(sc,band),P={},only=/^(body$|in_)/.test(sc.id),o=[];
    V.forEach(function(v){if(v.charAt(0)==='x')lvNames(sc,v,0).forEach(function(w){P[w]=1})});
    V.forEach(function(v){var ws=lvNames(sc,v,band);if(band&&!ws.length)return;if(v.charAt(0)==='z'&&only&&!lvNames(sc,v,0).some(function(w){return !P[w]}))return;o.push(v)});
    lvNC[k]=o.length?o:V.slice()}return lvNC[k]}
var LVZ=null;
if(typeof ftxTurn==='function'){var ftxTurnLv=ftxTurn;
  ftxTurn=function(sc,seed,focus){var band=wBand();if(!LVB||!sc.ftx||(band&&(sc.inside||sc.id==='weather')))return ftxTurnLv(sc,seed,focus);
    var key='m:'+sc.id,el=lvMix(sc,band),R=S.ftr&&S.ftr[key],v,foc={},best=[],bv=-1,free;
    if(R&&R.s===seed&&R.v&&lvVers(sc,band).indexOf(R.v)>=0)v=R.v;
    else{if(el.length<2)return ftxTurnLv(sc,seed,focus);S.ftr=S.ftr||{};R=S.ftr[key]=S.ftr[key]||{r:[]};(focus||[]).forEach(function(w){foc[w]=1});
      R.r=(R.r||[]).filter(function(x){return el.indexOf(x)>=0});free=el.filter(function(x){return R.r.indexOf(x)<0});
      if(!free.length){R.r=[];free=el.filter(function(x){return x!==R.v});if(!free.length)free=el.slice()}
      free.forEach(function(x){var nw=0,du=0;lvNames(sc,x,band).forEach(function(w){if(status(w)==='new')nw++;else if(foc[w])du++});var val=nw*100+du;if(val>bv){bv=val;best=[x]}else if(val===bv)best.push(x)});
      v=best[(seed>>>0)%best.length];R.r.push(v);R.v=v;R.s=seed;save()}
    if(v.charAt(0)==='x')return +v.slice(1)+1;
    LVZ={id:sc.id,s:seed,i:+v.slice(1)};return 0}}
/* 身体 and the look-inside pages: the drawings stay away only when the big pictures ask every word the drawings ask (before: 85 % of
   the words were enough, and the rest never came) */
if(typeof ftxFull==='function'){var lvFullC={};ftxFull=function(sc){if(lvFullC[sc.id]==null){var P={},n=0;lvVers(sc,0).forEach(function(v){if(v.charAt(0)==='x')lvNames(sc,v,0).forEach(function(w){P[w]=1})});
    lvVers(sc,0).forEach(function(v){if(v.charAt(0)==='z')lvNames(sc,v,0).forEach(function(w){if(!P[w]){P[w]=1;n++}})});lvFullC[sc.id]=/^(body$|in_)/.test(sc.id)&&!n}return lvFullC[sc.id]}}
var openSceneLv=openScene;openScene=function(id,mode,targets,seed){var was=LVB;LVB=targets?0:1;try{return openSceneLv.apply(this,arguments)}finally{LVB=was}};
/* "Tap something red": only things whose colour is noted in photos.txt can be judged. A tap on anything else (a plant, the wall) is
   not marked wrong any more – it asks for another tap; a person wearing the colour counts as right */
if(typeof ftXQ==='function'&&!ftXQ._lv){var ftXQLv=ftXQ;ftXQ=function(t,e,c,panel,pic,U){var q=ftXQLv.apply(this,arguments);
  if(t!=='tapcol'||!q||!q.tap||!e._hits)return q;var tap0=q.tap,hits=e._hits,col=e._v;
  q.tap=function(x,pt){if(panel.dataset.lock)return;function on(z){return z.box&&pic.inside(z,pt)}
    /* someone wearing that colour is right too */
    if(!hits.some(on)&&hits[0]&&c.inst.els.some(function(z){return z.t==='person'&&z.lk&&ftCol(z.lk.top)===col&&on(z)})){var hb=hits[0].box;return tap0.call(this,x,{x:hb[0]+hb[2]/2,y:hb[1]+hb[3]/2})}
    if(!hits.some(on)&&!c.inst.els.some(function(z){var k=z.t==='sp'?z.cw:(z.t==='person'&&z.lk?ftCol(z.lk.top):null);return k&&k!==col&&on(z)})){
      var f=$('#fb',panel);if(f){f.className='fb';f.textContent='Für diese Stelle ist keine Farbe vermerkt – tippe etwas anderes an.'}return}
    return tap0.apply(this,arguments)};return q};ftXQ._lv=1}
/* inside a picture: the level select for real pictures too, and a line when the picture has no words of the level */
var renderSceneViewLv=renderSceneView;
renderSceneView=function(){renderSceneViewLv();var c=CUR,v=$('#v-scenes');if(!c||!c.inst||!v||TODAY)return;var sc=c.inst.scene,np=$('#newpic',v);
  if(np&&!$('#wbandS',v)&&sc.ft&&sc.ft.length){np.insertAdjacentHTML('afterend','<select id="wbandS" class="ghost" title="Welche Wörter das Bild zeigt" aria-label="Wörter im Bild">'+WBANDS.map(function(x,i){return '<option value="'+i+'"'+(i===wBand()?' selected':'')+'>'+x+'</option>'}).join('')+'</select>');
    $('#wbandS',v).addEventListener('change',function(){wSetBand(+this.value)})}
  var old=$('.lvnote',v);if(old)old.remove();var band=wBand();if(c.targets)return;sc=sceneById(sc.id)||sc;var host=$('#panel',v),row=np&&np.parentNode,wide=!document.body.classList.contains('zvs')&&row&&row!==v;if(!host)return;
  var ft=sc.ft&&sc.ft.length,mix=sc.ftx&&!(band&&(sc.inside||sc.id==='weather')),R=S.ftr&&S.ftr[ft?sc.id:mix?'m:'+sc.id:lvZKey(sc)],el=mix?lvMix(sc,band):lvElig(sc,band,ft?'f':'z'),ws=lvReach(sc,band);if(!ws.length)return;
  var sn=ws.filter(function(w){return status(w)!=='new'}).length,pos=R&&R.r?R.r.filter(function(j){return el.indexOf(j)>=0}).length:0;
  var ph=document.body.classList.contains('zvs'),t=(band&&c.inst.ftp&&ft&&(c.inst.lvNone||!ph)?(c.inst.lvNone?'Dieses Bild hat kaum Wörter für '+esc(WBANDS[band])+' – es zeigt alle seine Wörter.':'Gezeigt und gefragt: nur '+esc(WBANDS[band])+(c.inst.lvCut?' · '+c.inst.lvCut+' andere Dinge ohne Namen':''))+' · ':'')+
    (pos&&el.length>1?'Bild '+Math.min(pos,el.length)+' / '+el.length+' · ':'')+esc(sc.place)+': '+sn+' / '+ws.length+' Wörter gesehen';
  (wide?row:host).insertAdjacentHTML(wide?'afterend':'beforebegin','<p class="lvnote">'+t+'</p>')};
if(typeof phSheet==='function'){var phSheetLv=phSheet;
  phSheet=function(){phSheetLv();var c=CUR;if(typeof PHS==='undefined'||!PHS||!c||!c.inst||TODAY||$('.wband',PHS)||!$('#v-scenes .shead'))return;var sc=c.inst.scene;if(!sc.ft||!sc.ft.length)return;var a=$('.phacts',PHS);if(!a)return;
    a.insertAdjacentHTML('beforebegin','<div class="wband"><span>Wörter im Bild</span>'+WBANDS.map(function(x,i){return '<button type="button" data-b="'+i+'" aria-pressed="'+(i===wBand())+'">'+(i?x:'Alle')+'</button>'}).join('')+'</div>')}}
/* the list: count by the level, grey what has nothing of it */
/* working out what every page asks takes a moment on a phone: the list is drawn first, the counts follow in small steps */
var lvWarm={},lvWarming=null;
function lvWarmUp(band){if(lvWarming!=null)return;lvWarming=band;var Q=SCENES.slice(),step=function(){var t=Date.now();while(Q.length&&Date.now()-t<14){try{lvReach(Q.shift(),band)}catch(e){}}
    if(Q.length){setTimeout(step,0);return}lvWarm[band]=1;lvWarming=null;try{lvList()}catch(e){}};setTimeout(step,0)}
function lvList(){var v=$('#v-scenes');if(!v||(CUR&&CUR.view==='scene'))return;var band=wBand(),wb=$('.wband',v),old=$('.lvsum',v);if(old)old.remove();
  if(!lvWarm[band]){$$('.scard .pc',v).forEach(function(x){x.textContent='…'});lvWarmUp(band);return}
  var cards=$$('.scard',v),have=0,off=[];
  cards.forEach(function(b){var sc=sceneById(b.dataset.id);if(!sc)return;
    var ws=lvReach(sc,band),s=0,k=0;ws.forEach(function(h){var st=status(h);if(st!=='new')s++;if(st==='known'||st==='mastered')k++});
    var pc=$('.pc',b),bars=$$('.bar i',b);b.classList.toggle('lvoff',!!band&&!ws.length);if(ws.length)have++;else if(band)off.push(b);
    if(pc)pc.textContent=ws.length?s+' / '+ws.length+' Wörter gesehen · '+k+' gekonnt':'keine Wörter dieser Stufe';
    if(bars[0])bars[0].style.width=(ws.length?Math.round(s/ws.length*100):0)+'%';if(bars[1])bars[1].style.width=(ws.length?Math.round(k/ws.length*100):0)+'%'});
  off.forEach(function(b){if(b.parentNode)b.parentNode.appendChild(b)});
  if(band&&wb)wb.insertAdjacentHTML('afterend','<p class="lvsum">'+esc(WBANDS[band])+': '+have+' von '+cards.length+' Bildern haben Wörter dieser Stufe. Im Bild werden nur sie gezeigt und gefragt.</p>')}
var drawScenesLv=drawScenes;drawScenes=function(){drawScenesLv();try{lvList()}catch(e){}};
var st=document.createElement('style');st.textContent='.lvsum,.lvnote{margin:-4px 0 12px;font-size:.85rem;color:var(--muted);line-height:1.4}.lvnote{margin:0 0 8px}.scard.lvoff{opacity:.45}body.zvs .lvnote{margin:4px 10px;font-size:.8rem}';
document.head.appendChild(st);
})();
