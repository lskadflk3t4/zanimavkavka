/* ---------- cards: redraws and fixes ---------- */
vcard('v_m_sale','打折',function(){return cardBg('#fff4e6')+G('translate(0 -60)',P('M-74 -120l104 0l50 50l-50 50l-104 0z','#e0523f',2.4)+C(52,-70,7,'#fff',2)+PL('M52 -77q10-30 30-40',1.6,'#9aa0a4')+T(-20,-58,0,'-50%',30,'#fff'))+G('translate(0 -36)',P('M-60 0l-10-40l140 0l-10 40z','#3f7fd0',2)+PL('M-56 -28l122 0',1.4,'#2c5d9b'))},{sent:'今天衣服打折。',de:'Heute ist die Kleidung reduziert.',tiles:['今天','衣服','打折']});
zfv('beans','豆角',function(){var s='';[[-58,-14,'#5fa85a'],[-30,-6,'#4f9a4c'],[0,0,'#6cb866'],[30,6,'#4f9a4c'],[58,14,'#5fa85a']].forEach(function(b){
    s+=G('translate('+b[0]+' 0) rotate('+b[1]+')',P('M-2 -70q12-2 12 22q-2 50 2 96q0 20-8 22q-8-2-8-20q-2-50 0-98q-2-22 2-22z',b[2],2)+PL('M3 -40q-2 4 0 8M4 -14q-2 4 0 8M4 12q-2 4 0 8M3 36q-2 4 0 8',2,shade(b[2],-0.22))+PL('M-1 -58q1 40 1 100',1.2,shade(b[2],0.3))+PL('M-1 -70q2-10 6-14',2.4,'#3d8a4a'))});return s},'豆角 很 新鲜','Die Bohnen sind sehr frisch.');
zbd('fat','胖',function(){var top='#3f7fd0',sk='#f3cba8';return floor(-30)+G('translate(0 -30)',
    R(-32,-40,24,40,'#45403b',6)+R(8,-40,24,40,'#45403b',6)+R(-36,-6,30,8,'#2f2b28',4)+R(6,-6,30,8,'#2f2b28',4)
    +PL('M-58 -150q-22 30-14 66',18,top)+PL('M58 -150q22 30 14 66',18,top)+C(-72,-80,10,sk)+C(72,-80,10,sk)
    +E(0,-104,62,70,top)+PL('M-40 -60q40 16 80 0',1.6,shade(top,-0.25))+NE(-20,-132,18,22,'#fff',.15)+C(0,-112,2.4,shade(top,-0.35),1)+C(0,-90,2.4,shade(top,-0.35),1)+C(0,-68,2.4,shade(top,-0.35),1)
    +R(-12,-182,24,14,sk,6)+C(0,-200,32,sk)+P('M-32 -208q0-26 32-26q32 0 32 22q-32-10-64 4z','#2a2420',2)+NE(-34,-198,5,8,sk)+NE(34,-198,5,8,sk)
    +NE(-11,-200,2.8,3.2,K)+NE(11,-200,2.8,3.2,K)+NE(-20,-188,7,4,'#f08a7a',.4)+NE(20,-188,7,4,'#f08a7a',.4)+PL('M-8 -184q8 6 16 0',2)+PL('M-14 -176q14 8 28 0',1.4,'#d9a57c'))
    +R(48,-244,62,26,'#fff',6,1.8)+T(79,-226,0,'100 kg',15,'#5d6b65')},'他 有 一点 胖','Er ist ein bisschen dick.');
