/* ---------- the rooms, fuller ---------- */
var WINSIDE={fridge:'in_fridge',cabinet:'in_cupboard',wardrobe:'in_wardrobe',suitcase:'in_suitcase',q_tl_toolbox:'in_toolbox'};
function wS(id){return SCENES.filter(function(s){return s.id===id})[0]}
function wQ(list){return list.split(' ').filter(function(n){return n}).map(function(n){return SP[n]?n:'q_'+n}).filter(function(k){if(!SP[k]&&window.console)console.warn('zhv world: no picture',k);return !!SP[k]})}
function wAdd(sc,i,list){sc.slots[i].pool=sc.slots[i].pool.concat(wQ(list))}
function wSlot(sc,x,y,list,o){var s={x:x,y:y,pool:wQ(list)},k;for(k in (o||{}))s[k]=o[k];sc.slots.push(s);return s}
function wItem(sc,id,key,x,y,o){if(!SP[key]&&!SP['q_'+key])return;var it={id:id,s:SP[key]?key:'q_'+key,x:x,y:y},k;for(k in (o||{}))it[k]=o[k];sc.items.push(it)}
function wRoles(sc,i,r){sc.spots[i].roles=sc.spots[i].roles.concat(r)}
var WMISC='a_hot a_cold a_dirty a_clean a_sweet a_fresh a_empty';
/* redrawn: shelf with things you can name, wheelchair */
SP.shelf.d=function(){var s=shadow(150)+R(-75,-160,150,156,'#f3f1ea',4),cs=['#e0523f','#3f7fd0','#f2c230','#4fa361','#8e63c7','#f08a2e'];
  for(var r=0;r<3;r++){var y=-112+r*50;s+=R(-70,y,140,6,'#c6ccd0',2,1.4);for(var i=0;i<6;i++){var x=-62+i*22,c=cs[(i+r*2)%6];
    if(r===0)s+=R(x,y-30,14,30,c,3,1.4)+NR(x+2,y-22,10,8,'#fff',2,.8)+R(x+4,y-36,6,7,shade(c,-.2),1,1.2);
    else if(r===1)s+=R(x-1,y-26,17,26,c,2,1.4)+NE(x+7.5,y-14,5,5,'#fff',.7);
    else s+=E(x+7,y-10,9,10,c,1.4)+NR(x+2,y-12,10,4,'#fff',1,.7)}}return s};
SP.wheelchair.d=function(){return shadow(90)+R(-26,-96,8,60,'#555',3)+R(-22,-66,50,12,'#3f7fd0',4)+R(-24,-98,12,40,'#3f7fd0',5)+L(26,-58,34,-22,4,'#777')+R(26,-22,22,6,'#777',2)+L(-30,-98,-42,-104,4,'#555')+
  C(-8,-30,30,'none',5)+C(-8,-30,24,'#e9eef0',1.6)+C(-8,-30,4,'#555',1.4)+L(-8,-54,-8,-6,1.4,'#9aa0a4')+L(-32,-30,16,-30,1.4,'#9aa0a4')+L(-25,-47,9,-13,1.4,'#9aa0a4')+L(9,-47,-25,-13,1.4,'#9aa0a4')+C(36,-10,10,'#e9eef0',4)+L(-22,-56,28,-56,3,'#777')};
