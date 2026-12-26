/* ===== the usual measure word beside every object word: 椅子 一把 (tools/zhv/mw/mw.py, data in measure.txt) =====
   MWX = {word: [usual, also right …]}. Shown on the word card, behind the word in prompts, answers and lists, and on the picture labels.
   In the other questions the prompt and the choices leave it out (CSS): there it would give the answer away or break the sentence. */
var MWX=/*@@MWX@@*/{},MWXP=/*@@MWXP@@*/{};
function mwOf(h){return MWX.hasOwnProperty(h)?MWX[h]:null}
/* 一 is said yí before a fourth tone (and before 个), otherwise yì */
function mwYi(m){var t=m==='个'?4:sylTone(MWXP[m]||'');return t===4?'yí':'yì'}
function mwAlso(h,m){var a=mwOf(h);return !!a&&a.indexOf(m)>=0}
function mwShown(){return S.set.mwt!==0}
function mwTag(h){var a=mwOf(h);return a?' <span class="mwt">一<b>'+esc(a[0])+'</b>'+(S.set.py||S.set.expy?'<small>'+toneHTML(mwYi(a[0])+' '+MWXP[a[0]])+'</small>':'')+'</span>':''}
document.head.insertAdjacentHTML('beforeend','<style>.mwt{display:inline-block;margin-left:.35em;padding:.05em .45em;border-radius:.6em;background:var(--accent-soft);color:var(--ink);font-size:max(.6em,12px);font-weight:500;line-height:1.45;vertical-align:middle;white-space:nowrap}'+
  '.mwt b{color:var(--accent);font-weight:700}.mwt small{margin-left:.35em;color:var(--muted);font-size:.85em}'+
  '.qp .mwt,.opts .mwt,.mwoff .mwt{display:none}.qp .mwf~.mwt{display:inline-block}.mwoff .qp .mwf~.mwt{display:none}'+
  '.mwline{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;margin:0 0 8px}.mwline .hz{font-size:1.25rem}.mwline .hz b{color:var(--accent)}.mwline small{flex-basis:100%}</style>');
document.body.classList.toggle('mwoff',!mwShown());
var wordChipMw=wordChip;wordChip=function(h,cls){return wordChipMw(h,cls)+mwTag(h)};
/* word card: 一把椅子 with sound, pinyin and what the measure word is for; it takes the place of the old line that only some things had */
var wordCardMw=wordCard;wordCard=function(h,e,inst){var s=wordCardMw(h,e,inst),a=mwOf(h);if(!a)return s;
  var t='一'+a[0]+h,g=MWGLOSS[a[0]]||MWXG[a[0]]||'',al=a.slice(1);
  s=s.replace(/<p class="sub">一<b class="hz">[^<]*<\/b>[^<]*<small class="muted">Zählwort [^<]*<\/small><\/p>/,'');
  var line='<div class="mwline"><button class="spk" data-say="'+esc(t)+'" aria-label="Anhören">🔊</button> <span class="hz">一<b>'+esc(a[0])+'</b>'+esc(h)+'</span> <span class="pyl">'+toneHTML(mwYi(a[0])+' '+MWXP[a[0]]+' '+W(h).p)+'</span><small class="muted">Zählwort '+esc(a[0])+(g?' = '+esc(g):'')+(al.length?' · auch '+esc(al.join(', ')):'')+'</small></div>';
  return s.replace(/(<div class="mn">[^<]*<\/div>)/,function(m){return m+line})};
/* labels on the picture: 一把椅子 */
var PicMw=Pic;Pic=function(){var api=PicMw.apply(this,arguments),tag0=api.tag;
  api.tag=function(e,txt,cls,p){var a=e&&e.t!=='person'&&txt===e.word&&mwShown()?mwOf(txt):null;return a?tag0(e,'一'+a[0]+txt,cls,p?mwYi(a[0])+' '+MWXP[a[0]]+' '+p:p):tag0(e,txt,cls,p)};return api};
document.addEventListener('change',function(ev){if(!ev.target||ev.target.id!=='mwon')return;S.set.mwt=ev.target.checked?1:0;save();document.body.classList.toggle('mwoff',!mwShown());
  var l=document.getElementById('labs');if(l)l.dispatchEvent(new Event('change'))});      /* the labels are drawn again */
/* what the measure words are for, where MWGLOSS has no line */
var MWXG={'位':'höflich für Personen','株':'Pflanzen','头':'große Tiere','碗':'Schüssel voll','粒':'Körner','顿':'Mahlzeiten','杯':'Glas, Tasse voll','瓶':'Flasche','罐':'Dose','包':'Packung','袋':'Beutel, Sack','套':'Sets; Wohnungen','团':'Knäuel, Ballen','片':'dünne, flache Stücke; weite Flächen','间':'Räume','家':'Betriebe: Geschäfte, Firmen','所':'Schulen, Institute','栋':'Wohnhäuser, Gebäude','处':'Orte, Stellen','面':'Flächen: Wände, Spiegel, Fahnen','段':'Abschnitte','道':'Streifen, Linien; Schranken','支':'stiftförmige Dinge','卷':'Rollen','桶':'Eimer, Fass','层':'Schichten','部':'Telefone, Geräte, Filme','幅':'Bilder, Stoffbahnen','篇':'Texte, Aufsätze','封':'Briefe','枚':'Münzen, Abzeichen','笔':'Geldbeträge','列':'Züge','艘':'größere Schiffe','股':'Ströme: Wasser, Luft','场':'Ereignisse: Regen, Wettkämpfe','次':'Male','阵':'kurze Ereignisse: Wind, Schauer','种':'Arten, Sorten','堆':'Haufen'};
Object.keys(MWXG).forEach(function(m){if(!MWGLOSS[m])MWGLOSS[m]=MWXG[m]});
/* the 量词 question asks for the same measure word as the card (茶 had 个 there) */
Object.keys(SP).forEach(function(k){var a=SP[k].w&&MW[k]&&mwOf(SP[k].w);if(a)MW[k]=a[0]});
