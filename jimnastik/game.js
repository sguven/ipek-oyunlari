'use strict';
const $=id=>document.getElementById(id);
const {INK,Actor,Stop,MOVES,ORDER,P}=Rig,{T,allLines}=Lines;
const st=(w=5)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svg=(inner,vb='0 0 100 100')=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const starPts=(x,y,R,r)=>Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;return (x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)}).join(' ');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick1=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const ICON={
  home:svg(`<path d="M14 50 L50 18 L86 50" fill="none" ${st(9)}/><path d="M26 46 V84 H74 V46" fill="#fff" ${st(8)}/><rect x="42" y="60" width="16" height="24" fill="${INK}"/>`),
  grid:svg([[16,16],[56,16],[16,56],[56,56]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="28" height="28" rx="7" fill="${['#ff7eb6','#ffcb3d','#5fd3b5','#7cc8ff'][i]}" ${st(6)}/>`).join('')),
  speaker:svg(`<path d="M16 38 H34 L58 18 V82 L34 62 H16 Z" fill="${INK}"/><path d="M70 34 Q80 50 70 66 M78 24 Q94 50 78 76" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  mute:svg(`<path d="M16 38 H34 L58 18 V82 L34 62 H16 Z" fill="${INK}"/><path d="M70 38 L90 62 M90 38 L70 62" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`),
  star:svg(`<polygon points="${starPts(50,52,44,19)}" fill="#ffcb3d" ${st(6)}/>`),starOff:svg(`<polygon points="${starPts(50,52,44,19)}" fill="#fff" fill-opacity=".7" ${st(6)}/>`),
  go:svg(`<path d="M14 50 H80 M54 22 L84 50 L54 78" fill="none" ${st(13)}/>`),play:svg(`<path d="M28 16 L84 50 L28 84Z" fill="${INK}" ${st(6)}/>`),
  again:svg(`<path d="M74 34 A30 30 0 1 0 80 56" fill="none" ${st(11)}/><path d="M60 30 L80 32 L78 12" fill="none" ${st(11)}/>`),
  jump:svg(`<path d="M50 78 V20 M24 44 L50 16 L76 44" fill="none" ${st(13)}/><path d="M16 90 H84" ${st(9)}/>`),
  press:svg(`<circle cx="50" cy="34" r="22" fill="none" ${st(6)} stroke-dasharray="6 11"/><path d="M42 92 Q24 78 26 62 Q28 54 36 58 L42 63 V34 Q42 26 50 26 Q58 26 58 34 V54 Q74 52 80 62 Q84 82 70 94Z" fill="#fff" ${st(5)}/>`),
  hand:svg(`<path d="M42 96 Q20 76 22 58 Q24 48 33 52 L40 60 V16 Q40 7 48 7 Q56 7 56 16 V44 Q64 40 70 46 Q78 43 82 51 Q91 51 91 62 V76 Q91 92 74 98Z" fill="#fff" ${st(5)}/><path d="M56 46 V60 M70 48 V62 M82 54 V66" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,'0 0 100 104'),
  shapes:svg(`<circle cx="30" cy="32" r="19" fill="#7cc8ff" ${st(6)}/><rect x="56" y="14" width="34" height="34" rx="4" fill="#ff7eb6" ${st(6)}/><path d="M50 56 L76 92 H24Z" fill="#ffcb3d" ${st(6)}/>`),
  cols:svg(['#ff5a5a','#ffd93d','#4aa8ff'].map((c,i)=>`<circle cx="${[30,70,50][i]}" cy="${[34,34,68][i]}" r="19" fill="${c}" ${st(6)}/>`).join('')),
  shadow:svg(`<ellipse cx="50" cy="82" rx="36" ry="9" fill="#b9add2"/><path d="M50 40 V62 M50 44 L22 34 M50 44 L78 34 M50 60 L30 80 M50 60 L70 80" ${st(12)}/><circle cx="50" cy="24" r="14" fill="${INK}"/>`),
  body:svg(`<path d="M42 92 Q24 78 26 62 Q28 54 36 58 L42 63 V24 Q42 16 50 16 Q58 16 58 24 V50 Q74 48 80 60 Q84 82 70 94Z" fill="#f6cfae" ${st(6)}/>`),
  medal:svg(`<path d="M28 8 L46 48 M72 8 L54 48" ${st(20)}/><path d="M28 8 L46 48 M72 8 L54 48" stroke="#ff5a8a" stroke-width="11"/><circle cx="50" cy="64" r="26" fill="#ffcb3d" ${st(6)}/><polygon points="${starPts(50,65,15,6.5)}" fill="#fff"/>`),
  plus:svg(`<path d="M50 18 V82 M18 50 H82" ${st(14)}/>`)
};
const STATIONS=[
  {id:'warm',c:'#ffe0b8',art:'star',bdg:ICON.body,moves:['tiptoe','star'],wall:['#ffe9c9','#fff6e6']},
  {id:'mat',c:'#ffd1dc',art:'roll',bdg:ICON.cols,moves:['roll'],wall:['#ffd3e3','#fff0f5']},
  {id:'beam',c:'#cfe6ff',art:'flamingo',bdg:'1·2·3',moves:['flamingo','plane'],wall:['#cde6ff','#eef7ff']},
  {id:'tramp',c:'#c9f2df',art:'tuck',bdg:'5',moves:['tuck'],wall:['#c6f0de','#effbf5']},
  {id:'stretch',c:'#e4d8ff',art:'butterfly',bdg:ICON.shadow,moves:['butterfly','table','cat'],wall:['#ded0ff','#f6f1ff']},
  {id:'ribbon',c:'#fff0ad',art:'spin',bdg:ICON.shapes,moves:['spin'],wall:['#fff0b8','#fffaf0']},
  {id:'show',c:'#ffc4ee',art:'wheel',bdg:ICON.medal,moves:['wheel','salute'],wall:['#d9a5f0','#ffd9f1'],show:true},
  {id:'free',c:'#ffd9b0',art:'salute',bdg:ICON.plus,moves:[],wall:['#a9b4ff','#ffd9f1'],show:true}
];
const COL={red:'#ff5a5a',blue:'#4aa8ff',yellow:'#ffd93d',green:'#4cd17a',purple:'#a66bff',orange:'#ff9f43'};

/* ---------- state ---------- */
const KEY='jimnastik-v1';
const S={lang:'en',sound:true,st:{},learned:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
S.lang=new URLSearchParams(location.search).get('lang')==='tr'?'tr':'en'; /* opens in English, or in the language chosen on the home page */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* the texts always follow the current language, also inside a sequence that began before the language was changed */
const LIVE=new Proxy(T,{get:(_,k)=>T[S.lang][k]}),L=()=>LIVE,lvl=id=>S.st[id]||0;
const mvName=id=>L().mv[id][0];

/* ---------- sound: recorded Turkish voice (audio/kadin/*.mp3), device voice for English; tones from Web Audio ---------- */
const VOICE={tr:null,en:null},hasTTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function scoreVoice(v,l){const n=(v.name||'').toLowerCase(),lg=String(v.lang||'').toLowerCase().replace('_','-');let s=0;
  if(/premium|enhanced|gelişmiş|natural|neural|online/.test(n))s+=8;if(/google/.test(n))s+=4;
  if(l==='tr'&&/yelda|emel|filiz|seda/.test(n))s+=3;if(l==='en'&&lg==='en-us')s+=3;if(l==='en'&&/samantha|ava|allison|aria|jenny|zoe|karen|serena/.test(n))s+=2;
  if(/compact|eloquence|grandpa|grandma|bad news|bells|bubbles|cellos|jester|organ|trinoids|whisper|wobble|zarvox|albert|boing|fred|junior|ralph|bahh|hysterical|superstar|good news/.test(n))s-=8;
  return s+(v.default?1:0)}
function loadVoices(){let vs=[];try{vs=speechSynthesis.getVoices()||[]}catch(e){}
  ['tr','en'].forEach(l=>{VOICE[l]=vs.filter(v=>{const g=String(v.lang||'').toLowerCase().replace('_','-');return g===l||g.startsWith(l+'-')}).sort((a,b)=>scoreVoice(b,l)-scoreVoice(a,l))[0]||null})}
if(hasTTS){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices)}catch(e){}}
let AC=null,unlocked=false;
function audioCtx(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();return AC}catch(e){return null}}
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
function unlockAudio(){const a=audioCtx();if(!a)return;if(a.state!=='running')a.resume().catch(()=>{});if(!unlocked){try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);unlocked=true}catch(e){}}}
['pointerdown','pointerup','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();stopMusic()}else if(AC&&AC.state!=='running')AC.resume().catch(()=>{})});
const CLIPS={map:null,voice:'kadin'};
/* recorded clips for the current language: Turkish in audio/<voice>/, English in audio/en/ (manifest "en") */
const clipMap=()=>CLIPS.map?(S.lang==='tr'?CLIPS.map.clips:CLIPS.map.en||{}):{};
const voiceDir=()=>S.lang==='tr'?CLIPS.voice:'en';
/* a line of the other language is never read (it may still be waiting when the language is changed) */
const sameLang=p=>{const t=p.t||p,m=CLIPS.map;return !m||!!clipMap()[t]||!((S.lang==='tr'?m.en:m.clips)||{})[t]};
const clipsReady=fetch('audio/manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(m&&m.clips){CLIPS.map=m;if(m.voices&&m.voices.length)CLIPS.voice=m.voices[0]}}).catch(()=>{});
const clipBufs={};
function clipBuf(id){const a=audioCtx(),k=voiceDir()+'/'+id;if(!a)return Promise.reject(new Error('no audio'));
  if(!clipBufs[k]){clipBufs[k]=fetch('audio/'+k+'.mp3').then(r=>{if(!r.ok)throw new Error('missing');return r.arrayBuffer()}).then(b=>new Promise((y,n)=>a.decodeAudioData(b,y,n)));clipBufs[k].catch(()=>{delete clipBufs[k]})}return clipBufs[k]}
let sayGen=0,clipSrc=null,speaking=false;
function hush(){sayGen++;speaking=false;try{clipSrc&&clipSrc.stop()}catch(e){}clipSrc=null;try{speechSynthesis.cancel()}catch(e){}}
let rate=1; /* the tests play faster */
const later=ms=>new Promise(r=>setTimeout(r,ms/rate));
const readTime=t=>Math.min(3600,500+t.length*52);
async function playBuf(buf,g){if(rate>1)return later(300);const a=audioCtx();if(a&&a.state!=='running')await Promise.race([a.resume().catch(()=>{}),later(500)]);if(!a||a.state!=='running')return later(readTime(''));if(g!==sayGen)return;
  await Promise.race([new Promise(res=>{const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);s.onended=res;clipSrc=s;try{s.start()}catch(e){res()}}),later(buf.duration*1000+700)])}
function speakTTS(t,g){return new Promise(res=>{const v=VOICE[S.lang];if(!hasTTS||!v||g!==sayGen)return later(readTime(t)).then(res);
  try{const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.92;u.pitch=1.15;u.onend=res;u.onerror=res;speechSynthesis.speak(u)}catch(e){res()}setTimeout(res,1500+t.length*85)})}
/* says the sentences one after another and resolves when done, or as soon as something newer is said */
async function say(...ts){
  hush();const g=sayGen;await clipsReady;const parts=ts.flat().filter(Boolean).filter(sameLang);
  const loads=parts.map(p=>{if(!S.sound)return null;const id=clipMap()[p];if(!id)return null;const b=clipBuf(id);b.catch(()=>{});return b});
  for(let i=0;i<parts.length;i++){if(g!==sayGen)return;caption(parts[i]);let b=null;if(loads[i]){try{b=await loads[i]}catch(e){}}if(g!==sayGen)return;
    if(!S.sound)await later(readTime(parts[i]));else{speaking=true;if(b)await playBuf(b,g);else await speakTTS(parts[i],g);if(g===sayGen)speaking=false}
    if(i<parts.length-1)await later(130)}
}
function caption(t){$('cap').hidden=!t;$('cap').textContent=t||''}
function tone(f,d,t0=0,type='triangle',vol=.16,f2){if(!S.sound)return;const a=audioCtx();if(!a)return;try{const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
const NOTE=[523,587,659,698,784,880,988,1047,1175,1319];
const SFX={ding:()=>[523,659,784].forEach((f,i)=>tone(f,.25,i*.09)),pick:()=>tone(660,.12,0,'sine',.14),soft:()=>tone(440,.14,0,'sine',.09),note:i=>tone(NOTE[i%10],.4,0,'sine',.13),
  whoosh:()=>tone(300,.32,0,'sine',.07,760),boing:()=>tone(180,.34,0,'sine',.2,520),land:()=>tone(150,.14,0,'sine',.16,80),yay:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.28,i*.12)),
  clap:()=>{const a=audioCtx();if(!S.sound||!a)return;for(let i=0;i<26;i++){const t=a.currentTime+i*.075+Math.random()*.05,n=a.sampleRate*.03|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let k=0;k<n;k++)d[k]=(Math.random()*2-1)*(1-k/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1300+Math.random()*900;g.gain.value=.16;s.buffer=b;s.connect(f).connect(g).connect(a.destination);s.start(t)}}};
let musT=null;
function music(){stopMusic();const m=[0,2,4,2,5,4,2,4, 1,3,5,3,6,5,3,1],b=[262,262,349,392];let i=0;const f=()=>{tone(NOTE[m[i%16]],.24,0,'triangle',.05);if(i%4===0)tone(b[(i/4|0)%4]/2,.5,0,'sine',.08);i++};f();musT=setInterval(f,250)}
function stopMusic(){clearInterval(musT);musT=null}

/* ---------- confetti ---------- */
const fx=$('fx'),fc=fx.getContext('2d');let bits=[];
const CC=['#ff5a8a','#ffcb3d','#5fd3b5','#7cc8ff','#c79bff','#ff9f40'];
function burst(x,y,kind,n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)n=Math.min(n,6);for(let i=0;i<n;i++){const a=Math.random()*6.28,s=kind==='confetti'?4+Math.random()*7:1.5+Math.random()*3.5;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(kind==='confetti'?6:1),g:kind==='confetti'?.22:.06,life:kind==='confetti'?1800:1000,age:0,kind,r:5+Math.random()*6,c:CC[i%6],rot:a,vr:(Math.random()-.5)*.3})}}
function drawBits(dt){if(!bits.length&&!fc.dirty)return;fc.clearRect(0,0,innerWidth,innerHeight);fc.dirty=bits.length>0;const f=dt/16.7;bits=bits.filter(p=>(p.age+=dt)<p.life);
  for(const p of bits){p.x+=p.vx*f;p.y+=p.vy*f;p.vy+=p.g*f;p.rot+=p.vr*f;fc.globalAlpha=Math.max(0,1-p.age/p.life);if(p.kind==='confetti'){fc.save();fc.translate(p.x,p.y);fc.rotate(p.rot);fc.fillStyle=p.c;fc.fillRect(-p.r,-p.r*.5,p.r*2,p.r);fc.restore()}else{Rig.star(fc,p.x,p.y,p.r+3);fc.fillStyle='#ffcb3d';fc.fill();fc.lineWidth=2;fc.strokeStyle=INK;fc.stroke()}}fc.globalAlpha=1}
const party=()=>{SFX.yay();joy=1;const n=gen;[0,600,1200].forEach((t,i)=>setTimeout(()=>{if(n===gen)burst(innerWidth*[.5,.25,.75][i],innerHeight*.3,'confetti',[70,40,40][i])},t))};

/* ---------- the hall on screen ---------- */
const gym=$('gym'),gx=gym.getContext('2d');
let W=0,H=0,dpr=1,cam={ox:0,fy:0,k:1},wall=['#ffd3e3','#fff3ea'],scene=null,cur=null,joy=0,talk=0,camOf=null,camW=0;
const A=new Actor();
function layout(){
  dpr=Math.min(2,window.devicePixelRatio||1);if(W!==innerWidth||H!==innerHeight||gym.width!==innerWidth*dpr){W=innerWidth;H=innerHeight;gym.width=fx.width=W*dpr;gym.height=fx.height=H*dpr;fc.setTransform(dpr,0,0,dpr,0,0)}
  if(!cur){cam={ox:W/2,fy:H*.8,k:Math.max(1.6,Math.min(W/260,H/190))};return}
  const r=$('stage').getBoundingClientRect(),tr=$('tray').getBoundingClientRect(),nw=(scene&&scene.w)||215,nh=(scene&&scene.h)||128,cu=$('cue').hidden?0:$('cue').getBoundingClientRect().bottom-r.top+6,top=scene&&scene.top===0?0:Math.max(50,cu);
  const k1=Math.min(r.width/nw,(r.height-top)/nh,4.6),same=camOf===cur&&camW===W&&Math.abs(k1-cam.k)>.02,k=same?cam.k+(k1-cam.k)*.22:k1,bot=r.bottom-14*k;camOf=cur;camW=W;/* the camera glides when the picture needs more or less room */
  cam={ox:r.left+r.width/2+((scene&&scene.dx)||0)*r.width,fy:bot,k};
}
const toScr=(x,y)=>({x:cam.ox+x*cam.k,y:cam.fy+y*cam.k}),toWorld=(x,y)=>({x:(x-cam.ox)/cam.k,y:(y-cam.fy)/cam.k});
/* joints of İpek as drawn now, in world units */
function joints(){const v=A.vis,j=Rig.solve(v),dy=-Rig.low(j)-v.lift+A.base,o={};for(const k in j)o[k]={x:A.x+j[k].x*A.flip,y:j[k].y+dy};return o}
let last=0;
function frame(t){
  const dt=Math.min(50,t-last||16);last=t;requestAnimationFrame(frame);
  if(!document.hidden){layout();
    talk+=((speaking?.35+.65*Math.abs(Math.sin(t/85)*Math.sin(t/133)):0)-talk)*.4;joy=Math.max(0,joy-dt/3200);
    if(scene&&scene.tick)scene.tick(dt);A.tick(dt);
    gx.setTransform(dpr,0,0,dpr,0,0);Hall.hall(gx,W,H,cam.ox,cam.fy,cam.k,wall,dpr,cur&&cur.show);
    if(cur){gx.save();gx.translate(cam.ox,cam.fy);gx.scale(cam.k,cam.k);
      const half=Math.min($('stage').clientWidth/cam.k/2,150),cx=scene&&scene.cat!=null?scene.cat:Math.min(half-21,92);
      if(cur.show)Hall.toys(gx,-half-10,half+10,-31,{t,joy});
      Hall.rr(gx,cx-18,-27,36,15,4);Hall.fs(gx,'#7cc8ff',1.6);Hall.bade(gx,cx,-27,.72,{t,talk,joy});
      if(scene&&scene.back)scene.back(gx,t);
      const lf=A.vis.lift||0,sy=A.base;gx.beginPath();gx.ellipse(A.x,sy+1.5,Math.max(8,24-lf*.25),Math.max(1.5,4-lf*.05),0,0,7);gx.fillStyle='rgba(59,42,92,.2)';gx.fill();
      A.draw(gx,1);
      if(A.medal){const j=joints(),c={x:(j.chest.x+j.mid.x)/2,y:(j.chest.y+j.mid.y)/2};gx.beginPath();gx.moveTo(j.neck.x-6,j.neck.y+4);gx.lineTo(c.x,c.y);gx.lineTo(j.neck.x+6,j.neck.y+4);gx.lineWidth=3;gx.strokeStyle='#ff5a8a';gx.stroke();gx.beginPath();gx.arc(c.x,c.y+2,6,0,7);Hall.fs(gx,'#ffcb3d',1.6);Rig.star(gx,c.x,c.y+2,3.4);gx.fillStyle='#fff';gx.fill()}
      if(scene&&scene.front)scene.front(gx,t);
      gx.restore()}
    drawBits(dt);
  }
}

/* ---------- flow: a station is a list of steps; leaving or skipping a step stops everything the step was doing ---------- */
let gen=0,steps=[],si=0,q=null,hintT=null,idleN=0;
const ok=async p=>{const g=gen,r=await p;if(g!==gen)throw new Stop();return r};
const wait=ms=>ok(later(ms));
const speak=(...t)=>ok(say(...t));
const safe=p=>p.catch(e=>{if(!(e instanceof Stop))throw e});
addEventListener('unhandledrejection',e=>{if(e.reason instanceof Stop)e.preventDefault()});
/* İpek does something on the side, replacing what she was doing */
const act=f=>{A.halt();return safe(f())};
function clearStep(){gen++;A.halt();hush();clearTimeout(hintT);hideHand();q=null;stopMusic();setTray('');setCue('');caption('');A.smile=0}
function runStep(i){clearStep();si=i;if(!steps[i])return;safe(steps[i]()).then(()=>{},e=>{console.error(e)})}
const nextStep=()=>runStep(si+1);
function setTray(h,cls=''){$('tray').className='tray '+cls;$('tray').innerHTML=h}
function setCue(h){$('cue').hidden=!h;$('cue').innerHTML=h}
const moveCard=(id,x='')=>`<button class="opt${x}" data-key="${id}" aria-label="${mvName(id)}"><canvas data-mv="${id}"></canvas></button>`;
function drawCards(root){root.querySelectorAll('canvas[data-mv]').forEach(c=>Rig.still(c,c.dataset.mv,{size:220,noShadow:true,sil:c.dataset.sil||undefined}))}
/* a question: the promise resolves when the right key is given; anything else is named and the question is asked again */
function ask(o){return new Promise(res=>{q={tries:0,...o,res};idleN=0;safe(speak(...q.lines()));armHint()})}
async function answer(key,el){
  if(!q||q.busy)return;idleN=0;armHint();const z=q;
  if(key===z.want){z.busy=true;clearTimeout(hintT);hideHand();SFX.ding();joy=.6;q=null;z.res(el);return}
  z.tries++;SFX.soft();if(el&&el.classList){el.classList.remove('wig');void el.offsetWidth;el.classList.add('wig','tried')}
  if(z.wrong){const g=gen;await safe(z.wrong(key));if(g!==gen||q!==z)return}
  if(z.tries>=2&&q===z)point();
}
function cards(html,cls){setTray(html,cls);drawCards($('tray'));$('tray').querySelectorAll('.opt').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio();answer(b.dataset.key,b)}))}
function armHint(){clearTimeout(hintT);const z=q;if(!z)return;hintT=setTimeout(()=>{if(q!==z||z.busy)return;idleN++;safe(speak(...z.lines()));if(idleN>=2||z.easy)point();armHint()},9500)}
let handA=null;
function hideHand(){if(handA){try{handA.cancel()}catch(e){}handA=null}$('hand').style.opacity=0}
function point(){
  if(!q)return;const c=q.target?q.target():(()=>{const b=$('tray').querySelector(`[data-key="${q.want}"]`);if(!b)return null;const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})();if(!c)return;
  hideHand();const h=$('hand'),w=h.getBoundingClientRect().width||70;if(!h.animate)return;const f=p=>`translate(${p.x-w*.48}px,${p.y-w*.07}px)`;
  handA=h.animate([{transform:f({x:c.x,y:c.y+60}),opacity:0},{transform:f(c),opacity:1,offset:.4},{transform:f(c)+' scale(.9)',opacity:1,offset:.6},{transform:f(c),opacity:0}],{duration:1600,iterations:2});handA.onfinish=hideHand}
function popNum(n,x,y){const d=document.createElement('div');d.className='num';d.textContent=n;const r=$('stage').getBoundingClientRect();d.style.left=x+'px';d.style.top=Math.max(r.top+90,y)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1150)}
const besideHead=()=>{const h=joints().head;return toScr(h.x-38,h.y)};
function count(i,tray){const c=besideHead();popNum(i,c.x,c.y);SFX.note(i-1);say(L().num(L().n[i-1]))}
const praise=()=>pick1(L().good);
const sfx={whoosh:SFX.whoosh,land:SFX.land};
const goBtn=(icon='go',id='goBtn',cls='')=>`<button class="big ${cls}" id="${id}" aria-label="${L().go}">${ICON[icon]}</button>`;

/* ---------- learning a move: watch, listen, then do it together and count ---------- */
const travel={roll:52,wheel:58};
function learn(id,again){return async()=>{
  const l=L(),m=MOVES[id],dx=travel[id]||0;scene={w:dx?230:190,h:id==='tuck'||id==='star'?152:128,back:c=>Hall.mat(c,0,dx?200:120,'#b9a2ff',12)};
  setTray(goBtn());$('goBtn').onclick=()=>{S.learned[id]=true;save();nextStep()};
  await ok(A.to('stand',300,'io',dx?-dx:0));
  const demo=async()=>{for(;;){if(dx&&A.x>0){A.flip=-1}else A.flip=1;await A.to('stand',120);await m.play(A,{...sfx,n:m.hold?2:1,beat:900,dx:dx?dx*2*A.flip:0,turns:id==='roll'?2:1});await A.hold(500)}};
  safe(speak(again?l.remind:l.learn));await wait(again?1500:2200);
  const g=gen,d=safe(demo());await speak(l.name(l.mv[id][0]),l.mv[id][1]);await wait(900);A.halt();await d;
  await ok(A.to('stand',300,'io',dx?-dx:0));A.flip=1;
  await speak(m.adult?l.adult:m.hold?l.youHold:l.youDo);
  const n=m.adult?3:5;
  if(dx){for(let i=1;i<=n;i++){A.flip=A.x>0?-1:1;await ok(m.play(A,{...sfx,n:1,dx:dx*2*A.flip,turns:id==='roll'?2:1,count:()=>count(i)}))}}
  else await ok(m.play(A,{...sfx,n,beat:1150,gap:420,count:i=>count(i)}));
  S.learned[id]=true;save();joy=1;SFX.ding();
  safe(act(()=>A.to('cheer',300,'back')));await speak(praise(),l.press);A.halt();await ok(A.to('stand',300));await wait(4500);nextStep();
}}

/* ---------- 1 warm-up: parts of the body ---------- */
const PARTS={head:j=>[j.head],shoulder:j=>[j.shL,j.shR],hand:j=>[j.haL,j.haR],belly:j=>[{x:(j.mid.x+j.hip.x)/2,y:(j.mid.y+j.hip.y)/2}],knee:j=>[j.knL,j.knR],foot:j=>[j.anL,j.anR]};
const PR={head:17,shoulder:9,hand:11,belly:12,knee:10,foot:11};
async function warmGame(){
  const l=L();let ring=null;scene={w:150,h:126,cat:null,back:c=>Hall.mat(c,0,110,'#ffcb3d',12),front:(c,t)=>{if(!ring)return;const j=joints(),e=(t-ring.t)/1500;if(e>1){ring=null;return}for(const p of PARTS[ring.id](j)){c.beginPath();c.arc(p.x,p.y,PR[ring.id]+3+Math.sin(e*18)*1.6,0,7);c.lineWidth=2.6;c.strokeStyle=`rgba(255,203,61,${1-e*.6})`;c.stroke();c.lineWidth=1;c.strokeStyle=INK;c.globalAlpha=1-e;c.stroke();c.globalAlpha=1}}};
  await ok(A.to('open',400,'io',0));await speak(l.partIntro);
  for(const id of shuffle(Object.keys(PARTS)).slice(0,5)){
    await ok(ask({k:'part',want:id,lines:()=>[L().part[id][0]],target:()=>{const p=PARTS[id](joints())[0];return toScr(p.x,p.y)},
      tap:w=>{const j=joints();let b=null,bd=9;for(const k in PARTS)for(const p of PARTS[k](j)){const d=Math.hypot(p.x-w.x,p.y-w.y)-PR[k];if(d<bd){bd=d;b=k}}if(b){ring={id:b,t:performance.now()};answer(b)}},
      wrong:k=>speak(L().part[k][3],L().part[id][0])}));
    const p=PARTS[id](joints())[0],s=toScr(p.x,p.y);burst(s.x,s.y,'spark',8);A.smile=1;
    const moves={head:()=>A.anim(1400,t=>{A.p.h=Math.sin(t*19)*14}),shoulder:()=>A.anim(1400,t=>{const v=Math.sin(t*25)*16;A.p.aL1=-52-v;A.p.aR1=52+v}),hand:()=>A.anim(1400,t=>{const v=Math.abs(Math.sin(t*12))*34;A.p.aL1=-88;A.p.aR1=88;A.p.aL2=-190-v;A.p.aR2=190+v}),belly:()=>A.anim(1400,t=>{A.p.aL1=-34;A.p.aR1=34;A.p.aL2=66;A.p.aR2=-66;A.p.s1=Math.sin(t*19)*5}),knee:()=>A.anim(1400,t=>{const v=Math.abs(Math.sin(t*9));A.p={...Rig.mix(Rig.full('open'),Rig.full('squat'),v)}}),foot:()=>A.anim(1400,t=>{const v=Math.max(0,Math.sin(t*19));A.p.lR1=8+30*v;A.p.lR2=4-34*v})};
    act(moves[id]);await speak(l.part[id][1],l.part[id][2]);A.smile=0;await wait(700);A.halt();await ok(A.to('open',300));
  }
  nextStep();
}

/* ---------- 2 mats: colours, first and then ---------- */
async function rollTo(x,s=54){const d=x-A.x;A.flip=d<0?-1:1;const n=Math.max(1,Math.round(Math.abs(d)/s));await MOVES.roll.play(A,{...sfx,dx:d,turns:n,ms:700+350*n})}
async function matGame(){
  const l=L(),v=lvl('mat'),n=v?4:3,cs=shuffle(v?Object.keys(COL):['red','blue','yellow','green']).slice(0,n),gap=n===3?72:56,xs=cs.map((_,i)=>(i-(n-1)/2)*gap);let at=n===3?1:0,hop=null;
  scene={w:n*gap+12,h:128,back:(c,t)=>cs.forEach((k,i)=>{c.save();if(hop===k)c.translate(0,Math.sin(t/60)*1);Hall.mat(c,xs[i],gap-7,COL[k],13);c.restore()})};
  await ok(A.to('stand',400,'io',xs[at]));await speak(l.matIntro);
  const one=async(k,lines)=>{const i=cs.indexOf(k);
    await ok(ask({k:'mat',want:k,opts:cs,lines,target:()=>toScr(xs[i],6),tap:w=>{if(w.y<-70||w.y>40)return;let b=0;xs.forEach((x,j)=>{if(Math.abs(x-w.x)<Math.abs(xs[b]-w.x))b=j});answer(cs[b])},wrong:c=>speak(L().matIs(L().col[c]),L().matAsk(L().col[k]))}));
    hop=k;const s=toScr(xs[i],0);burst(s.x,s.y,'spark',8);const r=ok(rollTo(xs[i]));safe(speak(l.matOk(l.col[k])));await r;hop=null;at=i};
  for(let r=0;r<5;r++){const o=shuffle(cs.filter((_,i)=>i!==at));
    if(r<3)await one(o[0],()=>[L().matAsk(L().col[o[0]])]);
    else{await one(o[0],()=>[L().matFirst(L().col[o[0]]),L().matThen(L().col[o[1]])]);await one(o[1],()=>[L().matThen(L().col[o[1]])])}
    await wait(300)}
  A.flip=1;nextStep();
}

/* ---------- 3 beam: the number line, then a long balance ---------- */
async function walk(x,ms=300){const n=Math.max(2,Math.round(Math.abs(x-A.x)/14)),x0=A.x;A.flip=x<x0?-1:1;for(let i=1;i<=n;i++)await A.to(i%2?'step1':'step2',ms,'lin',x0+(x-x0)*i/n);await A.to('stand',220)}
async function beamGame(){
  const l=L(),v=lvl('beam'),first=[1,6,11,16][v<4?v:rnd(0,3)],N=5,sp=42,xs=[...Array(N)].map((_,i)=>(i-2)*sp),shown=[true,false,false,false,false];let now=0;
  const TC=['#ff7eb6','#ffcb3d','#5fd3b5','#7cc8ff','#c79bff'];
  let catX=92;/* the coach strolls to the other end, out of her way */
  scene={w:246,h:150,get cat(){return catX},tick:dt=>{catX+=((A.x>10?-88:92)-catX)*Math.min(1,dt/420)},back:c=>{for(const x of [-78,78]){Hall.rr(c,x-5,-24,10,26,3);Hall.fs(c,'#8e7cc3',1.6);Hall.rr(c,x-15,-1,30,6,3);Hall.fs(c,'#8e7cc3',1.6)}Hall.rr(c,-108,-30,216,24,8);Hall.fs(c,'#e2a565',1.8);Hall.rr(c,-108,-30,216,6,3);Hall.fs(c,'#ffe0b0',1.4);
    xs.forEach((x,i)=>{Hall.rr(c,x-13,-24.5,26,18,6);Hall.fs(c,shown[i]?TC[i]:i===now?'#fff4c2':'#fff',1.5);c.font='700 15px Fredoka,"Trebuchet MS",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const s=shown[i]?String(first+i):i===now?'?':'';if(shown[i]){c.lineWidth=3;c.strokeStyle=INK;c.strokeText(s,x,-14.6);c.fillStyle='#fff'}else c.fillStyle=INK;c.fillText(s,x,-14.6)})}};
  const b0=A.base;A.flip=1;await ok(A.to('bend',250,'io',xs[0]));const bb=b0;await ok(A.jump('tuck',30,600,'bend'));
  await ok(A.anim(260,t=>{A.base=bb+(-30-bb)*t}));await ok(A.to('stand',200));
  await speak(l.beamIntro);count(first);await wait(1100);
  for(let i=1;i<N;i++){now=i;const w=first+i,o=[w];while(o.length<3){const d=Math.max(1,w+rnd(-3,3));if(!o.includes(d)&&d<=20)o.push(d)}
    cards(shuffle(o).map(k=>`<button class="opt" data-key="${k}">${k}</button>`).join(''));
    await ok(ask({k:'next',want:String(w),opts:o.map(String),lines:()=>[L().beamNext],wrong:k=>speak(L().numIs(L().n[k-1]),L().beamNext)}));
    shown[i]=true;now=-1;setTray('');const s=toScr(xs[i],-16);burst(s.x,s.y,'spark',8);SFX.note(i);const p=ok(walk(xs[i]));await speak(l.numOk(l.n[w-1]));await p}
  /* hold: she balances while the finger stays down */
  await wait(200);await ok(A.to('flamingo',500));let held=0,down=false,tm=null;
  setTray(`<button class="big" id="holdBtn" data-key="hold" aria-label="${l.hold}">${ICON.press}</button>`);
  const rings=()=>setCue(`<span class="numeral">${held||0}</span><span class="frame">${[1,2,3,4,5].map(i=>`<i class="${i<=held?'on':''}"></i>`).join('')}</span>`);rings();
  await ok(new Promise(res=>{
    const g=gen,b=$('holdBtn'),step=()=>{if(g!==gen||!down)return;held++;rings();count(held);if(held>=5){down=false;clearTimeout(hintT);q=null;res();return}tm=setTimeout(step,1000/rate)};
    const dn=e=>{e.preventDefault();if(down||held>=5||g!==gen)return;try{b.setPointerCapture(e.pointerId)}catch(x){}down=true;hideHand();clearTimeout(tm);step()},upf=()=>{if(!down)return;down=false;clearTimeout(tm);if(g===gen&&held<5)tm=setTimeout(()=>{if(!down&&g===gen&&held<5)say(L().holdMore)},900/rate)};
    b.addEventListener('pointerdown',dn);['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,upf));b.addEventListener('contextmenu',e=>e.preventDefault());
    q={k:'hold',want:'hold',easy:true,tries:0,lines:()=>[L().holdAsk]};safe(speak(l.holdAsk));armHint()}));
  setTray('');await wait(700);joy=1;safe(speak(l.holdOk));await wait(1500);
  const y=A.base;await ok(A.to('bend',260));SFX.whoosh();await ok(Promise.all([A.jump('star',46,900,'squat'),(async()=>{const t0=performance.now(),g=gen;for(;;){if(g!==gen)return;const t=Math.min(1,(performance.now()-t0)*rate/900);A.base=y*(1-t*t);if(t>=1)return;await later(16)}})()]));A.base=0;SFX.land();
  act(()=>A.to('salute',360,'back'));await speak(l.land);nextStep();
}

/* ---------- 4 trampoline: count the jumps ---------- */
const frameHTML=(n,d)=>`<span class="numeral">${n}</span><span class="frame">${Array.from({length:n<=5?5:10},(_,i)=>`<i class="${i<d?'on':''}${i>=n?' x':''}"></i>`).join('')}</span>`;
async function trampGame(){
  const l=L(),v=Math.min(2,lvl('tramp'));let bed=0,bv=0;
  scene={w:180,h:182,tick:dt=>{const f=dt/16.7;bv+=(-bed*.12-bv*.14)*f;bed+=bv*f;A.base=-22+(A.vis.lift>1?0:bed)},back:c=>{for(const x of [-58,58]){c.beginPath();c.moveTo(x,-20);c.lineTo(x*1.06,4);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle='#8e7cc3';c.stroke()}
    c.beginPath();c.ellipse(0,-20,66,13,0,0,7);Hall.fs(c,'#ff7eb6',2);c.beginPath();c.ellipse(0,-21,54,9.4,0,0,7);Hall.fs(c,'#4b3f72',1.6);c.save();c.beginPath();c.ellipse(0,-21,53,8.6,0,0,7);c.clip();c.beginPath();c.ellipse(A.x,-21+bed,30,6,0,0,7);c.fillStyle=`rgba(255,255,255,${.1+Math.min(.3,Math.abs(bed)*.04)})`;c.fill();c.restore()}};
  const kick=()=>{bv=2.6;SFX.land()};
  await ok(A.to('stand',300,'io',0));
  const hop=async(i,h,loud)=>{SFX.boing();if(loud)count(i);await A.jump(i%2?'tuck':'star',h||42,640,'bend');kick();await A.to('stand',90)};
  const R=[['jump',[[3,5],[5,8],[7,10]][v]],['guess',[[2,3],[3,5],[4,7]][v]],['jump',[[3,5],[5,8],[7,10]][v]],['guess',[[3,5],[4,6],[5,9]][v]]];let prev=0;
  for(const [k,[a,b]] of R){let n=rnd(a,b);if(n===prev)n=n<b?n+1:n-1;prev=n;
    if(k==='jump'){
      let d=0,buf=0,busy=false;setCue(frameHTML(n,0));setTray(`<button class="big" id="jumpBtn" data-key="jump" aria-label="${l.jump}">${ICON.jump}</button>`);
      await ok(new Promise(res=>{const g=gen;
        const go=async()=>{if(busy||d>=n||g!==gen)return;busy=true;d++;hideHand();idleN=0;armHint();setCue(frameHTML(n,d));A.halt();await safe(hop(d,40,true));busy=false;if(g!==gen)return;if(d>=n){clearTimeout(hintT);q=null;res();return}if(buf){buf=0;go()}};
        const tap=()=>{if(busy)buf=1;else go()};
        q={k:'jump',n,want:'jump',easy:true,tries:0,tap,get done(){return d},lines:()=>[L().jumpAsk(L().n[n-1])]};$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();unlockAudio();tap()});safe(speak(...q.lines()));armHint()}));
      setTray('');await wait(500);act(()=>A.to('cheer',300,'back'));joy=.8;await speak(l.jumpOk(l.n[n-1]),praise());A.halt();await ok(A.to('stand',250));setCue('');
    }else{
      await speak(l.guessIntro);const showIt=async loud=>{for(let i=1;i<=n;i++){await ok(hop(i,42,loud));await wait(loud?420:260)}};await showIt(false);
      const o=[n];while(o.length<3){const d=Math.max(1,Math.min(10,n+rnd(-3,3)));if(!o.includes(d))o.push(d)}
      cards(shuffle(o).map(x=>`<button class="opt" data-key="${x}">${x}</button>`).join(''));
      await ok(ask({k:'guess',want:String(n),opts:o.map(String),lines:()=>[L().guessAsk],wrong:async x=>{const z=q;z.busy=true;await speak(L().numIs(L().n[x-1]),L().recount);A.halt();await showIt(true);z.busy=false;await speak(L().guessAsk)}}));
      act(()=>A.to('cheer',300,'back'));await speak(l.guessOk(l.n[n-1]),praise());setTray('');A.halt();await ok(A.to('stand',250))}
  }
  scene.tick=null;A.base=0;nextStep();
}

/* ---------- 5 stretching: which pose, whose shadow ---------- */
async function poseGame(){
  const l=L(),v=lvl('stretch'),mine=['butterfly','table','cat'],all=ORDER.filter(m=>m!=='wheel'&&m!=='salute'&&m!=='spin');
  scene={w:190,h:128,back:c=>Hall.mat(c,0,130,'#5fd3b5',13)};await ok(A.to('stand',300,'io',0));await speak(l.poseIntro);
  const wants=[...shuffle(mine),...shuffle(all.filter(m=>!mine.includes(m))).slice(0,2)];
  for(let r=0;r<5;r++){const w=wants[r],sh=r%2===1,o=shuffle([w,...shuffle(all.filter(m=>m!==w)).slice(0,v?3:2)]);
    setCue(sh?`<canvas class="shadow" data-mv="${w}" data-sil="${INK}"></canvas>`:'');drawCards($('cue'));cards(o.map(m=>moveCard(m)).join(''),o.length>3?'four':'');
    await ok(ask({k:sh?'shadow':'pose',want:w,opts:o,lines:()=>[sh?L().shadowAsk:L().poseAsk(mvName(w))],wrong:m=>speak(L().poseIs(mvName(m)),sh?L().shadowAsk:L().poseAsk(mvName(w)))}));
    A.smile=1;const m=ok(MOVES[w].play(A,{...sfx,n:w==='roll'||w==='tuck'||w==='star'?1:2,beat:850}));await speak(l.poseOk(l.mv[w][0]),praise());await m;A.smile=0;await wait(200)}
  nextStep();
}

/* ---------- 6 ribbon: shapes and numerals drawn with a finger ---------- */
const SHAPE={circle:'M50 4 A46 46 0 1 1 49.9 4',square:'M8 8 H92 V92 H8 Z',tri:'M50 6 L96 90 H4 Z',heart:'M50 26 C42 2 4 4 6 36 C8 62 36 78 50 94 C64 78 92 62 94 36 C96 4 58 2 50 26'};
const DIG={1:'M34 30 L58 8 V94',2:'M22 32 C22 0 78 0 78 32 C78 54 46 70 22 93 H80',3:'M24 22 C34 0 76 2 74 28 C73 44 56 48 46 48 C62 48 80 54 79 72 C78 98 34 102 21 78',5:'M74 8 H32 L28 46 C50 32 80 42 78 68 C76 98 36 100 22 80',6:'M70 12 C40 6 20 40 22 68 C24 100 76 100 77 68 C76 40 34 40 23 66',7:'M20 8 H80 L42 94',8:'M50 47 C22 40 26 6 50 6 C74 6 78 40 50 47 C14 56 16 94 50 94 C84 94 86 56 50 47',9:'M77 32 C76 0 24 0 23 32 C24 60 76 60 77 32 C78 60 66 86 40 94'};
function pathPts(d){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const n=p.getTotalLength(),k=Math.round(n/3),o=[];for(let i=0;i<=k;i++){const a=p.getPointAtLength(n*i/k);o.push({x:a.x-50,y:a.y-50})}return o}
async function ribbonGame(){
  const l=L(),v=lvl('ribbon'),wide=()=>{const r=$('stage').getBoundingClientRect();return r.width>r.height*1.15},RB=['#ff5a8a','#ff9f43','#ffd93d','#4cd17a','#4aa8ff','#a66bff'];
  let cur=null,wob=0;
  const place=()=>{const r=$('stage').getBoundingClientRect(),w=wide(),sz=w?Math.min(r.width*.42,r.height*.74):Math.min(r.width*.62,r.height*.46);return{cx:w?r.left+r.width*.6:r.left+r.width/2,cy:w?r.bottom-r.height*.42:r.top+66+sz/2+8,s:sz/100}};
  const ptS=p=>{const z=place();return{x:z.cx+p.x*z.s,y:z.cy+p.y*z.s}},ptW=p=>{const a=ptS(p);return toWorld(a.x,a.y)};
  scene={w:200,h:250,top:0,cat:null,get dx(){return wide()?-.27:0},back:c=>{Hall.mat(c,0,96,'#ffcb3d',12);if(!cur)return;
      const pt=cur.pts,m=pt.map(ptW),z=place(),w=z.s/cam.k;c.lineCap='round';c.lineJoin='round';const line=(a,b,lw,col,dash)=>{c.beginPath();for(let i=a;i<=b;i++)i===a?c.moveTo(m[i].x,m[i].y):c.lineTo(m[i].x,m[i].y);c.lineWidth=lw;c.strokeStyle=col;c.setLineDash(dash||[]);c.stroke();c.setLineDash([])};
      if(cur.ok&&cur.shape){c.beginPath();m.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.fillStyle='rgba(255,203,61,.45)';c.fill()}
      line(0,m.length-1,19*w,'rgba(59,42,92,.9)');line(0,m.length-1,16*w,'#fffdfb');line(0,m.length-1,1.8*w,'#b9add2',[4*w,5*w])},
    front:(c,t)=>{wob=t;const j=joints(),h={x:j.haR.x,y:j.haR.y};if(!cur){return}
      const z=place(),w=z.s/cam.k,n=cur.i,m=cur.pts.slice(0,n+1).map(ptW),e=m[m.length-1];c.lineCap='round';
      if(n>0){c.beginPath();m.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.lineWidth=13*w;c.strokeStyle=INK;c.stroke();
        for(let i=1;i<m.length;i++){c.beginPath();c.moveTo(m[i-1].x,m[i-1].y);c.lineTo(m[i].x,m[i].y);c.lineWidth=(9.6+Math.sin(i*.6-t/160))*w;c.strokeStyle=RB[(i/5|0)%6];c.stroke()}}
      const sx=h.x+(e.x-h.x)*.22,sy=h.y+(e.y-h.y)*.22;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(sx,sy);c.lineWidth=2.4;c.strokeStyle=INK;c.stroke();
      if(!cur.ok){c.beginPath();c.moveTo(sx,sy);c.bezierCurveTo(sx+Math.sin(t/200)*12,sy-14,e.x+Math.cos(t/230)*14,e.y+16,e.x,e.y);c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.lineWidth=3;c.strokeStyle='#ff5fa2';c.stroke();
        Rig.star(c,e.x,e.y,(15+Math.sin(t/180)*1.6)*w);Hall.fs(c,'#ffd93d',2)}}};
  const look=()=>{const e=ptW(cur.pts[cur.i]),j=joints(),dx=e.x-j.shR.x,dy=e.y-j.shR.y;return Math.atan2(dx,dy)/Math.PI*180};
  await ok(A.to('ribbon',400,'io',0));await speak(l.ribIntro);
  const digs=v?[6,7,8,9]:[1,2,3,5],jobs=shuffle(Object.keys(SHAPE)).slice(0,3).map(s=>({s}));jobs.push({d:pick1(digs)});
  for(const o of jobs){cur={pts:pathPts(o.s?SHAPE[o.s]:DIG[o.d]),i:0,ok:false,shape:!!o.s};const c=cur;let on=false;
    const lines=()=>o.s?[L().shape[o.s][0]]:[L().digAsk(L().n[o.d-1])];
    setCue(o.d?`<span class="numeral">${o.d}</span>`:'');
    await ok(new Promise(res=>{const g=gen;
      const mv=(x,y)=>{if(!on||c.ok||g!==gen)return;const tol=Math.max(30,place().s*15);for(let guard=0;guard<40;guard++){let b=-1,bd=tol;for(let k=c.i+1;k<=Math.min(c.pts.length-1,c.i+7);k++){const p=ptS(c.pts[k]),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=k}}const h=ptS(c.pts[c.i]);if(b<0||bd>=Math.hypot(h.x-x,h.y-y))break;c.i=b;if(c.i%9<2&&c.n!==(c.i/9|0)){c.n=c.i/9|0;SFX.note(c.n%8)}}
        A.p.aR1=look();A.p.aR2=A.p.aR1;idleN=0;if(c.i>=c.pts.length-3){c.i=c.pts.length-1;c.ok=true;clearTimeout(hintT);q=null;res()}};
      q={k:'trace',want:o.s||String(o.d),easy:true,tries:0,lines,pts:()=>c.pts.map(ptS),target:()=>ptS(c.pts[c.i]),down:(x,y)=>{const h=ptS(c.pts[c.i]);if(Math.hypot(h.x-x,h.y-y)<Math.max(56,place().s*26)){on=true;hideHand();mv(x,y);armHint()}else point()},move:mv,up:()=>{on=false}};
      safe(speak(...lines()));armHint()}));
    SFX.ding();joy=.8;const z=place();burst(z.cx,z.cy,'spark',14);A.smile=1;act(()=>MOVES.spin.play(A,{...sfx,n:1}));
    await speak(o.s?l.shape[o.s][1]:l.digOk(l.n[o.d-1]));await wait(500);A.smile=0;cur=null;A.halt();await ok(A.to('ribbon',300))}
  await ok(A.to('stand',200));nextStep();
}

/* ---------- 7 the big show: remember the order ---------- */
const stageMat=(w=170)=>c=>Hall.mat(c,0,w,'#ff9fc8',14);
const perform=(id,o={})=>MOVES[id].play(A,{...sfx,n:id==='tuck'||id==='star'||id==='roll'||id==='spin'||id==='wheel'?1:2,beat:750,...o});
async function centre(id){const d=travel[id];A.flip=1;await A.to('stand',d?350:200,'io',d?-d*.7:0);return d?{dx:d*1.4}:{}}
async function showGame(){
  const l=L(),v=lvl('show'),known=ORDER.filter(m=>S.learned[m]),pool=known.length>=5?known:[...new Set([...known,'star','flamingo','table','butterfly','wheel','plane'])];
  scene={w:215,h:140,back:stageMat(190)};await ok(A.to('salute',400,'back',0));await speak(l.showIntro);
  for(const n of v?[3,4]:[2,3]){const p=shuffle(pool),seq=p.slice(0,n),o=shuffle(p.slice(0,Math.min(n<4?n+1:4,pool.length)));let got=0;
    const slots=now=>{setCue(seq.map((m,i)=>`<span class="slot${i<got?' full':i===now?' now':''}">${i<got?`<canvas data-mv="${m}"></canvas>`:i+1}</span>`).join(''));drawCards($('cue'))};
    const ord=i=>i===n-1?l.last:l.ord[Math.min(i,1)];
    const demo=async()=>{for(let i=0;i<n;i++){slots(i);const x=await ok(centre(seq[i]));const s=say(ord(i),l.name(l.mv[seq[i]][0]));await ok(perform(seq[i],x));await ok(s);await wait(250)}slots(-1);await ok(A.to('stand',300,'io',0))};
    await speak(l.watch);await demo();
    cards(o.map(m=>moveCard(m)).join(''),o.length>3?'four':'');
    for(let i=0;i<n;i++){slots(i);const line=()=>[i===0?L().ask1:i===n-1?L().ask3:L().ask2];
      const el=await ok(ask({k:'seq',want:seq[i],opts:o,lines:line,wrong:async m=>{const z=q;await speak(L().poseIs(mvName(m)));if(z.tries>=2&&z.tries%2===0){z.busy=true;await speak(L().rewatch);const g0=got;got=0;await demo();got=g0;z.busy=false;slots(i)}await speak(...line())}}));
      got=i+1;slots(-1);$('tray').querySelectorAll('.opt').forEach(b=>{b.classList.remove('tried','wig')});if(el)el.classList.add('tried');await speak(l.poseOk(l.mv[seq[i]][0]))}
    setTray('');music();SFX.clap();for(const m of seq){const x=await ok(centre(m));await ok(perform(m,x))}stopMusic();party();SFX.clap();await ok(A.to('salute',350,'back',0));await speak(praise());await ok(A.to('stand',250))}
  A.medal=true;SFX.clap();safe(act(()=>A.to('salute',400,'back')));A.smile=1;party();await speak(l.medal);nextStep();
}

/* ---------- 8 her own show ---------- */
const EASY=['tiptoe','star','butterfly','salute'];/* always open in her own show */
let prog=[];
async function freeGame(){$('mid').classList.add('wide');
  const l=L(),can=m=>S.learned[m]||EASY.includes(m);scene={w:215,h:140,back:stageMat(190)};await ok(A.to('stand',300,'io',0));
  const strip=now=>{setCue([0,1,2,3,4].map(i=>`<button class="slot${prog[i]?' full':''}${i===now?' now':''}" data-i="${i}" aria-label="${prog[i]?mvName(prog[i]):i+1}">${prog[i]?`<canvas data-mv="${prog[i]}"></canvas>`:i+1}</button>`).join(''));drawCards($('cue'));
    $('cue').querySelectorAll('.slot').forEach(b=>b.onclick=()=>{if(now!==undefined||!prog[b.dataset.i])return;SFX.soft();prog.splice(+b.dataset.i,1);strip()})};
  const tray=()=>{setTray(`<button class="big small" id="showBtn" aria-label="${l.go}">${ICON.play}</button>`+[...ORDER].sort((a,b)=>(can(b)?1:0)-(can(a)?1:0)).map(m=>can(m)?moveCard(m):`<button class="opt lock" data-key="${m}" aria-label="${mvName(m)}"><canvas data-mv="${m}" data-sil="#a99cc4"></canvas></button>`).join(''),'many');drawCards($('tray'));
    $('tray').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const m=b.dataset.key;
      if(!can(m)){const g=gen;say(L().locked).then(()=>{if(g===gen){const s=STATIONS.find(x=>x.moves.includes(m));openStation(s.id,m)}});return}
      SFX.pick();if(prog.length<5){prog.push(m);strip()}act(async()=>{A.smile=1;const x=await centre(m);await perform(m,x);A.smile=0;await A.to('stand',200,'io',0)});say(l.name(l.mv[m][0]))});
    $('showBtn').onclick=()=>{if(!prog.length){say(L().free);return}steps=[freeShow,freeGame];runStep(0)}};
  const freeShow=async()=>{strip(-1);SFX.clap();A.smile=1;await ok(A.to('salute',400,'back',0));music();for(let i=0;i<prog.length;i++){strip(i);const m=prog[i],x=await ok(centre(m));say(L().name(mvName(m)));joy=.7;await ok(perform(m,x))}
    stopMusic();party();SFX.clap();act(()=>A.to('salute',350,'back',0));await speak(L().freeEnd);await wait(400);S.st.free=1;save();prog=[];nextStep()};
  strip();tray();
  await speak(l.free);
}

/* ---------- the end of a station ---------- */
async function finish(){
  const l=L(),id=cur.id;S.st[id]=lvl(id)+1;save();chrome();scene={w:190,h:128,back:c=>Hall.mat(c,0,120,cur.show?'#ff9fc8':'#ffcb3d',12)};A.base=0;
  const nx=STATIONS.find(s=>s.id!=='free'&&!lvl(s.id))||STATIONS[(STATIONS.findIndex(s=>s.id===id)+1)%STATIONS.length];
  setCue(`<span style="width:clamp(54px,14vw,84px);display:block">${ICON.star}</span>`);
  setTray(`<button class="big sun small" id="againBtn" aria-label="${l.again}">${ICON.again}</button><button class="big" id="nextBtn" aria-label="${l.sta[nx.id]}">${ICON.go}</button><button class="big small pink" id="mapBtn" aria-label="${l.map}">${ICON.grid}</button>`);
  $('againBtn').onclick=()=>openStation(id);$('nextBtn').onclick=()=>openStation(nx.id);$('mapBtn').onclick=()=>goMap();
  party();A.smile=1;act(async()=>{await A.to('squat',220);await A.jump('star',34,760,'squat');for(;;){await A.to('salute',380,'back');await A.hold(1400);await A.to('open',500);await A.hold(1200)}});
  await wait(300);await speak(l.done,praise());
}

/* ---------- map and station ---------- */
const GAME={warm:warmGame,mat:matGame,beam:beamGame,tramp:trampGame,stretch:poseGame,ribbon:ribbonGame,show:showGame};
function openStation(id,only){$('mid').classList.remove('wide');
  const s=STATIONS.find(x=>x.id===id);clearStep();cur=s;wall=s.wall;scene=null;$('map').hidden=true;$('play').hidden=false;chrome();
  A.medal=false;A.x=0;A.flip=1;A.base=0;A.p=Rig.full('stand');A.raw=null;
  if(id==='free'){prog=[];steps=[freeGame]}
  else{const fresh=s.moves.filter(m=>!S.learned[m]);const ms=only?[only]:fresh.length?fresh:[pick1(s.moves)];steps=[...ms.map(m=>learn(m,!!S.learned[m])),GAME[id],finish]}
  layout();runStep(0);
}
function goMap(first){clearStep();cur=null;scene=null;wall=['#ffd3e3','#fff3ea'];steps=[];$('map').hidden=false;$('play').hidden=true;chrome();if(!first)safe(speak(L().pick))}
function renderMap(){
  const l=L(),nx=STATIONS.find(s=>s.id!=='free'&&!lvl(s.id));
  $('map').setAttribute('aria-label',l.map);
  $('map').innerHTML=STATIONS.map((s,i)=>`<button class="sta${nx===s?' next':''}" data-id="${s.id}" style="--c:${s.c};animation-delay:${i*.04}s"><span class="bdg">${s.bdg}</span>${s.id==='free'?'':`<span class="st" aria-label="${l.stars}: ${Math.min(3,lvl(s.id))}">${[0,1,2].map(k=>k<lvl(s.id)?ICON.star:ICON.starOff).join('')}</span>`}<span class="art"><canvas></canvas></span><b>${l.sta[s.id]}</b></button>`).join('');
  $('map').querySelectorAll('.sta').forEach((b,i)=>{Rig.still(b.querySelector('canvas'),STATIONS[i].art,{size:300,min:100});b.onclick=()=>{SFX.pick();openStation(b.dataset.id)}});
}
function chrome(){
  const l=L();document.documentElement.lang=S.lang;document.title=l.title;$('brand').textContent=l.title;
  $('gamesLink').innerHTML=ICON.home+`<span class="tx">${l.games}</span>`;$('gamesLink').setAttribute('aria-label',l.games);const n=STATIONS.reduce((a,s)=>a+(s.id==='free'?0:lvl(s.id)),0);
  $('stars').innerHTML=ICON.star+`<b>${n}</b>`;$('stars').setAttribute('aria-label',l.stars+': '+n);
  $('soundBtn').innerHTML=(S.sound?ICON.speaker:ICON.mute)+`<span class="tx">${S.sound?l.soundOn:l.soundOff}</span>`;$('soundBtn').setAttribute('aria-label',S.sound?l.soundOn:l.soundOff);
  $('homeBtn').innerHTML=ICON.grid;$('homeBtn').setAttribute('aria-label',l.home);$('speakBtn').innerHTML=ICON.speaker;$('speakBtn').setAttribute('aria-label',l.replay);$('hand').innerHTML=ICON.hand;
  document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===S.lang)));
  if(!cur)renderMap();
}
$('homeBtn').onclick=()=>goMap();
$('speakBtn').onclick=()=>{if(q&&!q.busy){safe(speak(...q.lines()));point()}else if(cur&&cur.id==='free'&&$('showBtn'))say(L().free)};
$('soundBtn').onclick=()=>{S.sound=!S.sound;save();if(!S.sound){hush();stopMusic()}chrome();if(q&&!q.busy)say(q.lines())};
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{if(S.lang===b.dataset.lang)return;S.lang=b.dataset.lang;save();if(cur&&q&&!q.busy){chrome();say(q.lines())}else if(cur){chrome();runStep(si)}else{hush();chrome();say(L().pick)}});
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;unlockAudio();if(!q||q.busy)return;if(q.down){e.preventDefault();try{stage.setPointerCapture(e.pointerId)}catch(x){}q.down(e.clientX,e.clientY)}else if(q.tap)q.tap(toWorld(e.clientX,e.clientY))});
stage.addEventListener('pointermove',e=>{if(q&&q.move){const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const p of ev.length?ev:[e])if(q&&q.move)q.move(p.clientX,p.clientY)}});
['pointerup','pointercancel'].forEach(k=>stage.addEventListener(k,()=>{if(q&&q.up)q.up()}));
addEventListener('resize',hideHand);
/* browsers only allow sound after a touch, so the first touch on the map greets her */
let greeted=false;document.addEventListener('pointerdown',e=>{if(greeted)return;greeted=true;if(!cur&&!e.target.closest('.sta,.hud'))say(L().hello,L().pick)},{passive:true});
Rig.still($('logo'),'star',{size:120,noShadow:true});
goMap(true);requestAnimationFrame(frame);
window.__jim={fast(n){rate=n;A.speed=n},S,T,STATIONS,PARTS,allLines,A,openStation,goMap,joints,toScr,next:()=>nextStep(),get q(){return q},get cur(){return cur&&cur.id},get step(){return si},get steps(){return steps.length},get gen(){return gen}};
