/* ===== Phrases: save useful phrases and constructions from the listening transcripts =====
   Loaded into every listening drill (听力, 听力 2, 电话, 播客, 雾中信, Deutsch Hören, Аудирование).
   - Phrase mode (⧉ button or F): tap the words of a phrase, also words that are apart (fängt … an, 越…越);
     Shift+click selects a range, ↔ fills the gaps.
   - Saved with the whole sentence, its audio, translation, source, an editable match pattern, meaning, type and note.
   - Where else?: every line in every listening of that language with the same construction (word forms via lemmas).
   - Practice: gap fill, same phrase in a new sentence, build the sentence, translate into it, write your own;
     spaced repetition like the word cards (3× right when new or missed, then 1, 3, 7, 14, 30, 60, 120 days).
   - My phrases: list with type / recording filters, Anki export (CSV, or zip with audio clips).
   One shared store per language ("drillpack:phrases:zh|de|ru"), synced like the rest of the bundle. */
(function(){
'use strict';
if(window.__phr)return;
const APP=String(window.PHR_APP||window.__dpFID||'');
const ZHAPPS={zhl:'听力',zhl2:'听力 2',zhmy:'电话',zhpod:'播客',zhfog:'雾中信',zhalien:'外星人'};
const LANG=ZHAPPS[APP]?'zh':APP==='dehoer'?'de':APP==='rul'?'ru':null;
if(!LANG)return;
const UI=LANG==='zh'?'en':LANG==='de'?'de':'fr';
const ZH=LANG==='zh';

/* ---------------- words of the interface ---------------- */
const S={
en:{fab:'Phrase',deck:'My phrases',hint:'Tap the words of a phrase. Words can be apart (越…越). Shift+click: a range.',join:'↔ Fill gaps',save:'Save',where:'Where else?',clear:'Clear',done:'Done',
 phrase:'Phrase',match:'Match pattern',matchHelp:'What “Where else?” looks for. … = a gap, / = alternatives, * = any ending.',meaning:'Meaning',note:'Note',type:'Type',looks:'Looks like',saved:'Saved to My phrases',cancel:'Cancel',
 review:'Review',list:'List',search:'Search',due:'due',none:'No phrases yet. In a listening, turn on Phrase mode (⧉ or F), tap the words of a phrase and save it.',start:'Start',cards:'Cards',formats:'Practise',
 fMix:'Mixed',fGap:'Gap fill',fNew:'Same phrase, new sentence',fBuild:'Build the sentence',fTr:'Translate into it',fOwn:'Write your own',check:'Check',next:'Next ›',again:'Again',knew:'Knew it',show:'Show answer',
 typeIt:'⌨ Type',tilesIt:'▦ Tiles',right:'✓ Right',wrong:'Not quite',answer:'Answer',exact:'Same construction',loose:'Same words, other order or spread out',noHits:'No matches in the listenings.',more:'Show more',
 saveThis:'＋ Save this',edit:'Edit',del:'Delete',delQ:'Delete this phrase?',csv:'⬇ Anki (CSV)',zip:'⬇ Anki with audio (zip)',cutting:'Cutting audio clips…',allTypes:'All types',allSrc:'All recordings',
 filter:'Filter phrases',searchPh:'e.g. 越…越 or 一边/一面…一边/一面',searchHelp:'Type a construction to find it in every listening: … = gap, / = alternatives.',own:'Your sentences',ownPh:'Write a sentence with this phrase',
 uses:'✓ Your sentence uses the phrase.',notUses:'The phrase was not found in your sentence. Check it against the examples.',examples:'Examples',trPrompt:'Say or write this, using the phrase:',fromOther:'From another recording',
 roundDone:'Round done',of:'of',close:'Close',zeroDue:'Nothing due right now.',newN:'new',isNew:'new',learning:'learning',inDays:'next in',days:'d',today:'today',tapTiles:'Tap the tiles in order.',
 listenFill:'Listen and fill the gap.',buildIt:'Listen and build the sentence.',yourTry:'Your answer',write:'Write',tr:'Translation',src:'Source',playLine:'▶ Line',noTr:'No translation for this sentence: try another format.',
 zipNote:'Unzip, copy the files in media/ into Anki’s media folder (Tools → Check Media → View Files), then import phrases.csv.',hits:'matches',selN:'words selected',dueN:'due',total:'phrases',
 t:{colloc:'Collocation',idiom:'Idiom',conn:'Connector',vprep:'Verb + preposition',gov:'Case government',part:'Particle',gram:'Grammar pattern',other:'Other'}},
de:{fab:'Phrase',deck:'Meine Phrasen',hint:'Tippe die Wörter einer Wendung an, auch getrennte (fängt … an). Shift+Klick: ein Bereich.',join:'↔ Lücken füllen',save:'Speichern',where:'Wo noch?',clear:'Leeren',done:'Fertig',
 phrase:'Wendung',match:'Suchmuster',matchHelp:'Wonach „Wo noch?“ sucht. … = Lücke, / = Alternativen, * = beliebige Endung.',meaning:'Bedeutung',note:'Notiz',type:'Art',looks:'Sieht aus wie',saved:'In „Meine Phrasen“ gespeichert',cancel:'Abbrechen',
 review:'Wiederholen',list:'Liste',search:'Suchen',due:'fällig',none:'Noch keine Phrasen. Schalte beim Hören den Phrasenmodus ein (⧉ oder F), tippe die Wörter an und speichere sie.',start:'Los',cards:'Karten',formats:'Übung',
 fMix:'Gemischt',fGap:'Lückentext',fNew:'Gleiche Wendung, neuer Satz',fBuild:'Satz bauen',fTr:'Übersetzen mit der Wendung',fOwn:'Eigener Satz',check:'Prüfen',next:'Weiter ›',again:'Nochmal',knew:'Gewusst',show:'Lösung zeigen',
 typeIt:'⌨ Tippen',tilesIt:'▦ Kacheln',right:'✓ Richtig',wrong:'Nicht ganz',answer:'Lösung',exact:'Gleiche Konstruktion',loose:'Gleiche Wörter, andere Reihenfolge oder verteilt',noHits:'Keine Treffer in den Hörtexten.',more:'Mehr zeigen',
 saveThis:'＋ Speichern',edit:'Bearbeiten',del:'Löschen',delQ:'Diese Phrase löschen?',csv:'⬇ Anki (CSV)',zip:'⬇ Anki mit Audio (zip)',cutting:'Audioclips werden geschnitten…',allTypes:'Alle Arten',allSrc:'Alle Aufnahmen',
 filter:'Phrasen filtern',searchPh:'z. B. freuen … auf oder je … desto/umso',searchHelp:'Gib eine Konstruktion ein, um sie in allen Hörtexten zu finden: … = Lücke, / = Alternativen, * = Endung.',own:'Deine Sätze',ownPh:'Schreib einen Satz mit dieser Wendung',
 uses:'✓ Dein Satz enthält die Wendung.',notUses:'Die Wendung wurde in deinem Satz nicht erkannt. Vergleiche mit den Beispielen.',examples:'Beispiele',trPrompt:'Sag oder schreib das mit der Wendung:',fromOther:'Aus einer anderen Aufnahme',
 roundDone:'Runde fertig',of:'von',close:'Schließen',zeroDue:'Gerade nichts fällig.',newN:'neu',isNew:'neu',learning:'lernen',inDays:'wieder in',days:'T',today:'heute',tapTiles:'Tippe die Kacheln der Reihe nach an.',
 listenFill:'Hör zu und füll die Lücke.',buildIt:'Hör zu und bau den Satz.',yourTry:'Deine Antwort',write:'Schreiben',tr:'Übersetzung',src:'Quelle',playLine:'▶ Zeile',noTr:'Für diesen Satz gibt es keine Übersetzung: trag eine Bedeutung ein oder wähle eine andere Übung.',
 zipNote:'Entpacken, die Dateien aus media/ in Ankis Medienordner kopieren (Extras → Medien prüfen → Dateien anzeigen), dann phrases.csv importieren.',hits:'Treffer',selN:'Wörter gewählt',dueN:'fällig',total:'Phrasen',
 t:{colloc:'Kollokation',idiom:'Redewendung',conn:'Konnektor',vprep:'Verb + Präposition',gov:'Rektion (Kasus)',part:'Partikel',gram:'Grammatikmuster',other:'Sonstiges'}},
fr:{fab:'Expression',deck:'Mes expressions',hint:'Touchez les mots d’une expression, même séparés (не только … но и). Maj+clic : une plage.',join:'↔ Combler',save:'Enregistrer',where:'Où ailleurs ?',clear:'Effacer',done:'Fini',
 phrase:'Expression',match:'Motif de recherche',matchHelp:'Ce que « Où ailleurs ? » cherche. … = trou, / = variantes, * = n’importe quelle terminaison.',meaning:'Sens',note:'Note',type:'Type',looks:'Ressemble à',saved:'Ajoutée à Mes expressions',cancel:'Annuler',
 review:'Réviser',list:'Liste',search:'Chercher',due:'à revoir',none:'Aucune expression pour l’instant. Dans une leçon, activez le mode expression (⧉ ou F), touchez les mots et enregistrez.',start:'Commencer',cards:'Cartes',formats:'Exercice',
 fMix:'Mélangé',fGap:'Texte à trous',fNew:'Même expression, autre phrase',fBuild:'Reconstruire la phrase',fTr:'Traduire avec l’expression',fOwn:'Votre propre phrase',check:'Vérifier',next:'Suivant ›',again:'À revoir',knew:'Je savais',show:'Voir la réponse',
 typeIt:'⌨ Taper',tilesIt:'▦ Tuiles',right:'✓ Juste',wrong:'Pas tout à fait',answer:'Réponse',exact:'Même construction',loose:'Mêmes mots, autre ordre ou dispersés',noHits:'Aucune occurrence dans les leçons.',more:'Voir plus',
 saveThis:'＋ Enregistrer',edit:'Modifier',del:'Supprimer',delQ:'Supprimer cette expression ?',csv:'⬇ Anki (CSV)',zip:'⬇ Anki avec audio (zip)',cutting:'Découpage des extraits audio…',allTypes:'Tous les types',allSrc:'Toutes les leçons',
 filter:'Filtrer',searchPh:'ex. не только … но и, заниматься',searchHelp:'Tapez une construction pour la trouver dans toutes les leçons : … = trou, / = variantes, * = terminaison.',own:'Vos phrases',ownPh:'Écrivez une phrase avec cette expression',
 uses:'✓ Votre phrase contient l’expression.',notUses:'L’expression n’a pas été reconnue dans votre phrase. Comparez avec les exemples.',examples:'Exemples',trPrompt:'Dites ou écrivez ceci avec l’expression :',fromOther:'D’une autre leçon',
 roundDone:'Série terminée',of:'sur',close:'Fermer',zeroDue:'Rien à revoir pour l’instant.',newN:'nouvelles',isNew:'nouvelle',learning:'en cours',inDays:'dans',days:'j',today:'aujourd’hui',tapTiles:'Touchez les tuiles dans l’ordre.',
 listenFill:'Écoutez et complétez.',buildIt:'Écoutez et reconstruisez la phrase.',yourTry:'Votre réponse',write:'Écrire',tr:'Traduction',src:'Source',playLine:'▶ Phrase',noTr:'Pas de traduction pour cette phrase : choisissez un autre exercice.',
 zipNote:'Décompressez, copiez les fichiers de media/ dans le dossier médias d’Anki (Outils → Vérifier les médias → Voir les fichiers), puis importez phrases.csv.',hits:'occurrences',selN:'mots choisis',dueN:'à revoir',total:'expressions',
 t:{colloc:'Collocation',idiom:'Expression figée',conn:'Connecteur',vprep:'Verbe + préposition',gov:'Rection (cas)',part:'Particule',gram:'Structure grammaticale',other:'Autre'}}
}[UI];
const TAGS=['colloc','idiom','conn','vprep','gov','part','gram','other'];
const LANGNAME={zh:'中文',de:'Deutsch',ru:'Русский'}[LANG];
const DECKBASE={zh:'Phrases',de:'Phrasen',ru:'Expressions'}[LANG];

/* ---------------- built-in constructions, suggested when your selection matches ---------------- */
const KP={
zh:[['越…越','越…越… the more … the more','conn'],['越来越','越来越 more and more','gram'],['一边/一面…一边/一面','一边…一边… doing two things at once','conn'],['一…就','一…就… as soon as','conn'],
 ['不但/不仅/不光…而且/还/也','不但…而且… not only … but also','conn'],['虽然/尽管…但是/可是/但/却/还是','虽然…但是… although','conn'],['因为…所以','因为…所以… because … so','conn'],['如果/要是/假如…就/那','如果…就… if … then','conn'],
 ['只要…就','只要…就… as long as','conn'],['只有…才','只有…才… only if','conn'],['既…又/也','既…又… both … and','conn'],['又…又','又…又… both … and','conn'],['连…都/也','连…都/也… even','gram'],['除了…以外/之外/外','除了…以外 apart from','gram'],
 ['不是…而是','不是…而是… not … but','conn'],['不管/无论/不论…都/也','不管/无论…都… no matter','conn'],['即使/就算/哪怕…也','即使…也… even if','conn'],['宁可/宁愿…也','宁可…也… would rather','conn'],['与其…不如','与其…不如… rather than … better','conn'],
 ['对…来说','对…来说 as far as … is concerned','gram'],['跟/和/与…一样','跟…一样 the same as','gram'],['比…更/还','比…更/还… even more than','gram'],['是…的','是…的 stressing when / where / how','gram'],['把','把 + object + verb + result','gram'],
 ['被/让/叫','被 / 让 / 叫 passive','gram'],['在…上','在…上 in terms of, on','gram'],['在…中','在…中 in, among, in the course of','gram'],['在…下','在…下 under (conditions)','gram'],['为了','为了 in order to','conn'],['于是','于是 so, thereupon','conn'],
 ['甚至','甚至 even, to the point that','conn'],['看起来/看上去','看起来 it looks like','colloc'],['说不定','说不定 maybe, perhaps','idiom'],['不得不','不得不 have no choice but to','gram'],['难怪','难怪 no wonder','idiom'],['起来','V + 起来 start / when doing / it seems','part'],
 ['下去','V + 下去 keep on doing','part'],['下来','V + 下来 settle, come down, be kept','part'],['出来','V + 出来 out, come up with, make out','part'],['才','才 only then, not until','part'],['吧','吧 suggestion / supposition','part'],['呢','呢 what about / still','part'],
 ['嘛','嘛 it’s obvious','part'],['而已/罢了','而已 / 罢了 that’s all','part'],['得','V + 得 + complement','gram'],['着','V + 着 ongoing state','part'],['过','V + 过 have done before','part'],['了','了 completion / change','part'],['还没…呢','还没…呢 not yet','gram'],['快要/就要/快…了','快…了 about to','gram'],['别…了','别…了 stop doing','gram'],['有点儿/有点','有点儿 + adj: a bit (complaint)','gram'],['一点儿也/一点儿都/一点也/一点都','一点儿也不 not at all','gram'],['没有…那么/没有…这么','A 没有 B 那么 + adj: not as … as','gram'],['一天比一天','一天比一天 day by day','gram'],['不是…吗','不是…吗？ surely / I thought …','gram'],['难道…吗','难道…吗？ don’t tell me …','gram'],['先…再/先…然后','先…再… first … then','conn'],['既然…就','既然…就… since … then','conn'],['要么…要么','要么…要么… either … or','conn'],['不是…就是','不是…就是… if not … then …','conn'],['免得/省得','免得 so as not to','conn'],['从…到','从…到… from … to','gram'],['差点儿/差点/差一点','差点儿 nearly','gram'],['要不','要不 how about … (instead)','gram'],['不如','不如 might as well','gram'],['不了','V 不了 can’t (manage)','gram'],['不起','V 不起 can’t afford','gram'],['还好/幸好','还好 / 幸好 luckily','part'],['算了','算了 forget it','part']],
de:[['sich/mich/dich/uns/euch freuen … auf','sich freuen auf + Akk','vprep','any'],['sich/mich/dich/uns/euch freuen … über','sich freuen über + Akk','vprep','any'],['warten auf','warten auf + Akk','vprep','any'],['denken an','denken an + Akk','vprep','any'],
 ['sich/mich/dich/uns/euch interessieren für','sich interessieren für + Akk','vprep','any'],['sich/mich/dich/uns/euch erinnern an','sich erinnern an + Akk','vprep','any'],['angst vor','Angst haben vor + Dat','vprep','any'],['abhängen/abhängig von','abhängen von + Dat','vprep','any'],
 ['sich/mich/dich/uns/euch kümmern um','sich kümmern um + Akk','vprep','any'],['es gehen um','es geht um + Akk','idiom','any'],['sich/mich/dich/uns/euch beschäftigen mit','sich beschäftigen mit + Dat','vprep','any'],['sich/mich/dich/uns/euch gewöhnen an','sich gewöhnen an + Akk','vprep','any'],
 ['nachdenken über','nachdenken über + Akk','vprep','any'],['sprechen/reden über','sprechen über + Akk','vprep','any'],['bestehen aus','bestehen aus + Dat','vprep','any'],['sich/mich/dich/uns/euch entscheiden für','sich entscheiden für + Akk','vprep','any'],
 ['achten auf','achten auf + Akk','vprep','any'],['teilnehmen an','teilnehmen an + Dat','vprep','any'],['sich/mich/dich/uns/euch beschweren über','sich beschweren über + Akk','vprep','any'],['sich/mich/dich/uns/euch konzentrieren auf','sich konzentrieren auf + Akk','vprep','any'],
 ['rolle spielen','eine Rolle spielen','colloc','any'],['entscheidung treffen','eine Entscheidung treffen','colloc','any'],['kauf nehmen','in Kauf nehmen','idiom','any'],['verfügung stehen/stellen','zur Verfügung stehen / stellen','colloc','any'],
 ['frage kommen','in Frage kommen','idiom','any'],['kommen darauf an','es kommt darauf an','idiom','any'],['je … desto/umso','je … desto / umso','conn'],['nicht nur … sondern','nicht nur … sondern auch','conn'],['sowohl … als','sowohl … als auch','conn'],
 ['weder … noch','weder … noch','conn'],['entweder … oder','entweder … oder','conn'],['zwar … aber','zwar … aber','conn'],['um … zu','um … zu + Infinitiv','conn'],['ohne … zu','ohne … zu + Infinitiv','conn'],['statt/anstatt … zu','(an)statt … zu + Infinitiv','conn'],
 ['im gegensatz zu','im Gegensatz zu + Dat','conn'],['im vergleich zu/mit','im Vergleich zu + Dat','conn'],['auf jeden fall','auf jeden Fall','idiom'],['vor allem','vor allem','idiom'],['in bezug auf','in Bezug auf + Akk','colloc'],
 ['trotzdem','trotzdem','conn'],['obwohl','obwohl + Nebensatz','conn'],['damit','damit + Nebensatz','conn'],['sodass','sodass','conn'],['allerdings','allerdings','conn'],['eigentlich','eigentlich (Partikel)','part'],['halt','halt (Partikel)','part'],['ja','ja (Partikel)','part'],['doch','doch (Partikel)','part'],['mal','mal (Partikel)','part']],
ru:[['не только … но и','не только …, но и …','conn'],['как … так и','как …, так и …','conn'],['ни … ни','ни … ни …','conn'],['либо … либо','либо … либо …','conn'],['если … то','если …, то …','conn'],['чем … тем','чем …, тем …','conn'],['так как','так как','conn'],
 ['потому что','потому что','conn'],['несмотря на','несмотря на + acc.','gov'],['в течение','в течение + gén.','gov'],['по сравнению с','по сравнению с + instr.','gov'],['в связи с','в связи с + instr.','gov'],['с точки зрения','с точки зрения + gén.','colloc'],
 ['речь идти о/об/обо','речь идёт о + prép.','idiom','any'],['иметь в виду','иметь в виду','idiom','any'],['играть роль','играть роль','colloc','any'],['принимать/принять участие','принимать участие в + prép.','colloc','any'],
 ['обращать/обратить внимание','обращать внимание на + acc.','colloc','any'],['зависеть от','зависеть от + gén.','gov','any'],['бояться','бояться + gén.','gov'],['заниматься/заняться','заниматься + instr.','gov'],['интересоваться','интересоваться + instr.','gov'],
 ['благодаря','благодаря + dat.','gov'],['вместо того чтобы','вместо того чтобы','conn'],['для того чтобы','для того чтобы','conn'],['до тех пор пока','до тех пор, пока','conn'],['по крайней мере','по крайней мере','idiom'],['в том числе','в том числе','idiom'],
 ['на самом деле','на самом деле','idiom'],['тем не менее','тем не менее','conn'],['так называемый','так называемый','colloc'],['с одной стороны','с одной стороны','conn'],['с другой стороны','с другой стороны','conn'],
 ['иметь отношение','иметь отношение к + dat.','colloc','any'],['оказываться/оказаться','оказаться (+ instr.)','gram'],['являться/явиться','являться + instr.','gov'],['становиться/стать','становиться + instr.','gov'],['в результате','в результате + gén.','gov'],
 ['в отличие от','в отличие от + gén.','gov'],['что касаться','что касается + gén.','idiom'],['дело в том','дело в том, что','idiom'],['вряд ли','вряд ли','idiom'],['всё-таки/все-таки','всё-таки','part'],['же','же (particule)','part'],['ведь','ведь (particule)','part'],['даже','даже','part']]
}[LANG].map(k=>({m:k[0],label:k[1],tag:k[2],mode:k[3]||'seq'}));

/* ---------------- helpers ---------------- */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GAP=ZH?'…':' … ';
const normT=s=>{s=String(s||'').toLowerCase();if(LANG==='ru')s=s.replace(/ё/g,'е');return s.replace(/[^\p{L}\p{N}*\-']/gu,'')};
const normA=s=>{s=String(s||'').toLowerCase();if(LANG==='ru')s=s.replace(/ё/g,'е');return s.replace(/[^\p{L}\p{N}]/gu,'')};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
const INT=[1,3,7,14,30,60,120];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function toast(m){let t=$('#phrToast');if(!t){t=document.createElement('div');t.id='phrToast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------------- storage: one shared, synced key per language ---------------- */
const REAL=(()=>{try{for(let w=window;;w=w.parent){if(w.__dpStore)return w.__dpStore;if(w===w.parent)break}}catch(e){}try{if(window.top.__dpStore)return window.top.__dpStore}catch(e){}
  try{return Object.getOwnPropertyDescriptor(Window.prototype,'localStorage')?Object.getOwnPropertyDescriptor(Window.prototype,'localStorage').get.call(window):window.localStorage}catch(e){return null}})();
const KEY='drillpack:phrases:'+LANG;
function load(){try{const o=JSON.parse(REAL.getItem(KEY)||'{}');return o&&o.items?o:{v:1,items:{}}}catch(e){return {v:1,items:{}}}}
function saveAll(o){try{REAL.setItem(KEY,JSON.stringify(o))}catch(e){toast('⚠ '+e.message)}refreshBadge();markSaved()}
function put(rec){const o=load();o.items[rec.id]=rec;saveAll(o)}
function drop(id){const o=load();delete o.items[id];saveAll(o)}
function all(){return Object.values(load().items).sort((a,b)=>(b.added||0)-(a.added||0))}
const isDue=r=>!r.srs||r.srs.need>0||r.srs.due<=dayNo();

/* ---------------- adapters: how each listening drill shows its lines ---------------- */
/* the drill's own top-level values (no eval: the page's security policy forbids it) */
function g(name){try{if(window.__dePhr)return window.__dePhr[name];if(name==='part')return typeof part!=='undefined'?part:undefined}catch(e){}return undefined}
const R=()=>window.__ruPhr||null;
const AD={
 zh:{
  word:'#main .w',
  line:w=>w.closest('.ln[data-hz]'),
  idx:(w,ln)=>$$('.w',ln).indexOf(w),
  info(ln){const part=g('part');if(!part)return null;const text=ln.dataset.hz,toks=[];let cur=0;
    $$('.w',ln).forEach(w=>{const x=w.textContent;let a=text.indexOf(x,cur);if(a<0)a=cur;toks.push({a,b:a+x.length,w:x,f:x,l:x});cur=a+x.length});
    const pid=part.id,ao=typeof AO==='function'?AO(pid):0,s=+ln.dataset.s,e=+ln.dataset.e;
    return {app:APP,pid,pt:part.zh,sub:part.title,t:text,py:ln.dataset.py||'',tr:ln.dataset.en||'',toks,clip:{u:ZHL_AUDIO(pid),s:ao+s,e:ao+e}}},
  lines(){return $$('#main .ln[data-hz]')},
  key:ln=>ln.dataset.hz,
  pid:()=>{const p=g('part');return p&&p.id}},
 de:{
  word:'#main .w',
  line:w=>w.closest('.ln[data-k]'),
  idx:(w,ln)=>$$('.w',ln).indexOf(w),
  info(ln){const part=g('part'),L=(g('LINES')||[])[+ln.dataset.k];if(!part||!L)return null;
    return {app:APP,pid:part.id,pt:part.title,sub:[part.ex,part.group].filter(Boolean).join(' · '),t:L.t,py:'',tr:'',toks:deToks(L.t),clip:{u:'audio-de/'+part.id+'.webm',s:L.s,e:L.e}}},
  lines(){return $$('#main .ln[data-k]')},
  key:ln=>{const L=(g('LINES')||[])[+ln.dataset.k];return L&&L.t},
  pid:()=>{const p=g('part');return p&&p.id}},
 ru:{
  word:'#text .w',
  line:w=>w.closest('.s'),
  idx:w=>+w.dataset.k,
  info(ln){const r=R(),L=r&&r.L;if(!L)return null;const s=L.sents[+ln.dataset.i];if(!s)return null;
    return {app:APP,pid:L.id,pt:L.title,sub:'Leçon '+L.n+(L.titleFr?' · '+L.titleFr:''),t:s.ru,py:'',tr:s.fr||'',toks:ruToks(s,L),clip:{u:'audio-ru/'+L.id+'.mp3',s:s.s,e:s.e,mp3:1}}},
  lines(){return $$('#text .s')},
  key:ln=>{const r=R(),L=r&&r.L,s=L&&L.sents[+ln.dataset.i];return s&&s.ru},
  pid:()=>{const r=R();return r&&r.L&&r.L.id}}
}[LANG];
const DEWRE=/[A-Za-zÄÖÜäöüßéèàç]+(?:[-'][A-Za-zÄÖÜäöüßéèàç]+)*/g;
let DELEX=null;
function deLemma(w){const lex=DELEX||(g('LEX')&&g('LEX').f?g('LEX'):null);if(!lex)return w;const f=lex.f||{},G=lex.g||{};
  return f[w]||f[w.toLowerCase()]||(G[w]?w:null)||(G[w.toLowerCase()]?w.toLowerCase():null)||w}
function deToks(t){const out=[];let m;DEWRE.lastIndex=0;while((m=DEWRE.exec(t))){out.push({a:m.index,b:m.index+m[0].length,w:m[0],f:normT(m[0]),l:normT(deLemma(m[0]))})}return out}
function ruToks(s,L){return s.w.map(w=>{const x=s.ru.slice(w[0],w[1]),f=L.forms[w[4]];return {a:w[0],b:w[1],w:x,f:normT(x),l:normT(f?f[1]:x)}})}

/* ---------------- matching ---------------- */
function parseM(m){const runs=String(m||'').split(/\s*(?:…|\.\.\.)\s*/).map(x=>x.trim()).filter(Boolean);
  if(ZH)return runs.map(r=>r.replace(/\s+/g,'').split('/').filter(Boolean));
  return runs.map(r=>r.split(/\s+/).map(t=>t.split('/').map(normT).filter(Boolean)).filter(a=>a.length))}
function tokOk(t,alts){for(const a of alts){if(a.endsWith('*')){const st=a.slice(0,-1);if(st&&(t.f.startsWith(st)||t.l.startsWith(st)))return true}else if(t.f===a||t.l===a)return true}return false}
/* returns char ranges [[a,b],…] or null. mode: seq (runs in order; words of a run side by side), any (all words, any order) */
function matchText(text,toks,P,mode){
  if(!P.length)return null;
  if(ZH){
    if(mode==='any'){const out=[];for(const alts of P){let hit=null;for(const a of alts){let p=text.indexOf(a);while(p>=0&&out.some(([x,y])=>p<y&&p+a.length>x))p=text.indexOf(a,p+1);if(p>=0){hit=[p,p+a.length];break}}if(!hit)return null;out.push(hit)}return out.sort((x,y)=>x[0]-y[0])}
    const rec=(ri,from,prev)=>{if(ri===P.length)return [];for(const a of P[ri]){let p=text.indexOf(a,from);while(p>=0){if(ri>0&&p-prev>24)break;const r=rec(ri+1,p+a.length,p+a.length);if(r)return [[p,p+a.length]].concat(r);p=text.indexOf(a,p+1)}}return null};
    return rec(0,0,0)}
  if(!toks||!toks.length)return null;
  if(mode==='any'){const flat=[].concat(...P),used=new Set(),out=[];for(const alts of flat){let k=-1;for(let i=0;i<toks.length;i++)if(!used.has(i)&&tokOk(toks[i],alts)){k=i;break}if(k<0)return null;used.add(k);out.push([toks[k].a,toks[k].b])}return out.sort((x,y)=>x[0]-y[0])}
  const runAt=(run,i)=>{if(i+run.length>toks.length)return false;for(let j=0;j<run.length;j++)if(!tokOk(toks[i+j],run[j]))return false;return true};
  const rec=(ri,from,prev)=>{if(ri===P.length)return [];const run=P[ri];for(let i=from;i<toks.length;i++){if(ri>0&&i-prev>14)break;if(runAt(run,i)){const r=rec(ri+1,i+run.length,i+run.length);if(r)return [[toks[i].a,toks[i+run.length-1].b]].concat(r)}}return null};
  return rec(0,0,0)}
const looseOk=P=>ZH?P.length>1:[].concat(...P).length>1;

/* ---------------- all lines of all listenings in this language, for “Where else?” ---------------- */
let CORPUS=null;
async function corpus(){
  if(CORPUS)return CORPUS;
  const out=[];
  if(LANG==='zh'){
    const SRC=[['zhl','listening-data.json',id=>'audio-'+(+id<=68?1:2)+'/'+id+'.webm'],['zhl2','listening2-data.json',id=>'audio-'+(+id<=87?3:4)+'/'+id+'.webm'],['zhmy','story-data.json',id=>'audio-5/'+id+'.webm'],['zhpod','podcast-data.json',id=>'audio-6/'+id+'.webm'],['zhfog','fog-data.json',id=>'audio-7/'+id+'.webm'],['zhalien','alien-data.json',id=>'audio-8/'+id+'.webm']];
    for(const [app,file,au] of SRC){try{const d=await (await fetch(file)).json();const P=d.p||{};
      for(const pid of Object.keys(P).sort()){const p=P[pid];(p.blocks||[]).forEach(b=>(b.lines||[]).forEach(l=>{if(l&&l[0]!=null&&l[2])out.push({app,pid,pt:p.zh,sub:p.title,t:l[2],py:l[3]||'',tr:l[4]||'',clip:{u:au(pid),s:l[0],e:l[1]},
        tw:(d.t&&d.t[pid]&&d.t[pid][l[0]+'|'+l[1]+'|'+l[2]])||null})}))}}catch(e){}}
  }else if(LANG==='de'){
    try{const d=await (await fetch('dehoer-data.json')).json();DELEX=d.lex||null;
      (d.parts||[]).forEach(p=>p.blocks.forEach(b=>b.lines.forEach(l=>{if(l&&l[2])out.push({app:APP,pid:p.id,pt:p.title,sub:[p.ex,p.group].filter(Boolean).join(' · '),t:l[2],py:'',tr:'',clip:{u:'audio-de/'+p.id+'.webm',s:l[0],e:l[1]}})})))}catch(e){}
  }else{
    const r=R();(r&&r.LESSONS||[]).forEach(L=>L.sents.forEach(s=>{if(s.t==='a')return;out.push({app:APP,pid:L.id,pt:L.title,sub:'Leçon '+L.n,t:s.ru,py:'',tr:s.fr||'',clip:{u:'audio-ru/'+L.id+'.mp3',s:s.s,e:s.e,mp3:1},_s:s,_L:L})}));
  }
  return CORPUS=out}
function toksOf(line){if(ZH)return null;if(!line._k)line._k=LANG==='de'?deToks(line.t):ruToks(line._s,line._L);return line._k}
async function search(m,limit){const P=parseM(m);if(!P.length)return {ex:[],lo:[]};const C=await corpus(),ex=[],lo=[],lim=limit||400,lz=looseOk(P);
  const seen=new Set();
  for(const line of C){const nk=line.t;if(seen.has(nk))continue;const tk=toksOf(line);let r=matchText(line.t,tk,P,'seq');if(r){seen.add(nk);if(ex.length<lim)ex.push({line,r});continue}
    if(lz&&lo.length<lim){r=matchText(line.t,tk,P,'any');if(r){seen.add(nk);lo.push({line,r})}}}
  return {ex,lo}}
/* lemma table for the learner's own sentences */
let RUF=null;
function ownToks(text){
  if(LANG==='de'){if(!DELEX&&!g('LEX'))corpus();return deToks(text)}
  if(!RUF){RUF={};const r=R();(r&&r.LESSONS||[]).forEach(L=>L.forms.forEach(f=>{const k=normT(f[0]);if(k&&!RUF[k])RUF[k]=normT(f[1])}))}
  const out=[];const re=/[\p{L}][\p{L}\-]*/gu;let m;while((m=re.exec(text))){const f=normT(m[0]);out.push({a:m.index,b:m.index+m[0].length,w:m[0],f,l:RUF[f]||f})}return out}
const usesPhrase=(rec,text)=>{const P=parseM(rec.m);return !!(matchText(text,ZH?null:ownToks(text),P,'seq')||(looseOk(P)&&matchText(text,ZH?null:ownToks(text),P,'any')))};

/* ---------------- audio clips ---------------- */
let AU=null,stopT=null,mp3Cache=new Map(),urlCache=new Map();
function pauseApp(){$$('audio').forEach(a=>{if(a!==AU)try{a.pause()}catch(e){}});const r=R();if(r&&r.pause)try{r.pause()}catch(e){}}
async function mp3Bytes(u){if(!mp3Cache.has(u)){const b=new Uint8Array(await (await fetch(u)).arrayBuffer());mp3Cache.clear();mp3Cache.set(u,b)}return mp3Cache.get(u)}
async function mp3Slice(c){const b=await mp3Bytes(c.u),FR=120,FD=0.024;const a=Math.max(0,Math.floor((c.s-0.1)/FD))*FR,e=Math.min(b.length,Math.ceil((c.e+0.25)/FD)*FR);return b.slice(a,e)}
async function play(c){if(!c||!c.u)return;pauseApp();if(!AU){AU=new Audio();AU.preload='auto'}
  clearInterval(stopT);AU.pause();
  try{
    if(c.mp3){const k=c.u+'|'+c.s+'|'+c.e;let url=urlCache.get(k);if(!url){url=URL.createObjectURL(new Blob([await mp3Slice(c)],{type:'audio/mpeg'}));urlCache.set(k,url);if(urlCache.size>40){const [k0,u0]=urlCache.entries().next().value;URL.revokeObjectURL(u0);urlCache.delete(k0)}}
      AU.src=url;AU.currentTime=0;await AU.play();return}
    const go=()=>{AU.currentTime=Math.max(0,c.s-0.12);AU.play().catch(()=>{});stopT=setInterval(()=>{if(AU.currentTime>=c.e+0.25||AU.paused){AU.pause();clearInterval(stopT)}},60)};
    const abs=new URL(c.u,document.baseURI).href;
    if(AU.src!==abs){AU.src=c.u;AU.addEventListener('loadedmetadata',go,{once:true});AU.load()}else go();
  }catch(e){}}
const stopAudio=()=>{if(AU)AU.pause();clearInterval(stopT)};

/* ---------------- styles ---------------- */
const css=document.createElement('style');css.textContent=`
:root{--pb:var(--bg,#f7f5ef);--pc:var(--surface,var(--paper,#fff));--pi:var(--ink,#1e2421);--pm:var(--muted,#6b736e);--pl:var(--line,#e2ded4);--pa:var(--jade,var(--accent,#2d6e5a));--ps:var(--jade-soft,var(--accent-soft,#dfeee8));--pr:var(--seal,var(--bad,#b3261e));--prs:var(--seal-soft,var(--bad-soft,#f6dcd8))}
.phr-sel{background:var(--ps)!important;box-shadow:0 0 0 2px var(--pa);border-radius:3px}
.phr-on .w{cursor:cell}
.phr-saved{text-decoration:underline wavy var(--pa)!important;text-decoration-thickness:1.5px!important;text-underline-offset:5px!important}
#phrFab{position:fixed;right:max(10px,env(safe-area-inset-right,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:2147483000;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
#phrFab button{font:600 13px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;border:1px solid var(--pl);background:var(--pc);color:var(--pi);border-radius:22px;min-height:44px;min-width:44px;padding:0 13px;box-shadow:0 2px 10px rgba(0,0,0,.14);cursor:pointer;display:flex;align-items:center;gap:6px}
#phrFab button.on{background:var(--pa);color:#fff;border-color:var(--pa)}
#phrFab .bd{background:var(--pr);color:#fff;border-radius:9px;font-size:11px;padding:1px 6px}
#phrTray{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:2147483001;background:var(--pc);color:var(--pi);border:1px solid var(--pa);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:10px 12px;max-width:760px;margin:0 auto;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
#phrTray .ph{font-size:18px;font-weight:600;min-height:24px;word-break:break-word}
#phrTray .ht{color:var(--pm);font-size:13px}
#phrTray .row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.phr-b{font:inherit;font-size:14px;border:1px solid var(--pl);background:var(--pc);color:var(--pi);border-radius:10px;padding:0 12px;min-height:40px;cursor:pointer}
.phr-b.pri{background:var(--pa);border-color:var(--pa);color:#fff}
.phr-b.sm{min-height:32px;padding:0 9px;font-size:13px}
.phr-b:disabled{opacity:.45;cursor:default}
#phrToast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);transform:translateX(-50%) translateY(20px);opacity:0;transition:.2s;background:var(--pi);color:var(--pc);padding:8px 14px;border-radius:10px;z-index:2147483646;font:14px system-ui,sans-serif;pointer-events:none;max-width:90vw}
#phrToast.on{opacity:1;transform:translateX(-50%)}
.phr-ov{position:fixed;inset:0;z-index:2147483600;background:var(--pb);color:var(--pi);overflow:auto;-webkit-overflow-scrolling:touch;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.phr-ov.sheet{background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center}
.phr-in{max-width:760px;margin:0 auto;padding:12px 14px calc(env(safe-area-inset-bottom,0px) + 40px)}
.phr-ov.sheet .phr-in{background:var(--pb);border-radius:16px 16px 0 0;width:100%;max-height:92vh;overflow:auto;padding-top:14px}
.phr-hd{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:var(--pb);padding:6px 0 8px;z-index:2}
.phr-hd h2{margin:0;font-size:19px;flex:1;text-transform:none;letter-spacing:0;font-family:inherit;color:var(--pi)}
.phr-ov h3{text-transform:none;letter-spacing:0;font-family:inherit;color:var(--pi)}
.phr-tabs{display:flex;gap:4px;background:var(--pc);border:1px solid var(--pl);border-radius:12px;padding:3px;margin-bottom:12px}
.phr-tabs button{flex:1;font:inherit;font-size:14px;border:0;background:none;color:var(--pi);border-radius:9px;min-height:40px;cursor:pointer}
.phr-tabs button[aria-selected=true]{background:var(--ps);color:var(--pa);font-weight:600}
.phr-card{background:var(--pc);border:1px solid var(--pl);border-radius:12px;padding:12px 14px;margin-bottom:10px}
.phr-pat{font-size:20px;font-weight:650;line-height:1.3}
.phr-zh .phr-pat,.phr-zh .phr-sent,.phr-zh .phr-big{font-family:var(--f-han,inherit)}
.phr-mean{color:var(--pa);font-weight:550}
.phr-sent{font-size:17px;margin-top:4px}
.phr-sent mark{background:var(--ps);color:inherit;border-bottom:2px solid var(--pa);padding:0 1px}
.phr-sub{color:var(--pm);font-size:13px}
.phr-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.phr-chip{font:inherit;font-size:13px;border:1px solid var(--pl);background:var(--pc);color:var(--pi);border-radius:16px;padding:0 11px;min-height:34px;cursor:pointer}
.phr-chip[aria-pressed=true]{background:var(--pa);color:#fff;border-color:var(--pa)}
.phr-tag{display:inline-block;font-size:12px;border:1px solid var(--pl);border-radius:10px;padding:0 7px;color:var(--pm);margin-right:4px}
.phr-f{display:block;margin:10px 0 0;font-size:13px;color:var(--pm)}
.phr-f input,.phr-f textarea,.phr-f select,.phr-inp{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:var(--pi);background:var(--pc);border:1px solid var(--pl);border-radius:10px;padding:9px 11px;margin-top:3px}
.phr-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center}
.phr-hit{padding:9px 0;border-top:1px solid var(--pl);display:grid;grid-template-columns:40px minmax(0,1fr);gap:8px}
.phr-hit .pl{width:36px;height:36px;border-radius:50%;border:1px solid var(--pl);background:var(--pc);color:var(--pa);cursor:pointer;font-size:14px}
.phr-big{font-size:21px;line-height:1.7}
.phr-blank{display:inline-block;min-width:2.4em;border-bottom:2px solid var(--pa);margin:0 2px;padding:0 4px;text-align:center;cursor:pointer;background:var(--ps);border-radius:4px 4px 0 0}
.phr-blank.ok{background:#d9f0df;border-color:#2f7d4f}.phr-blank.bad{background:var(--prs);border-color:var(--pr)}
.phr-blank input{font:inherit;width:6em;border:0;background:transparent;color:inherit;text-align:center;outline:none}
.phr-tiles{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.phr-tile{font:inherit;font-size:18px;border:1px solid var(--pl);border-bottom-width:3px;background:var(--pc);color:var(--pi);border-radius:9px;padding:4px 12px;min-height:46px;cursor:pointer}
.phr-tile[disabled]{opacity:.25}
.phr-built{min-height:52px;border:1px dashed var(--pl);border-radius:10px;padding:6px;display:flex;flex-wrap:wrap;gap:6px}
.phr-v{font-weight:650;margin:10px 0 4px}.phr-v.ok{color:#2f7d4f}.phr-v.bad{color:var(--pr)}
.phr-prog{height:4px;background:var(--pl);border-radius:2px;margin:0 0 12px}.phr-prog i{display:block;height:100%;background:var(--pa);border-radius:2px}
.phr-muted{color:var(--pm)}
.phr-own{border-left:3px solid var(--ps);padding-left:8px;margin:4px 0}
@media (max-width:640px){#phrFab{bottom:calc(env(safe-area-inset-bottom,0px) + 96px)}#phrFab .lab{display:none}#phrTray{bottom:calc(env(safe-area-inset-bottom,0px) + 72px)}}
`;
(document.head||document.documentElement).appendChild(css);
document.body.classList.add('phr-'+LANG);

/* ---------------- phrase mode: selecting words ---------------- */
let MODE=false,SEL=null;   /* SEL={ln,info,idx:Set,last} */
const fab=document.createElement('div');fab.id='phrFab';
fab.innerHTML=`<button type="button" id="phrDeck" title="${esc(S.deck)} (G)">📚<span class="lab">${esc(S.deck)}</span><span class="bd" hidden></span></button><button type="button" id="phrMode" title="${esc(S.fab)} (F)" aria-pressed="false">⧉<span class="lab">${esc(S.fab)}</span></button>`;
document.body.appendChild(fab);
const tray=document.createElement('div');tray.id='phrTray';tray.hidden=true;document.body.appendChild(tray);
$('#phrMode').onclick=()=>setMode(!MODE);
$('#phrDeck').onclick=()=>openDeck();
function setMode(on){MODE=on;$('#phrMode').classList.toggle('on',on);$('#phrMode').setAttribute('aria-pressed',String(on));document.body.classList.toggle('phr-on',on);fab.hidden=on;if(!on)clearSel();paintTray()}
function clearSel(){$$('.phr-sel').forEach(x=>x.classList.remove('phr-sel'));SEL=null;paintTray()}
function runsOf(idx){const a=[...idx].sort((x,y)=>x-y),r=[];a.forEach(i=>{const l=r[r.length-1];if(l&&l[l.length-1]===i-1)l.push(i);else r.push([i])});return r}
function selPhrase(info,idx){return runsOf(idx).map(r=>info.t.slice(info.toks[r[0]].a,info.toks[r[r.length-1]].b)).join(GAP)}
function selRanges(info,idx){return runsOf(idx).map(r=>[info.toks[r[0]].a,info.toks[r[r.length-1]].b])}
const REFL=new Set(['sich','mich','dich','uns','euch','mir','dir']);
function selMatch(info,idx){
  if(ZH)return runsOf(idx).map(r=>info.t.slice(info.toks[r[0]].a,info.toks[r[r.length-1]].b)).join('…');
  return runsOf(idx).map(r=>r.map(i=>{const t=info.toks[i];if(LANG==='de'&&REFL.has(t.f))return 'sich/mich/dich/uns/euch';return t.l&&t.l!==t.f?t.l+'/'+t.f:t.f}).join(' ')).join(' … ')}
function paintSel(){$$('.phr-sel').forEach(x=>x.classList.remove('phr-sel'));if(!SEL)return;const words=LANG==='ru'?$$('.w',SEL.ln):$$('.w',SEL.ln);words.forEach((w,i)=>{const k=LANG==='ru'?+w.dataset.k:i;if(SEL.idx.has(k))w.classList.add('phr-sel')})}
function paintTray(){
  tray.hidden=!MODE;if(!MODE)return;
  const n=SEL?SEL.idx.size:0,ph=n?selPhrase(SEL.info,SEL.idx):'';
  const gaps=n&&runsOf(SEL.idx).length>1;
  tray.innerHTML=`<div class="ph" lang="${LANG}">${n?esc(ph):`<span class="ht">${esc(S.hint)}</span>`}</div>
  <div class="row"><button class="phr-b pri" data-a="save" ${n?'':'disabled'}>${esc(S.save)}</button><button class="phr-b" data-a="where" ${n?'':'disabled'}>${esc(S.where)}</button>${gaps?`<button class="phr-b" data-a="join">${esc(S.join)}</button>`:''}<button class="phr-b" data-a="clear" ${n?'':'disabled'}>${esc(S.clear)}</button><span style="flex:1"></span><button class="phr-b" data-a="deck" title="${esc(S.deck)} (G)">📚</button><button class="phr-b" data-a="done">${esc(S.done)}</button></div>`}
tray.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='done')setMode(false);else if(a==='deck')openDeck();else if(a==='clear')clearSel();
  else if(a==='join'&&SEL){const r=[...SEL.idx];const lo=Math.min(...r),hi=Math.max(...r);for(let i=lo;i<=hi;i++)SEL.idx.add(i);paintSel();paintTray()}
  else if(a==='save'&&SEL)openEdit(newRec());
  else if(a==='where'&&SEL)openDeck('search',selMatch(SEL.info,SEL.idx))});
/* a tap on a word while phrase mode is on selects it instead of opening the word sheet */
addEventListener('click',e=>{
  if(!MODE)return;const w=e.target.closest&&e.target.closest(AD.word);if(!w)return;
  const ln=AD.line(w);if(!ln)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(!SEL||SEL.ln!==ln||!document.contains(SEL.ln)){const info=AD.info(ln);if(!info)return;SEL={ln,info,idx:new Set(),last:null}}
  const k=AD.idx(w,ln);if(k<0)return;
  if(e.shiftKey&&SEL.last!=null){const lo=Math.min(k,SEL.last),hi=Math.max(k,SEL.last);for(let i=lo;i<=hi;i++)SEL.idx.add(i)}
  else if(SEL.idx.has(k))SEL.idx.delete(k);else SEL.idx.add(k);
  SEL.last=k;if(!SEL.idx.size)SEL=null;paintSel();paintTray();
},true);
function newRec(){const i=SEL.info;return {id:uid(),lang:LANG,ph:selPhrase(i,SEL.idx),m:selMatch(i,SEL.idx),mean:'',tag:'',note:'',src:{app:i.app,pid:i.pid,pt:i.pt,sub:i.sub},
  sent:{t:i.t,py:i.py,tr:i.tr,toks:i.toks.map(t=>[t.a,t.b])},hl:selRanges(i,SEL.idx),clip:i.clip,own:[],added:Date.now(),srs:{b:0,due:dayNo(),need:3,n:0},_new:1}}

/* ---------------- keyboard ---------------- */
const typing=e=>{const t=e.target;return t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))};
addEventListener('keydown',e=>{
  if(OV){ovKey(e);return}
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyF'){e.preventDefault();e.stopImmediatePropagation();setMode(!MODE)}
  else if(e.code==='KeyG'){e.preventDefault();e.stopImmediatePropagation();openDeck()}
  else if(MODE&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(SEL)clearSel();else setMode(false)}
  else if(MODE&&SEL&&e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();openEdit(newRec())}
},true);

/* ---------------- overlays ---------------- */
let OV=null,OVKEY=null;
function overlay(sheet){closeOv();OV=document.createElement('div');OV.className='phr-ov'+(sheet?' sheet':'')+' phr-'+LANG;OV.setAttribute('role','dialog');OV.innerHTML='<div class="phr-in"></div>';
  document.body.appendChild(OV);document.documentElement.style.overflow='hidden';if(sheet)OV.addEventListener('click',e=>{if(e.target===OV)closeOv()});return $('.phr-in',OV)}
function closeOv(){if(OV){OV.remove();OV=null;OVKEY=null;document.documentElement.style.overflow='';stopAudio()}}
function ovKey(e){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();closeOv();return}if(OVKEY)OVKEY(e)}
const hlText=(t,ranges)=>{let out='',p=0;(ranges||[]).slice().sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(a<p)return;out+=esc(t.slice(p,a))+'<mark>'+esc(t.slice(a,b))+'</mark>';p=b});return out+esc(t.slice(p))};
const srcLabel=s=>(ZH?(ZHAPPS[s.app]||s.app)+' · ':'')+(s.pid&&ZH?(+s.pid)+' ':'')+(s.pt||'');
const tagLabel=t=>S.t[t]||'';

/* ---------------- save / edit sheet ---------------- */
function openEdit(rec){
  const box=overlay(true);
  const sugg=KP.map(k=>{const P=parseM(k.m);const tk=ZH?null:rec.sent.toks.map(([a,b])=>{const w=rec.sent.t.slice(a,b);return {a,b,w,f:normT(w),l:normT(LANG==='de'?deLemma(w):(lemmaOfRu(w)||w))}});
    const r=matchText(rec.sent.t,tk,P,k.mode);if(!r)return null;const ov=r.filter(([a,b])=>rec.hl.some(([x,y])=>a<y&&b>x)).length;return ov===r.length?{k,n:r.length}:null}).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,4);
  box.innerHTML=`<div class="phr-hd"><h2>${esc(rec._new?S.save:S.edit)}</h2><button class="phr-b sm" data-a="x" aria-label="${esc(S.close)}">✕</button></div>
  <div class="phr-card"><div class="phr-sent" lang="${LANG}">${hlText(rec.sent.t,rec.hl)}</div>${rec.sent.py?`<div class="phr-sub">${esc(rec.sent.py)}</div>`:''}${rec.sent.tr?`<div class="phr-sub">${esc(rec.sent.tr)}</div>`:''}
   <div class="phr-row"><button class="phr-b sm" data-a="play">${esc(S.playLine)}</button><span class="phr-sub">${esc(srcLabel(rec.src))}</span></div></div>
  ${sugg.length?`<div class="phr-sub">${esc(S.looks)}:</div><div class="phr-chips">${sugg.map((s,i)=>`<button class="phr-chip" data-sg="${i}">${esc(s.k.label)}</button>`).join('')}</div>`:''}
  <label class="phr-f">${esc(S.phrase)}<input id="phrPh" lang="${LANG}" value="${esc(rec.ph)}"></label>
  <label class="phr-f">${esc(S.meaning)}<input id="phrMean" value="${esc(rec.mean)}"></label>
  <div class="phr-f">${esc(S.type)}</div><div class="phr-chips" id="phrTags">${TAGS.map(t=>`<button class="phr-chip" data-tag="${t}" aria-pressed="${rec.tag===t}">${esc(S.t[t])}</button>`).join('')}</div>
  <label class="phr-f">${esc(S.match)}<input id="phrM" lang="${LANG}" value="${esc(rec.m)}"><span class="phr-sub">${esc(S.matchHelp)}</span></label>
  <label class="phr-f">${esc(S.note)}<textarea id="phrNote" rows="2">${esc(rec.note)}</textarea></label>
  <div class="phr-row"><button class="phr-b pri" data-a="ok">${esc(S.save)}</button><button class="phr-b" data-a="where">${esc(S.where)}</button>${rec._new?'':`<button class="phr-b" data-a="del" style="margin-left:auto;color:var(--pr)">${esc(S.del)}</button>`}<button class="phr-b" data-a="x">${esc(S.cancel)}</button></div>`;
  const read=()=>{rec.ph=$('#phrPh').value.trim()||rec.ph;rec.mean=$('#phrMean').value.trim();rec.m=$('#phrM').value.trim()||rec.m;rec.note=$('#phrNote').value.trim()};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.tag){rec.tag=rec.tag===b.dataset.tag?'':b.dataset.tag;$$('#phrTags .phr-chip').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tag===rec.tag)));return}
    if(b.dataset.sg!=null){const s=sugg[+b.dataset.sg].k;$('#phrM').value=s.m;if(!$('#phrMean').value)$('#phrMean').value=s.label;rec.tag=s.tag;$$('#phrTags .phr-chip').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tag===rec.tag)));return}
    const a=b.dataset.a;
    if(a==='x')closeOv();else if(a==='play')play(rec.clip);
    else if(a==='where'){read();openDeck('search',rec.m)}
    else if(a==='del'){if(confirm(S.delQ)){drop(rec.id);closeOv();if(DECKBACK)DECKBACK()}}
    else if(a==='ok'){read();const isNew=rec._new;delete rec._new;put(rec);closeOv();toast(S.saved);if(isNew){clearSel()}else if(DECKBACK)DECKBACK()}});
  OVKEY=e=>{if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'){e.preventDefault();$('[data-a=ok]',box).click()}};
  setTimeout(()=>{const m=$('#phrMean');if(m&&matchMedia('(pointer:fine)').matches)m.focus()},50)}
