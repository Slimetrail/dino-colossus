'use strict';
// v12 look + feel layer: parallax, sky, juice, boss aura, sparkles, dress-up, sound table, music.
// All art is drawn in code. Runs on the game's fixed 60 steps/sec clock (same speed at 60/90/120 Hz).
const VIS=(()=>{
const LS=(()=>{let l=null;try{l=window.localStorage;if(l)l.getItem('__t')}catch(e){l=null}const mem={};if(!l)return mem;return new Proxy(mem,{get(o,k){if(typeof k!=='string')return undefined;try{const v=l.getItem(k);if(v!=null)return v}catch(e){}return o[k]},set(o,k,v){o[k]=String(v);try{l.setItem(k,String(v))}catch(e){}return true},deleteProperty(o,k){delete o[k];try{l.removeItem(k)}catch(e){}return true}})})(),TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a);
let calm=LS.dinoColossus_Calm==='1',tapped=false;
const MAXP=60; // particle cap for v12 effects
const st={sparks:[],leaves:[],rings:[],pops:[],wasOn:true,lastVy:0,stepT:0,sq:0,sqv:0,blinkT:2.5,blink:0,grin:0,lastScore:0,lastCur:1,bossRef:null,bossGone:false,ghost:0,chimeT:0,hudPulse:0,cheer:null,smokeT:0,running:false};

// ---------- sound table (swap in files later: set url, keep name) ----------
// v13: CC0 files from Kenney (kenney.nl) + SdiviHall Retro Monster Roar (OpenGameArt); no credit required.
// Each entry: {synth(ctx,t,out)} renders once into a buffer; or {url:'sounds/x.mp3'} to use a real file.
const SOUNDS={
 stomp:{url:'sounds/stomp.mp3',vol:.5,synth(a,t,o){const s=a.createOscillator(),g=a.createGain();s.type='sine';s.frequency.setValueAtTime(140,t);s.frequency.exponentialRampToValueAtTime(40,t+.2);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);s.connect(g).connect(o);s.start(t);s.stop(t+.24);noise(a,t,.08,.35,600,o)},len:.25},
 land:{url:'sounds/land.mp3',vol:.35,synth(a,t,o){const s=a.createOscillator(),g=a.createGain();s.type='sine';s.frequency.setValueAtTime(110,t);s.frequency.exponentialRampToValueAtTime(55,t+.09);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);s.connect(g).connect(o);s.start(t);s.stop(t+.12)},len:.13},
 roar:{url:'sounds/roar.mp3',vol:.4,synth(a,t,o){const s=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),f=a.createBiquadFilter(),g=a.createGain();s.type='sawtooth';s.frequency.setValueAtTime(150,t);s.frequency.linearRampToValueAtTime(210,t+.15);s.frequency.exponentialRampToValueAtTime(80,t+.65);l.frequency.value=22;lg.gain.value=18;l.connect(lg).connect(s.frequency);f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(f).connect(g).connect(o);s.start(t);l.start(t);s.stop(t+.72);l.stop(t+.72);noise(a,t,.5,.12,1200,o)},len:.75},
 bigroar:{vol:.45,synth(a,t,o){const s=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),f=a.createBiquadFilter(),g=a.createGain();s.type='sawtooth';s.frequency.setValueAtTime(150,t);s.frequency.linearRampToValueAtTime(210,t+.15);s.frequency.exponentialRampToValueAtTime(80,t+.65);l.frequency.value=22;lg.gain.value=18;l.connect(lg).connect(s.frequency);f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(f).connect(g).connect(o);s.start(t);l.start(t);s.stop(t+.72);l.stop(t+.72);noise(a,t,.5,.12,1200,o)},len:.75},
 chime:{url:'sounds/chime.mp3',vol:.25,synth(a,t,o){[1318,1976].forEach((fq,i)=>{const s=a.createOscillator(),g=a.createGain();s.type='sine';s.frequency.value=fq;g.gain.setValueAtTime(0,t+i*.06);g.gain.linearRampToValueAtTime(.5,t+i*.06+.01);g.gain.exponentialRampToValueAtTime(.001,t+i*.06+.3);s.connect(g).connect(o);s.start(t+i*.06);s.stop(t+i*.06+.32)})},len:.4},
 cheer:{url:'sounds/cheer.mp3',vol:.35,synth(a,t,o){[523,659,784,1046,1318].forEach((fq,i)=>{const s=a.createOscillator(),g=a.createGain(),tt=t+i*.09;s.type='triangle';s.frequency.value=fq;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.5,tt+.01);g.gain.exponentialRampToValueAtTime(.001,tt+(i==4?.6:.2));s.connect(g).connect(o);s.start(tt);s.stop(tt+.62)});noise(a,t+.3,.5,.08,3000,o)},len:1},
 sparkle:{url:'sounds/sparkle.mp3',vol:.3,synth(a,t,o){[1760,2349,2637].forEach((fq,i)=>{const s=a.createOscillator(),g=a.createGain(),tt=t+i*.05;s.type='sine';s.frequency.value=fq;g.gain.setValueAtTime(.4,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.18);s.connect(g).connect(o);s.start(tt);s.stop(tt+.2)})},len:.35},
 // v15 silly Hard-mode sounds: CC0 files from OpenGameArt (see CREDITS.md), trimmed + level-matched (peak about -5 dB).
 // The synth below is the fallback until the file loads, or if it is missing/broken. To swap a file: change its url.
 toot:{url:'sounds/silly-toot.ogg',vol:.4,synth(a,t,o){const s=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),f=a.createBiquadFilter(),g=a.createGain();s.type='sawtooth';s.frequency.setValueAtTime(95,t);s.frequency.linearRampToValueAtTime(70,t+.7);l.frequency.value=28;lg.gain.value=14;l.connect(lg).connect(s.frequency);f.type='lowpass';f.frequency.value=500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.7,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+.8);s.connect(f).connect(g).connect(o);s.start(t);l.start(t);s.stop(t+.82);l.stop(t+.82)},len:.85},
 boing:{url:'sounds/silly-boing.ogg',vol:.4,synth(a,t,o){const s=a.createOscillator(),g=a.createGain();s.type='sine';s.frequency.setValueAtTime(180,t);s.frequency.exponentialRampToValueAtTime(620,t+.12);s.frequency.exponentialRampToValueAtTime(300,t+.3);g.gain.setValueAtTime(.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);s.connect(g).connect(o);s.start(t);s.stop(t+.34)},len:.36},
 whoosh:{url:'sounds/silly-whoosh.ogg',vol:.35,synth(a,t,o){noise(a,t,.9,.5,1400,o)},len:1},
 pop:{url:'sounds/silly-pop.ogg',vol:.4,synth(a,t,o){const s=a.createOscillator(),g=a.createGain();s.type='sine';s.frequency.setValueAtTime(900,t);s.frequency.exponentialRampToValueAtTime(200,t+.08);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);s.connect(g).connect(o);s.start(t);s.stop(t+.12)},len:.15},
 warn:{url:'sounds/silly-warn.ogg',vol:.35,synth(a,t,o){[660,880].forEach((fq,i)=>{const s=a.createOscillator(),g=a.createGain(),tt=t+i*.12;s.type='triangle';s.frequency.value=fq;g.gain.setValueAtTime(.5,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.1);s.connect(g).connect(o);s.start(tt);s.stop(tt+.11)})},len:.3},
 // v19 music: original work (CC0) using CC0 VSCO-2 CE piano samples; licence texts in licences/. Each loop plays the
 // whole file. Real recordings play at steady pace (speeding them raises the pitch); the generated
 // music is the backup until the file loads or if it fails, and that backup still speeds up with the game.
 music:{url:'sounds/dino-main-loop.ogg',loop:true},
 bossmusic:{url:'sounds/dino-boss-loop.ogg',loop:true},
 // v19 one-shots on the music bus: title intro (plays once per title screen, own fade) and boss-beaten fanfare
 intro:{url:'sounds/intro-elise-dino-variation.ogg',once:true},
 fanfare:{url:'sounds/boss-beaten-fanfare.ogg',once:true}
};
function noise(a,t,d,v,fc,o){const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fc;g.gain.value=v;s.connect(f).connect(g).connect(o);s.start(t)}
const BUF={},SRC={};
// v22: start downloading the intro music bytes at load (allowed before a tap) so it can start right with the tap-to-start intro
let PRE_INTRO=null;try{PRE_INTRO=fetch(SOUNDS.intro.url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null)}catch(e){PRE_INTRO=Promise.resolve(null)}
let rendering=false,master=null,musicG=null,sfxG=null;
// v15 volume: two buses on the one AudioContext. Music bus = 0.5*music slider, effects bus = 0.5*effects slider. Defaults 100% / 40%.
const numLS=(k,d)=>{const v=parseFloat(LS[k]);return isFinite(v)?Math.max(0,Math.min(1,v)):d};let volM=numLS('dinoColossus_VolMusic',1),volS=numLS('dinoColossus_VolSfx',.4);
function setVol(m,s){if(m!=null){volM=Math.max(0,Math.min(1,m));try{LS.dinoColossus_VolMusic=volM}catch(e){}}if(s!=null){volS=Math.max(0,Math.min(1,s));try{LS.dinoColossus_VolSfx=volS}catch(e){}}if(musicG)musicG.gain.value=.5*volM;if(sfxG)sfxG.gain.value=.5*volS}
function A(){try{if(!tapped)return null;return (typeof ac==='function')?ac():null}catch(e){return null}}
function prerender(){if(rendering)return;rendering=true;const a=A();if(!a)return;const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 for(const [k,s] of Object.entries(SOUNDS)){if(s.loop||s.once)continue;
  const synth=()=>{if(!OAC||!s.synth)return;try{const o=new OAC(1,Math.ceil(a.sampleRate*s.len),a.sampleRate);s.synth(o,0,o.destination);o.startRendering().then(b=>{if(!SRC[k]||SRC[k]==='synth'){BUF[k]=b;SRC[k]='synth'}}).catch(()=>{})}catch(e){}};
  synth(); // generated sound first, replaced by the file once it loads; stays if the file fails
  if(s.url)fetch(s.url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{const p=a.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})).then(b=>{BUF[k]=b;SRC[k]='file'}).catch(()=>{});}
 for(const k of ['music','bossmusic']){SRC[k]='synth';const u=SOUNDS[k].url;if(u)fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>{const p=a.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})).then(b=>{if(b.duration<5)throw 0;BUF[k]=b;LOOP[k]=edges(b);SRC[k]='file'}).catch(()=>{SRC[k]='synth'})}
 for(const k of ['intro','fanfare'])((k==='intro'&&PRE_INTRO)?PRE_INTRO.then(b=>b||fetch(SOUNDS[k].url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})):fetch(SOUNDS[k].url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})).then(b=>new Promise((ok,no)=>{const p=a.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})).then(b=>{BUF[k]=b;SRC[k]='file'}).catch(()=>{SRC[k]='none'})}
// skip encoder padding (near-silent samples, mp3 or ogg) (near-silent samples) at the edges so the loop seam has no gap
const LOOP={};function edges(b){const c=b.getChannelData(0),n=c.length,th=.0005;let i=0,j=n-1;while(i<n&&Math.abs(c[i])<th&&i<b.sampleRate*.2)i++;while(j>i&&Math.abs(c[j])<th&&n-j<b.sampleRate*.2)j--;return [i/b.sampleRate,(j+1)/b.sampleRate]}
function out(){const a=A();if(!a)return null;if(!master){master=a.createGain();master.gain.value=1;master.connect(a.destination);musicG=a.createGain();musicG.gain.value=.5*volM;musicG.connect(master);sfxG=a.createGain();sfxG.gain.value=.5*volS;sfxG.connect(master)}return master}
let lastPlay={};
function play(k,minGap){if(typeof snd!=='undefined'&&!snd)return;if(!tapped)return;const a=A();if(!a||!BUF[k])return;const now=a.currentTime;if(minGap&&lastPlay[k]&&now-lastPlay[k]<minGap)return;lastPlay[k]=now;
 try{const s=a.createBufferSource(),g=a.createGain();s.buffer=BUF[k];g.gain.value=(SOUNDS[k].vol||.4);out();s.connect(g).connect(sfxG);s.start(now+.005)}catch(e){}}
// generated music: cheerful pentatonic bass + arp, scheduled ahead on the audio clock
const PROG=[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],BASE=196;let mNext=0,mStep=0,mTimer=0,mSrc=null;
function bpm(){if(typeof G==='undefined'||!G.running)return 100;let b=96+Math.min(44,((G.cur||1)-1)*4+(G.bossN||0)*2);if(G.boss&&!G.boss.gone)b+=10;if(G.dash||G.pwKind==='speed')b+=8;return Math.min(160,b)}
function note(a,t,f,d,type,v){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(musicG);o.start(t);o.stop(t+d+.02)}
// v19 one-shots: intro once per title showing (stops when the game starts), fanfare once per boss beaten
let oSrc=null,introDone=false,fanPend=false;
function stopOne(f){if(oSrc){const s=oSrc;oSrc=null;try{const a=A();if(f&&a){const t=a.currentTime;s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.g.gain.value,t);s.g.gain.linearRampToValueAtTime(0,t+f);s.stop(t+f+.02)}else s.stop()}catch(e){}}}
function playOne(k){const a=A();if(!a||!BUF[k])return;stopOne();out();const g=a.createGain(),s=a.createBufferSource();s.buffer=BUF[k];s.loop=false;s.k=k;s.g=g;g.gain.value=1;s.connect(g).connect(musicG);s.onended=()=>{if(oSrc===s)oSrc=null};s.start(a.currentTime+.01);oSrc=s}
function titleUp(){const e=document.getElementById('start');return !!e&&!e.classList.contains('hide')}
function musicTick(){const a=A();if(!a)return;const on_=(typeof snd==='undefined'||snd)&&!vAway()&&tapped;
 if(!on_){stopOne();stopMusic();return}
 if(!st.running){fanPend=false;if(oSrc&&oSrc.k==='fanfare')stopOne(.3);
  if(titleUp()){if(!introDone&&BUF.intro&&!oSrc){introDone=true;playOne('intro')}}else if(oSrc&&oSrc.k==='intro')stopOne(.3)}
 else{introDone=false;if(oSrc&&oSrc.k==='intro')stopOne(.3);if(fanPend&&BUF.fanfare){fanPend=false;stopMusic(.15);playOne('fanfare')}}
 const want=st.running;
 if(!want){stopMusic();return}out();
 if(oSrc&&oSrc.k==='fanfare'){if(mSrc)stopMusic(.15);return}
 const mk=(typeof G!=='undefined'&&G.boss&&!G.boss.gone)?'bossmusic':'music';
 if(BUF[mk]){if(!mSrc||mSrc.k!==mk){stopMusic(.6);const g=a.createGain(),s=a.createBufferSource(),[ls,le]=LOOP[mk];s.buffer=BUF[mk];s.loop=true;s.loopStart=ls;s.loopEnd=le;s.k=mk;s.g=g;
   g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(1,a.currentTime+.6);s.connect(g).connect(musicG);s.start(a.currentTime,ls);mSrc=s}return}
 if(mSrc)stopMusic(.3);
 if(mNext<a.currentTime)mNext=a.currentTime+.05;const spb=60/bpm()/2;
 while(mNext<a.currentTime+.25){const ch=PROG[(mStep>>3)%4],i=mStep%8,fq=k=>BASE*Math.pow(2,k/12);
  if(i%4==0)note(a,mNext,fq(ch[0])/2,spb*1.8,'triangle',.22);
  if(i%2==0||(G&&G.boss&&!G.boss.gone))note(a,mNext,fq(ch[(i>>1)%3])*2,spb*.8,'square',.035);
  mNext+=spb;mStep++}}
function stopMusic(f){if(mSrc){const s=mSrc;mSrc=null;try{const a=A();if(f&&a&&s.g){const t=a.currentTime;s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.g.gain.value,t);s.g.gain.linearRampToValueAtTime(0,t+f);s.stop(t+f+.02)}else s.stop()}catch(e){}}}
setInterval(musicTick,90);
// v22: called by the intro's Tap to start. Arms the intro music to play ONCE from the start (stops any earlier copy first, so a re-launch never overlaps).
function introMusic(){stopOne();introDone=false;try{musicTick()}catch(e){}}
function unlock(){tapped=true;const a=A();if(a&&a.state!=='running')a.resume().catch(()=>{});prerender()}
addEventListener('pointerup',unlock,true);addEventListener('keydown',unlock,true); // v25 (QA E1): sound unlocks on the first finger-UP, never on finger-down
// v27 (QA/Skeptic): music and sound also pause when the app only loses focus (blur), not just when it is hidden.
function vAway(){return document.hidden||(typeof blurHold!=='undefined'&&blurHold)}
function audioAway(){if(vAway()){stopOne();stopMusic();const a=A();if(a&&a.state==='running')a.suspend().catch(()=>{})}else if(tapped){const a=A();if(a)a.resume().catch(()=>{});wake()}}
const audioSync=()=>setTimeout(audioAway,0);
document.addEventListener('visibilitychange',audioSync);addEventListener('blur',audioSync);addEventListener('focus',audioSync);addEventListener('pointerup',audioSync,true);
function buzz(p){if(calm||!tapped||!navigator.vibrate)return;if(typeof snd!=='undefined'&&!snd)return;try{navigator.vibrate(p)}catch(e){}}
// screen wake lock while a run is going
let wl=null;async function wake(){try{if(st.running&&navigator.wakeLock&&!wl&&!document.hidden){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){wl=null}}
function unwake(){try{wl&&wl.release()}catch(e){}wl=null}

// ---------- dress-up ----------
const COLORS=[{id:'orig',n:'Normal',cost:0},{id:'lime',n:'Lime',cost:2,G:'#7ed321',B:'#eaffb8',L:'#4c8a10'},{id:'sky',n:'Sky',cost:2,G:'#29b6f6',B:'#d4f2ff',L:'#0b7fb8'},{id:'orange',n:'Orange',cost:2,G:'#ff9100',B:'#ffe0b2',L:'#c25e00'},
 {id:'pink',n:'Bubblegum',cost:3,G:'#ff5fae',B:'#ffd6ec',L:'#c2307a'},{id:'grape',n:'Grape',cost:3,G:'#9b5cff',B:'#e4d4ff',L:'#6a2fd0'},{id:'red',n:'Ruby',cost:3,G:'#f03a3a',B:'#ffd0d0',L:'#a81e1e'},{id:'gold',n:'Gold',cost:5,G:'#ffc400',B:'#fff6c4',L:'#c79200'},
 // v15 new colors
 {id:'mint',n:'Mint',cost:2,G:'#3ddc97',B:'#d8fff0',L:'#1e9e68'},{id:'ocean',n:'Ocean',cost:4,G:'#1565c0',B:'#bbdefb',L:'#0d3c80'},
 {id:'galaxy',n:'Galaxy',cost:7,G:'#4a2fa8',B:'#c9b8ff',L:'#24145e',sp:1},{id:'rainbow',n:'Rainbow',cost:8,rb:1,G:'#ff5252',B:'#fff',L:'#a01818'}];
const RB=['#ff5252','#ffa726','#ffee58','#66bb6a','#42a5f5','#ab47bc'];
const HATS=[{id:'none',n:'No hat',cost:0},{id:'party',n:'Party hat',cost:3},{id:'cap',n:'Propeller',cost:3},{id:'flower',n:'Flower',cost:3},{id:'cowboy',n:'Cowboy',cost:4},{id:'top',n:'Top hat',cost:4},{id:'crown',n:'Crown',cost:6},{id:'beanie',n:'Beanie',cost:2},{id:'chef',n:'Chef hat',cost:3},{id:'bow',n:'Big bow',cost:3},{id:'wizard',n:'Star wizard',cost:6}];
const GLASSES=[{id:'none',n:'No glasses',cost:0},{id:'sun',n:'Sunglasses',cost:3},{id:'star',n:'Star glasses',cost:4},{id:'heart',n:'Heart glasses',cost:4},{id:'goggles',n:'Swim goggles',cost:3},{id:'3d',n:'3D glasses',cost:5}];
// v15 new tabs (stored in the same DressOn object under new letters k/r/p; v14 just ignores them)
const BACKS=[{id:'none',n:'Nothing',cost:0},{id:'scarf',n:'Scarf',cost:2},{id:'backpack',n:'Backpack',cost:3},{id:'cape',n:'Hero cape',cost:4},{id:'bluecape',n:'Blue cape',cost:4},{id:'wings',n:'Butterfly wings',cost:6}];
const TRAILS=[{id:'none',n:'No trail',cost:0},{id:'sparkle',n:'Sparkles',cost:3},{id:'bubbles',n:'Bubbles',cost:4},{id:'stars',n:'Star trail',cost:5},{id:'rainbow',n:'Rainbow trail',cost:8}];
const PETS=[{id:'none',n:'No pet',cost:0},{id:'chick',n:'Chick',cost:3},{id:'bug',n:'Ladybug',cost:3},{id:'bunny',n:'Bunny',cost:5},{id:'babydino',n:'Baby dino',cost:7}];
const TABS={c:COLORS,h:HATS,g:GLASSES,k:BACKS,r:TRAILS,p:PETS};
const KS='dinoColossus_DressStars',KO='dinoColossus_DressOwned',KE='dinoColossus_DressOn';
const jget=(k,d)=>{try{const v=JSON.parse(LS[k]||'null');return v==null?d:v}catch(e){return d}};
// WO-DC-W2-QA-VIS (3): corrupt / wrong-type saved dress-up data must never crash load
const w2PlainObj=(v)=>!!v&&typeof v==='object'&&!Array.isArray(v);
const w2StarsOf=(v)=>{const n=Math.floor(+v);return isFinite(n)?Math.max(0,n):0};
function w2OwnedOf(){const raw=jget(KO,[]);return new Set(Array.isArray(raw)?raw.filter(v=>typeof v==='string'):[])}
function w2OnOf(){const d={c:'orig',h:'none',g:'none',k:'none',r:'none',p:'none'},raw=jget(KE,{});if(w2PlainObj(raw))for(const k in d){if(typeof raw[k]==='string'&&TABS[k].some(it=>it.id===raw[k]))d[k]=raw[k]}return d}
let stars=w2StarsOf(LS[KS]),owned=w2OwnedOf(),on=w2OnOf();
const isOwned=(it)=>it.cost===0||owned.has(it.id);
function saveDress(){try{LS[KS]=stars;LS[KO]=JSON.stringify([...owned]);LS[KE]=JSON.stringify(on)}catch(e){}}
function starsFor(score,bosses){return Math.min(8,1+Math.floor((score||0)/1500)+(bosses||0))}

// ---------- dino sprites (outlined + glossy + recolourable) ----------
const OUT='#1b1026',sprCache={};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function rbStep(){return Math.floor(((typeof G!=='undefined'&&G.el)||performance.now()/1000)*2)%6}
function pal(i){const c=COLORS.find(x=>x.id===on.c);if(c&&c.rb){const g=RB[rbStep()];return {G:g,B:'#ffffff',L:shade(g,-.4)}}const p=(c&&c.G)?{G:c.G,B:c.B,L:c.L}:DINO_PAL[i];return p}
function dinoSpr(i,fr){const key=i+'|'+on.c+(on.c==='rainbow'?rbStep():'')+'|'+fr;if(sprCache[key])return sprCache[key];const carn=i<3,rows=carn?(fr?CARN_B:CARN_A):(fr?HERB_B:HERB_A),p=pal(i);
 const P={G:p.G,B:p.B,L:p.L,W:p.G,K:p.G,T:'#ffffff',D:'#3b2a1a'}; // eye drawn later as a big friendly eye
 const h=rows.length,w=rows[0].length,c=document.createElement('canvas');c.width=w+2;c.height=h+2;const x=c.getContext('2d');const f=(i2,j)=>j>=0&&j<h&&i2>=0&&i2<w&&rows[j][i2]!=='.';
 for(let j=-1;j<=h;j++)for(let i2=-1;i2<=w;i2++){if(f(i2,j))continue;if(f(i2-1,j)||f(i2+1,j)||f(i2,j-1)||f(i2,j+1)){x.fillStyle=OUT;x.fillRect(i2+1,j+1,1,1)}}
 for(let j=0;j<h;j++)for(let i2=0;i2<w;i2++){const ch=rows[j][i2];if(ch==='.')continue;let col=P[ch]||p.G;if(ch==='G'||ch==='W'||ch==='K'){if(!f(i2,j-1))col=shade(p.G,.45);else if(!f(i2,j+1)||!f(i2-1,j)&&j>6)col=shade(p.G,-.25)}x.fillStyle=col;x.fillRect(i2+1,j+1,1,1)}
 // glossy shine on the back / head
 if(on.c==='galaxy'){x.fillStyle='#fff';for(const [a,b2] of [[4,9],[7,12],[11,10],[5,14],[13,7]])if(f(a-1,b2-1))x.fillRect(a,b2,1,1)}
 x.fillStyle='rgba(255,255,255,.75)';if(carn){x.fillRect(10,2,2,1);x.fillRect(8,8,2,1)}else{x.fillRect(12,2,1,1);x.fillRect(5,9,2,1)}
 return sprCache[key]=c}
// face + hat + glasses, drawn in sprite pixel units (18x18 outlined grid, feet at bottom)
const FACE=[{ex:11,ey:2,mx:12,my:6},{ex:12,ey:1,mx:12,my:4}];
const PETG={chick:[['..yy....','.yyyy...','.yoyyo..','yyyyyy..','.yyyyy..','..yyyy..','..o..o..','........'],{y:'#ffe14d',o:'#ff8f00'}],
 bug:[['........','...kk...','.rrkrr..','rkrrkrr.','rrrkrrr.','rkrrkrr.','.rrrrr..','.k...k..'],{r:'#e53935',k:'#212121'}],
 bunny:[['.w..w...','.w..w...','.wwww...','wkwwkw..','wwppww..','.wwww...','.wwwww..','.w..w...'],{w:'#f5f5f5',k:'#212121',p:'#ff8fb1'}],
 babydino:[['....gg..','...gkg..','...ggg..','g.ggg...','gggggg..','.gggg...','.g..g...','........'],{g:'#66bb6a',k:'#212121'}]};
const petCache={};function petSpr(id,fr){
 const v33Pet=(typeof SPR!=='undefined'&&typeof SPR.v33==='function')?SPR.v33('pet_'+id):null;
 if(v33Pet&&v33Pet.width>0&&v33Pet.height>0){const vk='v33_'+id+'_'+(fr?1:0);if(petCache[vk])return petCache[vk];
  const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  const sc=Math.min(58/v33Pet.width,58/v33Pet.height),dw=v33Pet.width*sc,dh=v33Pet.height*sc,bob=fr?3:0;
  x.drawImage(v33Pet,(64-dw)/2,62-dh-bob,dw,dh);return petCache[vk]=c}
 const k=id+fr;if(petCache[k])return petCache[k];const [rows,P]=PETG[id]||PETG.chick,c=document.createElement('canvas');c.width=10;c.height=10;const x=c.getContext('2d');
 const r=fr?rows.slice(1).concat([rows[0]]):rows;r.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle='#1b1026';x.fillRect(i,j,3,3)}}));r.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=P[ch];x.fillRect(i+1,j+1,1,1)}}));return petCache[k]=c}
