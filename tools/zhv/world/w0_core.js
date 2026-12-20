/* ===== 看图 · Dec 2026: richer pictures =====
   1 things from the word cards live in the rooms: every card drawing without its background is a sprite (q_<family>_<name>),
     with the card's own sentence, tiles and translation;
   2 people: new figure (two eyes, brows, more hair, patterns), moods you can read off the face (怎么了？);
   3 look inside: fridge, cupboard, wardrobe, suitcase and toolbox open as pictures of their own;
   4 level: the rooms can show only HSK 1–3, 4–5 or 6–9 words (S.set.band);
   5 depth: wall and floor shading, window light. Built by tools/zhv/world.py; card outlines in world.boxes.json. */
var WB=/*@@BOXES@@*/{};
var WFAM={kt:64,fv:58,fd:56,cw:118,hm:120,tl:72,vh:100,ct:190,zoo:120,pl:150,tv:110,buy:105,ss:105,m:95,sh:70},WPPL=.84;
var WOV={kt_oven:104,kt_dishwasher:104,kt_hood:150,kt_blender:84,hm_aircon:92,hm_elevator:230,hm_coatrack:190,hm_vanity:150,hm_shoecab:100,hm_mailbox:150,hm_sheet:110,hm_bathmat:60,hm_showergel:62,hm_showercap:110,hm_keyrack:70,hm_storagebox:70,hm_hook:90,hm_umbstand:90,
 tl_ladder:170,tl_mower:100,tl_tyre:80,tl_pump:110,vh_tram:112,vh_ship:120,vh_jam:120,vh_accident:90,vh_cablecar:150,vh_subway:120,vh_heli:84,pl_rose:84,pl_chrys:92,pl_lotus:52,pl_moss:60,pl_fern:80,pl_cactus:100,zoo_bee:44,zoo_mouse:60,zoo_snake:60,
 cw_strawhat:44,cw_sunhat:40,cw_bowtie:34,cw_sandals:34,cw_flipflops:40,cw_canvas:40,cw_rainboots:70,tv_ticketmachine:170,tv_timetable:120,tv_lostfound:140,tv_baggageclaim:120,tv_exit:110,tv_visa:60,tv_ticket:40,tv_souvenir:90,tv_luggage:100,tv_hardseat:90,
 buy_card:36,buy_parcel:70,buy_gift:70,buy_promo:130,m_sale:70,m_price:60,m_receipt:70,m_coupon:44,m_change:50,m_cart:110,ss_notebook:60,ss_camera:44,ss_world:80,ss_email:80,hp_er:150,fd_breakfast:66,fd_lunch:66,fd_dinner:66,bd_beard:120,bd_face:120,bd_mouth:120};
var WSC={};
function wStrip(k){if(WSC[k])return WSC[k];var o=SP[k],s=o.d(o.c||undefined),FR='<rect x="-118" y="-288" width="236" height="282" rx="16"/></clipPath>';
  for(var n=0;n<2;n++)if(s.indexOf('<clipPath')===0&&s.indexOf(FR)>0&&s.indexOf(FR)<60){s=s.slice(s.indexOf('>',s.indexOf('<g clip-path'))+1,s.lastIndexOf('</g>'))}
  s=s.replace(/<rect x="-118" y="[-\d.]+" width="236"[^>]*\/>/g,'')
   .replace(/<path d="M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)"[^>]*\/>/g,function(m,a,b,c,d){return (b===d&&Math.abs(c-a)>=160)||(a===c&&Math.abs(d-b)>=270)?'':m})
   .replace(/<circle cx="-?[\d.]+" cy="-?[\d.]+" r="2" fill="#c9b48e"[^>]*\/>/g,'')
   .replace(/<rect x="-100" y="-70" width="200" height="52" rx="10" fill="#d9a86a"[^>]*\/>/,'');
  return WSC[k]=s}
