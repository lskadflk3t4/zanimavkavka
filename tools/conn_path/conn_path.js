/* ===== Connectors · learning path (added December 2026) =====
   🧭 Path: units by family (meaning group, at most 6 connectors), four steps each:
     ① Meet one connector at a time · ② Tell them apart · ③ Use them · ④ Check (8/10 to pass).
   🔁 Review: connectors of passed units come back at growing intervals (1, 3, 7, 14, 30, 60, 120 days), also on Today.
   Free practice: the Practise tab, chosen by goal (Mixed · Meaning · Form · Produce); one format only is still there.
   New exercises: 🎯 Which one fits? (only unit-mates as options) and ↔️ Word order (German, Chinese), from tools/conn_path/<lang>.txt.
   Existing code is not changed: functions are wrapped, like tools/conn_one.js. */
const PX=typeof XI!=='undefined';
const PU={tw:'Which one fits?',ord:'Word order',twQ:'Only one of these fits here:',ordQ:'Which sentence is correct with',
  path:'🧭 Path',rev:'🔁 Review',free:'Free practice'};
const PI={tw:PD.tw.map((x,n)=>({i:'tw'+n,c:x.c,lv:(CONN[x.c]||{}).lv,s:x.f,x})),ord:PD.ord.map((x,n)=>({i:'od'+n,c:x.c,lv:(CONN[x.c]||{}).lv,s:x.ok,x}))};
MODES.tw=['🎯',PU.tw];if(PI.ord.length)MODES.ord=['↔️',PU.ord];
if(!S.P){S.P={met:{},u:{},rv:{}};S.tab='path';save()}
S.P.met=S.P.met||{};S.P.u=S.P.u||{};S.P.rv=S.P.rv||{};
if(S.opt.goal===undefined){S.opt.goal='mix';save()}

/* ---------- units ---------- */
const PLV={};C.levels.forEach((l,k)=>PLV[l]=k);
const PCATS=Object.keys(C.cats);
const UNITS=(()=>{const out=[];PCATS.forEach(cat=>{const cs=C.conns.map((c,k)=>[c,k]).filter(a=>a[0].cat===cat).sort((a,b)=>(PLV[a[0].lv]-PLV[b[0].lv])||(a[1]-b[1])).map(a=>a[0]);if(!cs.length)return;
    const n=Math.ceil(cs.length/6),size=Math.ceil(cs.length/n);for(let k=0;k<n;k++){const ch=cs.slice(k*size,(k+1)*size);if(ch.length)out.push({id:cat+k,cat,k,n,cs:ch})}});
  out.forEach(u=>u.avg=u.cs.reduce((s,c)=>s+PLV[c.lv],0)/u.cs.length);
  out.sort((a,b)=>(a.avg-b.avg)||(PCATS.indexOf(a.cat)-PCATS.indexOf(b.cat))||(a.k-b.k));return out})();
const UOF={};UNITS.forEach(u=>u.cs.forEach(c=>UOF[c.id]=u));
const uTitle=u=>C.cats[u.cat]+(u.n>1?' · '+['I','II','III','IV','V'][u.k]:'');
const uLv=u=>{const ls=[...new Set(u.cs.map(c=>c.lv))].sort((a,b)=>PLV[a]-PLV[b]);return ls.length>1?ls[0]+'–'+ls[ls.length-1]:ls[0]};
const uSt=u=>S.P.u[u.id]||(S.P.u[u.id]={});

/* ---------- exercises of a connector ---------- */
const KINDS=['tw','ord','pick','build','cont','pairs','rel','real','comb','rw','fix'];
function tasksOf(cid,kinds){const out=[];kinds.forEach(m=>{if(!MODES[m])return;let L=[];
    if(m==='comb')L=ITEMS.filter(it=>it.c===cid&&it.a&&it.b);
    else if(m==='build'||m==='pick')L=ITEMS.filter(it=>it.c===cid);
    else if(PI[m])L=PI[m].filter(it=>it.c===cid);
    else if(PX&&XI[m])L=XI[m].filter(it=>it.c===cid);
    L.forEach(it=>out.push([it,m]))});return out}
