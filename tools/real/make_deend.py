"""One-off: derives apps/deend.html (Deutsch → Endungen und Präpositionen) from apps/ruend.html.
Kept for reference; deend.html is maintained by hand from now on."""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open(os.path.join(ROOT, 'apps/ruend.html'), encoding='utf-8').read()


def rep(a, b):
    global s
    n = s.count(a)
    assert n == 1, (n, a[:90])
    s = s.replace(a, b)


def cut(start, end, new):
    global s
    a = s.index(start)
    b = s.index(end, a)
    s = s[:a] + new + s[b:]


rep('<html lang="ru">', '<html lang="de">')
rep('<title>Окончания и предлоги</title>', '<title>Endungen und Präpositionen</title>')
rep('<div class="eyebrow">Русский · грамматика по аудированию</div><h1>Окончания и предлоги</h1>', '<div class="eyebrow">Deutsch · Grammatik aus „Hören“</div><h1>Endungen und Präpositionen</h1>')
rep('<p class="lede">The transcripts of the Аудирование recordings with the endings of nouns, adjectives, pronouns and verbs hidden, and the prepositions taken out. Type them back in — phrase by phrase with the audio, or the whole text in one go.</p>',
    '<p class="lede">Die Transkripte aus „Hören“ mit ausgeblendeten Endungen von Artikeln, Artikelwörtern und Adjektiven, und ohne Präpositionen. Tippen Sie sie wieder ein — Satz für Satz mit dem Ton oder den ganzen Text auf einmal.</p>')
rep('<span>Gaps done</span>', '<span>Lücken</span>')
rep('<span>Correct</span>', '<span>Richtig</span>')
rep('<span>Mistakes</span></div></div>', '<span>Fehler</span></div></div>')
rep('<main id="app"><p class="sub">Loading the transcripts…</p></main>', '<main id="app"><p class="sub">Die Transkripte werden geladen…</p></main>')
rep('<p class="kbh" id="kbh">Enter: check · Enter again: next phrase · Tab: next gap · ё can be typed as е</p>', '<p class="kbh" id="kbh">Enter: prüfen · Enter noch einmal: nächster Satz · Tab: nächste Lücke · ß darf als ss getippt werden</p>')
cut('/* ===== Окончания и предлоги', "const LSK='ruend-v1';", '''/* ===== Endungen und Präpositionen — gap-fill on the Deutsch → Hören transcripts (twin of Русский → Окончания) =====
   Text and timings come from dehoer-data.json; the gap positions from deend-data.json, built offline with spaCy
   (tools/real/build_de.py): the endings of articles, article words and adjectives, and every preposition. */
''')
rep("const LSK='ruend-v1';", "const LSK='deend-v1';")
rep("const norm=s=>String(s).trim().toLowerCase().replace(/ё/g,'е').replace(/\\s+/g,' ');", "const norm=s=>String(s).trim().toLowerCase().replace(/ß/g,'ss').replace(/\\s+/g,' ');")
cut("const VAR={", "\n", "const VAR={'zum':['zu dem'],'zur':['zu der'],'im':['in dem'],'ins':['in das'],'am':['an dem'],'ans':['an das'],'beim':['bei dem'],'vom':['von dem']};")
cut("function build(rul){", "function gkey(L,it,g)", '''function build(dh){let n=0;
  dh.parts.filter(p=>p.id!=='01').forEach(p=>{n++;const lines=[];(p.blocks||[]).forEach(b=>(b.lines||[]).forEach(l=>{if(l[3]==='*'&&p.ex!=='Podcasts'||!l[2]||/\(EN\)$/.test(l[3]||''))return;lines.push(l)}));
    const gl=G.L[p.id],m=G.meta[p.id];if(!gl||!gl.length)return;
    if(!m||m[0]!==lines.length)return;            /* transcript changed since deend-data.json was built: skip */
    const items=gl.map(([li,gaps])=>{const l=lines[li];if(!l)return null;
      const gg=[];gaps.forEach(([a,ans,lI,gI])=>{if(l[2].slice(a,a+ans.length)!==ans)return;gg.push({a,b:a+ans.length,ans,lem:G.lem[lI],gram:G.gram[gI],p:gI<2,k:a})});
      return gg.length?{si:li,ru:l[2],fr:'',s:l[0],e:l[1],q:false,g:gg}:null}).filter(Boolean);
    if(!items.length)return;
    const L={id:p.id,n,title:p.title,ex:p.ex||'',grp:p.group||'',video:!!p.video,au:p.video?'video-de/'+p.id+'.mp4':'audio-de/'+p.id+'.webm',items};LES.push(L);BYID[p.id]=L});
  LES.sort((a,b)=>a.n-b.n)}
''')
rep('''<input data-i="'+idp+'-'+j+'" autocomplete="off" autocapitalize="off" spellcheck="false" lang="ru" aria-label="'+(g.p?'preposition':'ending')+'"''',
    '''<input data-i="'+idp+'-'+j+'" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="'+(g.p?'Präposition':'Endung')+'"''')
