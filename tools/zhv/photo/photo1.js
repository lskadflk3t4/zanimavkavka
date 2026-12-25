/* ===== 看图: real pictures for the 16 places (tools/zhv/photo/photo.py puts this file into apps/zhv.html, just before the
   pictures are indexed) =====
   The 16 places (kitchen … airport) are no longer drawn by the generator: each place has a set of finished pictures in
   pic/zhv/, and tools/zhv/photo/photos.txt says for every picture which things and people it shows and where (a box in a
   1200 × 800 frame). Here the places are rewritten so that everything downstream (word index, German and Russian renaming,
   quizzes, game) sees them as ordinary places: one invisible drawing "ph_<drawing>" per thing, one spot per person.
   Things are named by their Chinese word; the drawing that word already has (a plain one first, then a card) lends its
   measure word and its look-inside picture. */
/* actions the real pictures show that the generator never drew (the word must be in the deck) */
var FTACT={'弹钢琴':'sit','下棋':'sit','玩游戏':'sit','上网':'sit','种花':'stand','穿衣服':'stand','检查':'stand','帮忙':'stand','观察':'stand','送货':'stand',
  '推':'stand','拉':'stand','爬山':'stand','切':'stand','打开':'stand','关':'stand','拿':'stand','放':'stand','搬':'stand','给':'stand','接':'stand','扔':'stand','听':'stand','问':'stand','起床':'sit','锻炼':'stand','洗衣服':'stand','旅行':'stand','开车':'sit','挥手':'stand',
  '听音乐':'sit','看手机':'stand','倒':'stand','称':'stand','指':'stand','问路':'stand','看地图':'stand','想':'sit','修理':'sit',
  '点菜':'stand','排队':'stand','上车':'stand','打车':'stand','停车':'sit','脱':'stand','戴':'stand','扫':'stand','擦':'stand','拖地':'stand','游泳':'stand',
  '抱':'stand','吹':'stand','鼓掌':'stand','踢':'stand','挂':'stand','爬':'stand','刷':'stand','撕':'stand','折':'stand','滑倒':'stand'};
Object.keys(FTACT).forEach(function(a){if(!ACTS[a])ACTS[a]={pose:FTACT[a]}});
/* materials, patterns, times, seasons and areas are asked for by name only (no "the triangle is left of the metal") */
var FTQW=['玻璃','金属','木头','布','圆点','条纹','格子','一半','颜色','早上','中午','下午','晚上','半夜','春天','夏天','秋天','冬天','海','海边','沙滩','河','卧室','浴室','客厅','厨房','阁楼','地下室','饭馆','快餐','停车场','路口','马路','车站'];
/* actions too close to tell apart in a picture: never offered as the wrong answer for each other */
[['听音乐','听'],['看手机','上网','打电话'],['看地图','旅行'],['问路','问','聊天'],['扫','擦','拖地','打扫','刷'],['付款','购物','排队'],['排队','等'],['点菜','指'],['上车','走路'],['脱','戴','穿衣服','试穿'],['停车','开车'],['称','工作'],['修理','工作']].forEach(function(g){var i=CONFG.push(g)-1;g.forEach(function(w){(CONFM[w]=CONFM[w]||[]).push(i)})});
/* Who can be told from the picture? Every person of a picture needs a name of its own in photos.txt, so in pictures with several
   small scenes the same boy is 哥哥, 弟弟, 朋友, 同学, 邻居 … in turn. Such a name is fine in a sentence about the marked person, but
   "找一找：邻居" cannot be answered by looking. A person is asked for by name (tap, picture cards) only if the name shows: a job or a
   role with its own look (医生, 服务员, 病人 …) always; a family word only if nobody else of the same kind is there (two boys:
   neither 哥哥 nor 儿子) and nobody with a name that has no look at all (朋友, 同学, 邻居 …); such a name only if its bearer is the
   one person without a job. Old people (爷爷, 奶奶) are told by their look even beside a 朋友. ftAnon(names of a picture) gives the
   names not to ask for; those people keep their action (谁在跑步？) and their sentences, and their name is not counted as a word of
   the place unless another picture shows it fairly. */