window.__zhvStrip=wStrip;
function wThick(s,sc){if(sc>=.7)return s;var f=Math.min(2.4,.8/sc);return s.replace(/stroke-width="([\d.]+)"/g,function(m,v){return 'stroke-width="'+(+v*f).toFixed(2)+'"'})}
Object.keys(WB).forEach(function(k){var c=SP[k];if(!c||!c.card)return;var b=WB[k],nm=k.slice(2),fam=nm.split('_')[0],h=WOV[nm]||(b[4]?0:WFAM[fam]),s=h?h/Math.max(b[3],b[2]*.75):b[4]?WPPL:Math.min(WPPL,120/Math.max(b[3],b[2]*.75)),qk='q_'+nm;
  SP[qk]={k:qk,w:c.w,bw:Math.round(b[2]*s),bh:Math.round(b[3]*s),c:null,card:1,vg:1,sent:c.sent,de:c.de,tiles:c.tiles,say:c.say,
    d:function(){return G('scale('+s.toFixed(3)+') translate('+(-(b[0]+b[2]/2)).toFixed(1)+' '+(-(b[1]+b[3])).toFixed(1)+')',wThick(wStrip(k),s))}}});

/* ---------- people ---------- */
person=function(o){
  var ps=POSES[o.pose||'stand'],A=o.af||ps.a,B=o.ab||ps.b,LF=ps.lf,LB=ps.lb;
  var TH=34,SH=33,UA=29,FA=26,TW=36,TO=56,HR=o.kid?20:17;
  var lf=limb([0,0],TH,LF[0],SH,LF[1]),lb=limb([0,0],TH,LB[0],SH,LB[1]);
  var hipY=ps.sit?-(o.seat||40):-Math.max(lf[2][1],lb[2][1])-6;
  function off(l){return l.map(function(p){return [p[0],p[1]+hipY]})}
  lf=off(lf);lb=off(lb);
  var lean=(ps.lean||0)+(o.old&&!ps.sit?4:0),sx=Math.sin(lean*Math.PI/180)*TO,shY=hipY-TO,shX=sx;
  var af=limb([shX+2,shY+8],UA,A[0],FA,A[1]),ab=limb([shX-2,shY+8],UA,B[0],FA,B[1]);
  var skin=o.skin||SKINS[0],top=o.top||'#4f86c6',bot=o.bottom||'#4a5560',shoe=o.shoes||'#3d3732';
  var topD=shade(top,-0.18),botD=shade(bot,-0.2),coat=o.coat,shorts=o.shorts||(o.kid&&!o.female);
  var hx=shX+3,hy=shY-HR-3,s='';
  function leg(l,c,sh){var q=poly([l[0],l[1],l[2]],13,c);if(shorts)q=poly([l[0],l[1]],13,c)+poly([l[1],l[2]],10,sh);return q}
  s+=leg(lb,botD,shade(skin,-0.1))+E(lb[2][0]+5,lb[2][1]+2,9,5,shade(shoe,-0.2));
  s+=poly([ab[0],ab[1]],11,coat?'#e4e6e2':topD)+poly([ab[1],ab[2]],10,o.sleeve==='short'?shade(skin,-0.08):(coat?'#e4e6e2':topD))+C(ab[2][0],ab[2][1],5,shade(skin,-0.08),2);
  s+=leg(lf,bot,skin)+E(lf[2][0]+5,lf[2][1]+2,9,5,shoe)+NE(lf[2][0]+7,lf[2][1],4,1.4,'#fff',.25);
  var tx=shX,tpath='M'+(tx-TW/2+4)+' '+(shY)+'Q'+tx+' '+(shY-6)+' '+(tx+TW/2-4)+' '+shY+'L'+(TW/2-1)+' '+(hipY+4)+'L'+(-TW/2+1)+' '+(hipY+4)+'Z';
  var skirt=o.female&&!ps.sit&&o.pose!=='run'&&!coat;
  if(skirt)s+=P('M'+(-TW/2+1)+' '+(hipY-6)+'L'+(TW/2-1)+' '+(hipY-6)+'L'+(TW/2+9)+' '+(hipY+30)+'L'+(-TW/2-9)+' '+(hipY+30)+'Z',o.dress?top:bot);
  s+=P(tpath,coat?'#f4f5f2':top);
  if(!coat){s+=NF('M'+(tx-TW/2+4)+' '+(shY+1)+'L'+(tx-TW/2+11)+' '+(shY-1)+'L'+(-TW/2+8)+' '+(hipY+3)+'L'+(-TW/2+2)+' '+(hipY+3)+'Z','#000',.1);
    if(o.pat==='stripe')for(var yy=shY+12;yy<hipY-2;yy+=11)s+=L(tx-TW/2+3,yy,tx+TW/2-3,yy,3,shade(top,.35));
    else if(o.pat==='dots')for(var d1=0;d1<6;d1++)s+=NE(tx-9+(d1%3)*9,shY+16+Math.floor(d1/3)*16,2.2,2.2,'#fff',.8);
    else if(o.pat==='collar')s+=P('M'+(tx-2)+' '+(shY-2)+'l8 9l6-9',shade(top,.4),1.6);
    else if(o.pat==='hood')s+=PL('M'+(tx+2)+' '+(shY+2)+'l2 14M'+(tx+9)+' '+(shY+2)+'l-1 14',1.6,'#fff')+R(tx-6,hipY-16,18,10,topD,3,1.4);
    if(!skirt&&!ps.sit)s+=NR(-TW/2+2,hipY+1,TW-4,3,shade(bot,-.35))}
  if(coat){s+=P('M'+(-TW/2+1)+' '+(hipY)+'L'+(TW/2-1)+' '+hipY+'L'+(TW/2+4)+' '+(hipY+(ps.sit?8:34))+'L'+(-TW/2-4)+' '+(hipY+(ps.sit?8:34))+'Z','#f4f5f2')+L(tx+2,shY+2,1,hipY+(ps.sit?6:30),2,'#c9ccc6');
    s+=NR(tx-6,shY+2,12,14,top);}
  if(o.apron)s+=P('M'+(tx-12)+' '+(shY+16)+'L'+(tx+15)+' '+(shY+16)+'L'+(TW/2+3)+' '+(hipY+24)+'L'+(-TW/2+6)+' '+(hipY+24)+'Z',o.apron);
  if(o.tie)s+=P('M'+(tx+1)+' '+(shY+2)+'l4 4l-2 20l-3 4l-3-4l2-20z',o.tie,1.6);
  /* head */
  s+=R(hx-5,shY-8,10,10,skin,3,2);
  var hair=o.hair||'#3b2b22',hs=o.hs||'short';
  if(o.old&&!o.hair)hair='#cfcfcf';
  if(hs==='long'||hs==='bob'||hs==='curly')s+=P('M'+(hx-HR-3)+' '+(hy+(hs==='long'?20:10))+'Q'+(hx-HR-7)+' '+(hy-HR-2)+' '+(hx-2)+' '+(hy-HR-3)+'L'+(hx-2)+' '+(hy+(hs==='long'?20:12))+'Z',shade(hair,-.15));
  s+=C(hx,hy,HR,skin)+NE(hx-HR+5,hy+3,3,4.5,shade(skin,-.12));
  var cap='M'+(hx-HR-1)+' '+(hy+4)+'Q'+(hx-HR-3)+' '+(hy-HR-3)+' '+(hx+2)+' '+(hy-HR-2)+'Q'+(hx+HR+2)+' '+(hy-HR+2)+' '+(hx+HR)+' '+(hy-4)+'Q'+(hx+3)+' '+(hy-9)+' '+(hx-5)+' '+(hy-2)+'Z';
  if(hs==='long')s+=P('M'+(hx-HR-2)+' '+(hy+18)+'Q'+(hx-HR-6)+' '+(hy-HR-4)+' '+(hx+2)+' '+(hy-HR-3)+'Q'+(hx+HR+3)+' '+(hy-HR)+' '+(hx+HR)+' '+(hy-3)+'Q'+(hx+4)+' '+(hy-8)+' '+(hx-4)+' '+(hy-3)+'L'+(hx-6)+' '+(hy+20)+'Z',hair);
  else if(hs==='bun')s+=C(hx-HR+2,hy-HR+3,8,hair)+P(cap,hair);
  else if(hs==='pony')s+=P('M'+(hx-HR+1)+' '+(hy-6)+'q-16 6-12 26q2-14 4-20z',hair)+P(cap,hair);
  else if(hs==='bob')s+=P('M'+(hx-HR-2)+' '+(hy+12)+'Q'+(hx-HR-5)+' '+(hy-HR-4)+' '+(hx+2)+' '+(hy-HR-3)+'Q'+(hx+HR+3)+' '+(hy-HR)+' '+(hx+HR)+' '+(hy-2)+'Q'+(hx+6)+' '+(hy-10)+' '+(hx-3)+' '+(hy-4)+'L'+(hx-5)+' '+(hy+12)+'Z',hair);
  else if(hs==='curly'){s+=P(cap,hair);for(var ci=0;ci<6;ci++){var ca=(200+ci*28)*Math.PI/180;s+=C(hx+Math.cos(ca)*(HR-1),hy+Math.sin(ca)*(HR-1),6,hair,1.6)}}
  else if(hs==='spiky')s+=P('M'+(hx-HR-1)+' '+(hy+4)+'L'+(hx-HR-3)+' '+(hy-10)+'l6-2l-2-9l8 3l1-9l7 5l5-7l4 9l7-2l-2 9q0 4-2 5Q'+(hx+3)+' '+(hy-9)+' '+(hx-5)+' '+(hy-2)+'Z',hair);
  else if(hs==='bald')s+=P('M'+(hx-HR)+' '+(hy+2)+'Q'+(hx-HR-2)+' '+(hy-8)+' '+(hx-HR+5)+' '+(hy-10)+'L'+(hx-8)+' '+(hy+2)+'Z',hair);
  else s+=P('M'+(hx-HR-1)+' '+(hy+5)+'Q'+(hx-HR-2)+' '+(hy-HR-4)+' '+(hx+3)+' '+(hy-HR-2)+'Q'+(hx+HR+3)+' '+(hy-HR+3)+' '+(hx+HR-1)+' '+(hy-5)+'Q'+(hx+5)+' '+(hy-11)+' '+(hx-6)+' '+(hy-4)+'L'+(hx-7)+' '+(hy+6)+'Z',hair);
  /* face: three-quarter view, eyes at ex1 (far) and ex2 (near) */
  var face=o.face||'smile',ex1=hx+2,ex2=hx+11,ey=hy,BR=shade(hair==='#cfcfcf'?'#8a8a8a':hair,-.1),mx=hx+7,my=hy+8;
  function eyes(k){if(k==='shut')return PL('M'+(ex1-2.5)+' '+ey+'q2.5 2.5 5 0M'+(ex2-2.5)+' '+ey+'q2.5 2.5 5 0',1.8);if(k==='arc')return PL('M'+(ex1-2.5)+' '+(ey+1)+'q2.5-3.5 5 0M'+(ex2-2.5)+' '+(ey+1)+'q2.5-3.5 5 0',1.8);
    if(k==='wide')return C(ex1,ey,3,'#fff',1.2)+C(ex2,ey,3.4,'#fff',1.2)+NE(ex1+.5,ey,1.5,1.5,K)+NE(ex2+.5,ey,1.7,1.7,K);
    if(k==='down')return NE(ex1,ey+1.5,1.7,1.4,K)+NE(ex2,ey+1.5,2,1.6,K);
    return NE(ex1,ey,1.8,2.5,K)+NE(ex2,ey,2.1,2.8,K)+NE(ex2+.7,ey-1,.7,.7,'#fff')}
  function brows(k){var y=ey-7;if(k==='angry')return PL('M'+(ex1-3)+' '+(y-2)+'l6 3M'+(ex2+3.5)+' '+(y-2)+'l-6 3',2,BR);if(k==='sad')return PL('M'+(ex1-3)+' '+(y+1)+'l6-3M'+(ex2+3.5)+' '+(y+1)+'l-6-3',1.8,BR);
    if(k==='up')return PL('M'+(ex1-3)+' '+(y-2)+'q3-3 6 0M'+(ex2-3)+' '+(y-2)+'q3-3 6 0',1.6,BR);return PL('M'+(ex1-3)+' '+y+'q3-1.5 6 0M'+(ex2-3)+' '+y+'q3-1.5 6 0',1.5,BR)}
  var EX={smile:['dot','n','M'+(mx-5)+' '+(my-1)+'q5 5 10 0'],open:['dot','up',0],sad:['dot','sad','M'+(mx-4)+' '+(my+2)+'q4-4 9 0'],cry:['shut','sad','M'+(mx-4)+' '+(my+2)+'q4-4 9 0'],sleep:['shut','n','M'+(mx-2)+' '+my+'l5 0'],
    flat:['dot','n','M'+(mx-3)+' '+my+'l7 0'],angry:['dot','angry','M'+(mx-4)+' '+(my+2)+'q4-3 9 0'],shock:['wide','up',0],shy:['down','n','M'+(mx-3)+' '+my+'q3 2 6 0'],tired:['shut','sad',0],
    worry:['dot','sad','M'+(mx-4)+' '+my+'q2-2 4 0t5 0'],laugh:['arc','up',1],proud:['arc','n','M'+(mx-5)+' '+(my-1)+'q5 5 10 0'],moved:['wide','sad','M'+(mx-4)+' '+(my-1)+'q4 4 9 0']}[face]||['dot','n','M'+(mx-3)+' '+my+'l7 0'];
  s+=eyes(EX[0])+brows(EX[1]);
  if(o.old)s+=PL('M'+(ex2+4)+' '+(ey+3)+'l3 1M'+(mx-7)+' '+(my+3)+'q-2 2 0 4',1,'#9a7a66');
  if(EX[2]===0)s+=E(mx+1,my+1,face==='tired'?4:3.4,face==='shock'?5:4.2,'#a8443a',1.6);
  else if(EX[2]===1)s+=P('M'+(mx-5)+' '+(my-2)+'q5 9 11 0z','#a8443a',1.6)+NR(mx-2,my-2,6,2,'#fff');
  else s+=PL(EX[2],2);
  s+=PL('M'+(hx+HR-3)+' '+(hy+2)+'q3 2 0 4',1.4,shade(skin,-.25));
  if(face==='cry'||face==='moved')s+=NF('M'+(ex2+1)+' '+(ey+3)+'q-3 6 0 8q3-2 0-8z','#5fb2e8');
  if(face!=='sleep'&&face!=='tired')s+=NE(ex2+1,ey+6,face==='shy'?5:3.4,face==='shy'?3:2.2,'#f0705a',face==='shy'?.7:.4)+(face==='shy'?NE(ex1-1,ey+6,3.5,2.5,'#f0705a',.6):'');
  if(face==='angry')s+=NE(hx+2,hy,HR-1,HR-1,'#e0523f',.14);
  if(o.glasses)s+=C(ex2,ey,5,'none',1.6)+C(ex1,ey,4.4,'none',1.6)+L(ex1-4.4,ey-1,hx-HR+3,ey-3,1.4);
  if(o.beard)s+=P('M'+(hx-2)+' '+(hy+9)+'q8 12 16 0q0 12-8 13q-8-1-8-13z',hair,1.6);
  if(o.hat==='chef')s+=P('M'+(hx-12)+' '+(hy-HR+4)+'l0-10q-6-12 6-14q6-10 14-2q12-2 8 12l-2 14z','#fff');
  else if(o.hat==='cap')s+=P('M'+(hx-HR)+' '+(hy-8)+'q2-16 20-14q8 2 6 14z',o.capc||'#2c4570')+P('M'+(hx+8)+' '+(hy-8)+'l16 0l-2 3l-14 0z',o.capc||'#2c4570')+C(hx+4,hy-16,2.4,'#f2c230',1.2);
  else if(o.hat==='straw')s+=E(hx+2,hy-10,HR+12,4,'#e9cf8a')+P('M'+(hx-11)+' '+(hy-11)+'q1-14 13-14q12 0 12 14z','#e9cf8a');
  else if(o.hat==='nurse')s+=P('M'+(hx-10)+' '+(hy-14)+'l2-10l18 0l2 10z','#fff')+NR(hx-1,hy-22,4,8,'#e0523f')+NR(hx-3,hy-20,8,4,'#e0523f');
  else if(o.hat==='helmet')s+=P('M'+(hx-HR-1)+' '+(hy-4)+'q0-18 18-18q18 0 18 18z',o.capc||'#e0523f');
  s+=poly([af[0],af[1]],11,coat?'#f4f5f2':top)+poly([af[1],af[2]],10,o.sleeve==='short'?skin:(coat?'#f4f5f2':top));
  var hand=af[2],ang=A[0]+A[1];
  if(o.prop)s+=G('translate('+hand[0].toFixed(1)+' '+hand[1].toFixed(1)+')',PROPS[o.prop]?PROPS[o.prop](ang,o):'');
  s+=C(hand[0],hand[1],5.2,skin,2);
  if(o.prop2)s+=G('translate('+ab[2][0].toFixed(1)+' '+ab[2][1].toFixed(1)+')',PROPS[o.prop2]?PROPS[o.prop2](B[0]+B[1],o):'');
  return s};
