/*@@THEME_ENGINE@@*/

;

/* focus mode: ˅ in the bar hides it, the tab at the bottom (tap or swipe up) shows it again; remembered on this device */
(function(){
  var b=document.body,K='dp-focus',hide=document.getElementById('fcsHide'),show=document.getElementById('fcsShow');
  if(!hide||!show)return;
  function set(on){b.classList.toggle('dp-focus',on);try{on?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch(e){}
    try{dispatchEvent(new Event('resize'))}catch(e){}}
  try{if(localStorage.getItem(K)==='1')b.classList.add('dp-focus')}catch(e){}
  hide.addEventListener('click',function(){set(true);show.focus({preventScroll:true})});
  show.addEventListener('click',function(){set(false);hide.focus({preventScroll:true})});
  var y0=null;
  show.addEventListener('touchstart',function(e){y0=e.touches[0].clientY},{passive:true});
  show.addEventListener('touchmove',function(e){if(y0!=null&&y0-e.touches[0].clientY>12){y0=null;set(false)}},{passive:true});
  show.addEventListener('touchend',function(){y0=null},{passive:true});
})();

;

/* ⋮ → Display: one choice of look — colour themes (Sun, Spring morning, Cosmic violet, Classic) or the Night / E-ink filters */
(function(){var box=document.querySelector('.look');if(!box)return;var E=document.getElementById('einkBtn'),N=document.getElementById('nightBtn');
  function on(b){return b&&b.getAttribute('aria-pressed')==='true'}
  function th(){return window.__dpTheme&&window.__dpTheme.theme?window.__dpTheme.theme():'sun'}
  function cur(){return on(N)?'night':on(E)?'eink':th()}
  function paint(){var c=cur();[].forEach.call(box.querySelectorAll('[data-look]'),function(b){b.setAttribute('aria-checked',String(b.dataset.look===c))})}
  function tell(){[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage({dp:'theme'},'*')}catch(e){}})}
  box.addEventListener('click',function(e){var b=e.target.closest('[data-look]');if(!b)return;var x=b.dataset.look;
    if(x==='eink'){if(on(N))N.click();if(!on(E))E.click()}else if(x==='night'){if(!on(N))N.click()}
    else{if(on(N))N.click();if(on(E))E.click();try{localStorage.setItem('drillpack:shell:theme',x)}catch(err){}if(window.__dpTheme)window.__dpTheme.apply();tell()}
    paint()});
  document.getElementById('menu').addEventListener('click',function(){setTimeout(paint,0)});paint();
  /* a look chosen on another device arrived through sync */
  window.__dpLookSync=function(){if(window.__dpLookApply)window.__dpLookApply();if(window.__dpTheme)window.__dpTheme.apply();tell();paint()}})();
