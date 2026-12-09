(function(){
  var MQ=matchMedia('(pointer:coarse) and (max-width:640px)'),body=document.body;
  /* bars: hide/show on the drills' request */
  function set(h){/* the bars stay put while scrolling (Dec 2026): hiding them on scroll felt like a bug; focus mode (˅) still gives the full screen */h=false;body.classList.toggle('dp-hc',!!h)}
  addEventListener('message',function(e){var m=e.data;if(m&&m.dp==='chrome')set(m.hide)});
  addEventListener('drillpack:switch',function(){set(false);setTimeout(fit,30)});
  MQ.addEventListener&&MQ.addEventListener('change',function(){if(!MQ.matches)set(false)});
  /* section switcher: fade the side that has more, keep the chosen one in view */
  function fit(){var s=document.querySelector('#grpbar .seg2');if(!s||!MQ.matches)return;
    var m=s.scrollWidth-s.clientWidth;s.classList.toggle('dp-more-r',m>4&&s.scrollLeft<m-4);s.classList.toggle('dp-more-l',m>4&&s.scrollLeft>4);
    if(!s.dataset.dpS){s.dataset.dpS='1';s.addEventListener('scroll',function(){var m=s.scrollWidth-s.clientWidth;s.classList.toggle('dp-more-r',m>4&&s.scrollLeft<m-4);s.classList.toggle('dp-more-l',m>4&&s.scrollLeft>4)},{passive:true})}
    var a=s.querySelector('[aria-pressed="true"]');if(a){var sr=s.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.left<sr.left+8||ar.right>sr.right-8)s.scrollLeft+=ar.left-sr.left-(sr.width-ar.width)/2}}
  var g=document.getElementById('grpbar');if(g)new MutationObserver(function(){setTimeout(fit,0)}).observe(g,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',function(){setTimeout(fit,160)});setTimeout(fit,300);
})();
