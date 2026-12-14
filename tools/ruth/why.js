/* ===== Почему? · Pourquoi ? — an optional theory question after each answer in Грамматика (Русский) =====
   Injected into apps/ru.html by tools/ruth/build.py (between the WHY-START / WHY-END markers).
   After a form is checked, one prompt of the task gets a second question: which rule explains it?
   Wording in Russian (main) and French (below). Settings → "Почему? · Pourquoi ?" turns it on or off. */
(function(){
"use strict";
if(typeof check!=='function'||typeof renderSettings!=='function')return;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=a=>a[Math.floor(Math.random()*a.length)];
const SH=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const on=()=>S.why!==false;
const CS=[['И. п.','nominatif'],['Р. п.','génitif'],['Д. п.','datif'],['В. п.','accusatif'],['Т. п.','instrumental'],['П. п.','prépositionnel']];
const NUMR={sg:['ед. ч.','sing.'],pl:['мн. ч.','plur.']};
const o=(ru,fr,card)=>({ru,fr,card});

/* ---------- nouns ---------- */
const CLS={
 '1hard':o('1-е скл. (академ.; в школе — 2-е): м. р., твёрдая основа на согласный (стол)','1ʳᵉ décl. (académique ; 2ᵉ à l’école) : masculin, radical dur terminé par une consonne (стол)','sklonenie'),
 '1soft':o('1-е скл. (школьное 2-е): м. р., мягкая основа на -ь (день, учитель)','1ʳᵉ décl. (2ᵉ à l’école) : masculin, radical mou en -ь (день, учитель)','sklonenie'),
 '1j':o('1-е скл. (школьное 2-е): м. р. на -й (музей, герой)','1ʳᵉ décl. (2ᵉ à l’école) : masculin en -й (музей, герой)','sklonenie'),
 '1ij':o('1-е скл.: м. р. на -ий (санаторий) — в П. п. ед. ч. -ии','1ʳᵉ décl. : masculin en -ий (санаторий) — prépositionnel sing. en -ии','sklonenie'),
 '1no':o('1-е скл. (школьное 2-е): ср. р. на -о (окно, слово)','1ʳᵉ décl. (2ᵉ à l’école) : neutre en -о (окно, слово)','sklonenie'),
 '1ne':o('1-е скл. (школьное 2-е): ср. р. на -е/-ё, мягкая основа (море, бельё)','1ʳᵉ décl. (2ᵉ à l’école) : neutre en -е/-ё, radical mou (море, бельё)','sklonenie'),
 '1nie':o('1-е скл.: ср. р. на -ие (здание) — в П. п. ед. ч. -ии, в Р. п. мн. ч. -ий','1ʳᵉ décl. : neutre en -ие (здание) — prép. sing. -ии, gén. plur. -ий','sklonenie'),
 '2a':o('2-е скл. (академ.; в школе — 1-е): сущ. на -а, твёрдая основа (мама, книга)','2ᵉ décl. (académique ; 1ʳᵉ à l’école) : noms en -а, radical dur (мама, книга)','sklonenie'),
 '2ja':o('2-е скл. (школьное 1-е): сущ. на -я, мягкая основа (неделя, тётя)','2ᵉ décl. (1ʳᵉ à l’école) : noms en -я, radical mou (неделя, тётя)','sklonenie'),
 '2ija':o('2-е скл.: сущ. на -ия (армия) — в Д. п. и П. п. ед. ч. -ии','2ᵉ décl. : noms en -ия (армия) — datif et prép. sing. en -ии','sklonenie'),
 '3':o('3-е скл.: ж. р. на -ь (ночь, площадь) — в Р., Д., П. п. ед. ч. -и, в Т. п. -ью','3ᵉ décl. : féminins en -ь (ночь, площадь) — gén., dat., prép. sing. -и, instr. -ью','sklonenie'),
 'mya':o('Разносклоняемые на -мя (время, имя): основа наращивается -ен- (времени, именем)','Noms hétéroclites en -мя (время, имя) : le radical prend -ен- (времени, именем)','sklonenie')};
const SUB={
 v:o('основа на г, к, х: по правилу правописания после г, к, х пишется и, а не ы','radical en г, к, х : la règle d’orthographe impose и, jamais ы, après г, к, х','orfografiya-pravila'),
 s:o('основа на ж, ш, ч, щ: после шипящих пишется и (не ы); в Р. п. мн. ч. м. р. -ей','radical en ж, ш, ч, щ : après les chuintantes on écrit и (pas ы) ; gén. plur. masc. en -ей','orfografiya-pravila'),
 c:o('основа на ц: без ударения после ц пишется е, а не о (-ем, -ей, -ев)','radical en ц : hors accent, on écrit е et non о après ц (-ем, -ей, -ев)','orfografiya-pravila')};
const NOTE=[
 [/^Fleeting|Fleeting/,o('Беглая гласная: о/е исчезает в косвенных формах (отец → отца, день → дня)','Voyelle mobile : о/е disparaît dans les formes obliques (отец → отца, день → дня)','beglye-glasnye')],
 [/^Inserted/,o('Вставная гласная о/е в Р. п. мн. ч. с нулевым окончанием (окно → окон, девушка → девушек)','Voyelle insérée о/е au génitif pluriel à désinence zéro (окно → окон, девушка → девушек)','rod-mn-pl')],
 [/^Indeclinable/,o('Несклоняемое заимствованное существительное: одна форма во всех падежах (кофе, метро)','Nom emprunté indéclinable : une seule forme à tous les cas (кофе, метро)','nesklonyaemye')],
 [/^Stressed plural in -[ая]|Stress moves/,o('Подвижное ударение: во мн. ч. ударное окончание (-а́/-я́: города, учителя)','Accent mobile : au pluriel, désinence accentuée (-а́/-я́ : города, учителя)','udarenie')],
 [/Plural in -ья|Plural with -овь/,o('Мн. ч. на -ья: основа расширяется на -j- (брат → братья, братьев)','Pluriel en -ья : le radical s’élargit d’un -j- (брат → братья, братьев)','chislo')],
 [/-ья noun|^-ьё noun/,o('Сущ. на -ья/-ьё: Р. п. мн. ч. на -ей (статей, семей, судей, ружей)','Noms en -ья/-ьё : génitif pluriel en -ей (статей, семей, судей, ружей)','rod-mn-pl')],
 [/^Plural only/,o('Pluralia tantum: существительное имеет только мн. ч. (часы, деньги, ножницы)','Pluralia tantum : le nom n’existe qu’au pluriel (часы, деньги, ножницы)','chislo')],
 [/Adjectival noun/,o('Субстантивированное прилагательное: склоняется как прилагательное (столовая → в столовой)','Adjectif substantivé : se décline comme un adjectif (столовая → в столовой)','subst-prilag')],
 [/^Locative|locative в/,o('Второй предложный (местный) падеж: ударное -у́ после в/на (в лесу, на мосту)','Second prépositionnel (locatif) : -у́ accentué après в/на (в лесу, на мосту)','mestnyj')],
 [/^-мя noun/,o('Разносклоняемое на -мя: наращение -ен- (имя → имени, имена)','Nom hétéroclite en -мя : élargissement -ен- (имя → имени, имена)','sklonenie')],
 [/^е → ё/,o('Чередование е/ё под ударением во мн. ч. (сестра → сёстры)','Alternance е/ё sous l’accent au pluriel (сестра → сёстры)','udarenie')],
 [/^Irregular plural|^Suppletive plural|^Plural from a different stem|^Plural from a shorter stem/,o('Нерегулярное или супплетивное мн. ч. (человек → люди, ребёнок → дети)','Pluriel irrégulier ou supplétif (человек → люди, ребёнок → дети)','chislo')],
 [/^-[ая]нин nouns/,o('Сущ. на -анин/-янин: суффикс -ин отпадает во мн. ч. (англичанин → англичане)','Noms en -анин/-янин : le suffixe -ин tombe au pluriel (англичанин → англичане)','chislo')],
 [/^Baby animals/,o('Сущ. на -ёнок/-онок: мн. ч. на -ята/-ата (котёнок → котята)','Noms en -ёнок/-онок : pluriel en -ята/-ата (котёнок → котята)','chislo')],
 [/^Masculine (noun with feminine|-а noun|-ья noun)/,o('Сущ. м. р. на -а/-я склоняется по 2-му скл., но согласуется в м. р. (мой папа, с дядей)','Nom masculin en -а/-я : 2ᵉ décl., mais accord au masculin (мой папа, с дядей)','rod')],
 [/^After [чщ] the plural uses/,o('После ч, щ во мн. ч. пишутся окончания -ам, -ами, -ах (ночам, вещами, о речах)','Après ч, щ, au pluriel : -ам, -ами, -ах (ночам, вещами)','orfografiya-pravila')],
 [/^Unstressed( ending)? after|^After unstressed ц/,o('Правописание после шипящих и ц: под ударением о, без ударения е (с отцом, с месяцем)','Orthographe après chuintantes et ц : о sous l’accent, е hors accent (с отцом, с месяцем)','orfografiya-pravila')],
 [/^Plural adds -ес-/,o('Наращение -ес- во мн. ч. (чудо → чудеса, небо → небеса)','Élargissement -ес- au pluriel (чудо → чудеса, небо → небеса)','chislo')],
 [/^Stem grows -ер-/,o('Наращение -ер- в косвенных падежах (мать → матери, дочь → дочери)','Élargissement -ер- aux cas obliques (мать → матери, дочь → дочери)','sklonenie')],
 [/^Partitive/,o('Второй родительный (партитив) на -у/-ю: «некоторое количество» (чашка чаю)','Second génitif (partitif) en -у/-ю : « une certaine quantité » (чашка чаю)','vtoroj-roditelnyj')],
 [/^Animate 3rd/,o('Одушевлённое сущ. 3-го скл.: во мн. ч. В. п. = Р. п. (вижу лошадей)','Nom animé de la 3ᵉ décl. : au pluriel, accusatif = génitif (вижу лошадей)','odushevlennost')],
 [/^-ия noun|^-ия nouns|^-ие noun|^-ий noun/,o('Сущ. на -ия/-ие/-ий: в П. п. ед. ч. пишется -ии (о здании, в армии)','Noms en -ия/-ие/-ий : prépositionnel sing. en -ии (о здании, в армии)','orfografiya-pravila')],
 [/^Mixed declension/,o('Разносклоняемое (путь): Т. п. как во 2-м скл. (путём), остальное — как в 3-м (пути)','Nom hétéroclite (путь) : instr. comme la 2ᵉ décl. (путём), le reste comme la 3ᵉ (пути)','sklonenie')],
 [/^Two plurals/,o('Два равноправных варианта мн. ч. (щенки — щенята)','Deux pluriels concurrents de même sens (щенки — щенята)','chislo')],
 [/^Leaf/,o('Два мн. ч. с разным значением (листья — на дереве, листы — бумаги)','Deux pluriels de sens différent (листья — feuilles d’arbre, листы — feuilles de papier)','chislo')],
 [/^Gen|^Genitive plural/,o('Особая форма Р. п. мн. ч. (нулевое окончание или -ей/-ов вопреки типу: много лет, глаз, носков)','Génitif pluriel particulier (désinence zéro, ou -ей/-ов contre le type : много лет, глаз, носков)','rod-mn-pl')]];
function nounQ(it,p){
  const n=NOUNS.find(x=>x.w===it.word);if(!n||p.c==null||!p.num)return null;
  const form=String(p.a).split('/')[0],ctx=`${CS[p.c][0]} ${NUMR[p.num][0]}`,ctxF=`${CS[p.c][1]} ${NUMR[p.num][1]}`;
  if(n.t||n.note){const hit=NOTE.find(([re])=>re.test(n.note||''));if(!hit)return null;
    const others=SH(NOTE.filter(x=>x!==hit).map(x=>x[1])).slice(0,3);
    return {q:`Какое правило объясняет формы слова «${n.w}»?`,qf:`Quelle règle explique les formes de « ${n.w} » ?`,ctx:`${form} · ${ctx}`,ctxF:ctxF,
      opts:SH([hit[1],...others]),ok:hit[1],card:hit[1].card};}
  const ty=nounType(n);const c=CLS[ty];if(!c)return null;
  const st=(n.sg||n.pl)[0].replace(/[аяоеёйь]$|ие$|ия$|ий$/,'');const last=st.slice(-1);
  const sub=/[гкх]/.test(last)?'v':/[жшчщ]/.test(last)?'s':last==='ц'?'c':null;
  const fam={'1hard':['1soft','1j','1no','2a','3'],'1soft':['1hard','3','1j','2ja'],'1j':['1soft','1hard','1ij'],'1ij':['1j','1hard','1nie'],'1no':['1ne','1hard','2a'],'1ne':['1no','1nie','2ja'],
    '1nie':['1ne','1ij','2ija'],'2a':['2ja','1hard','1no','3'],'2ja':['2a','3','2ija','1soft'],'2ija':['2ja','1nie','1ij'],'3':['1soft','2ja','mya'],'mya':['1ne','3','1no']}[ty]||[];
  const mk=(k,s)=>s?o(CLS[k].ru+' · '+SUB[s].ru,CLS[k].fr+' · '+SUB[s].fr,SUB[s].card):CLS[k];
  const ok=mk(ty,sub);const alt=[];
  if(sub)alt.push(CLS[ty]);else if(ty==='1hard'||ty==='2a')alt.push(mk(ty,R(['v','s'])));
  SH(fam).forEach(k=>alt.push(CLS[k]));
  const opts=[ok,...alt.filter((x,i,a)=>x!==ok&&a.indexOf(x)===i).slice(0,3)];
  return {q:`К какому типу склонения относится «${n.w}» — и что определяет форму «${form}»?`,qf:`À quel type de déclinaison appartient « ${n.w} », et qu’est-ce qui détermine la forme « ${form} » ?`,
    ctx,ctxF,opts:SH(opts),ok,card:ok.card};
}

/* ---------- adjectives ---------- */
const ATY={
 hard:o('Твёрдый вариант, окончание без ударения: -ый, -ого, -ая, -ую (новый)','Variante dure, désinence inaccentuée : -ый, -ого, -ая, -ую (новый)','prilag-sklonenie'),
 hardS:o('Твёрдый вариант, ударное окончание: в м. р. И. п. -ой (молодой, простой)','Variante dure, désinence accentuée : -ой au nom. masc. (молодой, простой)','prilag-sklonenie'),
 soft:o('Мягкий вариант (основа на мягкий н): -ий, -его, -яя, -юю (синий)','Variante molle (radical en н mou) : -ий, -его, -яя, -юю (синий)','prilag-sklonenie'),
 velar:o('Основа на г, к, х, окончание без ударения: и вместо ы (русские, русским)','Radical en г, к, х, désinence inaccentuée : и au lieu de ы (русские, русским)','orfografiya-pravila'),
 velarS:o('Основа на г, к, х, ударное окончание: -ой в м. р., и вместо ы (плохой, плохие)','Radical en г, к, х, désinence accentuée : -ой au masc., и au lieu de ы (плохой, плохие)','orfografiya-pravila'),
 sib:o('Основа на ж, ш, ч, щ без ударения: и вместо ы, е вместо о (хорошего, хорошей)','Radical en ж, ш, ч, щ inaccentué : и au lieu de ы, е au lieu de о (хорошего, хорошей)','orfografiya-pravila'),
 sibS:o('Основа на ж, ш, ч, щ под ударением: и вместо ы, но о сохраняется (большого, большой)','Radical en ж, ш, ч, щ accentué : и au lieu de ы, mais о se maintient (большого, большой)','orfografiya-pravila'),
 fox:o('Притяжательное на -ий (лисий): ь во всех формах, кроме И. п. м. р. (лисья, лисьего)','Adjectif possessif en -ий (лисий) : ь partout sauf au nom. masc. (лисья, лисьего)','prityazh-prilag'),
 in:o('Притяжательное на -ин (мамин): краткие окончания в И. п. и В. п. (мамина, мамино)','Adjectif possessif en -ин (мамин) : désinences courtes au nom. et à l’acc. (мамина, мамино)','prityazh-prilag')};
let ADJT=null;
function adjType(w){if(!ADJT){ADJT={};try{ADJ_RAW.replace(/\n/g,'').split(';').forEach(x=>{const [st,t]=x.split('|');if(!st||!ATY[t])return;try{const f=adjForms(st,t);ADJT[typeof f.m[0]==='object'?f.m[0].in:f.m[0]]=t;}catch(e){}});}catch(e){}}return ADJT[w];}
const GNR={m:['м. р.','masc.'],f:['ж. р.','fém.'],n:['ср. р.','neutre'],pl:['мн. ч.','plur.']};
function adjQ(it,p){const t=adjType(it.word);if(!t||p.c==null)return null;
  const form=String(p.a).split('/')[0],ok=ATY[t];
  const near={hard:['hardS','soft','sib'],hardS:['hard','velarS','sibS'],soft:['hard','sib','fox'],velar:['velarS','hard','sib'],velarS:['velar','hardS','sibS'],sib:['sibS','velar','soft'],sibS:['sib','hardS','velarS'],fox:['soft','in','sib'],in:['fox','hard','soft']}[t];
  return {q:`Почему «${form}»? Какой это тип склонения прилагательного?`,qf:`Pourquoi « ${form} » ? Quel type de déclinaison adjectivale ?`,
    ctx:`${it.word} · ${CS[p.c][0]} ${p.gn?GNR[p.gn][0]:''}`,ctxF:`${CS[p.c][1]} ${p.gn?GNR[p.gn][1]:''}`,opts:SH([ok,...near.map(k=>ATY[k])]),ok,card:ok.card};}

/* ---------- pronouns ---------- */
const PRR={
 этот:o('Местоименное склонение; в Т. п. и во мн. ч. гласный -и- (этим, эти, этих)','Déclinaison pronominale ; -и- à l’instr. et au pluriel (этим, эти, этих)','ukazatelnye'),
 тот:o('Местоименное склонение; в Т. п. и во мн. ч. гласный -е- (тем, те, тех)','Déclinaison pronominale ; -е- à l’instr. et au pluriel (тем, те, тех)','ukazatelnye'),
 adj:o('Склоняется как прилагательное (такой, который, какой — адъективное склонение)','Se décline comme un adjectif (такой, который, какой — déclinaison adjectivale)','ukazatelnye'),
 чей:o('Основа чь-/чей-: мягкий знак во всех косвенных формах (чьего, чья, чьи)','Radical чь-/чей- : signe mou dans toutes les formes obliques (чьего, чья, чьи)','voprositelnye'),
 kto:o('Особое склонение без рода и числа: кого/чего, кому/чему, кем/чем, ком/чём','Déclinaison particulière, sans genre ni nombre : кого/чего, кому/чему, кем/чем, ком/чём','voprositelnye'),
 moj:o('Мягкое местоименное склонение (мой, твой, свой): моего, моей, мои','Déclinaison pronominale molle (мой, твой, свой) : моего, моей, мои','prityazhatelnye'),
 nash:o('Основа на шипящий, безударные окончания (наш, ваш): нашего, нашей, наши','Radical en chuintante, désinences inaccentuées (наш, ваш) : нашего, нашей, наши','prityazhatelnye'),
 ego:o('Притяжательное 3-го лица = Р. п. личного местоимения: не склоняется (его, её, их)','Possessif de 3ᵉ personne = génitif du pronom personnel : invariable (его, её, их)','prityazhatelnye')};
function pronKey(w){return w==='этот'||w==='тот'||w==='чей'?w:/^(кто|что)$/.test(w)?'kto':/^(мой|твой|свой)$/.test(w)?'moj':/^(наш|ваш)$/.test(w)?'nash':/^(его|её|их)$/.test(w)?'ego':'adj';}
function pronQ(it,p){const k=pronKey(it.word);const ok=PRR[k];const form=String(p.a).split('/')[0];
  const opts=[ok,...SH(Object.keys(PRR).filter(x=>x!==k).map(x=>PRR[x])).slice(0,3)];
  return {q:`Почему «${form}»? Как склоняется «${it.word}»?`,qf:`Pourquoi « ${form} » ? Comment se décline « ${it.word} » ?`,ctx:p.c!=null?CS[p.c][0]:'',ctxF:p.c!=null?CS[p.c][1]:'',opts:SH(opts),ok,card:ok.card};}

/* ---------- verbs ---------- */
const VC={
 I:o('I спряжение: -ешь, -ет, -ем, -ете, -ут/-ют','1ʳᵉ conjugaison : -ешь, -ет, -ем, -ете, -ут/-ют','spryazhenie'),
 II:o('II спряжение: -ишь, -ит, -им, -ите, -ат/-ят','2ᵉ conjugaison : -ишь, -ит, -им, -ите, -ат/-ят','spryazhenie'),
 mix:o('Разноспрягаемый глагол (хотеть, бежать): ед. ч. по I спр., мн. ч. по II (или наоборот)','Verbe à conjugaison mixte (хотеть, бежать) : le singulier suit une conjugaison, le pluriel l’autre','spryazhenie'),
 spec:o('Особое (архаическое) спряжение: есть, дать и их приставочные (ем, ешь, ест, едим; дам, дашь)','Conjugaison athématique (archaïque) : есть, дать et leurs composés (ем, ешь, ест, едим ; дам, дашь)','spryazhenie')};
const VA={
 one:o('чередование согласных только в 1 л. ед. ч. (люблю — любишь)','alternance consonantique à la 1ʳᵉ pers. du sing. seulement (люблю — любишь)','cheredovaniya'),
 mid:o('чередование г/ж, к/ч во 2–3 л. ед. ч. и 1–2 л. мн. ч. (могу — можешь — могут, пеку — печёшь — пекут)','alternance г/ж, к/ч aux 2ᵉ–3ᵉ pers. du sing. et 1ʳᵉ–2ᵉ du plur. (могу — можешь — могут)','cheredovaniya'),
 all:o('чередование согласных во всех формах (писать — пишу, пишешь)','alternance consonantique dans toutes les formes (писать — пишу, пишешь)','cheredovaniya')};
const isMix=w=>/(хотеть|бежать)(ся)?$/.test(w),isSpec=w=>/(^|[^а-я])?(есть|дать)(ся)?$/.test(w)&&!/(надеяться)$/.test(w);
function conj(v){if(isMix(v.w))return 'mix';if(/(есть|дать)$/.test(v.w)&&/(ем|ам)$/.test(v.np[0]))return 'spec';
  return /[ая]т(ся|сь)?$/.test(v.np[5])&&!/(ут|ют)(ся|сь)?$/.test(v.np[5])?'II':'I';}
const ALTS=[['ст','щ'],['ск','щ'],['с','ш'],['з','ж'],['т','ч'],['т','щ'],['д','жд'],['д','ж'],['к','ч'],['г','ж'],['х','ш'],['б','бл'],['п','пл'],['в','вл'],['м','мл'],['ф','фл']];
function isAlt(a,b){return ALTS.some(([x,y])=>a.endsWith(x)&&b.endsWith(y)&&a.slice(0,-x.length)===b.slice(0,-y.length));}
function alt(v,c){const s=x=>x.replace(/(ся|сь)$/,'');const s0=s(v.np[0]).replace(/[ую]$/,''),s1=s(v.np[1]).replace(/[её]шь$|ишь$/,''),s5=s(v.np[5]).replace(/[уюая]т$/,'');
  const inf=s(v.w).replace(/(ать|ять|еть|ить|оть|уть|ыть|ти|чь|ть)$/,'');
  if(c==='II')return s0!==s1&&isAlt(s1,s0)?'one':null;
  if(s0!==s1&&s0===s5&&isAlt(s0,s1))return 'mid';
  if(s0===s1&&s1!==inf&&isAlt(inf,s1))return 'all';return null;}
function vcOpt(c,a){return a?o(VC[c].ru+' + '+VA[a].ru,VC[c].fr+' + '+VA[a].fr,'spryazhenie'):VC[c];}
const VP={
 reg:o('Основа инфинитива + -л- (м. р.), -ла, -ло, -ли','Radical de l’infinitif + -л- (masc.), -ла, -ло, -ли','proshedshee'),
 cons:o('Основа на согласный (-сти, -зти, -чь): в м. р. нет -л (нёс, вёз, мог)','Radical consonantique (-сти, -зти, -чь) : pas de -л au masculin (нёс, вёз, мог)','proshedshee'),
 nu:o('Глагол на -нуть: суффикс -ну- выпадает (замёрзнуть → замёрз, замёрзла)','Verbe en -нуть : le suffixe -ну- tombe (замёрзнуть → замёрз, замёрзла)','proshedshee'),
 er:o('Глагол на -ереть: умер, умерла (основа -мер-/-мр-)','Verbe en -ереть : умер, умерла (radical -мер-/-мр-)','proshedshee'),
 sup:o('Супплетивная основа: идти → шёл, шла, шли','Radical supplétif : идти → шёл, шла, шли','proshedshee')};
const VI={
 j:o('Основа наст. вр. на гласный → -й (читай, пей)','Radical du présent terminé par une voyelle → -й (читай, пей)','povelitelnoe'),
 i:o('Ударение на окончании в 1 л. ед. ч. или основа на два согласных → -и (пиши, помни)','Accent sur la désinence à la 1ʳᵉ pers. sing. ou radical à deux consonnes → -и (пиши, помни)','povelitelnoe'),
 soft:o('Ударение на основе и один согласный на конце → -ь (встань, режь)','Accent sur le radical et une seule consonne finale → -ь (встань, режь)','povelitelnoe'),
 va:o('Глаголы на -авать сохраняют -ва-: давай, вставай, узнавай','Les verbes en -авать gardent -ва- : давай, вставай, узнавай','povelitelnoe'),
 irr:o('Особая форма: ешь, дай, ляг, поезжай','Forme irrégulière : ешь, дай, ляг, поезжай','povelitelnoe')};
const VX={
 papI:o('Основа наст. вр. + -ущ-/-ющ- (I спряжение): читающий, пишущий','Radical du présent + -ущ-/-ющ- (1ʳᵉ conj.) : читающий, пишущий','prichastiya'),
 papII:o('Основа наст. вр. + -ащ-/-ящ- (II спряжение): говорящий, лежащий','Radical du présent + -ащ-/-ящ- (2ᵉ conj.) : говорящий, лежащий','prichastiya'),
 pppI:o('Основа наст. вр. + -ем- (I спряжение), только у переходных НСВ: читаемый','Radical du présent + -ем- (1ʳᵉ conj.), seulement verbes transitifs imperfectifs : читаемый','prichastiya'),
 pppII:o('Основа наст. вр. + -им- (II спряжение), только у переходных НСВ: любимый','Radical du présent + -им- (2ᵉ conj.), seulement verbes transitifs imperfectifs : любимый','prichastiya'),
 pppO:o('Книжный суффикс -ом- (ведомый, искомый, влекомый)','Suffixe livresque -ом- (ведомый, искомый, влекомый)','prichastiya'),
 pastV:o('Основа прош. вр. на гласный + -вш- (читавший, сказавший)','Radical du passé terminé par une voyelle + -вш- (читавший, сказавший)','prichastiya'),
 pastC:o('Основа прош. вр. на согласный + -ш- (нёсший, мёрзший, умерший)','Radical du passé terminé par une consonne + -ш- (нёсший, мёрзший, умерший)','prichastiya'),
 nn:o('-ать/-ять → -нн- (прочитанный, сказанный, потерянный)','-ать/-ять → -нн- (прочитанный, сказанный, потерянный)','prichastiya'),
 enn:o('-ить, -еть и основы на согласный → -енн-/-ённ-, часто с чередованием (купленный, увиденный, принесённый)','-ить, -еть et radicaux consonantiques → -енн-/-ённ-, souvent avec alternance (купленный, увиденный, принесённый)','prichastiya'),
 t:o('Суффикс -т-: -нуть, -оть, -ыть, -ереть и односложные корни (открытый, взятый, убитый)','Suffixe -т- : -нуть, -оть, -ыть, -ереть et racines monosyllabiques (открытый, взятый, убитый)','prichastiya'),
 gerI:o('НСВ: основа наст. вр. + -я (после шипящих -а): читая, слыша','Imperfectif : radical du présent + -я (-а après chuintante) : читая, слыша','deeprichastiya'),
 gerP:o('СВ: основа инфинитива + -в (-вши, -вшись у возвратных): прочитав, вернувшись','Perfectif : radical de l’infinitif + -в (-вши, -вшись pour les pronominaux) : прочитав, вернувшись','deeprichastiya'),
 gerPя:o('СВ с основой на согласный (прийти, принести): -я (придя, принеся)','Perfectif à radical consonantique (прийти, принести) : -я (придя, принеся)','deeprichastiya'),
 gerPш:o('СВ с основой на согласный: -ши (замёрзши, умерши)','Perfectif à radical consonantique : -ши (замёрзши, умерши)','deeprichastiya')};
function verbQ(it,p){
  const v=VERBS.find(x=>x.w===it.word);if(!v||!p.k)return null;const form=String(p.a).split('/')[0];
  let ok,pool,q='Почему «'+form+'»? Какое правило образования?',qf='Pourquoi « '+form+' » ? Quelle règle de formation ?';
  if(p.k==='pres'||(p.k==='fut'&&v.asp==='p')){const c=conj(v),a=(c==='I'||c==='II')?alt(v,c):null;ok=vcOpt(c,a);
    const cs=['I','II','mix','spec'].filter(x=>x!==c);pool=[vcOpt(c==='I'?'II':'I',a),vcOpt(c,a?null:R(c==='II'?['one','all']:['one','mid','all'])),VC[R(cs.filter(x=>x!=='I'&&x!=='II'))||'mix'],vcOpt(c==='II'?'I':'II',null)];
    q=`Почему «${form}»? Какое это спряжение?`;qf=`Pourquoi « ${form} » ? Quelle conjugaison ?`;
    if(p.k==='fut'){q+=' (СВ: простое будущее = формы «настоящего»)';qf+=' (perfectif : futur simple = formes du « présent »)';}}
  else if(p.k==='fut'){ok=o('НСВ: составное будущее — быть (буду, будешь…) + инфинитив','Imperfectif : futur composé — быть (буду, будешь…) + infinitif','budushchee');
    pool=[o('СВ: простое будущее — спрягается как настоящее время','Perfectif : futur simple — se conjugue comme un présent','budushchee'),o('Будущее образуется приставкой по- (почитаю)','Le futur se forme avec le préfixe по- (почитаю)','budushchee'),o('Будущее = быть + причастие (буду прочитан)','Futur = быть + participe (буду прочитан)','passiv')];}
  else if(p.k==='past'){const m=v.past[0];const k=/(идти|йти)$/.test(v.w)?'sup':/ереть(ся)?$/.test(v.w)?'er':/нуть(ся)?$/.test(v.w)&&!/л(ся)?$/.test(m)?'nu':/л(ся)?$/.test(m)?'reg':'cons';
    ok=VP[k];pool=Object.keys(VP).filter(x=>x!==k).map(x=>VP[x]);}
  else if(p.k==='imp'){const m=String(v.imp[0]).split('/')[0].replace(/(ся|сь)$/,'');
    const k=/^(съ)?ешь$|^дай$|^ляг$|^(по)?езжай$/.test(m)?'irr':/(дава|става|знава)ть(ся)?$/.test(v.w)&&/вай$/.test(m)?'va':/[йь]$/.test(m)?(m.endsWith('й')?'j':'soft'):'i';
    ok=VI[k];pool=Object.keys(VI).filter(x=>x!==k).map(x=>VI[x]);}
  else if(p.k==='pap'){const k=/[уюы]щий(ся)?$/.test(form)?'papI':'papII';ok=VX[k];pool=[VX[k==='papI'?'papII':'papI'],VX.pastV,VX[k==='papI'?'pppI':'pppII']];}
  else if(p.k==='ppp'){const k=/омый$/.test(form)?'pppO':/емый$/.test(form)?'pppI':'pppII';ok=VX[k];pool=['pppI','pppII','pppO','papI'].filter(x=>x!==k).map(x=>VX[x]);}
  else if(p.k==='pastap'){const k=/вший(ся)?$/.test(form)?'pastV':'pastC';ok=VX[k];pool=[VX[k==='pastV'?'pastC':'pastV'],VX.papI,VX.nn];}
  else if(p.k==='pastpp'){const k=/тый$/.test(form)?'t':/[её]нный$/.test(form)&&!/(ать|ять)$/.test(v.w)?'enn':'nn';ok=VX[k];pool=['nn','enn','t','pppI'].filter(x=>x!==k).map(x=>VX[x]);}
  else if(p.k==='ger'){const g=form.replace(/сь$/,'');const k=v.asp==='i'?'gerI':/в(ши)?$/.test(g)?'gerP':/ши$/.test(g)?'gerPш':'gerPя';ok=VX[k];pool=['gerI','gerP','gerPя','gerPш'].filter(x=>x!==k).map(x=>VX[x]);}
  else return null;
  const opts=[ok,...SH(pool).filter((x,i,a)=>x.ru!==ok.ru&&a.findIndex(y=>y.ru===x.ru)===i).slice(0,3)];
  return {q,qf,ctx:`${v.w} · ${p.t||''} ${p.s||''}`,ctxF:'',opts:SH(opts),ok,card:ok.card};
}

/* ---------- aspect & motion pairs ---------- */
const PT={
 pre:o('Приставочная пара: СВ = приставка + НСВ (делать → сделать, читать → прочитать)','Paire préfixale : perfectif = préfixe + imperfectif (делать → сделать, читать → прочитать)','vid-obrazovanie'),
 yva:o('Суффиксальная пара: НСВ образован от СВ суффиксом -ыва-/-ива- (рассказать → рассказывать)','Paire suffixale : l’imperfectif dérive du perfectif par -ыва-/-ива- (рассказать → рассказывать)','vid-obrazovanie'),
 va:o('Суффиксальная пара: НСВ с суффиксом -ва- (дать → давать, встать → вставать)','Paire suffixale : imperfectif en -ва- (дать → давать, встать → вставать)','vid-obrazovanie'),
 ai:o('Суффиксальная пара: НСВ на -а-/-я-, СВ на -и- (решать — решить, получать — получить)','Paire suffixale : imperfectif en -а-/-я-, perfectif en -и- (решать — решить, получать — получить)','vid-obrazovanie'),
 nu:o('СВ с суффиксом -ну-: мгновенное или однократное действие (кричать — крикнуть, толкать — толкнуть, просыпаться — проснуться)','Perfectif en -ну- : action instantanée ou unique (кричать — крикнуть, просыпаться — проснуться)','vid-obrazovanie'),
 sup:o('Супплетивная пара: разные корни (брать — взять, говорить — сказать, класть — положить)','Paire supplétive : racines différentes (брать — взять, говорить — сказать, класть — положить)','vid-obrazovanie'),
 root:o('Пара с чередованием в корне (понимать — понять, умирать — умереть, начинать — начать)','Paire avec alternance radicale (понимать — понять, умирать — умереть, начинать — начать)','vid-obrazovanie'),
 sda:o('Не чистая видовая пара: способ действия (за- начинательный: захотеть, заплакать; по- ограничительный: подождать)','Pas une vraie paire aspectuelle : mode d’action (за- inchoatif : захотеть, заплакать ; по- délimitatif : подождать)','sposoby-dejstviya')};
const SUPP={возвращаться:1,брать:1,говорить:1,класть:1,ловить:1,садиться:1,ложиться:1,становиться:1};
const SDA={хотеть:1,любить:1,плакать:1,грустить:1,ждать:1,скучать:1,волноваться:1};
const ROOT={посылать:1,выбирать:1,подниматься:1,убегать:1,вешать:1,сажать:1,понимать:1,умирать:1,начинать:1,принимать:1,поднимать:1,снимать:1,отнимать:1,покупать:1,находить:1,приходить:1,уходить:1,входить:1,выходить:1,переходить:1,приезжать:1,уезжать:1,приносить:1,приводить:1,привозить:1,переводить:1,возвращаться:1,достигать:1,возрастать:1,падать:1,запрещать:1,посещать:1,обижать:1,обижаться:1};
function pairType(i,pf){pf=pf.split('/')[0];if(SUPP[i])return 'sup';if(SDA[i])return 'sda';if(/нуть(ся)?$/.test(pf)&&!/нуть/.test(i))return 'nu';if(ROOT[i])return 'root';
  const b=x=>x.replace(/(ся|сь)$/,'');if(b(pf).endsWith(b(i))&&b(pf)!==b(i))return 'pre';
  if(/ивать$/.test(b(i))&&/ить$/.test(b(pf)))return 'yva';if(b(i).replace(/вать$/,'ть')===b(pf))return 'va';if(/[ыи]вать(ся)?$/.test(i))return 'yva';if(/вать(ся)?$/.test(i))return 'va';return 'ai';}
function pairQ(it,p){
  if(p.tags&&p.tags[0]==='motion'){const uni=p.tags[1]==='unidirectional';const u=uni?p.w:p.a.split('/')[0],m=uni?p.a.split('/')[0]:p.w;
    const ok=o(`«${u}» — однонаправленный (одно направление, конкретное движение в данный момент); «${m}» — разнонаправленный (туда и обратно, повторение, движение вообще)`,
      `« ${u} » — unidirectionnel (un seul sens, déplacement concret en cours) ; « ${m} » — pluridirectionnel (aller-retour, répétition, déplacement en général)`,'dvizhenie-obzor');
    const pool=[o(`«${u}» — НСВ, «${m}» — СВ (видовая пара)`,`« ${u} » est imperfectif, « ${m} » perfectif (paire aspectuelle)`,'vid-obzor'),
      o(`«${u}» — разнонаправленный (туда и обратно), «${m}» — однонаправленный`,`« ${u} » est pluridirectionnel, « ${m} » unidirectionnel`,'dvizhenie-obzor'),
      o(`Разница только стилистическая: «${m}» — разговорный вариант «${u}»`,`Différence purement stylistique : « ${m} » est la variante familière de « ${u} »`,'stili')];
    return {q:`Чем различаются «${u}» и «${m}»?`,qf:`Quelle différence entre « ${u} » et « ${m} » ?`,ctx:'',ctxF:'',opts:SH([ok,...pool]),ok,card:ok.card};}
  const impfFirst=p.tags&&p.tags[1]==='imperfective';const i=impfFirst?p.w:p.a.split('/')[0],pf=impfFirst?p.a:p.w;
  const k=pairType(i,pf),ok=PT[k];
  const pool=SH(Object.keys(PT).filter(x=>x!==k).map(x=>PT[x])).slice(0,3);
  return {q:`Как образована пара «${i} — ${pf.split('/')[0]}»?`,qf:`Comment est formée la paire « ${i} — ${pf.split('/')[0]} » ?`,ctx:'',ctxF:'',opts:SH([ok,...pool]),ok,card:ok.card};
}

/* ---------- prepositions ---------- */
const PS={
 'без|1':o('отсутствие (без сахара)','absence (sans sucre)'),'для|1':o('назначение, цель, «для кого» (подарок для мамы)','destination, but (un cadeau pour maman)'),'до|1':o('предел в пространстве и времени (до дома, до обеда)','limite dans l’espace ou le temps (jusqu’à la maison, avant le déjeuner)'),
 'из|1':o('движение изнутри, происхождение, материал (из школы, из дерева)','sortie de l’intérieur, origine, matière (de l’école, en bois)'),'из-за|1':o('причина, обычно негативная; «из-за чего-то» (из-за дождя)','cause, souvent négative (à cause de la pluie)'),
 'из-под|1':o('движение из-под предмета; назначение тары (из-под стола, банка из-под мёда)','sortir de dessous ; récipient ayant contenu (de sous la table, pot à miel vide)'),'от|1':o('удаление от лица/предмета, источник, причина (от врача, от холода)','éloignement d’une personne/d’un objet, source, cause (de chez le médecin, de froid)'),
 'у|1':o('местонахождение около или у лица; обладание (у окна, у меня есть)','près de / chez quelqu’un ; possession (près de la fenêtre, j’ai)'),'около|1':o('близость в пространстве; приблизительность (около дома, около часа)','proximité ; approximation (près de la maison, environ une heure)'),
 'возле|1':o('близость, «рядом с» (возле дома)','proximité, « à côté de » (à côté de la maison)'),'вокруг|1':o('расположение или движение по кругу (вокруг озера)','autour de (autour du lac)'),'кроме|1':o('исключение или добавление (все, кроме него)','exception ou ajout (tous sauf lui)'),
 'после|1':o('следование во времени (после урока)','postériorité (après le cours)'),'против|1':o('противодействие, расположение напротив (против войны)','opposition (contre la guerre)'),'среди|1':o('нахождение в множестве, «посреди» (среди друзей)','au milieu d’un ensemble (parmi les amis)'),
 'мимо|1':o('движение, проходящее рядом (мимо дома)','mouvement passant à côté (devant la maison, sans s’arrêter)'),'вместо|1':o('замена (вместо брата)','substitution (à la place du frère)'),'напротив|1':o('расположение лицом к лицу (напротив школы)','en face de (en face de l’école)'),
 'внутри|1':o('нахождение внутри (внутри здания)','à l’intérieur de (à l’intérieur du bâtiment)'),'вдоль|1':o('движение или расположение по длине (вдоль реки)','le long de (le long de la rivière)'),'ради|1':o('цель или интерес, книжн. (ради детей)','but, intérêt, soutenu (pour le bien des enfants)'),
 'насчёт|1':o('тема, разг. (насчёт работы)','sujet, familier (au sujet du travail)'),'с (со)|1':o('движение с поверхности; исходный момент (с крыши, с утра)','depuis une surface ; point de départ (du toit, dès le matin)'),
 'с (со)|4':o('совместность, сопровождение (с другом, чай с лимоном)','accompagnement (avec un ami, thé au citron)'),'с (со)|3':o('приблизительная величина, разг. (с километр, ростом с отца)','grandeur approximative, familier (à peu près un kilomètre, grand comme son père)'),
 'к (ко)|2':o('направление к лицу или предмету; срок (к врачу, к пяти часам)','direction vers une personne/un objet ; échéance (chez le médecin, pour cinq heures)'),'благодаря|2':o('причина, обычно положительная (благодаря помощи)','cause, en général positive (grâce à l’aide)'),
 'вопреки|2':o('уступка: «наперекор» (вопреки запрету)','concession : « malgré, à l’encontre de » (malgré l’interdiction)'),'навстречу|2':o('движение в направлении приближающегося (навстречу другу)','mouvement à la rencontre de (à la rencontre de l’ami)'),'согласно|2':o('соответствие, офиц. (согласно закону)','conformité, administratif (conformément à la loi)'),
 'по|2':o('движение по поверхности, средство связи, основание, распределение (по улице, по телефону)','parcours d’une surface, moyen de communication, critère, distribution (dans la rue, par téléphone)'),
 'по|3':o('предел «включительно» (по пятое мая)','limite incluse (jusqu’au 5 mai inclus)'),'по|5':o('«после», книжн. (по приезде)','« après », soutenu (à l’arrivée)'),
 'в (во)|3':o('направление, «куда?» (в школу); время с днями недели (в среду)','direction, « où ? » (à l’école) ; jours de la semaine (mercredi)'),'в (во)|5':o('местонахождение, «где?» (в школе); время с месяцами, годами (в мае)','localisation, « où ? » sans mouvement (à l’école) ; mois, années (en mai)'),
 'на|3':o('направление на поверхность или в «открытое» место/мероприятие (на стол, на концерт)','direction vers une surface ou un lieu « ouvert »/un événement (sur la table, au concert)'),'на|5':o('местонахождение на поверхности или на мероприятии (на столе, на концерте)','localisation sur une surface ou à un événement (sur la table, au concert)'),
 'о (об, обо)|5':o('тема речи или мысли (о книге, об этом)','sujet de parole ou de pensée (à propos du livre)'),'о (об, обо)|3':o('соприкосновение, удар (удариться об стену)','contact, choc (se cogner contre le mur)'),
 'про|3':o('тема, разг. (про фильм)','sujet, familier (à propos du film)'),'через|3':o('пересечение пространства; время спустя (через улицу, через час)','traversée ; délai « dans » (de l’autre côté de la rue, dans une heure)'),
 'сквозь|3':o('проникновение сквозь препятствие (сквозь туман)','à travers un obstacle (à travers le brouillard)'),'за|3':o('направление «за» предмет; цель, обмен, срок (за дом, спасибо за помощь, за час)','direction derrière ; but, échange, durée d’accomplissement (derrière la maison, merci pour l’aide, en une heure)'),
 'за|4':o('местонахождение «за» предметом; цель «сходить за чем-то» (за домом, за хлебом)','localisation derrière ; aller chercher (derrière la maison, chercher du pain)'),'под|3':o('направление под предмет; приблизительное время (под стол, под утро)','direction sous ; moment approximatif (sous la table, vers le matin)'),
 'под|4':o('местонахождение под предметом (под столом)','localisation sous (sous la table)'),'над|4':o('расположение выше; объект деятельности (над столом, работать над проектом)','au-dessus ; objet d’une activité (au-dessus de la table, travailler sur un projet)'),
 'перед|4':o('расположение спереди; непосредственное предшествование (перед домом, перед уроком)','devant ; juste avant (devant la maison, avant le cours)'),'между|4':o('расположение в промежутке (между домами)','entre (entre les maisons)'),'между|1':o('«между» с Р. п. — книжн., устар. (между двух огней)','entre + génitif — livresque, vieilli (entre deux feux)'),
 'при|5':o('условие, присутствие, принадлежность (при свете, при детях, при университете)','circonstance, présence, rattachement (à la lumière, devant les enfants, rattaché à l’université)')};
function prepQ(it,p){
  const e=PREPS.find(x=>x[0]===p.w);if(!e)return null;const cs=[...e[1],...e[2]];const c=R(cs);const key=p.w+'|'+c;const ok=PS[key];if(!ok)return null;ok.card='predlogi-padezhi';
  const pool=SH(Object.keys(PS).filter(k=>k!==key&&!k.startsWith(p.w+'|')).map(k=>PS[k])).slice(0,2);
  const same=cs.filter(x=>x!==c).map(x=>PS[p.w+'|'+x]).filter(Boolean);
  const opts=[ok,...same,...pool].slice(0,4).map(x=>Object.assign({card:'predlogi-padezhi'},x));
  return {q:`Что выражает «${p.w.split(' ')[0]} + ${CS[c][0]}»?`,qf:`Qu’exprime « ${p.w.split(' ')[0]} + ${CS[c][1]} » ?`,ctx:'',ctxF:'',opts:SH(opts),ok:opts[0],card:'predlogi-padezhi'};
}

const GEN={noun:nounQ,adj:adjQ,pron:pronQ,verb:verbQ,pair:pairQ,prep:prepQ};
window.__whyGen=GEN;   /* used by the accuracy check (tools/ruth) */
let W=null;
function shellW(){try{for(let w=window;;w=w.parent){if(w.__dpGram)return w;if(w===w.parent)break;}}catch(e){}return null;}
function pickPrompt(){const ps=cur.prompts;const bad=ps.map((p,i)=>i).filter(i=>cur.res&&cur.res[i]===false);return ps[bad.length?R(bad):Math.floor(Math.random()*ps.length)];}
function render(){
  const old=document.getElementById('why');if(old)old.remove();W=null;
  if(!on()||!cur||!GEN[S.mode])return;
  let q=null;try{q=GEN[S.mode](cur.item,pickPrompt());}catch(e){q=null;}
  if(!q||!q.opts||q.opts.length<2)return;
  W={q,done:false};
  const h=`<section id="why" class="why" aria-label="Почему? · Pourquoi ?"><h3>Почему? <small>· Pourquoi ?</small></h3>
   <p class="wq" lang="ru">${E(q.q)}</p><p class="wqf" lang="fr">${E(q.qf)}</p>${q.ctx?`<p class="wctx"><span lang="ru">${E(q.ctx)}</span>${q.ctxF?` · <span lang="fr">${E(q.ctxF)}</span>`:''}</p>`:''}
   <div class="wopts">${q.opts.map((x,i)=>`<button type="button" class="wopt" data-wi="${i}"><kbd>${i+1}</kbd><span lang="ru">${E(x.ru)}</span><small lang="fr">${E(x.fr)}</small></button>`).join('')}</div>
   <div class="wfb" id="wfb" hidden></div></section>`;
  const fb=document.getElementById('fb');(fb||document.getElementById('sheet')).insertAdjacentHTML('afterend',h);
}
function answer(i){
  if(!W||W.done)return;W.done=true;const q=W.q,x=q.opts[i],ok=x===q.ok;
  document.querySelectorAll('#why .wopt').forEach((b,j)=>{b.disabled=true;if(q.opts[j]===q.ok)b.classList.add('ok');else if(j===i)b.classList.add('bad');});
  const f=document.getElementById('wfb');f.hidden=false;f.className='wfb '+(ok?'ok':'bad');
  const sh=shellW();
  f.innerHTML=`<b>${ok?'Верно · Exact':'Неверно · Inexact'}</b> — <span lang="ru">${E(q.ok.ru)}</span><br><small lang="fr">${E(q.ok.fr)}</small>`+
    (sh&&q.card?` <button type="button" class="wcard" data-card="${E(q.card)}">💡 Объяснение · Explication</button>`:'');
  try{const lg=(function(){try{for(let w=window;;w=w.parent){if(w.__dpLog)return w.__dpLog;if(w===w.parent)break;}}catch(e){}return null;})();
    const key='why|'+S.mode+'|'+q.ok.ru.slice(0,60);
    if(lg){if(ok)lg.right({f:'ru',k:key});else lg.wrong({f:'ru',k:key,q:q.q+(q.ctx?' · '+q.ctx:''),a:q.opts.indexOf(q.ok),opts:q.opts.map(o=>o.ru),y:i,ty:'why',tl:'Почему? · Pourquoi ?',src:'Грамматика · Почему?',ex:q.ok.fr});}}catch(e){}
  try{const T=PG.why||(PG.why={n:0,c:0,by:{}});T.n++;if(ok)T.c++;const b=T.by[S.mode]||(T.by[S.mode]={n:0,c:0});b.n++;if(ok)b.c++;pSave();}catch(e){}
  const go=document.getElementById('go');if(go)go.focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#why .wopt');if(b){answer(+b.dataset.wi);return;}
  const c=e.target.closest&&e.target.closest('#why .wcard');if(c){const sh=shellW();try{sh.__dpGram.go(c.dataset.card);}catch(z){}return;}
  const t=e.target.closest&&e.target.closest('[data-why]');if(t){S.why=!on();save();renderSettings();}});
window.addEventListener('keydown',e=>{if(!W||W.done||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  const n=+e.key;if(n>=1&&n<=W.q.opts.length){e.preventDefault();e.stopImmediatePropagation();answer(n-1);}},true);
const _check=check;check=function(){const was=cur&&cur.checked;_check.apply(this,arguments);if(cur&&cur.checked&&!was)render();};
const _rs=renderSettings;renderSettings=function(){_rs.apply(this,arguments);if(S.mode==='miss'||S.mode==='prog')return;const b=document.getElementById('settings-body');if(!b||!GEN[S.mode])return;
  b.insertAdjacentHTML('afterbegin',`<div class="grp"><h3>Почему? · Pourquoi ?</h3><div class="chips"><button class="chip" data-why="1" aria-pressed="${on()}">Вопрос о правиле после ответа · Question sur la règle après la réponse</button></div></div>`);};
if(typeof progHtml==='function'){const _ph=progHtml;progHtml=function(){let h=_ph.apply(this,arguments);const T=PG.why||{n:0,c:0,by:{}};
  const L={noun:'Существительные',adj:'Прилагательные',pron:'Местоимения',verb:'Глаголы',pair:'Пары',prep:'Предлоги'};
  const rows=Object.keys(T.by||{}).filter(k=>T.by[k].n).map(k=>`<tr><th>${L[k]||k}</th><td>${T.by[k].c} / ${T.by[k].n}</td><td>${Math.round(100*T.by[k].c/T.by[k].n)}%</td></tr>`).join('');
  const sec=`<section class="sect"><h3>Теория · Théorie <small style="font-weight:500;color:var(--muted)">— вопросы «Почему?» · questions « Pourquoi ? »</small></h3>`+
   (T.n?`<p>${T.c} / ${T.n} · <b>${Math.round(100*T.c/T.n)}%</b></p><div class="tbl-wrap"><table><tbody>${rows}</tbody></table></div>`:'<p class="muted">Ещё нет ответов · Pas encore de réponses.</p>')+
   `<p class="muted">Практика (формы) считается отдельно, выше · La pratique (formes) est comptée à part, ci-dessus.</p></section>`;
  const i=h.indexOf('<section class="sect">');return i<0?h+sec:h.slice(0,i)+sec+h.slice(i);};}
const _ni=newItem;newItem=function(){const o=document.getElementById('why');if(o)o.remove();W=null;return _ni.apply(this,arguments);};
const css=`.why{margin-top:12px;border:1.5px solid var(--line);border-left:4px solid var(--accent);border-radius:12px;padding:10px 12px;background:var(--bg,transparent)}
.why h3{margin:0 0 4px;font-size:1rem}.why h3 small{color:var(--muted);font-weight:500}.why .wq{margin:2px 0;font-weight:600}.why .wqf,.why .wctx{margin:0 0 6px;color:var(--muted);font-size:.9rem}
.wopts{display:grid;gap:6px}.wopt{appearance:none;text-align:left;position:relative;border:1.5px solid var(--line);background:var(--sheet,var(--bg));color:var(--ink);border-radius:10px;padding:7px 10px 7px 30px;cursor:pointer;font:inherit;line-height:1.3}
.wopt kbd{position:absolute;left:9px;top:8px;font:600 11px ui-monospace,monospace;color:var(--muted)}.wopt small{display:block;color:var(--muted);font-size:.82rem;margin-top:2px}
.wopt.ok{border-color:#2e9b5b;background:color-mix(in srgb,#2e9b5b 14%,transparent)}.wopt.bad{border-color:#d0493a;background:color-mix(in srgb,#d0493a 14%,transparent)}.wopt:disabled{cursor:default}
.wfb{margin-top:8px;padding:8px 10px;border-radius:10px;font-size:.95rem}.wfb.ok{background:color-mix(in srgb,#2e9b5b 14%,transparent)}.wfb.bad{background:color-mix(in srgb,#d0493a 14%,transparent)}.wfb small{color:var(--muted)}
.wcard{appearance:none;border:1.5px solid var(--line);background:none;color:var(--accent);border-radius:8px;padding:3px 8px;margin-top:6px;cursor:pointer;font:600 .85rem system-ui,sans-serif}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
try{renderSettings();}catch(e){}
})();