(function(){var s;
/* kitchen */
s=wS('kitchen');s.moods=1;
s.bg=function(){var t='';for(var x=170;x<790;x+=30)for(var y=380;y<470;y+=30)t+=R(x,y,30,30,'#fbf7ec',0,1);
  return wRoom({wall:'#f6eedb',floor:'#e7d3b0',fy:540,tile:1,win:[800],wallx:NR(0,330,1200,10,'#e9d9b8')+t+L(600,404,780,404,5,'#9aa0a4')+C(600,404,4,'#777',1.4)+C(780,404,4,'#777',1.4)})};
s.slots[1].pool=['microwave','plant'];
wItem(s,'ov','kt_oven',655,580);wItem(s,'dw','kt_dishwasher',770,580);
[622,662,702,742].forEach(function(x){wSlot(s,x,470,'kt_turner kt_skimmer kt_whisk kt_tablespoon kt_sieve kt_opener kt_peeler',{rel:'wall',sc:.95})});
wAdd(s,2,'kt_board kt_blender kt_measure');wAdd(s,3,'kt_cleaver kt_measure kt_blender');
wAdd(s,4,'fv_peach fv_cherry');wAdd(s,5,'fd_cheese fd_butter fd_yogurt fd_sausage fd_ham fd_snack fv_pumpkin fv_pineapple fd_breakfast fd_lunch fd_dinner');wAdd(s,6,'fd_greentea fd_blacktea fd_cola fd_mineral fd_soda fd_cocoa');
wSlot(s,1110,612,'x_taste x_smell y_boil x_cut a_hot a_cold a_full a_sweet',{sc:.9,p:.9});
wSlot(s,560,756,'y_feedcat x_feed a_dirty a_clean a_fresh a_empty y_take x_lift a_heavy z_search x_fall',{p:.9});
wSlot(s,180,752,'a_wet a_danger y_tidy z_help a_light a_hard',{p:.5});
/* bedroom */
s=wS('bedroom');s.moods=1;s.bg=function(){return wRoom({wall:'#e5ecf5',floor:'#d9b07c',fy:560,win:[640],dado:'#d7e1ee',dh:90})};
wItem(s,'ac','hm_aircon',930,300,{z:1});wAdd(s,0,'ss_camera ss_notebook');wAdd(s,1,'ss_notebook ss_camera hm_storagebox');
wSlot(s,205,752,'day_dress y_tidy y_wear x_listen hb_games a_soft a_dim a_bright day_hw x_sit y_hang',{p:.9});
wSlot(s,980,752,'y_read x_stand a_young a_cute hm_coatrack hm_sheet y_move a_quiet a_loud',{p:.8});
/* bathroom */
s=wS('bathroom');s.moods=1;
wAdd(s,2,'hm_showergel hm_bathmat');wAdd(s,4,'hm_bathmat hm_showergel');wSlot(s,1090,300,'hm_showercap hm_bathtowel hm_hook',{rel:'wall',sc:.8,p:.7});
wSlot(s,470,752,'x_laundry hp_rinse a_wet a_clean a_dirty y_toilet a_dry a_smooth',{p:.9});
/* living room */
s=wS('living');s.moods=1;s.bg=function(){return wRoom({wall:'#f3e4d0',floor:'#c99560',fy:570,win:[300],dado:'#ead5bb',dh:100})};
wItem(s,'ac','hm_aircon',1020,250,{z:1});wRoles(s,0,['叔叔','阿姨','外公','外婆']);wRoles(s,1,['叔叔','阿姨','客人','邻居']);wRoles(s,2,['儿子','女儿','孙子','孙女']);
wSlot(s,1050,756,'hb_chess hb_cards hb_violin hb_callig hb_papercut hb_ikebana hb_stamps hb_cube hb_games hb_movie y_babysit y_give z_welcome x_listen',{sc:.95});
wSlot(s,140,756,'y_feedcat x_feed a_cute a_loud a_quiet z_hide hm_umbstand hm_shoecab ss_news x_touch',{sc:.85,p:.85});
wAdd(s,3,'hm_keyrack ss_camera');
/* street */
s=wS('street');s.moods=1;
s.bg=function(){var t=wOut()+NR(0,0,1200,520,'url(#sky)')+wSkyline(522,'#bcd0de')+NR(0,520,1200,60,'#d2cabd')+NR(0,574,1200,8,'#aaa397')+NR(0,580,1200,120,'#5f6468')+NR(0,580,1200,120,'url(#wfg)')+NR(0,700,1200,60,'#cfc8bc')+NR(0,700,1200,5,'#fff',0,.35);
  for(var x=20;x<1200;x+=110)t+=NR(x,637,60,6,'#fff');for(var i=0;i<6;i++)t+=NR(470,586+i*18,90,10,'#fff');for(x=0;x<1200;x+=80)t+=L(x,700,x-12,760,1,'#b9b2a6');return t};
[150,425,705,985].forEach(function(x,i){s.slots[i].x=x;s.slots[i].sc=1.3});
s.items[0].x=565;s.items[2].x=842;
wAdd(s,0,'ct_post ct_cinema ct_museum ct_police');wAdd(s,1,'ct_hotel ct_apartment ct_mall ct_gym');wAdd(s,2,'ct_church ct_temple ct_barber ct_kinder');wAdd(s,3,'ct_gas ct_factory ct_metro ct_stadium');
wAdd(s,7,'vh_ambulance vh_firetruck vh_schoolbus vh_ebike vh_tricycle');wAdd(s,8,'vh_ambulance vh_firetruck vh_schoolbus vh_tram vh_accident');wAdd(s,6,'vh_heli');
s.spots[0].x=90;s.vb=[0,90,1200,670];s.slots[4].y=200;s.slots[5].y=170;s.slots[6].y=160;wSlot(s,330,757,'job_postman job_courier job_guard job_reporter job_guide job_fire x_push x_pull x_wave y_ask a_fast a_slow z_fight',{sc:.95});
wSlot(s,940,757,'x_shout y_late z_catch a_loud a_danger job_electric job_painter job_photog x_kick z_stop a_far a_near a_crowded',{sc:.95,p:.9});
/* supermarket */
s=wS('market');s.moods=1;s.bg=function(){return wRoom({wall:'#eef3ee',floor:'#d6d9dc',fy:560,tile:1,wallx:NR(0,200,1200,40,'#4fa361')+T(600,230,0,'超市 · 欢迎光临',26,'#fff')})};
wRoles(s,1,['顾客']);wRoles(s,2,['顾客','客人']);
wAdd(s,0,'fv_peach fv_plum fv_kiwi');wAdd(s,1,'fv_beans fv_celery fv_cherry');wAdd(s,2,'fv_pumpkin fv_lettuce fv_broccoli fv_cauli fv_pineapple fv_melon fv_pomelo fd_shrimp fd_crab');wAdd(s,3,'fd_cola fd_soda fd_mineral fd_yogurt fd_cheese fd_butter fd_sausage');
wAdd(s,4,'m_receipt buy_card m_coupon');wAdd(s,5,'fv_veg fd_beef fd_pork fd_chicken');wAdd(s,6,'m_sale');
wSlot(s,660,430,'buy_promo',{rel:'wall',sc:.9,p:.8});wSlot(s,300,432,'fv_veg fd_pork fd_beef fd_fishmeat fd_ham',{rel:'on',on:'sh1',sc:1.1});s.slots[s.slots.length-1].x=170;wSlot(s,430,432,'fd_cheese fd_butter fd_yogurt fd_icetea fd_cocoa',{rel:'on',on:'sh2',sc:1.1});
wSlot(s,1130,756,'buy_return buy_pack m_spend a_cheap a_exp a_fresh a_heavy a_light y_take buy_gift',{sc:.9,p:.9});wSlot(s,90,756,'x_push z_welcome z_search a_full a_new',{sc:.85,p:.6});
/* restaurant */
s=wS('restaurant');s.moods=1;s.bg=function(){return wRoom({wall:'#f2dfcf',floor:'#b07850',fy:560,win:[300],dado:'#e4c3ae',dh:92})};
[0,1,2,3].forEach(function(i){wRoles(s,i,['客人'])});
wAdd(s,0,'fd_greentea fd_blacktea fd_cola');wAdd(s,1,'fd_snack fd_shrimp fd_crab fd_fishmeat fd_beef fd_chicken fd_dinner fd_lunch');wAdd(s,4,'fd_snack fd_cocoa fd_icetea fd_soda');
wSlot(s,560,612,'r_menu r_order r_water r_spicy r_bill r_box r_peanut r_wc r_beer r_card r_wifi r_veg r_close r_taxi a_full a_sweet a_hot',{sc:.78});
/* park */
s=wS('park');s.moods=1;
s.bg=function(){return wOut()+NR(0,0,1200,470,'url(#sky)')+wHills(430,'#b7d9a2')+NR(0,470,1200,290,'#9ed27e')+NR(0,470,1200,290,'url(#wfg)')+P('M-10 760q300-140 520-200q260-60 700-40l0 60q-420-20-660 40q-210 60-500 140z','#e9d7a8',0)};
s.vb=[0,90,1200,670];s.slots[0].y=200;s.slots[1].y=180;s.slots[2].y=160;wSlot(s,1140,480,'pl_willow pl_oak pl_maple pl_bamboo',{rel:'grass',sc:1.25});wAdd(s,6,'pl_rose pl_chrys zoo_bee');wAdd(s,7,'pl_rose pl_chrys zoo_bee pl_fern');wAdd(s,3,'pl_lotus');wAdd(s,4,'pl_lotus');
wSlot(s,840,757,'spt_badminton spt_volley spt_skate x_throw x_kick x_fall x_crawl y_exercise hb_birds hb_garden hb_photo z_catch z_hide spt_marathon',{sc:.95});
wSlot(s,420,762,'x_wave a_fast a_slow x_listen x_smell y_read a_strong a_young z_roll',{sc:.85,p:.8});
/* farm */
s=wS('farm');s.moods=1;
wAdd(s,4,'zoo_goat zoo_turkey');wAdd(s,5,'zoo_mouse zoo_turkey');wAdd(s,7,'zoo_goat');
wSlot(s,60,612,'tl_ladder tl_mower tl_toolbox tl_jerrycan tl_tyre tl_paintcan',{rel:'next',on:'barn'});
wSlot(s,300,757,'x_feed y_ride hb_garden a_strong a_heavy x_pull x_push x_lift a_big a_small',{sc:.95,p:.9});wSlot(s,860,752,'fv_pumpkin fv_lettuce fv_veg fv_beans fv_spinach',{rel:'grass',sc:1.2,p:.9});
/* classroom */
s=wS('classroom');s.moods=1;s.bg=function(){return wRoom({wall:'#eef0e4',floor:'#c8b48e',fy:580,win:[1080],dado:'#dfe3d2',dh:110})};
s.items.filter(function(i){return i.id==='clk'})[0].y=236;
[1,2,3].forEach(function(i){wRoles(s,i,['同学'])});wRoles(s,0,['校长']);
wAdd(s,0,'ss_notebook');wAdd(s,2,'ss_notebook');wAdd(s,3,'ss_notebook');
wSlot(s,1010,612,'y_ask y_answer y_read y_late y_borrow a_quiet a_loud a_busy z_vote z_win z_lose',{sc:.85});wSlot(s,880,450,'sub_math sub_en sub_zh sub_geo sub_hist sub_art sub_music sub_pe sub_phy sub_chem sub_bio',{sc:.42,rel:'wall',p:.9});wSlot(s,225,470,'sub_math sub_en sub_zh sub_geo sub_hist sub_art sub_music sub_pe sub_de sub_fr sub_it',{sc:.42,rel:'wall',p:.8});
/* clothes shop */
s=wS('clothes');s.moods=1;s.bg=function(){return wRoom({wall:'#f4eaf1',floor:'#d8cbbf',fy:560,tile:1,wallx:NR(0,200,1200,40,'#8e63c7')+T(600,230,0,'服装店',26,'#fff')})};
wRoles(s,0,['顾客']);wRoles(s,2,['顾客','客人']);
wAdd(s,0,'cw_vest cw_swimsuit cw_miniskirt cw_longskirt');wAdd(s,1,'cw_raincoat cw_downjacket cw_suit cw_waistcoat cw_trench');wAdd(s,2,'cw_trackpants cw_sweatshirt cw_denimjacket cw_longpants');
wAdd(s,3,'cw_strawhat cw_sunhat cw_bowtie');wAdd(s,4,'cw_sandals cw_flipflops cw_canvas');wAdd(s,5,'cw_bowtie cw_sunhat');wAdd(s,6,'cw_rainboots');
wSlot(s,650,440,'m_sale m_price buy_promo',{rel:'wall',p:.9});wSlot(s,230,757,'a_exp a_cheap a_new a_old a_long a_shortlen a_big a_small y_wear buy_return buy_gift m_spend',{sc:.9});
/* hospital */
s=wS('hospital');s.moods=1;s.bg=function(){return wRoom({wall:'#e8f2f4',floor:'#cfd8dc',fy:560,tile:1,win:[640],wallx:NR(0,300,1200,8,'#9ad'),dado:'#d9e8ec',dh:120})};
s.items.filter(function(i){return i.id==='clk'})[0].y=250;
wSlot(s,130,757,'sym_head sym_cough sym_fever sym_tooth sym_belly sym_throat sym_cold sym_allergy sym_break sym_ankle hp_vomit hp_stuffy hp_rash',{sc:.92});
wSlot(s,960,606,'hp_blood hp_vaccine hp_checkup hp_breath hp_rinse job_dentist hp_pull',{sc:.8});wSlot(s,140,470,'hp_er',{rel:'wall',sc:.8,p:.8});wSlot(s,640,757,'a_sick sym_faint a_weak a_strong hp_drip y_give',{sc:.85,p:.6});
/* bank */
s=wS('bank');s.moods=1;s.bg=function(){return wRoom({wall:'#eef0e4',floor:'#cfc8bc',fy:560,tile:1,wallx:NR(0,150,1200,46,'#2c4570')+T(600,182,0,'银行 · BANK',24,'#f2c230')})};
wRoles(s,1,['顾客']);wRoles(s,2,['客人']);wAdd(s,1,'m_receipt m_change');wAdd(s,2,'m_coupon m_change');
s.slots[3].pool=wQ('m_save m_spend m_lend a_exp a_cheap y_borrow job_guard');s.slots[3].sc=.9;s.slots[3].y=757;
/* office */
s=wS('office');s.moods=1;s.bg=function(){return wRoom({wall:'#eef1f4',floor:'#b9c2c8',fy:560,tile:1,win:[300]})};
wItem(s,'ac','hm_aircon',880,250,{z:1});wAdd(s,1,'ss_notebook ss_email');wAdd(s,3,'ss_notebook');
wSlot(s,480,758,'a_busy y_late z_help y_post z_vote y_ask y_answer job_engineer job_reporter z_welcome',{sc:.88,p:.9});
/* station */
s=wS('station');s.moods=1;
wItem(s,'tm','tv_ticketmachine',340,728);wAdd(s,2,'tv_timetable');wAdd(s,1,'tv_lostfound tv_luggage');s.slots[0].pool=wQ('x_wave y_late z_search x_pull tv_delay y_give z_welcome tv_luggage a_heavy a_crowded');s.slots[0].x=440;s.slots[0].y=757;s.slots[0].sc=.88;
/* airport */
s=wS('airport');s.moods=1;s.bg=function(){return wRoom({wall:'#eef3f7',floor:'#d9dee2',fy:560,tile:1})};
wAdd(s,0,'tv_visa');wAdd(s,2,'tv_visa ss_camera');wAdd(s,3,'tv_luggage tv_baggageclaim');wAdd(s,4,'tv_souvenir ss_camera');
wSlot(s,470,360,'tv_exit',{rel:'wall',sc:.8,p:.7});wSlot(s,860,610,'tv_delay job_guide x_wave y_late z_welcome a_far a_heavy z_search',{sc:.8,p:.9});
s=wS('weather');s.nomood=1;
})();
/* ---------- look inside ---------- */
function wCase(c,inner,shelves,door){return function(){var s=shadow(900)+R(-430,-548,640,542,c,22)+R(-408,-528,596,502,inner,12);
  shelves.forEach(function(y){s+=NR(-408,y,596,9,shade(inner,-.14))+NR(-408,y,596,3,'#fff',0,.6)});
  if(door){s+=P('M214 -548l230 34l0 500l-230 8z',shade(c,-.06))+P('M236 -500l186 26l0 430l-186 6z',inner,2);door.forEach(function(y){s+=R(240,y,178,12,shade(c,-.16),4,1.6)})}return s}}