var FTWHO=(function(){var g={};[['哥哥','弟弟','儿子','孙子','男孩儿'],['姐姐','妹妹','女儿','孙女','女孩儿'],['爸爸','叔叔','丈夫','男人'],['妈妈','阿姨','妻子','女人'],['爷爷','老人'],['奶奶'],['孩子']]
  .forEach(function(L,i){L.forEach(function(w){g[w]=i+1})});'朋友 邻居 客人 同学 学生 同事 顾客 乘客 行人'.split(' ').forEach(function(w){g[w]=-1});return g})();
function ftAnon(names){var n={},vague=0,plain=0,out={};
  names.forEach(function(w){var k=FTWHO[w]||0;if(k){plain++;if(k<0)vague++;n[k]=(n[k]||0)+1}});
  names.forEach(function(w){var k=FTWHO[w]||0;if(k<0?plain>1:k===7?(n[7]>1||n[1]||n[2]||vague):k>0&&(n[k]>1||(vague&&k<5)))out[w]=1});
  return out}
var FTMW=/*@@FTMW@@*/{},FTD=/*@@FTD@@*/{},FTST=/*@@FTST@@*/{},FTTAG=/*@@FTTAG@@*/{},FTBASE=/\/apps\/[^\/]*$/.test(location.pathname)?'../pic/zhv/':'pic/zhv/',FTBAD=[];
/* places that exist only as real pictures (no generated version): added after the airport. Their ids must differ from
   the generated places (sports, zoo, travel … are taken). "at" is how the place stands in a
   sentence (哥哥在山上爬山) when its name alone would not do. */
var FTNEW=[{id:'outdoors',place:'山',at:'山上',en:'Berge · Wandern',icon:'⛰️'},{id:'seasons',place:'季节',at:'外面',en:'Jahreszeiten · Wetter',icon:'🍂'},
  {id:'room',place:'房间',en:'Zimmer · Schreibtisch',icon:'🖥️'},{id:'things',place:'东西',at:'这儿',en:'Dinge · Eigenschaften',icon:'🧊'},
  {id:'hotel',place:'酒店',at:'酒店里',en:'Hotel · Reisen',icon:'🏨'},{id:'post',place:'邮局',at:'邮局里',en:'Post · Briefe',icon:'📮'},{id:'beach',place:'海边',at:'海边',en:'Meer · Strand',icon:'🏖️'},
  {id:'field',place:'体育',at:'这儿',en:'Sport · Spiele',icon:'⚽'},{id:'zoopark',place:'动物园',at:'动物园里',en:'Zoo · Tiere',icon:'🦁'},{id:'garden',place:'花园',at:'花园里',en:'Garten · Feste',icon:'🌻'},
  {id:'library',place:'图书馆',at:'图书馆里',en:'Bibliothek · Lesen',icon:'📚'}];
(function(){var at=SCENES.length;SCENES.forEach(function(sc,i){if(sc.id==='airport')at=i+1});
  FTNEW.forEach(function(n,k){if(!FTD[n.id]||SCENES.some(function(sc){return sc.id===n.id}))return;
    SCENES.splice(at++,0,{id:n.id,place:n.place,at:n.at,en:n.en,icon:n.icon,vb:[0,0,1200,800],items:[],slots:[],spots:[],bg:function(){return ''}})})})();