/* more variety in who turns up */
var look0=look;look=function(role,rnd){var o=look0(role,rnd),r=ROLES[role]||{},q=rnd();
  if(!r.old&&!o.hat){if(o.female)o.hs=pick(['long','bun','pony','bob','curly','bob'],rnd);else if(q<.3)o.hs=pick(['spiky','curly'],rnd)}
  if(!r.top&&!o.coat&&!o.apron&&!o.tie)o.pat=pick([null,null,'stripe','dots','collar','hood'],rnd);
  if(o.female&&!r.bottom&&rnd()<.3)o.dress=1;if(r.old&&!o.female&&rnd()<.4)o.beard=1;if(r.old&&rnd()<.5)o.glasses=1;if(r.beard)o.beard=1;return o};
['叔叔:m','阿姨:f','客人','邻居','顾客','同学:s','丈夫:m','妻子:f','外公:mo','外婆:fo','儿子:mk','女儿:fk','孙子:mk','孙女:fk','校长:mg'].forEach(function(x){var p=x.split(':'),f=p[1]||'';
  ROLES[p[0]]={m:f.indexOf('m')>=0||undefined,f:f.indexOf('f')>=0||undefined,any:!/[mf]/.test(f)||undefined,old:f.indexOf('o')>=0||undefined,kid:f.indexOf('k')>=0||undefined,sc:f==='s'?.9:undefined,glasses:f.indexOf('g')>=0||undefined,tie:f.indexOf('g')>=0?'#2c4570':undefined}});

