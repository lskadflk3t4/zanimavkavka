(function(){
  var bar=document.querySelector('header.bar'),menu=document.getElementById('menu');if(!bar||!menu)return;
  var LS=window.localStorage;function lg(k){try{return LS.getItem(k)}catch(e){return null}}function ls(k,v){try{LS.setItem(k,v)}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  /* ---------- frames & tabs ---------- */
  function tabs(){return [].slice.call(document.querySelectorAll('#tabs [role=tab]')).filter(function(b){return b.id&&b.id.indexOf('t-')===0})}
  /* the languages, in the order of the menu (Alt+1 … Alt+9) */
  function langTabs(){return [].slice.call(document.querySelectorAll('#tabs .t')).filter(function(b){return !b.hidden&&!b.classList.contains('tm')&&!/^t-(today|bridge)$/.test(b.id)})}
  function tabId(b){return b.id.slice(2)}
  function tabName(b){var txt=[].slice.call(b.childNodes).filter(function(n){return n.nodeType===3}).map(function(n){return n.data}).join('').trim();
    if(!txt){var t=b.cloneNode(true);[].forEach.call(t.querySelectorAll('small,[aria-hidden],.ic,.flag,.badge,b,i,svg'),function(x){x.remove()});txt=(t.textContent||'').trim()}return txt||b.title||tabId(b)}
  function frameOf(id){return document.querySelector('#stage iframe[data-id="'+id+'"]')}
  function curFrame(){var f=[].slice.call(document.querySelectorAll('#stage iframe')).filter(function(x){return !x.hidden})[0];return f||null}
  function curWin(){var f=curFrame();if(!f)return null;try{var w=f.contentWindow;var inner=w.document.querySelector('#dpHost iframe:not([hidden])');return inner&&w.document.body.classList.contains('dp-alt')?inner.contentWindow:w}catch(e){return null}}
  function openTab(id){var b=document.getElementById('t-'+id);if(b)b.click()}
  function whenReady(id,test,fn){openTab(id);var n=0;(function poll(){var f=frameOf(id),w=null;try{w=f&&f.contentWindow}catch(e){}
    var ok=false;try{ok=!!(w&&w.document.readyState==='complete'&&(!test||test(w)))}catch(e){}
    if(ok){setTimeout(function(){fn(w)},60);return}if(++n<120)setTimeout(poll,100)})()}
  function ev(w,n){try{return typeof w.__dpG==='function'?w.__dpG(n):null}catch(e){return null}}
  /* ---------- text size ---------- */
  var Z=[0.8,0.9,1,1.1,1.2,1.35,1.5];
  function setZoom(d){var cur=parseFloat(lg('drillpack:shell:zoom'))||1,i=Z.indexOf(cur);if(i<0)i=2;i=Math.max(0,Math.min(Z.length-1,i+d));if(d===0)i=2;ls('drillpack:shell:zoom',String(Z[i]));
    [].forEach.call(document.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'zoom'},'*');[].forEach.call(f.contentWindow.document.querySelectorAll('iframe'),function(g){try{g.contentWindow.postMessage({dp:'zoom'},'*')}catch(x){}})}catch(x){}});
    toast('Text size '+Math.round(Z[i]*100)+' %')}
  var tt;function toast(t){var el=document.getElementById('dpToast');if(!el){el=document.createElement('div');el.id='dpToast';el.setAttribute('role','status');el.style.cssText='position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483200;background:rgba(28,36,33,.9);color:#fff;border-radius:999px;padding:8px 16px;font:600 14px system-ui,sans-serif;pointer-events:none;transition:opacity .2s';document.body.appendChild(el)}
    el.textContent=t;el.style.opacity='1';clearTimeout(tt);tt=setTimeout(function(){el.style.opacity='0'},900)}
  
  window.__dpKeys=function(){var w=curWin();if(w)try{w.postMessage({dp:'sheet'},'*')}catch(e){}};
  /* ---------- palette (Ctrl+K) ---------- */
  var LESS=[[1,12],[13,23],[24,35],[36,45],[46,53],[54,63],[64,71],[72,82],[83,91],[92,101],[102,109],[110,119],[120,128],[129,136]];
  var pal=null;
  function entries(){var E=[];var T=tabs();
    var TG=window.__dpTags;
    function tagK(id){if(!TG)return '';var t=TG.of(id);return t.length?' '+t.map(function(x){return '#'+x+' #'+norm0(TG.label(x))}).join(' '):''}
    langTabs().forEach(function(b,i){E.push({l:tabName(b),s:'Language'+(i<9?' · Alt+'+(i+1):''),k:b.title||'',run:function(){b.click()}})});
    T.forEach(function(b,i){var id=tabId(b),nm=window.__dpNameOf?window.__dpNameOf(id):tabName(b),LO=window.__dpLangOf?window.__dpLangOf(id):null,lnm=LO&&LO.id!==id?LO.label:'';E.push({l:nm,s:'Drill'+(lnm?' · '+lnm:''),k:id+tagK(id)+(lnm?' '+lnm:''),tg:TG?TG.of(id):[],ln:lnm,run:function(){openTab(id)}});
      E.push({l:nm+' · redo my mistakes',s:'Mistakes',k:id+' mistakes fehler review',run:function(){whenReady(id,function(w){return w.__mgate},function(w){try{w.__mgate.start()}catch(e){}})}});
      var f=frameOf(id),w=null;try{w=f&&f.contentWindow}catch(e){}
      if(w&&w.document&&w.document.readyState==='complete'){
        var tl=[].slice.call(w.document.querySelectorAll('[role=tablist]'))[0];
        if(tl)[].slice.call(tl.querySelectorAll('[role=tab]')).forEach(function(t){var tx=(t.textContent||'').replace(/\s+/g,' ').trim();if(!tx)return;
          E.push({l:nm+' · '+tx,s:'Tab',k:id+' '+tx,run:function(){openTab(id);setTimeout(function(){t.click()},80)}})});
        if(id==='hsk'){var secs=ev(w,'SECS');if(secs)secs.forEach(function(sx){E.push({l:'HSK builder · '+sx,s:'Grammar section',k:'hsk 造句 builder '+sx,run:function(){openTab('hsk');setTimeout(function(){try{var tb=w.document.querySelector('#tabs [role=tab]');if(tb)tb.click();setTimeout(function(){var c=[].slice.call(w.document.querySelectorAll('#panel .chips.sec .chip')).filter(function(x){return x.textContent.trim().indexOf(sx)===0})[0];if(c)c.click()},120)}catch(e){}},80)}})})}
        if(id==='zhl'){var P=ev(w,'PARTS');if(P)P.forEach(function(p){E.push({l:'听力 part '+p[0]+' · '+(p[2]||p[1]||''),s:'Listening part',k:'zhl listening part '+p[0]+' '+(+p[0])+' '+(p[1]||'')+' '+(p[2]||''),run:function(){goPart(p[0])}})});
          E.push({l:'听力 · my mistakes',s:'Listening',k:'zhl listening mistakes 错题',run:function(){whenReady('zhl',function(w){return typeof w.showMiss==='function'},function(w){try{w.showMiss()}catch(e){}})}})}
      }});
    /* (added) sections and parts remembered from every drill, so they can be found before the drill is open */
    var seen={};E.forEach(function(x){seen[x.l]=1});
    T.forEach(function(b){var id=tabId(b),ix=null;try{ix=JSON.parse(lg('drillpack:shell:idx:'+id)||'null')}catch(e){}if(!ix)return;
      var nm=window.__dpNameOf?window.__dpNameOf(id):tabName(b),L=window.__dpLangOf?window.__dpLangOf(id):null,ln=L&&L.ms&&L.ms.length>1?' ('+L.label+')':'';
      var f=frameOf(id),live=false;try{live=!!(f&&f.contentWindow.document.readyState==='complete')}catch(e){}
      if(!live)(ix.t||[]).forEach(function(t){var l=nm+' · '+t;if(seen[l])return;seen[l]=1;E.push({l:l,s:'Section'+ln,k:id+' '+tabName(b)+' '+t,run:function(){openSec(id,t)}})});
      if(!(id==='zhl'&&live))(ix.p||[]).forEach(function(p){E.push({l:nm+' · '+p[1],s:(p[2]?p[2]+' · ':'')+'Part'+ln,k:id+' '+tabName(b)+' part '+p[0]+' '+(+p[0]||'')+' '+p[1]+' '+(p[2]||''),run:function(){openPart(id,p[0],p[2])}})})});
    var PN=window.__dpPins?window.__dpPins():[];PN.forEach(function(id){var nm=window.__dpNameOf?window.__dpNameOf(id):id;E.unshift({l:'★ '+nm,s:'Pinned',k:id+' pinned pin '+nm,run:function(){openTab(id)}})});
    var cf=curFrame();if(cf&&window.__dpTogglePin){var cid=String(cf.dataset.id).replace(/^case-/,''),pinned=PN.indexOf(cid)>=0,cnm=window.__dpNameOf?window.__dpNameOf(cid):cid;
      E.push({l:(pinned?'Unpin ':'Pin ')+cnm,s:'Tool',k:'pin unpin favourite favorite star '+cnm,run:function(){window.__dpTogglePin(cid)}})}
    if(T.some(function(b){return tabId(b)==='zhl'})){
      LESS.forEach(function(r,i){E.push({l:'听力 Lesson '+(i+1)+' · parts '+String(r[0]).padStart(3,'0')+'–'+String(r[1]).padStart(3,'0'),s:'Listening lesson',k:'zhl listening lesson '+(i+1),run:function(){goPart(String(r[0]).padStart(3,'0'))}})});
      [['part','This part'],['due','Today’s review'],['lesson','Lesson mix'],['pat','By pattern']].forEach(function(m){E.push({l:'听力 builder · '+m[1],s:'Listening builder',k:'zhl builder 造句 '+m[1]+' '+m[0],run:function(){zhlBuild(m[0])}})});
      var FEAT={ba:'把 sentences',bei:'被 passive',shide:'是…的',le:'了',guo:'过 (experience)',zhe:'着',de2:'得 complements',bi:'比 comparisons',yiyang:'跟…一样',yueyue:'越…越',yinwei:'因为… 所以',suiran:'虽然… 但是',ruguo:'如果 / 要是',yijiu:'一…就',lian:'连…都 / 也',chule:'除了…',budan:'不但 / 不光… 而且',youyou:'又…又 / 既…又',jiran:'既然…就',zhiyao:'只要 / 只有',buguan:'不管 / 无论 / 即使',jiucai:'就 and 才',zaiyou:'再 and 又',neg:'不 / 没',q:'Questions',cong:'从…到 / 离',prep:'给 / 对 / 跟 / 向',mw:'Measure words',time:'Time words',modal:'会 / 能 / 要 / 想',de1:'的 descriptions'};
      Object.keys(FEAT).forEach(function(f){E.push({l:'听力 builder · pattern '+FEAT[f],s:'Grammar point',k:'zhl builder pattern grammar '+FEAT[f]+' '+f,run:function(){zhlBuild('pat',f)}})})}
    /* tags: #grammar, #connectors, #quick … list the drills; the 🏷 entry filters the menu */
    if(TG)TG.TAGS.forEach(function(t){E.push({l:'🏷 '+t[1]+' — filter the menu',s:'Tag · '+({skill:'skill',topic:'topic',session:'session'})[t[2]],k:'#'+t[0]+' #'+norm0(t[1])+' tag filter '+(TG.HINT[t[0]]||''),tagOf:t[0],run:function(){TG.set([t[0]]);showMenu()}})});
    E.push({l:'Today',s:'Tool · Alt+0',k:'today home due review streak continue',run:function(){if(window.__dpToday)window.__dpToday()}});
    E.push({l:'Progress',s:'Tool',k:'progress statistics stats streak minutes calendar city towers skyline',run:function(){window.__dpExt('prog')}},{l:'Find a word',s:'Tool',k:'find a word search dictionary recordings',run:function(){window.__dpExt('find')}},{l:'Sound on / off',s:'Tool · Alt+M',k:'sound mute silent audio volume',run:function(){if(window.__dpSoundToggle)window.__dpSoundToggle()}});
    E.push({l:'Overview of all languages',s:'Tool',k:'overview dashboard progress',run:dash});
    E.push({l:'Keyboard shortcuts',s:'Tool · ?',k:'keyboard shortcuts help keys',run:function(){var w=curWin();if(w)w.postMessage({dp:'sheet'},'*')}});
    E.push({l:'Bigger text',s:'Tool',k:'text size zoom bigger larger',run:function(){setZoom(1)}},{l:'Smaller text',s:'Tool',k:'text size zoom smaller',run:function(){setZoom(-1)}},{l:'Normal text size',s:'Tool',k:'text size zoom reset normal',run:function(){setZoom(0)}});
    return E}
  function norm0(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,'').replace(/\s+/g,'-').replace(/^-+|-+$/g,'')}
  function showMenu(){var sm=matchMedia('(max-width:640px)').matches;try{localStorage.setItem('drillpack:shell:tagopen','1')}catch(e){}
    if(sm){var lp=document.getElementById('lp');if(lp)lp.click();return}
    if(document.body.classList.contains('v3s-off')){var o=document.querySelector('.v3open');if(o)o.click()}
    if(window.__dpSidePaint)window.__dpSidePaint()}
  function openSec(id,t){whenReady(id,function(w){return w.document.querySelector('[role=tab]')},function(w){var tb=[].slice.call(w.document.querySelectorAll('[role=tab]')).filter(function(x){var c=x.cloneNode(true);[].forEach.call(c.querySelectorAll('small,.n,sup,b'),function(y){y.remove()});var tx=(c.querySelector('.te')||c).textContent.replace(/\s+/g,' ').trim();return tx===t||tx.indexOf(t)>=0})[0];if(tb)tb.click()})}
  function openPart(id,pid,grp){whenReady(id,function(w){var p=w.document.getElementById('psel');return p&&p.options.length>1},function(w){var p=w.document.getElementById('psel');
    if(w.document.getElementById('allparts')||/^#p\d/.test(w.location.hash||'')){w.location.hash='#p'+pid;return}
    var go=function(){p=w.document.getElementById('psel');p.value=pid;p.dispatchEvent(new Event('change',{bubbles:true}))};
    if(!p.querySelector('option[value="'+pid+'"]')&&grp){var x=w.document.querySelector('[data-ex="'+String(grp).replace(/"/g,'\"')+'"]');if(x){x.click();setTimeout(go,250);return}}
    p.value=pid;p.dispatchEvent(new Event('change',{bubbles:true}));p.dispatchEvent(new Event('input',{bubbles:true}))})}
  function goPart(pid){whenReady('zhl',function(w){return w.document.getElementById('jump')},function(w){w.location.hash='#p'+pid})}
  function zhlBuild(mode,pat){whenReady('zhl',function(w){return w.document.getElementById('jump')},function(w){var t=w.document.querySelector('.ztab[data-tab="build"]');if(t)t.click();setTimeout(function(){var b=w.document.querySelector('[data-mode="'+mode+'"]');if(b)b.click();
    if(pat){var n=0;(function f(){var c=w.document.querySelector('.patb[data-pat="'+pat+'"]');if(c){c.click();setTimeout(function(){var h=w.document.getElementById('build');if(h)h.scrollIntoView({block:'start'})},60);return}if(++n<60)setTimeout(f,100)})()}
    else setTimeout(function(){var h=w.document.getElementById('build');if(h)h.scrollIntoView({block:'start'})},200)},150)})}
  function openPal(){if(pal){closePal();return}closeDash();var E=entries(),sel=0,shown=[];
    var d=document.createElement('div');d.className='dpo-back';d.innerHTML='<div class="dpo" role="dialog" aria-modal="true" aria-label="Jump to"><input type="text" placeholder="Jump to… a drill, section, part (091), any word — or #tag (#grammar, #connectors, #quick)" aria-label="Jump to" autocomplete="off" spellcheck="false"><ul role="listbox"></ul><div class="foot"><kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>Enter</kbd> go · <kbd>Esc</kbd> close</div></div>';
    document.body.appendChild(d);pal=d;var inp=d.querySelector('input'),ul=d.querySelector('ul');
    function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
    function tagTok(t){var TG=window.__dpTags,w=t.slice(1);if(!TG||!w)return null;var hit=TG.TAGS.filter(function(x){return x[0].indexOf(w)===0||norm0(x[1]).indexOf(w)===0});return hit.length?hit.map(function(x){return x[0]}):[]}
    function draw(){var q=norm(inp.value.trim()),toks=q.split(/\s+/).filter(Boolean);shown=[];
      if(toks.some(function(t){return t.charAt(0)==='#'})){var tt=toks.filter(function(t){return t.charAt(0)==='#'}),rest=toks.filter(function(t){return t.charAt(0)!=='#'}),want=tt.map(tagTok);
        if(tt.length===1&&tt[0]==='#')shown=E.filter(function(x){return x.tagOf});
        else{shown=E.filter(function(x){return x.tagOf&&want.length===1&&want[0]&&want[0].indexOf(x.tagOf)>=0&&!rest.length});
          shown=shown.concat(E.filter(function(x){if(!x.tg||!x.tg.length||x.s.indexOf('Drill')!==0)return false;if(!want.every(function(w){return w&&w.some(function(t){return x.tg.indexOf(t)>=0})}))return false;var hay=norm(x.l+' '+(x.k||''));return rest.every(function(t){return hay.indexOf(t)>=0})}).map(function(x){var TG=window.__dpTags;return {l:x.l+(x.ln?' · '+x.ln:''),s:x.tg.filter(function(t){return TG.KIND[t]!=='session'||t==='quick'}).map(TG.label).join(', '),run:x.run}}))}
        shown=shown.slice(0,60);if(sel>=shown.length)sel=0;
        ul.innerHTML=shown.length?shown.map(function(x,i){return '<li role="option" data-i="'+i+'" aria-selected="'+(i===sel)+'"><span>'+esc(x.l)+'</span><small>'+esc(x.s||'')+'</small></li>'}).join(''):'<li class="empty">No tag starts with that. Type # alone to see every tag.</li>';
        var a0=ul.querySelector('[aria-selected="true"]');if(a0)a0.scrollIntoView({block:'nearest'});return}
      var m=q.match(/^(?:part\s*|p)?(\d{1,3})$/);if(m&&+m[1]>=1&&+m[1]<=136){var pid=String(+m[1]).padStart(3,'0');shown.push({l:'听力 part '+pid,s:'Listening part',run:function(){goPart(pid)}})}
      E.forEach(function(x){var hay=norm(x.l+' '+(x.k||'')+' '+(x.s||''));if(toks.every(function(t){return hay.indexOf(t)>=0}))shown.push(x)});
      if(!q)shown=shown.filter(function(x){return x.s&&(/^(Language|Drill)/.test(x.s)||x.s==='Tool'||x.s==='Mistakes'||x.s==='Pinned')});
      shown=shown.slice(0,60);var raw=inp.value.trim();if(raw&&!/^\d+$/.test(raw)&&raw.charAt(0)!=='#')shown.push({l:'🔎 Find “'+raw+'” in your words and recordings',s:'Word search',run:function(){window.__dpFindQ=raw;window.__dpExt('find')}});
      if(sel>=shown.length)sel=0;
      ul.innerHTML=shown.length?shown.map(function(x,i){return '<li role="option" data-i="'+i+'" aria-selected="'+(i===sel)+'"><span>'+esc(x.l)+'</span><small>'+esc(x.s||'')+'</small></li>'}).join(''):'<li class="empty">Nothing found. Try a language, “mistakes”, a part number or a grammar word.</li>';
      var a=ul.querySelector('[aria-selected="true"]');if(a)a.scrollIntoView({block:'nearest'})}
    function go(i){var x=shown[i];closePal();if(x&&x.run)setTimeout(x.run,10)}
    inp.addEventListener('input',function(){sel=0;draw()});
    inp.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(shown.length-1,sel+1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}else if(e.key==='Enter'){e.preventDefault();go(sel)}else if(e.key==='Escape'){e.preventDefault();closePal()}});
    ul.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)go(+li.dataset.i)});
    d.addEventListener('mousedown',function(e){if(e.target===d)closePal()});
    draw();setTimeout(function(){inp.focus()},10)}
  function closePal(){if(pal){pal.remove();pal=null;var f=curFrame();try{if(f)f.contentWindow.focus()}catch(e){}}}
  /* ---------- overview ---------- */
  var dsh=null;
  function rel(t){if(!t)return 'not yet';var m=Math.round((Date.now()-t)/60000);if(m<2)return 'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';var d=Math.round(h/24);return d===1?'yesterday':d+' days ago'}
  function sumOf(fid){if(window.__dpSumOf)return window.__dpSumOf(fid);var o=null;try{o=JSON.parse(lg('drillpack:shell:sum:'+fid)||'null')}catch(e){}
    var f=frameOf(fid);if(f){try{var w=f.contentWindow;if(w.__mgate){o=o||{};o.m=w.__mgate.count()}if(typeof w.__dpDue==='function'){o=o||{};o.d=w.__dpDue()}}catch(e){}}return o}
  function streak(){var days=[];try{days=JSON.parse(lg('drillpack:shell:days')||'[]')}catch(e){}var set={};days.forEach(function(d){set[d]=1});
    var n=0,d=new Date();function k(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
    if(!set[k(d)])d.setDate(d.getDate()-1);while(set[k(d)]){n++;d.setDate(d.getDate()-1)}return {n:n,total:days.length,today:!!set[k(new Date())]}}
  var SUBN={case:'Prepositions + case'};
  function dash(){if(window.__dpToday)window.__dpToday()}   /* the old overview is now Today */
  function closeDash(){if(dsh){dsh.remove();dsh=null}}
  /* ---------- keys in the bundle window and from the drills ---------- */
  function altTab(n){var b=langTabs()[n-1];if(b){b.click();toast(tabName(b))}}
  addEventListener('keydown',function(e){if(e.isComposing)return;
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();openPal();return}
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^Digit[1-9]$/.test(e.code||'')){e.preventDefault();altTab(+e.code.slice(5));return}
    if(e.key==='Escape'){if(pal){e.preventDefault();closePal()}else if(dsh){e.preventDefault();closeDash()}}});
  function subTab(d){if(window.__dpStepDrill){var nm=window.__dpStepDrill(d);if(nm){toast(nm);setTimeout(function(){var f=curFrame();try{if(f)f.contentWindow.focus()}catch(x){}},120)}return}var B=[].slice.call(document.querySelectorAll('#grpbar button[data-m]')).filter(function(x){return x.offsetWidth>0});if(B.length<2)return;
    var i=B.findIndex(function(x){return x.getAttribute('aria-pressed')==='true'});var n=B[(Math.max(0,i)+d+B.length)%B.length];n.click();toast((n.textContent||'').trim());
    setTimeout(function(){var f=curFrame();try{if(f)f.contentWindow.focus()}catch(x){}},120)}
  addEventListener('message',function(e){var m=e.data;if(!m||!m.dp)return;if(m.dp==='palette')openPal();else if(m.dp==='alttab')altTab(m.n);else if(m.dp==='dash')dash();else if(m.dp==='subtab')subTab(m.d)});
  /* keys pressed while the bundle's own bar has focus go to the open drill */
  addEventListener('keydown',function(e){if(e.defaultPrevented||e.isComposing||pal||dsh)return;
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.code==='BracketLeft'||e.code==='BracketRight')){e.preventDefault();subTab(e.code==='BracketRight'?1:-1);return}
    var a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.tagName==='IFRAME'||a.isContentEditable))return;
    if(/^(Tab|Shift|Alt|Control|Meta|CapsLock)$/.test(e.key))return;
    var onCtl=a&&a!==document.body&&a.closest&&a.closest('button,a,[role=tab],summary,[role=dialog]');if(onCtl&&/^(Enter| |ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End|Escape)$/.test(e.key))return;
    var f=curFrame(),w=curWin();if(!f||!w)return;var r=false;try{if(w.__dpKey)r=w.__dpKey({key:e.key,code:e.code,shiftKey:e.shiftKey,altKey:e.altKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey})}catch(x){}
    if(r)e.preventDefault();try{f.contentWindow.focus()}catch(x){}});
})();