function px(x,X,Y,W,H,c){x.fillStyle=c;x.fillRect(X,Y,W,H)}
function face(x,i,o){const carn=i<3,F=FACE[carn?0:1],e=F.ex,y=F.ey;
 if(o.painted){}
 else if(o.dizzy){px(x,e-1,y,4,4,'#fff');px(x,e-1,y,1,1,OUT);px(x,e+2,y,1,1,OUT);px(x,e,y+1,2,2,OUT);px(x,e-1,y+3,1,1,OUT);px(x,e+2,y+3,1,1,OUT)}
 else if(o.g==='none'){if(o.blink){px(x,e-1,y+2,4,1,OUT)}else{px(x,e-1,y,4,4,OUT);px(x,e,y,3,3,'#fff');px(x,e+1,y+1,2,2,'#1b1026');px(x,e+1,y+1,1,1,'#fff')}}
 // mouth (painted art keeps its own mouth)
 if(o.painted){}else{
 if(carn){if(o.grin){px(x,F.mx,F.my,5,2,'#5a1020');px(x,F.mx,F.my,5,1,'#fff');px(x,F.mx+1,F.my+1,2,1,'#ff6f91')}else if(o.dizzy){px(x,F.mx+1,F.my,1,1,OUT);px(x,F.mx+2,F.my+1,1,1,OUT);px(x,F.mx+3,F.my,1,1,OUT)}else{px(x,F.mx,F.my-1,4,1,'#fff');px(x,F.mx+3,F.my,1,1,OUT);px(x,F.mx,F.my,3,1,OUT)}}
 else{if(o.grin){px(x,F.mx,F.my-1,3,2,'#5a1020');px(x,F.mx+1,F.my,1,1,'#ff6f91')}else{px(x,F.mx,F.my-1,1,1,OUT);px(x,F.mx+1,F.my,2,1,OUT)}}
 }
 // cheeks
 if(!o.painted)px(x,e-2,y+4,2,1,'rgba(255,105,150,.7)');
 // glasses
 const g=o.g;if(g!=='none'&&!o.dizzy){if(g==='sun'){px(x,e-3,y,7,1,OUT);px(x,e-2,y,5,3,OUT);px(x,e-1,y+1,1,1,'#7fd3ff')}else if(g==='star'){const C='#ffd600';px(x,e-1,y-1,3,5,C);px(x,e-2,y+1,5,2,C);px(x,e,y+1,1,1,'#ff4081');px(x,e-3,y+1,1,1,OUT)}else if(g==='goggles'){px(x,e-3,y+1,7,1,'#455a64');px(x,e-1,y-1,4,4,'#455a64');px(x,e,y,2,2,'#80deea')}else if(g==='3d'){px(x,e-3,y,7,1,'#fff');px(x,e-2,y,2,3,'#e53935');px(x,e+1,y,2,3,'#29b6f6')}else if(g==='heart'){const C='#ff3d7f';px(x,e-2,y,2,2,C);px(x,e+1,y,2,2,C);px(x,e-2,y+1,5,2,C);px(x,e-1,y+3,3,1,C);px(x,e-1,y+1,1,1,'#fff')}}
 back(x,carn,o.k||'none',o.t||0);hat(x,carn,o.h,o.t||0)}
function back(x,carn,k,t){if(k==='none')return;const w=Math.round(Math.sin(t*8));
 if(k==='scarf'){px(x,carn?8:9,7,5,2,'#e53935');px(x,carn?7:8,9+w*0,2,3,'#e53935');px(x,carn?7:8,11,2,1,'#fff')}
 else if(k==='backpack'){px(x,2,7,5,5,'#8d6e4a');px(x,3,8,3,2,'#a1887f');px(x,7,7,1,4,'#5d4037')}
 else if(k==='cape'||k==='bluecape'){const C=k==='cape'?'#e53935':'#1e88e5';px(x,6,6,3,2,C);px(x,1+w,8,6,3,C);px(x,0+w,11,6,2,C);px(x,2+w,9,1,1,'#ffd600')}
 else if(k==='wings'){px(x,3,2,3,3,'#ff80c0');px(x,6,1,3,4,'#ba68c8');px(x,4,3,1,1,'#fff');px(x,7,2,1,1,'#fff')}}
function hat(x,carn,h,t){if(h==='none')return;const cx=carn?11:13,ty=carn?1:1; // top of head
 if(h==='party'){px(x,cx-2,ty-1,5,1,'#ff4081');px(x,cx-1,ty-3,3,2,'#ffd600');px(x,cx,ty-5,1,2,'#29b6f6');px(x,cx-1,ty-2,1,1,'#29b6f6');px(x,cx,ty-6,1,1,'#fff')}
 else if(h==='crown'){px(x,cx-3,ty-3,7,3,'#ffc400');px(x,cx-3,ty-4,1,1,'#ffc400');px(x,cx,ty-4,1,1,'#ffc400');px(x,cx+3,ty-4,1,1,'#ffc400');px(x,cx-1,ty-2,1,1,'#e53935');px(x,cx+1,ty-2,1,1,'#29b6f6');px(x,cx-3,ty-3,7,1,'#fff59d')}
 else if(h==='cowboy'){px(x,cx-5,ty-1,11,1,'#6d4c2e');px(x,cx-2,ty-4,5,3,'#8d6e4a');px(x,cx-2,ty-2,5,1,'#e53935')}
 else if(h==='top'){px(x,cx-4,ty-1,9,1,'#212121');px(x,cx-2,ty-6,5,5,'#212121');px(x,cx-2,ty-2,5,1,'#e53935');px(x,cx-1,ty-6,1,3,'#555')}
 else if(h==='flower'){const P='#ff80c0';px(x,cx-1,ty-3,3,1,P);px(x,cx-2,ty-2,1,1,P);px(x,cx+2,ty-2,1,1,P);px(x,cx-1,ty-1,3,1,P);px(x,cx,ty-2,1,1,'#ffd600');px(x,cx+2,ty-1,2,1,'#43a047')}
 else if(h==='beanie'){px(x,cx-3,ty-2,7,2,'#26a69a');px(x,cx-3,ty-1,7,1,'#00796b');px(x,cx,ty-3,1,1,'#fff')}
 else if(h==='chef'){px(x,cx-3,ty-1,7,1,'#e0e0e0');px(x,cx-3,ty-4,7,3,'#fff');px(x,cx-2,ty-5,2,1,'#fff');px(x,cx+1,ty-5,2,1,'#fff')}
 else if(h==='bow'){px(x,cx-3,ty-2,3,3,'#ff4f9a');px(x,cx+1,ty-2,3,3,'#ff4f9a');px(x,cx,ty-1,1,1,'#c2185b')}
 else if(h==='wizard'){px(x,cx-4,ty-1,9,1,'#3949ab');px(x,cx-2,ty-3,5,2,'#3949ab');px(x,cx-1,ty-5,3,2,'#3949ab');px(x,cx,ty-7,1,2,'#3949ab');px(x,cx,ty-3,1,1,'#ffd600');px(x,cx-2,ty-2,1,1,'#ffd600')}
 else if(h==='cap'){px(x,cx-3,ty-2,6,2,'#e53935');px(x,cx+2,ty-1,3,1,'#c62828');px(x,cx-1,ty-3,1,1,'#555');const w=Math.round(Math.cos(t*20)*3);px(x,cx-1-Math.abs(w),ty-4,1+2*Math.abs(w),1,'#ffd600')}}
// WO-DC-W2-QA-VIS (2): painted starter / worn painted skin already have their own painted face -> never draw the legacy pixel eye/mouth/cheek on top
function w2PaintedPlayer(){try{if(typeof skinWorn==='function'&&skinWorn())return true;if(typeof SPR!=='undefined'&&SPR.pbStarter&&SPR.pbStarter(typeof pick!=='undefined'?pick:0))return true}catch(e){}return false}
function dinoDecor(x,i,sc,d){x.save();x.scale(sc,sc);x.translate(-9,-17);face(x,i,{painted:w2PaintedPlayer(),dizzy:G.hit>20&&!G.dying?1:0,blink:st.blink>0,grin:st.grin>0,g:on.g,h:on.h,k:on.k,t:G.el});x.restore()}
// squash & stretch factors for the player
function sqs(d){let sx=1,sy=1;if(!d.on){const v=Math.max(-1,Math.min(1,-d.vy/12));if(v>0){sx=1-.12*v;sy=1+.14*v}}const s=calm?st.sq*.5:st.sq;sx*=1+s*.22;sy*=1-s*.2;return [sx,sy]}
function wobble(d){if(!d.on||!d.vx||G.fat)return Math.sin(G.el*2.2)*.025;return Math.sin(G.el*16)*.06}

// ---------- sky, sun, moon, stars ----------
const skyC={};let skyN=0;
function skyCanvas(B,p,dk){const q=Math.round(p*96),key=B.n+q;if(skyC[key])return skyC[key];if(++skyN>60){for(const k in skyC)delete skyC[k];skyN=0}
 const c=document.createElement('canvas');c.width=1;c.height=64;const x=c.getContext('2d'),s=skyAt(q/96),n=Math.min(1,darkness(q/96)/.42);
 const day=q/96<.36||q/96>.95,top=day?shade(B.sky,-.18):s[0],bot=day?shade(B.sky,.35):s[1];const gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,lerpC(toHex(top),'#070b26',n*.6));gr.addColorStop(1,lerpC(toHex(bot),'#1a237e',n*.5));x.fillStyle=gr;x.fillRect(0,0,1,64);return skyC[key]=c}
function toHex(c){if(c[0]==='#')return c;const m=c.match(/\d+/g).map(Number);return '#'+m.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')}
let glowC=null,sunC=null,moonC=null;
function glowSpr(){if(glowC)return glowC;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return glowC=c}
const tintC={};function glowTint(col){if(tintC[col])return tintC[col];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.drawImage(glowSpr(),0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);return tintC[col]=c}
function sunSpr(){if(sunC)return sunC;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.drawImage(glowTint('#fff3b0'),0,0,96,96);x.fillStyle='#fff8d0';x.beginPath();x.arc(48,48,15,0,TAU);x.fill();x.fillStyle='#ffe066';x.beginPath();x.arc(48,48,13,0,TAU);x.fill();return sunC=c}
function moonSpr(){if(moonC)return moonC;const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d');x.globalAlpha=.6;x.drawImage(glowTint('#c5d4ff'),0,0,80,80);x.globalAlpha=1;x.fillStyle='#fdf7d8';x.beginPath();x.arc(40,40,12,0,TAU);x.fill();x.fillStyle='#e6deb4';x.beginPath();x.arc(35,37,3,0,TAU);x.arc(44,45,2,0,TAU);x.fill();return moonC=c}
function sky(B,p,dk){const c=skyCanvas(B,p,dk);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,0,0,VW,VH);ctx.imageSmoothingEnabled=false;
 // stars (slow gentle twinkle, no strobing)
 const n=Math.min(1,dk/.42);if(n>.15){ctx.fillStyle='#fff';for(let i=0;i<60;i++){ctx.globalAlpha=(n-.15)*(.55+.45*Math.sin(G.el*1.3+i*1.7));const sx=((i*97.3-G.camX*.03)%VW+VW)%VW,sy=(i*53.7)%(VH*.55)+6;ctx.fillRect(sx,sy,i%7==0?2:1.3,i%7==0?2:1.3)}ctx.globalAlpha=1}
 // sun arcs across the day, moon across the night
 const sunK=p<.5?p/.5:-1;if(sunK>=0){const sx=VW*(.1+.8*sunK),sy=VH*(.42-.32*Math.sin(sunK*Math.PI));ctx.globalAlpha=1-n;ctx.drawImage(sunSpr(),sx-48,sy-48);ctx.globalAlpha=1}
 const mk=p>=.5&&p<.98?(p-.5)/.48:-1;if(mk>=0){const mx=VW*(.12+.76*mk),my=VH*(.38-.28*Math.sin(mk*Math.PI));ctx.globalAlpha=Math.min(1,n*1.5);ctx.drawImage(moonSpr(),mx-40,my-40);ctx.globalAlpha=1}}
// warm sunset wash over the far layers
function sunsetK(p){return p>.3&&p<.56?Math.sin((p-.3)/.26*Math.PI):p>.86&&p<.99?.6*Math.sin((p-.86)/.13*Math.PI):0}

// ---------- parallax layers (pre-rendered once per biome) ----------
const LW=1024,layC={};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function hsh(n){n=Math.sin(n*91.7+3.1)*43758.5453;return n-Math.floor(n)}
function layers(B){if(layC[B.n])return layC[B.n];const ice=B.n==='Ice Age',L={};
 // far hills/mountains
 {const c=mk(LW,170),x=c.getContext('2d'),col=lerpC(B.hill,B.sky,.55);x.fillStyle=toHex(col);x.beginPath();x.moveTo(0,170);for(let i=0;i<=LW;i+=8){const y=70+Math.sin(i/LW*TAU*3)*28+Math.sin(i/LW*TAU*7+1)*14;x.lineTo(i,y)}x.lineTo(LW,170);x.fill();
  x.fillStyle=ice?'#ffffff':toHex(lerpC(B.hill,'#ffffff',.55));for(let i=0;i<LW;i+=8){const y=70+Math.sin(i/LW*TAU*3)*28+Math.sin(i/LW*TAU*7+1)*14;if(y<62)x.fillRect(i,y,8,4)}L.far=c}
 // mist band
 {const c=mk(64,60),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,60);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,60);L.mist=c}
 // jungle mid layer (trees / ice spires / cacti by biome)
 {const c=mk(LW,130),x=c.getContext('2d'),dk=toHex(lerpC(B.hill,'#0b2b16',.35)),lt=toHex(lerpC(B.hill,'#ffffff',.15));x.fillStyle=dk;x.fillRect(0,112,LW,18);
  for(let i=0;i<22;i++){const tx=i*LW/22+hsh(i)*30,th=50+hsh(i+9)*55,k=hsh(i+3);
   if(B.n==='Desert Badlands'){x.fillStyle=dk;x.fillRect(tx,130-th*.7,10,th*.7);x.fillRect(tx-10,130-th*.5,8,6);x.fillRect(tx-10,130-th*.6,6,14);x.fillRect(tx+10,130-th*.45,8,6);x.fillRect(tx+14,130-th*.55,6,12)}
   else if(ice){x.fillStyle=dk;x.beginPath();x.moveTo(tx-14,130);x.lineTo(tx,130-th);x.lineTo(tx+14,130);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(tx-5,130-th*.65);x.lineTo(tx,130-th);x.lineTo(tx+5,130-th*.65);x.fill()}
   else if(k<.5){x.fillStyle='#4e342e';x.fillRect(tx,130-th,5,th);x.fillStyle=dk;for(let a=0;a<5;a++){x.beginPath();x.ellipse(tx+2+Math.cos(a*1.3+.4)*14,130-th+Math.sin(a*1.3+.4)*4,16,5,a*1.3+.4,0,TAU);x.fill()}}
   else{x.fillStyle='#4e342e';x.fillRect(tx+8,130-th*.5,6,th*.5);x.fillStyle=dk;x.beginPath();x.arc(tx+11,130-th*.6,th*.32,0,TAU);x.fill();x.fillStyle=lt;x.beginPath();x.arc(tx+5,130-th*.68,th*.12,0,TAU);x.fill()}}
  L.mid=c}
 // near plants (foreground, below the ground line)
 {const c=mk(LW,60),x=c.getContext('2d'),col=ice?'#cfe8ff':toHex(lerpC(B.hill,'#06200e',.45));x.fillStyle=col;
  for(let i=0;i<40;i++){const tx=i*LW/40+hsh(i+20)*20,h=20+hsh(i+40)*30;if(hsh(i+5)<.45)continue;for(let b=-2;b<=2;b++){x.beginPath();x.moveTo(tx,60);x.quadraticCurveTo(tx+b*6,60-h*.6,tx+b*10,60-h+Math.abs(b)*5);x.lineTo(tx+b*10+3,60-h+Math.abs(b)*5+3);x.quadraticCurveTo(tx+b*4+3,60-h*.5,tx+4,60);x.fill()}}
  L.near=c}
 return layC[B.n]=L}
function tile(c,speed,y,w){const off=((G.camX*speed)%LW+LW)%LW;for(let x=-off;x<VW;x+=LW)ctx.drawImage(c,Math.round(x),Math.round(y))}
// before world translate: ctx is in view coords (0..VW, 0..VH)
function bgFar(B,p,dk){sky(B,p,dk);const L=layers(B),gy=GY-WY;
 tile(L.far,.08,gy-170+10);
 const sk=sunsetK(p);if(sk>0){ctx.fillStyle='rgba(255,120,60,'+(sk*.18).toFixed(3)+')';ctx.fillRect(0,0,VW,gy)}
 ctx.globalAlpha=.8;ctx.imageSmoothingEnabled=true;ctx.drawImage(L.mist,0,gy-120,VW,60);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;
 tile(L.mid,.42,gy-130+4)}
// after world drawn (view coords again)
function fgNear(B){if(G.inBonus)return;const L=layers(B),gy=GY-WY;ctx.globalAlpha=.9;tile(L.near,1.25,gy+VH*.3-58+(VH-(GY-WY)-VH*.3));ctx.globalAlpha=1}
// falling leaves (snow in the ice biome)
function leavesDraw(B){if(G.inBonus||calm)return;const ice=B.n==='Ice Age',c=ice?'#ffffff':B.n==='Desert Badlands'?'#d7a86e':'#7cc04a';
 for(const l of st.leaves){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.a);ctx.fillStyle=ice?c:(l.k?shade(c,-.25):c);if(ice){ctx.fillRect(-1.5,-1.5,3,3)}else{ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-3,0,6,.6)}ctx.restore()}}

// ---------- effects ----------
function spark(x,y,c,n,spd,life,big){for(let i=0;i<n;i++){if(st.sparks.length>=MAXP)st.sparks.shift();const a=rnd(0,TAU),s=rnd(.4,1)*spd;st.sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,l:life,L:life,c,r:big?rnd(2.5,4):rnd(1.5,2.6),star:Math.random()<.5})}}
function starBurst(x,y,c){spark(x,y,c||'#fff59d',calm?6:16,4.5,40,1);st.rings.push({x,y,r:6,R:46,l:1,c:c||'#fff59d'});play('sparkle',.08)}
function dust(x,y,n,s){for(let i=0;i<(calm?Math.ceil(n/2):n);i++){if(G.smoke.length>40)break;G.smoke.push({x:x+rnd(-6,6),y:y-2,vx:rnd(-1,1)*s,vy:rnd(-.8,-.2),r:rnd(3,6),l:.4})}}
function drawStar(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.fill()}
function petDraw(){if(on.p==='none'||!G.d)return;const d=G.d,p=st.pet||(st.pet={x:d.x,y:d.y});const tx=d.x-d.f*30,ty=d.y+d.h-20;p.x+=(tx-p.x)*.12;p.y+=(ty-p.y)*.15;const art=typeof SPR!=='undefined'&&SPR.v33?SPR.v33('pet_'+on.p):null;
 if(art&&SPR.dc9){const moving=Math.abs(tx-p.x)>.35||Math.abs(d.vx||0)>.08;
  const sc=Math.min(58/art.width,58/art.height)*20/64,dw=art.width*sc,dh=art.height*sc;
  ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.translate(Math.round(p.x)+10,Math.round(p.y)+62*20/64);if(d.f<0)ctx.scale(-1,1);
   SPR.dc9.paint(ctx,art,'pet_'+on.p,-dw/2,-dh,dw,dh,p,moving);
  }finally{ctx.restore()}return}
 ctx.drawImage(petSpr(on.p,(G.el*6|0)%2),Math.round(p.x),Math.round(p.y),20,20)}