rep("'<li>'+(g.p?'<i>preposition</i>':'<b>'+esc(g.lem)+'</b> · '+esc(g.gram))+'</li>'", "'<li>'+(g.p?'<i>'+esc(g.gram)+'</i>':'<b>'+esc(g.lem)+'</b> · '+esc(g.gram))+'</li>'")
cut("function ruType(gram,isP){", "function judge(g,val)", '''function deType(gram,isP){if(isP)return 'Präposition';const s=String(gram||'');const m=s.match(/^(.*?) · (Nom|Akk|Dat|Gen)\\./);
  if(m){const head=/^Adjektiv/.test(m[1])?'Adjektiv':(/Artikel|kein|Possessiv|Demonstrativ|Fragewort|Artikelwort/.test(m[1])?'Artikel':m[1]);return head+' · '+{Nom:'Nominativ',Akk:'Akkusativ',Dat:'Dativ',Gen:'Genitiv'}[m[2]]}
  return s.split('·')[0].trim()||'Endung'}
''')
cut("function play(L,it){", "/* ---------- results ---------- */", '''function play(L,it){try{if(!AU||AU._id!==L.id){if(AU)AU.pause();AU=new Audio(BASE+L.au);AU._id=L.id;
    AU.addEventListener('timeupdate',()=>{if(auStop!=null&&AU.currentTime>=auStop){AU.pause();auStop=null}})}
  const go=()=>{AU.currentTime=Math.max(0,it.s-.05);auStop=it.e+.15;AU.play().catch(()=>{})};
  if(AU.readyState>=1)go();else AU.addEventListener('loadedmetadata',go,{once:true});AU.load&&AU.readyState<1&&AU.load()}catch(e){}}

''')
cut("  try{const lg=dpLog();if(lg){if(res==='ok'||res==='near')lg.right({f:'ruend',k});", "function stats(){", '''  try{const lg=dpLog();if(lg){if(res==='ok'||res==='near')lg.right({f:'deend',k});else{const pre=it.ru.slice(0,g.a),post=it.ru.slice(g.b),stem=g.p?'':(pre.match(/[A-Za-zÄÖÜäöüß]*$/)||[''])[0],tail=g.p?'':(post.match(/^[A-Za-zÄÖÜäöüß]*/)||[''])[0],form=stem+g.ans+tail;
    lg.wrong({f:'deend',k,pre,post,stem,tail,a:g.ans,y:res==='empty'?'':LASTY,acc:g.p?(VAR[g.ans.toLowerCase()]||[]):[],ty:g.p?'prep':'end',tl:deType(g.gram,g.p),src:(L.ex?L.ex+' · ':'')+L.title,
      ex:g.p?g.gram:(g.lem+' · '+g.gram),au:{u:L.au,s:it.s,e:it.e},card:/^Adjektiv/.test(g.gram)?{lang:'de',w:g.lem,rec:{w:form,h:g.lem,g:'',c:[{pid:L.id,s:it.s,e:it.e,t:it.ru,w:form}],pid:L.id}}:null})}}}catch(e){}}
''')
cut("function lessonSel(){", "function optsHTML(){", '''function lessonSel(){let h='<select class="sel" id="les" aria-label="Aufnahme" style="flex:1;min-width:0">',grp=null;
  LES.forEach(L=>{if(L.ex!==grp){if(grp!==null)h+='</optgroup>';grp=L.ex;h+='<optgroup label="'+esc(L.ex||'Hören')+'">'}
    h+='<option value="'+L.id+'"'+(L.id===S.les?' selected':'')+'>'+esc((L.grp?L.grp+' · ':'')+L.title)+(L.video?' 🎬':'')+'</option>'});
  return h+'</optgroup></select>'}
''')
cut("function optsHTML(){", "function wireOpts(after){", '''function optsHTML(){const o=S.o,c=(k,v,t)=>'<button class="chip" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(String(o[k])===String(v))+'">'+t+'</button>';
  const on=[o.end&&o.prep?'Endungen + Präpositionen':o.end?'Endungen':'Präpositionen',o.dens<1?(o.dens===.5?'die Hälfte':'ein Viertel'):'alle Lücken',o.hint?'Hinweise':''].filter(Boolean).join(' · ');
  return '<div class="opts">'+lessonSel()+'</div><details class="op"'+(S.opOpen?' open':'')+' id="opd"><summary>⚙ Optionen — '+on+'</summary>'+
   '<div class="opts"><span class="lab">Ausblenden</span><button class="chip" data-t="end" aria-pressed="'+o.end+'">Endungen</button><button class="chip" data-t="prep" aria-pressed="'+o.prep+'">Präpositionen</button></div>'+
   '<div class="opts"><span class="lab">Wie viele</span>'+c('dens',1,'Alle')+c('dens',.5,'Die Hälfte')+c('dens',.25,'Ein Viertel')+'<button class="chip" id="reshuf" title="Andere Lücken ausblenden">↻ Andere Lücken</button></div>'+
   '<div class="opts"><span class="lab">Hilfe</span><button class="chip" data-t="hint" aria-pressed="'+o.hint+'">Hinweise: Grundform + Grammatik</button></div></details>'}
''')
rep("'<p class=\"sub\">Nothing hidden in this phrase with the current options.</p><div class=\"row\"><button class=\"btn pri\" id=\"nx\">Next ›</button></div>'", "'<p class=\"sub\">Mit diesen Optionen ist in diesem Satz nichts ausgeblendet.</p><div class=\"row\"><button class=\"btn pri\" id=\"nx\">Weiter ›</button></div>'")
rep("'<div class=\"prog\"><span>Phrase '+(pos+1)+' / '+L.items.length+'</span>", "'<div class=\"prog\"><span>Satz '+(pos+1)+' / '+L.items.length+'</span>")
rep('<button class="play" id="pl" title="Listen (Space in an empty gap)">▶ listen</button>', '<button class="play" id="pl" title="Anhören (Leertaste in einer leeren Lücke)">▶ anhören</button>')
rep('''<button class="btn" id="pv"'+(pos?'':' disabled')+'>‹</button><button class="btn pri" id="ck">Check</button><button class="btn" id="sh">Show answers</button><button class="btn" id="sk">Skip ›</button>''',
    '''<button class="btn" id="pv"'+(pos?'':' disabled')+'>‹</button><button class="btn pri" id="ck">Prüfen</button><button class="btn" id="sh">Lösung zeigen</button><button class="btn" id="sk">Überspringen ›</button>''')
