(function(){
  function F(inner){return '<svg class="fl" viewBox="0 0 24 16">'+inner+'</svg>'}
  var DE=F('<rect width="24" height="5.34" y="0" fill="#000"/><rect width="24" height="5.34" y="5.33" fill="#DD0000"/><rect width="24" height="5.34" y="10.66" fill="#FFCE00"/>');
  var ICONS={
    ru:F('<rect width="24" height="5.34" fill="#fff"/><rect width="24" height="5.34" y="5.33" fill="#0039A6"/><rect width="24" height="5.34" y="10.66" fill="#D52B1E"/>'),
    de:DE,
    by:F('<rect width="24" height="10.67" fill="#C8313E"/><rect width="24" height="5.33" y="10.67" fill="#4AA657"/><rect width="4" height="16" fill="#fff"/><path d="M2 1l1.3 1.6L2 4.2.7 2.6zM2 5.4l1.3 1.6L2 8.6.7 7zM2 9.8l1.3 1.6L2 13 .7 11.4z" fill="#C8313E"/>'),
    cu:F('<rect width="24" height="16" fill="#0C0708"/><rect x="6" y="1.5" width="12" height="13" rx="1" fill="#ECE3D6"/><text x="12" y="12.6" font-size="11" text-anchor="middle" fill="#A3271B" font-family="serif">\u046A</text>'),
    satz:DE+'<span class="bdg">S</span>',
    hsk:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/><circle cx="9" cy="1.8" r=".75"/><circle cx="10.4" cy="3.6" r=".75"/><circle cx="10.4" cy="6" r=".75"/><circle cx="9" cy="7.8" r=".75"/></g>'),
    zhl:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/></g>')+'<span class="bdg">听</span>',
    zhl2:F('<rect width="24" height="16" fill="#EE1C25"/><g fill="#FFDE00"><polygon points="4,1.6 4.9,4.3 7.8,4.3 5.5,6 6.3,8.7 4,7.1 1.7,8.7 2.5,6 0.2,4.3 3.1,4.3"/></g>')+'<span class="bdg">听2</span>',
    fr:F('<rect width="8" height="16" fill="#0055A4"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#EF4135"/>'),
    bridge:'<svg class="fl" viewBox="0 0 24 16"><rect width="24" height="16" fill="#F4F1EA"/><rect width="4.8" height="16" fill="#1F4E8C"/><rect x="4.8" width="4.8" height="16" fill="#E2B100"/><rect x="9.6" width="4.8" height="16" fill="#C9372C"/><rect x="14.4" width="4.8" height="16" fill="#2E5FA8"/><rect x="19.2" width="4.8" height="16" fill="#DE2910"/><path d="M1 13 Q12 2 23 13" fill="none" stroke="#fff" stroke-width="2.2"/></svg><span class="bdg">⇄</span>',
    en:F('<rect width="24" height="16" fill="#012169"/><path d="M0,0L24,16M24,0L0,16" stroke="#fff" stroke-width="3.4"/><path d="M0,0L24,16M24,0L0,16" stroke="#C8102E" stroke-width="1.2"/><path d="M12,0V16M0,8H24" stroke="#fff" stroke-width="5.4"/><path d="M12,0V16M0,8H24" stroke="#C8102E" stroke-width="3.2"/>')+'<span class="bdg">C2</span>'
  };
  var tabs=document.getElementById('tabs'),stage=document.getElementById('stage'),frames={},LAST='drillpack:shell:tab';
  /* word formation: one page (apps/wf.html), one drill per language: wf-ru, wf-de, wf-fr, wf-en, wf-by (26 Dec 2026; before that a tab inside the grammar drills) */
  var VIS=APPS.filter(function(a){return !a.hidden}),WF=APPS.filter(function(a){return a.id==='wf'})[0];
  var SUBL={ru:'ru',de:'de',fr:'fr',en:'en',by:'by'};
  var WFNAME={ru:'Словообразование',de:'Wortbildung',fr:'Formation des mots',en:'Word formation',by:'Словаўтварэнне'};
  var CASEL={ru:'ru',de:'de'},CASEAPP=APPS.filter(function(a){return a.id==='case'})[0];
  var CASENAME={ru:'Предлоги + падеж',de:'Präpositionen + Kasus'},SHORTN={ru:['Грамматика','Словообраз.','Предлоги'],de:['Grammatik','Wortbildung','Präpositionen']};
  var subbar=document.getElementById('subbar'),curTab=null;
  addEventListener('resize',function(){if(curTab&&!subbar.hidden){var l=SUBL[curTab],sh=SHORTN[l],nw=innerWidth<=460;if(sh){subbar.querySelector('[data-sub="drill"] span').textContent=nw?sh[0]:'Grammar drill';subbar.querySelector('.wfl').textContent=nw?sh[1]:WFNAME[l];subbar.querySelector('.csl').textContent=nw?sh[2]:CASENAME[l]}}});
  /* one-time split of progress saved by the former separate Word formation tab */
  try{var oldK='drillpack:wf:wf-drill-v1',old=localStorage.getItem(oldK);
    if(old){var o=JSON.parse(old)||{};['en','fr','ru','de'].forEach(function(l){var k='drillpack:wf-'+l+':wf-drill-v1';if(localStorage.getItem(k))return;
      var n={lang:l,cats:o.cats,traps:o.traps||0,mode:o.mode||'type',tab:'practice',miss:{},it:{},st:{},best:o.best||0,mf:'all'};
      Object.keys(o.miss||{}).forEach(function(m){if(m.indexOf(l+':')===0)n.miss[m]=o.miss[m]});
      Object.keys(o.it||{}).forEach(function(m){if(m.indexOf(l+':')===0)n.it[m]=o.it[m]});
      if(o.st&&o.st[l])n.st[l]=o.st[l];localStorage.setItem(k,JSON.stringify(n))});
      localStorage.removeItem(oldK)}}catch(e){}
  /* each drill is its own file (apps/…html), fetched the first time it is opened (offline: from the saved copy) */
  var PAGES={};
  function page(app){if(!PAGES[app.file])PAGES[app.file]=fetch(app.file).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()}).catch(function(e){delete PAGES[app.file];throw e});return PAGES[app.file]}
  function makeHTML(app,fid,pre){return page(app).then(function(html){return assemble(html,app,fid,pre)})}
  /* values the command palette reads from a drill (no eval needed) */
  var DPG='<script>window.__dpG=function(n){try{if(n==="PARTS")return typeof PARTS!=="undefined"?PARTS:null;if(n==="SECS")return typeof SECTIONS!=="undefined"&&typeof SECLABEL==="function"?SECTIONS.map(function(s,i){return SECLABEL(i+1)}):null}catch(e){}return null}<\/script>';
  function failPage(app){return '<!doctype html><meta charset="utf-8"><body style="font:16px/1.5 system-ui,sans-serif;padding:32px;color:#3b4a44"><h2 style="margin:0 0 8px">Could not open '+String(app.label).replace(/</g,'&lt;')+'</h2><p>This drill has not been saved on this device yet. Connect to the internet once and open it again.</p><button type="button" style="font:inherit;padding:8px 14px;border-radius:10px;border:1.5px solid #2f7a5f;background:#2f7a5f;color:#fff" onclick="parent.location.reload()">Try again</button></body>'}
  function assemble(html,app,fid,pre){
    var inject='<script>'+DP_MEDIA+'<\/script>'+(pre||'')+'<script>'+SHIM.split('__ID__').join(fid)+'<\/script>'+(typeof DP_CLR==='string'?'<script>'+DP_CLR.replace('__FID__',JSON.stringify(fid))+'<\/script>':'')+'<style>'+app.fonts.map(function(f){return FONTCSS[f]}).join('\n')+'<\/style>';
    var m=html.match(/<meta charset=[^>]*>/i)||html.match(/<head[^>]*>/i);
    if(m){var at=html.indexOf(m[0])+m[0].length;html=html.slice(0,at)+inject+html.slice(at)}else html=inject+html;
    if(THEMES[app.id])html+='<style data-drillpack-theme>'+THEMES[app.id]+'<\/style>';
    var key=fid.indexOf('wf-')===0?'wf':fid.indexOf('case-')===0?'case':app.id;
    html+='<script>'+HELPER.replace('__FID__',JSON.stringify(fid)).replace('__PIN__',JSON.stringify(PIN[key]||'')).replace('__SHORT__',JSON.stringify(SHORT[key]||null)).replace('__ALT__',JSON.stringify(ALTCFG[fid]||null))+'<\/script>';
    html+='<script>'+DP_EXTRA.replace('__FID__',JSON.stringify(fid))+'<\/script>';
    if(typeof DP_MOBILE==='string')html+='<script>'+DP_MOBILE+'<\/script>';
    if(typeof DP_UP==='string')html+='<script>'+DP_UP+'<\/script>';
    if(typeof DP_THEME==='string')html+='<script>'+DP_THEME+'<\/script>';
    if(typeof DP_V3==='string'&&!/^(by|cu)$/.test(fid))html+='<script>'+DP_V3+'<\/script>';
    if(typeof DP_POLISH==='string')html+='<script>'+DP_POLISH.replace('__FID__',JSON.stringify(fid))+'<\/script>';
    if(fid==='dekarten'||fid==='zhkarten')html+='<script>window.PHR_APP='+JSON.stringify(fid==='dekarten'?'dehoer':'zhl')+'<\/script><script src="phrases.js"><\/script>';
    if(NOTEJS[fid])html+='<script>'+NOTEJS[fid]+'<\/script>';
    if(/^(zhl|zhl2|zhmy|zhpod|zhfog|zhalien|dehoer|rul)$/.test(fid))html+='<script>window.PHR_APP='+JSON.stringify(fid)+'<\/script><script src="phrases.js"><\/script>';   /* phrases: save constructions from the listenings */
    html+=DPG;
    return html;
  }
  /* (added) the same page, built for a quiet background read by Today */
  window.__dpMake=function(fid,pre){var b=String(fid),k=b.split('-')[0];
    if(k==='wf'&&WF&&b.length>3)return makeHTML(WF,b,(pre||'')+'<script>window.WF_LANG='+JSON.stringify(b.slice(3))+'<\/script>');
    if(k==='case'&&CASEAPP&&b.length>5)return makeHTML(CASEAPP,b,(pre||'')+'<script>window.CASE_LANG='+JSON.stringify(b.slice(5))+'<\/script>');
    var app=APPS.filter(function(a){return a.id===b})[0];return app?makeHTML(app,b,pre):Promise.reject(new Error('no drill '+b))};
  function build(app,fid,pre){
    var f=document.createElement('iframe');
    f.title=app.title;f.setAttribute('allow','clipboard-write; microphone');f.dataset.id=fid;stage.appendChild(f);
    makeHTML(app,fid,pre).then(function(html){f.srcdoc=html},function(){f.srcdoc=failPage(app)});
    return f;
  }
  /* drills you have not used for a while are closed to free memory (progress is saved; it reopens where you were) */
  var used={},KEEP=4,IDLE=20*60*1000;
  function busy(f){try{var d=f.contentDocument;if([].some.call(d.querySelectorAll('audio,video'),function(m){return !m.paused}))return true;
    return [].some.call(d.querySelectorAll('iframe'),function(x){try{return [].some.call(x.contentDocument.querySelectorAll('audio,video'),function(m){return !m.paused})}catch(e){return false}})}catch(e){return false}}
  function tidy(cur){var now=Date.now(),ks=Object.keys(frames).filter(function(k){return k!==cur}).sort(function(a,b){return (used[a]||0)-(used[b]||0)});
    var extra=ks.length-KEEP;ks.forEach(function(k){if((extra>0||now-(used[k]||0)>IDLE)&&!busy(frames[k])){frames[k].remove();delete frames[k];extra--}})}
  setInterval(function(){if(curTab&&document.visibilityState==='visible'){var c=Object.keys(frames).filter(function(k){return !frames[k].hidden})[0];tidy(c)}},5*60*1000);
  addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='need'||!e.source)return;var lang=SUBL[m.lang]?m.lang:null;if(!lang)return;
    var src=e.source,p=null;if(m.kind==='wf'&&WF)p=makeHTML(WF,'wf-'+lang,'<script>window.WF_LANG='+JSON.stringify(lang)+'<\/script>');
    else if(m.kind==='case'&&CASEAPP&&CASEL[lang])p=makeHTML(CASEAPP,'case-'+lang,'<script>window.CASE_LANG='+JSON.stringify(lang)+'<\/script>');
    if(p)p.then(function(html){try{src.postMessage({dp:'html',kind:m.kind,html:html},location.origin)}catch(x){}},function(){})});
  /* a prepositions drill opened on its own sends its mistakes here: pass them on to the Russian drill (added) */
  addEventListener('message',function(e){var m=e.data;if(!m||m.dp!=='xmiss'||m.lang!=='ru')return;var f=frames.ru;if(f&&f.contentWindow&&e.source!==f.contentWindow)try{f.contentWindow.postMessage(m,'*')}catch(x){}});
  function getSub(id){return 'drill';var v='drill';try{v=localStorage.getItem('drillpack:shell:sub:'+id)||'drill'}catch(e){}if(v==='case'&&!(CASEL[id]&&CASEAPP))v='drill';if(v!=='wf'&&v!=='case')v='drill';return v}
  function setSub(id,v){try{localStorage.setItem('drillpack:shell:sub:'+id,v)}catch(e){}}
  function show(id,focus){
    curTab=id;
    VIS.forEach(function(a){var on=a.id===id,btn=document.getElementById('t-'+a.id);btn.setAttribute('aria-selected',on);btn.tabIndex=on?0:-1});
    var app=VIS.filter(function(a){return a.id===id})[0],lang=SUBL[id],mode=lang&&WF?getSub(id):'drill';
    subbar.hidden=true;
    if(lang&&WF){
      subbar.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.sub===mode))});
      var narrow=innerWidth<=460,sh=SHORTN[lang];
      subbar.querySelector('[data-sub="drill"] span').textContent=narrow&&sh?sh[0]:'Grammar drill';
      subbar.querySelector('.wfl').textContent=narrow&&sh?sh[1]:WFNAME[lang];
      var cb=subbar.querySelector('[data-sub="case"]');cb.hidden=!(CASEL[id]&&CASEAPP);subbar.querySelector('.csl').textContent=narrow&&sh?sh[2]:(CASENAME[lang]||'');
      document.getElementById('subhint').textContent=mode==='wf'?'Derive the right word for each gap':mode==='case'?'Decline the phrase after the preposition':app.title;
    }
    var fid=mode==='wf'?'wf-'+lang:mode==='case'?'case-'+lang:id;
    if(!frames[fid])frames[fid]=mode==='wf'?build(WF,fid,'<script>window.WF_LANG='+JSON.stringify(lang)+'<\/script>'):mode==='case'?build(CASEAPP,fid,'<script>window.CASE_LANG='+JSON.stringify(lang)+'<\/script>'):/^wf-/.test(id)&&WF?build(Object.assign({},WF,{title:app.title}),id,'<script>window.WF_LANG='+JSON.stringify(id.slice(3))+'<\/script>'):build(app,fid);
    Object.keys(frames).forEach(function(k){frames[k].hidden=k!==fid});used[fid]=Date.now();tidy(fid);
    document.title=mode==='wf'?'Word formation · '+app.label:mode==='case'?(CASENAME[lang]||'Prepositions')+' · '+app.label:app.title;
    try{localStorage.setItem(LAST,id)}catch(e){}
    if(focus){try{frames[fid].contentWindow.focus()}catch(e){}}
    try{window.dispatchEvent(new Event('drillpack:switch'))}catch(e){}
  }
  subbar.addEventListener('click',function(e){var b=e.target.closest('button[data-sub]');if(!b||!curTab)return;setSub(curTab,b.dataset.sub);show(curTab,true)});
  VIS.forEach(function(a,i){
    var b=document.createElement('button');
    b.className='t';b.id='t-'+a.id;b.setAttribute('role','tab');b.title=a.title;
    b.setAttribute('aria-label',a.title);
    b.innerHTML='<span class="ic" aria-hidden="true">'+ICONS[a.id]+'</span><span class="lb"></span>';b.lastChild.textContent=a.label;
    b.addEventListener('click',function(){show(a.id,true)});
    b.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
      var n=VIS[(i+d+VIS.length)%VIS.length];show(n.id,false);document.getElementById('t-'+n.id).focus();e.preventDefault();
    });
    tabs.appendChild(b);
  });
  /* marked words changed (another drill, window or device): open drills redraw their underlines and counts, nothing is reloaded */
  addEventListener('dp-marks',function(e){[].forEach.call(stage.querySelectorAll('iframe'),function(f){try{var w=f.contentWindow;w.dispatchEvent(new w.CustomEvent('dp-marks',{detail:e.detail}))}catch(x){}})});
  window.__dpRefresh=function(ids){ids.forEach(function(fid){var f=frames[fid],app=APPS.filter(function(a){return a.id===fid})[0];if(f&&app)window.__dpMake(fid).then(function(h){f.srcdoc=h},function(){})})};
  var start=VIS[0].id;try{var s=localStorage.getItem(LAST);if(s&&VIS.some(function(a){return a.id===s}))start=s}catch(e){}
  /* drills open only once saved progress has been loaded */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){
    show(start,false);
    var cur=document.getElementById('t-'+start);if(cur&&cur.scrollIntoView)cur.scrollIntoView({inline:'nearest',block:'nearest'});});
})();