function trailStep(d){
 const A=st.cosmetic||(st.cosmetic={list:[],game:null,id:'none',x:d.x,y:d.y,n:0,cur:null,bonus:null});
 const id=on.r||'none';
 const jump=Math.abs(d.x-A.x)>120||Math.abs(d.y-A.y)>160;
 if(A.game!==G||A.id!==id||A.cur!==G.cur||A.bonus!==!!G.inBonus||jump){
  A.list.length=0;A.game=G;A.id=id;A.cur=G.cur;A.bonus=!!G.inBonus;A.x=d.x;A.y=d.y;A.n=0;
 }
 if(!G.running)return;
 for(const p of A.list){p.l--;p.x+=p.vx;p.y+=p.vy}
 A.list=A.list.filter(p=>p.l>0);
 const dx=d.x-A.x,dy=d.y-A.y;A.x=d.x;A.y=d.y;
 if(id==='none'||!TRAILS.some(t=>t.id===id)){A.list.length=0;return}
 if(G.dying)return;
 const moving=Math.abs(dx)>.08||Math.abs(d.vx||0)>.08||(!d.on&&Math.abs(dy)>.15);
 if(!moving)return;
 A.n++;
 if(A.n%(calm?3:2)!==0)return;
 const f=d.f<0?-1:1;
 let pw=d.w*1.45,ph=d.h*1.28;
 try{const a=SPR.dc8&&SPR.dc8.player(pick,'walk_0');if(a&&a.height){ph=d.h*(1.28+.1*Math.min(1.3,G.bv||0));pw=ph*a.width/a.height*(1+.62*Math.min(1.3,G.bv||0))}}catch(e){}
 const size=clampTrail(d.h/36,.85,1.8);
 const n=A.n/2;
 const c=id==='rainbow'?RB[Math.floor(n/2)%RB.length]:id==='bubbles'?'#b3efff':id==='stars'?(Math.floor(n)%2?'#fff4a3':'#ffd740'):(Math.floor(n)%2?'#fff8c4':'#ffd54f');
 const spread=id==='rainbow'?1.2:5;
 A.list.push({id,x:d.x+d.w/2-f*pw*.40+(id==='rainbow'?0:rnd(-1.5,1.5)),y:d.y+d.h-ph*.43+(id==='rainbow'?Math.sin(G.el*9)*1.5:rnd(-spread,spread))*size,
  vx:-f*(id==='rainbow'?.65:.85),vy:id==='rainbow'?0:id==='bubbles'?-.48:rnd(-.22,.12),
  l:44,L:44,c,r:(id==='rainbow'?5.2:id==='bubbles'?rnd(3.5,5.8):id==='stars'?rnd(5,7):rnd(4.5,6.5))*size,rot:rnd(-.3,.3)});
 if(A.list.length>48)A.list.shift();
}
function clampTrail(v,a,b){return Math.max(a,Math.min(b,v))}
function trailDraw(){
 const A=st.cosmetic;if(!A||A.game!==G||A.id!==on.r||on.r==='none'||!A.list.length)return;
 ctx.save();
 try{
  ctx.globalCompositeOperation='source-over';ctx.lineJoin='round';ctx.lineCap='round';
  if(on.r==='rainbow'&&A.list.length>1){
   const L=A.list;
   for(let k=-1;k<6;k++)for(let i=1;i<L.length;i++){
    const a=L[i-1],b=L[i];if(Math.hypot(b.x-a.x,b.y-a.y)>65)continue;
    const alpha=Math.min(1,b.l/b.L*1.6),width=Math.max(1.5,b.r*.43);
    ctx.globalAlpha=alpha*(k<0?.8:.95);
    if(k<0){ctx.strokeStyle='rgba(35,20,45,.55)';ctx.lineWidth=width*6+2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
    else{const off=(k-2.5)*width;ctx.strokeStyle=RB[k];ctx.lineWidth=width+.35;
     ctx.beginPath();ctx.moveTo(a.x,a.y+off);ctx.lineTo(b.x,b.y+off);ctx.stroke()}
   }
  }
  for(const p of A.list){
   if(p.id==='rainbow'&&(Math.round(p.x)%3!==0))continue;
   const age=1-p.l/p.L,alpha=Math.min(1,p.l/p.L*1.8);
   const r=p.r*(p.id==='bubbles'?(.75+age*.45):(1-age*.35));
   ctx.globalAlpha=Math.max(0,alpha);
   ctx.fillStyle=p.c;ctx.strokeStyle='rgba(45,25,55,.78)';ctx.lineWidth=1.25;
   ctx.beginPath();
   if(p.id==='bubbles'){
    ctx.arc(p.x,p.y,r,0,TAU);ctx.fillStyle='rgba(120,210,255,.38)';ctx.fill();
    ctx.strokeStyle='rgba(20,65,100,.8)';ctx.lineWidth=2.6;ctx.stroke();
    ctx.strokeStyle='#d9f8ff';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x-r*.32,p.y-r*.34,Math.max(1,r*.25),0,TAU);ctx.fill();
   }else if(p.id==='sparkle'){
    for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2+p.rot,rr=k%2?r*.30:r*1.2;ctx.lineTo(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr)}
    ctx.closePath();ctx.stroke();ctx.fill();
   }else{
    const rr=p.id==='rainbow'?r*.65:r;
    for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2+p.rot,q=k%2?rr*.45:rr;ctx.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q)}
    ctx.closePath();ctx.stroke();ctx.fill();
   }
  }
 }finally{ctx.restore()}
}
function fxWorld(){ // inside world transform
 petDraw();
 for(const r of st.rings){ctx.globalAlpha=Math.max(0,r.l)*.8;ctx.strokeStyle=r.c;ctx.lineWidth=r.w||3;if(r.r<=0)continue;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke()}ctx.globalAlpha=1;
 for(const s of st.sparks){if(s.hud)continue;ctx.globalAlpha=Math.min(1,s.l/s.L*1.5);ctx.fillStyle=s.c;if(s.star)drawStar(s.x,s.y,s.r*1.6);else{ctx.beginPath();ctx.arc(s.x,s.y,Math.max(1,s.r*.62),0,TAU);ctx.fill()}}ctx.globalAlpha=1;
 // dizzy stars over the player after a bump
 const d=G.d;if(G.hit>20&&!G.dying&&!G.roll){ctx.fillStyle='#ffea00';for(let i=0;i<3;i++){const a=G.el*5+i*TAU/3;drawStar(d.x+d.w/2+Math.cos(a)*14,d.y-8+Math.sin(a)*4,4)}}}
function glowAt(x,y,r,col,a){ctx.globalAlpha=a;ctx.drawImage(glowTint(col),x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function pickupGlow(){ // glowing, pulsing pickups
 const pu=.75+.25*Math.sin(G.el*5);
 for(const q of G.pel)glowAt(q.x,q.y+Math.sin(G.el*6)*2,22*pu,'#fff176',.75);
 for(const g of G.gemsW)glowAt(g.x,g.y+Math.sin(G.el*5)*3,24*pu,'#80deea',.8);
 for(const t of (G.bitems||[]))glowAt(t.x+t.w/2,t.y+t.h/2,28*pu,'#ffd54f',.85);
 if(!calm&&(G.el*60|0)%6==0){const all=[...G.pel,...G.gemsW];const o=all[(Math.random()*all.length)|0];if(o&&st.sparks.length<MAXP)st.sparks.push({x:o.x+rnd(-10,10),y:o.y+rnd(-10,10),vx:0,vy:-.3,l:24,L:24,c:'#fff',r:2,star:true})}}
function bossAura(b){if(!b||b.gone||b.mode==='under')return;const i=b.T.i||0,col='hsl('+((i*37)%360)+',100%,60%)',pu=.8+.2*Math.sin(G.el*3.5),r=Math.max(b.w,b.h)*1.15*pu;
 ctx.globalCompositeOperation='lighter';glowAt(b.x+b.w/2,b.y+b.h*.55,r,col,.8);ctx.globalCompositeOperation='source-over'}
function bossBar(b,ty){const bw=VW*.6,bx=VW*.2,seg=(bw-8)/b.max,low=b.hp<=Math.ceil(b.max*.3),H=20;
 st.ghost+=(b.hp-st.ghost)*.06;if(st.ghost<b.hp)st.ghost=b.hp;
 rrect(bx-6,ty-3,bw+12,H+6,8,'#000000cc');rrect(bx-4,ty-1,bw+8,H+2,6,low&&!calm?(Math.sin(G.el*6)>0?'#ff5252':'#b71c1c'):'#ffd54f');rrect(bx-2,ty+1,bw+4,H-2,5,'#2a0a0a');
 for(let i=0;i<b.max;i++){const x=bx+2+i*seg+1,w=seg-2;let c=i<b.hp?'#ff1744':i<st.ghost?'#ffab40':'#4a1010';ctx.fillStyle=c;ctx.fillRect(x,ty+3,w,H-6);if(i<b.hp){ctx.fillStyle='#ff8a80';ctx.fillRect(x,ty+3,w,3)}}
 // boss heart icon
 ctx.fillStyle='#000';drawHeart(bx-14,ty+H/2,10);ctx.fillStyle='#ff1744';drawHeart(bx-14,ty+H/2,8)}
function drawHeart(x,y,r){ctx.beginPath();ctx.moveTo(x,y+r*.8);ctx.bezierCurveTo(x-r*1.4,y-r*.2,x-r*.6,y-r*1.2,x,y-r*.4);ctx.bezierCurveTo(x+r*.6,y-r*1.2,x+r*1.4,y-r*.2,x,y+r*.8);ctx.fill()}
function rrect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()}
const ACC=['#ffd54f','#4dd0e1','#ff8a65','#b388ff','#69f0ae','#ff80ab','#ffab40','#80d8ff','#eeff41','#ea80fc'];
const accent=()=>ACC[((G.cur||1)-1)%ACC.length];
function hudBack(){const a=accent();rrect(4,4,VW-8,56,10,'rgba(10,12,40,.55)');ctx.fillStyle=a;ctx.fillRect(14,58,VW-28,3);document.documentElement.style.setProperty('--acc',a)}
function hudFront(){ // score sparkles + level badge
 for(const s of st.sparks){if(!s.hud)continue;ctx.globalAlpha=Math.min(1,s.l/s.L*1.5);ctx.fillStyle=s.c;drawStar(s.x,s.y,s.r*1.6)}ctx.globalAlpha=1;
 if(st.hudPulse>0){ctx.globalAlpha=st.hudPulse;ctx.strokeStyle=accent();ctx.lineWidth=2;ctx.strokeRect(Math.round(VW*0.24)-4,22,86,22);ctx.globalAlpha=1}
 // pop banners: LEVEL UP / BOSS BEATEN
 const c=st.cheer;if(c){const k=c.t/c.T,s=k<.15?k/.15*1.15:k<.25?1.15-(k-.15)*1.5:1,al=k>.8?(1-k)/.2:1,y=VH*.5;ctx.save();ctx.globalAlpha=al;ctx.translate(VW/2,y);ctx.scale(s,s);
  ctx.font='bold 30px "Courier New",monospace';const w=Math.min(VW*.8,ctx.measureText(c.txt).width+60);rrect(-w/2,-24,w,48,22,'#000000aa');rrect(-w/2+3,-21,w-6,42,19,c.col);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-w/2+14,-18,w-28,6);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3a1a00';let fs=30;while(ctx.measureText(c.txt).width>w-40&&fs>12){fs-=2;ctx.font='bold '+fs+'px "Courier New",monospace'}ctx.fillText(c.txt,1,3);ctx.fillStyle='#fff';ctx.fillText(c.txt,0,1);
  ctx.fillStyle='#fff59d';for(let i=0;i<2;i++){const a=G.el*3+i*Math.PI;drawStar((i?1:-1)*(w/2+4),Math.sin(a)*4,9)}ctx.restore()}}
function cheer(txt,col){st.cheer={txt,col:col||accent(),t:0,T:110};st.grin=90;play('cheer');buzz([20,40,20]);
 if(typeof confetti==='function'&&G.d)confetti(G.d.x+G.d.w/2,G.d.y-30,calm?12:30)}

// ---------- per fixed step (60/s, same as physics) ----------
function step(){if(typeof G==='undefined'||!G.d)return;const d=G.d;trailStep(d);
 if(G.running!==st.running){st.running=G.running;if(st.running){st.lastScore=G.score;st.lastCur=G.cur;st.bossRef=null;wake()}else unwake()}
 if(!G.running){tickFx();return}
 // landing squash + dust; steps
 const onG=!!d.on;if(onG&&!st.wasOn&&st.lastVy>3.5){st.sqv=Math.min(1,st.lastVy/12);st.sq=st.sqv;dust(d.x+d.w/2,d.y+d.h,4,1.6);play('land',.08);if(st.lastVy>11){G.shake=Math.max(G.shake||0,6);play('stomp',.15)}}
 st.wasOn=onG;st.lastVy=d.vy;st.sq*=.82;if(st.sq<.01)st.sq=0;
 if(onG&&d.vx&&!G.roll){st.stepT++;if(st.stepT%(G.fat?18:14)==0)dust(d.x+d.w/2-d.f*d.w*.35,d.y+d.h,1,.6)}
 // super jump = roar
 if(!onG&&d.vy<-14&&!st.roared){st.roared=1;play('roar',.6)}if(onG)st.roared=0;
 // blink / grin timers
 if((st.blinkT-=1/60)<=0){st.blink=8;st.blinkT=rnd(2,4.5)}if(st.blink>0)st.blink--;if(st.grin>0)st.grin--;
 // score sparkles + chime
 if(G.score>st.lastScore){const dlt=G.score-st.lastScore;st.hudPulse=1;const n=calm?2:Math.min(8,2+Math.floor(dlt/50));for(let i=0;i<n;i++){if(st.sparks.length>=MAXP)st.sparks.shift();st.sparks.push({hud:1,x:20+rnd(0,70),y:34+rnd(-6,6),vx:rnd(-1,1),vy:rnd(-1.6,-.4),l:30,L:30,c:pickA(['#fff59d','#ffd54f','#ffffff']),r:2.2,star:1})}
  if(dlt>=20)play('chime',.3);if(dlt>=20&&!calm)spark(d.x+d.w/2,d.y-6,'#fff59d',Math.min(6,1+dlt/40|0),2.2,26)}
 st.lastScore=G.score;st.hudPulse=Math.max(0,st.hudPulse-.04);
 // level up
 if(G.cur>st.lastCur&&!G.inBonus){cheer('LEVEL '+G.cur+'!');}if(!G.inBonus)st.lastCur=G.cur;
 // boss arrival roar + beaten cheer
 const b=G.boss;if(b&&b!==st.bossRef){st.bossRef=b;st.bossGone=false;st.ghost=b.hp;const cx=b.x+b.w/2,cy=b.y+b.h/2;for(let i=0;i<3;i++)st.rings.push({x:cx,y:cy,r:10+i*-26,R:260,l:1,c:'#ffffff',w:4,sp:5});G.shake=Math.max(G.shake||0,14);play('bigroar');buzz(60);st.roarTxt=80}
 if(b&&b.gone&&!st.bossGone){st.bossGone=true;fanPend=true;cheer('BOSS BEATEN!','#ffd54f');starBurst(b.x+b.w/2,b.y+b.h/2,'#ffd54f')}
 if(st.roarTxt>0&&!(G.bossHint&&G.boss&&!G.boss.gone))st.roarTxt--;
 // leaves
 const want=calm||G.inBonus?0:10;if(st.leaves.length<want&&Math.random()<.04)st.leaves.push({x:rnd(0,VW),y:-8,vx:rnd(-.6,-.1),vy:rnd(.35,.7),a:rnd(0,TAU),va:rnd(-.05,.05),ph:rnd(0,TAU),k:Math.random()<.5});
 st.leaves=st.leaves.filter(l=>{l.x+=l.vx+Math.sin(G.el*1.5+l.ph)*.5;l.y+=l.vy;l.a+=l.va;return l.y<VH*.75&&l.x>-10});if(calm)st.leaves.length=0;
 if(st.cheer&&++st.cheer.t>=st.cheer.T)st.cheer=null;
 tickFx()}
function tickFx(){st.sparks=st.sparks.filter(s=>{s.x+=s.vx;s.y+=s.vy;if(!s.hud)s.vy+=.08;s.vx*=.97;return --s.l>0});st.rings=st.rings.filter(r=>{r.r+=r.sp||((r.R-r.r)*.12+1);r.l-=r.sp?.016:.05;return r.l>0&&r.r<r.R+40})}
function shakeOff(){const s=G.shake||0;if(!s||calm)return [0,0];const a=Math.min(3,s*.18);return [Math.sin(G.el*53)*a,Math.cos(G.el*41)*a*.7]}
function flashA(f){return Math.min(calm?.08:.3,f)}
function roarText(){if(G.bossHint&&G.boss&&!G.boss.gone)return;if(st.roarTxt>0&&G.boss&&!G.boss.gone){const k=st.roarTxt/80;ctx.globalAlpha=Math.min(1,k*2);let ry=G.boss.y-70-(1-k)*20;try{w2HudGeom();const sh=shakeOff()[1],barBot=OY+sh+S*(W2HUD.shift+W2HUD.k*132),minTop=barBot+4;let top=OY+sh+S*(ry-WY);if(top<minTop)ry+=(minTop-top)/S;const lim=H-4,bot=OY+sh+S*(ry+24-WY);if(bot>lim)ry-=(bot-lim)/S}catch(_){}pxText('ROAR!',G.boss.x+G.boss.w/2,ry,22,'#ffea00','center');ctx.globalAlpha=1}}

// ---------- end-of-run stars ----------
function award(g){const n=starsFor(g.score,Math.max(0,(g.bossN||0)-(g.boss&&!g.boss.gone?1:0)));stars+=n;saveDress();const el=document.getElementById('dstars');if(el){el.textContent='+'+n+' ⭐ for Dress up! (you have '+stars+')';el.classList.remove('hide')}return n}

// ---------- dress-up screen ----------
function icon(kind,it){if(SPR.dc8&&(kind==='h'||kind==='g'||kind==='k')){const painted=SPR.dc8.icon(kind,it);if(painted)return painted}const c=mk(54,54),x=c.getContext('2d');x.imageSmoothingEnabled=true;
 if(kind==='k'||kind==='r'||kind==='p'){if(it.id==='none'){x.strokeStyle='#fff8';x.lineWidth=4;x.beginPath();x.arc(27,27,16,0,TAU);x.moveTo(16,38);x.lineTo(38,16);x.stroke();return c.toDataURL()}
  if(kind==='p'){x.drawImage(petSpr(it.id,0),7,7,40,40)}else if(kind==='k'){x.save();x.scale(3,3);x.translate(0,-1);back(x,true,it.id,0);x.restore()}else{const cols=it.id==='rainbow'?RB:it.id==='bubbles'?['#b3e5fc','#e1f5fe']:it.id==='stars'?['#fff','#ffee58']:['#fff59d','#ffd54f'];for(let j=0;j<9;j++){x.fillStyle=cols[j%cols.length];const r=it.id==='bubbles'?4+j%3:3;x.fillRect(8+j*4,40-j*3-(j%2)*4,r,r)}}
  return c.toDataURL()}
 if(kind==='c'){if(it.rb){RB.forEach((cc,j)=>{x.fillStyle=cc;x.beginPath();x.moveTo(27,27);x.arc(27,27,21,j/6*TAU,(j+1)/6*TAU);x.fill()});return c.toDataURL()}const p=it.G?it:DINO_PAL[typeof pick!=='undefined'?pick:0];x.fillStyle=OUT;x.beginPath();x.arc(27,27,22,0,TAU);x.fill();x.fillStyle=p.G;x.beginPath();x.arc(27,27,19,0,TAU);x.fill();x.fillStyle=p.B;x.beginPath();x.arc(30,32,10,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.fillRect(16,16,8,4)}
 else{x.save();x.translate(kind==='h'?27:25,kind==='h'?44:24);x.scale(kind==='h'?4:5,kind==='h'?4:5);x.translate(-11,-2);if(kind==='h')hat(x,true,it.id,0);else{if(it.id==='none'){}else face(x,0,{g:it.id,h:'none'})}x.restore();if(it.id==='none'){x.strokeStyle='#fff8';x.lineWidth=4;x.beginPath();x.arc(27,27,16,0,TAU);x.moveTo(16,38);x.lineTo(38,16);x.stroke()}}
 return c.toDataURL()}
function w2PreviewArt(i){try{if(SPR.dc8){const a=SPR.dc8.player(i,'walk_0');if(a)return a}const w=w2WornSkin();const art=w&&SPR.w2Skin?SPR.w2Skin(w.id):null;if(art)return art;if(SPR.pbStarter){const c=SPR.pbStarter(i);if(c)return c}}catch(e){}return null}
let w2PreviewRunning=false;
function preview(){const c=document.getElementById('dprev');if(!c)return;
 const x=c.getContext('2d'),i=typeof pick!=='undefined'?pick:0;
 // Use a high-resolution backing store while keeping the CSS layout independent.
 if(c.width!==600||c.height!==600){c.width=600;c.height=600}
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);
 const t=performance.now()/1000,art=w2PreviewArt(i),foot=c.height*.82;
 x.fillStyle='rgba(20,12,6,.30)';x.beginPath();x.ellipse(c.width*.48,foot+4,c.width*.32,15,0,0,TAU);x.fill();
 if(art){
  const pwMax=c.width*(on.p!=='none'?.76:.84),phMax=c.height*.59;
  const k=Math.min(pwMax/art.width,phMax/art.height),pw=art.width*k,ph=art.height*k;
  const bob=calm?0:-Math.abs(Math.sin(t*2.4))*3;
  const cx=c.width*(on.p!=='none'?.45:.5);
  if(on.r!=='none'){
   for(let j=0;j<7;j++){const u=(t*.45+j/7)%1,tx=cx-pw*.43-u*c.width*.08+Math.sin(j*2.4)*12,ty=foot-ph*.45-Math.sin(j*1.7)*ph*.23-u*25;
    x.save();x.globalAlpha=(1-u)*.85;
    const cols=on.r==='rainbow'?RB:on.r==='bubbles'?['#b9ecf5']:on.r==='stars'?['#ffe58a']:['#fff3bd','#ffd978'];
    x.fillStyle=cols[j%cols.length];x.strokeStyle=cols[j%cols.length];x.lineWidth=3;
    if(on.r==='bubbles'){x.beginPath();x.arc(tx,ty,5+j%3*2,0,TAU);x.stroke()}
    else{x.beginPath();for(let z=0;z<8;z++){const a=z*Math.PI/4,r=z%2?3:9;x.lineTo(tx+Math.cos(a)*r,ty+Math.sin(a)*r)}x.closePath();x.fill()}
    x.restore()}
  }
  SPR.dc8.draw(x,art,cx-pw/2,foot-ph+bob,pw,ph);
 }else{const s=dinoSpr(i,0);x.drawImage(s,150,foot-300,300,300)}
 if(on.p!=='none'){const pet=petSpr(on.p,(t*4|0)%2);x.imageSmoothingEnabled=true;x.drawImage(pet,c.width*.80,foot-105,105,105)}
 if(st.dgrin>0)st.dgrin--;
 if(!document.getElementById('dress').classList.contains('hide'))requestAnimationFrame(preview);else w2PreviewRunning=false}
