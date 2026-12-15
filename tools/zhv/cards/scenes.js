/* ===== 看图 extra scenes (Dec 2026): family tree, look-alikes, same-sound pairs, word partners ===== */
/* --- family tree: where each relative sits decides the word (堂 = father's brother's children, 表 = mother's side) --- */
(function(){
  var A=.78,K1=.64,K2=.5;
  var FT=[ /* key, word, look, options, scale */
    ['yeye','爷爷','old',{top:'#8d5a35'},A],['nainai','奶奶','oldw',{top:'#8e63c7'},A],
    ['waigong','外公','old',{top:'#2f8a4a',glasses:1},A],['waipo','外婆','oldw',{top:'#c0392b'},A],
    ['shushu','叔叔','man',{top:'#3f7fd0'},A],['gugu','姑姑','woman',{top:'#f2a516'},A],['baba','爸爸','man',{top:'#2c4570',tie:1},A],
    ['mama','妈妈','woman',{top:'#e0523f'},A],['jiujiu','舅舅','man',{top:'#4fa361'},A],['ayi','阿姨','woman',{top:'#f29bb8'},A],
    ['tanggege','堂哥','boy',{top:'#3f7fd0'},K1],['tangjie','堂姐','girl',{top:'#f2a516'},K1],['tangdi','堂弟','boy',{top:'#5fb2e8'},K2],['tangmei','堂妹','girl',{top:'#f29bb8'},K2],
    ['gege','哥哥','boy',{top:'#2c4570'},K1],['jiejie','姐姐','girl',{top:'#8e63c7'},K1],['didi','弟弟','boy',{top:'#4fa361'},K2],['meimei','妹妹','girl',{top:'#e0523f'},K2],
    ['biaoge','表哥','boy',{top:'#2f8a4a'},K1],['biaojie','表姐','girl',{top:'#c0392b'},K1],['biaodi','表弟','boy',{top:'#f2a516'},K2],['biaomei','表妹','girl',{top:'#5fb2e8'},K2]];
  FT.forEach(function(f){var o={face:'smile',y:0};for(var k in f[3])o[k]=f[3][k];
    sp('ft_'+f[0],f[1],f[4]*150,f[4]*250,function(){return E(0,0,40*f[4],6,'#000',0).replace('/>',' opacity=".1"/>')+kp(f[2],0,o,f[4])})});
  var P={yeye:[150,300],nainai:[270,300],waigong:[930,300],waipo:[1050,300],shushu:[70,530],gugu:[190,530],baba:[470,530],mama:[730,530],jiujiu:[1010,530],ayi:[1130,530],
    tanggege:[35,750],tangjie:[105,750],tangdi:[175,750],tangmei:[240,750],gege:[425,750],jiejie:[510,750],didi:[690,750],meimei:[765,750],
    biaoge:[955,750],biaojie:[1035,750],biaodi:[1100,750],biaomei:[1165,750]};
  function ln(a,b,c,d){return L(a,b,c,d,4,'#c9b896')}
  function bg(){var s=NR(-80,0,1360,760,'#f6f1e6')+NR(600,90,2,670,'#e6dcc6');
    s+=T(300,118,0,'Vaterseite',16,'#9a8a6a')+T(900,118,0,'Mutterseite',16,'#9a8a6a');
    /* grandparents → their children */
    s+=ln(150,235,270,235)+ln(210,235,210,345)+ln(70,345,470,345)+[70,190,470].map(function(x){return ln(x,345,x,385)}).join('');
    s+=ln(930,235,1050,235)+ln(990,235,990,345)+ln(730,345,1130,345)+[730,1010,1130].map(function(x){return ln(x,345,x,385)}).join('');
    /* parents → us; 叔叔 → 堂…; 舅舅 → 表哥/表姐; 阿姨 → 表弟/表妹 */
    s+=ln(470,465,730,465)+ln(600,465,600,585)+ln(425,585,765,585)+[425,510,600,690,765].map(function(x){return ln(x,585,x,615)}).join('');
    s+=ln(70,545,70,585)+ln(35,585,240,585)+[35,105,175,240].map(function(x){return ln(x,585,x,615)}).join('');
    s+=ln(1010,545,1010,585)+ln(955,585,1035,585)+[955,1035].map(function(x){return ln(x,585,x,615)}).join('');
    s+=ln(1130,545,1130,600)+ln(1100,600,1165,600)+[1100,1165].map(function(x){return ln(x,600,x,650)}).join('');
    s+=kheart(210,243,.8)+kheart(990,243,.8)+kheart(600,473,.8);
    /* 我 */
    s+='<circle cx="600" cy="682" r="66" fill="#f2c230" opacity=".25"/>'+G('translate(600 750)',kp('boy',0,{face:'smile',y:0,top:'#e0523f'},.58))+R(632,660,40,28,'#f2c230',8,2)+T(652,680,0,'我',18,K);
    return s}
  var items=Object.keys(P).map(function(k,i){return {id:'f'+i,s:'ft_'+k,x:P[k][0],y:P[k][1]}});
  SCENES.push({id:'familytree',place:'家谱',en:'Stammbaum · Verwandte',icon:'🌳',vb:[-15,72,1230,700],static:1,bg:bg,items:items,slots:[],spots:[],
    plan:['find','listen','name','find','tf','listen','find','type','name','listen','find','tone']});
})();

