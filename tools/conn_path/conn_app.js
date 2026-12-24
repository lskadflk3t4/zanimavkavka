/* ===== Connectors — one screen, three steps (December 2026) =====
   ① Get to know a connector (its page) · ② Practise it on its own · ③ Mix: one category, or everything.
   The app picks the exercise types; nothing is locked. Mixes bring back mistakes and connectors that are due.
   Replaces 🧭 Path · 🔁 Review · Free practice · Learn · ① One by one. Results from those tabs still count (same keys in S.res).
   The exercise types themselves (combine, build, pick, meaning-first …) are the page's own code; data: tools/conn_path/<lang>.txt. */
const PX=typeof XI!=='undefined';
const PU={tw:'Which one fits?',ord:'Word order',fit:'Does it fit?',twQ:'Only one of these fits here:',ordQ:'Which sentence is correct with',
  fitQ:'Does {c} fit in the gap?',yes:'Yes, it fits',no:'No'};
/* more sentences: they work like the page's own (build, does it fit, pick) */
PD.more.forEach(x=>{const T=toks(x.s);T.forEach((t,k)=>t.p=(x.tp||[])[k]||'');ITEMS.push(Object.assign({T},x))});
/* sentences from the listenings (tools/listenx): with their audio, for Build, Does it fit? and Real speech */
PD.listen.forEach(x=>{const T=toks(x.s);T.forEach((t,k)=>t.p=(x.tp||[])[k]||'');ITEMS.push(Object.assign({T,src:'l',lx:1},x))});
if(PX&&PD.listen.length){if(!XI.real.length)MODES.real=XM.real=['🎧',XU.real];
  ITEMS.forEach(it=>{if(it.lx)XI.real.push({i:'real'+it.i,c:it.c,lv:(CONN[it.c]||{}).lv,base:it,s:it.s})})}
const PI={tw:PD.tw.map((x,n)=>({i:x.i||'tw'+n,c:x.c,lv:(CONN[x.c]||{}).lv,s:x.f,x})),ord:PD.ord.map((x,n)=>({i:'od'+n,c:x.c,lv:(CONN[x.c]||{}).lv,s:x.ok,x})),fit:[]};
/* Does it fit? — yes: the connector's own sentences; no: sentences where it was one of the wrong options */
(()=>{const key=s=>norm(String(s).replace(/\([^)]*\)/g,' ').replace(/…+/g,' zqz ')).replace(/^zqz | zqz$/g,'').replace(/qu'$/,'que').replace(/d'$/,'de').replace(/(^|\s)s'$/,'$1si');
  const by={};C.conns.forEach(c=>{const add=k=>{if(k)(by[k]=by[k]||new Set()).add(c.id)};add(key(c.f));c.f.split('/').forEach(p=>add(key(p)))});
  PI.tw.forEach(t=>{const x=t.x;PI.fit.push({i:'fy_'+t.i,c:t.c,s:t.s,yes:1,gap:x.s,py:x.py,full:x.f,ps:x.ps,tr:x.tr,why:x.why});
    x.w.forEach((w,j)=>(by[key(w)]||[]).forEach(c=>{if(c!==t.c)PI.fit.push({i:'fn_'+t.i+'_'+j+(by[key(w)].size>1?c:''),c,s:t.s,yes:0,gap:x.s,py:x.py,full:x.f,ps:x.ps,tr:x.tr,why:x.why,right:x.a})}))});
  PD.no.forEach(([c,n])=>{const t=PI.tw[n],x=t.x;PI.fit.push({i:'fx_'+t.i+'_'+c,c,s:t.s,yes:0,gap:x.s,py:x.py,full:x.f,ps:x.ps,tr:x.tr,why:x.why,right:x.a})});
  const tw=new Set(PI.tw.map(t=>norm(t.s)));
  ITEMS.forEach(it=>{if(!CONN[it.c]||tw.has(norm(plain(it.s))))return;PI.fit.push({i:'fy_'+it.i,c:it.c,s:plain(it.s),yes:1,html:gapOf(it).html,py:HAN?it.T.map(t=>t.k?'___':t.p).join(' ').replace(/(___ )+___/g,'___'):'',full:plain(it.s),ps:it.py,tr:it.tr})})})();