const pDone=p=>S.res[rk(p[0],p[1])]===2;
/* n exercises from these connectors: unfinished first, connectors and exercise types taking turns; must = a type every connector gets first */
function roundFor(cids,kinds,n,must){const per={},used={},out=[];
  cids.forEach(c=>{const L=tasksOf(c,kinds);per[c]=shuffle(L.filter(p=>!pDone(p))).concat(shuffle(L.filter(pDone)))});
  if(must)cids.forEach(c=>{const j=per[c].findIndex(p=>p[1]===must);if(j>=0&&out.length<n){const p=per[c].splice(j,1)[0];out.push(p);used[p[1]]=(used[p[1]]||0)+1}});
  let more=true;while(out.length<n&&more){more=false;for(const c of shuffle(cids)){if(out.length>=n)break;const L=per[c];if(!L.length)continue;
      let best=0;L.forEach((p,j)=>{const k=(pDone(p)?100:0)+(used[p[1]]||0),kb=(pDone(L[best])?100:0)+(used[L[best][1]]||0);if(k<kb)best=j});
      const p=L.splice(best,1)[0];out.push(p);used[p[1]]=(used[p[1]]||0)+1;more=true}}
  return out}
const byKind=(P,kinds)=>P.slice().sort((a,b)=>kinds.indexOf(a[1])-kinds.indexOf(b[1]));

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

/* ---------- rounds of the path ---------- */
function startP(P,ctx){if(!P.length)return;const om=R&&R.om?R.om:S.opt.mode;
  R={items:P.map(p=>p[0]),modes:P.map(p=>p[1]),k:0,log:[],f:{p:ctx},om};document.body.classList.add('inround');item()}
const STEP={meet:['pick','build','cont','pairs','comb'],tell:['tw','ord','pairs','rel','cont','pick'],use:['comb','rw','real','fix','build'],chk:KINDS};
const STEPN={meet:'① Meet',tell:'② Tell apart',use:'③ Use',chk:'④ Check'};
function startMeet(cid){const P=[],seen={};const L=tasksOf(cid,STEP.meet);
  const fresh=shuffle(L.filter(p=>!pDone(p))).concat(shuffle(L.filter(pDone)));
  STEP.meet.forEach(m=>{const p=fresh.find(q=>q[1]===m&&!P.includes(q));if(p&&P.length<4)P.push(p)});
  fresh.forEach(p=>{if(P.length<4&&!P.includes(p))P.push(p)});
  startP(byKind(P,STEP.meet),{kind:'meet',u:UOF[cid].id,c:cid})}
function startStep(u,kind){const cids=u.cs.map(c=>c.id);let P;
  if(kind==='tell')P=shuffle(roundFor(cids,STEP.tell,10,'tw'));
  else if(kind==='use')P=byKind(roundFor(cids,STEP.use,10),STEP.use);
  else P=shuffle(roundFor(cids,STEP.chk,10,'tw'));
  startP(P,{kind,u:u.id})}
function nextOf(u){const st=uSt(u);const nm=u.cs.find(c=>!S.P.met[c.id]);
  if(nm)return {k:'meet',c:nm.id,l:STEPN.meet+': '+nm.f};
  if(!st.tell)return {k:'tell',l:STEPN.tell};if(!st.use)return {k:'use',l:STEPN.use};if(!st.pass)return {k:'chk',l:STEPN.chk};return null}
function pathNext(){for(const u of UNITS){const n=nextOf(u);if(n)return {u,n}}return null}
function goNext(u,n){if(n.k==='meet')return meetIntro(n.c);startStep(u,n.k)}

/* ---------- 🔁 review ---------- */
const IV=[1,3,7,14,30,60,120];
const pDay=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
function dueList(){const t=pDay();return Object.keys(S.P.rv).filter(c=>CONN[c]&&S.P.rv[c].due<=t).sort((a,b)=>S.P.rv[a].due-S.P.rv[b].due)}
window.__dpDue=()=>{try{return dueList().length}catch(e){return null}};
function startReview(){const due=dueList().slice(0,10);if(!due.length)return;const P=[];
  due.forEach(c=>{const L=shuffle(tasksOf(c,KINDS));const p=L.find(q=>!pDone(q))||L[0];if(p)P.push(p)});
  /* families you easily confuse: one more "which one fits?" or pair for the first few */
  due.forEach(c=>{if(P.length>=10)return;const q=shuffle(tasksOf(c,['tw','pairs','ord'])).find(p=>!P.includes(p));if(q)P.push(q)});
  startP(shuffle(P),{kind:'rev'})}
