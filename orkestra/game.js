/* İpek'in Orkestrası: six animals with six instruments. Listen and find the instrument, high or low, repeat a melody,
   play a whole song with glowing keys, or lead the orchestra freely. All instrument sounds are made here with Web Audio. */
const BAND=[['ayi','davul'],['kedi','piyano'],['tavsan','flut'],['kopek','gitar'],['kurbaga','marakas'],['fil','trompet']];
const WHO=Object.fromEntries(BAND.map(([a,i])=>[i,a])),INST=BAND.map(b=>b[1]);
/* instruments around 0,0, about 90 wide */
const TOOL={
  davul:`<path d="M-36 -14 V20 C-36 36 36 36 36 20 V-14Z" fill="#ff5a5a" ${st()}/><path d="M-36 -8 L-20 30 L-4 0 L12 32 L26 -2 L36 22" fill="none" stroke="#ffe9a8" stroke-width="4"/><ellipse cy="-14" rx="36" ry="13" fill="#fffaf0" ${st()}/><g class="stick"><path d="M-44 -42 L-12 -18" ${st(5)}/><circle cx="-12" cy="-18" r="6" fill="#ffcb3d" ${st(3)}/></g><g class="stick2"><path d="M44 -42 L12 -18" ${st(5)}/><circle cx="12" cy="-18" r="6" fill="#ffcb3d" ${st(3)}/></g>`,
  piyano:`<path d="M-44 -28 H44 V32 H-44Z" fill="#7d6bd6" ${st()}/><rect x="-38" y="-2" width="76" height="26" rx="3" fill="#fff" ${st(3)}/><path d="M-27 -2 V24 M-16 -2 V24 M-5 -2 V24 M6 -2 V24 M17 -2 V24 M28 -2 V24" ${st(2)}/><path d="M-27 -2 V12 M-16 -2 V12 M6 -2 V12 M17 -2 V12 M28 -2 V12" stroke="${INK}" stroke-width="6"/><polygon points="${starPts(0,-15,8,3.6)}" fill="#ffd93d"/>`,
  flut:`<g transform="rotate(-14)"><rect x="-48" y="-8" width="96" height="16" rx="8" fill="#7cd6e8" ${st()}/><rect x="-36" y="-11" width="10" height="22" rx="3" fill="#ffcb3d" ${st(2.5)}/>${[-10,4,18,32].map(x=>`<circle cx="${x}" r="4" fill="${INK}"/>`).join('')}</g>`,
  gitar:`<g transform="rotate(38)"><rect x="-6" y="-60" width="12" height="52" rx="3" fill="#8a5a36" ${st(3.5)}/><rect x="-10" y="-70" width="20" height="15" rx="4" fill="#5a3a28" ${st(3)}/><path d="M0 -20 C22 -22 22 -2 17 4 C36 12 30 44 0 44 C-30 44 -36 12 -17 4 C-22 -2 -22 -22 0 -20Z" fill="#ff9f43" ${st()}/><circle cy="12" r="9" fill="${INK}"/><path d="M-3 -56 V32 M3 -56 V32" stroke="#fff" stroke-width="1.8"/><path d="M-10 32 H10" ${st(4)}/></g>`,
  marakas:`<g transform="translate(-22 0) rotate(-16)"><path d="M0 0 V40" ${st(8)}/><ellipse cy="-14" rx="17" ry="21" fill="#ff7eb6" ${st()}/><path d="M-16 -14 H16" stroke="#fff" stroke-width="5"/></g><g transform="translate(22 0) rotate(16)"><path d="M0 0 V40" ${st(8)}/><ellipse cy="-14" rx="17" ry="21" fill="#5fd3b5" ${st()}/><path d="M-16 -14 H16" stroke="#fff" stroke-width="5"/></g>`,
  trompet:`<g transform="rotate(-8)"><path d="M-46 -4 H14 C28 -6 34 -14 44 -24 V26 C34 14 28 8 14 6 H-46Z" fill="#ffcb3d" ${st()}/><path d="M-24 6 V20 Q-24 28 -14 28 H6 Q14 28 14 20 V6" fill="none" ${st(9)}/><path d="M-24 6 V20 Q-24 28 -14 28 H6 Q14 28 14 20 V6" fill="none" stroke="#ffcb3d" stroke-width="3.5"/><path d="M-14 -4 V-14 M-4 -4 V-14 M6 -4 V-14" ${st(5)}/><rect x="-52" y="-7" width="8" height="16" rx="3" fill="#fff" ${st(3)}/></g>`
};
const PLACE={davul:[0,86,.95],piyano:[0,86,1],flut:[24,34,.9],gitar:[2,82,.95],marakas:[0,70,1.15],trompet:[26,38,.9]};
const tool=(k,s=1)=>svg(`<g transform="scale(${s})">${TOOL[k]}</g>`,'-58 -58 116 116');
const player=(k,mood='sakin')=>{const [x,y,s]=PLACE[k];return friend(WHO[k],mood,k!=='marakas')+`<g class="ins"><g transform="translate(${x} ${y}) scale(${s})">${TOOL[k]}</g></g>`};

