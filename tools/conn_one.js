/* ===== ① One by one (added December 2026): the first step — one connector at a time, every exercise type for it ===== */
const ONE_ORDER=['pick','build','cont','pairs','rel','real','comb','rw','fix'];   /* recognise first, then use it, then produce it */
const ONE_X=typeof XI!=='undefined';
function oneItems(cid){const out=[];ONE_ORDER.forEach(m=>{if(!MODES[m])return;let L;
  if(m==='comb')L=ITEMS.filter(it=>it.c===cid&&it.a&&it.b);
  else if(m==='build'||m==='pick')L=ITEMS.filter(it=>it.c===cid);
  else L=ONE_X&&XI[m]?XI[m].filter(it=>it.c===cid):[];
  L.forEach(it=>out.push([it,m]))});return out}
const oneDone=p=>S.res[rk(p[0],p[1])]===2;
function oneList(){const out=[];Object.keys(C.cats).forEach(k=>C.conns.forEach(c=>{if(c.cat===k&&S.opt.lv.includes(c.lv)&&S.opt.reg.includes(c.reg)&&oneItems(c.id).length)out.push(c)}));return out}
function oneNext(after){const L=oneList();const i=after?L.findIndex(c=>c.id===after):-1;
  const rest=L.slice(i+1).concat(L.slice(0,i+1));return rest.find(c=>{const P=oneItems(c.id);return P.filter(oneDone).length<P.length})||null}
function startOne(cid,list){const P=list||oneItems(cid);if(!P.length)return;let pick;
  if(list)pick=P.slice();
  else{const fresh=P.filter(p=>!oneDone(p)),old=shuffle(P.filter(oneDone));
    /* up to 10, taking turns between exercise types so every type comes up, then in learning order */
    const by={};fresh.forEach(p=>(by[p[1]]=by[p[1]]||[]).push(p));Object.values(by).forEach(a=>a.splice(0,a.length,...shuffle(a)));
    pick=[];let more=true;while(pick.length<10&&more){more=false;ONE_ORDER.forEach(m=>{if(pick.length<10&&by[m]&&by[m].length){pick.push(by[m].shift());more=true}})}
    while(pick.length<10&&old.length)pick.push(old.shift());
    pick.sort((a,b)=>ONE_ORDER.indexOf(a[1])-ONE_ORDER.indexOf(b[1]))}
  const om=R&&R.om?R.om:S.opt.mode;
  R={items:pick.map(p=>p[0]),modes:pick.map(p=>p[1]),k:0,log:[],f:{one:cid},om};document.body.classList.add('inround');item()}
/* in a one-by-one round each exercise brings its own type; the type you chose for the Practise tab is kept */
const oneItem0=item;item=function(){if(R&&R.modes)S.opt.mode=R.modes[R.k];return oneItem0()};
const oneSave0=save;save=function(){if(R&&R.om&&S.opt.mode!==R.om){const m=S.opt.mode;S.opt.mode=R.om;oneSave0();S.opt.mode=m}else oneSave0()};
const oneSummary0=summary;summary=function(){if(!R||!R.modes)return oneSummary0();const r=R,cid=r.f.one,cn=CONN[cid];oneSummary0();
  const wrong=r.log.map((x,k)=>[x[0],r.modes[k],x[1]]).filter(x=>x[2]!==2).map(x=>[x[0],x[1]]);
  const P=oneItems(cid),m=P.filter(oneDone).length,nx=oneNext(cid);
  const big=document.querySelector('.done .big');if(big)big.insertAdjacentHTML('beforebegin',`<div class="small" style="margin-bottom:6px"><b>${esc(cn.f)}</b> · ${m}/${P.length} ✓</div>`);
  if($('aw'))$('aw').onclick=()=>startOne(cid,wrong);
  if($('more')){$('more').textContent='↻ '+cn.f;$('more').onclick=()=>startOne(cid);
    if(nx&&nx.id!==cid)$('more').insertAdjacentHTML('afterend',`<button class="btn" id="onx" type="button">${esc(nx.f)} →</button>`)}
  if($('onx'))$('onx').onclick=()=>startOne(nx.id)};
