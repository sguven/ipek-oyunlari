/* Koko ile İngilizce: Koko the parrot speaks only English (Koko's lines: LINES.ing); the mother voice explains what to do.
   Six places with five words each. Every word is met (tap and hear), found by listening, and used: feeding Koko, popping
   balloons, lighting candles, moving along, saying it after Koko. The birthday party then mixes the words, first the ones
   that were missed. */
const COL={red:'#ff4b4b',blue:'#3f8cff',yellow:'#ffd93d',green:'#3fbf5a',pink:'#ff8fc8'},ZOO={cat:'kedi',dog:'kopek',frog:'kurbaga'},NUM=TOPICS.sayi;
const two=s=>s+`<g transform="scale(-1 1)">${s}</g>`;

/* ---------- Koko: head at 0,0, feet at y=118, like the friends in ortak/cizim.js; the beak moves while English is spoken ---------- */
const koko=(m='sakin')=>`<g class="koko"><path d="M-11 92 L-19 134 L-7 129 L0 142 L7 129 L19 134 L11 92Z" fill="#ff7eb6" ${st()}/>
  ${two(`<path class="wing" d="M-32 34 C-66 46 -66 88 -40 104 C-32 92 -26 60 -28 38Z" fill="#22a7a0" ${st()}/>`)}
  <path d="M-36 20 C-46 116 46 116 36 20Z" fill="#35c9bd" ${st()}/><path d="M-20 44 C-30 104 30 104 20 44Z" fill="#fff1a6"/>
  <path d="M-14 -36 C-34 -44 -40 -58 -36 -68 C-24 -66 -14 -60 -9 -50 C-14 -66 -8 -80 2 -86 C12 -76 14 -62 9 -50 C14 -58 22 -63 32 -62 C34 -52 28 -42 14 -36Z" fill="#ff7eb6" ${st()}/>
  <ellipse rx="46" ry="43" fill="#35c9bd" ${st()}/>${two('<ellipse cx="-20" cy="-4" rx="18" ry="21" fill="#fff"/>')}${cheeks(20,33)}${eyes(m,20,-6)}
  <path class="jaw" d="M-10 21 Q0 40 10 21Z" fill="#a8324f" ${st(3.5)}/><path d="M-15 6 Q0 -10 15 6 Q17 22 0 32 Q-17 22 -15 6Z" fill="#ff9f43" ${st()}/><path d="M-6 5 h1 M6 5 h1" ${st(3)}/>
  ${two(`<path d="M-17 98 v9 M-17 107 l-10 8 M-17 107 v10 M-17 107 l9 8" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-17 98 v9 l-10 8 M-17 107 v10 M-17 107 l9 8" fill="none" stroke="#ff9f43" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>`;
const kk=(x,y,s,m)=>`<g id="koko" transform="translate(${x} ${y}) scale(${s})"><g id="kk">${koko(m)}</g></g>`;
const kmood=m=>{const e=$('kk');if(e)e.innerHTML=koko(m)};