MODES.fit=['🤔',PU.fit];MODES.tw=['🎯',PU.tw];if(PI.ord.length)MODES.ord=['↔️',PU.ord];
S.P=S.P||{};S.P.met=S.P.met||{};S.P.rv=S.P.rv||{};
if(S.opt.mixAll===undefined)S.opt.mixAll=false;

/* ---------- exercises of a connector ---------- */
const ALLK=['fit','tw','ord','pick','build','cont','pairs','rel','real','comb','rw','fix'].filter(m=>MODES[m]);
/* on its own: no exercise whose answer is simply "this connector" */
const SOLO=['fit','cont','ord','pairs','build','rw','fix','comb'];
/* mixed inside one category, the relation is already given away */
const MIXC=['tw','pairs','ord','cont','build','real','comb','rw','fix'],MIXE=['tw','pairs','rel','ord','pick','cont','build','real','comb','rw','fix'];
const TK={};
function tasksOf(cid,kinds){const A=TK[cid]=TK[cid]||ALLK.reduce((o,m)=>{
    o[m]=m==='comb'?ITEMS.filter(it=>it.c===cid&&it.a&&it.b):m==='build'?ITEMS.filter(it=>it.c===cid&&!(it.lx&&it.T.length>13)):m==='pick'?ITEMS.filter(it=>it.c===cid):PI[m]?PI[m].filter(it=>it.c===cid):PX&&XI[m]?XI[m].filter(it=>it.c===cid):[];return o},{});
  return kinds.reduce((out,m)=>out.concat((A[m]||[]).map(it=>[it,m])),[])}
/* on its own, a confusable pair counts when this connector is one of the options */
const soloTasks=cid=>tasksOf(cid,SOLO.filter(m=>m!=='pairs')).concat(PX&&XI.pairs?XI.pairs.filter(it=>it.set.ids.includes(cid)).map(it=>[it,'pairs']):[]);
const gRes=p=>S.res[rk(p[0],p[1])];
/* n exercises: not yet right first, then types, connectors and sentences taking turns */
function choose(P,n,due){const ty={},cn={},se={},out=[];let fits=0;  /* at most three Does it fit? in a round */
  P=P.map(p=>({p,t:p[1]+(p[1]==='fit'?p[0].yes:''),c:p[0].c,s:norm(plain(p[0].s)),r:Math.random()*8}));
  while(out.length<n&&P.length){let b=0,bs=1e9;P.forEach((q,j)=>{const g=gRes(q.p);
      const v=(g===2?100:g==null?0:-15)+(ty[q.t]||0)*(q.t==='tw'||q.t==='pairs'?8:14)+(q.p[1]==='fit'&&fits>2?90:0)+(cn[q.c]||0)*(due===null?0:40)+(se[q.s]||0)*60-(due&&due.has(q.c)?30:0)+q.r;if(v<bs){bs=v;b=j}});
    const q=P.splice(b,1)[0];if(q.p[1]==='fit')fits++;ty[q.t]=(ty[q.t]||0)+1;cn[q.c]=(cn[q.c]||0)+1;se[q.s]=(se[q.s]||0)+1;out.push(q.p)}
  return out}

/* ---------- how well you know a connector ---------- */
const rightN=cid=>tasksOf(cid,ALLK).filter(p=>gRes(p)===2).length;
const NEED=6;
const seen=cid=>!!S.P.met[cid]||tasksOf(cid,ALLK).some(p=>gRes(p)!=null);
const level=cid=>rightN(cid)>=NEED?2:seen(cid)?1:0;
const MARKT=['not practised yet','practised','you know it'];