function lemmaOfRu(w){if(LANG!=='ru')return null;if(!RUF)ownToks('');return RUF[normT(w)]||null}
let DECKBACK=null;

/* ---------------- My phrases: review · list · search ---------------- */
let FILT={tag:'',src:'',q:''},RS={n:10,f:'mix'};
function openDeck(tab,q){
  const box=overlay(false);
  const recs=all(),due=recs.filter(isDue).length;
  box.innerHTML=`<div class="phr-hd"><h2>${esc(S.deck)} · ${esc(LANGNAME)}</h2><button class="phr-b sm" data-a="x" aria-label="${esc(S.close)}">✕</button></div>
  <div class="phr-tabs" role="tablist"><button data-t="review" role="tab">${esc(S.review)}${due?` · ${due}`:''}</button><button data-t="list" role="tab">${esc(S.list)} · ${recs.length}</button><button data-t="search" role="tab">${esc(S.search)}</button></div><div id="phrBody"></div>`;
  $('[data-a=x]',box).onclick=closeOv;
  const show=t=>{$$('.phr-tabs button',box).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));OVKEY=null;if(t==='review')tabReview();else if(t==='list')tabList();else tabSearch(q||'');q=''};
  $$('.phr-tabs button',box).forEach(b=>b.onclick=()=>show(b.dataset.t));
  DECKBACK=()=>openDeck('list');
  show(tab||(recs.length?(due?'review':'list'):'list'));
}
function body(){return $('#phrBody')}