;

/* Tab groups: 中文 = sentence building + listening + picture words; Deutsch = grammar + Satzbau.
   The original tabs stay (hidden) so every drill keeps its own frame, progress, shortcuts and links; the group tab opens the last-used one. */
(function(){
  var GROUPS=[
    {id:'g-zh',label:'中文',title:'中文 Chinese — 句型 sentence patterns · 口语 daily phrases · HSK 1–4 integrated trainer · 听力 listening · 听力 2 listening 2 · 句子 sentence drill · 声调 tones · 关联词 connectors · 助词 particles · 神秘的电话 audiobook · 外星人在上海 audiobook · 播客 podcasts · 生词卡 word cards · 看图 picture words · 介词 prepositions · 影评 film & book analysis · 同音字 homophones · 部首 radicals & characters · 写字 character writing · 量词 measure words · 写作 writing · 课文复述 retell the texts · 语料 real speech',members:[['zhpat','句型 · Sentence patterns','句型',0],['zhff','改错 · Find & fix','改错',0],['zhkou','口语 · Daily phrases','口语',0],['zhreal','语料 · Real speech','语料',0],['zhpart','助词 · Particles','助词',0],['zhconn','关联词 · Connectors','关联词',0],['zhprep','介词 · Prepositions','介词',0],['zhhom','同音字 · Homophones','同音字',1],['zhrad','部首 · Radicals & characters','部首',1],['zhzi','写字 · Character writing','写字',1],['zhmw','量词 · Measure words','量词',1],['hsk','HSK 1–4 · Integrated trainer','HSK 1–4',1],['zhv','看图 · Picture words','看图',1],['zhkarten','生词卡 · Word cards','生词卡',1],['zhl','听力 · Listening 1','听力',2],['zhl2','听力 2 · Listening 2','听力 2',2],['zhmy','神秘的电话 · Audiobook','电话',2],['zhpod','播客 · Podcasts','播客',2],['zhfog','雾中信 · Your story','雾中信',2],['zhalien','外星人在上海 · Audiobook','外星人',2],['zhtone','声调 · Tones by ear','声调',2],['zhsent','句子 · Sentences','句子',3],['zhret','课文复述 · Retell the texts','复述',3],['zhan','影评 · Film & book analysis','影评',3],['zhwr','写作 · Writing','写作',3]]},
{id:'g-ru',label:'Русский',title:'Русский Russian — Грамматика · Предлоги RU↔DE · Связки connectors · Аудирование listening · Окончания и предлоги endings & prepositions · Живая речь real speech · Словообразование word formation · Ложные друзья false friends with Bulgarian · Анализ фильма и книги · Письмо writing',members:[['ru','Грамматика · Grammar','Грамм.',0],['ruth','Теория · Théorie','Теория',0],['ruff','Найди ошибку · Find & fix','Ошибки',0],['motion','Движение · 趋向 · Bewegung','Движение',0],['rudeprep','Предлоги · RU↔DE','RU↔DE',0],['ruconn','Связки · Connectors','Связки',0],['rusatz','Фразы · Sentence builder','Фразы',0],['ruend','Окончания · Endings & prepositions','Оконч.',0],['rureal','Живая речь · Real speech','Живая',0],['rubild','Картинки · Picture words','Картинки',1],['rubg','Ложные друзья · False friends (BG)','БГ ≠ РУ',1],['wf-ru','Словообразование · Word formation','Словообр.',1],['rul','Аудирование · Listening','Аудир.',2],['ruan','Анализ · Film & book analysis','Анализ',3],['ruwr','Письмо · Writing','Письмо',3]]},
{id:'g-fr',label:'Français',title:'Français French — Grammaire · Connecteurs · Formation des mots · Écrire un mémoire · Analyse de film et de livre',members:[['fr','Grammaire · Grammar','Grammaire',0],['frconn','Connecteurs · Connectors','Connect.',0],['frnat','Naturel · Natural French','Naturel',0],['wf-fr','Formation des mots · Word formation','Form. mots',1],['frakad','Mémoire · Academic writing','Mémoire',3],['fran','Analyse · Film & book analysis','Analyse',3]]},
{id:'g-en',label:'English C2',title:'English C2 — Grammar · Connectors · Phrasal verbs · Collocations · Word formation',members:[['en','Grammar','Grammar',0],['enconn','Connectors','Connectors',0],['ennat','Natural English','Natural',0],['enpv','Phrasal verbs','Phr. verbs',1],['encol','Collocations','Colloc.',1],['wf-en','Word formation','Word form.',1]]},
{id:'g-by',label:'Беларуская',title:'Беларуская Belarusian — Граматыка · Словаўтварэнне word formation',members:[['by','Граматыка · Grammar','Грамат.',0],['wf-by','Словаўтварэнне · Word formation','Словаўтв.',1]]},
{id:'g-de',label:'Deutsch',title:'Deutsch German — Grammatik · Satzbau · unregelmäßige Verben · Verben mit Präpositionen · Hören · Sätze nachbauen · Konnektoren · Karten · Präpositionen DE↔RU · Endungen und Präpositionen · Echte Sprache · Redemittel · Wortbildung · Akademisch schreiben · Film- und Literaturanalyse · Schreiben',members:[['de','Grammatik · Grammar','Grammatik',0],['deff','Fehlerjagd · Find & fix','Fehlerjagd',0],['satz','Satzbau · Word order','Satzbau',0],['deirr','Verben · Irregular verbs','Verben',0],['derek','Verb + Präp. · DE↔RU','Präp.',0],['deconn','Konnektoren · Connectors','Konnekt.',0],['deend','Endungen · Endings & prepositions','Endung.',0],['dereal','Echt · Real speech','Echt',0],['dekarten','Karten · Word cards','Karten',1],['debild','Bilder · Picture words','Bilder',1],['deredem','Redemittel · Phrases','Redemittel',1],['wf-de','Wortbildung · Word formation','Wortbild.',1],['denat','Natürlich · Natural German','Natürlich',0],['dehoer','Hören · Listening','Hören',2],['desatz','Sätze · Sentences','Sätze',3],['deakad','Akademisch · Academic writing','Akad.',3],['dean','Analyse · Film & book analysis','Analyse',3],['dewr','Schreiben · Writing','Schreiben',3]]}];
  var tabs=document.getElementById('tabs'),sb=document.getElementById('subbar');if(!tabs||!sb)return;
  var st=document.createElement('style');st.textContent='.grpbar{justify-content:center}.grpbar .seg2 button{font-size:.84rem}@media (min-width:641px){.grpbar{justify-content:flex-start}}';document.head.appendChild(st);
  var bar=document.createElement('div');bar.className='subbar grpbar';bar.id='grpbar';bar.hidden=true;bar.innerHTML='<div class="seg2" role="group" aria-label="Section"></div>';
  sb.parentNode.insertBefore(bar,sb.nextSibling);
  var seg=bar.firstChild,live=[];
  function T(id){return document.getElementById('t-'+id)}
  /* the picture-vocabulary tab has no icon of its own in the shell */
  [['zhv','zhl','图'],['debild','de','B'],['rubild','ru','К'],['deirr','de','V'],['derek','de','P'],['dehoer','de','H'],['desatz','de','S'],['dekarten','de','K'],['zhkarten','zhl','卡'],['zhprep','zhl','介'],['zhpat','zhl','型'],['zhkou','zhl','口'],['zhmy','zhl','话'],['zhpod','zhl','播'],['zhfog','zhl','雾'],['zhalien','zhl','星'],['zhsent','zhl','句'],['zhtone','zhl','调'],['zhconn','zhl','连'],['zhpart','zhl','助'],['zhhom','zhl','音'],['zhrad','zhl','部'],['zhzi','zhl','字'],['zhmw','zhl','量'],['ruconn','ru','С'],['rusatz','ru','Ф'],['ruth','ru','Т'],['ruff','ru','✓'],['rubg','ru','≠'],['deff','de','✓'],['zhff','zhl','错'],['motion','ru','Д'],['rul','ru','А'],['ruend','ru','Ок'],['deconn','de','K'],['frconn','fr','C'],['denat','de','N'],['frnat','fr','N'],['ennat','en','N'],['enconn','en','C'],['deakad','de','A'],['frakad','fr','M'],['rudeprep','ru','DE'],['derupre','de','RU'],['ruan','ru','Ан'],['dean','de','An'],['fran','fr','An'],['zhan','zhl','评'],['ruwr','ru','Пс'],['dewr','de','Sc'],['zhwr','zhl','写'],['zhret','zhl','述'],['deend','de','En'],['zhreal','zhl','语'],['dereal','de','Ec'],['deredem','de','R'],['enpv','en','PV'],['encol','en','Co'],['rureal','ru','Жр'],['wf-ru','ru','Сл'],['wf-de','de','Wb'],['wf-fr','fr','Fm'],['wf-en','en','Wf'],['wf-by','by','Сл']].forEach(function(f){var a=T(f[0]),s=T(f[1]);if(!a||!s)return;var ic=a.querySelector('.ic');ic.innerHTML=s.querySelector('.ic').innerHTML;var bd=ic.querySelector('.bdg');if(!bd){bd=document.createElement('span');bd.className='bdg';ic.appendChild(bd)}bd.textContent=f[2]});
  GROUPS.forEach(function(g){
    var ms=g.members.filter(function(m){return T(m[0])});if(ms.length<2)return;
    var first=T(ms[0][0]),b=document.createElement('button');
    b.type='button';b.className='t';b.id='t-'+g.id;b.title=g.title;b.setAttribute('aria-label',g.title);b.setAttribute('aria-selected','false');
    var ic=first.querySelector('.ic').cloneNode(true),bd=ic.querySelector('.bdg');if(bd)bd.remove();
    var lb=document.createElement('span');lb.className='lb';lb.textContent=g.label;b.appendChild(ic);b.appendChild(lb);
    tabs.insertBefore(b,first);
    ms.forEach(function(m){var t=T(m[0]);t.classList.remove('t');t.classList.add('tm');t.hidden=true;t.tabIndex=-1});
    g.ms=ms;g.btn=b;live.push(g);
    b.addEventListener('click',function(){var last=null;try{last=localStorage.getItem('drillpack:shell:grp:'+g.id)}catch(e){}
      var m=ms.filter(function(x){return x[0]===last})[0]||ms[0];T(m[0]).click()});
  });
  window.__dpGroups=live;if(!live.length)return;
  function sync(){var on=null,mid=null;
    live.forEach(function(g){var sel=g.ms.filter(function(m){return T(m[0]).getAttribute('aria-selected')==='true'})[0];
      g.btn.setAttribute('aria-selected',String(!!sel));g.btn.tabIndex=sel?0:-1;if(sel){on=g;mid=sel[0]}});
    if(!on){bar.hidden=true;return}
    try{localStorage.setItem('drillpack:shell:grp:'+on.id,mid)}catch(e){}
    var narrow=innerWidth<=460;
    seg.innerHTML=on.ms.map(function(m){return '<button type="button" data-m="'+m[0]+'" aria-pressed="'+(m[0]===mid)+'"><span>'+(narrow?m[2]:m[1])+'</span></button>'}).join('');
    bar.hidden=false}
  seg.addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;var t=T(b.dataset.m);if(t&&t.getAttribute('aria-selected')!=='true')t.click()});
  addEventListener('drillpack:switch',sync);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(sync,150)});
  /* arrow keys move between the visible tabs only */
  tabs.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
    var vis=[].slice.call(tabs.querySelectorAll('.t')).filter(function(x){return !x.hidden}),i=vis.indexOf(document.activeElement);if(i<0)return;
    e.preventDefault();e.stopPropagation();var n=vis[(i+d+vis.length)%vis.length];n.click();n.focus()},true);
  sync();
})();