rep("'<span class=\"sub\" style=\"margin-left:auto\">'+gs.length+' gap'+(gs.length>1?'s':'')+'</span></div>'", "'<span class=\"sub\" style=\"margin-left:auto\">'+gs.length+' Lücke'+(gs.length>1?'n':'')+'</span></div>'")
rep("(ok===gs.length?' — all correct.':'')", "(ok===gs.length?' — alles richtig.':'')")
rep("' <span class=\"sub\">(yellow: right preposition, but here it takes the form shown)</span>'", "' <span class=\"sub\">(gelb: richtig, aber im Text steht die verschmolzene Form)</span>'")
rep("$('ck').textContent='Next ›';$('ck').onclick=next;", "$('ck').textContent='Weiter ›';$('ck').onclick=next;")
rep("'<div class=\"fb good\">End of the recording. 🎉</div>'", "'<div class=\"fb good\">Ende der Aufnahme. 🎉</div>'")
rep('''<span><i style="background:var(--jade-soft);border-bottom:2px solid var(--jade)"></i>ending</span><span><i style="background:var(--blue-soft);border-bottom:2px solid var(--blue)"></i>preposition</span><span>▶ plays the phrase</span>''',
    '''<span><i style="background:var(--jade-soft);border-bottom:2px solid var(--jade)"></i>Endung</span><span><i style="background:var(--blue-soft);border-bottom:2px solid var(--blue)"></i>Präposition</span><span>▶ spielt den Satz ab</span>''')
