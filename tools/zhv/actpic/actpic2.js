/* ===== 看图: finished pictures on the activity cards, part 2 (last): see part 1 ===== */
(function(){var L=typeof RUS!=='undefined'?'r':typeof DEMAP!=='undefined'?'d':'z';
  function tl(s){return String(s).replace(/[.?!,;:„“«»—"]/g,'').split(/\s+/).filter(Boolean)}
  Object.keys(APC).forEach(function(k){var a=APC[k],s=SP[k];if(!s||a.o&&L!=='z')return;s.d=apPic(k);s._clip=1;s.pic=1;
    if(L==='z'){s.sent=a.z;s.tiles=a.t.slice();s.de=a.d}else{s.sent=a[L];s.tiles=tl(a[L]);s.de='';s.say=0}});
  /* a drawn card that is made again after the words were renamed must not keep its Chinese sentence in the German and Russian drills */
  if(L!=='z')Object.keys(SP).forEach(function(k){var s=SP[k];if(!s.card||!/[一-鿿]/.test(s.sent||''))return;s.sent=L==='d'?s.de||'':RUS[s.de]||'';s.tiles=tl(s.sent);s.de='';s.say=0});
  var all0=ftAll;ftAll=function(){return all0().concat(Object.keys(APC).filter(function(k){return !(APC[k].o&&L!=='z')}).map(function(k){return APB+k.slice(2)+'.webp'}))}})();