acard('v_a_soft','软',function(){var sk='#f3cba8';return cardBg('#f5eefb')+floor(-30)+G('translate(0 -40)',P('M-92 0q-12-30 6-56q22-10 40 6q16 12 34 12q18 0 34-12q18-16 40-6q18 26 6 56q-80 10-160 0z','#fff',2.4)+PL('M-28 -30q28 14 56 0',1.6,'#c8b0ec')+PL('M-70 -12q-4-12 4-24M70 -12q4-12-4-24',1.6,'#d9c8f2'))
  +PL('M-26 -92l-8-6M26 -92l8-6M-30 -80l-10-1M30 -80l10-1',1.8,'#b59be0')
  +R(-19,-214,38,50,'#8e63c7',8)+NR(-19,-172,38,6,shade('#8e63c7',-0.2),2)+poly([[-14,-146],[-22,-128],[-20,-116]],8,sk)+P('M-16 -166l32 0l2 36q0 8-8 10l-18 0q-8-2-8-10z',sk)
  +poly([[-9,-124],[-9,-94]],7,sk)+poly([[-3,-124],[-3,-89]],7,sk)+poly([[3,-124],[3,-89]],7,sk)+poly([[9,-124],[9,-94]],7,sk)
  +P('M-16 -166l32 0l2 36q0 8-8 10l-18 0q-8-2-8-10z','none',2.4)+PL('M-6 -134q6 3 12 0',1.2,'#c99a7a')},'枕头很软。','Das Kissen ist weich.','firm');

/* every card is clipped to its frame, so nothing spills over the edge */
Object.keys(SP).forEach(function(k){var sp0=SP[k];if(!sp0.card||sp0._clip)return;var od=sp0.d;sp0._clip=1;
  sp0.d=function(c){var r=od(c);if(r.indexOf('<clipPath')===0)return r;var id=zid('vcc');return '<clipPath id="'+id+'"><rect x="-118" y="-288" width="236" height="282" rx="16"/></clipPath><g clip-path="url(#'+id+')">'+r+'</g>'}});

/* a moon in the sky means evening: darken the sky instead of showing the moon in daylight */
['street','park'].forEach(function(id){var sc=SCENES.filter(function(x){return x.id===id})[0];if(!sc||sc._dusk)return;var ob=sc.bg,gy=id==='street'?520:470;sc._dusk=1;
  sc.bg=function(inst){var s=ob(inst);if(inst&&inst.els&&inst.els.some(function(e){return e.key==='moon'})){
    s+='<defs><linearGradient id="dusk_'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243159"/><stop offset=".7" stop-color="#6a5f8f"/><stop offset="1" stop-color="#e59a74"/></linearGradient></defs>'+NR(0,0,1200,gy,'url(#dusk_'+id+')');
    [[90,60],[240,140],[420,50],[560,170],[700,70],[880,130],[980,40],[1160,90],[330,230],[800,240]].forEach(function(p){s+=NE(p[0],p[1],1.8,1.8,'#fff',.85)})}return s}});
/* 尝: a real pot of soup and a spoon at the mouth (was a grey box and a spatula) · 站: he stands at an open door (was a bare line) */
act('v_x_taste','尝',function(){return cardBg('#fdf3e2')+floor(-30)+tableI(62,-30,104)+R(16,-118,12,8,'#6f7478',3,1.8)+R(96,-118,12,8,'#6f7478',3,1.8)+P('M24 -126l76 0l-7 40l-62 0z','#9aa0a4')+E(62,-126,38,8,'#e8963c')+NE(50,-127,7,2.4,'#f6c98a')+PL('M46 -142q-7-12 0-24M64 -146q-7-12 0-24M82 -142q-7-12 0-24',2.4,'#b9bec2')
  +pf(-40,-30,lk(LOOKB,{af:[28,138],face:'open'}),1.15)+G('translate(-9 -168) rotate(-58)',R(-2,-2,34,4,'#c6ccd0',2,1.4)+E(-7,0,9,6,'#dfe3e6',1.6)+NE(-7,0,5.5,3.2,'#e8963c'))},'她在尝汤。','Sie probiert die Suppe.');
act('v_x_stand','站',function(){return cardBg('#eef3f7')+floor(-30)+G('translate(66 7) scale(1.55)',doorI(0,true))+pf(-22,-30,lk(LOOKA,{}),1.2)},'他站在门口。','Er steht an der Tür.','pose');
