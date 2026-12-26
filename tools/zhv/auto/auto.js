/* ===== a right answer goes on by itself (tools/zhv/auto/auto.py) =====
   Every exercise writes its answer into .fb (class ok or bad) with the button #nx. After a right one #nx is pressed here: after a short look
   at the ✓ (AUTOMIN), and when the answer is being read aloud, at its end (at the latest after AUTOMAX). A mistake waits for the button as before,
   and so do new-word cards, results and the end of Zuordnen (its button opens another picture). The button still goes on at once;
   a tap on the answer itself (🔊, reading on) stops the clock, then the button decides. */
var AUTOMIN=900,AUTOMAX=3000;
(function(){
  var last=null,timer=0,at=0,seen=new WeakSet();
  function talking(){try{return speechSynthesis.speaking||speechSynthesis.pending}catch(e){return false}}
  function arm(nx){clearTimeout(timer);var t0=Date.now();
    timer=setTimeout(function step(){
      if(!nx.isConnected)return;
      if(talking()&&Date.now()-t0<AUTOMAX){timer=setTimeout(step,100);return}
      var f=nx.closest('.fb');if(document.hidden||!f||!f.getClientRects().length)return;      /* the drill was left: the button waits */
      var docked=nx.hasAttribute('data-dp-docked');at=Date.now();nx.click();
      if(docked)setTimeout(function(){try{window.scrollTo({top:0,behavior:'smooth'})}catch(e){}},60)},AUTOMIN)}
  /* an answered question left standing in another tab keeps its own #nx: look at all of them */
  function look(){[].forEach.call(document.querySelectorAll('[id=nx]'),function(nx){if(seen.has(nx))return;seen.add(nx);last=nx;clearTimeout(timer);
    if(nx.closest('.fb.ok')&&!(CUR&&CUR.mode==='match'))arm(nx)})}
  new MutationObserver(look).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointerdown',function(e){var t=e.target;if(last&&last.isConnected&&t.closest&&t.closest('.fb')&&!t.closest('#nx'))clearTimeout(timer)},true);
  /* a tap meant for the button that comes just too late must not answer the next question */
  document.addEventListener('click',function(e){if(e.isTrusted&&e.detail&&Date.now()-at<350&&e.target.closest&&e.target.closest('.opt,.tile')){e.stopPropagation();e.preventDefault()}},true);
})();