const oneHome0=home;home=function(){if(R&&R.om)S.opt.mode=R.om;
  if(S.tab!=='one'){oneHome0();oneTabs();return}
  R=null;au.pause();document.body.classList.remove('inround');
  $('app').innerHTML=oneTabsHTML()+optsHTML()+oneHTML();
  /* the exercise-type chips belong to the Practise tab; here every type is used */
  $('app').querySelectorAll('.opts').forEach(e=>{if(!e.closest('#cfg'))e.remove()});$('app').querySelectorAll('#app > p.note').forEach(e=>e.remove());
  bindOpts();oneTabs(true);
  $('app').querySelectorAll('[data-one]').forEach(b=>b.onclick=()=>startOne(b.dataset.one));
  scrollTo(0,0)};
function oneTabsHTML(){return `<div class="seg" role="tablist"><button role="tab" data-t="one" aria-selected="true">① One by one</button><button role="tab" data-t="prac" aria-selected="false">${esc(C.ui.practise)}</button><button role="tab" data-t="learn" aria-selected="false">${esc(C.ui.learn)} · ${C.conns.length}</button></div>`}
function oneTabs(bound){const seg=document.querySelector('#app .seg');if(!seg)return;
  if(!bound&&!seg.querySelector('[data-t="one"]'))seg.insertAdjacentHTML('afterbegin',`<button role="tab" data-t="one" aria-selected="false">① One by one</button>`);
  seg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;save();home()})}
const ONE_ICON=m=>(MODES[m]||[''])[0];
function oneHTML(){const L=oneList();const nx=oneNext();
  let h=`<p class="note" style="margin:2px 0 12px">Step 1 — get used to one connector at a time. Each round uses only that connector, in every exercise type it has: first recognising it, then building sentences with it, then using it yourself. When it feels natural, move on to the <b>${esc(C.ui.practise)}</b> tab, where the connectors are mixed.</p>`;
  if(nx)h+=`<div class="special"><button class="set" type="button" data-one="${esc(nx.id)}" style="grid-template-columns:minmax(0,1fr) auto"><span class="t">▶ Continue: ${esc(nx.f)}<small>${esc(nx.m)}</small></span><span class="sc">${oneItems(nx.id).filter(oneDone).length}/${oneItems(nx.id).length} ✓</span></button></div>`;
  h+='<div class="cat">';
  Object.entries(C.cats).forEach(([k,l])=>{const cs=L.filter(c=>c.cat===k);if(!cs.length)return;
    h+=`<h2>${esc(l)}</h2><div class="cl">`+cs.map(c=>{const P=oneItems(c.id),m=P.filter(oneDone).length,ex=ITEMS.find(it=>it.c===c.id&&it.src!=='l');
      const ty={};P.forEach(p=>ty[p[1]]=(ty[p[1]]||0)+1);
      return `<div class="cn"${m===P.length?' style="opacity:.75"':''}><div><span class="f">${esc(c.f)}</span>${tags(c)}${m===P.length?' <span class="tag">✓</span>':''}</div><div class="m">${esc(c.m)}</div>${c.nt?`<div class="nt">${esc(c.nt)}</div>`:''}${ex?`<div class="ex">${esc(plain(ex.s))}</div>`:''}
        <div class="small" style="margin-top:4px">${ONE_ORDER.filter(t=>ty[t]).map(t=>`${ONE_ICON(t)} ${ty[t]}`).join(' · ')}</div>
        <div style="height:4px;background:var(--line);border-radius:2px;margin:4px 0"><i style="display:block;height:4px;border-radius:2px;background:var(--jade);width:${Math.round(100*m/P.length)}%"></i></div>
        <div class="row"><button class="btn${m<P.length?' pri':''}" type="button" data-one="${esc(c.id)}">▶ Practise this connector · ${m}/${P.length} ✓</button></div></div>`}).join('')+'</div>'});
  return h+'</div>'}
if(!S.oneSeen){S.oneSeen=1;S.tab='one';save()}