/* ----- list ----- */
function tabList(){
  const recs=all(),el=body();
  if(!recs.length){el.innerHTML=`<p class="phr-muted">${esc(S.none)}</p>`;return}
  const srcs=[...new Map(recs.map(r=>[r.src.app+'|'+r.src.pid,r.src])).values()];
  const tags=TAGS.filter(t=>recs.some(r=>r.tag===t));
  el.innerHTML=`<input class="phr-inp" id="phrQ" placeholder="${esc(S.filter)}" value="${esc(FILT.q)}">
  <div class="phr-chips"><button class="phr-chip" data-ft="" aria-pressed="${!FILT.tag}">${esc(S.allTypes)}</button>${tags.map(t=>`<button class="phr-chip" data-ft="${t}" aria-pressed="${FILT.tag===t}">${esc(S.t[t])}</button>`).join('')}</div>
  <select class="phr-inp" id="phrSrc"><option value="">${esc(S.allSrc)}</option>${srcs.map(s=>`<option value="${esc(s.app+'|'+s.pid)}" ${FILT.src===s.app+'|'+s.pid?'selected':''}>${esc(srcLabel(s))}</option>`).join('')}</select>
  <div class="phr-row"><button class="phr-b sm" data-a="csv">${esc(S.csv)}</button><button class="phr-b sm" data-a="zip">${esc(S.zip)}</button><span class="phr-sub" id="phrExp"></span></div>
  <div id="phrItems" style="margin-top:10px"></div>`;
  const paint=()=>{const L=filtered();$('#phrItems').innerHTML=L.map(r=>item(r)).join('')||`<p class="phr-muted">—</p>`};
  $('#phrQ').oninput=e=>{FILT.q=e.target.value;paint()};
  $('#phrSrc').onchange=e=>{FILT.src=e.target.value;paint()};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.ft!=null){FILT.tag=b.dataset.ft;$$('[data-ft]',el).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.ft===FILT.tag)));paint();return}
    const id=b.closest('[data-id]')&&b.closest('[data-id]').dataset.id,r=id&&load().items[id];
    if(b.dataset.a==='csv')exportCSV(filtered(),false);else if(b.dataset.a==='zip')exportCSV(filtered(),true);
    else if(r&&b.dataset.a==='play')play(r.clip);else if(r&&b.dataset.a==='edit')openEdit(r);else if(r&&b.dataset.a==='where')openDeck('search',r.m);
    else if(r&&b.dataset.a==='del'){if(confirm(S.delQ)){drop(r.id);tabList()}}};
  paint()}
