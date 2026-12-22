/* ===== 看图: finished pictures on the activity cards, part 2 (last): see part 1 ===== */
var apTurn=function(){};
(function(){var L=typeof RUS!=='undefined'?'r':typeof DEMAP!=='undefined'?'d':'z';
  function tl(s){return String(s).replace(/[.?!,;:„“«»—"]/g,'').split(/\s+/).filter(Boolean)}
  Object.keys(APC).forEach(function(k){var a=APC[k],s=SP[k];if(!s||a.b||a.o&&L!=='z')return;s.d0=s.d;s.d=apPic(k);s._clip=1;s.pic=1;
    if(L==='z'){s.sent=a.z;s.tiles=a.t.slice();s.de=a.d}else{s.sent=a[L];s.tiles=tl(a[L]);s.de='';s.say=0}});
  /* a drawn card that is made again after the words were renamed must not keep its Chinese sentence in the German and Russian drills */
  if(L!=='z')Object.keys(SP).forEach(function(k){var s=SP[k];if(!s.card||!/[一-鿿]/.test(s.sent||''))return;s.sent=L==='d'?s.de||'':RUS[s.de]||'';s.tiles=tl(s.sent);s.de='';s.say=0});
  /* "both" in the table: the drawing and the finished picture take turns, each with its own sentence. Every new picture page is the next turn
     (counted in S.apt); half of these cards start with the drawing. What both versions show is never offered as a wrong answer. */
  var B=Object.keys(APC).filter(function(k){return APC[k].b&&SP[k]&&!(APC[k].o&&L!=='z')}),F=['sent','tiles','de','say'];
  function set(k){var s=SP[k];s._t=((S&&S.apt||0)+s._h)%2;var v=s._t?s._new:s._old;F.forEach(function(f){s[f]=v[f]})}
  B.forEach(function(k){var a=APC[k],s=SP[k],d0=s.d0=s.d,d1=apPic(k),h=0,i;for(i=0;i<k.length;i++)h+=k.charCodeAt(i);s._h=h;s._old={};F.forEach(function(f){s._old[f]=s[f]});
    s._new=L==='z'?{sent:a.z,tiles:a.t.slice(),de:a.d,say:s.say}:{sent:a[L],tiles:tl(a[L]),de:'',say:0};if(!s._old.sent)s._old=s._new;s.pic=1;
    s.d=function(){var x=d0.apply(this,arguments),y=d1();return s._t?y:x};set(k)});
  /* "alt" in the table: a card with two finished pictures (a scene and a portrait on 表情); they take turns in the same way */
  Object.keys(APC2).forEach(function(k){var a=APC2[k],s=SP[k];if(!s||APC[k].o&&L!=='z')return;   /* Chinese only: both pictures only there */
    var d0=s.d,d1=apPic(k,2),h=0,i;for(i=0;i<k.length;i++)h+=k.charCodeAt(i);s._h=h;s._old={};F.forEach(function(f){s._old[f]=s[f]});
    s._new=L==='z'?{sent:a.z,tiles:a.t.slice(),de:a.d,say:s.say}:{sent:a[L],tiles:tl(a[L]),de:'',say:0};s.d=function(){var x=d0.apply(this,arguments),y=d1();return s._t?y:x};B.push(k);set(k)});
  apTurn=function(){if(!S)return;S.apt=((S.apt||0)+1)%2;B.forEach(set)};
  /* loose pieces (not cards): the picture without background instead of the drawing */
  Object.keys(APCUT).forEach(function(k){var s=SP[k],b=APCUT[k],d0=s&&s.d;if(!s)return;s.pic=1;if(b[1]>s.bh)s.bh=b[1];s.d=function(){d0.apply(this,arguments);
    return '<image href="'+apFile('s_'+k)+'" x="'+(-b[0]/2)+'" y="'+(-b[1])+'" width="'+b[0]+'" height="'+b[1]+'"/>'}});
  var all0=ftAll;ftAll=function(){return all0().concat(Object.keys(APC).filter(function(k){return !(APC[k].o&&L!=='z')}).map(function(k){return apFile(k)}),Object.keys(APC2).map(function(k){return apFile(k,2)}),Object.keys(APCUT).map(function(k){return apFile('s_'+k)}),Object.keys(APFT).map(function(k){return APB+'ft_'+k+'.webp'}))}})();
var openSceneAp=openScene;openScene=function(id,m,t,seed){var i=CUR&&CUR.view==='scene'&&CUR.inst;if(!(i&&i.scene.id===id&&(seed==null||seed===i.seed)))apTurn();return openSceneAp.apply(this,arguments)};
var teachPictureAp=teachPicture;teachPicture=function(){apTurn();return teachPictureAp.apply(this,arguments)};
/* the cards of the page 表情 keep the size of the drawn faces for laying out the page (so the fixed pictures stay as they were);
   the whole picture can be tapped */
var generateAp=generate;generate=function(){var inst=generateAp.apply(this,arguments);
  inst.els.forEach(function(e){var s=e.t==='sp'&&SP[e.key];if(s&&s.face&&s.pic&&e.box){var c=e.sc||1;e.box=[e.x-100*c,e.y-227*c,200*c,231*c]}});return inst};
/* the small loose things in the fridge, the cupboard, the suitcase … (q_…) are cut from the drawing of a card: always from the drawing, never from its picture */
var wStripAp=wStrip;wStrip=function(k){var o=SP[k];if(!o||!o.d0||WSC[k])return wStripAp(k);
  var d=o.d,d0=o.d0;o.d=function(){if(VSTK)VSTK[k]=1;return d0.apply(this,arguments)};try{return wStripAp(k)}finally{o.d=d}};
