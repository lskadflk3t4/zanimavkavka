var RUSC={"Berge":"Горы","Wandern":"Поход","Jahreszeiten":"Времена года","Wetter":"Погода","Zimmer":"Комната","Schreibtisch":"Письменный стол","Dinge":"Вещи","Beim Arzt":"У врача","Schulfächer":"Школьные предметы","Mein Tag":"Мой день","Im Restaurant bestellen":"Заказ в ресторане","Formen & Farben":"Формы и цвета","Eigenschaften":"Качества","Tätigkeiten":"Действия","Wilde Tiere":"Дикие животные","Landschaften":"Пейзажи","Naturkatastrophen":"Стихийные бедствия","Weltall":"Космос","Obst & Gemüse":"Фрукты и овощи","Fleisch, Milch & Getränke":"Мясо, молоко и напитки","Mehr Kleidung":"Ещё одежда","Küchengeräte":"Кухонная утварь","Dinge im Haus":"Вещи в доме","Werkzeug":"Инструменты","Fahrzeuge & Verkehr":"Транспорт","Wo ist die Katze?":"Где кошка?","Richtungen":"Направления","Sportarten":"Виды спорта","Berufe":"Профессии","Jahreszeiten & Alltag":"Времена года и быт","Alltag: was tun sie?":"Быт: что они делают?","Tätigkeiten 2":"Действия 2","Haus & Wohnung":"Дом и квартира","Kleidung":"Одежда","Familie":"Семья","Natur & Wetter":"Природа и погода","Verkehr":"Транспорт","Essen & Trinken":"Еда и напитки","Adjektive":"Прилагательные","Farben & Formen":"Цвета и формы","Gefühle":"Чувства","Stammbaum":"Родословное древо","Verwandte":"родственники","Ähnliche Dinge":"Похожие вещи","Geschirr":"посуда","Fahrzeuge":"транспорт","Geld & Bank":"Деньги и банк","Arbeit":"Работа","Arbeit & Berufe":"Работа и профессии","Gesundheit":"Здоровье","Schule & Studium":"Школа и учёба","Einkaufen":"Покупки","Stadt":"Город","Reisen":"Путешествия","Körper":"Тело","Restaurant & Hotel":"Ресторан и гостиница","Hobbys & Sport":"Хобби и спорт","Grundadjektive":"Основные прилагательные","Tätigkeiten & Verben":"Действия и глаголы","Grundwortschatz":"Основные слова","Orte in der Stadt":"Места в городе","Tiere & Pflanzen":"Животные и растения","Zusatzwörter (nicht im Deck)":"Дополнительные слова (не из колоды)","Körper & Aussehen":"Тело и внешность","Vaterseite":"со стороны отца","Mutterseite":"со стороны матери"};
Object.keys(CATN).forEach(function(k){if(RUSC[CATN[k]])CATN[k]=RUSC[CATN[k]]});
/* ===== Русский · Картинки: the same pictures, Russian words (tools/rubild/build.py makes apps/rubild.html from apps/zhv.html) =====
   Every word key becomes the Russian word with its stress mark; meanings are English. Runs just before the app indexes the pictures. */
var DEEN=/*@@EN@@*/{},DEPL=/*@@PL@@*/{},DEV3=/*@@V3@@*/{},DEMAP=/*@@RU@@*/{},RUS=/*@@RUS@@*/{},RUN=/*@@RUN@@*/{},RULOC=/*@@LOC@@*/{},DEACT={};
(function(){
function dm(h){return DEMAP[h]||''}
var W2={},L2=[];WLIST.forEach(function(w){var h=w.h,g=dm(h);if(!g||W2[g])return;w.zh=h;w.h=g;w.p='';w.m=[DEEN[h]||''];w.x=(w.x||[]).filter(function(x){return RUS[x[2]]}).map(function(x){return [RUS[x[2]],'','']});
  if(w.s&&!/[.?!…]$/.test(g))w.s=0;W2[g]=w;L2.push(w)});
WORDS=W2;WLIST=L2;
Object.keys(DEV3).forEach(function(z){if(dm(z))DEACT[dm(z)]=DEV3[z]});
function tiles(s){return String(s||'').replace(/[.?!,;:«»—"]/g,'').split(/\s+/).filter(Boolean)}
Object.keys(SP).forEach(function(k){var s=SP[k];s.w=dm(s.w);if(typeof s.face==='string')s.face=dm(s.face);if(s.card){s.sent=RUS[s.de]||'';s.tiles=tiles(s.sent);s.de='';s.say=0}});
Object.keys(ACTS).forEach(function(a){var A=ACTS[a];A.w=dm(A.w||a)});
function ren(o){Object.keys(o).forEach(function(k){var g=dm(k);if(g&&g!==k){if(!(g in o))o[g]=o[k];delete o[k]}else if(!g&&/[一-鿿]/.test(k))delete o[k]})}
function arr(a){var m=a.map(dm).filter(Boolean),seen={};a.length=0;m.forEach(function(x){if(!seen[x]){seen[x]=1;a.push(x)}});return a}
ren(ROLES);arr(FAMILY);arr(KIDS);if(typeof OFFICE!=='undefined')arr(OFFICE);
ren(COLORS);COLORKEYS.length=0;Object.keys(COLORS).forEach(function(k){COLORKEYS.push(k)});ren(EXTCOL);EXTKEYS.length=0;Object.keys(EXTCOL).forEach(function(k){EXTKEYS.push(k)});ren(COLGRP);ren(FACEGRP);Object.keys(FACES).forEach(function(k){if(dm(k))FACES[dm(k)]=FACES[k]});ren(WMOOD);ren(CONFM);CONFG.forEach(arr);
for(var i=SCENES.length-1;i>=0;i--)if(/^(sound\d|ba$|w_hsk3)/.test(SCENES[i].id))SCENES.splice(i,1);
SCENES.forEach(function(sc){delete sc.at;var z=sc.place;sc.place=dm(z)||sc.en.split(' · ')[0];if(DEEN[z])sc.en=DEEN[z].split(';')[0];var ps=String(sc.en||'').split(' · ').map(function(x){return RUSC[x]||x});if(RUSC[sc.place])sc.place=RUSC[sc.place];sc.en=ps.filter(function(x,i){return x!==sc.place&&ps.indexOf(x)===i}).join(' · ');
  sc.items.forEach(function(it){if(it.w)it.w=dm(it.w)});
  sc.spots.forEach(function(sp){sp.roles=sp.roles===FAMILY||sp.roles===KIDS?sp.roles:sp.roles.map(dm).filter(function(r,i,a){return r&&a.indexOf(r)===i})})});
})();
var spZ=sp;sp=function(key,w,bw,bh,d,c){spZ(key,DEMAP[w]||(/[一-鿿]/.test(w)?'':w),bw,bh,d,c)};
isSent=function(h){return !!W(h).s||/[.?!…]$/.test(h)||h.split(' ').length>4};
/* writing inside the pictures in this drill's language (tools/zhv/pictext.txt) */
var PICTX=/*@@PX@@*/{};var T0px=T;T=function(x,y,s,txt,fs){var t=PICTX[txt];if(t==null)return T0px.apply(this,arguments);var a=[].slice.call(arguments),z=String(txt),n=z.replace(/[\x00-\u02ff]/g,'').length+(z.length-z.replace(/[\x00-\u02ff]/g,'').length)*.55;a[3]=t;a[4]=Math.max(7,+(fs*Math.min(1,(n+1.5)/(t.length*.56))).toFixed(1));return T0px.apply(this,a)};