function filtered(){const q=FILT.q.trim().toLowerCase();return all().filter(r=>(!FILT.tag||r.tag===FILT.tag)&&(!FILT.src||r.src.app+'|'+r.src.pid===FILT.src)&&(!q||[r.ph,r.mean,r.note,r.sent.t,r.sent.tr].join(' ').toLowerCase().includes(q)))}
function nextLabel(r){const s=r.srs||{};if(s.need>0)return s.n?S.learning:S.isNew;const d=s.due-dayNo();return d<=0?S.dueN:S.inDays+' '+d+' '+S.days}
function item(r){return `<div class="phr-card" data-id="${esc(r.id)}"><div class="phr-pat" lang="${LANG}">${esc(r.ph)}</div>${r.mean?`<div class="phr-mean">${esc(r.mean)}</div>`:''}
  <div class="phr-sent" lang="${LANG}">${hlText(r.sent.t,r.hl)}</div>${r.sent.tr?`<div class="phr-sub">${esc(r.sent.tr)}</div>`:''}${r.note?`<div class="phr-sub">✎ ${esc(r.note)}</div>`:''}
  ${(r.own||[]).length?`<div class="phr-sub" style="margin-top:4px">${esc(S.own)}:</div>${r.own.map(o=>`<div class="phr-own" lang="${LANG}">${esc(o)}</div>`).join('')}`:''}
  <div class="phr-row">${r.tag?`<span class="phr-tag">${esc(tagLabel(r.tag))}</span>`:''}<span class="phr-sub">${esc(srcLabel(r.src))} · ${esc(nextLabel(r))}</span></div>
  <div class="phr-row"><button class="phr-b sm" data-a="play">▶</button><button class="phr-b sm" data-a="where">${esc(S.where)}</button><button class="phr-b sm" data-a="edit">${esc(S.edit)}</button><button class="phr-b sm" data-a="del">${esc(S.del)}</button></div></div>`}