/* ---------- pictures of the words, all around 0,0 and about 100 wide ---------- */
const cowHead=m=>two(`<path d="M-26 -34 C-44 -40 -42 -58 -34 -60 C-32 -50 -24 -46 -14 -42Z" fill="#fff1cf" ${st()}/><path d="M-40 -22 C-66 -34 -74 -10 -48 -4Z" fill="#fff" ${st()}/>`)+`<ellipse rx="44" ry="46" fill="#fff" ${st()}/><path d="M6 -45 C40 -46 48 -10 36 4 C20 8 6 -12 6 -45Z" fill="#6b5a7a"/><ellipse rx="44" ry="46" fill="none" ${st()}/>${eyes(m,18,-10)}<ellipse cy="28" rx="34" ry="21" fill="#ffb9cc" ${st()}/><ellipse cx="-12" cy="22" rx="4" ry="5" fill="${INK}"/><ellipse cx="12" cy="22" rx="4" ry="5" fill="${INK}"/><path d="M-10 36 Q0 43 10 36" fill="none" ${st(3.5)}/>`;
const wool=(r,n,c,sy=1)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return `<circle cx="${(Math.cos(a)*r).toFixed(1)}" cy="${(Math.sin(a)*r*sy).toFixed(1)}" r="${(r*.42).toFixed(1)}" fill="${c}" ${st()}/>`}).join('')+`<ellipse rx="${r*1.08}" ry="${r*sy*1.08}" fill="${c}"/>`;
const sheepHead=m=>wool(38,10,'#fff')+two(`<path d="M-26 -8 C-56 -16 -60 8 -30 10Z" fill="#e9cdb4" ${st()}/>`)+`<path d="M-28 -16 C-28 -30 28 -30 28 -16 C32 16 18 40 0 40 C-18 40 -32 16 -28 -16Z" fill="#f6dfc8" ${st()}/><g transform="translate(0 -32) scale(.5)">${wool(24,7,'#fff',.7)}</g>${eyes(m,14,-2)}<path d="M-5 17 H5 L0 23Z" fill="${INK}"/><path d="M-9 28 Q0 35 9 28" fill="none" ${st(3.5)}/>`;
const aHead=(w,m='mutlu')=>w==='cow'?cowHead(m):w==='sheep'?sheepHead(m):head(ZOO[w],m);
const aBody=w=>w==='cow'||w==='sheep'?(()=>{const c='#fff',f=w==='cow'?'#6b5a7a':'#e9cdb4';return two(`<ellipse cx="-19" cy="112" rx="15" ry="9" fill="${f}" ${st()}/>`)+(w==='sheep'?`<g transform="translate(0 76)">${wool(29,9,c)}</g>`:`<path d="M-34 56 C-44 118 44 118 34 56 C26 34 -26 34 -34 56Z" fill="${c}" ${st()}/><path d="M34 60 C16 60 12 84 30 98 C38 90 38 74 34 60Z" fill="#6b5a7a"/><ellipse cy="96" rx="15" ry="9" fill="#ffb9cc"/>`)+two(`<path d="M-26 62 Q-42 74 -34 90" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M-26 62 Q-42 74 -34 90" fill="none" stroke="${c}" stroke-width="10.5" stroke-linecap="round"/>`)})():body(ZOO[w]);
const animal=(w,m)=>aBody(w)+aHead(w,m);
const balloon=(c,face)=>`<path d="M0 42 q-9 16 0 30 t0 24" fill="none" ${st(3)}/><path d="M0 42 C-46 18 -44 -48 0 -48 C44 -48 46 18 0 42 l-8 11 h16Z" fill="${c}" ${st()}/><path d="M-21 -14 Q-19 -30 -6 -34" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`;
const paint=c=>`<path d="M-34 -14 V30 Q-34 42 0 42 Q34 42 34 30 V-14Z" fill="#e8edf6" ${st()}/><ellipse cy="-14" rx="34" ry="13" fill="${c}" ${st()}/><path d="M-24 -6 V14 a7 7 0 0 0 14 0 V-2 V6 a7 7 0 0 0 14 0 V-3Z" fill="${c}" ${st(3)}/><path d="M-34 -12 C-40 -56 40 -56 34 -12" fill="none" ${st(4)}/>`;
const FOOD={
  apple:`<path d="M0 -20 C-18 -36 -44 -20 -39 8 C-35 34 -16 42 0 34 C16 42 35 34 39 8 C44 -20 18 -36 0 -20Z" fill="#ff4b4b" ${st()}/><path d="M0 -20 Q0 -36 7 -44" fill="none" ${st(6)}/><path d="M7 -32 Q22 -50 36 -36 Q24 -22 7 -32Z" fill="#5cc96b" ${st(3)}/><path d="M-26 -4 Q-25 -16 -14 -19" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`,
  banana:`<path d="M-38 -26 C-34 22 6 40 42 18 L46 8 C20 14 -12 0 -24 -34 L-30 -42 L-40 -38Z" fill="#ffd93d" ${st()}/><path d="M-31 -30 C-22 8 10 24 40 14" fill="none" stroke="#d99a1e" stroke-width="3.5"/><path d="M-40 -38 L-30 -42 L-27 -34 L-38 -30Z M46 8 L42 18 L36 19 L39 10Z" fill="#8a5a2b" ${st(3)}/>`,
  milk:`<path d="M-28 -42 H28 L22 42 Q0 48 -22 42Z" fill="#dff1ff" ${st()}/><path d="M-26 -18 Q-12 -25 0 -18 T26 -18 L21 38 Q0 44 -21 38Z" fill="#fff"/><path d="M-28 -42 H28 L22 42 Q0 48 -22 42Z" fill="none" ${st()}/><path d="M-15 -6 L-12 26" stroke="#cfe3f5" stroke-width="6" stroke-linecap="round"/>`,
  bread:`<path d="M-36 -8 C-52 -30 -26 -40 0 -38 C26 -40 52 -30 36 -8 V32 Q36 40 28 40 H-28 Q-36 40 -36 32Z" fill="#d98f45" ${st()}/><path d="M-27 -10 C-38 -25 -18 -31 0 -30 C18 -31 38 -25 27 -10 V27 Q27 31 22 31 H-22 Q-27 31 -27 27Z" fill="#ffe7bd"/><path d="M-12 -8 h2 M10 2 h2 M-8 16 h2 M12 20 h2" ${st(4)} opacity=".35"/>`,
  egg:`<ellipse cy="40" rx="24" ry="6" fill="#5b8fd6" ${st(3.5)}/><path d="M0 -44 C-24 -44 -36 -8 -32 10 C-28 30 28 30 32 10 C36 -8 24 -44 0 -44Z" fill="#fff6ea" ${st()}/><path d="M-27 12 H27 Q24 40 0 40 Q-24 40 -27 12Z" fill="#7cb8ff" ${st()}/><path d="M-16 -14 Q-14 -28 -5 -32" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`
};
/* the rabbit doing the five things */
const arm=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f7f1ff" stroke-width="12.5" stroke-linecap="round"/>`;
const rab=(m,arms)=>body('tavsan',false)+arms.map(arm).join('')+head('tavsan',m);
const note=(x,y,c='#8d5fd6',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M6 12 V-20 L26 -26 V6" fill="none" ${st(5)}/><ellipse cx="0" cy="13" rx="8" ry="6" fill="${c}" ${st(3)}/><ellipse cx="20" cy="7" rx="8" ry="6" fill="${c}" ${st(3)}/></g>`;
const DO={
  jump:()=>`<ellipse cy="124" rx="42" ry="8" fill="${INK}" opacity=".22"/><g class="mv" transform="translate(0 -22)">${rab('mutlu',['M-28 56 Q-52 40 -58 20','M28 56 Q52 40 58 20'])}</g><g class="fxs"><path d="M-74 108 V74 M-86 86 L-74 72 L-62 86 M74 108 V74 M62 86 L74 72 L86 86" fill="none" stroke="#ff7eb6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  run:()=>`<g class="mv" transform="rotate(13 0 110)"><ellipse cx="-34" cy="104" rx="19" ry="9" fill="#f7f1ff" ${st()} transform="rotate(38 -34 104)"/><ellipse cx="36" cy="106" rx="19" ry="9" fill="#f7f1ff" ${st()} transform="rotate(-24 36 106)"/><path d="M-32 60 C-40 112 40 112 32 60 C26 34 -26 34 -32 60Z" fill="#f7f1ff" ${st()}/><ellipse cy="78" rx="20" ry="22" fill="#ffd3e3"/>${arm('M-28 58 Q-50 60 -48 80')}${arm('M28 58 Q46 70 60 54')}${head('tavsan','mutlu')}</g><g class="fxs"><path d="M-104 20 H-66 M-112 52 H-60 M-104 84 H-62" stroke="#7cc8ff" stroke-width="8" stroke-linecap="round"/><path d="M-96 118 q-14 -2 -10 -13 q10 -12 20 -3 q14 -4 14 8 q-4 10 -24 8Z" fill="#fff" ${st(3)}/></g>`,
  dance:()=>`<g class="mv" transform="rotate(-10 0 110)">${rab('mutlu',['M-28 56 Q-50 42 -50 18','M28 56 Q54 56 60 76'])}</g><g class="fxs">${note(-96,-30)}${note(66,-50,'#ff7eb6')}${note(74,28,'#3fbf5a',.8)}</g>`,
  sleep:()=>`<g transform="translate(-84 -66)"><path d="M8 -26 A27 27 0 1 0 24 12 A22 22 0 0 1 8 -26Z" fill="#ffe45c" ${st()}/></g><rect x="-104" y="24" width="208" height="92" rx="20" fill="#e0ad6b" ${st()}/><ellipse cy="34" rx="74" ry="34" fill="#fff" ${st()}/><g class="mv">${head('tavsan','uykulu')}</g><path d="M-96 62 Q0 34 96 62 V112 H-96Z" fill="#8fb8ff" ${st()}/><path d="M-94 84 Q0 58 94 84" fill="none" stroke="#fff" stroke-width="7"/>`,
  clap:()=>`<g class="mv">${body('tavsan',false)}${head('tavsan','mutlu')}<g class="cl2">${arm('M-28 60 Q-40 84 -8 78')}</g><g class="cl3">${arm('M28 60 Q40 84 8 78')}</g></g><g class="fxs"><path d="M-62 44 L-80 32 M-66 66 H-88 M-62 88 L-80 100 M62 44 L80 32 M66 66 H88 M62 88 L80 100" stroke="#ffb52e" stroke-width="9" stroke-linecap="round"/></g>`
};
const duck=`<path d="M-34 -4 C-28 26 22 28 30 6 C32 -4 20 -10 10 -6 C-2 0 -20 6 -34 -4Z" fill="#ffd93d" ${st()}/><circle cx="17" cy="-19" r="16" fill="#ffd93d" ${st()}/><path d="M31 -20 L46 -16 L31 -11Z" fill="#ff9f43" ${st(3)}/><circle cx="21" cy="-22" r="3" fill="${INK}"/><path d="M-14 6 Q-4 14 8 5" fill="none" ${st(3)}/>`;
const SPOT=[[],[[0,0]],[[-25,0],[25,0]],[[0,-25],[-26,22],[26,22]],[[-25,-25],[25,-25],[-25,25],[25,25]],[[-30,-30],[30,-30],[0,0],[-30,30],[30,30]]],DS=[0,1,.62,.6,.6,.5];
const ducks=n=>SPOT[n].map(([x,y])=>`<g transform="translate(${x-2} ${y+4}) scale(${DS[n]})">${duck}</g>`).join('');
const BEAR='#c8915a',BL='#f3d6b0';
const topicOf=w=>Object.keys(TOPICS).find(t=>TOPICS[t].includes(w));
const VB={hayvan:'-66 -66 132 124',renk:'-60 -58 120 116',yemek:'-54 -54 108 108',hareket:'-116 -106 232 240',sayi:'-54 -52 108 104'};
const inner=w=>{const t=topicOf(w);return t==='hayvan'?aHead(w):t==='renk'?paint(COL[w]):t==='yemek'?FOOD[w]:t==='hareket'?DO[w]():ducks(NUM.indexOf(w)+1)};
const card=w=>svg(inner(w),VB[topicOf(w)]);

/* ---------- places ---------- */
const tree=(x,y,s=1)=>at(x,y,s,`<rect x="-8" y="0" width="16" height="50" fill="#a86b3c" ${st()}/><circle cy="-20" r="36" fill="#5cc96b" ${st()}/>`);
const meadow=(c='#8fd97a')=>sky('#aee2ff','#fff6e0')+cloud(330,30,.7,'#fff','flt')+cloud(60,24,.6,'#fff','flt')+`<path d="M-900 190 Q-500 130 -160 176 T220 168 T640 172 T1300 160 V400 H-900Z" fill="#b5e6a0"/>`+ground(206,c);
const kitchen=()=>`<rect x="-900" y="-600" width="2200" height="2000" fill="#fff0d2"/>${Array.from({length:12},(_,r)=>Array.from({length:22},(_,c)=>`<circle cx="${-560+c*70+(r%2)*35}" cy="${-420+r*58}" r="6" fill="#ffdca3"/>`).join('')).join('')}`;
const table=y=>`<path d="M-900 ${y} H1300 V1400 H-900Z" fill="#ff8f8f" ${st()}/>${Array.from({length:28},(_,i)=>`<rect x="${-900+i*80}" y="${y+2}" width="40" height="1000" fill="#fff" opacity=".45"/>`).join('')}<path d="M-900 ${y} H1300" ${st()}/>`;
const pond=()=>meadow()+`<path d="M-900 120 Q200 78 1300 120 V1400 H-900Z" fill="#8fd6ff" ${st()}/>${[[40,150],[210,132],[330,196],[110,250],[260,272],[-90,200],[480,230]].map(([x,y])=>`<path d="M${x-18} ${y} q9 -7 18 0 t18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
const hall=()=>`<rect x="-900" y="-600" width="2200" height="2000" fill="#e6dcff"/>${Array.from({length:24},(_,i)=>`<path d="M${-860+i*90} -20 l22 40 l22 -40Z" fill="${Object.values(COL)[i%5]}" ${st(3)}/>`).join('')}<path d="M-900 -20 H1300" ${st()}/>${ground(210,'#c79bff')}`;
const PLACE={hayvan:()=>meadow()+tree(30,150,.8)+tree(372,156,.7),renk:()=>sky('#cfe9ff','#fff3e6')+cloud(70,250,1.1)+cloud(330,262,1.2)+cloud(200,20,.8,'#fff','flt'),yemek:()=>kitchen()+table(206),beden:()=>`<rect x="-900" y="-600" width="2200" height="2000" fill="#ffe3ec"/>`+ground(262,'#ffc2d6'),hareket:()=>meadow('#9fe08a'),sayi:pond,parti:hall};
const ORDER=[...Object.keys(TOPICS),'parti'],TOTAL=ORDER.length;

/* ---------- small helpers ---------- */
const tr=['yes1','yes2','yes3','yes4'];let lastYes='';
const yes=()=>lastYes=pick1(tr.filter(x=>x!==lastYes));
/* remembers which words are heard right at the first try (the party and the parents' page use it) */
function mark(g,w,ok){const W=g.S.words=g.S.words||{},x=W[w]=W[w]||{ok:0,no:0};x[ok?'ok':'no']++;g.save()}
const others=(w,n)=>shuffle(TOPICS[topicOf(w)].filter(x=>x!==w)).slice(0,n);
let snd=null;const sbuf={};
function stopSnd(){try{snd&&snd.stop()}catch(e){}snd=null}
async function animalSound(g,w){ /* a real recording of the animal */
  stopSnd();if(!g.S.sound)return g.wait(600);const a=g.ctx();if(!a)return;
  try{sbuf[w]=sbuf[w]||fetch(`ses/${w}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no)));const b=await sbuf[w],s=a.createBufferSource();s.buffer=b;s.connect(g.out);snd=s;s.start();await g.wait(Math.min(2600,b.duration*1000))}catch(e){delete sbuf[w]}
}
let turn=0; /* a newer tap makes the older sentence chain stop */
async function meetWord(g,w,sound){const my=++turn;stopSnd();await g.say('w_'+w);if(my!==turn)return;if(sound){await animalSound(g,w);if(my!==turn)return}await g.wait(150);if(my!==turn)return;await g.say('is_'+w)}
/* five things in the picture: tap each one and hear it */
async function meet(g,t,sel){
  const ws=TOPICS[t];
  const el=await g.taps(sel,ws.length,(e,i)=>{g.SFX.pop();g.sparkle(e,'spark',7);const b=e.querySelector('.b');if(b){b.setAttribute('class','b');void e.getBoundingClientRect();b.setAttribute('class','b bnc')}
    if(t==='hareket')hero(e.dataset.k);if(i<ws.length-1)meetWord(g,t==='sayi'?ws[i]:e.dataset.k,t==='hayvan')},{say:'t_'+t,once:true});
  await meetWord(g,t==='sayi'?ws[4]:el.dataset.k,t==='hayvan');await g.wait(400);turn++;
}
/* listen and choose a picture under the scene; resolves with the button */
async function ask(g,w,q,n,pre,c={}){
  let first=true;const opts=shuffle([w,...(c.others||others(w,n-1))]);
  await g.choose({say:q,pre,ok:w,opts:opts.map(k=>({key:k,html:card(k)})),again:c.again,quiet:c.quiet,wrong:k=>{if(first){first=false;mark(g,w,false)}if(c.wrong)return c.wrong(k);return ['is_'+k,q]}});
  if(first)mark(g,w,true);return document.querySelector(`#tray [data-key="${w}"]`);
}
/* listen and tap the right thing inside the picture */
async function pickIn(g,sel,w,q,pre,wrongIds){
  let miss=0;const right=()=>document.querySelector(`${sel}[data-k="${w}"]`);
  for(;;){const el=await g.taps(sel,1,null,{say:q,pre,answer:right,again:()=>g.say(q)});
    if(el.dataset.k===w){mark(g,w,!miss);return el}
    miss++;if(miss===1)g.SFX.soft();const b=el.querySelector('.b')||el;b.setAttribute('class','b');void el.getBoundingClientRect();b.setAttribute('class','b shk1');pre=wrongIds(el.dataset.k);
    if(miss>1){const r=right();g.wait(3200).then(()=>{if(r&&r.isConnected&&g.ask)g.pointAt(r)})}}
}
/* say it after Koko: nothing is recorded or judged; Koko leaves time and says the word again together with the child */
async function repeatAfter(g,ws){
  g.clearTray();g.full(true);g.scene(PLACE.hareket()+kk(120,140,1.12)+`<g id="bub" data-tap><path d="M176 112 L206 92 V128Z" fill="#fff" ${st()}/><circle cx="286" cy="112" r="84" fill="#fff" ${st()}/><path d="M203 97 V123" stroke="#fff" stroke-width="7"/><g id="bubIn" transform="translate(286 112)"></g></g><g id="ear" transform="translate(286 246)" opacity="0"><circle r="30" fill="#ffcb3d" ${st()}/><g transform="translate(-20 -20) scale(.4)">${ICON.ear.replace(/<\/?svg[^>]*>/g,'')}</g></g>`);
  g.tapOn($('bub'),()=>{g.SFX.pop();g.sparkle($('bub'),'spark',6)});
  for(let i=0;i<ws.length;i++){const w=ws[i],v=VB[topicOf(w)].split(' ').map(Number);
    $('bubIn').innerHTML=`<g class="pop"><g transform="scale(${(118/Math.max(v[2],v[3])).toFixed(2)}) translate(${-(v[0]+v[2]/2)} ${-(v[1]+v[3]/2)})">${inner(w)}</g></g>`;
    await g.say(i?null:'echo','w_'+w);
    for(let k=0;k<2;k++){$('ear').setAttribute('opacity',1);$('ear').firstElementChild.setAttribute('class','beat');kmood('saskin');await g.wait(1900);$('ear').setAttribute('opacity',0);kmood(k?'mutlu':'sakin');if(!k)await g.say('w_'+w)}
    g.sparkle($('koko'),'heart',6);g.SFX.bell(i+1);await g.wait(450)}
  await g.say(yes());
}
/* do it yourself, away from the screen; "Koko says" */
async function yourTurn(g,ws,pre,show){
  g.clearTray();
  for(let i=0;i<ws.length;i++){show(ws[i]);await g.say(i?null:pre,(topicOf(ws[i])==='beden'?'me_':'q_')+ws[i]);await g.wait(3000);await g.say((topicOf(ws[i])==='beden'?'me_':'q_')+ws[i]);await g.wait(1300);g.SFX.bell(i+1);g.sparkle($('stage'),'heart',12);await g.say(yes())}
}
const five=[[62,92],[200,62],[338,92],[74,226],[326,226]];
const spots=(ws,fn,bg='')=>ws.map((w,i)=>`<g class="it" data-tap data-k="${w}" transform="translate(${five[i][0]} ${five[i][1]})"><circle r="56" fill="#fff" opacity="${bg?.8:0}" ${bg?st(3.5):''}/><g class="b">${fn(w)}</g></g>`).join('');