// ---------- WO-DC-W2-QA-VIS (2): Dress-Up "Skins" tab (data-t="s"): 20 earned painted skins + Default starter ----------
const W2_SKIN_HINT={'skin.moss':'🥚 6','skin.mudsplash':'🥚 12','skin.sandstone':'🥚 20','skin.snowy':'🥚 30','skin.beach':'🥚 42',
 'skin.magma':'🥚 56','skin.glacial':'🥚 72','skin.amber':'🥚 88','skin.canopy':'🥚 104','skin.tidepool':'🥚 120',
 'skin.raptor':'🥚 138','skin.boneplate':'🥚 156','skin.silly':'🥚 174','skin.night':'🥚 192',
 'skin.meteor':'🥚 210','skin.lavaking':'🥚 228','skin.hardhide':'🥚 246','skin.champion':'🥚 264','skin.fossilking':'🥚 282','skin.comet':'🥚 300'};
function w2EarnedSkins(){try{if(typeof SKINS!=='undefined'&&Array.isArray(SKINS))return SKINS.filter(q=>q&&q.tier!=='Starter')}catch(e){}return []}
function w2SkinOwnedList(){try{const a=JSON.parse(LS.dinoColossus_SkinsOwned||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function w2SkinOpen(q){try{if(q&&q.tier==='Starter')return true;if(typeof skinUnlocked==='function')return !!skinUnlocked(q)}catch(e){}return false}
function w2WornSkin(){try{if(typeof skinWorn==='function')return skinWorn()||null;const id=LS.dinoColossus_SkinWorn;const q=w2EarnedSkins().find(z=>z.id===id);return q&&w2SkinOpen(q)?q:null}catch(e){return null}}
function w2WearSkin(id){ // id null/'' -> default starter
 try{if(typeof wearSkin==='function'){wearSkin(id||null);return}}catch(e){}
 try{if(id)LS.dinoColossus_SkinWorn=id;else delete LS.dinoColossus_SkinWorn}catch(e){}}
const w2SkinThumbC={};
function w2SkinThumb(q){try{const key=q.id+'|'+(typeof pick!=='undefined'?pick:0);if(w2SkinThumbC[key])return w2SkinThumbC[key];
 const art=q.tier==='Starter'?SPR.dc8.render(SPR.dc8.base(q.n-1,'walk_0'),'starter'):(SPR.w2Skin?SPR.w2Skin(q.id):null);if(!art)return null;
 const c=mk(144,108),x=c.getContext('2d');x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high'}catch(e){}
 const k=Math.min(138/art.width,102/art.height),dw=art.width*k,dh=art.height*k;x.drawImage(art,(144-dw)/2,(108-dh)/2,dw,dh);return w2SkinThumbC[key]=c.toDataURL()}catch(e){return null}}
function w2StarterThumb(){try{const i=typeof pick!=='undefined'?pick:0,art=SPR.pbStarter?SPR.pbStarter(i):null;if(!art)return null;if(w2SkinThumbC.starter!=null&&w2SkinThumbC.starterI===i)return w2SkinThumbC.starter;
 const c=mk(54,54),x=c.getContext('2d');x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high'}catch(e){}
 const k=Math.min(50/art.width,50/art.height),dw=art.width*k,dh=art.height*k;x.drawImage(art,(54-dw)/2,(54-dh)/2,dw,dh);w2SkinThumbC.starterI=i;return w2SkinThumbC.starter=c.toDataURL()}catch(e){return null}}
const w2Esc=(v)=>String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const W2_BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
let w2ThumbTries=0;
function w2RenderSkins(){const worn=w2WornSkin(),list=w2EarnedSkins();
 const starters=SKINS.filter(q=>q.tier==='Starter');
 let h='';
 for(const q of starters.concat(list)){
  const starter=q.tier==='Starter',op=starter||w2SkinOpen(q);
  const sel=starter?(!worn&&(typeof pick!=='undefined'?pick:0)===q.n-1):!!worn&&worn.id===q.id;
  const th=w2SkinThumb(q),nm=w2Esc(q.name||q.id),id=starter?q.id:q.id;
  h+='<button type="button" data-id="'+w2Esc(id)+'" class="'+(sel?'sel ':'')+(op?'':'lock')+'" aria-pressed="'+(sel?'true':'false')+'" aria-label="'+nm+(op?'':', locked')+'" title="'+nm+'"><img src="'+(th||W2_BLANK)+'" alt="" draggable="false"'+(op?'':' style="filter:saturate(.25) brightness(.65)"')+'><span>'+(sel?'✔ ':'')+nm+'</span>'+(op?'':'<small>🔒 '+w2Esc(W2_SKIN_HINT[q.id]||('🥚 '+(q.eggs||0)))+'</small>')+'</button>';
 }
 document.getElementById('dgrid').innerHTML=h;
 if(w2ThumbTries<25&&list.some(q=>!w2SkinThumb(q))){w2ThumbTries++;setTimeout(()=>{try{if(dtab==='s'&&!document.getElementById('dress').classList.contains('hide'))w2RenderSkins()}catch(e){}},400)}
}
function w2SkinTap(e){const b=e.target.closest('button[data-id]');if(!b)return;const m=document.getElementById('dmsg'),id=b.dataset.id;
 const starter=SKINS.find(q=>q.tier==='Starter'&&q.id===id);
 if(id==='__starter'||starter){
  w2WearSkin(null);
  if(starter){pick=starter.n-1;try{LS.dinoColossus_Dino=pick}catch(_){}}
  on.c='orig';saveDress();m.textContent=(starter?starter.name:'Default starter dino')+' on!';
  if(typeof renderPick==='function')renderPick();
 }else{const q=w2EarnedSkins().find(z=>z.id===id);if(!q)return;
  if(!w2SkinOpen(q)){const tot=(typeof DC_EGGS!=='undefined')?DC_EGGS.total():0;m.textContent='🔒 '+q.name+': Collect 🥚 '+(q.eggs||0)+' Dino Eggs ('+tot+'/'+(q.eggs||0)+')!';b.animate&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:250})}
  else{
   // Tapping an equipped item keeps it equipped; choose a starter to remove it.
   const worn=w2WornSkin();if(!worn||worn.id!==q.id)w2WearSkin(q.id);
   const now=w2WornSkin();
   if(now&&now.id===q.id){on.c='orig';saveDress();m.textContent=q.name+' on!';st.dgrin=30;if(tapped)play('sparkle')}
   else m.textContent='Could not equip '+q.name+'. Please try again.';
  }}
 renderDress()}
let dtab='c';
function renderDress(){document.getElementById('dstarN').textContent=stars;const en=document.getElementById('deggN');if(en)en.textContent=(typeof DC_EGGS!=='undefined')?DC_EGGS.total():0;
 document.querySelectorAll('#dtabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===dtab));
 if(dtab==='s'){w2RenderSkins();return}
 const L=TABS[dtab]||COLORS,cur=on[dtab];
 document.getElementById('dgrid').innerHTML=L.map(it=>{const own=isOwned(it),sel=cur===it.id&&!(dtab==='c'&&w2WornSkin());return '<button type="button" data-id="'+it.id+'" class="'+(sel?'sel ':'')+(own?'':'lock')+'" aria-pressed="'+(sel?'true':'false')+'" aria-label="'+it.n+'"><img src="'+icon(dtab,it)+'" alt="" draggable="false"><span>'+(sel?'✔ ':'')+it.n+'</span>'+(own?'':'<small>🔒 ⭐'+it.cost+'</small>')+'</button>'}).join('')}
function dressTap(e){if(dtab==='s'){w2SkinTap(e);return}const b=e.target.closest('button[data-id]');if(!b)return;const L=TABS[dtab],it=L.find(q=>q.id===b.dataset.id);if(!it)return;const m=document.getElementById('dmsg');
 if(!isOwned(it)){if(stars>=it.cost){stars-=it.cost;owned.add(it.id);on[dtab]=it.id;saveDress();m.textContent='🎉 You got '+it.n+'!';st.dgrin=60;if(tapped)play('cheer')}else{m.textContent='Need ⭐'+(it.cost-stars)+' more. Play to earn stars!';b.animate&&b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:250})}}
 else{on[dtab]=it.id;saveDress();m.textContent=it.n+' on!';st.dgrin=30;if(tapped)play('sparkle')}
 if(dtab==='c'&&on.c===it.id){w2WearSkin(null)}
 renderDress()}
function openDress(){document.getElementById('dress').classList.remove('hide');document.getElementById('dmsg').textContent='Tap an item to wear it. Earn stars in levels to unlock more.';renderDress();if(!w2PreviewRunning){w2PreviewRunning=true;requestAnimationFrame(preview)}}
function setCalm(v){calm=!!v;try{LS.dinoColossus_Calm=calm?'1':'0'}catch(e){}const b=document.getElementById('calmb');if(b){b.textContent=calm?'🌙 Calm: ON':'✨ Calm: OFF';b.setAttribute('aria-pressed',calm)}if(calm){st.leaves.length=0}}
function initUI(){const $=id=>document.getElementById(id);if(!$('dress'))return;
 $('dressb').onclick=openDress;$('dressx').onclick=()=>{$('dress').classList.add('hide');if(typeof renderPick==='function')renderPick()};
 $('dtabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b){dtab=b.dataset.t;renderDress()}});$('dgrid').addEventListener('click',dressTap);
 $('calmb').onclick=()=>setCalm(!calm);setCalm(calm);
 // v15 Options: two big sliders, saved in new keys only (dinoColossus_VolMusic / dinoColossus_VolSfx)
 const vm=$('volm'),vs=$('vols');const sync=()=>{vm.value=Math.round(volM*100);vs.value=Math.round(volS*100);$('volmP').textContent=vm.value+'%';$('volsP').textContent=vs.value+'%'};
 if(vm){$('optb').onclick=()=>{sync();$('opts').classList.remove('hide')};$('optx').onclick=()=>$('opts').classList.add('hide');
  vm.oninput=()=>{setVol(vm.value/100,null);sync()};vs.oninput=()=>{setVol(null,vs.value/100);sync()};vs.onchange=()=>{if(tapped)play('boing')};sync()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initUI);else setTimeout(initUI,0);

return {trailDraw,step,bgFar,fgNear,leavesDraw,fxWorld,pickupGlow,bossAura,bossBar,hudBack,hudFront,roarText,shakeOff,flashA,dinoSpr,dinoDecor,pal,sqs,wobble,starBurst,dust,play,buzz,award,cheer,setCalm,
 get calm(){return calm},get stars(){return stars},set stars(v){stars=v;saveDress()},get on(){return on},owned:()=>[...owned],SOUNDS,COLORS,HATS,GLASSES,BACKS,TRAILS,PETS,TABS,sfxOut:()=>{const o=out();return o?sfxG:null},vol:()=>({music:volM,sfx:volS,musicBus:musicG?musicG.gain.value:null,sfxBus:sfxG?sfxG.gain.value:null}),setVol,starsFor,st,BUF,SRC,get tapped(){return tapped},LOOP,get mKey(){return mSrc?mSrc.k:null},get oKey(){return oSrc?oSrc.k:null},get oLoop(){return oSrc?oSrc.loop:null},bpm,openDress,introMusic,get introDone(){return introDone}}})();

// Wave 2 local copies of v30 closure helpers (they are private to the VIS closure, not visible out here)
const W2_LW=1024,W2_TAU=Math.PI*2;
const w2ToHex=(c)=>{if(c[0]==='#')return c;const m=c.match(/\d+/g).map(Number);return '#'+m.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')};
let w2glow=null;const w2tintC={};
function w2GlowTint(col){if(w2tintC[col])return w2tintC[col];if(!w2glow){w2glow=document.createElement('canvas');w2glow.width=w2glow.height=128;const g0=w2glow.getContext('2d'),rg=g0.createRadialGradient(64,64,4,64,64,64);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.35,'rgba(255,255,255,.45)');rg.addColorStop(1,'rgba(255,255,255,0)');g0.fillStyle=rg;g0.fillRect(0,0,128,128)}
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.drawImage(w2glow,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);return w2tintC[col]=c}
let w2sunC=null,w2moonC=null;
function w2Sun(){if(w2sunC)return w2sunC;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.drawImage(w2GlowTint('#fff3b0'),0,0,96,96);x.fillStyle='#fff8d0';x.beginPath();x.arc(48,48,15,0,W2_TAU);x.fill();x.fillStyle='#ffe066';x.beginPath();x.arc(48,48,13,0,W2_TAU);x.fill();return w2sunC=c}
function w2Moon(){if(w2moonC)return w2moonC;const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d');x.globalAlpha=.6;x.drawImage(w2GlowTint('#c5d4ff'),0,0,80,80);x.globalAlpha=1;x.fillStyle='#fdf7d8';x.beginPath();x.arc(40,40,12,0,W2_TAU);x.fill();x.fillStyle='#e6deb4';x.beginPath();x.arc(35,37,3,0,W2_TAU);x.arc(44,45,2,0,W2_TAU);x.fill();return w2moonC=c}
function w2SunsetK(p){return p>.3&&p<.56?Math.sin((p-.3)/.26*Math.PI):p>.86&&p<.99?.6*Math.sin((p-.86)/.13*Math.PI):0}
const w2Calm=()=>{try{return !!VIS.calm}catch(e){return false}};
// ===================== Wave 2 (WO-DC-WAVE2-A): 6-biome parallax, skins, carved-stone HUD, banners, DPR =====================
// Inline static descriptors copied from assets-v2/env/parallax_biomes_v2.json (no runtime manifest fetch -> 0 HTTP 404 in dist/).
const W2_PLANES={sky:{sx:.05,vy:.05},far:{sx:.15,vy:.15},mid:{sx:.35,vy:.35},ground:{sx:1,vy:1},fg:{sx:1.25,vy:1.25,alpha:.35}};
const W2_BIOMES={
 jungle:{sky:{day:['#17658F','#278F78'],night:['#0F1A36','#20364D']}},
 swamp:{sky:{day:['#245C60','#527D62'],night:['#101B1B','#223631']}},
 desert:{sky:{day:['#C59762','#F5D1A7'],night:['#1C1514','#3A2B26']}},
 ice_age:{sky:{day:['#8AB1D1','#DDF0FF'],night:['#0F1E33','#24425E']}},
 beach:{sky:{day:['#5BA0D1','#CDEEFF'],night:['#0D1C30','#1F3C54']}},
 volcanic:{sky:{day:['#8E554C','#D9A69E'],night:['#1E1112','#462624']}}};
// legacy v30 names / old names / indices / canonical ids -> canonical Wave-2 id
const W2_BIOME_ALIAS={'jungle':'jungle','swamp':'swamp','desert':'desert','desert badlands':'desert','desert_badlands':'desert','ice age':'ice_age','ice_age':'ice_age','snowy':'ice_age','beach':'beach','volcanic':'volcanic','city outskirts':'jungle'};
const W2_INDEX=['jungle','swamp','desert','ice_age','beach','volcanic'];
function w2BiomeId(B){if(B==null)return 'jungle';if(typeof B==='number')return W2_INDEX[B]||'jungle';
 const k=String(B.id||B.key||B.n||B).toLowerCase().trim();if(W2_BIOMES[k])return k;if(W2_BIOME_ALIAS[k])return W2_BIOME_ALIAS[k];
 if(typeof BIOMES!=='undefined'){const i=BIOMES.indexOf(B);if(i>=0)return W2_INDEX[i]}return 'jungle'}
const W2A={img:{},ok:{},fail:{},prev:null,prevId:null,fade:1,lastId:null};
function w2Img(key,file){if(W2A.img[key])return W2A.img[key];try{const im=new Image();im.decoding='async';im.onload=()=>{W2A.ok[key]=true};im.onerror=()=>{W2A.fail[key]=true};im.src=file;W2A.img[key]=im}catch(e){W2A.fail[key]=true}return W2A.img[key]}
function w2BiomeImgs(id){return {far:w2Img(id+'_far','assets-v2/env/biome_'+id+'_far.webp'),mid:w2Img(id+'_mid','assets-v2/env/biome_'+id+'_mid.webp'),ground:w2Img(id+'_ground','assets-v2/env/biome_'+id+'_ground.webp')}}
function w2Fg(){return w2Img('fg','assets-v2/env/fg_silhouettes_v2.webp')}
const w2Ready=(im)=>!!im&&im.complete&&im.naturalWidth>0;
// preload all 6 biomes + fg
W2_INDEX.forEach(w2BiomeImgs);w2Fg();

// ---------- high-DPI main canvas (backing store = CSS px * DPR, capped 2) ----------
const W2_DPR_CAP=2;let w2dpr=1;
function w2HiDPI(){try{const c=cv;if(!c||typeof W==='undefined')return;const d=Math.min(W2_DPR_CAP,window.devicePixelRatio||1);
 const vw=(window.DCVIEW&&DCVIEW.W)||innerWidth,vh=(window.DCVIEW&&DCVIEW.H)||innerHeight;
 if(W!==vw||H!==vh)return; // mid-resize: leave as is
 const tw=Math.round(vw*d),th=Math.round(vh*d);
 if(c.width!==tw||c.height!==th){c.width=tw;c.height=th}w2dpr=d}catch(e){}}
const w2Smooth=()=>{ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high'}catch(e){}};

// ---------- vertical parallax driver: boss zoom (WY) + player jump elevation ----------
function w2Lift(){try{const portraitNow=typeof portrait!=='undefined'&&portrait;const base=portraitNow?0:GY-LVH*(1-GBAND);
 const cam=(WY||0)-base;const d=G.d;const jump=d?Math.max(0,GY-(d.y+d.h)):0;return {cam,jump}}catch(e){return {cam:0,jump:0}}}
function w2Hex(h){const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]}
function w2Mix(a,b,t){const A=w2Hex(a),B=w2Hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
const w2SkyC={};
function w2Sky(id,p){const q=Math.round(p*64),key=id+':'+q;if(w2SkyC[key])return w2SkyC[key];
 const S0=W2_BIOMES[id].sky,n=Math.min(1,Math.max(0,darkness(q/64))/.42),day=q/64<.36||q/64>.95;
 let top,hor;if(day){top=S0.day[0];hor=S0.day[1]}else{const s=skyAt(q/64);top=w2ToHex(s[0]);hor=w2ToHex(s[1])}
 top=w2Mix(top,'#070b26',n*.55);hor=w2Mix(hor,'#1a237e',n*.45);
 const c=document.createElement('canvas');c.width=1;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,top);g.addColorStop(1,hor);x.fillStyle=g;x.fillRect(0,0,1,128);
 const ks=Object.keys(w2SkyC);if(ks.length>80)for(const k of ks)delete w2SkyC[k];return w2SkyC[key]=c}
// seamless horizontal tile of a plate; plate is scaled so 1024 px covers a fixed share of the view height
function w2Tile(im,speed,y,dw,dh,alpha){if(!w2Ready(im))return false;const off=((G.camX*speed)%dw+dw)%dw;ctx.globalAlpha=alpha==null?1:alpha;
 for(let x=-off;x<VW+1;x+=dw)ctx.drawImage(im,x,y,dw+.5,dh);ctx.globalAlpha=1;return true}
function w2DrawBiome(id,p,dk,alpha){const I=w2BiomeImgs(id),L=w2Lift(),gy=GY-WY;
 // scale: plates are authored 1024 wide; draw them so one tile spans ~1.35 view heights (keeps props large and readable)
 const dw=Math.max(W2_LW,VH*1.35),k=dw/1024;
 w2Smooth();
 ctx.save();if(alpha<1)ctx.globalAlpha=alpha;
 // P0 sky (vertical shift 0.05 of camera vertical motion)
 w2Smooth();ctx.drawImage(w2Sky(id,p),0,-8+L.cam*W2_PLANES.sky.vy,VW,VH+16);
 ctx.globalAlpha=alpha<1?alpha:1;
 // stars / sun / moon (kept from v30 sky, slow parallax 0.05)
 const n=Math.min(1,dk/.42);if(n>.15){ctx.fillStyle='#fff';for(let i=0;i<60;i++){ctx.globalAlpha=(alpha<1?alpha:1)*(n-.15)*(.55+.45*Math.sin(G.el*1.3+i*1.7));const sx=((i*97.3-G.camX*.05)%VW+VW)%VW,sy=(i*53.7)%(VH*.55)+6+L.cam*.05;ctx.beginPath();ctx.arc(sx,sy,i%7===0?1.3:.8,0,W2_TAU);ctx.fill()}ctx.globalAlpha=alpha<1?alpha:1}
 const sunK=p<.5?p/.5:-1;if(sunK>=0){const sx=VW*(.1+.8*sunK)-G.camX*.05%VW*.1,sy=VH*(.42-.32*Math.sin(sunK*Math.PI))+L.cam*.05;ctx.globalAlpha=(alpha<1?alpha:1)*(1-n);ctx.drawImage(w2Sun(),sx-48,sy-48);ctx.globalAlpha=alpha<1?alpha:1}
 const mk2=p>=.5&&p<.98?(p-.5)/.48:-1;if(mk2>=0){const mx=VW*(.12+.76*mk2),my=VH*(.38-.28*Math.sin(mk2*Math.PI))+L.cam*.05;ctx.globalAlpha=(alpha<1?alpha:1)*Math.min(1,n*1.5);ctx.drawImage(w2Moon(),mx-40,my-40);ctx.globalAlpha=alpha<1?alpha:1}
 const A0=alpha<1?alpha:1;
 // P1 far (bottom anchored just below ground line)
 const fh=320*k;w2Tile(I.far,W2_PLANES.far.sx,gy-fh+34*k+(L.cam+L.jump*.35)*W2_PLANES.far.vy,dw,fh,A0);
 // P2/P3 mid (baked mid-far + mid-near)
 const mh=320*k;w2Tile(I.mid,W2_PLANES.mid.sx,gy-mh+40*k+(L.cam+L.jump*.6)*W2_PLANES.mid.vy,dw,mh,A0);
 // P4 ground plate: crust top sits on the ground line; visible in pits and under the HUD-free play area edges
 const gh=192*k;ctx.save();v33ClipKeepGround(gy-16*k-2,VH+4,true);w2Tile(I.ground,W2_PLANES.ground.sx,gy-14*k+(L.cam+L.jump)*0*W2_PLANES.ground.vy,dw,gh,A0);ctx.restore();
 const sk=w2SunsetK(p);if(sk>0){ctx.fillStyle='rgba(255,120,60,'+(sk*.14*A0).toFixed(3)+')';ctx.fillRect(0,0,VW,VH)}
 ctx.restore()}
const w2bgFarV30=VIS.bgFar;
VIS.bgFar=function(B,p,dk){try{w2HiDPI();const id=w2BiomeId(B);
 if(!w2Ready(w2BiomeImgs(id).far)){return w2bgFarV30(B,p,dk)}
 if(W2A.lastId!==id){if(W2A.lastId){W2A.prevId=W2A.lastId;W2A.fade=0}W2A.lastId=id}
 w2DrawBiome(id,p,dk,1);
 if(W2A.prevId&&W2A.fade<1){W2A.fade=Math.min(1,W2A.fade+1/36);w2DrawBiome(W2A.prevId,p,dk,1-W2A.fade);if(W2A.fade>=1)W2A.prevId=null}
 w2Smooth()}catch(e){try{w2bgFarV30(B,p,dk)}catch(_){}}};
const w2fgV30=VIS.fgNear;
VIS.fgNear=function(B){try{if(G.inBonus)return;const fg=w2Fg();if(!w2Ready(fg))return w2fgV30(B);
 const id=w2BiomeId(B),L=w2Lift(),dw=Math.max(W2_LW,VH*1.35),dh=VH*1.0,k=dw/1024;
 // shared edge-framed silhouette plate stretched to the view height; calm mode = static (no extra motion), alpha <= .35
 const y=(VH-dh)+(L.cam+L.jump*.5)*0 + (w2Calm()?0:(L.cam+L.jump*.4)*(W2_PLANES.fg.vy-1));
 w2Smooth();w2Tile(fg,W2_PLANES.fg.sx,y,dw,dh,W2_PLANES.fg.alpha);ctx.imageSmoothingEnabled=false}catch(e){try{w2fgV30(B)}catch(_){}}};

// ---------- DPR: patch the main context transform so game.js identity reset maps CSS px -> device px ----------
(function(){try{const c=document.getElementById('c');if(!c)return;const g=c.getContext('2d');const st=g.setTransform.bind(g);
 g.setTransform=function(a,b,cc,d,e,f){if(arguments.length===6&&a===1&&b===0&&cc===0&&d===1&&e===0&&f===0){w2HiDPI();return st(w2dpr,0,0,w2dpr,0,0)}
  if(arguments.length===1&&typeof a==='object'){return st(a)}return st(a,b,cc,d,e,f)}}catch(e){}})();

// ---------- Wave 2 skins on the player (26 = 6 starters + 20 earned) ----------
// Active earned skin: G.skin / G.skinId (Wave-2 game.js) or saved 'dinoColossus_Skin' / 'dinoColossus_Skins' {active}. None -> starter look.
function w2ActiveSkin(){try{let s=(typeof G!=='undefined'&&(G.skinId||G.skin))||null;
 if(!s){s=LS.dinoColossus_Skin||null;if(s&&typeof s==='string'&&(s[0]==='{'||s[0]==='['))s=null;if(!s&&LS.dinoColossus_Skins){try{const o=JSON.parse(LS.dinoColossus_Skins);s=o&&typeof o==='object'&&(o.active||o.equipped)||null}catch(e){}}}
 if(s&&typeof s==='object')s=s.id||null;if(!s)return null;s=String(s);if(s.indexOf('skin.')!==0)s='skin.'+s;return SPR.w2Skin?SPR.w2Skin(s):null}catch(e){return null}}
const w2dinoSprV30=VIS.dinoSpr,w2skinCache={};
VIS.dinoSpr=function(i,fr){const base=w2dinoSprV30(i,fr);try{const sk=w2ActiveSkin();if(!sk)return base;
 const key=sk.width+'x'+sk.height+'|'+fr+'|'+base.width;if(w2skinCache[sk.srcKey||(sk.srcKey=Object.keys(SPR.w2.skinC).find(k=>SPR.w2.skinC[k]===sk)||'x')+'|'+key])return w2skinCache[(sk.srcKey)+'|'+key];
 // same canvas size as the v30 outlined sprite so the game.js draw rect (and fat/roll scaling) is unchanged
 const c=document.createElement('canvas');c.width=base.width;c.height=base.height;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 const s=Math.min(c.width/sk.width,c.height/sk.height),dw=sk.width*s,dh=sk.height*s;x.drawImage(sk,(c.width-dw)/2,c.height-dh,dw,dh);
 if(fr){const c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;const y=c2.getContext('2d');y.drawImage(c,0,0);y.clearRect(0,c.height-2,c.width,2);y.drawImage(c,0,c.height-2,c.width,2,0,c.height-3,c.width,2);return w2skinCache[sk.srcKey+'|'+key]=c2}
 return w2skinCache[sk.srcKey+'|'+key]=c}catch(e){return base}};

// ---------- Wave 2 multi-frame bosses: safety net if anything draws SPR.boss[i] directly without spr() ----------
(function(){try{const proto=CanvasRenderingContext2D.prototype,orig=proto.drawImage;
 const map=new WeakMap();
 function bossFor(img){if(typeof SPR==='undefined'||!SPR.boss||!SPR.w2BossFrame)return null;if(map.has(img))return map.get(img);
  for(let i=0;i<SPR.boss.length;i++)if(SPR.boss[i].indexOf(img)>=0){map.set(img,i);return i}map.set(img,-1);return -1}
 proto.drawImage=function(img){try{if(img&&typeof G!=='undefined'&&G.boss&&this.canvas&&this.canvas.id==='c'){const bi=bossFor(img);
   if(bi!=null&&bi>=0){const b=G.boss,f=SPR.w2BossFrame(b);if(f&&f.width>0&&f.height>0){const a=arguments;
    const prevSmooth=this.imageSmoothingEnabled;this.imageSmoothingEnabled=true;this.imageSmoothingQuality='high';
    try{
     if(a.length===9||a.length===5){const nine=a.length===9,dx=nine?a[5]:a[1],dy=nine?a[6]:a[2],dw=nine?a[7]:a[3],dh=nine?a[8]:a[4],th=Math.max(dh*1.2,108),tw=th*(f.width/Math.max(1,f.height));
      if(SPR.dc9&&SPR.dc9.active&&b.T&&b.T.i===bi)return SPR.dc9.paint(this,f,'boss'+(bi+1),dx+(dw-tw)/2,dy+dh-th+2,tw,th,b);
      return orig.call(this,f,dx+(dw-tw)/2,dy+dh-th+2,tw,th)}
    }finally{this.imageSmoothingEnabled=prevSmooth}}}}}catch(e){}
  return orig.apply(this,arguments)}}catch(e){}})();

// ---------- minimal carved-stone HUD (<= 11.5% of viewport height) ----------
// game.js lays the HUD out in 3 rows from y=10 to about y=60 (view units). hudBack() starts a transform that
// compresses that band into a slim stone bar; hudFront() restores it. Everything game.js draws in between moves with it.
const W2HUD={k:.46,ty:2,y0:4,on:false,h:0,bottom:0};
function w2HudGeom(){const vh=(typeof VH!=='undefined')?VH:285;const maxH=vh*.115;let h=Math.min(maxH-W2HUD.ty-0.6,vh*.108); // bar bottom (ty+h) stays <= 11.5% of viewport height
 const contentTop=6,contentBot=61;const k=Math.max(.3,Math.min(.6,(h-3-W2HUD.ty)/(contentBot-contentTop)));
 // map contentTop -> ty+1.5ish
 W2HUD.k=k;W2HUD.shift=W2HUD.ty+1.5-contentTop*k;W2HUD.h=h;W2HUD.bottom=W2HUD.ty+h}
function w2Stone(x,y,w,h){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#6b5a48');g.addColorStop(.12,'#55473a');g.addColorStop(.85,'#3b3128');g.addColorStop(1,'#2a231c');
 ctx.fillStyle=g;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(6,h*.25));else ctx.rect(x,y,w,h);ctx.fill();
 ctx.save();ctx.clip();ctx.strokeStyle='rgba(20,14,10,.35)';ctx.lineWidth=.8;
 for(let i=0;i<7;i++){const cx=x+((i*137)%Math.max(1,w)),cy=y+h*(.25+((i*53)%50)/100);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+18+(i%3)*9,cy+1.5);ctx.stroke()}
 ctx.fillStyle='rgba(255,236,200,.16)';ctx.fillRect(x,y,w,1.2);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(x,y+h-1.4,w,1.4);ctx.restore();
 ctx.strokeStyle='#8a7358';ctx.lineWidth=1;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x+.5,y+.5,w-1,h-1,Math.min(6,h*.25));else ctx.rect(x,y,w,h);ctx.stroke()}
