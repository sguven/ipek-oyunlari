/* Shared engine of the picture games (orkestra, bahce, hava, yuzer-batar, duygular, ingilizce): header, recorded voice, tones,
   sparkles, the helping hand, and questions a small child can answer by tapping. Each game brings lines.js (its
   sentences) and its own script, and starts with Oyun({...}).
   - A game is one async story. Every wait goes through G.say / G.wait / G.choose / G.taps; when the child goes back to
     the menu (G.go) the old story simply never continues.
   - A wrong tap is never punished: no buzzer, the voice says what was tapped and asks again.
   - The next tap may always interrupt the voice; a talking game never swallows a touch. */
const $=id=>document.getElementById(id);
const INK='#3b2a5c';
const st=(w=4)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svg=(inner,vb='0 0 100 100',cls='')=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"${cls?` class="${cls}"`:''}>${inner}</svg>`;
function starPts(cx,cy,R,r){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1))}return p.join(' ')}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick1=a=>a[Math.floor(Math.random()*a.length)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const ICON={
  home:svg(`<path d="M14 50 L50 18 L86 50" fill="none" ${st(9)}/><path d="M26 46 V84 H74 V46" fill="#fff" ${st(8)}/><rect x="42" y="60" width="16" height="24" fill="${INK}"/>`),
  back:svg(`<path d="M60 20 L28 50 L60 80 M30 50 H82" fill="none" ${st(12)}/>`),
  speaker:svg(`<path d="M16 38 H34 L58 18 V82 L34 62 H16 Z" fill="${INK}"/><path d="M70 34 Q80 50 70 66 M78 24 Q94 50 78 76" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  mute:svg(`<path d="M16 38 H34 L58 18 V82 L34 62 H16 Z" fill="${INK}"/><path d="M70 38 L90 62 M90 38 L70 62" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`),
  ear:svg(`<path d="M30 42 C28 18 72 14 74 42 C75 58 60 60 58 74 C56 90 36 90 36 74" fill="none" ${st(9)}/><path d="M42 44 C42 32 60 32 60 44 C60 52 50 52 50 60" fill="none" ${st(7)}/>`),
  star:svg(`<polygon points="${starPts(50,52,44,19)}" fill="#ffcb3d" ${st(5)}/>`),
  play:svg(`<polygon points="24,12 88,50 24,88" fill="${INK}" ${st(8)}/>`),
  hand:svg(`<path d="M42 96 Q20 76 22 58 Q24 48 33 52 L40 60 V16 Q40 7 48 7 Q56 7 56 16 V44 Q64 40 70 46 Q78 43 82 51 Q91 51 91 62 V76 Q91 92 74 98Z" fill="#fff" ${st(5)}/><path d="M56 46 V60 M70 48 V62 M82 54 V66" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,'0 0 100 104')
};

/* conf: key (storage), title {tr,en}, logo (svg), lines (LINES), splash() -> scene svg, report(done,total), start(G) -> the story;
   optional: lines.ing (sentences that are always spoken in English, by id), onVoice('tr'|'en'|null) (who is speaking now) */
function Oyun(conf){
  const S={lang:'tr',sound:true,stars:0};
  try{Object.assign(S,JSON.parse(localStorage.getItem(conf.key)||'{}'))}catch(e){}
  S.lang='tr'; /* these games are made for Turkish listening, so they always open in Turkish */
  const save=()=>{try{localStorage.setItem(conf.key,JSON.stringify(S))}catch(e){}};
  const LAB={tr:{games:'Oyunlar',menu:'Başa dön',sound:'Ses',replay:'Tekrar dinle',stars:'Yıldızlar',play:'Başla'},en:{games:'Games',menu:'Back to start',sound:'Sound',replay:'Listen again',stars:'Stars',play:'Start'}};

  document.body.insertAdjacentHTML('afterbegin',`<div class="app"><header><h1 class="brand" id="brand"></h1><div class="hud">
    <a class="round" id="gamesLink" href="../"></a><button class="round" id="menuBtn" hidden></button><span class="stars" id="stars"></span><button class="round" id="soundBtn"></button>
    <div class="lang" role="group" aria-label="Dil / Language"><button data-lang="tr">TR</button><button data-lang="en">EN</button></div></div></header>
    <section id="play"><div class="stage" id="stage"><div class="steps" id="steps"></div><button class="round sun" id="speakBtn" hidden></button></div><div class="tray" id="tray"></div></section></div>
    <div class="hand" id="hand"></div><canvas id="fx"></canvas>`);

  /* ---------- sound ---------- */
  let AC=null,out=null,unlocked=false;
  function ctx(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();out=AC.createDynamicsCompressor();out.connect(AC.destination)}return AC}catch(e){return null}}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  function unlock(){const a=ctx();if(!a)return;if(a.state!=='running')a.resume().catch(()=>{});if(!unlocked){try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);unlocked=true}catch(e){}}}
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlock,{capture:true,passive:true}));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(AC&&AC.state!=='running')AC.resume().catch(()=>{})});
  let map=null;const bufs={};
  const mapReady=fetch('audio/manifest.json').then(r=>r.ok?r.json():null).then(m=>{map=m}).catch(()=>{});
  const line=i=>conf.lines.ing&&conf.lines.ing[i]?{t:conf.lines.ing[i],l:'en'}:{t:conf.lines[S.lang][i],l:S.lang};
  function clip(text,lang=S.lang){
    const m=map&&(lang==='tr'?map.clips:map.en),id=m&&m[text],a=ctx();if(!id||!a)return null;
    const key=(lang==='tr'?'kadin/':'en/')+id;
    if(!bufs[key]){bufs[key]=fetch('audio/'+key+'.mp3').then(r=>{if(!r.ok)throw new Error('missing');return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no)));bufs[key].catch(()=>{delete bufs[key]})}
    return bufs[key];
  }
  let vg=0,src=null,endNow=null; /* vg: every new speech (or silence) makes the running one stale */
  function hush(){vg++;if(conf.onVoice)conf.onVoice(null);try{src&&src.stop()}catch(e){}src=null;if(endNow){endNow();endNow=null}try{speechSynthesis.cancel()}catch(e){}}
  function playBuf(buf,g){return new Promise(res=>{const a=ctx();if(g!==vg||!a)return res();const s=a.createBufferSource();s.buffer=buf;s.connect(out);
    let t;const fin=()=>{clearTimeout(t);if(src===s)src=null;res()};s.onended=fin;t=setTimeout(fin,buf.duration*1000+900);endNow=fin;src=s;try{s.start()}catch(e){fin()}})}
  function tts(text,g,lang=S.lang){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};endNow=fin;
    try{const vs=speechSynthesis.getVoices().filter(v=>String(v.lang).toLowerCase().startsWith(lang));if(!vs.length||g!==vg)return setTimeout(fin,600);
      const u=new SpeechSynthesisUtterance(text);u.voice=vs[0];u.lang=vs[0].lang;u.rate=.92;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u)}catch(e){}setTimeout(fin,1500+text.length*80)})}
  async function speak(ids){
    hush();const g=vg;await mapReady;ids.forEach(i=>{if(!line(i).t)console.error('no such line: '+i)});
    if(!S.sound){await sleep(700);return}
    const lang=S.lang,texts=ids.map(line).filter(x=>x.t);
    texts.forEach(x=>{const c=clip(x.t,x.l);if(c)c.catch(()=>{})});
    for(let i=0;i<texts.length;i++){if(g!==vg||S.lang!==lang)return;let b=null;try{b=await clip(texts[i].t,texts[i].l)}catch(e){}
      if(g!==vg||S.lang!==lang)return;if(conf.onVoice)conf.onVoice(texts[i].l);if(b)await playBuf(b,g);else await tts(texts[i].t,g,texts[i].l);if(conf.onVoice&&g===vg)conf.onVoice(null);if(i<texts.length-1&&g===vg)await sleep(140)}
  }
  function tone(f,d,t0=0,type='triangle',vol=.18,f2){if(!S.sound)return;const a=ctx();if(!a)return;try{const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}catch(e){}}
  let nbuf=null;
  function noise(d,t0=0,vol=.2,f=1200,q=.7,f2){if(!S.sound)return;const a=ctx();if(!a)return;try{if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const x=nbuf.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
    const t=a.currentTime+t0,s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.03,d/4));g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+d+.05)}catch(e){}}
  const SFX={
    ding:()=>[523,659,784].forEach((f,i)=>tone(f,.25,i*.09)),pop:()=>tone(520,.12,0,'sine',.18,880),soft:()=>tone(440,.14,0,'sine',.1),
    yay:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.28,i*.12,'triangle',.16)),
    plop:()=>{noise(.35,0,.35,700,.8,250);tone(300,.18,.03,'sine',.2,90)},bell:i=>{const f=[523,587,659,784,880,1047][i%6];tone(f,.5,0,'sine',.16);tone(f*2,.35,0,'sine',.05)},
    whoosh:()=>noise(.4,0,.12,500,.8,1800),thud:()=>tone(140,.22,0,'sine',.35,60)
  };

  /* ---------- sparkles and confetti ---------- */
  const fx=$('fx'),cx=fx.getContext('2d'),COLORS=['#ff5a8a','#ffcb3d','#5fd3b5','#7cc8ff','#c79bff','#ff9f40'],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let ps=[],fxOn=false;
  function sizeFx(){const d=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*d;fx.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}
  sizeFx();addEventListener('resize',()=>{sizeFx();hideHand()});
  function burst(x,y,kind='spark',n=12){if(calm)n=Math.min(n,6);
    for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=kind==='confetti'?4+Math.random()*7:1.5+Math.random()*3.5;
      ps.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(kind==='confetti'?6:kind==='drop'?4:1.5),g:kind==='confetti'||kind==='drop'?.22:kind==='heart'?-.03:.06,life:kind==='confetti'?110:60,age:0,kind,r:kind==='heart'?9+Math.random()*8:4+Math.random()*6,c:COLORS[i%6],rot:Math.random()*6,vr:(Math.random()-.5)*.3})}
    if(!fxOn){fxOn=true;requestAnimationFrame(tick)}}
  function tick(){cx.clearRect(0,0,innerWidth,innerHeight);ps=ps.filter(p=>p.age<p.life);
    for(const p of ps){p.age++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.985;p.rot+=p.vr;cx.globalAlpha=Math.max(0,1-p.age/p.life);cx.lineWidth=2.5;cx.strokeStyle=INK;const {x,y,r}=p;
      cx.beginPath();
      if(p.kind==='heart'){cx.moveTo(x,y+r*.8);cx.bezierCurveTo(x-r*1.5,y-r*.2,x-r*.6,y-r*1.3,x,y-r*.4);cx.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.5,y-r*.2,x,y+r*.8);cx.fillStyle='#ff5a8a';cx.fill();cx.stroke()}
      else if(p.kind==='drop'){cx.arc(x,y,r*.7,0,7);cx.fillStyle='#8fd3ff';cx.fill();cx.stroke()}
      else if(p.kind==='spark'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=(i%2?.45:1)*(r+3);cx.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}cx.closePath();cx.fillStyle='#ffcb3d';cx.fill();cx.stroke()}
      else{cx.save();cx.translate(x,y);cx.rotate(p.rot);cx.fillStyle=p.c;cx.fillRect(-r,-r*.5,r*2,r);cx.restore()}}
    cx.globalAlpha=1;if(ps.length)requestAnimationFrame(tick);else{fxOn=false;cx.clearRect(0,0,innerWidth,innerHeight)}}
  const center=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
  const sparkle=(el,kind,n)=>{const c=center(el);burst(c.x,c.y,kind,n)};

  /* ---------- story ---------- */
  let gen=0,ask=null,hintT=null,idle=0,handAnim=null;
  const live=p=>{const g=gen;return new Promise((ok,no)=>p.then(v=>{if(g===gen)ok(v)},e=>{if(g===gen)no(e)}))};
  const wait=ms=>live(sleep(ms));
  const say=(...ids)=>live(speak(ids.flat().filter(Boolean)));
  const good=()=>'good'+(1+Math.floor(Math.random()*4));
  function scene(inner,vb='0 0 400 300',extra=''){const o=$('stage').querySelector('svg.scene');if(o)o.remove();
    $('stage').insertAdjacentHTML('afterbegin',`<svg class="scene" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" ${extra}>${inner}</svg>`);return $('stage').querySelector('svg.scene')}
  function steps(n,i){$('steps').innerHTML=Array.from({length:n||0},(_,k)=>`<i class="${k<i?'on':k===i?'now':''}"></i>`).join('')}
  /* full(true): the coming picture has no buttons under it and may fill the screen; otherwise their place is kept, so the picture does not jump */
  function full(on){$('play').classList.toggle('full',!!on)}
  function clearTray(){$('tray').innerHTML='';$('tray').className='tray'}
  function hideHand(){if(handAnim){try{handAnim.cancel()}catch(e){}handAnim=null}$('hand').style.opacity=0}
  function pointAt(el){hideHand();const h=$('hand'),hw=h.getBoundingClientRect().width||70,z=center(el);if(!h.animate)return;
    const off=(x,y)=>`translate(${x-hw*.48}px,${y-hw*.07}px)`;
    handAnim=h.animate([{transform:off(z.x,z.y+60),opacity:0},{transform:off(z.x,z.y),opacity:1,offset:.4},{transform:off(z.x,z.y)+' scale(.9)',opacity:1,offset:.6},{transform:off(z.x,z.y),opacity:0}],{duration:1600,iterations:2});handAnim.onfinish=hideHand}
  /* the open question: spoken again by the speaker button and after a quiet while, then a hand shows the answer */
  function setAsk(a){ask=a;idle=0;clearTimeout(hintT);hideHand();$('speakBtn').hidden=!a;if(a)arm()}
  function arm(){clearTimeout(hintT);const a=ask;hintT=setTimeout(()=>{if(!a||ask!==a)return;if(document.hidden)return arm();idle++;repeat();if(idle>1||a.show)show(a);arm()},9000)}
  function show(a){const el=a.answer&&a.answer();if(el&&el.isConnected)pointAt(el)}
  function repeat(){if(!ask)return;if(ask.again)ask.again();else speak(ask.ids)}
  const poke=()=>{idle=0;hideHand();if(ask)arm()};
  const tapOn=(el,fn)=>el.addEventListener('pointerdown',e=>{e.preventDefault();unlock();fn(e)});
  /* choose({say, pre, opts:[{key,html,label}], ok:key|[keys], wrong(key)->ids, again()}) -> the right key. pre: said once before the question. A wrong one is named and asked again. */
  function choose(c){
    const g=gen,oks=[].concat(c.ok),tray=$('tray');tray.className='tray'+(c.big?' big':'');tray.style.setProperty('--n',c.opts.length);
    tray.innerHTML=c.opts.map(o=>`<button class="opt" data-key="${o.key}"${o.label?` aria-label="${o.label}"`:''}>${o.html}</button>`).join('');
    const right=()=>tray.querySelector(`[data-key="${oks[0]}"]`);
    return new Promise(res=>{let done=false,miss=0;
      const a={ids:[].concat(c.say||[]),again:c.again,answer:right,ok:oks};setAsk(a);if(c.say&&!c.quiet)speak([].concat(c.pre||[],a.ids));
      tray.querySelectorAll('.opt').forEach(b=>tapOn(b,async()=>{
        if(done||g!==gen)return;poke();
        if(oks.includes(b.dataset.key)){done=true;setAsk(null);SFX.ding();b.classList.add('right');tray.querySelectorAll('.opt').forEach(x=>{if(x!==b)x.classList.add('tried')});sparkle(b);res(b.dataset.key);return}
        miss++;SFX.soft();b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig','tried');
        if(c.wrong){const w=c.wrong(b.dataset.key);if(w&&w.then)await w;else await speak([].concat(w||[]))}
        if(miss>=2&&!done&&g===gen&&ask===a)show(a);
      }));
    });
  }
  /* taps(selector, n, fn, {say, keep}): the child taps n times on parts of the picture (or the tray); fn(el,i) after each; pre: said once before say */
  function taps(sel,n,fn,c={}){
    const g=gen,root=$('play');let i=0;
    return new Promise(res=>{
      const a={ids:[].concat(c.say||[]),again:c.again,show:!c.again,answer:c.answer||(()=>root.querySelector(sel+':not(.used)'))};setAsk(a);if(c.say)speak([].concat(c.pre||[],a.ids));
      const h=e=>{if(g!==gen){root.removeEventListener('pointerdown',h);return}const el=e.target.closest&&e.target.closest(sel);if(!el||el.classList.contains('used'))return;
        e.preventDefault();unlock();poke();if(c.once)el.classList.add('used');const k=i++;if(i>=n){root.removeEventListener('pointerdown',h);setAsk(null)}
        if(fn)fn(el,k);if(i>=n)res(el)};
      root.addEventListener('pointerdown',h);
    });
  }
  /* hold(selector, ms, onProgress(0..1), {say}): press and hold until full; letting go keeps what was reached */
  function hold(sel,ms,fn,c={}){
    const g=gen,root=$('play');let p=0,on=false,last=0,done=false;
    return new Promise(res=>{
      const a={ids:[].concat(c.say||[]),show:true,hold:true,answer:()=>root.querySelector(sel)};setAsk(a);if(c.say)speak(a.ids);
      const off=()=>{on=false;if(c.up)c.up()};
      const stop=()=>{done=true;root.removeEventListener('pointerdown',down);removeEventListener('pointerup',off);removeEventListener('pointercancel',off)};
      const loop=t=>{if(done)return;if(g!==gen)return stop();if(on){p=Math.min(1,p+Math.min(60,t-last)/ms);fn(p);if(p>=1){stop();if(c.up)c.up();setAsk(null);return res()}requestAnimationFrame(loop)}last=t};
      const down=e=>{const el=e.target.closest&&e.target.closest(sel);if(!el||on)return;e.preventDefault();unlock();poke();on=true;if(c.down)c.down();last=performance.now();requestAnimationFrame(loop)};
      root.addEventListener('pointerdown',down);addEventListener('pointerup',off);addEventListener('pointercancel',off);
    });
  }
  /* progress: finished activities are remembered and told to the parents' page (conf.report) */
  function done(k,total){S.done=S.done||{};S.done[k]=1;save();if(conf.report)conf.report(Object.keys(S.done).length,total)}
  function star(big){S.stars++;save();chrome();SFX.yay();const r=$('stage').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.4,'confetti',big?80:45);sparkle($('stars'),'spark',10)}
  /* a picture flies from one element to another */
  function fly(html,from,to,ms=520){const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.innerHTML=html;const w=Math.min(a.width,a.height)*.9;f.style.width=f.style.height=w+'px';document.body.appendChild(f);SFX.whoosh();
    const T=(r,s)=>`translate(${r.left+r.width/2-w/2}px,${r.top+r.height/2-w/2}px) scale(${s})`;
    if(!f.animate){f.remove();return live(Promise.resolve())}
    return live(new Promise(r=>{const an=f.animate([{transform:T(a,1)},{transform:T(b,Math.min(1.4,Math.max(.4,Math.min(b.width,b.height)/w)))}],{duration:ms,easing:'cubic-bezier(.3,.1,.3,1)'});an.onfinish=an.oncancel=()=>{f.remove();r()}}))}
  /* begin a new story from here (the menu, a replay); everything that was waiting is dropped */
  function go(fn,menu){gen++;hush();setAsk(null);clearTray();full(false);steps(0);$('menuBtn').hidden=!menu;return Promise.resolve(fn(G)).catch(e=>{console.error(e);throw e})}

  const G={S,$,scene,steps,full,clearTray,say,wait,choose,taps,hold,star,done,save,fly,go,good,tone,noise,SFX,burst,sparkle,center,pointAt,setAsk,poke,tapOn,ctx,hush,live,get out(){ctx();return out},get ask(){return ask},get gen(){return gen},calm};

  /* ---------- chrome ---------- */
  function chrome(){const l=LAB[S.lang];document.documentElement.lang=S.lang;document.title=conf.title[S.lang];
    $('brand').innerHTML=conf.logo+`<span>${conf.title[S.lang]}</span>`;$('gamesLink').innerHTML=ICON.home;$('gamesLink').setAttribute('aria-label',l.games);
    $('menuBtn').innerHTML=ICON.back;$('menuBtn').setAttribute('aria-label',l.menu);
    $('stars').innerHTML=ICON.star+`<b>${S.stars}</b>`;$('stars').setAttribute('aria-label',l.stars+': '+S.stars);
    $('soundBtn').innerHTML=S.sound?ICON.speaker:ICON.mute;$('soundBtn').setAttribute('aria-label',l.sound);$('soundBtn').setAttribute('aria-pressed',String(S.sound));
    $('speakBtn').innerHTML=ICON.ear;$('speakBtn').setAttribute('aria-label',l.replay);$('hand').innerHTML=ICON.hand;
    const sp=$('splash');if(sp)sp.setAttribute('aria-label',l.play);
    document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===S.lang)))}
  $('speakBtn').onclick=()=>{poke();repeat();if(ask&&ask.show)show(ask)};
  $('soundBtn').onclick=()=>{S.sound=!S.sound;save();if(!S.sound)hush();chrome()};
  $('menuBtn').onclick=()=>go(conf.start);
  document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{if(S.lang===b.dataset.lang)return;S.lang=b.dataset.lang;hush();chrome();if(conf.onLang)conf.onLang(G);repeat()});
  $('stage').insertAdjacentHTML('beforeend',`<button id="splash"><span>${ICON.play}</span></button>`);
  full(true);scene(conf.splash());chrome();
  $('splash').addEventListener('click',()=>{unlock();const s=$('splash');if(s)s.remove();go(conf.start)});
  window.__oyun={G,LINES:conf.lines,key:conf.key};
  return G;
}