function schedule(cids){const t=pDay();cids.forEach(c=>{if(!S.P.rv[c])S.P.rv[c]={n:0,due:t+IV[0]}})}

/* ---------- summary of a path round ---------- */
const pSum0=summary;
summary=function(){if(!R||!R.f||!R.f.p)return pSum0();const r=R,ctx=r.f.p;oneSummary0();
  const L=r.log,first=L.filter(x=>x[1]===2).length,tot=L.length,pct=tot?first/tot:0;
  const wrong=L.map((x,k)=>[x[0],r.modes[k],x[1]]).filter(x=>x[2]!==2).map(x=>[x[0],x[1]]);
  let note='',nxt=null;const u=ctx.u?UNITS.find(v=>v.id===ctx.u):null;
  if(!ctx.again){
    if(ctx.kind==='meet'){S.P.met[ctx.c]=1;note=`<b>${esc(CONN[ctx.c].f)}</b> · ${esc(STEPN.meet)} ✓`}
    if(ctx.kind==='tell'||ctx.kind==='use'){const st=uSt(u);st[ctx.kind]=Math.max(st[ctx.kind]||0,Math.round(pct*100))||1;note=`${esc(uTitle(u))} · ${esc(STEPN[ctx.kind])} ✓`}
    if(ctx.kind==='chk'){const st=uSt(u);st.chk=Math.max(st.chk||0,Math.round(pct*100));
      if(pct>=0.8){if(!st.pass){st.pass=Date.now();schedule(u.cs.map(c=>c.id))}note=`🎉 ${esc(uTitle(u))} — passed! Its connectors now come back in Review.`}
      else note=`${esc(uTitle(u))} · ${first}/${tot} — 8 of 10 right first time passes. Practise the ones you missed, then try again.`}
    if(ctx.kind==='rev'){const t=pDay(),by={};L.forEach(([it,g])=>{(by[it.c]=by[it.c]||[]).push(g)});
      let up=0,down=0;Object.entries(by).forEach(([c,gs])=>{const o=S.P.rv[c];if(!o)return;if(gs.every(g=>g===2)){o.n=Math.min(o.n+1,IV.length-1);o.due=t+IV[o.n];up++}else{o.n=0;o.due=t+1;down++}});
      note=`🔁 ${up} connector(s) move on${down?`, ${down} come back tomorrow`:''}.`}
    save()}
  if(u)nxt=nextOf(u);
  const big=document.querySelector('.done .big');if(big&&note)big.insertAdjacentHTML('beforebegin',`<div class="small" style="margin-bottom:6px;max-width:520px">${note}</div>`);
  if($('aw'))$('aw').onclick=()=>startP(wrong,Object.assign({},ctx,{again:1}));
  const more=$('more');
  if(more){
    if(ctx.kind==='goal'){more.onclick=()=>startGoal(ctx.f)}
    else if(ctx.kind==='rev'){const n=dueList().length;more.textContent=n?`🔁 ${n} more due`:'🧭 Path';more.onclick=()=>{if(n)startReview();else{S.tab='path';save();home()}}}
    else{const go=u&&nxt?nxt:null,pn=!go?pathNext():null;
      more.textContent=go?'▶ '+go.l:pn?'▶ '+uTitle(pn.u)+' · '+pn.n.l:'🧭 Path';more.classList.add('pri');
      more.onclick=()=>{if(go)goNext(u,go);else if(pn)goNext(pn.u,pn.n);else{S.tab='path';save();home()}};
      if(ctx.kind==='chk'&&pct<0.8&&$('aw')){/* keep "practise the ones you missed" first */}
      more.insertAdjacentHTML('afterend',`<button class="btn" id="pun" type="button">${u?esc(uTitle(u)):'🧭 Path'}</button>`);
      $('pun').onclick=()=>{S.tab='path';S.pu=u?u.id:null;save();home()}}}};

/* ---------- 🧭 Path and 🔁 Review pages ---------- */
function stepDots(u){const st=uSt(u),met=u.cs.filter(c=>S.P.met[c.id]).length;
  const d=(on,l)=>`<span class="pdot${on?' on':''}">${l}</span>`;
  return d(met===u.cs.length,`① ${met}/${u.cs.length}`)+d(st.tell,'②')+d(st.use,'③')+d(st.pass,st.pass?'④ ✓':st.chk?`④ ${st.chk}%`:'④')}
