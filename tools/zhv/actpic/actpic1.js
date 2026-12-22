/* ===== 看图: finished pictures on the activity cards (tools/zhv/actpic/actpic.py puts this in; the table is cards.tsv) =====
   The pages 动作, 日常动作, 我的一天, 运动, 爱好, 把字句 show cards drawn by the program. A card listed here shows a finished
   picture (pic/zhv/c/…) and has a sentence about exactly that picture. Part 1 runs before the words are renamed for the
   German and Russian drills, so its German sentences are translated like all others; part 2 (last) puts the picture in,
   because some cards are drawn again further down. */
var APC=/*@@APC@@*/{},APC2=/*@@APC2@@*/{},APB=/\/apps\/[^\/]*$/.test(location.pathname)?'../pic/zhv/c/':'pic/zhv/c/',APN=0,APCUT=/*@@APCUT@@*/{};
(function(){var py=/*@@APPY@@*/{};Object.keys(py).forEach(function(t){if(!TILEPY[t])TILEPY[t]=py[t]});
  var px=/*@@APPX@@*/{};Object.keys(px).forEach(function(t){TILEPY[t]=px[t]});
  /* new cards (words that had only a tap zone or a loose small drawing) go to the page of their beginning, all others to 日常动作 */
  var PG={zb:'body2',zp:'plants',zf:'fruitveg',zn:'w_naturea',zk:'kitchen2',zm:'meatdrink',zc:'clothes2',zo:'home2',zs:'sports',zt:'w_citya',zv:'travel',zd:'w_schoola',za:'zoo',zh:'vehicles',zl:'life'},add={w_naturea:['v_ss_spring','v_ss_summer','v_ss_autumn','v_ss_winter']};
  /* look-alike words of the new cards: never together, never each other's wrong answer */
  [['雨','雨天','下雨','雷阵雨'],['闪电','雷阵雨'],['雪','雪天','下雪'],['风','风天','刮风'],['见','见面'],['洗手间','卫生间'],['租房','租客'],['书','词典']].forEach(function(g){var i=CONFG.length;CONFG.push(g);g.forEach(function(w){(CONFM[w]=CONFM[w]||[]).push(i)})});
  Object.keys(APC).forEach(function(k){var a=APC[k],s=SP[k];
    if(!s){vcard(k,a.w,function(){return ''},{});s=SP[k];var g=PG[k.slice(2,4)]||'daily';(add[g]=add[g]||[]).push(k)}
    if(a.o||a.b)return;   /* Chinese only, or drawing and picture in turn: changed in part 2 */
    var w=WORDS[a.w],old=s.sent;s.sent=a.z;s.tiles=a.t.slice();s.de=a.d;
    if(w&&w.x&&w.x.length===1&&old&&w.x[0][0]===old)w.x[0]=[a.z,a.t.map(function(t){return tilePy(t)}).join(' '),a.d]});
  /* 表情: 兴奋 never comes together with 高兴, 开心, 满意, and one of these is always in the first frame: let it come there too */
  SCENES.forEach(function(sc){if(sc.id==='faces'&&sc.slots[0].pool.indexOf('face_11')<0)sc.slots[0].pool=sc.slots[0].pool.concat('face_11')});
  SCENES.forEach(function(sc){if(add[sc.id])sc.slots.forEach(function(sl){sl.pool=sl.pool.concat(add[sc.id].filter(function(k){return sl.pool.indexOf(k)<0}))})})})();
/* 家谱: portraits (pic/zhv/c/ft_….webp) instead of the drawn figures, in round frames, and a wider tree: the older ones of us in the third row, the younger ones in the fourth */
var APFT={yeye:[205,150],nainai:[345,150],waigong:[850,150],waipo:[990,150],shushu:[110,345],gugu:[245,345],baba:[440,345],mama:[760,345],jiujiu:[934,345],ayi:[1100,345],
  tanggege:[51,540],tangjie:[169,540],tangdi:[51,680],tangmei:[169,680],gege:[485,540],jiejie:[715,540],didi:[485,680],meimei:[715,680],biaoge:[875,540],biaojie:[993,540],biaodi:[1041,680],biaomei:[1159,680]};