/* ----- search (“Where else?”) ----- */
function tabSearch(q){
  const el=body();
  el.innerHTML=`<input class="phr-inp" id="phrS" lang="${LANG}" placeholder="${esc(S.searchPh)}" value="${esc(q)}" enterkeyhint="search"><div class="phr-sub" style="margin:4px 0 8px">${esc(S.searchHelp)}</div><div id="phrHits"></div>`;
  let shown=40,res=null,last='';
  const run=async()=>{const inp=$('#phrS');if(!inp)return;const v=inp.value.trim();if(!v){$('#phrHits').innerHTML='';return}if(v===last&&res)return paint();last=v;$('#phrHits').innerHTML='<p class="phr-muted">…</p>';res=await search(v);shown=40;paint()};
  const hit=(h,i)=>`<div class="phr-hit" data-h="${i}"><button class="pl" data-a="play" aria-label="▶">▶</button><div style="min-width:0"><div class="phr-sent" lang="${LANG}">${hlText(h.line.t,h.r)}</div>${h.line.tr?`<div class="phr-sub">${esc(h.line.tr)}</div>`:''}
    <div class="phr-row" style="margin-top:4px"><span class="phr-sub" style="flex:1">${esc(srcLabel(h.line))}</span><button class="phr-b sm" data-a="keep">${esc(S.saveThis)}</button></div></div></div>`;
  let list=[];
  const paint=()=>{if(!res||!$('#phrHits'))return;list=res.ex.concat(res.lo);const n=list.length;
    if(!n){$('#phrHits').innerHTML=`<p class="phr-muted">${esc(S.noHits)}</p>`;return}
    let h=`<div class="phr-sub">${res.ex.length+res.lo.length}${res.ex.length>=400||res.lo.length>=400?'+':''} ${esc(S.hits)}</div>`,k=0;
    if(res.ex.length){h+=`<h3 style="margin:10px 0 2px;font-size:15px">${esc(S.exact)} · ${res.ex.length}</h3>`;res.ex.forEach((x,i)=>{if(k++<shown)h+=hit(x,i)})}
    if(res.lo.length&&k<shown){h+=`<h3 style="margin:14px 0 2px;font-size:15px">${esc(S.loose)} · ${res.lo.length}</h3>`;res.lo.forEach((x,i)=>{if(k++<shown)h+=hit(x,res.ex.length+i)})}
    if(n>shown)h+=`<div class="phr-row"><button class="phr-b" data-a="more">${esc(S.more)}</button></div>`;
    $('#phrHits').innerHTML=h};
  $('#phrS').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
  let tm=0;$('#phrS').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(run,450)});
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='more'){shown+=60;paint();return}
    const hEl=b.closest('[data-h]');if(!hEl)return;const h=list[+hEl.dataset.h];
    if(b.dataset.a==='play')play(h.line.clip);
    else if(b.dataset.a==='keep'){const L=h.line,tk=ZH?zhToks(L):toksOf(L);
      const rec={id:uid(),lang:LANG,ph:h.r.map(([a,b])=>L.t.slice(a,b)).join(GAP),m:$('#phrS').value.trim(),mean:'',tag:'',note:'',src:{app:L.app,pid:L.pid,pt:L.pt,sub:L.sub},
        sent:{t:L.t,py:L.py,tr:L.tr,toks:tk.map(t=>[t.a,t.b])},hl:h.r,clip:L.clip,own:[],added:Date.now(),srs:{b:0,due:dayNo(),need:3,n:0},_new:1};
      const back=$('#phrS').value;DECKBACK=()=>openDeck('search',back);openEdit(rec)}};
  if(q)run();else setTimeout(()=>{const i=$('#phrS');if(i)i.focus()},50)}
