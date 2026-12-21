/* ===== 看图 · Lückensätze: the small words that cannot be drawn (我, 什么, 已经, 比 …) – tools/zhv/func/func.py puts this file
   into apps/zhv.html. A tab of its own: a sentence with a gap, its German meaning, four words to choose from. The words are
   ordinary deck words (learning state, review dates and statistics as for every other word). Chinese only: the German and
   Russian drills are built with their own word lists, there this block does nothing. */
var FNG=/*@@FN@@*/{};
/* deck words of the same kind that were in the deck before (their example sentences are used) */
var FNOLD={'是':'verb','有':'verb','知道':'verb','喜欢':'verb','想':'verb','给':'prep','跟':'prep','向':'prep','为了':'prep','除了':'prep','把':'prep','被':'prep','以后':'time','刚才':'time','最近':'time','后来':'time','一会儿':'time','马上':'time',
  '经常':'time','总是':'time','一直':'time','还':'adv','只':'adv','才':'adv','又':'adv','更':'adv','一定':'adv','必须':'adv','特别':'adv','其实':'adv','当然':'adv','几乎':'adv','突然':'adv','终于':'adv','比较':'adv',
  '如果':'conj','然后':'conj','还是':'conj','而且':'conj','或者':'conj','不但':'conj','过':'part'};
/* words that could often stand in the same gap: never offered as each other's wrong answer */
var FNAMB=[['没','没有','不','别'],['常','经常','总是','一直','有时候'],['很','非常','真','太','特别','最','更','比较'],['和','跟'],['会','能','可以','要','想'],['刚','刚才','已经'],['这儿','这','那儿','那'],['他','她','它'],
  ['他们','我们','你们','大家'],['你','您'],['哪','哪儿','什么'],['怎么','怎么样'],['几','多少'],['吗','呢','吧'],['的','得','了','着','过'],['一些','一点儿'],['但是','还是','而且','然后'],['今天','明天','昨天','现在'],['在','从','到','往','向','离'],['又','再','还','也']];