/* --- look-alikes side by side: you have to see the difference, not guess from the room --- */
(function(){
  function shelf(){var s=NR(0,0,1200,760,'#f4efe6')+NR(60,438,1080,16,'#c99560')+NR(60,454,1080,8,'#a87a4a')+NR(60,688,1080,16,'#c99560')+NR(60,704,1080,8,'#a87a4a');return s}
  function row(keys,y,sc){var out=[],n=keys.length;keys.forEach(function(k,i){if(SP[k])out.push({s:k,x:Math.round(150+i*(900/(n-1||1))),y:y,sc:sc||1})});return out}
  function mk(id,place,en,icon,r1,r2,s1,s2,bgf){var it=row(r1,438,s1).concat(row(r2,688,s2));it.forEach(function(o,i){o.id='l'+i});
    SCENES.push({id:id,place:place,en:en,icon:icon,vb:[0,190,1200,570],static:1,bg:bgf||shelf,items:it,slots:[],spots:[],
      plan:['find','find','listen','name','find','tf','listen','find','name','type','find','listen']})}
  mk('look_table','碗还是盘子','Ähnliche Dinge · Geschirr','🥣',['cup','bowl','plate','bottle','kettle','teapot'],['spoon','fork','knife','chopsticks','pot','pan'],1.8,1.8);
  mk('look_clothes','衣服比一比','Ähnliche Dinge · Kleidung','👕',['tshirt','shirt','sweater','coat','dress'],['skirt','jeans','trousers','shorts','sneakers','leathershoes','slippers'],.9,.9,
    function(){return NR(0,0,1200,760,'#f3eef6')+NR(60,438,1080,6,'#b9a8c8')+NR(60,688,1080,6,'#b9a8c8')});
  mk('look_ride','车比一比','Ähnliche Dinge · Fahrzeuge','🚗',['car','taxi','bus','truck'],['bicycle','motorbike','train','boat'],.75,.75,
    function(){return NR(0,0,1200,760,'#e8edf2')+NR(0,430,1200,30,'#8a9096')+NR(0,680,1200,30,'#8a9096')});
})();

/* --- same sound, different tone or character: tap the one you hear --- */
(function(){
  function bare(p){return (p||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zü]/gi,'').toLowerCase()}
  var byW={};Object.keys(SP).forEach(function(k){if(k.indexOf('v_')!==0)return;var w=SP[k].w;if(!w||!WORDS[w]||!WORDS[w].deck||isSent(w)||byW[w])return;byW[w]=k});
  var g={};Object.keys(byW).forEach(function(w){var b=bare(W(w).p);if(!b)return;(g[b]=g[b]||[]).push(w)});
  function tones(w){return (W(w).p||'').replace(/\s+/g,'').toLowerCase()}
  var pairs=[];Object.keys(g).sort().forEach(function(b){var ws=g[b].slice(),done={};ws.forEach(function(x,i){if(done[x])return;for(var j=i+1;j<ws.length;j++){var y=ws[j];if(!done[y]&&tones(x)!==tones(y)){done[x]=done[y]=1;pairs.push([x,y]);return}}})});  /* only pairs you can tell apart by ear */
  var per=4,n=Math.min(8,Math.floor(pairs.length/per));
  for(var s=0;s<n;s++){var seq=[];pairs.slice(s*per,s*per+per).forEach(function(p){seq.push([byW[p[0]]],[byW[p[1]]])});
    SCENES.push(cardScene({id:'sound'+(s+1),place:'同音不同字',de:'Gleicher Klang · '+(s+1),icon:'👂',seq:seq,bgc:'#eaf0f6',
      plan:['listen','listen','tone','listen','find','listen','tone','name','listen','type']}))}
})();