/* ---------- moods: read off the face, with a small sign beside the head ---------- */
var WMOOD={'高兴':['laugh','A','spark'],'开心':['laugh','A','spark'],'快乐':['laugh','A','note'],'满意':['proud','A','ok'],'兴奋':['laugh','A','stars'],'自豪':['proud','A','medal'],
 '难过':['sad','B','cloud'],'悲伤':['cry','B','cloud'],'失望':['sad','B','down'],'沮丧':['sad','B','down'],'孤独':['sad','B','dots'],
 '生气':['angry','C','anger'],'愤怒':['angry','C','anger'],'害怕':['shock','D','shake'],'恐惧':['shock','D','shake'],'紧张':['worry','D','sweat'],'担心':['worry','D','q'],'着急':['worry','D','sweat'],
 '困':['tired','F','zz'],'疲惫':['tired','F','zz'],'害羞':['shy','G','blush'],'尴尬':['shy','G','sweat1'],'惊讶':['shock','H','bang'],'感动':['moved','I','heart'],'饿':['flat','J','food'],'渴':['flat','K','drink']};
(function(){var by={};Object.keys(WMOOD).forEach(function(w){(by[WMOOD[w][1]]=by[WMOOD[w][1]]||[]).push(w)});Object.keys(by).forEach(function(g){if(by[g].length>1){var i=CONFG.push(by[g])-1;by[g].forEach(function(w){(CONFM[w]=CONFM[w]||[]).push(i)})}})})();
function wSign(k,x,y){switch(k){
  case 'spark':return kspark(x,y-4)+kspark(x+16,y+12);
  case 'note':return '<text x="'+x+'" y="'+(y+6)+'" font-size="24" fill="#8e63c7">♪</text>';
  case 'ok':return kok(x+4,y,11);
  case 'stars':return kstar(x,y,.6)+kstar(x+18,y-12,.45)+kstar(x+16,y+12,.4);
  case 'medal':return kstar(x+4,y,.8,'#f2c230');
  case 'cloud':return P('M'+(x-12)+' '+(y+4)+'q-8-2-4-10q2-8 10-4q6-8 14 0q8 0 6 8q0 6-8 6z','#9aa7b0',1.8)+PL('M'+(x-4)+' '+(y+10)+'l-2 6M'+(x+6)+' '+(y+10)+'l-2 6',2,'#5fa8d8');
  case 'down':return zarrow(x+2,y-12,90,26,'#6f8fb5');
  case 'dots':return T(x+4,y+4,0,'…',26,'#7d8a84');
  case 'anger':return PL('M'+(x-6)+' '+(y-8)+'q6 2 4 8M'+(x+12)+' '+(y-8)+'q-6 2-4 8M'+(x-6)+' '+(y+10)+'q6-2 4-8M'+(x+12)+' '+(y+10)+'q-6-2-4-8',3,RED);
  case 'shake':return PL('M'+(x-4)+' '+(y-10)+'q5 5 0 10t0 10M'+(x+8)+' '+(y-10)+'q5 5 0 10t0 10',2.2,'#6f8fb5');
  case 'sweat':return drops(x-4,y-10,2);
  case 'sweat1':return drops(x,y-8,1);
  case 'q':return qm(x+4,y+8,28);
  case 'zz':return '<text x="'+(x-6)+'" y="'+(y+6)+'" font-size="22" font-weight="800" fill="#5d6b65">z<tspan font-size="15">z</tspan></text>';
  case 'blush':return PL('M'+(x-6)+' '+(y-6)+'l8 8M'+(x+2)+' '+(y-6)+'l8 8M'+(x+10)+' '+(y-6)+'l8 8',2.4,'#f29bb8');
  case 'bang':return T(x+4,y+10,0,'!',32,RED);
  case 'heart':return kheart(x+4,y-6,.6);
  case 'food':return kthink(x+14,y-14,46,36,x-6,y+12,G('translate('+(x+14)+' '+(y-6)+') scale(.55)',SP.noodles.d()));
  case 'drink':return kthink(x+14,y-14,42,36,x-6,y+12,G('translate('+(x+14)+' '+(y-2)+') scale(.6)',SP.water.d()))}
  return ''}