/* ---------- instrument sounds ---------- */
const NOTE={C:261.63,D:293.66,E:329.63,F:349.23,G:392,A:440},BARS=[['C','#ff5a5a'],['D','#ff9f43'],['E','#ffd93d'],['F','#4cd17a'],['G','#4aa8ff'],['A','#a66bff']];
let ksCache={};
function voice(k,f,t0,d,vol=1){
  if(!G.S.sound)return;const a=G.ctx();if(!a)return;const t=a.currentTime+t0,o=G.out;
  const env=(peak,at,rel)=>{const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak*vol,t+at);g.gain.setValueAtTime(peak*vol,t+Math.max(at,d-rel));g.gain.linearRampToValueAtTime(.0001,t+d+.02);return g};
  const osc=(type,fr,g,det)=>{const x=a.createOscillator();x.type=type;x.frequency.value=fr;if(det)x.detune.value=det;x.connect(g);x.start(t);x.stop(t+d+.6);return x};
  if(k==='davul'){G.tone(f||120,.32,t0,'sine',.55*vol,48);G.noise(.09,t0,.22*vol,900,.6);return}
  if(k==='marakas'){G.noise(.09,t0,.32*vol,6200,1.1);return}
  if(k==='piyano'||k==='xilofon'){const x=k==='xilofon',g=a.createGain(),len=x?1:1.5;g.connect(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32*vol,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+len);
    for(const [m,v] of x?[[1,1],[4,.3],[9.2,.08]]:[[1,1],[2,.45],[3,.22],[4,.12],[5,.06]]){const h=a.createGain();h.gain.setValueAtTime(v,t);h.gain.exponentialRampToValueAtTime(.001,t+len/Math.sqrt(m));h.connect(g);const w=a.createOscillator();w.frequency.value=f*m*(x?1:1+.0004*m*m);w.connect(h);w.start(t);w.stop(t+len)}return}
  if(k==='flut'){const g=env(.26,.07,.08);g.connect(o);const x=osc('sine',f,g),h=a.createGain();h.gain.value=.16;h.connect(g);osc('sine',f*2,h);const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.2;lg.gain.value=f*.007;l.connect(lg).connect(x.frequency);l.start(t+.12);l.stop(t+d+.1);G.noise(d,t0,.035*vol,f*2.2,1.5);return}
  if(k==='trompet'){const g=env(.2,.04,.06),b=a.createBiquadFilter();b.type='lowpass';b.Q.value=1;b.frequency.setValueAtTime(f*1.5,t);b.frequency.linearRampToValueAtTime(f*7,t+.07);b.frequency.linearRampToValueAtTime(f*4.5,t+d);b.connect(g);g.connect(o);osc('sawtooth',f,b);osc('sawtooth',f,b,6);return}
  if(k==='gitar'){ /* plucked string: a noise burst that circles in a delay line and gets softer */
    const key=Math.round(f);if(!ksCache[key]){const n=Math.round(a.sampleRate/f),len=Math.round(a.sampleRate*1.7),b=a.createBuffer(1,len,a.sampleRate),x=b.getChannelData(0);let pr=0;for(let i=0;i<n;i++){const r=Math.random()*2-1;x[i]=pr=(r+pr)*.5}for(let i=n;i<len;i++)x[i]=.4982*(x[i-n]+x[i-n+1>i-1?i-1:i-n+1]);const e=len-2000;for(let i=e;i<len;i++)x[i]*=(len-i)/2000;ksCache[key]=b}
    const s=a.createBufferSource(),g=a.createGain();s.buffer=ksCache[key];g.gain.value=.75*vol;s.connect(g).connect(o);s.start(t)}
}
/* a short tune that shows off each instrument; returns its length in ms */
function motif(k){
  const N=NOTE,M={
    davul:[[0,130],[.28,130],[.42,130],[.7,100],[1,130],[1.14,130]],
    piyano:[[0,N.C],[.18,N.E],[.36,N.G],[.54,N.C*2],[.9,N.G],[.9,N.E],[.9,N.C]],
    flut:[[0,N.G*2,.3],[.32,N.A*2,.3],[.64,N.G*2,.25],[.92,N.E*2,.6]],
    gitar:[[0,N.C/2],[.09,N.G/2],[.18,N.C],[.27,N.E],[.75,N.G/2],[.84,N.D],[.93,N.G]],
    marakas:[[0],[.16],[.32],[.4],[.64],[.8],[.96],[1.04],[1.28]],
    trompet:[[0,N.C,.14],[.18,N.C,.14],[.36,N.C,.14],[.54,N.G,.5],[1.08,N.C*2,.5]]};
  M[k].forEach(([t,f,d=.3])=>voice(k,f,t+.03,d));return 1700;
}
let G,playing=0;
function swing(el,ms){if(!el)return;el.classList.remove('jam');void el.getBoundingClientRect();el.classList.add('jam');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('jam'),ms)}

