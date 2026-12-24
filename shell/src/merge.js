/* Combining two copies of a drill's progress, entry by entry (used by the sync in core.js).
   merge(base, mine, theirs) takes three JSON texts: what both devices had at the last sync (or null), this device's copy and the synced copy.
   - What only one side changed since the last sync is taken from that side, removals included.
   - What both sides changed is combined one level deeper. A single card or task (an object without objects inside) is never mixed:
     the copy that was practised later or more often is kept whole.
   - Settings (o, opt, set …) stay as they are on this device. Counters take the higher number.
   Returns {v: the combined text, got: how many entries came from the other copy}. */
(function(W){
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)}
function eq(a,b){return a===b||JSON.stringify(a)===JSON.stringify(b)}
function has(o,k){return isObj(o)&&Object.prototype.hasOwnProperty.call(o,k)}
/* one card or task: plain values (it may also carry a short list); a map whose values are all lists (answers per day) is not one */
function leaf(o){var plain=0,n=0;for(var k in o){n++;if(isObj(o[k])||(Array.isArray(o[k])&&o[k].some(function(x){return x&&typeof x==='object'})))return false;if(!Array.isArray(o[k]))plain++}return !n||plain>0}
var OPTS={o:1,O:1,opt:1,opts:1,set:1,prefs:1,view:1,settings:1};
/* which copy of one card was practised later / more: times first, then counters, then the later due date */
var ORDER=['t','ts','last','at','u','s','n','r','a','due','d'];
function pick(l,r){for(var i=0;i<ORDER.length;i++){var k=ORDER[i],x=+l[k],y=+r[k];if(isFinite(x)&&isFinite(y)&&x!==y)return y>x?r:l}
  var sum=function(o){var n=0;for(var k in o)if(typeof o[k]==='number')n+=o[k];return n},a=sum(l),b=sum(r);return b>a?r:l}
function nums(a){return a.every(function(x){return typeof x==='number'})}
function ided(a){return a.length>0&&a.every(function(x){return isObj(x)&&x.id!=null})}
function arr(b,l,r,c){
  if(nums(l)&&nums(r)){var s=function(a){return a.reduce(function(x,y){return x+y},0)};if(s(r)>s(l)){c.got++;return r}return l}
  var B=Array.isArray(b)?b:[];
  if((ided(l)||!l.length)&&(ided(r)||!r.length)&&(l.length||r.length)){   /* a list of records with an id: one record at a time, in this device's order */
    var by=function(a){var m={};a.forEach(function(x){m[x.id]=x});return m},bl=by(l),br=by(r),bb=ided(B)?by(B):{},out=[];
    l.forEach(function(x){if(has(br,x.id))out.push(m3(bb[x.id],x,br[x.id],c,''));else if(!(has(bb,x.id)&&eq(bb[x.id],x)))out.push(x);else c.got++});
    r.forEach(function(x){if(has(bl,x.id))return;if(has(bb,x.id)&&eq(bb[x.id],x))return;out.push(x);c.got++});return out}
  var key=function(x){return JSON.stringify(x)},inL={},inR={},inB={},o2=[];l.forEach(function(x){inL[key(x)]=1});r.forEach(function(x){inR[key(x)]=1});B.forEach(function(x){inB[key(x)]=1});
  l.forEach(function(x){var k=key(x);if(inB[k]&&!inR[k]){c.got++;return}o2.push(x)});
  r.forEach(function(x){var k=key(x);if(inL[k]||inB[k])return;o2.push(x);c.got++});return o2}
function m3(b,l,r,c,name){
  if(eq(l,r))return l;
  if(b!==undefined&&eq(l,b)){c.got++;return r}
  if(b!==undefined&&eq(r,b))return l;
  if(OPTS[name])return l;
  if(isObj(l)&&isObj(r)){
    if(leaf(l)&&leaf(r)&&name!==null){var p=pick(l,r);if(p===r)c.got++;return p}
    var out={},k;
    for(k in l){if(!has(l,k))continue;
      if(has(r,k))out[k]=m3(has(b,k)?b[k]:undefined,l[k],r[k],c,k);
      else if(has(b,k)&&eq(b[k],l[k]))c.got++;            /* removed on the other device, untouched here */
      else out[k]=l[k]}
    for(k in r){if(!has(r,k)||has(l,k))continue;
      if(has(b,k)&&eq(b[k],r[k]))continue;                /* removed here, untouched there */
      out[k]=r[k];c.got++}
    return out}
  if(Array.isArray(l)&&Array.isArray(r))return arr(b,l,r,c);
  if(typeof l==='number'&&typeof r==='number'){if(r>l){c.got++;return r}return l}
  return l}
function parse(s){if(s==null)return undefined;try{return JSON.parse(s)}catch(e){return undefined}}
function merge(base,mine,theirs){
  if(mine==null)return {v:theirs,got:1};if(theirs==null)return {v:mine,got:0};if(mine===theirs)return {v:mine,got:0};
  var l=parse(mine),r=parse(theirs),b=parse(base),c={got:0};
  if(!((isObj(l)&&isObj(r))||(Array.isArray(l)&&Array.isArray(r))))return {v:mine,got:0};       /* a plain value (a flag, a tab name): this device's */
  var m=m3(b,l,r,c,null);
  return {v:eq(m,l)?mine:eq(m,r)?theirs:JSON.stringify(m),got:c.got}}
/* how many entries (cards, tasks, days …) differ between two copies: for the line that says what a sync brought */
function diffN(a,b){if(eq(a,b))return 0;if(isObj(a)&&isObj(b)&&!(leaf(a)&&leaf(b))){var n=0,k;for(k in a)if(has(a,k))n+=has(b,k)?diffN(a[k],b[k]):1;for(k in b)if(has(b,k)&&!has(a,k))n++;return n}
  if(Array.isArray(a)&&Array.isArray(b)&&!nums(a))return Math.max(1,Math.abs(a.length-b.length));return 1}
merge.diff=function(x,y){var a=parse(x),b=parse(y);return a===undefined||b===undefined?1:diffN(a,b)};
W.__dpMerge3=merge;
if(typeof module!=='undefined')module.exports=merge;
})(typeof window!=='undefined'?window:globalThis);
