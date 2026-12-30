/* ===== grammar + vocabulary layer (built by tools/hsk/build.py from tools/hsk/hx.js) =====
   · every sentence knows its words: a sentence you build counts for each word in it, and for its pattern
   · words: recognised (Word & meaning, Opposites, Words in context, Word partners, Confusables) + used (a sentence you built)
     = learned; three bars in Progress: words, patterns, sentences
   · “just above my level”: sentences with at most one word you don't know yet; the new word is shown before you build
   · new games: Words in context (填词) and Word partners (搭配: verb + word, measure words)
   · decoys on the matching boards, 💡 Explain, words missed 3 times → 生词卡, reviews counted on Today */
/* part 1 runs before the trainer's code (it only defines functions the trainer calls later: which sentences to show) */
const HXF={};
(function(){
const FUNC=new Set('把 被 才 又 更 越 极 向 为 而 与 并 将 之 却 已 由 其 于 所 且 则 啦'.split(' '));
const VW=i=>V[i];
function st(){
  for(const k of ['wk','pp','sb','gseen','kseen'])if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))S[k]={};
  if(S.kb==null)S.kb='2';if(S.ip==null)S.ip=true;
  if(!S.wkInit){for(const w in S.w)if(S.w[w]>0&&byW[w])(S.wk[w]=S.wk[w]||{}).r=S.w[w];S.wkInit=1}
}
/* ---------- known, learned ---------- */
function known(w){const v=byW[w];if(!v||FUNC.has(w))return true;if(S.kb!=='0'&&+v.l<=+S.kb)return true;
  const k=S.wk[w];return !!(k&&(k.r>0||k.u>0))||(S.w[w]||0)>0}
function unk(id){st();return (HX.sw.b[id]||[]).map(i=>VW(i).w).filter(w=>!known(w))}
window.hxWL=w=>{st();const k=S.wk[w];return !!(k&&k.r>0&&k.u>0)};
window.hxWm=w=>{st();const k=S.wk[w];if(k&&k.r>0&&k.u>0)return 2;if(k&&(k.r||k.u||k.m))return 1;return S.w[w]!=null?1:undefined};
window.hxOk=d=>{st();return !S.ip||unk(d.id).length<=1};
let NEXT=null,NEXTT=0;
function nextWords(){   // words that are the only unknown word of some sentence: learning them opens that sentence
  if(NEXT&&Date.now()-NEXTT<4000)return NEXT;NEXT=new Set();NEXTT=Date.now();
  D.forEach(d=>{const u=unk(d.id);if(u.length===1)NEXT.add(u[0])});return NEXT}
function short(en){return String(en||'').split(';').slice(0,2).join(';')}
window.hxNew=it=>{const u=unk(it.id).slice(0,3);if(!u.length)return null;
  return h('div',{class:'hxnew'},h('span',{class:'lbl'},u.length>1?'New words':'New word'),
    ...u.map(w=>{const v=byW[w];return h('span',{class:'hxw'},h('b',{class:'zh',lang:'zh-CN','data-say':w},w),h('span',{class:'zpy'},v.py),h('span',{class:'hxen'},short(v.en)))}))};