(function(){var sc=SCENES.filter(function(s){return s.id==='familytree'})[0],D=112;if(!sc)return;
  function ln(a,b,c,d){return L(a,b,c,d,4,'#c9b896')}
  function tw(a,b){return T(a[0],a[1],0,typeof RUS!=='undefined'?b[1]:b[0],19,'#8a7a5a')}
  Object.keys(APFT).forEach(function(k){var s=SP['ft_'+k];if(!s)return;s.bw=s.bh=D;s.pic=1;s.d=function(){var id='apc'+(++APN);
    return '<clipPath id="'+id+'"><circle cx="0" cy="'+(-D/2)+'" r="'+(D/2-2)+'"/></clipPath><g clip-path="url(#'+id+')"><image href="'+APB+'ft_'+k+'.webp" x="'+(-D/2)+'" y="'+(-D)+'" width="'+D+'" height="'+D+'"/></g><circle cx="0" cy="'+(-D/2)+'" r="'+(D/2-2)+'" fill="none" stroke="#b79f75" stroke-width="3"/>'}});
  sc.vb=[-15,60,1230,690];sc.items=Object.keys(APFT).map(function(k,i){return {id:'f'+i,s:'ft_'+k,x:APFT[k][0],y:APFT[k][1]+D/2}});
  sc.bg=function(){var s=NR(-80,0,1360,800,'#f6f1e6')+NR(599,60,2,190,'#e6dcc6');
    s+=tw([275,84],['Vaterseite','со стороны отца'])+tw([920,84],['Mutterseite','со стороны матери']);
    /* grandparents → their children */
    s+=ln(205,150,345,150)+ln(275,150,275,248)+ln(110,248,440,248)+[110,245,440].map(function(x){return ln(x,248,x,300)}).join('');
    s+=ln(850,150,990,150)+ln(920,150,920,248)+ln(760,248,1100,248)+[760,934,1100].map(function(x){return ln(x,248,x,300)}).join('');
    /* 叔叔 → 堂…; parents → us; 舅舅 → 表哥, 表姐; 阿姨 → 表弟, 表妹 */
    s+=ln(110,345,110,680)+ln(51,540,169,540)+ln(51,680,169,680);
    s+=ln(440,345,760,345)+ln(600,345,600,680)+ln(485,540,715,540)+ln(485,680,715,680);
    s+=ln(934,345,934,540)+ln(875,540,993,540)+ln(1100,345,1100,680)+ln(1041,680,1159,680);
    s+=kheart(275,157,.9)+kheart(920,157,.9)+kheart(600,353,.9);
    /* 我 */
    return s+'<circle cx="600" cy="610" r="58" fill="#f7d774" stroke="#d9a72c" stroke-width="4"/>'+T(600,626,0,'我',46,K)}})();
function apFile(k,n){return APB+k.replace(/^v_/,'')+(n===2?'_2':'')+'.webp'}
/* a list of visible things that starts with "-": no person in the picture. A card of the page 表情 (face_…) fills its white box there:
   200 × 231 at the size the page draws it */
function apPic(k,n){var B=SP[k]&&SP[k].face?[-100,-227,200,231,13]:[-118,-288,236,282,16];return function(){var v=(n===2?APC2:APC)[k].v;if(typeof vNoteZ==='function')vNoteZ(v[0]==='-'?v.slice(1):['人'].concat(v));var id='apc'+(++APN);
  return '<clipPath id="'+id+'"><rect x="'+B[0]+'" y="'+B[1]+'" width="'+B[2]+'" height="'+B[3]+'" rx="'+B[4]+'"/></clipPath><g clip-path="url(#'+id+')"><image href="'+apFile(k,n)+'" x="'+B[0]+'" y="'+B[1]+'" width="'+B[2]+'" height="'+B[3]+'" preserveAspectRatio="xMidYMid slice"/></g>'}}
