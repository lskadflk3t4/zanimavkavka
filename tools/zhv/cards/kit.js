/* ===== word-card kit: compact helpers for the full-coverage picture cards (tools/zhv/build_cards.py) =====
   Card coordinates: x -118..118, y -288..-6, floor at y = -30. */
var KS={man:{top:'#3f7fd0',bottom:'#45403b',hair:'#2a2420',skin:'#f3cba8'},
 woman:{female:1,hs:'long',top:'#e0523f',bottom:'#3f6fae',hair:'#6b4a2a',skin:'#eec09a'},
 girl:{female:1,hs:'pony',top:'#f29bb8',bottom:'#3f6fae',hair:'#3b2b22',skin:'#f6d2b4'},
 boy:{top:'#4fa361',bottom:'#4a5560',hair:'#3b2b22',skin:'#d9a57c'},
 old:{old:1,top:'#8d5a35',bottom:'#45403b',skin:'#eec09a'},
 oldw:{female:1,old:1,hs:'bun',top:'#8e63c7',bottom:'#45403b',skin:'#f3cba8'},
 doc:{coat:1,top:'#5fb2e8',bottom:'#45403b',hair:'#3b2b22',glasses:1},
 boss:{top:'#2f2b28',bottom:'#2f2b28',tie:'#e0523f',hair:'#2a2420',skin:'#f3cba8'},
 lady:{female:1,hs:'bun',top:'#2c4570',bottom:'#2c4570',hair:'#2a2420',skin:'#f6d2b4'},
 worker:{top:'#f08a2e',bottom:'#2c4570',hat:'helmet',capc:'#f2c230',skin:'#d9a57c'},
 waiter:{top:'#2f2b28',bottom:'#2f2b28',tie:'#e0523f',hair:'#3b2b22'},
 police:{top:'#2c4570',bottom:'#2c4570',hat:'cap',capc:'#2c4570',skin:'#eec09a'},
 student:{top:'#5fb2e8',bottom:'#2c4570',hair:'#2a2420',skin:'#f6d2b4'}};
function kp(who,x,o,s,f){var b=KS[who]||KS.man,q={};o=o||{};for(var k in o)q[k]=o[k];
  if(typeof q.af==='string')q.af=ARMS[q.af];if(typeof q.ab==='string')q.ab=ARMS[q.ab];
  var kid=who==='boy'||who==='girl';return pf(x,q.y!=null?q.y:-30,lk(b,q),s||(kid?.82:1.05),f)}
/* backgrounds */
function kb(kind,c){switch(kind){
  case 'room':return cardBg(c||'#f6eedb')+floor(-30,'#e2cfae');
  case 'out':return cardBg(c||'#dff1fa')+zgrass(-62);
  case 'street':return cardBg(c||'#e6eef4')+NR(-118,-90,236,30,'#cfc8bc')+zroad();
  case 'office':return cardBg(c||'#eef1f4')+floor(-30,'#cfd5da');
  case 'class':return cardBg(c||'#f4f1e6')+floor(-30,'#d9c8a8')+R(-90,-262,180,80,'#2f5b46',6)+R(-94,-266,188,88,'none',8,3);
  case 'night':return cardBg(c||'#2c3550')+floor(-30,'#3c4566')+moonI(80,-240);
  case 'shop':return cardBg(c||'#fbf1e4')+floor(-30,'#e7d3b0')+R(-110,-250,220,24,'#e0523f',4);
  case 'hosp':return cardBg(c||'#eef6f8')+floor(-30,'#d5e2e6')+R(70,-270,34,34,'#fff',4)+NR(83,-266,8,26,RED)+NR(74,-257,26,8,RED);
  default:return cardBg(c||'#f4efe6')}}