const w2hudBackV30=VIS.hudBack,w2hudFrontV30=VIS.hudFront;
const W2_ACC=['#ffd54f','#4dd0e1','#ff8a65','#b388ff','#69f0ae','#ff80ab','#ffab40','#80d8ff','#eeff41','#ea80fc'];
VIS.hudBack=function(){try{w2HudGeom();const a=W2_ACC[(((typeof G!=='undefined'&&G.cur)||1)-1)%W2_ACC.length];document.documentElement.style.setProperty('--acc',a);
 w2Stone(3,W2HUD.ty,VW-6,W2HUD.h);ctx.fillStyle=a;ctx.globalAlpha=.8;ctx.fillRect(12,W2HUD.ty+W2HUD.h-1.6,VW-24,1.2);ctx.globalAlpha=1;
 ctx.save();W2HUD.on=true;ctx.translate(0,W2HUD.shift);ctx.scale(1,W2HUD.k);
 ctx.save();ctx.scale(1,1/W2HUD.k);w2Smooth();ctx.restore();
 }catch(e){W2HUD.on=false;try{w2hudBackV30()}catch(_){}}};
VIS.hudFront=function(){try{w2hudFrontV30();
 // UI atlas icons: heart + egg life, crisp, drawn inside the compressed band
 const ic=SPR.w2Icon;if(ic&&W2HUD.on){const hh=ic('heart');} }catch(e){}
 finally{if(W2HUD.on){ctx.restore();W2HUD.on=false}}
 // place later banners below the bar
 try{w2BannersBelow()}catch(e){}};
// HUD ratio for QA
VIS.w2HudInfo=()=>{w2HudGeom();const S0=(typeof S!=='undefined')?S:1,cssH=(typeof H!=='undefined')?H:412;return {barTopPx:W2HUD.ty*S0,barBottomPx:(W2HUD.ty+W2HUD.h)*S0,ratio:(W2HUD.ty+W2HUD.h)*S0/cssH,k:W2HUD.k,dpr:w2dpr}};

