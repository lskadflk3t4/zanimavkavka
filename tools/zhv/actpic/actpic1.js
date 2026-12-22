/* ===== 看图: finished pictures on the activity cards (tools/zhv/actpic/actpic.py puts this in; the table is cards.tsv) =====
   The pages 动作, 日常动作, 我的一天, 运动, 爱好, 把字句 show cards drawn by the program. A card listed here shows a finished
   picture (pic/zhv/c/…) and has a sentence about exactly that picture. Part 1 runs before the words are renamed for the
   German and Russian drills, so its German sentences are translated like all others; part 2 (last) puts the picture in,
   because some cards are drawn again further down. */
var APC=/*@@APC@@*/{},APC2=/*@@APC2@@*/{},APB=/\/apps\/[^\/]*$/.test(location.pathname)?'../pic/zhv/c/':'pic/zhv/c/',APN=0,APCUT=/*@@APCUT@@*/{};
(function(){var py=/*@@APPY@@*/{};Object.keys(py).forEach(function(t){if(!TILEPY[t])TILEPY[t]=py[t]});
  var px=/*@@APPX@@*/{};Object.keys(px).forEach(function(t){TILEPY[t]=px[t]});
  var pool=[],body=[];   /* new cards: v_zb_… (parts of the body that had only a tap zone) go to the page body2, all others to 日常动作 */
  Object.keys(APC).forEach(function(k){var a=APC[k],s=SP[k];
    if(!s){vcard(k,a.w,function(){return ''},{});s=SP[k];(/^v_zb_/.test(k)?body:pool).push(k)}
    if(a.o||a.b)return;   /* Chinese only, or drawing and picture in turn: changed in part 2 */
    var w=WORDS[a.w],old=s.sent;s.sent=a.z;s.tiles=a.t.slice();s.de=a.d;
    if(w&&w.x&&w.x.length===1&&old&&w.x[0][0]===old)w.x[0]=[a.z,a.t.map(function(t){return tilePy(t)}).join(' '),a.d]});
  SCENES.forEach(function(sc){if(sc.id==='daily')sc.slots.forEach(function(sl){pool.forEach(function(k){if(sl.pool.indexOf(k)<0)sl.pool.push(k)})});if(sc.id==='body2')sc.slots.forEach(function(sl){sl.pool=sl.pool.concat(body.filter(function(k){return sl.pool.indexOf(k)<0}))})})})();
function apFile(k,n){return APB+k.replace(/^v_/,'')+(n===2?'_2':'')+'.webp'}
/* a list of visible things that starts with "-": no person in the picture. A card of the page 表情 (face_…) fills its white box there:
   200 × 231 at the size the page draws it */
function apPic(k,n){var B=SP[k]&&SP[k].face?[-100,-227,200,231,13]:[-118,-288,236,282,16];return function(){var v=(n===2?APC2:APC)[k].v;if(typeof vNoteZ==='function')vNoteZ(v[0]==='-'?v.slice(1):['人'].concat(v));var id='apc'+(++APN);
  return '<clipPath id="'+id+'"><rect x="'+B[0]+'" y="'+B[1]+'" width="'+B[2]+'" height="'+B[3]+'" rx="'+B[4]+'"/></clipPath><g clip-path="url(#'+id+')"><image href="'+apFile(k,n)+'" x="'+B[0]+'" y="'+B[1]+'" width="'+B[2]+'" height="'+B[3]+'" preserveAspectRatio="xMidYMid slice"/></g>'}}