/* ---------- where the words go (German, Chinese) ---------- */
function clsChips(c){const codes=PD.cls[c.id];if(!codes)return '';const L=PD.clsL;
  let parts=c.f.split('…').map(p=>p.replace(/^[\s,，]+|[\s,，]+$/g,''));
  const lab=code=>code.split('|').map(k=>L[k]||k).join(' or ');
  let out=[];
  if(parts.length===codes.length&&codes.length>1)out=codes.map((k,j)=>`<b>${esc(parts[j].split('/')[0].trim())}</b> ${esc(lab(k))}`);
  else if(codes.length===1&&codes[0].includes('|')&&c.f.split('/').length===codes[0].split('|').length){const alts=c.f.split('/');out=codes[0].split('|').map((k,j)=>`<b>${esc(alts[j].trim())}</b> ${esc(L[k]||k)}`)}
  else out=codes.map(k=>esc(lab(k)));
  return `<div class="pcls">${C.lang==='zh'?'位置':'↔'} ${out.map(t=>`<span>${t}</span>`).join('')}</div>`}

/* ---------- the two new exercise types ---------- */
const pItem0=item;
item=function(){if(R&&R.modes)S.opt.mode=R.modes[R.k];const m=S.opt.mode;if(m==='tw'||m==='ord')return pItem();return pItem0()};
function pItem(){const it=R.items[R.k],m=S.opt.mode,x=it.x;R.cur={it,tries:0,done:false};let h=head(it);
  if(m==='tw'){const os=[x.a].concat(x.w);R.cur.o=shuffle(os.map((t,j)=>({t,ok:j===0,p:(x.op||[])[j]})));
    h+=`<div class="use">${esc(PU.twQ)}</div><div class="gapq">${esc(x.s).replace(/___/g,'<span class="gp">___</span>')}</div>${x.py&&S.opt.show?`<div class="pyhint">${esc(x.py)}</div>`:''}
      ${xoptsP(R.cur.o.map(o=>esc(o.t)+(o.p&&S.opt.show?`<div class="pyhint" style="font-size:12.5px">${esc(o.p)}</div>`:'')))}`}
  if(m==='ord'){const cn=CONN[it.c];R.cur.o=shuffle([{t:x.ok,ok:true}].concat(x.no.map(t=>({t,ok:false}))));
    h+=`<div class="use">${esc(PU.ordQ)} <b>${esc(cn.f)}</b>?</div>${S.opt.show&&x.tr?`<div class="prompt-en" style="font-size:15px">${esc(x.tr)}</div>`:''}${xoptsP(R.cur.o.map(o=>esc(o.t)),'pord')}`}
  h+=`<div id="fb"></div><div class="row" id="acts"><button class="btn" id="sh" type="button">${esc(C.ui.show)}</button><span class="sp"></span><button class="btn" id="sk" type="button">${esc(C.ui.skip)} →</button></div></div>`;
  $('app').innerHTML=h;$('bk').onclick=home;$('sh').onclick=()=>pFinish(0);$('sk').onclick=()=>{R.log.push([it,null]);next()};
  document.querySelectorAll('#oc .opt').forEach(b=>b.onclick=()=>{const c=R.cur;if(c.done)return;const j=+b.dataset.j;
    if(c.o[j].ok){b.classList.add('ok');pFinish(c.tries===0?2:1)}else{c.tries++;b.classList.add('bad');b.disabled=true}});
  scrollTo(0,0)}
const xoptsP=(list,cls)=>`<div class="opts ch${cls?' '+cls:''}" id="oc">${list.map((o,j)=>`<button class="opt" type="button" data-j="${j}">${o}</button>`).join('')}</div>`;
let pFinish=function(g){const c=R.cur,it=c.it,m=S.opt.mode,x=it.x;if(c.done)return;c.done=true;S.res[rk(it,m)]=g;save();R.log.push([it,g]);
  document.querySelectorAll('#oc .opt').forEach((b,j)=>{b.disabled=true;if(c.o[j].ok)b.classList.add('ok')});
  const cn=CONN[it.c]||{};const v=g===2?'✓ '+esc(C.ui.firstTry):g===1?'✓ '+esc(C.ui.right):esc(C.ui.hereItIs);
  const full=m==='tw'?x.f:x.ok;
  $('fb').innerHTML=`<div class="fb ${g?'ok':'bad'}"><span class="v">${v}</span><div class="han">${esc(full)}</div>${x.ps?`<div class="pyhint">${esc(x.ps)}</div>`:''}
    ${x.tr?`<div class="en">${esc(x.tr)}</div>`:''}${x.why?`<div class="small">💡 ${esc(x.why)}</div>`:''}<div class="small"><b>${esc(cn.f||'')}</b> — ${esc(cn.m||'')}</div></div>`;
  $('acts').innerHTML=`<span class="sp"></span><button class="btn pri" id="nx" type="button">${R.k+1<R.items.length?esc(C.ui.next)+' →':esc(C.ui.finish)}</button>`;
  $('nx').onclick=next;setTimeout(()=>{try{$('nx').focus({preventScroll:true})}catch(e){}},30)};