function pathHTML(){const due=dueList().length,nx=pathNext();
  if(S.pu){const u=UNITS.find(v=>v.id===S.pu);if(u)return unitHTML(u)}
  let h=`<p class="note" style="margin:2px 0 12px">Learn the connectors family by family. Every unit has four steps: <b>① Meet</b> each connector, <b>② Tell apart</b> the ones that are easy to mix up, <b>③ Use</b> them yourself, then a short <b>④ Check</b> (8 of 10 right first time passes). Passed units come back in <b>Review</b>.</p>`;
  h+=`<div class="special">`;
  if(due)h+=`<button class="set" type="button" id="prv" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">🔁 Review<small>${due} connector(s) due today</small></span><span class="sc">▶</span></button>`;
  if(nx)h+=`<button class="set" type="button" id="pgo" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">▶ Continue: ${esc(nx.n.l)}<small>${esc(uTitle(nx.u))} · ${esc(uLv(nx.u))}</small></span><span class="sc">${UNITS.indexOf(nx.u)+1}/${UNITS.length}</span></button>`;
  h+=`</div><div class="sets" style="margin-top:12px">`;
  UNITS.forEach((u,j)=>{const st=uSt(u);
    h+=`<button class="set punit${st.pass?' pass':''}" type="button" data-pu="${u.id}" style="grid-template-columns:30px minmax(0,1fr) auto"><span class="pn">${j+1}</span><span class="t">${esc(uTitle(u))} <span class="tag">${esc(uLv(u))}</span><small>${esc(u.cs.map(c=>c.f).join(' · '))}</small><span class="pdots">${stepDots(u)}</span></span><span class="sc">${st.pass?'✓':''}</span></button>`});
  h+=`</div><p class="small" style="margin-top:14px">Want to practise a single connector on its own? <button class="btn" type="button" id="pone">① One by one</button></p>`;
  return h}
function unitHTML(u){const st=uSt(u),nx=nextOf(u),met=u.cs.filter(c=>S.P.met[c.id]).length;
  const cnt=k=>{const n=u.cs.reduce((s,c)=>s+tasksOf(c.id,STEP[k]).length,0);return n};
  let h=`<button class="back" type="button" id="pback">← All units</button><div class="puh">${esc(uTitle(u))} <span class="tag">${esc(uLv(u))}</span></div><div class="small">${esc(u.cs.map(c=>c.f).join(' · '))}</div>`;
  if(nx)h+=`<div class="special" style="margin:10px 0"><button class="btn pri" type="button" id="ugo">▶ ${esc(nx.l)}</button></div>`;
  else h+=`<p class="note">✓ Passed. These connectors are in Review now; you can still repeat any step.</p>`;
  const row=(k,label,desc,stat,btn)=>`<div class="pstep${stat?' on':''}"><div><b>${label}</b> <span class="small">${desc}</span></div><div class="small">${stat||''}</div>${btn}</div>`;
  h+=`<div class="psteps">`;
  h+=row('meet',STEPN.meet,'each connector on its own: meaning, an example, 4 short exercises',met?`${met}/${u.cs.length} met`:'',
    `<div class="row">${u.cs.map(c=>`<button class="btn${S.P.met[c.id]?'':' pri'}" type="button" data-meet="${esc(c.id)}">${S.P.met[c.id]?'✓ ':''}${esc(c.f)}</button>`).join('')}</div>`);
  h+=row('tell',STEPN.tell,`only this unit, mixed: ${MODES.tw[0]} which one fits${MODES.ord&&u.cs.some(c=>tasksOf(c.id,['ord']).length)?', '+MODES.ord[0]+' word order':''}${PX?', ⚖️ confusable pairs, 🧭 relation':''} · ${cnt('tell')} exercises`,st.tell?`last ${st.tell}%`:'',`<div class="row"><button class="btn" type="button" data-step="tell">▶ 10 exercises</button></div>`);
  h+=row('use',STEPN.use,`write them yourself: 🔗 combine${PX?', 🔁 rewrite, 🎧 real speech, 🔍 find the mistake':''}, 🧩 build · ${cnt('use')} exercises`,st.use?`last ${st.use}%`:'',`<div class="row"><button class="btn" type="button" data-step="use">▶ 10 exercises</button></div>`);
  h+=row('chk',STEPN.chk,'10 mixed exercises · 8 right first time passes',st.pass?`✓ passed · best ${st.chk}%`:st.chk?`best ${st.chk}%`:'',`<div class="row"><button class="btn" type="button" data-step="chk">▶ Check</button></div>`);
  h+=`</div><h2 style="margin-top:18px">${esc(u.cs.length+' connectors')}</h2><div class="cl">`;
  u.cs.forEach(c=>{const rv=S.P.rv[c.id];
    h+=`<div class="cn"><div><span class="f">${esc(c.f)}</span>${tags(c)}${S.P.met[c.id]?' <span class="tag">met</span>':''}${rv?` <span class="tag">review ${rv.n+1}/${IV.length}</span>`:''}</div><div class="m">${esc(c.m)}</div>${c.nt?`<div class="nt">${esc(c.nt)}</div>`:''}${clsChips(c)}</div>`});
  return h+'</div>'}