/* --- word partners: the measure word and the verbs that go with a thing --- */
var MWW={书:'本',词典:'本',杂志:'本',笔:'支',铅笔:'支',椅子:'把',伞:'把',雨伞:'把',刀:'把',钥匙:'把',桌子:'张',床:'张',纸:'张',照片:'张',票:'张',车票:'张',机票:'张',地图:'张',
  衣服:'件',衬衫:'件',外套:'件',毛衣:'件',礼物:'件',裤子:'条',裙子:'条',鱼:'条',狗:'只',猫:'只',鸟:'只',鸡:'只',鞋:'双',袜子:'双',筷子:'双',手套:'双',眼镜:'副',
  汽车:'辆',自行车:'辆',出租车:'辆',公共汽车:'辆',飞机:'架',树:'棵',花:'朵',房子:'座',楼:'座',山:'座',桥:'座',电脑:'台',电视:'台',冰箱:'台',空调:'台',
  手机:'部',电影:'部',信:'封',药:'片',蛋糕:'块',手表:'块',门:'扇',窗户:'扇',灯:'盏',河:'条',路:'条',马:'匹',牛:'头',猪:'头',大象:'头',帽子:'顶',
  包:'个',书包:'个',杯子:'个',碗:'个',苹果:'个',鸡蛋:'个',电话:'部',钱包:'个',行李箱:'个',医生:'位',老师:'位',学生:'个',朋友:'个',家:'个'};
var COLL={书:['看','读','借'],报纸:['看'],电视:['看'],电影:['看'],地图:['看'],菜单:['看'],苹果:['吃','洗'],面条:['吃','煮'],米饭:['吃'],饺子:['包','吃'],面包:['吃','烤'],
  水:['喝'],茶:['喝','泡'],咖啡:['喝'],牛奶:['喝'],啤酒:['喝'],汤:['喝'],药:['吃'],汽车:['开','修'],出租车:['打','坐'],自行车:['骑'],摩托车:['骑'],公共汽车:['坐'],
  飞机:['坐'],火车:['坐'],船:['坐'],马:['骑'],衣服:['穿','洗'],衬衫:['穿'],裤子:['穿'],裙子:['穿'],外套:['穿'],毛衣:['穿'],运动鞋:['穿'],鞋:['穿'],袜子:['穿'],
  帽子:['戴'],眼镜:['戴'],墨镜:['戴'],手套:['戴'],手表:['戴'],口罩:['戴'],围巾:['围'],领带:['系','打'],电话:['打','接'],门:['开','关'],窗户:['开','关'],灯:['开','关'],
  空调:['开','关'],电脑:['用'],钢琴:['弹'],吉他:['弹'],篮球:['打'],足球:['踢'],风筝:['放'],歌:['唱'],信:['写','寄'],照片:['拍'],牙:['刷'],头发:['剪','洗','梳'],
  房间:['打扫'],菜:['做','点'],车票:['买'],机票:['订','买'],护照:['办','带'],钱:['花','换','存'],伞:['打','带'],雨伞:['打','带'],椅子:['坐','搬'],沙发:['坐'],
  桌子:['擦','搬'],碗:['洗'],盘子:['洗'],筷子:['用'],杯子:['洗'],狗:['养','遛'],猫:['养'],花:['浇','种','送'],树:['种'],蛋糕:['切','做'],礼物:['送'],
  书包:['背'],包:['背'],行李箱:['拉'],作业:['做','写'],账单:['付'],鸡蛋:['煮'],床:['铺'],澡:['洗'],车:['开','修'],字:['写'],钥匙:['带','丢']};
var VDE={看:'sehen, lesen',读:'lesen',借:'leihen',吃:'essen',洗:'waschen',煮:'kochen',包:'einwickeln',烤:'backen, rösten',喝:'trinken',泡:'aufbrühen',开:'fahren, öffnen, einschalten',
  修:'reparieren',打:'schlagen, (Taxi) nehmen, spielen',坐:'sitzen, fahren mit',骑:'reiten, Rad fahren',穿:'anziehen (Kleidung, Schuhe)',戴:'tragen (Hut, Brille, Uhr)',
  围:'umlegen',系:'binden',接:'abnehmen (Telefon)',关:'schließen, ausschalten',用:'benutzen',弹:'spielen (Saiten, Tasten)',踢:'kicken',放:'steigen lassen',唱:'singen',
  写:'schreiben',寄:'schicken',拍:'fotografieren',刷:'putzen, bürsten',剪:'schneiden',梳:'kämmen',打扫:'putzen, sauber machen',做:'machen, kochen',点:'bestellen',
  买:'kaufen',订:'buchen',办:'beantragen',带:'mitnehmen',花:'ausgeben',换:'wechseln',存:'sparen, einzahlen',搬:'tragen, rücken',擦:'abwischen',养:'halten (Tier)',
  遛:'Gassi gehen',浇:'gießen',种:'pflanzen',送:'schenken',切:'schneiden',背:'auf dem Rücken tragen',拉:'ziehen',付:'bezahlen',铺:'machen (Bett)',丢:'verlieren'};
var COLLV=[];(function(){var s={};Object.keys(COLL).forEach(function(w){COLL[w].forEach(function(v){if(!s[v]){s[v]=1;COLLV.push(v)}})})})();
Object.keys(SP).forEach(function(k){var w=SP[k].w;if(w&&MWW[w]&&!MW[k])MW[k]=MWW[w]});