// ---------- banners never overlap the HUD ----------
function w2BannerTopWorld(){w2HudGeom();const oy=(typeof OY!=='undefined')?OY:0;return (WY||0)+Math.max(0,(W2HUD.ty+W2HUD.h+5)*1 - oy/(typeof S!=='undefined'?S:1))}
function w2BannersBelow(){if(typeof G==='undefined'||!G)return;
 // floating messages are clamped by game.js to WY+96/S; nothing to do when that is already below the bar
}
// silly human: prehistoric art, NO pre-eat banner / arrow / ring; post-eat effect banner kept, placed below the HUD
function w2InstallSilly(){try{if(typeof sillyDraw!=='function'||sillyDraw.__w2)return;
 const origBanner=typeof silBanner==='function'?silBanner:null;
 if(origBanner&&!origBanner.__w2){const nb=function(t,bg,fg,a,k){const bz=Math.round(Math.max(18,Math.min(30,VW/18))*k);ctx.save();ctx.font='bold '+bz+'px "Courier New",monospace';let tw=ctx.measureText(t).width;const pad=12,bw=Math.min(VW-16,tw+pad*2),bh=bz+pad*1.4;
   const bx=G.camX+(VW-bw)/2,oy=(typeof OY!=='undefined')?OY:0;let top=w2HudGeom(),minTop=(WY||0)+(W2HUD.ty+W2HUD.h+6);
   const by=Math.max(minTop,(WY||0)+(oy>0?0:0)+ (W2HUD.ty+W2HUD.h+6))+Math.sin(G.el*10)*1.5;
   ctx.globalAlpha=.85+.15*a;w2Stone(bx,by,bw,bh);ctx.strokeStyle=bg;ctx.lineWidth=2;ctx.strokeRect(bx+2,by+2,bw-4,bh-4);ctx.restore();G.silBot=by+bh+4;
   pxText(t,bx+bw/2,by+pad*.7,tw>bw-pad*2?Math.floor(bz*(bw-pad*2)/tw):bz,fg,'center')};nb.__w2=true;silBanner=nb}
 const nd=function(){const s=G.sil;G.silBot=0;if(!s||!(s.warn>0||s.fx))return;const d=G.d,cx=d.x+d.w/2,cy=d.y+d.h/2;
  if(!(s.warn>0))return sillyFx(s,d,cx,cy);
  const hm=sillyHum();if(!hm)return;const f=SPR.w2SillyFrame?SPR.w2SillyFrame(s):null;
  if(f){const stable=SPR.w2&&SPR.w2.humanC.silly&&SPR.w2.humanC.silly[0]||f;const hgt=48,sc=hgt/stable.height,w=stable.width*sc;ctx.save();w2Smooth();const fx=hm.x+11;
   if(s.side<0){ctx.translate(fx,0);ctx.scale(-1,1);ctx.translate(-fx,0)}
   SPR.dc9.paint(ctx,stable,'silly',fx-w/2,hm.y+hm.h-hgt,w,hgt,null,true);ctx.restore();ctx.imageSmoothingEnabled=false}
  else{ // fallback while decoding: plain prehistoric-toned figure, still no banner/arrow/ring
   const mx=hm.x,my=hm.y;ctx.fillStyle='#a8743c';ctx.fillRect(mx+5,my+20,12,18);ctx.fillStyle='#e0ac7a';ctx.beginPath();ctx.arc(mx+11,my+12,8,0,W2_TAU);ctx.fill();ctx.fillStyle='#5a3a1a';ctx.fillRect(mx+6,my+38,4,8);ctx.fillRect(mx+12,my+38,4,8)}
 };
 nd.__w2=true;sillyDraw=nd}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',w2InstallSilly);else setTimeout(w2InstallSilly,0);
setTimeout(w2InstallSilly,500);
VIS.w2={biomeId:w2BiomeId,assets:W2A,hud:W2HUD};
// ---------- Wave 2 ground plate drawn over the v30 brick ground (below the ground line only, so actors stay on top-free) ----------
const w2fgPrev=VIS.fgNear;
VIS.fgNear=function(B){try{if(!G.inBonus){const id=w2BiomeId(B),I=w2BiomeImgs(id);if(w2Ready(I.ground)){
  const gy=GY-WY,dw=Math.max(W2_LW,VH*1.35),k=dw/1024,gh=192*k,L=w2Lift();
  ctx.save();ctx.beginPath();ctx.rect(0,gy-1,VW,VH-gy+2);ctx.clip();v33ClipKeepGround(gy-1,VH+4,true);w2Smooth();
  // subtle vertical parallax on the crust while jumping / boss zoom
  w2Tile(I.ground,1.0,gy-14*k+(L.cam)*0.0-(L.jump*.06),dw,gh,1);ctx.restore();ctx.imageSmoothingEnabled=false}}}catch(e){}
 try{ // v33: the near silhouette plate (bottom band) is kept off the pit openings too
  const P=v33Pits();if(!P.length){w2fgPrev(B)}else{const gy=GY-WY;ctx.save();v33ClipKeepGround(gy-1,VH+4,true);try{w2fgPrev(B)}finally{ctx.restore()}}
 }catch(e){}};
// ---------- Wave 2 earned skin art: runs AFTER game.js tint wrapper so the painted full-body skin is shown, not a flat tint ----------
function w2InstallSkin(){try{if(typeof skinWorn!=='function'||VIS.dinoSpr.__w2skin)return;const prev=VIS.dinoSpr;
 const f=function(i,fr){try{const s=skinWorn();const art=s&&SPR.w2Skin?SPR.w2Skin(s.id):null;if(art){const base=w2dinoSprV30(i,fr);const key=s.id+'|'+fr+'|'+base.width+'x'+base.height;
   if(w2skinCache[key])return w2skinCache[key];
   // high-res backing (4x the v30 sprite) with the SAME aspect, so game.js's destination rect is unchanged but the painted art stays crisp
   const RS=4,c=document.createElement('canvas');c.width=base.width*RS;c.height=base.height*RS;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
   const k=Math.min(c.width/art.width,c.height/art.height),dw=art.width*k,dh=art.height*k;x.drawImage(art,(c.width-dw)/2,c.height-dh-(fr?0.6*RS:0),dw,dh);c.__w2skinArt=true;return w2skinCache[key]=c}}catch(e){}
  return prev(i,fr)};f.__w2skin=true;VIS.dinoSpr=f}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',w2InstallSkin);else setTimeout(w2InstallSkin,0);
setTimeout(w2InstallSkin,600);

// ---------- crisp painted skins: game.js draws the player with imageSmoothingEnabled=false; enable high-quality smoothing only for Wave-2 skin canvases ----------
(function(){try{const proto=CanvasRenderingContext2D.prototype,prev=proto.drawImage;
 proto.drawImage=function(img){if(img&&img.__w2skinArt){const se=this.imageSmoothingEnabled,sq=this.imageSmoothingQuality;try{this.imageSmoothingEnabled=true;this.imageSmoothingQuality='high';return prev.apply(this,arguments)}finally{this.imageSmoothingEnabled=se;this.imageSmoothingQuality=sq}}
  return prev.apply(this,arguments)}}catch(e){}})();

// ---------- WO-DC-WAVE2-FINALE-A (t2890u, t2891u, t2892u, t2894u): End-of-Mini-Level Finish Volcano, Prehistoric Parachutes & Dino Dance Party ----------
let w2FinaleLastFrame = -1;

function w2DrawPrehistoricCanopy(x, y, kind, sway) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  const isHide = String(kind || "").toLowerCase() === "hide";
  // Twisted prehistoric vine suspension cords
  ctx.strokeStyle = "#4e6b2a";
  ctx.lineWidth = 1.6;
  const cordPts = [-20, -9, 9, 20];
  for (let i = 0; i < cordPts.length; i++) {
    ctx.beginPath();
    ctx.moveTo(cordPts[i], -22);
    ctx.quadraticCurveTo(cordPts[i] * 0.45, -8, cordPts[i] * 0.18, 4);
    ctx.stroke();
  }
  if (isHide) {
    // Stitched prehistoric hide parachute (warm tanned pelt + bone-needle cross-stitches, zero modern nylon)
    const g = ctx.createLinearGradient(0, -44, 0, -20);
    g.addColorStop(0, "#c68b52");
    g.addColorStop(0.65, "#9c6230");
    g.addColorStop(1, "#6f421d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-24, -22);
    ctx.bezierCurveTo(-24, -45, 24, -45, 24, -22);
    ctx.quadraticCurveTo(14, -26, 6, -21);
    ctx.quadraticCurveTo(0, -25, -6, -21);
    ctx.quadraticCurveTo(-14, -26, -24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#4b2a10";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = "#f2dec0";
    ctx.lineWidth = 1.1;
    for (const sx of [-9, 9]) {
      ctx.beginPath();
      ctx.moveTo(sx * 0.55, -39);
      ctx.lineTo(sx, -23);
      ctx.stroke();
      for (let sy = -36; sy <= -25; sy += 4) {
        const t = (sy + 39) / 16;
        const cx = sx * (0.55 + 0.45 * t);
        ctx.beginPath();
        ctx.moveTo(cx - 2.2, sy - 1);
        ctx.lineTo(cx + 2.2, sy + 1);
        ctx.stroke();
      }
    }
  } else {
    // Giant prehistoric fern-leaf parachute ("fern"): arched scalloped frond with central midrib
    const g = ctx.createLinearGradient(0, -45, 0, -20);
    g.addColorStop(0, "#66bb46");
    g.addColorStop(0.6, "#3b8c2a");
    g.addColorStop(1, "#215a18");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-25, -21);
    ctx.bezierCurveTo(-26, -45, 26, -45, 25, -21);
    ctx.quadraticCurveTo(18, -26, 12, -21);
    ctx.quadraticCurveTo(6, -26, 0, -21);
    ctx.quadraticCurveTo(-6, -26, -12, -21);
    ctx.quadraticCurveTo(-18, -26, -25, -21);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#194312";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = "#a6e676";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -41);
    ctx.lineTo(0, -22);
    for (let vy = -38; vy <= -26; vy += 4) {
      const span = 16 - (vy + 38) * 0.35;
      ctx.moveTo(0, vy);
      ctx.lineTo(-span, vy + 4);
      ctx.moveTo(0, vy);
      ctx.lineTo(span, vy + 4);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function w2DrawFoldedChute(x, baseY, kind) {
  ctx.save();
  ctx.translate(x + 14, baseY - 3);
  const isHide = String(kind || "").toLowerCase() === "hide";
  ctx.fillStyle = isHide ? "#9c6230" : "#3b8c2a";
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 4, -0.15, 0, W2_TAU);
  ctx.fill();
  ctx.strokeStyle = isHide ? "#4b2a10" : "#194312";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function w2DrawPrehistoricCaveman(x, y, sway, idx, dancing, el) {
  ctx.save();
  const hop = dancing ? Math.abs(Math.sin(el * 9.5 + idx * 1.15)) * 12 : 0;
  const wiggle = dancing ? Math.sin(el * 9.5 + idx * 1.15) * 0.16 : sway * 0.75;
  ctx.translate(x, y + 6 - hop);
  ctx.rotate(wiggle);
  const f = (typeof SPR !== "undefined" && SPR.w2SillyFrame)
    ? SPR.w2SillyFrame({ warn: 1, t: el + idx * 0.37 })
    : null;
  if (f) {
    const hgt = 30, sc = hgt / f.height, w = f.width * sc;
    w2Smooth();
    const person = SPR.v33 && SPR.v33("npc_person");
    if (person && SPR.dc8Human && SPR.dc8Human.ready()) {
      const pw = hgt * person.width / person.height;
      SPR.dc8Human.draw(ctx, person, "person", -pw / 2, -2, pw, hgt, el * 11 + idx * 1.15, true, dancing ? "dance" : "air");
    } else {
      const stable = SPR.w2 && SPR.w2.humanC.silly && SPR.w2.humanC.silly[0] || f;
      const sw = hgt * stable.width / stable.height;
      SPR.dc9.paint(ctx, stable, "silly", -sw / 2, -2, sw, hgt, null, true);
    }
  } else {
    // Strictly prehistoric fur-pelt caveman fallback (zero modern clothes)
    ctx.fillStyle = "#e0ac7a";
    ctx.beginPath(); ctx.arc(0, 4, 5, 0, W2_TAU); ctx.fill();
    ctx.fillStyle = "#3e2513";
    ctx.fillRect(-5, -1, 10, 4);
    ctx.fillStyle = "#a46a34";
    ctx.fillRect(-5, 9, 10, 12);
    ctx.fillStyle = "#5a3a1a";
    ctx.fillRect(-4, 21, 3, 6);
    ctx.fillRect(1, 21, 3, 6);
    // Cheering / vine-holding raised arms
    const armWave = dancing ? Math.sin(el * 14 + idx) * 3 : 0;
    ctx.strokeStyle = "#e0ac7a";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, 11); ctx.lineTo(-7, -3 + armWave);
    ctx.moveTo(4, 11); ctx.lineTo(7, -3 - armWave);
    ctx.stroke();
  }
  ctx.restore();
}

function w2DrawFinishVolcanoGoal(cx, baseY, el, active) {
  const vSpr = (typeof SPR !== "undefined" && typeof SPR.v33 === "function") ? SPR.v33("prop_volcano_goal") : null;
  if (vSpr && vSpr.width > 0 && vSpr.height > 0) {
    const vh = 152, vw = vh * (vSpr.width / Math.max(1, vSpr.height));
    ctx.save();
    try {
      w2Smooth();
      // Soft molten halo behind crater
      const pulse = 0.72 + 0.28 * Math.sin(el * (active ? 11 : 4.5));
      const rg = ctx.createRadialGradient(cx, baseY - vh * 0.88, 6, cx, baseY - vh * 0.88, 72);
      rg.addColorStop(0, "rgba(255,145,0," + (0.48 * pulse).toFixed(2) + ")");
      rg.addColorStop(1, "rgba(255,80,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(cx - 76, baseY - vh - 46, 152, 130);
      // Painted Wave-2 volcano goal sprite (bottom-center anchored on ground)
      ctx.drawImage(vSpr, cx - vw / 2, baseY - vh + 6, vw, vh);
      // Gentle rising steam puffs from crater
      for (let i = 0; i < 6; i++) {
        const ph = ((el * 0.55 + i / 6) % 1);
        const py = (baseY - vh + 4) - ph * 96;
        const px = cx + Math.sin(el * 2.5 + i * 1.9) * (4 + ph * 10);
        const pr = 6 + ph * 10;
        ctx.fillStyle = "rgba(245,238,225," + ((1 - ph) * 0.34).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(px, py, pr, 0, W2_TAU); ctx.fill();
      }
    } finally {
      ctx.restore();
    }
    return;
  }
  const h = 132, w0 = 156, w1 = 42;
  ctx.save();
  w2Smooth();
  // Single unmistakable steaming carved-rock mini-volcano at the end of each mini-level
  const g = ctx.createLinearGradient(cx, baseY - h, cx, baseY);
  g.addColorStop(0, "#5e4a3b");
  g.addColorStop(0.55, "#46372c");
  g.addColorStop(1, "#2f241c");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - w0 / 2, baseY);
  ctx.lineTo(cx - w1 / 2, baseY - h);
  ctx.lineTo(cx + w1 / 2, baseY - h);
  ctx.lineTo(cx + w0 / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#221912";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Carved-stone strata & glowing magma cracks
  ctx.strokeStyle = "rgba(255,220,170,0.16)";
  ctx.lineWidth = 1.2;
  for (let sy = 24; sy < h; sy += 24) {
    const k = sy / h, rw = (w0 + (w1 - w0) * k) * 0.46;
    ctx.beginPath(); ctx.moveTo(cx - rw, baseY - sy); ctx.lineTo(cx + rw, baseY - sy); ctx.stroke();
  }
  const pulse = 0.72 + 0.28 * Math.sin(el * (active ? 11 : 4.5));
  ctx.strokeStyle = "rgba(255,115,20," + (0.65 * pulse).toFixed(2) + ")";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 5, baseY - h + 4); ctx.lineTo(cx - 14, baseY - h + 38); ctx.lineTo(cx - 7, baseY - h + 66);
  ctx.moveTo(cx + 7, baseY - h + 5); ctx.lineTo(cx + 15, baseY - h + 32);
  ctx.stroke();

  // Molten crater rim
  ctx.fillStyle = "#ff6d00";
  ctx.beginPath(); ctx.ellipse(cx, baseY - h, w1 * 0.46, 6, 0, 0, W2_TAU); ctx.fill();
  ctx.fillStyle = "#fff176";
  ctx.beginPath(); ctx.ellipse(cx, baseY - h, w1 * 0.26, 3.2, 0, 0, W2_TAU); ctx.fill();

  // Gentle rising steam puffs (no jump-height bonus markers)
  for (let i = 0; i < 6; i++) {
    const ph = ((el * 0.55 + i / 6) % 1);
    const py = (baseY - h - 8) - ph * 110;
    const px = cx + Math.sin(el * 2.5 + i * 1.9) * (4 + ph * 10);
    const pr = 7 + ph * 11;
    ctx.fillStyle = "rgba(245,238,225," + ((1 - ph) * 0.34).toFixed(2) + ")";
    ctx.beginPath(); ctx.arc(px, py, pr, 0, W2_TAU); ctx.fill();
  }
  ctx.restore();
}

function w2DrawVolcanoEruption(cx, baseY, el, finale) {
  const craterY = baseY - 132;
  const ft = Math.max(0, Number(finale.t ?? finale.timer ?? finale.elapsed ?? 0.5));
  const burst = Math.min(1, 0.45 + Math.sin(el * 10) * 0.15 + Math.min(0.4, ft * 0.6));
  ctx.save();
  w2Smooth();

  // Warm volcanic sky glow
  const rg = ctx.createRadialGradient(cx, craterY - 24, 12, cx, craterY - 24, 210);
  rg.addColorStop(0, "rgba(255,210,80," + (0.58 * burst).toFixed(2) + ")");
  rg.addColorStop(0.4, "rgba(255,95,20," + (0.34 * burst).toFixed(2) + ")");
  rg.addColorStop(1, "rgba(255,60,10,0)");
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.arc(cx, craterY - 24, 210, 0, W2_TAU); ctx.fill();

  // Explosive central lava fountain jet
  for (let i = 0; i < 16; i++) {
    const phase = ((el * 2.2 + i / 16) % 1);
    const spread = ((i % 5) - 2) * 15;
    const fx = cx + spread * phase * 1.65;
    const fy = craterY - (145 * phase - 95 * phase * phase);
    const r = (1 - phase * 0.6) * (7.5 + (i % 3) * 2.5);
    ctx.fillStyle = phase < 0.35 ? "#fff59d" : phase < 0.7 ? "#ff9100" : "#ff3d00";
    ctx.beginPath(); ctx.arc(fx, fy, Math.max(1.5, r), 0, W2_TAU); ctx.fill();
  }

  // Arcing glowing embers & sparks across the sky
  for (let i = 0; i < 28; i++) {
    const ph = ((el * 1.35 + i * 0.193) % 1);
    const dir = (i % 2 === 0 ? 1 : -1) * (0.35 + ((i * 37) % 100) / 100);
    const vx = dir * 185;
    const vy = -(155 + ((i * 53) % 95));
    const ex = cx + vx * ph;
    const ey = craterY + vy * ph + 150 * ph * ph;
    const alpha = Math.max(0, 1 - ph * 1.05);
    ctx.fillStyle = i % 3 === 0
      ? "rgba(255,248,160," + alpha.toFixed(2) + ")"
      : "rgba(255,120,25," + alpha.toFixed(2) + ")";
    ctx.beginPath(); ctx.arc(ex, ey, 2.2 + (1 - ph) * 2.8, 0, W2_TAU); ctx.fill();
  }
  ctx.restore();
}

function w2DrawMusicNote(x, y, sym, col, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1b1208";
  ctx.fillText(sym, x + 1, y + 1);
  ctx.fillStyle = col;
  ctx.fillText(sym, x, y);
  ctx.restore();
}

function w2DrawDinoDanceParty(dinoX, dinoY, baseY, el, chutes) {
  ctx.save();
  w2Smooth();
  const beat = Math.abs(Math.sin(el * 9.5));
  const tailWag = Math.sin(el * 14);

  // Pulsing golden rhythm ring under the dancing dino
  ctx.strokeStyle = "rgba(255,224,102," + (0.35 + beat * 0.45).toFixed(2) + ")";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(dinoX, baseY - 2, 34 + beat * 12, 7 + beat * 3, 0, 0, W2_TAU);
  ctx.stroke();

  // Playful wiggle / tail-wag motion arcs around the dino
  ctx.strokeStyle = "rgba(255,245,157," + (0.55 + 0.35 * beat).toFixed(2) + ")";
  ctx.lineWidth = 2;
  const wagSide = tailWag >= 0 ? -1 : 1;
  ctx.beginPath();
  ctx.arc(dinoX + wagSide * 26, dinoY - 12 - beat * 6, 12, wagSide < 0 ? 2.1 : -0.8, wagSide < 0 ? 3.8 : 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(dinoX - wagSide * 24, dinoY - 20 - beat * 6, 9, wagSide > 0 ? 2.2 : -0.7, wagSide > 0 ? 3.7 : 0.8);
  ctx.stroke();

  // Floating musical notes rising from the dino and dancing cavemen
  const noteColors = ["#fff59d", "#ffab40", "#80d8ff", "#ff80ab", "#69f0ae"];
  for (let i = 0; i < 6; i++) {
    const ph = ((el * 0.85 + i / 6) % 1);
    const nx = dinoX + Math.sin(el * 3.5 + i * 1.7) * 34 + (i - 2.5) * 14;
    const ny = (dinoY - 22) - ph * 68;
    w2DrawMusicNote(nx, ny, i % 2 === 0 ? "♪" : "♫", noteColors[i % noteColors.length], 1 - ph);
  }
  for (let i = 0; i < chutes.length; i++) {
    const c = chutes[i];
    if (!c || !Number.isFinite(c.x)) continue;
    const ph = ((el * 0.95 + i * 0.31) % 1);
    const nx = c.x + Math.sin(el * 4 + i * 2) * 10;
    const ny = (baseY - 38) - ph * 46;
    w2DrawMusicNote(nx, ny, i % 2 === 0 ? "♫" : "♪", noteColors[(i + 2) % noteColors.length], 1 - ph);
  }
  ctx.restore();
}

function w2DrawFinaleWorld() {
  try {
    if (typeof G === "undefined" || !G || G.inBonus) return;
    const el = Number(G.el) || 0;
    if (w2FinaleLastFrame === el) return;
    w2FinaleLastFrame = el;
    const baseY = (typeof GY !== "undefined") ? GY : 240;
    const fin = (G.finale && typeof G.finale === "object") ? G.finale : null;

    // 1. Single Finish Volcano Landmark at the end of each mini-level (zero mid-level volcanoes)
    let goalX = null;
    if (fin && Number.isFinite(fin.x)) {
      goalX = fin.x;
    } else if (Array.isArray(G.vols)) {
      const endV = G.vols.find((v) => v && v.end);
      if (endV) goalX = endV.x + (endV.w || 0) * 0.5;
    }
    if (goalX !== null && Math.abs(goalX - (G.camX || 0) - ((typeof VW !== "undefined" ? VW : 480) * 0.5)) < ((typeof VW !== "undefined" ? VW : 480) + 260)) {
      w2DrawFinishVolcanoGoal(goalX, baseY, el, Boolean(fin && fin.active));
    }

    // 2. Celebratory Volcanic Eruption + 3. Prehistoric Parachute People + Dance Party
    if (!fin || !fin.active) return;
    if (goalX !== null) {
      w2DrawVolcanoEruption(goalX, baseY, el, fin);
    }
    const chutes = Array.isArray(fin.chutes) ? fin.chutes : [];
    let anyLanded = false;
    for (let i = 0; i < chutes.length; i++) {
      const c = chutes[i];
      if (!c || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
      const kind = c.type || c.chute || c.kind || (i % 2 ? "hide" : "fern");
      const landed = Boolean(c.landed); // WO-DC-DANCE-WAIT-LANDING: a cave person dances only once it has touched the ground
      if (landed) {
        anyLanded = true;
        w2DrawFoldedChute(c.x, baseY, kind);
        w2DrawPrehistoricCaveman(c.x, Math.min(c.y, baseY - 32), 0, i, true, el);
      } else {
        const sway = Number.isFinite(c.sway)
          ? c.sway
          : Math.sin(el * 2.8 + (Number.isFinite(c.phase) ? c.phase : i * 1.37)) * 0.22;
        w2DrawPrehistoricCanopy(c.x, c.y, kind, sway);
        w2DrawPrehistoricCaveman(c.x, c.y, sway, i, false, el);
      }
    }
    if (fin.dancing || anyLanded) {
      const dinoX = (G.p && Number.isFinite(G.p.x)) ? G.p.x + ((G.p.w || 36) * 0.5) : (goalX ?? (G.camX || 0) + 200) - 60;
      const dinoY = (G.p && Number.isFinite(G.p.y)) ? G.p.y : baseY - 40;
      w2DrawDinoDanceParty(dinoX, dinoY, baseY, el, chutes);
    }
  } catch (e) {}
}

// Hook into VIS.fxWorld (world space) + expose VIS.drawFinale (no jump-height bonus banners)
const w2fxWorldPrev = VIS.fxWorld;
VIS.fxWorld = function () {
  try { if (typeof w2fxWorldPrev === "function") w2fxWorldPrev.apply(this, arguments); } catch (e) {}
  w2DrawFinaleWorld();
};
VIS.drawFinale = w2DrawFinaleWorld;
VIS.drawFinaleBanner = function () {};

// ---------- WO-DC-WAVE2-PARACHUTE-AND-BOSS-VIS (t2888u/t2889u + t2895u): 8 Boss Families, Projectiles & Parachute Catch Bonus Mini-Game ----------
const W2_BOSS_FAM_COLORS = {
  F1: { aura: "#ff5252", rim: "#ffab40", name: "APEX THEROPOD" },
  F2: { aura: "#ff9100", rim: "#ffd54f", name: "HORNED CHARGER" },
  F3: { aura: "#8bc34a", rim: "#dce775", name: "SAUROPOD TITAN" },
  F4: { aura: "#40c4ff", rim: "#b3e5fc", name: "SKY FLYER" },
  F5: { aura: "#ffb300", rim: "#ffe082", name: "ARMORED SPIKY" },
  F6: { aura: "#00e5ff", rim: "#80d8ff", name: "AQUATIC HUNTER" },
  F7: { aura: "#76ff03", rim: "#ccff90", name: "FRILL SPITTER" },
  F8: { aura: "#ff3d00", rim: "#ffea00", name: "COLOSSUS KING" },
};

function w2ResolveBossFamily(b) {
  if (!b) return "F1";
  if (typeof SPR !== "undefined" && typeof SPR.w2BossFamily === "function") return SPR.w2BossFamily(b);
  const direct = b.family || (b.T && b.T.family);
  if (typeof direct === "string" && W2_BOSS_FAM_COLORS[direct]) return direct;
  const n = Number(b.n || (b.T && b.T.n) || ((b.T && Number.isFinite(b.T.i)) ? b.T.i + 1 : 0));
  const map = { 1:"F3",2:"F4",3:"F1",4:"F2",5:"F5",6:"F5",7:"F6",8:"F7",9:"F1",10:"F2",11:"F1",12:"F7",13:"F2",14:"F6",15:"F4",16:"F5",17:"F3",18:"F1",19:"F6",20:"F8" };
  return map[n] || "F1";
}

function w2DrawBossVarietyAura(b) {
  try {
    if (!b || b.gone) return;
    const el = (typeof G !== "undefined" && Number(G.el)) ? G.el : 0;
    const fam = w2ResolveBossFamily(b);
    const pal = W2_BOSS_FAM_COLORS[fam] || W2_BOSS_FAM_COLORS.F1;
    const cx = (Number(b.x) || 0) + (Number(b.w) || 80) * 0.5;
    const cy = (Number(b.y) || 0) + (Number(b.h) || 80) * 0.5;
    const rx = Math.max(36, (Number(b.w) || 80) * 0.65);
    const ry = Math.max(34, (Number(b.h) || 80) * 0.6);
    const hpRatio = (Number(b.max) > 0) ? (Number(b.hp) || 0) / Number(b.max) : 1;
    const isKing = fam === "F8" || Number(b.n) === 20 || (b.T && Number(b.T.n) === 20);
    const kingStage = isKing ? (Number(b.stage) || (hpRatio > 0.66 ? 1 : hpRatio > 0.33 ? 2 : 3)) : 0;
    const enraged = Boolean(b.enraged || Number(b.phase) >= 2 || (!isKing && hpRatio <= 0.5 && hpRatio > 0) || (isKing && kingStage >= 2));

    ctx.save();
    w2Smooth();

    // Subtle family signature ground/back aura
    const baseA = enraged ? 0.42 : 0.2;
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(rx, ry) * (enraged ? 1.35 : 1.05));
    rg.addColorStop(0, enraged ? "rgba(255,61,0," + baseA.toFixed(2) + ")" : "rgba(255,215,120,0.16)");
    rg.addColorStop(0.55, pal.aura + (enraged ? "55" : "26"));
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.35, ry * 1.35, 0, 0, W2_TAU); ctx.fill();

    // Phase 2 Enrage (50% HP) fiery pulse + rising rage sparks
    if (enraged) {
      const pulse = 0.65 + 0.35 * Math.sin(el * 12);
      ctx.strokeStyle = "rgba(255,82,20," + (0.75 * pulse).toFixed(2) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * (1.02 + pulse * 0.08), ry * (1.02 + pulse * 0.08), 0, 0, W2_TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const ph = ((el * 1.9 + i / 8) % 1);
        const sx = cx + Math.sin(el * 4 + i * 2.1) * rx * 0.85;
        const sy = (cy + ry * 0.5) - ph * (ry * 1.7);
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,234,0," + (1 - ph).toFixed(2) + ")" : "rgba(255,82,20," + (1 - ph).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, 2 + (1 - ph) * 2.5, 0, W2_TAU); ctx.fill();
      }
    }

    // Telegraph ring (readable on phone screens)
    if (b.tele && !b.vuln) {
      const tp = 0.5 + 0.5 * Math.sin(el * 20);
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 2.5 + tp * 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * (1.12 + tp * 0.12), ry * (1.12 + tp * 0.12), 0, 0, W2_TAU); ctx.stroke();
    }

    // Family-specific visual cue accents
    if (fam === "F6") {
      // Aquatic Hunter geyser / water spray ring
      ctx.strokeStyle = "rgba(128,216,255,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, (Number(b.y) || 0) + (Number(b.h) || 80) - 2, rx * 0.9, 7, 0, 0, W2_TAU); ctx.stroke();
    } else if (fam === "F7") {
      // Frill Spitter toxic shimmer
      ctx.strokeStyle = "rgba(118,255,3,0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy - ry * 0.2, rx * 0.65, 0, W2_TAU); ctx.stroke();
    }

    // Boss 20 Colossus King 3-stage visuals (Stage 1: 3 volcano plates, Stage 2: armor shed + core, Stage 3: blazing crown + core finale)
    if (isKing) {
      if (kingStage === 1) {
        const plates = Number.isFinite(b.plates) ? b.plates : 3;
        for (let i = 0; i < 3; i++) {
          const px = cx + (i - 1) * 24;
          const py = (Number(b.y) || 0) + 6 - (i === 1 ? 8 : 0);
          const intact = i < plates;
          ctx.fillStyle = intact ? "#ff6d00" : "rgba(90,70,60,0.45)";
          ctx.strokeStyle = intact ? "#ffea00" : "#3e2723";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(px - 8, py + 10); ctx.lineTo(px, py - 8); ctx.lineTo(px + 8, py + 10);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else {
        // Stage 2 & 3 glowing magma core (flares bright gold-white when open)
        const coreOpen = Boolean(b.coreOpen || b.open === "core" || b.vuln);
        const cp = 0.65 + 0.35 * Math.sin(el * (coreOpen ? 18 : 8));
        ctx.fillStyle = coreOpen ? "rgba(255,255,220," + cp.toFixed(2) + ")" : "rgba(255,110,20," + (0.65 * cp).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(cx, cy + 4, coreOpen ? 15 : 10, 0, W2_TAU); ctx.fill();
        if (kingStage >= 3) {
          // Stage 3 blazing volcanic crown above the king
          const crownY = (Number(b.y) || 0) - 10;
          ctx.fillStyle = "#ffea00";
          ctx.strokeStyle = "#ff3d00";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 22, crownY + 8);
          ctx.lineTo(cx - 16, crownY - 10);
          ctx.lineTo(cx - 6, crownY + 2);
          ctx.lineTo(cx, crownY - 16);
          ctx.lineTo(cx + 6, crownY + 2);
          ctx.lineTo(cx + 16, crownY - 10);
          ctx.lineTo(cx + 22, crownY + 8);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
    }
    ctx.restore();
  } catch (e) {}
}

function w2DrawBossProjectiles() {
  try {
    if (typeof G === "undefined" || !G) return;
    const el = Number(G.el) || 0;
    const baseY = (typeof GY !== "undefined") ? GY : 240;
    const lists = [];
    if (Array.isArray(G.bshots)) lists.push(G.bshots);
    if (Array.isArray(G.bossProj) && !lists.includes(G.bossProj)) lists.push(G.bossProj); // WO-DC-W2-QA-VIS (1): Wave 2 boss projectiles live in G.bossProj
    if (Array.isArray(G.bossProjectiles) && !lists.includes(G.bossProjectiles)) lists.push(G.bossProjectiles);
    if (Array.isArray(G.puddles)) lists.push(G.puddles);
    if (Array.isArray(G.hazards)) lists.push(G.hazards);
    if (Array.isArray(G.waves)) lists.push(G.waves);
    if (Array.isArray(G.meteors)) lists.push(G.meteors);

    ctx.save();
    w2Smooth();
    for (let li = 0; li < lists.length; li++) {
      const arr = lists[li];
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        // Wave 2 (game.js bvSpawnProj): type 'P1'..'P6' is authoritative; kind is the physics class ('shot' P1/P2, 'glob'/'pool' P4, 'meteor'/'shard' P3, 'feather' P5, 'ring' P6)
        const ty = String(p.type || "").toUpperCase();
        const raw = /^P[1-6]$/.test(ty) ? ty.toLowerCase() : String(p.projType || p.kind || p.k || p.type || "").toLowerCase();
        const r = Number(p.r) || 12;
        const fromW2 = arr === G.bossProj;

        if (raw === "p2" || raw === "coconut" || raw === "bounce") {
          // P2 Bouncing Coconut
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(el * 10 + i);
          ctx.fillStyle = "#6d421f";
          ctx.beginPath(); ctx.arc(0, 0, r, 0, W2_TAU); ctx.fill();
          ctx.strokeStyle = "#3b220d"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#3b220d";
          ctx.beginPath(); ctx.arc(-3, -3, 2, 0, W2_TAU); ctx.arc(3, -3, 2, 0, W2_TAU); ctx.arc(0, 2, 2.2, 0, W2_TAU); ctx.fill();
          ctx.restore();
        } else if (raw === "p3" || raw === "meteor" || raw === "comet" || raw === "shard") {
          // P3 Splitting Meteor / Shard
          const rg = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 2.1);
          rg.addColorStop(0, "#fff59d"); rg.addColorStop(0.45, "#ff6d00"); rg.addColorStop(1, "rgba(255,61,0,0)");
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.1, 0, W2_TAU); ctx.fill();
          ctx.fillStyle = "#4e342e";
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.78, 0, W2_TAU); ctx.fill();
          ctx.strokeStyle = "#ffea00"; ctx.lineWidth = 1.6; ctx.stroke();
        } else if ((raw === "p4" || raw === "glob") && p.kind !== "pool") {
          // P4 Acid / Lava glob in flight (lands and becomes a pool)
          const lava = !!p.lava;
          const rg = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 1, p.x, p.y, r * 1.6);
          rg.addColorStop(0, lava ? "#fff59d" : "#f4ffb8"); rg.addColorStop(0.5, lava ? "#ff6d00" : "#76ff03"); rg.addColorStop(1, lava ? "rgba(255,61,0,0)" : "rgba(118,255,3,0)");
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.6, 0, W2_TAU); ctx.fill();
          ctx.fillStyle = lava ? "#ff6d00" : "#64dd17"; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, W2_TAU); ctx.fill();
          ctx.fillStyle = lava ? "#ffea00" : "#ccff90"; ctx.beginPath(); ctx.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.35, 0, W2_TAU); ctx.fill();
        } else if (raw === "p4" || raw === "glob" || raw === "acid" || raw === "lava" || raw === "puddle" || raw === "pool") {
          // P4 Lingering Acid / Lava Puddle
          const isAcid = !(p.lava || raw === "lava") && (raw === "acid" || raw === "p4" || raw === "glob" || raw === "pool" || raw === "puddle" || p.elem === "acid");
          const life = Number.isFinite(p.life) ? p.life : p.l;
          const blink = (Number.isFinite(life) && life < 30 && ((life >> 2) % 2));
          ctx.globalAlpha = blink ? 0.45 : 0.92;
          const pr = Number(p.r) || 26;
          const py = (p.kind === "pool" || p.onGround) ? baseY - 2 : p.y;
          ctx.fillStyle = isAcid ? "#76ff03" : "#ff6d00";
          ctx.beginPath(); ctx.ellipse(p.x, py, pr, 7, 0, 0, W2_TAU); ctx.fill();
          ctx.fillStyle = isAcid ? "#ccff90" : "#ffea00";
          ctx.beginPath(); ctx.ellipse(p.x, py - 1, pr * 0.65, 3.5, 0, 0, W2_TAU); ctx.fill();
          // Bubbling pops
          const bx = p.x + Math.sin(el * 6 + i) * pr * 0.5;
          ctx.beginPath(); ctx.arc(bx, py - 4 - Math.abs(Math.sin(el * 8 + i)) * 5, 3, 0, W2_TAU); ctx.fill();
          ctx.globalAlpha = 1;
        } else if (raw === "p6" || raw === "sonic" || raw === "ring" || raw === "honk" || raw === "wave") {
          // P6 Sweeping Sonic Ring
          if (fromW2 && Number.isFinite(p.radius)) {
            // Wave 2 ring expands left AND right from its origin along the ground; hit zone = |dist - radius| < 16, feet below crest
            const rad = Math.max(0, Number(p.radius)), ch = Math.max(12, Number(p.crest) || 22), gy = baseY;
            for (const sx of [-1, 1]) {
              const wx = p.x + sx * rad;
              const rg = ctx.createLinearGradient(wx - sx * 14, 0, wx + sx * 4, 0);
              rg.addColorStop(0, "rgba(0,229,255,0)"); rg.addColorStop(1, "rgba(0,229,255,.75)");
              ctx.fillStyle = rg; ctx.fillRect(Math.min(wx - sx * 14, wx + sx * 4), gy - ch, 18, ch);
              ctx.strokeStyle = "#e0fbff"; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(wx, gy); ctx.quadraticCurveTo(wx + sx * 7, gy - ch * 0.55, wx, gy - ch); ctx.stroke();
              ctx.strokeStyle = "rgba(255,245,157,0.85)"; ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(wx - sx * 6, gy); ctx.quadraticCurveTo(wx + sx * 1, gy - ch * 0.55, wx - sx * 6, gy - ch); ctx.stroke();
            }
          } else {
          const sr = Math.max(14, Number(p.radius) || Number(p.r) || 22, Number(p.crest) || 0);
          ctx.strokeStyle = "#00e5ff";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, sr * 0.55, sr, 0, 0, W2_TAU); ctx.stroke();
          ctx.strokeStyle = "rgba(255,245,157,0.85)";
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, sr * 0.35, sr * 0.72, 0, 0, W2_TAU); ctx.stroke();
          }
        } else if (raw === "p5" || raw === "feather" || raw === "spike" || raw === "quill") {
          // P5 Feather / Spike Dart
          const ang = Math.atan2(Number(p.vy) || 0, Number(p.vx) || 1);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
          ctx.fillStyle = "#ffe082"; ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-10, -5); ctx.lineTo(-6, 0); ctx.lineTo(-10, 5); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (fromW2 || raw === "p1" || raw === "rock" || raw === "boulder" || raw === "shot") {
          // P1 Arcing Rock / Boulder (also the safe fallback for any Wave 2 bossProj entry)
          ctx.fillStyle = "#78695c"; ctx.strokeStyle = "#2b211a"; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x - r, p.y + 2); ctx.lineTo(p.x - r * 0.5, p.y - r * 0.9);
          ctx.lineTo(p.x + r * 0.6, p.y - r * 0.8); ctx.lineTo(p.x + r, p.y + 1);
          ctx.lineTo(p.x + r * 0.4, p.y + r * 0.9); ctx.lineTo(p.x - r * 0.6, p.y + r * 0.85);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
    }
    ctx.restore();
  } catch (e) {}
}