/* ---------- pictures ---------- */
const hall=(inner,open=true)=>sky('#5b4ba8','#8d6fd1')+`<g opacity=".5">${[[60,-60],[200,-90],[340,-60]].map(([x,y])=>`<path d="M${x} ${y} L${x-70} 260 H${x+70}Z" fill="#fff6c9" opacity=".35"/>`).join('')}</g>`+
  `<path d="M-900 205 H1300 V1300 H-900Z" fill="#d99a5b" ${st()}/><path d="M-900 240 H1300 M-900 285 H1300 M-900 340 H1300 M-900 410 H1300" stroke="#b87a42" stroke-width="3"/>`+inner+
  [[-900,8,1],[392,1300,-1]].map(([a,b,d])=>`<path d="M${a} -600 H${b} V1300 H${a}Z" fill="#e2435f" ${st()}/>`).join('')+
  `<path d="M-900 -600 H1300 V14 ${Array.from({length:22},(_,i)=>`Q${1250-i*100} 52 ${1200-i*100} 14`).join(' ')} V-600Z" fill="#ff5a78" ${st()}/><path d="M-900 6 ${Array.from({length:22},(_,i)=>`Q${-850+i*100} 42 ${-800+i*100} 6`).join(' ')}" fill="none" stroke="#ffcb3d" stroke-width="5"/>`;