function zhToks(L){if(L.tw){const out=[];let cur=0;L.tw.forEach(([w,t])=>{const a=L.t.indexOf(w,cur);if(a<0)return;cur=a+w.length;if(t!=null)out.push({a,b:a+w.length,w,f:w,l:w})});if(out.length)return out}
  const out=[];[...L.t].forEach((c,i)=>{if(/\p{L}/u.test(c))out.push({a:i,b:i+1,w:c,f:c,l:c})});return out}

/* ----- review (spaced repetition with five formats) ----- */
const FMT=[['mix',S.fMix],['gap',S.fGap],['new',S.fNew],['build',S.fBuild],['tr',S.fTr],['own',S.fOwn]];
function tabReview(){
  const recs=all(),el=body();
  if(!recs.length){el.innerHTML=`<p class="phr-muted">${esc(S.none)}</p>`;return}
  const due=recs.filter(isDue),nw=due.filter(r=>!r.srs||!r.srs.n).length;
  el.innerHTML=`<div class="phr-card"><div class="phr-big">${due.length} ${esc(S.dueN)}</div><div class="phr-sub">${nw} ${esc(S.newN)} · ${recs.length} ${esc(S.total)}</div>
   <div class="phr-f">${esc(S.cards)}</div><div class="phr-chips" id="phrN">${[10,20,30,0].map(n=>`<button class="phr-chip" data-n="${n}" aria-pressed="${RS.n===n}">${n||'∞'}</button>`).join('')}</div>
   <div class="phr-f">${esc(S.formats)}</div><div class="phr-chips" id="phrF">${FMT.map(([k,l])=>`<button class="phr-chip" data-f="${k}" aria-pressed="${RS.f===k}">${esc(l)}</button>`).join('')}</div>
   <div class="phr-row"><button class="phr-b pri" data-a="go">${esc(S.start)}</button>${due.length?'':`<span class="phr-sub">${esc(S.zeroDue)}</span>`}</div></div>`;
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.n!=null){RS.n=+b.dataset.n;$$('#phrN .phr-chip').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===RS.n)));return}
    if(b.dataset.f){RS.f=b.dataset.f;$$('#phrF .phr-chip').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.f===RS.f)));return}
    if(b.dataset.a==='go'){corpus();let pool=due.length?due:recs.slice();pool.sort((a,b)=>((a.srs||{}).due||0)-((b.srs||{}).due||0));if(!due.length)pool=shuffle(pool);session(RS.n?pool.slice(0,RS.n):pool)}};
  OVKEY=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-a=go]',el).click()}}}
function session(list){
  const Q=list.map(r=>r.id),total=Q.length;let done=0,right=0,cur=null;
  const next=()=>{if(!Q.length){body().innerHTML=`<div class="phr-card"><div class="phr-big">${esc(S.roundDone)}</div><div class="phr-sub">${right} / ${done} ${esc(S.right.replace(/^✓\s*/,''))}</div><div class="phr-row"><button class="phr-b pri" data-a="back">${esc(S.review)}</button><button class="phr-b" data-a="list">${esc(S.list)}</button></div></div>`;
      body().onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='back')tabReview();else openDeck('list')};OVKEY=e=>{if(e.key==='Enter'){e.preventDefault();tabReview()}};refreshBadge();return}
    const id=Q.shift(),r=load().items[id];if(!r)return next();cur=r;card(r,total-Q.length-1,total,grade)};
  const grade=ok=>{const o=load(),r=o.items[cur.id];if(!r)return next();const s=r.srs||(r.srs={b:0,due:dayNo(),need:3,n:0});s.n=(s.n||0)+1;done++;
    if(ok){right++;if(s.need>0){s.need--;if(s.need>0)Q.splice(Math.min(Q.length,3),0,r.id);else{s.b=Math.max(1,s.b||0);s.due=dayNo()+INT[s.b-1]}}else{s.b=Math.min((s.b||1)+1,INT.length);s.due=dayNo()+INT[s.b-1]}}
    else{s.need=3;s.b=0;s.due=dayNo();Q.splice(Math.min(Q.length,3),0,r.id)}
    saveAll(o);next()};
  next()}
