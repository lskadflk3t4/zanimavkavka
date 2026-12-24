/* Connecting a second device without typing the token: a connected device shows a QR code (Settings → Sync), the new one scans it with its camera.
   The code holds the GitHub token, so it is drawn only when you ask for it and hidden again after a minute. Nothing goes over the network for this.
   Libraries (loaded only when needed): shell/vendor/qrcode.js (drawing, MIT) and shell/vendor/jsqr.js (reading, Apache 2.0). */
(function(){var D=document,S=window.__dpSync,show=D.getElementById('qrShow'),box=D.getElementById('qrBox'),scan=D.getElementById('qrScan'),PRE='LDSYNC1:';
if(!S||!show||!box||!scan)return;
function lib(src,ok){return new Promise(function(res,rej){if(ok())return res();var s=D.createElement('script');s.src=src;s.onload=function(){res()};s.onerror=function(){rej(new Error('load'))};D.head.appendChild(s)})}
function msg(t,err){var m=D.getElementById('ghMsg');if(m){m.textContent=t;m.className='msg'+(err?' err':'')}}
/* ---------- show ---------- */
var hideT=0;
function hide(){clearTimeout(hideT);box.hidden=true;var c=D.getElementById('qrCv');c.width=c.width;show.textContent='Show the code'}
show.addEventListener('click',function(){if(!box.hidden){hide();return}var t=S.token();if(!t){msg('Connect this device first.',1);return}
  lib('shell/vendor/qrcode.js',function(){return !!window.qrcode}).then(function(){var q=window.qrcode(0,'M');q.addData(PRE+t);q.make();
    var n=q.getModuleCount(),cell=Math.max(3,Math.floor(300/(n+8))),c=D.getElementById('qrCv'),x=c.getContext('2d');c.width=c.height=(n+8)*cell;
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*cell,(r+4)*cell,cell,cell);
    box.hidden=false;show.textContent='Hide the code';clearTimeout(hideT);hideT=setTimeout(hide,60000)},function(){msg('The code could not be drawn. Paste the token on the other device.',1)})});
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden'){if(!box.hidden)hide();stop()}});
var bk=D.getElementById('bkClose');if(bk)bk.addEventListener('click',function(){if(!box.hidden)hide()});
/* ---------- scan ---------- */
var ov=null,stream=null,timer=0;
function stop(){clearInterval(timer);timer=0;if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}if(ov){ov.remove();ov=null}}
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)scan.hidden=false;
scan.addEventListener('click',function(){if(ov)return;msg('');
  ov=D.createElement('div');ov.className='qr-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Scan the sync code');
  ov.innerHTML='<video playsinline muted></video><p>Point the camera at the code on your connected device (Settings → Sync → Connect another device).</p><button type="button" class="b">Cancel</button>';
  D.body.appendChild(ov);ov.querySelector('button').onclick=stop;var v=ov.querySelector('video'),note=ov.querySelector('p'),cv=D.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  Promise.all([navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}),lib('shell/vendor/jsqr.js',function(){return !!window.jsQR})]).then(function(a){
    if(!ov){a[0].getTracks().forEach(function(t){t.stop()});return}stream=a[0];v.srcObject=stream;var p=v.play();if(p)p.catch(function(){});
    timer=setInterval(function(){if(!v.videoWidth)return;var w=Math.min(640,v.videoWidth),h=Math.round(v.videoHeight*w/v.videoWidth);cv.width=w;cv.height=h;cx.drawImage(v,0,0,w,h);
      var r=null;try{r=window.jsQR(cx.getImageData(0,0,w,h).data,w,h)}catch(e){}
      if(!r||!r.data)return;if(r.data.indexOf(PRE)!==0){note.textContent='That is a different QR code. Show the one from Settings → Sync on your connected device.';return}
      stop();S.join(r.data.slice(PRE.length))},220)},
    function(e){stop();msg(e&&e.name==='NotAllowedError'?'The camera is blocked for this site. Allow it in the browser, or paste the token instead.':'The camera could not be opened here. Paste the token instead.',1)})});
})();