;

/* App shortcuts (manifest "shortcuts", long-press the app icon): index.html?open=<group or drill id> opens that language section */
(function(){var id=null;try{id=new URLSearchParams(location.search).get('open')}catch(e){}if(!id)return;
  /* after the saved progress has loaded and the last drill was restored, otherwise that one would win */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){var b=document.getElementById('t-'+id);if(b)b.click()});
  try{history.replaceState(history.state,'',location.pathname)}catch(e){}})();

;

/* Keyboard mode (hide bottom bars while typing on phones) */
(function(){
  var kbBase=innerHeight;addEventListener('orientationchange',function(){setTimeout(function(){kbBase=innerHeight},600)});
  addEventListener('resize',function(){if(!document.body.classList.contains('kb')&&innerHeight>kbBase)kbBase=innerHeight});
  addEventListener('message',function(e){if(!e.data||e.data.dp!=='kb')return;
    if(!e.data.on){document.body.classList.remove('kb');return}
    /* wait for the keyboard, then hide the bar only if the page really got shorter */
    setTimeout(function(){var shrunk=innerHeight<kbBase*0.8||(window.visualViewport&&visualViewport.height<kbBase*0.8&&innerHeight<kbBase*0.95);if(shrunk)document.body.classList.add('kb')},350)});
  /* the keyboard closed without the field losing focus (Android back): bring the bar back */
  function kbOff(){var h=window.visualViewport?visualViewport.height:innerHeight;if(document.body.classList.contains('kb')&&h>=kbBase*0.9)document.body.classList.remove('kb')}
  addEventListener('resize',kbOff);if(window.visualViewport)visualViewport.addEventListener('resize',function(){setTimeout(kbOff,120)});
  addEventListener('touchstart',function(){setTimeout(kbOff,300)},{passive:true});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){var f=document.querySelector('#stage iframe:not([hidden])');try{f&&f.contentWindow.postMessage({dp:'reveal'},'*')}catch(x){}});
})();
/* Backup & restore of all saved progress */
(function(){
  var back=document.getElementById('bkBack'),msg=document.getElementById('bkMsg'),PFX='drillpack:';
  function say(t,err){msg.textContent=t;msg.className='msg'+(err?' err':'')}
  function keys(){var a=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(PFX)===0)a.push(k)}}catch(e){}return a}
  function collect(){var d={};keys().forEach(function(k){if(/^drillpack:sync(base|old):/.test(k))return;try{d[k]=localStorage.getItem(k)}catch(e){}});
    return JSON.stringify({app:'language-drills',version:1,saved:new Date().toISOString(),count:Object.keys(d).length,data:d})}
  function info(){var mine=keys().filter(function(k){return !/^drillpack:sync(base|old):/.test(k)}),n=mine.length,size=0;mine.forEach(function(k){try{size+=(localStorage.getItem(k)||'').length}catch(e){}});
    document.getElementById('bkInfo').textContent=n?('Saved data on this device: '+n+' entries, about '+Math.max(1,Math.round(size/1024))+' KB.'):'Nothing has been saved on this device yet.'}
  function open(){say('');info();back.hidden=false;var sc=back.querySelector('.bk');if(sc)sc.scrollTop=0;try{document.getElementById('bkSave').focus({preventScroll:true})}catch(e){}}
  function close(){back.hidden=true;pending=null;loadB.textContent='Restore from backup file…';var c=document.getElementById('bkPaste');delete c.dataset.armed;c.textContent='Restore from pasted text'}
  document.getElementById('menu').addEventListener('click',open);
  document.getElementById('bkClose').addEventListener('click',close);
  back.addEventListener('click',function(e){if(e.target===back)close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden)close()});
  var fname=function(){return 'language-drills-backup-'+new Date().toISOString().slice(0,10)+'.json'};
  document.getElementById('bkSave').addEventListener('click',async function(){
    var data=collect();say('Preparing…');
    var dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(e){dl=null}
    if(dl){try{await dl.save({filename:fname(),data:data});say('Backup saved.')}catch(e){var c=e&&e.code;
        say(c==='declined'?'Saving was cancelled.':c==='rate_limited'?'Please wait a moment and try again.':'Saving a file is not possible here — use Copy & paste below.',c!=='declined')}
      return}
    try{var url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=fname();document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(url);a.remove()},2000);say('Backup file downloaded ('+fname()+').')}
    catch(e){say('Saving a file is not possible here — use Copy & paste below.',true)}
  });
  function restore(text){var o;try{o=JSON.parse(text)}catch(e){say('That is not a valid backup.',true);return}
    if(!o||o.app!=='language-drills'||typeof o.data!=='object'){say('That is not a Language Drills backup.',true);return}
    var ks=Object.keys(o.data).filter(function(k){return k.indexOf(PFX)===0&&typeof o.data[k]==='string'});
    if(!ks.length){say('The backup is empty.',true);return}
    say('Restoring '+ks.length+' entries…');
    var st=document.getElementById('stage');st.innerHTML='';
    setTimeout(function(){try{
      /* marked words: written over the present list, so that words missing from the backup count as removed (and stay removed after a sync) */
      var MK=window.__dpStore&&window.__dpStore.marks,isLog=function(k){return !!MK&&MK.is(k)&&MK.list(k)!==k};ks=ks.filter(function(k){return !isLog(k)});
      keys().forEach(function(k){if(isLog(k)||(MK&&MK.is(k)&&ks.indexOf(k)>=0))return;localStorage.removeItem(k)});ks.forEach(function(k){localStorage.setItem(k,o.data[k])})}
      catch(e){say('Could not write the backup on this device (storage blocked or full).',true);return}
      say('Restored. Reloading…');setTimeout(function(){location.reload()},500)},150)}
  var file=document.getElementById('bkFile'),loadB=document.getElementById('bkLoad'),pending=null;
  loadB.addEventListener('click',function(){if(pending){var t=pending;pending=null;loadB.textContent='Restore from backup file…';restore(t);return}file.value='';file.click()});
  file.addEventListener('change',function(){var f=file.files&&file.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){var t=String(r.result),o=null;try{o=JSON.parse(t)}catch(e){}
      if(!o||o.app!=='language-drills'||typeof o.data!=='object'){say('That file is not a Language Drills backup.',true);return}
      pending=t;loadB.textContent='Confirm: replace current progress with this backup';
      say('Backup from '+String(o.saved||'').slice(0,10)+' with '+(o.count||Object.keys(o.data).length)+' entries is ready. Press the button again to restore.')};
    r.onerror=function(){say('Could not read that file.',true)};r.readAsText(f)});
  document.getElementById('bkCopy').addEventListener('click',async function(){var t=collect(),ta=document.getElementById('bkText');ta.value=t;
    try{await navigator.clipboard.writeText(t);say('Backup text copied — paste it into a note or message to keep it.')}
    catch(e){ta.focus();ta.select();say('Select the text above and copy it.')}});
  document.getElementById('bkPaste').addEventListener('click',function(){var b=this,t=document.getElementById('bkText').value.trim();
    if(!t){say('Paste a backup into the box first.',true);return}
    if(!b.dataset.armed){b.dataset.armed='1';b.textContent='This replaces current progress — press again';return}
    restore(t)});
})();