/* ---------- the six places ---------- */
const ROOM={
  async hayvan(g,step){
    step();g.full(true);g.scene(PLACE.hayvan()+kk(200,176,.8)+spots(TOPICS.hayvan,w=>`<g transform="scale(.82)">${aHead(w)}</g>`));await meet(g,'hayvan','.it');
    step();g.full(false);g.scene(PLACE.hayvan()+kk(74,146,1)+'<g id="come"></g>');const list=shuffle(TOPICS.hayvan);
    for(let i=0;i<3;i++){const w=list[i];const b=await ask(g,w,'q_'+w,i?3:2,i?null:'listen');b.classList.add('gone');await g.fly(card(w),b,$('koko'));
      $('come').insertAdjacentHTML('beforeend',`<g transform="translate(${180+i*82} 176) scale(.66)"><g class="pop">${animal(w,'mutlu')}</g></g>`);await g.say(yes(),'is_'+w);await g.wait(300)}
    step();const bush=`<path d="M-86 60 C-116 30 -92 -14 -54 -10 C-46 -56 24 -62 40 -24 C84 -34 112 14 84 60Z" fill="#4cb85c" ${st()}/><path d="M-40 22 q8 -12 16 0 M6 0 q8 -12 16 0 M34 30 q8 -12 16 0" fill="none" ${st(3.5)}/>`,l2=shuffle(TOPICS.hayvan);
    for(let i=0;i<3;i++){const w=l2[i];g.clearTray();g.scene(PLACE.hayvan()+kk(74,146,1,'saskin')+`<g id="hid" transform="translate(268 126) scale(1.05)"></g><g transform="translate(268 208)"><g id="bush" class="shk">${bush}</g></g>`);
      const play=async()=>{const my=++turn;g.hush();await animalSound(g,w);if(my===turn&&g.ask)$('bush')&&$('bush').setAttribute('class','')};
      const pre=g.say(i?null:'sound').then(play);
      const b=await ask(g,w,'q_'+w,3,null,{quiet:true,again:play,wrong:async k=>{turn++;stopSnd();await g.say('is_'+k);if(g.ask){$('bush').setAttribute('class','shk');play()}}});turn++;stopSnd();
      $('bush').setAttribute('class','');$('hid').innerHTML=`<g class="pop">${animal(w,'mutlu')}</g>`;g.SFX.whoosh();b.classList.add('right');await g.say(yes(),'is_'+w);await animalSound(g,w);await g.wait(300)}
    step();await repeatAfter(g,list.slice(0,3));
  },
  async renk(g,step){
    const B=(o={})=>spots(TOPICS.renk,w=>`<g class="flt" style="animation-delay:-${w.length*.7}s"><g transform="translate(0 -2)">${balloon(COL[w])}</g></g>`);
    step();g.full(true);g.scene(PLACE.renk()+kk(200,176,.8)+B());await meet(g,'renk','.it');
    step();g.scene(PLACE.renk()+kk(200,176,.8)+B());const list=shuffle(TOPICS.renk);
    for(let i=0;i<4;i++){const w=list[i],el=await pickIn(g,'.it',w,'p_'+w,i?null:'pop',k=>['is_'+k]);g.noise(.16,0,.5,1500,.5);g.sparkle(el,'confetti',22);el.remove();kmood('mutlu');await g.say(yes(),'is_'+w);await g.wait(250)}
    step();const l2=shuffle(TOPICS.renk).slice(0,4),seg=(i,c)=>`<g transform="translate(${142+i*62} ${i%2?206:218})"><path d="M-10 30 v12 M12 30 v12" ${st(6)}/><circle r="34" fill="${c}" ${st()}/></g>`;
    g.full(false);g.scene(meadow()+tree(372,120,.8)+`<g transform="translate(20 0)">${[3,2,1,0].map(i=>`<g id="s${i}">${seg(i,'#eeeaf6')}</g>`).join('')}<g transform="translate(78 186) scale(.86)"><path d="M-16 -40 Q-22 -62 -34 -66 M16 -40 Q22 -62 34 -66" fill="none" ${st()}/><circle cx="-35" cy="-67" r="7" fill="#ff7eb6" ${st(3)}/><circle cx="35" cy="-67" r="7" fill="#ff7eb6" ${st(3)}/><circle r="46" fill="#eeeaf6" ${st()}/>${cheeks()}${eyes('mutlu')}${mouth('mutlu')}</g></g>`+kk(330,70,.62));
    for(let i=0;i<4;i++){const w=l2[i],b=await ask(g,w,'q_'+w,i?3:2,i?null:'paint');await g.fly(card(w),b,$('s'+i));$('s'+i).innerHTML=`<g class="pop">${seg(i,COL[w])}</g>`;g.SFX.plop();await g.say(yes(),'is_'+w);await g.wait(200)}
    step();await repeatAfter(g,l2.slice(0,3));
  },
  async yemek(g,step){
    step();g.full(true);g.scene(PLACE.yemek()+kk(200,176,.8)+spots(TOPICS.yemek,w=>`<g transform="scale(.84)">${FOOD[w]}</g>`,1));await meet(g,'yemek','.it');
    step();g.full(false);g.scene(PLACE.yemek()+`<g transform="translate(0 6)">${kk(200,110,1.32,'saskin')}</g>`);const list=shuffle(TOPICS.yemek);
    for(let i=0;i<5;i++){const w=list[i],b=await ask(g,w,'q_'+w,i?(i>2?4:3):2,i?null:'feed');b.classList.add('gone');await g.fly(card(w),b,document.querySelector('#koko .jaw'));kmood('mutlu');
      for(let k=0;k<3;k++){g.noise(.09,0,.3,900+k*200,1);$('kk').setAttribute('class','');void $('kk').getBoundingClientRect();$('kk').setAttribute('class','bnc');await g.wait(200)}
      g.sparkle($('koko'),'heart',9);await g.say(i%2?'thanks':'yum');kmood('saskin')}
    step();await repeatAfter(g,list.slice(0,3));
  },
  async beden(g,step){
    const zone=(k,x,y,rx,ry,inn)=>`<g class="it" data-tap data-k="${k}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity="0"/><g class="b">${inn}</g></g>`;
    const bear=()=>`<path d="M112 1300 V330 C96 236 304 236 288 330 V1300Z" fill="${BEAR}" ${st()}/>`+zone('ears',98,46,36,36,`<circle cx="98" cy="46" r="34" fill="${BEAR}" ${st()}/><circle cx="98" cy="46" r="17" fill="#ffb9cc"/>`)+zone('ears',302,46,36,36,`<circle cx="302" cy="46" r="34" fill="${BEAR}" ${st()}/><circle cx="302" cy="46" r="17" fill="#ffb9cc"/>`)+
      `<ellipse cx="200" cy="138" rx="124" ry="116" fill="${BEAR}" ${st()}/><ellipse cx="200" cy="184" rx="66" ry="58" fill="${BL}"/><ellipse cx="112" cy="168" rx="17" ry="11" fill="#ff6f8f" opacity=".4"/><ellipse cx="288" cy="168" rx="17" ry="11" fill="#ff6f8f" opacity=".4"/>`+
      [148,252].map(x=>zone('eyes',x,100,32,30,`<circle cx="${x}" cy="102" r="22" fill="#fff" ${st()}/><circle cx="${x}" cy="104" r="12" fill="${INK}"/><circle cx="${x+5}" cy="98" r="4.5" fill="#fff"/><path d="M${x-20} 70 Q${x} 58 ${x+20} 70" fill="none" ${st(5)}/>`)).join('')+
      zone('nose',200,146,31,25,`<path d="M176 136 Q200 124 224 136 Q220 160 200 164 Q180 160 176 136Z" fill="${INK}" ${st()}/><path d="M188 138 Q194 134 202 135" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`)+
      zone('mouth',200,202,46,28,`<path d="M164 186 Q200 196 236 186 Q232 226 200 226 Q168 226 164 186Z" fill="#a8324f" ${st()}/><path d="M184 218 Q200 204 216 218 Q200 230 184 218Z" fill="#ff8fa8"/>`)+
      [[60,236,1],[340,236,-1]].map(([x,y,s])=>zone('hands',x,y,42,42,`<g transform="translate(${x} ${y}) scale(${s} 1)"><circle r="36" fill="${BEAR}" ${st()}/><ellipse cy="7" rx="17" ry="14" fill="#ffb9cc"/><circle cx="-19" cy="-12" r="7" fill="#ffb9cc"/><circle cx="0" cy="-19" r="7" fill="#ffb9cc"/><circle cx="19" cy="-12" r="7" fill="#ffb9cc"/></g>`)).join('');
    const sc=()=>g.scene(PLACE.beden()+bear()+kk(376,96,.42)),pair=k=>document.querySelectorAll(`.it[data-k="${k}"]`);
    step();g.full(true);sc();{ /* a pair counts once */
      let n=0;const seen=new Set();for(;;){const el=await g.taps('.it',1,null,{say:n?null:'t_beden',answer:()=>[...document.querySelectorAll('.it')].find(e=>!seen.has(e.dataset.k)),again:()=>n?animate():g.say('t_beden')});
        const k=el.dataset.k;g.SFX.pop();pair(k).forEach(e=>{const b=e.querySelector('.b');b.setAttribute('class','b');void e.getBoundingClientRect();b.setAttribute('class','b bnc')});g.sparkle(el,'spark',7);if(!seen.has(k)){seen.add(k);n++}
        if(n>=5){await meetWord(g,k);break}meetWord(g,k)}
      function animate(){const e=[...document.querySelectorAll('.it')].find(e=>!seen.has(e.dataset.k));if(e)g.pointAt(e)}}
    await g.wait(300);turn++;step();const list=shuffle(TOPICS.beden);
    for(let i=0;i<5;i++){const w=list[i];const el=await pickIn(g,'.it',w,'q_'+w,i?null:'touch',k=>['is_'+k]);g.SFX.ding();pair(w).forEach(e=>g.sparkle(e,'heart',9));kmood('mutlu');await g.say(yes());await g.wait(200);kmood('sakin')}
    step();const l2=shuffle(TOPICS.beden).slice(0,3);
    await yourTurn(g,l2,'you',w=>{document.querySelectorAll('.it .b').forEach(b=>b.setAttribute('class','b'));pair(w).forEach(e=>{e.querySelector('.b').setAttribute('class','b beat2');g.sparkle(e,'spark',8)})});
  },
  async hareket(g,step){
    step();g.full(false);const sc=()=>g.scene(PLACE.hareket()+kk(68,128,.86)+`<g id="hero" transform="translate(246 138) scale(1.02)"><g>${rab('mutlu',['M-30 56 Q-50 70 -40 88','M30 56 Q50 70 40 88'])}</g></g>`);sc();
    $('tray').className='tray';$('tray').style.setProperty('--n',5);$('tray').innerHTML=TOPICS.hareket.map(w=>`<button class="opt act" data-k="${w}" data-tap>${card(w)}</button>`).join('');await meet(g,'hareket','.act');
    step();const list=shuffle(TOPICS.hareket);g.clearTray();
    for(let i=0;i<4;i++){const w=list[i];await ask(g,w,'q_'+w,i?3:2,i?null:'act');hero(w);await g.say(yes(),'is_'+w);await g.wait(900);sc()}
    step();await yourTurn(g,shuffle(['jump','dance','clap','run','sleep']).slice(0,3),'you',hero);
  },
  async sayi(g,step){
    const P=[[66,142],[200,152],[334,142],[122,244],[282,244]];
    step();g.full(true);g.scene(PLACE.sayi()+kk(200,38,.42)+P.map(([x,y],i)=>`<g class="it" data-tap data-k="${i}" transform="translate(${x} ${y})"><circle r="52" fill="#fff" opacity="0"/><g class="b"><g class="flt" style="animation-delay:-${i*.6}s"><g transform="scale(1.2)">${duck}</g></g></g></g>`).join(''));await meet(g,'sayi','.it');
    step();g.full(false);const list=shuffle(NUM);g.scene(PLACE.sayi()+kk(66,130,.9)+'<g id="pd"></g>');
    for(let i=0;i<4;i++){const w=list[i],n=NUM.indexOf(w)+1,b=await ask(g,w,'q_'+w,i?3:2,i?null:'listen');await g.fly(card(w),b,$('pd'));$('pd').innerHTML=SPOT[n].map(([x,y])=>`<g transform="translate(${266+x*1.9} ${168+y*1.7}) scale(.95)"><g class="pop">${duck}</g></g>`).join('');await g.say(yes(),'is_'+w);await g.wait(350)}
    step();const cs=[pick1([2,3]),pick1([4,5])];
    for(let r=0;r<2;r++){const n=cs[r],w=NUM[n-1];g.clearTray();g.full(true);
      g.scene(hall()+kk(66,132,.9)+`<g transform="translate(236 206)"><g id="cnd"></g><path d="M-74 -10 V50 H74 V-10Z" fill="#fff" ${st()}/><path d="M-74 -10 Q-74 -26 0 -26 Q74 -26 74 -10 V6 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0 q-9 16 -18.5 0Z" fill="${r?'#ff8fc8':'#8d5a3c'}" ${st()}/><ellipse cy="54" rx="98" ry="11" fill="#fff" ${st()}/></g><g id="box" data-tap transform="translate(352 90)"><circle r="54" fill="#fff" ${st()}/><g class="b">${[-22,0,22].map((x,i)=>`<g transform="translate(${x} 8)">${candle(i)}</g>`).join('')}</g></g>`);
      await g.taps('#box',n,(el,i)=>{const x=(i-(n-1)/2)*26;$('cnd').insertAdjacentHTML('beforeend',`<g transform="translate(${x} -40)"><g class="pop">${candle(i)}</g></g>`);g.SFX.bell(i);if(i<n-1)g.say('w_'+NUM[i])},{say:'c_'+w,pre:r?null:'candle',answer:()=>$('box')});
      mark(g,w,true);await g.say('w_'+w);await g.wait(200);g.SFX.yay();g.sparkle($('cnd'),'confetti',24);kmood('mutlu');await g.say('thanks');await g.wait(300)}
    step();await repeatAfter(g,NUM.slice(0,3));
  },
  /* the birthday: words from every place, the missed ones first */
  async parti(g,step){
    const W=g.S.words||{},score=w=>{const x=W[w];return x?(x.no+.2)/(x.ok+x.no+.4):.5},pool=shuffle(['hayvan','renk','yemek','sayi'].flatMap(t=>TOPICS[t])).sort((a,b)=>score(b)-score(a)),list=[];
    for(const w of pool)if(list.length<6&&list.filter(x=>topicOf(x)===topicOf(w)).length<2)list.push(w);
    g.full(false);g.scene(hall()+kk(200,132,.95,'mutlu')+`<path d="M174 98 L200 34 L226 98 Q200 108 174 98Z" fill="#ffd93d" ${st()}/><path d="M184 78 L211 62 M178 92 L220 80" stroke="#ff5a8a" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="32" r="9" fill="#ff5a8a" ${st(3)}/>`+Array.from({length:6},(_,i)=>{const [x,y]=[[52,96],[52,232],[132,262],[268,262],[348,232],[348,96]][i];return `<g transform="translate(${x} ${y})"><circle r="34" fill="#fff" opacity=".75" ${st(3)} stroke-dasharray="8 7"/><g id="g${i}"></g></g>`}).join(''));
    await g.say('party','birthday');
    for(let i=0;i<6;i++){step();const w=list[i],o=shuffle(list.filter(x=>x!==w&&topicOf(x)!==topicOf(w))).slice(0,1),b=await ask(g,w,'q_'+w,3,null,{others:[...o,...others(w,1)]});b.classList.add('gone');await g.fly(card(w),b,$('g'+i));
      const v=VB[topicOf(w)].split(' ').map(Number);$('g'+i).innerHTML=`<g class="pop"><g transform="scale(${(56/Math.max(v[2],v[3])).toFixed(2)}) translate(${-(v[0]+v[2]/2)} ${-(v[1]+v[3]/2)})">${inner(w)}</g></g>`;await g.say(i%2?'thanks':yes(),'w_'+w);await g.wait(200)}
    g.clearTray();await g.say('bye');
  }
};
const candle=i=>`<rect x="-7" y="-12" width="14" height="38" rx="4" fill="${Object.values(COL)[i%5]}" ${st(3.5)}/><path class="flt" d="M0 -34 Q11 -20 0 -14 Q-11 -20 0 -34Z" fill="#ffb52e" ${st(3)}/>`;
function hero(w){const h=$('hero');if(h){h.innerHTML=`<g class="do-${w}">${DO[w]()}</g>`;if(w==='clap')[0,.45,.9,1.35].forEach(t=>window.__oyun.G.noise(.07,t,.3,1700,.7));if(w==='jump')[0,.7,1.4].forEach(t=>window.__oyun.G.tone(260,.22,t,'sine',.2,620));if(w==='dance')[523,659,784,659,523,784].forEach((f,i)=>window.__oyun.G.tone(f,.2,i*.22,'triangle',.1));if(w==='run')Array.from({length:8},(_,i)=>window.__oyun.G.tone(170,.07,i*.17,'sine',.25,90))}}

