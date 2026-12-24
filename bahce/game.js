/* İpek'in Minik Bahçesi: choose a seed, dig, sow, water, bring out the sun, let the bee visit, harvest by counting,
   then put seed, sprout and plant in order. The soil is cut open, so roots and carrots can be seen growing. */
const KINDS=['havuc','domates','cilek','kabak','aycicek'];
const FR={ /* fruit around 0,0 */
  havuc:`<path d="M-4 -30 C-22 -52 -14 -58 -5 -36 C-8 -62 6 -64 3 -36 C14 -58 22 -50 5 -30Z" fill="#4cb85c" ${st(3)}/><path d="M-15 -26 C-19 -4 -6 24 0 38 C6 24 19 -4 15 -26 C10 -34 -10 -34 -15 -26Z" fill="#ff8f3a" ${st()}/><path d="M-13 -14 H-3 M13 -4 H4 M-8 8 H0" ${st(2.5)}/>`,
  domates:`<circle r="19" fill="#ff4b4b" ${st()}/><path d="M0 -15 L-13 -21 L-5 -12 L-10 -3 L0 -10 L10 -3 L5 -12 L13 -21Z" fill="#4cb85c" ${st(2.5)}/><path d="M-11 2 Q-10 -5 -5 -7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  cilek:`<path d="M0 22 C-24 6 -20 -14 -2 -12 C20 -16 24 6 0 22Z" fill="#ff3f5e" ${st()}/><path d="M0 -10 L-14 -17 L-7 -8 L-11 -1 L0 -7 L11 -1 L7 -8 L14 -17Z" fill="#4cb85c" ${st(2.5)}/>${[[-9,3],[0,1],[9,3],[-4,10],[5,10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" fill="#ffe9a8"/>`).join('')}`,
  kabak:`<path d="M-3 -20 Q-6 -34 6 -36" fill="none" ${st(9)}/><path d="M-3 -20 Q-6 -34 6 -36" fill="none" stroke="#4cb85c" stroke-width="4"/><ellipse cx="-20" rx="17" ry="22" fill="#ff9a2e" ${st()}/><ellipse cx="20" rx="17" ry="22" fill="#ff9a2e" ${st()}/><ellipse rx="18" ry="24" fill="#ffad47" ${st()}/>`,
  aycicek:`${Array.from({length:14},(_,i)=>`<ellipse cy="-24" rx="7.5" ry="13" fill="${i%2?'#ffc21a':'#ffd93d'}" ${st(2.5)} transform="rotate(${i*360/14})"/>`).join('')}<circle r="17" fill="#7a4a26" ${st()}/><path d="M-9 -7 L9 7 M-9 7 L9 -7 M0 -12 V12 M-12 0 H12" stroke="#5a3215" stroke-width="2.5"/>`
};
const SEEDC={havuc:'#c79a5e',domates:'#e6c88a',cilek:'#d9a441',kabak:'#fff3d6',aycicek:'#4a4458'};
const seed=(k,s=1)=>`<g transform="scale(${s})"><path d="M0 -13 C11 -4 10 11 0 12 C-10 11 -11 -4 0 -13Z" fill="${SEEDC[k]}" ${st(3)}/>${k==='aycicek'?'<path d="M0 -8 V8 M-5 -2 V7 M5 -2 V7" stroke="#fff" stroke-width="1.8"/>':'<path d="M-4 0 Q-4 -5 -1 -7" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>'}</g>`;
const packet=k=>svg(`<path d="M16 10 L24 4 L32 10 L40 4 L50 10 L60 4 L68 10 L76 4 L84 10 V94 H16Z" fill="#fff6dc" ${st()}/><rect x="16" y="78" width="68" height="16" fill="#8fd97a" ${st(3)}/><g transform="translate(50 ${k==='havuc'?50:46}) scale(${k==='havuc'?.74:k==='domates'||k==='cilek'?1.25:k==='kabak'?.8:.82})">${FR[k]}</g>`);
const leaf=(x,y,r,s=1,c='#5cc96b')=>`<path d="M0 0 C10 -16 32 -14 38 0 C28 12 10 10 0 0Z" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${c}" ${st(3)}/>`;
const stem=(d,w=7)=>`<path d="${d}" fill="none" ${st(w+5)}/><path d="${d}" fill="none" stroke="#5cc96b" stroke-width="${w-1}" stroke-linecap="round"/>`;
const bloom=(x,y,c='#fff',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${[0,72,144,216,288].map(a=>`<circle cy="-8" r="6" fill="${c}" ${st(2)} transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffcb3d" ${st(2)}/></g>`;
const root=(s=1)=>`<g class="rootg"><path d="M0 0 C-3 12 4 18 0 34 M0 10 C-10 14 -12 20 -20 24 M0 15 C9 18 12 24 20 26" transform="scale(${s})" fill="none" stroke="#fff6dc" stroke-width="4.5" stroke-linecap="round"/></g>`;
const fruit=(k,x,y,s=1)=>`<g class="fruit" data-tap transform="translate(${x} ${y})"><circle r="${30*s}" fill="#fff" opacity="0"/><g><g transform="scale(${s})">${FR[k]}</g></g></g>`;
const sprout=(s=1)=>stem(`M0 0 V${-22*s}`,5)+leaf(0,-22*s,-28,.6*s)+`<g transform="scale(-1 1)">${leaf(0,-22*s,-28,.6*s)}</g>`;
const COLS=[-123,-45,33,111];
/* the plant standing at 0,0 (soil line). stage: 0 seed, 1 root, 2 sprout, 3 leaves, 4 flowers, 5 ripe */
function plant(k,n){
  const under=x=>`<g transform="translate(${x} 34)">${seed(k,.9)}</g>`,G2=(x,s)=>`<g transform="translate(${x} 0)"><g class="grow">${s}</g></g>`;
  if(k==='havuc'){
    const top=s=>[-24,-8,8,24].map((r,i)=>stem(`M0 0 Q${r*.4*s} ${-24*s} ${r*s} ${-(i%3?48:38)*s}`,4)+leaf(r*s,-(i%3?44:34)*s,r<0?-130:-50,.42*s)).join('');
    if(n===5)return COLS.map(x=>fruit(k,x,34,1.15)).join('');
    return COLS.map(x=>(n<3?under(x):'')+(n?`<g transform="translate(${x} ${n<3?46:0}) scale(${n<3?.8:1})">${n<3?root(.8):`<path d="M-7 2 C-7 20 -2 34 0 42 C2 34 7 20 7 2Z" fill="#ff8f3a" ${st(3)}/>`}</g>`:'')+(n===2?G2(x,stem('M0 34 V0',4)+sprout(.8)):n>=3?G2(x,top(1)):'')).join('');
  }
  const base=n<=2?under(0)+(n?`<g transform="translate(0 46)">${root(n===1?1:1.3)}</g>`:'')+(n===2?G2(0,stem('M0 34 V0',5)+sprout(1.3)):''):`<g transform="translate(0 2)">${root(1.9)}</g>`;
  if(n<3)return base;
  let up='',f='';
  if(k==='domates'){up=`<path d="M12 6 V-150" ${st(9)}/><path d="M12 6 V-150" stroke="#c8915a" stroke-width="4.5"/>`+stem('M0 4 C-8 -50 10 -90 0 -140')+stem('M0 -45 Q-30 -55 -48 -40',5)+stem('M0 -70 Q30 -84 52 -66',5)+stem('M0 -105 Q-28 -118 -40 -102',5)+[[0,-25,-150],[2,-35,-25],[-2,-85,-155],[4,-95,-30],[0,-125,-140],[0,-138,-60]].map(a=>leaf(a[0],a[1],a[2],.95)).join('');
    const P=[[-48,-28],[52,-54],[-40,-88],[24,-24],[30,-112]];f=n===4?P.map(p=>bloom(p[0],p[1],'#ffe45c')).join(''):n===5?P.map(p=>fruit(k,p[0],p[1],1.05)).join(''):''}
  else if(k==='cilek'){up=[[-66,-150],[-44,-120],[0,-95],[44,-60],[66,-30]].map(([x,r])=>stem(`M0 4 Q${x*.4} -30 ${x} -34`,5)).join('')+[[-66,-34,-165],[-60,-40,-105],[-22,-46,-130],[0,-42,-90],[22,-46,-50],[60,-40,-75],[66,-34,-15],[-30,-26,-160],[30,-26,-20]].map(a=>leaf(a[0],a[1],a[2],1.05)).join('');
    const P=[[-92,-16],[-34,-14],[34,-14],[92,-16]];f=n===4?P.map(p=>bloom(p[0],p[1]-12,'#fff',1.15)).join(''):n===5?P.map(p=>fruit(k,p[0],p[1],1.2)).join(''):''}
  else if(k==='kabak'){up=stem('M0 4 C-20 -30 -90 -40 -130 -6',6)+stem('M0 4 C20 -34 90 -40 130 -6',6)+[[-30,-22,-120,1.3],[-78,-28,-100,1.4],[-120,-14,-140,1.2],[30,-22,-60,1.3],[78,-28,-80,1.4],[120,-14,-40,1.2],[0,-10,-90,1.6]].map(a=>leaf(...a)).join('');
    const P=[[-92,-14],[0,-18],[92,-14]];f=n===4?P.map(p=>bloom(p[0],p[1]-16,'#ffb52e',1.5)).join(''):n===5?P.map((p,i)=>fruit(k,p[0],p[1],i===1?1.35:1.05)).join(''):''}
  else{const X=[[-78,-86],[0,-122],[78,-92]];up=X.map(([x,y])=>stem(`M${x} 4 V${y+(n===3?20:0)}`,7)+leaf(x,y*.35,-150,.9)+leaf(x,y*.5,-30,.9)+(n<5?`<circle cx="${x}" cy="${y+(n===3?16:0)}" r="${n===3?11:15}" fill="#7bd36a" ${st()}/>`:'')).join('');f=n===5?X.map(p=>fruit(k,p[0],p[1],1.05)).join(''):''}
  return base+`<g class="grow">${up}</g>${f?`<g class="pop">${f}</g>`:''}`;
}
const GY=196; /* soil line */
const TOOLS={
  kurek:`<path d="M0 -46 V8" ${st(12)}/><path d="M0 -46 V8" stroke="#c8915a" stroke-width="6"/><path d="M-13 -48 H13" ${st(9)}/><path d="M-17 4 H17 V24 Q12 42 0 46 Q-12 42 -17 24Z" fill="#aebfd6" ${st()}/>`,
  su:`<path d="M20 -10 C46 -22 46 24 20 14" fill="none" ${st(11)}/><path d="M20 -10 C46 -22 46 24 20 14" fill="none" stroke="#4aa8ff" stroke-width="5"/><path d="M-20 14 L-46 -14" ${st(13)}/><path d="M-20 14 L-46 -14" stroke="#4aa8ff" stroke-width="7"/><path d="M-54 -8 L-40 -24" ${st(9)}/><path d="M-22 -16 H22 V28 H-22Z" fill="#4aa8ff" ${st()}/><ellipse cy="-16" rx="22" ry="7" fill="#8fd3ff" ${st(3)}/><path d="M0 -2 q-9 13 0 17 q9 -4 0 -17Z" fill="#fff"/>`,
  corap:`<path d="M-14 -42 H16 V4 C16 12 26 14 34 20 C42 30 32 40 20 38 L-8 34 C-18 30 -14 14 -14 4Z" fill="#ff7eb6" ${st()}/><path d="M-14 -26 H16 M-14 -12 H16" stroke="#fff" stroke-width="7"/><path d="M-14 -42 H16 V4" fill="none" ${st()}/><path d="M-14 -42 V6" ${st()}/>`,
  top:`<circle r="36" fill="#ff5a5a" ${st()}/><path d="M-36 0 C-12 -14 12 -14 36 0 C12 14 -12 14 -36 0Z" fill="#fff" ${st(3)}/><circle r="8" fill="#ffd93d" ${st(3)}/>`,
  dondurma:`<path d="M-20 0 L0 46 L20 0Z" fill="#f0b566" ${st()}/><circle cx="-12" cy="-8" r="17" fill="#ff9fc8" ${st()}/><circle cx="13" cy="-8" r="17" fill="#fff3c4" ${st()}/><circle cy="-27" r="17" fill="#a7e3d2" ${st()}/><circle cy="-46" r="6" fill="#ff4b4b" ${st(3)}/>`
};
const tool=k=>svg(TOOLS[k],'-58 -58 116 116');
const basket=()=>`<g id="basket" transform="translate(364 ${GY-8})"><path d="M-30 -14 C-28 -54 28 -54 30 -14" fill="none" ${st(8)}/><path d="M-30 -14 C-28 -54 28 -54 30 -14" fill="none" stroke="#d99a5b" stroke-width="3"/><path d="M-36 -16 H36 L28 18 H-28Z" fill="#e0a566" ${st()}/><path d="M-33 -4 H33 M-30 8 H30" stroke="#a86b3c" stroke-width="3"/></g>`;
function garden(o={}){
  return sky('#aee2ff','#f1fbff')+`<path d="M-900 160 Q-600 100 -300 150 T100 140 T500 145 T1300 130 V400 H-900Z" fill="#b5e6a0"/>`+
    `<g class="sunny${o.sun?' up':''}" id="sun">${sunny(66,58,.72)}</g>`+(o.sun?'':[[40,62,.95],[98,50,.85],[74,86,1]].map((c,i)=>cloud(c[0],c[1],c[2],'#fff','flt',`class="cl" data-tap id="cl${i}"`)).join(''))+
    `<g>${Array.from({length:9},(_,i)=>`<g transform="translate(${-340+i*135} ${GY-16})"><path d="M-8 24 V-22 L0 -32 L8 -22 V24Z" fill="#fffaf0" ${st(3)}/></g>`).join('')}<path d="M-900 ${GY-18} H1300" ${st(9)}/><path d="M-900 ${GY-18} H1300" stroke="#fffaf0" stroke-width="4"/></g>`+
    `<path d="M-900 ${GY} H1300 V1400 H-900Z" fill="#a8713f" ${st()}/><path d="M-900 ${GY+72} Q-700 ${GY+60} -400 ${GY+74} T200 ${GY+70} T1300 ${GY+66} V1400 H-900Z" fill="#8c5a30"/><path d="M-900 ${GY-3} H1300 V${GY+9} ${Array.from({length:74},(_,i)=>`q-7.5 9 -15 0 q-7.5 -7 -15 0`).join(' ')} Z" fill="#6cc95f" ${st(3)}/>`+
    [[36,250,9],[330,262,12],[372,232,7],[64,288,13],[-70,250,14],[470,268,13],[150,290,8]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r*1.4}" ry="${r}" fill="#d9c3a5" ${st(3)}/>`).join('')+
    `<g transform="translate(300 292)"><g class="flt"><path d="M-22 0 Q-14 -12 -6 0 T10 0 T24 -4" fill="none" ${st(11)}/><path d="M-22 0 Q-14 -12 -6 0 T10 0 T24 -4" fill="none" stroke="#ff9fb8" stroke-width="6"/><circle cx="23" cy="-5" r="1.8" fill="${INK}"/></g></g>`+
    `<g id="hole"></g><g id="plant" transform="translate(${o.px||190} ${GY})"></g><g id="over"></g>`+basket();
}
const put=(k,n)=>{$('plant').innerHTML=plant(k,n)};
const EAT={havuc:'tavsan',domates:'ayi',cilek:'kedi',kabak:'kopek',aycicek:'kus'};
let first=true;
async function menu(g){
  const L1=first?['hello','pick']:['next'];first=false;
  g.scene(garden({sun:true})+at(196,GY-72,.62,ipekFig(),'bob'));
  const k=await g.choose({say:L1,ok:KINDS,opts:KINDS.map(k=>({key:k,html:packet(k)}))});
  await g.wait(300);g.go(()=>grow(g,k),true);
}
/* İpek in dungarees, head at 0,0, feet at about y=118 */
const ipekFig=(m='mutlu')=>`<path d="M-15 88 V112 M15 88 V112" ${st(20)}/><path d="M-15 88 V110 M15 88 V110" stroke="#5b8fd6" stroke-width="13"/><path d="M-26 114 h18 M8 114 h18" ${st(13)}/><path d="M-26 114 h18 M8 114 h18" stroke="#ff5a5a" stroke-width="6" stroke-linecap="round"/><path d="M-26 54 Q-48 66 -42 84 M26 54 Q48 66 42 84" fill="none" ${st(17)}/><path d="M-26 54 Q-48 66 -42 84 M26 54 Q48 66 42 84" fill="none" stroke="#ffd93d" stroke-width="10" stroke-linecap="round"/><path d="M-26 48 H26 L32 94 H-32Z" fill="#ffd93d" ${st()}/><path d="M-18 62 H18 V74 H30 L33 96 H-33 L-30 74 H-18Z" fill="#5b8fd6" ${st()}/>`+ipekHead(m);

async function grow(g,k){
  const N=8;g.scene(garden());g.steps(N,0);await g.say('sow_'+k);
  const T=html=>{$('tray').className='tray big';$('tray').innerHTML=`<button class="opt tool" data-tap>${html}</button>`};
  /* dig */
  T(tool('kurek'));const xs=k==='havuc'?COLS:[0];let dig=0;
  const hole=()=>{$('hole').innerHTML=xs.map(x=>`<path d="M${190+x-24} ${GY-4} C${190+x-18} ${GY-4+dig*17} ${190+x+18} ${GY-4+dig*17} ${190+x+24} ${GY-4}Z" fill="#5f3a1c" ${st(3)}/>`).join('')+`<g transform="translate(${190+(k==='havuc'?-168:52)} ${GY-4})"><path class="pop" d="M-22 6 Q0 ${-8-dig*7} 22 6Z" fill="#a8713f" ${st(3)}/></g>`};
  await g.taps('.tool',3,()=>{dig++;hole();g.noise(.18,0,.3,500,.8,200);const c=$('hole').firstChild.getBoundingClientRect();g.burst(c.left+c.width/2,c.top,'spark',5)},{say:'dig'});
  g.steps(N,1);await g.wait(450);
  /* sow */
  T(svg(seed(k,3.4),'-58 -58 116 116'));const seedBtn=document.querySelector('.tool');
  await g.taps('.tool',1,null,{say:'seed'});
  $('plant').insertAdjacentHTML('beforeend',`<g id="tgt" transform="translate(0 34)"><rect x="-14" y="-14" width="28" height="28" opacity="0"/></g>`);
  const drop=g.fly(svg(seed(k,3.4),'-58 -58 116 116'),seedBtn,$('tgt'));g.clearTray();await drop;put(k,0);g.SFX.pop();await g.wait(350);$('hole').innerHTML='';g.SFX.thud();g.steps(N,2);await g.wait(400);
  /* what does it need? */
  const no=shuffle(['corap','top','dondurma']).slice(0,2);
  await g.choose({say:'need',ok:'su',opts:shuffle(['su',...no]).map(x=>({key:x,html:tool(x)})),wrong:x=>'no_'+x});
  await g.wait(350);T(tool('su'));let rained=0;
  const can=on=>{$('over').innerHTML=on?`<g transform="translate(268 ${GY-118}) rotate(-24) scale(1.05)">${TOOLS.su}</g><g class="pour" fill="none" stroke="#5db8ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 14">${[0,1,2,3].map(i=>`<path d="M${208-i*7} ${GY-112+i*3} Q${196-i*9} ${GY-80} ${194-i*11} ${GY-4}"/>`).join('')}</g>`:''};
  await g.hold('.tool',2600,p=>{if(p>rained){rained+=.12;g.noise(.16,0,.13,2600,.6)}},{say:'water',down:()=>can(true),up:()=>can(false)});
  g.clearTray();g.steps(N,3);put(k,1);g.SFX.bell(1);await g.say('root');put(k,2);g.SFX.bell(3);g.steps(N,4);await g.say('sprout',g.good());
  /* sun */
  await g.taps('.cl',3,el=>{g.SFX.whoosh();el.classList.add('used');const f=el.querySelector('g');f.classList.remove('flt');f.classList.add('away');f.style.transform=`translate(${pick1([-1,1])*320}px,-40px)`},{say:'sun',once:true});
  $('sun').classList.add('up');[0,1,2].forEach(i=>g.tone([523,659,784][i],.5,i*.15,'sine',.14));await g.wait(1300);put(k,3);g.steps(N,5);g.SFX.bell(4);await g.say('leaf');
  /* the bee */
  if(k!=='havuc'&&k!=='aycicek'){
    put(k,4);$('over').innerHTML=`<g class="mvb" style="transition:transform .9s ease-in-out"><g transform="translate(300 74)"><g class="bee" data-tap><circle r="46" fill="#fff" opacity="0"/><ellipse cx="-4" cy="-17" rx="10" ry="15" fill="#e6f6ff" ${st(3)} transform="rotate(-18)"/><ellipse cx="10" cy="-17" rx="10" ry="15" fill="#e6f6ff" ${st(3)} transform="rotate(14)"/><ellipse rx="24" ry="17" fill="#ffd93d" ${st()}/><path d="M-7 -15 V15 M5 -16 V16" stroke="${INK}" stroke-width="6"/><circle cx="16" cy="-3" r="2.8" fill="${INK}"/><path d="M13 5 q4 4 7 0" fill="none" ${st(2.5)}/></g></g></g>`;
    const buzz=()=>{for(let i=0;i<4;i++)g.tone(210+i%2*25,.14,i*.13,'sawtooth',.05)};
    await g.taps('.bee',1,buzz,{say:'bee'});document.querySelector('.mvb').style.transform=k==='domates'?'translate(-66px,30px)':k==='cilek'?'translate(-80px,66px)':'translate(-112px,62px)';
    await g.wait(1000);g.burst(...Object.values(g.center(document.querySelector('.bee'))),'spark',10);g.SFX.ding();await g.say('beeOk');$('over').innerHTML='';
  }
  /* harvest */
  put(k,5);g.steps(N,6);g.SFX.ding();await g.say('ripe_'+k);
  const n=document.querySelectorAll('.fruit').length;let got=0;
  await g.taps('.fruit',n,async(el,i)=>{const html=svg(FR[k],'-50 -50 100 100');g.SFX.bell(i);g.say('n'+(i+1));await g.fly(html,el,$('basket'));g.SFX.pop();if(!$('basket'))return;
    $('basket').insertAdjacentHTML('afterbegin',`<g transform="translate(${-20+(got%3)*20} ${-20-Math.floor(got/3)*12}) scale(.62) rotate(${got*17-20})">${FR[k]}</g>`);got++},{say:'pickAll',once:true});
  await g.wait(1500);$('over').innerHTML=at(196,GY-76,.66,friend(EAT[k],'mutlu'),'pop');g.sparkle($('over').firstChild,'heart',10);await g.say('eat_'+k);await g.wait(300);
  /* order */
  g.steps(N,7);const pics=[svg(`<path d="M0 62 H100 V100 H0Z" fill="#a8713f" ${st(3)}/><g transform="translate(50 44)">${seed(k,2)}</g>`),svg(`<path d="M0 74 H100 V100 H0Z" fill="#a8713f" ${st(3)}/><g transform="translate(50 74)">${sprout(1.9)}</g>`),svg(`<g transform="translate(50 ${k==='havuc'?58:50}) scale(${k==='havuc'?1.05:k==='kabak'?1.15:k==='aycicek'?1.2:2})">${FR[k]}</g>`)];
  const frame=(i,inner)=>`<g transform="translate(${72+i*128} 118)"><rect x="-54" y="-58" width="108" height="116" rx="18" fill="#fffdfb" ${st(5)} ${inner?'':'stroke-dasharray="12 10"'}/>${inner?`<svg x="-46" y="-50" width="92" height="100" viewBox="0 0 100 100" class="pop">${inner.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`:[...Array(i+1)].map((_,j)=>`<circle cx="${(j-i/2)*22}" r="8" fill="#e6dcf5"/>`).join('')}</g>`;
  const have=[];const draw=()=>g.scene(sky('#fff6d6','#dff6d8')+ground(236,'#8fd97a')+[0,1,2].map(i=>frame(i,have[i])).join('')+[0,1].map(i=>`<path d="M${128+i*128} 118 h14 m-7 -7 l7 7 l-7 7" fill="none" ${st(5)}/>`).join('')+at(40,236,.42,friend(EAT[k],'mutlu'),'bob')+at(360,236,.42,ipekFig(),'bob'));
  let left=shuffle([0,1,2]);draw();
  for(let i=0;i<2;i++){await g.choose({say:'order'+(i+1),ok:String(i),opts:left.map(x=>({key:String(x),html:pics[x]})),wrong:()=>['think','order'+(i+1)]});have[i]=pics[i];draw();await g.say('yes'+(i+1));left=left.filter(x=>x!==i)}
  await g.choose({say:'order3',ok:'2',opts:[{key:'2',html:pics[2]}]});have[2]=pics[2];draw();g.clearTray();g.steps(N,8);await g.say('yes3');
  g.done(k,KINDS.length);g.star();await g.wait(500);await g.say('end');await g.wait(500);g.go(menu);
}
const G=Oyun({key:'bahce-v1',title:{tr:"İpek'in Minik Bahçesi",en:"Ipek's Little Garden"},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  start:menu,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#dff6d8" ${st(5)}/><path d="M14 72 Q50 58 86 72 Q72 94 50 95 Q28 94 14 72Z" fill="#a8713f" ${st(4)}/><g transform="translate(50 68)">${sprout(1.5)}</g>`),
  splash:()=>garden({sun:true})+`<g transform="translate(300 ${GY})">${plant('domates',5)}</g>`+at(96,GY-72,.62,ipekFig(),'bob')});
window.__oyun.menu=menu;window.__oyun.grow=grow;