const SPOT={davul:[78,92],piyano:[200,86],flut:[322,92],gitar:[78,204],marakas:[200,212],trompet:[322,204]};
const band=mood=>hall(INST.map(k=>`<g class="pl" data-k="${k}" data-tap transform="translate(${SPOT[k]}) scale(.62)"><rect x="-90" y="-80" width="180" height="205" fill="#fff" opacity="0"/><g class="bob2">${player(k,mood)}</g></g>`).join(''));
const curtain=k=>hall(`<g transform="translate(200 128) scale(1.05)" class="pl" data-k="${k}"><g class="bob2">${player(k,'mutlu')}</g></g><g id="drape"><path class="dl" d="M80 20 H202 V268 Q190 256 178 268 Q166 256 154 268 Q142 256 130 268 Q118 256 106 268 Q92 256 80 268Z" fill="#7d5bd6" ${st()}/><path class="dr" d="M198 20 H320 V268 Q308 256 296 268 Q284 256 272 268 Q260 256 248 268 Q236 256 224 268 Q210 256 198 268Z" fill="#7d5bd6" ${st()}/><g class="ears dl"><text x="200" y="175" text-anchor="middle" font-size="110" font-weight="700" fill="#ffe9a8" ${st(5)} paint-order="stroke" font-family="Fredoka,sans-serif">♪</text></g></g>`);
const xylo=()=>sky('#fff1cf','#ffd9e8')+ground(262,'#f0c9a0')+`<path d="M14 92 L386 122 M14 228 L386 198" stroke="#a86b3c" stroke-width="13" stroke-linecap="round"/>`+
  BARS.map(([n,c],i)=>`<g class="bar" data-n="${n}" data-tap transform="translate(${36+i*65.6} 160)"><g class="bb"><rect x="-28" y="${-112+i*8}" width="56" height="${224-i*16}" rx="14" fill="${c}" ${st(5)}/><circle cy="${-88+i*8}" r="6" fill="#fff" ${st(3)}/><circle cy="${88-i*8}" r="6" fill="#fff" ${st(3)}/><path d="M-16 ${-62+i*8} V${20}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/></g></g>`).join('');
const pitchScene=()=>sky('#bfe6ff','#eaf8ff')+ground(236,'#8fd97a')+`<rect x="262" y="120" width="26" height="124" fill="#a86b3c" ${st()}/><g fill="#57c46a" ${st()}><circle cx="245" cy="92" r="42"/><circle cx="312" cy="92" r="42"/><circle cx="278" cy="60" r="46"/></g>`+at(278,62,.62,head('kus','mutlu'),'who kus')+at(108,150,.98,friend('ayi','mutlu'),'who ayi')+cloud(70,40,.8);
const CARD={
  guess:svg(`<rect x="6" y="10" width="88" height="80" rx="12" fill="#7d5bd6" ${st()}/><path d="M28 10 V90 M50 10 V90 M72 10 V90" stroke="#6344b8" stroke-width="5"/><text x="50" y="70" text-anchor="middle" font-size="58" font-weight="700" fill="#ffe9a8" ${st(4)} paint-order="stroke" font-family="Fredoka,sans-serif">?</text>`),
  pitch:svg(at(32,34,.52,head('kus','mutlu'))+at(64,66,.6,head('ayi','sakin'))),
  melody:svg(BARS.slice(0,5).map(([n,c],i)=>`<rect x="${6+i*18}" y="${12+i*5}" width="15" height="${76-i*10}" rx="5" fill="${c}" ${st(3.5)}/>`).join('')),
  song:svg(`<path d="M34 72 V22 L80 12 V62" fill="none" ${st(8)}/><ellipse cx="24" cy="74" rx="14" ry="11" fill="#ff7eb6" ${st()}/><ellipse cx="70" cy="64" rx="14" ry="11" fill="#5fd3b5" ${st()}/>`),
  free:svg(`<g transform="translate(34 62) scale(.6)">${TOOL.davul}</g><g transform="translate(64 34) scale(.58)">${TOOL.gitar}</g>`),
  concert:svg(`<polygon points="${starPts(50,50,47,21)}" fill="#ffcb3d" ${st(4)}/><path d="M42 64 V38 L64 33 V58" fill="none" ${st(5)}/><circle cx="37" cy="65" r="6.5" fill="${INK}"/><circle cx="59" cy="59" r="6.5" fill="${INK}"/>`)
};