function wBand(){return (S&&S.set&&S.set.band)||0}
function wInB(w,b){var L=lvl(w)||7;return !b||(b===1?L<=3:b===2?(L===4||L===5):L>=6)}
var WFXNO={talk:1,notes:1,idea:1,clock:1,zzz:1,tears:1,shower:1};
function wMoods(inst,seed,foc,band){var sc=inst.scene;if(sc.static||sc.nomood||!sc.spots.length)return;var rnd=rng(((seed>>>0)^0x9e3779b9)>>>0||5),usedG={},n=0;
  var all=Object.keys(WMOOD).filter(function(w){return WORDS[w]});
  inst.els.forEach(function(e){if(e.t!=='person'||n>=3)return;var A=ACTS[e.act];if(A.lie||A.bike||WFXNO[A.fx]||A.face==='sleep'||A.face==='cry'||A.nomood)return;
    var c=all.filter(function(w){return !usedG[WMOOD[w][1]]}),f=c.filter(function(w){return foc[w]});
    if(!f.length&&rnd()>.5)return;var b=c.filter(function(w){return wInB(w,band)});if(b.length)c=b;if(!c.length)return;
    var m=f.length?pick(f,rnd):pick(c,rnd);usedG[WMOOD[m][1]]=1;n++;e.mood=m})}
