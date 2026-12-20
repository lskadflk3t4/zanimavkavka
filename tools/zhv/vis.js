/* ===== 看图: what a picture really shows (tools/zhv/vis.py puts this file into apps/zhv.html) =====
   A card for 喂狗 also shows a dog, a card for 开车 a car. Nothing that can be seen in a picture may be offered as a wrong
   answer for it, and two cards where one shows the other's word do not go into the same picture.
   How: every sprite and drawing helper reports itself while a picture is drawn (vOf, vInst); on top of that come the words
   contained in the word itself (喂狗 → 狗) and the general words (苹果 → 水果). conf(a,b) – "could be mistaken" – now also
   says yes when a picture of one word shows the other, so every question that already asked conf() is covered.
   Works unchanged in Deutsch · Bilder and Русский · Картинки: words are looked up through the sprite keys. */
var VSTK=null,VK={},VD={},VW={},VKW=null,VREADY=0,VZH={},VZK={},VZL=[];
(function(){Object.keys(SP).forEach(function(k){var z=SP[k].w;if(!z)return;VZH[k]=z;if(!VZK[z]||(SP[VZK[z]].card&&!SP[k].card)){VZK[z]=k}});
  Object.keys(VZK).forEach(function(z){if(z.length<=4&&!/[。？！…，,.?!\s]/.test(z))VZL.push(z)})})();
/* general word → the things that count as one */
var VHYP={'水果':['苹果','香蕉','橙子','葡萄','西瓜','草莓','柠檬','梨','桃子','樱桃','芒果','菠萝','橘子'],'蔬菜':['洋葱','白菜','土豆','蘑菇','黄瓜','辣椒','茄子','西红柿','胡萝卜','菠菜','南瓜','玉米','大蒜'],
 '动物':['猫','狗','鸟','兔子','鸭','鹅','马','牛','猪','鸡','羊','驴','鱼','熊猫','老虎','大象','猴子','狮子','熊','蛇','狼','鹿'],'宠物':['猫','狗','兔子'],'饮料':['茶','咖啡','牛奶','果汁','啤酒','葡萄酒','水','可乐','汽水'],
 '家具':['桌子','餐桌','书桌','办公桌','椅子','沙发','床','衣柜','书架','床头柜','橱柜'],'桌子':['餐桌','书桌','办公桌'],'床':['病床'],'树':['松树','苹果树'],'植物':['花','树','松树','苹果树','草'],
 '车':['汽车','出租车','巴士','货车','公共汽车','卡车','自行车','摩托车','火车'],'汽车':['出租车'],'交通工具':['汽车','出租车','巴士','货车','自行车','摩托车','火车','飞机','船','地铁'],
 '衣服':['T恤衫','衬衫','毛衣','外套','连衣裙','裙子','牛仔裤','裤子','短裤','大衣','西装'],'裤子':['牛仔裤','短裤'],'鞋':['拖鞋','皮鞋','运动鞋','靴子'],'鞋子':['拖鞋','皮鞋','运动鞋','靴子'],
 '钱':['纸币','人民币','美元','欧元','硬币','现金'],'纸币':['人民币','美元','欧元'],'现金':['纸币','硬币','人民币'],'包':['书包','购物袋','行李箱','钱包'],'灯':['台灯','路灯'],'钟':['闹钟'],'书':['词典'],
 '人':['男人','女人','男孩','女孩','孩子','老人','爸爸','妈妈','爷爷','奶奶','医生','老师','学生','警察','服务员'],'孩子':['男孩','女孩','弟弟','妹妹','儿子','女儿'],'大人':['男人','女人'],
 '餐具':['碗','盘子','筷子','叉子','勺子','刀子'],'肉':['牛肉','猪肉','鸡肉','羊肉'],'食物':['面包','蛋糕','面条','米饭','鸡蛋'],'楼':['高楼']};
/* drawing helpers and the things people hold: what they show */
var VFN={bookI:['书'],kbook:['书'],cupI:['杯子'],tableI:['桌子'],stoolI:['凳子'],bedI:['床'],sunI:['太阳'],zsun:['太阳'],moonI:['月亮'],winI:['窗户'],doorI:['门'],clockI:['钟'],kclock:['钟'],kphone:['手机'],klap:['电脑'],
 kgift:['礼物'],kmoney:['钱','纸币'],knote:['钱','纸币'],note:['钱','纸币'],kcoin:['硬币','钱'],coin:['硬币','钱'],kkey:['钥匙'],klock:['锁'],kmap:['地图'],kfire:['火'],kcal:['日历'],kdoc:['文件'],kbulb:['灯'],kflag:['旗子'],ktrophy:['奖杯'],
 menuI:['菜单'],waterI:['水'],beerI:['啤酒'],billI:['账单'],cardI:['信用卡'],taxiI:['出租车','汽车'],zcat:['猫'],pig:['猪'],zmtn:['山'],zpine:['松树','树'],ztrunk:['树'],sink:['水槽','洗手池'],chiliI:['辣椒'],vegI:['蔬菜'],
 zbox:['箱子','盒子'],zparcel:['包裹'],zvan:['货车'],flower:['花'],zhouse:['房子'],zroad:['马路','路'],zrain:['雨'],zgrass:['草'],zleaf:['叶子'],kstar:['星星'],bldg:['楼'],bld:['楼'],zbld:['楼'],kbld:['楼'],peanutI:['花生']};