;

/* Sync between devices (only when you press Sync now), plus full screen. */
(function(){
  var PFX='drillpack:',DEV='dpsync:dev',NULLH='~';
  var st=document.getElementById('syState'),dot=document.getElementById('syDot'),fsB=document.getElementById('fsBtn'),syNow=document.getElementById('syNow');
  function lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function hash(s){if(s==null)return NULLH;var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+s.length}
  var DAYS=PFX+'shell:days';
  var SHSYNC={};['libpins','libplists','pins','mlog','mlog-ev','mlog-set','libdone','theme','night','eink','use','tab','sesmin','liblang','psnap'].forEach(function(n){SHSYNC[PFX+'shell:'+n]=1});
  function shSync(k){return !!SHSYNC[k]||k.indexOf(PFX+'shell:grp:')===0}
  /* keys that two devices both change: combined entry by entry instead of the newest copy winning */
  function jp(v,d){try{var o=JSON.parse(v);return o==null?d:o}catch(e){return d}}
  function mlTouch(x){if(!x)return 0;if(x.del)return x.del;var h=x.h&&x.h.length?x.h[x.h.length-1][0]:0;return Math.max(+x.t||0,+x.gone||0,+x.u||0,+h||0)}
  var MERGERS={};
  MERGERS[DAYS]=function(a,b){var u={};days(a).concat(days(b)).forEach(function(d){if(typeof d==='string')u[d]=1});return JSON.stringify(Object.keys(u).sort().slice(-400))};
  MERGERS[PFX+'shell:mlog']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};if(typeof A!=='object'||Array.isArray(A))A={};if(typeof B!=='object'||Array.isArray(B))B={};
    Object.keys(A).concat(Object.keys(B)).forEach(function(k){if(o[k])return;var x=A[k],y=B[k];o[k]=!x?y:!y?x:(mlTouch(y)>mlTouch(x)?y:x)});
    var ks=Object.keys(o).sort();var out={};ks.forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};
  MERGERS[PFX+'shell:mlog-ev']=function(a,b){var A=jp(a,[]),B=jp(b,[]),seen={},out=[];[].concat(Array.isArray(A)?A:[],Array.isArray(B)?B:[]).forEach(function(e){if(!Array.isArray(e))return;var k=e[0]+'|'+e[1];if(seen[k]){if(e[3]===2)seen[k][3]=2;return}seen[k]=e.slice();out.push(seen[k])});
    out.sort(function(x,y){return x[0]-y[0]});if(out.length>6000)out=out.slice(-6000);return JSON.stringify(out)};
  MERGERS[PFX+'shell:use']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};[A,B].forEach(function(S){if(S&&typeof S==='object')Object.keys(S).forEach(function(k){var x=S[k]||{},r=o[k]||(o[k]={n:0,t:0});r.n=Math.max(r.n,+x.n||0);r.t=Math.max(r.t,+x.t||0)})});var out={};Object.keys(o).sort().forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};
  MERGERS[PFX+'shell:libdone']=function(a,b){var A=jp(a,{}),B=jp(b,{}),o={};[A,B].forEach(function(S){if(S&&typeof S==='object')Object.keys(S).forEach(function(k){o[k]=Math.max(+o[k]||0,+S[k]||0)})});var out={};Object.keys(o).sort().forEach(function(k){out[k]=o[k]});return JSON.stringify(out)};

  /* marked words and saved phrases: combined word by word (store.js), so no device can wipe another one's marks */
  var MK=window.__dpStore&&window.__dpStore.marks||null;
  /* daily count of known cards (Progress page): every day from both devices, the fuller count of a day wins */
  MERGERS[PFX+'shell:psnap']=function(a,b){var A=jp(a,null),B=jp(b,null);if(!A)return b;if(!B)return a;var ch=false,sum=function(o){var n=0;for(var k in o||{})n+=(o[k]||[]).reduce(function(s,x){return s+x},0);return n};
    Object.keys(A).forEach(function(d){if(sum(A[d])>sum(B[d])){B[d]=A[d];ch=true}});return ch?JSON.stringify(B):b};
  function skip(k){return (k.indexOf(PFX+'shell:')===0&&k!==DAYS&&!shSync(k))||k.indexOf(':__dp_')>0||/:dp-note-open$/.test(k)||k.indexOf(PFX+'syncbase:')===0||k.indexOf(PFX+'syncold:')===0}
  function localKeys(){var a=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(PFX)===0&&!skip(k))a.push(k)}}catch(e){}return a}
  function enc(k){var b=new TextEncoder().encode(k),s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  var dev=lsg(DEV);if(!dev){dev=Math.random().toString(36).slice(2,10);lss(DEV,dev)}
  /* ---------- GitHub gist storage (for copies hosted outside Claude) ---------- */
  var GHK='dpsync:gh',GHFILE='language-drills-sync.json';
  function ghGet(){var S=window.__dpStore;return S&&S.getSecret?S.getSecret(GHK):lsg(GHK)}
  function ghSet(v){var S=window.__dpStore;if(S&&S.setSecret)return S.setSecret(GHK,v);if(v==null){try{localStorage.removeItem(GHK)}catch(e){}}else lss(GHK,v);return Promise.resolve(true)}
  function ghCfg(){try{var c=JSON.parse(ghGet()||'null');return c&&c.token&&c.id?c:null}catch(e){return null}}
  function ghE(c){var e=new Error(c);e.code=c;return e}
  /* GitHub asked us to slow down: wait as long as it says (or a minute), on every device separately */
  var ghHold=0;function ghSlow(r){var ra=+r.headers.get('retry-after')||0,rs=+r.headers.get('x-ratelimit-reset')||0,w=ra?ra*1000:(r.headers.get('x-ratelimit-remaining')==='0'&&rs?rs*1000-Date.now():60000);ghHold=Date.now()+Math.min(Math.max(w,15000),3600000);var e=ghE('unavailable');e.slow=1;return e}
  async function ghFetch(token,path,opt){opt=opt||{};var h={'Accept':'application/vnd.github+json','Authorization':'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'};
    if(opt.body)h['Content-Type']='application/json';var r;
    try{r=await fetch('https://api.github.com'+path,{method:opt.method||'GET',headers:h,body:opt.body,cache:'no-store'})}catch(e){throw ghE('unavailable')}
    if(r.status===401)throw ghE('not_granted');
    if(r.status===403||r.status===429){if(r.headers.get('x-ratelimit-remaining')==='0'||r.status===429||r.headers.get('retry-after'))throw ghSlow(r);
      var bt='';try{bt=await r.clone().text()}catch(e){}if(/rate limit|abuse|try again/i.test(bt))throw ghSlow(r);throw ghE('not_granted')}
    if(r.status===404)throw ghE('not_found');
    if(r.status===422)throw ghE('invalid_argument');
    if(!r.ok)throw ghE('unavailable');return r}
  /* is the token really refused? (a single 401/403/404 can be a hiccup) */
  async function ghReallyRefused(cfg){try{await ghFetch(cfg.token,'/user');}catch(e){return e&&e.code==='not_granted'?'not_granted':null}
    try{await ghFetch(cfg.token,'/gists/'+cfg.id);return null}catch(e){return e&&(e.code==='not_found'||e.code==='not_granted')?e.code:null}}
  async function ghConnect(token){
    var me=await (await ghFetch(token,'/user')).json(),id=null;
    for(var page=1;page<=5&&!id;page++){var list=await (await ghFetch(token,'/gists?per_page=100&page='+page)).json();
      list.forEach(function(g){if(!id&&g.files&&g.files[GHFILE])id=g.id});if(list.length<100)break}
    if(!id){var files={};files[GHFILE]={content:JSON.stringify({v:1,docs:{}})};
      var g=await (await ghFetch(token,'/gists',{method:'POST',body:JSON.stringify({description:'Language Drills progress (sync file, do not edit)',public:false,files:files})})).json();id=g.id}
    await ghSet(JSON.stringify({token:token,id:id,login:me.login||''}));return me.login||''}
  /* ---------- full screen ---------- */
  var de=document.documentElement,canFs=!!(de.requestFullscreen||de.webkitRequestFullscreen);
  function inFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
  function fsLabel(){if(fsB)fsB.textContent=inFs()?'Exit full screen':'⛶ Full screen'}
  if(fsB){if(!canFs)fsB.hidden=true;
    fsB.addEventListener('click',function(){var m=document.getElementById('bkMsg');
      try{var p=inFs()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(de.requestFullscreen||de.webkitRequestFullscreen).call(de);
        if(p&&p.then)p.then(function(){var b=document.getElementById('bkBack');if(b&&inFs())b.hidden=true},function(){if(m){m.className='msg err';m.textContent='Full screen is blocked here. On a PC press F11, or install the page as an app (see the tips below).'}})}
      catch(e){if(m){m.className='msg err';m.textContent='Full screen is blocked here. On a PC press F11.'}}});
    document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);fsLabel()}
  /* ---------- toast ---------- */
  var toast=null;function say(t,btn,fn){if(!toast){toast=document.createElement('div');toast.className='sy-toast';document.body.appendChild(toast)}
    toast.innerHTML='';var s=document.createElement('span');s.textContent=t;toast.appendChild(s);
    if(btn){var b=document.createElement('button');b.type='button';b.textContent=btn;b.onclick=function(){toast.hidden=true;fn()};toast.appendChild(b)}
    var x=document.createElement('button');x.type='button';x.className='x';x.setAttribute('aria-label','Close');x.textContent='×';x.onclick=function(){toast.hidden=true};toast.appendChild(x);
    toast.hidden=false;clearTimeout(toast._t);if(!btn)toast._t=setTimeout(function(){toast.hidden=true},4000)}
  /* ---------- refresh the drills whose data changed ---------- */
  function fidOf(k){var f=k.slice(PFX.length).split(':')[0];return f.replace(/^case-/,'')}
  function refresh(fids){if(!fids.length)return;
    try{var sk=PFX+'shell:sum:',ks=window.__dpStore?window.__dpStore.keys(sk):[];
      ks.forEach(function(k){var id=k.slice(sk.length).replace(/^case-/,'');if(fids.indexOf(id)>=0){var o=JSON.parse(localStorage.getItem(k)||'{}')||{};o.u=0;localStorage.setItem(k,JSON.stringify(o))}})}catch(e){}
    if(window.__dpRefresh)window.__dpRefresh(fids);
    if(window.__dpRescan)setTimeout(function(){try{window.__dpRescan(fids)}catch(e){}},0)}

  /* ====================== Sync: only when you press "Sync now" (24 Dec 2026) ======================
     Nothing is sent or fetched by itself: not when the app opens, not while you practise, not when you leave.
     Pressing Sync now reads the synced copy, combines it with this device entry by entry (merge.js; marked words and saved
     phrases word by word, store.js), writes the result to both sides, and says what it did.
     - "drillpack:syncbase:<key>" keeps what both sides had after the last sync here, so the next one knows which side changed what
       (for the lists with their own merger only a fingerprint).
     - "drillpack:syncold:<time>" keeps this device's copy of everything a sync (or a restore) changed, for 14 days: Settings → Sync → Earlier copies.
     Neither is synced or put into backup files. */
  var BASE=PFX+'syncbase:',OLD=PFX+'syncold:',LAST='dpsync:last',KEEP=14*864e5;
  function days(v){try{var a=JSON.parse(v||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function baseKey(k){return BASE+k.slice(PFX.length)}
  function light(k){return !!MERGERS[k]||(MK&&MK.is(k))}                 /* combined without a base: a fingerprint is enough */
  function baseGet(k){return lsg(baseKey(k))}
  function baseSet(k,v){try{if(v==null)localStorage.removeItem(baseKey(k));else localStorage.setItem(baseKey(k),light(k)?'#'+hash(v):v)}catch(e){}}
  function unchanged(k,v){var b=baseGet(k);if(b==null)return v==null;return light(k)?b==='#'+hash(v):b===v}
  function pending(){var f={};localKeys().forEach(function(k){if(!unchanged(k,lsg(k)))f[fidOf(k)]=1});return Object.keys(f)}
  var NOISE={shell:1,mins:1,lmins:1,where:1,marklog:1};
  function nameOf(f){if(f==='phrases')return 'Saved phrases';if(f==='prep-rude')return 'Предлоги · RU↔DE';return window.__dpNameOf?window.__dpNameOf(f):f}
  function names(fs){fs=fs.filter(function(f){return !NOISE[f]}).map(nameOf).filter(function(x,i,a){return a.indexOf(x)===i});return fs}
  function listTxt(a,max){return a.slice(0,max).join(', ')+(a.length>max?' and '+(a.length-max)+' more':'')}
  function clock(t){var d=new Date(t),td=new Date();return (d.toDateString()===td.toDateString()?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', ')+d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}

  var backend=null,busy=false,SRC='GitHub';
  function setState(s,txt){if(dot)dot.dataset.s=s;var d2=document.getElementById('syDot2');if(d2)d2.dataset.s=s;if(st)st.textContent=txt;
    var m=document.getElementById('menu');if(m)m.title='Settings — '+txt}
  function lastInfo(){try{return JSON.parse(lsg(LAST)||'null')}catch(e){return null}}
  /* the line under the button: what the last sync did */
  function paintLast(){var el=document.getElementById('syLast'),L=lastInfo();if(!el)return;if(!L){el.hidden=true;return}
    var b=[];if(L.got.length)b.push('From your other devices: '+listTxt(L.got.map(function(x){return x[0]+(x[1]>1?' ('+x[1]+' entries)':'')}),4)+'.');
    if(L.sent.length)b.push('Sent from this device: '+listTxt(L.sent,4)+'.');
    if(!b.length)b.push(L.other?'Only settings and practice time differed.':'Both sides were already the same.');
    el.textContent='Last sync '+clock(L.t)+'. '+b.join(' ');el.hidden=false}
  function paintState(){if(busy)return;paintLast();
    if(!backend){setState('off',window.claude&&window.claude.use?'Sync is unavailable here. Progress is saved on this device.':'Saved on this device only. Connect GitHub below to sync between devices.');return}
    var p=names(pending()),L=lastInfo();
    if(!L)setState('busy','Connected to '+SRC+'. Nothing is sent by itself: press Sync now.');
    else if(p.length)setState('busy',p.length+(p.length===1?' drill has':' drills have')+' progress that is not synced yet: '+listTxt(p,3)+'.');
    else setState('ok','Everything on this device is synced.')}

  /* ---------- the two places a synced copy can live ---------- */
  function ghBackend(cfg){
    async function load(){var j=await (await ghFetch(cfg.token,'/gists/'+cfg.id)).json(),f=j.files&&j.files[GHFILE];if(!f)return {v:1,docs:{}};
      var txt=f.content;if(f.truncated||txt==null){try{txt=await (await fetch(f.raw_url,{cache:'no-store'})).text()}catch(e){throw ghE('unavailable')}}
      try{var o=JSON.parse(txt||'{}');if(!o.docs)o.docs={};return o}catch(e){return {v:1,docs:{}}}}
    return {
      read:async function(){var o=await load(),out={};Object.keys(o.docs).forEach(function(id){var d=o.docs[id];if(d&&typeof d.k==='string'&&!d.of&&d.v!=null)out[d.k]=String(d.v)});return out},
      /* written onto the newest copy, so that what another device sent a moment ago for other drills stays */
      write:async function(ch){var o=await load(),now=Date.now();Object.keys(ch).forEach(function(k){var id=enc(k);o.docs[id]={k:k,v:ch[k],t:now,d:dev};
          Object.keys(o.docs).forEach(function(x){if(o.docs[x]&&o.docs[x].of===id)delete o.docs[x]})});
        o.v=1;o.saved=new Date().toISOString();var files={};files[GHFILE]={content:JSON.stringify(o)};
        await ghFetch(cfg.token,'/gists/'+cfg.id,{method:'PATCH',body:JSON.stringify({files:files})})}}}
  /* a page opened inside Claude keeps the copy in the viewer's Claude account (long values in parts of 50,000 characters) */
  function claudeBackend(col){
    return {
      read:async function(){var snap=await col.get(),main={},parts={},out={};
        snap.docs.forEach(function(d){var o=d.data();if(!o)return;if(o.of)(parts[o.of]=parts[o.of]||{})[o.p]=o;else if(typeof o.k==='string')main[d.id]=o});
        Object.keys(main).forEach(function(id){var o=main[id],v=o.v;
          if(o.n){var ps=parts[id]||{},s='';for(var i=0;i<o.n;i++){var p=ps[i];if(!p||p.t!==o.t){s=null;break}s+=p.s}if(s===null)return;v=s}
          if(v!=null)out[o.k]=String(v)});return out},
      write:async function(ch){var ks=Object.keys(ch),t=Date.now();for(var j=0;j<ks.length;j++){var k=ks[j],v=ch[k],id=enc(k);
          if(v!=null&&new TextEncoder().encode(v).length>180000){var n=Math.ceil(v.length/50000);
            for(var i=0;i<n;i++)await col.doc(id+'~p'+i).set({of:id,p:i,t:t,s:v.slice(i*50000,(i+1)*50000)});
            await col.doc(id).set({k:k,t:t,d:dev,n:n})}
          else await col.doc(id).set({k:k,v:v,t:t,d:dev})}}}}

  /* ---------- working out what goes where ---------- */
  function plan(R,mode){var loc={},rem={},base={},got={},sent={},other=false,seen={};
    function note(k,L,Rv,M,n){var f=fidOf(k);if(M!==L){loc[k]=M;if(NOISE[f])other=true;else got[f]=(got[f]||0)+Math.max(1,n||0)}
      if(M!==Rv){rem[k]=M;if(NOISE[f])other=true;else sent[f]=1}base[k]=M}
    var ks=localKeys();Object.keys(R).forEach(function(k){if(k.indexOf(PFX)===0&&!skip(k))ks.push(k)});
    try{window.__dpStore.keys(BASE).forEach(function(b){ks.push(PFX+b.slice(BASE.length))})}catch(e){}
    ks.forEach(function(k){if(seen[k])return;seen[k]=1;var L=lsg(k),Rv=has(R,k)?R[k]:null;
      if(MK&&MK.is(k)){var lk=MK.list(k);if(lk!==k){seen[lk]||ks.push(lk);return}          /* a list's log goes with its list */
        var g=MK.log(k);seen[g]=1;var Ll=lsg(g),Rl=has(R,g)?R[g]:null,r=MK.merge(k,L,Ll,Rv,Rl);
        if(r.v!==L||r.log!==Ll)(loc.__marks=loc.__marks||[]).push([k,r,L,Ll]);
        if(r.v!==L)got[fidOf(k)]=(got[fidOf(k)]||0)+1;
        if(r.v!=null&&r.v!==Rv){rem[k]=r.v;sent[fidOf(k)]=1}if(r.log!=null&&r.log!==Rl)rem[g]=r.log;
        base[k]=r.v;base[g]=r.log;return}
      if(L===Rv){base[k]=L;return}
      if(L==null){note(k,L,Rv,baseGet(k)!=null&&unchanged(k,Rv)?null:Rv,1);return}                 /* removed here and untouched there: removed for good; otherwise it comes from the other side */
      var hb=baseGet(k)!=null,M,n=0;
      if(MERGERS[k]){M=Rv==null?L:MERGERS[k](L,Rv)}
      else if(Rv==null)M=L;                                 /* gone from the synced copy: this device's copy is sent again, nothing is deleted here */
      else if(hb&&unchanged(k,L)){M=Rv;n=window.__dpMerge3.diff(L,Rv)}                       /* only the other side changed it */
      else if(hb&&baseGet(k)===Rv)M=L;                                                        /* only this device changed it */
      else if(mode==='send')M=L;else if(mode==='get')M=Rv;
      else{var m=window.__dpMerge3(hb?baseGet(k):null,L,Rv);M=m.v;n=m.got}
      note(k,L,Rv,M,n)});
    return {loc:loc,rem:rem,base:base,got:got,sent:sent,other:other}}
  function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

  /* ---------- earlier copies ---------- */
  function oldKeys(){try{return window.__dpStore.keys(OLD).sort()}catch(e){return []}}
  function oldPurge(){var now=Date.now();oldKeys().forEach(function(k){if(now-(+k.slice(OLD.length)||0)>KEEP)try{localStorage.removeItem(k)}catch(e){}})}
  function oldKeep(vals,why){var ks=Object.keys(vals);if(!ks.length)return;var t=Date.now();while(lsg(OLD+t)!=null)t++;
    try{localStorage.setItem(OLD+t,JSON.stringify({t:t,why:why,k:vals}))}catch(e){}}
  function oldList(){var out=[];oldKeys().reverse().forEach(function(sk){var o=jp(lsg(sk),null);if(!o||!o.k)return;var by={};
      Object.keys(o.k).forEach(function(k){var f=fidOf(k);(by[f]=by[f]||[]).push(k)});
      Object.keys(by).forEach(function(f){if(!NOISE[f])out.push({sk:sk,t:o.t,why:o.why,f:f,keys:by[f]})})});return out}
  function oldRestore(sk,f){var o=jp(lsg(sk),null);if(!o)return false;var now={},n=0;
    Object.keys(o.k).forEach(function(k){if(fidOf(k)!==f)return;now[k]=lsg(k);n++});
    oldKeep(now,'restore');
    Object.keys(o.k).forEach(function(k){if(fidOf(k)!==f)return;try{if(o.k[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,o.k[k])}catch(e){}});
    refresh([f]);return n>0}
  function paintOld(){var box=document.getElementById('syOld'),ul=document.getElementById('syOldList');if(!box||!ul)return;var L=oldList();box.hidden=!L.length;
    ul.innerHTML='';L.slice(0,40).forEach(function(x){var li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');
      s.textContent=nameOf(x.f)+' — as it was here before the '+(x.why==='restore'?'restore':'sync')+' of '+clock(x.t);b.type='button';b.className='b g';b.textContent='Restore';
      b.onclick=function(){if(b.dataset.armed){if(oldRestore(x.sk,x.f)){say(nameOf(x.f)+' is back as it was. Press Sync now to send it to your other devices.');paintOld();paintState()}return}
        b.dataset.armed='1';b.textContent='Tap again to restore';setTimeout(function(){delete b.dataset.armed;b.textContent='Restore'},4000)};
      li.appendChild(s);li.appendChild(b);ul.appendChild(li)})}

  /* ---------- Sync now ---------- */
  function errText(e){var c=e&&e.code;
    if(e&&e.slow)return 'GitHub asked to slow down. Try again in '+Math.max(1,Math.round((ghHold-Date.now())/60000))+' min. Nothing was changed.';
    if(c==='not_found')return 'The sync gist was deleted. Disconnect and connect again below.';
    if(c==='not_granted'||c==='revoked')return 'GitHub refused the token (expired or missing “gist”). Disconnect and connect again below.';
    if(c==='quota_exceeded')return 'The account storage for this page is full. Nothing was changed.';
    if(c==='invalid_argument')return 'The synced copy would not take the data. Nothing was changed on this device.';
    return 'Could not reach '+SRC+'. Check the internet connection and press Sync now again. Nothing was changed.'}
  async function syncNow(mode){if(busy)return;
    if(!backend){await connect();if(!backend){var hw=document.querySelector('#ghOff details');if(hw)hw.open=true;return}}
    busy=true;setState('busy','Syncing…');var bs=[syNow,document.getElementById('sySend'),document.getElementById('syGet')];bs.forEach(function(b){if(b)b.disabled=true});
    try{
      if(window.__dpStore&&window.__dpStore.flush)await window.__dpStore.flush();
      var R=await backend.read(),P=plan(R,mode||'both'),marks=P.loc.__marks||[];delete P.loc.__marks;
      if(Object.keys(P.rem).length)await backend.write(P.rem);
      var old={},fids={};
      marks.forEach(function(m){old[m[0]]=m[2];MK.save(m[0],m[1]);fids[fidOf(m[0])]=1});
      Object.keys(P.loc).forEach(function(k){old[k]=lsg(k);fids[fidOf(k)]=1;if(P.loc[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,P.loc[k])});
      Object.keys(old).forEach(function(k){if(old[k]==null)delete old[k]});oldKeep(old,'sync');oldPurge();
      Object.keys(P.base).forEach(function(k){baseSet(k,P.base[k])});
      var nm=function(f){return nameOf(f)},got=Object.keys(P.got).map(function(f){return [nm(f),P.got[f]]}),sent=Object.keys(P.sent).map(nm);
      lss(LAST,JSON.stringify({t:Date.now(),got:got,sent:sent,other:P.other}));
      busy=false;var ch=Object.keys(fids);if(ch.indexOf('shell')>=0&&window.__dpShellSynced)setTimeout(function(){try{window.__dpShellSynced()}catch(e){}},0);
      refresh(ch.filter(function(f){return f!=='shell'}));paintState();paintOld();
      say(got.length?'Synced. New from your other devices: '+listTxt(got.map(function(x){return x[0]}),3)+'.':sent.length?'Synced. This device’s progress was sent.':'Synced. Nothing was different.')}
    catch(e){busy=false;var c=e&&e.code,cf=ghCfg();
      if((c==='not_granted'||c==='not_found')&&cf&&!(await ghReallyRefused(cf)))setState('err','GitHub was busy. Press Sync now again in a moment. Nothing was changed.');
      else setState('err',errText(e));paintLast()}
    bs.forEach(function(b){if(b)b.disabled=false})}

  /* ---------- finding the synced copy (no data is read or sent here) ---------- */
  async function connect(){backend=null;ghUI();
    if(!(window.claude&&window.claude.use)){var cfg=ghCfg();
      if(!cfg&&window.__dpStore&&window.__dpStore.getSecretAsync){try{var sv=await window.__dpStore.getSecretAsync(GHK);cfg=sv?JSON.parse(sv):null;if(!(cfg&&cfg.token&&cfg.id))cfg=null}catch(e){cfg=null}}
      if(cfg){SRC='your GitHub'+(cfg.login?' ('+cfg.login+')':'');backend=ghBackend(cfg)}ghUI()}
    else{try{var db=await window.claude.use('db'),user=await window.claude.use('user'),uid=user?await user.id():null;if(db&&uid){SRC='your Claude account';backend=claudeBackend(db.collection('data/users/'+uid))}}catch(e){}}
    paintState();paintOld()}
  /* ---------- GitHub connect / disconnect ---------- */
  function ghUI(){var box=document.getElementById('ghBox');if(!box)return;
    if(window.claude&&window.claude.use){box.hidden=true;return}
    box.hidden=false;var cfg=ghCfg();document.getElementById('ghOff').hidden=!!cfg;document.getElementById('ghOn').hidden=!cfg;
    if(cfg)document.getElementById('ghWho').textContent='Connected to GitHub'+(cfg.login?' as '+cfg.login:'')+'. Your progress is kept in a private gist. Every device connected with the same token shares it when you press Sync now on it.'}
  function ghMsg(x,err){var m=document.getElementById('ghMsg');if(m){m.textContent=x;m.className='msg'+(err?' err':'')}}
  async function ghJoin(t){t=(t||'').trim();if(!t){ghMsg('Paste your token first.',1);return false}
    ghMsg('Connecting…');
    try{var who=await ghConnect(t);await connect();ghMsg('Connected'+(who?' as '+who:'')+'. Press Sync now to combine this device with the others.');return true}
    catch(e){var c=e&&e.code;ghMsg(c==='not_granted'?'GitHub did not accept this token. Check that you copied all of it and that “gist” was ticked.':c==='unavailable'?'Could not reach GitHub. Check your connection and try again.':'Something went wrong ('+(c||e.message)+'). Try again.',1);return false}}
  var ghGo=document.getElementById('ghGo'),ghOut=document.getElementById('ghOut');
  if(ghGo)ghGo.addEventListener('click',async function(){var inp=document.getElementById('ghTok');ghGo.disabled=true;if(await ghJoin(inp.value))inp.value='';ghGo.disabled=false});
  if(ghOut)ghOut.addEventListener('click',function(){ghSet(null).then(function(){location.reload()})});
  if(syNow)syNow.addEventListener('click',function(){syncNow('both')});
  [['sySend','send'],['syGet','get']].forEach(function(p){var b=document.getElementById(p[0]);if(!b)return;var txt=b.textContent;
    b.addEventListener('click',function(){if(b.dataset.armed){delete b.dataset.armed;b.textContent=txt;syncNow(p[1]);return}
      b.dataset.armed='1';b.textContent='Tap again to confirm';setTimeout(function(){if(b.dataset.armed){delete b.dataset.armed;b.textContent=txt}},4000)})});
  /* for the QR code (sync-qr.js): the token of this device, and connecting with a scanned one */
  window.__dpSync={token:function(){var c=ghCfg();return c?c.token:null},join:ghJoin,now:syncNow,pending:pending};
  var mb=document.getElementById('menu');if(mb)mb.addEventListener('click',function(){paintState();paintOld()});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')paintState()});
  setInterval(function(){if(document.visibilityState==='visible')paintState()},20000);
  try{window.localStorage.removeItem('dpsync:meta')}catch(e){}   /* bookkeeping of the automatic sync (before 24 Dec 2026) */
  (window.__dpStore?window.__dpStore.ready:Promise.resolve()).then(function(){oldPurge();return connect()});
})();


;

/* Phone language picker: mirrors the tab buttons; tapping an option clicks the real tab. */
(function(){
  var lp=document.getElementById('lp'),back=document.getElementById('lpkBack'),grid=document.getElementById('lpkGrid'),tabs=document.getElementById('tabs');
  if(!lp||!tabs)return;
  function cur(){return tabs.querySelector('.t[aria-pressed="true"]')||tabs.querySelector('.t[aria-selected="true"]:not(.t-today)')||tabs.querySelector('.t')}
  function sync(){var t=cur();if(!t)return;lp.querySelector('.ic').innerHTML=t.querySelector('.ic').innerHTML;lp.querySelector('.lpt').textContent=t.querySelector('.lb').textContent;lp.title=t.title}
  function started(id){var S=window.__dpStore;try{return S.keys('drillpack:'+id+':').some(function(k){return k.indexOf(':__dp_')<0&&!/:dp-note-open$/.test(k)})}catch(e){return false}}
  function drillsOf(t){var id=t.id.slice(2),g=(window.__dpGroups||[]).filter(function(x){return x.id===id})[0];return g?g.ms.map(function(m){return m[0]}):[id]}
  function build(){grid.innerHTML='';var c=cur();[].forEach.call(tabs.querySelectorAll('.t'),function(t){var b=document.createElement('button');b.type='button';
    b.innerHTML='<span class="ic" aria-hidden="true">'+t.querySelector('.ic').innerHTML+'</span><span class="tx"><span class="nm"></span></span>';
    b.querySelector('.nm').textContent=t.querySelector('.lb').textContent;b.title=(t.title||'').replace(/^DRILL\s*/,'');
    if(!t.classList.contains('t-today')){var d=drillsOf(t),n=d.filter(started).length,pr=document.createElement('span');pr.className='lpk-pr';
      pr.setAttribute('role','img');pr.setAttribute('aria-label',n+' of '+d.length+' drills started');pr.innerHTML='<i style="width:'+Math.round(n/d.length*100)+'%"></i>';
      var sm=document.createElement('small');sm.textContent=d.length>1?n+' / '+d.length+' drills started':(n?'started':'not started');
      b.querySelector('.tx').appendChild(pr);b.querySelector('.tx').appendChild(sm)}
    if(t===c)b.setAttribute('aria-current','true');b.addEventListener('click',function(){pick(t)});grid.appendChild(b)})}
  var last=null;
  function open(){build();back.hidden=false;last=document.activeElement;var c=grid.querySelector('[aria-current]')||grid.firstChild;if(c)c.focus();try{history.pushState({lpk:1},'')}catch(e){}}
  function close(fromPop){if(back.hidden)return;back.hidden=true;if(last&&last.focus)last.focus();if(!fromPop){try{if(history.state&&history.state.lpk)history.back()}catch(e){}}}
  /* choosing a drill: close the sheet first (its history step), then switch once that back-step has finished */
  var pending=null;
  function pick(t){var same=t===cur();var hs=null;try{hs=history.state}catch(e){}
    if(hs&&hs.lpk&&!back.hidden){pending=same?null:t;back.hidden=true;try{history.back()}catch(e){if(pending){var x=pending;pending=null;x.click()}}}
    else{close();if(!same)t.click()}}
  lp.addEventListener('click',open);
  back.addEventListener('click',function(e){if(e.target===back)close()});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!back.hidden)close()});
  addEventListener('popstate',function(){if(!back.hidden)close(true);if(pending){var x=pending;pending=null;setTimeout(function(){x.click()},0)}});
  addEventListener('drillpack:switch',sync);
  new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed']});
  sync();
})();