pFinish=dpWrap(pFinish);


/* ---------- 🤔 does it fit? ---------- */
const fItem0=item;
item=function(){if(R&&R.modes)S.opt.mode=R.modes[R.k];return S.opt.mode==='fit'?fItem():fItem0()};
function fItem(){const it=R.items[R.k],c=CONN[it.c];R.cur={it,tries:0,done:false,o:[{ok:!!it.yes},{ok:!it.yes}]};
  $('app').innerHTML=head(it)+`<div class="use">${esc(PU.fitQ).replace('{c}',`<b>${esc(c.f)}</b>`)}</div><div class="gapq">${it.html||esc(it.gap).replace(/___/g,'<span class="gp">___</span>')}</div>${it.py&&S.opt.show?`<div class="pyhint">${esc(it.py)}</div>`:''}
    ${trLine(it)}<div class="opts ch" id="oc"><button class="opt" type="button" data-j="0">${esc(PU.yes)}</button><button class="opt" type="button" data-j="1">${esc(PU.no)}</button></div><div id="fb"></div><div class="row" id="acts"><span class="sp"></span><button class="btn" id="sk" type="button">${esc(C.ui.skip)} →</button></div></div>`;
  $('bk').onclick=home;$('sk').onclick=()=>{R.log.push([it,null]);next()};
  document.querySelectorAll('#oc .opt').forEach(b=>b.onclick=()=>{const k=R.cur;if(k.done)return;const ok=k.o[+b.dataset.j].ok;b.classList.add(ok?'ok':'bad');fFinish(ok?2:0)});scrollTo(0,0)}
let fFinish=function(g){const k=R.cur,it=k.it,cn=CONN[it.c];if(k.done)return;k.done=true;S.res[rk(it,'fit')]=g;save();R.log.push([it,g]);
  document.querySelectorAll('#oc .opt').forEach((b,j)=>{b.disabled=true;if(k.o[j].ok)b.classList.add('ok')});
  $('fb').innerHTML=`<div class="fb ${g?'ok':'bad'}"><span class="v">${g?'✓ '+esc(C.ui.right):esc(it.yes?'It does fit':'It doesn\'t fit')}</span><div class="han">${esc(it.full)}</div>${it.ps&&S.opt.show?`<div class="pyhint">${esc(it.ps)}</div>`:''}
    ${it.tr?`<div class="en">${esc(it.tr)}</div>`:''}${it.why?`<div class="small">💡 ${esc(it.why)}</div>`:''}<div class="small"><b>${esc(cn.f)}</b> — ${esc(cn.m)}</div></div>`;
  $('acts').innerHTML=`<span class="sp"></span><button class="btn pri" id="nx" type="button">${R.k+1<R.items.length?esc(C.ui.next)+' →':esc(C.ui.finish)}</button>`;
  $('nx').onclick=next;setTimeout(()=>{try{$('nx').focus({preventScroll:true})}catch(e){}},30)};
fFinish=dpWrap(fFinish);

