/* Yüzer mi, Batar mı?: real sink-or-float experiments. The child guesses, drops the thing into the tank and sees.
   Then two surprises: an orange floats only with its peel on, and dough sinks as a ball but floats as a boat. */
const TH={ /* things around 0,0, about 60 wide; f: floats; d: how deep its middle sits under the water line when floating */
  tas:{f:0,h:20,p:`<path d="M-30 12 C-36 -8 -18 -24 2 -22 C24 -22 34 -4 30 12 C24 24 -24 24 -30 12Z" fill="#a9aebd" ${st()}/><path d="M-16 -8 Q-8 -15 2 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="12" cy="4" r="3" fill="#7f8496"/><circle cx="-6" cy="10" r="2.5" fill="#7f8496"/>`},
  yaprak:{f:1,d:-1,p:`<path d="M-36 4 C-20 -22 18 -22 34 -2 C16 18 -18 20 -36 4Z" fill="#5cc96b" ${st()}/><path d="M-46 8 L-36 4 L26 -2 M-14 1 L-6 -9 M2 0 L10 -9 M-12 2 L-2 11 M4 0 L14 8" fill="none" ${st(3)}/>`},
  top:{f:1,d:-12,p:`<circle r="30" fill="#ff5a5a" ${st()}/><path d="M0 -30 C-16 -12 -16 12 0 30 C16 12 16 -12 0 -30Z" fill="#fff" ${st(3)}/><path d="M-30 0 C-24 -14 -16 -22 -8 -28 M30 0 C24 14 16 22 8 28" fill="none" stroke="#ffd93d" stroke-width="6"/><circle r="30" fill="none" ${st()}/>`},
  anahtar:{f:0,h:17,p:`<path d="M-4 0 H36 V13 H27 V6 H20 V11 H12 V5 H-4Z" fill="#ffcb3d" ${st()}/><circle cx="-18" r="17" fill="#ffcb3d" ${st()}/><circle cx="-20" r="6.5" fill="#fff" ${st()}/>`},
  elma:{f:1,d:8,p:`<path d="M0 -16 C-14 -28 -34 -16 -30 6 C-27 26 -12 32 0 26 C12 32 27 26 30 6 C34 -16 14 -28 0 -16Z" fill="#ff4b4b" ${st()}/><path d="M0 -16 Q0 -28 6 -34" fill="none" ${st(5)}/><path d="M6 -26 Q18 -38 27 -28 Q18 -18 6 -26Z" fill="#5cc96b" ${st(3)}/><path d="M-20 -4 Q-19 -13 -11 -15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`},
  kasik:{f:0,h:13,p:`<path d="M2 -4 H38 Q44 0 38 5 H2Z" fill="#cfd8e6" ${st()}/><ellipse cx="-17" rx="22" ry="13" fill="#cfd8e6" ${st()}/><ellipse cx="-17" rx="13" ry="6.5" fill="#eef3fa" ${st(2.5)}/>`},
  ordek:{f:1,d:-13,p:`<path d="M-34 -4 C-28 26 22 28 30 6 C32 -4 20 -10 10 -6 C-2 0 -20 6 -34 -4Z" fill="#ffd93d" ${st()}/><circle cx="17" cy="-19" r="16" fill="#ffd93d" ${st()}/><path d="M31 -20 L46 -16 L31 -11Z" fill="#ff9f43" ${st(3)}/><circle cx="21" cy="-22" r="3" fill="${INK}"/><path d="M-14 6 Q-4 14 8 5" fill="none" ${st(3)}/>`},
  tahta:{f:1,d:7,p:`<rect x="-26" y="-26" width="52" height="52" rx="7" fill="#e0ad6b" ${st()}/><path d="M-26 -10 Q-8 -16 6 -8 T26 -10 M-26 6 Q-6 -2 8 8 T26 6" fill="none" stroke="#b87a42" stroke-width="4"/><circle cx="-6" cy="16" r="4" fill="none" stroke="#b87a42" stroke-width="3"/><rect x="-26" y="-26" width="52" height="52" rx="7" fill="none" ${st()}/>`},
  portakal:{f:1,d:9,p:`<circle r="29" fill="#ff9f2e" ${st()}/><path d="M0 -28 Q12 -42 24 -34 Q16 -22 0 -28Z" fill="#5cc96b" ${st(3)}/>${[[-12,-8],[6,-12],[14,4],[-4,8],[-16,10],[6,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#d97a12"/>`).join('')}`},
  soyuk:{f:0,h:23,p:`<circle r="24" fill="#ffc46b" ${st()}/><path d="M0 -24 C-7 -8 -7 8 0 24 M-22 -9 C-10 -6 -4 -14 0 -24 C4 -14 10 -6 22 -9 M-22 9 C-10 6 -4 14 0 24 C4 14 10 6 22 9" fill="none" stroke="#fff3dc" stroke-width="4"/><circle r="24" fill="none" ${st()}/>`},
  hamur:{f:0,h:23,p:`<path d="M-27 6 C-30 -16 -12 -27 4 -25 C22 -24 30 -8 27 8 C24 24 -22 26 -27 6Z" fill="#ff8fc0" ${st()}/><path d="M-14 -8 Q-8 -16 2 -16 M4 6 Q12 4 14 -3" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".8"/>`},
  kayik:{f:1,d:-4,p:`<path d="M-74 -20 Q0 -4 74 -20 C68 18 44 28 0 28 C-44 28 -68 18 -74 -20Z" fill="#ff8fc0" ${st()}/><path d="M-56 4 Q0 16 56 4" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`}
};
const pic=k=>svg(TH[k].p,'-52 -52 104 104');
const SUIT=['tas','yaprak','top','anahtar','elma','kasik','ordek','tahta'];
const WY=142,BY=278; /* water line and bottom of the tank */
const wave=(y,a=5)=>`M28 ${y} ${Array.from({length:8},(_,i)=>`q10.75 ${-a} 21.5 0 t21.5 0`).join(' ')}`;
const UPDOWN={
  yuzer:svg(`<path d="M4 46 q11.5 -8 23 0 t23 0 t23 0 t23 0 V94 H4Z" fill="#8fd3ff" ${st()}/><circle cx="50" cy="40" r="15" fill="#ff5a5a" ${st()}/><path d="M50 90 V66 M39 75 L50 63 L61 75" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`),
  batar:svg(`<path d="M4 24 q11.5 -8 23 0 t23 0 t23 0 t23 0 V94 H4Z" fill="#8fd3ff" ${st()}/><circle cx="50" cy="77" r="15" fill="#ff5a5a" ${st()}/><path d="M50 30 V54 M39 45 L50 57 L61 45" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`)
};
/* İpek the scientist: head and white coat */
const scientist=(m='mutlu')=>`<path d="M-44 130 C-46 74 -30 50 0 50 C30 50 46 74 44 130Z" fill="#fff" ${st()}/><path d="M-13 50 L0 78 L13 50" fill="#ff8fb8" ${st(3)}/><path d="M0 78 V130" ${st(3)}/>`+ipekHead(m)+`<g fill="#bfe9ff" fill-opacity=".55" ${st(3.5)}><circle cx="-18" cy="-30" r="14"/><circle cx="18" cy="-30" r="14"/><path d="M-4 -31 Q0 -35 4 -31" fill="none"/></g>`;
function lab(o={}){
  return `<rect x="-900" y="-600" width="2200" height="2000" fill="#dff3f6"/>${Array.from({length:14},(_,r)=>Array.from({length:14},(_,c)=>`<rect x="${-610+c*110+(r%2)*55}" y="${-500+r*56}" width="104" height="50" rx="8" fill="#eaf9fb"/>`).join('')).join('')}`+
    `<g id="who">${at(66,72,.62,scientist(),'bob')}</g><path d="M-900 ${BY-8} H1300 V1400 H-900Z" fill="#e0ad77" ${st()}/>`+
    `<path d="M26 ${WY-32} V${BY-14} Q26 ${BY} 40 ${BY} H360 Q374 ${BY} 374 ${BY-14} V${WY-32}" fill="#f4fcff" fill-opacity=".7" ${st(5)}/>`+
    `<path d="M29 ${WY} H371 V${BY-14} Q371 ${BY-3} 360 ${BY-3} H40 Q29 ${BY-3} 29 ${BY-14}Z" fill="#8fd6ff"/><path d="M29 ${BY-20} Q120 ${BY-32} 200 ${BY-20} T371 ${BY-22} V${BY-14} Q371 ${BY-3} 360 ${BY-3} H40 Q29 ${BY-3} 29 ${BY-14}Z" fill="#ffe3a3"/>`+
    `<g id="things"></g><g class="bub" fill="#fff" opacity=".8">${[[60,250,4],[130,262,3],[330,258,4],[250,266,3]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${i*.9}s"/>`).join('')}</g>`+
    `<path id="front" d="M29 ${WY} H371 V${BY-14} Q371 ${BY-3} 360 ${BY-3} H40 Q29 ${BY-3} 29 ${BY-14}Z" fill="#3fa9f0" opacity=".3"/><path id="wave" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="${wave(WY)}"/><path d="M40 ${WY+18} V${BY-40}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/><g id="hand2"></g>`;
}
/* ---------- the tank: a small physics loop (falling, splashing, floating up or settling on the sand) ---------- */
let W=[],loopOn=0;
function tank(g,o){W=[];g.scene(lab(o));const id=++loopOn;let last=performance.now(),t=0;
  const step=now=>{if(id!==loopOn||!$('things'))return;const dt=Math.min(.04,(now-last)/1000);last=now;t+=dt;
    for(const o of W){const T=TH[o.k],rest=T.f?WY+T.d*o.s:BY-14-T.h*o.s;
      if(o.y<WY-6&&!o.wet)o.v+=900*dt;
      else{if(!o.wet){o.wet=1;o.v*=.45;g.SFX.plop();const c=o.el.getBoundingClientRect();g.burst(c.left+c.width/2,c.top+c.height/2,'drop',14);o.jolt=1}
        if(T.f){o.v+=(rest-o.y)*26*dt;o.v*=Math.pow(.09,dt)}else{o.v+=(95-o.v)*3*dt;if(o.y>=rest){if(o.v>30)g.SFX.thud();o.y=rest;o.v=0;o.rest=1}}}
      o.y+=o.v*dt;if(!T.f&&o.y>rest)o.y=rest;
      const w=T.f&&o.wet?Math.sin(t*1.7+o.x)*5:o.rest?o.tilt:(o.wet?Math.sin(t*3)*9:0),bob=T.f&&o.wet&&!g.calm?Math.sin(t*2.1+o.x*.3)*2.2:0;
      o.el.setAttribute('transform',`translate(${o.x} ${(o.y+bob).toFixed(1)}) rotate(${w.toFixed(1)}) scale(${o.s})`)}
    requestAnimationFrame(step)};
  requestAnimationFrame(step)}
function add(k,x,y,s=.84){const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=TH[k].p;$('things').appendChild(e);const o={k,x,y,v:0,s,el:e,tilt:(Math.random()-.5)*16};e.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);W.push(o);return o}
/* the thing that waits above the water */
const hold=(k,tap)=>{$('hand2').innerHTML=k?`<g class="held${tap?' tapme':''}" data-tap transform="translate(206 66) scale(1.12)"><circle r="52" fill="#fff" opacity="${tap?.55:.35}"/><g class="pop1"><g class="pop">${TH[k].p}</g></g></g>`:''};
const FX=[300,112,340,72,206],SX=[240,150,320,84,206];let nf=0,ns=0;
async function drop(g,k,x){hold('');const T=TH[k];x=x||(T.f?FX[nf++%5]:SX[ns++%5]);const o=add(k,206,66,1.12);o.x=206;
  /* it drifts to its own free place while it falls */
  const gen=g.gen,t0=performance.now(),m=()=>{const p=Math.min(1,(performance.now()-t0)/1500);o.x=206+(x-206)*p*p*(3-2*p);o.s=1.12-.28*p;if(p<1&&gen===g.gen)requestAnimationFrame(m)};m();await g.wait(T.f?1700:2300);return o}
