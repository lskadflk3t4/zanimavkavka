/* ===== The word level and the real pictures (December 2026) =====
   The buttons "Wörter in den Bildern: Alle · HSK 1–3 · HSK 4–5 · HSK 6–9" were made for the drawn rooms, which are drawn again with
   other things. Since the places show real pictures, the buttons changed nothing there. Now, with a level chosen:
   - a real picture shows and asks only its words of that level (the other things stay in the picture, without a name);
     words being reviewed on purpose always stay. A picture with fewer than three words of the level shows all its words and says so;
   - "Neues Bild" prefers the pictures of the place with most words of the level;
   - the list counts each place by the words of the level, and places without such words are greyed and moved to the end;
   - the level can be changed inside a real picture too (computer: the select beside "Neues Bild"; phone: the menu of the picture). */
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
/* inside a picture: the level select for real pictures too, and a line when the picture has no words of the level */
var renderSceneViewLv=renderSceneView;
renderSceneView=function(){renderSceneViewLv();var c=CUR,v=$('#v-scenes');if(!c||!c.inst||!v||TODAY)return;var sc=c.inst.scene,np=$('#newpic',v);
  if(np&&!$('#wbandS',v)&&sc.ft&&sc.ft.length){np.insertAdjacentHTML('afterend','<select id="wbandS" class="ghost" title="Welche Wörter das Bild zeigt" aria-label="Wörter im Bild">'+WBANDS.map(function(x,i){return '<option value="'+i+'"'+(i===wBand()?' selected':'')+'>'+x+'</option>'}).join('')+'</select>');
    $('#wbandS',v).addEventListener('change',function(){wSetBand(+this.value)})}
  var old=$('.lvnote',v);if(old)old.remove();var band=wBand();if(!band||!c.inst.ftp)return;var host=$('#panel',v),row=np&&np.parentNode,wide=!document.body.classList.contains('zvs')&&row&&row!==v;if(!host)return;
  (wide?row:host).insertAdjacentHTML(wide?'afterend':'beforebegin','<p class="lvnote">'+(c.inst.lvNone?'Dieses Bild hat kaum Wörter für '+esc(WBANDS[band])+' – es zeigt alle seine Wörter.':'Gezeigt und gefragt: nur '+esc(WBANDS[band])+(c.inst.lvCut?' · '+c.inst.lvCut+' andere Dinge ohne Namen':''))+'</p>')};
if(typeof phSheet==='function'){var phSheetLv=phSheet;
  phSheet=function(){phSheetLv();var c=CUR;if(typeof PHS==='undefined'||!PHS||!c||!c.inst||TODAY||$('.wband',PHS)||!$('#v-scenes .shead'))return;var sc=c.inst.scene;if(!sc.ft||!sc.ft.length)return;var a=$('.phacts',PHS);if(!a)return;
    a.insertAdjacentHTML('beforebegin','<div class="wband"><span>Wörter im Bild</span>'+WBANDS.map(function(x,i){return '<button type="button" data-b="'+i+'" aria-pressed="'+(i===wBand())+'">'+(i?x:'Alle')+'</button>'}).join('')+'</div>')}}
/* the list: count by the level, grey what has nothing of it */
function lvList(){var v=$('#v-scenes');if(!v||(CUR&&CUR.view==='scene'))return;var band=wBand(),wb=$('.wband',v),old=$('.lvsum',v);if(old)old.remove();
  var cards=$$('.scard',v);if(!band){cards.forEach(function(b){b.classList.remove('lvoff')});return}
  var have=0,tot=0,grid=null,off=[];
  cards.forEach(function(b){var ws=(SCENEWORDS[b.dataset.id]||[]).filter(function(w){return wInB(w,band)}),s=0,k=0;ws.forEach(function(h){var st=status(h);if(st!=='new')s++;if(st==='known'||st==='mastered')k++});
    var pc=$('.pc',b),bars=$$('.bar i',b);b.classList.toggle('lvoff',!ws.length);if(ws.length){have++;tot+=ws.length}else off.push(b);
    if(pc)pc.textContent=ws.length?s+' / '+ws.length+' Wörter gesehen · '+k+' gekonnt':'keine Wörter dieser Stufe';
    if(bars[0])bars[0].style.width=(ws.length?Math.round(s/ws.length*100):0)+'%';if(bars[1])bars[1].style.width=(ws.length?Math.round(k/ws.length*100):0)+'%'});
  off.forEach(function(b){if(b.parentNode)b.parentNode.appendChild(b)});
  if(wb)wb.insertAdjacentHTML('afterend','<p class="lvsum">'+esc(WBANDS[band])+': '+have+' von '+cards.length+' Bildern haben Wörter dieser Stufe. Im Bild werden nur sie gezeigt und gefragt.</p>')}
var drawScenesLv=drawScenes;drawScenes=function(){drawScenesLv();try{lvList()}catch(e){}};
var st=document.createElement('style');st.textContent='.lvsum,.lvnote{margin:-4px 0 12px;font-size:.85rem;color:var(--muted);line-height:1.4}.lvnote{margin:0 0 8px}.scard.lvoff{opacity:.45}body.zvs .lvnote{margin:4px 10px;font-size:.8rem}';
document.head.appendChild(st);
})();