/* objects from the picture library */
function ko(key,x,y,s,c){return zbig(key,s,x,y,c)}
/* symbols */
function kq(x,y,s){return qm(x,y,s)}
function kx(x,y,s){return T(x,y,0,'!',s||34,RED)}
function kok(x,y,r){r=r||16;return C(x,y,r,'#4fa361')+PL('M'+(x-r*.45)+' '+y+'l'+(r*.32)+' '+(r*.35)+'l'+(r*.6)+' -'+(r*.7),r*.22,'#fff')}
function kno(x,y,r){r=r||16;return C(x,y,r,RED)+PL('M'+(x-r*.4)+' '+(y-r*.4)+'l'+(r*.8)+' '+(r*.8)+'M'+(x+r*.4)+' '+(y-r*.4)+'l-'+(r*.8)+' '+(r*.8),r*.22,'#fff')}
function kheart(x,y,s,c){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M0 10q-22-14-18-28q6-12 18-2q12-10 18 2q4 14-18 28z',c||RED,2))}
function karr(x,y,ang,len,c){return zarrow(x,y,ang||0,len||60,c)}
function kclock(x,y,h,m,r){r=r||26;var a=((h%12)+(m||0)/60)*30*Math.PI/180,b=(m||0)*6*Math.PI/180;return C(x,y,r,'#fff',2.4)+L(x,y,x+Math.sin(a)*r*.5,y-Math.cos(a)*r*.5,3)+L(x,y,x+Math.sin(b)*r*.78,y-Math.cos(b)*r*.78,2)+C(x,y,2,K,1)}
function kcal(x,y,top,big,c){return R(x-26,y-30,52,56,'#fff',4,2)+NR(x-26,y-30,52,16,c||RED,3)+T(x,y-18,0,top||'',10,'#fff')+T(x,y+16,0,big||'',22,K)}
function kbub(x,y,w,h,tx,ty,inner){return bub(x,y,w,h,tx,ty,inner)}
function kthink(x,y,w,h,tx,ty,inner){return C(tx,ty,4,'#fff',1.8)+C((tx+x)/2,(ty+y+h/2)/2,6,'#fff',1.8)+R(x-w/2,y-h/2,w,h,'#fff',Math.min(w,h)/2,2.2)+(inner||'')}
function kt(x,y,t,fs,col){return T(x,y,0,t,fs||18,col||K)}
function kban(x,y,r){return ban(x,y,r||30)}
function kstar(x,y,s,c){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M0 -16l5 10l11 1l-8 8l2 11l-10-6l-10 6l2-11l-8-8l11-1z',c||'#f2c230',1.8))}
function kspark(x,y){return PL('M'+x+' '+(y-10)+'l0 20M'+(x-10)+' '+y+'l20 0M'+(x-6)+' '+(y-6)+'l12 12M'+(x+6)+' '+(y-6)+'l-12 12',2,'#f2b630')}
function kcoin(x,y,r){return coin(x,y,r)}
function knote(x,y,r){return note(x,y,r)}
function kmoney(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',note(0,6,-8)+note(4,0,4)+coin(30,14,10))}
function kbulb(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',C(0,-8,14,'#f9e27a',2)+R(-6,5,12,8,'#9aa0a4',2,1.6)+PL('M-18 -26l-6-6M18 -26l6-6M0 -30l0-8',2.4,'#f2b630'))}
function khi(x,y,r){return zhalo(x,y,r||30)}
function kplus(x,y,c){return PL('M'+(x-10)+' '+y+'l20 0M'+x+' '+(y-10)+'l0 20',5,c||'#4fa361')}
function kminus(x,y,c){return L(x-10,y,x+10,y,5,c||RED)}
function kchart(x,y,up){var h=up?[14,24,36,50]:[50,36,24,14],s=R(x-40,y-60,80,60,'#fff',4,2);h.forEach(function(v,i){s+=NR(x-32+i*18,y-6-v,12,v,up?'#4fa361':RED)});return s+karr(x-30,y-40,up?-25:25,60,up?'#4fa361':RED)}
function kdoc(x,y,s,lines){var o=G('translate('+x+' '+y+') scale('+(s||1)+')',P('M-20 -28l28 0l12 12l0 44l-40 0z','#fff',2)+P('M8 -28l0 12l12 0','none',1.6)+PL('M-14 -12l24 0M-14 -4l24 0M-14 4l24 0M-14 12l16 0',1.6,'#9aa0a4')+(lines||''));return o}
function kphone(x,y,s,inner){return G('translate('+x+' '+y+') scale('+(s||1)+')',R(-16,-30,32,60,'#2f2b28',6)+R(-12,-24,24,44,'#bfe3f5',2,1)+(inner||''))}
function klap(x,y,s,inner){return G('translate('+x+' '+y+') scale('+(s||1)+')',R(-40,-50,80,50,'#45403b',4)+R(-34,-44,68,38,'#bfe3f5',2,1)+(inner||'')+P('M-50 0l100 0l-6 8l-88 0z','#9aa0a4',2))}
function kbook(x,y,c,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',R(-16,-22,32,22,c||'#3f7fd0',3)+L(0,-22,0,0,2))}
function kgift(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',R(-22,-30,44,30,RED,2)+NR(-4,-30,8,30,'#f2c230')+R(-25,-38,50,10,RED,2)+NR(-4,-38,8,10,'#f2c230')+P('M0 -38q-14-16-18-4q4 6 18 4zM0 -38q14-16 18-4q-4 6-18 4z','#f2c230',1.6))}
function ktrophy(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M-16 -40l32 0q0 26-16 30q-16-4-16-30z','#f2c230',2)+PL('M-16 -34q-12 0-10 10q2 6 12 4M16 -34q12 0 10 10q-2 6-12 4',2.4)+R(-4,-10,8,10,'#d9a520',1,1.6)+R(-12,0,24,6,'#8d5a35',2,1.6))}
function kkey(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',C(-12,0,8,'#f2c230',2)+C(-12,0,3,'#fff',1)+R(-4,-3,26,6,'#f2c230',2,1.6)+NR(14,3,4,6,'#f2c230')+NR(20,3,3,5,'#f2c230'))}
function klock(x,y,s,open){return G('translate('+x+' '+y+') scale('+(s||1)+')',PL(open?'M-10 -10l0-12q0-12 12-12q12 0 12 12':'M-10 -10l0-10q0-12 10-12q10 0 10 12l0 10',4,'#777')+R(-16,-12,32,24,'#f2c230',4,2)+C(0,-2,3,K,1)+L(0,0,0,6,2))}
function kflag(x,y,c){return L(x,y,x,y-60,3,'#777')+P('M'+x+' '+(y-60)+'l34 10l-34 10z',c||RED,1.8)}
function kmap(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M-40 -24l26-6l28 6l26-6l0 48l-26 6l-28-6l-26 6z','#e9f4dc',2)+PL('M-14 -30l0 48M14 -24l0 48',1.4,'#9aa0a4')+PL('M-34 10q14-20 30-6q12 10 28-14',2.4,RED)+C(24,-14,4,RED,1.4))}
function kscale(x,y,t){return R(x-30,y-14,60,14,'#e9ecee',4,2)+R(x-18,y-30,36,16,'#fff',3,1.6)+T(x,y-18,0,t||'',11,K)}
function kpin(x,y,c){return P('M'+x+' '+y+'q-14-16-14-26a14 14 0 1 1 28 0q0 10-14 26z',c||RED,2)+C(x,y-26,5,'#fff',1.4)}
function kfire(x,y,s){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M0 0q-24-6-16-30q6 8 12 6q-6-22 10-34q0 18 14 26q10 14-2 26q-8 8-18 6z','#f08a2e',2)+P('M0 -2q-8-4-4-14q6 6 8 0q8 8 0 14z','#f9e27a',1.4))}
function kdrop(x,y,s,c){return G('translate('+x+' '+y+') scale('+(s||1)+')',P('M0 -14q-10 14-10 20a10 10 0 0 0 20 0q0-6-10-20z',c||'#5fb2e8',1.8))}
function kzz(x,y){return T(x,y,0,'z',22,'#5d6b65')+T(x+14,y-14,0,'z',16,'#5d6b65')}
function knote8(x,y){return T(x,y,0,'♪',26,'#8e63c7')}
function kspeech(x,y,dx){return PL('M'+x+' '+(y-8)+'l'+(dx||14)+' -6M'+x+' '+y+'l'+((dx||14)+4)+' 0M'+x+' '+(y+8)+'l'+(dx||14)+' 6',2.4,'#5d6b65')}
function kmotion(x,y,dir){var d=dir||-1;return PL('M'+x+' '+(y-10)+'l'+(d*22)+' 0M'+x+' '+y+'l'+(d*30)+' 0M'+x+' '+(y+10)+'l'+(d*18)+' 0',2.4,'#9aa0a4')}
function kface(name,x,y,s,colours){var f=FACES[name]||FACES['高兴'];return G('translate('+x+' '+y+') scale('+(s||1)+')',faceSvg(f,colours||{top:'#3f7fd0',skin:'#f3cba8',hair:'#3b2b22'}))}
function kbig(t,x,y,fs,col){return T(x,y,0,t,fs||48,col||K)}
function ktag(x,y,t,c){var w=Math.max(30,String(t).length*9+16);return R(x-w/2,y-13,w,26,c||'#fff',6,1.8)+T(x,y+5,0,t,14,K)}
/* two panels: before → after (each drawn in full-card coordinates, shown at half size) */
function k2(a,b,lab){return cardBg('#fbf8f1')+R(-114,-230,110,150,'#fff',10,1.6)+R(4,-230,110,150,'#fff',10,1.6)+G('translate(-59 -82) scale(.46)',a)+G('translate(59 -82) scale(.46)',b)+karr(-10,-155,0,22,'#f2a516')+(lab?T(-59,-250,0,lab[0],15,'#5d6b65')+T(59,-250,0,lab[1],15,'#5d6b65'):'')}
/* three small panels, a short story */
function k3(a,b,c){return cardBg('#fbf8f1')+[a,b,c].map(function(p,i){var x=-80+i*80;return R(x-36,-200,72,110,'#fff',8,1.4)+G('translate('+x+' -96) scale(.3)',p)+T(x,-212,0,String(i+1),13,'#9aa0a4')}).join('')}
/* the card itself */
function kc(key,w,d,tiles,sent,de){vcard(key,w,function(c){var id=zid('kcc');return '<clipPath id="'+id+'"><rect x="-118" y="-288" width="236" height="282" rx="16"/></clipPath><g clip-path="url(#'+id+')">'+d(c)+'</g>'},{sent:sent,de:de,tiles:tiles})}
/* scenario helpers */
function ksleep(x,y,c,hair){y=y==null?-30:y;return bedI(x,y,170,c||'#5fb2e8')+C(x-62,y-50,13,'#f3cba8')+P('M'+(x-75)+' '+(y-50)+'q2-16 16-14q8 2 8 8q-10-2-24 6z',hair||'#2a2420',1.6)+PL('M'+(x-58)+' '+(y-50)+'q3 2 6 0',1.6)+kzz(x-30,y-90)}
function kdesk(x,y,inner){y=y==null?-30:y;return tableI(x,y,130,'#c99560')+(inner||'')}
function kcounter(x,y,w,c){y=y==null?-30:y;w=w||150;return R(x-w/2,y-70,w,70,c||'#c99560',4,2.2)+R(x-w/2-6,y-78,w+12,10,shade(c||'#c99560',-0.2),3,2)}
function kshelf(x,y,cols){y=y==null?-30:y;var s=R(x-50,y-150,100,150,'#e9eef0',4,2),cs=cols||['#e0523f','#3f7fd0','#4fa361','#f2c230','#f08a2e'];for(var r=0;r<3;r++){s+=L(x-50,y-100+r*48,x+50,y-100+r*48,2);for(var i=0;i<4;i++)s+=R(x-42+i*22,y-138+r*48,16,34,cs[(r+i)%cs.length],3,1.4)}return s}
function ktv(x,y,inner){return R(x-50,y-70,100,64,'#45403b',6)+R(x-44,y-64,88,52,'#5fa8d8',2,1)+(inner||'')+L(x-20,y-6,x-30,y+8,3)+L(x+20,y-6,x+30,y+8,3)}
function kwall(x,y,w,h,c){return R(x-w/2,y-h,w,h,c||'#e9e4d8',3,2)}
function kbld(x,w,h,c,sign){var s=R(x-w/2,-30-h,w,h,c||'#e9d7b8',3);for(var yy=-30-h+16;yy<-70;yy+=34)for(var xx=x-w/2+12;xx<x+w/2-20;xx+=30)s+=R(xx,yy,18,22,'#bfe3f5',2,1.6);if(sign)s+=R(x-w/2+10,-30-h-26,w-20,22,'#fff',4,1.8)+T(x,-30-h-10,0,sign,13,RED);return s}
function kpair(a,b){return a+b}
var KPLAN=['find','listen','name','build','tf','mw','type','find','tone','coll','listen','name','build','find'];