function pickFmt(r){const av=['gap','new','build','tr','own'].filter(f=>f!=='build'||(r.sent.toks||[]).length>=3).filter(f=>f!=='tr'||r.sent.tr||r.mean);
  if(RS.f!=='mix')return av.includes(RS.f)?RS.f:'gap';
  const learn=r.srs&&r.srs.need>0,base=learn?av.filter(f=>f==='gap'||f==='new'||f==='build'):av;return base[((r.srs&&r.srs.n)||0)%base.length]||'gap'}
function head(r,i,n,lab,sub){return `<div class="phr-prog"><i style="width:${Math.round(i/n*100)}%"></i></div><div class="phr-sub">${i+1} ${esc(S.of)} ${n} · ${esc(lab)}${sub?' · '+esc(sub):''}</div>`}
async function card(r,i,n,grade){
  const f=pickFmt(r),el=body();
  if(f==='new'){el.innerHTML=head(r,i,n,S.fNew)+'<p class="phr-muted">…</p>';const ok=await cardNew(r,i,n,grade);if(ok)return;return cardBlank(r,i,n,grade,{t:r.sent.t,ranges:r.hl,clip:r.clip,tr:r.sent.tr,py:r.sent.py},S.fGap)}
  if(f==='gap')return cardBlank(r,i,n,grade,{t:r.sent.t,ranges:r.hl,clip:r.clip,tr:r.sent.tr,py:r.sent.py},S.fGap);
  if(f==='build')return cardBuild(r,i,n,grade);
  if(f==='tr')return cardTr(r,i,n,grade);
  return cardOwn(r,i,n,grade)}
/* distractor words: pieces of your other phrases and words of the sentence */
function distractors(r,correct,k){const pool=new Set();const C=new Set(correct.map(normA));
  all().forEach(o=>{if(o.id!==r.id)o.ph.split(ZH?'…':/\s*…\s*|\s+/).forEach(x=>{x=x.trim();if(x&&!C.has(normA(x)))pool.add(x)})});
  const inSent=new Set((r.sent.toks||[]).map(([a,b])=>normA(r.sent.t.slice(a,b))));
  if(pool.size<k&&CORPUS&&CORPUS.length){for(let j=0;j<40&&pool.size<k*4;j++){const L=CORPUS[Math.floor(Math.random()*CORPUS.length)],tk=ZH?zhToks(L):toksOf(L);
    tk.forEach(t=>{const w=t.w;if(w&&!C.has(normA(w))&&!inSent.has(normA(w))&&(ZH?w.length>=1:w.length>2))pool.add(w)})}}
  if(pool.size<k)(r.sent.toks||[]).forEach(([a,b])=>{const w=r.sent.t.slice(a,b);if(!C.has(normA(w))&&!r.hl.some(([x,y])=>a<y&&b>x))pool.add(w)});
  return shuffle([...pool]).filter(x=>!ZH||x.length<=Math.max(4,...correct.map(c=>c.length+1))).slice(0,k)}
function cardBlank(r,i,n,grade,c,lab,note){
  const el=body(),R0=c.ranges.slice().sort((a,b)=>a[0]-b[0]),ans=R0.map(([a,b])=>c.t.slice(a,b));
  let typed=!matchMedia('(pointer:coarse)').matches&&!ZH,fill=ans.map(()=>null),checked=false;
  const tiles=shuffle(ans.concat(distractors(r,ans,Math.max(2,4-ans.length))));const used=tiles.map(()=>false);
  const sentHTML=()=>{let h='',p=0;R0.forEach(([a,b],k)=>{h+=esc(c.t.slice(p,a));h+=typed?`<span class="phr-blank${checked?(normA(fill[k]||'')===normA(ans[k])?' ok':' bad'):''}"><input data-k="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(fill[k]||'')}" ${checked?'disabled':''} size="${Math.max(3,ans[k].length+1)}"></span>`
      :`<span class="phr-blank${checked?(normA(fill[k]||'')===normA(ans[k])?' ok':' bad'):''}" data-b="${k}">${fill[k]!=null?esc(fill[k]):'&nbsp;'}</span>`;p=b});return h+esc(c.t.slice(p))};
  const paint=()=>{el.innerHTML=head(r,i,n,lab,note)+`<div class="phr-card"><div class="phr-sub">${esc(S.listenFill)}</div><div class="phr-big" lang="${LANG}">${sentHTML()}</div>${checked&&c.py?`<div class="phr-sub">${esc(c.py)}</div>`:''}${c.tr?`<div class="phr-sub">${esc(c.tr)}</div>`:''}
    <div class="phr-row"><button class="phr-b sm" data-a="play">${esc(S.playLine)}</button><button class="phr-b sm" data-a="mode">${esc(typed?S.tilesIt:S.typeIt)}</button>${r.mean?`<span class="phr-sub">${esc(r.mean)}</span>`:''}</div></div>
    ${!typed&&!checked?`<div class="phr-tiles">${tiles.map((t,k)=>`<button class="phr-tile" data-t="${k}" lang="${LANG}" ${used[k]?'disabled':''}>${esc(t)}</button>`).join('')}</div>`:''}
    ${checked?verdict(ok())+`<div class="phr-card"><div class="phr-sent" lang="${LANG}">${hlText(c.t,R0)}</div></div>`:''}
    <div class="phr-row">${checked?`<button class="phr-b pri" data-a="next">${esc(S.next)}</button>`:`<button class="phr-b pri" data-a="check">${esc(S.check)}</button><button class="phr-b" data-a="show">${esc(S.show)}</button>`}</div>`;
    if(typed&&!checked){const inp=$('input[data-k]',el);if(inp&&matchMedia('(pointer:fine)').matches)inp.focus()}};
  const ok=()=>ans.every((a,k)=>normA(fill[k]||'')===normA(a));
  const readTyped=()=>{if(typed)$$('input[data-k]',el).forEach(x=>fill[+x.dataset.k]=x.value)};
  el.onclick=e=>{const b=e.target.closest('button,[data-b]');if(!b)return;
    if(b.dataset.a==='play')return play(c.clip);
    if(b.dataset.a==='mode'){readTyped();typed=!typed;paint();return}
    if(b.dataset.t!=null&&!checked){const k=fill.findIndex(x=>x==null);if(k<0)return;fill[k]=tiles[+b.dataset.t];used[+b.dataset.t]=true;b.disabled=true;paint();if(fill.every(x=>x!=null))doCheck();return}
    if(b.dataset.b!=null&&!checked){const k=+b.dataset.b;if(fill[k]!=null){const t=tiles.findIndex((x,j)=>used[j]&&x===fill[k]);if(t>=0)used[t]=false;fill[k]=null;paint()}return}
    if(b.dataset.a==='check')doCheck();else if(b.dataset.a==='show'){fill=ans.map(()=>'·');checked=true;paint();play(c.clip)}
    else if(b.dataset.a==='next')grade(ok())};
  const doCheck=()=>{readTyped();checked=true;paint();play(c.clip)};
  OVKEY=e=>{if(e.key==='Enter'){e.preventDefault();if(checked)grade(ok());else doCheck()}else if(e.key===' '&&!typing(e)){e.preventDefault();play(c.clip)}};
  paint();play(c.clip)}
function verdict(ok){return `<div class="phr-v ${ok?'ok':'bad'}">${esc(ok?S.right:S.wrong)}</div>`}
async function cardNew(r,i,n,grade){
  const res=await search(r.m,200);const pool=res.ex.concat(res.lo).filter(h=>normA(h.line.t)!==normA(r.sent.t));if(!pool.length)return false;
  const h=pool[Math.floor(Math.random()*Math.min(pool.length,60))];
  cardBlank(r,i,n,grade,{t:h.line.t,ranges:h.r,clip:h.line.clip,tr:h.line.tr,py:h.line.py},S.fNew,srcLabel(h.line));return true}
function cardBuild(r,i,n,grade){
  const el=body(),t=r.sent.t;let toks=(r.sent.toks||[]).map(([a,b])=>[a,b]);
  /* long sentences: groups of words, at most 10 tiles */
  const max=10;if(toks.length>max){const per=Math.ceil(toks.length/max),g=[];for(let k=0;k<toks.length;k+=per){const a=toks[k][0],b=toks[Math.min(toks.length-1,k+per-1)][1];g.push([a,b])}toks=g}
  const pieces=toks.map(([a,b])=>t.slice(a,b)),order=shuffle(pieces.map((_,k)=>k));let built=[],checked=false;
  const target=normA(pieces.join(''));
  const ok=()=>normA(built.map(k=>pieces[k]).join(''))===target;
  const paint=()=>{el.innerHTML=head(r,i,n,S.fBuild)+`<div class="phr-card"><div class="phr-sub">${esc(S.buildIt)}</div>${r.sent.tr?`<div class="phr-sub">${esc(r.sent.tr)}</div>`:''}<div class="phr-sub">${esc(r.ph)}${r.mean?' · '+esc(r.mean):''}</div>
     <div class="phr-built" style="margin-top:8px">${built.map((k,j)=>`<button class="phr-tile" data-u="${j}" lang="${LANG}">${esc(pieces[k])}</button>`).join('')}</div>
     <div class="phr-row"><button class="phr-b sm" data-a="play">${esc(S.playLine)}</button></div></div>
    ${checked?'':`<div class="phr-tiles">${order.map(k=>`<button class="phr-tile" data-p="${k}" lang="${LANG}" ${built.includes(k)?'disabled':''}>${esc(pieces[k])}</button>`).join('')}</div>`}
    ${checked?verdict(ok())+`<div class="phr-card"><div class="phr-sent" lang="${LANG}">${hlText(t,r.hl)}</div>${r.sent.py?`<div class="phr-sub">${esc(r.sent.py)}</div>`:''}</div>`:''}
    <div class="phr-row">${checked?`<button class="phr-b pri" data-a="next">${esc(S.next)}</button>`:`<button class="phr-b pri" data-a="check">${esc(S.check)}</button><button class="phr-b" data-a="show">${esc(S.show)}</button>`}</div>`};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='play')return play(r.clip);
    if(b.dataset.p!=null&&!checked){built.push(+b.dataset.p);paint();if(built.length===pieces.length)doCheck();return}
    if(b.dataset.u!=null&&!checked){built.splice(+b.dataset.u,1);paint();return}
    if(b.dataset.a==='check')doCheck();else if(b.dataset.a==='show'){built=[];checked=true;paint();play(r.clip)}else if(b.dataset.a==='next')grade(ok())};
  const doCheck=()=>{checked=true;paint();play(r.clip)};
  OVKEY=e=>{if(e.key==='Enter'){e.preventDefault();if(checked)grade(ok());else doCheck()}else if(e.key===' '&&!typing(e)){e.preventDefault();play(r.clip)}else if(e.key==='Backspace'&&!checked&&!typing(e)){built.pop();paint()}};
  paint();play(r.clip)}