function wInside(id,word,en,icon,parent,draw,rows,bgc,dx){dx=dx||0;var k='w_'+id;sp(k,word,900,548,draw);var slots=[];
  rows.forEach(function(r){r[1].forEach(function(x){slots.push({x:x+dx,y:r[0],on:'box',rel:'in',pool:wQ(r[2]),sc:r[3]||1.3,p:r[4]})})});
  SCENES.push({id:id,place:word,en:en,icon:icon,vb:[0,170,1200,590],static:1,inside:1,parent:parent,bg:function(){return wRoom({wall:bgc[0],floor:bgc[1],fy:640})},items:[{id:'box',s:k,x:600+dx,y:748,nohs:1,z:1}],slots:slots,spots:[]})}
wInside('in_fridge','冰箱','Im Kühlschrank','🧊','kitchen',wCase('#e3eaee','#f8fcfd',[-380,-230,-90],[-390,-250,-110]),[
 [366,[250,360,470,580,690],'milk fd_yogurt fd_cheese fd_butter eggs juice fd_icetea fd_cocoa cake'],
 [516,[250,360,470,580,690],'fd_pork fd_beef fd_chicken fd_fishmeat fd_shrimp fd_crab fd_ham fd_sausage fd_shells noodles'],
 [656,[250,360,470,580,690],'fv_veg fv_lettuce fv_spinach fv_broccoli fv_celery fv_beans tomato cucumber carrot mushroom eggplant pepper cabbage fv_cauli'],
 [356,[880,970],'fd_cola fd_soda fd_mineral beer bottle',1.15],[496,[880,970],'fv_blueberry fv_cherry fv_kiwi fv_plum lemon strawberry grapes',1.15],[636,[880,970],'wine juice water fd_greentea fd_blacktea',1.15]],['#f6eedb','#e7d3b0']);