// ---------- Parachute People Catch Bonus Mini-Game (G.parachuteGame, t2895u) ----------
let w2PgLastFrame = -1;

function w2DrawBonusParachuteCanopy(x, y, kind, sway, el, idx) {
  const k = String(kind || "fern").toLowerCase();
  if (k === "gold" || k === "golden" || k === "golden-leaf" || k === "golden_leaf") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    // Shimmering golden aura
    const rg = ctx.createRadialGradient(0, -30, 4, 0, -30, 38);
    rg.addColorStop(0, "rgba(255,245,140,0.65)");
    rg.addColorStop(1, "rgba(255,213,79,0)");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, -30, 38, 0, W2_TAU); ctx.fill();
    // Vine cords
    ctx.strokeStyle = "#8d6e23"; ctx.lineWidth = 1.6;
    for (const cx of [-20, -9, 9, 20]) {
      ctx.beginPath(); ctx.moveTo(cx, -22); ctx.quadraticCurveTo(cx * 0.45, -8, cx * 0.18, 4); ctx.stroke();
    }
    // Golden prehistoric leaf canopy
    const g = ctx.createLinearGradient(0, -45, 0, -20);
    g.addColorStop(0, "#fff9c4"); g.addColorStop(0.45, "#ffd54f"); g.addColorStop(1, "#ff8f00");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-25, -21); ctx.bezierCurveTo(-26, -45, 26, -45, 25, -21);
    ctx.quadraticCurveTo(18, -26, 12, -21); ctx.quadraticCurveTo(6, -26, 0, -21);
    ctx.quadraticCurveTo(-6, -26, -12, -21); ctx.quadraticCurveTo(-18, -26, -25, -21);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#b26a00"; ctx.lineWidth = 1.5; ctx.stroke();
    // Shimmering sparkles
    for (let s = 0; s < 3; s++) {
      const a = el * 3.5 + s * 2.1 + idx;
      const sx = Math.cos(a) * 24, sy = -30 + Math.sin(a) * 12;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, W2_TAU); ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (k === "ptero" || k === "pterosaur" || k === "pterosaur-hide" || k === "hide") {
    w2DrawPrehistoricCanopy(x, y, "hide", sway);
    return;
  }
  w2DrawPrehistoricCanopy(x, y, "fern", sway);
}