rep("$('dsc').textContent=filled+' / '+total+' filled'", "$('dsc').textContent=filled+' / '+total+' ausgefüllt'")
rep('''<button class="btn" id="dsh">Show answers</button><button class="btn pri" id="dck">Check</button>''', '''<button class="btn" id="dsh">Lösungen zeigen</button><button class="btn pri" id="dck">Prüfen</button>''')
rep("('Checked '+n+': '+ok+' correct ('+Math.round(ok*100/n)+'%)'):'Fill in some gaps first'", "('Geprüft: '+n+', davon richtig: '+ok+' ('+Math.round(ok*100/n)+' %)'):'Füllen Sie zuerst ein paar Lücken aus'")
rep("confirm('Show all the answers that are still empty or unchecked?')", "confirm('Alle noch leeren oder ungeprüften Lösungen zeigen?')")
rep("'<p class=\"sub\">No mistakes yet. Gaps you get wrong land here; answer them correctly to clear them.</p>'", "'<p class=\"sub\">Noch keine Fehler. Falsch beantwortete Lücken landen hier; richtig beantwortet verschwinden sie wieder.</p>'")
rep("'<div class=\"row\" style=\"margin-bottom:10px\"><button class=\"btn pri\" id=\"mgo\">Practise '+M.length+' mistake'+(M.length>1?'s':'')+' ('+list.length+' phrase'+(list.length>1?'s':'')+')</button><button class=\"btn\" id=\"mclr\">Clear list</button></div><div class=\"card mlist\" id=\"ml\"></div>'",
    "'<div class=\"row\" style=\"margin-bottom:10px\"><button class=\"btn pri\" id=\"mgo\">'+M.length+' Fehler üben ('+list.length+' Sätze)</button><button class=\"btn\" id=\"mclr\">Liste leeren</button></div><div class=\"card mlist\" id=\"ml\"></div>'")
rep("'<div class=\"it\"><div class=\"sub\">'+L.n+' · '+esc(L.title)+'</div>", "'<div class=\"it\"><div class=\"sub\">'+esc((L.ex?L.ex+' · ':'')+L.title)+'</div>")
rep("'<p class=\"sub\">… and '+(list.length-200)+' more.</p>'", "'<p class=\"sub\">… und '+(list.length-200)+' weitere.</p>'")
rep("confirm('Clear the mistakes list?')", "confirm('Die Fehlerliste leeren?')")
rep("'<div class=\"fb good\">Done — '+q.length+' phrase'+(q.length>1?'s':'')+' reviewed.</div><div class=\"row\"><button class=\"btn pri\" id=\"bk\">Back to the list</button></div>'",
    "'<div class=\"fb good\">Fertig — '+q.length+' Sätze wiederholt.</div><div class=\"row\"><button class=\"btn pri\" id=\"bk\">Zurück zur Liste</button></div>'")
rep("'<div class=\"prog\"><span>'+(i+1)+' / '+q.length+' · '+L.n+' · '+esc(L.title)+'</span><button class=\"play\" id=\"pl\">▶ listen</button></div>",
    "'<div class=\"prog\"><span>'+(i+1)+' / '+q.length+' · '+esc(L.title)+'</span><button class=\"play\" id=\"pl\">▶ anhören</button></div>")
rep("<div id=\"fb\"></div><div class=\"row\"><button class=\"btn pri\" id=\"ck\">Check</button></div>';", "<div id=\"fb\"></div><div class=\"row\"><button class=\"btn pri\" id=\"ck\">Prüfen</button></div>';")
rep("</b></div>';$('ck').textContent='Next ›'}", "</b></div>';$('ck').textContent='Weiter ›'}")
rep("const TABS=[['phrase','Phrase by phrase',vPhrase],['full','Whole text',vFull],['miss','Mistakes',vMiss]];", "const TABS=[['phrase','Satz für Satz',vPhrase],['full','Ganzer Text',vFull],['miss','Fehler',vMiss]];")
rep("function boot(rul){build(rul);", "function boot(dh){build(dh);")
rep("S.o=Object.assign({end:true,prep:true,dens:1,fr:true,hint:false},S.o||{});", "S.o=Object.assign({end:true,prep:true,dens:1,fr:false,hint:false},S.o||{});")
rep("'<p class=\"fb bad\">No transcripts matched ruend-data.json — it needs to be rebuilt from apps/rul.html.</p>'", "'<p class=\"fb bad\">Kein Transkript passt zu deend-data.json — die Datei muss mit tools/real/build_de.py neu erzeugt werden.</p>'")
cut("Promise.all([get('ruend-data.json'),get('apps/rul.html',true)])", "</script>\n</body></html>",
    "Promise.all([get('deend-data.json'),get('dehoer-data.json')]).then(([d,dh])=>{G=d;boot(dh)}).catch(e=>{$('app').innerHTML='<p class=\"fb bad\">Die Transkripte konnten nicht geladen werden ('+esc(e.message||e)+').</p>'});\n")
open(os.path.join(ROOT, 'apps/deend.html'), 'w', encoding='utf-8').write(s)
print('apps/deend.html', len(s))