/* ---------- categories ---------- */
const PLV={};C.levels.forEach((l,k)=>PLV[l]=k);
const PCATS=Object.keys(C.cats);
const inF=c=>S.opt.lv.includes(c.lv)&&S.opt.reg.includes(c.reg);
const BYCAT={};PCATS.forEach(k=>BYCAT[k]=C.conns.map((c,n)=>[c,n]).filter(a=>a[0].cat===k).sort((a,b)=>(PLV[a[0].lv]-PLV[b[0].lv])||(a[1]-b[1])).map(a=>a[0]));
const catConns=k=>BYCAT[k].filter(inF);
/* Chinese: the list by group (as always) or, with the switch on, by HSK level. A level is one more section, with the key "lv:HSK2" */
const LVSW=C.lang==='zh',byLv=()=>LVSW&&!!S.opt.byLv,LCATS=C.levels.map(l=>'lv:'+l);
if(LVSW)C.levels.forEach(l=>BYCAT['lv:'+l]=PCATS.reduce((a,k)=>a.concat(BYCAT[k].filter(c=>c.lv===l)),[]));
const secs=()=>byLv()?LCATS:PCATS,secOf=c=>byLv()?'lv:'+c.lv:c.cat,isLv=k=>/^lv:/.test(k||''),secT=k=>isLv(k)?k.slice(3):C.cats[k];
const openK=()=>byLv()?'openLv':'openCat';
let VC=null;  /* the connector page that is open (null: the list) */

/* ---------- 🔁 what comes back when ---------- */
const IV=[1,3,7,14,30,60,120];
const pDay=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
function dueList(){const t=pDay();return Object.keys(S.P.rv).filter(c=>CONN[c]&&S.P.rv[c].due<=t).sort((a,b)=>S.P.rv[a].due-S.P.rv[b].due)}
window.__dpDue=()=>{try{return dueList().length}catch(e){return null}};
window.__dpStartDue=()=>{if(!dueList().length)return false;startMix(null,true);return true};
/* after a round: right → later (only if it was due), a mistake → tomorrow, new → tomorrow */
function reckon(L){const t=pDay(),by={};L.forEach(([it,g])=>{if(g!=null&&CONN[it.c])(by[it.c]=by[it.c]||[]).push(g)});
  Object.entries(by).forEach(([c,gs])=>{const o=S.P.rv[c],ok=gs.every(g=>g===2);if(!o)S.P.rv[c]={n:0,due:t+IV[0]};
    else if(!ok){o.n=0;o.due=t+1}else if(o.due<=t){o.n=Math.min(o.n+1,IV.length-1);o.due=t+IV[o.n]}})}

/* ---------- rounds ---------- */
function startP(P,ctx){if(!P.length)return;R={items:P.map(p=>p[0]),modes:P.map(p=>p[1]),k:0,log:[],f:{p:ctx}};document.body.classList.add('inround');item()}
function startSolo(cid){const P=choose(soloTasks(cid),8,null);P.sort((a,b)=>SOLO.indexOf(a[1])-SOLO.indexOf(b[1]));startP(P,{kind:'solo',c:cid})}
/* which connectors a mix uses: the ones you've practised; all of them if you switch that on or there are fewer than two */
function mixOf(cat){const all=(cat?catConns(cat):PCATS.reduce((a,k)=>a.concat(catConns(k)),[])).map(c=>c.id),sn=all.filter(seen);
  return S.opt.mixAll||sn.length<2?{ids:all,all:true,n:all.length}:{ids:sn,all:sn.length===all.length,n:all.length}}
function startMix(cat,dueOnly){VC=null;const due=dueList();let ids=dueOnly?due.slice(0,10):mixOf(cat).ids;if(!ids.length)return;
  const kinds=cat&&!isLv(cat)?MIXC:MIXE,D=new Set(due);const P=ids.reduce((a,c)=>a.concat(tasksOf(c,kinds)),[]);
  startP(shuffle(choose(P,dueOnly?Math.min(10,ids.length*2):10,D)),{kind:'mix',cat:cat||null,due:!!dueOnly})}
function mixLine(cat){const m=mixOf(cat),d=m.ids.filter(c=>dueList().includes(c)).length;
  return (m.all?`all ${m.n} connectors`:`the ${m.ids.length} you've practised`)+(d?` · ${d} due today`:'')}

