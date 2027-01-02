/* Language Drills service worker.
   Raise VERSION (v44 -> v45 ...) when you upload changed files, so installed copies update.
   Several apps live on the same web address and share one cache store in the browser. This one only
   ever touches caches whose names start with "drills-", so the other apps keep their offline files. */
const VERSION='v240';
const CORE='drills-core-'+VERSION, AUDIO='drills-audio-v1', PICS='drills-pics-v1';   /* PICS: the pictures in pic/ – kept across updates, like the audio */
const LEGACY_AUDIO='audio-v1';                          /* name used up to v43: its files are moved over, not downloaded again */
const isOld=k=>(k.startsWith('drills-')&&k!==CORE&&k!==AUDIO&&k!==PICS)||/^core-v\d+$/.test(k);   /* only this app's own old caches */
const CORE_FILES=["index.html", "shell/app.js", "shell/shell-a.css", "shell/shell-b.css", "shell/pages.css", "shell/vendor/qrcode.js", "shell/vendor/jsqr.js", "find-ru.json", "shell/store.js", "shell/sun-extra.css", "listen-index.json", "media-size.json", "audio-1/dips.json", "audio-2/dips.json", "audio-3/dips.json", "audio-4/dips.json", "audio-5/dips.json", "audio-6/dips.json", "audio-7/dips.json", "audio-8/dips.json", "phrases.js", "manifest.webmanifest", "listening-data.json", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/sc/zh-96.png", "icons/sc/ru-96.png", "icons/sc/de-96.png", "icons/sc/fr-96.png", "icons/sc/en-96.png", "icons/sc/by-96.png", "icons/sc/cu-96.png", "listening-lex.json", "listening2-data.json", "listening2-lex.json", "dehoer-data.json", "tones-data.json", "story-data.json", "story-lex.json", "podcast-data.json", "podcast-lex.json", "fog-data.json", "fog-lex.json", "alien-data.json", "alien-lex.json", "apps/ru.html", "apps/de.html", "apps/satz.html", "apps/hsk.html", "apps/fr.html", "apps/en.html", "apps/wf.html", "apps/case.html", "apps/zhl.html", "apps/zhl2.html", "apps/by.html", "apps/cu.html", "apps/zhv.html", "apps/debild.html", "apps/rubild.html", "apps/deirr.html", "apps/derek.html", "apps/dehoer.html", "apps/desatz.html", "apps/dekarten.html", "apps/zhkarten.html", "apps/zhprep.html", "apps/zhpat.html", "apps/zhkou.html", "apps/zhmy.html", "apps/zhpod.html", "apps/zhfog.html", "apps/zhalien.html", "apps/zhsent.html", "apps/zhtone.html", "apps/ruconn.html", "apps/rusatz.html", "apps/ruth.html", "apps/motion.html", "apps/deconn.html", "apps/denat.html", "apps/deff.html", "apps/ruff.html", "apps/rubg.html", "apps/zhff.html", "apps/frnat.html", "apps/ennat.html", "apps/frconn.html", "apps/enconn.html", "apps/zhconn.html", "apps/zhpart.html", "apps/rudeprep.html", "apps/rul.html", "apps/bridge.html", "apps/deakad.html", "apps/frakad.html", "apps/analiz.html", "analiz-data.json", "apps/zhret.html", "zhret-data.json", "apps/write.html", "write-data.json", "apps/zhhom.html", "zhhom-data.json", "apps/zhrad.html", "zhrad-data.json", "apps/zhzi.html", "zhzi-data.json", "apps/zhmw.html", "zhmw-data.json", "hsk-official.json", "zh-gram.json", "de-gram.json", "ru-gram.json", "apps/ruend.html", "ruend-data.json", "apps/deend.html", "deend-data.json", "apps/real.html", "lx-ru.json", "lx-rudeprep.json", "lx-rusatz.json", "lx-de.json", "lx-derek.json", "lx-satz.json", "lx-zhpat.json", "lx-zhpart.json", "lx-zhprep.json", "lx-zhsent.json", "real-zh.json", "real-de.json", "real-ru.json", "real-zh-vocab.json", "real-de-vocab.json", "real-ru-vocab.json", "zhsent-more.json", "bridge-rm.json", "bridge-pv.json", "bridge-col.json", "bridge-x.json", "bridge-heard.json", "fonts/caveat-ea9ad85a.woff2", "fonts/caveat-afe89756.woff2", "fonts/caveat-5b59be73.woff2", "fonts/caveat-8a01467a.woff2", "fonts/literata-3a540963.woff2", "fonts/literata-6fcebb59.woff2", "fonts/literata-73bca12f.woff2", "fonts/literata-41df91de.woff2", "fonts/manrope-5d8e0798.woff2", "fonts/manrope-d8fc94bf.woff2", "fonts/manrope-1f62546f.woff2", "fonts/manrope-b4295101.woff2", "fonts/gloock-7247c68b.woff2", "fonts/gloock-6d30574b.woff2", "fonts/gloock-a2ca3226.woff2", "fonts/figtree-a310474d.woff2", "fonts/figtree-57fd1acf.woff2", "fonts/bricolage-grotesque-094ba9c3.woff2", "fonts/bricolage-grotesque-11f6ab2d.woff2", "fonts/source-sans-3-d37f02e3.woff2", "fonts/source-sans-3-a65c3b53.woff2", "fonts/source-sans-3-ea449cc6.woff2", "fonts/source-sans-3-114a0e5e.woff2", "fonts/newsreader-a40c6200.woff2", "fonts/newsreader-5d70b133.woff2", "fonts/newsreader-ee0be582.woff2", "fonts/newsreader-3e7cd790.woff2", "fonts/ibm-plex-sans-condensed-83696d50.woff2", "fonts/ibm-plex-sans-condensed-7c943d3a.woff2", "fonts/ibm-plex-sans-condensed-e78f94e2.woff2", "fonts/ibm-plex-sans-condensed-0352a661.woff2", "fonts/ibm-plex-sans-condensed-b40f24a1.woff2", "fonts/ibm-plex-sans-condensed-0d1197be.woff2", "fonts/ibm-plex-sans-condensed-924b8b74.woff2", "fonts/ibm-plex-sans-condensed-9cd3677a.woff2", "fonts/ibm-plex-sans-condensed-3b6cf2bb.woff2", "fonts/noto-serif-sc-58c9219d.woff2", "fonts/noto-serif-sc-ca0866e3.woff2", "fonts/libre-caslon-text-ce4653dc.woff2", "fonts/libre-caslon-text-f9fcb1b0.woff2", "fonts/libre-caslon-text-3ddbe223.woff2", "fonts/libre-caslon-display-e2536aff.woff2", "fonts/ibm-plex-sans-24828974.woff2", "fonts/ibm-plex-sans-4d42c785.woff2", "fonts/ibm-plex-sans-90d9c226.woff2", "fonts/ibm-plex-mono-bb87500e.woff2", "fonts/ibm-plex-mono-d32f0e07.woff2", "zhrad-dict.json", "zhrad/g/0.json", "zhrad/g/1.json", "zhrad/g/2.json", "zhrad/g/3.json", "zhrad/g/4.json", "zhrad/g/5.json", "zhrad/g/6.json", "zhrad/g/7.json", "zhrad/g/8.json", "zhrad/g/9.json", "zhrad/g/10.json", "zhrad/g/11.json", "zhrad/g/12.json", "zhrad/g/13.json", "zhrad/g/14.json", "zhrad/g/15.json", "zhrad/g/16.json", "zhrad/g/17.json", "zhrad/g/18.json", "zhrad/g/19.json", "zhrad/g/20.json", "zhrad/g/21.json", "zhrad/g/22.json", "zhrad/g/23.json", "zhrad/g/24.json", "zhrad/g/25.json", "zhrad/g/26.json", "zhrad/g/27.json", "zhrad/g/28.json", "zhrad/g/29.json", "zhrad/g/30.json", "zhrad/g/31.json", "zhrad/g/32.json", "zhrad/g/33.json", "zhrad/g/34.json", "zhrad/g/35.json", "zhrad/g/36.json", "zhrad/g/37.json", "zhrad/g/38.json", "zhrad/g/39.json", "zhrad/g/40.json", "zhrad/g/41.json", "zhrad/g/42.json", "zhrad/g/43.json", "zhrad/g/44.json", "zhrad/g/45.json", "zhrad/g/46.json", "zhrad/g/47.json", "zhrad/g/48.json", "zhrad/g/49.json", "zhrad/g/50.json", "zhrad/g/51.json", "zhrad/g/52.json", "zhrad/g/53.json", "zhrad/g/54.json", "zhrad/g/55.json", "zhrad/g/56.json", "zhrad/g/57.json", "zhrad/g/58.json", "zhrad/g/59.json", "zhrad/g/60.json", "zhrad/g/61.json", "zhrad/g/62.json", "zhrad/g/63.json", "zhrad/g/64.json", "zhrad/g/65.json", "zhrad/g/66.json", "zhrad/g/67.json", "zhrad/g/68.json", "zhrad/g/69.json", "zhrad/g/70.json", "zhrad/g/71.json", "zhrad/g/72.json", "zhrad/g/73.json", "zhrad/g/74.json", "zhrad/g/75.json", "zhrad/g/76.json", "zhrad/g/77.json", "zhrad/g/78.json", "zhrad/g/79.json", "zhrad/g/80.json", "zhrad/g/81.json", "zhrad/g/82.json", "zhrad/g/83.json", "zhrad/g/84.json", "zhrad/g/85.json", "zhrad/g/86.json", "zhrad/g/87.json", "zhrad/g/88.json", "zhrad/g/89.json", "zhrad/g/90.json", "zhrad/g/91.json", "zhrad/g/92.json", "zhrad/g/93.json", "zhrad/g/94.json", "zhrad/g/95.json", "zhrad/g/96.json", "zhrad/g/97.json", "zhrad/g/98.json", "zhrad/g/99.json", "zhrad/g/100.json", "zhrad/g/101.json", "zhrad/g/102.json", "zhrad/g/103.json", "zhrad/g/104.json", "zhrad/g/105.json", "zhrad/g/106.json", "zhrad/g/107.json", "zhrad/g/108.json", "zhrad/g/109.json", "zhrad/g/110.json", "zhrad/g/111.json", "zhrad/g/112.json", "zhrad/g/113.json", "zhrad/g/114.json", "zhrad/g/115.json", "zhrad/g/116.json", "zhrad/g/117.json", "zhrad/g/118.json", "zhrad/g/119.json", "zhrad/g/120.json", "zhrad/g/121.json", "zhrad/g/122.json", "zhrad/g/123.json", "zhrad/g/124.json", "zhrad/g/125.json", "zhrad/g/126.json", "zhrad/g/127.json"];
/* audio files that were replaced by a new recording under the same name: a saved copy of another size is removed */
const AUDIO_SIZE={};
/* All audio and video live on two media sites; this site holds only code and data.
   zanimavkavka-audio (full, about 890 MB) holds everything in AUDIO_FILES.
   zanimavkavka-audio2 holds the files in MEDIA2_FILES: put NEW recordings there and list them only in MEDIA2_FILES
   (same folder names as always, e.g. "audio-6/075.webm" – the drills don't change).
   Files are saved under this site's short path ("audio-de/01.webm"), so audio already on a device is not downloaded again.
   tools/build_shell.py copies MEDIA2_BASE and MEDIA2_FILES into shell/app.js – run it after editing them. */
const MEDIA_BASE='https://lskadflk3t4.github.io/zanimavkavka-audio/';
const MEDIA2_BASE='https://lskadflk3t4.github.io/zanimavkavka-audio2/';
const MEDIA2_FILES=[
"audio-6/066.webm",
"audio-6/067.webm",
"audio-6/068.webm",
"audio-6/069.webm",
"audio-6/070.webm",
"audio-6/071.webm",
"audio-6/072.webm",
"audio-6/073.webm",
"audio-6/074.webm",
"audio-6/075.webm",
"audio-6/076.webm",
"audio-6/077.webm",
"audio-6/078.webm",
"audio-6/079.webm",
"audio-6/080.webm",
"audio-6/081.webm",
"audio-6/082.webm",
"audio-6/083.webm",
"audio-6/084.webm",
"audio-de/v19.webm",
"audio-de/v20.webm",
"audio-de/v21.webm",
"audio-de/v22.webm",
"audio-de/v23.webm",
"audio-de/v24.webm",
"audio-de/v25.webm",
"audio-de/v26.webm",
"audio-ru/erzhenkov-bezdna-2-41.mp3",
"audio-ru/kommersant-40.mp3",
"audio-ru/kutepov-bolgariya-39.mp3",
"audio-ru/levye-pravye-38.mp3",
"audio-ru/serbiya-37.mp3"
];
const ON2=new Set(MEDIA2_FILES);
const MEDIA=/^(audio|video)-[a-z0-9]+\/[^/]+\.(webm|mp3|mp4|m4a|ogg|opus)$/i;
function mediaOf(url){                                             /* "audio-de/01.webm", or null */
  for(const b of [self.registration.scope,MEDIA_BASE,MEDIA2_BASE]){const u=new URL(b);
    if(url.origin===u.origin&&url.pathname.startsWith(u.pathname)){const p=url.pathname.slice(u.pathname.length);if(MEDIA.test(p))return p}}
  return null}
const keyOf=p=>new URL(p,self.registration.scope).href;          /* where it is saved */
const srcOf=p=>(ON2.has(p)?MEDIA2_BASE:MEDIA_BASE)+p;             /* where it is downloaded from */
const AUDIO_FILES=[
"audio-ru/kommunalki-01.mp3",
"audio-ru/zoomers-02.mp3",
"audio-ru/pertes-03.mp3",
"audio-ru/nvidia-04.mp3",
"audio-ru/hunger-05.mp3",
"audio-ru/mif-sssr-06.mp3",
"audio-ru/mif-oligarhi-07.mp3",
"audio-ru/nomenklatura-08.mp3",
"audio-ru/partii-09.mp3",
"audio-ru/belarus-10.mp3",
"audio-ru/perestroika-11.mp3",
"audio-ru/vybory-1996-12.mp3",
"audio-ru/prihod-putina-13.mp3",
"audio-ru/putin-pervyi-srok-14.mp3",
"audio-ru/premiery-rossii-15.mp3",
"audio-ru/pervyi-den-voiny-16.mp3",
"audio-ru/afgan-17.mp3",
"audio-ru/sssr-1982-85-18.mp3",
"audio-ru/putch-19.mp3",
"audio-ru/referendumy-donbass-20.mp3",
"audio-ru/maidan-21.mp3",
"audio-ru/bratushki-22.mp3",
"audio-ru/varna-23.mp3",
"audio-ru/locked-club-24.mp3",
"audio-ru/locked-club-tehno-25.mp3",
"audio-ru/dima-nova-26.mp3",
"audio-ru/video-koty-sovety-21.mp3",
"audio-ru/video-kotenok-luchshaya-versiya-22.mp3",
"audio-ru/video-matvei-larek-23.mp3",
"audio-ru/video-zombi-apokalipsis-24.mp3",
"audio-ru/video-ne-otkryvai-25.mp3",
"audio-ru/video-babushka-pakety-26.mp3",
"audio-ru/video-chat-podezda-27.mp3",
"audio-ru/video-staraya-kvartira-28.mp3",
"audio-ru/video-elektrichka-29.mp3",
"audio-ru/video-poezd-taiga-30.mp3",
"video-ru/video-koty-sovety-21.mp4",
"video-ru/video-kotenok-luchshaya-versiya-22.mp4",
"video-ru/video-matvei-larek-23.mp4",
"video-ru/video-zombi-apokalipsis-24.mp4",
"video-ru/video-ne-otkryvai-25.mp4",
"video-ru/video-babushka-pakety-26.mp4",
"video-ru/video-chat-podezda-27.mp4",
"video-ru/video-staraya-kvartira-28.mp4",
"video-ru/video-elektrichka-29.mp4",
"video-ru/video-poezd-taiga-30.mp4",
"audio-de/v16.webm",
"audio-de/v17.webm",
"audio-de/v18.webm",
"audio-de/01.webm",
"audio-de/02.webm",
"audio-de/03.webm",
"audio-de/04.webm",
"audio-de/05.webm",
"audio-de/06.webm",
"audio-de/07.webm",
"audio-de/08.webm",
"audio-de/09.webm",
"audio-de/10.webm",
"audio-de/11.webm",
"audio-de/12.webm",
"audio-de/13.webm",
"audio-de/14.webm",
"audio-de/15.webm",
"audio-de/16.webm",
"audio-de/17.webm", "audio-de/u01.webm", "audio-de/u02.webm", "audio-de/u03.webm", "audio-de/u04.webm", "audio-de/u05.webm", "audio-de/u06.webm", "audio-de/v01.webm", "audio-de/v02.webm", "audio-de/v03.webm", "audio-de/v04.webm", "audio-de/v05.webm", "audio-de/v06.webm", "audio-de/u07.webm", "audio-de/v07.webm", "audio-de/v08.webm", "audio-de/v09.webm", "audio-de/v10.webm", "audio-de/v11.webm", "audio-de/v12.webm", "audio-de/v13.webm", "audio-de/v14.webm", "audio-de/v15.webm", "video-de/s01.mp4", "video-de/s02.mp4", "video-de/s03.mp4", "video-de/s04.mp4", "video-de/s05.mp4", "video-de/s06.mp4", "video-de/s07.mp4", "video-de/s08.mp4", "video-de/s09.mp4", "video-de/s10.mp4", "video-de/s11.mp4", "video-de/s12.mp4", "video-de/s13.mp4", "video-de/s14.mp4", "video-de/s15.mp4", "video-de/s16.mp4", "video-de/s17.mp4", "video-de/s18.mp4", "video-de/s19.mp4", "video-de/s20.mp4", "video-de/s21.mp4", "video-de/s22.mp4", "video-de/s23.mp4", "video-de/s24.mp4", "video-de/s25.mp4", "video-de/s26.mp4", "video-de/s27.mp4", "video-de/s28.mp4", "video-de/s29.mp4", "video-de/s30.mp4", "video-de/s31.mp4", "video-de/s32.mp4", "video-de/s33.mp4", "video-de/s34.mp4", "audio-de/t02.webm", "audio-de/t03.webm", "audio-de/t04.webm", "audio-de/t05.webm", "audio-de/t06.webm", "audio-de/t07.webm", "audio-de/t08.webm", "audio-de/t09.webm", "audio-de/t10.webm", "audio-de/t11.webm", "audio-de/t12.webm", "audio-de/t13.webm", "audio-de/a02.webm", "audio-de/a05.webm", "audio-de/a08.webm", "audio-de/a09.webm", "audio-de/a10.webm", "audio-de/a13.webm", "audio-de/c12.webm", "audio-de/c14.webm", "audio-de/d06.webm", "audio-de/d26.webm", "audio-de/e17.webm", "audio-de/e23.webm", "audio-de/m11.webm", "audio-de/m12.webm", "audio-de/m13.webm", "audio-de/m14.webm", "audio-de/m31.webm", "audio-de/m32.webm", "audio-de/m33.webm", "audio-de/m34.webm", "audio-de/m51.webm", "audio-de/m52.webm", "audio-de/m53.webm", "audio-de/m54.webm",
"audio-5/001.webm", "audio-5/002.webm", "audio-5/003.webm", "audio-5/004.webm", "audio-5/005.webm", "audio-5/006.webm", "audio-5/007.webm", "audio-5/008.webm", "audio-5/009.webm", "audio-5/010.webm", "audio-5/011.webm", "audio-5/012.webm", "audio-6/001.webm", "audio-6/002.webm", "audio-6/003.webm", "audio-6/004.webm", "audio-6/005.webm", "audio-6/006.webm", "audio-6/007.webm", "audio-6/008.webm", "audio-6/009.webm", "audio-6/010.webm", "audio-6/011.webm", "audio-6/012.webm", "audio-6/013.webm", "audio-6/014.webm", "audio-6/015.webm", "audio-6/016.webm", "audio-6/017.webm", "audio-6/018.webm", "audio-6/019.webm", "audio-6/020.webm", "audio-6/021.webm", "audio-6/022.webm", "audio-6/023.webm", "audio-6/024.webm", "audio-6/025.webm", "audio-6/026.webm", "audio-6/027.webm", "audio-6/028.webm", "audio-6/029.webm", "audio-6/030.webm", "audio-6/031.webm", "audio-6/032.webm", "audio-6/033.webm", "audio-6/034.webm", "audio-6/035.webm", "audio-6/036.webm", "audio-6/037.webm", "audio-6/038.webm", "audio-6/039.webm", "audio-6/040.webm", "audio-6/041.webm", "audio-6/042.webm", "audio-6/043.webm", "audio-6/044.webm", "audio-6/045.webm", "audio-6/046.webm", "audio-6/047.webm", "audio-6/048.webm", "audio-6/049.webm", "audio-6/050.webm", "audio-6/051.webm", "audio-6/052.webm", "audio-6/053.webm", "audio-6/054.webm", "audio-6/055.webm", "audio-6/056.webm", "audio-6/057.webm", "audio-6/058.webm", "audio-6/059.webm", "audio-6/060.webm", "audio-6/061.webm", "audio-6/062.webm", "audio-6/063.webm", "audio-6/064.webm", "audio-6/065.webm", "audio-7/001.webm", "audio-7/002.webm",
"audio-8/001.webm",
"audio-8/002.webm",
"audio-8/003.webm",
"audio-8/004.webm",
"audio-8/005.webm",
"audio-8/006.webm",
"audio-8/007.webm",
"audio-8/008.webm",
"audio-8/009.webm",
"audio-8/010.webm",
"audio-8/011.webm",
"audio-8/012.webm", 
"audio-1/001.webm",
"audio-1/002.webm",
"audio-1/003.webm",
"audio-1/004.webm",
"audio-1/005.webm",
"audio-1/006.webm",
"audio-1/007.webm",
"audio-1/008.webm",
"audio-1/009.webm",
"audio-1/010.webm",
"audio-1/011.webm",
"audio-1/012.webm",
"audio-1/013.webm",
"audio-1/014.webm",
"audio-1/015.webm",
"audio-1/016.webm",
"audio-1/017.webm",
"audio-1/018.webm",
"audio-1/019.webm",
"audio-1/020.webm",
"audio-1/021.webm",
"audio-1/022.webm",
"audio-1/023.webm",
"audio-1/024.webm",
"audio-1/025.webm",
"audio-1/026.webm",
"audio-1/027.webm",
"audio-1/028.webm",
"audio-1/029.webm",
"audio-1/030.webm",
"audio-1/031.webm",
"audio-1/032.webm",
"audio-1/033.webm",
"audio-1/034.webm",
"audio-1/035.webm",
"audio-1/036.webm",
"audio-1/037.webm",
"audio-1/038.webm",
"audio-1/039.webm",
"audio-1/040.webm",
"audio-1/041.webm",
"audio-1/042.webm",
"audio-1/043.webm",
"audio-1/044.webm",
"audio-1/045.webm",
"audio-1/046.webm",
"audio-1/047.webm",
"audio-1/048.webm",
"audio-1/049.webm",
"audio-1/050.webm",
"audio-1/051.webm",
"audio-1/052.webm",
"audio-1/053.webm",
"audio-1/054.webm",
"audio-1/055.webm",
"audio-1/056.webm",
"audio-1/057.webm",
"audio-1/058.webm",
"audio-1/059.webm",
"audio-1/060.webm",
"audio-1/061.webm",
"audio-1/062.webm",
"audio-1/063.webm",
"audio-1/064.webm",
"audio-1/065.webm",
"audio-1/066.webm",
"audio-1/067.webm",
"audio-1/068.webm",
"audio-2/069.webm",
"audio-2/070.webm",
"audio-2/071.webm",
"audio-2/072.webm",
"audio-2/073.webm",
"audio-2/074.webm",
"audio-2/075.webm",
"audio-2/076.webm",
"audio-2/077.webm",
"audio-2/078.webm",
"audio-2/079.webm",
"audio-2/080.webm",
"audio-2/081.webm",
"audio-2/082.webm",
"audio-2/083.webm",
"audio-2/084.webm",
"audio-2/085.webm",
"audio-2/086.webm",
"audio-2/087.webm",
"audio-2/088.webm",
"audio-2/089.webm",
"audio-2/090.webm",
"audio-2/091.webm",
"audio-2/092.webm",
"audio-2/093.webm",
"audio-2/094.webm",
"audio-2/095.webm",
"audio-2/096.webm",
"audio-2/097.webm",
"audio-2/098.webm",
"audio-2/099.webm",
"audio-2/100.webm",
"audio-2/101.webm",
"audio-2/102.webm",
"audio-2/103.webm",
"audio-2/104.webm",
"audio-2/105.webm",
"audio-2/106.webm",
"audio-2/107.webm",
"audio-2/108.webm",
"audio-2/109.webm",
"audio-2/110.webm",
"audio-2/111.webm",
"audio-2/112.webm",
"audio-2/113.webm",
"audio-2/114.webm",
"audio-2/115.webm",
"audio-2/116.webm",
"audio-2/117.webm",
"audio-2/118.webm",
"audio-2/119.webm",
"audio-2/120.webm",
"audio-2/121.webm",
"audio-2/122.webm",
"audio-2/123.webm",
"audio-2/124.webm",
"audio-2/125.webm",
"audio-2/126.webm",
"audio-2/127.webm",
"audio-2/128.webm",
"audio-2/129.webm",
"audio-2/130.webm",
"audio-2/131.webm",
"audio-2/132.webm",
"audio-2/133.webm",
"audio-2/134.webm",
"audio-2/135.webm",
"audio-2/136.webm",
"audio-3/001.webm",
"audio-3/002.webm",
"audio-3/003.webm",
"audio-3/004.webm",
"audio-3/005.webm",
"audio-3/006.webm",
"audio-3/007.webm",
"audio-3/008.webm",
"audio-3/009.webm",
"audio-3/010.webm",
"audio-3/011.webm",
"audio-3/012.webm",
"audio-3/013.webm",
"audio-3/014.webm",
"audio-3/015.webm",
"audio-3/016.webm",
"audio-3/017.webm",
"audio-3/018.webm",
"audio-3/019.webm",
"audio-3/020.webm",
"audio-3/021.webm",
"audio-3/022.webm",
"audio-3/023.webm",
"audio-3/024.webm",
"audio-3/025.webm",
"audio-3/026.webm",
"audio-3/027.webm",
"audio-3/028.webm",
"audio-3/029.webm",
"audio-3/030.webm",
"audio-3/031.webm",
"audio-3/032.webm",
"audio-3/033.webm",
"audio-3/034.webm",
"audio-3/035.webm",
"audio-3/036.webm",
"audio-3/037.webm",
"audio-3/038.webm",
"audio-3/039.webm",
"audio-3/040.webm",
"audio-3/041.webm",
"audio-3/042.webm",
"audio-3/043.webm",
"audio-3/044.webm",
"audio-3/045.webm",
"audio-3/046.webm",
"audio-3/047.webm",
"audio-3/048.webm",
"audio-3/049.webm",
"audio-3/050.webm",
"audio-3/051.webm",
"audio-3/052.webm",
"audio-3/053.webm",
"audio-3/054.webm",
"audio-3/055.webm",
"audio-3/056.webm",
"audio-3/057.webm",
"audio-3/058.webm",
"audio-3/059.webm",
"audio-3/060.webm",
"audio-3/061.webm",
"audio-3/062.webm",
"audio-3/063.webm",
"audio-3/064.webm",
"audio-3/065.webm",
"audio-3/066.webm",
"audio-3/067.webm",
"audio-3/068.webm",
"audio-3/069.webm",
"audio-3/070.webm",
"audio-3/071.webm",
"audio-3/072.webm",
"audio-3/073.webm",
"audio-3/074.webm",
"audio-3/075.webm",
"audio-3/076.webm",
"audio-3/077.webm",
"audio-3/078.webm",
"audio-3/079.webm",
"audio-3/080.webm",
"audio-3/081.webm",
"audio-3/082.webm",
"audio-3/083.webm",
"audio-3/084.webm",
"audio-3/085.webm",
"audio-3/086.webm",
"audio-3/087.webm",
"audio-4/088.webm",
"audio-4/089.webm",
"audio-4/090.webm",
"audio-4/091.webm",
"audio-4/092.webm",
"audio-4/093.webm",
"audio-4/094.webm",
"audio-4/095.webm",
"audio-4/096.webm",
"audio-4/097.webm",
"audio-4/098.webm",
"audio-4/099.webm",
"audio-4/100.webm",
"audio-4/101.webm",
"audio-4/102.webm",
"audio-4/103.webm",
"audio-4/104.webm",
"audio-4/105.webm",
"audio-4/106.webm",
"audio-4/107.webm",
"audio-4/108.webm",
"audio-4/109.webm",
"audio-4/110.webm",
"audio-4/111.webm",
"audio-4/112.webm",
"audio-4/113.webm",
"audio-4/114.webm",
"audio-4/115.webm",
"audio-4/116.webm",
"audio-4/117.webm",
"audio-4/118.webm",
"audio-4/119.webm",
"audio-4/120.webm",
"audio-4/121.webm",
"audio-4/122.webm",
"audio-4/123.webm",
"audio-4/124.webm",
"audio-4/125.webm",
"audio-4/126.webm",
"audio-4/127.webm",
"audio-4/128.webm",
"audio-4/129.webm",
"audio-4/130.webm",
"audio-4/131.webm",
"audio-4/132.webm",
"audio-4/133.webm",
"audio-4/134.webm",
"audio-4/135.webm",
"audio-4/136.webm",
"audio-4/137.webm",
"audio-4/138.webm",
"audio-4/139.webm",
"audio-4/140.webm",
"audio-4/141.webm",
"audio-4/142.webm",
"audio-4/143.webm",
"audio-4/144.webm",
"audio-4/145.webm",
"audio-4/146.webm",
"audio-4/147.webm",
"audio-4/148.webm",
"audio-4/149.webm",
"audio-4/150.webm",
"audio-4/151.webm",
"audio-4/152.webm",
"audio-4/153.webm",
"audio-4/154.webm",
"audio-4/155.webm",
"audio-4/156.webm",
"audio-4/157.webm",
"audio-4/158.webm",
"audio-4/159.webm",
"audio-4/160.webm",
"audio-4/161.webm",
"audio-4/162.webm",
"audio-4/163.webm",
"audio-4/164.webm",
"audio-4/165.webm",
"audio-4/166.webm",
"audio-4/167.webm",
"audio-4/168.webm",
"audio-4/169.webm",
"audio-4/170.webm",
"audio-4/171.webm",
"audio-4/172.webm",
"audio-4/173.webm",
"audio-4/174.webm"
];

/* An update downloads only what changed. core-hash.json (written by tools/release.py) holds a fingerprint of every file: a file already on the
   device with the same fingerprint is moved over from the previous version. Without a fitting core-hash.json (its version is not VERSION, for example
   because VERSION was raised by hand) every file is downloaded, as before. An interrupted update goes on where it stopped.
   A failed file is tried again (4 times), and one bad file no longer throws away the work on the others.
   - An update takes over only when it is complete; until then the old version goes on working offline.
   - Where there is no complete older copy (first visit, or the browser threw files away) the frame of the app (SHELL_FILES, 4 MB) is enough to take over,
     so the app opens offline after a few seconds. The page then asks for the rest ("fill", see shell/src/core.js), again on every start until it is there. */
const SHELL_FILES=CORE_FILES.filter(f=>/^(index\.html$|manifest|phrases\.js$|shell\/|fonts\/|icons\/)/.test(f));
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const isFull=e=>!!e&&e.name==='QuotaExceededError';
/* one file into the cache. A connection that says nothing for 40 seconds is given up and tried again */
async function grab(c,u){for(let t=0;;t++){const ac=new AbortController();let tm=setTimeout(()=>ac.abort(),40000);
  try{const r=await fetch(new Request(u,{cache:'reload',signal:ac.signal}));if(!r.ok)throw new Error(u+' '+r.status);
    const parts=[],rd=r.body.getReader();for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);clearTimeout(tm);tm=setTimeout(()=>ac.abort(),40000)}
    const type=r.headers.get('Content-Type')||'';await c.put(u,new Response(new Blob(parts,{type}),{headers:{'Content-Type':type}}));return}
  catch(e){if(t>=3||isFull(e)||self.navigator.onLine===false)throw e;await nap([1000,3000,8000][t])}
  finally{clearTimeout(tm)}}}