function meetIntro(cid){const c=CONN[cid],u=UOF[cid];R=null;au.pause();document.body.classList.remove('inround');
  const ex=ITEMS.filter(it=>it.c===cid&&it.src!=='l').slice(0,2),real=ITEMS.find(it=>it.c===cid&&it.src==='l'&&it.clip);
  let h=`<button class="back" type="button" id="pback2">← ${esc(uTitle(u))}</button><div class="card"><div class="small">${esc(STEPN.meet)} · ${u.cs.findIndex(x=>x.id===cid)+1}/${u.cs.length}</div>
    <div style="font-size:26px;font-weight:700;margin:6px 0">${esc(c.f)}${tags(c)}</div><div class="m" style="font-size:17px">${esc(c.m)}</div>${c.nt?`<div class="nt">${esc(c.nt)}</div>`:''}${clsChips(c)}
    ${ex.map(it=>`<div class="ex" style="margin-top:8px">${esc(plain(it.s))}${it.py&&S.opt.show?`<div class="pyhint">${esc(it.py)}</div>`:''}${it.tr?`<div class="small">${esc(it.tr)}</div>`:''}</div>`).join('')}
    ${real?`<div class="play" style="margin-top:8px"><button class="pb" id="pl" type="button" aria-label="Play"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg></button><span class="src">🎧 ${esc(plain(real.s))}</span></div>`:''}
    <div class="row" style="margin-top:12px"><button class="btn pri" type="button" id="mgo">▶ 4 short exercises</button><span class="sp"></span><button class="btn" type="button" id="mskip">I know it — mark as met</button></div></div>`;
  $('app').innerHTML=h;$('pback2').onclick=()=>{S.pu=u.id;home()};$('mgo').onclick=()=>startMeet(cid);
  $('mskip').onclick=()=>{S.P.met[cid]=1;save();const n=nextOf(u);if(n&&n.k==='meet')meetIntro(n.c);else{S.pu=u.id;home()}};
  if($('pl'))$('pl').onclick=()=>playClip(real,$('pl'));scrollTo(0,0)}
function revHTML(){const due=dueList(),t=pDay(),all=Object.keys(S.P.rv).filter(c=>CONN[c]);
  let h=`<p class="note" style="margin:2px 0 12px">When you pass a unit's ④ Check, its connectors come back here after 1 day, then 3, 7, 14, 30, 60 and 120 days. One exercise per connector, mixed across families; right first time moves it on, a mistake brings it back tomorrow.</p>`;
  if(due.length)h+=`<div class="special"><button class="set" type="button" id="prv" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">▶ Start review<small>${due.length} connector(s) due: ${esc(due.slice(0,8).map(c=>CONN[c].f).join(' · '))}${due.length>8?' …':''}</small></span><span class="sc">${Math.min(due.length,10)}</span></button></div>`;
  else h+=`<p class="note">${all.length?'Nothing due today ✓':'Nothing in Review yet — pass a unit\'s ④ Check on the Path first.'}</p>`;
  if(all.length){h+=`<div class="cl" style="margin-top:12px">`+all.sort((a,b)=>S.P.rv[a].due-S.P.rv[b].due).map(c=>{const o=S.P.rv[c],d=o.due-t;
      return `<div class="cn" style="grid-template-columns:minmax(0,1fr) auto;display:grid"><div><span class="f">${esc(CONN[c].f)}</span><span class="tag">${esc(uTitle(UOF[c]))}</span></div><div class="small">${'●'.repeat(o.n+1)}${'○'.repeat(IV.length-o.n-1)} · ${d<=0?'due':'in '+d+' d'}</div></div>`}).join('')+'</div>'}
  return h}