(function(){
  if(typeof DEMAP!=='undefined'||!document.querySelector('.tabs'))return;
  var list=[];Object.keys(FNG).concat(Object.keys(FNOLD)).forEach(function(h){var w=WORDS[h];if(!w||!w.deck||list.indexOf(h)>=0)return;if((w.x||[]).some(function(x){return x[0].indexOf(h)>=0&&x[2]}))list.push(h)});
  if(list.length<8)return;
  function grp(h){return FNG[h]||FNOLD[h]||''}
  function amb(a,b){return a===b||FNAMB.some(function(g){return g.indexOf(a)>=0&&g.indexOf(b)>=0})}
  TYPES.cloze='Lückensatz';
  var nav=document.querySelector('.tabs'),tb=document.createElement('button');tb.setAttribute('role','tab');tb.dataset.tab='cloze';tb.id='tab-cloze';tb.textContent='✏️ Sätze';tb.setAttribute('aria-selected','false');nav.appendChild(tb);
  var vs=document.getElementById('v-stats'),v=document.createElement('section');v.className='view';v.id='v-cloze';v.hidden=true;vs.parentNode.insertBefore(v,vs.nextSibling);
  var go0=go;go=function(tab){go0(tab);if(tab==='cloze')home()};
  tb.addEventListener('click',function(){if(typeof TODAY!=='undefined')TODAY=null;go('cloze')});
  function counts(){var n=0,k=0,d=0;list.forEach(function(h){var s=status(h);if(s!=='new')n++;if(s==='known'||s==='mastered')k++;if(isDue(h))d++});return {n:n,k:k,d:d}}
  function home(){var c=counts();
    v.innerHTML='<p class="lead"><b>Lückensätze</b> – die kleinen Wörter, die man nicht zeichnen kann: 我, 什么, 已经, 比, 因为 … Du siehst einen Satz mit einer Lücke und seine Bedeutung. Wähle das Wort, das fehlt.</p>'+
      '<div class="goal"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:5px"><b>'+list.length+' Wörter</b><small class="muted">'+c.n+' gelernt · '+c.k+' gekonnt · '+c.d+' fällig</small></div><span class="bar"><i style="width:'+(c.n/list.length*100)+'%"></i><i class="k" style="width:'+(c.k/list.length*100)+'%"></i></span></div>'+
      '<div class="row" style="margin-top:14px"><button class="pri" id="fnGo">▶ 10 Sätze üben</button></div>';
    document.getElementById('fnGo').addEventListener('click',function(){round()})}
  function pickWords(n){var now=[],due=list.filter(isDue),miss=list.filter(function(h){return S.miss[h]&&due.indexOf(h)<0}),fresh=shuffle(list.filter(function(h){return status(h)==='new'})).sort(function(a,b){return (W(a).L||9)-(W(b).L||9)}),rest=shuffle(list.filter(function(h){return status(h)!=='new'&&due.indexOf(h)<0&&miss.indexOf(h)<0}));
    shuffle(due).concat(shuffle(miss)).forEach(function(h){if(now.length<n)now.push(h)});
    var nf=Math.max(3,n-now.length-2);fresh.slice(0,Math.min(nf,n-now.length)).forEach(function(h){now.push(h)});rest.forEach(function(h){if(now.length<n)now.push(h)});fresh.forEach(function(h){if(now.length<n&&now.indexOf(h)<0)now.push(h)});
    return shuffle(now)}
  function item(h){var xs=W(h).x.filter(function(x){return x[0].indexOf(h)>=0&&x[2]}),x=xs[Math.floor(Math.random()*xs.length)],i=x[0].indexOf(h);
    var same=shuffle(list.filter(function(o){return !amb(o,h)&&grp(o)===grp(h)&&x[0].indexOf(o)<0})),other=shuffle(list.filter(function(o){return !amb(o,h)&&grp(o)!==grp(h)&&x[0].indexOf(o)<0})),ds=[];
    same.concat(other).forEach(function(o){if(ds.length<3&&!ds.some(function(d){return amb(d,o)}))ds.push(o)});
    return {h:h,x:x,pre:x[0].slice(0,i),post:x[0].slice(i+h.length),os:shuffle(ds.concat([h]))}}
  function round(){var q=pickWords(10).map(item),i=0,log=[];
    function show(){if(i>=q.length)return done();var it=q[i],lock=0;
      v.innerHTML='<div class="panel" style="max-width:720px;margin:0 auto"><div class="qh"><span class="qn">'+(i+1)+' / '+q.length+'</span><span class="qt">Lückensatz</span></div>'+
        '<div class="qp"><span class="hz">'+esc(it.pre)+'<span class="gap" style="display:inline-block;min-width:2.2em;border-bottom:3px solid currentColor;margin:0 4px">&nbsp;</span>'+esc(it.post)+'</span></div><div class="qs">'+esc(it.x[2])+'</div>'+
        '<div class="opts">'+it.os.map(function(o,k){return '<button class="opt" data-v="'+esc(o)+'"><kbd>'+(k+1)+'</kbd><span class="hz">'+esc(o)+'</span>'+py(o)+'</button>'}).join('')+'</div><div id="fb" class="fb"></div>'+
        '<div class="row"><button class="ghost" id="fnStop">Stopp</button></div></div>';
      document.getElementById('fnStop').addEventListener('click',home);
      [].forEach.call(v.querySelectorAll('.opt'),function(b){b.addEventListener('click',function(){if(lock)return;lock=1;var ok=b.dataset.v===it.h;
        [].forEach.call(v.querySelectorAll('.opt'),function(x){if(x.dataset.v===it.h)x.classList.add('right');else if(x===b)x.classList.add('wrong');x.disabled=true});
        grade(it.h,ok,1,'cloze');save();upd();log.push({h:it.h,ok:ok});if(S.set.speak!==false)say(it.x[0]);
        var f=document.getElementById('fb');f.className='fb '+(ok?'ok':'bad');
        f.innerHTML=(ok?'✓ 对了！ ':'✗ Nicht ganz. ')+'<span class="hz">'+esc(it.x[0])+'</span> <span class="py">'+toneHTML(it.x[1])+'</span><br><b class="hz">'+esc(it.h)+'</b> <span class="py">'+toneHTML(W(it.h).p)+'</span> — '+esc(mean(it.h))+' <button class="pri" id="nx">Weiter →</button>';
        document.getElementById('nx').addEventListener('click',function(){i++;show()});try{document.getElementById('nx').focus({preventScroll:true})}catch(e){}})})}
    function done(){var ok=log.filter(function(x){return x.ok}).length;
      v.innerHTML='<div class="panel" style="max-width:720px;margin:0 auto"><div class="done"><h3>'+(ok===log.length?'Perfekt!':ok>=log.length*.7?'Gut gemacht!':'Weiter so!')+'</h3><p>'+ok+' / '+log.length+' richtig</p><ul class="rev">'+log.map(function(x){return '<li class="'+(x.ok?'ok':'bad')+'">'+(x.ok?'✓':'✗')+' <span class="hz">'+esc(x.h)+'</span> <small>'+esc(mean(x.h))+'</small></li>'}).join('')+'</ul>'+
        '<div class="row"><button class="pri" id="fnAgain">Noch 10 Sätze →</button><button class="ghost" id="fnHome">Fertig</button></div></div></div>';
      document.getElementById('fnAgain').addEventListener('click',function(){round()});document.getElementById('fnHome').addEventListener('click',home)}
    show()}
})();