const oldCores=async()=>Promise.all((await caches.keys()).filter(k=>k.startsWith('drills-core-')&&k!==CORE).map(k=>caches.open(k)));
const hasOf=async c=>{const h=new Set((await c.keys()).map(r=>r.url));return CORE_FILES.filter(u=>h.has(keyOf(u)))};
/* bring the files of the list into this version's cache; download=false: only move over what is on the device. Throws at the end if some are missing */
async function fillCore(files,download,tick){const c=await caches.open(CORE);let H=null,err=null;
  try{const j=await (await fetch('core-hash.json',{cache:'reload'})).json();if(j.v===VERSION&&self.crypto&&crypto.subtle)H=j.f}catch(e){}
  const from=H?[c].concat(await oldCores()):[],todo=files.slice();
  const work=async()=>{for(let u;(u=todo.shift())!==undefined;){let have=false;
    if(H&&H[u])for(const o of from){const r=await o.match(u);if(!r||!r.ok)continue;try{if(await hex(await r.clone().arrayBuffer())===H[u]){if(o!==c)await c.put(u,r);have=true;break}}catch(e){if(isFull(e)){err=e;todo.length=0;break}}}
    if(!have&&download&&!isFull(err))try{await grab(c,u)}catch(e){if(!err||isFull(e))err=e;if(isFull(e)||self.navigator.onLine===false)todo.length=0}
    if(tick)tick()}};
  await Promise.all([work(),work(),work(),work(),work(),work()]);
  if(err)throw err}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  let update=false;if(self.registration.active)for(const o of await oldCores())if((await hasOf(o)).length>=SHELL_FILES.length+(CORE_FILES.length-SHELL_FILES.length)*.4)update=true;
  if(update)await fillCore(CORE_FILES,true);
  else{await fillCore(CORE_FILES,false);await fillCore(SHELL_FILES,true)}
  await self.skipWaiting()})())});
