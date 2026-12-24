/* Find a word (side menu, phone drill list, Today, Ctrl+K): one search over the word lists of all recordings, your own cards, every transcript,
   the 💡 grammar cards and the phrase books (Мосты). Type in any of the languages, in toneless pinyin or in the language of the translations.
   Chinese and German sentences come from the listening data, Russian ones from find-ru.json (python3 tools/find_index.py). Styles: shell/pages.css. */
(function(){
var D=document,PF='drillpack:';
var LN={zh:'中文',ru:'Русский',de:'Deutsch',en:'English',fr:'Français'},GR={zh:'g-zh',ru:'g-ru',de:'g-de'};
var ZW=['zhl','zhl2','zhmy','zhpod','zhfog','zhalien'];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(k,d){try{var v=localStorage.getItem(PF+k);return v==null?d:JSON.parse(v)||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(PF+k,JSON.stringify(v));return true}catch(e){return false}}
function low(s){return String(s||'').toLowerCase().replace(/ё/g,'е').normalize('NFC')}
/* without accents and tones: "huánjìng" and "huanjing", "prüfen" and "prufen" */
function bare(s){return low(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').normalize('NFC')}
var HAN=/[\u3400-\u9fff]/,CYR=/[а-яё]/i;
function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
var CACHE={};function load(f){return CACHE[f]||(CACHE[f]=fetch(f).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).catch(function(e){delete CACHE[f];throw e}))}

/* ---------- words ---------- */
var VOC={};
/* official HSK level of a Chinese word (hsk-official.json; 7 = levels 7–9), shown beside the word */
var HSKO=null,HSKP=null;function hsk(){return HSKP||(HSKP=load('hsk-official.json').then(function(d){var m={};Object.keys(d.w).forEach(function(l){d.w[l].split('\n').forEach(function(r){var w=r.split('|')[0];if(!m[w]||+l<m[w])m[w]=+l})});HSKO=m},function(){HSKP=null}))}
function hskTxt(x){var l=x&&x.l==='zh'&&HSKO&&HSKO[x.w];return l?'HSK '+(l>=7?'7–9':l):''}
function vocab(l){return l==='zh'&&!HSKO?hsk().then(function(){return vocab0(l)}):vocab0(l)}
function vocab0(l){return VOC[l]?Promise.resolve(VOC[l]):load('real-'+l+'-vocab.json').then(function(v){var W=v.w.map(function(w,i){return {l:l,i:i,w:w[0],g:w[1]||'',n:w[2],k:w[3],p:w[4]||'',a:low(w[0]),b:l==='zh'?bare(w[4]).replace(/[\s'’-]/g,''):bare(w[0]),t:bare(w[1])}});return VOC[l]={v:v,W:W}})}
/* word form → dictionary form */
var FORMS={};
function forms(l){if(FORMS[l])return Promise.resolve(FORMS[l]);
  if(l==='zh')return Promise.resolve(FORMS.zh={});
  return load(l==='de'?'dehoer-data.json':'find-ru.json').then(function(d){if(l==='ru')return FORMS.ru=d.f||{};var f=d.lex&&d.lex.f||{},o={};Object.keys(f).forEach(function(k){o[low(k)]=low(f[k])});return FORMS.de=o})}
function rank(x,q,b,lem){
  if(x.a===q)return 100;if(lem&&x.a===lem)return 95;if(x.l==='zh'&&x.b===b.replace(/\s/g,''))return 90;if(x.b===b)return 88;
  if(b.length>1||HAN.test(q)){var ws=x.t.split(/[;,/()]+/).map(function(s){return s.trim().replace(/^(to|a|an|the|le|la|les|un|une|se) /,'')});if(ws.indexOf(b)>=0)return 70}
  if(x.a.indexOf(q)===0)return 60;if(b.length>2&&x.l!=='zh'&&x.b.indexOf(b)===0)return 58;if(HAN.test(q)&&x.a.indexOf(q)>=0)return 50;
  if(b.length>2&&new RegExp('(^|[^a-zа-я])'+rx(b)+'($|[^a-zа-я])').test(x.t))return 40;
  if(b.length>3&&x.l!=='zh'&&x.a.indexOf(q)>0)return 30;return 0}

/* ---------- your cards ---------- */
function myCard(l,w){var s=null,i;
  if(l==='zh'){for(i=0;i<ZW.length;i++){var W=get(ZW[i]+':zhl-words',{});if(W[w]){s=get('zhkarten:wk-srs',{})[w]||{};break}}return s&&{d:s.d,n:s.n,a:s.a,f:'zhkarten'}}
  if(l==='de'){var G=get('dehoer:dh-words',{}),k=G[w]?w:Object.keys(G).filter(function(x){return low(x)===low(w)})[0];if(!k)return null;s=get('dekarten:wk-srs',{})[k]||{};return {d:s.d,n:s.n,a:s.a,f:'dekarten'}}
  var A=get('rul:ruLearn.vocab.v1',[]);for(i=0;i<A.length;i++)if(A[i]&&low(A[i].lemma)===low(w))return {f:'rul',box:A[i].box||0};return null}
function day(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function cardTxt(c){if(c.a)return 'In your cards, filed as known';if(c.f==='rul')return 'In your word list';if(!c.n)return 'In your cards, not practised yet';var d=(c.d||0)-day();return d<=0?'In your cards, due now':'In your cards, back '+(d===1?'tomorrow':'in '+d+' days')}
function addCard(x){var V=VOC[x.l].v,e=V.ex[x.i],r=e?V.recs[e[0]]:null,w=x.w,t=Date.now(),W;
  if(x.l==='zh'){var k=(r?r[0]:'zhpod')+':zhl-words';W=get(k,{});if(!W[w])W[w]={py:x.p,en:x.g,c:e?[{pid:r[1],s:e[1],e:e[2],h:e[3],p:'',en:e[4]||''}]:[],pid:r?r[1]:'',t:t,b:0,d:0};return put(k,W)}
  if(x.l==='de'){W=get('dehoer:dh-words',{});if(!W[w])W[w]={w:w,h:w,g:x.g,c:e?[{pid:r[1],s:e[1],e:e[2],t:e[3],w:w}]:[],pid:r?r[1]:'',t:t,b:0,d:day()};return put('dehoer:dh-words',W)}
  W=get('rul:ruLearn.vocab.v1',[]);W.unshift({lemma:w,form:w,gloss:x.g,gram:'',alts:[],ru:e?e[3]:'',fr:e?e[4]:'',a:0,b:0,lesson:r?r[1]:'',lessonTitle:r?r[3]:'',t:e?e[1]:0,te:e?e[2]:0,ss:e?e[1]:0,se:e?e[2]:0,added:t,note:'',box:0});return put('rul:ruLearn.vocab.v1',W)}

/* ---------- sentences ---------- */
var LINES={},ZSRC=[['zhl','listening-data.json',function(i){return 'audio-'+(+i<=68?1:2)+'/'+i+'.webm'}],['zhl2','listening2-data.json',function(i){return 'audio-'+(+i<=87?3:4)+'/'+i+'.webm'}],['zhmy','story-data.json',function(i){return 'audio-5/'+i+'.webm'}],
  ['zhalien','alien-data.json',function(i){return 'audio-8/'+i+'.webm'}],['zhfog','fog-data.json',function(i){return 'audio-7/'+i+'.webm'}],['zhpod','podcast-data.json',function(i){return 'audio-6/'+i+'.webm'}]];
var ZN={zhl:'听力 1',zhl2:'听力 2',zhpod:'播客',zhmy:'神秘的电话',zhalien:'外星人在上海',zhfog:'雾中信'};
function chunks(l){return l==='zh'?ZSRC.map(function(s){return s[0]}):[l]}
function lines(c){if(LINES[c])return Promise.resolve(LINES[c]);var out=[];
  if(c==='de')return load('dehoer-data.json').then(function(d){d.parts.forEach(function(p){(p.blocks||[]).forEach(function(b){(b.lines||[]).forEach(function(x){if(x&&x[2]&&!/\(EN\)$/.test(x[3]||''))out.push({f:'dehoer',p:p.id,n:p.title,s:x[0],e:x[1],t:x[2],u:(p.video?'video-de/'+p.id+'.mp4':'audio-de/'+p.id+'.webm')})})})});return LINES.de=out});
  if(c==='ru')return load('find-ru.json').then(function(d){d.lines.forEach(function(x){var r=d.recs[x[0]];out.push({f:'rul',p:r[1],n:r[2],s:x[1],e:x[2],t:x[3],r:x[4],u:'audio-ru/'+r[1]+'.mp3',mp3:1})});return LINES.ru=out});
  var S=ZSRC.filter(function(s){return s[0]===c})[0];
  return load(S[1]).then(function(d){delete CACHE[S[1]];Object.keys(d.p).sort().forEach(function(id){var p=d.p[id];(p.blocks||[]).forEach(function(b){(b.lines||[]).forEach(function(x){if(x&&x[0]!=null&&x[2])out.push({f:c,p:id,n:ZN[c]+' '+(p.zh||p.title||id),s:x[0],e:x[1],t:x[2],y:x[3]||'',r:x[4]||'',u:S[2](id)})})})});return LINES[c]=out})}
function matcher(l,q,lem){
  /* 一…就, je … desto: the parts in this order, not too far apart */
  if(/…|\.{3}/.test(q)){var ps=q.split(/\s*(?:…|\.{3})\s*/).filter(Boolean),gx=new RegExp(ps.map(function(s){return '('+rx(s)+')'}).join(l==='zh'?'([^。！？]{0,14}?)':'([^.!?]{0,70}?)'),'g');
    return function(t){var o=[],m,s=low(t);if(s.length!==t.length||!ps.length)return o;gx.lastIndex=0;while((m=gx.exec(s))&&m[0]){var x=m.index;for(var i=1;i<m.length;i++){if(i%2)o.push([x,x+m[i].length]);x+=m[i].length}}return o}}
  if(l==='zh')return function(t){var o=[],i=t.indexOf(q);while(i>=0){o.push([i,i+q.length]);i=t.indexOf(q,i+q.length)}return o};
  var F=FORMS[l]||{},set={};set[q]=1;if(lem){set[lem]=1;Object.keys(F).forEach(function(k){if(F[k]===lem)set[k]=1})}
  if(/\s/.test(q)){var re=new RegExp('(^|[^\\p{L}])('+rx(q)+')','gu');return function(t){var o=[],m,s=low(t);if(s.length!==t.length)return o;re.lastIndex=0;while((m=re.exec(s)))o.push([m.index+m[1].length,m.index+m[0].length]);return o}}
  return function(t){var o=[],m,w=/[\p{L}][\p{L}\-]*/gu;while((m=w.exec(t)))if(set[low(m[0])])o.push([m.index,m.index+m[0].length]);return o}}
function hl(t,R){var h='',p=0;R.forEach(function(r){h+=esc(t.slice(p,r[0]))+'<mark>'+esc(t.slice(r[0],r[1]))+'</mark>';p=r[1]});return h+esc(t.slice(p))}

/* ---------- play one sentence ---------- */
var au=null,end=0,btn=null;
function stop(){if(au)try{au.pause()}catch(e){}if(btn){btn.classList.remove('on');btn=null}}
function play(x,b){var same=btn===b;stop();if(same)return;if(!au){au=new Audio();au.preload='auto';au.addEventListener('timeupdate',function(){if(end&&au.currentTime>=end)stop()});au.addEventListener('ended',stop);
    au.addEventListener('error',function(){if(btn){btn.classList.remove('on');btn.classList.add('bad');btn.title='This recording needs the internet, or save it first in the Listening library';btn=null}})}
  btn=b;b.classList.remove('bad');b.classList.add('on');end=0;
  if(x.mp3){ /* the Russian mp3s have a fixed bit rate (120 bytes for every 0.024 s): fetch just this sentence */
    var a=Math.max(0,Math.floor((x.s-.1)/.024))*120,z=Math.ceil((x.e+.25)/.024)*120;
    fetch(x.u,{headers:{Range:'bytes='+a+'-'+(z-1)}}).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer().then(function(q){return r.status===200?q.slice(a,z):q})}).then(function(q){if(btn!==b)return;if(au._o)URL.revokeObjectURL(au._o);au._o=URL.createObjectURL(new Blob([q],{type:'audio/mpeg'}));au.src=au._o;var p=au.play();if(p)p.catch(function(){})}).catch(function(){if(btn===b){b.classList.add('bad');stop()}});return}
  var go=function(){if(btn!==b)return;au.currentTime=Math.max(0,x.s-.12);end=x.e+.2;var p=au.play();if(p)p.catch(function(){})};
  if(au._u===x.u&&au.readyState>0)go();else{au._u=x.u;au.src=x.u;au.addEventListener('loadedmetadata',go,{once:true});au.load()}
  if(x.u!==au._u)au._u=x.u}

/* ---------- the page ---------- */
var ST={q:'',l:''},RUN=0,HITS=[],OPEN=null,SHOWN=[];
function wordHTML(x,j,open){var c=myCard(x.l,x.w);
  return '<article class="fw-w'+(open?' open':'')+'" data-l="'+x.l+'" data-j="'+j+'"><button type="button" class="fw-h" data-fw="'+j+'" aria-expanded="'+!!open+'"><b lang="'+x.l+'">'+esc(x.w)+'</b>'+(x.p?'<em>'+esc(x.p)+'</em>':'')+'<span>'+esc(x.g)+'</span><small>'+LN[x.l]+(hskTxt(x)?' · '+hskTxt(x):'')+(c?' ✓':'')+'</small></button>'+(open?'<div class="fw-b" id="fwB"></div>':'')+'</article>'}
function countIn(x){return VOC[x.l].v.recs.length}
function openWord(j){OPEN=j;var pg=D.getElementById('today'),x=HITS[j];if(!x)return;stop();
  [].forEach.call(pg.querySelectorAll('.fw-w'),function(a){var i=+a.dataset.j,on=i===j;if(on!==a.classList.contains('open')){var t=D.createElement('div');t.innerHTML=wordHTML(HITS[i],i,on);a.replaceWith(t.firstChild)}});
  var b=pg.querySelector('#fwB');if(!b)return;var c=myCard(x.l,x.w);
  b.innerHTML='<p class="fw-m">In '+x.n+' of '+countIn(x)+' recordings, '+x.k.toLocaleString('en-GB')+' time'+(x.k===1?'':'s')+(x.l==='zh'&&HSKO?' · '+(hskTxt(x)?hskTxt(x)+' in the official word list':'not in the official HSK word list'):'')+'</p><p class="fw-a">'+(c?'<span class="fw-c">✓ '+cardTxt(c)+'</span>':'<button type="button" class="td-btn" data-fwadd="'+j+'">＋ Add to my cards</button>')+
    (x.p||x.l?' <button type="button" class="td-btn g" data-fwsay="'+j+'" aria-label="Hear the word">🔊 Hear it</button>':'')+'</p><div id="fwS"></div>';
  sentences(D.getElementById('fwS'),x.l,x.a,x.a)}
/* sentences: chunk by chunk, so the first ones are there at once */
function sentences(box,l,q,lem){var run=++RUN,C=chunks(l),i=0,seen={},want=8,all=[],shown=0,recs={};SHOWN=[];
  box.innerHTML='<h3>In your recordings</h3><ol class="fw-s"></ol><p class="fw-n" role="status">Looking through the recordings…</p>';
  var ol=box.querySelector('ol'),nt=box.querySelector('.fw-n'),M=null;
  function row(x,R){SHOWN.push(x);return '<li><button type="button" class="fw-p" data-fwp="'+(SHOWN.length-1)+'" aria-label="Play the sentence"></button><div><p lang="'+l+'">'+hl(x.t,R)+'</p>'+(x.y?'<p class="y">'+esc(x.y)+'</p>':'')+(x.r?'<p class="r">'+esc(x.r)+'</p>':'')+'<button type="button" class="fw-o" data-fwo="'+(SHOWN.length-1)+'">'+esc(x.n)+'</button></div></li>'}
  function flush(){var h='';while(shown<want&&shown<all.length){h+=row(all[shown][0],all[shown][1]);shown++}if(h)ol.insertAdjacentHTML('beforeend',h)}
  function note(done){var n=all.length;if(!n)nt.textContent=done?'No sentence with it in the recordings.':'Looking through the recordings…';
    else{nt.innerHTML=(done?'':'At least ')+n.toLocaleString('en-GB')+' sentence'+(n===1?'':'s')+' in '+Object.keys(recs).length+' recording'+(Object.keys(recs).length===1?'':'s')+(done?'':', still looking…')+(shown<n?' <button type="button" class="td-btn g" data-fwmore="1">Show more</button>':'')}}
  box._more=function(){want+=20;flush();note(i>=C.length)};
  function next(){if(run!==RUN||!box.isConnected)return;if(i>=C.length){note(true);return}
    lines(C[i]).then(function(L){if(run!==RUN||!box.isConnected)return;var part=[];L.forEach(function(x){var R=M(x.t);if(!R.length||seen[x.t])return;seen[x.t]=1;recs[x.f+x.p]=1;part.push([x,R])});
      /* short sentences are the clearest examples; the ones on screen stay where they are */
      part.sort(function(a,b){var s=function(y){var n=y[0].t.length;return n<(l==='zh'?6:22)?300:n};return s(a)-s(b)});all=all.concat(part);
      flush();i++;note(i>=C.length);setTimeout(next,0)}).catch(function(){i++;if(i>=C.length&&!all.length)nt.textContent='The recordings’ texts could not be loaded. Connect to the internet once and try again.';else next()})}
  forms(l).then(function(){M=matcher(l,q,lem);next()},function(){M=matcher(l,q,null);next()})}

function results(){var pg=D.getElementById('today'),R=pg.querySelector('#fwR');if(!R)return;var raw=ST.q.trim(),q=low(raw),b=bare(raw),run=++RUN;stop();OPEN=null;
  if(!q){HITS=[];R.innerHTML='<p class="fw-hint">Try 环境, huanjing, Entscheidung, поехать or “environment”.</p>';return}
  var ls=ST.l?[ST.l]:HAN.test(raw)?['zh']:CYR.test(raw)?['ru']:['de','zh','ru'],phr=!ST.l||ST.l==='de'||ST.l==='ru'||ST.l==='zh';
  if(!R.querySelector('.fw-w'))R.innerHTML='<p class="fw-hint">Searching…</p>';
  Promise.all(ls.map(function(l){return Promise.all([vocab(l),l==='zh'?{}:forms(l).catch(function(){return {}})]).then(function(a){var lem=a[1][q];return a[0].W.map(function(x){return [rank(x,q,b,lem),x]}).filter(function(y){return y[0]>0})},function(){return null})})).then(function(P){
    if(run!==RUN)return;if(P.every(function(p){return !p})){R.innerHTML='<p class="fw-hint">The word lists could not be loaded. Connect to the internet once and try again.</p>';return}
    var A=[].concat.apply([],P.filter(Boolean)).sort(function(x,y){return y[0]-x[0]||y[1].k-x[1].k});HITS=A.slice(0,12).map(function(y){return y[1]});var top=A.length?A[0][0]:0,only=ST.l||(ls.length===1?ls[0]:'');
    /* a phrase of several words is looked up as it stands, not as the one word it contains */
    var multi=HITS.length&&top>=(/\s|…/.test(q)?88:70);
    R.innerHTML=(HITS.length?'<div class="fw-l">'+HITS.map(function(x,j){return wordHTML(x,j,false)}).join('')+'</div>':'')+'<div id="fwG"></div><div id="fwB2"></div>'+(multi?'':'<div id="fwT"></div>');
    if(multi)openWord(0);
    else{var l=only||(HITS[0]&&top>=70?HITS[0].l:'de');sentences(R.querySelector('#fwT'),l,l==='zh'?raw:q,null)}
    grammar(R.querySelector('#fwG'),only?[only]:['zh','de','ru'],q,b);if(phr)phrases(R.querySelector('#fwB2'),q,b)})}
function grammar(box,ls,q,b){if(b.length<2&&!HAN.test(q))return;Promise.all(ls.map(function(l){return load(l+'-gram.json').then(function(d){var o=[];d.s.forEach(function(s){(s.i||[]).forEach(function(i){var t=low(i.t),n=bare(i.n),k=bare(i.k),s=t===q?9:t.indexOf(q)>=0?7:n===b?8:new RegExp('(^|[^a-zа-я])'+rx(b)).test(n)?6:(' '+k+' ').indexOf(' '+b+' ')>=0||HAN.test(q)&&low(i.k).indexOf(q)>=0?4:0;if(s)o.push([s,l,i])})});return o},function(){return []})})).then(function(A){if(!box.isConnected)return;
    var H=[].concat.apply([],A).sort(function(x,y){return y[0]-x[0]}).slice(0,5);if(H.length)box.innerHTML='<h3>Grammar cards</h3><ul class="fw-g">'+H.map(function(h){return '<li><button type="button" data-fwg="'+esc(h[1]+'|'+h[2].id)+'" data-l="'+h[1]+'"><b>'+esc(h[2].t)+'</b><span>'+esc(h[2].n||'')+'</span><small>'+LN[h[1]]+'</small></button></li>'}).join('')+'</ul>'})}
var BK=[['rm','Redemittel','deredem'],['pv','Phrasal verbs','enpv'],['col','Collocations','encol']];
function phrases(box,q,b){if(b.length<3&&!HAN.test(q))return;var re=HAN.test(q)?null:new RegExp('(^|[^a-zа-я])'+rx(b));
  Promise.all(BK.map(function(k){return load('bridge-'+k[0]+'.json').then(function(d){var o=[];d.sections.forEach(function(s){(s.items||[]).forEach(function(i){var h=['en','de','fr','ru','zh'].filter(function(l){return i[l]&&(re?re.test(bare(i[l])):i[l].indexOf(q)>=0)});if(h.length)o.push({b:k,i:i,h:h,s:s})})});return o},function(){return []})})).then(function(A){if(!box.isConnected)return;
    var H=[].concat.apply([],A).sort(function(x,y){return x.i[x.h[0]].length-y.i[y.h[0]].length}).slice(0,6);if(!H.length)return;
    box.innerHTML='<h3>Phrases in five languages</h3><ul class="fw-f">'+H.map(function(x){return '<li><dl>'+x.h.concat(['de','en','fr','ru','zh'].filter(function(l){return x.i[l]&&x.h.indexOf(l)<0})).map(function(l){return '<div'+(x.h.indexOf(l)>=0?' class="hit"':'')+'><dt>'+l.toUpperCase()+'</dt><dd lang="'+l+'">'+esc(x.i[l])+'</dd></div>'}).join('')+'</dl><button type="button" class="fw-o" data-fwb="'+x.b[2]+'">'+esc(x.b[1])+', '+esc(x.s.e||x.s.t)+'</button></li>'}).join('')+'</ul>'})}

window.__dpPages=window.__dpPages||{};
window.__dpPages.find={render:function(pg){var nq=window.__dpFindQ;window.__dpFindQ=null;
  if(pg.querySelector('.fw')){if(nq!=null){ST.q=nq;pg.querySelector('#fwQ').value=nq;results()}return}
  if(nq!=null)ST.q=nq;
  pg.innerHTML='<div class="td fw"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-home="1">‹ Today</button></p><h1>Find a word</h1></div></div>'+
    '<input id="fwQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="A word, pinyin or its meaning" aria-label="Find a word" value="'+esc(ST.q)+'">'+
    '<div class="mf fw-ls" role="group" aria-label="Language">'+[['','All'],['zh','中文'],['de','Deutsch'],['ru','Русский']].map(function(l){return '<button type="button" data-fwl="'+l[0]+'" aria-pressed="'+(ST.l===l[0])+'">'+l[1]+'</button>'}).join('')+'</div><div id="fwR" aria-live="off"></div></div>';
  var i=pg.querySelector('#fwQ'),t=0;i.addEventListener('input',function(){ST.q=i.value;clearTimeout(t);t=setTimeout(results,HAN.test(i.value)?180:320)});
  i.addEventListener('keydown',function(e){if(e.key==='Enter'){clearTimeout(t);results();if(matchMedia('(pointer:coarse)').matches)i.blur()}});
  setTimeout(function(){try{i.focus({preventScroll:true});i.select()}catch(e){}},60);results()}};
D.addEventListener('click',function(e){var pg=D.getElementById('today');if(!pg||!pg.contains(e.target)||!pg.querySelector('.fw'))return;var t=function(s){return e.target.closest(s)},x;
  if(x=t('[data-fwl]')){ST.l=x.dataset.fwl;[].forEach.call(pg.querySelectorAll('[data-fwl]'),function(b){b.setAttribute('aria-pressed',String(b===x))});results()}
  else if(x=t('[data-fwadd]')){var w=HITS[+x.dataset.fwadd];if(addCard(w)){x.outerHTML='<span class="fw-c">✓ '+cardTxt(myCard(w.l,w.w)||{})+'</span>'}}
  else if(x=t('[data-fwsay]')){var v=HITS[+x.dataset.fwsay];try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(v.w);u.lang={zh:'zh-CN',de:'de-DE',ru:'ru-RU'}[v.l];speechSynthesis.speak(u)}catch(er){}}
  else if(x=t('[data-fwp]'))play(SHOWN[+x.dataset.fwp],x)
  else if(x=t('[data-fwo]')){var s=SHOWN[+x.dataset.fwo];stop();if(window.__dpOpenRec)window.__dpOpenRec(s.f,s.p)}
  else if(t('[data-fwmore]')){var bx=t('#fwS,#fwT');if(bx&&bx._more)bx._more()}
  else if(x=t('[data-fwg]')){var g=x.dataset.fwg.split('|');if(window.__dpGram)window.__dpGram.go(g[1],g[0])}
  else if(x=t('[data-fwb]')){var tb=D.getElementById('t-'+x.dataset.fwb);if(tb)tb.click()}
  else if(x=t('[data-fw]')){var j=+x.dataset.fw;if(OPEN===j){OPEN=null;RUN++;stop();var a=x.closest('.fw-w'),n=D.createElement('div');n.innerHTML=wordHTML(HITS[j],j,false);a.replaceWith(n.firstChild)}else openWord(j)}});
addEventListener('drillpack:page',function(){var pg=D.getElementById('today');if(!pg||pg.hidden||!pg.querySelector('.fw'))stop()});addEventListener('drillpack:switch',stop);
})();
