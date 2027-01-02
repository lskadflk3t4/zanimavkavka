/* Tags: what each drill trains, across languages.
   Every drill keeps its one place in the menu (Learn · Words · Listen · Write); tags only filter.
   Skill = what you practise, Topic = the same kind of drill in every language, Session = when it suits you.
   A new drill needs one line in DRILL below (its id from drill-code.js / core.js, then its tags).
   'silent' is not written by hand: every drill without 'audio' gets it. */
(function(){
var TAGS=[
  ['grammar','Grammar','skill'],['usage','Usage','skill'],['words','Words','skill'],
  ['listening','Listening','skill'],['pron','Pronunciation','skill'],['writing','Writing','skill'],['speaking','Speaking','skill'],
  ['connectors','Connectors','topic'],['preps','Prepositions','topic'],['endings','Endings & cases','topic'],
  ['wordorder','Word order','topic'],['particles','Particles','topic'],['verbs','Verbs','topic'],
  ['phrases','Phrases & chunks','topic'],['real','Real speech','topic'],['academic','Academic & analysis','topic'],
  ['quick','⏱ Quick','session'],['silent','🔇 No sound','session'],['audio','🎧 Audio','session'],['typing','⌨ Typing','session']];
var HINT={grammar:'how sentences are built',usage:'what people actually say: phrases, connectors, register',words:'vocabulary and characters',
  listening:'recordings and audiobooks',pron:'tones, sounds and homophones',writing:'texts you write yourself',speaking:'you tell it aloud',
  real:'sentences from your own recordings',quick:'rounds of about 10 tasks, a few minutes',silent:'works without sound (bus, library)',
  audio:'needs sound or headphones',typing:'you type answers: best with a keyboard'};
var DRILL={
  /* 中文 */
  zhpat:'grammar wordorder quick typing', zhkou:'usage phrases particles quick', zhreal:'grammar listening real quick typing',
  zhpart:'grammar usage particles quick', zhconn:'usage connectors quick typing', zhprep:'grammar preps quick',
  zhhom:'words pron quick', zhrad:'words writing quick', zhzi:'words writing quick typing', zhmw:'words grammar quick typing', hsk:'words grammar usage quick', zhv:'words quick', zhkarten:'words quick',
  zhl:'listening audio', zhl2:'listening audio', zhmy:'listening audio', zhpod:'listening audio', zhfog:'listening audio', zhalien:'listening audio',
  zhtone:'pron listening audio quick', zhsent:'listening grammar wordorder real audio quick', zhan:'writing usage academic phrases typing', zhwr:'writing typing', zhret:'speaking writing audio',
  /* Русский */
  ru:'grammar endings quick typing', rudeprep:'grammar preps quick', ruconn:'usage connectors quick typing', rusatz:'grammar wordorder listening real audio quick', ruth:'grammar academic quick typing', ruff:'grammar typing quick', rubg:'words usage quick typing', deff:'grammar typing quick', zhff:'grammar typing quick', motion:'grammar verbs preps quick typing',
  ruend:'grammar listening endings preps real typing', rureal:'grammar listening real quick typing', rul:'listening audio',
  ruan:'writing usage academic phrases typing', ruwr:'writing typing',
  /* Deutsch */
  de:'grammar endings quick typing', satz:'grammar wordorder quick', deirr:'grammar words verbs quick', derek:'grammar usage verbs preps quick',
  deconn:'usage connectors quick typing', denat:'usage particles phrases writing quick', frnat:'usage phrases writing quick', ennat:'usage phrases writing quick', deend:'grammar listening endings preps real typing', dereal:'grammar listening real quick typing',
  dekarten:'words quick', debild:'words quick', rubild:'words quick', dehoer:'listening audio', desatz:'listening grammar wordorder real audio quick',
  deakad:'writing usage academic phrases typing', dean:'writing usage academic phrases typing', dewr:'writing typing',
  /* Français · English */
  fr:'grammar quick typing', frconn:'usage connectors quick typing', frakad:'writing usage academic phrases typing', fran:'writing usage academic phrases typing',
  en:'grammar quick typing', enconn:'usage connectors quick typing',
  /* word formation, one per language */
  'wf-ru':'words quick typing', 'wf-de':'words quick typing', 'wf-fr':'words quick typing', 'wf-en':'words quick typing', 'wf-by':'words quick typing',
  /* on their own */
  by:'grammar endings quick typing', cu:'grammar words endings quick typing', bridge:'usage words phrases quick',
  deredem:'usage words phrases academic quick', enpv:'usage words phrases verbs quick', encol:'usage words phrases quick'};
var OF={};Object.keys(DRILL).forEach(function(f){var t=DRILL[f].split(/\s+/);if(t.indexOf('audio')<0)t.push('silent');OF[f]=t});
var LAB={},KIND={};TAGS.forEach(function(t){LAB[t[0]]=t[1];KIND[t[0]]=t[2]});
function base(f){return String(f||'').replace(/^case-/,'')}
function of(f){f=base(f);return OF[f]||(f==='derupre'?OF.derek:[])}
var SK='drillpack:shell:tagf';
function lg(){try{return JSON.parse(localStorage.getItem(SK)||'[]')||[]}catch(e){return []}}
function sel(){return lg().filter(function(t){return LAB[t]})}
function set(a){a=(a||[]).filter(function(t){return LAB[t]});try{localStorage.setItem(SK,JSON.stringify(a))}catch(e){}
  try{dispatchEvent(new CustomEvent('drillpack:tags',{detail:a}))}catch(e){}}
function toggle(t){var a=sel(),i=a.indexOf(t);if(i>=0)a.splice(i,1);else{
    if(t==='silent'){a=a.filter(function(x){return x!=='audio'})}else if(t==='audio'){a=a.filter(function(x){return x!=='silent'})}
    a.push(t)}set(a)}
function match(f,a){a=a||sel();if(!a.length)return true;var T=of(f);return a.every(function(t){return T.indexOf(t)>=0})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* the chip panel, the same in the side menu and the phone directory */
function chips(a,n){a=a||sel();var h='<div class="tg-chips" role="group" aria-label="Filter drills by tag">';
  [['skill','Skill'],['topic','Topic'],['session','Session']].forEach(function(k){
    h+='<div class="tg-row"><span class="tg-k">'+k[1]+'</span>'+TAGS.filter(function(t){return t[2]===k[0]}).map(function(t){
      return '<button type="button" class="tg-c" data-tag="'+t[0]+'" aria-pressed="'+(a.indexOf(t[0])>=0)+'"'+(HINT[t[0]]?' title="'+esc(HINT[t[0]])+'"':'')+'>'+esc(t[1])+'</button>'}).join('')+'</div>'});
  if(a.length)h+='<div class="tg-row tg-foot"><span class="tg-n">'+(n==null?'':n===0?'No drill has all of these':(n+' drill'+(n===1?'':'s')))+'</span><button type="button" class="tg-clear" data-tagclear="1">Clear</button></div>';
  return h+'</div>'}
function summary(a){a=a||sel();return a.map(function(t){return LAB[t]}).join(' + ')}
window.__dpTags={TAGS:TAGS,HINT:HINT,LAB:LAB,KIND:KIND,DRILL:OF,of:of,sel:sel,set:set,toggle:toggle,match:match,chips:chips,summary:summary,label:function(t){return LAB[t]||t}};
})();