(function(){
  var by={};Object.keys(SP).forEach(function(k){var s=SP[k],w=s.w;if(!w||s.zone||s.face||/^(ft_|z_|ph_|w_in_)/.test(k))return;var r=s.card?(k.indexOf('q_')===0?1:2):0;if(!by[w]||by[w][1]>r)by[w]=[k,r]});
  /* a word of the deck that has no drawing of its own (耳机, 油 …) gets an empty one; its measure word comes from words.tsv */
  var nx=0;function key(w){var b=by[w];if(!b){if(!WORDS[w]){FTBAD.push(w);return null}b=by[w]=['x'+(++nx),9];SP['ph_'+b[0]]={k:'ph_'+b[0],w:w,bw:60,bh:60,c:null,d:function(){return ''}};
      if(FTMW[w]){MW['ph_'+b[0]]=FTMW[w];COUNTABLE.push('ph_'+b[0])}}var k='ph_'+b[0];
    if(!SP[k]){SP[k]={k:k,w:w,bw:60,bh:60,c:null,ph:b[0],d:function(){return ''}};if(MW[b[0]])MW[k]=MW[b[0]];if(COUNTABLE.indexOf(b[0])>=0)COUNTABLE.push(k)}if(FTQW.indexOf(w)>=0)SP[k].q=1;return k}
  function hex(c){return c?(COLORS[c]||EXTCOL[c]||null):null}
  SCENES.forEach(function(sc){var L=FTD[sc.id];if(!L)return;var items=[],spots=[],cols={},mix=/^((body|house|weather)$|in_)/.test(sc.id);
    L.forEach(function(ph,i){
      ph.t=ph.t.map(function(t,j){var k=key(t[0]),o=t[5]||{};if(!k)return null;if(o.c&&!hex(o.c))FTBAD.push(o.c);
        items.push({id:'f'+i+'_'+j,s:k,x:0,y:0,nohs:o.x?1:undefined});if(o.c&&hex(o.c)&&!o.x)cols[o.c]=1;
        return {k:k,b:[t[1],t[2],t[3]-t[1],t[4]-t[2]],hex:hex(o.c),n:o.n||1,x:o.x?1:0,rk:o.r||'',ro:o.o==null?-1:o.o,st:o.s||[],zw:t[0]}}).filter(Boolean);
      /* a relation names the other thing by its word: keep the index of that thing in this picture */
      ph.t.forEach(function(t){if(typeof t.ro==='string'){var w=t.ro,r=-1;ph.t.forEach(function(u,n){if(r<0&&SP[u.k].w===w&&u!==t)r=n});if(r<0&&w)FTBAD.push('→'+w);t.ro=r}});
      var an=ftAnon(ph.p.map(function(p){return p[0]}));
      ph.p=ph.p.map(function(p){var act=ACTS[p[1]]?p[1]:'';if(p[1]&&!act)FTBAD.push(p[1]);if(!by[p[0]]&&!ROLES[p[0]]){if(WORDS[p[0]])ROLES[p[0]]={any:1};else FTBAD.push(p[0])}if(p[6]&&!hex(p[6]))FTBAD.push(p[6]);
        var sp={x:0,y:0,acts:act?[act]:[],roles:[p[0]]},ob=-1;if(p[7])ph.t.forEach(function(u,n){if(ob<0&&SP[u.k].w===p[7])ob=n});spots.push(an[p[0]]?{x:0,y:0,acts:sp.acts,roles:[]}:sp);return {sp:sp,act:act,b:[p[2],p[3],p[4]-p[2],p[5]-p[3]],top:hex(p[6]),ob:ob,f:p[8]||'',anon:an[p[0]]?1:0}});
      ph.s=(ph.s||[]).map(function(w){return by[w]&&by[w][1]<9?by[w][0]:WORDS[w]?'z:'+w:(FTBAD.push(w),null)}).filter(Boolean)});
    /* 身体, 房子, 天气 and the look-inside pages: the big pictures take turns with the drawn version (photo2.js) */
    if(mix){sc.ftx=L;sc.ftspots=spots;if(sc.id==='weather')sc.at='外面';return}   /* 奶奶在外面散步, not 在天气 */
    Object.keys(cols).forEach(function(c,n){if(items.length)items.push({id:'fc'+n,s:items[0].s,x:0,y:0,w:c})});
    sc.ft=L;sc.items=items;sc.slots=[];sc.spots=spots;sc.vb=[0,0,1200,800];sc.nocol=1;delete sc.shuffle;delete sc.variants;
    sc.bg=function(inst){return ftImg(inst)}});
  if(FTBAD.length&&window.console)console.warn('zhv photos: unknown',FTBAD.join(' '));
})();
function ftImg(inst,thumb){var p=inst&&inst.ftp;if(!p)return '';
  return '<rect x="0" y="0" width="1200" height="800" fill="#efe6d6"/><image href="'+FTBASE+(thumb?'t/':'')+p.f+'.webp" x="0" y="0" width="1200" height="800" preserveAspectRatio="xMidYMid slice"/>'}