function w2DrawParachuteGameWorld() {
  try {
    if (typeof G === "undefined" || !G || !G.parachuteGame || !G.parachuteGame.active) return;
    const el = Number(G.el) || 0;
    if (w2PgLastFrame === el) return;
    w2PgLastFrame = el;
    const pg = G.parachuteGame;
    const baseY = (typeof GY !== "undefined") ? GY : 240;
    const chutes = Array.isArray(pg.chutes) ? pg.chutes : [];

    for (let i = 0; i < chutes.length; i++) {
      const c = chutes[i];
      if (!c || c.caught || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
      const kind = c.type || c.chute || c.kind || (c.golden ? "golden-leaf" : (i % 3 === 0 ? "golden-leaf" : i % 2 ? "pterosaur-hide" : "fern"));
      const sway = Number.isFinite(c.sway) ? c.sway : Math.sin(el * 2.9 + (Number.isFinite(c.phase) ? c.phase : i * 1.3)) * 0.22;
      w2DrawBonusParachuteCanopy(c.x, c.y, kind, sway, el, i);
      w2DrawPrehistoricCaveman(c.x, c.y, sway, i, false, el);
    }

    // Escalating combo catch popups (+50, +100, GOLDEN +250!)
    const popups = Array.isArray(pg.popups) ? pg.popups : [];
    for (let i = 0; i < popups.length; i++) {
      const pop = popups[i];
      if (!pop || !Number.isFinite(pop.x) || !Number.isFinite(pop.y)) continue;
      const col = pop.golden ? "#fff59d" : (pop.color || "#69f0ae");
      const txt = pop.text || (pop.golden ? "GOLDEN +" + (pop.pts || 250) + "!" : "+" + (pop.pts || 50));
      if (typeof pxText === "function") {
        pxText(txt, pop.x, pop.y, pop.golden ? 15 : 13, col, "center");
      }
    }

    // Happy dino dance during tally phase
    if (pg.phase === "tally") {
      const dino = G.d || G.p;
      const dinoX = (dino && Number.isFinite(dino.x)) ? dino.x + ((dino.w || 36) * 0.5) : (G.camX || 0) + ((typeof VW !== "undefined" ? VW : 480) * 0.5);
      const dinoY = (dino && Number.isFinite(dino.y)) ? dino.y : baseY - 40;
      w2DrawDinoDanceParty(dinoX, dinoY, baseY, el, []);
    }
  } catch (e) {}
}

function w2DrawParachuteGameHud() {
  try {
    if (typeof G === "undefined" || !G || !G.parachuteGame || !G.parachuteGame.active) return;
    const pg = G.parachuteGame;
    w2HudGeom();
    const vw = (typeof VW !== "undefined") ? VW : 480;
    const by = W2HUD.ty + W2HUD.h + 6; // Strictly below the 11.29% carved-stone HUD bar

    if (pg.phase === "tally") {
      const caught = Number(pg.caught) || 0;
      const bonus = Number(pg.bonusScore) || 0;
      const title = "PARACHUTE BONUS!";
      const sub = "CAUGHT: " + caught + "  + " + bonus + " PTS";
      const bw = Math.min(vw - 24, 290), bh = 46, bx = (vw - bw) * 0.5;
      ctx.save();
      w2Stone(bx, by, bw, bh);
      ctx.strokeStyle = "#ffd54f"; ctx.lineWidth = 2; ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
      ctx.restore();
      if (typeof pxText === "function") {
        pxText(title, bx + bw * 0.5, by + 6, 15, "#fff59d", "center");
        pxText(sub, bx + bw * 0.5, by + 25, 13, "#69f0ae", "center");
      }
      return;
    }

    // Play phase: countdown + caught counter + combo badge strictly below 11.29% HUD
    const rem = Math.max(0, (Number(pg.dur) || 20) - (Number(pg.t) || 0));
    const caught = Number(pg.caught) || 0;
    const combo = Number(pg.combo) || 0;
    const bonus = Number(pg.bonusScore) || 0;
    const label = "TIME " + rem.toFixed(1) + "s  |  CAUGHT " + caught + (combo > 1 ? "  x" + combo : "") + "  +" + bonus;
    const bw = Math.min(vw - 24, 320), bh = 26, bx = (vw - bw) * 0.5;
    ctx.save();
    w2Stone(bx, by, bw, bh);
    ctx.strokeStyle = combo > 1 ? "#ffd54f" : "#69f0ae"; ctx.lineWidth = 1.6; ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
    ctx.restore();
    if (typeof pxText === "function") {
      pxText(label, bx + bw * 0.5, by + 6, 12, "#fff59d", "center");
    }
  } catch (e) {}
}

// Hook Boss Variety Aura, Boss Projectiles & Parachute Bonus Mini-Game cleanly into VIS
const w2BossAuraPrev = VIS.bossAura;
VIS.bossAura = function (b) {
  try { if (typeof w2BossAuraPrev === "function") w2BossAuraPrev.apply(this, arguments); } catch (e) {}
  w2DrawBossVarietyAura(b);
};
const w2FxWorldBossPgPrev = VIS.fxWorld;
VIS.fxWorld = function () {
  try { if (typeof w2FxWorldBossPgPrev === "function") w2FxWorldBossPgPrev.apply(this, arguments); } catch (e) {}
  w2DrawBossProjectiles();
  w2DrawParachuteGameWorld();
};
const w2HudFrontPgPrev = VIS.hudFront;
VIS.hudFront = function () {
  try { if (typeof w2HudFrontPgPrev === "function") w2HudFrontPgPrev.apply(this, arguments); } catch (e) {}
  w2DrawParachuteGameHud();
};
VIS.drawBossVariety = w2DrawBossVarietyAura;
VIS.drawBossProjectiles = w2DrawBossProjectiles;
VIS.drawParachuteGame = w2DrawParachuteGameWorld;
VIS.drawParachuteGameHud = w2DrawParachuteGameHud;

// ---------- WO-DC-BUILD-WAVE2-STARCOINS (t2897u, ask-pewg4l): Sparkling Gold-Star Coins, Compact HUD Counter & 1-UP! Banner ----------
let w2StarCoinsLastFrame = -1;

function w2Draw5PointStar(x, y, rOuter, rInner, sx, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, 1);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * 0.5 + i * Math.PI / 5;
    const r = (i % 2 === 0) ? rOuter : rInner;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

const W2_EGG_SPOTS=['#43a047','#689f38','#d84315','#0288d1','#00897b','#ff6d00'];
function w2DrawDinoEgg(c, el, idx) {
  const ph = Number.isFinite(c.phase) ? c.phase : idx * 1.1;
  const bob = c.bossEgg && (c.vy || c.vx) ? 0 : Math.sin(el * 4.4 + ph) * 2.8;
  const cx = c.x, cy = c.y + bob;
  const rx = c.bossEgg ? 11.5 : 10.5, ry = c.bossEgg ? 14.5 : 13.2;
  const spotCol = c.bossEgg ? '#ff6d00' : W2_EGG_SPOTS[(c.biomeIdx || 0) % W2_EGG_SPOTS.length];
  ctx.save();
  if (c.already) ctx.globalAlpha = 0.34;
  // Soft golden aura halo
  ctx.fillStyle = c.bossEgg ? 'rgba(255,213,79,0.42)' : 'rgba(255,245,157,0.34)';
  ctx.beginPath(); ctx.arc(cx, cy, ry * 1.18, 0, W2_TAU); ctx.fill();
  // Egg silhouette (tapered top, rounder base)
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.bezierCurveTo(cx + rx * 0.92, cy - ry * 0.85, cx + rx * 1.12, cy + ry * 0.45, cx, cy + ry);
  ctx.bezierCurveTo(cx - rx * 1.12, cy + ry * 0.45, cx - rx * 0.92, cy - ry * 0.85, cx, cy - ry);
  ctx.closePath();
  const eg = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.35, 2, cx, cy, ry * 1.25);
  eg.addColorStop(0, '#fffdf5');
  eg.addColorStop(0.55, '#f5e6c8');
  eg.addColorStop(1, '#c9a97c');
  ctx.fillStyle = eg;
  ctx.fill();
  ctx.strokeStyle = '#3b2412';
  ctx.lineWidth = 2.0;
  ctx.stroke();
  // Prehistoric painted speckles
  ctx.fillStyle = spotCol;
  ctx.beginPath(); ctx.ellipse(cx - rx * 0.34, cy + ry * 0.16, 3.1, 2.4, -0.3, 0, W2_TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + rx * 0.36, cy - ry * 0.08, 2.6, 2.1, 0.4, 0, W2_TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + rx * 0.12, cy + ry * 0.46, 2.4, 1.8, 0.1, 0, W2_TAU); ctx.fill();
  // Glossy specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(cx - rx * 0.32, cy - ry * 0.42, 2.2, 3.8, -0.35, 0, W2_TAU); ctx.fill();
  // Animated sparkle glint
  const glint = Math.sin(el * 6.5 + ph * 1.7);
  if (!c.already && glint > 0.25) {
    const gx = cx + rx * 0.52, gy = cy - ry * 0.62, gs = 4.2 * glint;
    ctx.strokeStyle = '#fff9c4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy);
    ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs);
    ctx.stroke();
  }
  ctx.restore();
}
function w2DrawStarCoinsWorld() {
  try {
    if (typeof G === "undefined" || !G) return;
    const el = Number(G.el) || 0;
    if (w2StarCoinsLastFrame === el) return;
    w2StarCoinsLastFrame = el;
    const camX = Number(G.camX) || 0;
    const vw = (typeof VW !== "undefined") ? VW : 480;

    // 1. Sparkling little 5-point gold star coins (G.starCoins)
    if (Array.isArray(G.starCoins) && G.starCoins.length) {
      ctx.save();
      w2Smooth();
      for (let i = 0; i < G.starCoins.length; i++) {
        const c = G.starCoins[i];
        if (!c || c.taken || c.got || c.collected || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
        if (c.x < camX - 32 || c.x > camX + vw + 32) continue;
        if (c.egg) { w2DrawDinoEgg(c, el, i); continue; }
        if (G.boss) continue;
        const bob = Math.sin(el * 4.2 + i * 0.9) * 2.4;
        const spin = Math.max(0.32, Math.abs(Math.cos(el * 3.8 + i * 0.7)));
        const cy = c.y + bob;
        // Soft warm coin glow
        ctx.fillStyle = "rgba(255,235,120,0.28)";
        ctx.beginPath(); ctx.arc(c.x, cy, 10.5, 0, W2_TAU); ctx.fill();
        // Distinct small 5-point gold star coin (never confused with big unlock stars)
        const g = ctx.createLinearGradient(0, cy - 8, 0, cy + 8);
        g.addColorStop(0, "#fff9c4");
        g.addColorStop(0.5, "#ffd54f");
        g.addColorStop(1, "#ff8f00");
        w2Draw5PointStar(c.x, cy, 7.6, 3.4, spin, g, "#6d4c00");
        // Periodic sparkle glint cross
        const glint = Math.sin(el * 7 + i * 1.9);
        if (glint > 0.35) {
          const gx = c.x + 5, gy = cy - 5, gs = 2.8 * glint;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy);
          ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Crisp floating +points popups (G.scorePopups / G.pointPopups) for chomps, stomps, dumps & catches
    const pLists = [G.scorePopups, G.pointPopups];
    for (let li = 0; li < pLists.length; li++) {
      const arr = pLists[li];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const pop = arr[i];
        if (!pop || !Number.isFinite(pop.x) || !Number.isFinite(pop.y)) continue;
        const txt = String(pop.text || pop.t || (Number.isFinite(pop.pts) ? "+" + pop.pts : "")).toUpperCase();
        if (!txt) continue;
        const col = pop.color || pop.c || "#fff59d";
        if (typeof pxText === "function") {
          ctx.save();
          if (Number.isFinite(pop.l)) ctx.globalAlpha = Math.max(0, Math.min(1, pop.l));
          pxText(txt, pop.x, pop.y, Number(pop.sz) || 13, col, "center");
          ctx.restore();
        }
      }
    }
  } catch (e) {}
}

function w2DrawStarCoinHudAndOneUp() {
  try {
    if (typeof G === "undefined" || !G) return;
    w2HudGeom();
    const vw = (typeof VW !== "undefined") ? VW : 480;
    const el = Number(G.el) || 0;
    const hudBottom = W2HUD.ty + W2HUD.h;

    // 1. Compact ★ <count>/100 pill tucked cleanly below the left edge of the 11.29% HUD (zero overlap with BELLY, PAUSE, 🏠, 🔊)
    const rawCount = G.starCoinCount ?? G.starCoinsCount ?? G.coins ?? null;
    if (rawCount !== null || Array.isArray(G.starCoins)) {
      const cnt = Math.max(0, Math.floor(Number(rawCount ?? 0)));
      const label = "★ " + cnt + "/100";
      const pw = 68, ph = 18, px = 6, py = hudBottom + 4;
      ctx.save();
      w2Stone(px, py, pw, ph);
      ctx.strokeStyle = "#ffd54f";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
      ctx.restore();
      if (typeof pxText === "function") {
        pxText(label, px + pw * 0.5, py + 3.5, 10, "#fff59d", "center");
      }
    }

    // 2. Celebratory floating 1-UP! banner with gold star sparkles (cleanly below the 11.29% HUD bar)
    const oneUp = G.oneUpBanner;
    const oneUpActive = Boolean(
      oneUp && (
        (typeof oneUp === "number" && oneUp > 0) ||
        (typeof oneUp === "boolean" && oneUp) ||
        (typeof oneUp === "object" && (oneUp.active || (Number(oneUp.l) > 0) || (Number(oneUp.t) > 0)))
      )
    );
    if (oneUpActive) {
      const text = (typeof oneUp === "object" && (oneUp.text || oneUp.t && typeof oneUp.t === "string")) ? String(oneUp.text || oneUp.t) : "★ 1-UP! ★";
      const bw = Math.min(vw - 160, 176), bh = 32;
      const bx = (vw - bw) * 0.5;
      const by = hudBottom + 8 + Math.sin(el * 10) * 2;
      ctx.save();
      w2Stone(bx, by, bw, bh);
      ctx.strokeStyle = "#69f0ae";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
      // Orbiting gold star sparkles around the 1-UP! banner
      for (let s = 0; s < 4; s++) {
        const a = el * 4 + s * (Math.PI * 0.5);
        const sx = bx + bw * 0.5 + Math.cos(a) * (bw * 0.54);
        const sy = by + bh * 0.5 + Math.sin(a) * (bh * 0.55);
        w2Draw5PointStar(sx, sy, 5.2, 2.3, 1, "#fff59d", "#ff8f00");
      }
      ctx.restore();
      if (typeof pxText === "function") {
        pxText(text, bx + bw * 0.5, by + 7, 16, "#69f0ae", "center");
      }
    }
  } catch (e) {}
}

// Hook into VIS.fxWorld & VIS.hudFront + export helpers
const w2FxWorldStarPrev = VIS.fxWorld;
VIS.fxWorld = function () {
  try { if (typeof w2FxWorldStarPrev === "function") w2FxWorldStarPrev.apply(this, arguments); } catch (e) {}
  w2DrawStarCoinsWorld();
};
const w2HudFrontStarPrev = VIS.hudFront;
VIS.hudFront = function () {
  try { if (typeof w2HudFrontStarPrev === "function") w2HudFrontStarPrev.apply(this, arguments); } catch (e) {}
  w2DrawStarCoinHudAndOneUp();
};
VIS.drawStarCoins = w2DrawStarCoinsWorld;
VIS.drawStarCoinHud = w2DrawStarCoinHudAndOneUp;

// ---------- WO-DC-WAVE2-POLISH-B: painted 5-point gold-star coin sprite (star_coin from the starters & props sheet) ----------
// Drawn once per frame here only (game.js drawStarCoins() returns early while VIS.drawStarCoins exists, so no double-draw).
// Collected coins (taken || got || collected) are skipped above. Falls back to the POLISH-A vector 5-point star until decoded.
const w2StarCoinsVec = w2DrawStarCoinsWorld;
function w2DrawStarCoinsPainted() {
  try {
    if (typeof G === "undefined" || !G || typeof SPR === "undefined" || !SPR.pbDraw) return w2StarCoinsVec();
    const art = SPR.pb("star_coin");
    if (!art || G.inBonus || !Array.isArray(G.starCoins) || !G.starCoins.length) return w2StarCoinsVec();
    const el = Number(G.el) || 0;
    if (w2StarCoinsLastFrame === el) return;
    w2StarCoinsLastFrame = el;
    const camX = Number(G.camX) || 0;
    const vw = (typeof VW !== "undefined") ? VW : 480;
    ctx.save();
    w2Smooth();
    for (let i = 0; i < G.starCoins.length; i++) {
      const c = G.starCoins[i];
      if (!c || c.taken || c.got || c.collected || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
      if (c.x < camX - 32 || c.x > camX + vw + 32) continue;
      if (c.egg) { w2DrawDinoEgg(c, el, i); continue; }
      if (G.boss) continue;
      const ph = Number.isFinite(c.phase) ? c.phase : i * 0.9;
      const bob = Math.sin(el * 4.2 + ph) * 2.4;
      const cy = c.y + bob;
      const turn = Math.cos(el * 2.6 + ph); // gentle spin: horizontal squeeze only, never an oval rim
      const sx = (turn < 0 ? -1 : 1) * Math.max(0.38, Math.abs(turn));
      const h = c.secret ? 24 : 21;
      ctx.fillStyle = "rgba(255,235,120,0.22)";
      ctx.beginPath(); ctx.arc(c.x, cy, h * 0.62, 0, W2_TAU); ctx.fill();
      SPR.pbDraw(art, c.x, cy, h, false, [sx, 1]);
      const glint = Math.sin(el * 7 + ph * 1.9);
      if (glint > 0.35) {
        const gx = c.x + h * 0.28, gy = cy - h * 0.28, gs = 3.2 * glint;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(gx - gs, gy); ctx.lineTo(gx + gs, gy);
        ctx.moveTo(gx, gy - gs); ctx.lineTo(gx, gy + gs);
        ctx.stroke();
      }
    }
    ctx.restore();
    // keep the floating +points popups from the previous renderer (coins already drawn this frame, so it skips them)
    const keep = w2StarCoinsLastFrame; w2StarCoinsLastFrame = -1;
    const coins = G.starCoins; G.starCoins = null;
    try { w2StarCoinsVec(); } finally { G.starCoins = coins; w2StarCoinsLastFrame = keep; }
  } catch (e) { try { w2StarCoinsVec(); } catch (_) {} }
}
w2DrawStarCoinsWorld = w2DrawStarCoinsPainted;
VIS.drawStarCoins = w2DrawStarCoinsPainted;

// ===================== v33 (WO-DC-V33-VISIBLE-PITS-RENDER, Jeremy t2997u/t2998u): unmistakable bottomless pits =====================
// Pits = sec.pits from game.js (authoritative: game.js draws its lava there) UNION gaps between ground/arena solids that reach GY.
// Both are confirmed against G.solids, so a pit that a solid (e.g. the boss arena floor) covers is never cut open.
const v33P={list:[],frame:-1,cam:0,secs:null};
function v33Covered(a,b){const S=G.solids;if(!S)return false;for(let i=0;i<S.length;i++){const s=S[i];if((s.k=='g'||s.k=='arena')&&s.y<=GY+1&&s.y+s.h>GY+4&&s.x<=a+1&&s.x+s.w>=b-1)return true}return false}
function v33Pits(){const out=v33P.list;try{
 if(typeof G==='undefined'||!G||!G.d||G.inBonus||!G.secs){out.length=0;return out}
 if(v33P.frame===G.el&&v33P.cam===G.camX&&v33P.secs===G.secs.length)return out;
 out.length=0;const raw=[];
 for(const s2 of G.secs){const ps=s2.pits;if(!ps)continue;for(const pt of ps)if(pt&&pt.w>0&&!v33Covered(pt.x,pt.x+pt.w))raw.push([pt.x,pt.x+pt.w])}
 // gaps between ground solids (catches any hole not listed in sec.pits)
 if(G.solids){const segs=[];for(const s of G.solids)if((s.k=='g'||s.k=='arena')&&s.y<=GY+1&&s.y+s.h>GY+4)segs.push(s);
  segs.sort((a,b)=>a.x-b.x);let end=null;
  for(const s of segs){if(end!=null&&s.x-end>2){const a=end,b=s.x,m=(a+b)/2;let listed=false;for(const r of raw)if(m>=r[0]-1&&m<=r[1]+1){listed=true;break}
    if(!listed&&G.secs.some(q=>a>=q.x0-1&&b<=q.x0+q.L+1))raw.push([a,b])}
   end=end==null?s.x+s.w:Math.max(end,s.x+s.w)}}
 raw.sort((a,b)=>a[0]-b[0]);
 for(const r of raw){const L=out.length;if(L&&r[0]<=out[L-1][1]+.5)out[L-1][1]=Math.max(out[L-1][1],r[1]);else out.push([r[0],r[1]])}
 v33P.frame=G.el;v33P.cam=G.camX;v33P.secs=G.secs.length;
}catch(e){out.length=0}
return out}
// clip (view coords) to everything EXCEPT the pit columns, within the vertical band y0..y1 (outside the band nothing is removed)
function v33ClipKeepGround(y0,y1,viewSpace){const P=v33Pits();if(!P.length)return;const cam=viewSpace?Math.round(G.camX||0):0;
 ctx.beginPath();ctx.rect(-4,y0,VW+8,y1-y0);
 for(let i=0;i<P.length;i++){const x0=P[i][0]-cam,x1=P[i][1]-cam;if(x1<-4||x0>VW+4)continue;ctx.rect(x0,y0,x1-x0,y1-y0)}
 ctx.clip('evenodd')}
const V33_LIP={jungle:['#5fae3a','#2f6b22','#8fd35a'],swamp:['#6b8f3a','#354d1c','#9ab85a'],desert:['#e2b86a','#9c7434','#f6d896'],
 ice_age:['#f4fbff','#b9d3e6','#ffffff'],beach:['#f3dc96','#b89858','#fff1c2'],volcanic:['#6a5a52','#332a26','#8e7a6c']};
const V33_ROCK={jungle:['#5a4432','#3a2a1e','#7a5e44'],swamp:['#4c4434','#2e2a1e','#6a6048'],desert:['#a8763e','#6e4a22','#c8965a'],
 ice_age:['#8aa6c0','#4f6a86','#c4dcf0'],beach:['#b08a52','#74562e','#d0aa70'],volcanic:['#4a3a36','#261e1c','#6a524a']};
const v33h=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function v33BiomeAt(x){try{const s=curSec(x);return w2BiomeId(s&&s.biome)}catch(e){return 'jungle'}}
// repaint the Wave-2 background inside the pit column above GY so game.js's translucent orange pit glow ("brown smudge") no longer sits over the pit mouth
function v33ClearGlow(P){const cam=Math.round(G.camX||0),wy=WY||0;
 let B=null;try{const s=curSec(G.camX+VW/2);B=s&&s.biome}catch(e){}
 const id=w2BiomeId(B);if(!w2Ready(w2BiomeImgs(id).far))return;
 const p=G.inBonus?.25:(G.dayT%CYCLE)/CYCLE,dk=G.inBonus?0:darkness(p);
 ctx.save();ctx.translate(cam,wy);
 ctx.beginPath();let any=false;
 for(let i=0;i<P.length;i++){const x0=P[i][0]-cam,x1=P[i][1]-cam;if(x1<-4||x0>VW+4)continue;ctx.rect(x0,GY-wy-50,x1-x0,50);any=true}
 if(any){ctx.clip();w2DrawBiome(id,p,dk,1);if(W2A.prevId&&W2A.fade<1)w2DrawBiome(W2A.prevId,p,dk,1-W2A.fade)}
 ctx.restore();ctx.imageSmoothingEnabled=false}
function v33DrawPits(){const P=v33Pits();if(!P.length)return;
 v33ClearGlow(P);
 const wy=WY||0,bot=wy+VH+6,t=(typeof G.el==='number'?G.el:0),calm=w2Calm();
 ctx.save();
 for(let i=0;i<P.length;i++){const a=P[i][0],b=P[i][1];if(b<G.camX-40||a>G.camX+VW+40)continue;
  const w=b-a,id=v33BiomeAt((a+b)/2),rock=V33_ROCK[id]||V33_ROCK.jungle,lip=V33_LIP[id]||V33_LIP.jungle,depth=bot-GY;
  ctx.save();ctx.beginPath();ctx.rect(a,GY,w,depth);ctx.clip();
  // deep abyssal chasm
  const g=ctx.createLinearGradient(0,GY,0,bot);g.addColorStop(0,'#151018');g.addColorStop(.45,'#0c0910');g.addColorStop(1,'#050408');
  ctx.fillStyle=g;ctx.fillRect(a,GY,w,depth);
  // subtle ember / mist glow at the very bottom of the screen
  const eg=ctx.createLinearGradient(0,bot-depth*.42,0,bot);eg.addColorStop(0,'rgba(255,110,40,0)');eg.addColorStop(.7,'rgba(255,96,32,.16)');eg.addColorStop(1,'rgba(255,140,60,.34)');
  ctx.fillStyle=eg;ctx.fillRect(a,bot-depth*.42,w,depth*.42);
  const mist=ctx.createRadialGradient((a+b)/2,bot-6,4,(a+b)/2,bot-6,Math.max(w*.9,depth*.4));mist.addColorStop(0,'rgba(190,150,255,.16)');mist.addColorStop(1,'rgba(190,150,255,0)');
  ctx.fillStyle=mist;ctx.fillRect(a,bot-depth*.5,w,depth*.5);
  // rocky cliff walls on the left and right faces, with vertical strata and broken ledges
  const ww=Math.min(16,w*.24);
  for(let side=0;side<2;side++){const x0=side?b-ww:a;
   const wg=ctx.createLinearGradient(side?b:a,0,side?b-ww:a+ww,0);wg.addColorStop(0,rock[1]);wg.addColorStop(.55,rock[0]);wg.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=wg;ctx.fillRect(side?b-ww:a,GY,ww,depth);
   // natural cliff face: irregular rock facets (lit upper-left, shadowed lower-right), fading into the abyss
   for(let y=GY+2,k=0;y<bot;k++){const fh=9+v33h(a*1.3+k*2.1+side*5)*12,fade=Math.max(.18,1-(y-GY)/depth*.85);
    const inset=1+v33h(a*.9+k*3.7+side)*3, fw=ww*(.55+v33h(a*2.2+k*1.7+side*3)*.42), fx0=side?b-inset-fw:a+inset, slant=(v33h(k*4.3+side)-.5)*5;
    ctx.globalAlpha=fade*.9;ctx.fillStyle=rock[0];ctx.beginPath();ctx.moveTo(fx0,y);ctx.lineTo(fx0+fw,y+slant*.4);ctx.lineTo(fx0+fw-(side?0:1),y+fh+slant);ctx.lineTo(fx0+fw*.15,y+fh);ctx.closePath();ctx.fill();
    ctx.globalAlpha=fade*.55;ctx.fillStyle=rock[2];ctx.beginPath();ctx.moveTo(fx0,y);ctx.lineTo(fx0+fw,y+slant*.4);ctx.lineTo(fx0+fw*.8,y+2.2+slant*.4);ctx.lineTo(fx0+.5,y+2);ctx.closePath();ctx.fill();
    ctx.globalAlpha=fade*.6;ctx.fillStyle=rock[1];ctx.beginPath();ctx.moveTo(fx0+fw*.15,y+fh);ctx.lineTo(fx0+fw-(side?0:1),y+fh+slant);ctx.lineTo(fx0+fw-1,y+fh+slant-2.4);ctx.lineTo(fx0+fw*.15,y+fh-2);ctx.closePath();ctx.fill();
    if(v33h(a*5+k*2.9+side)>.5){ctx.globalAlpha=fade*.5;ctx.strokeStyle=rock[1];ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx0+fw*.45,y+2);ctx.lineTo(fx0+fw*.55,y+fh*.55);ctx.lineTo(fx0+fw*.4,y+fh-1);ctx.stroke()}
    ctx.globalAlpha=1;y+=fh+1.5+v33h(k*7.1+side)*3}
   // jagged broken inner silhouette where the wall meets the dark void
   ctx.fillStyle='rgba(5,4,8,.55)';ctx.beginPath();const ie=side?b-ww:a+ww;ctx.moveTo(ie+(side?ww:-(ww)),GY);
   for(let y=GY,k=0;y<bot+10;y+=8+v33h(a*1.9+k*1.3+side)*10,k++){const jw=ww*(.62+v33h(a*.7+k*3.1+side)*.5);ctx.lineTo(side?b-jw:a+jw,y)}
   ctx.lineTo(side?b-ww*1.4:a+ww*1.4,bot+10);ctx.lineTo(side?b+2:a-2,bot+10);ctx.closePath();
   ctx.save();ctx.globalCompositeOperation='destination-over';ctx.restore();
   // shadow deepening toward the abyss on the inner edge
  }
  // inner rim shadow just under the lip
  const rs=ctx.createLinearGradient(0,GY,0,GY+18);rs.addColorStop(0,'rgba(0,0,0,.75)');rs.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rs;ctx.fillRect(a,GY,w,18);
  // falling pebbles / crumbles from both rims (deterministic, time based, no allocations)
  const span=depth+10;
  for(let side=0;side<2;side++)for(let k=0;k<3;k++){const seed=a*.37+side*17+k*5.3,per=1.6+v33h(seed)*1.2;
   const ph=(((calm?0:t)/per)+v33h(seed*1.9))%1,fy=GY+2+ph*ph*span;if(fy>bot)continue;
   const fx=(side?b-3-v33h(seed*2.3)*7:a+3+v33h(seed*2.3)*7)+Math.sin(ph*9+seed)*1.5;let sz=1.6+v33h(seed*3.7)*2.2;
   sz*=1.35;ctx.globalAlpha=Math.max(0,.95-ph*.9);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(fx-sz*.35,fy-sz*2.6,sz*.7,sz*2.2);ctx.fillStyle=rock[2];ctx.fillRect(fx-sz/2,fy-sz/2,sz,sz);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(fx-sz/2,fy-sz/2,sz*.5,sz*.4);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(fx-sz/2,fy+sz/2-1,sz,1);
   if(k===0){ctx.fillStyle='rgba(200,190,180,.25)';ctx.fillRect(fx-1,fy-7,2,5)}}
  ctx.globalAlpha=1;ctx.restore();
  // cliff rims: broken edge, biome lip, bright lip highlight, overhang + hanging roots/grass tufts
  for(let side=0;side<2;side++){const ex=side?b:a,dir=side?-1:1; // dir points into the pit
   ctx.save();
   // jagged broken rock edge dropping into the pit
   ctx.fillStyle=rock[1];ctx.beginPath();ctx.moveTo(ex,GY-1);ctx.lineTo(ex+dir*7,GY-1);
   for(let k=0;k<4;k++){const yy=GY+3+k*4.5;ctx.lineTo(ex+dir*(3+v33h(ex+k*2.7+side)*6),yy)}
   ctx.lineTo(ex,GY+20);ctx.closePath();ctx.fill();
   ctx.fillStyle=rock[0];ctx.beginPath();ctx.moveTo(ex,GY);ctx.lineTo(ex+dir*4,GY);
   for(let k=0;k<3;k++){const yy=GY+3+k*4;ctx.lineTo(ex+dir*(2+v33h(ex*1.3+k+side)*3.5),yy)}
   ctx.lineTo(ex,GY+14);ctx.closePath();ctx.fill();
   // overhang lip: biome surface jutting over the gap (snow cap on ice, grass elsewhere-matched)
   ctx.fillStyle=lip[1];ctx.beginPath();ctx.moveTo(ex-dir*3,GY-1);ctx.lineTo(ex+dir*8,GY+1);ctx.lineTo(ex+dir*6,GY+6);ctx.lineTo(ex+dir*2,GY+8);ctx.lineTo(ex-dir*3,GY+6);ctx.closePath();ctx.fill();
   ctx.fillStyle=lip[0];ctx.beginPath();ctx.moveTo(ex-dir*4,GY-4);ctx.lineTo(ex+dir*9,GY-3);ctx.lineTo(ex+dir*7,GY+2);ctx.lineTo(ex+dir*3,GY+4);ctx.lineTo(ex-dir*4,GY+2);ctx.closePath();ctx.fill();
   // bright highlight on the upper lip edge so the drop-off pops from afar
   ctx.fillStyle=lip[2];ctx.fillRect(Math.min(ex-dir*6,ex+dir*9),GY-5,15,2);
   ctx.globalAlpha=.85;ctx.fillRect(side?ex-2:ex-6,GY-5,8,1.2);ctx.globalAlpha=1;
   // hanging roots / grass (icicles of snow on ice) under the overhang
   ctx.fillStyle=id==='ice_age'?'rgba(225,242,255,.95)':lip[1];
   for(let k=0;k<3;k++){const rx=ex+dir*(1.5+k*2.4),len=4+v33h(ex*2.1+k+side*9)*7+(calm?0:Math.sin(t*2+k+ex)*.6);
    ctx.beginPath();ctx.moveTo(rx-1.1,GY+4);ctx.lineTo(rx+1.1,GY+4);ctx.lineTo(rx,GY+4+len);ctx.closePath();ctx.fill()}
   ctx.restore()}
 }
 ctx.restore();ctx.globalAlpha=1}
// drawn from VIS.pickupGlow: world space, AFTER game.js paints its lava/glow in pits (L713) and BEFORE the dino/enemies, so a falling dino drops into the chasm in front of it
try{const v33pgPrev=VIS.pickupGlow;VIS.pickupGlow=function(){try{v33DrawPits()}catch(e){}return v33pgPrev.apply(this,arguments)}}catch(e){}

// ---------- WO-DC-V33-WIRE-NO8BIT-AND-BOSS-FIX: VIS.hero (42-frame player-anim), VIS.lavaPool, Wave-2 stone pillars ----------
// 1. Live 6-starter x 7-frame player animation hook (game.js:843 checks VIS.hero.length < 4 and calls VIS.hero(pick, animState, animPhase))
VIS.hero = function(pick, state, phase) {
  try {
    if (typeof SPR === "undefined" || typeof SPR.v33PlayerFrame !== "function" || !SPR.v33AnimReady()) return null;
    const st = String(state || "walk");
    let frameKey = "walk_0";
    if (st === "roll") frameKey = "roll";
    else if (st === "chomp") frameKey = "chomp";
    else if (st === "waddle") frameKey = "waddle";
    else {
      const moving = (typeof G !== "undefined" && G.d) ? (Math.abs(G.d.vx) > 0.15 || !G.d.on) : (Math.abs(phase || 0) > 0.01);
      if (moving) {
        const idx = ((Math.floor(Math.abs(phase || 0) * 1.4) % 4) + 4) % 4;
        frameKey = "walk_" + idx;
      } else {
        frameKey = "walk_0";
      }
    }
    const f = SPR.v33PlayerFrame(pick | 0, frameKey);
    if(f && f.width > 0 && f.height > 0)return SPR.dc8 ? SPR.dc8.render(f,SPR.dc8.activeId()) : f;
    return null;
  } catch (e) {
    return null;
  }
};

// 2. Expose VIS.lavaPool(c, x, y, w, h, t) using Aphrodite's hazard_lava_pool sprite (game.js:811 pits & game.js:817 ground lava flows)
VIS.lavaPool = function(c, x, y, w, h, t) {
  const g = c || (typeof ctx !== "undefined" ? ctx : null);
  if (!g || !(w > 0) || !(h > 0)) return false;
  const sprLava = (typeof SPR !== "undefined" && typeof SPR.v33 === "function") ? SPR.v33("hazard_lava_pool") : null;
  if (!sprLava || !(sprLava.width > 0) || !(sprLava.height > 0)) return false;
  const el = Number.isFinite(t) ? t : ((typeof G !== "undefined" && G.el) || 0);
  g.save();
  try {
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    // Deep magma base fill if pool is taller than the surface crust (e.g., pit bottom)
    if (h > 22) {
      const bg = g.createLinearGradient(0, y, 0, y + h);
      bg.addColorStop(0, "#ff6d00");
      bg.addColorStop(0.28, "#d84315");
      bg.addColorStop(1, "#3b0a04");
      g.fillStyle = bg;
      g.fillRect(x, y, w, h);
    }
    // Tile hazard_lava_pool cleanly across [x, x+w] with gentle animated magma wave
    const drawH = Math.max(14, Math.min(h + 8, 34));
    const tileW = Math.max(24, drawH * (sprLava.width / Math.max(1, sprLava.height)));
    g.beginPath();
    g.rect(x - 2, y - 8, w + 4, h + 10);
    g.clip();
    const bob = Math.sin(el * 4.2 + x * 0.04) * 1.4;
    for (let tx = x - 4; tx < x + w + 4; tx += tileW * 0.82) {
      const wave = Math.sin(el * 5.0 + tx * 0.08) * 1.1;
      g.drawImage(sprLava, tx, y - Math.max(4, drawH - h) + bob + wave, tileW, drawH);
    }
    // Subtle warm magma rim shimmer
    const glow = g.createLinearGradient(0, y - 10, 0, y + 8);
    glow.addColorStop(0, "rgba(255,210,80,0)");
    glow.addColorStop(0.55, "rgba(255,150,20," + (0.24 + 0.08 * Math.sin(el * 6)).toFixed(2) + ")");
    glow.addColorStop(1, "rgba(255,80,0,0)");
    g.fillStyle = glow;
    g.fillRect(x, y - 10, w, 18);
  } finally {
    g.restore();
  }
  return true;
};

// 3. Style flat grey stone-block pillars (s.k === 'pillar') & elevated stone ledges (s.k === 'g' with s.y < GY - 4) with Wave-2 block_stone tiles
let v33PillarHooked = false;
function v33DrawStoneBlock(s) {
  if (!s) return false;
  const isPillar = s.k === "pillar";
  const isElevatedGround = (s.k === "g") && (typeof GY === "number") && (s.y < GY - 4);
  if (!isPillar && !isElevatedGround) return false;
  const tile = (typeof SPR !== "undefined" && typeof SPR.pb === "function") ? SPR.pb("block_stone") : null;
  if (!tile || !(tile.width > 0) || !(tile.height > 0)) return false;
  const x = Math.round(s.x), y = Math.round(s.y), w = Math.max(16, Math.round(s.w)), h = Math.max(16, Math.round(s.h));
  const id = (typeof v33BiomeKey === "function" && typeof G !== "undefined") ? v33BiomeKey((typeof curSec === "function" && !G.inBonus) ? (curSec(x + w / 2) && curSec(x + w / 2).biome) : null) : "jungle";
  ctx.save();
  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(x - 2, y + h - 4, w + 6, 5);
    ctx.beginPath();
    ctx.rect(x - 1, y - 1, w + 2, h + 2);
    ctx.clip();
    const courseH = 30;
    const cols = Math.max(1, Math.round(w / 30));
    const cellW = w / cols;
    for (let yy = 0, row = 0; yy < h; yy += courseH, row++) {
      const ch = Math.min(courseH, h - yy);
      const stag = (row % 2) ? cellW * 0.35 : 0;
      for (let cx0 = -stag; cx0 < w; cx0 += cellW) {
        ctx.drawImage(tile, x + cx0 - 1, y + yy - 1, cellW + 2, ch + 2);
      }
      ctx.fillStyle = "rgba(18,12,8,0.26)";
      ctx.fillRect(x, y + yy + ch - 2, w, 2);
    }
    ctx.strokeStyle = "rgba(22,16,12,0.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "rgba(255,248,230,0.16)";
    ctx.fillRect(x + 1, y + 1, 3, h - 2);
    // Subtle carved top bevel (snow frost on ice_age, warm weathered rock bevel elsewhere — never a flat neon bar)
    const rimTop = id === "ice_age" ? "rgba(235,247,255,0.92)" : "rgba(218,198,162,0.45)";
    const rimSub = id === "ice_age" ? "rgba(175,210,238,0.75)" : "rgba(48,34,22,0.45)";
    ctx.fillStyle = rimSub;
    ctx.fillRect(x, y + 3, w, 3);
    ctx.fillStyle = rimTop;
    ctx.fillRect(x, y, w, 3);
  } finally {
    ctx.restore();
  }
  return true;
}
function v33HookPillars() {
  if (v33PillarHooked) return;
  if (typeof window !== "undefined" && typeof window.pbBlock === "function") {
    const prevPbBlock = window.pbBlock;
    window.pbBlock = function(s) {
      if (s && (s.k === "pillar" || (s.k === "g" && typeof GY === "number" && s.y < GY - 4))) {
        try { if (v33DrawStoneBlock(s)) return true; } catch (e) {}
      }
      return prevPbBlock.apply(this, arguments);
    };
    v33PillarHooked = true;
  }
}
try {
  const v33StepPrev = VIS.step;
  VIS.step = function() {
    if (!v33PillarHooked) v33HookPillars();
    return v33StepPrev.apply(this, arguments);
  };
  const v33BgPrev = VIS.bgFar;
  VIS.bgFar = function() {
    if (!v33PillarHooked) v33HookPillars();
    return v33BgPrev.apply(this, arguments);
  };
} catch (e) {}
