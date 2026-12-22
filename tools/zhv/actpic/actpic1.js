/* ===== 看图: finished pictures on the activity cards (tools/zhv/actpic/actpic.py puts this in; the table is cards.tsv) =====
   The pages 动作, 日常动作, 我的一天, 运动, 爱好, 把字句 show cards drawn by the program. A card listed here shows a finished
   picture (pic/zhv/c/…) and has a sentence about exactly that picture. Part 1 runs before the words are renamed for the
   German and Russian drills, so its German sentences are translated like all others; part 2 (last) puts the picture in,
   because some cards are drawn again further down. */
var APC=/*@@APC@@*/{},APB=/\/apps\/[^\/]*$/.test(location.pathname)?'../pic/zhv/c/':'pic/zhv/c/',APN=0;
(function(){var py=/*@@APPY@@*/{};Object.keys(py).forEach(function(t){if(!TILEPY[t])TILEPY[t]=py[t]});
  var pool=[];Object.keys(APC).forEach(function(k){var a=APC[k],s=SP[k];
    if(!s){vcard(k,a.w,function(){return ''},{});s=SP[k];pool.push(k)}
    if(a.o)return;   /* Chinese only: changed in part 2 */
    var w=WORDS[a.w],old=s.sent;s.sent=a.z;s.tiles=a.t.slice();s.de=a.d;
    if(w&&w.x&&w.x.length===1&&old&&w.x[0][0]===old)w.x[0]=[a.z,a.t.map(function(t){return tilePy(t)}).join(' '),a.d]});
  SCENES.forEach(function(sc){if(sc.id==='daily')sc.slots.forEach(function(sl){pool.forEach(function(k){if(sl.pool.indexOf(k)<0)sl.pool.push(k)})})})})();
function apPic(k){return function(){if(typeof vNoteZ==='function')vNoteZ(['人'].concat(APC[k].v));var id='apc'+(++APN);
  return '<clipPath id="'+id+'"><rect x="-118" y="-288" width="236" height="282" rx="16"/></clipPath><g clip-path="url(#'+id+')"><image href="'+APB+k.slice(2)+'.webp" x="-118" y="-288" width="236" height="282" preserveAspectRatio="xMidYMid slice"/></g>'}}
