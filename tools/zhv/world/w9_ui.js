/* ===== 看图 · richer pictures, part 2: questions about moods, looking inside, the level switch ===== */
TYPES.mood='Wie geht es der Person?';DPTY.mood='Gefühle';
function wMoodS(e){return e.role+'很'+e.mood+'。'}
function wMoodQ(item,x){var e=item.e,m=e.mood,seen={},os=[];seen[WMOOD[m][1]]=1;
  shuffle(Object.keys(WMOOD).filter(function(w){return WORDS[w]})).forEach(function(w){var g=WMOOD[w][1];if(os.length<3&&!seen[g]){seen[g]=1;os.push(w)}});os=shuffle(os.concat([m]));
  return {render:function(){x.panel.innerHTML=x.head('mood',wordChip(e.role,'tgt')+'怎么了？','Wie geht es der markierten Person? Schau auf das Gesicht und das Zeichen daneben.')+x.opts(os)+'<div id="fb" class="fb"></div>';x.pic.mark(e);if(S.set.speak)say(e.role+'怎么了？');
    x.bindOpts(m,function(ok){x.rec(m,ok,1,'mood');var s=wMoodS(e);say(s);x.fb(ok,x.hz(s)+' — '+esc(mean(m)))})}}}
var statementsW=statements;statements=function(inst){var T=statementsW(inst);
  inst.els.forEach(function(e){if(e.t!=='person'||!e.mood||!e.uniq)return;var g=WMOOD[e.mood][1],o=pick(Object.keys(WMOOD).filter(function(w){return WORDS[w]&&WMOOD[w][1]!==g}),Math.random);
    T.push({s:wMoodS(e),ok:1,e:e,h:e.mood,mark:1});T.push({s:e.role+'很'+o+'。',ok:0,e:e,h:e.mood,mark:1,fix:wMoodS(e)})});return T};
var buildItemsW=buildItems;buildItems=function(inst){var out=buildItemsW(inst);
  inst.els.forEach(function(e){if(e.t==='person'&&e.mood&&e.uniq&&WORDS[e.role])out.push({h:e.mood,tiles:[e.role,'很',e.mood],e:e,de:gl1([e.role,e.mood])+' · 很 + Adjektiv',src:'mood',extra:['是','在']})});return out};
var wordCardW=wordCard;wordCard=function(h,e,inst){var s=wordCardW(h,e,inst);
  if(e&&e.t==='person'&&e.mood)s+='<p class="sub"><button class="spk" data-say="'+esc(wMoodS(e))+'" aria-label="Anhören">🔊</button> <span class="hz">'+esc(wMoodS(e))+'</span><br>'+wordChip(e.mood)+' — '+esc(mean(e.mood))+'</p>';
  var ins=e&&e.t==='sp'&&WINSIDE[e.key];if(ins&&inst&&inst.scene.id!==ins)s+='<div class="row"><button class="pri wins" data-inside="'+ins+'">🔍 <span class="hz">'+esc(h)+'里有什么？</span> Hineinschauen</button></div>';return s};
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-inside]');if(!b||!CUR||!CUR.inst)return;var from=CUR.inst.scene.id;openScene(b.dataset.inside,'explore');CUR.from=from;renderSceneView()});
var renderSceneViewX=renderSceneView;renderSceneView=function(){renderSceneViewX();var c=CUR;if(!c||!c.inst)return;var sc=c.inst.scene,v=$('#v-scenes'),b=$('#back',v);
  if(sc.inside&&b){var par=sceneById(c.from||sc.parent),n=b.cloneNode(true);b.replaceWith(n);n.textContent='← '+par.place;n.title='Zurück: '+par.en;n.addEventListener('click',function(){openScene(par.id,'explore')})}
  var np=$('#newpic',v);if(np&&!$('#wbandS',v)&&!sc.static){np.insertAdjacentHTML('afterend','<select id="wbandS" class="ghost" title="Welche Wörter das Bild zeigt" aria-label="Wörter im Bild">'+WBANDS.map(function(x,i){return '<option value="'+i+'"'+(i===wBand()?' selected':'')+'>'+x+'</option>'}).join('')+'</select>');
    $('#wbandS',v).addEventListener('change',function(){wSetBand(+this.value)})}};
var WBANDS=['Alle Wörter','HSK 1–3','HSK 4–5','HSK 6–9'];
function wSetBand(b){S.set.band=b;save();var c=CUR;if(c&&c.view==='scene'&&c.inst&&!TODAY){var from=c.from;openScene(c.inst.scene.id,c.mode,c.targets,newSeed());CUR.from=from;if(from)renderSceneView()}else if(!c)drawScenes()}
var drawScenesX=drawScenes;drawScenes=function(){drawScenesX();var v=$('#v-scenes');if(!v||(CUR&&CUR.view==='scene')||$('.wband',v))return;var g=$('.grid',v);if(!g)return;
  g.insertAdjacentHTML('beforebegin','<div class="wband" role="group" aria-label="Wörter in den Bildern"><span>Wörter in den Bildern</span>'+WBANDS.map(function(x,i){return '<button type="button" data-b="'+i+'" aria-pressed="'+(i===wBand())+'">'+(i?x:'Alle')+'</button>'}).join('')+'</div>');
  $$('.wband button',v).forEach(function(b){b.addEventListener('click',function(){var y=window.scrollY;wSetBand(+b.dataset.b);window.scrollTo(0,y)})})};
(function(){var s=document.createElement('style');s.textContent='.wband{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 12px;font-size:.88rem;color:var(--muted)}.wband span{margin-right:4px}.wband button{appearance:none;border:1.5px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:999px;min-height:36px;padding:4px 12px;font:600 .85rem system-ui,sans-serif;cursor:pointer}.wband button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on)}#wbandS{font-size:.9rem}.wins{width:100%}body.zvs #wbandS{display:none}';document.head.appendChild(s)})();