/* the page asks: is everything here? What is missing (a first visit, files the browser removed) is downloaded now, and the page is told how far it is */
let FILL=null;
async function tell(m){for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage({dpOffline:m})}
function fillRest(){return FILL||(FILL=(async()=>{const c=await caches.open(CORE),all=CORE_FILES.length;let have=await hasOf(c),n=have.length,why='',t=0;
  if(n<all){const h=new Set(have),st=()=>tell({n,all,busy:n<all});await st();
    try{await fillCore(CORE_FILES.filter(u=>!h.has(u)),true,()=>{n++;if(Date.now()-t>400){t=Date.now();st()}})}catch(e){why=isFull(e)?'full':'net'}
    n=(await hasOf(c)).length}
  await tell({n,all,why})})().finally(()=>{FILL=null}))}
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(isOld(k))await caches.delete(k);
  await self.clients.claim();
  tidyAudio();
})())});

/* move the audio saved under the old cache name, one file at a time (safe if interrupted) */
async function moveLegacyAudio(){if(!(await caches.has(LEGACY_AUDIO)))return;
  const old=await caches.open(LEGACY_AUDIO),c=await caches.open(AUDIO);
  for(const req of await old.keys()){if(!(await c.match(req))){const r=await old.match(req);if(r)await c.put(req,r)}await old.delete(req)}
  await caches.delete(LEGACY_AUDIO)}

