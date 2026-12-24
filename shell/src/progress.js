/* Progress (side menu, phone drill list, Today): what you know, when you practised, whether your answers get better, how much you have heard.
   Everything is read from the progress the drills already keep; nothing is sent anywhere. The styles are in shell/pages.css.
   - The garden: one plant per language. Every card or task you have practised is a leaf, a bud or a flower, by how long you can already wait
     before it comes back (under a week, 1 to 3 weeks, 3 weeks or more). Cards never answered lie in the soil as seeds.
   - A new drill with spaced repetition needs one line in SRC below. */
(function(){
var D=document;
var LANGS=[['g-zh','中文','zh'],['g-ru','Русский','ru'],['g-de','Deutsch','de'],['g-fr','Français','fr'],['g-en','English','en'],['by','Беларуская','by'],['cu','Словѣньскъ','cu']];
var PF='drillpack:',LN={};LANGS.forEach(function(l){LN[l[0]]=l[1]});
function get(k){try{var v=localStorage.getItem(PF+k);return v==null?null:JSON.parse(v)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function p2(n){return String(n).padStart(2,'0')}
function key(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function norm(k){k=String(k);var m=/^(\d{4})(\d\d)(\d\d)$/.exec(k);return m?m[1]+'-'+m[2]+'-'+m[3]:k}
function back(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d}
function nf(n){return n.toLocaleString('en-GB')}
function mins(m){m=Math.round(m);if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' min':'')}
function pl(n,w){return nf(n)+' '+w+(n===1?'':'s')}
function nameOf(f){return f==='phr'?'Saved phrases':window.__dpNameOf?window.__dpNameOf(f):f}

/* ---------- where each drill keeps its cards; each reader calls add(days until it comes back, or -1 for never answered) ---------- */
var G=[0,1,3,7,16,35],W=[0,1,3,7,14,30,60,120],C=[1,3,7,14,30,60,120];
function vals(o){return o&&typeof o==='object'?Object.keys(o).map(function(k){return o[k]}).filter(function(x){return x&&typeof x==='object'}):[]}
function tasks(o,add){vals(o&&o.it).forEach(function(r){if(r.n)add(G[r.b]||0)})}
function sm2(o,add){vals(o&&o.cards).forEach(function(c){add(c.q||(!c.n&&!c.s)?-1:c.i||0)})}
function boxes(o,add){vals(o&&o.srs).forEach(function(r){add(G[r.b]||0)})}
function deck(fid,lists){return function(o,add){o=o||{};var seen={};lists.forEach(function(k){var L=get(k);if(L)Object.keys(L).forEach(function(w){if(!L[w]||seen['$'+w])return;seen['$'+w]=1;var r=o[w];if(r&&r.a)add(120);else add(r&&r.n?W[r.b]||0:-1)})})}}
function phr(o,add){vals(o&&o.items).forEach(function(r){var s=r.srs||{};add(s.n?(s.need>0?0:C[s.b]||0):-1)})}
function conn(o,add){vals(o&&o.P&&o.P.rv).forEach(function(r){add(C[r.n]||0)})}
function book(src){return function(o,add){var S=o&&o.srs||{};Object.keys(S).forEach(function(k){if(k.split(':')[0]!==src)return;add(S[k].r?S[k].i||0:-1)})}}
var ZW=['zhl','zhl2','zhmy','zhpod','zhfog','zhalien'];
var SRC=[
 ['g-zh','zhkarten','zhkarten:wk-srs',deck('zhkarten',ZW.map(function(f){return f+':zhl-words'})),1],['g-zh','phr','phrases:zh',phr],['g-zh','zhv','zhv:zhv-v1',sm2],
 ['g-zh','hsk','hsk:zh-hsk4-trainer-v1',function(o,add){var w=o&&o.w||{};Object.keys(w).forEach(function(k){add(w[k]>=4?30:w[k]>=2?7:0)})}],
 ['g-zh','zhpat','zhpat:state-v1',tasks],['g-zh','zhkou','zhkou:state-v1',tasks],['g-zh','zhprep','zhprep:state-v1',tasks],['g-zh','zhff','zhff:zhff-v1',tasks],['g-zh','zhconn','zhconn:conn-zh-v1',conn],
 ['g-zh','zhan','zhan:analiz-zh-v1',boxes],['g-zh','zhwr','zhwr:write-zh-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-zh','zhret','zhret:zhret-v1',function(o,add){vals(o&&o.t).forEach(function(r){if(r.last)add([1,1,2,4,7,14,30][r.lv]||0)})}],
 ['g-ru','rul','rul:ruLearn.vocab.v1',function(o,add){(Array.isArray(o)?o:[]).forEach(function(r){add(r&&r.box?[0,1,3,7,14,30][Math.min(5,r.box)]:-1)})}],['g-ru','phr','phrases:ru',phr],['g-ru','rubild','rubild:rubild-v1',sm2],
 ['g-ru','ruth','ruth:ruth-v1',tasks],['g-ru','motion','motion:motion-v1',tasks],['g-ru','ruff','ruff:ruff-v1',tasks],['g-ru','rudeprep','prep-rude:v1',tasks],['g-ru','ruconn','ruconn:conn-ru-v1',conn],['g-ru','ruan','ruan:analiz-ru-v1',boxes],
 ['g-ru','ruwr','ruwr:write-ru-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-de','dekarten','dekarten:wk-srs',deck('dekarten',['dehoer:dh-words']),1],['g-de','phr','phrases:de',phr],['g-de','debild','debild:debild-v1',sm2],['g-de','deirr','deirr:irr-v1',sm2],['g-de','derek','derek:rek-v1',sm2],
 ['g-de','deredem','bridge:bridge-v1',book('rm')],['g-de','denat','denat:denat-v1',tasks],['g-de','deff','deff:deff-v1',tasks],['g-de','deconn','deconn:conn-de-v1',conn],['g-de','deakad','deakad:akad-de-v1',boxes],['g-de','dean','dean:analiz-de-v1',boxes],
 ['g-de','dewr','dewr:write-de-v1',function(o,add){(o&&o.log||[]).forEach(function(c){add(G[(c.srs||{}).b]||0)})}],
 ['g-fr','frnat','frnat:frnat-v1',tasks],['g-fr','frconn','frconn:conn-fr-v1',conn],['g-fr','frakad','frakad:akad-fr-v1',boxes],['g-fr','fran','fran:analiz-fr-v1',boxes],
 ['g-en','enpv','bridge:bridge-v1',book('pv')],['g-en','encol','bridge:bridge-v1',book('col')],['g-en','ennat','ennat:ennat-v1',tasks],['g-en','enconn','enconn:conn-en-v1',conn]];
/* answers per day: [language, key, field, answered, right] (right: null when the drill only counts answers) */
function ac(d){return d&&typeof d==='object'?[+d.a||+d.n||0,+d.c||0]:[+d||0,null]}
function wr(d){return Array.isArray(d)?[(+d[0]||0)+(+d[1]||0),+d[0]||0]:[0,null]}
var LOGS=[['g-zh','hsk:zh-hsk4-trainer-v1','days',ac],['g-zh','zhv:zhv-v1','days',ac],['g-zh','zhpat:state-v1','log',wr],['g-zh','zhkou:state-v1','log',wr],['g-zh','zhprep:state-v1','log',wr],['g-zh','zhff:zhff-v1','log',wr],
 ['g-ru','ru:rgd-progress-v1','days',ac],['g-ru','rubild:rubild-v1','days',ac],['g-ru','ruth:ruth-v1','log',wr],['g-ru','motion:motion-v1','log',wr],['g-ru','ruff:ruff-v1','log',wr],['g-ru','prep-rude:v1','log',wr],
 ['g-de','de:dgd-progress','days',ac],['g-de','satz:de-satzbau-progress-v1','days',ac],['g-de','debild:debild-v1','days',ac],['g-de','deirr:irr-v1','days',ac],['g-de','derek:rek-v1','days',ac],['g-de','denat:denat-v1','log',wr],['g-de','deff:deff-v1','log',wr],
 ['g-fr','frnat:frnat-v1','log',wr],['g-en','ennat:ennat-v1','log',wr],['cu','cu:ocs-progress-v1','days',ac]];

function cards(){var out={};LANGS.forEach(function(l){out[l[0]]={c:[0,0,0,0],dr:[]}});
  SRC.forEach(function(s){var o=get(s[2]);if(o==null&&!s[4])return;var c=[0,0,0,0];
    try{s[3](o,function(iv){c[iv<0?0:iv<7?1:iv<21?2:3]++})}catch(e){}
    if(!(c[0]+c[1]+c[2]+c[3]))return;var L=out[s[0]];for(var i=0;i<4;i++)L.c[i]+=c[i];L.dr.push({f:s[1],c:c})});
  return out}
function perDay(){var A={},days={},M={},LM={};
  function put(l,d,n,ok){var x=A[l]=A[l]||{},y=x[d]=x[d]||[0,0,0];y[0]+=n;if(ok!=null){y[1]+=n;y[2]+=ok}}
  LOGS.forEach(function(g){var o=get(g[1]),d=o&&o[g[2]];if(d)Object.keys(d).forEach(function(k){var v=g[3](d[k]),q=norm(k);if(v[0]&&/^\d{4}-\d\d-\d\d$/.test(q))put(g[0],q,v[0],v[1])})});
  (get('shell:days')||[]).forEach(function(d){days[d]=1});
  var ks=[];try{ks=window.__dpStore.keys(PF+'mins:').concat(window.__dpStore.keys(PF+'lmins:'))}catch(e){}
  ks.forEach(function(k){k=k.slice(PF.length);var o=get(k)||{},lm=k.indexOf('lmins:')===0;Object.keys(o).forEach(function(d){if(lm){Object.keys(o[d]||{}).forEach(function(l){var x=LM[l]=LM[l]||{};x[d]=(x[d]||0)+(+o[d][l]||0)})}else{M[d]=(M[d]||0)+(+o[d]||0);days[d]=1}})});
  Object.keys(A).forEach(function(l){Object.keys(A[l]).forEach(function(d){days[d]=1})});
  return {ans:A,days:days,min:M,lmin:LM}}

/* ---------- one count a day, for the growth line ---------- */
var SN='shell:psnap';
function snap(){var o=get(SN)||{},t=key(new Date()),c=cards(),x={};Object.keys(c).forEach(function(l){var v=c[l].c;if(v[1]+v[2]+v[3])x[l]=v});
  if(!Object.keys(x).length)return;o[t]=x;var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];try{localStorage.setItem(PF+SN,JSON.stringify(o))}catch(e){}}
(window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){setTimeout(function(){try{if(!(get(SN)||{})[key(new Date())])snap()}catch(e){}},20000)});
function known(x,l){x=x||{};return l?(x[l]||[0,0,0,0])[3]:Object.keys(x).reduce(function(s,k){return s+x[k][3]},0)}

/* ---------- the garden ---------- */
var ST=[['new','Seeds','never answered yet'],['learn','Leaves','come back within a week'],['grow','Buds','1 to 3 weeks'],['know','Flowers','known: 3 weeks or more']];
/* petals: how many, length, width, whether there is a second ring – every language has its own flower */
var FL={'g-zh':[5,8.2,7.4],'g-ru':[11,9.2,3.2],'g-de':[8,9,4.4],'g-fr':[3,10,7],'g-en':[6,7.4,7],by:[5,8,5.6],cu:[4,8.6,6.4]};
function flower(l,x,y,r){var f=FL[l]||FL['g-zh'],h='',i;for(i=0;i<f[0];i++)h+='<ellipse cx="0" cy="'+(-f[1]*.62)+'" rx="'+f[2]/2+'" ry="'+f[1]*.62+'" transform="rotate('+(360/f[0]*i+r)+')"/>';
  return '<g class="pg-fl" transform="translate('+x+' '+y+')"><g class="pg-n"><g class="pg-pt">'+h+'</g><circle r="2.7" class="pg-ct"/></g></g>'}
function bud(x,y,r){return '<g transform="translate('+x+' '+y+') rotate('+r+')"><g class="pg-n"><path class="pg-pt" d="M0-9.5C4-6 4-1.5 0 1.5C-4-1.5-4-6 0-9.5z"/><path class="pg-lf" d="M-3.4-3.4C-3 .8-1.4 2.4 0 2.6C1.4 2.4 3 .8 3.4-3.4C1.8-1.8.9-1.2 0-1.2S-1.8-1.8-3.4-3.4z"/></g></g>'}
function leaf(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+' 1)"><g class="pg-n"><path class="pg-lf" d="M0 0C3-7 10-9 16-7C14-1 7 3 0 0z"/><path class="pg-vn" d="M1-.4C5-3 9-5 13-6"/></g></g>'}
var UN=[1,2,5,10,20,25,50,100,200,250,500,1000];
function unitOf(c){var m=1;LANGS.forEach(function(l){var v=c[l[0]].c;m=Math.max(m,v[1]+v[2]+v[3])});for(var i=0;i<UN.length;i++)if(m/UN[i]<=26)return UN[i];return 2000}
function plant(l,v,u){
  var n=v.map(function(x){return x?Math.max(1,Math.round(x/u)):0}),N=n[1]+n[2]+n[3],i,h='';
  var kinds=[];for(i=0;i<n[1];i++)kinds.push(1);for(i=0;i<n[2];i++)kinds.push(2);for(i=0;i<n[3];i++)kinds.push(3);
  var sp=Math.min(11,200/Math.max(1,N)),H=N?16+N*sp:0,g=236,sway=function(t){return 50+Math.sin(t*2.6)*5*(l.length%2?1:-1)*Math.min(1,N/6)};
  if(N){var d='M50 '+g;for(i=1;i<=12;i++){var t=i/12;d+=' L'+sway(t).toFixed(1)+' '+(g-H*t).toFixed(1)}h+='<path class="pg-st" pathLength="1" d="'+d+'"/>'}
  kinds.forEach(function(k,j){var top=j===N-1,t=N===1?1:(j+1)/N,y=g-H*t,x=sway(t),s=j%2?1:-1,w='<g style="--d:'+(j*32)+'ms">';
    if(k===1)h+=w+leaf(x.toFixed(1),(y+4).toFixed(1),s*(top?.8:1))+'</g>';
    else{var bx=top?x:x+s*(15+(j*7)%9),by=top?y-2:y-7;h+=w+(top?'':'<path class="pg-st pg-br" d="M'+x.toFixed(1)+' '+(y+5).toFixed(1)+'Q'+(x+s*4).toFixed(1)+' '+(y-3).toFixed(1)+' '+bx.toFixed(1)+' '+by.toFixed(1)+'"/>')+
      (k===2?bud(bx.toFixed(1),by.toFixed(1),top?0:s*24):flower(l,bx.toFixed(1),by.toFixed(1),(j*37)%60))+'</g>'}});
  h+='<path class="pg-so" d="M14 '+g+'Q50 '+(g-9)+' 86 '+g+'Q84 '+(g+19)+' 50 '+(g+20)+'T14 '+g+'z"/>';
  for(i=0;i<Math.min(n[0],12);i++)h+='<ellipse class="pg-sd" cx="'+(27+(i%6)*9+(i>5?4:0))+'" cy="'+(g+5+(i>5?6:0))+'" rx="2" ry="1.5"/>';
  var top0=Math.min(190,g-H-16);return '<svg viewBox="0 '+top0.toFixed(0)+' 100 '+(258-top0).toFixed(0)+'" aria-hidden="true">'+h+'</svg>'}
function gardenHTML(c,sel,u){
  return '<div class="pg-garden" role="group" aria-label="What you know, by language">'+LANGS.map(function(l){var v=c[l[0]].c,t=v[1]+v[2]+v[3],any=t+v[0];
    return '<button type="button" class="pg-pl'+(any?'':' none')+'" data-pgl="'+l[0]+'" data-l="'+l[2]+'" aria-pressed="'+(sel===l[0])+'" aria-label="'+esc(l[1]+': '+(any?v[3]+' known, '+v[2]+' growing, '+v[1]+' learning, '+v[0]+' new':'no cards yet'))+'">'+
      plant(l[0],v,u)+'<b>'+esc(l[1])+'</b><small>'+(any?nf(v[3])+' known':/^(by|cu)$/.test(l[0])?'no cards':'not planted')+'</small></button>'}).join('')+'</div>'+
    '<p class="pg-key">'+['<svg viewBox="-4 -5 24 12"><ellipse class="pg-sd" cx="8" cy="1" rx="3" ry="2.3"/></svg>','<svg viewBox="-3 -11 24 15">'+leaf(0,1,1)+'</svg>','<svg viewBox="-9 -11 18 15">'+bud(0,0,0)+'</svg>','<svg viewBox="-11 -11 22 22">'+flower('g-zh',0,0,0)+'</svg>'].map(function(s,i){return '<span>'+s+'<b>'+ST[i][1]+'</b> '+ST[i][2]+'</span>'}).join('')+
    (u>1?'<span class="pg-un">Each one stands for about '+nf(u)+' cards.</span>':'')+'</p>'}
function bar(c,big){var t=c[0]+c[1]+c[2]+c[3]||1;return '<span class="pg-bar'+(big?' big':'')+'">'+[3,2,1,0].map(function(i){return c[i]?'<i class="s'+i+'" style="flex-grow:'+(c[i]/t)+'" title="'+esc(ST[i][1]+': '+c[i])+'"></i>':''}).join('')+'</span>'}
function detHTML(c,l,sn){var v=c[l].c,L=LANGS.filter(function(x){return x[0]===l})[0],any=v[0]+v[1]+v[2]+v[3];
  if(!any)return '<div class="pg-det" data-l="'+L[2]+'"><h3>'+esc(L[1])+'</h3><p class="pg-mut">'+(/^(by|cu)$/.test(l)?'This drill has no word cards; its practice counts in the calendar below.':'Practise a drill with cards here, and the first leaves appear.')+'</p></div>';
  var ks=Object.keys(sn).sort(),old=null,w=key(back(7));ks.forEach(function(k){if(k<=w)old=k});if(!old&&ks[0]&&ks[0]<=key(back(2)))old=ks[0];
  var df=old?v[3]-known(sn[old],l):0;
  return '<div class="pg-det" data-l="'+L[2]+'"><div class="pg-dh"><h3>'+esc(L[1])+'</h3>'+(df>0?'<span class="pg-up">'+nf(df)+' more known since '+new Date(old+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'</span>':'')+'</div>'+bar(v,1)+
    '<ul class="pg-nums">'+[3,2,1,0].map(function(i){return '<li><i class="s'+i+'"></i><b>'+nf(v[i])+'</b> '+['new','learning','growing','known'][i]+'</li>'}).join('')+'</ul>'+
    '<ul class="pg-dr">'+c[l].dr.slice().sort(function(a,b){var s=function(x){return x.c[0]+x.c[1]+x.c[2]+x.c[3]};return s(b)-s(a)}).map(function(d){var t=d.c[0]+d.c[1]+d.c[2]+d.c[3],f=d.f==='phr'?{'g-zh':'zhkarten','g-de':'dekarten','g-ru':'rul'}[l]:d.f;
      return '<li><button type="button" data-open="'+esc(f)+'"><span>'+esc(nameOf(d.f))+'</span>'+bar(d.c)+'<small>'+nf(d.c[3])+' of '+nf(t)+'</small></button></li>'}).join('')+'</ul></div>'}

/* ---------- calendar ---------- */
var V={sel:null,m:'t',l:'',day:null};
function calData(P,l,m){if(m==='a'){var o={};Object.keys(P.ans).forEach(function(k){if(l&&k!==l)return;Object.keys(P.ans[k]).forEach(function(d){o[d]=(o[d]||0)+P.ans[k][d][0]})});return o}
  return l?P.lmin[l]||{}:P.min}
function lvl(v,m){var s=m==='a'?[1,30,100,250]:[1,15,35,60];return !v?0:v>=s[3]?4:v>=s[2]?3:v>=s[1]?2:1}
function calHTML(P,w){var o=calData(P,V.l,V.m),n=Math.max(12,Math.min(52,Math.floor((w-30)/16))),t=new Date();t.setHours(12,0,0,0);var wd=(t.getDay()+6)%7,s=back(wd+(n-1)*7),h='',mo='',last=-1,seen=0;
  for(var c=0;c<n;c++){var col='';for(var r=0;r<7;r++){var d=new Date(s);d.setDate(s.getDate()+c*7+r);if(r===0&&d.getMonth()!==last){if(c-seen>2||last<0){mo+='<span style="grid-column:'+(c+2)+'">'+d.toLocaleDateString('en-GB',{month:'short'})+'</span>';seen=c}last=d.getMonth()}
      if(d>t){col+='<i class="x"></i>';continue}var k=key(d),v=o[k]||0,q=lvl(v,V.m);col+='<i data-d="'+k+'" class="q'+q+(!q&&!V.l&&P.days[k]?' q-on':'')+(k===V.day?' sel':'')+'"></i>'}h+='<span class="pg-w">'+col+'</span>'}
  return '<div class="pg-cal" style="--n:'+n+'"><div class="pg-mo">'+mo+'</div><div class="pg-days"><span class="pg-wd"><em>Mon</em><em></em><em>Wed</em><em></em><em>Fri</em><em></em><em>Sun</em></span>'+h+'</div></div>'}
function unit(v,m){return m==='a'?pl(v,'answer'):mins(v)}
function dayTxt(P,k){var d=new Date(k+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),m=P.min[k]||0,a=[],tot=0;
  LANGS.forEach(function(l){var x=(P.ans[l[0]]||{})[k];if(x){a.push(l[1]+' '+nf(x[0]));tot+=x[0]}});
  return '<b>'+d+'</b> '+(m||tot?[m?mins(m):'',tot?pl(tot,'answer')+(a.length>1?' ('+a.join(', ')+')':a.length?' in '+a[0].replace(/ [\d,]+$/,''):''):''].filter(Boolean).join(', '):P.days[k]?'practised, time not recorded':'no practice')}
function streaks(days){var n=0,d=back(0);if(!days[key(d)])d.setDate(d.getDate()-1);while(days[key(d)]){n++;d.setDate(d.getDate()-1)}
  var best=0,run=0,prev=null,ks=Object.keys(days).sort();ks.forEach(function(k){var x=new Date(k+'T12:00');run=prev&&Math.round((x-prev)/864e5)===1?run+1:1;prev=x;best=Math.max(best,run)});return {now:n,best:best,all:ks.length}}
function monthsHTML(P){var M={};function at(k){return M[k.slice(0,7)]=M[k.slice(0,7)]||{d:0,m:0,a:0,c:0,k:0}}Object.keys(P.days).forEach(function(k){at(k).d++});Object.keys(P.min).forEach(function(k){at(k).m+=P.min[k]});
  Object.keys(P.ans).forEach(function(l){Object.keys(P.ans[l]).forEach(function(k){var x=P.ans[l][k],y=at(k);y.a+=x[0];y.c+=x[1];y.k+=x[2]})});
  return '<details class="pg-tab"><summary>Show month by month</summary><table><thead><tr><th>Month</th><th>Days</th><th>Time</th><th>Answers</th><th>Right</th></tr></thead><tbody>'+Object.keys(M).sort().reverse().slice(0,12).map(function(k){var x=M[k];
    return '<tr><td>'+new Date(k+'-15T12:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</td><td>'+x.d+'</td><td>'+(x.m?mins(x.m):'–')+'</td><td>'+(x.a?nf(x.a):'–')+'</td><td>'+(x.c?Math.round(x.k*100/x.c)+' %':'–')+'</td></tr>'}).join('')+'</tbody></table></details>'}

/* ---------- are the answers getting better? ---------- */
function accRows(P){return LANGS.map(function(l){var A=P.ans[l[0]]||{},W8=[];for(var w=7;w>=0;w--){var n=0,ok=0;for(var i=0;i<7;i++){var x=A[key(back(w*7+i))];if(x){n+=x[1];ok+=x[2]}}W8.push(n>=10?{n:n,p:ok*100/n}:null)}
    var have=W8.filter(Boolean);if(!have.length)return null;
    var li=-1;W8.forEach(function(x,i){if(x)li=i});var cur=W8[li],pn=0,po=0;W8.slice(0,li).forEach(function(x){if(x){pn+=x.n;po+=x.p*x.n/100}});
    return {l:l,w:W8,i:li,p:Math.round(cur.p),d:pn>=10?Math.round(cur.p-po*100/pn):null}}).filter(Boolean)}
function spark(r){var w=innerWidth<=640?160:330,lo=40,hi=100,X=function(i){return 6+i*((w-12)/7)},Y=function(p){return 34-(Math.max(lo,p)-lo)/(hi-lo)*28},h='',run=[];
  r.w.forEach(function(x,i){if(x)run.push([X(i),Y(x.p)])});
  h='<line x1="6" x2="'+(w-6)+'" y1="'+Y(100)+'" y2="'+Y(100)+'" class="g"/><line x1="6" x2="'+(w-6)+'" y1="'+Y(70)+'" y2="'+Y(70)+'" class="g"/>';
  if(run.length>1)h+='<polyline points="'+run.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'"/>';
  r.w.forEach(function(x,i){if(x)h+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.p).toFixed(1)+'" r="'+(i===r.i?4:2.5)+'"><title>'+(i===7?'Last 7 days':(7-i)+' week'+(i===6?'':'s')+' ago')+': '+Math.round(x.p)+' % of '+nf(x.n)+' right</title></circle>'});
  return '<svg viewBox="0 0 '+w+' 40" role="img" aria-label="'+esc(r.w.map(function(x){return x?Math.round(x.p)+' %':'no data'}).join(', '))+'">'+h+'</svg>'}
function accHTML(P){var R=accRows(P);if(!R.length)return '';
  return '<section><h2>Right answers, week by week</h2><ul class="pg-acc">'+R.map(function(r){return '<li data-l="'+r.l[2]+'"><b>'+esc(r.l[1])+'</b>'+spark(r)+'<span><strong>'+r.p+' %</strong><small class="'+(r.d>0?'up':'')+'">'+(r.d==null?(r.i===7?'last 7 days':'last active week'):r.d===0?'no change':(r.d>0?'▲ ':'▼ ')+pl(Math.abs(r.d),'point'))+'</small></span></li>'}).join('')+'</ul>'+
    '<p class="pg-mut">The last 8 weeks, for drills that count right and wrong. The lines mark 70 % and 100 %. New material pulls the number down, so a dip isn’t a step back.</p></section>'}

/* ---------- listening ---------- */
var IX=null;
function listenHTML(){if(!IX)return '<section id="pgLis" hidden></section>';var by={},done=get('shell:libdone')||{},PS={};
  IX.forEach(function(it){var l=/^zh/.test(it.f)?'g-zh':it.f==='dehoer'?'g-de':'g-ru',b=by[l]=by[l]||{h:0,t:0,n:0,N:0},d=+it.d||0,c=0;
    if(it.f==='rul'){var p=parseFloat(localStorage.getItem(PF+'rul:ruLearn.pos.'+it.p));c=p>3&&d?Math.min(1,p/d):0}
    else{var S=PS[it.f]=PS[it.f]||get(it.f+':dp-parts')||{},r=S[it.p];c=r?r.s===2?1:+r.c||0:0}
    if(done[it.f+'|'+it.p]||c>=.85)c=1;b.h+=d*c;b.t+=d;b.N++;if(c===1)b.n++});
  return '<section id="pgLis"><h2>Heard so far</h2><ul class="pg-lis">'+LANGS.filter(function(l){return by[l[0]]}).map(function(l){var b=by[l[0]],p=b.h/b.t*100;
    return '<li data-l="'+l[2]+'"><button type="button" data-pglib="'+l[0]+'"><b>'+esc(l[1])+'</b><span class="pg-tr"><i style="width:'+Math.max(b.h?1.5:0,p).toFixed(1)+'%"></i></span><span class="pg-v"><strong>'+mins(b.h/60)+'</strong><small>of '+Math.round(b.t/3600)+' h, '+b.n+' of '+b.N+' recordings finished</small></span></button></li>'}).join('')+'</ul></section>'}

/* ---------- growth ---------- */
function growHTML(sn){var ks=Object.keys(sn).sort().slice(-120);if(ks.length<5)return '';var v=ks.map(function(k){return known(sn[k])}),t0=new Date(ks[0]+'T12:00'),t1=new Date(ks[ks.length-1]+'T12:00'),mx=Math.max.apply(null,v),mn=Math.min.apply(null,v);
  if(mx===mn)return '';var W0=640,H=150,X=function(k){return 8+(new Date(k+'T12:00')-t0)/(t1-t0)*(W0-70)},Y=function(x){return H-26-(x-mn)/(mx-mn)*(H-56)},pts=ks.map(function(k,i){return X(k).toFixed(1)+','+Y(v[i]).toFixed(1)}),f=function(d){return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
  return '<section><h2>Known cards, all languages</h2><svg class="pg-grow" viewBox="0 0 '+W0+' '+H+'" role="img" aria-label="Known cards from '+nf(v[0])+' on '+f(t0)+' to '+nf(v[v.length-1])+' on '+f(t1)+'"><line class="g" x1="8" x2="'+(W0-62)+'" y1="'+(H-26)+'" y2="'+(H-26)+'"/><path class="a" d="M'+pts.join('L')+'L'+X(ks[ks.length-1]).toFixed(1)+' '+(H-26)+'L8 '+(H-26)+'z"/><polyline points="'+pts.join(' ')+'"/><circle r="5" cx="'+X(ks[ks.length-1])+'" cy="'+Y(v[v.length-1])+'"/>'+
    '<text x="'+(X(ks[ks.length-1])+10)+'" y="'+(Y(v[v.length-1])+5)+'" class="b">'+nf(v[v.length-1])+'</text><text x="8" y="'+(Y(v[0])-10)+'">'+nf(v[0])+'</text><text x="8" y="'+(H-8)+'">'+f(t0)+'</text><text x="'+(W0-62)+'" y="'+(H-8)+'" text-anchor="end">'+f(t1)+'</text></svg></section>'}

/* ---------- the page ---------- */
function lead(P){var a=0,b=0,n=0,nb=0,x=0,xb=0;for(var i=0;i<14;i++){var k=key(back(i)),t=0;Object.keys(P.ans).forEach(function(l){t+=(P.ans[l][k]||[0])[0]});if(i<7){a+=P.min[k]||0;x+=t;n+=P.days[k]?1:0}else{b+=P.min[k]||0;xb+=t;nb+=P.days[k]?1:0}}
  if(!n)return nb||Object.keys(P.days).length?'No practice in the last 7 days. One short round today starts a new streak.':'Nothing recorded yet. Practise in any drill and this page fills itself.';
  var d=a-b;return 'You practised on <b>'+n+' of the last 7 days</b>'+(a?', <b>'+mins(a)+'</b> in all':'')+(x?(a?' and ':', ')+pl(x,'answer'):'')+'.'+(b&&Math.abs(d)>=5?' That is '+mins(Math.abs(d))+(d>0?' more':' less')+' than the week before.':'')}
function langSel(P){var A=LANGS.filter(function(l){return P.ans[l[0]]||P.lmin[l[0]]});return A.length<2?'':'<label class="pg-sel"><select data-pgls aria-label="Language"><option value="">All languages</option>'+A.map(function(l){return '<option value="'+l[0]+'"'+(V.l===l[0]?' selected':'')+'>'+esc(l[1])+'</option>'}).join('')+'</select></label>'}
var cur=null;
function calSec(P,w){var s=streaks(P.days),o=calData(P,V.l,V.m),none=!Object.keys(o).length;
  return '<h2>Practice days</h2><div class="pg-ctl"><span class="pg-seg" role="group" aria-label="Show"><button type="button" data-pgm="t" aria-pressed="'+(V.m==='t')+'">Time</button><button type="button" data-pgm="a" aria-pressed="'+(V.m==='a')+'">Answers</button></span>'+langSel(P)+'</div>'+calHTML(P,w)+
    '<div class="pg-cf"><p class="pg-day" aria-live="polite">'+(V.day?dayTxt(P,V.day):none&&V.l&&V.m==='t'?'Time per language is counted from 24 December 2026.':'Tap a day to see what you did.')+'</p><p class="pg-lg" aria-hidden="true">less <i class="q0"></i><i class="q1"></i><i class="q2"></i><i class="q3"></i><i class="q4"></i> more</p></div>'+
    '<dl class="pg-st3"><div><dt>Current streak</dt><dd>'+pl(s.now,'day')+'</dd></div><div><dt>Longest streak</dt><dd>'+pl(s.best,'day')+'</dd></div><div><dt>Days practised</dt><dd>'+nf(s.all)+'</dd></div></dl>'+monthsHTML(P)}
function width(pg){var e=pg.querySelector('.pg');return Math.min(720,(e?e.clientWidth:pg.clientWidth)-(innerWidth<=640?28:48)-4)}
function draw(pg,grow){snap();var c=cards(),P=perDay(),sn=get(SN)||{},u=unitOf(c);cur={c:c,P:P,sn:sn,u:u};
  if(!V.sel||!LN[V.sel]){var best=null,m=-1;LANGS.forEach(function(l){var v=c[l[0]].c,t=v[3]*3+v[2]*2+v[1];if(t>m){m=t;best=l[0]}});V.sel=best}
  var weak=window.__dpWeak?window.__dpWeak().slice(0,4):[];
  pg.innerHTML='<div class="td pg'+(grow?' pg-in':'')+'"><div class="td-top"><div><p class="td-date"><button type="button" class="td6-link" data-home="1">‹ Today</button></p><h1>Progress</h1><p class="pg-lead">'+lead(P)+'</p></div></div>'+
    '<section class="pg-g"><h2>What you know</h2>'+gardenHTML(c,V.sel,u)+'<div id="pgDet">'+detHTML(c,V.sel,sn)+'</div></section>'+growHTML(sn)+
    '<section id="pgCal"></section>'+accHTML(P)+listenHTML()+
    (weak.length?'<section><h2>What trips you up this week</h2><ul class="pg-weak">'+weak.map(function(w){return '<li><span>'+esc(w.k)+'</span><b>'+pl(w.n,'mistake')+'</b><small>'+(w.p?w.n>w.p?(w.n-w.p)+' more than last week':w.n<w.p?(w.p-w.n)+' fewer than last week':'same as last week':'new this week')+'</small></li>'}).join('')+'</ul><button type="button" class="td-btn g" data-pgml="1">Open the mistakes log</button></section>':'')+
    '</div>';
  pg.querySelector('#pgCal').innerHTML=calSec(P,width(pg));
  if(!IX)fetch('listen-index.json').then(function(r){return r.json()}).then(function(d){IX=d.items||[];var e=pg.querySelector('#pgLis');if(e)e.outerHTML=listenHTML()}).catch(function(){})}
window.__dpPages.prog={render:function(pg){if(pg.querySelector('.pg'))return;V.day=null;draw(pg,true)}};
function recal(pg){var e=pg.querySelector('#pgCal');if(e&&cur){var o=!!e.querySelector('details[open]');e.innerHTML=calSec(cur.P,width(pg));if(o)e.querySelector('details').open=true}}
D.addEventListener('click',function(e){var pg=D.getElementById('today');if(!pg||!pg.contains(e.target)||!pg.querySelector('.pg'))return;var t=function(s){return e.target.closest(s)},x;
  if(x=t('[data-pgl]')){V.sel=x.dataset.pgl;[].forEach.call(pg.querySelectorAll('[data-pgl]'),function(b){b.setAttribute('aria-pressed',String(b===x))});pg.querySelector('#pgDet').innerHTML=detHTML(cur.c,V.sel,cur.sn)}
  else if(x=t('[data-pgm]')){V.m=x.dataset.pgm;recal(pg)}
  else if(x=t('i[data-d]')){V.day=x.dataset.d;recal(pg)}
  else if(x=t('[data-pglib]')){if(window.__dpLib)window.__dpLib(x.dataset.pglib)}
  else if(t('[data-pgml]')&&window.__dpMlog)window.__dpMlog()});
D.addEventListener('change',function(e){var s=e.target.closest&&e.target.closest('[data-pgls]');if(!s)return;V.l=s.value;recal(D.getElementById('today'));var n=D.querySelector('[data-pgls]');if(n)n.focus()});
D.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse'||!cur)return;var x=e.target.closest&&e.target.closest('.pg-cal i[data-d]');if(!x)return;var p=D.querySelector('.pg-day');if(p)p.innerHTML=dayTxt(cur.P,x.dataset.d)});
var rz=0;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var pg=D.getElementById('today');if(pg&&!pg.hidden&&pg.querySelector('.pg'))recal(pg)},200)});
})();