Object.assign(HXF,{st,known,unk,nextWords,short,VW,FUNC,resetNext:()=>{NEXT=null}});
})();
/* @@after@@ part 2 runs after the trainer's code */
(function(){
const {st,known,unk,nextWords,short,VW}=HXF,SPLIT=new Set(HX.split);

/* ---------- patterns ---------- */
const pkey=it=>it.id<HX.n?'p:'+it.p:'s:'+it.s;
let PT=null;function pTotals(){if(PT)return PT;PT={};D.forEach(d=>{const k=pkey(d);PT[k]=(PT[k]||0)+1});return PT}
function pMastered(){st();const T=pTotals();return Object.keys(T).filter(k=>(S.pp[k]||[]).length>=Math.min(2,T[k])).length}

/* ---------- every answer: words, patterns, sentences ---------- */
const lastBad={};
function bump(w,f,ok){if(!byW[w])return;const k=S.wk[w]=S.wk[w]||{};
  if(ok){k[f]=(k[f]||0)+1;return}
  k.m=(k.m||0)+1;if(k.m>=3&&!k.c){k.c=1;toCard(w)}}
function credit(key,ok,words){
  if(typeof key!=='string'||key[0]!=='§')return;st();const t=key[1],b=key.slice(2);
  if(!ok){if(lastBad[key]&&Date.now()-lastBad[key]<60000)return;lastBad[key]=Date.now()}   // a board records one slip twice
  if(t==='b'||t==='l'){const id=+b;if(!ok||!D[id])return;(HX.sw.b[id]||[]).forEach(i=>bump(VW(i).w,'u',true));S.sb[id]=1;
    const pk=pkey(D[id]),P=S.pp[pk]=S.pp[pk]||[];if(!P.includes(id))P.push(id);HXF.resetNext();return}
  if(t==='c'){const r=CFD[+b];if(r)bump(r[4][0][0],'r',ok);return}
  if(t==='t')return;
  (words||[]).forEach(w=>bump(w,'r',ok));HXF.resetNext();
}
const _rec=rec;
rec=function(key,ok,words){_rec(key,ok,words);try{credit(key,ok,words);save()}catch(e){}};

/* ---------- words missed 3 times → 生词卡 (the same list the Mistakes log adds to) ---------- */
function toast(msg){let t=document.getElementById('hxtoast');if(!t){t=h('div',{id:'hxtoast',role:'status'});document.body.append(t)}
  t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3200)}
function toCard(w){try{const v=byW[w],L=window.top.localStorage,k='drillpack:zhpod:zhl-words';let W={};try{W=JSON.parse(L.getItem(k)||'{}')||{}}catch(e){}
  if(W[w])return;W[w]={py:v.py,en:v.en,c:[],pid:'',t:Date.now(),b:0,d:0};L.setItem(k,JSON.stringify(W));toast('Missed 3 times: '+w+' was added to 生词卡 · Word cards')}catch(e){}}

/* ---------- 💡 Explain ---------- */
function shellW(){try{for(let w=window;;w=w.parent){if(w.__dpGram)return w;if(w===w.parent)break}}catch(e){}return null}
function expBtn(card){if(!card||!shellW())return null;
  return h('button',{class:'btn hxexp',type:'button',onclick:e=>{e.stopPropagation();try{shellW().__dpGram.go(card)}catch(x){}}},'💡 Explain')}
function cardOf(it){const p=it.p||'';for(const [k,c] of HX.pcard)if(p.includes(k))return c;return HX.scard[it.s]||null}
window.hxExp=it=>expBtn(cardOf(it));
window.hxExpC=cat=>expBtn(HX.ccard[cat]);
const VCARD={'提高':'tigao-zengjia','增加':'tigao-zengjia','穿':'chuan-dai','戴':'chuan-dai','参加':'canjia','参观':'canjia','保护':'baohu','保证':'baohu'};

/* ---------- matching boards: new words first, and two extra right-hand items that match nothing ---------- */
window.hxOrder=(a,key)=>{try{st();const nx=nextWords();
  const rank=x=>{const w=key(x),k=S.wk[w];if(k&&k.r>0&&k.u>0)return 3;if(k&&k.r>0)return 2;return nx.has(w)?0:1};
  return a.map((x,i)=>[rank(x),i,x]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).map(p=>p[2])}catch(e){return a}};
window.hxDecoys=(mode,ids)=>{try{
  if(mode==='en'){const ws=new Set(ids),g1=v=>v.en.split(/[;,]/)[0].trim().toLowerCase(),ens=new Set(ids.map(w=>g1(byW[w]))),lv=+byW[ids[0]].l;
    return sample(V.filter(v=>!ws.has(v.w)&&v.en[0]!=='('&&Math.abs(+v.l-lv)<=1&&!ens.has(g1(v))),2).map(v=>({txt:v.en}))}
  if(mode==='zh'){const ws=new Set(ids.map(i=>DE[i].w));return sample(DE.filter(d=>!ws.has(d.w)),2).map(d=>({txt:d.d,py:d.py,say:d.d}))}
  if(mode==='ant'){const ws=new Set();ids.forEach(id=>{const x=AN[id<0?-1-id:id];ws.add(x.a);ws.add(x.b)});
    const bad=w=>ws.has(w)||[...ws].some(x=>OPP[x]&&OPP[x].has(w));
    return sample([...new Set(AN.flatMap(p=>[p.a,p.b]))].filter(w=>!bad(w)),2).map(w=>({txt:w,py:pyOf(w),say:w}))}
}catch(e){}return []};

/* ---------- 填词 Words in context ---------- */
function gapPool(){st();const out=[];
  for(const id in HX.tw){const i=+id,d=D[i],w=HX.tw[id];if(!d||SPLIT.has(i)||!okLv(d.lv))continue;
    if(S.ip&&unk(i).some(x=>x!==w))continue;out.push(i)}
  return out}
function distract(w,n){const v=byW[w],isV=/^to /.test(v.en),g1=x=>x.en.split(/[;,]/)[0].trim().toLowerCase(),g=g1(v);
  let pool=V.filter(x=>x.w!==w&&+x.l>=3&&Math.abs(x.w.length-w.length)<=1&&/^to /.test(x.en)===isV&&x.en[0]!=='('&&!x.w.includes(w)&&!w.includes(x.w)&&g1(x)!==g);
  const same=pool.filter(x=>x.l===v.l);if(same.length>=n)pool=same;return sample(pool,n).map(x=>x.w)}
function gGap(p){
  p.append(...head('Words in context','填词','Read the sentence and choose the word that fills the gap. Every HSK 3–4 word has its own sentence, and the English gives you the meaning. Twelve sentences per round; the words you have not met yet come first.'));
  p.append(h('p',{class:'sub lvsub'},S.ip?'Only sentences where the missing word is the one word you may not know yet (see “Words I know” above).':'All sentences, also those with several words you have not learned yet.'));
  const rb=h('div'),area=h('div');p.append(rb,area,h('div',{class:'controls'},dispToggles([toggle('readG','Read the answer aloud',true)])));
  const play=()=>{rb.replaceChildren();const pool=gapPool();
    if(!pool.length){delete S.run.gap;save();area.replaceChildren(h('p',{class:'empty'},`No sentences here at ${lvName()}. Choose another level, or switch off “just above my level”.`));return}
    const nx=nextWords(),rk=i=>{const w=HX.tw[i],k=S.wk[w];return (k&&k.r>0?2:0)+(nx.has(w)?0:1)};
    const pick=shuffle(pool).sort((a,b)=>rk(a)-rk(b)||(S.gseen[a]||0)-(S.gseen[b]||0)).slice(0,12);
    startQuiz(area,'gap',shuffle(pick).map(i=>({k:'g',i})),play)};
  const R=S.run.gap;
  if(R&&R.kind==='quiz'){rb.replaceChildren(resumeBar('gap',R.res.length,R.items.length,play));runQuiz(area,'gap',play)}else play();
}
function hanPy(text,py){   // pinyin syllables of each Chinese character (null when they don't line up)
  const han=[...text].filter(c=>/[一-鿿]/.test(c)),syl=String(py||'').split(/\s+/).filter(x=>/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(x));
  return han.length===syl.length?syl:null}
function tGap(sp,host,done,next,nextLabel){
  const i=+sp.i,d=D[i],w=HX.tw[i],v=byW[w],full=d.ans[0]+d.end,k=full.indexOf(w),a=full.slice(0,k),b=full.slice(k+w.length);
  const syl=hanPy(full,d.apy[0]);let pyGap='';
  if(syl){const na=[...a].filter(c=>/[一-鿿]/.test(c)).length,nw=[...w].length;pyGap=[...syl.slice(0,na),'＿＿',...syl.slice(na+nw)].join(' ')}
  const gap=h('span',{class:'cgap'},'＿＿'),pyEl=h('div',{class:'zpy cpy'},pyGap);
  host.append(h('div',{class:'meta'},h('span',null,'Words in context · '+SECLABEL(d.s)),h('span',null,'HSK '+v.l)),
    h('p',{class:'task-goal'},'Which word fills the gap?'),
    h('div',{class:'cbox'},h('div',{class:'csent',lang:'zh-CN'},a,gap,b,spk(()=>gap.classList.contains('ok')||gap.classList.contains('bad')?full:a+'，'+b)),pyEl,h('p',{class:'en hint-en'},d.en)));
  const ops=shuffle([w,...distract(w,3)]);
  const c=makeChoice({options:ops.map(x=>({label:x,sub:pyOf(x),say:x,cls:'zhopt'})),correct:ops.indexOf(w),
    result:ok=>{done(ok);S.gseen[i]=Date.now();rec('§g'+i,ok,[w]);gap.textContent=w;gap.classList.add(ok?'ok':'bad');pyEl.textContent=d.apy[0]||'';
      if(opt('readG',true))say(full);
      return [h('span',{class:'zh'},w,' ',h('span',{class:'zpy'},v.py)),h('span',null,v.en),
        h('span',{class:'alt'},'The other words: ',...ops.filter(x=>x!==w).map((x,j)=>h('span',null,(j?' · ':'')+x+' '+(byW[x]?short(byW[x].en):'')))),hxExp(d)]},next,nextLabel});
  host.append(c.el);
}

/* ---------- 搭配 Word partners: verb + word, and measure words ---------- */
const ZP=x=>HX.zpy[x]||pyOf(x)||'';
function partnerItems(mode){const out=[];
  if(mode!=='mw')HX.col.forEach((g,gi)=>Object.entries(g).forEach(([v,os])=>os.forEach(o=>{
    if(Object.keys(g).length>1)out.push({k:'k',i:gi+'|'+v+'|'+o+'|0'});
    const others=Object.entries(g).filter(([x])=>x!==v).flatMap(([,y])=>y);if(others.length)out.push({k:'k',i:gi+'|'+v+'|'+o+'|1'})})));
  if(mode!=='col')Object.keys(HX.mw).filter(n=>okLv(byW[n].l)).forEach(n=>out.push({k:'q',i:n}));
  return out}
function gPair(p){
  p.append(...head('Word partners','搭配','Which words go together: a verb and its usual object (提高水平, not 增加水平), and a noun and its measure word (一本书, 一件衣服). Twelve questions per round; wrong answers go to Review & mistakes.'));
  const mode=opt('pmode','all');
  p.append(chips('Practise',[['all','Mixed'],['col','Verb + word'],['mw','Measure words']],mode,k=>{setOpt('pmode',k);delete S.run.pair;save();renderTabs();renderPanel()}));
  const rb=h('div'),area=h('div');p.append(rb,area,h('div',{class:'controls'},dispToggles([toggle('readP','Read the answer aloud',true)])));
  const play=()=>{rb.replaceChildren();const pool=partnerItems(mode);
    if(!pool.length){area.replaceChildren(h('p',{class:'empty'},'Nothing at this level. Choose another level above.'));return}
    const key=sp=>sp.k+sp.i,pick=shuffle(pool).sort((a,b)=>(S.kseen[key(a)]||0)-(S.kseen[key(b)]||0)).slice(0,12);
    startQuiz(area,'pair',shuffle(pick),play)};
  const R=S.run.pair;
  if(R&&R.kind==='quiz'){rb.replaceChildren(resumeBar('pair',R.res.length,R.items.length,play));runQuiz(area,'pair',play)}else play();
}
function tPartner(sp,host,done,next,nextLabel){
  st();S.kseen[sp.k+sp.i]=Date.now();
  if(sp.k==='q'){const n=sp.i,ms=HX.mw[n],v=byW[n],right=ms[0],ops=shuffle([right,...sample(HX.mwpool.filter(m=>!ms.includes(m)&&!(HX.mwno[n]||'').includes(m)),3)]);
    const gap=h('span',{class:'cgap'},'＿');
    host.append(h('div',{class:'meta'},h('span',null,'Word partners · measure words'),h('span',null,'HSK '+v.l)),
      h('p',{class:'task-goal'},'Which measure word goes with it?'),
      h('div',{class:'cbox'},h('div',{class:'csent',lang:'zh-CN'},'一',gap,n),h('div',{class:'zpy cpy'},'yī ＿ '+ZP(n)),h('p',{class:'en hint-en'},'one · '+short(v.en))));
    const c=makeChoice({options:ops.map(x=>({label:x,sub:ZP(x),say:x,cls:'zhopt'})),correct:ops.indexOf(right),
      result:ok=>{done(ok);rec('§q'+n,ok,[n]);gap.textContent=right;gap.classList.add(ok?'ok':'bad');const full='一'+right+n;if(opt('readP',true))say(full);
        return [h('span',{class:'zh'},full,' ',h('span',{class:'zpy'},ZP(full))),ms.length>1?h('span',{class:'alt'},'Also right: ',ms.slice(1).map(m=>'一'+m+n).join(' · ')):null,
          h('span',null,short(v.en)),expBtn('mw-rule')]},next,nextLabel});
    host.append(c.el);return}
  const [gi,vb,o,dir]=String(sp.i).split('|'),g=HX.col[+gi],pair=vb+o,en=HX.colen[pair]||'';
  const gap=h('span',{class:'cgap'},'＿＿');let ops,right,show;
  if(dir==='0'){right=vb;ops=shuffle(Object.keys(g));show=[gap,o];}
  else{right=o;const others=shuffle(Object.entries(g).filter(([x])=>x!==vb).map(([,y])=>sample(y,1)[0]));ops=shuffle([o,...others.slice(0,3)]);show=[vb,gap];}
  host.append(h('div',{class:'meta'},h('span',null,'Word partners · verb + word'),h('span',null,byW[vb]?'HSK '+byW[vb].l:'')),
    h('p',{class:'task-goal'},dir==='0'?'Which verb goes with this word?':'Which word goes with this verb?'),
    h('div',{class:'cbox'},h('div',{class:'csent',lang:'zh-CN'},...show),h('p',{class:'en hint-en'},dir==='0'?en:vb+' = '+short((byW[vb]||{}).en))));
  const c=makeChoice({options:ops.map(x=>({label:x,sub:ZP(x),say:x,cls:'zhopt'})),correct:ops.indexOf(right),
    result:ok=>{done(ok);rec('§k'+sp.i,ok,[vb,o].filter(x=>byW[x]));gap.textContent=right;gap.classList.add(ok?'ok':'bad');if(opt('readP',true))say(pair);
      return [h('span',{class:'zh'},pair,' ',h('span',{class:'zpy'},ZP(pair))),h('span',null,en),
        h('span',{class:'alt'},Object.entries(g).map(([x,y])=>x+' + '+y.join(' / ')).join('　·　')),expBtn(VCARD[vb])]},next,nextLabel});
  host.append(c.el);
}
window.hxTask=(sp,host,done,next,nl)=>(sp.k==='g'?tGap:tPartner)(sp,host,done,next,nl);
window.hxPanel=p=>(S.tab==='gap'?gGap:gPair)(p);
window.hxSpec=(t,b)=>{
  if(t==='g')return HX.tw[b]&&!SPLIT.has(+b)?{k:'g',i:+b}:null;
  if(t==='q')return HX.mw[b]?{k:'q',i:b}:null;
  if(t==='k'){const [gi,v,o,d]=String(b).split('|'),g=HX.col[+gi];return g&&g[v]&&g[v].includes(o)&&(d==='0'||d==='1')?{k:'k',i:b}:null}
  return null};
const _desc=describe;
describe=function(sp){try{
  if(sp&&sp.k==='g'){const d=D[+sp.i],w=HX.tw[sp.i];return {a:d.ans[0]+d.end,b:w+' · '+short((byW[w]||{}).en),t:'Words in context'}}
  if(sp&&sp.k==='k'){const [,v,o]=String(sp.i).split('|');return {a:v+o,b:HX.colen[v+o]||'',t:'Word partners'}}
  if(sp&&sp.k==='q'){const n=sp.i;return {a:'一'+HX.mw[n][0]+n,b:short((byW[n]||{}).en),t:'Measure words'}}
}catch(e){}return _desc(sp)};
MTYPE.push(['g','In context'],['k','Partners'],['q','Measure words']);

/* ---------- level bar: the words you already know, and “just above my level” ---------- */
const _rl=renderLevels;
renderLevels=function(){_rl();st();
  const seg=h('div',{class:'seg',role:'group','aria-label':'Words I already know'});
  [['1','HSK 1'],['2','HSK 1–2'],['3','HSK 1–3'],['0','None yet']].forEach(([k,t])=>seg.append(h('button',{type:'button','aria-pressed':S.kb===k?'true':'false',
    onclick:()=>{S.kb=k;HXF.resetNext();save();renderLevels();renderPanel()}},t)));
  const cb=h('input',{type:'checkbox',id:'hxip'});cb.checked=!!S.ip;cb.addEventListener('change',()=>{S.ip=cb.checked;save();renderLevels();renderPanel()});
  $('#levels').append(h('div',{class:'hxkb'},h('span',{class:'lbl'},'Words I know'),seg,h('label',{class:'chk',for:'hxip'},cb,'just above my level'),
    h('span',{class:'lvnote'},S.ip?'Sentences show at most one word you don’t know yet; it is shown before you build. A word counts as known when it is in the levels you know or you have got it right in any game.':'All sentences, whatever words they contain.')));
};

/* ---------- Progress: words, patterns, sentences ---------- */
const _gp=gProg;
gProg=function(p){_gp(p);try{st();
  const learned=V.filter(v=>hxWL(v.w)).length,rec1=V.filter(v=>{const k=S.wk[v.w];return k&&k.r>0}).length,used=V.filter(v=>{const k=S.wk[v.w];return k&&k.u>0}).length;
  const pt=Object.keys(pTotals()).length,pm=pMastered(),sb=Object.keys(S.sb).filter(k=>D[+k]).length;
  const row=(l,n,t,note)=>h('div',{class:'lvb hxb'},h('span',{class:'lbl'},l),h('div',{class:'bar'},h('i',{style:`width:${(100*n/Math.max(1,t)).toFixed(1)}%`})),h('span',{class:'num'},`${n} / ${t}`),note?h('span',{class:'hxbn'},note):null);
  const sec=h('section',{class:'sect hxprog'},h('h3',null,'Words · patterns · sentences'),h('div',{class:'lvbars'},
    row('Words',learned,V.length,`learned = recognised and used in a sentence · recognised ${rec1} · used in a sentence ${used}`),
    row('Patterns',pm,pt,'a pattern counts once you have built two different sentences with it'),
    row('Sentences',sb,D.length,'sentences you have built correctly at least once')));
  const ps=p.querySelector('.psum');if(ps)ps.after(sec);else p.append(sec)}catch(e){}};

/* ---------- tabs, names, Today ---------- */
Object.assign(TABINFO,{gap:'Choose the missing word in a sentence: one sentence for every HSK 3–4 word, the words you have not met first.',
  pair:'Which words go together: verb + object (提高水平, 穿衣服 / 戴帽子) and noun + measure word (一本书).'});
Object.assign(GNAME,{gap:'Words in context',pair:'Word partners'});PROGG.splice(5,0,'gap','pair');
window.__dpDue=()=>{try{return dueKeys().length}catch(e){return null}};

const css=document.createElement('style');css.textContent=`
.hxnew{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:2px 0 10px;padding:8px 12px;border-radius:10px;background:var(--gold-soft);border:1px solid var(--line)}
.hxw{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:6px}.hxw .zh{font:700 1.2rem/1.2 var(--f-zh);cursor:pointer}.hxw .hxen{font-size:.9rem;color:var(--muted)}
.hxexp{margin-top:4px;align-self:flex-start}
.hxkb{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;flex-basis:100%;padding-top:6px;border-top:1px dashed var(--line)}
.hxprog .lvb{grid-template-columns:6em minmax(0,1fr) 7em}.hxbn{grid-column:2 / -1;font-size:.8rem;color:var(--muted);margin-top:-4px}
#hxtoast{position:fixed;left:50%;bottom:calc(var(--bnav-h,0px) + 24px);transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:60;max-width:min(520px,calc(100vw - 32px));
  background:var(--fg);color:var(--surface);border-radius:12px;padding:10px 14px;font-weight:600;font-size:.9rem;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:opacity .2s,transform .2s}
#hxtoast.on{opacity:1;transform:translate(-50%,0)}`;
document.head.append(css);
st();HXF.resetNext();renderAll();
})();
