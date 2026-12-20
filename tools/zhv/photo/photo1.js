/* ===== 看图: real pictures for the 16 places (tools/zhv/photo/photo.py puts this file into apps/zhv.html, just before the
   pictures are indexed) =====
   The 16 places (kitchen … airport) are no longer drawn by the generator: each place has a set of finished pictures in
   pic/zhv/, and tools/zhv/photo/photos.txt says for every picture which things and people it shows and where (a box in a
   1200 × 800 frame). Here the places are rewritten so that everything downstream (word index, German and Russian renaming,
   quizzes, game) sees them as ordinary places: one invisible drawing "ph_<drawing>" per thing, one spot per person.
   Things are named by their Chinese word; the drawing that word already has (a plain one first, then a card) lends its
   measure word and its look-inside picture. */
/* actions the real pictures show that the generator never drew (the word must be in the deck) */
var FTACT={'弹钢琴':'sit','下棋':'sit','玩游戏':'sit','上网':'sit','种花':'stand','穿衣服':'stand','检查':'stand','帮忙':'stand','观察':'stand','送货':'stand'};
Object.keys(FTACT).forEach(function(a){if(!ACTS[a])ACTS[a]={pose:FTACT[a]}});
var FTD=/*@@FTD@@*/{},FTBASE=/\/apps\/[^\/]*$/.test(location.pathname)?'../pic/zhv/':'pic/zhv/',FTBAD=[];
(function(){
  var by={};Object.keys(SP).forEach(function(k){var s=SP[k],w=s.w;if(!w||s.zone||s.face||/^(ft_|z_|ph_|w_in_)/.test(k))return;var r=s.card?(k.indexOf('q_')===0?1:2):0;if(!by[w]||by[w][1]>r)by[w]=[k,r]});
  function key(w){var b=by[w];if(!b){FTBAD.push(w);return null}var k='ph_'+b[0];
    if(!SP[k]){SP[k]={k:k,w:w,bw:60,bh:60,c:null,ph:b[0],d:function(){return ''}};if(MW[b[0]])MW[k]=MW[b[0]];if(COUNTABLE.indexOf(b[0])>=0)COUNTABLE.push(k)}return k}
  function hex(c){return c?(COLORS[c]||EXTCOL[c]||null):null}
  SCENES.forEach(function(sc){var L=FTD[sc.id];if(!L)return;var items=[],spots=[],cols={};
    L.forEach(function(ph,i){
      ph.t=ph.t.map(function(t,j){var k=key(t[0]),o=t[5]||{};if(!k)return null;if(o.c&&!hex(o.c))FTBAD.push(o.c);
        items.push({id:'f'+i+'_'+j,s:k,x:0,y:0,nohs:o.x?1:undefined});if(o.c&&hex(o.c)&&!o.x)cols[o.c]=1;
        return {k:k,b:[t[1],t[2],t[3]-t[1],t[4]-t[2]],hex:hex(o.c),n:o.n||1,x:o.x?1:0,rk:o.r||'',ro:o.o==null?-1:o.o}}).filter(Boolean);
      /* a relation names the other thing by its word: keep the index of that thing in this picture */
      ph.t.forEach(function(t){if(typeof t.ro==='string'){var w=t.ro,r=-1;ph.t.forEach(function(u,n){if(r<0&&SP[u.k].w===w&&u!==t)r=n});if(r<0&&w)FTBAD.push('→'+w);t.ro=r}});
      ph.p=ph.p.map(function(p){var act=ACTS[p[1]]?p[1]:'';if(p[1]&&!act)FTBAD.push(p[1]);if(!by[p[0]]&&!ROLES[p[0]])FTBAD.push(p[0]);if(p[6]&&!hex(p[6]))FTBAD.push(p[6]);
        var sp={x:0,y:0,acts:act?[act]:[],roles:[p[0]]};spots.push(sp);return {sp:sp,act:act,b:[p[2],p[3],p[4]-p[2],p[5]-p[3]],top:hex(p[6])}});
      ph.s=(ph.s||[]).map(function(w){return by[w]?by[w][0]:(FTBAD.push(w),null)}).filter(Boolean)});
    Object.keys(cols).forEach(function(c,n){if(items.length)items.push({id:'fc'+n,s:items[0].s,x:0,y:0,w:c})});
    sc.ft=L;sc.items=items;sc.slots=[];sc.spots=spots;sc.vb=[0,0,1200,800];sc.nocol=1;delete sc.shuffle;delete sc.variants;
    sc.bg=function(inst){return ftImg(inst)}});
  if(FTBAD.length&&window.console)console.warn('zhv photos: unknown',FTBAD.join(' '));
})();
function ftImg(inst,thumb){var p=inst&&inst.ftp;if(!p)return '';
  return '<rect x="0" y="0" width="1200" height="800" fill="#efe6d6"/><image href="'+FTBASE+(thumb?'t/':'')+p.f+'.webp" x="0" y="0" width="1200" height="800" preserveAspectRatio="xMidYMid slice"/>'}