/* ---------- tabs ---------- */
function pTabs(){const due=dueList().length;const t=(k,l)=>`<button role="tab" data-t="${k}" aria-selected="${S.tab===k}">${l}</button>`;
  return `<div class="seg" role="tablist">${t('path',PU.path)}${t('rev',PU.rev+(due?` · ${due}`:''))}${S.tab==='one'?t('one','① One by one'):''}${t('prac',PU.free)}${t('learn',esc(C.ui.learn)+' · '+C.conns.length)}</div>`}
function pBindTabs(){document.querySelectorAll('#app .seg [data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;if(S.tab==='path')S.pu=null;save();home()})}
function pSdue(){if(!$('sdue'))$('app').insertAdjacentHTML('beforeend','<button id="sdue" type="button" hidden></button>');$('sdue').onclick=()=>{if(dueList().length)startReview();else{S.tab='rev';save();home()}}}
const pHome0=home;
home=function(){if(R&&R.om)S.opt.mode=R.om;
  if(S.tab==='path'||S.tab==='rev'){R=null;au.pause();document.body.classList.remove('inround');
    $('app').innerHTML=pTabs()+(S.tab==='path'?pathHTML():revHTML());pBindTabs();
    if($('prv'))$('prv').onclick=startReview;
    if($('pgo')){const nx=pathNext();$('pgo').onclick=()=>goNext(nx.u,nx.n)}
    if($('pone'))$('pone').onclick=()=>{S.tab='one';save();home()};
    document.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{S.pu=b.dataset.pu;save();home()});
    if($('pback'))$('pback').onclick=()=>{S.pu=null;save();home()};
    const u=S.pu&&UNITS.find(v=>v.id===S.pu);
    if(u){if($('ugo')){const n=nextOf(u);$('ugo').onclick=()=>goNext(u,n)}
      document.querySelectorAll('[data-meet]').forEach(b=>b.onclick=()=>meetIntro(b.dataset.meet));
      document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>startStep(u,b.dataset.step))}
    pSdue();scrollTo(0,0);return}
  pHome0();const seg=document.querySelector('#app .seg');if(seg){seg.outerHTML=pTabs();pBindTabs()}pSdue()};

/* ---------- Free practice: by goal ---------- */
const GOALS={mix:['🎲 Mixed','Every exercise type, taking turns.',KINDS],mean:['💡 Meaning','Which one fits, confusable pairs, relation, what comes next, real speech.',['tw','pairs','rel','cont','real']],
  form:['🔤 Form','Word order, build from blocks, pick the connector.',['ord','build','pick']],prod:['✍️ Produce','Combine two sentences, rewrite, find the mistake.',['comb','rw','fix']]};
const gKinds=g=>GOALS[g][2].filter(k=>MODES[k]);
function gConns(f){return C.conns.filter(c=>S.opt.lv.includes(c.lv)&&S.opt.reg.includes(c.reg)&&(!f||!f.cat||c.cat===f.cat)&&(!f||!f.c||c.id===f.c))}
function gTasks(f){const ks=gKinds(S.opt.goal);return gConns(f).reduce((a,c)=>a.concat(tasksOf(c.id,ks)),[])}
function startGoal(f){f=f||{};const ks=gKinds(S.opt.goal);const cids=gConns(f).map(c=>c.id).filter(c=>tasksOf(c,ks).length);if(!cids.length)return;
  const P=shuffle(roundFor(shuffle(cids).slice(0,Math.max(10,Math.min(cids.length,10))),ks,10));startP(P,{kind:'goal',f})}