;

/* 12. ask the browser to keep saved progress */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist()})}catch(e){}
/* 13. e-ink mode + night mode (e-ink look, inverted) */
(function(){
  var KE='drillpack:shell:eink',KN='drillpack:shell:night',be=document.getElementById('einkBtn'),bn=document.getElementById('nightBtn');
  function rd(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function wr(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function getE(){var v=rd(KE);return v===null?!!window.__EINK_DEFAULT:v==='1'}
  function getN(){return rd(KN)==='1'}
  function send(on){[].forEach.call(document.querySelectorAll('#stage iframe'),function(f){try{f.contentWindow.postMessage({dp:'eink',on:on},'*')}catch(e){}})}
  function apply(){var n=getN(),e=getE()&&!n,on=e||n,r=document.documentElement;window.__dpEink=on;
    r.classList.toggle('dp-eink',on);r.classList.toggle('dp-night',n);if(on)r.setAttribute('data-theme','light');
    var mt=document.querySelectorAll('meta[name="theme-color"]');[].forEach.call(mt,function(m){if(!m.dataset.orig)m.dataset.orig=m.content;m.content=n?'#000000':m.dataset.orig});
    if(be){be.setAttribute('aria-pressed',String(e));be.textContent='E-ink mode (Boox): '+(e?'on':'off')}
    if(bn){bn.setAttribute('aria-pressed',String(n));bn.textContent='Night mode (black): '+(n?'on':'off')}
    send(on)}
  apply();window.__dpLookApply=apply;
  if(be)be.addEventListener('click',function(){var on=!(getE()&&!getN());wr(KE,on?'1':'0');if(on)wr(KN,'0');apply()});
  if(bn)bn.addEventListener('click',function(){var on=!getN();wr(KN,on?'1':'0');if(on)wr(KE,'0');apply()});
  new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='IFRAME'&&window.__dpEink)n.addEventListener('load',function(){try{n.contentWindow.postMessage({dp:'eink',on:true},'*')}catch(e){}})})})}).observe(document.getElementById('stage'),{childList:true});
})();
/* 4. Android back button: the steps themselves are in back.js; here only the ⋮ menu */
(function(){
  if(!history.pushState)return;
  addEventListener('popstate',function(){var bk=document.getElementById('bkBack');if(bk&&!bk.hidden)bk.hidden=true});
  /* the ⋮ menu also closes with back */
  var menu=document.getElementById('menu'),bk=document.getElementById('bkBack');
  if(menu&&bk)menu.addEventListener('click',function(){setTimeout(function(){if(!bk.hidden)try{history.pushState(Object.assign({},history.state||{},{dpMenu:1}),'')}catch(e){}},0)});
  var cl=document.getElementById('bkClose');if(cl)cl.addEventListener('click',function(){try{if(history.state&&history.state.dpMenu)history.back()}catch(e){}});
})();

