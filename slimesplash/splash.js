/* SlimeTrail shared logo splash v4 for Dino Colossus: studio -> Rexy title -> story video -> menu
   (WO-DC-STORY-VIDEO-WIRE, t3283u / t3294u). The story video (slimesplash/dino-colossus-story.mp4) plays in the story slot
   after the Rexy clip, with "Tap to skip" shown from its start; a tap/key skips it with a short fade to the menu.
   The old intro.js cutscene is kept only as a fallback: if the story clip errors or stalls before playback, or the story
   is disabled (SLIME_SPLASH_CONFIG.storyVideo = null), intro.js starts exactly as before. Splash-side only: when the story
   video has played (or was skipped), intro.js's "Tap to start" gate (#introTap) is hidden before the splash fades, so
   intro.js's own whenDone hand-off (which calls gateTap only while the gate is displayed) does not start the cutscene.
   intro.js itself is unchanged.
   (WO-INTROS-T3103U-WIRE, t5383u / M-717469; gapless dual-video playlist; playback-start safety timer M-606082).
   ZERO tap gate: no "Tap to start" prompt, and no tap is ever needed to advance.
   When the Rexy clip finishes, fade() invokes SlimeSplash.whenDone(...) synchronously so intro.js starts
   immediately underneath while #slsplash cross-fades out with zero gap and zero black flash.
   Local files only, no network hosts, no ads. */