/* Recordings are never downloaded by themselves: "Save this recording" (shell/src/save.js) puts them in AUDIO.
   Here only: move the old cache, and drop a saved copy that was replaced by a new recording (AUDIO_SIZE) */
async function tidyAudio(){try{await moveLegacyAudio()}catch(e){}
  for(const f of Object.keys(AUDIO_SIZE))try{const c=await caches.open(AUDIO),have=await c.match(keyOf(f));if(!have)continue;
    let n=+have.headers.get('Content-Length')||0;if(!n)n=(await have.blob()).size;if(n!==AUDIO_SIZE[f])await c.delete(keyOf(f))}catch(e){}}
self.addEventListener('message',e=>{if(e.data==='fill'){e.waitUntil(fillRest());return}
  if(e.data==='version'&&e.source)e.source.postMessage({dpVersion:VERSION})});

/* the audio player asks for byte ranges (to jump to a line): answer them from the saved file */
async function rangeFrom(resp,range){const buf=await resp.arrayBuffer(),size=buf.byteLength;
  const m=/bytes=(\d*)-(\d*)/.exec(range||'');let s=m&&m[1]?+m[1]:0,end=m&&m[2]?+m[2]:size-1;if(end>=size)end=size-1;
  return new Response(buf.slice(s,end+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':resp.headers.get('Content-Type')||(/\.mp4$/.test(resp.url||'')?'video/mp4':'audio/webm'),'Content-Range':`bytes ${s}-${end}/${size}`,'Content-Length':String(end-s+1),'Accept-Ranges':'bytes'}})}

/* ignoreSearch makes the browser walk through the whole cache, so it is only used for an address that has a ?… */
async function own(req){const q=req.url.includes('?');for(const k of [CORE,AUDIO]){const c=await caches.open(k),r=await c.match(req)||(q?await c.match(req,{ignoreSearch:true}):null);if(r)return r}}
const PIC=/\/pic\/[^?]+\.(webp|png|jpe?g|svg)$/i;
async function keep(k,req,r){try{await (await caches.open(k)).put(req,r)}catch(x){}}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url),mp=mediaOf(url);
  if(mp){e.respondWith((async()=>{                                 /* audio and video: from the saved copy, else play it over the internet (only the part asked for) and keep nothing */
    const key=keyOf(mp),c=await caches.open(AUDIO);let r=await c.match(key);
    if(!r&&await caches.has(LEGACY_AUDIO))r=await (await caches.open(LEGACY_AUDIO)).match(key);
    if(!r){const g=req.headers.get('range');try{return await fetch(srcOf(mp),{headers:g?{Range:g}:{},signal:req.signal})}catch(x){return new Response('',{status:504})}}
    return req.headers.get('range')?rangeFrom(r,req.headers.get('range')):r})());return}
  if(url.origin!==location.origin)return;
  if(!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;   /* another app's files: not ours to answer */
  if(PIC.test(url.pathname)){if(req.cache==='no-cache')return;      /* "save all pictures" (tools/zhv/photo/photo2.js) downloads and stores them itself */
    e.respondWith((async()=>{const hit=await (await caches.open(PICS)).match(req);if(hit)return hit;
      try{const r=await fetch(req);if(r.ok)e.waitUntil(keep(PICS,req,r.clone()));return r}catch(x){return new Response('',{status:504})}})());return}
  const root=new URL(self.registration.scope).pathname;
  if(req.mode==='navigate'&&(url.pathname===root||url.pathname===root+'index.html')){      /* the app itself: always from the saved copy, so it opens at once, also where the phone has a signal but no internet */
    e.respondWith((async()=>{const hit=await (await caches.open(CORE)).match('index.html');return hit||fetch(req)})());return}
  e.respondWith((async()=>{const hit=await own(req);if(hit)return hit;
    try{const r=await fetch(req);if(r.ok&&!req.url.includes('sw.js'))e.waitUntil(keep(CORE,req,r.clone()));return r}
    catch(x){if(req.mode==='navigate')return (await caches.open(CORE)).match('index.html');return new Response('',{status:504})}})());
});