;

/* installable app: offline cache + update notice.
   An installed app is usually resumed from memory rather than reloaded, so it also looks for a new version
   whenever it comes back on screen (at most every 2 minutes) and every 30 minutes while open.
   ⋮ → Check for updates shows the version this device is running. */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){(function(){
  var reg=null,last=0,shown=false,hadCtl=!!navigator.serviceWorker.controller,ver='';
  function toast(){if(shown)return;shown=true;var t=document.createElement('div');t.className='sy-toast';t.innerHTML='A new version is ready. <button type="button">Reload</button>';t.querySelector('button').onclick=function(){location.reload()};document.body.appendChild(t)}
  function askVer(){var c=navigator.serviceWorker.controller;if(c)try{c.postMessage('version')}catch(e){}}
  function paint(msg){var b=document.getElementById('updBtn');if(b)b.textContent=msg||('Check for updates'+(ver?' · '+ver:''))}
  navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.dpVersion){ver=e.data.dpVersion;paint()}if(e.data&&e.data.dpOffline)off(e.data.dpOffline)});
  /* Settings → Updates says whether the whole app is on this device. The service worker downloads what is missing when it is asked ("fill"):
     at the start, when the app comes back on screen or online, and every minute until everything is there */
  var OFF=null,hold=false;
  function fill(){var c=navigator.serviceWorker.controller;if(c&&!hold&&!(OFF&&OFF.n>=OFF.all))try{c.postMessage('fill')}catch(e){}}
  function off(m){if(m)OFF=m;var b=document.getElementById('updBtn'),s=document.getElementById('offSt');if(!b)return;
    if(!s){s=document.createElement('p');s.id='offSt';s.className='bk-stat';b.closest('.row').insertAdjacentElement('afterend',s)}
    var o=OFF,pc=o?Math.floor(o.n*100/o.all):0;
    s.textContent=hold?'The browser deleted the offline files. Free some space on this device, then open the app again to save them.':
      o&&o.n>=o.all?'✓ Every drill is saved on this device and works offline. Pictures and recordings are saved separately, with their own buttons.':
      o&&o.why==='full'?'Not everything could be saved for offline use ('+pc+' %): there is not enough free space on this device.':
      !navigator.onLine?'Offline. '+(o?pc+' % of the app is saved; the':'The')+' rest is downloaded when you are online again.':
      o?'Saving the drills for offline use: '+pc+' %. Keep the app open until it is done.':'Preparing offline use… Keep the app open for a moment.'}
  setInterval(function(){if(!document.hidden&&!(OFF&&OFF.n>=OFF.all)){fill();off()}},60000);
  addEventListener('offline',function(){off()});
  addEventListener('dp-wiped-ok',function(){if(hold){hold=false;fill();off()}});
  function watch(r){r.addEventListener('updatefound',function(){var w=r.installing;if(!w)return;w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)toast();
    if(w.state==='redundant'&&!r.active){reg=null;setTimeout(start,20000)}})})}   /* the very first download failed: once more */
  function check(force){if(!reg)return Promise.resolve();var n=Date.now();if(!force&&n-last<120000)return Promise.resolve();last=n;return reg.update().catch(function(){})}
  /* skipWaiting + clients.claim: the new version takes over at once, so this is the most reliable moment to offer a reload */
  /* no controller any more = no new version: the browser has deleted everything the app saved (the device is low on storage). Start again with the
     small frame of the app; the other 100 MB wait for OK on the notice (keep.js) or the next start, or a full device would download them again and again */
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(!navigator.serviceWorker.controller){hadCtl=false;hold=true;OFF=null;off();if(window.__dpStore&&window.__dpStore.rescue)window.__dpStore.rescue();setTimeout(start,1500);return}
    if(hadCtl)toast();hadCtl=true;askVer();fill()});
  function start(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){reg=r;watch(r);last=Date.now();askVer();fill();off();
    if(r.waiting&&navigator.serviceWorker.controller)toast()}).catch(function(){})}
  addEventListener('load',start);
  document.addEventListener('visibilitychange',function(){if(!document.hidden){check(false);fill()}});
  addEventListener('focus',function(){check(false)});addEventListener('online',function(){check(true);fill();off()});
  setInterval(function(){if(!document.hidden)check(true)},30*60000);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#updBtn');if(!b)return;
    if(!navigator.onLine){paint('Offline · '+(ver||'?'));return}
    paint('Checking…');check(true).then(function(){setTimeout(function(){var r=reg;
      if(r&&(r.installing||r.waiting)){paint('Updating…');return}askVer();paint('Up to date'+(ver?' · '+ver:''));setTimeout(function(){paint()},4000)},1500)})});
})()}
