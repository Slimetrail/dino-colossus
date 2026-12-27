'use strict';
// ===== Dino Colossus: 2D side-scrolling platformer =====
// v27 (QA/Skeptic): delayed calls (Continue prompt, boss start, champion tune, beeps) run on the game clock: they freeze while the app is away (blurred or hidden).
const PT=[];let ptLast=performance.now();function pT(f,ms){PT.push({f,t:+ms||0})}
setInterval(()=>{const now=performance.now(),dt=now-ptLast;ptLast=now;if(typeof away==='function'&&away())return;if(typeof manualPaused!=='undefined'&&manualPaused)return;for(const x of PT.slice()){x.t-=dt;if(x.t<=0){PT.splice(PT.indexOf(x),1);try{x.f()}catch(e){console.error(e)}}}},16);
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),$=id=>document.getElementById(id);
const secLen=n=>SEC_L; // v33 (t2997u): each numbered level is one finite 5200-long section ending at its volcano
// v33 level numbering: 4 stages per world -> 1-1, 1-2, 1-3, 1-4, 2-1 ...
function fmtLvl(n){n=Math.max(1,n|0);return (Math.floor((n-1)/4)+1)+'-'+(((n-1)%4)+1)}
const LVL_DEN=5200/3000; // spawn density kept from v32 across the longer level
const JHOLD_MAX=14,JHOLD_LIFT=.0145;const T=30,GY=360,GRAV=.5,JV=-12.5,SPD=3.5,SEC_L=5200,CROWD=30,MAXB=30,CROWD_ADD=20; // t2983u: 30 + 20 = 50 humans per normal section (+66.7%)
// belly stages: 0 normal, 1 fat waddle (FAT_AT+ eaten), 2 rolling ball (ROLL_AT+ eaten)
const SPIT_NOEAT=60; // t2983u: frames a spat human cannot be re-eaten (~1 s, covers the whole air arc)
const FAT_AT=12,ROLL_AT=22,FAT_SPD=.72,FAT_JMP=.83,ROLL_JMP=.83,ROLL_MAX=2.3,ROLL_ACC=.09,ROLL_FRIC=.988,ROLL_CAP=11;
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),pickA=a=>a[Math.random()*a.length|0];
const PEOPLE=['🧍','🧍‍♀️','🧑','👧','👦','👩','👨','🧓'];
const DINOS=[{n:'Rexy',e:'🦖',h:0,t:'Carnivore'},{n:'Blue',e:'🦖',h:200,t:'Carnivore'},{n:'Rosie',e:'🦖',h:300,t:'Carnivore'},{n:'Bronto',e:'🦕',h:0,t:'Herbivore'},{n:'Sunny',e:'🦕',h:40,t:'Herbivore'},{n:'Purps',e:'🦕',h:250,t:'Herbivore'}];
const BIOMES_OLD=[{n:'Jungle',top:'#43a047',dirt:'#795548',tint:'#c8f7c5',d:['🌴','🌿','🌺']},{n:'Desert',top:'#e9c46a',dirt:'#c08a3e',tint:'#ffe8b0',d:['🌵','🏜️','🌵']},{n:'Snowy',top:'#f5fbff',dirt:'#90a4ae',tint:'#e3f2fd',d:['🌲','⛄','🌲']},{n:'Swamp',top:'#558b2f',dirt:'#4e342e',tint:'#b5c99a',d:['🍄','🌾','🐸']},{n:'Beach',top:'#ffe082',dirt:'#d7a86e',tint:'#b3e5fc',d:['🌴','⛱️','🐚']},{n:'City Outskirts',top:'#8bc34a',dirt:'#757575',tint:'#cfd8dc',d:['🏢','🏠','🌳']}];
const BIOMES=[{n:'Jungle',sky:'#5c94fc',top:'#5a9e2f',stone:'#a0612c',dark:'#5c3414',hill:'#3cb043',d:['fern','cycad','shroom','fern']},
 {n:'Swamp',sky:'#7fa8a0',top:'#4f6b2a',stone:'#5d4a2e',dark:'#2e2416',hill:'#4f7d3a',d:['shroom','fern','shroom','cycad']},
 {n:'Desert Badlands',sky:'#f0b878',top:'#d9a441',stone:'#c0703a',dark:'#7a3d18',hill:'#c98a4b',d:['cycad','bone','cycad','fern']},
 {n:'Ice Age',sky:'#a8d8ff',top:'#f2fbff',stone:'#8fa9bf',dark:'#4e6680',hill:'#e3f2fd',d:['bone','fern','bone','fern']},
 {n:'Beach',sky:'#6fc3ff',top:'#f6dc8a',stone:'#d1a463',dark:'#8a6534',hill:'#55c06a',d:['cycad','cycad','fern','bone']},
 {n:'Volcanic',sky:'#c4766a',top:'#5b5b5b',stone:'#3d3d3d',dark:'#1d1d1d',hill:'#6b4a4a',d:['bone','shroom','fern','cycad']}];
let W,H,S,VW,VH,OY,WY=0,portrait;
// landscape: zoomed-in view, ground band = bottom 30% of the screen (touch buttons live there)
const BIG_SPD=4.1,BIG_CHANCE=.5; // big people-eater: a bit faster than your 3.5 run; at most one per section, ~half the sections (never section 1)
const LVH=285,BVH=440,GBAND=.39; // v33 (t2997u): ground band = bottom 39% so the ground line sits cleanly above the bottom touch buttons
let ZK=0; // normal levels zoomed in (285 world px tall); boss fights zoom out (440) smoothly
function scr(){return window.DCVIEW?{w:DCVIEW.W,h:DCVIEW.H}:{w:innerWidth,h:innerHeight}}
function layout(){const v=scr();W=v.w;H=v.h;const dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';portrait=H>W;const hud=44,ctrl=portrait?150:0;
 view();
 if(!portrait){['bl','br','bj','bp'].forEach(i=>$(i).style.opacity=.55)}}
const EDGE=26;function edgeIn(){let l=0,r=0;const e=$('sap');if(e){const cs=getComputedStyle(e);l=parseFloat(cs.paddingLeft)||0;r=parseFloat(cs.paddingRight)||0}return {l:l/S+EDGE,r:r/S+EDGE}}
function view(){const hud=44,ctrl=portrait?150:0;if(portrait){VH=420;WY=0;S=W/448;OY=Math.max(hud,(H-ctrl-VH*S)/2)}else{VH=LVH+(BVH-LVH)*ZK;WY=GY-VH*(1-GBAND);S=H/VH;OY=0}VW=W/S}
const bossVW=()=>portrait?W/(W/448):W/(H/BVH);const AW=()=>G.arenaW||VW;
layout();addEventListener('resize',layout);
// ---- persistent ----
const LS=(()=>{let l=null;try{l=window.localStorage;if(l)l.getItem('__t')}catch(e){l=null}const mem={};if(!l)return mem;return new Proxy(mem,{get(o,k){if(typeof k!=='string')return undefined;try{const v=l.getItem(k);if(v!=null)return v}catch(e){}return o[k]},set(o,k,v){o[k]=String(v);try{l.setItem(k,String(v))}catch(e){}return true},deleteProperty(o,k){delete o[k];try{l.removeItem(k)}catch(e){}return true}})})(); // v25 (QA E2): probe with a READ so a full disk (setItem throws QuotaExceededError) still loads saves; only writes are wrapped; blocked -> in-memory
const DIFFS={easy:'EASY',medium:'MEDIUM',hard:'HARD'};let diff=DIFFS[LS.dinoColossus_Diff]?LS.dinoColossus_Diff:'medium';
// ---- v15 difficulty (see DIFFICULTY.md). Level keys easy/medium/hard and all saves are unchanged; only their meaning changed.
// Base values = the v14 'hard' settings. D = 1 (easy), 2 (medium), 8 (hard). Ramp: within each 5-section stretch before a boss,
// Dx = D*(1+0.4*p), p = 0 on the first section after a boss .. 1 on the boss-approach section (resets after every boss).
const DMUL={easy:1,medium:2,hard:8};
const rampP=n=>((Math.max(1,n)-1)%5)/4;
function Dbase(){return DMUL[G&&G.diff]||1}
function Dx(n){return Dbase()*(1+.4*rampP(n==null?(G.cur||1):n))}
const DK={
 rate:x=>Math.pow(x,.6),                       // spawn counts / spawn frequency: 2x->1.52, 8x->3.48 (8x ramped 11.2 -> 4.26)
 spd:x=>Math.min(1.7,Math.pow(x,.25)),         // enemy/boulder/lava speed: 2x->1.19, 8x->1.68, capped 1.7 (dino runs 3.5)
 bossSpd:x=>Math.min(1.5,Math.pow(x,.2)),      // boss move speed on top of the old hard curve: 1.15, 1.5 cap
 bossHP:x=>Math.pow(x,.4),                     // boss HP: 2x->1.32, 8x->2.30
 bad:x=>Math.min(.6,.35*Math.pow(x,.3)),       // chance a ? block is a bad surprise: .35 / .43 / .6 cap
 throwEvery:x=>Math.max(.9,2.3/Math.pow(x,.5)),// seconds between boss weapon throws: 2.3 / 1.63 / .9 floor
 throwT:x=>Math.max(40,Math.round(64/Math.pow(x,.25))), // frames a throw is in the air (reaction window): 64 / 54 / 40 floor (0.67 s)
 extra:x=>Math.min(2,Math.floor(Math.log2(x)+1e-9)) // extra simultaneous boss throws / challenge level: 0 / 1 / 2
};
// v22 (Jeremy: "on hard reduce the spear guys, there are too many"): Hard multiplier .35. Easy/Medium unchanged.
// v23 (Jeremy: "increase the spear people by 20 percent ... in hard"): .35 x 1.2 = .42.
const RANGER_MUL={hard:.35*1.2};
// v23 (Jeremy: "decrease the rolling rocks by 30 percent in hard"): Hard rolling boulders spawn 30% less often (gap / .7). Falling meteor rocks unchanged.
const BOULDER_MUL={hard:.7};
// v24 (QA: round(base x .42) gave s2/s3 = 3 and s9/s10 = 9): Hard = round(v22 value x 1.2) per section, v22 value = round(base x .35).
function rangerN(n,RT){const b=Math.min(5,1+(n>>1))*RT;if(G&&G.diff=='hard')return Math.min(12,Math.round(Math.round(b*.35)*1.2));return Math.min(12,Math.round(b*(RANGER_MUL[G&&G.diff]||1)))}
function thrCfg(){const x=Dbase();return {every:DK.throwEvery(x),T:DK.throwT(x)}}
if(LS.dinoColossus_Best&&!LS.dinoColossus_Best_hard)LS.dinoColossus_Best_hard=LS.dinoColossus_Best;
const bestKey=()=>'dinoColossus_Best_'+diff;
// ---- Top 10 per difficulty (arcade initials) ----
const topKey=d=>'dinoColossus_Top10_'+d;
function loadTop(d){let a;try{a=JSON.parse(LS[topKey(d)]||'[]')}catch(e){a=[]}if(!Array.isArray(a))a=[];const ok=v=>Number.isFinite(v)&&v>=0&&v<1e9;
 return a.filter(e=>e&&typeof e.i==='string'&&/^[A-Z]{3}$/.test(e.i)&&ok(e.s)).map(e=>({i:e.i,s:Math.round(e.s),sec:+e.sec||0,v:+e.v||0,dn:+e.dn||0,t:+e.t||0})).sort((x,y)=>y.s-x.s||x.t-y.t).slice(0,10)}
function saveTop(d,t){try{LS[topKey(d)]=JSON.stringify(t)}catch(e){}}
for(const d of Object.keys(DIFFS)){if(!LS[topKey(d)]){const ob=+LS['dinoColossus_Best_'+d]||0;saveTop(d,ob>0?[{i:'YOU',s:ob,sec:0,dn:0,t:1}]:[])}}
function qualifies(d,sc){const t=loadTop(d);return sc>0&&(t.length<10||sc>t[t.length-1].s)}
function insertTop(d,e){e.t=e.t||Date.now();const t=loadTop(d);t.push(e);t.sort((x,y)=>y.s-x.s||x.t-y.t);const r=t.slice(0,10);saveTop(d,r);const k=r.findIndex(q=>q.t===e.t&&q.s===e.s&&q.i===e.i);if(r[0])try{LS['dinoColossus_Best_'+d]=Math.max(+LS['dinoColossus_Best_'+d]||0,r[0].s)}catch(_){}return k}
function topBest(d){const t=loadTop(d);return t.length?t[0].s:0}
function boardHTML(d,hi,title,sub){const t=loadTop(d),rows=[];for(let k=0;k<10;k++){const e=t[k];rows.push('<tr class="'+(e&&k===hi?'new':'')+(e?'':' empty')+'"><td>'+(k+1)+'</td><td>'+(e?e.i:'---')+'</td><td>'+(e?e.s:'-')+'</td><td>'+(e&&e.sec?e.sec:'-')+'</td><td>'+(e&&e.sec?e.v:'-')+'</td></tr>')}
 return '<div class="tpanel" data-d="'+d+'"><div class="thead"><span class="ttl">'+(title||'🏆 TOP 10')+'</span><span class="tabs">'+Object.keys(DIFFS).map(k=>'<button type="button" data-d="'+k+'" aria-pressed="'+(k===d)+'" class="'+(k===d?'on':'')+'">'+DIFFS[k][0]+DIFFS[k].slice(1).toLowerCase()+'</button>').join('')+'</span></div>'
  +(sub?'<div class="tsub">'+sub+'</div>':'')+'<div class="twrap"><table class="top"><thead><tr><th>#</th><th>NAME</th><th>SCORE</th><th>LEVEL</th><th>🌋 PEOPLE</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div></div>'}
let best=topBest(diff),snd=LS.dinoColossus_Snd!=='0',pick=clampPick(LS.dinoColossus_Dino),gems=+LS.dinoColossus_Diamonds||0;
function clampPick(v){const n=Math.floor(+v);return Number.isFinite(n)?Math.max(0,Math.min(DINOS.length-1,n)):0} // QA: clamp saved dino to [0, starters-1]
function safeObj(raw,def){let o;try{o=JSON.parse(raw||'null')}catch(e){o=null}return o&&typeof o==='object'&&!Array.isArray(o)?o:def} // QA: corrupt/null/wrong-type saves fall back to defaults
let unl=safeObj(LS.dinoColossus_Unlocks,{}),stats=Object.assign({eaten:0,erupts:0},safeObj(LS.dinoColossus_Stats,{}));
const POWERS={speed:{e:'⚡',n:'Speed Boost',how:'eat 25 people (total)'},big:{e:'🍔',n:'Big Belly',how:'do 4 volcano eruptions (total)'},flame:{e:'🔥',n:'Flame Breath',how:'collect 5 💎 or beat the first boss'}};
// ---- sound ----
let AC;function ac(){return AC=AC||new (window.AudioContext||window.webkitAudioContext)()}
function beep(f,d=.12,t='square',s=0,v=.08){if(!snd)return;try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=t;o.frequency.value=f;if(s)o.frequency.linearRampToValueAtTime(s,a.currentTime+d);g.gain.value=v;g.gain.linearRampToValueAtTime(0,a.currentTime+d);o.connect(g).connect(VIS.sfxOut()||a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
function boomSnd(n){if(!snd)return;try{const a=ac(),t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(28,t+1);g.gain.setValueAtTime(.35+n*.02,t);g.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(g).connect(VIS.sfxOut()||a.destination);o.start();o.stop(t+1.1);
 const b=a.createBuffer(1,a.sampleRate*.9,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);const ns=a.createBufferSource(),f=a.createBiquadFilter(),ng=a.createGain();f.type='lowpass';f.frequency.value=600;ng.gain.value=.3;ns.buffer=b;ns.connect(f).connect(ng).connect(VIS.sfxOut()||a.destination);ns.start()}catch(e){}
 pT(()=>beep(300,.45,'sine',1500),250);pT(()=>beep(1500,.12,'sine',200),700);pT(()=>{beep(90,.5,'sawtooth',60);beep(95,.5,'square',55)},820)}
function barfSnd(){beep(220,.5,'sawtooth',70);pT(()=>beep(160,.25,'square',300),250)}
// ---- input ----
const keys={},btn={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if([' ','arrowup','arrowdown'].includes(e.key.toLowerCase()))e.preventDefault()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
// WO-DC-V31-1-CONTROLS: hold buttons track each pointer/touch/mouse press by id, so multi-touch keeps a hold until its own finger lifts,
// and every release path (up, cancel, lost capture, leaving the button, window-level up/cancel, blur, hidden tab) clears it: no sticky keys.
const btnPtrs={l:new Set(),r:new Set(),j:new Set()};
function syncBtnW2(){for(const k in btnPtrs)btn[k]=btnPtrs[k].size?1:0}
function clearBtnW2(){for(const k in btnPtrs)btnPtrs[k].clear();syncBtnW2()}
function releasePtrW2(id){let hit=false;for(const k in btnPtrs)if(btnPtrs[k].delete(id))hit=true;if(hit)syncBtnW2()}
[['bl','l'],['br','r'],['bj','j']].forEach(([id,k])=>{const b=$(id),hold=btnPtrs[k];
 const down=id=>hold.add(id),up=id=>releasePtrW2(id);
 // Pointer Events (touch, pen and mouse all arrive here in modern browsers). Capture keeps the release coming back to this button.
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType!=='mouse'&&e.width>90&&e.height>90)return;if(e.pointerType==='mouse'&&e.button!==0)return;try{b.setPointerCapture(e.pointerId)}catch(_){}down('p'+e.pointerId);syncBtnW2()});
 // A touch pointer ending also drops this button's touch ids (the same finger is tracked as both 'p' and 't'),
 // so a pointercancel without a matching touchcancel cannot leave the hold stuck; another finger still down keeps its own 'p' id.
 const dropTouchIds=()=>{for(const id of [...hold])if(id[0]==='t')hold.delete(id)};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,e=>{up('p'+e.pointerId);if(e.pointerType!=='mouse')dropTouchIds();syncBtnW2()}));
 addEventListener('pointercancel',e=>{if(e.pointerType!=='mouse'){dropTouchIds();syncBtnW2()}});
 // Sliding off the button releases that pointer's hold (same as before).
 b.addEventListener('pointerleave',e=>up('p'+e.pointerId));
 // Touch Events too: ids are kept apart ('t'), and released by touchend/touchcancel on the button or anywhere on the window.
 b.addEventListener('touchstart',e=>{for(const t of e.changedTouches)down('t'+t.identifier);syncBtnW2()},{passive:true});
 ['touchend','touchcancel'].forEach(ev=>b.addEventListener(ev,e=>{for(const t of e.changedTouches)up('t'+t.identifier)}));
 // Mouse Events too (for engines without Pointer Events); a right/middle click never starts a hold.
 b.addEventListener('mousedown',e=>{if(e.button===0){down('m');syncBtnW2()}});
 ['mouseup','mouseleave'].forEach(ev=>b.addEventListener(ev,()=>up('m')));
});
// Window-level fallbacks: a finger/cursor lifted or canceled anywhere releases its hold, so nothing sticks.
addEventListener('pointerup',e=>releasePtrW2('p'+e.pointerId));addEventListener('pointercancel',e=>releasePtrW2('p'+e.pointerId));
addEventListener('mouseup',()=>releasePtrW2('m'));
addEventListener('touchend',e=>{for(const t of e.changedTouches)releasePtrW2('t'+t.identifier)},{passive:true});addEventListener('touchcancel',e=>{for(const t of e.changedTouches)releasePtrW2('t'+t.identifier)},{passive:true});
addEventListener('blur',clearBtnW2);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearBtnW2()});
$('ba').addEventListener('pointerdown',e=>{e.preventDefault();useAtk()});
$('bp').addEventListener('pointerdown',e=>{e.preventDefault();usePower()});
$('bs').onclick=()=>{const ks=Object.keys(POWERS).filter(k=>unl[k]);if(ks.length){G.pwSel=ks[(ks.indexOf(G.pwSel)+1)%ks.length];updPw()}};
$('snd').onclick=()=>{snd=!snd;LS.dinoColossus_Snd=snd?1:0;$('snd').textContent=snd?'🔊':'🔇';$('snd').classList.toggle('dc-snd-off',!snd)};$('snd').textContent=snd?'🔊':'🔇';$('snd').classList.toggle('dc-snd-off',!snd);
// ---- menu ----
function renderPick(){$('dinos').innerHTML=DINOS.map((d,i)=>'<button type="button" data-i="'+i+'" aria-pressed="'+(i==pick)+'" style="border-color:'+(i==pick?'#fff':'transparent')+'"><img src="'+((SPR.pbThumb&&SPR.pbThumb(i))||SPR.dino[i][0].toDataURL())+'" width="40" height="40" draggable="false" style="image-rendering:pixelated;display:block;pointer-events:none"></button>').join('');$('dname').textContent=DINOS[pick].n+' · '+DINOS[pick].t+''}
function choose(e){const b=e.target.closest&&e.target.closest('button[data-i]');if(!b)return;e.preventDefault();const i=+b.dataset.i;if(i!==pick){pick=i;try{LS.dinoColossus_Dino=pick}catch(_){}}renderPick()}
$('dinos').addEventListener('click',choose);$('dinos').addEventListener('pointerup',choose);
function showPowers(){if(!unl||typeof unl!=='object')unl={};$('powers').innerHTML=Object.entries(POWERS).map(([k,p])=>'<div>'+(unl[k]?p.e+' <b>'+p.n+'</b> ✅ unlocked':'🔒 '+p.n+': '+p.how)+'</div>').join('')}
function renderDiff(){document.querySelectorAll('#diffs button').forEach(b=>{const on=b.dataset.d===diff;b.setAttribute('aria-pressed',on);b.style.borderColor=on?'#fff':'transparent';b.style.background=on?'#2e7d32':'#0004'});best=topBest(diff);$('best').textContent=best;$('bestd').textContent=DIFFS[diff]}
$('diffs').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b)return;diff=b.dataset.d;LS.dinoColossus_Diff=diff;renderDiff()});
renderPick();showPowers();renderDiff();pT(renderCont,0);
let _confirmCb=null,_confirmCancel=null;
function dcConfirmReplaceRun(title,msgText,onYes,onNo){
 const ov=$('confirmRun');
 if(!ov){if(onYes)onYes();return}
 $('confirmRunT').textContent=title||'Replace saved run?';
 $('confirmRunMsg').textContent=msgText||'Your saved checkpoint will be erased.';
 _confirmCb=onYes||null;_confirmCancel=onNo||null;
 ov.classList.remove('hide');
}
window.dcConfirmReplaceRun=dcConfirmReplaceRun;
if($('confirmRunYes'))$('confirmRunYes').onclick=()=>{$('confirmRun').classList.add('hide');const f=_confirmCb;_confirmCb=_confirmCancel=null;if(f)f()};
if($('confirmRunNo'))$('confirmRunNo').onclick=()=>{$('confirmRun').classList.add('hide');const f=_confirmCancel;_confirmCb=_confirmCancel=null;if(f)f()};
$('go').onclick=()=>{if(loadRun()){dcConfirmReplaceRun('Start a new game?','Your saved checkpoint will be erased.',()=>{clearRun();start()})}else{clearRun();start()}};$('cont').onclick=()=>{const sv=loadRun();if(sv)start(sv);else renderCont()};$('howb').onclick=()=>{showPowers();$('how').classList.remove('hide')};$('howx').onclick=()=>{stopRead();$('how').classList.add('hide')};
function showPicker(){$('end').classList.add('hide');$('champ').classList.add('hide');$('quitq').classList.add('hide');renderCont();$('board').classList.add('hide');renderPick();renderDiff();$('start').classList.remove('hide')}
// ---- read to me (Web Speech API, works offline with the phone's built-in voice) ----
const SS=window.speechSynthesis;let rdOn=false;
function pickVoice(){if(!SS)return null;const vs=SS.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return null;
 const sc=v=>(v.localService?10:0)+(/en[-_]US/i.test(v.lang)?3:0)+(/samantha|karen|moira|tessa|zira|aria|jenny|female|google us english|en-us-x-.*-local/i.test(v.name)?4:0)+(v.default?1:0);return vs.slice().sort((a,b)=>sc(b)-sc(a))[0]}
function readLines(){return [...document.querySelectorAll('#how [data-say]')].map(e=>({e,t:e.dataset.say}))}
function setRd(on){rdOn=on;$('readb').classList.toggle('hide',on);$('stopb').classList.toggle('hide',!on);if(!on)document.querySelectorAll('#how .reading').forEach(e=>e.classList.remove('reading'))}
function stopRead(){if(SS)try{SS.cancel()}catch(e){}setRd(false)}
function readAloud(){if(!SS){$('readmsg').textContent='Sorry, this phone cannot read out loud.';return}stopRead();const ls=readLines(),v=pickVoice();setRd(true);
 ls.forEach((o,k)=>{const u=new SpeechSynthesisUtterance(o.t);u.rate=.85;u.pitch=1.1;u.lang=v?v.lang:'en-US';if(v)u.voice=v;
  u.onstart=()=>{document.querySelectorAll('#how .reading').forEach(e=>e.classList.remove('reading'));o.e.classList.add('reading');try{o.e.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}};
  if(k==ls.length-1){u.onend=()=>setRd(false);u.onerror=()=>setRd(false)}SS.speak(u)})}
if(SS&&SS.addEventListener)SS.addEventListener('voiceschanged',()=>{});
function say(t){if(!SS||!snd||rdOn)return;try{SS.cancel();const u=new SpeechSynthesisUtterance(t),v=pickVoice();u.rate=.85;u.pitch=1.1;u.lang=v?v.lang:'en-US';if(v)u.voice=v;SS.speak(u)}catch(e){}}
$('readb').onclick=readAloud;$('stopb').onclick=stopRead;if(!SS)$('readb').classList.add('hide');
// ---- world ----
let G={running:false};
const carn=()=>!DINOS[pick]||DINOS[pick].t!=='Herbivore'; // Wave 2: Carnivore (Rexy/Blue/Rosie) vs Herbivore (Bronto/Sunny/Purps) are distinct diets
const herb=()=>!carn();
const CRIT=[{k:'liz',w:28,h:10,s:2},{k:'dodo',w:16,h:16,s:2},{k:'mammoth',w:30,h:20,s:2.5},{k:'bug',w:16,h:14,s:2}];
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function near(x){return G.solids.filter(s=>s.x<x+300&&s.x+s.w>x-300)}
function moveBody(b){b.hitWall=0;b.bonk=null;const x0=b.x;let ss=near(x0);
 if(Math.abs(b.vx)>100||b.w>250){const lo=Math.min(x0,x0+b.vx)-300,hi=Math.max(x0,x0+b.vx)+Math.max(300,b.w);ss=G.solids.filter(s=>s.x<hi&&s.x+s.w>lo)}
 const hx=s=>b.x<s.x+s.w&&b.x+b.w>s.x,E=.001;
 // Restore slight floor penetration before treating any overlap as a side wall.
 let sunk=null;
 for(const s of ss){if(s.k==='wall'||!ov(b,s))continue;const depth=b.y+b.h-s.y;
  if(depth>0&&(depth<=Math.min(8,b.h/2)||b.on===s)&&(!sunk||s.y<sunk.y))sunk=s}
 if(sunk)b.y=sunk.y-b.h;
 b.x+=b.vx;
 for(let pass=0;pass<3;pass++){let changed=false;
  for(const s of ss){
   let hit=ov(b,s);
   if(!hit&&pass===0&&b.vx&&b.y<s.y+s.h&&b.y+b.h>s.y){
    hit=(b.vx>0&&x0+b.w<=s.x&&b.x>=s.x+s.w)||(b.vx<0&&x0>=s.x+s.w&&b.x+b.w<=s.x)}
   if(!hit)continue;
   if(s.k==='wall'){b.x=(b.x+b.w/2<s.x+s.w/2)?s.x-b.w:s.x+s.w;b.hitWall=1;changed=true;continue}
   const wasAcross=x0<s.x+s.w&&x0+b.w>s.x;
   // Growing upward into an overhead block is a ceiling collision, not a side wall.
   if(wasAcross&&b.y>=s.y&&b.y<s.y+s.h&&b.y+b.h>s.y+s.h)continue;
   if(x0+b.w<=s.x)b.x=s.x-b.w;
   else if(x0>=s.x+s.w)b.x=s.x+s.w;
   else {const left=b.x+b.w-s.x,right=s.x+s.w-b.x;b.x=left<=right?s.x-b.w:s.x+s.w}
   b.hitWall=1;changed=true;
  }
  if(!changed)break;
 }
 const top0=b.y,feet0=b.y+b.h;
 b.vy=Math.min(b.vy+GRAV,12);b.y+=b.vy;b.on=null;
 // Resolve all vertical contacts together so landing cannot turn into a ceiling hit.
 if(b.vy>=0){
  let floor=null;
  for(const s of ss){if(s.k==='wall'||!hx(s))continue;
   if(feet0<=s.y+E&&b.y+b.h>s.y){if(!floor||s.y<floor.y)floor=s}}
  if(!floor)for(const s of ss){if(s.k==='wall'||!ov(b,s))continue;
   if(b.y<s.y){if(!floor||s.y<floor.y)floor=s}
   else if(b.y+b.h>s.y+s.h){b.y=s.y+s.h}}
  if(floor){b.y=floor.y-b.h;b.vy=0;b.on=floor}
 }else{
  let ceil=null;
  for(const s of ss){if(s.k==='wall'||!hx(s))continue;
   if((top0>=s.y+s.h-E&&b.y<s.y+s.h)||ov(b,s)){
    if(!ceil||s.y+s.h>ceil.y+ceil.h)ceil=s}}
  if(ceil){b.y=ceil.y+ceil.h;b.vy=0;b.bonk=ceil;
   // A ceiling correction must never push the body through the floor below it.
   let floor=null;for(const s of ss)if(s.k!=='wall'&&s!==ceil&&ov(b,s)&&feet0<=s.y+E){if(!floor||s.y<floor.y)floor=s}
   if(floor){b.y=floor.y-b.h;b.on=floor}}
 }
}
function groundTop(x){let t=null;for(const s of G.solids)if(s.k=='g'||s.k=='arena'){if(x>=s.x&&x<=s.x+s.w&&(t==null||s.y<t))t=s.y}return t}
function solidBelow(x,y){return G.solids.some(s=>x>=s.x&&x<=s.x+s.w&&y>=s.y-2&&y<=s.y+8)}
function addGround(x,w,top){G.solids.push({x,y:top,w,h:800,k:'g'})}
function genSection(n,x0){let b=BIOMES[(Math.max(1,n|0)-1)%BIOMES.length];G.lastBiome=b.n; // EGL-65: one fixed place per level, same every play
 const DX=Dx(n),RT=DK.rate(DX),SP=DK.spd(DX),SL=secLen(n),bIdx=(Math.max(1,n|0)-1)%BIOMES.length;
 const sec={n,x0,L:SL,biome:b,biomeIdx:bIdx,goal:3+Math.min(5,n>>1),ate:0,pits:[],steps:[],eggSpots:[]};
 let x=x0,lastTop=GY;const end=x0+SL,diff=Math.min(1,n/8);
 const flat=(w,extra)=>{const s={x,y:GY,w,h:800,k:'g',...(extra||{})};G.solids.push(s);const g={x,w,top:GY,...(extra||{})};x+=w;lastTop=GY;return g};
 const addStep=(w,h,mat,extra)=>{const s={x,y:GY-h,w,h:800+h,k:'g',mat,...(extra||{})};G.solids.push(s);sec.steps.push({x,w,h});const g={x,w,top:GY-h,mat,...(extra||{})};x+=w;lastTop=GY-h;return g};
 const addPlat=(px,py,pw,mat,extra)=>{const cy=Math.max(GY-142,py);const s={x:px,y:cy,w:pw,h:18,k:'p',mat,...(extra||{})};G.solids.push(s);return {x:px,w:pw,top:cy,mat,upper:true,...(extra||{})}};
 const addBlocks=(bx,by,count,withCracked)=>{const cy=Math.max(GY-132,by);for(let i=0;i<count;i++){const k=withCracked&&i===1?'cr':(i===1?'q':'brick');if(k==='cr')cracked=false;G.solids.push({x:bx+i*T,y:cy,w:T,h:T,k,item:null})}};
 const grounds=[],vols=[]; // v33: no mid-level volcano slot at all; the one volcano is the level-end goal below
 let cracked=n>1&&Math.random()<.55,chunk=0;
 grounds.push(flat(n==1?T*12:T*6));
 const runX=end-260-T*9; // v33: clean flat landing runway in front of the end volcano
 while(x<end-T*16&&x<runX){
  chunk++;const r=Math.random();
  if(bIdx===0){
   // 1. JUNGLE: Dual-height chained canopy log routes (GY-102 -> GY-158) + log hurdles (safe floor vs faster upper vine-stone egg route)
   if(chunk%3===1){
    const g=flat(T*11);grounds.push(g);
    const p1=addPlat(g.x+T*1.5,GY-102,T*3.5,'canopy');grounds.push(p1);
    const p2=addPlat(g.x+T*5.8,GY-158,T*3.8,'canopy');grounds.push(p2);
    sec.eggSpots.push({x:p2.x+p2.w/2,y:p2.top-26,kind:'upper'});
    G.solids.push({x:g.x+T*5,y:GY-54,w:T*1.6,h:54,k:'log'});sec.steps.push({x:g.x+T*5,w:T*1.6,h:54,obst:1});
   }else if(r<.42){
    const g=flat(T*8);grounds.push(g);
    G.solids.push({x:g.x+T*2.5,y:GY-56,w:T*1.8,h:56,k:'log'});sec.steps.push({x:g.x+T*2.5,w:T*1.8,h:56,obst:1});
    sec.eggSpots.push({x:g.x+T*3.4,y:GY-112,kind:'arc'});
    addBlocks(g.x+T*4.8,GY-116,3,cracked);
   }else if(r<.68){
    const w=T*2;sec.pits.push({x,w});sec.eggSpots.push({x:x+w/2,y:GY-94,kind:'pit'});x+=w;grounds.push(flat(T*RI(4,6)));
   }else{
    const g=flat(T*9);grounds.push(g);
    const p1=addPlat(g.x+T*2,GY-106,T*4,'canopy');grounds.push(p1);
    sec.eggSpots.push({x:p1.x+p1.w/2,y:p1.top-26,kind:'arc'});
   }
  }else if(bIdx===1){
   // 2. SWAMP: Stepping-stone boardwalk islands over wider pits (2-3T) + slow bog patches rewarding timed short-hop cadence
   if(chunk%3===1){
    const w1=T*(Math.random()<.45?3:2);sec.pits.push({x,w:w1});x+=w1;
    const isl=addStep(T*3,24,'boardwalk');grounds.push(isl);
    sec.eggSpots.push({x:isl.x+isl.w/2,y:isl.top-52,kind:'pit'});
    const w2=T*2;sec.pits.push({x,w:w2});x+=w2;
    grounds.push(flat(T*4));
   }else if(r<.52){
    const g1=flat(T*3);grounds.push(g1);
    const bog=flat(T*5,{mat:'bog',bog:true});grounds.push(bog);
    const p1=addPlat(bog.x+T*1,GY-98,T*3,'boardwalk');grounds.push(p1);
    sec.eggSpots.push({x:p1.x+p1.w/2,y:p1.top-26,kind:'upper'});
    grounds.push(flat(T*3));
   }else{
    const g=flat(T*8);grounds.push(g);
    addBlocks(g.x+T*2,GY-116,3,cracked);
    sec.eggSpots.push({x:g.x+T*3.5,y:GY-154,kind:'pocket'});
   }
  }else if(bIdx===2){
   // 3. DESERT BADLANDS: Tall terraced 30/60/90 sandstone mesa stair-climbs + long downhill sprint-leaps with rolling boulders
   if(chunk%3===1){
    const m1=addStep(T*3,30,'mesa');grounds.push(m1);
    const m2=addStep(T*3,60,'mesa');grounds.push(m2);
    const m3=addStep(T*4,90,'mesa');grounds.push(m3);
    sec.eggSpots.push({x:m3.x+m3.w/2,y:m3.top-42,kind:'upper'});
    const run=flat(T*7);grounds.push(run);
    G.boulders.push({x:m3.x+m3.w-18,y:m3.top-30,w:28,h:28,vx:-2.6*SP,vy:0,a:0,on:0});
   }else if(r<.48){
    const m1=addStep(T*4,56,'mesa');grounds.push(m1);
    const w=T*2;sec.pits.push({x,w});sec.eggSpots.push({x:x+w/2,y:GY-108,kind:'pit'});x+=w;
    grounds.push(flat(T*5));
   }else{
    const g=flat(T*8);grounds.push(g);
    addBlocks(g.x+T*2,GY-118,3,cracked);
    sec.eggSpots.push({x:g.x+T*3.5,y:GY-156,kind:'pocket'});
   }
  }else if(bIdx===3){
   // 4. ICE AGE: Low-friction ice shelves (s.ice gentle momentum slide) with wider forgiving landings and high-arc snowdrift hops
   if(chunk%3===1){
    const g=flat(T*11,{mat:'ice',ice:true});grounds.push(g);
    const p1=addPlat(g.x+T*1.8,GY-94,T*3.6,'ice',{ice:true});grounds.push(p1);
    const p2=addPlat(g.x+T*6.0,GY-150,T*3.8,'ice',{ice:true});grounds.push(p2);
    sec.eggSpots.push({x:p2.x+p2.w/2,y:p2.top-26,kind:'upper'});
   }else if(r<.48){
    const w=T*2;sec.pits.push({x,w});sec.eggSpots.push({x:x+w/2,y:GY-106,kind:'pit'});x+=w;
    const land=flat(T*6,{mat:'ice',ice:true});grounds.push(land);
   }else{
    const g=flat(T*8,{mat:'ice',ice:true});grounds.push(g);
    addBlocks(g.x+T*2,GY-116,3,cracked);
    sec.eggSpots.push({x:g.x+T*3.5,y:GY-154,kind:'pocket'});
   }
  }else if(bIdx===4){
   // 5. BEACH: Split high driftwood pier-deck vs low undulating tidal-rock routes (eggs on the riskier upper deck)
   if(chunk%3===1){
    const g1=flat(T*3);grounds.push(g1);
    const t1=addStep(T*3,24,'tidal');grounds.push(t1);
    const t2=addStep(T*3,42,'tidal');grounds.push(t2);
    const g2=flat(T*3);grounds.push(g2);
    const pier=addPlat(g1.x+T*1.5,GY-124,T*8.5,'pier');grounds.push(pier);
    sec.eggSpots.push({x:pier.x+pier.w/2,y:pier.top-28,kind:'upper'});
   }else if(r<.46){
    const w=T*2;sec.pits.push({x,w});x+=w;
    const pier=addPlat(x-T*2.5,GY-102,T*3,'pier');grounds.push(pier);
    sec.eggSpots.push({x:pier.x+pier.w/2,y:pier.top-26,kind:'pit'});
    grounds.push(flat(T*5));
   }else{
    const g=flat(T*8);grounds.push(g);
    addBlocks(g.x+T*2,GY-118,3,cracked);
    sec.eggSpots.push({x:g.x+T*3.5,y:GY-156,kind:'pocket'});
   }
  }else{
   // 6. VOLCANIC: Tight obsidian-slab precision hops + rhythmic geyser/ember timings climbing into boss arenas
   if(chunk%3===1){
    const w1=T*2;sec.pits.push({x,w:w1});x+=w1;
    const ob1=addStep(T*2.6,34,'obsidian');grounds.push(ob1);
    const w2=T*2;sec.pits.push({x,w:w2});x+=w2;
    const ob2=addStep(T*2.8,64,'obsidian');grounds.push(ob2);
    sec.eggSpots.push({x:ob2.x+ob2.w/2,y:ob2.top-36,kind:'pit'});
    const safe=flat(T*4);grounds.push(safe);
    if(!G.haz32)G.haz32=[];
    G.haz32.push({k:'geyser',x:safe.x+T*1.5,w:24,ph:(chunk*47)%200,sec:n});
   }else if(r<.5){
    const g=flat(T*9);grounds.push(g);
    const obP=addPlat(g.x+T*2.5,GY-116,T*3.5,'obsidian');grounds.push(obP);
    sec.eggSpots.push({x:obP.x+obP.w/2,y:obP.top-28,kind:'upper'});
    if(!G.haz32)G.haz32=[];
    G.haz32.push({k:'geyser',x:g.x+T*6.8,w:24,ph:(chunk*73)%200,sec:n});
   }else{
    const g=flat(T*8);grounds.push(g);
    addBlocks(g.x+T*2,GY-118,3,cracked);
    sec.eggSpots.push({x:g.x+T*3.5,y:GY-156,kind:'pocket'});
   }
  }
 }
 for(const q of sec.pits)if(q.x+q.w>runX-T){addGround(q.x,q.w,GY);grounds.push({x:q.x,w:q.w,top:GY})}sec.pits=sec.pits.filter(q=>q.x+q.w<=runX-T); // v33: no pits on the runway before the end volcano
 {const g=flat(end-x+T);grounds.push(g);G.vols.push({x:end-260,y:GY,w:T*4,end:1,sec:n})} // v33 (t2998u): the volcano sits at the TRUE END of this finite level
 const gs=grounds.filter(g=>g.w>=T*2&&g.x>x0+(n==1?T*6:0));
 const onG=(w,h)=>{const g=pickA(gs);return {x:R(g.x+4,g.x+g.w-w-4),y:g.top-h}};
 for(let i=0;i<Math.round(CROWD*LVL_DEN);i++){const p=onG(18,26);G.people.push({...p,w:18,h:26,vx:0,vy:0,e:pickA(PEOPLE),v:RI(0,5)})}
 // WO-DC-V32-HUMANS-SPIT-DANGER (Jeremy t2983u): +50-75% more humans, in loose clusters of 2-4 on the ground and on platforms/steps
 {let left=Math.round(CROWD_ADD*LVL_DEN);const gp=gs.filter(g=>g.w>=T*2);while(left>0&&gp.length){const g=pickA(gp),k=Math.min(left,RI(2,4)),cx=R(g.x+6,Math.max(g.x+6,g.x+g.w-24));
   for(let j=0;j<k;j++){const x=Math.max(g.x+3,Math.min(g.x+g.w-21,cx+(j-(k-1)/2)*24+R(-3,3)));G.people.push({x,y:g.top-26,w:18,h:26,vx:0,vy:0,e:pickA(PEOPLE),v:RI(0,5)})}left-=k}}
 spawnHaz32(sec,grounds);
 for(let i=0;i<RI(7,10);i++){const c=pickA(CRIT),p=onG(c.w,c.h);G.critters.push({...p,w:c.w,h:c.h,k:c.k,sc:c.s,vx:pickA([-.5,.5]),vy:0})}
 for(let i=0;i<Math.min(24,Math.round((5+Math.min(6,n))*RT*LVL_DEN));i++){const p=onG(26,22);G.littles.push({...p,w:26,h:22,vx:-.8*SP,vy:0,c:RI(0,3)})}
 for(let i=0;i<rangerN(n,RT);i++){const p=onG(24,34);if(p.x>x0+T*12)G.rangers.push({...p,w:24,h:34,vx:.8*SP,vy:0,stun:0,sp:SP})}
 const gsB=gs.filter(g=>g.top>=GY-1&&g.w>=T*4);for(let i=0;i<(n>1&&Math.random()<BIG_CHANCE?1:0);i++){const gg=pickA(gsB.length?gsB:gs),p={x:R(gg.x+4,gg.x+Math.max(8,gg.w-60)),y:gg.top-60};if(p.x>x0+T*16)G.bigs.push({...p,w:56,h:60,vx:-.6,vy:0,f:-1,chomp:0,ate:0,bcd:0})}
 for(let i=0;i<10;i++){const g=pickA(gs);G.pel.push({x:R(g.x+10,g.x+g.w-10),y:g.top-70})}
 if(Math.random()<.35){const g=pickA(gs);G.gemsW.push({x:g.x+g.w/2,y:g.top-60})}
 for(let i=0;i<28;i++)G.deco.push({x:R(x0,end),e:pickA(b.d),s:pickA([2,3])});for(let i=0;i<5;i++){const gg=pickA(gs.filter(q=>q.top==GY&&q.w>=T*4)||gs);if(gg)G.deco.push({x:gg.x+R(10,gg.w-60),e:pickA(['hut','fire','hut']),s:3,front:1})}
 spawnStarCoins(sec,grounds);G.secs.push(sec);return sec}
function curSec(x){for(let i=G.secs.length-1;i>=0;i--)if(x>=G.secs[i].x0)return G.secs[i];return G.secs[0]}
function start(sv){if(!sv||!(sv.bossN>=0))sv=null;if(sv){diff=sv.diff in DIFFS?sv.diff:diff;if(sv.pick>=0&&sv.pick<DINOS.length)pick=sv.pick}ZK=0;view();ORDER=ORDER_ALL;G={diff,running:true,score:0,hearts:5,lives:5,belly:0,bv:0,jig:0,eaten:0,grow:1,erupts:0,bossN:0,boss:null,solids:[],people:[],littles:[],critters:[],rangers:[],boulders:[],vols:[],pel:[],gemsW:[],deco:[],portals:[],secs:[],fly:[],safe:[],toss:[],parts:[],goo:[],smoke:[],msgs:[],waves:[],meteors:[],lava:[],rival:null,ch:null,chN:0,chT:14,banner:null,secBanner:null,shake:0,flash:0,burst:null,hit:0,dash:0,charge:0,pwSel:null,pwOn:0,pwKind:null,flame:0,bigSec:-1,dayT:0,el:0,boulT:5,camX:0,cur:1,inBonus:0,lastBiome:null,lastSafe:{x:60,y:GY-40},trail:[],lines:[],bigs:[],noms:[],thrown:0,drops:[],bitems:[],pshots:[],bshots:[],held:null,sjump:0,magnet:0,star:0,buddy:null,lastSurprise:null,bossHint:null,stage:0,fat:false,roll:false,wad:0,strk:0};
 const n0=sv?(sv.bossN>0?5*sv.bossN+1:(sv.lvlN>=1&&sv.lvlN<=5?sv.lvlN|0:1)):1;let x0=0;for(let i=1;i<n0;i++)x0+=secLen(i);G.d={x:x0+60,y:GY-40,w:34,h:36,vx:0,vy:0,f:1,on:null};genSection(n0,x0);G.lvlN=n0;G.lvlNext=0;G.cur=0;G.champ=0;G.paused=0;$('quitq').classList.add('hide');$('contq').classList.add('hide');$('champ').classList.add('hide');
 if(sv){Object.assign(G,{score:sv.score|0,lives:Math.max(1,sv.lives|0),hearts:Math.max(1,sv.hearts|0),bossN:sv.bossN,thrown:sv.thrown|0,eaten:sv.eaten|0,camX:x0,lastSafe:{x:x0+60,y:GY-40}});G.secBanner=null}
 ['start','end','how'].forEach(i=>$(i).classList.add('hide'));enterSec(G.secs[0]);hud();updPw();beep(440,.1);beep(660,.15)}
function enterSec(s){G.cur=s.n;G.secBanner={t:'DINOLAND '+fmtLvl(s.n)+' · '+s.biome.n,l:2.4};const p=G.secs.find(q=>q.n==s.n-1);if(p&&carn()&&p.ate>=p.goal){G.score+=200;msg('Dino goal met! +200',G.d.x,G.d.y-60,'#ffea00')}hud()}
const cap=()=>(MAXB+Math.min(6,Math.floor(G.eaten/20)))*(G.bigSec===G.cur?2:1);
const stageOf=n=>n>=ROLL_AT?2:n>=FAT_AT?1:0,STAGE_N=['HUNGRY','FAT','ROLL!'];
function hud(){$('score').textContent=G.score;$('hearts').textContent=G.hearts>5?'❤️x'+G.hearts:'❤️'.repeat(Math.max(0,G.hearts));$('belly').textContent='😋'+G.belly+'/'+cap();const s=curSec(G.d.x);$('goal').textContent=carn()?'🦎'+s.ate+'/'+s.goal:'';$('gems').textContent=gems;$('sec').textContent=G.inBonus?'★':fmtLvl(G.cur)}
function msg(t,x,y,c='#fff'){const o=G.msgs.find(m=>m.t===t&&Math.abs(m.x-x)<120);if(o){if(o.l<.7){o.l=.9;o.x=x;o.y=y}return}G.msgs.push({t,x,y,l:.9,c});while(G.msgs.length>5)G.msgs.shift()}
function poof(x,y,n=8){for(let i=0;i<n;i++){const a=i/n*6.283;G.smoke.push({x,y,vx:Math.cos(a)*1.6,vy:Math.sin(a)*1.2-.4,r:7,l:.55})}for(let i=0;i<8;i++)G.parts.push({x,y,vx:R(-3,3),vy:R(-5,-1),l:.6,r:3,c:pickA(['#fff','#ffea00'])});beep(520,.06,'square',1040);pT(()=>beep(880,.08,'sine',1320),60)}
// ---- powers ----
function UNL(k){if(unl[k])return;unl[k]=1;LS.dinoColossus_Unlocks=JSON.stringify(unl);G.banner={t:'🔓 UNLOCKED! '+POWERS[k].e+' '+POWERS[k].n,l:2.5};G.pwSel=k;confetti(G.camX+VW/2,GY-200,50);beep(523,.15);pT(()=>beep(659,.15),150);pT(()=>beep(1046,.35),300);updPw();showPowers()}
function saveStats(){LS.dinoColossus_Stats=JSON.stringify(stats);if(stats.eaten>=25)UNL('speed');if(stats.erupts>=4)UNL('big')}
function updPw(){const ks=Object.keys(POWERS).filter(k=>unl[k]);$('bp').classList.toggle('hide',!ks.length);$('bs').classList.toggle('hide',ks.length<2);if(!ks.length)return;if(!G.pwSel||!unl[G.pwSel])G.pwSel=ks[0];$('bp').innerHTML=POWERS[G.pwSel].e+'<small>'+Math.floor(G.charge)+'%</small>';$('bp').style.filter=G.charge>=100?'none':'grayscale(.6)'}
function usePower(){const k=G.pwSel;if(!G.running||!k||!unl[k]||G.charge<100||G.pwOn)return;G.charge=0;G.pwKind=k;const d=G.d;
 if(k=='speed'){G.pwOn=8;msg('SPEED BOOST!',d.x,d.y-50,'#00e5ff')}else if(k=='big'){G.bigSec=G.cur;G.pwOn=.01;msg('BIG BELLY x2!',d.x,d.y-50,'#00e5ff')}else{G.flame=120;G.pwOn=2;msg('FLAME BREATH!',d.x,d.y-50,'#ff9800');beep(150,1.5,'sawtooth',90)}beep(700,.1,'sine',1400);updPw();hud()}
function confetti(x,y,n){for(let i=0;i<n;i++)G.parts.push({x,y,vx:R(-6,6),vy:R(-9,-2),l:1.3,r:R(3,6),cf:1,a:R(0,6.28),c:pickA(['#f44336','#ffeb3b','#4caf50','#2196f3','#e91e63'])})}
// ---- damage ----
function hurt(why,o){if(hintSafe())return;o=o||{};if(lvSafeNow())return;if(G.finale&&G.finale.active)return;if(typeof bvHurtBlocked==='function'&&bvHurtBlocked())return;if(G.hit||G.safeT>0||!G.running||G.inv)return;VIS.buzz(40);G.hit=70;
 if(G.belly&&!o.keep){dropLoad(true);G.hit=70;msg("BLEH! Spat 'em out!",G.d.x+G.d.w/2+G.d.f*20,G.d.y-40,'#b2ff59');for(let i=0;i<14;i++)G.goo.push({x:G.d.x+G.d.w/2+G.d.f*12,y:G.d.y+10,vx:G.d.f*R(1,4),vy:R(-6,-2),l:.8,r:R(3,6)});barfSnd();G.d.vy=-6;hud();return}
 G.hearts--;msg(why,G.d.x,G.d.y-40);for(let i=0;i<8;i++)G.smoke.push({x:G.d.x+17,y:G.d.y+10,vx:R(-1.5,1.5),vy:R(-2,-.5),r:8,l:.8});G.d.vy=-6;beep(200,.3,'triangle',80);hud();if(G.hearts<=0&&!G.dying)loseLife()}
// ---- v17 respawn: safe spot back from pit edges, 0.5 s blink pause, 1.5 s safe moment, held left/right ignored until released
function safeSpot(){const d=G.d,ok=x=>[-24,0,d.w/2,d.w,d.w+40].every(o=>groundTop(x+o)!=null);let x=Math.max(G.camX+10,G.lastSafe.x-10);
 for(let k=0;k<60&&!ok(x);k++)x-=10;if(x<G.camX+10||!ok(x))x=safeNear(Math.max(G.camX+10,G.lastSafe.x-10));const gt=groundTop(x+d.w/2);return {x,y:(gt!=null?gt:G.lastSafe.y+d.h)-d.h-2}}
// v28 (Jeremy t1634u): never put the dino back over a hole. Search outward (left/right, 10 px steps, at most 240 tries each way, so it cannot loop forever)
// for the nearest spot with ground under the whole dino; first on screen, then anywhere loaded; last resort: the middle of the nearest ground piece.
function safeNear(x0){const d=G.d,ok=x=>[-8,0,d.w/2,d.w,d.w+8].every(o=>groundTop(x+o)!=null),L=G.camX+10,Rr=G.camX+VW-d.w-10;
 for(const lim of [1,0])for(let k=0;k<=240;k++)for(const s of k?[-1,1]:[1]){const x=x0+s*k*10;if(lim&&(x<L||x>Rr))continue;if(ok(x))return x}
 let b=null,bd=1e9;for(const g of G.solids)if(g.k=='g'&&g.w>=d.w+16){const c=g.x+g.w/2,dd=Math.abs(c-x0);if(dd<bd){bd=dd;b=c}}return b!=null?b-d.w/2:x0}
// v28 (Jeremy t1634u): a boulder whose middle is over a hole and has dropped below the ground line is gone (no more hits, no drawing).
function holePuff(x,y){for(let i=0;i<6;i++)G.parts.push({x,y:y+10,vx:R(-2,2),vy:R(-4,-1),l:.5,r:3,c:'#ffab40'})}
function holeGone(b){if(G.inBonus||G.arena)return false;if(groundTop(b.x+b.w/2)==null&&b.y>GY-b.h+8){holePuff(b.x+b.w/2,GY);return true}return false}
function respawn(how){const d=G.d;if(G.inBonus){d.x=Math.min(Math.max(d.x,G.bonusX+2),G.bonusX+G.bonusW-d.w-2);d.y=GY-d.h-2}else if(how!=='stay'){const p=safeSpot();d.x=p.x;d.y=p.y}
 if(!G.inBonus&&!G.arena&&groundTop(d.x+d.w/2)==null){d.x=safeNear(d.x);const gt=groundTop(d.x+d.w/2);if(gt!=null)d.y=gt-d.h-2} // v28: never left over a hole (also boss "stay" and Continue)
 d.vx=0;d.vy=0;d.jOn=0;d.jN=0;G.spawnT=30;G.safeT=90;G.hit=Math.max(G.hit,90)}
function loseLife(){if(lvSafeNow())return;G.lives--;if(G.lives<=0){G.dying=1;G.hearts=0;G.banner={t:'OUT OF LIVES!',l:2};const tok=G;pT(()=>{if(G===tok)askCont()},900);hud();return}
 G.hearts=5;G.hit=150;G.belly=0;G.banner={t:'LIFE LOST! '+G.lives+' LEFT',l:2};beep(330,.25,'triangle',165);pT(()=>beep(220,.35,'triangle',110),250);
 respawn(G.boss?'stay':'');hud()}
// ---- v16 Continue? after OUT OF LIVES: 20 s real-time countdown (paused while the app is hidden), Yes = 5 hearts + 5 lives
// at the same section (or the start of the same boss, boss back to full health), score kept. No / time up = normal game over + Top 10 entry, once.
let contT=null;
function askCont(){if(!G.dying||G.cont||G.contDone)return;G.running=false;G.banner=null;G.secBanner=null;G.cont={left:20,last:performance.now()};
 $('contN').textContent='20';$('contRing').style.setProperty('--p','1');$('contq').classList.remove('hide');beep(440,.15);
 clearInterval(contT);contT=setInterval(contTick,100)}
function contTick(){const c=G.cont;if(!c){clearInterval(contT);return}const now=performance.now();if(!away())c.left-=(now-c.last)/1000;c.last=now;
 const n=Math.max(0,Math.ceil(c.left));if($('contN').textContent!=String(n)){$('contN').textContent=n;if(n>0&&n<=5)beep(660,.05)}$('contRing').style.setProperty('--p',String(Math.max(0,c.left/20)));if(c.left<=0)contNo()}
function contClose(){clearInterval(contT);G.cont=null;$('contq').classList.add('hide')}
function contYes(){if(!G.cont)return;contClose();G.continues=(G.continues|0)+1;G.dying=0;G.lives=5;G.hearts=5;G.hit=150;G.inv=0;G.belly=0;G.banner={t:'CONTINUE! 5 LIVES',l:2};
 const d=G.d;d.vx=0;d.vy=0;const b=G.boss;
 if(b&&!b.gone){G.bossHint=null;b.hp=b.max;b.vuln=0;b.bonked=0;b.inv=0;b.say='';G.bshots=[];G.pshots=[];G.drops=[];G.bitems=[];G.held=null;d.x=G.camX+60;d.y=GY-80;try{ARCH[b.T.a].init(b)}catch(_){}b.hp=b.max;updAtk()}
 if(!b||b.gone)respawn('');else respawn('stay')
 G.running=true;hud();beep(523,.12);pT(()=>beep(784,.2),120)}
function contNo(){if(!G.cont)return;contClose();G.contDone=1;G.running=true;end()}
$('contYes').onclick=contYes;$('contNo').onclick=contNo;
function dropLoad(silent){if(!G.belly||G.inv)return;const d=G.d;if(G.boss){G.belly=0;msg('They ran home!',d.x,d.y-60,'#fff');hud();return}
 // t2983u: spit the swallowed humans FORWARD out of the mouth in a comical fanned arc; noEat = re-eat cooldown, scram = scramble away on landing
 const f=d.f<0?-1:1,mx=f>0?d.x+d.w:d.x,my=d.y+d.h*.34,n=G.belly;
 for(let i=0;i<n;i++){const k=n>1?i/(n-1)-.5:0;G.people.push({x:mx-9+f*4,y:my-13,w:18,h:26,vx:f*(3.4+R(0,1.6)+Math.abs(k)*1.6),vy:-8.6+Math.abs(k)*1.2+R(-.6,.6)+k*1.4,e:pickA(PEOPLE),v:RI(0,5),noEat:SPIT_NOEAT,scram:150,sf:f})}
 for(let i=0;i<16;i++)G.goo.push({x:mx+f*R(0,10),y:my+R(-4,4),vx:f*R(1.5,5),vy:R(-5,-1),l:.8,r:R(3,6)}); // green mouth puff
 for(let i=0;i<8;i++)G.parts.push({x:mx+f*R(0,8),y:my+R(-4,4),vx:f*R(1,4.5),vy:R(-4,-.5),l:.6,r:R(2,5),c:pickA(['#ff6d00','#ffab40','#ffd180'])}); // ember flecks
 G.belly=0;if(!silent){G.hit=50;msg("BLEH! Spat 'em out!",mx+f*20,d.y-40,'#b2ff59');barfSnd()}hud()}
function knock(from){G.d.vx=(G.d.x<from.x?-1:1)*7;G.d.vy=-5;G.push=14}
// ---- volcano ----
function erupt(v){const n=G.belly;G.belly=0;G.thrown=(G.thrown||0)+n;hud();const d=G.d,cx=v.x+v.w/2,cy=v.y-95;
 for(let i=0;i<n;i++)G.toss.push({x:d.x+17,y:d.y,tx:cx+R(-8,8),ty:cy,t:-i*5,e:pickA(PEOPLE)});
 for(let i=0;i<25;i++)G.goo.push({x:d.x+17+d.f*15,y:d.y+8,vx:(cx-d.x)/28+R(-1.5,1.5),vy:R(-9,-5),l:1,r:R(4,9)});
 msg('BLEHHH!',d.x+17,d.y-30,'#76ff03');barfSnd();G.busyVol=v;pT(()=>boom(n,v),900)}
function boom(n,v){if(!G.running)return;G.busyVol=null;const cx=v.x+v.w/2,cy=v.y-120,pts=n*n*10+n*PEOPLE_PTS.dump,k=.6+Math.max(n,v.end?3:0)*.25;G.score+=pts;if(n){G.erupts++;stats.erupts++;saveStats()}G.grow=Math.min(1.4,G.grow+.04);
 const nn=Math.max(n,v.end?3:0);G.shake=15+nn*6;G.flash=.35;G.burst={x:cx,y:cy,r:0,max:60+nn*30,l:1};
 for(let i=0;i<n;i++)G.fly.push({x:cx,y:cy,vx:R(-4,4),vy:R(-13,-9),e:pickA(PEOPLE),chute:0});
 for(let i=0;i<30+nn*15;i++)G.parts.push({x:cx,y:cy,vx:R(-6,6)*k,vy:R(-12,-3)*k,l:1,r:R(4,10),c:pickA(['#ff3d00','#ff6d00','#ffb300','#ffea00'])});
 for(let i=0;i<6+nn*2;i++)G.smoke.push({x:cx+R(-20,20),y:cy-10,vx:R(-1.2,1.2),vy:R(-2,-.8),r:R(15,25)*k,l:1});
 msg(n?'+'+pts+(n>=5?' MEGA BOOM!':' BOOM!'):'BOOM!',cx,(v.end&&G.finale&&G.finale.sec===v.sec)?GY-62:cy-60,'#ffea00');boomSnd(nn);hud();if(v.end&&v.sec%5==0&&!G.boss&&!(G.finale&&G.finale.sec===v.sec))pT(startBoss,2600)}
// ---- challenges (add new types here) ----
const CHALLENGES={
 meteor:{name:'METEOR SHOWER!',dur:12,start(c){c.next=1},update(c){c.next-=1/60;if(c.next<=0){c.next=Math.max(1.0,1.6-c.lvl*.1);meteorSpawn()}}},
 rival:{name:'RIVAL RACE!',dur:20,start(c){c.you=0;c.riv=0;const rx=G.camX+VW-60,rg=groundTop(rx+17);G.rival={x:rx,y:(rg==null?GY:rg)-36,w:34,h:36,vx:0,vy:0,f:-1,dizzy:0,ate:0,on:rg!=null}},
  update(c){const r=G.rival;if(!r)return;if(r.dizzy>0){r.dizzy-=1/60;r.vx=0;moveBody(r);return}let tg=null,bd=1e9;for(const p of G.people){const q=Math.abs(p.x-r.x);if(q<bd&&p.x>G.camX-50&&p.x<G.camX+VW+300){bd=q;tg=p}}
   r.vx=tg?Math.sign(tg.x-r.x)*(2.4+c.lvl*.3):0;r.f=r.vx<0?-1:1;if(r.on){const ax=r.x+(r.vx>0?r.w+8:-8);if(!solidBelow(ax,r.y+r.h+2)||r.hitWall)r.vy=JV}moveBody(r);if(r.y>GY+300){let nx=G.camX+VW-60,ng=groundTop(nx+17);for(let k=0;k<40&&ng==null;k++){nx-=20;ng=groundTop(nx+17)}r.x=nx;r.y=(ng==null?GY:ng)-r.h;r.vy=0;r.on=ng!=null}
   for(let i=G.people.length-1;i>=0;i--)if(ov(r,G.people[i])){G.people.splice(i,1);c.riv++;r.ate++;beep(200,.08)}
   if(ov(r,G.d)&&G.d.h>r.h*1.08&&!(G.d.vy>0&&G.d.y+G.d.h-r.y<16)){const n=r.ate;for(let i=0;i<n;i++)G.people.push({x:r.x+R(-20,40),y:r.y-20,w:18,h:26,vx:R(-3,3),vy:-5,e:pickA(PEOPLE),v:RI(0,5)});if(G.belly<cap())eat();c.riv=0;c.you+=1;G.score+=150;msg('You ate the smaller rival! +150',r.x,r.y-30,'#ffea00');G.rival=null;c.t=.01;return}
   if(ov(r,G.d)){if(G.d.vy>0&&G.d.y+G.d.h-r.y<16){poof(r.x+r.w/2,r.y+r.h/2);r.dizzy=2;G.d.vy=-8;msg(r.ate?'Stomp! Rival drops '+r.ate:'Stomp! Rival dizzy!',r.x,r.y-30,'#ffea00');for(let i=0;i<r.ate;i++)G.people.push({x:r.x+R(-20,40),y:r.y-20,w:18,h:26,vx:R(-3,3),vy:-5,e:pickA(PEOPLE)});c.riv=Math.max(0,c.riv-r.ate);r.ate=0;beep(900,.15,'square',300)}}},
  finish(c){if(c.you>c.riv){const b=150*c.lvl;G.score+=b;msg('You beat the rival! +'+b,G.d.x,G.d.y-70,'#ffea00')}else msg('Rival wins this time!',G.d.x,G.d.y-70);G.rival=null}},
 lava:{name:'LAVA FLOW!',dur:13,start(c){c.next=1.6;beep(50,1.2,'sawtooth',35);G.shake=25;msg('Rumble rumble…',G.d.x,G.d.y-60,'#ffab40')},update(c){c.next-=1/60;if(c.next<=0){c.next=Math.max(2.6,4.2-c.lvl*.4);if(G.lava.length<2&&!G.lava.some(f=>f.x>G.camX+VW-Math.max(220,d0w()*7)))G.lava.push({x:G.camX+VW+10,w:Math.min(64,R(36,50)+c.lvl*6),vx:-Math.min(4.2,(1.4+c.lvl*.3)),ph:0})}}}
};
const ORDER_ALL=['meteor','rival','lava'];let ORDER=ORDER_ALL;
function startChallenge(){const k=ORDER[G.chN%ORDER.length],lvl=1+Math.floor(G.chN/ORDER.length)+Math.floor(G.cur/4)+DK.extra(Dx());G.chN++;G.ch={k,lvl,t:CHALLENGES[k].dur};G.banner={t:CHALLENGES[k].name,l:1.6};beep(600,.15);pT(()=>beep(600,.15),200);CHALLENGES[k].start(G.ch)}
function endChallenge(){const c=G.ch;if(!c)return;if(CHALLENGES[c.k].finish)CHALLENGES[c.k].finish(c);else{const b=50*c.lvl;G.score+=b;msg('Survived! +'+b,G.d.x,G.d.y-70,'#ffea00');beep(784,.3,'sine',1046)}G.ch=null;G.chT=Math.max(3,Math.max(8,16-G.cur)/DK.rate(Dx()));hud()}
// ---- bosses (side-view arenas) ----
const NBOSS=20;
// boss art: legacy SPR.boss[i] pixel sprites are replaced by painted family art, plus a species sheet for 11 bosses (#6, 8, 9, 10, 11, 13, 14, 16, 17, 18, 19); own move style (a) and own throw (throwK); later bosses = more HP, faster, more throws
const BOSSES=[
 ['BRONTOSAURUS','stomp','rock',{}],['PTERODACTYL','fly','bone',{}],['T-REX','charge','fire',{roar:1}],['TRICERATOPS','charge','log',{horn:1}],
 ['STEGOSAURUS','stomp','spike',{tail:'Spiky tail! JUMP'}],['ANKYLOSAURUS','stomp','shell',{big:1,tail:'Tail club! JUMP'}],['SPINOSAURUS','leap','fish',{snap:1}],['PARASAUROLOPHUS','spit','note',{honk:1}],
 ['RAPTOR LEADER','leap','egg',{quick:1}],['PACHYCEPHALOSAURUS','charge','coconut',{bounce:1}],['ALLOSAURUS','charge','tooth',{roar:1}],['DILOPHOSAURUS','spit','acid',{}],
 ['CARNOTAURUS','charge','mud',{fast:1}],['MOSASAURUS','swim','water',{}],['QUETZALCOATLUS','fly','feather',{twice:1}],['THERIZINOSAURUS','leap','leaf',{slash:1}],
 ['IGUANODON','stomp','pinecone',{two:1}],['GIGANOTOSAURUS','charge','lava',{roar:1,fast:1}],['BARYONYX','swim','crab',{}],['COLOSSUS KING','mega','comet',{roar:1,big:1}]
].map(([name,a,throwK,o],i)=>({i,n:i+1,name:'👑 '+name,short:name,a,throwK,o,fly:a=='fly',sc:a=='fly'?3.3:(i==19?4.6:3.5+i*.03)}));
const THROWN={rock:'Bonk! A rock!',bone:'Bonk! A bone!',fire:'Hot! Fireball!',log:'Bonk! A log!',spike:'Ouch! A spike!',shell:'Bonk! Armor plate!',fish:'Splat! A fish!',note:'HONK! Too loud!',egg:'Splat! An egg!',coconut:'Bonk! A coconut!',tooth:'Ouch! A big tooth!',acid:'Yuck! Goo spit!',mud:'Splat! Mud ball!',water:'Splash! Water!',feather:'Whoosh! Feather!',leaf:'Slap! Leaves!',pinecone:'Ouch! Pinecone!',lava:'Hot! Lava blob!',crab:'Pinch! A crab!',comet:'Zap! A comet!'};
function bossSpd(n){return 1.15*(1+.03*(n-1))*DK.bossSpd(Dbase())} // v15: old hard curve x D
function bossHP(n){return Math.max(4,Math.round((5+n*.55)*1.2*DK.bossHP(Dbase())))} // v15: old hard HP x D^0.4
const ARCH={
 stomp:{init(b){b.x=G.camX+AW()-b.w-30;b.y=GY-b.h;b.cd=2;b.step=0},
  act(b){if(b.vuln)return;if(b.w2&&--b.w2==0)G.waves.push({x:b.x,vx:-4.5*b.s,h:18});b.cd-=1/60;b.tele=b.cd<.7;if(b.cd<=0){b.cd=2.6/b.s;if(b.step++%2==0){G.shake=b.T.o.big?24:18;beep(60,.4,'sawtooth',30);G.waves.push({x:b.x,vx:-4.5*b.s,h:b.T.o.big?26:22});if(b.T.o.two)b.w2=45;b.vuln=2.4;b.say='Head down! Jump on it!'}else{G.waves.push({x:b.x,vx:-6.5*b.s,h:16,tail:1});msg(b.T.o.tail||'Tail sweep! JUMP',b.x,b.y-20)}}}},
 fly:{init(b){b.x=G.camX+AW()/2;b.y=GY-215;b.cd=2;b.mode='fly';b.dv=0},
  act(b){b.cd-=1/60;if(b.mode=='fly'){b.x=G.camX+AW()/2-b.w/2+Math.sin(G.el*1.3*b.s)*(AW()/2-b.w/2-30);b.y+=(GY-215-b.y)*.1;b.tele=b.cd<.7;if(b.cd<=0){b.mode='dive';b.tx=G.d.x-b.w/4;b.cd=1.1/b.s}}
   else if(b.mode=='dive'){b.x+=(b.tx-b.x)*.08*b.s;b.y+=(GY-b.h-b.y)*.08*b.s;if(b.cd<=0){if(b.T.o.twice&&!b.dv){b.dv=1;b.mode='fly';b.y=GY-150;b.cd=.6;return}b.dv=0;b.mode='rest';b.y=GY-b.h;b.vuln=2.6;b.say='Resting! Jump on it!';b.cd=2.6}}
   else if(!b.vuln){b.y-=4;if(b.y<GY-200){b.mode='fly';b.cd=2.4/b.s}}}},
 charge:{init(b){b.x=G.camX+AW()-b.w-20;b.y=GY-b.h;b.cd=2;b.vx=0},
  act(b){if(b.vuln)return;if(b.vx){b.x+=b.vx;if(b.T.o.bounce&&b.y>=GY-b.h)b.hop=(b.hop||0)+1;const L=G.camX+4,Rr=G.camX+AW()-b.w-4;if(b.x<L||b.x>Rr){b.x=Math.max(L,Math.min(Rr,b.x));b.vx=0;G.shake=15;beep(70,.3,'square',40);b.vuln=b.T.o.horn?3:2.6;b.say=b.T.o.horn?'Horns stuck! Jump on it!':'Dizzy! Jump on its head!'}return}
   b.cd-=1/60;b.tele=b.cd<.8;if(b.cd<=0){if(b.T.o.roar&&Math.random()<.35){msg('ROAAAR!',b.x+b.w/2,b.y-20,'#ff5252');beep(110,.6,'sawtooth',60);G.d.vx=Math.sign(G.d.x-b.x)*10;G.push=20;b.cd=1.5}else{b.vx=Math.sign(G.d.x-b.x)*Math.min(10.5,(b.T.o.fast?8.5:7.5)*b.s);b.cd=2.2/b.s;if(b.T.o.horn)msg('HORN CHARGE!',b.x+b.w/2,b.y-20,'#ffab40')}}}},
 leap:{init(b){b.x=G.camX+AW()-b.w-30;b.y=GY-b.h;b.cd=2;b.air=0;b.vx=0},
  act(b){if(b.air){b.vy+=.5;b.x+=b.vx;b.y+=b.vy;const L=G.camX+4,Rr=G.camX+AW()-b.w-4;b.x=Math.max(L,Math.min(Rr,b.x));if(b.y>=GY-b.h){b.y=GY-b.h;b.air=0;b.vx=0;G.shake=12;beep(80,.3,'square',40);
     if(!b.T.o.quick){G.waves.push({x:b.x,vx:-4*b.s,h:14});G.waves.push({x:b.x+b.w,vx:4*b.s,h:14})}b.vuln=b.T.o.quick?1.8:2.3;b.say='Landed! Jump on it!'}return}
   if(b.vuln)return;b.cd-=1/60;b.tele=b.cd<.7;if(b.cd<=0){b.air=1;b.vy=-11;const tx=G.d.x+G.d.w/2-b.w/2;b.vx=Math.max(-9,Math.min(9,(tx-b.x)/44));b.cd=(b.T.o.quick?1.6:2.4)/b.s;msg(b.T.o.snap?'SNAP!':b.T.o.slash?'SLASH!':'POUNCE!',b.x+b.w/2,b.y-20,'#ff8a80');beep(500,.12,'square',200)}}},
 swim:{init(b){b.x=G.camX+AW()-b.w-30;b.y=GY+8;b.cd=2;b.mode='under'},
  act(b){if(b.mode=='under'){b.y=GY+8;const tx=G.d.x+G.d.w/2-b.w/2;b.x+=Math.sign(tx-b.x)*Math.min(Math.abs(tx-b.x),2*b.s);b.cd-=1/60;b.tele=b.cd<.8;
     if(G.pshots.length||b.cd<=0){b.mode='up';b.y=GY-b.h;b.cd=.45;G.shake=14;beep(150,.3,'sine',500);for(let i=0;i<16;i++)G.parts.push({x:b.x+R(0,b.w),y:GY-4,vx:R(-3,3),vy:R(-8,-3),l:.8,r:R(3,6),c:'#81d4fa'});msg('SPLASH!',b.x+b.w/2,b.y-20,'#81d4fa')}return}
   if(b.mode=='up'){b.cd-=1/60;if(b.cd<=0){b.mode='rest';b.vuln=2.6;b.say='Out of the water! Jump on it!'}return}
   if(!b.vuln){b.mode='under';b.cd=2.6/b.s}}},
 spit:{init(b){b.x=G.camX+AW()-b.w-30;b.y=GY-b.h;b.cd=2;b.vx=-.6},
  act(b){if(b.vuln)return;const L=G.camX+AW()*.45,Rr=G.camX+AW()-b.w-6;b.x+=b.vx*b.s;if(b.x<L||b.x>Rr){b.x=Math.max(L,Math.min(Rr,b.x));b.vx=-b.vx}
   b.cd-=1/60;b.tele=b.cd<.8;if(b.cd<=0){b.cd=3/b.s;const n=3+(Dbase()>=8?1:0),cfg=thrCfg();
    if(b.T.o.honk){msg('HONK HONK!',b.x+b.w/2,b.y-20,'#fff59d');beep(220,.4,'square',330);G.waves.push({x:b.x,vx:-5*b.s,h:16})}else msg('SPIT!',b.x+b.w/2,b.y-20,'#b2ff59');
    for(let i=0;i<n;i++){const tx=G.d.x+G.d.w/2+(i-(n-1)/2)*90,ty=groundTop(tx);if(ty!=null)(hintSafe()?[]:G.bshots).push({k:b.T.throwK,sx:b.x+b.w*.85,sy:b.y+12,tx,ty,t:0,T:cfg.T+10})}b.vuln=2.2;b.say='Out of breath! Jump on it!'}}},
 mega:{init(b){ARCH.charge.init(b);b.ph=0},act(b){const k=['charge','leap','stomp'][b.ph%3];if(k!='charge')b.vx=b.air?b.vx:0;ARCH[k].act(b)}}
};
// ---- WO-DC-W2-QA-GAME (M-913910): 8 boss attack families F1..F8 dispatched from updBoss (specs/dc-boss-variety.md Part 1 §2, §4.1) ----
// Replaces the legacy ARCH[b.T.a].act(b) dispatch. b.T.a is kept only for art frame choice. Kid-friendly rule (Aphrodite lock 4):
// dropped weapons always deal base damage; hitting an open part (b.vuln>0) adds stagger + bonus. No "Jump on it!" loop, no wall-crash dizzy.
const BOSS_HINT={F1:'Dodge the bite, then hit its tail!',F2:'Make it hit the pillar!',F3:'Jump the stomp wave, then hit its tail!',F4:'Jump up and stomp it when it swoops low!',F5:'Make it swing, then flip it with a stomp!',F6:'Ride the geyser up and drop on its sail!',F7:'Throw a weapon at its crest while it sings!',F8:'Break the glowing plates, then hit the core!'};
function famFloor(){return typeof telegraphFloor==='function'?telegraphFloor():.9}
function famP2(b){return (b.phase||1)>=2}
function famTele(b,base){const f=famFloor();return Math.max(f,famP2(b)?base*.8:base)} // never below the 900/700/500 ms floor
function famPace(b){return (famP2(b)?.82:1)/Math.max(.6,b.s||1)}
function famWin(b,sec){return (G.diff||diff)==='hard'?Math.max(1.2,sec-.3):Math.max(1.5,sec)}
function boss13Bounds(b){
 const c=SPR.boss&&SPR.boss[b.T.i]&&SPR.boss[b.T.i][0];
 let half=b.w/2;
 if(c){
  const lh=c.height*b.T.sc,th=Math.max(lh*1.24,Math.max(b.h*1.18,108));
  const spec=SPR.w2BossSpeciesFramesFor?SPR.w2BossSpeciesFramesFor(13):null;
  const frames=spec||(SPR.w2BossFamilyFrames?SPR.w2BossFamilyFrames('F2'):null);
  let asp=0;if(frames)for(const f of frames)if(f&&f.width>0&&f.height>0)asp=Math.max(asp,f.width/f.height);
  if(asp)half=Math.max(half,th*asp/2);
 }
 const scale=Math.max(.01,S||1),margin=(4+3*scale+3)/scale+1;
 const left=Math.round(G.camX),right=left+Math.min(VW,AW());
 let L=left+margin+half-b.w/2,Rr=right-margin-half-b.w/2;
 if(L>Rr){L=Rr=(L+Rr)/2}
 return[L,Rr];
}
function isBoss13Fight(b){return !!(b&&(b.n||b.T&&b.T.i+1)===13&&!b.gone&&!G.bossHint)}
function famL(b){return isBoss13Fight(b)?boss13Bounds(b)[0]:G.camX+4}
function famR(b){return isBoss13Fight(b)?boss13Bounds(b)[1]:G.camX+AW()-b.w-4}
function famClampX(b){const L=famL(b),Rr=famR(b);b.x=Math.max(L,Math.min(Rr,b.x))}
function boss13KeepOnScreen(b){
 if(!isBoss13Fight(b)||b.transition>0||b.mode==='under')return;
 if(!Number.isFinite(b.x))b.x=G.camX+(VW-b.w)/2;
 famClampX(b);
}
function famDirTo(b){return Math.sign(G.d.x+G.d.w/2-(b.x+b.w/2))||1}
function famWave(x,dir,h,tail){G.waves.push({x,vx:dir*4.5*(G.boss&&G.boss.s||1),h,tail:tail?1:0})}
function famOpen(b,sec,part,say){b.vuln=famWin(b,sec);b.open=part;b.say=say;b.tele=0}
function famGo(b,st,t){b.st=st;b.stT=t;if(st!=='tele')b.tele=0}
function famTick(b){b.stT-=1/60;return b.stT<=0}
function famPillars(b){const L=G.camX;if(!b.pillars||b.pillarsL!==L){b.pillarsL=L;b.pillars=[{x:L+AW()*.30-13,w:26,hp:3,down:0},{x:L+AW()*.70-13,w:26,hp:3,down:0}]}return b.pillars}
function famGeysers(b){const L=G.camX;return [.25,.5,.75].map(k=>L+AW()*k)}
function flyKeepOnScreen(b){if(!b||b.fam!=='F4'||b.gone||b.transition>0)return;const c=SPR.boss[b.T.i]&&SPR.boss[b.T.i][0];if(!c)return;const f=SPR.w2BossFrame?SPR.w2BossFrame(b):null;if(!f||!(f.width>0)||!(f.height>0))return;
 const lh=c.height*b.T.sc,th=Math.max(lh*1.24,Math.max(b.h*1.18,108)),tw=th*(f.width/f.height),top=b.y+b.h+2-th,cx=b.x+b.w/2,m=4,safeTop=H*.19+4;
 if(b.mode==='fly'){const ts=(top-WY)*S;if(ts<safeTop)b.y+=(safeTop-ts)/S}
 const mx=(b.mode==='fly'&&!(G.bossHint||ZK<1))?m:m+3*S+3,L=(cx-tw/2-G.camX)*S,Rr=(cx+tw/2-G.camX)*S;if(L<mx)b.x+=(mx-L)/S;else if(Rr>W-mx)b.x-=(Rr-(W-mx))/S}
// WO-DC-TREX-ENTRANCE-EDGE: ground bosses spawn at the arena's right edge (ARCH init, camX+AW()-b.w-20/-30), but the arena is
// sized to the zoomed-OUT boss view (bossVW) while the camera starts zoomed IN (ZK=0), so the drawn sprite starts past the
// right edge until the zoom-out finishes. Clamp the DRAWN sprite box (same formula as sprites.js spr() boss branch and
// flyKeepOnScreen) to the current view during the entrance only (bossHint showing or zoom-out still running), with the
// non-fly margin 4+3S+3 px for the vulnerable wobble (+-3 world px) and screen shake (<=3 px). AI states/timers untouched.
function groundKeepOnScreen(b){if(!b||b.fam==='F4'||b.gone||b.transition>0)return;if(!G.bossHint&&!(ZK<1))return;if(b.mode==='under')return;
 const c=SPR.boss[b.T.i]&&SPR.boss[b.T.i][0];if(!c)return;const f=SPR.w2BossFrame?SPR.w2BossFrame(b):null;if(!f||!(f.width>0)||!(f.height>0))return;
 const lh=c.height*b.T.sc,th=Math.max(lh*1.24,Math.max(b.h*1.18,108)),tw=th*(f.width/f.height),cx=b.x+b.w/2,mx=4+3*S+3;
 const L=(cx-tw/2-G.camX)*S,Rr=(cx+tw/2-G.camX)*S;if(L<mx)b.x+=(mx-L)/S;else if(Rr>W-mx)b.x-=(Rr-(W-mx))/S}
// WO-DC-PTERO-TEXT-CLEAR: while bossHint shows, #2 Pterodactyl's high-band glide/telegraph crosses the GRAB and Touch lines. The flyer is already
// held at flyKeepOnScreen's top safe line (H*.19+4), and above the band or beside it there is no room for the drawn sprite, so
// while the hint shows #2/#15 is moved DOWN until its drawn box top clears the Touch line bottom (+4 px gap +8 px for shake/rounding). The drop is a
// REAL offset added to b.y (WO-DC-PTERO-HINT-HITBOX: sprite and hitbox must never disagree), removed again before the AI runs next frame so the AI path is unchanged; when the
// hint ends the drop eases back to 0 (smooth resume). Text box = the drawn GRAB/Touch lines, from the same layout as game.js bossHint draw
// (hy0, +22 / +46), measureText glyph bounds incl. the +1.5 px shadow, mapped through the HUD transform (w2HudGeom: k, shift) and S.
function pteroTextBand(withBanner){const ty=137,hy0=Math.max(ty+4,(G.banner&&/^BOSS /.test(G.banner.t))?(G.silBot?VH*.52:VH*.36)+34:0);
 const maxH=VH*.115,h=Math.min(maxH-2-0.6,VH*.108),k=Math.max(.3,Math.min(.6,(h-3-2)/(61-6))),shift=2+1.5-6*k;
 const lines=[[G.bossHint.t,hy0+22,18],['Touch a weapon, then tap ATTACK. Jumping on its head works too!',hy0+46,12]];
 if(withBanner&&G.bossHint.n)lines.push([G.bossHint.n,hy0,17]); // WO-DC-GROUND-HINT-TEXT-CLEAR: banner line 'BOSS N/20 · NAME' above GRAB
 if(G.secBanner){const ty2=137;lines.push([String(G.secBanner.t).toUpperCase(),Math.max(ty2,hy0+(G.bossHint.n?66:44)),16])} // level-name line under the hint
 let L=Infinity,Rr=-Infinity,T=Infinity,B=-Infinity;const old=ctx.font,oldB=ctx.textBaseline;ctx.textBaseline='top'; // pxText draws with textBaseline 'top', and measureText glyph bounds are relative to the current baseline
 for(const [t,y,sz0] of lines){let sz=sz0;ctx.font='bold '+sz+'px "Courier New",monospace';const w=ctx.measureText(t).width;if(w>VW-16)sz=Math.floor(sz*(VW-16)/w);ctx.font='bold '+sz+'px "Courier New",monospace';
  const m=ctx.measureText(t),x=VW/2;const hw=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/2;L=Math.min(L,x-hw);Rr=Math.max(Rr,x+hw+1.5); // centred text: half glyph width each side
  T=Math.min(T,y-m.actualBoundingBoxAscent);B=Math.max(B,y+1.5+m.actualBoundingBoxDescent)}
 ctx.font=old;ctx.textBaseline=oldB;return {L:L*S,R:Rr*S,T:(shift+k*T)*S,B:(shift+k*B)*S}}
function pteroTextClear(b){if(!b||(b.n!==2&&b.n!==15)||b.fam!=='F4'||b.gone)return;const drop=b.hintDrop||0; // real offset: added to b.y, so the hitbox moves with the drawn sprite
 let want=0;const high=true; // any state while the hint shows: #15's first swoop frame can still cross the band; the horizontal-overlap test below releases it once it is clear
 if(G.bossHint&&high&&b.mode!=='under'){const c=SPR.boss[b.T.i]&&SPR.boss[b.T.i][0],f=SPR.w2BossFrame?SPR.w2BossFrame(b):null;
  if(c&&f&&f.width>0&&f.height>0){const lh=c.height*b.T.sc,th=Math.max(lh*1.24,Math.max(b.h*1.18,108)),tw=th*(f.width/f.height),cx=b.x+b.w/2;
   const top=(b.y+b.h+2-th-WY)*S,sL=(cx-tw/2-G.camX)*S,sR=(cx+tw/2-G.camX)*S,bd=pteroTextBand(),gap=4;
   if(sL<bd.R+6&&sR>bd.L-6&&top<bd.B+gap+8){want=(bd.B+gap+8-top)/S;const bot=(b.y+b.h+2-WY)*S,maxB=H-3-(bot+want*S);if(maxB<0)want=Math.max(0,want+maxB/S)}}}
 let nd=want>=drop?want:drop+(want-drop)*.2;if(Math.abs(want-nd)<.05)nd=want; // snap down at once (no overlap on the first frames), ease back up
 b.hintDrop=nd;if(nd){b.y+=nd;b.hintApplied=nd}} // move the real b.y down by the drop: sprite and hitbox always agree
function familyInit(b){b.st='idle';b.stT=1.4;b.open='none';b.stagger=0;b.staggered=false;b.famPasses=0;b.famStep=0;b.famLog=[];b.vx=0;b.air=0;
 if(b.fam==='F4'){b.mode='fly';b.y=GY-230-b.h*.2;b.x=G.camX+AW()/2}
 else if(b.fam==='F6'){b.mode='under';b.y=GY+8}
 else {b.y=GY-b.h;if(b.mode==='fly'||b.mode==='under'||b.mode==='dive'||b.mode==='rest')b.mode=null}
 if(b.fam==='F2')famPillars(b);b.hint=BOSS_HINT[b.fam]||'';flyKeepOnScreen(b);groundKeepOnScreen(b)}
function famMark(b,a){b.famAct=a;if(!b.famLog)b.famLog=[];if(b.famLog[b.famLog.length-1]!==a){b.famLog.push(a);if(b.famLog.length>40)b.famLog.shift()}}
// F1 Apex Theropod (#3 T-Rex, #9 Raptor Leader, #11 Allosaurus, #18 Giganotosaurus): prowl, bite lunge past the player, overshoot -> flank open
function famF1(b){const d=G.d;famMark(b,'biteLunge');
 if(b.st==='idle'){const tx=d.x+d.w/2-b.w/2,dist=tx-b.x;if(Math.abs(dist)>150)b.x+=Math.sign(dist)*.7*b.s;famClampX(b);
  if(famTick(b)){famGo(b,'tele',famTele(b,1.0));b.lungeDir=famDirTo(b);msg(b.n===3&&Math.random()<.3?'ROAAAR!':'!',b.x+b.w/2,b.y-20,'#ff5252')}}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){famGo(b,'lunge',.55);b.vx=b.lungeDir*Math.min(10.5,(b.T.o.fast?8.5:7.5)*b.s);beep(300,.12,'sawtooth',120)}}
 else if(b.st==='lunge'){b.x+=b.vx;const px=d.x+d.w/2,passed=b.lungeDir>0?b.x>px+30:b.x+b.w<px-30;const edge=b.x<=famL()||b.x>=famR(b);famClampX(b);
  if(passed||edge||famTick(b)){b.vx=0;famGo(b,'recover',0);famOpen(b,1.8,'flank','Overshot! Hit its tail side!');
   if(b.n===18&&famP2(b))bvSpawnProj(b,'P4')}}
 else{b.vx=0;if(!b.vuln)famGo(b,'idle',1.6*famPace(b))}}
// F2 Horned Charger (#4 Triceratops, #10 Pachycephalosaurus, #13 Carnotaurus): horn charge; #4/#10 ram bait pillars, #13 trips after its second pass
function famF2(b){famMark(b,b.n===13?'chargeTrip':'hornCharge');const P=b.n===13?null:famPillars(b);
 if(P)for(const p of P)if(p.down>0&&--p.down===0)p.hp=3;
 if(b.st==='idle'){const side=b.x+b.w/2<G.camX+AW()/2?1:-1;b.x+=side*0;if(famTick(b)){famGo(b,'tele',famTele(b,1.0));b.lungeDir=famDirTo(b);if(b.T.o.horn)msg('HORN CHARGE!',b.x+b.w/2,b.y-20,'#ffab40')}}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){
   if(isBoss13Fight(b)){
    // Always charge into the arena when starting against a wall, even if the player is behind the boss.
    const [L,Rr]=boss13Bounds(b);famClampX(b);
    if(b.x<=L+2)b.lungeDir=1;else if(b.x>=Rr-2)b.lungeDir=-1;
    else b.lungeDir=famDirTo(b);
    b.passed13=0;
   }
   famGo(b,'charge',3);b.vx=b.lungeDir*Math.min(10.5,7.5*b.s);b.chargeX0=b.x}}
 else if(b.st==='charge'){const ox=b.x;b.x+=b.vx;if(b.n===10)b.hopY=Math.abs(Math.sin((b.x-b.chargeX0)/60))*40;let ram=null;
  if(P)for(const p of P){if(p.down>0)continue;const cx=p.x+p.w/2;if((ox+b.w/2-cx)*(b.x+b.w/2-cx)<=0)ram=p}
  if(ram){b.x=b.vx>0?ram.x-b.w:ram.x+ram.w;b.vx=0;b.hopY=0;G.shake=15;beep(70,.3,'square',40);ram.hp--;if(b.n===10&&ram.hp<=0)ram.down=360;
   famGo(b,'stuck',0);famOpen(b,2.4,'flank','Stuck in the pillar! Hit its side!');if(famP2(b)&&b.n===4)bvSpawnProj(b,'P6');return}
  const px=G.d.x+G.d.w/2;
  const min13=isBoss13Fight(b)?Math.min(120,(famR(b)-famL(b))*.4):0;
  if(b.n===13&&Math.abs(b.x-(b.chargeX0??ox))>=min13&&((b.vx>0&&b.x>px+40)||(b.vx<0&&b.x+b.w<px-40)))b.passed13=1;
  const edge13=isBoss13Fight(b);
  const hitEdge=edge13?((b.vx<0&&b.x<=famL(b))||(b.vx>0&&b.x>=famR(b))||famTick(b)):(b.x<=famL()||b.x>=famR(b));
  if(hitEdge||b.passed13){famClampX(b);b.vx=0;b.hopY=0;b.famPasses=(b.famPasses||0)+1;b.passed13=0;
   if(b.n===13&&b.famPasses>=2){b.famPasses=0;famGo(b,'trip',0);famOpen(b,1.8,'back','Tripped! Jump on its back!')}
   else if(b.n===13){famGo(b,'tele',famTele(b,.8));b.lungeDir=famDirTo(b)}
   else famGo(b,'idle',1.5*famPace(b))}} // missed the pillar: stops at the edge with NO dizzy
 else{b.vx=0;if(!b.vuln)famGo(b,'idle',1.4*famPace(b))}}
// F3 Sauropod Titan (#1 Brontosaurus, #17 Iguanodon): foot stomp -> P6 ring toward the player, tail sweep 0.8 s later, tail planted
function famF3(b){famMark(b,'footStomp');const pace=()=>{const L=G.camX+AW()*.55,Rr=famR(b);b.x+=(b.vx||-.5)*b.s;if(b.x<L||b.x>Rr){b.x=Math.max(L,Math.min(Rr,b.x));b.vx=-(b.vx||-.5)}};
 if(b.st==='idle'){pace();if(famTick(b))famGo(b,'tele',famTele(b,1.0))}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){const dir=famDirTo(b);G.shake=18;beep(60,.4,'sawtooth',30);famWave(dir<0?b.x:b.x+b.w,dir,22);
   if(famP2(b)||b.n===17)b.w2=45;if(famP2(b))bvSpawnProj(b,'P1');famGo(b,'sweep',.8)}}
 else if(b.st==='sweep'){if(b.w2&&--b.w2===0){const dir=famDirTo(b);famWave(dir<0?b.x:b.x+b.w,dir,18);if(famP2(b))famWave(dir<0?b.x+b.w:b.x,-dir,18)}
  if(famTick(b)){const back=famDirTo(b)<0?1:-1;famWave(back<0?b.x:b.x+b.w,back,16,1);msg('Tail sweep!',b.x,b.y-20);famGo(b,'tail',0);famOpen(b,2.0,'tail','Tail planted! Hit its tail!')}}
 else{if(!b.vuln)famGo(b,'idle',1.6*famPace(b))}}
// F4 Sky Flyer (#2 Pterodactyl, #15 Quetzalcoatlus): high-band glide, telegraphed swoop, skims low (open back, mid-air stomp); never lands to rest
function famF4(b){const d=G.d,high=GY-230-b.h*.2;famMark(b,'swoop');
 if(b.st==='idle'){b.mode='fly';b.x=G.camX+AW()/2-b.w/2+Math.sin(G.el*1.3*b.s)*(AW()/2-b.w/2-30);b.y+=(high-b.y)*.1;
  if(famTick(b)){famGo(b,'tele',famTele(b,.9));b.swoopN=0}}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){b.mode='dive';b.tx=d.x+d.w/2-b.w/2;b.ty=(b.n===15&&!b.swoopN)?GY-90-b.h:GY-(b.n===2?30:40)-b.h;famGo(b,'swoop',.45);beep(900,.15,'sine',1500)}}
 else if(b.st==='swoop'){b.x+=(b.tx-b.x)*.08*b.s*1.6;b.y+=(b.ty-b.y)*.14;if(famTick(b))famGo(b,'skim',.9)}
 else if(b.st==='skim'){b.x+=Math.sign(b.tx-(G.camX+AW()/2)||1)*2.2*b.s;famClampX(b);const low=!(b.n===15&&!b.swoopN);
  if(low){b.open='back';b.vuln=Math.max(b.vuln,.2);b.say='Swooping low! Stomp its back!'}
  if(famTick(b)){if(b.n===15&&!b.swoopN){b.swoopN=1;b.vuln=0;b.open='none';b.y=GY-150;famGo(b,'tele',famTele(b,.6));return}
   b.vuln=0;b.open='none';b.say='';b.mode='fly';if(b.n===15)bvSpawnProj(b,'P3');famGo(b,'idle',2.0*famPace(b))}}
 else famGo(b,'idle',1)}
// F5 Armored Spiky (#5 Stegosaurus, #6 Ankylosaurus, #16 Therizinosaurus): tail/claw swing -> P6 ring, follow-through lean -> glowing side plate (flank)
function famF5(b){famMark(b,'swing');const pace=()=>{const dir=famDirTo(b);if(Math.abs(G.d.x-b.x)>170)b.x+=dir*.6*b.s;famClampX(b)};
 if(b.st==='idle'){pace();if(famTick(b))famGo(b,'tele',famTele(b,1.0))}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){const dir=famDirTo(b);famWave(dir<0?b.x:b.x+b.w,dir,24);if(b.n===6||famP2(b))famWave(dir<0?b.x+b.w:b.x,-dir,24);
   if(b.n===5){bvSpawnProj(b,'P1')}if(famP2(b)&&b.n!==5)bvSpawnProj(b,b.projSecondary||'P2');G.shake=12;beep(120,.2,'square',60);famGo(b,'lean',0);famOpen(b,1.6,'flank',b.n===16?'Guard down! Get behind it!':'Side plate glowing! Stomp near it!')}}
 else{if(!b.vuln)famGo(b,'idle',1.8*famPace(b))}}
// F6 Sail/Aquatic Hunter (#7 Spinosaurus, #14 Mosasaurus, #19 Baryonyx): submerged tracking, geyser marked by bubbles, burst, boss surfaces beside it (open back)
function famF6(b){const d=G.d;famMark(b,b.n===14?'breach':'geyser');
 if(b.st==='idle'){b.mode='under';b.y=GY+8;const tx=d.x+d.w/2-b.w/2;b.x+=Math.sign(tx-b.x)*Math.min(Math.abs(tx-b.x),2*b.s);
  if(famTick(b)){const gs=famGeysers(b);b.geyser=gs.reduce((m,g)=>Math.abs(g-(d.x+d.w/2))<Math.abs(m-(d.x+d.w/2))?g:m,gs[0]);b.geyserN=famP2(b)?2:1;famGo(b,'tele',famTele(b,.9))}}
 else if(b.st==='tele'){b.tele=1;if((G.el*60|0)%8===0)G.parts.push({x:b.geyser+R(-8,8),y:GY-2,vx:0,vy:-1.5,l:.6,r:3,c:'#b3e5fc'});
  if(famTick(b)){famGo(b,'burst',.6);beep(150,.3,'sine',500);for(let i=0;i<14;i++)G.parts.push({x:b.geyser+R(-10,10),y:GY-4,vx:R(-2,2),vy:R(-9,-4),l:.8,r:R(3,6),c:'#81d4fa'});
   if(d.on&&Math.abs(d.x+d.w/2-b.geyser)<26){d.vy=-13;msg('Geyser!',d.x,d.y-30,'#81d4fa')}}}
 else if(b.st==='burst'){if((G.el*60|0)%3===0)for(let i=0;i<2;i++)G.parts.push({x:b.geyser+R(-10,10),y:GY-R(20,120),vx:R(-1,1),vy:-3,l:.5,r:4,c:'#81d4fa'});
  if(b.stT<.3&&b.mode==='under'){b.mode='up';const side=b.geyser>G.camX+AW()/2?-1:1;b.x=b.geyser+(side<0?-b.w-10:10)-0;famClampX(b);b.y=GY-b.h;G.shake=14;msg(b.n===19?'CLAW SNATCH!':'SPLASH!',b.x+b.w/2,b.y-20,'#81d4fa')}
  if(famTick(b)){if(b.geyserN>1){b.geyserN--;famGo(b,'tele',famTele(b,.7));b.mode='under';return}
   b.mode='rest';famGo(b,'surface',0);if(b.n===19){famOpen(b,1.6,'flank','Slipped! Hit its side!')}else if(b.n===14)famOpen(b,1.8,'back','Breach! Jump on its back when it surfaces!');else famOpen(b,1.8,'back','Sail exposed! Drop on its back!');if(famP2(b)&&b.n!==7)bvSpawnProj(b,'P4')}}
 else{if(!b.vuln){famGo(b,'idle',1.8*famPace(b));b.mode='under'}}}
// F7 Crest/Frill Spitter (#8 Parasaurolophus, #12 Dilophosaurus): paces right half, wind-up (weapon hit interrupts -> stunned), spit/call, out-of-breath flank window
function famF7(b){famMark(b,b.T.o.honk?'call':'spit');const pace=()=>{const L=G.camX+AW()*.45,Rr=famR(b);b.x+=(b.vx||-.6)*b.s;if(b.x<L||b.x>Rr){b.x=Math.max(L,Math.min(Rr,b.x));b.vx=-(b.vx||-.6)}};
 if(b.st==='idle'){pace();if(famTick(b))famGo(b,'tele',famTele(b,.8))}
 else if(b.st==='tele'){b.tele=1;b.winding=1;pace();if(famTick(b)){b.winding=0;const cfg=thrCfg(),n=3+(Dbase()>=8?1:0)+(famP2(b)?0:0);
   if(b.T.o.honk){msg('HONK HONK!',b.x+b.w/2,b.y-20,'#fff59d');beep(220,.4,'square',330);famWave(b.x,-1,16);bvSpawnProj(b,'P5')}
   else{msg('SPIT!',b.x+b.w/2,b.y-20,'#b2ff59');for(let i=0;i<n;i++){const tx=G.d.x+G.d.w/2+(i-(n-1)/2)*90;bvSpawnProj(b,'P4');const P=G.bossProj,q=P[P.length-1];if(q&&q.kind==='glob'){const sx=q.x,sy=q.y,Tf=cfg.T+10,g=.35;q.vx=(tx-sx)/Tf;q.vy=(GY-12-sy-.5*g*Tf*Tf)/Tf}}}
   famGo(b,'breath',0);famOpen(b,1.5,'flank','Out of breath! Hit its side!')}}
 else{b.winding=0;if(!b.vuln)famGo(b,'idle',1.6*famPace(b))}}
// F8 Colossus King (#20): Stage 1 bite lunge + boulders/plates, Stage 2 tail slam + rings both ways + lava pools, Stage 3 meteors/feathers/geyser, core opens after every 3rd attack
function famF8(b){const stg=b.stage||1;famMark(b,stg===1?'kingBiteLunge':stg===2?'kingTailSlam':'kingCoreFinale');
 if(stg===1){const s0=b.st;famF1(b);if(s0==='tele'&&b.st==='lunge')bvSpawnProj(b,'P1');return}
 if(b.st==='idle'){if(famTick(b))famGo(b,'tele',famTele(b,1.0))}
 else if(b.st==='tele'){b.tele=1;if(famTick(b)){b.atkN=(b.atkN||0)+1;
   if(stg===2){famWave(b.x,-1,24,1);famWave(b.x+b.w,1,24,1);bvSpawnProj(b,'P4');G.shake=16}
   else{const k=b.atkN%3;bvSpawnProj(b,k===1?'P3':k===2?'P5':'P6');if(k===0){const d=G.d;if(d.on&&Math.abs(d.x-b.x)<60)d.vy=-13}}
   famGo(b,'after',0);
   if(stg===2)famOpen(b,1.6,'flank','Leaning! Stomp its side to expose the core!');
   else if(b.atkN%3===0)famOpen(b,1.8,'core','Core open! Hit the core!');
   else famGo(b,'idle',1.2*famPace(b))}}
 else{if(!b.vuln)famGo(b,'idle',(stg===2?1.6:1.3)*famPace(b))}}
// WO-DC-INTRO-TEXT-CLEAR-2: #3 T-Rex's drawn box reaches up into the GRAB/Touch hint lines on the first entrance frames, while the camera is still zoomed in (ZK small, S large). groundKeepOnScreen only clamps x, so move the REAL b.y down (sprite and hitbox agree) until the drawn top clears the hint band (+4 px gap +8 px for shake/rounding), entrance only (bossHint showing). Same band, snap-down and ease-back as pteroTextClear; the drop is undone before the AI runs next frame.
function trexTextClear(b){if(!b||b.fam==='F4'||b.gone)return; // WO-DC-GROUND-HINT-TEXT-CLEAR: every ground (non-F4) boss; F6 #7/#14/#19 skipped while submerged (mode 'under')
 const drop=b.hintDrop||0;
 let want=0;
 if(G.bossHint&&b.mode!=='under'){const c=SPR.boss[b.T.i]&&SPR.boss[b.T.i][0],f=SPR.w2BossFrame?SPR.w2BossFrame(b):null;
  if(c&&f&&f.width>0&&f.height>0){const lh=c.height*b.T.sc,th=Math.max(lh*1.24,Math.max(b.h*1.18,108)),tw=th*(f.width/f.height),cx=b.x+b.w/2;
   const top=(b.y+b.h+2-th-WY)*S,sL=(cx-tw/2-G.camX)*S,sR=(cx+tw/2-G.camX)*S,bd=pteroTextBand(true),gap=4;
   if(sL<bd.R+6&&sR>bd.L-6&&top<bd.B+gap+8){want=(bd.B+gap+8-top)/S;const bot=(b.y+b.h+2-WY)*S,maxB=H-3-(bot+want*S);if(maxB<0)want=Math.max(0,want+maxB/S)}}}
 let nd=want>=drop?want:drop+(want-drop)*.2;if(Math.abs(want-nd)<.05)nd=want;
 b.hintDrop=nd;if(nd){b.y+=nd;b.hintApplied=nd}}
const FAMILY={F1:{act:famF1},F2:{act:famF2},F3:{act:famF3},F4:{act:famF4},F5:{act:famF5},F6:{act:famF6},F7:{act:famF7},F8:{act:famF8}};
function familyAct(b){if(b.fam==null)bvSetup(b);if(!b.st)familyInit(b);
 if(b.hintApplied){b.y-=b.hintApplied;b.hintApplied=0} // WO-DC-PTERO-HINT-HITBOX: undo last frame's hint drop so the AI works on the un-dropped y
 // stagger (set by a counter hit in hitBoss) ticks down and pauses the boss: no movement, no attack, stays open
 if(b.stagger>0){b.stagger--;b.staggered=true;b.vx=0;b.tele=0;if(b.vuln<b.stagger/60+.1)b.vuln=b.stagger/60+.1;if(b.stagger<=0){b.stagger=0;b.staggered=false}pteroTextClear(b);trexTextClear(b);boss13KeepOnScreen(b);return}
 b.staggered=false;(FAMILY[b.fam]||FAMILY.F1).act(b);b.famActed=b.fam;flyKeepOnScreen(b);groundKeepOnScreen(b);pteroTextClear(b);trexTextClear(b);boss13KeepOnScreen(b)}
function startBoss(){if(!G.running||G.boss||G.inBonus)return;const T0=BOSSES[G.bossN%NBOSS];G.bossN++;G.ch=null;G.rival=null;G.lava=[];G.meteors=[];G.waves=[];
 const KS=['people','critters','littles','rangers','bigs','boulders'];G.bossStash={};KS.forEach(k=>{G.bossStash[k]=G[k];G[k]=[]});G.fly=[];G.safe=[];G.toss=[];G.noms=[];
 G.arenaW=bossVW();const ae=edgeIn();G.arena=[{x:G.camX-40,y:GY,w:AW()+80,h:800,k:'arena'},{x:G.camX-30,y:GY-900,w:30+ae.l,h:900,k:'wall'},{x:G.camX+AW()-ae.r,y:GY-900,w:30+ae.r,h:900,k:'wall'}];G.solids.push(...G.arena);
 G.solids=G.solids.filter(s=>!(s.k!='arena'&&s.k!='wall'&&s.x<G.camX+AW()&&s.x+s.w>G.camX&&s.y<GY));if(G.d.y>GY-G.d.h)G.d.y=GY-G.d.h-2;
 const c=SPR.boss[T0.i][0],n=T0.n,b={T:T0,n,w:Math.round(c.width*T0.sc*.8),h:Math.round(c.height*T0.sc*.8),hp:bossHP(n),s:bossSpd(n),vuln:0,bonked:0,say:''};b.max=b.hp;b.inv=0;ARCH[T0.a].init(b);G.boss=b;bvSetup(b);familyInit(b);
 G.banner=null;G.bossHint={t:'GRAB THE FALLING WEAPONS! DODGE THE BOSS!',n:'BOSS '+n+'/'+NBOSS+' · '+T0.short,l:5.5};G.drops=[];G.bitems=[];G.pshots=[];G.bshots=[];G.held=null;G.dropT=2;b.thT=thrCfg().every+1;trexTextClear(b);updAtk();say('Grab the falling weapons! Dodge the boss!');beep(300,.2);pT(()=>beep(200,.4),200)}
function updBoss(){const b=G.boss,d=G.d;if(b.transition>0){b.vx=0;b.tele=0;b.inv=Math.max(b.inv||0,2);return} // QA: no bossArms (throws/drops) and boss invulnerable during the enrage/stage roar transition
 if(b.gone){b.x+=7;b.y-=2;
  const remEggs=(G.starCoins||[]).filter(c=>c.bossEgg&&!c.taken&&!c.already);
  if(b.x>G.camX+AW()+200){
   if(G.bossEggWait==null)G.bossEggWait=remEggs.length?270:0;
   if(remEggs.length>0&&G.bossEggWait>0){G.bossEggWait--;return}
   G.bossEggWait=null;G.boss=null;G.drops=[];G.bitems=[];G.pshots=[];G.bshots=[];G.held=null;updAtk();G.solids=G.solids.filter(s=>!G.arena.includes(s));const ax=G.camX+AW()+40;G.arenaW=0;if(G.bossStash)for(const k in G.bossStash)G[k]=G[k].concat(G.bossStash[k].filter(o=>o.x>ax));G.bossStash=null;G.arena=null;if(G.bossN>=NBOSS)startPostDance(G.lvlN||G.cur,true);else{saveRun();startPostDance(G.lvlN||G.cur)}}return}
 familyAct(b);bossArms(b); // QA: 8 spec families F1..F8 (was legacy ARCH[b.T.a].act)
 if(b.inv)b.inv--;if(b.vuln){b.vuln-=1/60;if(b.vuln<=0){b.vuln=0;b.bonked=0;b.say='';if(b.T.a=='mega')b.ph++}}
 if(ov(d,b)){const top=d.vy>0&&d.y+d.h-b.y<Math.max(26,b.h*.45);if(top){d.vy=-10;d.y=b.y-d.h;if(!b.inv)hitBoss(b,'BONK!')}
  else if(G.roll&&Math.abs(d.vx)>3&&!b.inv){hitBoss(b,'SPIN ATTACK!');d.vx=-Math.sign(d.vx)*6;d.vy=-6}
  else if(!b.vuln&&!G.hit&&!b.inv){hurt('Ouch!');knock({x:b.x+b.w/2})}else if(!G.push)knock({x:b.x+b.w/2})}}
function hintSafe(){return !!(G.bossHint&&G.boss&&!G.boss.gone)} // WO-DC-GROUND-HINT-TEXT-CLEAR: while the boss hint shows, no boss hits the dino and nothing hits the boss
function hitBoss(b,t,dmg,force){if(hintSafe())return;if(b.gone||b.transition>0||(b.inv&&!force))return; // QA: invulnerable (even to weapons) during the roar transition
 if(force&&b.fam==='F7'&&b.winding&&b.st==='tele'){b.winding=0;b.stagger=120;b.staggered=true;b.st='breath';famOpen(b,2.0,'mouth','Interrupted! Stunned!');} // F7 sonic interrupt
 if(b.fam==='F8'&&b.stage===1&&b.plates>0){b.plateHits=(b.plateHits||0)+1;if(b.plateHits>=2){b.plateHits=0;b.plates--}} // King plates tick down (2 hits each)
 if(b.fam==='F8'&&b.stage===1&&b.plates===0&&!b.platesBroken&&b.hp>0&&!(b.transition>0)){b.platesBroken=true;bvStartTransition(b,'stage2');b.stage=2;b.phase=2} // all 3 plates broken -> armor shed (Stage 2)
 const wOpen=b.vuln>0;if(force&&wOpen){dmg=(dmg||1)+BOSS_COUNTER_BONUS;b.stagger=60;b.staggered=true;t=t+' COUNTER! +'+BOSS_COUNTER_BONUS}b.bonked=1;b.hp=Math.max(0,b.hp-(dmg||1));b.inv=45;b.vuln=Math.max(b.vuln||0,.5);G.bossHint=null;G.shake=10;beep(900,.15,'square',300);msg(t,b.x+b.w/2,b.y-20,'#ffea00');
 bvCheckPhase(b);
 if(b.hp<=0){b.gone=1;b.vuln=0;G.bossProj=[];G.bossEggWait=null;const pts=500*G.bossN;G.score+=pts;msg('Boss beaten! +'+pts,G.d.x,G.d.y-80,'#ffea00');b.say='💫 KNOCKED OUT! 💫';G.bossHint=null;G.bshots=[];G.banner={t:'KNOCKED OUT! GRAB THE EGGS!',l:2.6};UNL('flame');beep(523,.2);pT(()=>beep(784,.2),200);pT(()=>beep(1046,.4),400);spawnBossEggs(b);hud()}}
// ---- boss weapons (parachute drops) + boss throws ----
const THROW={easy:{every:5,T:100},medium:{every:3.4,T:82},hard:{every:2.3,T:64}};
const ITEMS={flame:{n:'FIRE',e:'🔥',dmg:2,say:'FIRE BREATH!'},hammer:{n:'STONE HAMMER',e:'🔨',dmg:3,say:'HAMMER SMASH!'},wheel:{n:'STONE WHEEL',e:'🛞',dmg:2,say:'WHEEL ROLL!'}};
function updAtk(){const b=$('ba');if(!b)return;b.classList.toggle('hide',!(G.held&&G.boss&&!G.boss.gone));if(G.held)b.innerHTML=ITEMS[G.held].e+'<small>ATTACK</small>'}
function useAtk(){if(!G.running||!G.held||!G.boss||G.boss.gone)return;const k=G.held,d=G.d,b=G.boss;G.held=null;updAtk();d.f=b.x+b.w/2>d.x+d.w/2?1:-1;
 const sh={k,x:d.x+d.w/2,y:k=='wheel'?GY-24:d.y+8,vx:d.f*7,vy:k=='wheel'?0:-6,a:0,l:150};G.pshots.push(sh);if(k=='flame'){G.flame=40}msg(ITEMS[k].say,d.x+d.w/2,d.y-40,'#ffea00');beep(700,.1,'sine',1400);pT(()=>beep(300,.2,'sawtooth',120),90)}
function bossArms(b){const d=G.d,cfg=thrCfg();
 if(!b.gone){if((G.dropT-=1/60)<=0){G.dropT=R(5,10);const k=pickA(Object.keys(ITEMS));G.drops.push({x:R(G.camX+50,G.camX+AW()*.55),y:-40,k,st:'fall',vx:0,v:RI(0,5)})}
  if(!b.vuln&&b.mode!='under'&&(b.thT-=1/60)<=0){b.thT=cfg.every*Math.max(.6,1-.022*((b.n||1)-1))*R(.85,1.15);b.thTele=.75;beep(880,.08);pT(()=>beep(880,.08),130)}
  if(b.thTele>0){b.thTele-=1/60;if(b.thTele<=0){const tx=d.x+d.w/2+R(-10,10),ty=groundTop(tx);if(ty!=null)(hintSafe()?[]:G.bshots).push({k:b.T.throwK,sx:b.x+b.w*(b.x>d.x?.15:.85),sy:b.y+12,tx,ty,t:0,T:cfg.T});const ex=Math.min(3,(b.n>=12?1:0)+(b.n>=6?1:0)+DK.extra(Dbase()));for(let i=0;i<ex;i++){const x2=tx+(i%2?-1:1)*R(70,110)*(1+(i>>1)),y2=groundTop(x2);if(y2!=null)(hintSafe()?[]:G.bshots).push({k:b.T.throwK,sx:b.x+b.w/2,sy:b.y+12,tx:x2,ty:y2,t:0,T:cfg.T+8})}beep(240,.15,'triangle',120)}}}
 G.drops=G.drops.filter(c=>{if(c.st=='fall'){c.y+=2.1;c.x+=Math.sin(G.el*2+c.v)*.3;if(c.y+26>=GY){c.y=GY-26;c.st='run';G.bitems.push({x:c.x-2,y:GY-22,w:22,h:22,k:c.k,l:900});c.vx=(c.x<d.x?-1:1)*3;msg('HERE!',c.x+9,c.y-20,'#b2ff59')}}else c.x+=c.vx;return c.x>G.camX-40&&c.x<G.camX+VW+40});
 G.bitems=G.bitems.filter(it=>{it.l--;if(!G.held&&ov(d,it)){G.held=it.k;updAtk();msg('GOT '+ITEMS[it.k].n+'! TAP ATTACK!',d.x+d.w/2,d.y-50,'#ffea00');beep(988,.1);pT(()=>beep(1319,.15),90);return false}return it.l>0});
 G.pshots=G.pshots.filter(q=>{q.l--;q.a+=.3;const cx=b.x+b.w/2,cy=b.y+b.h/2;if(q.k=='wheel'&&Math.abs(cx-q.x)>50&&!(b.mode=='fly')){q.x+=q.vx;q.vx+=Math.sign(cx-q.x)*.15;q.vx=Math.max(-9,Math.min(9,q.vx))}
  else{const dx=cx-q.x,dy=cy-q.y,L=Math.hypot(dx,dy)||1;q.vx+=(dx/L*9-q.vx)*.12;q.vy+=(dy/L*9-q.vy)*.12;q.x+=q.vx;q.y+=q.vy}
  if(q.k=='flame')G.parts.push({x:q.x,y:q.y,vx:R(-1,1),vy:R(-1,1),l:.4,r:R(4,7),c:pickA(['#ff6d00','#ffea00'])});
  if(!b.gone&&q.x>b.x-8&&q.x<b.x+b.w+8&&q.y>b.y-12&&q.y<b.y+b.h+12){hitBoss(b,ITEMS[q.k].say,ITEMS[q.k].dmg,true);for(let i=0;i<14;i++)G.parts.push({x:q.x,y:q.y,vx:R(-4,4),vy:R(-6,-1),l:.8,r:R(3,6),c:q.k=='flame'?'#ff6d00':'#bdbdbd'});return false}return q.l>0&&!b.gone});
 G.bshots=G.bshots.filter(o=>{o.t++;if(o.t>=o.T){for(let i=0;i<10;i++)G.parts.push({x:o.tx,y:o.ty,vx:R(-3,3),vy:R(-5,-1),l:.7,r:R(3,6),c:THROWC[o.k]||'#8d6e63'});beep(110,.15,'triangle',60);
  if(Math.abs(d.x+d.w/2-o.tx)<20+d.w/2&&d.y+d.h>o.ty-55)hurt(THROWN[o.k]||'Bonk!');return false}return true})}
const HAMMER_IMG=new Image();HAMMER_IMG.decoding='async';HAMMER_IMG.src='assets/stone_hammer.webp';
function drawItem(k,x,y,s,a){ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a);if(k=='flame')spr(SPR.flame,-8*s/2.6,-6*s/2.6,s);else if(k=='hammer'&&HAMMER_IMG.complete&&HAMMER_IMG.naturalWidth){const hh=15*s,hw=hh*HAMMER_IMG.naturalWidth/HAMMER_IMG.naturalHeight;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(HAMMER_IMG,-hw/2,-hh/2,hw,hh)}
 else if(k=='hammer'){ctx.fillStyle='#000';ctx.fillRect(-2,-4,5,18);ctx.fillStyle='#8d5a2b';ctx.fillRect(-1,-3,3,16);ctx.fillStyle='#000';ctx.fillRect(-10,-12,21,11);ctx.fillStyle='#9e9e9e';ctx.fillRect(-9,-11,19,9);ctx.fillStyle='#cfcfcf';ctx.fillRect(-9,-11,19,3)}
 else{ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.fill();ctx.fillStyle='#9e9e9e';ctx.beginPath();ctx.arc(0,0,10.5,0,7);ctx.fill();ctx.fillStyle='#6d6d6d';ctx.fillRect(-10,-1.5,20,3);ctx.fillRect(-1.5,-10,3,20);ctx.fillStyle='#3e3e3e';ctx.beginPath();ctx.arc(0,0,3.5,0,7);ctx.fill()}ctx.restore()}
const THROWC={rock:'#8d6e63',bone:'#fff8e1',fire:'#ff6d00',log:'#8d5a2b',spike:'#e65100',shell:'#a1887f',fish:'#4fc3f7',note:'#fff59d',egg:'#fffde7',coconut:'#6d4c41',tooth:'#ffffff',acid:'#76ff03',mud:'#5d4037',water:'#4fc3f7',feather:'#ff8a65',leaf:'#66bb6a',pinecone:'#a1887f',lava:'#ff3d00',crab:'#ef5350',comet:'#ffd600'};
function drawThrow(k,x,y){const c=THROWC[k]||'#888',spin=G.el*8;ctx.save();ctx.translate(x,y);const C=(r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill()};const E=(rx,ry,col,a)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,rx,ry,a||0,0,7);ctx.fill()};
 if(k=='rock')spr(SPR.boulder,-12,-12,3);else if(k=='bone'){ctx.rotate(spin);spr(SPR.bone,-12,-4.5,3)}else if(k=='fire')spr(SPR.meteor,-12,-12,3);
 else if(k=='log'){ctx.rotate(spin);ctx.fillStyle='#000';ctx.fillRect(-15,-7,30,14);ctx.fillStyle=c;ctx.fillRect(-14,-6,28,12);ctx.fillStyle='#d7a86e';ctx.fillRect(10,-6,4,12)}
 else if(k=='spike'){ctx.rotate(spin);ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(9,9);ctx.lineTo(-9,9);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(7,7);ctx.lineTo(-7,7);ctx.fill()}
 else if(k=='shell'){ctx.rotate(spin);E(13,9,'#000');E(11,7,c);ctx.fillStyle='#6d4c41';ctx.fillRect(-6,-2,4,4);ctx.fillRect(2,-2,4,4)}
 else if(k=='fish'||k=='crab'){const a=Math.sin(G.el*18);if(k=='fish'){ctx.save();ctx.translate(-9,0);ctx.rotate(a*.65);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-9,-8);ctx.lineTo(-7,0);ctx.lineTo(-9,8);ctx.closePath();ctx.fill();ctx.restore();E(13,7,'#000');E(11,5,c);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-6,8+a*3);ctx.lineTo(4,3);ctx.closePath();ctx.fill();ctx.fillStyle='#000';ctx.fillRect(5,-2,3,3)}else{ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.lineCap='round';for(const side of [-1,1]){for(let j=0;j<3;j++){const q=Math.sin(G.el*18+j*2+(side>0?Math.PI:0));ctx.beginPath();ctx.moveTo(side*7,2+j*2);ctx.lineTo(side*(13+j),5+j*2-q*2);ctx.lineTo(side*(15+j+q*2),10+j);ctx.stroke()}ctx.beginPath();ctx.moveTo(side*8,-2);ctx.lineTo(side*13,-6+a*side*3);ctx.stroke();ctx.fillStyle=c;ctx.fillRect(side<0?-16:10,-9+a*side*3,6,6)}E(12,8,'#000');E(10,6,c);ctx.fillStyle='#fff';ctx.fillRect(-4,-6,3,3);ctx.fillRect(2,-6,3,3)}}
 else if(k=='note'){ctx.fillStyle='#000';ctx.font='bold 30px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♪',1,1);ctx.fillStyle=c;ctx.fillText('♪',0,0)}
 else if(k=='egg'){ctx.rotate(spin*.5);E(9,12,'#000');E(7.5,10.5,c);ctx.fillStyle='#8bc34a';ctx.fillRect(-3,-4,3,3);ctx.fillRect(2,3,3,3)}
 else if(k=='coconut'||k=='mud'||k=='pinecone'){C(11,'#000');C(9.5,c);ctx.fillStyle=k=='coconut'?'#3e2723':k=='mud'?'#3e2723':'#6d4c41';if(k=='pinecone'){for(let i=-6;i<=6;i+=4)ctx.fillRect(-7,i,14,2)}else{ctx.fillRect(-4,-4,3,3);ctx.fillRect(2,1,3,3);ctx.fillRect(-2,3,2,2)}}
 else if(k=='tooth'){ctx.rotate(spin);ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(-8,-10);ctx.lineTo(8,-10);ctx.lineTo(0,14);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-6,-8);ctx.lineTo(6,-8);ctx.lineTo(0,10);ctx.fill()}
 else if(k=='acid'||k=='water'||k=='lava'){C(11,'#000');C(9.5,c);C(4,k=='lava'?'#ffea00':'#fff')}
 else if(k=='feather'||k=='leaf'){ctx.rotate(Math.sin(spin*.6)*.8);E(14,6,'#000');E(12.5,4.5,c);ctx.fillStyle='#000';ctx.fillRect(-14,-1,26,2)}
 else{ctx.rotate(spin);for(let i=0;i<10;i++){ctx.fillStyle=['#f44336','#ffeb3b','#4caf50','#2196f3','#e040fb'][i%5];ctx.fillRect(-18-i*2,-3,6,6)}ctx.fillStyle='#000';ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?6:14,a=i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill();ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?4:12,a=i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.fill()}
 ctx.restore()}
function drawBossArms(){const b=G.boss;if(!b)return;
 for(const o of G.bshots){const k=o.t/o.T,x=o.sx+(o.tx-o.sx)*k,y=o.sy+(o.ty-20-o.sy)*k-Math.sin(k*Math.PI)*150;const fl=(G.el*8|0)%2;
  ctx.fillStyle='rgba(0,0,0,'+(.15+.3*k)+')';ctx.fillRect(o.tx-(20*k+8),o.ty-4,(20*k+8)*2,6);ctx.fillStyle=fl?'#ff1744':'#ffea00';ctx.fillRect(o.tx-30,o.ty-3,10,4);ctx.fillRect(o.tx+20,o.ty-3,10,4);ctx.fillRect(o.tx-2,o.ty-14,4,8);
  drawThrow(o.k,x,y)}
 if(b.thTele>0&&!b.gone){pxText('!',b.x+b.w/2,b.y-90,34,'#ff1744','center')}
 for(const c of G.drops){if(c.st=='fall'){spr(SPR.chute,c.x-13,c.y-34,3);drawItem(c.k,c.x+9,c.y+30,2.2)}spr(SPR.person[c.v][(c.st=='run'&&(G.el*10|0)%2)?1:0],Math.round(c.x),Math.round(c.y),2.2,c.vx<0)}
 for(const it of G.bitems){if(it.l<120&&(it.l>>3)%2)continue;const bob=Math.sin(G.el*5)*3;ctx.fillStyle='rgba(255,234,0,.35)';ctx.beginPath();ctx.arc(it.x+11,it.y+8+bob,18,0,7);ctx.fill();drawItem(it.k,it.x+11,it.y+10+bob,2.6)}
 for(const q of G.pshots)drawItem(q.k,q.x,q.y,2.6,q.k=='flame'?0:q.a);
 if(G.held){const d=G.d;drawItem(G.held,d.x+d.w/2,d.y-24+Math.sin(G.el*6)*2,2)}}
// ---- bonus room ----
function enterBonus(){if(G.inBonus||G.boss)return;const keep=['solids','people','littles','critters','rangers','bigs','boulders','vols','pel','gemsW','deco','portals'];G.saved={camX:G.camX,dx:G.d.x,dy:G.d.y,ch:G.ch,rival:G.rival};keep.forEach(k=>G.saved[k]=G[k]);
 G.inBonus=1;G.bonusT=12;G.ch=null;G.rival=null;G.lava=[];G.meteors=[];const e=edgeIn(),X=-5000,w=Math.max(VW-e.l-e.r,360);G.camX=X-e.l;G.bonusX=X;G.bonusW=w;
 G.solids=[{x:X-30-e.l,y:GY,w:w+60+e.l+e.r,h:800,k:'g'},{x:X-30-e.l,y:GY-900,w:30+e.l,h:900,k:'wall'},{x:X+w,y:GY-900,w:30+e.r,h:900,k:'wall'},{x:X+60,y:GY-110,w:T*3,h:18,k:'p'},{x:X+w-150,y:GY-110,w:T*3,h:18,k:'p'}];
 G.people=Array.from({length:40},()=>({x:R(X+6,X+w-24),y:GY-26,w:18,h:26,vx:0,vy:0,e:pickA(PEOPLE)}));G.littles=[];G.critters=[];G.rangers=[];G.bigs=[];G.boulders=[];G.vols=[];G.portals=[];G.deco=[];
 G.pel=Array.from({length:6},()=>({x:R(X+30,X+w-30),y:GY-R(60,170)}));G.gemsW=[{x:X+w/2,y:GY-150}];G.d.x=X+30;G.d.y=GY-60;G.d.vx=G.d.vy=0;G.d.jOn=0;G.d.jN=0;
 G.banner={t:'🤫 SECRET BONUS ROOM!',l:2};beep(880,.1);pT(()=>beep(1175,.2),120);hud()}
function exitBonus(){const s=G.saved;Object.assign(G,{solids:s.solids,people:s.people,littles:s.littles,critters:s.critters,rangers:s.rangers,bigs:s.bigs,boulders:s.boulders,vols:s.vols,pel:s.pel,gemsW:s.gemsW,deco:s.deco,portals:s.portals,camX:s.camX});G.d.x=s.dx;G.d.y=s.dy-40;G.d.vy=0;G.d.jOn=0;G.d.jN=0;G.inBonus=0;G.chT=8;msg('Back to the run!',G.d.x,G.d.y-40,'#ffea00');hud()}

// ---- v33 (WO-DC-V33-LEVEL-LENGTH-VOLCANO-END, Jeremy t2997u/t2998u/t3009u/t3010u) ----
function lvlEndVol(){if(!G.vols)return null;for(const v of G.vols)if(v.end&&v.sec===G.cur)return v;return null}
function lvlNearEnd(dist){const v=lvlEndVol();return !!(v&&G.d&&G.d.x+G.d.w>v.x-dist)}
const d0w=()=>34;
function lvlFrozen(){return !!((G.finale&&G.finale.active&&G.finale.phase&&G.finale.phase!=='dance')||lvCurtain())}
// ---- t5386u (Jeremy, Door M-717456 / M-466335): safe celebration dance, then fade to black + new level title card, then fade into the new level ----
const LV_DANCE=180,LV_FADE=33,LV_HOLD=90; // frames: 3.0 s dance, 0.55 s fades, 1.5 s title hold
function lvCurtain(){const T=G.lvTrans;return !!(T&&T.ph!=='in')}
function lvSafeNow(){return !!((G.finale&&G.finale.active)||G.lvTrans)}
function lvSafe(){if(!lvSafeNow())return;const TT=G.lvTrans;if(TT&&(TT.ph==='title'||TT.ph==='in')&&!(G.finale&&G.finale.active))return;['littles','rangers','boulders','meteors','lava','waves','bigs','haz','bshots','bossProj','fly','noms'].forEach(k=>{if(Array.isArray(G[k])&&G[k].length)G[k]=[]});G.ch=null;G.rival=null;G.busyVol=null;
 const F=G.finale;if(F&&F.hearts0!=null&&G.hearts<F.hearts0)G.hearts=F.hearts0;if(F&&F.lives0!=null&&G.lives<F.lives0)G.lives=F.lives0}
function lvDanceBound(){const F=G.finale,d=G.d;if(!F||!F.active||F.phase!=='dance'||!d)return;const lo=Math.max(F.lo!=null?F.lo:G.camX+8,G.camX+8),v=F.vol,hi=Math.min(v?v.x-d.w-10:G.camX+VW-d.w-8,G.camX+VW-d.w-8);
 if(d.x<lo){d.x=lo;if(d.vx<0)d.vx=0}if(d.x>hi){d.x=hi;if(d.vx>0)d.vx=0}
 if(d.y>GY+8){const gt=groundTop(d.x+d.w/2);d.y=(gt!=null?gt:GY)-d.h;d.vy=0;d.vx=0}}
function lvTitleFor(){if(G.boss&&!G.boss.gone)return{a:'BOSS '+G.boss.n+'/'+NBOSS,b:String((Array.isArray(G.boss.T)?G.boss.T[0]:(G.boss.T.name||G.boss.T.short))||(BOSSES[(G.boss.n-1)%NBOSS]||[])[0]||'').toUpperCase(),c:'LEVEL '+fmtLvl(G.lvlNext||G.cur)+' COMES NEXT'};
 if(G.parachuteGame&&G.parachuteGame.active)return{a:'BONUS ROUND',b:'PARACHUTE PEOPLE CATCH',c:''};
 const s=(G.secs||[]).find(q=>q.n===G.cur)||curSec(G.d.x);return{a:'LEVEL '+fmtLvl(G.cur),b:String(s&&s.biome&&s.biome.n||'').toUpperCase(),c:''}}
function lvBegin(kind){if(G.lvTrans)return;G.lvTrans={ph:'out',t:0,a:0,kind,title:null}}
function lvLoad(T){if(T.kind==='finale'){const F=G.finale;if(F&&F.active){if(F.post){F.active=false;F.timer=0;F.done=true;F.nextGoalPending=true;if(G.pgAfterBoss&&!G.boss&&G.running){const s=G.pgAfterBoss;G.pgAfterBoss=0;startParachuteGame(s)}}else endFinale()}}
 if(G.lvlNext&&G.running&&!G.dying&&!G.boss&&!G.inBonus&&!G.arena&&!(G.parachuteGame&&G.parachuteGame.active)&&!G.pgAfterBoss&&(G.bossN||0)<NBOSS){const n=G.lvlNext;G.lvlNext=0;lvlStart(n)}
 G.msgs=[];G.banner=null;G.secBanner=null;G.hit=0;T.title=lvTitleFor()}
function updLvTrans(){const T=G.lvTrans;if(!T)return;T.t++;
 if(T.ph==='out'){T.a=Math.min(1,T.t/LV_FADE);if(T.t>=LV_FADE){T.a=1;T.ph='title';T.t=0;lvLoad(T)}}
 else if(T.ph==='title'){T.a=1;if(T.t>=LV_HOLD){T.ph='in';T.t=0}}
 else if(T.ph==='in'){T.a=Math.max(0,1-T.t/LV_FADE);if(T.t>=LV_FADE){G.lvTrans=null;const F=G.finale;if(F&&F.active){F.active=false;F.timer=0;F.done=true;F.nextGoalPending=true}}}}
function lvDrawTitle(){const T=G.lvTrans;if(!T||!(T.a>0))return;const dpr=Math.min(window.devicePixelRatio||1,2);ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=T.a;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 if(T.title&&(T.ph==='title'||T.ph==='in')){const k=Math.max(.6,Math.min(1.6,H/412)),cx=W/2,cy=H/2;ctx.globalAlpha=T.ph==='in'?T.a:1;ctx.textAlign='center';ctx.textBaseline='middle';
  const fit=(txt,sz,wt)=>{ctx.font=wt+' '+sz+'px "Courier New",monospace';const w=ctx.measureText(txt).width;if(w>W-40){sz=Math.floor(sz*(W-40)/w);ctx.font=wt+' '+sz+'px "Courier New",monospace'}return sz};
  let sz=fit(T.title.a,Math.round(52*k),'bold');ctx.lineWidth=6;ctx.strokeStyle='#5a3a00';ctx.strokeText(T.title.a,cx,cy-22*k);ctx.fillStyle='#ffd54a';ctx.fillText(T.title.a,cx,cy-22*k);
  if(T.title.b){fit(T.title.b,Math.round(30*k),'bold');ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(T.title.b,cx,cy+30*k);ctx.fillStyle='#ffffff';ctx.fillText(T.title.b,cx,cy+30*k)}
  ctx.fillStyle='#ffb300';ctx.fillRect(cx-90*k,cy+2*k,180*k,3);
  if(T.title.c){fit(T.title.c,Math.round(16*k),'bold');ctx.fillStyle='#b0bec5';ctx.fillText(T.title.c,cx,cy+66*k)}}
 ctx.restore()}
function lvlEndClamp(){const d=G.d;if(!d||G.inBonus||G.boss||G.arena)return;const v=lvlEndVol();
 if(v&&!v.done){const stop=v.x-d.w+6;if(d.x>stop){d.x=stop;if(d.vx>0)d.vx=0}
  // reaching the end volcano ALWAYS starts the celebratory finale (belly 0 or full), even in mid-air over the runway
  if(!G.lvlNext&&d.x+d.w>=v.x-6&&d.y<GY+4&&d.y+d.h>GY-300&&G.running&&!G.dying){v.done=1;const n=G.belly,bonus=100*v.sec+n*50;G.score+=bonus;G.banner={t:'LEVEL '+fmtLvl(v.sec)+' CLEAR! +'+bonus,l:2.4};G.chT=Math.max(G.chT,6);if(G.ch)endChallenge();startFinale(v);if(n)erupt(v);else{G.belly=0;boom(0,v)}beep(784,.15);pT(()=>beep(1046,.3),160);hud()}
  const camMax=v.x+v.w+70-VW;if(G.camX>camMax)G.camX=Math.max(0,camMax)}
 if(lvlFrozen()){d.vx=0;if(v){const cx=v.x-d.w-40;if(d.x>cx)d.x=cx}}}
// next numbered level after the finale (and boss / parachute bonus, when those follow)
function lvlAdvanceCheck(){if(G.lvTrans)return;if(!G.lvlNext||!G.running||G.dying||G.boss||G.inBonus||G.arena)return;if(G.finale&&G.finale.active)return;if(G.parachuteGame&&G.parachuteGame.active)return;if(G.pgAfterBoss)return;if((G.bossN||0)>=NBOSS)return; // final boss -> champion screen, no next level
 lvBegin('next')} // t5386u: fade to black, load the next level behind the curtain, show its title, fade in
function lvlStart(n){const d=G.d,keep={score:G.score,lives:G.lives,hearts:G.hearts,eaten:G.eaten,thrown:G.thrown||0,bossN:G.bossN||0,erupts:G.erupts||0,grow:G.grow||1,chN:G.chN||0};
 ['solids','people','littles','critters','rangers','boulders','vols','pel','gemsW','deco','portals','secs','fly','safe','toss','waves','meteors','lava','bigs','noms','haz','plants','starCoins','huts','trail','lines','bossProj','drops','bitems','pshots','bshots'].forEach(k=>{if(Array.isArray(G[k]))G[k]=[]});
 G.ch=null;G.rival=null;G.finale=null;G.parachuteGame=null;G.secGoal=null;G.busyVol=null;G.lastBiome=null;G.belly=0;G.bv=0;G.jig=0;G.fat=false;G.roll=false;G.held=null;G.look=0;G.chT=14;G.boulT=5;
 G.camX=0;G.lvlN=n;G.lastSafe={x:60,y:GY-40};Object.assign(d,{x:60,y:GY-d.h,vx:0,vy:0,f:1,on:null});
 genSection(n,0);Object.assign(G,keep);G.cur=0;enterSec(G.secs[0]);hud();updPw();saveRun()}
// ground enemies / rival: always obey gravity; never hover with no solid beneath
function groundFix(o){if(!o||G.inBonus||G.arena)return;const feet=o.y+o.h,gt=groundTop(o.x+o.w/2);
 if(gt!=null&&feet>gt+1&&feet<gt+14&&(o.vy||0)>=0){o.y=gt-o.h;o.vy=0}
 if(o.on){const sup=G.solids.some(s=>s.k!=='wall'&&o.x+o.w>s.x+1&&o.x<s.x+s.w-1&&Math.abs(s.y-(o.y+o.h))<=2);if(!sup)o.on=null}
 if(!o.on&&Math.abs(o.vy||0)<.001&&(gt==null||feet<gt-2))o.vy=.5}
function groundFixAll(){if(!G.d)return;if(G.rival)groundFix(G.rival);for(const k of ['littles','critters','rangers','bigs','people']){const a=G[k];if(a)for(const o of a)if(!o.bowl)groundFix(o)}}
// meteor shower: one meteor at a time, spaced in time, each with a landing marker, and a guaranteed safe lane
// (>= 2.5 dino widths between impact zones; never a meteor right on top of the dino twice in a row)
const METEOR_GAP=Math.ceil(34*2.5)+56;
function meteorSpawn(){const live=G.meteors.filter(m=>!m.mini);if(live.length>=2)return;
 const L=G.camX+30,Rr=G.camX+VW-30,dx=G.d.x+G.d.w/2,cands=[];
 for(let x=L;x<=Rr;x+=12){if(groundTop(x)==null)continue;if(live.some(m=>Math.abs(m.x-x)<METEOR_GAP))continue;cands.push(x)}
 if(!cands.length)return;let pool=cands.filter(x=>Math.abs(x-dx)>METEOR_GAP*.8);if(!pool.length)pool=cands;
 // keep at least one wide safe lane on each side of the chosen impact
 const x=pickA(pool),t=groundTop(x);if(t==null)return;G.meteors.push({x,y:t,t:0,T:110,mark:1})}
// v33 (t3011u): ZERO pickups or hazards may sit inside a solid block / platform / pillar / wall.
const BLOCK_KINDS=new Set(['q','brick','cr','used','p','log','stump','pillar','wall']);
function blockSolids(){return (G.solids||[]).filter(s=>BLOCK_KINDS.has(s.k))}
function rectHitsBlock(x,y,w,h,blocks){for(const s of blocks){if(x<s.x+s.w&&x+w>s.x&&y<s.y+s.h&&y+h>s.y)return s}return null}
function openGroundSpot(x,w,blocks,sec){ // nearest clear ground x for a hazard of width w
 for(let k=0;k<60;k++)for(const dir of [-1,1]){const nx=x+dir*k*20;if(sec&&(nx<sec.x0+T*6||nx+w>(sec.x0+sec.L-300)))continue;
  if(groundTop(nx+2)==null||groundTop(nx+w-2)==null||groundTop(nx+w/2)==null)continue;
  if(rectHitsBlock(nx,GY-60,w,60,blocks))continue;
  if((G.haz||[]).some(h=>Math.abs(h.x-nx)<w+40))continue;
  return nx}
 return null}
function resolveSolidOverlaps(){if(!G.solids||G.inBonus)return;const blocks=blockSolids();if(!blocks.length&&!(G.haz||[]).length)return;
 // pickups: lift cleanly ABOVE the top of the block they overlap (collectible with a jump)
 const lift=(o,bx,by,bw,bh,setY)=>{let s=rectHitsBlock(bx,by,bw,bh,blocks),n=0;while(s&&n++<6){const ny=s.y-4;setY(ny-(by+bh-o.y));by=ny-bh;s=rectHitsBlock(bx,by,bw,bh,blocks)}};
 for(const c of G.starCoins||[]){if(c.taken)continue;const r=c.r||11;lift(c,c.x-r,c.y-r,2*r,2*r,ny=>{c.y=ny})}
 for(const p of G.pel||[])lift(p,p.x-9,p.y-9,18,18,ny=>{p.y=ny});
 for(const g of G.gemsW||[])lift(g,g.x-11,g.y-11,22,22,ny=>{g.y=ny});
 for(const p of G.plants||[])lift(p,p.x,p.y,p.w||12,p.h||14,ny=>{p.y=ny});
 for(const p of G.people||[]){const s=rectHitsBlock(p.x,p.y,p.w||18,p.h||26,blocks);if(s){ // people stuck inside a block: stand on top of it
   p.y=s.y-(p.h||26)}}
 // hazards: relocate to clear ground outside the block, or skip (remove) if none
 if(G.haz)G.haz=G.haz.filter(h=>{const hh=h.k==='geyser'?50:26;if(!rectHitsBlock(h.x,GY-hh,h.w,hh,blocks))return true;
   const sec=(G.secs||[]).find(q=>q.n===h.sec);const nx=openGroundSpot(h.x,h.w,blocks,sec);if(nx==null)return false;h.x=nx;return !rectHitsBlock(h.x,GY-hh,h.w,hh,blocks)});
}
function overlapAudit(){const blocks=blockSolids(),bad={pickups:0,hazards:0,detail:[]};
 const chk=(kind,name,x,y,w,h)=>{const s=rectHitsBlock(x,y,w,h,blocks);if(s){bad[kind]++;if(bad.detail.length<12)bad.detail.push({name,x:Math.round(x),y:Math.round(y),block:s.k,bx:Math.round(s.x),by:Math.round(s.y)})}};
 for(const c of G.starCoins||[])if(!c.taken)chk('pickups','star',c.x-(c.r||11),c.y-(c.r||11),2*(c.r||11),2*(c.r||11));
 for(const p of G.pel||[])chk('pickups','pellet',p.x-9,p.y-9,18,18);
 for(const g of G.gemsW||[])chk('pickups','gem',g.x-11,g.y-11,22,22);
 for(const p of G.plants||[])chk('pickups','plant',p.x,p.y,p.w||12,p.h||14);
 for(const h of G.haz||[]){const hh=h.k==='geyser'?50:26;chk('hazards',h.k,h.x,GY-hh,h.w,hh)}
 for(const b of G.boulders||[])chk('hazards','boulder',b.x,b.y,b.w,b.h);
 for(const s2 of G.secs||[])for(const pt of s2.pits||[])chk('hazards','pit',pt.x+1,GY+1,pt.w-2,40);
 return bad}
// ---- update ----
function update(){const d=G.d;{const zt=G.boss&&!G.boss.gone?1:0;if(Math.abs(zt-ZK)>.001){ZK+=(zt-ZK)*.035;if(Math.abs(zt-ZK)<.002)ZK=zt;view()}}G.el+=1/60;G.dayT+=1/60;
 let L=keys.arrowleft||keys.a||btn.l,Rt=keys.arrowright||keys.d||btn.r;if(G.safeT>0)G.safeT--;if(G.spawnT>0){G.spawnT--;L=Rt=false;d.vx=0}if(lvlFrozen()){L=Rt=false;d.vx=0}if(G.rev){G.rev--;[L,Rt]=[Rt,L]}if(G.inv)G.inv--;if(G.shrink)G.shrink--;const J=keys[' ']||keys.arrowup||keys.w||btn.j||gp.j;
 const st=G.inBonus?Math.min(1,stageOf(G.belly)):stageOf(G.belly),wasSt=G.stage||0;G.stage=st;G.fat=st==1;
 const onBog=!!(d.on&&d.on.bog),onIce=!!(d.on&&d.on.ice);
 const sp=SPD*(G.pwKind=='speed'?1.6:1)*(G.dash?1.9:1)*(st==1?FAT_SPD:1)*(onBog?.68:1);
 if(onBog&&Math.abs(d.vx)>.5&&(G.el*60|0)%10===0)G.parts.push({x:d.x+d.w/2+R(-8,8),y:d.y+d.h-2,vx:R(-.8,.8),vy:R(-2,-.6),l:.4,r:3,c:'#556b2f'});
 const wasRoll=G.roll;G.roll=st==2;if(st==1&&wasSt==0){msg('BIG BELLY! WADDLE…',d.x+17,d.y-30,'#ffcc80');beep(180,.25,'triangle',120)}
 if(G.roll&&!wasRoll){msg('ROLL! ZOOOM!',d.x+17,d.y-30,'#ffea00');beep(400,.12,'sine',900);pT(()=>beep(900,.25,'sine',1600),110)}else if(!G.roll&&wasRoll){d.y-=4}
 if(G.push){G.push--;d.vx*=.92}else if(G.roll){const dir=(Rt?1:0)-(L?1:0),mx=Math.min(ROLL_CAP,sp*ROLL_MAX);if(dir){if(dir*d.vx<0)d.vx+=dir*ROLL_ACC*2.5;else d.vx+=dir*ROLL_ACC*(Math.abs(d.vx)<3?2.2:1)}else d.vx*=ROLL_FRIC;d.vx=Math.max(-mx,Math.min(mx,d.vx));if(Math.abs(d.vx)<.05)d.vx=0}else if(onIce){const tgt=(Rt?sp:0)-(L?sp:0);d.vx+=(tgt-d.vx)*(tgt?.14:.06);if(!tgt&&Math.abs(d.vx)<.12)d.vx=0}else d.vx=(Rt?sp:0)-(L?sp:0);if(d.vx)d.f=d.vx<0?-1:1;G.rollA=(G.rollA||0)+d.vx/(d.h/2);if(G.fat&&d.on&&d.vx)G.wad=(G.wad||0)+.16+Math.abs(d.vx)*.02;else if(G.fat)G.wad=(G.wad||0)*.9;
 if(G.sil&&G.sil.fx)sillyMove(d);
 if(J&&d.on&&!G.jumpHeld&&!(G.sil&&G.sil.fx&&G.sil.fx.k=='bubble')){d.vy=JV*(G.sjump?1.4:1)*(G.dash?1.08:1)*(G.shrink&&!G.fat&&!G.roll?.85:1)*(G.fat?FAT_JMP:G.roll?ROLL_JMP:1);beep(500,.1,'sine',900);d.jOn=1;d.jN=0;d.jV0=-d.vy}G.jumpHeld=J;// WO-DC-V31-1-LONGJUMP (Jeremy t2940u): Mario-style variable-height jump. A quick tap keeps the classic full jump (no early-release cut);
 // holding Jump through the rise adds a gentle lift (1.45% of launch speed per frame, launch frame excluded) for up to 14 ascent frames,
 // so a full hold peaks ~24-27% higher than a 2-3 frame tap, with mid holds in between. Ends on release, apex, landing, head bonk or bubble.
 if(d.jOn){if(J&&d.vy<0&&d.jN<JHOLD_MAX&&!(G.sil&&G.sil.fx&&G.sil.fx.k=='bubble')&&!(G.w2&&G.w2.ev&&G.w2.ev.k==='bubble')){if(d.jN>0)d.vy-=JHOLD_LIFT*d.jV0;d.jN++}else{d.jOn=0;d.jN=0}}
 {const gs=G.grow*(G.shrink?.65:1),nh=(G.roll?40:36)*gs;d.y+=d.h-nh;d.w=(G.roll?40:34*(1+.3*Math.min(1.3,G.bv)))*gs;d.h=nh}const pvy=d.vy,pvx=d.vx;const wasOn=!!d.on;moveBody(d);if(!wasOn&&d.on&&pvy>2){G.landSq=10;for(let i=0;i<4;i++)G.smoke.push({x:d.x+d.w/2+R(-d.w*.5,d.w*.5),y:d.y+d.h-2,vx:R(-1.6,1.6),vy:R(-.9,-.2),r:R(3,5),l:.35})}if(G.roll&&d.hitWall){d.vx=-pvx*.25;if(Math.abs(pvx)>5){G.shake=4;beep(160,.06,'square',90)}}if(d.jOn&&(d.bonk||d.on||d.vy>=0)){d.jOn=0;d.jN=0}if(G.roll&&d.on&&pvy>3.5){d.vy=-pvy*.38;G.squish=8;beep(250,.06,'sine',350)}if(G.squish)G.squish--;{const LL=G.camX+(G.inBonus?0:edgeIn().l-EDGE+12);if(d.x<LL)d.x=LL};
 if(d.bonk){const b=d.bonk;if(b.k=='q'){b.k='used';mystery(b)}else if(b.k=='cr'){G.solids.splice(G.solids.indexOf(b),1);for(let i=0;i<10;i++)G.parts.push({x:b.x+15,y:b.y+15,vx:R(-3,3),vy:R(-6,-1),l:.9,r:5,c:'#a1887f'});G.portals.push({x:b.x,y:b.y-T,w:T,h:T});msg('A secret door!',b.x,b.y-40,'#e1bee7');beep(400,.3,'sine',1200)}else if(b.k=='brick')breakBrick(b)}
 if(d.on&&(d.on.k=='g')&&!G.inBonus)G.lastSafe={x:d.x,y:d.y};
 if(G.inBonus&&(d.y>GY-d.h+4||d.y<10)){if(d.y<10){d.y=10;if(d.vy<0)d.vy=0}else{d.y=GY-d.h;d.vy=0}}if(G.inBonus){d.x=Math.min(Math.max(d.x,G.bonusX),G.bonusX+G.bonusW-d.w)}if(G.inBonus)for(const q of G.people)q.x=Math.min(Math.max(q.x,G.bonusX+2),G.bonusX+G.bonusW-q.w-2)
 if(G.finale&&G.finale.active&&d.y>GY+8){const gt=groundTop(d.x+d.w/2);d.y=(gt!=null?gt:GY)-d.h;d.vy=0}
 if((G.silGrace>0||G.safeT>0)&&d.y>GY+24&&!G.inBonus&&!G.arena){const p=safeSpot();d.x=p.x;d.y=p.y;d.vy=0;d.vx=0;G.spawnT=30;msg('Safe!',d.x,d.y-20,'#b2ff59')}
 if(d.y>GY+24&&!G.inBonus&&!G.arena){for(let i=0;i<10;i++)G.parts.push({x:d.x+17,y:GY+20,vx:R(-3,3),vy:R(-7,-3),l:.8,r:4,c:pickA(['#ff6d00','#ffea00'])});G.hit=0;const lv=G.lives;hurt('Lava! Hot hot!',{keep:1});if(G.running&&!G.dying&&G.lives===lv)respawn('')}
 if(d.y>GY+260&&!G.inBonus){G.hit=0;const lv=G.lives;hurt('Fell in a pit!',{keep:1});if(G.running&&!G.dying&&G.lives===lv)respawn('')}
 // camera
 // v33 (t2997u): smooth forward camera look-ahead. Moving right eases the dino from 40% to ~27% of the view width (more road ahead visible);
 // reversing eases the look-ahead back; the camera itself still never scrolls back (one-way run kept).
 {const lf=d.vx>.3?1:d.vx<-.3?-1:(G.lookF||1);G.lookF=lf;const want=lf>0?VW*.13:0;G.look=(G.look||0)+(want-(G.look||0))*.045}
 if(!G.boss&&!G.inBonus&&!lvlFrozen()&&!(G.finale&&G.finale.active))G.camX=Math.max(G.camX,d.x-VW*.4+(G.look||0)); // v33: camera scrolling stops during the finale
 lvlEndClamp(); // v33: player + camera never pass the end volcano; reaching it starts the finale and freezes the run
 // sections
 if(!G.inBonus){const s=curSec(d.x);if(s.n!=G.cur)enterSec(s);// v33 (t2998u): finite levels - never generate terrain/sections past this level's end volcano
  if(G.secs.length>4){const old=G.secs.shift();const cut=old.x0+old.L;G.huts=(G.huts||[]).filter(o=>o.x>cut);G.solids=G.solids.filter(s=>s.x+s.w>cut-50||s.k=='arena'||s.k=='wall');['people','littles','critters','rangers','bigs','pel','gemsW','deco','vols','haz'].forEach(k=>{if(G[k])G[k]=G[k].filter(o=>o.x>cut-50)})}}
 // belly anim, timers
 {const tb=G.belly<FAT_AT?.5*G.belly/FAT_AT:1+.3*Math.min(1,(G.belly-FAT_AT)/(ROLL_AT-FAT_AT));G.bv+=(tb-G.bv)*.12}G.jig=Math.max(0,G.jig-.03);if(G.landSq>0)G.landSq--;if(G.chompT>0)G.chompT--;
 if(d.on&&d.vx)G.stride=(G.stride||0)+Math.abs(d.vx)*(G.fat?.075:.11);else if(d.on)G.stride=(G.stride||0)+.0;
 if(G.fat&&d.on&&d.vx){const ws=Math.sin(G.wad||0)>0?1:-1;if(G.wadS&&ws!==G.wadS&&G.smoke.length<40){for(let i=0;i<3;i++)G.smoke.push({x:d.x+d.w/2-d.f*d.w*.3+R(-6,6),y:d.y+d.h-2,vx:-d.f*R(.3,1.2),vy:R(-1,-.3),r:R(4,7),l:.42})}G.wadS=ws}
 if(G.roll&&d.on&&Math.abs(d.vx)>1&&(G.el*60|0)%5==0&&G.smoke.length<40){G.smoke.push({x:d.x+d.w/2-Math.sign(d.vx)*d.w*.5,y:d.y+d.h-4,vx:-Math.sign(d.vx)*R(.6,1.6),vy:R(-1.6,-.6),r:R(6,10),l:.5})}if(G.hit)G.hit--;if(G.dash)G.dash--;
 if(G.pwKind=='speed'||G.dash)G.trail.push({x:d.x,y:d.y,l:1});if(G.roll&&Math.abs(d.vx)>1.5&&(G.el*60|0)%2==0)G.lines.push({x:d.x+d.w/2-Math.sign(d.vx)*d.w*.6,y:d.y+R(4,d.h-4),vx:-d.vx*.25,len:R(14,30)*Math.min(1.6,Math.abs(d.vx)/6),l:1});G.lines=G.lines.filter(q=>{q.x+=q.vx;return (q.l-=.05)>0});G.trail=G.trail.filter(t=>(t.l-=.07)>0);
 if(G.pwOn>0){G.pwOn-=1/60;if(G.pwOn<=0){G.pwOn=0;G.pwKind=null;updPw()}}if(keys.e)usePower();if(keys.f)useAtk();
 // people
 const vis=o=>o.x>G.camX-200&&o.x<G.camX+VW+200;
 for(const p of G.people){if(p.noEat>0)p.noEat--;if(!vis(p))continue;const dx=p.x-d.x;if(p.scram>0){p.scram--;p.vx=(p.sf||Math.sign(dx||1))*2.3}else if(p.dance>0){p.dance--;p.vx=0;if(p.on&&Math.random()<.05)p.vy=-3.5}else if(G.magnet&&Math.abs(dx)<240&&Math.abs(p.y-d.y)<150){p.vx=-Math.sign(dx||1)*3.4;if(p.on&&Math.random()<.04)p.vy=-3}else if(Math.abs(dx)<150&&Math.abs(p.y-d.y)<120)p.vx=Math.sign(dx||1)*1.9;else if(Math.random()<.01)p.vx=pickA([-.6,0,.6]);
  if(p.on){const ax=p.x+(p.vx>0?p.w+2:-2);if(!solidBelow(ax,p.y+p.h+2)){p.vx=-p.vx*.5}}if(p.vy<0||!p.on||p.vx)moveBody(p);if(p.hitWall)p.vx=-p.vx;if(p.smoky)p.smoky--}
 G.people=G.people.filter(p=>p.y<GY+300);
 for(let i=G.people.length-1;i>=0;i--){const p=G.people[i];if(p.bowl){p.bowl--;continue}if(p.noEat>0)continue;if(!(G.finale&&G.finale.active)&&!G.hit&&ov(d,p)){if(G.belly<cap()){G.people.splice(i,1);eat();peoplePoints(p,d.vy>0&&d.y+d.h-p.y<18?'stomp':'chomp');if(G.ch&&G.ch.k=='rival')G.ch.you++;msg(G.roll?'Spin-gulp!':'Gulp!',d.x+17,d.y-10)}else if(G.inBonus){G.people.splice(i,1);G.score+=50;peoplePoints(p,'chomp');G.jig=1;beep(520,.06);msg('Full! +50',d.x+17,d.y-10,'#ffea00');hud()}else if(G.roll&&Math.abs(d.vx)>2)bowl(p)}}
 // little dinos (goombas)
 for(let i=G.littles.length-1;i>=0;i--){const l=G.littles[i];if(!vis(l))continue;if(l.on){const ax=l.x+(l.vx>0?l.w+2:-2);if(!solidBelow(ax,l.y+l.h+2))l.vx=-l.vx}moveBody(l);if(l.hitWall)l.vx=-l.vx;if(l.y>GY+300){G.littles.splice(i,1);continue}
    if(ov(d,l)&&!G.hit&&!(G.finale&&G.finale.active)){if(d.vy>0&&d.y+d.h-l.y<16){G.littles.splice(i,1);d.vy=-7;G.score+=20;msg('Stomp! +20',l.x,l.y-10,'#fff');squash(l);poof(l.x+13,l.y+11);beep(700,.08,'square',200);hud()}
   else if(true){G.littles.splice(i,1);dietPrey();const s=curSec(l.x);s.ate++;if(G.belly<cap())eat();else hud();msg('Chomp! 🦎',l.x,l.y-10,'#c6ff00');if(s.ate==s.goal){msg('Dino goal done! ✅',d.x,d.y-60,'#ffea00');beep(784,.2)}}
   else{knock(l);G.hit=30;msg('Bonk! (stomp it!)',d.x,d.y-30)}}}
 // critters (edible animals)
 for(let i=G.critters.length-1;i>=0;i--){const c=G.critters[i];if(!vis(c))continue;if(Math.abs(c.x-d.x)<120&&Math.abs(c.y-d.y)<100)c.vx=Math.sign(c.x-d.x||1)*1.3;else if(Math.random()<.01)c.vx=pickA([-.5,.5]);if(c.on){const ax=c.x+(c.vx>0?c.w+2:-2);if(!solidBelow(ax,c.y+c.h+2))c.vx=-c.vx}moveBody(c);if(c.hitWall)c.vx=-c.vx;if(c.y>GY+300){G.critters.splice(i,1);continue}
  if(c.bowl){c.bowl--;continue}if(ov(d,c)&&!G.hit&&d.vy>0&&d.y+d.h-c.y<16){G.critters.splice(i,1);d.vy=-7;poof(c.x+c.w/2,c.y+c.h/2);if(G.belly<cap()){eat();dietPrey();msg('Stomp & gulp!',c.x,c.y-10,'#c6ff00')}else{G.score+=20;hud();msg('Stomp! +20',c.x,c.y-10,'#fff')}continue}if(ov(d,c)&&G.roll&&G.belly>=cap()&&!G.hit&&Math.abs(d.vx)>2){bowl(c);continue}if(ov(d,c)&&G.belly<cap()&&!G.hit){G.critters.splice(i,1);eat();dietPrey();msg({liz:'Crunchy lizard!',dodo:'Gobbled a dodo!',mammoth:'Baby mammoth! Yum',bug:'Big bug! Crunch'}[c.k],c.x,c.y-10,'#c6ff00')}}
 // v15 hard-only silly human
 sillyUpd(d);
 // timed surprises
 if(G.sjump)G.sjump--;if(G.magnet){G.magnet--;if(G.el%.2<1/60)for(let i=0;i<2;i++)G.parts.push({x:d.x+d.w/2+R(-90,90),y:d.y+R(-30,30),vx:0,vy:0,l:.4,r:2,c:'#e040fb'})}if(G.star)G.star--;
 if(G.buddy){const u=G.buddy;u.t--;let tg=null,bd=170;for(const p of G.people){const q=Math.hypot(p.x-u.x,p.y-u.y);if(q<bd){bd=q;tg=p}}const gx=tg?tg.x:d.x-d.f*40;u.vx=Math.max(-4.5,Math.min(4.5,(gx-u.x)*.08));u.f=u.vx<0?-1:1;moveBody(u);if(u.on&&(u.hitWall||(tg&&tg.y<u.y-10)))u.vy=-8;if(u.y>GY+200){u.x=d.x;u.y=d.y-20;u.vy=0}
  if(u.cd>0)u.cd--;else for(let i=G.people.length-1;i>=0;i--){const p=G.people[i];if(ov(u,p)){G.people.splice(i,1);u.cd=25;u.ate++;if(G.belly<cap())eat();else{G.score+=20;hud()}msg('Buddy nom!',u.x+10,u.y-10,'#b2ff59');break}}
  if(u.t<=0){msg('Bye bye, buddy!',u.x,u.y-20,'#fff');G.buddy=null}}
 // big dinos: harmless food rivals that gobble the people in front of you
 for(const g of G.bigs){if(g.x<G.camX-250||g.x>G.camX+VW+450)continue;if(g.bcd>0)g.bcd--;
  if(g.chomp>0){g.chomp--;if(g.on)g.vx=0}else if(g.on){let tg=null,bd=700;for(const p of G.people){const q=Math.abs(p.x+9-(g.x+g.w/2));if(q<bd&&Math.abs(p.y+p.h-(g.y+g.h))<150&&!p.bowl){bd=q;tg=p}}
   // roam: chase the nearest person; with nobody near, stroll toward the area just ahead of the player
   const gx=tg?tg.x+9:d.x+d.w/2+(d.f>=0?260:-260);g.vx=Math.abs(gx-(g.x+g.w/2))<6?0:Math.sign(gx-(g.x+g.w/2))*(tg?BIG_SPD:1.6);
   if(g.vx){const ax=g.x+(g.vx>0?g.w+4:-4);if(!solidBelow(ax,g.y+g.h+2)){const gt=groundTop(ax);if(gt==null){const far=groundTop(ax+Math.sign(g.vx)*110);if(far!=null){g.vy=-10.5;g.vx=Math.sign(g.vx)*BIG_SPD}else g.vx=0}}
    else if(tg&&tg.y+tg.h<g.y+g.h-40&&Math.abs(tg.x-g.x)<70)g.vy=-10}}
  if(g.vx)g.f=g.vx<0?-1:1;const wx=g.vx;moveBody(g);if(g.hitWall&&g.on){g.vy=-10.5;g.vx=wx}
  if(g.y>GY+200){const t=groundTop(d.x+VW*.6);g.x=d.x+VW*.6;g.y=(t==null?GY:t)-g.h-40;g.vy=0}
  if(g.chomp<=0)for(let i=G.people.length-1;i>=0;i--){const p=G.people[i];if(!p.bowl&&ov(g,p)){G.people.splice(i,1);g.chomp=24;g.ate++;G.noms.push({x:p.x,y:p.y,g,t:0,v:p.v||0});msg('NOM!',g.x+g.w/2,g.y-14,'#ffab91');beep(150,.09,'square',80);pT(()=>beep(120,.08,'square',70),110);break}}
  // landing on a big dino: one soft bounce, then slide off. No hurt, no text, no loop.
  if(ov(d,g)&&d.vy>0&&d.y+d.h-g.y<24){const side=(d.x+d.w/2<g.x+g.w/2)?-1:1;if(!(g.bcd>0)){g.bcd=50;d.y=g.y-d.h;d.vy=-6;d.x+=side*6;beep(300,.06,'sine',200)}else{d.x+=side*7;if(d.vy>2)d.vy=2}}}
 G.bigs=G.bigs.filter(g=>g.y<GY+300);G.noms=G.noms.filter(n=>++n.t<22);
 // rangers
 for(const r of G.rangers){if(!vis(r))continue;if(r.stun){r.stun--;r.vx=0}else{const dx=d.x-r.x;if(G.belly&&Math.abs(dx)<260)r.vx=Math.sign(dx)*1.5*(r.sp||1);else if(!r.vx||Math.random()<.005)r.vx=pickA([-.8,.8])*(r.sp||1);if(r.on){const ax=r.x+(r.vx>0?r.w+2:-2);if(!solidBelow(ax,r.y+r.h+2))r.vx=-r.vx}}moveBody(r);if(r.hitWall)r.vx=-r.vx;
  // v29: a true head stomp (falling, feet in the top band, body centered on the spear guy) pops them. No damage, small bounce. A falling hit that misses the head still meets the pointy spear. Side contact is unchanged.
  if(ov(d,r)&&!G.hit){const pen=d.y+d.h-r.y,cx=d.x+d.w/2,above=d.vy>0&&pen>0&&pen<18,head=above&&cx>r.x&&cx<r.x+r.w;
   if((head||(above&&r.stun))&&herb()&&head){stunPredators(r)}else if(head||(above&&r.stun)){d.vy=-8;poof(r.x+r.w/2,r.y+8);squash(r);G.score+=50;hud();msg(head?'Pop!':'Knocked out! +50',r.x,r.y-30,'#ffea00');r.y=GY+999}
   else if(above){d.vy=-8;hurt('Ouch! Pointy spear!');msg('Spear points up! Jump OVER them.',r.x+12,r.y-30,'#ff8a80')}
   else if(!r.stun){if(G.belly)dropLoad();else G.hit=30;knock(r)}}}
 G.rangers=G.rangers.filter(r=>r.y<GY+300);
 // boulders
 if(!G.boss&&!G.inBonus&&(G.boulT-=1/60)<=0){G.boulT=Math.max(1.6,(R(6,10)-Math.min(3,G.cur*.3))/DK.rate(Dx()))/(BOULDER_MUL[G.diff]||1);const x=G.camX+VW+20,t=groundTop(x);if(t!=null&&groundTop(x+14)!=null&&!rectHitsBlock(x,t-28,28,28,blockSolids()))G.boulders.push({x,y:t-28,w:28,h:28,vx:-2.6*DK.spd(Dx()),sp:DK.spd(Dx()),vy:0,a:0})}
 // v29: bounce off rocks (and any solid face). Direction flips; they do not hop over. holeGone still removes one that has dropped into a hole. A short step-out stops them sticking inside a face or tunneling through.
 G.boulders=G.boulders.filter(b=>{const spd=2.6*(b.sp||1);if(b.dir!==1&&b.dir!==-1)b.dir=b.vx<0?-1:1;b.vx=b.dir*spd;moveBody(b);if(holeGone(b))return false;if(b.hitWall){b.dir=-b.dir;b.vx=b.dir*spd;let n=0;while(n++<8&&G.solids.some(s=>s.k!='g'&&s.k!='arena'&&ov(b,s)))b.x+=b.dir}b.a+=.09*b.dir;if(ov(d,b)&&!G.hit){if(G.belly)dropLoad();else G.hit=30;knock(b)}return b.y<GY+300&&b.x>G.camX-80});
 // volcano
 for(const v of G.vols){if(!G.busyVol&&((d.on&&d.x+d.w>v.x&&d.x<v.x+v.w)||(v.end&&!v.done&&finaleTouch(v,d)))){if(v.end&&!v.done){v.done=1;const n=G.belly,bonus=100*v.sec+n*50;G.score+=bonus;G.banner={t:'LEVEL '+fmtLvl(v.sec)+' CLEAR! +'+bonus,l:2.4};G.chT=Math.max(G.chT,6);startFinale(v);if(n)erupt(v);else{G.belly=0;boom(0,v)}beep(784,.15);pT(()=>beep(1046,.3),160)}else if(G.belly&&!v.end)erupt(v)}}
 // pickups
 G.pel=G.pel.filter(p=>{if(Math.abs(p.x-d.x-d.w/2)<d.w/2+10&&Math.abs(p.y-d.y-d.h/2)<d.h/2+10){VIS.starBurst(p.x,p.y,'#fff176');G.dash=70;beep(1200,.25,'sawtooth',300);msg('DASH!',d.x,d.y-30,'#fff59d');return false}return true});
 G.gemsW=G.gemsW.filter(g=>{if(Math.abs(g.x-d.x-d.w/2)<d.w/2+12&&Math.abs(g.y-d.y-d.h/2)<d.h/2+14){VIS.starBurst(g.x,g.y,'#80deea');gems++;LS.dinoColossus_Diamonds=gems;G.score+=100;msg('💎 +1 ('+gems+')',d.x,d.y-40,'#80deea');beep(1320,.1);pT(()=>beep(1760,.2),100);if(gems>=5)UNL('flame');hud();return false}return true});
 for(const p of G.portals)if(ov(d,p)){G.portals.splice(G.portals.indexOf(p),1);enterBonus();break}
 if(G.inBonus&&(G.bonusT-=1/60)<=0){const b=G.belly;exitBonus()}
 // flame breath
 if(G.flame>0){G.flame--;const fx=d.x+(d.f>0?d.w:0);for(let i=0;i<2;i++)G.parts.push({x:fx,y:d.y+10,vx:d.f*R(6,10),vy:R(-1.2,1.2),l:.6,r:R(5,10),c:pickA(['#ff6d00','#ffea00','#ff3d00'])});
  const inF=o=>{const dx=(o.x+(o.w||0)/2-(d.x+d.w/2))*d.f;return dx>0&&dx<170+d.w&&o.y<d.y+d.h+10&&o.y+(o.h||20)>d.y-30};
  G.rangers.forEach(r=>{if(inF(r)&&!r.stun){r.stun=240;msg('💫 Zonked!',r.x,r.y-10)}});
  for(let i=G.littles.length-1;i>=0;i--)if(inF(G.littles[i])){squash(G.littles[i]);G.littles.splice(i,1);G.score+=20}
  G.people.forEach(p=>{if(inF(p)){p.smoky=150;p.vx=d.f*3}});if(G.rival&&inF(G.rival)&&!(G.rival.dizzy>0))G.rival.dizzy=2.5;
  if(G.boss&&!G.boss.gone&&!G.boss.flamed&&!G.boss.inv&&inF(G.boss)){G.boss.flamed=1;hitBoss(G.boss,'Toasty! 🔥')}}else if(G.boss)G.boss.flamed=0;
 // challenges / boss
 if(G.boss)updBoss();else if(!G.inBonus){if(G.ch){G.ch.t-=1/60;CHALLENGES[G.ch.k].update(G.ch);if(G.ch&&G.ch.t<=0.02)endChallenge()}else if((G.chT-=1/60)<=0&&G.d.x>400&&!lvlNearEnd(1500))startChallenge();if(G.ch&&lvlNearEnd(1250))endChallenge()} // v33: challenges (incl. RIVAL RACE!) finish before the end volcano
 G.meteors=G.meteors.filter(m=>{m.t++;if(m.t>=m.T){if(m.mini){if(Math.abs(d.x+d.w/2-m.x)<18+d.w/2&&d.y+d.h>m.y-50)hurt('Bonk! Mini meteor');return false}for(let i=0;i<10;i++)G.parts.push({x:m.x,y:m.y,vx:R(-3,3),vy:R(-5,-1),l:.8,r:R(3,6),c:m.rock?'#8d6e63':'#ff6d00'});beep(90,.2,'triangle',40);if(Math.abs(d.x+d.w/2-m.x)<26+d.w/2&&d.y+d.h>m.y-60)hurt(m.rock?'Bonk! 🪨':'Bonk! ☄️');return false}return true});
 G.lava=G.lava.filter(f=>{f.x+=f.vx;f.ph+=.1;const t=groundTop(f.x+f.w/2);if(t==null||groundTop(f.x+2)==null){holePuff(f.x+f.w/2,GY);return false}f.y=t;if(d.x+d.w>f.x+4&&d.x<f.x+f.w-4&&d.y+d.h>=t-3&&d.on)hurt('Hot hot! 🔥');return f.x+f.w>G.camX});
 G.waves=G.waves.filter(w=>{w.x+=w.vx;if(w.vx>0&&w.x>G.camX+VW+30)return false;if(d.x+d.w>w.x&&d.x<w.x+20&&d.y+d.h>=GY-w.h&&d.on&&!G.hit)hurt(w.tail?'Swish! Tail!':'Stomp wave!');return w.x>G.camX-30});
 // fx
 G.toss=G.toss.filter(o=>++o.t<30);G.goo=G.goo.filter(g=>{g.x+=g.vx;g.y+=g.vy;g.vy+=.3;g.l-=.025;return g.l>0});
 G.fly=G.fly.filter(f=>{f.x+=f.vx;if(f.vy>0){f.chute=1;f.vy=Math.min(f.vy+.05,1.3);f.vx*=.98}else f.vy+=.35;f.y+=f.vy;if(f.v==null)f.v=RI(0,5);const t=groundTop(f.x);if(f.chute&&t==null&&f.y>GY-60){f.y=GY-60;f.vx=(Math.sign(f.vx)||1)*1.4}
  if(f.chute&&t!=null&&f.y>=t-26){G.safe.push({x:f.x,y:t-26,vx:pickA([-1.6,1.6]),v:f.v,t:0});return false}return f.y<GY+400});
 G.safe=G.safe.filter(q=>{q.t++;const nx=q.x+q.vx,gt=groundTop(nx+(q.vx>0?18:0));if(gt==null||Math.abs(gt-(q.y+26))>2)q.vx=-q.vx;else q.x=nx;return q.t<720&&q.x>G.camX-80&&q.x<G.camX+VW+80});
 G.parts=G.parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l-=.02;return p.l>0});G.smoke=G.smoke.filter(m=>{m.x+=m.vx;m.y+=m.vy;m.r+=.4;m.l-=.008;return m.l>0});
 G.msgs=G.msgs.filter(m=>{m.y-=.7;m.l-=.02;return m.l>0});if(G.shake)G.shake--;if(G.flash)G.flash=Math.max(0,G.flash-.02);
 if(G.burst){const b=G.burst;b.r+=(b.max-b.r)*.15;b.l-=.03;if(b.l<=0)G.burst=null}
 for(const k of['banner','secBanner','bossHint'])if(G[k]&&(G[k].l-=1/60)<=0)G[k]=null;
 updFinale();updLvTrans();finaleRelease();lvlAdvanceCheck();if(lvSafeNow())lvSafe();groundFixAll();resolveSolidOverlaps();updParachuteGame();bvUpdate();updStarCoins();bossTelegraphFloor();updSecGoal();if(G.p!==G.d)G.p=G.d; // vis.js dance-party anchor reads G.p
 if(G.el%0.25<1/60){$('score').textContent=G.score;updPw()}}
const GOOD_OLD=[['DASH PELLET!',b=>G.pel.push({x:b.x+15,y:b.y-30})],['DIAMOND!',b=>G.gemsW.push({x:b.x+15,y:b.y-30})],['+1 HEART!',()=>{G.hearts=Math.min(6,G.hearts+1);hud()}],['FULL BELLY +3!',()=>{for(let i=0;i<3&&G.belly<cap();i++)eat()}],['INVINCIBLE!',()=>{G.inv=360}]];
const GOOD=GOOD_OLD.concat([
 ['SUPER JUMP!',()=>{G.sjump=480}],
 ['PEOPLE MAGNET!',()=>{G.magnet=360}],
 ['GOLDEN EGG! +1000',b=>{G.score+=1000;confetti(b.x+15,b.y-20,40);hud()}],
 ['EXTRA LIFE!',()=>{if(G.lives<5)G.lives++;else G.hearts=Math.min(6,G.hearts+1);hud()}],
 ['SUPER STAR!',()=>{G.inv=420;G.star=420}],
 ['FREE DIAMOND!',()=>{gems++;try{LS.dinoColossus_Diamonds=gems}catch(e){}if(gems>=5)UNL('flame');hud()}],
 ['TINY FRIEND!',()=>{const d=G.d;G.buddy={x:d.x-30,y:d.y-10,w:22,h:22,vx:0,vy:0,f:d.f,t:900,cd:0,ate:0,k:(pick+2)%6}}],
 ['PARTY HORN!',()=>{let n=0;for(const p of G.people)if(Math.abs(p.x-G.d.x)<340){p.dance=420;n++}G.party=n}]]);
const BAD=[['SHRINK!',()=>{G.shrink=480}],['BACKWARDS!',()=>{G.rev=300}],['STINKY BURP!',()=>{if(G.belly){G.belly--;G.people.push({x:G.d.x+R(-20,40),y:G.d.y-20,w:18,h:26,vx:R(-2,2),vy:-5,e:pickA(PEOPLE),v:RI(0,5)});hud()}for(let i=0;i<5;i++)G.smoke.push({x:G.d.x+17,y:G.d.y,vx:R(-1,1),vy:-1,r:8,l:.7})}],['MINI METEOR!',()=>{const x=G.d.x+G.d.w/2+G.d.f*R(30,60),t=groundTop(x);if(t!=null)G.meteors.push({x,y:t,t:0,T:90,mini:1})}]];
function happySnd(){beep(784,.09);pT(()=>beep(988,.09),80);pT(()=>beep(1175,.09),160);pT(()=>beep(1568,.22,'sine'),240)}
function breakBrick(b){const i=G.solids.indexOf(b);if(i<0)return;G.solids.splice(i,1);for(let j=0;j<12;j++)G.parts.push({x:b.x+R(4,26),y:b.y+R(4,26),vx:R(-3.5,3.5),vy:R(-7,-2),l:1,r:R(4,7),c:pickA(['#8a8070','#5f574a','#b0a690'])});G.score+=10;G.broke=(G.broke||0)+1;G.shake=Math.max(G.shake||0,4);msg('+10',b.x+15,b.y-10,'#ffe0b2');beep(180,.12,'square',60);hud()}
function mystery(b){const good=Math.random()>=DK.bad(Dx()),bad=BAD,pool=good?GOOD:bad;let ch=pickA(pool);if(pool.length>1)while(ch[0]===G.lastSurprise)ch=pickA(pool);G.lastSurprise=ch[0];const [t,f]=ch;f(b);msg(t,b.x+15,b.y-20,good?'#b2ff59':'#ff8a80');G.banner={t:t,l:1.3};if(good){happySnd();VIS.starBurst(b.x+15,b.y,'#b2ff59')}else{beep(300,.2,'triangle',150)}G.lastMystery={good,t}}
function eat(){G.chompT=12;G.belly++;G.eaten++;stats.eaten++;saveStats();G.charge=Math.min(100,G.charge+12);G.jig=1;beep(300+G.belly*60,.08);hud();updPw()}
function bowl(o){o.bowl=40;o.vx=Math.sign(G.d.vx||1)*R(4,6);o.vy=R(-8,-5);o.on=null;G.score+=10;G.strk=(G.strk||0)+1;msg(G.strk%3==0?'STRIKE! +30':'BOWLED! +10',o.x,o.y-10,'#80d8ff');if(G.strk%3==0)G.score+=20;beep(520+G.strk%5*80,.08,'square',260);hud()}
function squash(o){VIS.play('stomp',.1);VIS.buzz(15);for(let i=0;i<6;i++)G.parts.push({x:o.x+13,y:o.y+11,vx:R(-2,2),vy:R(-4,-1),l:.6,r:4,c:'#fff'});G.smoke.push({x:o.x+13,y:o.y+10,vx:0,vy:-1,r:10,l:.6})}
let ini=[0,0,0],pendTop=null;
function buildIni(){const w=$('iniCols');w.innerHTML='';ini.forEach((v,k)=>{const c=document.createElement('div');c.className='col';
 const up=document.createElement('button');up.type='button';up.textContent='▲';up.className='up';up.setAttribute('aria-label','letter '+(k+1)+' up');up.onclick=()=>{ini[k]=(ini[k]+1)%26;beep(700+k*80,.05);buildIni()};
 const L=document.createElement('div');L.className='L';L.textContent=String.fromCharCode(65+v);
 const dn=document.createElement('button');dn.type='button';dn.textContent='▼';dn.className='dn';dn.setAttribute('aria-label','letter '+(k+1)+' down');dn.onclick=()=>{ini[k]=(ini[k]+25)%26;beep(500+k*80,.05);buildIni()};c.append(up,L,dn);w.append(c)})}
$('iniSave').onclick=()=>{if(!pendTop)return;const e=pendTop;pendTop=null;e.i=ini.map(v=>String.fromCharCode(65+v)).join('');try{LS.dinoColossus_Ini=e.i}catch(_){}const r=insertTop(e.d,{i:e.i,s:e.s,sec:e.sec,v:e.v,dn:e.dn});
 $('ini').classList.add('hide');endShowBoard(e.d,r);best=topBest(diff);$('best').textContent=best;beep(523,.12);pT(()=>beep(784,.12),120);pT(()=>beep(1046,.25),240)};
function showEnd(){const d=G.diff,sc=G.score,q=qualifies(d,sc),prev=topBest(d),nb=sc>prev?'🎉 NEW HIGH SCORE! 🎉':'🏆 Best: '+Math.max(prev,sc);
 if(sc>prev){confetti(G.camX+VW/2,GY-250,90);beep(523,.15);pT(()=>beep(784,.3),150)}
 $('final').textContent=sc;$('nb').textContent=nb;document.querySelector('#endL h1').textContent=G.champ?'👑 DINO CHAMPION!':'Game over!';$('estats').textContent=DIFFS[d]+' · LEVEL '+G.cur+' · 🌋 '+(G.thrown||0)+' PEOPLE · 👑 '+bossesBeat()+'/'+NBOSS+' BOSSES';$('endBoard').innerHTML='';endB=null;$('endL').classList.remove('hide');$('endR').classList.add('hide');$('end').classList.remove('hide');
 if(q){pendTop={d,s:sc,sec:G.cur,v:G.thrown||0,dn:pick};const p=(LS.dinoColossus_Ini||'AAA');ini=[0,1,2].map(k=>Math.max(0,(p.charCodeAt(k)||65)-65)%26);buildIni();$('ini').classList.remove('hide')}
 else{$('ini').classList.add('hide');endShowBoard(d,-1)}}
let endB=null;function endTitle(){return '⭐ '+endB.s+(endB.nb?' · NEW BEST!':'')}
function endShowBoard(d,hi){endB={d,hi,run:d,s:G.score,nb:G.score>=topBest(d)&&G.score>0,t:Date.now(),sub:DIFFS[d]+' · LEVEL '+G.cur+' · 🌋 '+(G.thrown||0)+' PEOPLE IN VOLCANOES'};$('endL').classList.add('hide');$('endR').classList.remove('hide');renderEndBoard()}
function renderEndBoard(){$('endBoard').innerHTML=boardHTML(endB.d,endB.d===endB.run?endB.hi:-1,endTitle(),endB.sub)}
$('end').addEventListener('click',e=>{if(pendTop||!endB||$('endR').classList.contains('hide'))return;const b=e.target.closest('.tabs button[data-d]');if(b){endB.d=b.dataset.d;renderEndBoard();return}if(Date.now()-endB.t<700)return;showPicker()});
function end(){if(!G.running)return;G.running=false;clearRun();finishRun();showEnd()}
function finishRun(){VIS.award(G);const prev=topBest(G.diff),nb=G.score>prev?'🎉 NEW HIGH SCORE! 🎉':'🏆 Best: '+Math.max(prev,G.score);
 $('starth').textContent='Pick a new dino!';$('lastrun').innerHTML='Last run ('+DIFFS[G.diff]+'): ⭐ <b>'+G.score+'</b> (Level '+fmtLvl(G.cur)+') · '+nb;$('lastrun').classList.remove('hide');$('go').textContent='PLAY AGAIN'}
let boardD='medium',boardT=0;function showBoard(){$('boardList').innerHTML=boardHTML(boardD,-1)}
$('topb').onclick=()=>{boardD=diff;showBoard();boardT=Date.now();$('board').classList.remove('hide')};
$('board').addEventListener('click',e=>{const b=e.target.closest('.tabs button[data-d]');if(b){boardD=b.dataset.d;showBoard();return}if(Date.now()-boardT<300)return;$('board').classList.add('hide')});
// ---- run save / continue / quit / champion ----
function bossesBeat(){return Math.max(0,(G.bossN||0)-(G.boss&&!G.boss.gone?1:0))}
function saveRun(){try{LS.dinoColossus_Run=JSON.stringify({diff:G.diff,pick,score:G.score,lives:G.lives,hearts:G.hearts,bossN:G.bossN,lvlN:G.lvlN||G.cur||1,thrown:G.thrown||0,eaten:G.eaten||0,t:Date.now()})}catch(_){}}/* EGL-66: also remember the level so a pre-boss save returns to it */
function loadRun(){try{const r=JSON.parse(LS.dinoColossus_Run||'null');return r&&r.bossN>=0&&r.bossN<NBOSS?r:null}catch(_){return null}}/* EGL-66: a valid save made before boss 1 (bossN 0) restores too */
function clearRun(){try{delete LS.dinoColossus_Run}catch(_){}}
function renderCont(){const r=loadRun(),b=$('cont');if(!b)return;b.classList.toggle('hide',!r);if(r){b.textContent='▶ CONTINUE';const sm=document.createElement('small'),dn=Object.prototype.hasOwnProperty.call(DIFFS,r.diff)?String(DIFFS[r.diff]):'',bn=Number(r.bossN)||0,sc=Number(r.score);const ln=Number(r.lvlN)||(bn*4+1);const pips=(typeof DC_EGGS!=='undefined')?(' · '+DC_EGGS.levelPips(ln)+' ('+DC_EGGS.total()+'/340)'):'';sm.textContent=dn+' · LVL '+fmtLvl(ln)+pips+' · ⭐'+(Number.isFinite(sc)?sc:0);b.appendChild(sm)}
} // QA: no innerHTML injection from saved run
$('menub').onclick=()=>{if(!G.running||G.dying)return;G.running=false;G.paused=1;$('quitq').classList.remove('hide');beep(500,.08)};
$('quitNo').onclick=()=>{$('quitq').classList.add('hide');if(G.paused){G.paused=0;G.running=true}};
$('quitYes').onclick=()=>{$('quitq').classList.add('hide');G.paused=0;clearRun();finishRun();$('starth').textContent='Pick your dino:';showPicker()};
let champT=0,champRAF=0,champConf=[];
function champion(){if(!G.running)return;G.running=false;G.champ=1;G.score+=5000;clearRun();finishRun();$('champ').classList.remove('hide');champT=Date.now();champConf=[];say('Dino Champion! You beat all twenty bosses!');
 [523,659,784,1046,784,1046].forEach((f,i)=>pT(()=>beep(f,.18,'square',f*1.01),i*160));cancelAnimationFrame(champRAF);champRAF=requestAnimationFrame(champDraw)}
function champDraw(){const cv=$('champc');if($('champ').classList.contains('hide'))return;const v=scr(),w=cv.width=v.w,h=cv.height=v.h,x=cv.getContext('2d'),t=(Date.now()-champT)/1000;x.imageSmoothingEnabled=false;
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#311b92');g.addColorStop(1,'#e91e63');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){x.save();x.translate(w/2,h*.62);x.rotate(t*.4+i*Math.PI/4);x.fillStyle='rgba(255,235,59,.12)';x.beginPath();x.moveTo(0,0);x.lineTo(w,-60);x.lineTo(w,60);x.fill();x.restore()}
 const gy=Math.round(h*.8);x.fillStyle='#5d4037';x.fillRect(0,gy,w,h-gy);x.fillStyle='#7cb342';x.fillRect(0,gy,w,8);
 const S=Math.max(4,Math.min(8,h/70)),dn=SPR.dino[pick][(t*6|0)%2],hop=Math.abs(Math.sin(t*5))*S*6,fl=(t*1.6|0)%2==1;
 const dw=dn.width*S,dx=w/2-dw/2,dy=gy-dn.height*S-hop;x.save();x.translate(dx+dw/2,dy+dn.height*S);x.rotate(Math.sin(t*5)*.15);if(fl)x.scale(-1,1);{const pc=SPR.dc8?SPR.dc8.player(pick,'walk_0'):(SPR.pbStarter?SPR.pbStarter(pick):null);if(pc){const ph=dn.height*S*1.35,pw=ph*pc.width/pc.height;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(SPR.dc8&&pc.__dc8)SPR.dc8.draw(x,pc,-pw/2,-ph,pw,ph);else x.drawImage(pc,-pw/2,-ph,pw,ph);x.imageSmoothingEnabled=false}else x.drawImage(dn,-dw/2,-dn.height*S,dw,dn.height*S);}x.restore();
 x.fillStyle='#ffd600';const cx=w/2+(fl?-1:1)*S*2,cy=dy-S*2;x.beginPath();x.moveTo(cx-S*4,cy);x.lineTo(cx-S*4,cy-S*4);x.lineTo(cx-S*2,cy-S*2);x.lineTo(cx,cy-S*5);x.lineTo(cx+S*2,cy-S*2);x.lineTo(cx+S*4,cy-S*4);x.lineTo(cx+S*4,cy);x.fill();
 const ps=S*.7,np=8;for(let i=0;i<np;i++){const side=i<np/2?-1:1,k=i%(np/2),px=w/2+side*(dw*.75+k*ps*14),pp=SPR.person[i%SPR.person.length][((t*8|0)+i)%2],jy=Math.abs(Math.sin(t*6+i*1.3))*ps*10;
  x.save();x.translate(px,gy-jy);if(((t*2+i)|0)%2)x.scale(-1,1);x.rotate(Math.sin(t*8+i)*.2);x.drawImage(pp,-pp.width*ps/2,-pp.height*ps,pp.width*ps,pp.height*ps);x.restore();
  if(((t*3+i)|0)%2){x.fillStyle='#ffe0b2';x.fillRect(px-ps*5,gy-jy-pp.height*ps*.7,ps*2,ps*2);x.fillRect(px+ps*3,gy-jy-pp.height*ps*.7,ps*2,ps*2)}}
 if(champConf.length<220)for(let i=0;i<6;i++)champConf.push({x:Math.random()*w,y:-10,vx:R(-1.5,1.5),vy:R(1.5,4),a:R(0,6),va:R(-.2,.2),c:pickA(['#f44336','#ffeb3b','#4caf50','#2196f3','#e91e63','#ffffff','#ff9800'])});
 champConf=champConf.filter(p=>{p.x+=p.vx+Math.sin(t*3+p.a)*.6;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(1,.5+.5*Math.abs(Math.cos(p.a*1.7)));x.fillStyle=p.c;x.beginPath();x.moveTo(-5,-2.2);x.lineTo(5,-2.2);x.quadraticCurveTo(6.5,0,5,2.2);x.lineTo(-5,2.2);x.quadraticCurveTo(-6.5,0,-5,-2.2);x.fill();x.restore();return p.y<h+10});
 champRAF=requestAnimationFrame(champDraw)}
$('champ').addEventListener('click',()=>{if(Date.now()-champT<900)return;$('champ').classList.add('hide');cancelAnimationFrame(champRAF);showEnd()});
// ---- draw ----
function belMeter(x,y,cw){const w=cw||Math.max(80,Math.min(144,VW/4-40));G.belBox=[x,y,Math.max(84,w),36];const c=cap(),h=14,by=y+18,st=G.inBonus?Math.min(1,stageOf(G.belly)):stageOf(G.belly),SC=['#8bc34a','#ffa726','#e040fb'];
 pxText('BELLY',x,y,14,'#fff');pxText(G.belly+'/'+c,x+56,y+1,12,G.belly>=c?'#ffea00':'#fff');
 const fx=k=>x+Math.round(w*Math.min(1,k/c));ctx.fillStyle='#000';ctx.fillRect(x-2,by-2,w+4,h+4);
 ctx.fillStyle='#2e3b23';ctx.fillRect(x,by,fx(FAT_AT)-x,h);ctx.fillStyle='#4a3417';ctx.fillRect(fx(FAT_AT),by,fx(ROLL_AT)-fx(FAT_AT),h);ctx.fillStyle='#3d1f45';ctx.fillRect(fx(ROLL_AT),by,x+w-fx(ROLL_AT),h);
 const f=fx(G.belly)-x;ctx.fillStyle=SC[st];ctx.fillRect(x,by,f,h);if(st==2&&(G.el*6|0)%2){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,by,f,h)}
 ctx.fillStyle='#fff';ctx.fillRect(fx(FAT_AT)-1,by-3,2,h+6);ctx.fillRect(fx(ROLL_AT)-1,by-3,2,h+6);pxText(String(FAT_AT),fx(FAT_AT),by+h+3,10,'#ffa726','center');pxText(String(ROLL_AT),fx(ROLL_AT),by+h+3,10,'#e040fb','center');pxText(STAGE_N[st],x+w/2,by+1,10,'#fff','center');
}
function em(e,x,y,s){ctx.font=s+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e,x,y)}
const SKY=[[0,'#ffd8a8','#8fd3ff'],[.2,'#4fc3f7','#b3e5fc'],[.42,'#ff8a65','#ffd54f'],[.52,'#3949ab','#7e57c2'],[.6,'#0b1033','#1a237e'],[.85,'#0b1033','#1a237e'],[.93,'#f48fb1','#ffcc80'],[1,'#ffd8a8','#8fd3ff']];
function lerpC(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const c=[16,8,0].map(s=>Math.round(((pa>>s)&255)*(1-k)+((pb>>s)&255)*k));return 'rgb('+c.join(',')+')'}
function skyAt(p){for(let i=0;i<SKY.length-1;i++)if(p>=SKY[i][0]&&p<=SKY[i+1][0]){const k=(p-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]);return [lerpC(SKY[i][1],SKY[i+1][1],k),lerpC(SKY[i][2],SKY[i+1][2],k)]}return [SKY[0][1],SKY[0][2]]}
const CYCLE=180;function darkness(p){if(p<.42)return 0;if(p<.6)return (p-.42)/.18*.42;if(p<.85)return .42;if(p<.97)return .42*(1-(p-.85)/.12);return 0}
function hash(n){n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n)}
function pxText(t,x,y,sz,c,al='left'){ctx.font='bold '+sz+'px "Courier New",monospace';ctx.textAlign=al;ctx.textBaseline='top';ctx.fillStyle='#000';ctx.fillText(t,x+1.5,y+1.5);ctx.fillStyle=c;ctx.fillText(t,x,y)}
function cloud(x,y,s){ctx.fillStyle='#fff';const u=s*6;ctx.fillRect(x+u,y,u*3,u);ctx.fillRect(x,y+u,u*5,u);ctx.fillRect(x+u*.5,y+u*2,u*4,u*.8);ctx.fillStyle='#d6ecff';ctx.fillRect(x+u*.5,y+u*2.5,u*4,u*.3)}
function hill(x,base,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,base,r,Math.PI,0);ctx.fill();ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-r*.3,base-r*.6,4,8);ctx.fillRect(x+r*.15,base-r*.45,4,8)}
function volcanoPx(cx,base,big,dk){const h=big===2?170:big?120:70,w0=big===2?230:big?160:90,w1=big?44:26,step=6;for(let y=0;y<h;y+=step){const k=y/h,w=w0+(w1-w0)*k;ctx.fillStyle=((y/step)|0)%2?'#6d5a4a':'#7d6a58';ctx.fillRect(Math.round(cx-w/2),base-y-step,Math.round(w),step)}
 ctx.fillStyle='#ff6d00';ctx.fillRect(cx-w1/2+4,base-h-4,w1-8,6);ctx.fillStyle='#ffea00';ctx.fillRect(cx-w1/2+10,base-h-4,w1-20,3);if(big){ctx.fillStyle='#ff6d00';ctx.fillRect(cx-6,base-h+2,6,24);ctx.fillRect(cx+8,base-h+2,5,14)}
 if(dk>.2){const rg=ctx.createRadialGradient(cx,base-h,6,cx,base-h,110);rg.addColorStop(0,'rgba(255,140,0,'+dk+')');rg.addColorStop(1,'rgba(255,140,0,0)');ctx.fillStyle=rg;ctx.fillRect(cx-110,base-h-110,220,220)}}
function drawSolid(s,B){if(pbBlock(s))return;if(!s.mat&&xpPlatform(s))return;const x=Math.round(s.x),y=Math.round(s.y);
 if(s.k=='g'||s.k=='arena'){const bb=G.inBonus?{top:'#6d4c41',stone:'#4e342e',dark:'#2b1a14'}:
   s.mat==='bog'?{top:'#4a5d23',stone:'#3b3522',dark:'#221e12'}:
   s.mat==='boardwalk'?{top:'#a17343',stone:'#5d4026',dark:'#3b2614'}:
   s.mat==='mesa'?{top:'#e59852',stone:'#b85d2b',dark:'#7c3715'}:
   s.mat==='ice'?{top:'#e1f5fe',stone:'#64b5f6',dark:'#1e88e5'}:
   s.mat==='tidal'?{top:'#80cbc4',stone:'#546e7a',dark:'#37474f'}:
   s.mat==='obsidian'?{top:'#4a148c',stone:'#211a26',dark:'#0d0910'}:B;
  ctx.fillStyle=bb.stone;ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle=bb.dark;
  for(let ty=y;ty<y+150;ty+=T){const off=((ty-y)/T)%2?15:0;for(let tx=x-off;tx<x+s.w;tx+=T){ctx.fillRect(Math.max(x,tx),ty,1+0,T);ctx.fillRect(Math.max(x,tx),ty+T-2,Math.min(T,x+s.w-Math.max(x,tx)),2);ctx.fillRect(Math.max(x,tx)+2,ty+2,3,3)
   if(hash(tx*.37+ty)>.88&&tx>=x&&tx+24<x+s.w)spr(SPR.bone,tx+7,ty+12,2)}}ctx.fillStyle=bb.top;ctx.fillRect(x,y,s.w,6);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x,y+6,s.w,2)}
 else if(s.k=='wall'){const yy=Math.max(y,WY-10);ctx.fillStyle=G.inBonus?'#2b1a14':'rgba(0,0,0,.3)';ctx.fillRect(x,yy,s.w,GY-yy);ctx.fillStyle=G.inBonus?'#6d4c41':'rgba(255,255,255,.22)';ctx.fillRect(s.x+s.w/2<G.camX+VW/2?x+s.w-4:x,yy,4,GY-yy)}
 else if(s.k=='p'){
   if(s.mat==='ice'){ctx.fillStyle='#81d4fa';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#e1f5fe';ctx.fillRect(x,y,s.w,5);ctx.fillStyle='#29b6f6';ctx.fillRect(x,y+s.h-4,s.w,4);ctx.fillStyle='rgba(255,255,255,.7)';for(let i=8;i<s.w-8;i+=18)ctx.fillRect(x+i,y+6,10,3)}
   else if(s.mat==='pier'){ctx.fillStyle='#5d4037';ctx.fillRect(x+8,y+s.h,8,Math.max(0,GY-y-s.h));ctx.fillRect(x+s.w-16,y+s.h,8,Math.max(0,GY-y-s.h));ctx.fillStyle='#a1887f';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#d7ccc8';ctx.fillRect(x,y,s.w,4);ctx.fillStyle='#4e342e';for(let i=0;i<s.w;i+=16)ctx.fillRect(x+i,y,2,s.h)}
   else if(s.mat==='obsidian'){ctx.fillStyle='#211a26';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#7c4dff';ctx.fillRect(x,y,s.w,3);ctx.fillStyle='#ff6d00';for(let i=10;i<s.w-8;i+=22)ctx.fillRect(x+i,y+8,8,2);ctx.strokeStyle='#0d0910';ctx.strokeRect(x,y,s.w,s.h)}
   else if(s.mat==='canopy'){ctx.fillStyle='#6d4c2e';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#43a047';ctx.fillRect(x-2,y-2,s.w+4,6);ctx.fillStyle='#81c784';for(let i=4;i<s.w-4;i+=14)ctx.fillRect(x+i,y-1,7,3);ctx.fillStyle='#3e2723';ctx.fillRect(x,y+s.h-3,s.w,3)}
   else if(s.mat==='boardwalk'){ctx.fillStyle='#795548';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#a1887f';ctx.fillRect(x,y,s.w,4);ctx.fillStyle='#3e2723';for(let i=0;i<s.w;i+=12)ctx.fillRect(x+i,y,2,s.h)}
   else{ctx.fillStyle='#8b5a2b';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#5d3a1a';for(let i=0;i<s.w;i+=10)ctx.fillRect(x+i,y+4,6,2);ctx.fillStyle='#c48a4a';ctx.fillRect(x,y,s.w,3);ctx.fillStyle='#d9a066';ctx.fillRect(x,y,8,s.h);ctx.fillRect(x+s.w-8,y,8,s.h);ctx.fillStyle='#5d3a1a';ctx.fillRect(x+3,y+6,2,6);ctx.fillRect(x+s.w-5,y+6,2,6)}}
 else if(s.k=='q'){ctx.fillStyle='#000';ctx.fillRect(x,y,30,30);ctx.fillStyle='#ffb300';ctx.fillRect(x+1,y+1,28,28);ctx.fillStyle='#ffd54f';ctx.fillRect(x+3,y+3,24,4);ctx.fillStyle='#e65100';ctx.fillRect(x+3,y+25,24,2);ctx.fillStyle='#6d3a00';ctx.fillRect(x+11,y+8,8,3);ctx.fillRect(x+17,y+10,3,5);ctx.fillRect(x+13,y+14,5,3);ctx.fillRect(x+13,y+19,4,3);ctx.fillStyle='#000';ctx.fillRect(x+3,y+3,2,2);ctx.fillRect(x+25,y+3,2,2)}
 else if(s.k=='used'){ctx.fillStyle='#000';ctx.fillRect(x,y,30,30);ctx.fillStyle='#8d6e63';ctx.fillRect(x+1,y+1,28,28);ctx.fillStyle='#5d4037';ctx.fillRect(x+4,y+4,3,3);ctx.fillRect(x+23,y+23,3,3)}
 else if(s.k=='brick'||s.k=='cr'){ctx.fillStyle='#000';ctx.fillRect(x,y,30,30);ctx.fillStyle='#8a8070';ctx.fillRect(x+1,y+1,28,28);ctx.fillStyle='#5f574a';ctx.fillRect(x+1,y+14,28,2);ctx.fillRect(x+14,y+1,2,13);ctx.fillRect(x+7,y+16,2,13);ctx.fillRect(x+22,y+16,2,13);ctx.fillStyle='#b0a690';ctx.fillRect(x+2,y+2,10,2);
  if(s.k=='cr'){ctx.fillStyle='#111';ctx.fillRect(x+6,y+4,3,6);ctx.fillRect(x+8,y+9,3,6);ctx.fillRect(x+6,y+15,3,6);ctx.fillRect(x+9,y+20,8,3);ctx.fillRect(x+17,y+18,3,8);spr(SPR.bone,x+15,y+5,1.5)}}
 else if(s.k=='log'){ctx.fillStyle='#000';ctx.fillRect(x-1,y-1,s.w+2,s.h+1);ctx.fillStyle='#7b4a22';ctx.fillRect(x,y,s.w,s.h);ctx.fillStyle='#9c6430';for(let i=4;i<s.w;i+=12)ctx.fillRect(x+i,y+8,4,s.h-8);ctx.fillStyle='#c79257';ctx.fillRect(x,y,s.w,10);ctx.fillStyle='#2b1a0e';ctx.fillRect(x+10,y+2,s.w-20,6)}
 else if(s.k=='stump'){ctx.fillStyle='#000';ctx.fillRect(x-1,y-1,s.w+2,s.h+1);ctx.fillStyle='#6d4424';ctx.fillRect(x,y,s.w,s.h);ctx.fillRect(x-6,y+s.h-12,s.w+12,12);ctx.fillStyle='#e0b47a';ctx.fillRect(x,y,s.w,8);ctx.fillStyle='#a8743c';ctx.fillRect(x+12,y+2,s.w-24,4);ctx.fillStyle='#4e2e14';for(let i=6;i<s.w;i+=14)ctx.fillRect(x+i,y+10,3,s.h-12)}
 else if(s.k=='pillar'){for(let yy=0;yy<s.h;yy+=30){ctx.fillStyle='#000';ctx.fillRect(x,y+yy,s.w,30);ctx.fillStyle=(yy/30)%2?'#8f8f8f':'#a3a3a3';ctx.fillRect(x+1+(yy/30%2?3:0),y+yy+1,s.w-5,28);ctx.fillStyle='#6b6b6b';ctx.fillRect(x+8,y+yy+10,6,4);ctx.fillRect(x+34,y+yy+18,8,4)}}}
// v33 roll helpers: offscreen buffer + radial tuck so the rolling dino reads as a curled ball that spins with G.rollA
let DC_ROLL_C=null;function dcRollBuf(sz){if(!DC_ROLL_C)DC_ROLL_C=document.createElement('canvas');if(DC_ROLL_C.width!==sz||DC_ROLL_C.height!==sz){DC_ROLL_C.width=sz;DC_ROLL_C.height=sz}return DC_ROLL_C}
function dcPaint(g,pbP,c,sc,bvf,ox,oy){
 if(pbP){const ph=G.d.h*(1.28+.1*bvf),pw=ph*pbP.width/pbP.height;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(SPR.dc8&&pbP.__dc8)SPR.dc8.draw(g,pbP,-pw/2+ox,-ph+oy,pw,ph);else g.drawImage(pbP,-pw/2+ox,-ph+oy,pw,ph);g.restore()}
 else{const fat=1+.3*bvf,wpx=16*sc*fat;g.save();g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(-wpx/2-sc*fat+ox),Math.round(-17*sc+oy),Math.round(wpx+2*sc*fat),Math.round(18*sc));if(!((c&&c.__w2skinArt)||(typeof skinWorn==='function'&&skinWorn()))){g.save();g.scale(fat,1);VIS.dinoDecor(g,pick,sc,G.d);g.restore()}g.restore()}}
function dcTuck(o,SZ,half,R0){try{const img=o.getImageData(0,0,SZ,SZ),src=new Uint8ClampedArray(img.data),D=img.data,N=SZ;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x+.5-half,dy=y+.5-half,rr=Math.hypot(dx,dy),i=(y*N+x)*4;
  if(rr>R0){D[i+3]=0;continue}
  const k=rr/R0,srcR=rr*(1+.42*k*k*k),sx=Math.round(half+dx/rr*srcR-.5),sy=Math.round(half+dy/rr*srcR-.5);
  if(rr<1){continue}
  if(sx<0||sy<0||sx>=N||sy>=N){D[i+3]=0;continue}
  const j=(sy*N+sx)*4;D[i]=src[j];D[i+1]=src[j+1];D[i+2]=src[j+2];D[i+3]=src[j+3];
  if(k>.9)D[i+3]=Math.round(D[i+3]*(1-k)/.1)}
 o.putImageData(img,0,0);
}catch(e){}}

function draw(){const dpr=Math.min(window.devicePixelRatio||1,2);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(!G.d)return;
 const p=G.inBonus?.25:(G.dayT%CYCLE)/CYCLE,dk=G.inBonus?0:darkness(p);
 const sec=G.inBonus?null:curSec(G.camX+VW/2),B=sec?sec.biome:BIOMES[0];
 ctx.save();ctx.beginPath();ctx.rect(0,OY,W,VH*S);ctx.clip();const so=VIS.shakeOff();ctx.translate(so[0],OY+so[1]);ctx.scale(S,S);
 // flat retro sky (tinted to night)
 if(G.inBonus){ctx.fillStyle='#120c08';ctx.fillRect(0,0,VW,VH)}else VIS.bgFar(B,p,dk);ctx.translate(0,-WY);
 ctx.translate(-Math.round(G.camX),0);
 for(const o of G.deco){if(o.front||o.x<G.camX-80||o.x>G.camX+VW+80)continue;if(!pbDeco(o)&&!xpHut(o)){const c=SPR[o.e];if(c)spr(c,Math.round(o.x),GY-c.height*o.s,o.s)}}
 for(const o of G.deco){if(!o.front||o.x<G.camX-80||o.x>G.camX+VW+80)continue;if(!pbDeco(o)&&!xpHut(o)){const c=SPR[o.e];if(c)spr(c,Math.round(o.x),GY-c.height*o.s,o.s)}}
 for(const s of G.solids){if(s.x>G.camX+VW+10||s.x+s.w<G.camX-10)continue;drawSolid(s,s.k=='g'&&!G.inBonus?curSec(s.x).biome:B)}
 if(!G.inBonus)for(const s2 of G.secs)for(const pt of s2.pits){if(pt.x>G.camX+VW||pt.x+pt.w<G.camX)continue;let pitLp=false;if(typeof VIS!=='undefined'&&typeof VIS.lavaPool==='function'){try{pitLp=VIS.lavaPool(ctx,pt.x,GY+22,pt.w,Math.max(8,VH-(GY+22-WY)),G.el||0)!==false}catch(e){pitLp=false}}if(!pitLp){ctx.fillStyle='#ff3d00';ctx.fillRect(pt.x,GY+22,pt.w,VH);ctx.fillStyle='#ff9100';ctx.fillRect(pt.x,GY+22,pt.w,8);ctx.fillStyle='#ffea00';for(let i=0;i<pt.w;i+=10){const by=Math.round(Math.sin(G.el*4+i+pt.x)*3);ctx.fillRect(pt.x+i+2,GY+18+by,6,6)}}if(Math.random()<.05)G.parts.push({x:pt.x+R(4,pt.w-4),y:GY+20,vx:0,vy:R(-3,-1.5),l:.5,r:3,c:'#ffea00'});const gl=ctx.createLinearGradient(0,GY-40,0,GY+22);gl.addColorStop(0,'rgba(255,120,0,0)');gl.addColorStop(1,'rgba(255,120,0,.45)');ctx.fillStyle=gl;ctx.fillRect(pt.x,GY-40,pt.w,62)}
 for(const v of G.vols){if(v.end)continue;const cx=v.x+v.w/2;volcanoPx(cx,GY,v.end?2:true,dk);if(v.end&&!v.done)pxText('LEVEL END',cx,GY-200+Math.sin(G.el*4)*3,12,'#ffea00','center');else if(G.belly&&!G.busyVol&&!v.end)pxText('BARF HERE!',cx,GY-150+Math.sin(G.el*5)*3,12,'#fff','center')}
 // v33 (t3009u): the end volcano, its eruption and the finale parachutists render BEHIND every entity and the player dino.
 // vis.js draws them from VIS.fxWorld (after the player); drawing them here first makes that later call a no-op for this frame.
 if(!G.inBonus&&typeof VIS!=='undefined'&&typeof VIS.drawFinale==='function'){try{VIS.drawFinale()}catch(e){}}
 for(const pt of G.portals){spr(SPR.cave,pt.x-6,pt.y+6,3.5)}
 for(const f of G.lava){let lp=false;if(typeof VIS!=='undefined'&&typeof VIS.lavaPool==='function'){try{lp=VIS.lavaPool(ctx,f.x,f.y-10,f.w,10,G.el||0)!==false}catch(e){lp=false}}if(lp)continue;ctx.fillStyle='#ff3d00';ctx.fillRect(f.x,f.y-8,f.w,8);ctx.fillStyle='#ffea00';for(let x=0;x<f.w;x+=6)ctx.fillRect(f.x+x,f.y-10-Math.round(Math.sin(x*.3+f.ph)*2+2),4,4);if(dk>.2){ctx.fillStyle='rgba(255,180,0,.3)';ctx.fillRect(f.x-10,f.y-30,f.w+20,34)}}
 for(const w of G.waves){ctx.fillStyle=w.tail?'#6d8fa8':'#8d6e63';for(let i=0;i<4;i++)ctx.fillRect(w.x+i*5,GY-w.h+Math.abs(i-1.5)*5,5,w.h-Math.abs(i-1.5)*5)}
 for(const m of G.meteors){const k=m.t/m.T;ctx.fillStyle='rgba(0,0,0,'+(.15+.3*k)+')';ctx.fillRect(m.x-(22*k+6),m.y-4,(22*k+6)*2,6);if(m.mark){ctx.save();ctx.strokeStyle='rgba(255,60,40,'+(.55+.4*k).toFixed(2)+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(m.x,m.y-2,30,8,0,0,6.283);ctx.stroke();ctx.strokeStyle='rgba(255,235,120,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(m.x-7,m.y-2);ctx.lineTo(m.x+7,m.y-2);ctx.moveTo(m.x,m.y-6);ctx.lineTo(m.x,m.y+2);ctx.stroke();ctx.restore()}ctx.fillStyle='#ff1744';ctx.fillRect(m.x-28,m.y-2,8,3);ctx.fillRect(m.x+20,m.y-2,8,3);if(m.rock)spr(SPR.boulder,m.x-12,m.y-(1-k)*360-28,3);else spr(SPR.meteor,m.x+(1-k)*90-16*(m.mini?.5:1),m.y-(1-k)*360-30*(m.mini?.5:1),m.mini?2:4)}
 VIS.pickupGlow();for(const q of G.pel)spr(SPR.pellet,Math.round(q.x-7),Math.round(q.y-7+Math.sin(G.el*6)*2),3);
 drawStarCoins();for(const gm of G.gemsW)spr(SPR.gem,Math.round(gm.x-10),Math.round(gm.y-10+Math.sin(G.el*5)*3),3);
 const fr=(G.el*8|0)%2;
 for(const q of G.people){if(q.x<G.camX-40||q.x>G.camX+VW+40)continue;{if(q.vx)q.__dc8Face=q.vx<0;SPR.dc8HumanState=q;try{spr(SPR.person[q.v||0][q.vx?fr:0],Math.round(q.x-1),Math.round(q.y-0.5),2.2,q.vx?q.vx<0:!!q.__dc8Face)}finally{SPR.dc8HumanState=null}}if(q.dance>0&&(q.dance>>4)%2)pxText('♪',q.x+9,q.y-14,14,'#ff80ab','center');if(q.smoky){ctx.fillStyle='#777';ctx.fillRect(q.x+4,q.y-8,6,6);ctx.fillRect(q.x+10,q.y-14,5,5)}}
 for(const c of G.critters){if(c.x<G.camX-40||c.x>G.camX+VW+40)continue;const sp=SPR[c.k];SPR.dc9.at(c,()=>spr(sp,Math.round(c.x+c.w/2-sp.width*c.sc/2),Math.round(c.y+c.h-sp.height*c.sc),c.sc,c.vx<0))}
 for(const l of G.littles){if(l.x<G.camX-40||l.x>G.camX+VW+40)continue;if(!pbLittle(l,fr))SPR.dc9.at(l,()=>spr(SPR.little[l.c||0][fr],Math.round(l.x-1.5),Math.round(l.y-2),2.4,l.vx>0))}
 for(const r of G.rangers){if(!xpHunter(r)){SPR.dc9.at(r,()=>spr(SPR.ranger,Math.round(r.x),Math.round(r.y-0.5),2.8,r.vx<0));if(!r.stun){const f=r.vx<0?-1:1,sx=r.x+(f<0?-4:24);ctx.fillStyle='#6d4c2e';ctx.fillRect(f<0?sx-24:sx,r.y+12,28,3);ctx.fillStyle='#9e9e9e';const tx=f<0?sx-30:sx+28;ctx.fillRect(tx,r.y+10,6,7);ctx.fillStyle='#e0e0e0';ctx.fillRect(f<0?tx:tx+3,r.y+12,3,3)}}if(r.stun)spr(SPR.star,r.x+4,r.y-14,2)}
 for(const bo of G.boulders){ctx.save();ctx.translate(bo.x+14,bo.y+14);ctx.rotate(Math.round(bo.a/(Math.PI/2))*(Math.PI/2));spr(SPR.boulder,-14,-14,3.5);ctx.restore()}
 for(const g of G.bigs){if(g.x<G.camX-80||g.x>G.camX+VW+80)continue;const ch=g.chomp>0,bob=ch?Math.round(Math.sin(g.chomp*.6)*3):0,c=SPR.bigDino[ch?((g.chomp>>2)%2):(g.vx?fr:0)],sc=3.75;
  SPR.dc9.at(g,()=>spr(c,Math.round(g.x+g.w/2-c.width*sc/2),Math.round(g.y+g.h-c.height*sc+bob),sc,g.f<0));if(ch&&g.chomp>12){ctx.fillStyle='#fff';ctx.fillRect(g.x+(g.f>0?g.w-4:-4),g.y+6+bob,6,6)}}
 for(const n of G.noms){const g=n.g,k=n.t/22,mx=g.x+(g.f>0?g.w-8:8),my=g.y+12,x=n.x+(mx-n.x)*k,y=n.y+(my-n.y)*k-Math.sin(k*Math.PI)*16;ctx.globalAlpha=1-k*.6;spr(SPR.person[n.v][0],Math.round(x),Math.round(y),2.2*(1-k*.7));ctx.globalAlpha=1}
 if(G.rival){const r=G.rival;SPR.dc9.at(r,()=>spr(SPR.rival[r.vx?fr:0],Math.round(r.x-4),Math.round(r.y-6),2.6,r.f<0));if(r.dizzy>0)spr(SPR.star,r.x+8,r.y-18,2)}
 VIS.bossAura(G.boss);const b=G.boss;if(b){if(b.tele&&!b.vuln)pxText('!',b.x+b.w/2,b.y-40,30,'#ff1744','center');const c=SPR.boss[b.T.i][(b.T.fly?(G.el*6|0):(b.vx||b.air||b.mode=='dive'?fr:(G.el*2|0)))%2],sc=b.T.sc;const flip=b.vx?b.vx<0:(G.d.x+G.d.w/2<b.x+b.w/2);const wob=(b.vuln||b.gone)?Math.round(Math.sin(G.el*20)*3):0;if(b.inv&&(b.inv>>2)%2)ctx.globalAlpha=.45;if(b.mode=='under'){const fx=b.x+b.w/2,wv=Math.sin(G.el*6)*3;ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(fx-16,GY+2);ctx.lineTo(fx+4,GY-30);ctx.lineTo(fx+14,GY+2);ctx.fill();ctx.fillStyle='#455a64';ctx.beginPath();ctx.moveTo(fx-12,GY);ctx.lineTo(fx+4,GY-25);ctx.lineTo(fx+11,GY);ctx.fill();ctx.fillStyle='rgba(129,212,250,.8)';ctx.fillRect(fx-34+wv,GY-4,68,4)}else SPR.dc9.at(b,()=>spr(c,Math.round(b.x+b.w/2-c.width*sc/2+wob),Math.round(b.y+b.h-c.height*sc),sc,flip));
  ctx.globalAlpha=1;if(!b.gone&&b.mode!='under'&&(!b.T.fly||b.mode!='fly')){const ax=b.x+b.w/2,ay=b.y-58+Math.round(Math.abs(Math.sin(G.el*5))*-10);ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(ax-16,ay-2);ctx.lineTo(ax+16,ay-2);ctx.lineTo(ax,ay+20);ctx.closePath();ctx.fill();ctx.fillStyle='#ffea00';ctx.beginPath();ctx.moveTo(ax-12,ay);ctx.lineTo(ax+12,ay);ctx.lineTo(ax,ay+16);ctx.closePath();ctx.fill();ctx.fillRect(ax-5,ay-14,10,14)}
  if(b.vuln||b.gone){for(let i=0;i<3;i++)spr(SPR.star,b.x+b.w/2-30+i*22+Math.sin(G.el*8+i)*6,b.y-14,2.5)}
  if(b.say){const swT=b.say==='Swooping low! Stomp its back!';if(!(swT&&G.bossHint&&!b.gone)){let sx=b.x+b.w/2,sy=b.y-34;if(swT){try{const swS=b.say.toUpperCase();ctx.font='bold 12px "Courier New",monospace';const tw=ctx.measureText(swS).width,so=VIS.shakeOff(),cm=Math.round(G.camX),mg=4;const sL=so[0]+S*(sx-tw/2-cm),sR=so[0]+S*(sx+tw/2+1.5-cm);if(sL<mg)sx+=(mg-sL)/S;else if(sR>W-mg)sx-=(sR-(W-mg))/S;w2HudGeom();const barBot=OY+so[1]+S*(W2HUD.shift+W2HUD.k*132),minTop=barBot+4,top=OY+so[1]+S*(sy-WY);if(top<minTop)sy+=(minTop-top)/S}catch(_){}}pxText(b.say.toUpperCase(),sx,sy,12,'#fff','center')}}}
 for(const q of G.lines){ctx.globalAlpha=q.l;const x2=q.x-Math.sign(G.d.vx||1)*q.len;ctx.fillStyle='rgba(0,0,60,.35)';ctx.fillRect(Math.min(q.x,x2),q.y-3,Math.abs(q.len),6);ctx.fillStyle='#fff';ctx.fillRect(Math.min(q.x,x2),q.y-2,Math.abs(q.len),4)}ctx.globalAlpha=1;
 for(const t of G.trail){ctx.globalAlpha=t.l*.35;if(!pbStarterAt(pick,t.x+8,t.y+18,30*(G.grow||1),G.d.f<0,null,G.d))spr(SPR.dino[pick][0],t.x-4,t.y-6,2.6*G.grow,G.d.f<0)}ctx.globalAlpha=1;
 VIS.trailDraw();
 const d=G.d;if(!(G.hit&&(G.hit>>2)%2)){const sc=2.6*d.h/36;if(G.inv&&(G.el*10|0)%2){ctx.globalAlpha=.6}
  // v33 (t2997u): transform-driven player animation. No pasted belly box/badge: the dino's own silhouette inflates with G.bv.
  // v33-no8bit hook: live player animation state + phase for VIS.hero (Aphrodite 6x7 player-anim atlas) when vis.js provides it
  const animState=G.roll?'roll':(G.chompT>0?'chomp':(G.fat?'waddle':'walk'));
  const animPhase=G.roll?(G.rollA||0):(G.fat?(G.wad||0):(G.stride||0));G.animState=animState;G.animPhase=animPhase;
  let heroArt=null;if(typeof VIS!=='undefined'&&typeof VIS.hero==='function'){try{const ha=VIS.hero.length>=4?null:VIS.hero(pick,animState,animPhase);if(ha&&typeof ha.width==='number'&&typeof ha.height==='number'&&ha.width>0)heroArt=ha;else if(ha&&ha.img&&ha.img.width)heroArt=ha.img}catch(e){heroArt=null}}
  const pbP=heroArt||pbPlayerArt(),c=VIS.dinoSpr(pick,d.vx&&d.on?(G.fat?(Math.sin(G.wad||0)>0?1:0):fr):0);
  const bvf=Math.min(1.3,G.bv||0),jig=Math.sin(G.el*25)*(G.jig||0),mv=!!(d.vx&&d.on),ph0=(G.stride||0);
  // smooth belly inflation 0 -> FAT_AT -> ROLL_AT: wider torso, slightly fuller height, elastic jiggle after eating
  const bellyX=1+.62*bvf+jig*.09,bellyY=1+.16*bvf-jig*.06;
  const paint=(ox,oy,ax,ay)=>{ // draws the dino with its feet-centre at (ox,oy) in local space (ax,ay = anchor shift for centred roll)
   if(pbP){const ph=d.h*(1.28+.1*bvf),pw=ph*pbP.width/pbP.height;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(SPR.dc8&&pbP.__dc8)SPR.dc8.draw(ctx,pbP,-pw/2+ox,-ph+oy,pw,ph);else ctx.drawImage(pbP,-pw/2+ox,-ph+oy,pw,ph);ctx.restore()}
   else{const fat=1+.3*bvf,wpx=16*sc*fat;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,Math.round(-wpx/2-sc*fat+ox),Math.round(-17*sc+oy),Math.round(wpx+2*sc*fat),Math.round(18*sc));if(!((c&&c.__w2skinArt)||(typeof skinWorn==='function'&&skinWorn()))){ctx.save();ctx.scale(fat,1);VIS.dinoDecor(ctx,pick,sc,d);ctx.restore()}ctx.restore()}};
  if(G.roll){const r=d.h/2,cx=d.x+d.w/2,cy=d.y+d.h/2,sq=G.squish?G.squish/8:0,dir=Math.sign(d.vx)||d.f||1,spd=Math.min(1.6,Math.abs(d.vx)/6),A=G.rollA||0;
   // motion speed streaks behind the rolling dino
   if(Math.abs(d.vx)>.6){ctx.save();ctx.lineCap='round';for(let i=0;i<5;i++){const yy=cy-r*.9+i*r*.45+Math.sin(G.el*30+i)*1.5,len=r*(1.1+(i%2)*.7)*(.6+spd),x0=cx-dir*(r*1.15+(i%2)*6);ctx.globalAlpha=.45+.4*spd-(i%2)*.12;ctx.strokeStyle=i%2?'#ffffff':'#fff3b0';ctx.lineWidth=i%2?2.5:3.5;ctx.beginPath();ctx.moveTo(x0,yy);ctx.lineTo(x0-dir*len,yy);ctx.stroke()}
    // curved spin arcs trailing the rotation
    ctx.globalAlpha=.55;ctx.strokeStyle='#fff';ctx.lineWidth=3;for(let k=0;k<2;k++){const a0=(dir>0?Math.PI*.7:Math.PI*1.7)+k*.25;ctx.beginPath();ctx.arc(cx-dir*r*.15,cy,r*(1.3+k*.16),a0,a0+.55);ctx.stroke()}ctx.restore();ctx.globalAlpha=1}
   ctx.save();ctx.translate(cx,cy+sq*r*.2);
   // curled/rounded rolling posture: the inflated dino is tucked into a ball (radial tuck shader-free: drawn into an offscreen ball)
   const R0=r*1.12, SZ=Math.ceil(R0*2+8), half=SZ/2;
   const oc=dcRollBuf(SZ), o=oc.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,SZ,SZ);
   o.save();o.translate(half,half);o.rotate(A);if(d.f<0)o.scale(-1,1);
   const tuck=1+.025*Math.sin(A*2);o.scale((1.0+sq*.25)*tuck*(1+.12*bvf),(.92-sq*.2)/tuck*(1+.06*bvf));
   {const ph=d.h*(1.28+.1*bvf);dcPaint(o,pbP,c,sc,bvf,0,ph*.5)}
   o.restore();
   // tuck: pull outer pixels toward the centre so limbs curl in and the silhouette becomes a round ball, keeping the art's own colours
   dcTuck(o,SZ,half,R0);
   ctx.drawImage(oc,0,0,SZ,SZ,-half,-half,SZ,SZ);
   ctx.restore()}
  else{const q=VIS.sqs(d),wf=G.wad||0,fx=Math.round(d.x+d.w/2),fy=d.y+d.h;
   let bob=0,tilt=0,shear=0,kx=1,ky=1;
   if(!d.on){bob=0}
   else if(mv&&!G.fat){bob=-Math.abs(Math.sin(ph0))*3.2;tilt=.045+Math.sin(ph0*2)*.025;shear=.05+.03*Math.sin(ph0);ky=1+Math.sin(ph0*2)*.025}
   else if(mv&&G.fat){bob=-Math.abs(Math.sin(wf))*5;tilt=Math.sin(wf)*.32;shear=Math.sin(wf)*.04;const st=Math.abs(Math.cos(wf));ky=1-.09*st;kx=1+.08*st} // heavy side-to-side waddle rock + stomp squash
   else{bob=Math.sin(G.el*2.4)*1.1;ky=1+Math.sin(G.el*2.4)*.012} // idle breathing
   if(!d.on&&d.vy<0){ky*=1.07;kx*=.95} // takeoff stretch
   else if(!d.on&&d.vy>0){tilt+=.05}
   if(G.landSq>0){const k=G.landSq/10;ky*=1-.2*k;kx*=1+.18*k}
   let lunge=0;if(G.chompT>0){const k=Math.sin((1-G.chompT/12)*Math.PI);lunge=k*d.h*.14;tilt+=k*.12;kx*=1+.08*k;ky*=1+.05*k} // chomp lunge
   ctx.save();ctx.translate(fx+d.f*lunge,fy+bob);ctx.rotate(tilt);ctx.transform(1,0,shear,1,0,0);if(d.f<0)ctx.scale(-1,1);
   ctx.scale(q[0]*kx*bellyX,q[1]*ky*bellyY);if(!pbP)ctx.rotate(VIS.wobble(d));
   const sw=typeof skinWorn==='function'?skinWorn():null;
   const needRim=(!sw&&pick===0)||(sw&&(sw.id==='skin.moss'||sw.id==='skin.canopy'||sw.id==='skin.mudsplash'));
   if(needRim){ctx.shadowColor='rgba(255,244,175,0.95)';ctx.shadowBlur=7;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0}
   paint(0,0);
   if(needRim){ctx.shadowBlur=0;ctx.shadowColor='transparent'}
   ctx.restore()}
  if(G.fat&&d.on&&d.vx&&(G.el*60|0)%14==0)G.smoke.push({x:d.x+d.w/2-d.f*d.w*.4,y:d.y+d.h-4,vx:-d.f*.5,vy:-.3,r:5,l:.45})}
 ctx.globalAlpha=1;if(G.star){const hue=(G.el*400)%360;ctx.strokeStyle='hsl('+hue+',100%,60%)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(d.x+d.w/2,d.y+d.h/2,Math.max(d.w,d.h)*.75,0,7);ctx.stroke();if((G.el*20|0)%3==0)G.parts.push({x:d.x+R(0,d.w),y:d.y+R(0,d.h),vx:0,vy:-1,l:.5,r:2,c:'hsl('+hue+',100%,70%)'})}
 if(G.buddy){const u=G.buddy;if(!(u.t<120&&(u.t>>3)%2))if(!pbStarterAt(u.k,u.x+(u.w||22)/2,u.y+(u.h||22),30,u.f<0,null,u))SPR.dc9.at(u,()=>spr(SPR.dino[u.k][u.vx&&u.on?fr:0],Math.round(u.x-4),Math.round(u.y-6),1.7,u.f<0))}
 if(G.sjump&&(G.el*6|0)%2)pxText('^^',d.x+d.w/2,d.y+d.h,10,'#80d8ff','center');
 if(G.inv)spr(SPR.star,d.x+d.w/2-7,d.y-16,2);if(G.rev)pxText('<>',d.x+d.w/2,d.y-20,12,'#ff8a80','center');
 if(G.flame>0)for(let i=0;i<3;i++)spr(SPR.flame,d.x+(d.f>0?d.w+i*22:-22-i*22),d.y+4+Math.sin(G.el*30+i)*3,2.6,d.f<0);
 drawBossArms();
 for(const m of G.smoke){const r=Math.max(2,m.r);ctx.globalAlpha=m.l*.7;const sg=ctx.createRadialGradient(m.x,m.y,r*.15,m.x,m.y,r);sg.addColorStop(0,'rgba(170,170,170,.95)');sg.addColorStop(.6,'rgba(158,158,158,.55)');sg.addColorStop(1,'rgba(158,158,158,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(m.x,m.y,r,0,6.2832);ctx.fill()}
 if(G.burst){const u=G.burst,r=Math.max(6,u.r);ctx.globalAlpha=Math.max(0,u.l);const bg=ctx.createRadialGradient(u.x,u.y,r*.06,u.x,u.y,r);bg.addColorStop(0,'rgba(255,250,200,.95)');bg.addColorStop(.3,'rgba(255,234,0,.7)');bg.addColorStop(.6,'rgba(255,109,0,.38)');bg.addColorStop(1,'rgba(255,61,0,0)');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(u.x,u.y,r,0,6.2832);ctx.fill()}ctx.globalAlpha=1;
 for(const o of G.toss){if(o.t<0)continue;const k=o.t/30;spr(SPR.person[0][0],o.x+(o.tx-o.x)*k-8,o.y+(o.ty-o.y)*k-Math.sin(k*Math.PI)*70-12,2)}
 for(const q of G.goo){const r=Math.max(2,q.r)*1.25;ctx.globalAlpha=Math.max(0,q.l);const gg=ctx.createRadialGradient(q.x-r*.25,q.y-r*.25,r*.1,q.x,q.y,r);gg.addColorStop(0,'rgba(204,255,120,.98)');gg.addColorStop(.55,'rgba(118,255,3,.85)');gg.addColorStop(1,'rgba(118,255,3,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(q.x,q.y,r,0,6.2832);ctx.fill()}
 for(const q of G.parts){ctx.globalAlpha=Math.min(1,q.l);const r=Math.max(1.5,q.r||5);if(q.cf){q.a=(q.a||0)+.12;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.scale(1,.45+.55*Math.abs(Math.cos(q.a*1.7)));ctx.fillStyle=q.c;ctx.beginPath();ctx.moveTo(-r*1.4,-r*.42);ctx.lineTo(r*1.4,-r*.42);ctx.lineTo(r*1.4,r*.42);ctx.lineTo(-r*1.4,r*.42);ctx.closePath();ctx.fill();ctx.restore()}else{ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,r,0,6.2832);ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(q.x-r*.3,q.y-r*.3,r*.38,0,6.2832);ctx.fill()}}ctx.globalAlpha=1;
 VIS.fxWorld();VIS.roarText();for(const q of G.safe){const w=(G.el*6+q.v|0)%2;spr(SPR.person[q.v][(G.el*8|0)%2],Math.round(q.x),Math.round(q.y),2.2,q.vx<0);ctx.fillStyle='#000';ctx.fillRect(q.x+(q.vx<0?2:12),q.y-6-w*3,5,7);ctx.fillStyle='#f6c89f';ctx.fillRect(q.x+(q.vx<0?3:13),q.y-5-w*3,3,5);if(q.t<90)pxText('YAY!',q.x+9,q.y-18,10,'#fff59d','center')}
 for(const f of G.fly){if(f.chute)spr(SPR.chute,f.x-13,f.y-32,3);spr(SPR.person[f.v==null?0:f.v][0],f.x-9,f.y-13,2.2);if(!f.chute)pxText('WHEEE!',f.x+12,f.y-18,11,'#fff')}
 sillyDraw();
 drawHaz32(); // t2983u spit-out dangers (world space, under night tint)
 ctx.translate(Math.round(G.camX),WY);VIS.fgNear(B);VIS.leavesDraw(B);
 ctx.save();ctx.translate(-Math.round(G.camX),-WY);
 for(const m of G.msgs){ctx.globalAlpha=Math.max(0,m.l);const t=m.t.toUpperCase();ctx.font='bold 14px "Courier New",monospace';const hw=ctx.measureText(t).width/2+6;let x=Math.max(G.camX+hw,Math.min(G.camX+VW-hw,m.x));let y=Math.max(WY+(OY>0?0:96/S)+4,G.silBot||0,m.y);
  if(G.boss&&!G.boss.gone){const bi=G.msgs.indexOf(m),n=G.msgs.length,bot=GY-24;let top=WY+145;if(G.banner)top=Math.max(top,WY+(G.silBot?VH*.52:VH*.36)+30);if(G.bossHint){const hy0=Math.max(141,(G.banner&&/^BOSS /.test(G.banner.t))?(G.silBot?VH*.52:VH*.36)+34:0);top=Math.max(top,WY+hy0+(G.bossHint.n?60:58))}top=Math.max(top,WY+(OY>0?0:96/S)+4);y=bot-(n-1-bi)*18;if(y<top){y=bot-bi*18;const cb=G.camX+VW/2,wide=Math.max(150,...['GRAB THE FALLING WEAPONS! DODGE THE BOSS!','Touch a weapon, then tap ATTACK. Jumping on its head works too!',G.bossHint&&G.bossHint.n||'',G.bossHint&&G.bossHint.t||'',G.banner&&G.banner.t||''].map(s=>{ctx.font='bold 18px "Courier New",monospace';return ctx.measureText(String(s).toUpperCase()).width/2}))+10;x=cb-wide-2*hw-6>=G.camX+4?cb-wide-hw:cb+wide+2*hw+6<=G.camX+VW-4?cb+wide+hw:Math.max(G.camX+hw+4,Math.min(G.camX+VW-hw-4,x))}y=Math.min(y,bot)}
  if(G.finale&&(G.finale.active||G.finale.done)&&/DANCE PARTY/.test(t)){x=G.camX+VW*.34;y=WY+VH*.32}else if(G.finale&&(G.finale.active||G.finale.done)&&/BOOM!/.test(t)){x=G.camX+VW*.34;y=WY+VH*.40}
  pxText(t,x,y,14,m.c,'center')}ctx.globalAlpha=1;
 ctx.restore();
 if(dk>0){ctx.fillStyle='rgba(10,10,60,'+dk*.6+')';ctx.fillRect(0,0,VW,VH)}
 if(G.flash){ctx.fillStyle='rgba(255,240,200,'+VIS.flashA(G.flash)+')';ctx.fillRect(0,0,VW,VH)}
 // retro HUD
 // v27 (QA): small portrait phones (under 380 px wide) get a 12% bigger HUD; in portrait the lives show as one icon plus a number, so nothing touches the HUNGRY bar.
 const hk=portrait&&W<380?1.12:1,VW0=VW;if(hk!==1){ctx.save();ctx.scale(hk,hk);VW=VW0/hk}const lvC=portrait,lx=lvC?VW/2-10:VW/2;
 VIS.hudBack(); hudFixOn=true;try{ const hy=9;
  // 1. Hearts + Lives (left)
  for(let i=0;i<Math.min(G.hearts,6);i++)spr(SPR.heart,12+i*21,hy+2,2.35);
  if(G.hearts>6)pxText('+'+(G.hearts-6),12+6*21,hy+3,14,'#fff');
  pxText('LIVES x'+Math.max(0,G.lives),14,hy+28,13,'#ffe082');
  // 2. Score (left-mid)
  const sx=Math.round(VW*0.24);
  pxText('SCORE',sx,hy+1,12,'#d7ccc8');
  pxText(String(G.score).padStart(6,'0'),sx,hy+17,19,'#fff59d');
  // 3. Level + compact Egg pip (center)
  const lx2=Math.round(VW*0.44);
  const lvLbl=G.inBonus?'BONUS':'LVL '+fmtLvl(G.cur);
  pxText(lvLbl,lx2,hy+2,17,'#fff');
  pxText(DIFFS[G.diff||diff],lx2+ctx.measureText(lvLbl).width+8,hy+5,11,G.diff==='hard'?'#ff8a80':G.diff==='easy'?'#b2ff59':'#ffe082');
  if(typeof DC_EGGS!=='undefined'){
   const isBossHud=!!(G.boss||G.bossEggWait>0);
   const ec=isBossHud?DC_EGGS.bossCount(G.boss?G.boss.n:G.bossN):DC_EGGS.levelCount(G.cur||1);
   const emax=isBossHud?5:3;
   const egCol=ec>=emax?'#ffd54f':'#fff';
   pxText('🥚 '+ec+'/'+emax,lx2,hy+25,14,egCol);
  }
  // 4. Belly bar (right-center, strictly left of top-right Pause/Audio header band)
  {const rs0=(()=>{if(portrait)return 10;let L=Infinity;for(const id of ['pauseb','snd']){const e=$(id);if(!e)continue;const r=(window.DCVIEW&&DCVIEW.rect(e))||e.getBoundingClientRect();if(r.width>0&&r.left<L)L=r.left}return isFinite(L)?Math.max(104,(scr().w-L+10)/S):112})();
   if(btnLow){btnLow=false;$('menub').style.top='4px';$('snd').style.top='4px';if($('pauseb'))$('pauseb').style.top='4px'}
   const bx=Math.max(lx2+124,VW-rs0-142);
   const bw=Math.max(82,Math.min(134,VW-rs0-bx-6));
   if(bw>=72)belMeter(bx,hy+2,bw)}
  G.hudK=hk;G.livesR=14+80;
  if(hk!==1){ctx.restore();VW=VW0}
 }finally{hudFixOn=false}
 const tc=(t,y,sz,c)=>{ctx.font='bold '+sz+'px "Courier New",monospace';const w=ctx.measureText(t).width;if(w>VW-32)sz=Math.max(10,Math.floor(sz*(VW-32)/w));pxText(t,VW/2,y,sz,c,'center')};
 let ty=86;if(b&&!b.gone){
  tc('BOSS '+(b.n||1)+'/'+NBOSS+' · '+b.T.short,ty,15,'#fff');ty+=24;VIS.bossBar(b,ty);ty+=30;
  if(G.bossHint){const k=Math.min(1,G.bossHint.l);ctx.save();ctx.globalAlpha=k;const hy0=Math.max(ty+6,(G.banner&&/^BOSS /.test(G.banner.t))?(G.silBot?VH*.52:VH*.36)+34:0);
   const pw=Math.min(VW-28,520),px0=(VW-pw)/2;
   ctx.fillStyle='rgba(12,10,8,.72)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(px0,hy0-8,pw,56,10);else ctx.rect(px0,hy0-8,pw,56);ctx.fill();
   ctx.strokeStyle='#ffd54f';ctx.lineWidth=1.5;ctx.stroke();
   tc(G.bossHint.t,hy0+2,16,'#ffea00');tc('Touch a weapon, then tap ATTACK. Jumping on its head works too!',hy0+26,12,'#fff');ctx.restore()}}
 if(G.ch&&G.ch.k=='rival'){tc('YOU '+G.ch.you+' VS '+G.ch.riv+' RIVAL',ty,15,'#fff');ty+=20}
 if(G.inBonus){tc('BONUS CAVE '+Math.ceil(G.bonusT),ty,15,'#ffea00');ty+=20}
 if(G.secBanner){ctx.globalAlpha=Math.min(1,G.secBanner.l);let sy=(G.banner&&G.finale&&(G.finale.active||G.finale.done))?Math.max(ty,(G.silBot?VH*.52:VH*.36)+34):ty;if(b&&!b.gone&&G.bossHint){sy=Math.max(sy,Math.max(ty+4,(G.banner&&/^BOSS /.test(G.banner.t))?(G.silBot?VH*.52:VH*.36)+34:0)+(G.bossHint.n?66:44))}tc(G.secBanner.t.toUpperCase(),sy,16,'#fff');ctx.globalAlpha=1}
 if(G.banner&&!(G.finale&&(G.finale.active||G.finale.done)&&/^LEVEL .* CLEAR! \+/.test(G.banner.t)))tc(G.banner.t.replace(/[^\x20-\x7E]/g,'').trim().toUpperCase(),G.silBot?VH*.52:VH*.36,26,'#ffea00'); // WO-DC-DANCE-WAIT-LANDING: hide the top 'LEVEL N CLEAR! +pts' banner during the finale; the centre DANCE PARTY message stays
 VIS.hudFront();ctx.restore();lvDrawTitle()}
let acc=0,last=0;function loop(t){if(btnLow&&!G.running&&!G.paused){btnLow=false;$('menub').style.top=$('snd').style.top='4px';if($('pauseb'))$('pauseb').style.top='4px'}if(typeof pollGamepad==='function'&&!G.running)pollGamepad(); // Wave 2: Start can resume while paused
const dt=Math.min(100,t-last||16);last=t;acc+=dt;if(away())acc=0;while(acc>=16.67){if(G.running)update();else if(G.parts)G.parts=G.parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.l-=.01;return p.l>0});VIS.step();acc-=16.67}draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
// ---- v15 HARD-ONLY silly human (v23/v24: walks away for up to 8 s; eat it to get ONE random harmless effect). Never on easy/medium.
// stink: can't run sideways (jump still works); bubble: floats + drifts, pops, safe drop; pogo: auto-bounces.
// Calm halves effect time. G.silGrace: while an effect runs (+1.5 s), falling into a pit/lava just puts you back, no hurt.
const SIL={gap:[20,35],gap0:120,warn:1.2,walk:8,wspd:1.1,dur:{stink:1.8,bubble:2.6,pogo:2},kinds:['stink','bubble','pogo'],
 say:{stink:'TOOT! NO RUNNING!',bubble:'BLOOP! BUBBLE RIDE!',pogo:'BOING! POGO!'},snd:{stink:'toot',bubble:'whoosh',pogo:'boing'}};
function calmOn(){try{return LS.dinoColossus_Calm==='1'}catch(e){return false}}
// v25 (QA E5): while the app is in the background or loses focus, the silly human's 8 s timer stops (it does not run out unseen).
// v26 (QA E5): the whole game now stops while away (game clock, creatures, boulders, timers); the main loop skips update() while silHold is on.
// v27 (QA m3): blur and hidden are tracked apart, so "visible again" without a focus event keeps the blur hold. A tap on the screen means the app has focus again.
let blurHold=false,silHold=false,btnLow=false;function away(){return blurHold||document.hidden}function syncHold(){silHold=away()}
addEventListener('blur',()=>{blurHold=true;syncHold()});addEventListener('focus',()=>{blurHold=false;syncHold()});document.addEventListener('visibilitychange',syncHold);
addEventListener('pointerdown',()=>{if(blurHold&&!document.hidden){blurHold=false;syncHold()}},true);
function sillyBusy(){const b=G.boss;return G.inBonus||G.dying||!G.running||G.paused||G.banner||G.secBanner&&G.secBanner.l>1.8||(b&&!b.gone&&(b.tele||b.roar||G.bossHint&&G.bossHint.l>4))}
function sillyStart(k){const s=G.sil;k=k||pickA(SIL.kinds.filter(q=>q!==s.last));s.last=k;s.k=k;s.seen=(s.seen||0)+1;s.warn=SIL.walk;sillyPlace();s.fx=null;s.eaten=0;VIS.play('warn')}
// v24 (Skeptic: on Hard it could still appear next to the dino and get eaten with no input): it now appears SIL.gap0 px clear of the dino's
// body on the side the dino faces and walks away from it. If there is no room on screen on that side (dino at an edge), it appears on the other
// side and walks away that way. v24 (QA D2): it stops at the screen edge instead of walking off, so it stays catchable for SIL.walk = 8 s.
// If the dino jumps more than 20 px in one frame (put back after a pit), the human is placed again 120 px away, so a respawn never feeds it. It walks 1.1 px/frame and the dino runs 3.5, so the dino catches it only by chasing it.
function sillyPlace(){const s=G.sil,d=G.d,L=G.camX+8,Rr=G.camX+VW-8,g=SIL.gap0,w=22;let f=d&&d.f<0?-1:1;
 const at=sd=>sd<0?d.x-g-w:d.x+d.w+g,ok=sd=>sd<0?at(sd)>=L:at(sd)+w<=Rr;if(!ok(f)&&ok(-f))f=-f;s.side=f;s.hx=at(f);s.hx0=s.hx;s.pdx=d?d.x:null}
// v23 (Jeremy: "you have to eat the human walking, not the human racing to be eaten"): the silly human no longer races into the dino's mouth.
// It appears on the ground ahead of the dino and walks away (1.1 px/frame, the dino runs 3.5); its trick only happens if the player catches and eats it.
// If it walks off screen or SIL.walk seconds pass, it is gone with no trick. It still can never hurt the dino.
function sillyHum(){const s=G.sil;if(!s||s.hx==null)return null;const gt=groundTop(s.hx+11);return {x:s.hx,y:(gt==null?GY:gt)-46,p:0,sc:1,w:22,h:46}}
function sillyUpd(d){if(G.diff!=='hard'){G.sil=null;return}if(!G.sil)G.sil={next:R(SIL.gap[0],SIL.gap[1]),n:0};const s=G.sil;if(silHold&&s.warn>0)return;if(G.silGrace>0)G.silGrace--;
 if(s.fx){s.fx.t-=1/60;if(s.fx.k=='stink'&&(G.el*60|0)%6==0)G.smoke.push({x:d.x+d.w/2+R(-14,14),y:d.y+R(0,d.h),vx:R(-.6,.6),vy:-.5,r:9,l:.6,g:1});
  if(s.fx.t<=0){const k=s.fx.k;s.fx=null;G.silGrace=90;if(k=='bubble'){VIS.play('pop');G.inv=Math.max(G.inv||0,90);poof(d.x+d.w/2,d.y+d.h/2,6);sillySafeX(d)}s.next=R(SIL.gap[0],SIL.gap[1])}return}
 if(s.warn>0){s.warn-=1/60;if(s.pdx!=null&&Math.abs(d.x-s.pdx)>20){const k=s.hx;sillyPlace();if(Math.abs(s.hx-k)<1)s.hx=k}s.pdx=d.x;s.hx+=s.side*SIL.wspd;s.hx=Math.max(G.camX+8,Math.min(G.camX+VW-30,s.hx));const hm=sillyHum(),gone=s.hx<G.camX-40||s.hx>G.camX+VW+40;if(hm&&!G.hit&&ov(d,hm)){s.warn=0;s.hx=null;s.caught=1}else if(!hm||gone||s.warn<=0){s.warn=0;s.hx=null;s.missed=(s.missed||0)+1;s.next=R(SIL.gap[0],SIL.gap[1]);return}else return;{const k=s.k,c=calmOn()?.5:1;s.eaten=1;G.silEaten=(G.silEaten||0)+1;poof(d.x+d.w/2,d.y+d.h*.3,5);msg('GULP! Silly human!',d.x,d.y-40,'#ffeb3b');VIS.play('pop');s.fx={k,t:SIL.dur[k]*c,T:SIL.dur[k]*c,ph:0};s.n++;G.silGrace=Math.round(SIL.dur[k]*c*60)+90;VIS.play(SIL.snd[k]);if(k=='bubble'){d.vy=-2;sillySafeX(d)}if(!calmOn()){G.shake=Math.max(G.shake||0,4);VIS.buzz(25)}}return}
 if((s.next-=1/60)<=0){if(sillyBusy())s.next=1;else sillyStart()}}
// bubble drift stays over solid ground so the pop never drops you into a pit or lava
function sillySafeX(d){const cx=d.x+d.w/2;if(groundTop(cx)!=null&&groundTop(d.x+2)!=null&&groundTop(d.x+d.w-2)!=null)return;for(let o=10;o<400;o+=10)for(const sg of[-1,1]){const x=cx+sg*o;if(groundTop(x-d.w/2-2)!=null&&groundTop(x+d.w/2+2)!=null&&groundTop(x)!=null&&x-d.w/2>G.camX+4){d.x=x-d.w/2;return}}}
function sillyMove(d){const f=G.sil.fx;f.ph+=1/60;
 if(f.k=='stink'){if(!G.push)d.vx=0}
 else if(f.k=='bubble'){const top=Math.max(GY-210,40);d.vy=d.y>top?-GRAV-1.1:-GRAV;d.vx=Math.sin(f.ph*2.2)*1.6;const nx=d.x+d.vx;if(groundTop(nx+d.w/2)==null&&groundTop(d.x+d.w/2)!=null)d.vx=0}
 else if(f.k=='pogo'){if(d.on){d.vy=JV*.75;VIS.play('boing',.25)}}}
// one big screen-fixed banner below the HUD, always fully inside the view
function silBanner(t,bg,fg,a,k){const bz=Math.round(Math.max(18,Math.min(30,VW/18))*k);ctx.save();ctx.font='bold '+bz+'px "Courier New",monospace';let tw=ctx.measureText(t).width;const pad=12,bw=Math.min(VW-16,tw+pad*2),bh=bz+pad*1.4;
 const bx=G.camX+(VW-bw)/2,by=WY+(OY>0?0:96/S)+4+Math.sin(G.el*10)*2;ctx.globalAlpha=.85+.15*a;ctx.fillStyle=bg;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,bh,10):ctx.rect(bx,by,bw,bh);ctx.fill();ctx.stroke();ctx.restore();G.silBot=by+bh+4;
 pxText(t,bx+bw/2,by+pad*.7,tw>bw-pad*2?Math.floor(bz*(bw-pad*2)/tw):bz,fg,'center')}
function sillyDraw(){const s=G.sil;G.silBot=0;if(!s||!(s.warn>0||s.fx))return;const d=G.d,cx=d.x+d.w/2,cy=d.y+d.h/2;
 // friendly cartoon human at the screen edge: round face, big smile, cap
 if(!(s.warn>0))return sillyFx(s,d,cx,cy);const hm=sillyHum(),mx=hm.x,my=hm.y,bob=Math.sin(G.el*14)*2;
 ctx.save();ctx.translate(mx+11,my+23);ctx.scale(hm.sc,hm.sc);ctx.translate(-mx-11,-my-23);ctx.fillStyle='#42a5f5';ctx.fillRect(mx+4,my+20+bob,14,18);ctx.fillStyle='#5d4037';ctx.fillRect(mx+5,my+38,5,8);ctx.fillRect(mx+12,my+38,5,8);
 ctx.fillStyle='#ffcc80';ctx.beginPath();ctx.arc(mx+11,my+12+bob,9,0,6.283);ctx.fill();ctx.fillStyle='#e53935';ctx.fillRect(mx+2,my+2+bob,18,5);
 ctx.fillStyle='#000';ctx.fillRect(mx+7,my+10+bob,2,2);ctx.fillRect(mx+13,my+10+bob,2,2);ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx+11,my+14+bob,4,.2,2.9);ctx.stroke();
 ctx.fillStyle='#ffcc80';const ax=s.side<0?mx+18:mx-4;ctx.fillRect(ax,my+22+bob+Math.sin(G.el*14)*3,8,4);ctx.restore();
 if(s.warn>0){const k=s.k,ic={stink:'💨',bubble:'🫧',pogo:'🦘'}[k];const a=.5+.5*Math.sin(G.el*12);ctx.save();ctx.globalAlpha=.4+.4*a;ctx.strokeStyle='#ffeb3b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,30+a*6,0,6.283);ctx.stroke();ctx.restore();
  
  // one big banner, screen-fixed below the HUD, clamped inside the view
  silBanner(ic+' SILLY HUMAN! '+ic,'#e53935','#ffeb3b',a,1);
  // bouncing arrow over the human so it is clear where the trick comes from
  const ay=my-26+Math.sin(G.el*12)*4;ctx.save();ctx.fillStyle='#ffeb3b';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mx+11,ay+16);ctx.lineTo(mx+1,ay);ctx.lineTo(mx+21,ay);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();return}}
function sillyFx(s,d,cx,cy){
 const f=s.fx;if(!f)return;const ic2={stink:'💨',bubble:'🫧',pogo:'🦘'}[f.k];silBanner(ic2+' '+SIL.say[f.k]+' '+ic2,'#2e7d32','#fff',1,.75);if(f.k=='stink'){ctx.save();for(let i=0;i<5;i++){const a=G.el*2+i*1.25;ctx.globalAlpha=.45;ctx.fillStyle=i%2?'#9ccc65':'#7cb342';ctx.beginPath();ctx.arc(cx+Math.cos(a)*20,cy+Math.sin(a)*12,11,0,6.283);ctx.fill()}ctx.restore()}
 else if(f.k=='bubble'){ctx.save();const r=Math.max(d.w,d.h)*.8+Math.sin(G.el*6)*2;ctx.globalAlpha=.35;ctx.fillStyle='#b3e5fc';ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle='#e1f5fe';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-r*.4,cy-r*.45,4,0,6.283);ctx.fill();ctx.restore()}
 else if(f.k=='pogo'){ctx.save();ctx.strokeStyle='#ff7043';ctx.lineWidth=3;ctx.beginPath();const by=d.y+d.h;for(let i=0;i<5;i++){ctx.lineTo(cx+(i%2?-6:6),by+i*3)}ctx.stroke();ctx.restore()}}
// ======================= WAVE 2 (WO-DC-WAVE2-B) =======================
// ---- 2. Herbivore vs Carnivore diets (distinct, never punishing: every dino can still eat people, critters and little dinos) ----
// Carnivore: side-chomps little dinos, builds a PREY COMBO (critters + little dinos) for bonus points, +2 power charge per prey.
// Herbivore: loves prehistoric fern/cycad/mushroom snacks (+points, +power, every 4th snack +1 heart), and a head stomp STUNS spear people instead of popping them.
const dietOf=()=>carn()?'Carnivore':'Herbivore';
function dietPrey(){if(!carn()||!G.d)return;G.combo=(G.comboT>0?(G.combo||0):0)+1;G.comboT=180;const b=Math.min(5,G.combo)*5;G.score+=b;G.charge=Math.min(100,G.charge+2);
 msg(G.combo>=2?'PREY COMBO x'+G.combo+'! +'+b:'CHOMP! +'+b,G.d.x+17,G.d.y-24,'#c6ff00');updPw()}
function dietSnack(p){const d=G.d;G.snacks=(G.snacks||0)+1;G.score+=carn()?10:25;G.charge=Math.min(100,G.charge+(carn()?4:12));
 if(herb()&&G.snacks%4===0&&G.hearts<6){G.hearts++;msg('FERN SNACK! +1 HEART',p.x,p.y-20,'#b2ff59')}else msg(herb()?'MUNCH! FERN SNACK +25':'SNACK +10',p.x,p.y-20,herb()?'#b2ff59':'#fff');
 for(let i=0;i<6;i++)G.parts.push({x:p.x,y:p.y,vx:R(-2,2),vy:R(-4,-1),l:.5,r:3,c:pickA(['#7cb342','#aed581','#558b2f'])});beep(herb()?660:520,.08,'sine',990);hud();updPw()}
function spawnSnacks(sec){if(!sec||!G.plants)return;const gs=G.solids.filter(s=>s.k=='g'&&s.x>=sec.x0&&s.x<sec.x0+sec.L&&s.w>=T*2);if(!gs.length)return;
 const n=Math.round((herb()?RI(6,8):RI(4,5))*LVL_DEN);for(let i=0;i<n;i++){const g=pickA(gs);G.plants.push({x:R(g.x+6,g.x+g.w-14),y:g.y-14,w:12,h:14,k:pickA(sec.biome&&sec.biome.n==='Ice Age'?['fern','shroom','fern']:['fern','cycad','shroom'])})}}
function updPlants(d){if(!G.plants)return;G.plants=G.plants.filter(p=>{if(p.x<G.camX-300)return false;if(!G.hit&&ov(d,p)){dietSnack(p);return false}return true});
 if(G.comboT>0){G.comboT--;if(G.comboT<=0)G.combo=0}}
function drawPlants(){if(!G.plants)return;for(const p of G.plants){if(p.x<G.camX-40||p.x>G.camX+VW+40)continue;if(!pbPlant(p)){const c=SPR[p.k];if(c)spr(c,Math.round(p.x+6-c.width*1.1),Math.round(p.y+p.h-c.height*2.2),2.2);}
 if(herb()){ctx.fillStyle='rgba(178,255,89,'+(.35+.25*Math.sin(G.el*5+p.x))+')';ctx.fillRect(Math.round(p.x+3),Math.round(p.y-6),6,3)}}}
function stunPredators(r){r.stun=Math.max(r.stun||0,240);let n=0;for(const o of G.rangers)if(o!==r&&Math.abs(o.x-r.x)<160){o.stun=Math.max(o.stun||0,180);n++}
 G.score+=50;d_bounce();msg(n?'STOMP-STUN! +50 ('+n+' MORE!)':'STOMP-STUN! +50',r.x,r.y-30,'#b2ff59');beep(500,.1,'triangle',250);hud()}
function d_bounce(){G.d.vy=-8}

// ---- 3. 10 power-ups P01..P10 (canonical copy inlined from specs/dc-copy-canonical-v2.json; no runtime fetch) ----
const POWERUPS=[
 {id:'P01',key:'speed',slug:'speed_boost',name:'Speed Boost',banner:'SPEED BOOST IS ON!',short:'ZOOM! SPEED BOOST!',tip:'Run super fast, even with a full belly!',hint:'Eat 25 people to unlock!',e:'⚡',boss:0},
 {id:'P02',key:'big',slug:'big_belly',name:'Big Belly',banner:'BIG BELLY SNACKS!',short:'BIG BELLY TIME!',tip:'Your belly holds twice as much for this section!',hint:'Do 4 volcano eruptions to unlock!',e:'🍔',boss:0},
 {id:'P03',key:'flame',slug:'flame_breath',name:'Flame Breath',banner:'HOT FLAME BREATH!',short:'FLAME BREATH GO!',tip:'Breathe fire that melts rolling boulders!',hint:'Get 5 diamonds or beat the first boss!',e:'🔥',boss:0},
 {id:'P04',key:'P04',slug:'meteor_stomp',name:'Meteor Stomp',banner:'METEOR STOMP TIME!',short:'STOMP! BOOM!',tip:'Land from a jump to send a stomp ring that squashes bad guys!',hint:'Beat Boss 1 to unlock!',e:'☄️',boss:1,dur:10},
 {id:'P05',key:'P05',slug:'tar_bubble_shield',name:'Tar Bubble Shield',banner:'TAR BUBBLE SHIELD!',short:'BUBBLE UP!',tip:'A tar bubble blocks the next hit, then pops!',hint:'Beat Boss 2 to unlock!',e:'🫧',boss:2,dur:12},
 {id:'P06',key:'P06',slug:'amber_magnet',name:'Amber Magnet',banner:'AMBER MAGNET TIME!',short:'SNACKS, COME HERE!',tip:'Snacks nearby slide right to you!',hint:'Beat Boss 3 to unlock!',e:'🧲',boss:3,dur:8},
 {id:'P07',key:'P07',slug:'tail_whip_tornado',name:'Tail-Whip Tornado',banner:'TAIL-WHIP TORNADO!',short:'SPIN THAT TAIL!',tip:'Spin your tail to knock bad guys and boulders away!',hint:'Beat Boss 4 to unlock!',e:'🌪️',boss:4,dur:1},
 {id:'P08',key:'P08',slug:'ptero_glide',name:'Ptero Glide',banner:'PTERO GLIDE TIME!',short:'GLIDE DOWN SLOW!',tip:'Hold jump while you fall to glide down slowly!',hint:'Beat Boss 5 to unlock!',e:'🪽',boss:5,dur:10},
 {id:'P09',key:'P09',slug:'stink_fern_cloud',name:'Stink-Fern Cloud',banner:'STINK-FERN CLOUD!',short:'PEW! STINK CLOUD!',tip:'A stinky fern cloud makes bad guys stop and hold their noses!',hint:'Beat Boss 6 to unlock!',e:'🌿',boss:6,dur:6},
 {id:'P10',key:'P10',slug:'mini_herd',name:'Mini-Herd',banner:'MINI-HERD IS HERE!',short:'BABY DINOS, GO!',tip:'Three baby dinos run with you and eat snacks!',hint:'Beat Boss 7 to unlock!',e:'🦕',boss:7,dur:12}];
const PU_BY_KEY=Object.fromEntries(POWERUPS.map(p=>[p.key,p]));
const BOSS_UNLOCK={1:'P04',2:'P05',3:'P06',4:'P07',5:'P08',6:'P09',7:'P10'};
// upgraded P01..P03: each boss beaten (up to 7) lengthens them a little
const upLvl=()=>Math.min(7,Math.max(0,stats.bossesW2|0));
for(const p of POWERUPS)POWERS[p.key]={e:p.e,n:p.name,how:p.hint,id:p.id};
function unlockPU(id){const p=POWERUPS.find(q=>q.id===id);if(!p||unl[p.key])return false;unl[p.key]=1;try{LS.dinoColossus_Unlocks=JSON.stringify(unl)}catch(e){}
 if(G.d){G.banner={t:'UNLOCKED! '+p.e+' '+p.name.toUpperCase(),l:2.5};confetti(G.camX+VW/2,GY-200,50)}G.pwSel=p.key;beep(523,.15);pT(()=>beep(659,.15),150);pT(()=>beep(1046,.35),300);updPw();showPowers();return true}
function onBossBeatenW2(n){stats.bossesW2=Math.max(stats.bossesW2|0,n);if(G.diff==='hard')stats.hardBosses=(stats.hardBosses|0)+1;try{LS.dinoColossus_Stats=JSON.stringify(stats)}catch(e){}
 if(BOSS_UNLOCK[n])unlockPU(BOSS_UNLOCK[n]);skinCheck()}
function activateNewPU(k){const p=PU_BY_KEY[k],d=G.d;G.charge=0;G.fx=G.fx||{};
 if(k==='P04'){G.fx.meteor=p.dur*60;G.pwOn=p.dur}
 else if(k==='P05'){G.fx.shield=1;G.fx.shieldT=p.dur*60;G.pwOn=.01}
 else if(k==='P06'){G.fx.amber=p.dur*60;G.pwOn=p.dur}
 else if(k==='P07'){G.fx.whip=30;G.pwOn=.5;tailWhip()}
 else if(k==='P08'){G.fx.glide=p.dur*60;G.pwOn=p.dur}
 else if(k==='P09'){G.fx.stink=p.dur*60;G.pwOn=p.dur}
 else if(k==='P10'){G.fx.herd=p.dur*60;G.pwOn=p.dur;G.herd=[0,1,2].map(i=>({x:d.x-30-i*22,y:d.y,w:20,h:20,vx:0,vy:0,f:d.f,cd:0}))}
 G.pwKind=k;msg(p.banner,d.x,d.y-50,'#00e5ff');beep(700,.1,'sine',1400);updPw();hud()}
function squashFoe(list,i,pts){const o=list[i];poof(o.x+(o.w||20)/2,o.y+(o.h||20)/2,6);G.score+=pts;list.splice(i,1)}
function stompRing(x,y,rad){G.shake=Math.max(G.shake||0,10);G.waves.push({x:x,vx:-6,h:16});G.waves.push({x:x,vx:6,h:16});
 for(const key of ['littles','critters'])for(let i=G[key].length-1;i>=0;i--){const o=G[key][i];if(Math.abs(o.x-x)<rad&&Math.abs(o.y-y)<90)squashFoe(G[key],i,20)}
 for(const r of G.rangers)if(Math.abs(r.x-x)<rad)r.stun=Math.max(r.stun||0,200);
 G.boulders=G.boulders.filter(b=>!(Math.abs(b.x-x)<rad&&(holePuff(b.x,b.y),true)));
 if(G.boss&&!G.boss.gone&&Math.abs(G.boss.x+G.boss.w/2-x)<rad+G.boss.w/2)hitBoss(G.boss,'METEOR STOMP!');
 for(let i=0;i<18;i++)G.parts.push({x:x+R(-rad,rad),y:y,vx:R(-3,3),vy:R(-5,-1),l:.6,r:4,c:pickA(['#ff6d00','#ffea00','#8d6e63'])});beep(80,.25,'sawtooth',40);hud()}
function tailWhip(){const d=G.d,cx=d.x+d.w/2;G.fx.whipX=cx;
 for(const key of ['littles','rangers'])for(let i=G[key].length-1;i>=0;i--){const o=G[key][i];if(Math.abs(o.x-cx)<150&&Math.abs(o.y-d.y)<120){if(key==='littles')squashFoe(G.littles,i,20);else{o.stun=Math.max(o.stun||0,200);o.vx=Math.sign(o.x-cx||1)*6}}}
 G.boulders=G.boulders.filter(b=>{if(Math.abs(b.x-cx)<150){holePuff(b.x,b.y);return false}return true});
 if(G.rival&&Math.abs(G.rival.x-cx)<150)G.rival.dizzy=2;
 if(G.boss&&!G.boss.gone&&Math.abs(G.boss.x+G.boss.w/2-cx)<170+G.boss.w/2)hitBoss(G.boss,'TAIL WHIP!');
 beep(300,.2,'sawtooth',900);hud()}
function updPowersW2(d,J){const f=G.fx;if(!f)return;const wasAir=G.w2Air;
 for(const k of ['meteor','amber','glide','stink','shieldT','whip'])if(f[k]>0)f[k]--;
 if(f.shieldT<=0&&f.shield)f.shield=0;
 // P04 Meteor Stomp: landing after a fall sends the ring
 if(f.meteor>0&&wasAir&&d.on&&G.w2Fall>3)stompRing(d.x+d.w/2,d.y+d.h,130);
 G.w2Air=!d.on;G.w2Fall=d.vy;
 // P06 Amber Magnet: snacks slide to you
 if(f.amber>0){const cx=d.x+d.w/2,cy=d.y+d.h/2;for(const arr of [G.people,G.critters,G.plants||[],G.pel,G.gemsW])for(const o of arr){const ox=o.x+(o.w||10)/2,oy=o.y+(o.h||10)/2,q=Math.hypot(ox-cx,oy-cy);if(q<260&&q>4){o.x+=(cx-ox)/q*3.2;o.y+=(cy-oy)/q*2.2}}}
 // P08 Ptero Glide
 if(f.glide>0&&!d.on&&d.vy>1.6&&J){d.vy=1.6}
 // P09 Stink-Fern Cloud
 if(f.stink>0){const cx=d.x+d.w/2;for(const r of G.rangers)if(Math.abs(r.x-cx)<190)r.stun=Math.max(r.stun||0,4);for(const l of G.littles)if(Math.abs(l.x-cx)<190)l.vx=0;
  if((G.el*60|0)%4===0)G.smoke.push({x:cx+R(-60,60),y:d.y+R(-10,d.h),vx:R(-.4,.4),vy:-.4,r:12,l:.7});if(G.boss&&!G.boss.gone&&!G.boss.stunk&&Math.abs(G.boss.x-cx)<220){G.boss.stunk=1;hitBoss(G.boss,'PEW! STINK CLOUD!')}}
 else if(G.boss)G.boss.stunk=0;
 // P10 Mini-Herd
 if(f.herd>0&&G.herd){G.herd.forEach((u,i)=>{const tx=d.x-d.f*(34+i*22);u.vx=Math.max(-5,Math.min(5,(tx-u.x)*.1));u.f=d.f;if(u.on&&Math.abs(tx-u.x)>50)u.vy=Math.min(u.vy,-6);moveBody(u);if(u.y>GY+200){u.x=d.x;u.y=d.y-20;u.vy=0}
   if(u.cd>0)u.cd--;else for(const arr of [G.people,G.critters])for(let k=arr.length-1;k>=0;k--){const o=arr[k];if(!o.bowl&&ov(u,o)){arr.splice(k,1);u.cd=25;if(G.belly<cap())eat();else{G.score+=20}msg('BABY DINO NOM!',u.x+10,u.y-10,'#b2ff59');break}}})}
 else if(G.herd)G.herd=null;
 if(f.shield&&(G.el*8|0)%2===0){}
}
function drawPowersW2(){const f=G.fx,d=G.d;if(!f||!d)return;const cx=d.x+d.w/2,cy=d.y+d.h/2;
 if(f.shield){ctx.save();ctx.globalAlpha=.45;ctx.fillStyle='#5d4037';ctx.beginPath();ctx.arc(cx,cy,Math.max(d.w,d.h)*.8,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle='#a1887f';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 if(f.whip>0){ctx.save();ctx.globalAlpha=f.whip/30;ctx.strokeStyle='#e0f7fa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,150*(1-f.whip/30)+20,0,7);ctx.stroke();ctx.restore()}
 if(f.glide>0&&!d.on){ctx.fillStyle='#8d6e63';ctx.fillRect(d.x-10,d.y+4,d.w+20,4)}
 if(G.herd)for(const u of G.herd){if(!pbStarterAt(pick,u.x+(u.w||20)/2,u.y+(u.h||22),26,u.f<0,null,u))SPR.dc9.at(u,()=>spr(SPR.dino[pick][u.vx&&u.on?(G.el*8|0)%2:0],Math.round(u.x-3),Math.round(u.y-4),1.5,u.f<0))}}

// ---- 4. Hidden Silly Cave-Person (all difficulties) + 12 prehistoric weird events ----
const SILLY_HUMAN={display_name:'Silly Cave-Person',discovery_banner_on_eat:'FOUND THE SILLY ONE!',reveal_floating_callouts_on_eat:['GULP! GOTCHA!','HUH?! SILLY ONE!','SURPRISE! HEE HEE!','UH-OH! SILLY GULP!','OOPS! SILLY ONE!'],
 pre_eat_banner:false,pre_eat_arrow:false,thought_bubble_before_eat:false,difficulties:['easy','medium','hard'],p_bp:{easy:1200,medium:1600,hard:2200},pity_sections:8,cooldown_sections:3};
const WEIRD_EVENTS=[
 {id:'WE-01',slug:'tooty_tummy',name:'TOOT! SLOW STOMP!',banner:'TOOT! SLOW STOMP!',callout:'PFFFT! STINKY!',desc:'The dino lets out a big swampy toot, and it runs at half speed while green stink puffs swirl around it.',dur:1.8,bp:1100,k:'slow'},
 {id:'WE-02',slug:'bubble_ride',name:'BLOOP! SAP BUBBLE!',banner:'BLOOP! SAP BUBBLE!',callout:'WHEEE! FLOATY!',desc:'The dino floats up inside a giant sticky tree-sap bubble, drifts gently side to side, then the bubble pops and sets it down safely.',dur:2.6,bp:1000,k:'bubble'},
 {id:'WE-03',slug:'bouncy_shroom',name:'BOING! BIG SHROOM!',banner:'BOING! BIG SHROOM!',callout:'BOING! BOING!',desc:'A giant springy mushroom grows under the dino, and it bounces up, boing after boing, each time it lands.',dur:2.0,bp:1000,k:'bounce'},
 {id:'WE-04',slug:'volcano_popcorn',name:'POP! HOT LAVA ROCK!',banner:'POP! HOT LAVA ROCK!',callout:'POP! POP! POP!',desc:'The volcano pops out round warm rocks that bounce along the ground.',dur:6.0,bp:800,k:'popcorn'},
 {id:'WE-05',slug:'bronto_sneeze',name:'SNEEZE! BIG BRONTO!',banner:'SNEEZE! BIG BRONTO!',callout:'ACHOO! WHOOSH!',desc:'A big brontosaurus in the back sneezes, and the wind gently pushes the dino backward.',dur:2.5,bp:800,k:'sneeze'},
 {id:'WE-06',slug:'ammonite_rain',name:'BONK! AMMONITE RAIN!',banner:'BONK! AMMONITE RAIN!',callout:'CLACK! BOING!',desc:'Spiral shell fossils rain down and bounce, and jumping on one gives the dino a big high bounce.',dur:6.0,bp:800,k:'ammonite'},
 {id:'WE-07',slug:'mud_slide',name:'SPLAT! MUD SLIDE!',banner:'SPLAT! MUD SLIDE!',callout:'ZOOM! SPLAT!',desc:'The ground turns all muddy, and the dino slides a little bit each time it tries to stop.',dur:4.0,bp:800,k:'mud'},
 {id:'WE-08',slug:'ptero_parade',name:'FLAP! UPSIDE PTEROS!',banner:'FLAP! UPSIDE PTEROS!',callout:'FLAP! FERN DROP!',desc:'Upside-down pterodactyls fly across carrying ferns and drop soft fern bundles.',dur:6.0,bp:800,k:'ptero'},
 {id:'WE-09',slug:'dung_beetle',name:'ROLL! DUNG BEETLE!',banner:'ROLL! DUNG BEETLE!',callout:'ROLL! ROLL!',desc:'A giant dung beetle slowly rolls a big ball across the ground.',dur:6.0,bp:700,k:'beetle'},
 {id:'WE-10',slug:'tiny_stampede',name:'ZOOM! TINY STAMPEDE!',banner:'ZOOM! TINY STAMPEDE!',callout:'PITTER! PATTER!',desc:'A herd of tiny dinos runs right past.',dur:4.0,bp:800,k:'stampede'},
 {id:'WE-11',slug:'geyser_jump',name:'WHOOSH! GEYSER JUMP!',banner:'WHOOSH! GEYSER JUMP!',callout:'WHEEE! UP!',desc:'Geysers pop up from the ground and launch the dino up high.',dur:5.0,bp:700,k:'geyser'},
 {id:'WE-12',slug:'leaf_slip',name:'WHOOPS! LEAF SLIP!',banner:'WHOOPS! LEAF SLIP!',callout:'SLIP! SPIN!',desc:'Big fern leaves drop on the ground, and stepping on one makes the dino slip and spin once, giggling.',dur:3.0,bp:700,k:'leaf'}];
const WE_BY_ID=Object.fromEntries(WEIRD_EVENTS.map(e=>[e.id,e]));
function wePick(){const W2=G.w2;if(!W2.bag||!W2.bag.length){const bag=WEIRD_EVENTS.map(e=>e.id);for(let i=bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(W2.lastWE&&bag[0]===W2.lastWE){[bag[0],bag[1]]=[bag[1],bag[0]]}W2.bag=bag}
 const id=W2.bag.shift();W2.lastWE=id;return WE_BY_ID[id]}
function w2state(){if(!G.w2)G.w2={since:99,cool:0,seen:{},bag:null,lastWE:null,ev:null,props:[],hist:[]};return G.w2}
// placement: one of the crowd humans in a section IS the Silly Cave-Person (never section 1, boss arenas or bonus cave)
function placeSillyW2(sec){if(!sec||!G.people)return;const W2=w2state();if(W2.seen[sec.n]!==undefined)return;W2.seen[sec.n]=0;
 const dd=G.diff in SILLY_HUMAN.p_bp?G.diff:'medium';let put=0;
 if(sec.n>1&&W2.cool<=0){const force=W2.since>=SILLY_HUMAN.pity_sections;if(force||Math.random()*10000<SILLY_HUMAN.p_bp[dd])put=1}
 if(W2.cool>0)W2.cool--;
 if(put){const c=G.people.filter(p=>p.x>=sec.x0&&p.x<sec.x0+sec.L&&!p.silly);if(c.length){const p=pickA(c);p.silly=1;p.hop=R(0,6);W2.seen[sec.n]=1;W2.since=0;W2.cool=SILLY_HUMAN.cooldown_sections;return}}
 W2.since++}
function eatSilly(p){const W2=w2state(),d=G.d,ev=wePick(),c=calmOn()?.5:1;G.silEaten=(G.silEaten||0)+1;G.sillyTotal=(G.sillyTotal||0)+1;
 stats.sillyAll=(stats.sillyAll||0)+1;try{LS.dinoColossus_Stats=JSON.stringify(stats)}catch(e){}
 W2.ev={id:ev.id,k:ev.k,t:ev.dur*c,T:ev.dur*c,ph:0,n:0};W2.props=[];G.silGrace=Math.round(ev.dur*c*60)+90;
 poof(d.x+d.w/2,d.y+d.h*.3,6);G.banner={t:SILLY_HUMAN.discovery_banner_on_eat,l:1.4};msg(pickA(SILLY_HUMAN.reveal_floating_callouts_on_eat),d.x,d.y-40,'#ffeb3b');
 pT(()=>{if(G.w2&&G.w2.ev)msg(ev.callout,G.d.x,G.d.y-56,'#fff59d')},500);beep(520,.1,'sine',880);
 if(ev.k==='bubble'){d.vy=-2;sillySafeX(d)}if(ev.k==='geyser'){d.vy=-13}
 if(!calmOn())VIS.buzz(20);skinCheck()}
function groundAheadSafe(x){return groundTop(x)!=null}
function updWeirdW2(d){const W2=G.w2;if(!W2)return;const e=W2.ev;if(!e)return;e.t-=1/60;e.ph+=1/60;const cx=d.x+d.w/2;
 const prop=(o)=>W2.props.push(o);
 if(e.k==='slow'){if(!G.push)d.vx*=.5;if((G.el*60|0)%6===0)G.smoke.push({x:cx+R(-14,14),y:d.y+R(0,d.h),vx:R(-.6,.6),vy:-.5,r:9,l:.6})}
 else if(e.k==='bubble'){const top=Math.max(GY-210,40);d.vy=d.y>top?-GRAV-1.1:-GRAV;d.vx=Math.sin(e.ph*2.2)*1.6;const nx=d.x+d.vx;if(groundTop(nx+d.w/2)==null&&groundTop(d.x+d.w/2)!=null)d.vx=0}
 else if(e.k==='bounce'){if(d.on&&e.t>.25){d.vy=JV*.8;VIS.play('boing',.25)}}
 else if(e.k==='sneeze'){if(!G.push)d.vx-=d.f*.9}
 else if(e.k==='mud'){if(d.on&&Math.abs(d.vx)>0&&!keys.arrowleft&&!keys.arrowright&&!keys.a&&!keys.d&&!btn.l&&!btn.r&&!gp.l&&!gp.r){d.x+=Math.sign(d.vx)*1.2}}
 else if(e.k==='popcorn'||e.k==='ammonite'){if((e.n-=1)<=0){e.n=e.k==='popcorn'?40:32;const x=R(G.camX+40,G.camX+VW-40);prop({k:e.k,x,y:WY-20,vx:R(-1.2,1.2),vy:0,r:e.k==='popcorn'?8:10,b:0})}}
 else if(e.k==='ptero'){if((e.n-=1)<=0){e.n=70;prop({k:'fern',x:R(G.camX+60,G.camX+VW-60),y:WY-10,vy:1.4,r:9})}}
 else if(e.k==='beetle'){if(!W2.props.some(o=>o.k==='beetle'))prop({k:'beetle',x:G.camX-30,y:GY-22,vx:1.6,r:20})}
 else if(e.k==='stampede'){if(!W2.props.some(o=>o.k==='tiny'))for(let i=0;i<7;i++)prop({k:'tiny',x:G.camX-30-i*26,y:GY-16,vx:4.2,r:8,c:i})}
 else if(e.k==='geyser'){if((e.n-=1)<=0){e.n=80;const x=cx+R(-60,60);if(groundAheadSafe(x))prop({k:'geyser',x,y:GY,t:70})}}
 else if(e.k==='leaf'){if(!W2.props.some(o=>o.k==='leaf'))for(let i=0;i<4;i++){const x=cx+R(-200,200);if(groundAheadSafe(x))prop({k:'leaf',x,y:(groundTop(x)||GY)-4,r:12,used:0})}}
 // props
 for(const o of W2.props){
  if(o.k==='popcorn'||o.k==='ammonite'){o.vy+=.3;o.x+=o.vx;o.y+=o.vy;const t=groundTop(o.x);if(t!=null&&o.y+o.r>=t){o.y=t-o.r;o.vy=-Math.abs(o.vy)*.62;if(Math.abs(o.vy)<1.5)o.vy=o.k==='ammonite'?-5:-3}
   if(o.k==='ammonite'&&ov(d,{x:o.x-o.r,y:o.y-o.r,w:o.r*2,h:o.r*2})&&d.vy>0&&d.y+d.h-o.y<o.r+6){d.vy=-13;msg('CLACK! BOING!',o.x,o.y-16,'#fff59d')}}
  else if(o.k==='fern'){o.y+=o.vy;const t=groundTop(o.x);if(t!=null&&o.y>=t-o.r){o.y=t-o.r;o.land=1}if(ov(d,{x:o.x-o.r,y:o.y-o.r,w:o.r*2,h:o.r*2})){o.got=1;G.score+=5;msg('FERN DROP! +5',o.x,o.y-14,'#b2ff59');hud()}}
  else if(o.k==='beetle'||o.k==='tiny'){o.x+=o.vx;const t=groundTop(o.x);if(t!=null)o.y=t-(o.k==='beetle'?22:16)}
  else if(o.k==='geyser'){o.t--;if(o.t<40&&d.on&&Math.abs(cx-o.x)<22){d.vy=-14;msg('WHEEE! UP!',o.x,o.y-60,'#80d8ff')}}
  else if(o.k==='leaf'){if(!o.used&&d.on&&Math.abs(cx-o.x)<18){o.used=1;e.spin=.8;beep(400,.15,'sine',200)}}}
 if(e.spin>0){e.spin-=1/60;G.rollA=(G.rollA||0)+.13}
 W2.props=W2.props.filter(o=>!o.got&&o.x>G.camX-120&&o.x<G.camX+VW+160&&o.y<GY+200&&!(o.k==='geyser'&&o.t<=0));
 if(e.t<=0){const k=e.k;W2.ev=null;W2.props=[];G.silGrace=90;if(k==='bubble'){VIS.play('pop');G.inv=Math.max(G.inv||0,90);poof(cx,d.y+d.h/2,6);sillySafeX(d)}}}
function drawWeirdW2(){const W2=G.w2;if(!W2||!W2.ev)return;const e=W2.ev,d=G.d,cx=d.x+d.w/2,cy=d.y+d.h/2;
 silBanner(WE_BY_ID[e.id].banner,'#2e7d32','#fff',1,.75);
 for(const o of W2.props){if(o.k==='popcorn'){ctx.fillStyle='#000';ctx.beginPath();ctx.arc(o.x,o.y,o.r+1,0,7);ctx.fill();ctx.fillStyle='#ff8a65';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,7);ctx.fill()}
  else if(o.k==='ammonite'){ctx.strokeStyle='#d7ccc8';ctx.lineWidth=3;ctx.beginPath();for(let a=0;a<12;a+=.4){const r=o.r*a/12;ctx.lineTo(o.x+Math.cos(a*1.6+G.el*3)*r,o.y+Math.sin(a*1.6+G.el*3)*r)}ctx.stroke()}
  else if(o.k==='fern'){if(!(SPR.pbDraw&&SPR.pbDraw('bush_fern',o.x,o.y,26,false))){const c=SPR.fern;if(c)spr(c,Math.round(o.x-c.width),Math.round(o.y-c.height),2)}pxText('⌃',o.x,o.y-40,12,'#8d6e63','center')}
  else if(o.k==='beetle'){ctx.save();ctx.strokeStyle='#21150e';ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';
   for(let j=0;j<6;j++){const ph=G.el*16+(j%2)*Math.PI+Math.floor(j/2)*1.7,side=j%2?1:-1,bx=o.x-19+Math.floor(j/2)*5;
    const lift=Math.max(0,Math.cos(ph))*3,fx=bx+side*3+Math.sin(ph)*4;
    ctx.beginPath();ctx.moveTo(bx,o.y+16);ctx.lineTo(bx+side*5,o.y+18-lift);ctx.lineTo(fx+side*3,o.y+22-lift);ctx.stroke()}
   ctx.restore();ctx.fillStyle='#3e2723';ctx.beginPath();ctx.arc(o.x-14,o.y+12,9,0,7);ctx.fill();ctx.fillStyle='#6d4c41';ctx.beginPath();ctx.arc(o.x+6,o.y+8,15,0,7);ctx.fill()}
  else if(o.k==='tiny'){if(!dc9Painted('little_dino_'+(((o.c||0)%2)+1),o.x+10,o.y+20,17,o.vx<0,o))SPR.dc9.at(o,()=>spr(SPR.little[o.c%4][(G.el*10|0)%2],Math.round(o.x),Math.round(o.y-2),1.6,false))}
  else if(o.k==='geyser'){if(o.t<40){ctx.fillStyle='rgba(179,229,252,.8)';ctx.fillRect(o.x-10,o.y-70,20,70)}}
  else if(o.k==='leaf'){ctx.fillStyle=o.used?'#558b2f':'#7cb342';ctx.fillRect(o.x-o.r,o.y,o.r*2,4)}}
 if(e.k==='bubble'){ctx.save();const r=Math.max(d.w,d.h)*.8+Math.sin(G.el*6)*2;ctx.globalAlpha=.35;ctx.fillStyle='#ffe0b2';ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle='#fff3e0';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 if(e.k==='bounce'){ctx.fillStyle='#c62828';ctx.beginPath();ctx.ellipse(cx,d.y+d.h+2,22,7,0,Math.PI,0);ctx.fill();ctx.fillStyle='#fff3e0';ctx.fillRect(cx-5,d.y+d.h+2,10,6)}
 if(e.k==='sneeze'){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#fff';for(let i=0;i<4;i++)ctx.fillRect(cx+d.f*(30+i*18),cy-10+i*5,12,3);ctx.restore()}}
// subtle prehistoric look: drawn exactly like the crowd (SPR.person), no ring, banner, arrow or thought bubble before eating
function drawSillyMarks(){}

// ---- 5. Physical Dino Eggs (80x3 + 20x5 = 340 unique non-farmable eggs) + Pure Egg-Only 26 skins ----
const DC_EGGS={
 MAX:340,
 load(){let o;try{o=JSON.parse(LS.dinoColossus_Eggs||'{}')}catch(e){o={}}return o&&typeof o==='object'&&!Array.isArray(o)?o:{}},
 save(o){try{LS.dinoColossus_Eggs=JSON.stringify(o)}catch(e){}},
 bits(m){m=m|0;let c=0;while(m){c+=m&1;m>>>=1}return c},
 has(key,slot){const o=this.load();return !!((o[String(key)]|0)&(1<<(slot|0)))},
 collect(key,slot){const o=this.load(),k=String(key),bit=1<<(slot|0),cur=o[k]|0;if(cur&bit)return false;o[k]=cur|bit;this.save(o);return true},
 levelMask(lvl){const o=this.load();return (o[String(Math.max(1,lvl|0))]|0)&7},
 levelCount(lvl){return this.bits(this.levelMask(lvl))},
 levelPips(lvl){const c=this.levelCount(lvl);return '🥚'.repeat(c)+'○'.repeat(Math.max(0,3-c))},
 bossMask(bN){const o=this.load();return (o['b'+Math.max(1,bN|0)]|0)&31},
 bossCount(bN){return this.bits(this.bossMask(bN))},
 total(){const o=this.load();let t=0;for(const k in o){if(/^b(?:[1-9]|1[0-9]|20)$/.test(k))t+=this.bits((o[k]|0)&31);else if(/^(?:[1-9]|[1-7][0-9]|80)$/.test(k))t+=this.bits((o[k]|0)&7)}return Math.min(this.MAX,t)}
};
window.DC_EGGS=DC_EGGS;
const SKIN_FLOOR={Starter:0,Early:0,Mid:0,Veteran:0,Mastery:0,Secret:0};
const SKINS=[
 {n:1,id:'rexy',name:'Rexy',tier:'Starter',eggs:0},{n:2,id:'blue',name:'Blue',tier:'Starter',eggs:0},{n:3,id:'rosie',name:'Rosie',tier:'Starter',eggs:0},
 {n:4,id:'bronto',name:'Bronto',tier:'Starter',eggs:0},{n:5,id:'sunny',name:'Sunny',tier:'Starter',eggs:0},{n:6,id:'purps',name:'Purps',tier:'Starter',eggs:0},
 {n:7,id:'skin.moss',name:'Jungle Moss Camo',tier:'Early',col:'#2e7d32',eggs:6},
 {n:8,id:'skin.mudsplash',name:'Swamp Mud Splash',tier:'Early',col:'#6b7d3a',eggs:12},
 {n:9,id:'skin.sandstone',name:'Sandstone Stripes',tier:'Early',col:'#d2a35a',eggs:20},
 {n:10,id:'skin.snowy',name:'Snowy Puff',tier:'Early',col:'#e3f2fd',eggs:30},
 {n:11,id:'skin.beach',name:'Sunny Beach Shell',tier:'Early',col:'#f6dc8a',eggs:42},
 {n:12,id:'skin.magma',name:'Volcanic Magma Rex',tier:'Mid',col:'#ff6d00',eggs:56},
 {n:13,id:'skin.glacial',name:'Glacial Crystal Spikes',tier:'Mid',col:'#81d4fa',eggs:72},
 {n:14,id:'skin.amber',name:'Amber Fossil Glow',tier:'Mid',col:'#ffb300',eggs:88},
 {n:15,id:'skin.canopy',name:'Canopy Bloom',tier:'Mid',col:'#66bb6a',eggs:104},
 {n:16,id:'skin.tidepool',name:'Tidepool Sparkle',tier:'Mid',col:'#26a69a',eggs:120},
 {n:17,id:'skin.raptor',name:'Rainbow Feathered Raptor',tier:'Veteran',col:'#e040fb',eggs:138},
 {n:18,id:'skin.boneplate',name:'Apex Bone-Plate',tier:'Veteran',col:'#fff8e1',eggs:156},
 {n:19,id:'skin.silly',name:'Silly Spots',tier:'Veteran',col:'#ab47bc',eggs:174},
 {n:20,id:'skin.night',name:'Starry Night Hide',tier:'Veteran',col:'#1a237e',eggs:192},
 {n:21,id:'skin.meteor',name:'Meteor-Scarred Titan',tier:'Mastery',col:'#78909c',eggs:210},
 {n:22,id:'skin.lavaking',name:'Lava Flow King',tier:'Mastery',col:'#bf360c',eggs:228},
 {n:23,id:'skin.hardhide',name:'Hard-Mode Iron Hide',tier:'Mastery',col:'#9e9e9e',eggs:246},
 {n:24,id:'skin.champion',name:'Champion Gold Rex',tier:'Mastery',col:'#ffd600',eggs:264},
 {n:25,id:'skin.fossilking',name:'Ancient Fossil King',tier:'Secret',col:'#8d8d8d',eggs:282},
 {n:26,id:'skin.comet',name:'Comet Tail Legend',tier:'Secret',col:'#311b92',eggs:300}];
for(const s of SKINS){s.floor=0;s.cosmetic=true;s.speedMul=1;s.hpBonus=0;s.req=()=>DC_EGGS.total()>=(s.eggs||0)}
const SK={load(){let o;try{o=JSON.parse(LS.dinoColossus_SkinStats||'{}')}catch(e){o={}}if(!o||typeof o!=='object')o={};o.biome=o.biome||{};o.cleanBiome=o.cleanBiome||{};return o},save(o){try{LS.dinoColossus_SkinStats=JSON.stringify(o)}catch(e){}},
 owned(){let a;try{a=JSON.parse(LS.dinoColossus_SkinsOwned||'[]')}catch(e){a=[]}return Array.isArray(a)?a:[]}};
function skinUnlocked(s){if(!s)return false;if(s.tier==='Starter')return true;return DC_EGGS.total()>=(s.eggs||999)}
function skinCheck(){const st=SK.load(),own=SK.owned();let ch=false;for(const s of SKINS)if(s.tier!=='Starter'&&!own.includes(s.id)&&skinUnlocked(s,st)){own.push(s.id);ch=true;if(G.d&&G.running){msg('NEW SKIN! '+s.name.toUpperCase(),G.d.x,G.d.y-70,'#ffd54f')}}
 if(ch)try{LS.dinoColossus_SkinsOwned=JSON.stringify(own)}catch(e){}return own}
function skinSavedId(){let id=LS.dinoColossus_SkinWorn;if(!id)return null;id=String(id);
 if(id[0]==='"'){try{const v=JSON.parse(id);if(typeof v==='string')id=v}catch(e){}}
 if(!id.startsWith('skin.')&&SKINS.some(q=>q.id==='skin.'+id))id='skin.'+id;
 return id}
function skinWorn(){const id=skinSavedId();const s=SKINS.find(q=>q.id===id);if(!s||s.tier==='Starter')return null;return (skinUnlocked(s)||SK.owned().includes(s.id))?s:null} // QA: an earned (recorded-owned) skin stays wearable
const skinTintCache={};
function tintSkin(c,s){const key=s.id+'|'+c.width+'x'+c.height+'|'+(c.__k||'');if(skinTintCache[key])return skinTintCache[key];const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.drawImage(c,0,0);
 x.globalCompositeOperation='source-atop';x.globalAlpha=.62;x.fillStyle=s.col;x.fillRect(0,0,o.width,o.height);x.globalAlpha=1;x.globalCompositeOperation='source-over';return skinTintCache[key]=o}
if(typeof VIS!=='undefined'&&VIS.dinoSpr){const _ds=VIS.dinoSpr.bind(VIS);VIS.dinoSpr=function(i,fr){const c=_ds(i,fr);const s=skinWorn();return s?tintSkin(c,s):c}}
// run tracking
function skinRunStart(){G.sk={clean:true,streak:0,night:0,hardStreak:0,rivalWins:0,zone:[],bonusEat:0,bonusPel:0}}
function skinSectionCleared(sec){if(!sec||!G.sk)return;const st=SK.load(),k=G.sk,bn=sec.biome.n;st.biome[bn]=(st.biome[bn]||0)+1;if(k.clean){st.cleanBiome[bn]=(st.cleanBiome[bn]||0)+1;k.streak++;if(G.diff==='hard'){k.hardStreak++;st.bestHardClean=Math.max(st.bestHardClean||0,k.hardStreak)}}else{k.streak=0;k.hardStreak=0}
 st.bestClean=Math.max(st.bestClean||0,k.streak);const night=darkness((G.dayT%CYCLE)/CYCLE)>.2;k.night=(k.clean&&night)?k.night+1:0;st.bestNight=Math.max(st.bestNight||0,k.night);
 k.zone.push(bn);if(k.zone.length>5)k.zone.shift();k.clean=true;SK.save(st)}
function skinBossBeaten(){if(!G.sk)return;const z=G.sk.zone,v=z.filter(b=>b==='Volcanic').length;if(v>=2){const st=SK.load();st.magmaZone=(st.magmaZone||0)+1;SK.save(st)}}

// ---- 6. Manual pause + Gamepad API + desktop/touch class ----
const gp={l:0,r:0,j:0,atk:0,pw:0,start:0,prev:{},connected:false};
let manualPaused=false;
function ensurePauseDom(){let ov=$('pauseOverlay');if(!ov){ov=document.createElement('div');ov.id='pauseOverlay';ov.className='hide';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Paused');
  ov.style.cssText='position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(0,0,0,.62);color:#fff;z-index:60;font:bold 28px "Courier New",monospace';
  ov.innerHTML='<div>PAUSED</div><button type="button" id="pauseresume" style="font:bold 18px \'Courier New\',monospace;padding:10px 22px;border-radius:10px;border:0;background:#2e7d32;color:#fff">RESUME</button>';document.body.appendChild(ov);
  ov.querySelector('#pauseresume').addEventListener('click',()=>setPaused(false))}
 let pb=$('pauseb');if(!pb){pb=document.createElement('button');pb.id='pauseb';pb.type='button';pb.textContent='II';pb.setAttribute('aria-label','Pause');pb.style.cssText='position:fixed;top:4px;right:96px;z-index:40;min-width:44px;min-height:44px;border:0;border-radius:8px;background:#0006;color:#fff;font:bold 16px "Courier New",monospace';document.body.appendChild(pb)}
 if(!pb.__w2){pb.__w2=1;pb.addEventListener('click',e=>{e.preventDefault();togglePause()})}
 return ov}
function pauseBlocked(){return !G.running&&!manualPaused||G.dying||G.cont||['quitq','contq'].some(i=>$(i)&&!$(i).classList.contains('hide'))}
function setPaused(on){const ov=ensurePauseDom();if(on){if(manualPaused||!G.running||pauseBlocked())return;manualPaused=true;G.running=false;G.manualPause=1;clearKeysW2()}
 else{if(!manualPaused)return;manualPaused=false;G.manualPause=0;if(!G.dying)G.running=true;clearKeysW2()}
 ov.classList.toggle('hide',!manualPaused);ov.style.display=manualPaused?'flex':'none'}
function togglePause(){const DP=window.DC_PAUSE;if(DP&&typeof DP.pause==='function'){if(DP.open)DP.resume();else DP.pause();return}setPaused(!manualPaused)}
function clearKeysW2(){for(const k in keys)keys[k]=0;for(const k in btn)btn[k]=0;clearBtnW2();gp.l=gp.r=gp.j=0}
addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();if((k==='escape'||k==='p')&&!e.repeat){if(manualPaused||G.running){e.preventDefault();togglePause()}}});
addEventListener('blur',clearKeysW2);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeysW2()});
function pollGamepad(){let pads=null;try{pads=navigator.getGamepads?navigator.getGamepads():null}catch(e){pads=null}if(!pads){gp.l=gp.r=gp.j=0;return}
 let p=null;for(const q of pads)if(q&&q.connected!==false){p=q;break}if(!p){gp.l=gp.r=gp.j=0;gp.connected=false;return}gp.connected=true;
 const b=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5)),ax=p.axes[0]||0,DZ=.25;
 gp.l=(ax<-DZ||b(14))?1:0;gp.r=(ax>DZ||b(15))?1:0;gp.j=b(0)?1:0;
 const edge=(name,down)=>{const was=gp.prev[name];gp.prev[name]=down;return down&&!was};
 if(edge('atk',b(1)||b(2)))useAtk();
 if(edge('pw',b(3)||b(5)))usePower();
 if(edge('start',b(9)))togglePause();
 if((manualPaused||(window.DC_PAUSE&&window.DC_PAUSE.open))&&edge('resume',b(0))){if(window.DC_PAUSE&&window.DC_PAUSE.open)window.DC_PAUSE.resume();else setPaused(false)}}
addEventListener('gamepaddisconnected',()=>{gp.l=gp.r=gp.j=0});
let dcLastInput=null;
function syncDesktopClass(){let fine=false;try{fine=matchMedia('(pointer: fine)').matches||(matchMedia('(hover: hover)').matches&&matchMedia('(any-pointer: fine)').matches)}catch(e){}
 const android=/Android/i.test(navigator.userAgent||'');
 let desktop=!android&&fine&&(navigator.maxTouchPoints||0)===0;
 if(!android&&dcLastInput==='mouse')desktop=true;
 if(dcLastInput==='touch')desktop=false;
 for(const el of [document.documentElement,document.body])if(el&&el.classList){el.classList.toggle('dc-desktop',desktop);el.classList.toggle('dc-touch',!desktop)}
 if(!$('dcW2Style')){const st=document.createElement('style');st.id='dcW2Style';
 const ids=['bl','br','bj','bp','ba','bs'];
 st.textContent='html.dc-touch body #bl:not(.hide),html.dc-touch body #br:not(.hide),html.dc-touch body #bj:not(.hide),html.dc-touch body #bs:not(.hide){display:revert!important}html.dc-touch body #bp:not(.hide),html.dc-touch body #ba:not(.hide){display:flex!important}'+
 ids.map(id=>'html.dc-desktop body #'+id).concat(ids.map(id=>'html.desktop-mode body #'+id)).join(',')+'{display:none!important}';
 document.head.appendChild(st)}}
syncDesktopClass();try{matchMedia('(pointer: fine)').addEventListener('change',syncDesktopClass)}catch(e){}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){dcLastInput='touch';syncDesktopClass()}else if(e.pointerType==='mouse'){dcLastInput='mouse';syncDesktopClass()}},{passive:true,capture:true});
addEventListener('touchstart',()=>{dcLastInput='touch';syncDesktopClass()},{passive:true,capture:true});
ensurePauseDom();

// ---- wiring: wrap existing game functions (no other repo file touched) ----
(function wireW2(){
 const _start=start;start=function(sv){G.plants=[];G.fx={};G.w2=null;const r=_start.apply(this,arguments);G.combo=0;G.comboT=0;G.snacks=0;G.herd=null;if(manualPaused){manualPaused=false;G.manualPause=0;const ov=$('pauseOverlay');if(ov){ov.classList.add('hide');ov.style.display='none'}}skinRunStart();return r};
 const _gen=genSection;genSection=function(n,x0){const sec=_gen.apply(this,arguments);if(!G.plants)G.plants=[];spawnSnacks(sec);placeSillyW2(sec);return sec};
 const _enter=enterSec;enterSec=function(s){if(G.sk&&G.cur&&s.n>G.cur&&!G.inBonus){const prev=G.secs.find(q=>q.n===G.cur);if(prev)skinSectionCleared(prev)}return _enter.apply(this,arguments)};
 const _upd=update;update=function(){pollGamepad();const d=G.d;const sillyBefore=(G.people||[]).filter(p=>p.silly);
  _upd.apply(this,arguments);
  for(const p of sillyBefore)if(!G.people.includes(p)&&Math.abs(p.x-d.x)<d.w+30&&Math.abs(p.y-d.y)<d.h+30&&!p.bowl){eatSilly(p);break}
  updPlants(d);const J=keys[' ']||keys.arrowup||keys.w||btn.j||gp.j;updPowersW2(d,J);updWeirdW2(d);
  if(G.plants&&G.secs.length){const cut=G.secs[0].x0;G.plants=G.plants.filter(o=>o.x>cut-50)}};
 const _draw=draw;draw=function(){const r=_draw.apply(this,arguments);if(!G.d)return r;
  // world-space overlay using the same camera transform as draw()
  ctx.save();ctx.beginPath();ctx.rect(0,OY,W,VH*S);ctx.clip();const so=VIS.shakeOff();ctx.translate(so[0],OY+so[1]);ctx.scale(S,S);ctx.translate(0,-WY);ctx.translate(-Math.round(G.camX),0);
  drawPlants();drawPowersW2();drawWeirdW2();ctx.restore();
  if(carn()&&G.combo>=2&&G.comboT>0){ctx.save();ctx.setTransform(Math.min(window.devicePixelRatio||1,2),0,0,Math.min(window.devicePixelRatio||1,2),0,0);pxText('COMBO x'+G.combo,W/S/2,70,12,'#c6ff00','center');ctx.restore()}lvDrawTitle();return r}; // t5386u: curtain + title card above the plant/power overlay
 const _hurt=hurt;hurt=function(why,o){const f=G.fx;if(f&&f.shield&&G.running&&!G.hit){f.shield=0;f.shieldT=0;G.hit=40;msg('BUBBLE POP! BLOCKED!',G.d.x,G.d.y-40,'#b2ff59');poof(G.d.x+d_cx(),G.d.y+10,8);return}
  const h0=G.hearts,r=_hurt.apply(this,arguments);if(G.sk&&G.hearts<h0)G.sk.clean=false;return r};
 const _hitBoss=hitBoss;hitBoss=function(b,t,dmg,force){const was=b.gone,r=_hitBoss.apply(this,arguments);if(!was&&b.gone){onBossBeatenW2(b.n||G.bossN);skinBossBeaten()}return r};
 const _usePower=usePower;usePower=function(){const k=G.pwSel;if(k&&/^P(0[4-9]|10)$/.test(k)){if(!G.running||!unl[k]||G.charge<100||G.pwOn)return;return activateNewPU(k)}
  const r=_usePower.apply(this,arguments);const u=upLvl();if(u>0&&G.pwKind==='speed'&&G.pwOn>0)G.pwOn+=u*.5;if(u>0&&G.pwKind==='flame'&&G.flame>0)G.flame+=u*10;return r};
 const _endCh=endChallenge;endChallenge=function(){const c=G.ch;if(c){const st=SK.load();if(c.k==='rival'){const won=c.you>c.riv;if(G.sk){G.sk.rivalWins=won?G.sk.rivalWins+1:0;st.bestRival=Math.max(st.bestRival||0,G.sk.rivalWins)}}
   else if(G.diff==='hard'&&c.k==='meteor')st.hardMeteor=(st.hardMeteor||0)+1;else if(G.diff==='hard'&&c.k==='lava')st.hardLava=(st.hardLava||0)+1;SK.save(st)}
  const r=_endCh.apply(this,arguments);skinCheck();return r};
 const _enterBonus=enterBonus;enterBonus=function(){const was=G.inBonus;const r=_enterBonus.apply(this,arguments);if(!was&&G.inBonus){const st=SK.load();st.caves=(st.caves||0)+1;SK.save(st);if(G.sk){G.sk.bonusEat=0;G.sk.bonusGot=0}}return r};
 const _exitBonus=exitBonus;exitBonus=function(){const left=(G.people||[]).length+(G.pel||[]).length+(G.gemsW||[]).length;if(G.inBonus&&left===0){const st=SK.load();st.perfectCaves=(st.perfectCaves||0)+1;SK.save(st)}const r=_exitBonus.apply(this,arguments);skinCheck();return r};
 const _champ=champion;champion=function(){const was=G.running;const r=_champ.apply(this,arguments);if(was&&G.champ&&G.diff==='hard'){const st=SK.load();st.champHard=1;SK.save(st)}return r};
 const _finish=finishRun;finishRun=function(){const r=_finish.apply(this,arguments);try{const n=VIS.starsFor?VIS.starsFor(G.score,bossesBeat()):Math.min(8,1+Math.floor((G.score||0)/1500)+bossesBeat());const st=SK.load();st.lifeStars=(st.lifeStars||0)+n;SK.save(st)}catch(e){}skinCheck();return r};
 // diet hooks on prey: wrap eat-callers through critter/little removal detection
 const _eat=eat;
 // movement input: gamepad ORs into keys via a proxy on update start
 const _upd2=update;update=function(){const kl=keys.arrowleft,kr=keys.arrowright,setL=!!gp.l&&!kl,setR=!!gp.r&&!kr;if(setL)keys.arrowleft=1;if(setR)keys.arrowright=1;let r;try{r=_upd2.apply(this,arguments)}finally{if(setL)keys.arrowleft=kl;if(setR)keys.arrowright=kr}return r}; // QA: restore by what the pad SET this frame (poll inside _upd2 can clear gp.r on release, which used to leave arrowright stuck)
})();
function d_cx(){return G.d.w/2}
// silly human legacy path off: v30 timer spawn replaced by the hidden crowd placement on every difficulty
sillyUpd=function(d){if(G.sil)G.sil=null;if(G.silGrace>0)G.silGrace--};
sillyDraw=function(){G.silBot=0};

// ---- WO-DC-WAVE2-FINALE-B (t2890u/t2891u/t2892u/t2894u): end-of-mini-level volcano finale + prehistoric parachute dance party ----
// The one volcano at the end of each section is the finish goal. Reaching it starts a celebratory, 0-damage eruption;
// 6-10 tiny prehistoric cave people float down on fern-leaf / hide parachutes, land safely around the dino (never eaten),
// and everyone dances for 150 frames (~2.5 s); then the next mini-level continues, or the boss arena starts (every 5th section).
const FINALE_FRAMES=150;
function finaleTouch(v,d){return d.x+d.w>v.x-6&&d.x<v.x+v.w+6&&d.y+d.h>GY-300&&d.y<GY+4}
function updSecGoal(){if(!G.vols||G.inBonus)return;const nx=G.vols.filter(v=>v.end&&!v.done).sort((a,b)=>a.x-b.x)[0];
 G.secGoal=nx?{x:nx.x+nx.w/2,y:GY,w:nx.w,sec:nx.sec,vol:nx}:null;
 if(G.secGoal&&!(G.finale&&(G.finale.active||G.finale.done))&&(!G.finale||G.finale.x!==G.secGoal.x))G.finale={active:false,timer:0,maxTimer:FINALE_FRAMES,x:G.secGoal.x,sec:G.secGoal.sec,tier:null,callout:'',bonus:0,embers:[],chutes:[],dancing:false,t:0}}
function startFinale(v){const cx=v.x+v.w/2,d=G.d,n=RI(6,10),chutes=[];
 for(let i=0;i<n;i++){const side=i%2?-1:1,off=side*(34+Math.floor(i/2)*26+R(0,10)),ct=i%2?'hide':'fern';
  chutes.push({x:cx+R(-30,30),y:GY-150-R(0,30)-i*4,vx:0,vy:1.6+R(0,.5),tx:cx+off,off,w:14,h:24,chuteType:ct,type:ct,landed:false,eaten:false,phase:R(0,6.28),hop:R(0,6.28),prehistoric:true})}
 const embers=[];for(let i=0;i<40;i++)embers.push({x:cx+R(-16,16),y:GY-132,vx:R(-3.2,3.2),vy:R(-11,-5),l:1,r:R(2,5),c:pickA(['#ff3d00','#ff9100','#ffea00','#fff59d'])});
 G.finale={active:true,phase:'dance',pt:0,lo:Math.max(0,Math.min(d.x,v.x-VW+d.w+60)),timer:LV_DANCE,maxTimer:LV_DANCE,x:cx,sec:v.sec,vol:v,tier:null,callout:'LEVEL '+fmtLvl(v.sec)+' CLEAR!',bonus:0,embers,chutes,dancing:true,notes:[],t:0,bossNext:v.sec%5===0,hearts0:G.hearts,lives0:G.lives};
 G.shake=Math.max(G.shake||0,22);G.flash=Math.max(G.flash||0,.3);
 if(G.ch)G.ch=null;G.chT=Math.max(G.chT,4);
 boomSnd(4);[523,659,784,1046,1318].forEach((f,i)=>pT(()=>beep(f,.2,'square',f*1.01),120+i*150));
 lvSafe();msg('LEVEL '+fmtLvl(v.sec)+' CLEAR! DANCE PARTY!',cx,GY-92,'#fff59d');const dm=G.msgs.find(m=>/DANCE PARTY/.test(m.t));if(dm)dm.l=2.2}
function updFinale(){const F=G.finale;if(!F||!F.active)return;const d=G.d;
 if(F.phase&&F.phase!=='dance'){F.t+=1/60;lvSafe();return}
 F.timer=Math.max(1,F.timer-1);F.t=(F.maxTimer-F.timer)/60;F.pt=(F.pt||0)+1;lvSafe();lvDanceBound();
 // embers / lava fountain
 if(F.timer%3===0)F.embers.push({x:F.x+R(-14,14),y:GY-132,vx:R(-3,3),vy:R(-10,-5),l:1,r:R(2,5),c:pickA(['#ff3d00','#ff9100','#ffea00','#fff59d'])});
 F.embers=F.embers.filter(e=>{e.x+=e.vx;e.y+=e.vy;e.vy+=.22;e.l-=.018;return e.l>0&&e.y<GY+4});
 for(let i=0;i<2;i++)G.parts.push({x:F.x+R(-10,10),y:GY-132,vx:R(-2.5,2.5),vy:R(-9,-4),l:.9,r:R(3,7),c:pickA(['#ff3d00','#ff6d00','#ffb300','#ffea00'])});
 if(F.timer%24===0)G.shake=Math.max(G.shake||0,6);
 // parachute cave people: float down, drift toward a spot around the dino, land safely, never eaten
 for(const c of F.chutes){c.eaten=false;if(!c.landed){const tx=d.x+d.w/2+c.off;c.x+=(tx-c.x)*.03+Math.sin(G.el*3+c.phase)*.35;c.y+=c.vy;
   const gt=groundTop(c.x);const gy=gt==null?GY:gt;if(c.y+c.h>=gy){c.y=gy-c.h;c.landed=true;c.vy=0}}
  else{c.hop+=.25}}
 if(F.chutes.some(c=>c.landed))F.dancing=true;
 // dance party: dino bounce/wiggle + cheering cave people + musical notes
 F.danceBeat=(F.danceBeat||0)+1;if(F.dancing&&F.danceBeat%6===0){G.jig=1}
 if(F.dancing&&F.danceBeat%10===0){const c=pickA(F.chutes);F.notes.push({x:c.x+R(-6,6),y:c.y-30,l:1,vy:-.8});F.notes.push({x:d.x+d.w/2+R(-10,10),y:d.y-16,l:1,vy:-.9})}
 F.notes=F.notes.filter(q=>{q.y+=q.vy;q.l-=.02;return q.l>0});
 if(F.dancing&&F.danceBeat%30===0)beep(pickA([659,784,880,1046]),.09,'triangle',0,.05);
 // WO-DC-DANCE-WAIT-LANDING: fade only once every parachuter has landed + exactly 2.0 s (120 frames); 8 s (480 frames) hard cap; no parachuters = old 3 s timing
 const ch=F.chutes||[],all=!ch.length||ch.every(c=>c.landed);if(all&&F.landAll==null)F.landAll=F.pt;
 const go=ch.length?((all&&F.pt>=F.landAll+120)||F.pt>=480):F.pt>=LV_DANCE;
 if(go&&!G.lvTrans){if(F.champ){F.active=false;F.done=true;champion();return}F.phase='curtain';lvBegin('finale')}}
// EGL-65: after a boss clear or the parachute bonus, replay the same dance party (startFinale) before the existing fade / card / fade-in
function startPostDance(sec,champ){if(G.finale&&G.finale.active)return;startFinale({x:G.camX+VW+900,w:60,sec:sec||G.cur});const F=G.finale;F.post=true;F.bossNext=false;F.champ=!!champ;F.lo=G.camX+8}
function endFinale(){const F=G.finale;if(!F||!F.active)return;F.active=false;F.timer=0;F.done=true;
 const bossNext=F.bossNext;F.chutes.forEach(c=>{c.landed=true;c.eaten=false});
 G.lvlNext=F.sec+1; // v33: this finite level is over; the next numbered level starts once boss/bonus are done
 if(bossNext&&!G.boss&&G.running){G.busyVol=null;startBoss();if(pgDue(F.sec))G.pgAfterBoss=F.sec}
 else if(pgDue(F.sec))startParachuteGame(F.sec);
 F.nextGoalPending=true}
function finaleRelease(){const F=G.finale;if(F&&F.done&&!F.active&&F.nextGoalPending&&(G.cur>F.sec||F.bossNext)){F.nextGoalPending=false;F.done=false;updSecGoal()}}

// ---- WO-DC-WAVE2-PARACHUTE-AND-BOSS-LOGIC ----
// 1) Parachute People Catch Bonus Mini-Game (t2895u): every 3rd mini-level (3, 6, 9, 12, ...), after the finale dance party
//    (and after the boss when the mini-level is also a boss level, e.g. 15). 13.5 s of pure bonus, 0 hazards, 0 damage,
//    then a ~2.2 s tally + happy dance, then on to the next mini-level.
const PG_DUR=13.5,PG_TALLY=2.2;
function pgDue(sec){return sec%3===0}
function startParachuteGame(sec){if(G.parachuteGame&&G.parachuteGame.active)return;const d=G.d;
 G.parachuteGame={active:true,sec,t:0,dur:PG_DUR,caught:0,combo:0,bestCombo:0,bonusScore:0,phase:'play',chutes:[],spawnT:20,tallyT:0,dancing:false,notes:[],pops:[],lanes:5,hearts0:G.hearts,lives0:G.lives};
 G.ch=null;G.rival=null;G.boulders=[];G.meteors=[];G.lava=[];G.waves=[];G.rangers=[];G.bigs=[];
 G.banner={t:'PARACHUTE CATCH BONUS!',l:2};msg('Catch the falling cave people!',d.x+d.w/2,d.y-60,'#fff59d');beep(784,.15);pT(()=>beep(1046,.25),150)}
function pgSpawn(P){const lanes=P.lanes,L=G.camX+40,Wd=VW-80,lane=RI(0,lanes-1),gold=Math.random()<.16,canopy=gold?'gold':(Math.random()<.5?'fern':'hide');
 P.chutes.push({x:L+(lane+.5)*Wd/lanes+R(-14,14),y:WY-30,vx:R(-.3,.3),vy:R(1.25,1.75),swayPhase:R(0,6.28),canopy,chuteType:canopy,gold,points:gold?250:50,caught:false,landed:false,lane,w:16,h:26})}
function updParachuteGame(){const P=G.parachuteGame;if(!P||!P.active)return;const d=G.d;
 // pure bonus: no hazards
 G.boulders=[];G.meteors=[];G.lava=[];G.waves=[];G.rangers=[];G.bigs=[];if(G.ch)G.ch=null;
 if(G.lvTrans)return;
 if(P.phase==='play'){P.t+=1/60;
  if(--P.spawnT<=0){P.spawnT=RI(26,40);pgSpawn(P);if(P.t>4&&Math.random()<.35)pgSpawn(P)}
  for(const c of P.chutes){if(c.caught||c.landed)continue;c.swayPhase+=.06;c.x+=c.vx+Math.sin(c.swayPhase)*0.9;c.x=Math.max(G.camX+16,Math.min(G.camX+VW-16,c.x));c.y+=c.vy;
   const box={x:c.x-14,y:c.y-44,w:28,h:44+c.h};
   if(ov(d,box)){c.caught=true;P.caught++;P.combo++;P.bestCombo=Math.max(P.bestCombo,P.combo);const pts=c.gold?250:(P.combo>=2?100:50);c.points=pts;P.bonusScore+=pts;G.score+=pts;
    P.pops.push({x:c.x,y:c.y-30,t:c.gold?'GOLD LEAF! +250':'+'+pts+(P.combo>=2?' x'+P.combo:''),l:1});msg((c.gold?'GOLD LEAF! +250':'Caught! +'+pts),d.x+d.w/2,d.y-50,c.gold?'#ffd740':'#fff59d');beep(c.gold?1318:880,.08,'sine',c.gold?1760:1320);G.jig=1;continue}
   const gt=groundTop(c.x),gy=gt==null?GY:gt;if(c.y>=gy){c.landed=true;c.y=gy;P.combo=0}}
  P.chutes=P.chutes.filter(c=>!c.caught&&!(c.landed&&(c.lt=(c.lt||0)+1)>40));
  if(P.t>=P.dur){P.phase='tally';P.tallyT=0;P.dancing=true;P.chutes=[];G.banner={t:'CAUGHT '+P.caught+'! BONUS +'+P.bonusScore,l:2.2};[659,784,1046].forEach((f,i)=>pT(()=>beep(f,.16,'triangle'),i*140))}
 }else if(P.phase==='tally'){P.tallyT+=1/60;P.dancing=true;G.jig=1;if(P.tallyT>=PG_TALLY)endParachuteGame()}
 P.pops=P.pops.filter(q=>{q.y-=.6;q.l-=.02;return q.l>0})}
function endParachuteGame(){const P=G.parachuteGame;if(!P)return;P.active=false;P.phase='done';P.dancing=false;G.chT=Math.max(G.chT||0,5);msg('On to the next level!',G.d.x,G.d.y-60,'#b2ff59');startPostDance(P.sec)}

// 2) 8 boss attack families + 50% HP Phase 2 enrage + Boss 20 3-stage finale + 6 projectile physics types (specs/dc-boss-variety.md)
const BOSS_FAMILY={1:'F3',2:'F4',3:'F1',4:'F2',5:'F5',6:'F5',7:'F6',8:'F7',9:'F1',10:'F2',11:'F1',12:'F7',13:'F2',14:'F6',15:'F4',16:'F5',17:'F3',18:'F1',19:'F6',20:'F8'};
const BOSS_FAMILY_NAME={F1:'Apex Theropod',F2:'Horned Charger',F3:'Sauropod Titan',F4:'Sky Flyer',F5:'Armored Spiky',F6:'Sail/Aquatic Hunter',F7:'Crest/Frill Spitter',F8:'Colossus King'};
const BOSS_PROJ={1:['P1','P6'],2:['P5','P2'],3:['P1','P4'],4:['P2','P6'],5:['P6','P1'],6:['P1','P6'],7:['P4','P2'],8:['P6','P5'],9:['P2','P5'],10:['P2','P1'],11:['P3','P1'],12:['P4','P5'],13:['P3','P2'],14:['P4','P6'],15:['P5','P3'],16:['P5','P2'],17:['P1','P3'],18:['P3','P4'],19:['P2','P4'],20:['P3','P4']};
const PROJ_NAME={P1:'arcing boulder',P2:'bouncing coconut',P3:'splitting meteor',P4:'lingering acid/lava pool',P5:'homing feather volley',P6:'sonic shockwave ring'};
function bvSetup(b){const n=b.n||1;b.fam=b.family=BOSS_FAMILY[n]||'F1';b.familyName=BOSS_FAMILY_NAME[b.fam];const pp=BOSS_PROJ[n]||['P1','P2'];b.projPrimary=b.projType=pp[0];b.projSecondary=pp[1];
 b.phase=1;b.stage=b.fam==='F8'?1:0;b.enraged=false;b.transition=0;b.transitionKind=null;b.pendingStage=0;b.plates=b.fam==='F8'?3:0;b.famProjT=3.2;b.enrageCount=0;G.bossProj=[]}
function bvHurtBlocked(){const b=G.boss;return !!(b&&b.transition>0)||!!(G.parachuteGame&&G.parachuteGame.active)}
function bvStartTransition(b,kind){const D=G.diff||diff,fr=D==='hard'?126:D==='medium'?165:210;b.transition=fr;b.transitionMax=fr;b.transitionKind=kind;b.vx=0;
 G.bshots=[];G.waves=[];G.bossProj=(G.bossProj||[]).filter(p=>p.kind==='pool');b.thTele=0;G.shake=D==='hard'?30:D==='medium'?26:22;
 b.say=kind==='enrage'?'ENRAGED!':kind==='stage2'?'ARMOR SHED!':'VOLCANO ENRAGE!';G.banner={t:b.say,l:1.4};msg(b.say,b.x+b.w/2,b.y-40,'#ff5252');beep(90,.7,'sawtooth',40)}
function bvCheckPhase(b){if(!b||b.gone||b.hp<=0)return;
 if(b.fam==='F8'){const s66=Math.ceil(b.max*.66),s33=Math.ceil(b.max*.33);
  if(b.stage===1&&b.hp<=s66){if(b.transition>0){b.pendingStage=Math.max(b.pendingStage,b.hp<=s33?3:2)}else{bvStartTransition(b,'stage2');b.stage=2;b.phase=2;if(b.hp<=s33)b.pendingStage=3}}
  else if(b.stage===2&&b.hp<=s33){if(b.transition>0)b.pendingStage=3;else{bvStartTransition(b,'stage3');b.stage=3;b.phase=3;b.enraged=true}}
  return}
 if(!b.enraged&&b.hp<=Math.ceil(b.max*.5)){b.enraged=true;b.enrageCount++;b.phase=2;bvStartTransition(b,'enrage')}}
function bvSpawnProj(b,type){if(hintSafe())return;const d=G.d,L=G.camX,Rr=G.camX+AW(),tx=Math.max(L+20,Math.min(Rr-20,d.x+d.w/2)),P=G.bossProj||(G.bossProj=[]),sx=b.x+b.w/2,sy=b.mode==='under'?GY-30:b.y+b.h*.3; // submerged F6 throws from the waterline, not below the floor
 const Tf=(thrCfg().T)||64;
 if(type==='P1'||type==='P2'){const g=type==='P1'?.35:.42;P.push({type,kind:'shot',x:sx,y:sy,vx:(tx-sx)/Tf,vy:(GY-12-sy-.5*g*Tf*Tf)/Tf,g,r:type==='P1'?12:11,bounces:0,burst:0,t:0})}
 else if(type==='P3'){P.push({type,kind:'meteor',x:tx,y:GY-400,vx:0,vy:0,r:13,t:0,target:tx})}
 else if(type==='P4'){const g=.35;P.push({type,kind:'glob',x:sx,y:sy,vx:(tx-sx)/Tf,vy:(GY-12-sy-.5*g*Tf*Tf)/Tf,g,r:10,t:0,lava:b.n===18||b.n===20})}
 else if(type==='P5'){const n=RI(2,3);for(let i=0;i<n;i++){const a=Math.atan2((d.y+d.h/2)-sy,(d.x+d.w/2)-sx)+(i-(n-1)/2)*.25;P.push({type,kind:'feather',x:sx,y:sy,vx:Math.cos(a)*2.6,vy:Math.sin(a)*2.6,r:10,t:0,homing:90})}}
 else if(type==='P6'){P.push({type,kind:'ring',x:sx,y:GY,radius:12,t:0,crest:b.fam==='F5'?24:22})}
 b.lastProj=type;b.projType=type}
function bvUpdProj(){const d=G.d,b=G.boss,L=G.camX,Rr=G.camX+AW();if(!G.bossProj)G.bossProj=[];const add=[];
 G.bossProj=G.bossProj.filter(p=>{p.t++;
  if(p.kind==='shot'||p.kind==='glob'){
   if(p.burst>0){p.burst--;return p.burst>0}
   p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;
   if(p.type==='P2'){if(p.x<L+6||p.x>Rr-6)p.vx=-p.vx*.8}
   const hit=Math.hypot(d.x+d.w/2-p.x,d.y+d.h/2-p.y)<p.r+Math.min(d.w,d.h)/2;
   if(hit&&p.kind==='shot'){hurt('Bonk! '+PROJ_NAME[p.type]+'!');return false}
   if(p.y>=GY-12){
    if(p.kind==='glob'){const pools=G.bossProj.filter(q=>q.kind==='pool');if(pools.length>=2){const old=pools[0];G.bossProj.splice(G.bossProj.indexOf(old),1)}p.kind='pool';p.y=GY;p.r=p.lava?26:24;p.life=180;p.vx=p.vy=0;return true}
    if(p.type==='P2'){p.y=GY-12;p.vy=-p.vy*.55;p.vx*=.82;p.bounces++;if(p.bounces>=3||Math.abs(p.vy)<1.2)return false;return true}
    p.y=GY-12;p.burst=6;return true}
   return p.y<GY+200&&p.x>L-80&&p.x<Rr+80}
  if(p.kind==='pool'){p.life--;const feet=d.y+d.h;if(d.on!==undefined&&Math.abs(d.x+d.w/2-p.x)<p.r+d.w/2*.5&&feet>GY-16&&feet<=GY+6&&!d.vy)hurt(p.lava?'Hot lava pool!':'Yuck! Acid pool!');return p.life>0}
  if(p.kind==='meteor'){p.vy+=.18;p.y+=p.vy;if(Math.hypot(d.x+d.w/2-p.x,d.y+d.h/2-p.y)<p.r+14){hurt('Bonk! Meteor!');return false}
   if(p.y>=GY-130){for(const a of [-32,0,32]){const r=a*Math.PI/180;add.push({type:'P3',kind:'shard',x:p.x,y:p.y,vx:4.2*Math.sin(r),vy:4.2*Math.cos(r),r:8,t:0})}p.split=true;return false}return true}
  if(p.kind==='shard'){p.vy+=.25;p.x+=p.vx;p.y+=p.vy;if(Math.hypot(d.x+d.w/2-p.x,d.y+d.h/2-p.y)<p.r+14){hurt('Bonk! Meteor shard!');return false}return p.y<GY-4}
  if(p.kind==='feather'){if(p.t<=p.homing){const want=Math.atan2(d.y+d.h/2-p.y,d.x+d.w/2-p.x),cur=Math.atan2(p.vy,p.vx);let df=want-cur;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;const mx=2*Math.PI/180;const na=cur+Math.max(-mx,Math.min(mx,df));p.vx=Math.cos(na)*2.6;p.vy=Math.sin(na)*2.6}else p.vy+=.12;
   p.x+=p.vx;p.y+=p.vy;if(Math.hypot(d.x+d.w/2-p.x,d.y+d.h/2-p.y)<p.r+14){hurt('Whoosh! Feather!');return false}return p.t<150&&p.y<GY}
  if(p.kind==='ring'){p.radius+=3.4;const px=d.x+d.w/2,feet=d.y+d.h;if(d.on&&Math.abs(Math.abs(px-p.x)-p.radius)<16&&feet>GY-p.crest)hurt('Sonic ring! JUMP!');return p.radius<280&&p.x-p.radius>L-40&&p.x+p.radius<Rr+40}
  return false});
 if(add.length)G.bossProj.push(...add)}
function bvUpdate(){const b=G.boss;
 // parachute bonus after a boss when the finished mini-level was a multiple of 3 and of 5
 if(G.pgAfterBoss&&!G.boss&&G.running&&!(G.finale&&G.finale.active)&&!G.lvTrans){const s=G.pgAfterBoss;G.pgAfterBoss=0;startParachuteGame(s)}
 if(!b){if(G.bossProj&&G.bossProj.length)G.bossProj=[];return}
 if(b.fam==null)bvSetup(b);
 if(b.transition>0){b.transition--;b.tele=0;if(b.transition===0){b.transitionKind=b.transitionKind;b.famProjT=1.2;
   if(b.fam==='F8'&&b.pendingStage===3&&b.stage===2){b.pendingStage=0;bvStartTransition(b,'stage3');b.stage=3;b.phase=3;b.enraged=true}else b.pendingStage=0}}
 else if(!b.gone){b.famProjT-=1/60*(b.phase>=2?1.3:1);if(b.famProjT<=0){b.famProjT=b.fam==='F8'?2.4:3.6;
   let type=b.phase>=2&&Math.random()<.5?b.projSecondary:b.projPrimary;
   if(b.fam==='F8'){type=b.stage===1?pickA(['P1','P3']):b.stage===2?pickA(['P6','P4','P1']):pickA(['P3','P5','P6'])}
   bvSpawnProj(b,type);if(b.fam==='F8'&&b.stage===3)bvSpawnProj(b,pickA(['P5','P6']))}}
 bvUpdProj()}


// ---- WO-DC-BUILD-WAVE2-STARCOINS (t2897u): people points + gold-star coins (100 = 1-UP) + boss reconciliation ----
const PEOPLE_PTS={chomp:25,stomp:50,dump:20,bowl:10};
function peoplePoints(p,how){const pts=PEOPLE_PTS[how]||25;G.score+=pts;G.peopleScore=(G.peopleScore||0)+pts;msg('+'+pts,p&&p.x!=null?p.x:G.d.x,p&&p.y!=null?p.y-14:G.d.y-30,'#fff59d');hud()}
const _bowl=bowl;bowl=function(o){const s0=G.score;const r=_bowl.apply(this,arguments);G.peopleScore=(G.peopleScore||0)+(G.score-s0);return r};
const STAR_COIN_LIFE=100;
function spawnStarCoins(sec,grounds){if(!G.starCoins)G.starCoins=[];const gs=(grounds||[]).filter(g=>g.w>=T*2);
 const add=(x,y,secret)=>G.starCoins.push({x,y,r:11,taken:false,collected:false,phase:R(0,6.28),secret:!!secret,sec:sec.n});
 const flat=gs.filter(g=>g.top>=GY-1);for(let i=0;i<7&&flat.length;i++){const g=pickA(flat);const x=R(g.x+10,Math.max(g.x+11,g.x+g.w-62));for(let k=0;k<3;k++)add(x+k*26,GY-46,false)}
 for(const g of gs.filter(g=>g.top<GY-1)){const cx=g.x+g.w/2;for(let k=-1;k<=1;k++)add(cx+k*24,g.top-50-Math.cos(k*1.2)*22,false)}
 if(gs.length){const g=pickA(gs);add(g.x+g.w/2,Math.max(GY-195,g.top-130),true)}
 // Spawn 3 unique physical Dino Eggs per normal level (1..80), non-farmable via DC_EGGS
 if(sec&&sec.n>=1&&sec.n<=80){
  const spots=(sec.eggSpots||[]).slice().sort((a,b)=>a.x-b.x);
  const lo=sec.x0+T*10,hi=sec.x0+sec.L-420;
  const pickSlot=(frac,pref)=>{
   const target=lo+(hi-lo)*frac;
   let best=null,bd=1e9;
   for(const sp of spots){
    if(sp._used)continue;
    const bonus=(sp.kind===pref?-180:0);
    const d0=Math.abs(sp.x-target)+bonus;
    if(d0<bd){bd=d0;best=sp}
   }
   if(best){best._used=true;return {x:Math.max(lo,Math.min(hi,best.x)),y:Math.max(GY-195,Math.min(GY-42,best.y))}}
   return {x:target,y:GY-96};
  };
  const p0=pickSlot(0.24,'arc'),p1=pickSlot(0.54,'upper'),p2=pickSlot(0.80,'pocket');
  [p0,p1,p2].forEach((pt,slot)=>{
   const key=String(sec.n),already=DC_EGGS.has(key,slot);
   G.starCoins.push({x:pt.x,y:pt.y,r:14,taken:false,collected:false,phase:slot*2.1,egg:true,eggKey:key,eggSlot:slot,already,sec:sec.n,biomeIdx:sec.biomeIdx||0});
  });
 }}
function spawnBossEggs(b){if(!G.starCoins)G.starCoins=[];const bN=Math.max(1,Math.min(NBOSS,(b&&b.n)||G.bossN||1));
 const key='b'+bN,cx=Math.max(G.camX+70,Math.min(G.camX+AW()-70,b.x+b.w/2)),cy=Math.min(GY-36,b.y+b.h*0.45);
 for(let slot=0;slot<5;slot++){
  const already=DC_EGGS.has(key,slot);
  const spread=(slot-2)*2.35;
  G.starCoins.push({x:cx,y:cy,vx:spread,vy:-6.2-Math.abs(slot-2)*0.7,r:15,taken:false,collected:false,phase:slot*1.2,egg:true,bossEgg:true,eggKey:key,eggSlot:slot,already,sec:G.cur||1,biomeIdx:((G.cur||1)-1)%BIOMES.length});
 }}
function collectDinoEgg(c){c.taken=true;c.collected=true;
 const newly=!c.already&&DC_EGGS.collect(c.eggKey,c.eggSlot);
 if(newly){
  G.score+=100;msg('+1 🥚',c.x,c.y-18,'#ffd54f');
  [880,1175,1568].forEach((f,i)=>pT(()=>beep(f,.09,'triangle',f*1.02),i*55));
  for(let i=0;i<14;i++)G.parts.push({x:c.x,y:c.y,vx:R(-3.2,3.2),vy:R(-4.6,-0.8),l:.7,r:R(2.5,4.8),c:i%2?'#ffd54f':'#fff8e1'});
  skinCheck();
 }else{
  msg('🥚 FOUND',c.x,c.y-16,'#b0bec5');beep(1046,.05,'sine',1318);
 }
 hud()}
function collectStarCoin(c){if(c.egg){collectDinoEgg(c);return}c.taken=true;c.collected=true;G.starCoinsCount=(G.starCoinsCount||0)+1;G.score+=10;msg('+10',c.x,c.y-14,'#ffd740');beep(1568,.07,'square',2093);
 while(G.starCoinsCount>=STAR_COIN_LIFE){G.starCoinsCount-=STAR_COIN_LIFE;G.lives=(G.lives||0)+1;G.oneUpCount=(G.oneUpCount||0)+1;
  G.oneUpBanner={t:'1-UP!',text:'1-UP!',l:2.4,coins:STAR_COIN_LIFE};G.banner={t:'1-UP! EXTRA LIFE!',l:2.2};msg('1-UP!',G.d.x+G.d.w/2,G.d.y-60,'#ffd740');
  [523,659,784,1046,1318,1568].forEach((f,i)=>pT(()=>beep(f,.14,'square',f*1.005),i*90));confetti(G.d.x+G.d.w/2,G.d.y-40,30)}
 hud()}
function updStarCoins(){if(!G.starCoins)G.starCoins=[];if(G.starCoinsCount==null)G.starCoinsCount=0;const d=G.d;
 if(G.oneUpBanner&&(G.oneUpBanner.l-=1/60)<=0)G.oneUpBanner=null;
 if(G.inBonus)return;
 const px=d.x+d.w/2,py=d.y+d.h/2;
 const allowNormal=!G.boss;
 const allowBossEgg=!!(G.boss&&G.boss.gone)||G.bossEggWait>0;
 for(const c of G.starCoins){
  if(c.taken)continue;
  if(c.bossEgg){
   if(c.vy!=null||c.vx){
    c.vy=(c.vy||0)+0.32;c.x+=(c.vx||0);c.y+=c.vy;
    const minX=G.camX+42,maxX=G.camX+AW()-42;
    if(c.x<minX){c.x=minX;c.vx=Math.abs(c.vx||0)*0.5}
    if(c.x>maxX){c.x=maxX;c.vx=-Math.abs(c.vx||0)*0.5}
    if(c.y>=GY-16){c.y=GY-16;if(Math.abs(c.vy)>1.8){c.vy=-c.vy*0.42;c.vx=(c.vx||0)*0.68}else{c.vy=0;c.vx=0}}
   }
   if(allowBossEgg&&Math.hypot(px-c.x,py-c.y)<c.r+Math.max(d.w,d.h)/2)collectDinoEgg(c);
   continue;
  }
  if(!allowNormal)continue;
  if(Math.hypot(px-c.x,py-c.y)<c.r+Math.max(d.w,d.h)/2)collectStarCoin(c);
 }
 if(G.starCoins.length>400)G.starCoins=G.starCoins.filter(c=>!c.taken&&c.x>G.camX-3000)}
// WO-DC-WAVE2-POLISH-A: vis.js (VIS.fxWorld -> VIS.drawStarCoins) draws the pure 5-point sparkling gold stars every frame,
// so game.js skips its own draw to avoid a double-draw. Fallback (no vis star renderer): crisp 1:1 5-point gold star, ZERO oval rim.
function drawStarCoins(){if(typeof VIS!=='undefined'&&VIS&&typeof VIS.drawStarCoins==='function')return;if(!G.starCoins||G.boss||G.inBonus)return;for(const c of G.starCoins){if(c.taken||c.x<G.camX-30||c.x>G.camX+VW+30)continue;
  const bob=Math.sin(G.el*4+c.phase)*2,cy=c.y+bob,ro=c.r*.8,ri=ro*.45;
  ctx.save();ctx.translate(c.x,cy);ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?ri*1.18:ro*1.18;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle='#6d4c00';ctx.fill();
  ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?ri:ro;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle=c.secret?'#ffec3d':'#ffd54f';ctx.fill();
  const gl=Math.sin(G.el*7+c.phase);if(gl>.35){const gs=2.8*gl;ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(5-gs,-5);ctx.lineTo(5+gs,-5);ctx.moveTo(5,-5-gs);ctx.lineTo(5,-5+gs);ctx.stroke()}
  ctx.restore()}}
// WO-DC-WAVE2-POLISH-A: vis.js hudBack() compresses the top HUD band vertically (ctx.scale(1,W2HUD.k), k~0.46) so HUD glyphs looked
// stretched horizontally. While the top HUD bar is drawn, text (fillText), sprites (drawImage) and the small volcano icon are drawn with a
// local horizontal scale kx = yScale/xScale around their own anchor, giving crisp 1:1 glyphs. Anchors, layout columns, bar height and G.belBox are unchanged.
let hudFixOn=false;
function hudKx(){if(!hudFixOn)return 1;const m=ctx.getTransform(),sx=Math.hypot(m.a,m.b),sy=Math.hypot(m.c,m.d);if(!(sx>0&&sy>0))return 1;const k=sy/sx;return Math.abs(k-1)<.01?1:k}
(function(){const P=CanvasRenderingContext2D.prototype,ft=P.fillText,di=P.drawImage;
 P.fillText=function(t,x,y){const k=this===ctx?hudKx():1;if(k===1)return ft.apply(this,arguments);this.save();this.translate(x,0);this.scale(k,1);this.translate(-x,0);try{return ft.apply(this,arguments)}finally{this.restore()}};
 P.drawImage=function(img){const k=this===ctx?hudKx():1;if(k===1)return di.apply(this,arguments);const a=arguments;let dx,dw;if(a.length>=9){dx=a[5];dw=a[7]}else if(a.length>=5){dx=a[1];dw=a[3]}else{dx=a[1];dw=img&&img.width||0}
  const cx=dx+dw/2;this.save();this.translate(cx,0);this.scale(k,1);this.translate(-cx,0);try{return di.apply(this,arguments)}finally{this.restore()}}})();
function hudIcon1to1(ax,fn){const k=hudKx();if(k===1)return fn();ctx.save();ctx.translate(ax,0);ctx.scale(k,1);ctx.translate(-ax,0);try{fn()}finally{ctx.restore()}}
const _startSC=start;start=function(){const r=_startSC.apply(this,arguments);G.starCoins=[];G.starCoinsCount=0;G.oneUpBanner=null;G.peopleScore=0;
 for(const s of G.secs)spawnStarCoins(s,G.solids.filter(o=>o.k=='g'&&o.x>=s.x0&&o.x<s.x0+s.L).map(o=>({x:o.x,w:o.w,top:o.y})));
 return r};
const BOSS_COUNTER_BONUS=1;
const TELEGRAPH_FLOOR={easy:.9,medium:.7,hard:.5};
function telegraphFloor(){return TELEGRAPH_FLOOR[G.diff||diff]||.9}
function bossTelegraphFloor(){const b=G.boss;if(!b||b.gone)return;b.telegraphFloor=telegraphFloor();
 if(b.transition>0){b.tele=0;return}
 if(b.cd>0&&b.cd<=b.telegraphFloor&&!b.vuln)b.tele=1}
const _bossArms=bossArms;bossArms=function(b){const before=b.thTele||0;const r=_bossArms.apply(this,arguments);if(!before&&b.thTele>0&&b.thTele<telegraphFloor())b.thTele=telegraphFloor();return r};

// ---------- WO-DC-WAVE2-POLISH-B: painted starters, little enemy dinos, world props, blocks (SPR.pb* from sprites.js) ----------
function pbWalkSq(ph){const w=Math.sin(G.el*14+ph);return [1+w*.025,1-w*.03]}
function pbPlayerArt(){try{if(SPR.dc8){const a=SPR.dc8.player(pick,'walk_0');if(a)return a}if(!(SPR.pbStarter))return null;if(typeof skinWorn==='function'&&skinWorn())return null;return SPR.pbStarter(pick)}catch(e){return null}}
function pbAccessories(){try{return !!(on&&((on.g&&on.g!=='none')||(on.h&&on.h!=='none')||(on.k&&on.k!=='none')))}catch(e){return false}}
function pbStarterAt(i,fx,fy,h,flip,sq,entity){try{if(!SPR.pbStarter)return false;const c=SPR.pbStarter(i);if(!c)return false;
 if(entity&&SPR.dc9){
  const m=SPR.dc9.motion(entity),ph=SPR.dc9.phase(entity,false);
  const fk=m.moving?'walk_'+(((Math.floor(ph/(Math.PI*2)*4)%4)+4)%4):'walk_0';
  const own=SPR.dc8&&i===pick;
  const a=own?SPR.dc8.player(i,fk):(SPR.v33PlayerFrame?SPR.v33PlayerFrame(i,fk):null);
  if(a){const base=own?SPR.dc8.player(i,'walk_0'):SPR.v33PlayerFrame(i,'walk_0');
   // Preserve the displayed height while retaining each animation frame's aspect ratio.
   const w=h*a.width/a.height;
   ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(fx,fy);if(flip)ctx.scale(-1,1);
    if(own)SPR.dc8.draw(ctx,a,-w/2,-h,w,h);else ctx.drawImage(a,-w/2,-h,w,h);
   }finally{ctx.restore()}
   if(SPR.dc9.stats&&m.moving){const k='companion_'+PB_STARTERS[((i%6)+6)%6];SPR.dc9.stats[k]=(SPR.dc9.stats[k]||0)+1}
   return true}
  return dc9Painted(PB_STARTERS[((i%6)+6)%6],fx,fy,h,flip,entity);
 }
 if(SPR.dc8&&i===pick){const a=SPR.dc8.player(i,'walk_0');if(a){const w=h*a.width/a.height;ctx.save();try{ctx.translate(fx,fy);if(flip)ctx.scale(-1,1);if(sq)ctx.scale(sq[0],sq[1]);SPR.dc8.draw(ctx,a,-w/2,-h,w,h)}finally{ctx.restore()}return true}}
 return SPR.pbDraw(c,fx,fy,h,flip,sq||null)}catch(e){return false}}
function dc9Painted(name,fx,fy,h,flip,o){
 const c=SPR.pb&&SPR.pb(name);if(!c)return false;
 const w=h*c.width/c.height;
 ctx.save();try{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(fx,fy);if(flip)ctx.scale(-1,1);
  SPR.dc9.paint(ctx,c,name,-w*(c.__pbAx==null?.5:c.__pbAx),-h*(c.__pbAy==null?1:c.__pbAy),w,h,o);
 }finally{ctx.restore()}return true;
}
function pbLittle(l,fr){try{if(!SPR.pb)return false;const name=((l.c||0)%2)?'little_dino_2':'little_dino_1';if(!SPR.pb(name))return false;
 if(l.vx)l.__dc9Left=l.vx<0;
 return dc9Painted(name,l.x+(l.w||26)/2,l.y+(l.h||22)+1,(l.h||22)*1.25,!!l.__dc9Left,l)}catch(e){return false}}
const PB_DECO={fern:['bush_fern',30],cycad:['tree_cycad',62],shroom:['mushroom_giant',36]};
function pbDeco(o){try{const m=PB_DECO[o.e];if(!m||!SPR.pb||!SPR.pb(m[0]))return false;const c=SPR[o.e],ow=c?c.width*(o.s||2):26;
 const h=m[1]*((o.s||2)>=3?1.15:1);return SPR.pbDraw(m[0],o.x+ow/2,GY+2,h,false)}catch(e){return false}}
function pbBlock(s){try{const k=s.k;if(k!=='q'&&k!=='used'&&k!=='brick'&&k!=='cr')return false;const name=k==='q'?'block_mystery':'block_stone';
 if(!SPR.pb||!SPR.pb(name))return false;const w=s.w||T,h=s.h||T,x=s.x,y=s.y;
 // fill the 30x30 collision box exactly with the painted block (content box is square-ish), gentle mystery-block bob
 const bob=k==='q'?Math.sin(G.el*3+x*.02)*0.8:0;const c=SPR.pb(name);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(k==='used')ctx.globalAlpha=.78;
 ctx.drawImage(c,x-1,y-1+bob,w+2,h+2);ctx.restore();
 if(k==='cr'){ctx.save();ctx.strokeStyle='rgba(20,12,8,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+w*.38,y+3);ctx.lineTo(x+w*.46,y+h*.3);ctx.lineTo(x+w*.34,y+h*.52);ctx.lineTo(x+w*.47,y+h*.74);ctx.lineTo(x+w*.4,y+h-3);ctx.stroke();ctx.restore()}
 return true}catch(e){return false}}
function pbPlant(p){try{const m=PB_DECO[p.k];if(!m||!SPR.pb||!SPR.pb(m[0]))return false;const h=p.k==='cycad'?40:p.k==='shroom'?28:24;return SPR.pbDraw(m[0],p.x+(p.w||12)/2,(p.y||0)+(p.h||14)+1,h,false)}catch(e){return false}}

// ---------- WO-DC-3PROPS-WIRE: painted spear hunter, lashed-log wood platforms & thatched hut (SPR.xp* from sprites.js) ----------
// Each helper returns false until the extra-props sheet is decoded (or if it fails), so the older 8-bit art stays the fallback.
const XP_HUNTER_FEET_X=0.41; // feet centre as a fraction of the spear_hunter content box width (the spear reaches out to the right)
function xpHunter(r){try{if(!SPR.xp||!SPR.xp('spear_hunter'))return false;const c=SPR.xp('spear_hunter');
 const h=(r.h||34)*1.32,w=h*c.width/c.height,flip=r.vx<0,fx=r.x+(r.w||24)/2,fy=r.y+(r.h||34)+1;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(r.stun)ctx.globalAlpha=.85;
 ctx.translate(fx,fy);if(flip)ctx.scale(-1,1);if(r.stun)ctx.rotate(-.18);
 if(SPR.dc8Human){if(r.__dc8Seed==null)r.__dc8Seed=Math.abs((r.x||0)*.013)%6.28;
  const moving=Math.abs(r.vx||0)>.05&&!r.stun;
  SPR.dc8Human.draw(ctx,c,'spear',-w*XP_HUNTER_FEET_X,-h,w,h,(G.el||0)*(moving?10:5)+r.__dc8Seed,moving,r.stun?'stun':'run');
 }else ctx.drawImage(c,-w*XP_HUNTER_FEET_X,-h,w,h);ctx.restore();return true}catch(e){return false}}
function xpPlatform(s){try{if(s.k!=='p'||!SPR.xpPlatform||!SPR.xp('wood_platform'))return false;
 const w=s.w,h=Math.max(20,Math.min(30,w*.24)); // log thickness scales gently with ledge width; top edge = walking surface
 return SPR.xpPlatform(s.x+w/2,s.y,w+2,h)}catch(e){return false}}
function xpHut(o){try{if(o.e!=='hut'||!SPR.xpDraw||!SPR.xp('thatched_hut'))return false;const c=SPR.hut,ow=c?c.width*(o.s||3):42;
 const h=60*((o.s||3)>=3?1:0.85);return SPR.xpDraw('thatched_hut',o.x+ow/2,GY+2,h,false)}catch(e){return false}}
// ---------- WO-DC-W2-QA-GAME: Skins API for the Dress-Up data-t="s" Skins tab (vis.js / index.html) ----------
// skinUnlocked accepts a SKINS entry or an id string. skinOwned: starters, earned-and-recorded, or requirement met now.
function skinById(id){if(id&&typeof id==='object')return id;return SKINS.find(q=>q.id===id)||null}
const _skinUnlockedQA=skinUnlocked;
skinUnlocked=function(s,st){const e=skinById(s);return e?_skinUnlockedQA(e,st):false};
function skinOwned(id){const s=skinById(id);if(!s)return false;if(s.tier==='Starter')return true;return SK.owned().includes(s.id)||skinUnlocked(s)}
// wearSkin(id): equip an owned skin; wearing it again (or passing a starter / null) takes it off. Saved to localStorage 'dinoColossus_SkinWorn'.
function wearSkin(id){const s=skinById(id);let next=null;
 if(s&&s.tier!=='Starter'&&skinOwned(s.id)&&skinSavedId()!==s.id)next=s.id;
 try{if(next){LS.dinoColossus_SkinWorn=next;const own=SK.owned();if(!own.includes(next)){own.push(next);LS.dinoColossus_SkinsOwned=JSON.stringify(own)}}else delete LS.dinoColossus_SkinWorn}catch(e){}
 try{skinCheck()}catch(e){}
 return skinWorn()}
function skinsList(){let own=[];try{own=skinCheck()}catch(e){own=SK.owned()}const worn=skinWorn();
 return SKINS.map(s=>({n:s.n,id:s.id,name:s.name,tier:s.tier,starter:s.tier==='Starter',owned:s.tier==='Starter'||own.includes(s.id)||skinUnlocked(s),worn:worn?worn.id===s.id:s.tier==='Starter'&&s.id===DINOS[clampPick(pick)].n.toLowerCase()}))}
if(typeof window!=='undefined'){window.SKINS=SKINS;window.skinWorn=skinWorn;window.wearSkin=wearSkin;window.skinUnlocked=skinUnlocked;window.skinOwned=skinOwned;window.skinsList=skinsList}

// ---- WO-DC-V32-HUMANS-SPIT-DANGER (Jeremy t2983u): clear spit-out dangers in every normal section ----
// Spiky prehistoric thorn/cactus clusters (always sharp) + fiery geyser/ember vents (telegraphed: quiet -> rumble/smoke -> fire column).
// Touching one while carrying humans makes the dino spit them forward out of its mouth (hurt -> dropLoad). Both are low and easy to jump, even with a quick tap.
const HAZ_OFF=new Set(['bonus','boss','arena','finale','parachute']);
function haz32Off(){return !!(G.inBonus||G.boss||G.arena||(G.finale&&G.finale.active)||(G.parachuteGame&&G.parachuteGame.active))}
function spawnHaz32(sec,grounds){if(!sec||!grounds)return;if(!G.haz)G.haz=[];if(G.haz.some(h=>h.sec===sec.n))return;
 const end=sec.x0+sec.L,vol=G.vols.find(v=>v.end&&v.sec===sec.n),vx=vol?vol.x:end-T*9;
 const obs=G.solids.filter(s=>['log','stump','pillar','p','q','brick','cr'].includes(s.k));
 const pits=sec.pits||[];
 const cand=grounds.filter(g=>g.top>=GY-1&&g.w>=T*4&&g.x>=sec.x0+(sec.n===1?T*14:T*9)&&g.x+g.w<=vx-T*2
   &&!obs.some(o=>o.x+o.w>g.x+T&&o.x<g.x+g.w-T)
   &&!pits.some(q=>Math.abs(q.x+q.w/2-(g.x+g.w/2))<T*2+q.w/2+g.w/2)).sort((a,b)=>a.x-b.x);
 const want=9,kinds=['thorn','geyser','thorn','geyser','thorn'],placed=[];
 const put=(g,k)=>{const w=k==='thorn'?44:30;let x=g.x+g.w/2-w/2;
  // keep clear of people-snack plants and star coins by nudging within the ground piece
  for(const dx of [0,-T,-2*T,T,2*T]){const xx=g.x+g.w/2-w/2+dx;if(xx>=g.x+6&&xx+w<=g.x+g.w-6&&!(G.plants||[]).some(p=>Math.abs(p.x-xx-w/2)<26)&&!(G.starCoins||[]).some(c=>Math.abs(c.x-xx-w/2)<26)){x=xx;break}}
  if(placed.some(q=>Math.abs(q.x+q.w/2-(x+w/2))<T*5))return false;
  const h={k,x,w,sec:sec.n,top:GY,ph:RI(0,199),v:RI(0,2)};placed.push(h);G.haz.push(h);return true};
 for(let i=0;i<want&&cand.length;i++){const a=Math.floor(i*cand.length/want),b=Math.max(a+1,Math.floor((i+1)*cand.length/want));
  for(let j=a;j<b&&j<cand.length;j++){if(put(cand[j],kinds[i]))break}}
 // guarantee both kinds and at least 3 dangers even in awkward layouts
 const mine=()=>G.haz.filter(h=>h.sec===sec.n);
 for(const k of ['thorn','geyser'])if(!mine().some(h=>h.k===k)){const alt=grounds.filter(g=>g.top>=GY-1&&g.w>=T*3&&g.x>=sec.x0+T*8&&g.x+g.w<=vx-T).sort((a,b)=>a.x-b.x);for(const g of alt){if(put(g,k))break}}
 sec.haz=mine().length}
// geyser cycle (frames): 0-109 quiet, 110-149 rumble warning (smoke + glow), 150-189 fire column, 190-199 settle
function geyserPhase(h){const t=((G.el*60|0)+h.ph)%200;return t<110?0:t<150?1:t<190?2:3}
function geyserWarnLeft(h){const t=((G.el*60|0)+h.ph)%200;return t<150?150-t:0}
function updHaz32(d){if(!G.haz||!G.haz.length||haz32Off())return;
 for(const h of G.haz){if(h.x>G.camX+VW+60||h.x+h.w<G.camX-60)continue;
  let box=null;
  if(h.k==='thorn')box={x:h.x+5,y:GY-21,w:h.w-10,h:21};
  else{const ph=geyserPhase(h);if(ph===1&&(G.el*60|0)%6===0)G.smoke.push({x:h.x+h.w/2+R(-6,6),y:GY-10,vx:R(-.4,.4),vy:R(-1.4,-.7),r:R(5,8),l:.6});
   if(ph===2){box={x:h.x+6,y:GY-50,w:h.w-12,h:50};if((G.el*60|0)%3===0)G.parts.push({x:h.x+h.w/2+R(-8,8),y:GY-R(10,46),vx:R(-.8,.8),vy:R(-2.5,-1),l:.5,r:R(2,4),c:pickA(['#ff6d00','#ffab40','#ffd54f'])})}}
  if(box&&!G.hit&&!(G.safeT>0)&&ov(d,box)){const had=G.belly;hurt(h.k==='thorn'?'Ouch! Spiky thorns!':'Ouch! Hot geyser!');if(had&&!G.belly)G.d.vy=Math.min(G.d.vy,-6);break}}}
function drawHaz32(){if(!G.haz||!G.haz.length||haz32Off())return;const ctx2=ctx;
 for(const h of G.haz){if(h.x>G.camX+VW+40||h.x+h.w<G.camX-40)continue;const x=Math.round(h.x),w=h.w;
  // ground shadow (depth)
  ctx2.fillStyle='rgba(0,0,0,.22)';ctx2.beginPath();ctx2.ellipse(x+w/2+3,GY+1,w*.6,4,0,0,7);ctx2.fill();
  if(h.k==='thorn'){
   // dry earth mound
   ctx2.fillStyle='#6d4c2f';ctx2.beginPath();ctx2.ellipse(x+w/2,GY,w*.52,6,0,Math.PI,0);ctx2.fill();
   ctx2.fillStyle='#8a6440';ctx2.beginPath();ctx2.ellipse(x+w/2-2,GY-1,w*.42,4,0,Math.PI,0);ctx2.fill();
   const n=4,cols=h.v===1?['#3f6b2a','#5d8a36','#86ad4e']:['#4a5a2a','#6b7d34','#93a34a'];
   for(let i=0;i<n;i++){const cx=x+6+i*(w-12)/(n-1),hh=(i===1||i===2?26:20)+(h.v===2&&i===2?2:0),bw=i===1||i===2?6:5;
    // tapered spiky stem: dark outline, mid body, lit left edge
    ctx2.fillStyle='#24300f';ctx2.beginPath();ctx2.moveTo(cx-bw-1,GY);ctx2.lineTo(cx,GY-hh-2);ctx2.lineTo(cx+bw+1,GY);ctx2.closePath();ctx2.fill();
    ctx2.fillStyle=cols[1];ctx2.beginPath();ctx2.moveTo(cx-bw,GY);ctx2.lineTo(cx,GY-hh);ctx2.lineTo(cx+bw,GY);ctx2.closePath();ctx2.fill();
    ctx2.fillStyle=cols[2];ctx2.beginPath();ctx2.moveTo(cx-bw+1,GY-1);ctx2.lineTo(cx-.5,GY-hh+3);ctx2.lineTo(cx-.5,GY-1);ctx2.closePath();ctx2.fill();
    ctx2.fillStyle=cols[0];ctx2.fillRect(Math.round(cx+.5),GY-hh+6,1.5,hh-7);
    // side thorns
    ctx2.fillStyle='#e8dcb0';for(const [ty,sd] of [[.35,-1],[.55,1],[.75,-1]]){const yy=GY-hh*ty,bx=cx+sd*bw*(1-ty);ctx2.beginPath();ctx2.moveTo(bx,yy-2);ctx2.lineTo(bx+sd*6,yy-5);ctx2.lineTo(bx+sd*1,yy+2);ctx2.closePath();ctx2.fill()}
    ctx2.fillStyle='#f3ead0';ctx2.beginPath();ctx2.moveTo(cx-1.5,GY-hh+3);ctx2.lineTo(cx,GY-hh-3);ctx2.lineTo(cx+1.5,GY-hh+3);ctx2.closePath();ctx2.fill()}
  }else{const ph=geyserPhase(h),cx=x+w/2;
   // rocky vent mound
   ctx2.fillStyle='#3e342c';ctx2.beginPath();ctx2.moveTo(x-2,GY);ctx2.quadraticCurveTo(x+2,GY-13,cx-6,GY-14);ctx2.lineTo(cx+6,GY-14);ctx2.quadraticCurveTo(x+w-2,GY-13,x+w+2,GY);ctx2.closePath();ctx2.fill();
   ctx2.fillStyle='#5d5046';ctx2.beginPath();ctx2.moveTo(x+1,GY);ctx2.quadraticCurveTo(x+4,GY-11,cx-6,GY-12);ctx2.lineTo(cx,GY-12);ctx2.lineTo(cx,GY);ctx2.closePath();ctx2.fill();
   ctx2.fillStyle='#1b1410';ctx2.beginPath();ctx2.ellipse(cx,GY-13,7,3,0,0,7);ctx2.fill();
   const glow=ph===0?.35:ph===1?.55+.4*Math.abs(Math.sin(G.el*18)):ph===2?1:.5;
   ctx2.fillStyle='rgba(255,109,0,'+glow*.8+')';ctx2.beginPath();ctx2.ellipse(cx,GY-13,5,2.2,0,0,7);ctx2.fill();
   if(ph===1){ctx2.fillStyle='rgba(255,171,64,.85)';for(let i=0;i<3;i++){const a=G.el*9+i*2.1;ctx2.beginPath();ctx2.arc(Math.round(cx+Math.cos(a)*5),Math.round(GY-17-((G.el*40+i*7)%10)),1.4,0,6.2832);ctx2.fill()}}
   if(ph===2){const t=((G.el*60|0)+h.ph)%200,k=Math.min(1,(t-150)/6,(190-t)/6+.2),H=54*k,fl=Math.sin(G.el*40)*2;
    const flame=(wd,hh,col)=>{ctx2.fillStyle=col;ctx2.beginPath();ctx2.moveTo(cx-wd,GY-13);ctx2.quadraticCurveTo(cx-wd*.9,GY-13-hh*.6,cx+fl,GY-13-hh);ctx2.quadraticCurveTo(cx+wd*.9,GY-13-hh*.6,cx+wd,GY-13);ctx2.closePath();ctx2.fill()};
    flame(12,H,'rgba(191,54,12,.85)');flame(8.5,H*.82,'#ff6d00');flame(5,H*.6,'#ffb300');flame(2.5,H*.38,'#fff59d')}
  }}}
{const _updH=update;update=function(){const r=_updH.apply(this,arguments);if(G.d)updHaz32(G.d);return r}}