var VPROP={book:['书'],closedbook:['书'],cup:['杯子'],mug:['杯子'],phone:['手机','电话'],bowl:['碗'],pan:['平底锅'],umbrella:['伞'],umbrellaUp:['伞'],bag:['包'],guitar:['吉他'],camera:['照相机','相机'],ball:['足球','球'],kettle:['水壶'],
 money:['钱','纸币'],kite:['风筝'],basket:['篮子'],paper:['报纸'],broom:['扫帚'],pen:['笔'],brush:['牙刷'],card:['信用卡'],chop:['筷子'],tray:['盘子'],rod:['鱼竿'],chalk:['粉笔'],food:['饭']};
var VWHO={man:['男人'],woman:['女人'],lady:['女人'],girl:['女孩','孩子'],boy:['男孩','孩子'],old:['老人'],oldw:['老人'],doc:['医生'],police:['警察'],waiter:['服务员'],worker:['工人'],student:['学生'],boss:['老板']};
function vNoteZ(a){if(VSTK&&a)for(var i=0;i<a.length;i++)VSTK['z:'+a[i]]=1}
(function(){Object.keys(VFN).forEach(function(n){try{eval('if(typeof '+n+'==="function"){var f0='+n+';'+n+'=function(){vNoteZ(VFN.'+n+');return f0.apply(this,arguments)}}')}catch(e){}});
  var person0=person;person=function(o){if(VSTK){VSTK['z:人']=1;if(o&&o.prop)vNoteZ(VPROP[o.prop])}return person0.apply(this,arguments)};
  var kp0=kp;kp=function(who){if(VSTK)vNoteZ(VWHO[who]);return kp0.apply(this,arguments)}})();
function vInit(){if(VREADY)return;VREADY=1;Object.keys(SP).forEach(function(k){var s=SP[k],d=s.d;if(typeof d!=='function')return;s.d=function(){if(VSTK)VSTK[k]=1;return d.apply(this,arguments)}})}
function vTrace(f){vInit();var keep=VSTK,got;VSTK={};try{f()}catch(e){}got=VSTK;VSTK=keep;return got}
/* notes → Chinese words (with the general words and the words inside the word) → the words of this drill */
function vWords(got,zown,lex){var Z={},out={},n,z;for(n in got){z=n.indexOf('z:')===0?n.slice(2):VZH[n];if(z)Z[z]=1}
  if(zown){Z[zown]=1;if(lex&&zown.length>1&&zown.length<=6&&!/[。？！…，,.?!]/.test(zown))VZL.forEach(function(x){if(x!==zown&&zown.indexOf(x)>=0)Z[x]=1})}
  for(var pass=0;pass<2;pass++)Object.keys(VHYP).forEach(function(g){if(!Z[g]&&VHYP[g].some(function(m){return Z[m]}))Z[g]=1});
  for(z in Z){var k=VZK[z],w=k&&SP[k]?SP[k].w:'';if(w)out[w]=1}return out}
/* everything one sprite or card shows (its own word included) */
function vOf(k){if(VK[k])return VK[k];var s=SP[k];if(!s)return VK[k]={};var got=vTrace(function(){s.d(s.c)}),o=vWords(got,VZH[k],1),d=vWords(got,VZH[k],0);if(s.w){o[s.w]=1;d[s.w]=1}VD[k]=d;return VK[k]=o}
/* only what is really drawn (and what it is a kind of): used to decide whether a thing can be asked for at all */
function vDrawn(e){if(e.t==='person'){if(!e._vd)e._vd=vWords(vTrace(function(){renderPerson(e)}),null,0);return e._vd}if(!SP[e.key])return {};vOf(e.key);return VD[e.key]}
/* a thing that is also drawn inside another thing of the same picture (a book in someone's hand, the dog on the 喂狗 card) is not asked for:
   tapping the other one would count as wrong. It stays in the picture and in Erkunden. */
function vAmb(inst){var L=inst.els.filter(function(e){return e.box!==undefined||e.t==='person'||e.t==='sp'});L.forEach(function(e){if(e.t!=='sp'||!e.uniq||!e.word)return;
    if(L.some(function(x){return x!==e&&x.word!==e.word&&vDrawn(x)[e.word]})){e.uniq=false;e.amb=1}});return inst}
/* everything in the whole picture, drawn background and what people hold included */
function vInst(inst){if(inst._vis)return inst._vis;var o=vWords(vTrace(function(){renderScene(inst)}),null);
  inst.els.forEach(function(e){if(e.t==='sp'&&SP[e.key]){var m=vOf(e.key);for(var w in m)o[w]=1}if(e.word)o[e.word]=1;if(e.t==='person'&&e.actW){var za=ACTS[e.act]&&e.act.split('_')[0];if(za)VZL.forEach(function(x){if(x!==za&&za.indexOf(x)>=0&&VZK[x]&&SP[VZK[x]]&&SP[VZK[x]].w)o[SP[VZK[x]].w]=1})}});
  return inst._vis=o}
/* does a picture of word a show word b? */
function vShows(a,b){var m=VW[a];if(m===undefined){if(!VKW){VKW={};Object.keys(SP).forEach(function(k){var w=SP[k].w;if(w)(VKW[w]=VKW[w]||[]).push(k)})}
    var ks=VKW[a];if(!ks)m=null;else{m={};ks.forEach(function(k){var o=vOf(k);for(var w in o)m[w]=1});delete m[a]}VW[a]=m}
  return !!(m&&m[b])}
var conf0=conf;conf=function(a,b){return conf0(a,b)||(!!a&&!!b&&a!==b&&(vShows(a,b)||vShows(b,a)))};
var generateV=generate;generate=function(a,b,c){return vAmb(generateV(a,b,c))};