var generate0=generate;
generate=function(scene,seed,focus){var band=wBand(),foc={},sc=scene,k;(focus||[]).forEach(function(w){foc[w]=1});
  if(band&&(!scene.static||scene.inside)){sc={};for(k in scene)sc[k]=scene[k];
    sc.slots=scene.slots.map(function(sl){var p=sl.pool.filter(function(x){return SP[x]&&(wInB(SP[x].w,band)||foc[SP[x].w])});if(p.length===sl.pool.length)return sl;var o={},j;for(j in sl)o[j]=sl[j];if(p.length)o.pool=p;else o.p=(sl.p==null?1:sl.p)*.35;return o});
    sc.spots=scene.spots.map(function(sp){var a=sp.acts.filter(function(x){var w=ACTS[x].w||x;return !WORDS[w]||wInB(w,band)||foc[w]});if(!a.length||a.length===sp.acts.length)return sp;var o={},j;for(j in sp)o[j]=sp[j];o.acts=a;return o})}
  var inst=generate0(sc,seed,focus);inst.scene=scene;wMoods(inst,seed,foc,band);return inst};
/* drawing people in a scene: the mood wins over the action's face; waiting shows a thought, not a clock in the air */
var renderPerson0=renderPerson,fxSvg0=fxSvg;
renderPerson=function(e){if(!e.mood)return renderPerson0(e);var A=ACTS[e.act],keep=A.face;A.face=WMOOD[e.mood][0];var s;try{s=renderPerson0(e)}finally{if(keep===undefined)delete A.face;else A.face=keep}
  var d=e.f?-1:1,sc=e.lk.sc,x=e.x+d*34*sc,y=(e.box?e.box[1]:e.y-170*sc)+14;return s+wSign(WMOOD[e.mood][2],x-(d<0?8:0),y)};