/* ---------- the end of a round ---------- */
const pSum0=summary;
summary=function(){const r=R,x=r.f&&r.f.p;if(!x)return pSum0();pSum0();const L=r.log,wrong=L.map((l,k)=>[l[0],r.modes[k],l[1]]).filter(l=>l[2]!==2).map(l=>[l[0],l[1]]);
  if(x.kind==='solo')S.P.met[x.c]=1;if(!x.again)reckon(L);save();
  const aw=$('aw'),more=$('more'),big=document.querySelector('.done .big');
  if(aw)aw.onclick=()=>startP(wrong,Object.assign({},x,{again:1}));
  const say=t=>big.insertAdjacentHTML('beforebegin',`<div class="small">${t}</div>`);
  if(x.kind==='solo'){const c=CONN[x.c],n=rightN(x.c),cs=catConns(secOf(c)),i=cs.findIndex(y=>y.id===c.id);
    say(`<b>${esc(c.f)}</b> · ${n>=NEED?'✓ you know it':`${n} of ${NEED} right first time to know it`}`);
    const nx=cs.slice(i+1).concat(cs.slice(0,Math.max(i,0))).find(y=>!seen(y.id));
    more.textContent='↻ '+c.f+' again';more.onclick=()=>startSolo(x.c);
    more.insertAdjacentHTML('beforebegin',nx?`<button class="btn pri" id="go" type="button">Next: ${esc(nx.f)} →</button>`:`<button class="btn pri" id="go" type="button">🔀 Mix ${esc(secT(secOf(c)))}</button>`);
    if(aw)aw.classList.remove('pri');
    $('go').onclick=()=>{if(nx){VC=nx.id;home()}else{VC=null;startMix(secOf(c))}}}
  else{const left=dueList().length;say(x.due?'🔁 Review':'🔀 '+esc(x.cat?secT(x.cat):'Everything'));
    if(x.due){more.textContent=left?`🔁 ${left} more due`:'All connectors';more.onclick=()=>{if(left)startMix(null,true);else{VC=null;home()}}}
    else{more.textContent='🔀 Another mix';more.onclick=()=>startMix(x.cat)}
    if(!aw)more.classList.add('pri')}
  $('bk').onclick=home};