function selfGrade(el,grade){el.insertAdjacentHTML('beforeend',`<div class="phr-row"><button class="phr-b" data-g="0">1 · ${esc(S.again)}</button><button class="phr-b pri" data-g="1">2 · ${esc(S.knew)}</button></div>`);
  OVKEY=e=>{if(typing(e))return;if(e.key==='1'){e.preventDefault();grade(false)}else if(e.key==='2'||e.key==='Enter'){e.preventDefault();grade(true)}}}
function cardTr(r,i,n,grade){
  const el=body(),prompt=r.sent.tr||r.mean;let shown=false,val='';
  const paint=()=>{el.innerHTML=head(r,i,n,S.fTr)+`<div class="phr-card"><div class="phr-sub">${esc(S.trPrompt)}</div><div class="phr-big">${esc(prompt)}</div><div class="phr-sub">→ <b lang="${LANG}">${esc(r.ph)}</b>${r.mean&&r.sent.tr?' · '+esc(r.mean):''}</div>
     <textarea class="phr-inp" id="phrTa" rows="3" lang="${LANG}" placeholder="${esc(S.yourTry)}" ${shown?'disabled':''}>${esc(val)}</textarea></div>
    ${shown?(val.trim()?`<div class="phr-v ${usesPhrase(r,val)?'ok':'bad'}">${esc(usesPhrase(r,val)?S.uses:S.notUses)}</div>`:'')+`<div class="phr-card"><div class="phr-sub">${esc(S.answer)}</div><div class="phr-sent" lang="${LANG}">${hlText(r.sent.t,r.hl)}</div>${r.sent.py?`<div class="phr-sub">${esc(r.sent.py)}</div>`:''}<div class="phr-row"><button class="phr-b sm" data-a="play">${esc(S.playLine)}</button></div></div>`
      :`<div class="phr-row"><button class="phr-b pri" data-a="show">${esc(S.show)}</button></div>`}`;
    if(shown)selfGrade(el,grade);else{const ta=$('#phrTa');if(matchMedia('(pointer:fine)').matches)ta.focus()}};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='play')return play(r.clip);if(b.dataset.a==='show'){val=$('#phrTa').value;shown=true;paint();play(r.clip)}else if(b.dataset.g!=null)grade(b.dataset.g==='1')};
  OVKEY=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey||!typing(e))){e.preventDefault();$('[data-a=show]',el)&&$('[data-a=show]',el).click()}};
  paint()}
function cardOwn(r,i,n,grade){
  const el=body();let shown=false,val='',ex=null;
  const paint=()=>{el.innerHTML=head(r,i,n,S.fOwn)+`<div class="phr-card"><div class="phr-pat" lang="${LANG}">${esc(r.ph)}</div>${r.mean?`<div class="phr-mean">${esc(r.mean)}</div>`:''}
     <textarea class="phr-inp" id="phrTa" rows="3" lang="${LANG}" placeholder="${esc(S.ownPh)}" ${shown?'disabled':''}>${esc(val)}</textarea></div>
    ${shown?(val.trim()?`<div class="phr-v ${usesPhrase(r,val)?'ok':'bad'}">${esc(usesPhrase(r,val)?S.uses:S.notUses)}</div>`:'')+`<div class="phr-card"><div class="phr-sub">${esc(S.examples)}</div><div class="phr-sent" lang="${LANG}">${hlText(r.sent.t,r.hl)}</div>
      ${(ex||[]).map(h=>`<div class="phr-sent" lang="${LANG}" style="margin-top:8px">${hlText(h.line.t,h.r)}</div><div class="phr-sub">${esc(srcLabel(h.line))}</div>`).join('')}
      ${(r.own||[]).length?`<div class="phr-sub" style="margin-top:8px">${esc(S.own)}</div>${r.own.map(o=>`<div class="phr-own" lang="${LANG}">${esc(o)}</div>`).join('')}`:''}</div>`
      :`<div class="phr-row"><button class="phr-b pri" data-a="check">${esc(S.check)}</button></div>`}`;
    if(shown)selfGrade(el,grade);else{const ta=$('#phrTa');if(matchMedia('(pointer:fine)').matches)ta.focus()}};
  el.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='check'){val=$('#phrTa').value.trim();if(val){const o=load(),x=o.items[r.id];if(x){x.own=(x.own||[]).concat([val]).slice(-8);r.own=x.own;saveAll(o)}}
      const res=await search(r.m,60);ex=res.ex.concat(res.lo).filter(h=>normA(h.line.t)!==normA(r.sent.t)).slice(0,3);shown=true;paint()}
    else if(b.dataset.g!=null)grade(b.dataset.g==='1')};
  OVKEY=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('[data-a=check]',el)&&$('[data-a=check]',el).click()}};
  paint()}

/* ---------------- Anki export: CSV, or a zip with the audio clips ---------------- */
const csvF=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
const hlA=(t,r)=>hlText(t,r).replace(/<mark>/g,'<b><u>').replace(/<\/mark>/g,'</u></b>');
function deckOf(r){return DECKBASE+'::'+LANGNAME+'::'+(r.tag?S.t[r.tag]:S.t.other)}
function rowsOf(recs,media){return recs.map(r=>{const snd=media&&media[r.id]?`[sound:${media[r.id]}]`:'';
  const front=`<div style="font-size:1.35em"><b>${esc(r.ph)}</b></div><div style="margin-top:.5em">${hlA(r.sent.t,r.hl)}</div>${snd}`;
  const back=[r.mean?`<div><b>${esc(r.mean)}</b></div>`:'',r.sent.py?`<div>${esc(r.sent.py)}</div>`:'',r.sent.tr?`<div><i>${esc(r.sent.tr)}</i></div>`:'',r.note?`<div>✎ ${esc(r.note)}</div>`:'',
    (r.own||[]).length?`<div>${r.own.map(esc).join('<br>')}</div>`:'',`<div style="color:#888;font-size:.85em">${esc(srcLabel(r.src))}</div>`].join('');
  const tags=['phrase',r.tag||'other',String(r.src.app),String(r.src.pid)].map(x=>x.replace(/\s+/g,'_')).join(' ');
  return [front,back,tags,deckOf(r)]})}
function csvText(rows){return ['#separator:Comma','#html:true','#columns:Front,Back,Tags,Deck','#tags column:3','#deck column:4'].join('\n')+'\n'+rows.map(r=>r.map(csvF).join(',')).join('\n')+'\n'}
const stamp=()=>{const d=new Date();return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500)}
async function exportCSV(recs,withAudio){
  if(!recs.length)return;const name='phrases-'+LANG+'-'+stamp();
  if(!withAudio){download(new Blob([csvText(rowsOf(recs))],{type:'text/csv;charset=utf-8'}),name+'.csv');return}
  const st=$('#phrExp');if(st)st.textContent=S.cutting;
  const files=[],media={};
  const byFile=new Map();recs.forEach(r=>{if(r.clip&&r.clip.u){if(!byFile.has(r.clip.u))byFile.set(r.clip.u,[]);byFile.get(r.clip.u).push(r)}});
  let k=0;
  for(const [u,rs] of byFile){
    try{
      if(rs[0].clip.mp3){for(const r of rs){const b=await mp3Slice(r.clip),fn='phr_'+LANG+'_'+r.id+'.mp3';files.push(['media/'+fn,b]);media[r.id]=fn}}
      else{const ab=await (await fetch(u)).arrayBuffer();const ctx=new OfflineAudioContext(1,1,16000);const buf=await ctx.decodeAudioData(ab);
        for(const r of rs){files.push(['media/phr_'+LANG+'_'+r.id+'.wav',wav(buf,r.clip.s-0.1,r.clip.e+0.25)]);media[r.id]='phr_'+LANG+'_'+r.id+'.wav'}}
    }catch(e){}
    k+=rs.length;if(st)st.textContent=S.cutting+' '+k+'/'+recs.length;await new Promise(r=>setTimeout(r,0))}
  files.unshift(['phrases.csv',new TextEncoder().encode(csvText(rowsOf(recs,media)))],['README.txt',new TextEncoder().encode(S.zipNote+'\n')]);
  download(new Blob([zip(files)],{type:'application/zip'}),name+'.zip');if(st)st.textContent=S.zipNote}
function wav(buf,s,e){const sr=buf.sampleRate,a=Math.max(0,Math.floor(s*sr)),b=Math.min(buf.length,Math.ceil(e*sr)),n=Math.max(0,b-a),ch=buf.numberOfChannels;
  const out=new DataView(new ArrayBuffer(44+n*2));const W=(o,str)=>{for(let i=0;i<str.length;i++)out.setUint8(o+i,str.charCodeAt(i))};
  W(0,'RIFF');out.setUint32(4,36+n*2,true);W(8,'WAVE');W(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,sr,true);out.setUint32(28,sr*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);W(36,'data');out.setUint32(40,n*2,true);
  const C=[];for(let c=0;c<ch;c++)C.push(buf.getChannelData(c));for(let i=0;i<n;i++){let v=0;for(let c=0;c<ch;c++)v+=C[c][a+i];v/=ch;v=Math.max(-1,Math.min(1,v));out.setInt16(44+i*2,v<0?v*0x8000:v*0x7fff,true)}
  return new Uint8Array(out.buffer)}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  files.forEach(([name,data])=>{const nm=enc.encode(name),crc=crc32(data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+data.length});
  const cs=cen.reduce((s,x)=>s+x.length,0),end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
  return new Blob(parts.concat(cen,[new Uint8Array(end.buffer)]))}

/* ---------------- saved phrases are underlined in the transcript; due count on the button ---------------- */
function refreshBadge(){const n=all().filter(isDue).length,b=$('#phrDeck .bd');if(b){b.hidden=!n;b.textContent=n}}
let mkT=0;
function markSaved(){clearTimeout(mkT);mkT=setTimeout(()=>{
  $$('.phr-saved').forEach(x=>x.classList.remove('phr-saved'));
  const pid=AD.pid&&AD.pid();if(!pid)return;
  const mine=all().filter(r=>r.src.app===APP&&r.src.pid===pid);if(!mine.length)return;
  const by=new Map();mine.forEach(r=>{if(!by.has(r.sent.t))by.set(r.sent.t,[]);by.get(r.sent.t).push(r)});
  AD.lines().forEach(ln=>{const k=AD.key(ln),rs=k&&by.get(k);if(!rs)return;const info=AD.info(ln);if(!info)return;
    const ws=$$('.w',ln);ws.forEach((w,i)=>{const t=info.toks[LANG==='ru'?+w.dataset.k:i];if(t&&rs.some(r=>r.hl.some(([a,b])=>t.a<b&&t.b>a)))w.classList.add('phr-saved')})})},300)}
const root=$('#main')||$('#text')||document.body;
new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length&&!(m.target.closest&&m.target.closest('.phr-ov,#phrTray,#phrFab')))){markSaved();if(SEL&&!document.contains(SEL.ln))clearSel()}}).observe(document.body,{childList:true,subtree:true});
addEventListener('storage',()=>{refreshBadge();markSaved()});
addEventListener('dp-marks',()=>{refreshBadge();markSaved()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshBadge()});
refreshBadge();markSaved();
window.__phr={open:openDeck,mode:setMode,search,all,load,exp:exportCSV,
  due:()=>all().filter(r=>r.srs&&r.srs.n&&isDue(r)).length,fresh:()=>all().filter(r=>!r.srs||!r.srs.n).length};
/* Аудирование has no word-card drill of its own: Today counts its saved phrases here */
if(APP==='rul'&&!window.__dpDue){window.__dpDue=window.__phr.due;window.__dpNew=window.__phr.fresh;window.__dpStartDue=()=>{openDeck('review');return true}}
})();