fxSvg=function(e){var A=ACTS[e.act];if(A&&A.fx==='clock'&&e.box){var d=e.f?-1:1,x=e.x+d*40*e.lk.sc,y=e.box[1]-6;return kthink(x,y-10,40,34,e.x+d*14,e.box[1]+6,kclock(x,y-10,3,50,11))}return fxSvg0(e)};
/* soft shadows under the things that stand on the floor come with the sprites; here: the room itself */
function wRoom(o){var fy=o.fy,s='<defs><linearGradient id="wlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".13"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>'+
   '<linearGradient id="wfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>'+
   '<linearGradient id="wsg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset=".9" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>';
  s+=NR(0,0,1200,fy,o.wall);if(o.dado)s+=NR(0,fy-(o.dh||110),1200,o.dh||110,o.dado)+NR(0,fy-(o.dh||110)-6,1200,7,shade(o.dado,-.14));
  if(o.wallx)s+=o.wallx;s+=NR(0,0,1200,fy,'url(#wlg)');
  (o.win||[]).forEach(function(x){s+=NE(x,fy-170,150,190,'#fff8dc',.22)});
  s+=NR(0,fy,1200,760-fy,o.floor);var fl=shade(o.floor,-.12),i,y;
  if(o.tile){for(i=-600;i<=1800;i+=75)s+=L(600+(i-600)*.62,fy,i,760,1.2,fl);for(y=fy+16,i=0;y<760;y+=22+i*9,i++)s+=L(0,y,1200,y,1.2,fl)}
  else{for(y=fy+14,i=0;y<760;y+=16+i*7,i++){s+=L(0,y,1200,y,1.3,fl);for(var x=(i%2)*90+40;x<1200;x+=180+i*14)s+=L(x,y,x-(x-600)*.02,Math.min(760,y+16+(i+1)*7),1,fl)}}
  s+=NR(0,fy,1200,760-fy,'url(#wfg)');
  (o.win||[]).forEach(function(x){s+=NF('M'+(x-70)+' '+fy+'L'+(x+70)+' '+fy+'L'+(x+190)+' 760L'+(x-30)+' 760z','#fff6cf',.3)+L(x,fy,x+80,760,5,shade(o.floor,-.04))});
  s+=NR(0,fy-11,1200,12,shade(o.dado||o.wall,-.24))+NR(0,fy-11,1200,3,'#fff',.25)+NR(0,0,1200,760,'url(#wsg)');return s+(o.over||'')}
function wOut(sky){return '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc9ee"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient><linearGradient id="wfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".14"/><stop offset=".5" stop-color="#000" stop-opacity="0"/></linearGradient></defs>'}
function wSkyline(y,c){var s='',hs=[90,140,70,170,110,60,150,95,130,80,160,100,120,75,145,90];for(var i=0;i<16;i++){var h=hs[i],x=i*78-10;s+=NR(x,y-h,70,h,c);for(var wy=y-h+12;wy<y-10;wy+=22)for(var wx=x+10;wx<x+60;wx+=18)s+=NR(wx,wy,8,10,'#fff',.35)}return s}
function wHills(y,c){return NF('M0 '+y+'q150-110 300-40q120-90 280-20q160-100 320-10q140-80 300 0l0 80l-1200 0z',c)}