const guessQ=(g,say)=>g.choose({say,big:true,ok:['yuzer','batar'],opts:['yuzer','batar'].map(k=>({key:k,html:UPDOWN[k]}))});
const verdict=(g,guess,k)=>(guess==='yuzer')===!!TH[k].f?['right',g.good()]:['wow'];

let greeted=false;
async function start(g){
  nf=ns=0;W=[];const fl=shuffle(SUIT.filter(k=>TH[k].f)).slice(0,3),sk=shuffle(SUIT.filter(k=>!TH[k].f)).slice(0,2),list=shuffle([...fl,...sk]),N=7;
  tank(g);g.steps(N,0);
  for(let i=0;i<list.length;i++){
    const k=list[i];g.steps(N,i);hold(k);g.SFX.pop();
    const a=await guessQ(g,i?['ask_'+k]:greeted?['ask_'+k]:['hello','ask_'+k,'how']);greeted=true;await g.wait(350);g.clearTray();
    hold(k,1);await g.taps('.held',1,null,{say:'drop'});await drop(g,k);await g.say('res_'+k,verdict(g,a,k));await g.wait(250);
  }
  g.done('esyalar',4);
  /* the orange */
  g.steps(N,5);nf=ns=0;tank(g);hold('portakal',1);await g.taps('.held',1,null,{say:'orange'});const o=await drop(g,'portakal',150);await g.say('orangeUp');
  o.el.remove();W=W.filter(x=>x!==o);hold('portakal',1);g.SFX.whoosh();
  await g.taps('.held',3,(el,i)=>{g.noise(.2,0,.2,2200,.8,900);el.querySelector('.pop1').innerHTML=TH.soyuk.p+(i<2?`<clipPath id="pl${i}"><rect x="${i?2:-20}" y="-46" width="60" height="90"/></clipPath><g clip-path="url(#pl${i})">${TH.portakal.p}</g>`:'');
    const r=g.center(el);g.burst(r.x,r.y,'spark',6);$('things').insertAdjacentHTML('beforebegin',`<path class="pop" d="M${300+i*22} ${BY+3-(i%2)*4} q12 -16 26 0 q-12 8 -26 0Z" fill="#ff9f2e" ${st(3)}/>`)},{say:'peel'});
  await g.wait(400);hold('soyuk');let a=await guessQ(g,['peelAsk']);await g.wait(350);g.clearTray();hold('soyuk',1);await g.taps('.held',1,null,{say:'drop'});await drop(g,'soyuk',250);await g.say('peelDown',verdict(g,a,'soyuk'));g.done('portakal',4);
  /* the dough boat */
  g.steps(N,6);await g.wait(200);tank(g);hold('hamur');a=await guessQ(g,['dough']);await g.wait(350);g.clearTray();hold('hamur',1);await g.taps('.held',1,null,{say:'drop'});const h=await drop(g,'hamur',206);await g.say(verdict(g,a,'hamur')[0],'doughDown');
  h.el.remove();W=[];hold('hamur',1);
  const M=['M-34 4 C-36 -14 -16 -22 4 -21 C28 -20 38 -8 34 8 C28 24 -28 24 -34 4Z','M-50 0 C-46 -14 -16 -14 4 -14 C36 -14 52 -10 50 4 C42 26 -44 26 -50 0Z','M-66 -10 Q0 -6 66 -10 C60 20 40 27 0 27 C-40 27 -60 20 -66 -10Z'];
  await g.taps('.held',4,(el,i)=>{g.tone(200+i*60,.18,0,'sine',.25,120+i*40);const q=el.querySelector('.pop1');q.innerHTML=i<3?`<path d="${M[i]}" fill="#ff8fc0" ${st()}/>`:TH.kayik.p;q.setAttribute('class','pop1 bnc')},{say:'shape'});
  await g.wait(500);const b=await drop(g,'kayik',206);b.s=1.15;g.SFX.ding();await g.say('boat');
  const crew=['kedi','tavsan','kopek'],px=[-40,0,40];
  $('tray').className='tray';$('tray').innerHTML=crew.map(c=>`<button class="opt frnd" data-k="${c}" data-tap>${svg(head(c,'mutlu'),'-62 -100 124 160')}</button>`).join('');
  let on=0;await g.taps('.frnd',3,async el=>{const c=el.dataset.k,i=on++;el.classList.add('gone');await g.fly(svg(head(c,'mutlu'),'-62 -100 124 160'),el,b.el);b.el.insertAdjacentHTML('afterbegin',`<g transform="translate(${px[i]} -34) scale(.44)"><g class="pop">${body(c,false)}${head(c,'mutlu')}</g></g>`);b.v+=40;g.SFX.plop();g.SFX.bell(i+1)},{say:'friends',once:true});
  await g.wait(1000);g.clearTray();$('things').classList.add('sail');g.steps(N,7);g.done('kayik',4);g.star(true);await g.wait(500);await g.say('trip','end');await g.wait(2500);
  /* free play */
  tank(g);nf=ns=0;const all=shuffle([...SUIT,'portakal']).slice(0,6);g.done('serbest',4);
  $('tray').innerHTML=all.map(k=>`<button class="opt toss" data-k="${k}" data-tap>${pic(k)}</button>`).join('');$('tray').style.setProperty('--n',6);$('menuBtn').hidden=false;
  document.querySelectorAll('.toss').forEach(el=>g.tapOn(el,()=>{const k=el.dataset.k;g.SFX.whoosh();const o=add(k,55+Math.random()*290,30,.8);o.v=40;
    const same=W.filter(x=>TH[x.k].f===TH[k].f);if(same.length>6){const z=same[0];z.el.remove();W=W.filter(x=>x!==z)}}));
  g.say('free');
}
const G=Oyun({key:'yuzer-batar-v1',title:{tr:'Yüzer mi, Batar mı?',en:'Float or Sink?'},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  start,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#fff" ${st(5)}/><path d="M7 52 q11 -9 22 0 t22 0 t21 0 t21 0 C92 78 74 94 50 94 C26 94 8 78 7 52Z" fill="#6cc4ff" ${st(4)}/><g transform="translate(50 40) scale(.6)">${TH.ordek.p}</g>`),
  splash:()=>lab()+at(96,WY-11,1,TH.ordek.p)+at(318,WY+6,.9,TH.elma.p)+at(120,BY-32,.9,TH.tas.p)+at(290,BY-28,.9,TH.anahtar.p)});
window.__oyun.start=start;