wInside('in_cupboard','橱柜','Im Küchenschrank','🍴','kitchen',wCase('#c99560','#f4e6cd',[-380,-200],null),[
 [366,[250,350,450,550,650,730],'bowl plate cup teapot kt_measure kt_blender kettle pot pan bottle',1.25],
 [546,[250,350,450,550,650,730],'kt_cleaver kt_board kt_peeler kt_opener kt_turner kt_sieve kt_whisk kt_skimmer kt_tablespoon',1.35],
 [718,[250,350,450,550,650,730],'chopsticks fork spoon knife fd_snack fd_greentea fd_blacktea coffee noodles',1.3]],['#f6eedb','#e7d3b0'],110);
wInside('in_wardrobe','衣柜','Im Kleiderschrank','👚','bedroom',function(){return wCase('#c99560','#f6ead6',[-150],null)()+L(-400,-500,180,-500,7,'#8d6b4a')},[
 [460,[240,350,460,570,680],'tshirt shirt sweater coat dress skirt jeans trousers cw_vest cw_swimsuit cw_miniskirt cw_longskirt cw_raincoat cw_downjacket cw_suit cw_waistcoat cw_trench cw_sweatshirt cw_denimjacket cw_longpants cw_trackpants',1.55],
 [596,[250,360,470,580,690],'hat scarf gloves tie sunglasses cw_strawhat cw_sunhat cw_bowtie shorts bag',1.2],
 [720,[250,360,470,580,690],'sneakers leathershoes slippers cw_sandals cw_flipflops cw_canvas cw_rainboots',1.4]],['#e5ecf5','#d9b07c'],110);