/* ---------- the story ---------- */
let greeted=false;
async function menu(g){
  g.scene(band('mutlu'));g.steps(0);
  const say=greeted?['pick']:['hello','pick'];greeted=true;
  document.querySelectorAll('.pl').forEach(p=>g.tapOn(p,()=>{g.poke();g.hush();swing(p,motif(p.dataset.k))}));
  const keys=['guess','pitch','melody','song','free'];
  const k=await g.choose({say,opts:keys.map(k=>({key:k,html:CARD[k]})),ok:keys});
  await g.wait(350);
  g.go({guess,pitch,melody,song,free}[k],true);
}
async function finish(g,key,line){g.done(key,5);g.star();await g.wait(500);await g.say(line);await g.wait(700);g.go(menu)}

async function guess(g){
  const list=shuffle(INST).slice(0,4);
  for(let i=0;i<list.length;i++){
    const k=list[i];g.steps(list.length,i);g.scene(curtain(k));g.clearTray();
    if(i===0)await g.say('guess');else await g.wait(300);
    const token=++playing,ring=()=>{const n=document.querySelector('.ears');swing(n,1500);return g.live(sleep(motif(k)))};
    await ring();
    const opts=shuffle([k,...shuffle(INST.filter(x=>x!==k)).slice(0,i<2?1:2)]);
    await g.choose({say:'guessAsk',again:ring,ok:k,opts:opts.map(o=>({key:o,html:tool(o)})),
      wrong:async w=>{const t=++playing;g.hush();motif(w);await sleep(1600);if(t!==playing)return;await g.say('no_'+w);if(t!==playing)return;await ring()}});
    playing++;g.hush();
    $('drape').classList.add('open');await g.wait(450);swing(document.querySelector('.pl'),1700);motif(k);await g.wait(1500);
    await g.say('yes_'+k,g.good());await g.wait(300);
  }
  await finish(g,'guess','end');
}
const chirp=()=>{for(const [t,a,b] of [[0,1500,2100],[.2,1700,2300],[.4,1500,2100],[.75,1900,2500],[.95,1900,1500]])G.tone(a,.15,t+.03,'sine',.24,b);return 1300};
const growl=()=>{for(const [t,f] of [[0,196],[.42,165],[.84,147]]){voice('trompet',f,t+.03,.36,.9);voice('trompet',f/2,t+.03,.36,.7)}return 1500};
async function pitch(g){
  g.scene(pitchScene());g.steps(5,0);
  const act=hi=>{swing(document.querySelector(hi?'.kus':'.ayi'),1300);return g.live(sleep(hi?chirp():growl()))};
  const speech=g.say('pitch');await speech;await act(true);await act(false);
  const seq=shuffle([1,1,0,0,Math.random()<.5?1:0]);
  for(let i=0;i<5;i++){
    g.steps(5,i);const hi=!!seq[i],ring=()=>g.live(sleep(hi?chirp():growl()));await g.wait(300);await ring();
    await g.choose({say:'pitchAsk',again:ring,big:true,ok:hi?'kus':'ayi',opts:['kus','ayi'].map(a=>({key:a,html:svg(head(a,'sakin'),'-66 -66 132 132')})),
      wrong:async w=>{const t=++playing;await g.say(hi?'noHigh':'noLow');if(t===playing)await ring()}});
    playing++;act(hi);await g.wait(hi?1200:1400);await g.say(hi?'yesHigh':'yesLow');
  }
  await finish(g,'pitch','end');
}
function hit(el){const n=el.dataset.n;voice('xilofon',NOTE[n]*2,0,.5);el.classList.remove('hit');void el.getBoundingClientRect();el.classList.add('hit');const r=el.getBoundingClientRect();G.burst(r.left+r.width/2,r.top+r.height*.3,'spark',4)}
const bar=n=>document.querySelector(`.bar[data-n="${n}"]`),glow=n=>document.querySelectorAll('.bar').forEach(b=>b.classList.toggle('glow',b.dataset.n===n));
async function melody(g){
  g.full(true);g.scene(xylo());const seq=[],names=BARS.map(b=>b[0]);
  const add=()=>seq.push(pick1(names.filter(n=>n!==seq[seq.length-1])));add();add();
  const show=async()=>{for(const n of seq){hit(bar(n));await g.wait(560)}await g.wait(150)};
  await g.say('melody');
  for(let r=0;r<4;r++){
    g.steps(4,r);let miss=0;
    for(;;){
      await show();if(r===0||miss)g.say('turn');
      let ok=true;
      for(let i=0;i<seq.length&&ok;i++){if(miss>1)glow(seq[i]);const el=await g.taps('.bar',1,hit,{again:()=>g.say('turn'),answer:()=>bar(seq[i])});ok=el.dataset.n===seq[i]}
      glow('');if(ok)break;miss++;await g.wait(450);await g.say('again');
    }
    g.SFX.ding();await g.wait(450);if(r<3){add();await g.say(r===1?[g.good(),'more']:'more')}
  }
  await finish(g,'melody','melodyEnd');
}
/* "Twinkle, twinkle" (an 18th-century French tune, "Ah! vous dirai-je, maman") */
const TUNE='CCGGAAGFFEEDDC'.split('');
async function song(g){
  g.full(true);g.scene(xylo());g.say('song');
  for(let i=0;i<TUNE.length;i++){g.steps(innerWidth<560?0:TUNE.length,i);await g.wait(i?90:0);glow(TUNE[i]);
    for(;;){const el=await g.taps('.bar',1,hit,{again:()=>g.say('song'),answer:()=>bar(TUNE[i])});if(el.dataset.n===TUNE[i])break}
    voice('davul',110,0,.2,.35)}
  glow('');await g.wait(700);
  g.scene(band('mutlu'));document.querySelectorAll('.pl').forEach(p=>swing(p,6500));await g.wait(concertTune());
  await finish(g,'song','songEnd');
}
/* the whole band plays the tune together; returns its length in ms */
function concertTune(){
  const b=.4;let t=.05;TUNE.forEach((n,i)=>{const f=NOTE[n],last=i===6||i===13,d=last?b*1.9:b*.9;voice('piyano',f,t,d,.7);voice(i<7?'flut':'trompet',f*(i<7?2:1),t,d,.55);if(i%2===0)voice('gitar',({C:NOTE.C,G:NOTE.C,A:NOTE.F,F:NOTE.F,E:NOTE.C,D:NOTE.G})[n]/2,t,b,.7);voice('davul',i%2?170:110,t,.2,.6);voice('marakas',0,t+b/2,.1,.6);t+=last?b*2:b});
  return t*1000+400;
}
async function free(g){
  g.scene(band('mutlu'));const told={};
  $('tray').innerHTML=`<button class="opt" id="concertBtn">${CARD.concert}</button>`;
  let busy=0;
  g.tapOn($('concertBtn'),async()=>{if(Date.now()<busy)return;busy=Date.now()+99999;await g.say('concert');document.querySelectorAll('.pl').forEach(p=>swing(p,6500));const ms=concertTune();await g.wait(ms);g.star();g.done('free',5);busy=0});
  document.querySelectorAll('.pl').forEach(p=>g.tapOn(p,async()=>{if(Date.now()<busy)return;const k=p.dataset.k,me=++playing;g.hush();swing(p,motif(k));g.sparkle(p,'spark',6);if(!told[k]){told[k]=1;await g.wait(1550);if(me===playing)g.say('play_'+k)}}));
  g.say('free');
}

G=Oyun({key:'orkestra-v1',title:{tr:"İpek'in Orkestrası",en:"Ipek's Orchestra"},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  start:menu,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#ffe1ee" ${st(5)}/><path d="M40 66 V30 L70 23 V58" fill="none" ${st(7)}/><ellipse cx="32" cy="67" rx="11" ry="9" fill="#ff5a78" ${st(4)}/><ellipse cx="62" cy="59" rx="11" ry="9" fill="#5b8fd6" ${st(4)}/>`),
  splash:()=>band('mutlu')});
window.__oyun.menu=menu;window.__oyun.modes={guess,pitch,melody,song,free};