const pStart0=start;
start=function(f){if(S.opt.goal&&GOALS[S.opt.goal]&&!(f&&f.list)&&(S.tab==='prac'||S.tab==='learn'))return startGoal(f||{});return pStart0(f)};
const pOpts0=optsHTML;
optsHTML=function(){const h=pOpts0();if(S.tab!=='prac')return h;const i=h.indexOf('<details class="cfg"');const g=S.opt.goal;
  const chip=(k,l)=>`<button class="chip" type="button" data-goal="${k}" aria-pressed="${g===k}">${l}</button>`;
  return `<div class="opts"><span class="lab">Goal</span>${Object.keys(GOALS).map(k=>chip(k,GOALS[k][0])).join('')}</div>
    <p class="note" style="margin:-4px 0 10px">${g&&GOALS[g]?esc(GOALS[g][1]):esc((MODES[S.opt.mode]||['',''])[1])+' only.'}</p>
    <details class="cfg"${!g?' open':''}><summary>One format only <small>${!g?esc((MODES[S.opt.mode]||['',''])[1]):''}</small></summary><div class="opts">${KINDS.filter(k=>MODES[k]).map(k=>`<button class="chip" type="button" data-o="mode" data-v="${k}" aria-pressed="${!g&&S.opt.mode===k}">${MODES[k][0]} ${esc(MODES[k][1])}</button>`).join('')}</div></details>`+h.slice(i)};
const pBind0=bindOpts;
bindOpts=function(){pBind0();
  $('app').querySelectorAll('[data-o="mode"]').forEach(b=>b.onclick=()=>{S.opt.mode=b.dataset.v;S.opt.goal='';save();home()});
  $('app').querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{S.opt.goal=b.dataset.goal;save();home()})};
const pPrac0=pracHTML;
pracHTML=function(){const g=S.opt.goal;if(!g||!GOALS[g])return pPrac0();
  const all=gTasks({}),m=all.filter(pDone).length,miss=all.filter(p=>{const r=S.res[rk(p[0],p[1])];return r!=null&&r<2});
  let h=`<div class="special"><button class="set" type="button" data-cat="*" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">${esc(C.ui.allCats)}<small>${all.length} exercises · ${esc(GOALS[g][0])}</small></span><span class="sc"><b>${m}</b>/${all.length} ✓</span></button></div>
    <div class="special" style="margin-top:8px"><button class="btn" id="pmiss" type="button" ${miss.length?'':'disabled'}>↺ ${esc(C.ui.notYet)} (${miss.length})</button></div><div class="sets" style="margin-top:12px">`;
  PCATS.forEach(k=>{const L=gTasks({cat:k});if(!L.length)return;const d=L.filter(pDone).length;const cs=gConns({cat:k}).map(c=>c.f);
    h+=`<button class="set" type="button" data-cat="${k}" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">${esc(C.cats[k])}<small>${esc(cs.slice(0,7).join(' · '))}${cs.length>7?' …':''}</small></span><span class="sc">${d?`<b>${d}</b>/`:''}${L.length}</span><span class="bar"><i style="width:${Math.round(100*d/L.length)}%"></i></span></button>`});
  setTimeout(()=>{const b=$('pmiss');if(b)b.onclick=()=>startP(shuffle(miss).slice(0,10),{kind:'goal',f:{}})},0);
  return h+'</div>'};
/* Learn: where the words go */
const pLearn0=learnHTML;
learnHTML=function(){let h=pLearn0();if(!Object.keys(PD.cls).length)return h;
  const tmp=document.createElement('div');tmp.innerHTML=h;
  tmp.querySelectorAll('.cn').forEach(card=>{const f=card.querySelector('.f');if(!f)return;const c=C.conns.find(x=>x.f===f.textContent);if(!c)return;
    const m=card.querySelector('.m');if(m)m.insertAdjacentHTML('afterend',clsChips(c))});return tmp.innerHTML};

(()=>{const st=document.createElement('style');st.textContent=`
.pcls{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:12.5px;color:var(--muted);margin-top:2px}
.pcls span{border:1px solid var(--line);border-radius:999px;padding:1px 9px;background:var(--surface)}
.pdots{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.pdot{font-size:11.5px;border:1px solid var(--line);border-radius:999px;padding:0 8px;color:var(--muted)}
.pdot.on{border-color:var(--jade);color:var(--jade);font-weight:600}
.punit .pn{font-weight:700;color:var(--muted);text-align:center}
.punit.pass{opacity:.8}
.psteps{display:grid;gap:8px}
.puh{font-size:22px;font-weight:700;margin:8px 0 2px}
.pstep{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:10px 14px;display:grid;gap:6px}
.pstep.on{border-color:var(--jade)}
.pstep .row{margin:0;flex-wrap:wrap}
.opts.pord .opt{text-align:left;width:100%;justify-content:flex-start}
`;document.head.appendChild(st)})();