wInside('in_suitcase','行李箱','Im Koffer','🧳','airport',function(){return shadow(900)+R(-430,-520,640,250,'#3f7fd0',26)+R(-408,-500,596,210,'#e6eef8',14)+R(-430,-262,640,256,'#3f7fd0',26)+R(-408,-242,596,214,'#e6eef8',14)+R(-60,-552,120,36,'none',14,7)+L(-430,-266,210,-266,5,'#2c5d9b')},[
 [466,[250,360,470,580,690],'passport ticket boardingpass tv_visa ss_camera sunglasses wallet creditcard tv_souvenir books dictionary ss_notebook',1.3],
 [716,[250,360,470,580,690],'tshirt shorts cw_swimsuit cw_sandals cw_sunhat cw_flipflops toothbrush toothpaste shampoo comb towel umbrella_s hat cw_strawhat',1.2]],['#eef3f7','#d9dee2'],110);
wInside('in_toolbox','工具箱','Im Werkzeugkasten','🧰','farm',function(){var s=wCase('#b9412f','#ece6da',[-250],null)();for(var x=-390;x<180;x+=26)for(var y=-510;y<-270;y+=26)s+=NE(x,y,2.4,2.4,'#b9ad98');return s},[
 [486,[250,360,470,580,690],'tl_screwdriver tl_hammer tl_drill tl_wrench tl_pliers tl_pump',1.5],
 [718,[250,360,470,580,690],'tl_paintcan tl_helmet tl_tyre tl_jerrycan kt_measure tl_ladder',1.3]],['#e9e4d8','#b9a88a'],110);