(function(){"use strict";
if(window.SlimeSplash)return;
var me=document.currentScript||document.querySelector('script[src*="splash.js"]');
var ds=(me&&me.dataset)||{};
var base=ds.base||((me&&me.getAttribute("src")||"slimesplash/splash.js").replace(/splash\.js(\?.*)?$/,""));
if(/^(blob|data):/.test(base))base="slimesplash/";
var cfg=window.SLIME_SPLASH_CONFIG||{};
function num(v,d){v=+v;return isFinite(v)&&v>0?v:d;}
function url(u,dflt){if(u===undefined||u===null||u==="")u=dflt;if(!u||typeof u!=="string")return null;return /^(blob:|data:|https?:|\/|\.\/|slimesplash\/)/.test(u)?u:base+u;}
var DEF_STUDIO="./"+base.replace(/^\.\//,"")+"slimetrail-intro-landscape.mp4";
var DEF_TITLE="./"+base.replace(/^\.\//,"")+"dino-colossus-intro-landscape.mp4";
var DEF_STORY="./"+base.replace(/^\.\//,"")+"dino-colossus-story.mp4";
function playlist(){
 var out=[],i;
 if("videos" in cfg){
  if(!Array.isArray(cfg.videos))return [];
  for(i=0;i<cfg.videos.length;i++){var u=url(cfg.videos[i],null);if(u)out.push(u);}
  return out;
 }
 if("videoSrc" in cfg){
  var first=cfg.videoSrc;
  if(first===false||first===null||first==="")return [];
  var f=url(first,null);if(f)out.push(f);
  if(out.length&&cfg.nextVideoSrc){var n=cfg.nextVideoSrc;
   if(typeof n==="string")n=[n];
   if(Array.isArray(n))for(i=0;i<n.length;i++){var v=url(n[i],null);if(v)out.push(v);}}
  return out;
 }
 if(ds.video){var d=url(ds.video,null);if(d)out.push(d);return out;}
 return [DEF_STUDIO,DEF_TITLE];
}
var STORY=null,storyDisabled=false;
if("storyVideo" in cfg){if(cfg.storyVideo===null||cfg.storyVideo===false||cfg.storyVideo==="")storyDisabled=true;else STORY=url(cfg.storyVideo,null);}
else STORY=DEF_STORY;
var CLIPS=playlist();
var storyIdx=-1,storyStarted=false,storyDone=false,storyFailed=false,skipBtn=null;
var MEDIA={videos:CLIPS.slice(),videoSrc:CLIPS[0]||null,imageSrc:url(cfg.imageSrc,"logo3-neon-chosen-v1.jpg"),
 soundSrc:url(cfg.soundSrc,"logo-sound-3-neon-glow.mp3")};
var SOUND=ds.sound!=="0"&&ds.sound!=="false";
var HOLD_MS=num(cfg.durationMs,num(ds.hold,2000)),FADE_MS=num(cfg.fadeMs,num(ds.fade,450)),Z=+ds.z||2147483000;
var MAX_VIDEO_MS=num(cfg.maxVideoMs,15000),SAFETY_MS=num(cfg.safetyMs,1500);
var KEEP=["[data-update-banner]",".update-banner","#updateBanner","#update-banner"].concat((ds.keepAbove||"").split(",").map(function(s){return s.trim()}).filter(Boolean)).join(",");
var st="init",startedAt=0,fadeAt=0,waiters=[],lifted=[],sp,img=null,snd=null,mo=null,iv=0,holdT=0,safeT=0;
var audioState=SOUND?"pending":"off",mode=CLIPS.length?"video":"image";
if(STORY&&mode==="video"){storyIdx=CLIPS.length;CLIPS.push(STORY);}
var STORY_SKIP_MS=num(cfg.storySkipFadeMs,300),fadeMsUsed=FADE_MS;
var els=[null,null],act=0,ci=0,clipPlayed=false,clipStartAt=0,playedClips=[],fallbackWhy=null,wantMute=false,playRetries=0;
var NATIVE_ANDROID=location.hostname==="appassets.androidplatform.net";
function mkVideo(){
 var v=document.createElement("video");v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");
 v.preload="auto";v.controls=false;v.disablePictureInPicture=true;v.muted=false;v.className="slsplash-clip";
 try{v.style.cssText="position:absolute;object-fit:contain;object-position:center;display:block;pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;background:#000;"+
  "left:0;right:0;top:0;bottom:0;width:100%;height:100%;opacity:0;z-index:1;";}catch(e){}
 return v;}
function build(){
 sp=document.createElement("div");sp.id="slsplash";sp.setAttribute("role","img");
 sp.setAttribute("aria-label","SlimeTrail Productions");sp.style.zIndex=String(Z);sp.dataset.mode=mode;
 img=document.createElement("img");img.src=MEDIA.imageSrc;img.alt="SlimeTrail Productions";img.draggable=false;sp.appendChild(img);
 if(mode==="video"){
  for(var k=0;k<2;k++){els[k]=mkVideo();keepPreloadPaused(els[k]);sp.appendChild(els[k]);}
  els[0].src=CLIPS[0];els[0].autoplay=false; // playback is started by playVideo(); autoplay would restart a preloaded story clip when it is loaded into this element
  if(CLIPS.length>1){els[1].src=CLIPS[1];try{els[1].load();}catch(e){}}
  bindClip(els[0]);
  img.style.visibility="hidden";
 }
 skipBtn=document.createElement("button");skipBtn.type="button";skipBtn.className="slsplash-skip";
 skipBtn.textContent="Tap to skip \u25B8";skipBtn.setAttribute("aria-label","Tap to skip");skipBtn.hidden=true;
 sp.appendChild(skipBtn);
 if(SOUND&&mode==="image"){snd=document.createElement("audio");snd.preload="auto";snd.src=MEDIA.soundSrc;sp.appendChild(snd);}
 (document.body||document.documentElement).appendChild(sp);
 document.documentElement.classList.add("slsplash-open");
 lift();mo=new MutationObserver(lift);mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden","style"]});
 iv=setInterval(lift,250);
 go();
}
function keepPreloadPaused(v){v.addEventListener("play",function(){if(v!==els[act]&&st==="show"){try{v.pause();}catch(e){}}});}
function bindClip(v){
 v.onloadedmetadata=function(){if(v===els[act])armSafety();};
 v.onplaying=function(){if(v===els[act])began(v);};
 v.ontimeupdate=function(){if(v!==els[act])return;if(!clipPlayed&&v.currentTime>0)began(v);else if(clipPlayed)progress(v);};
 v.onended=function(){if(v===els[act])clipDone("ended");};
 v.onerror=function(){if(v===els[act])clipFail("error");};
}
// vc6 layout fix (t3388u): pin a clip element to the full splash frame. Called when a clip becomes active and
// when the viewport or orientation changes, for both stacked elements, so the story after the logo -> title chain
// always fills exactly the same frame as the story played on its own.
function fitClip(v){if(!v)return;
 try{v.removeAttribute("width");v.removeAttribute("height");
  var s=v.style;
  s.position="absolute";s.left="0px";s.top="0px";s.right="0px";s.bottom="0px";
  s.width="100%";s.height="100%";s.maxWidth="none";s.maxHeight="none";
  s.margin="0px";s.transform="none";
  s.objectFit="contain";s.objectPosition="center";}catch(e){}}
function fitAll(){fitClip(els[0]);fitClip(els[1]);}
addEventListener("resize",fitAll);
addEventListener("orientationchange",fitAll);
function isStory(){return storyIdx>=0&&ci===storyIdx&&mode==="video";}
function syncSkip(){var on=isStory()&&st==="show";if(on)sp.dataset.skip="1";else delete sp.dataset.skip;if(skipBtn)skipBtn.hidden=!on;}
function began(v){if(clipPlayed||st!=="show")return;clipPlayed=true;
 if(isStory())storyStarted=true;
 playedClips.push({index:ci,src:CLIPS[ci],at:performance.now(),endedAt:0,story:isStory()});
 syncSkip();
 fitAll();
 v.style.opacity="1";v.style.zIndex="2";
 var other=els[1-act];
 if(other&&other!==v&&ci>0){
  other.style.opacity="0";other.style.zIndex="1";
  if(ci+1<CLIPS.length){try{other.pause();other.src=CLIPS[ci+1];other.load();}catch(e){}}
 }
 armSafety();}
function lift(){if(st==="done")return;var els2;try{els2=document.querySelectorAll(KEEP);}catch(e){return;}
 for(var i=0;i<els2.length;i++){var el=els2[i];if(el===sp||sp.contains(el))continue;
  if(el.style.getPropertyValue("z-index")!==String(Z+1)||el.style.getPropertyPriority("z-index")!=="important"){
   if(!lifted.some(function(o){return o.el===el;}))lifted.push({el:el,z:el.style.getPropertyValue("z-index"),p:el.style.getPropertyPriority("z-index"),pos:el.style.position});
   if(getComputedStyle(el).position==="static")el.style.position="relative";
   el.style.setProperty("z-index",String(Z+1),"important");}}}
function unlift(){for(var i=0;i<lifted.length;i++){var o=lifted[i];if(!o.el||!o.el.style)continue;
 if(o.z)o.el.style.setProperty("z-index",o.z,o.p);else o.el.style.removeProperty("z-index");o.el.style.position=o.pos||"";}lifted=[];}
function inKeep(t){try{return !!(t&&t.closest&&t.closest(KEEP));}catch(e){return false;}}
function blocked(err){audioState=(err&&err.name==="NotAllowedError")?"blocked":"failed";}
function playSound(){if(!snd)return;try{snd.currentTime=0;var p=snd.play();
  if(p&&p.then)p.then(function(){audioState="playing";},blocked);else audioState="playing";}catch(e){blocked(e);}}
function audible(v){v.volume=1;v.defaultMuted=false;v.muted=false;v.removeAttribute("muted");}
function playVideo(v){if(!v||st!=="show"||v!==els[act]||mode!=="video")return;
 try{
  if(NATIVE_ANDROID){wantMute=false;audible(v);}else v.muted=wantMute;
  var p=v.play();
  if(p&&p.then)p.then(function(){if(NATIVE_ANDROID&&v===els[act])audible(v);audioState=v.muted?"muted":"playing";},function(err){
   if(st!=="show"||v!==els[act])return;
   if(NATIVE_ANDROID){androidRetry(v,err);return;}
   if(err&&err.name==="AbortError"){setTimeout(function(){if(st==="show"&&v===els[act]&&v.paused)mutedRetry(v);},300);return;}
   blocked(err);mutedRetry(v);});
  else audioState="playing";
 }catch(e){if(NATIVE_ANDROID){androidRetry(v,e);return;}blocked(e);mutedRetry(v);}}
function androidRetry(v,err){
 // Android permits audible autoplay. Never turn the native intro into a silent one: retry unmuted at volume 1.0.
 if(!v||st!=="show"||v!==els[act])return;
 if(!v.paused&&v.readyState>=2&&v.currentTime>0){audible(v);audioState="playing";return;}
 if(playRetries<3){
  playRetries++;
  setTimeout(function(){if(st!=="show"||v!==els[act]||!v.paused)return;audible(v);playVideo(v);},250*playRetries);
  return;
 }
 blocked(err);
 v.addEventListener("canplay",function once(){
  v.removeEventListener("canplay",once);
  if(st==="show"&&v===els[act]&&v.paused){audible(v);playVideo(v);}
 });
}
function mutedRetry(v){if(!v||st!=="show"||v!==els[act])return;
 if(NATIVE_ANDROID)return;
 wantMute=true;
 try{v.muted=true;var q=v.play();if(q&&q.then)q.then(function(){audioState="muted";},function(){clipFail("muted-play-failed");});}
 catch(e){clipFail("muted-play-threw");}}
function storyFallback(why){storyFailed=true;fallbackWhy="story:"+why;sp.dataset.storyFallback=why;
 var v=els[act];try{v.pause();}catch(e){}
 fade();}
function clipFail(why){if(mode!=="video"||st!=="show")return;
 if(isStory()&&!storyStarted){storyFallback(why);return;}
 if(playedClips.length===0){videoFallback(why);return;}
 var v=els[act];try{v.pause();}catch(e){}
 clipDone("skip:"+why);}
function videoFallback(why){if(mode!=="video")return;
 mode="image";fallbackWhy=why;sp.dataset.mode="image";sp.dataset.fallback=why;clearTimeout(safeT);
 for(var k=0;k<2;k++){if(els[k]){try{els[k].pause();}catch(e){}els[k].style.display="none";}}
 if(img)img.style.visibility="";
 if(SOUND&&!snd){snd=document.createElement("audio");snd.preload="auto";snd.src=MEDIA.soundSrc;sp.appendChild(snd);if(st==="show")playSound();}
 if(st==="show"){clearTimeout(holdT);holdT=setTimeout(fade,HOLD_MS);}}
function clipDone(why){if(st!=="show"||mode!=="video")return;
 clearTimeout(safeT);
 var now=performance.now();
 if(playedClips.length&&playedClips[playedClips.length-1].index===ci&&!playedClips[playedClips.length-1].endedAt){
  playedClips[playedClips.length-1].endedAt=now;
 }
 var cur=els[act],nxt=ci+1;
 if(nxt>=CLIPS.length){if(storyIdx>=0&&ci===storyIdx)storyDone=true;fade();return;}
 ci=nxt;act=1-act;clipPlayed=false;playRetries=0;clipStartAt=now;progT=-1;progAt=performance.now();
 syncSkip();
 var v=els[act];
 cur.onloadedmetadata=null;cur.onplaying=null;cur.ontimeupdate=null;cur.onended=null;cur.onerror=null;
 v.onloadedmetadata=null;v.onplaying=null;v.ontimeupdate=null;v.onended=null;v.onerror=null;
 bindClip(v);
 if(!v.getAttribute("src")||v.src!==new URL(CLIPS[ci],location.href).href){v.src=CLIPS[ci];}
 try{v.currentTime=0;}catch(e){}
 playVideo(v);
 armSafety();
}
// WO-DC-STORY-CUT-FIX (t3349u): once a clip is playing, the safety timer is progress-based, not wall-clock based.
// It fires only when currentTime has not advanced for STALL_MS, and every real advance (timeupdate) rearms it.
// STALL_MS = 6000: longer than a normal buffering pause (a few seconds) and than the ~4 s stall in the repro test,
// short enough that a truly frozen decoder still releases to the next stage. waiting/stalled/suspend never end a clip.
var STALL_MS=num(cfg.stallMs,6000),progT=-1,progAt=0,safetyWhy=null;
function progress(v){if(st!=="show"||v!==els[act]||!clipPlayed)return;if(v.currentTime>progT+0.001){progT=v.currentTime;progAt=performance.now();}}
function stallCheck(){if(st!=="show")return;if(pageHidden()){clearTimeout(safeT);return;}
 var v=els[act];
 if(v&&v.currentTime>progT+0.001){progT=v.currentTime;progAt=performance.now();}
 var idle=performance.now()-progAt;
 if(idle<STALL_MS-50){clearTimeout(safeT);safeT=setTimeout(stallCheck,Math.max(100,STALL_MS-idle));return;}
 safetyWhy={ci:ci,ct:v?+v.currentTime.toFixed(3):null,idleMs:Math.round(idle)};
 clipDone("safety");}
// Hidden-page handling (follow-up to WO-DC-STORY-CUT-FIX): while the app is hidden the video is paused (by the browser
// and by the audio-background script), so no safety timer may run. Suspend every safety timer while document.hidden,
// and on return re-arm it fresh with the progress baseline reset, so hidden time never counts as a stall.
var hiddenAt=0,wasHidden=false;
function pageHidden(){return !!(document.hidden||document.visibilityState==="hidden");}
function onVisChange(){
 if(pageHidden()){if(!wasHidden){wasHidden=true;hiddenAt=performance.now();}clearTimeout(safeT);return;}
 if(!wasHidden)return;
 wasHidden=false;
 var hid=performance.now()-hiddenAt;
 clipStartAt+=hid;startedAt+=hid; // pre-playback cap and image hold do not count hidden time either
 if(st!=="show")return;
 var v=els[act];progT=(v&&mode==="video")?v.currentTime:-1;progAt=performance.now();
 armSafety();}
document.addEventListener("visibilitychange",onVisChange);
function armSafety(){clearTimeout(safeT);if(st!=="show")return;if(pageHidden())return;
 var ms,v=els[act];
 if(mode==="video"&&v){
  if(clipPlayed){if(v.currentTime>progT)progT=v.currentTime;progAt=performance.now();
   safeT=setTimeout(stallCheck,STALL_MS);return;}
  ms=Math.max(250,MAX_VIDEO_MS-(performance.now()-clipStartAt));
  safeT=setTimeout(function(){clipFail("preplay-timeout");},ms);return;
 }
 ms=Math.max(0,HOLD_MS-(performance.now()-startedAt))+SAFETY_MS;
 safeT=setTimeout(function(){fade();},ms);}
function go(){if(st!=="init")return;st="show";startedAt=clipStartAt=performance.now();sp.classList.add("shown");
 if(mode==="video")playVideo(els[0]);else{playSound();holdT=setTimeout(fade,HOLD_MS);}
 armSafety();}
function suppressIntroCutscene(){
 try{var g=document.getElementById("introTap");if(g)g.style.display="none";}catch(e){}
 // intro.js's whenDone hand-off calls gateTap() only while #introTap is displayed; hidden gate => cutscene never starts.
}
function storyReplacesCutscene(){return storyIdx>=0&&storyStarted&&!storyFailed;}
function fade(why){if(st!=="show")return;
 var skipStory=(why==="skip"&&isStory());
 if(skipStory)storyDone=true;
 st="fade";fadeAt=performance.now();clearTimeout(holdT);clearTimeout(safeT);
 fadeMsUsed=skipStory?STORY_SKIP_MS:FADE_MS;
 if(skipStory)sp.style.transition="opacity "+(STORY_SKIP_MS/1000)+"s ease";
 syncSkip();
 if(storyReplacesCutscene()){sp.dataset.story="played";suppressIntroCutscene();}else sp.dataset.story=(storyIdx<0?"disabled":"fallback");
 if(playedClips.length&&!playedClips[playedClips.length-1].endedAt)playedClips[playedClips.length-1].endedAt=fadeAt;
 sp.classList.add("out");
 var w=waiters;waiters=[];for(var i=0;i<w.length;i++){try{w[i]();}catch(e){setTimeout(function(){throw e;});}}
 try{dispatchEvent(new Event("slimesplash:done"));}catch(e){}
 setTimeout(end,fadeMsUsed);}
function end(){st="done";sp.hidden=true;document.documentElement.classList.remove("slsplash-open");clearInterval(iv);if(mo)mo.disconnect();unlift();
 try{for(var k=0;k<2;k++)if(els[k])els[k].pause();if(snd)snd.pause();}catch(e){}}
function guard(e){if(st==="done"||st==="fade")return;if(inKeep(e.target))return;
 e.stopImmediatePropagation();if(e.cancelable&&e.type!=="pointerdown")e.preventDefault();
 if(e.type==="pointerup"||e.type==="click"||e.type==="touchend")fade("skip");}
["pointerdown","pointerup","pointermove","pointercancel","mousedown","mouseup","click","dblclick","touchstart","touchend","touchmove","contextmenu"].forEach(function(n){addEventListener(n,guard,{capture:true,passive:false});});
addEventListener("keydown",function(e){if(st==="done"||st==="fade"||inKeep(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(e.key==="Enter"||e.key===" "||e.key==="Escape")fade("skip");},true);
addEventListener("keyup",function(e){if(st==="done"||st==="fade"||inKeep(e.target))return;e.stopImmediatePropagation();},true);
window.SlimeSplash={open:function(){return st!=="done";},state:function(){return st;},startedAt:function(){return startedAt;},tappedAt:function(){return startedAt;},fadedAt:function(){return fadeAt;},
 audio:function(){return snd||els[act];},audioState:function(){return audioState;},mode:function(){return mode;},media:MEDIA,playlist:function(){return CLIPS.slice();},
 clipIndex:function(){return ci;},playedClips:function(){return playedClips.slice();},fallback:function(){return fallbackWhy;},
 sound:SOUND,HOLD_MS:HOLD_MS,FADE_MS:FADE_MS,autoplay:true,
 skip:function(){fade("skip");},storySlot:function(){return storyIdx>=0?STORY:null;},storyStarted:function(){return storyStarted;},storyFailed:function(){return storyFailed;},storyReplacesCutscene:function(){return storyReplacesCutscene();},safetyStall:function(){return safetyWhy;},STALL_MS:STALL_MS,
 whenDone:function(fn){if(st==="fade"||st==="done")fn();else waiters.push(fn);}};
if(pageHidden()){wasHidden=true;hiddenAt=performance.now();}
if(document.body)build();else document.addEventListener("DOMContentLoaded",build);
})();
