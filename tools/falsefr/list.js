/* Ложные друзья: search and filters of the list tab */
(function(){var F='';
function low(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\u0301/g,'').trim()}
function run(){var i=document.getElementById('ffq');if(!i)return;var q=low(i.value),any=0;
  document.querySelectorAll('.ffg').forEach(function(g){var n=0;g.querySelectorAll('.ff').forEach(function(a){var ok=(!F||a.dataset.k.indexOf(F)>=0)&&(!q||a.dataset.s.indexOf(q)>=0);a.hidden=!ok;if(ok)n++});g.hidden=!n;any+=n});
  document.getElementById('ff0').hidden=!!any}
document.addEventListener('input',function(e){if(e.target.id==='ffq')run()});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ff]');if(!b)return;F=b.dataset.ff;
  document.querySelectorAll('[data-ff]').forEach(function(z){z.setAttribute('aria-pressed',String(z===b))});run()});
})();