/* ---------- ① the page of one connector ---------- */
function connHTML(c){const cs=catConns(secOf(c)),list=cs.some(y=>y.id===c.id)?cs:BYCAT[secOf(c)],i=list.findIndex(y=>y.id===c.id),n=rightN(c.id);
  const own=ITEMS.filter(it=>it.c===c.id&&it.src!=='l').slice(0,3),real=ITEMS.filter(it=>it.c===c.id&&it.src==='l'&&it.clip).slice(0,2);
  const pairs=PX&&XD.pairs?XD.pairs.filter(p=>p.ids.includes(c.id)).slice(0,2):[];
  const mark=it=>it.T.map(t=>t.k?`<b>${esc(t.t)}</b>`:esc(t.t)).join(HAN?'':' ').replace(/(['’])(<\/b>)? (?=\S)/g,'$1$2').replace(/\s+([,.;:!?»)])/g,C.lang==='fr'?(m,p)=>/[,.)]/.test(p)?p:m:'$1');
  return `<button class="back" type="button" id="bk">← ${esc(secT(secOf(c)))}</button><div class="card cpage"><div class="cf">${esc(c.f)}</div><div>${tags(c)}<span class="tag">${level(c.id)===2?'✓ ':''}${MARKT[level(c.id)]}${level(c.id)===1?` · ${n}/${NEED}`:''}</span></div>
    <div class="m">${esc(c.m)}</div>${c.nt?`<div class="nt">${esc(c.nt)}</div>`:''}${clsChips(c)}
    <div class="exs">${own.map(it=>`<div class="ex">${mark(it)}${it.py&&S.opt.show?`<div class="pyhint">${esc(it.py)}</div>`:''}${it.tr&&S.opt.show?`<div class="small">${esc(it.tr)}</div>`:''}</div>`).join('')}
    ${real.map((it,j)=>`<div class="ex rl"><button class="pb" type="button" data-rl="${j}" aria-label="Play"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg></button><div>${mark(it)}${it.tr&&S.opt.show?`<div class="small">${esc(it.tr)}</div>`:''}</div></div>`).join('')}</div>
    ${pairs.map(p=>`<div class="nt">⚖️ <b>${esc(p.t)}</b> — ${esc(p.note)}</div>`).join('')}
    <div class="row"><button class="btn pri" type="button" id="go">▶ Practise ${esc(c.f)}</button></div></div>
    <div class="row cnav">${i>0?`<button class="btn" type="button" data-c="${esc(list[i-1].id)}">← ${esc(list[i-1].f)}</button>`:''}<span class="sp"></span>${i<list.length-1?`<button class="btn" type="button" data-c="${esc(list[i+1].id)}">${esc(list[i+1].f)} →</button>`:''}</div>`}
function connPage(cid){const c=CONN[cid];$('app').innerHTML=connHTML(c);const real=ITEMS.filter(it=>it.c===cid&&it.src==='l'&&it.clip);
  $('bk').onclick=()=>{VC=null;S[openK()]=secOf(c);save();home.from=cid;home()};$('go').onclick=()=>startSolo(cid);
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{VC=b.dataset.c;home()});
  document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>playClip(real[+b.dataset.rl],b));scrollTo(0,0)}

/* ---------- the list: categories, their connectors, the mixes ---------- */
function listHTML(){const cats=secs().filter(k=>catConns(k).length),ok0=openK();if(S[ok0]===undefined||(S[ok0]&&!cats.includes(S[ok0])))S[ok0]=cats[0];
  let h=`<button class="set mixall" type="button" id="mixall"><span class="t">🔀 Mix everything<small>${esc(mixLine(null))}</small></span><span class="sc">▶</span></button>
    <label class="sw"><input type="checkbox" id="onlyp"${S.opt.mixAll?'':' checked'}> Mix only the connectors I've practised</label>${LVSW?`<label class="sw"><input type="checkbox" id="bylv" role="switch"${byLv()?' checked':''}> Order by HSK level (off: by group)</label>`:''}<div class="sets cats">`;
  cats.forEach(k=>{const cs=catConns(k),ok=cs.filter(c=>level(c.id)===2).length,open=S[ok0]===k;
    h+=`<section class="ccat${open?' open':''}"><button class="chead" type="button" data-cat="${k}" aria-expanded="${open}"><span class="ar" aria-hidden="true">${open?'▾':'▸'}</span><span class="t">${esc(secT(k))}</span><span class="sc">${ok===cs.length?'✓ ':''}${ok}/${cs.length}</span></button>`;
    if(open){h+=`<div class="crows">${cs.map(c=>{const l=level(c.id);return `<button class="crow" type="button" data-c="${esc(c.id)}"><span class="mk mk${l}" role="img" title="${MARKT[l]}" aria-label="${MARKT[l]}"></span><span class="t">${esc(c.f)}<small>${esc(c.m)}</small></span><span class="sc"${byLv()?` title="${esc(C.cats[c.cat])}"`:''}>${esc(byLv()?C.cats[c.cat].split(' · ')[0]:c.lv)}</span></button>`}).join('')}</div>`;
      if(cs.length>1)h+=`<button class="btn cmix" type="button" data-mix="${k}">🔀 Mix ${esc(secT(k))}<small>${esc(mixLine(k))}</small></button>`}
    h+='</section>'});
  h+='</div>';const i=optsHTML();return h+i.slice(i.indexOf('<details class="cfg"'))}
home=function(){R=null;au.pause();document.body.classList.remove('inround');document.body.classList.toggle('incpage',!!VC);
  if(VC&&CONN[VC])connPage(VC);
  else{$('app').innerHTML=listHTML();bindOpts();
    $('mixall').onclick=()=>startMix(null);$('onlyp').onchange=e=>{S.opt.mixAll=!e.target.checked;save();const y=scrollY;home();scrollTo(0,y)};
    if($('bylv'))$('bylv').onchange=e=>{S.opt.byLv=e.target.checked;save();const y=scrollY;home();scrollTo(0,y);$('bylv').focus({preventScroll:true})};
    document.querySelectorAll('.chead').forEach(b=>b.onclick=()=>{const k=b.dataset.cat;S[openK()]=S[openK()]===k?'':k;save();const top=b.getBoundingClientRect().top;home();
      const n=document.querySelector(`.chead[data-cat="${k}"]`);if(n)scrollTo(0,Math.max(0,scrollY+n.getBoundingClientRect().top-Math.max(0,Math.min(top,120))))});
    document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{VC=b.dataset.c;home()});
    document.querySelectorAll('[data-mix]').forEach(b=>b.onclick=()=>startMix(b.dataset.mix));
    const o=$('app').querySelector('.ccat.open');
    /* back from a connector: to its category; otherwise to the top */
    if(home.from){const r=o&&o.querySelector(`[data-c="${home.from}"]`);scrollTo(0,r?Math.max(0,r.getBoundingClientRect().top+scrollY-innerHeight/2):0);home.from=null}else scrollTo(0,0)}
  /* Today starts the connectors that are due through this hidden button */
  $('app').insertAdjacentHTML('beforeend','<button id="sdue" type="button" hidden></button>');$('sdue').onclick=()=>{if(dueList().length)startMix(null,true);else{VC=null;home()}}};