/* ---------- the map ---------- */
const DOOR={hayvan:()=>`<g transform="scale(.62)">${aHead('cat')}</g>`,renk:()=>['red','yellow','blue'].map((c,i)=>`<g transform="translate(${[-17,17,0][i]} ${[-4,-4,-14][i]}) scale(.5)">${balloon(COL[c])}</g>`).join(''),yemek:()=>`<g transform="scale(.76)">${FOOD.apple}</g>`,beden:()=>`<g transform="scale(.62)">${head('ayi','mutlu')}</g>`,hareket:()=>`<g transform="translate(0 -2) scale(.33)">${DO.jump()}</g>`,sayi:()=>`<g transform="scale(.7)">${ducks(3)}</g>`,parti:()=>`<g transform="translate(0 6)"><rect x="-26" y="-8" width="52" height="34" rx="5" fill="#c79bff" ${st()}/><path d="M0 -8 V26" stroke="#ffd93d" stroke-width="9"/><rect x="-31" y="-19" width="62" height="14" rx="5" fill="#8d5fd6" ${st()}/><path d="M0 -19 C-24 -40 -28 -14 0 -19 C24 -40 28 -14 0 -19" fill="#ffd93d" ${st(3.5)}/></g>`};
const DP=[[66,58],[200,48],[334,58],[52,166],[348,166],[122,252],[278,252]],DC=['#c9f2b8','#cfe9ff','#ffe3a3','#ffd3e3','#d7f0c0','#bfe8ff','#e6dcff'];
let greeted=false;
async function start(g){
  turn++;stopSnd();const done=g.S.done||{};g.full(true);
  g.scene(meadow()+kk(200,166,.72,'mutlu')+ORDER.map((t,i)=>`<g class="door" data-tap data-k="${t}" transform="translate(${DP[i][0]} ${DP[i][1]})"><g class="b"><circle r="45" fill="${DC[i]}" ${st(5)}/>${DOOR[t]()}</g>${done[t]?`<polygon points="${starPts(32,-32,17,7.5)}" fill="#ffcb3d" ${st(3.5)}/>`:''}</g>`).join(''));
  const el=await g.taps('.door',1,null,{say:'menu',pre:greeted?null:['hello','hi','hello2'],answer:()=>document.querySelector(`.door[data-k="${ORDER.find(t=>!done[t])||pick1(ORDER)}"]`)});greeted=true;
  g.SFX.ding();g.sparkle(el,'spark',14);await g.wait(300);g.go(()=>room(g,el.dataset.k),true);
}
const STEPS={hayvan:4,renk:4,yemek:3,beden:3,hareket:3,sayi:4,parti:6};
async function room(g,t){
  let n=0;await ROOM[t](g,()=>g.steps(STEPS[t],n++));
  g.steps(STEPS[t],STEPS[t]);g.clearTray();g.full(true);
  g.scene(PLACE[t]()+kk(200,118,1.3,'mutlu')+(t==='parti'?at(70,160,.7,friend('kedi','mutlu'),'swg')+at(330,160,.7,friend('ayi','mutlu'),'swg'):''));$('kk').setAttribute('class','dnc');
  g.done(t,TOTAL);g.star(t==='parti');await g.wait(700);await g.say(t==='parti'?'end':'star');await g.wait(900);g.go(start);
}
const G=Oyun({key:'ingilizce-v1',title:{tr:'Koko ile İngilizce',en:'English with Coco'},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  onVoice:l=>$('play').classList.toggle('talk',l==='en'), /* Koko's beak */
  start,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#ffe3a3" ${st(5)}/><g transform="translate(50 56) scale(.62)">${koko('mutlu')}</g>`,'0 0 100 100','clip'),
  splash:()=>meadow()+at(70,150,.8,animal('cat','mutlu'),'swg')+at(334,150,.8,animal('cow','mutlu'),'bob')+kk(200,96,1.25,'mutlu')});
Object.assign(window.__oyun,{start,room,ROOM,card,TOPICS});