$('lede').textContent='Open a connector to get to know it, practise it on its own, then mix.';

(()=>{const st=document.createElement('style');st.textContent=`
.pcls{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:12.5px;color:var(--muted);margin-top:2px}
.pcls span{border:1px solid var(--line);border-radius:999px;padding:1px 9px;background:var(--surface)}
.opts.pord .opt{text-align:left;width:100%;justify-content:flex-start}
.mixall{grid-template-columns:minmax(0,1fr) auto;margin-top:8px;border-color:var(--jade);background:var(--jade-soft)}
.mixall .sc{color:var(--jade);font-size:15px}
.sw{display:flex;gap:8px;align-items:center;min-height:44px;font-size:13.5px;color:var(--muted);cursor:pointer;padding:0 4px}
.sw input{width:18px;height:18px;accent-color:var(--jade);margin:0}
.cats{margin-bottom:14px}
.ccat{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
.chead,.crow{appearance:none;border:0;background:none;width:100%;display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:8px;align-items:center;text-align:left;cursor:pointer;padding:10px 14px;min-height:48px}
.chead .t{font-weight:600}.chead .ar{color:var(--muted)}
.ccat .sc{font-size:12.5px;color:var(--muted);white-space:nowrap}
.crow{border-top:1px solid var(--line)}.crow:hover{background:var(--jade-soft)}
.crow .t{font-family:var(--f-read);font-size:17px;line-height:1.3}:lang(zh) .crow .t{font-family:var(--f-han)}
.crow .t small{display:block;font-family:var(--f-ui);font-size:13px;color:var(--muted)}
.crow .mk{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--muted);display:grid;place-items:center;justify-self:center}
.crow .mk1{border-color:var(--gold);background:linear-gradient(90deg,var(--gold) 50%,transparent 50%)}
.crow .mk2{border-color:var(--jade);background:var(--jade)}.crow .mk2::after{content:"";width:4px;height:7px;border:solid var(--bg);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
.cmix{display:block;width:calc(100% - 24px);margin:10px 12px 12px;border-color:var(--jade);color:var(--jade);line-height:1.3}
.cmix small{display:block;font-weight:400;font-size:12.5px;color:var(--muted)}
.cpage .cf{font-family:var(--f-read);font-size:28px;font-weight:700;line-height:1.2}:lang(zh) .cpage .cf{font-family:var(--f-han)}
.cpage .m{font-size:17px}.cpage .tag:first-child{margin-left:0}
.exs{display:grid;gap:10px}.cpage .ex{font-size:17px;line-height:1.45;margin:0}.cpage .ex b{color:var(--jade)}
.cpage .rl{display:grid;grid-template-columns:40px minmax(0,1fr);gap:10px;align-items:center}.cpage .rl .pb{width:40px;height:40px}.cpage .rl .pb svg{width:15px;height:15px}
.cpage .row .pri{flex:1}
body.incpage header.top{display:none}body.incpage .wrap{padding-top:8px}
.gapq .gp{color:transparent}
.cnav{margin-top:10px}
`;document.head.appendChild(st)})();
