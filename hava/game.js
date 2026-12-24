/* Bugün Hava Nasıl?: look out of the window, name the weather, dress İpek for it and play outside. Four days, four weathers. */
const DAYS=['gunes','yagmur','kar','ruzgar'];
/* ---------- weather ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const rain=(n=170)=>`<g class="rain" stroke="#4d9de8" stroke-width="4" stroke-linecap="round">${Array.from({length:n},()=>{const x=rnd(-420,820),y=rnd(-150,420);return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-3 20" style="animation-delay:${(-rnd(0,.75)).toFixed(2)}s"/>`}).join('')}</g>`;
const snow=(n=120)=>`<g class="snow" fill="#fff" stroke="#b9cbe6" stroke-width="1.5">${Array.from({length:n},()=>`<circle cx="${rnd(-420,820).toFixed(0)}" cy="${rnd(-160,420).toFixed(0)}" r="${rnd(3,7).toFixed(1)}" style="animation-delay:${(-rnd(0,6)).toFixed(1)}s"/>`).join('')}</g>`;
const windy=()=>`<g class="wind" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">${[[-40,50,0],[20,110,.7],[-60,170,1.4]].map(([x,y,d])=>`<path d="M${x-60} ${y} H${x+260} C${x+320} ${y} ${x+320} ${y-44} ${x+284} ${y-40} C${x+262} ${y-36} ${x+270} ${y-14} ${x+288} ${y-18}" style="animation-delay:-${d}s"/>`).join('')}</g><g class="leaves">${[[70,'#ff9f43'],[130,'#e2435f'],[185,'#ffcb3d'],[30,'#ff9f43']].map(([y,c],i)=>`<g style="transform-origin:200px ${y}px;animation-delay:-${i*.8}s"><path d="M188 ${y} C194 ${y-12} 210 ${y-10} 214 ${y} C208 ${y+10} 194 ${y+9} 188 ${y}Z" fill="${c}" ${st(2.5)}/></g>`).join('')}</g>`;
const SKY={gunes:['#8fd6ff','#e8f8ff'],yagmur:['#8fa6bf','#cddbe8'],kar:['#b9cfe8','#eef5ff'],ruzgar:['#a8cfe8','#e4f1ee']},GND={gunes:'#8fd97a',yagmur:'#79b76c',kar:'#fbfdff',ruzgar:'#b9cf74'};
const tree=(x,y,s,w)=>`<g transform="translate(${x} ${y}) scale(${s})${w==='ruzgar'?' skewX(-9)':''}"><rect x="-8" y="-40" width="16" height="44" fill="#a86b3c" ${st()}/><g fill="${w==='ruzgar'?'#e9a44c':w==='kar'?'#eef5ff':'#57c46a'}" ${st()}><circle cx="-22" cy="-56" r="25"/><circle cx="22" cy="-56" r="25"/><circle cy="-80" r="29"/></g></g>`;
function outside(w,front=''){
  const cl=w==='gunes'?cloud(330,50,.7,'#fff','flt'):[[60,46,1.1],[190,30,1.3],[330,50,1.1],[-90,40,1.2],[480,36,1.2]].map(c=>cloud(...c,w==='ruzgar'?'#fff':w==='kar'?'#e3ecf7':'#7d90a8','flt')).join('');
  return sky(...SKY[w],'sky'+w)+(w==='gunes'?sunny(72,62,.85):'')+`<g class="clouds">${cl}</g><path d="M-900 180 Q-500 130 -200 170 T200 160 T600 165 T1300 150 V400 H-900Z" fill="${GND[w]}" opacity=".7"/>${tree(350,206,.8,w)}${tree(28,204,.66,w)}`+ground(200,GND[w])+front+`<g class="fall">${w==='yagmur'?rain():w==='kar'?snow():w==='ruzgar'?windy():''}</g>`;
}
const wIcon=w=>{const c=w==='kar'?'#fff':'#a9bdd6';return svg(w==='gunes'?sunny(50,50,.86):w==='ruzgar'?`${`<g fill="none" ${st(13)}>`}<path d="M8 38 H56 C74 38 74 14 58 15 C48 16 48 28 56 28"/><path d="M8 58 H76 C96 58 94 84 78 82 C68 80 70 69 78 70"/></g><g fill="none" stroke="#7cd6e8" stroke-width="6" stroke-linecap="round"><path d="M8 38 H56 C74 38 74 14 58 15 C48 16 48 28 56 28"/><path d="M8 58 H76 C96 58 94 84 78 82 C68 80 70 69 78 70"/></g>`:cloud(54,38,.95,c)+(w==='yagmur'?[[24,66],[46,74],[68,66],[36,88],[58,90]].map(([x,y])=>`<path d="M${x} ${y-9} q-9 11 0 15 q9 -4 0 -15Z" fill="#4aa8ff" ${st(2.5)}/>`).join(''):[[26,72],[50,78],[74,70],[38,92],[62,93]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" ${st(2.5)}/>`).join('')))};

/* ---------- clothes: each has a picture for the button (i) and the layer worn by İpek (b: behind her, w: on her) ---------- */
const boot=(c,h)=>`<path d="M-24 ${168-h} H-6 V178 H-32 Q-32 166 -24 164Z M6 ${168-h} H24 V164 Q32 166 32 178 H6Z" fill="${c}" ${st()}/>`;
const sleeve=(c,up)=>{const d='M-28 60 Q-46 78 -46 98'+(up?' M28 60 Q50 58 56 34':' M28 60 Q46 78 46 98');return `<path d="${d}" fill="none" ${st(22)}/><path d="${d}" fill="none" stroke="${c}" stroke-width="14.5" stroke-linecap="round"/>`};
const coat=(c,len,extra)=>u=>sleeve(c,u)+`<path d="M-28 50 Q0 44 28 50 L${28+len*.09} ${100+len*.3} H${-28-len*.09}Z" fill="${c}" ${st()}/>`+extra;
const RAINCOAT='#ffd93d',PUFF='#e2435f',JACKET='#5fd3b5';
const WEAR={
  gozluk:{i:`<path d="M-14 -4 Q0 -14 14 -4" fill="none" ${st(8)}/><circle cx="-26" r="22" fill="#3a3544" ${st(8)}/><circle cx="26" r="22" fill="#3a3544" ${st(8)}/><circle cx="-26" r="22" fill="none" stroke="#ff8fb8" stroke-width="5"/><circle cx="26" r="22" fill="none" stroke="#ff8fb8" stroke-width="5"/><path d="M-37 -5 Q-33 -13 -26 -13 M15 -5 Q19 -13 26 -13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    w:()=>`<path d="M-7 0 Q0 -6 7 0" fill="none" ${st(7)}/><circle cx="-19" cy="1" r="15" fill="#3a3544" ${st(7)}/><circle cx="19" cy="1" r="15" fill="#3a3544" ${st(7)}/><circle cx="-19" cy="1" r="15" fill="none" stroke="#ff8fb8" stroke-width="4"/><circle cx="19" cy="1" r="15" fill="none" stroke="#ff8fb8" stroke-width="4"/><path d="M-26 -3 Q-24 -8 -19 -8 M12 -3 Q14 -8 19 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  sapka:{i:`<ellipse cy="16" rx="50" ry="15" fill="#ffe08a" ${st()}/><path d="M-28 14 C-28 -34 28 -34 28 14 C14 22 -14 22 -28 14Z" fill="#ffe08a" ${st()}/><path d="M-28 6 C-14 14 14 14 28 6 V14 C14 22 -14 22 -28 14Z" fill="#ff5a8a" ${st(3)}/>`,
    w:()=>`<g transform="translate(0 -36) scale(1.32 1.2)"><ellipse cy="12" rx="50" ry="11" fill="#ffe08a" ${st(3.5)}/><path d="M-29 10 C-29 -34 29 -34 29 10 C14 17 -14 17 -29 10Z" fill="#ffe08a" ${st(3.5)}/><path d="M-29 1 C-14 9 14 9 29 1 V10 C14 17 -14 17 -29 10Z" fill="#ff5a8a" ${st(3)}/></g>`},
  sandalet:{i:[-24,24].map(x=>`<g transform="translate(${x} 0)"><path d="M-14 -36 Q0 -48 14 -36 Q18 -10 13 32 Q0 46 -13 32 Q-18 -10 -14 -36Z" fill="#f0c58c" ${st()}/><path d="M-15 -8 L0 -30 L15 -8 M-15 14 Q0 4 15 14" fill="none" ${st(9)}/><path d="M-15 -8 L0 -30 L15 -8 M-15 14 Q0 4 15 14" fill="none" stroke="#4aa8ff" stroke-width="4"/></g>`).join(''),
    w:()=>`<path d="M-31 178 H-5 M5 178 H31" ${st(9)}/><path d="M-31 178 H-5 M5 178 H31" stroke="#f0c58c" stroke-width="4" stroke-linecap="round"/><path d="M-24 174 Q-16 162 -8 174 M8 174 Q16 162 24 174" fill="none" stroke="#4aa8ff" stroke-width="5"/>`},
  yagmurluk:{i:`<path d="M-20 -42 Q0 -56 20 -42 L44 -4 L30 6 L26 0 V44 H-26 V0 L-30 6 L-44 -4Z" fill="${RAINCOAT}" ${st()}/><path d="M-18 -40 Q0 -18 18 -40" fill="#ffb52e" ${st(3)}/><path d="M0 -28 V44" ${st(3)}/>${[-10,8,26].map(y=>`<circle cx="7" cy="${y}" r="3.5" fill="#ff5a5a" ${st(2)}/>`).join('')}`,
    b:`<path d="M-60 10 C-64 -76 64 -76 60 10 C56 44 32 58 0 58 C-32 58 -56 44 -60 10Z" fill="${RAINCOAT}" ${st()}/>`,w:coat(RAINCOAT,86,`<path d="M0 50 V125" ${st(3)}/>${[66,86,106].map(y=>`<circle cx="8" cy="${y}" r="3.6" fill="#ff5a5a" ${st(2)}/>`).join('')}`)},
  cizme:{i:[-22,24].map(x=>`<g transform="translate(${x} 0)"><path d="M-13 -40 H11 V18 Q24 20 24 38 H-16 Q-13 10 -13 -40Z" fill="#ff5a5a" ${st()}/><path d="M-13 -28 H11" stroke="#fff" stroke-width="6"/><path d="M-16 38 H24" ${st(8)}/></g>`).join(''),w:()=>boot('#ff5a5a',36)+`<path d="M-23 138 H-7 M7 138 H23" stroke="#fff" stroke-width="5"/>`},
  semsiye:{i:`<path d="M0 -40 V34 Q0 46 -11 44 Q-18 42 -17 34" fill="none" ${st(7)}/><path d="M-48 2 C-46 -56 46 -56 48 2 Q36 -10 24 2 Q12 -10 0 2 Q-12 -10 -24 2 Q-36 -10 -48 2Z" fill="#a66bff" ${st()}/><path d="M-24 2 Q-22 -34 0 -42 Q22 -34 24 2" fill="none" ${st(3)}/>`,
    b:`<g transform="translate(58 -34) rotate(10)"><path d="M0 -58 V70" ${st(8)}/><path d="M-94 -36 C-88 -124 88 -124 94 -36 Q70 -54 47 -36 Q24 -54 0 -36 Q-24 -54 -47 -36 Q-70 -54 -94 -36Z" fill="#a66bff" ${st()}/><path d="M-47 -36 Q-42 -90 0 -102 Q42 -90 47 -36" fill="none" ${st(3)}/></g>`},
  mont:{i:`<path d="M-22 -42 Q0 -50 22 -42 L46 8 L30 16 L27 8 V44 H-27 V8 L-30 16 L-46 8Z" fill="${PUFF}" ${st()}/><path d="M-20 -42 Q0 -52 20 -42 Q18 -28 0 -28 Q-18 -28 -20 -42Z" fill="#fff" ${st(3)}/><path d="M0 -28 V44 M-27 -8 H27 M-27 10 H27 M-27 28 H27" ${st(3)}/>`,
    w:coat(PUFF,70,`<path d="M0 50 V120 M-29 74 H29 M-31 96 H31" ${st(3)}/><path d="M-26 50 Q0 38 26 50 Q24 62 0 62 Q-24 62 -26 50Z" fill="#fff" ${st(3)}/>`)},
  bere:{i:`<circle cy="-34" r="12" fill="#fff" ${st()}/><path d="M-34 18 C-36 -40 36 -40 34 18Z" fill="#4aa8ff" ${st()}/><rect x="-39" y="12" width="78" height="20" rx="9" fill="#8fd3ff" ${st()}/><path d="M-22 12 V32 M-7 12 V32 M8 12 V32 M23 12 V32" ${st(2.5)}/>`,
    w:()=>`<g transform="translate(0 -34) scale(1.3 1.02)"><circle cy="-32" r="11" fill="#fff" ${st(3.5)}/><path d="M-34 12 C-36 -38 36 -38 34 12Z" fill="#4aa8ff" ${st(3.5)}/><rect x="-38" y="4" width="76" height="17" rx="8" fill="#8fd3ff" ${st(3.5)}/><path d="M-22 4 V21 M-7 4 V21 M8 4 V21 M23 4 V21" ${st(2.5)}/></g>`},
  eldiven:{i:[-1,1].map(s=>`<g transform="translate(${s*24} 0) scale(${s} 1)"><path d="M-14 22 V-16 C-14 -40 18 -40 18 -14 V22Z" fill="#5fd3b5" ${st()}/><path d="M-14 6 C-28 2 -26 -16 -12 -10" fill="#5fd3b5" ${st()}/><rect x="-17" y="20" width="38" height="16" rx="6" fill="#fff" ${st()}/></g>`).join(''),w:()=>[-46,46].map(x=>`<circle cx="${x}" cy="105" r="13" fill="#5fd3b5" ${st()}/><rect x="${x-11}" y="88" width="22" height="9" rx="4" fill="#fff" ${st(3)}/>`).join('')},
  ceket:{i:`<path d="M-20 -42 H20 L44 6 L29 13 L26 6 V42 H-26 V6 L-29 13 L-44 6Z" fill="${JACKET}" ${st()}/><path d="M-16 -42 L0 -26 L16 -42" fill="#fff" ${st(3)}/><path d="M0 -26 V42" ${st(3)}/><path d="M-18 16 H-8 M8 16 H18" ${st(4)}/>`,
    w:coat(JACKET,50,`<path d="M0 50 V114" ${st(3)}/><path d="M-20 90 H-9 M9 90 H20" ${st(4)}/><path d="M-17 48 L0 62 L17 48" fill="#fff" ${st(3)}/>`)},
  atki:{i:`<path d="M-34 -26 Q0 -2 34 -26 V-6 Q0 18 -34 -6Z" fill="#ff9f43" ${st()}/><path d="M6 2 H30 V44 H6Z" fill="#ff9f43" ${st()}/><path d="M6 14 H30 M6 28 H30" stroke="#fff" stroke-width="6"/><path d="M6 2 V44 H30 V2" fill="none" ${st()}/><path d="M12 44 V52 M18 44 V52 M24 44 V52" ${st(3)}/>`,
    w:()=>`<path d="M-30 42 Q0 60 30 42 V56 Q0 74 -30 56Z" fill="#ff9f43" ${st()}/><path d="M8 58 H25 V96 H8Z" fill="#ff9f43" ${st()}/><path d="M9 70 H24 M9 83 H24" stroke="#fff" stroke-width="5"/>`},
  spor:{i:[-16,18].map((y,i)=>`<g transform="translate(${i*8-4} ${y})"><path d="M-40 -14 H-14 L4 2 C22 4 40 4 40 16 H-40Z" fill="#fff" ${st()}/><path d="M-40 14 H40" ${st(9)}/><path d="M-40 14 H40" stroke="#ff5a8a" stroke-width="4"/><path d="M-10 -8 L-18 0 M-2 -1 L-10 7" ${st(3)}/></g>`).join(''),
    w:()=>`<path d="M-24 160 H-7 V178 H-33 Q-32 168 -24 166Z M7 160 H24 V166 Q32 168 33 178 H7Z" fill="#fff" ${st()}/><path d="M-32 178 H-7 M7 178 H32" ${st(7)}/><path d="M-32 178 H-7 M7 178 H32" stroke="#ff5a8a" stroke-width="3"/>`}
};
const NEED={gunes:['gozluk','sapka','sandalet'],yagmur:['yagmurluk','cizme','semsiye'],kar:['mont','bere','eldiven'],ruzgar:['ceket','atki','spor']};
/* things that do not fit the weather, and the reason that is told */
const WRONG={gunes:{mont:'no_hot',bere:'no_hot',eldiven:'no_hot',semsiye:'no_rain',atki:'no_hot'},yagmur:{sandalet:'no_wet',gozluk:'no_sun',spor:'no_wet'},kar:{sandalet:'no_cold',sapka:'no_cold',gozluk:'no_sun'},ruzgar:{semsiye:'no_wind',sandalet:'no_cold',gozluk:'no_sun'}};
const item=k=>svg(WEAR[k].i,'-58 -58 116 116');
/* İpek standing: head at 0,0, feet at y=178. on: what she wears */
function ipek(on=[],mood='mutlu'){
  const h=k=>on.includes(k),um=h('semsiye'),L=k=>h(k)?WEAR[k].w(um):'';
  const arm='M-28 60 Q-46 78 -46 100'+(um?' M28 60 Q50 58 57 30':' M28 60 Q46 78 46 100');
  return (h('semsiye')?WEAR.semsiye.b:'')+(h('yagmurluk')?WEAR.yagmurluk.b:'')+
    `<path d="M-15 104 V168 M15 104 V168" ${st(19)}/><path d="M-15 104 V168 M15 104 V168" stroke="${SKIN}" stroke-width="12" stroke-linecap="round"/><path d="M-28 172 H-10 M10 172 H28" ${st(15)}/><path d="M-28 172 H-10 M10 172 H28" stroke="${SKIN}" stroke-width="8" stroke-linecap="round"/>`+
    `<path d="${arm}" fill="none" ${st(17)}/><path d="${arm}" fill="none" stroke="${SKIN}" stroke-width="10" stroke-linecap="round"/>`+
    (h('sandalet')?L('sandalet'):h('cizme')?L('cizme'):h('spor')?L('spor'):h('mont')?boot('#8a5a36',26):'')+
    (h('mont')||h('bere')||h('eldiven')||h('ceket')||h('atki')||h('spor')?`<path d="M-15 104 V${h('mont')?142:156} M15 104 V${h('mont')?142:156}" ${st(21)}/><path d="M-15 104 V${h('mont')?142:156} M15 104 V${h('mont')?142:156}" stroke="#5b6bd6" stroke-width="14"/>`:'')+
    `<path d="M-28 50 Q0 44 28 50 L30 100 H-30Z" fill="#ff8fb8" ${st()}/><path d="M-28 58 Q-38 64 -41 76 M28 58 Q38 64 41 ${um?52:76}" fill="none" ${st(20)}/><path d="M-28 58 Q-38 64 -41 76 M28 58 Q38 64 41 ${um?52:76}" fill="none" stroke="#ff8fb8" stroke-width="13" stroke-linecap="round"/><path d="M0 68 C-13 58 -8 48 0 56 C8 48 13 58 0 68Z" transform="translate(0 16)" fill="#fff"/><path d="M-30 94 H30 L33 122 H3 L0 112 L-3 122 H-33Z" fill="#5b6bd6" ${st()}/>`+
    L('mont')+L('yagmurluk')+L('ceket')+L('eldiven')+ipekHead(mood,{bow:!h('bere')&&!h('sapka')})+L('atki')+L('sapka')+L('bere')+L('gozluk')+(um?`<circle cx="57" cy="28" r="9" fill="${SKIN}" ${st(3)}/>`:'');
}
/* ---------- the story ---------- */
let first=true;
async function day0(g){const o=shuffle(DAYS);g.go(()=>days(g,o),false)}
async function days(g,order){
  for(let d=0;d<4;d++){
    const w=order[d];g.steps(4,d);g.full(false);
    /* the window */
    g.scene(`<rect x="-900" y="-600" width="2200" height="2000" fill="#ffe3ec"/>${Array.from({length:36},(_,i)=>`<path d="M${-900+i*62} -600 V1400" stroke="#ffd1e0" stroke-width="14"/>`).join('')}<path d="M-900 262 H1300 V1400 H-900Z" fill="#d9a066" ${st()}/>
      <defs><clipPath id="win"><rect x="28" y="22" width="256" height="196" rx="16"/></clipPath></defs><g clip-path="url(#win)"><g transform="translate(-10 12) scale(.9)">${outside(w)}</g></g>
      <rect x="28" y="22" width="256" height="196" rx="16" fill="none" ${st(20)}/><rect x="28" y="22" width="256" height="196" rx="16" fill="none" stroke="#fffaf0" stroke-width="12"/><path d="M156 22 V218" ${st(13)}/><path d="M156 24 V216" stroke="#fffaf0" stroke-width="6"/><rect x="12" y="218" width="288" height="16" rx="6" fill="#fffaf0" ${st()}/>
      <path d="M10 6 C36 60 30 130 6 196 L-30 200 V6Z M302 6 C276 60 282 130 306 196 L342 200 V6Z" fill="#7cc8ff" ${st()}/><path d="M-36 8 H350" ${st(9)}/>`+at(352,136,.72,ipek([]),'bob'));
    const opts=shuffle([w,...shuffle(DAYS.filter(x=>x!==w)).slice(0,d<1?1:2)]);
    const q=first?['hello','look']:d?['next']:['look'];first=false;
    await g.choose({say:q,again:null,ok:w,opts:opts.map(k=>({key:k,html:wIcon(k)})),wrong:k=>'no_'+k});
    await g.say('yes_'+w,g.good());
    /* getting dressed */
    const on=[],room=()=>g.scene(`<rect x="-900" y="-600" width="2200" height="2000" fill="#e9defc"/>${Array.from({length:22},(_,r)=>Array.from({length:18},(_,c)=>`<circle cx="${-520+c*84+(r%2)*42}" cy="${-420+r*42}" r="4" fill="#fff"/>`).join('')).join('')}<path d="M-900 258 H1300 V1400 H-900Z" fill="#e0ad77" ${st()}/><ellipse cx="200" cy="284" rx="110" ry="20" fill="#ff9fc0" ${st()}/>
      <g transform="translate(330 150)"><rect x="-52" y="-112" width="104" height="222" rx="12" fill="#fff6dc" ${st()}/><path d="M0 -112 V110" ${st(4)}/><circle cx="-10" r="5" fill="#ffcb3d" ${st(3)}/><circle cx="10" r="5" fill="#ffcb3d" ${st(3)}/></g>
      <g transform="translate(66 96)"><circle r="42" fill="${SKY[w][0]}" ${st(6)}/><svg x="-32" y="-32" width="64" height="64" viewBox="0 0 100 100">${wIcon(w).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g>`+`<g id="me" transform="translate(200 98) scale(1.02)"><g>${ipek(on)}</g></g>`);
    room();let left=shuffle([...NEED[w],...shuffle(Object.keys(WRONG[w])).slice(0,d<1?1:2)]);
    for(let i=0;i<3;i++){
      const k=await g.choose({say:i?'more':'dress_'+w,ok:left.filter(x=>NEED[w].includes(x)),opts:left.map(x=>({key:x,html:item(x)})),wrong:x=>[WRONG[w][x],i?'more':'dress_'+w].slice(0,1)});
      await g.fly(item(k),document.querySelector('.opt.right'),$('me'));on.push(k);left=left.filter(x=>x!==k);room();$('me').firstChild.classList.add('bnc');g.sparkle($('me'),'spark',12);g.SFX.pop();await g.say('ok_'+k);
    }
    g.clearTray();await g.say('ready');g.full(true);
    await PLAY[w](g,on);
    g.done(w,4);g.star(d===3);await g.wait(400);await g.say('done_'+w,g.good());await g.wait(700);
  }
  g.steps(4,4);await g.say('end');await g.wait(600);g.go(day0);
}
const PLAY={
  async gunes(g,on){
    const sand='#f5d58c',part=(i)=>['<path d="M-60 0 L-50 -46 H50 L60 0Z"/>','<path d="M-50 -46 V-92 H-38 V-82 H-28 V-92 H-16 V-46Z M50 -46 V-92 H38 V-82 H28 V-92 H16 V-46Z"/>','<path d="M-20 -46 V-112 H-10 V-102 H0 H10 V-112 H20 V-46Z"/>'][i];
    g.scene(sky('#8fd6ff','#e8f8ff')+sunny(66,56,.8)+cloud(320,44,.75,'#fff','flt')+`<path d="M-900 150 H1300 V400 H-900Z" fill="#4db8e8" ${st()}/><path d="M-900 172 q20 -10 40 0 ${'t40 0 '.repeat(54)}" fill="none" stroke="#fff" stroke-width="5"/><path d="M-900 196 Q-400 176 200 198 T1300 190 V1400 H-900Z" fill="${sand}" ${st()}/><g id="castle" transform="translate(226 272)" fill="#e9b95e" ${st()}></g>`+at(72,132,.8,ipek(on),'bob')+
      `<g class="tapme" data-tap transform="translate(344 236)"><circle r="50" opacity="0"/><g class="flt"><path d="M-26 -22 H26 L18 26 H-18Z" fill="#ff5a5a" ${st()}/><path d="M-26 -22 C-22 -56 22 -56 26 -22" fill="none" ${st(5)}/><path d="M-24 -22 Q0 -40 24 -22Z" fill="#e9b95e" ${st(3)}/><polygon points="${starPts(0,4,10,4.5)}" fill="#ffd93d" ${st(2)}/></g></g>`);
    await g.taps('.tapme',4,(el,i)=>{g.noise(.25,0,.25,900,.6,300);g.SFX.bell(i);$('castle').insertAdjacentHTML('beforeend',`<g class="pop">${i<3?part(i):`<path d="M0 -102 V-140" ${st(4)}/><path d="M0 -140 L28 -130 L0 -119Z" fill="#ff5a8a"/><path d="M-10 0 V-18 Q0 -32 10 -18 V0Z" fill="${INK}"/><circle cx="-34" cy="-18" r="7" fill="#fff"/><circle cx="34" cy="-18" r="7" fill="#fff"/>`}</g>`);g.sparkle($('castle'),'spark',8)},{say:'play_gunes'});await g.wait(700);
  },
  async yagmur(g,on){
    const P=[[70,266,1],[200,286,1.15],[330,264,1]];
    g.scene(outside('yagmur',P.map((p,i)=>`<g class="pud" data-tap data-i="${i}" transform="translate(${p[0]} ${p[1]}) scale(${p[2]})"><ellipse rx="54" ry="30" opacity="0"/><ellipse rx="46" ry="13" fill="#6db9ee" ${st()}/><path d="M-24 -2 H-4 M6 3 H24" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`).join('')+`<g class="mv" id="me" style="transform:translate(200px,128px)"><g><g transform="scale(.74)">${ipek(on)}</g></g></g>`));
    let n=0;await g.taps('.pud',5,el=>{const p=P[+el.dataset.i],me=$('me');me.style.transform=`translate(${p[0]}px,${p[1]-136}px)`;const j=me.firstChild;j.classList.remove('jump');void j.getBoundingClientRect();j.classList.add('jump');n++;
      setTimeout(()=>{if(!el.isConnected)return;g.SFX.plop();const c=g.center(el);g.burst(c.x,c.y,'drop',16)},480)},{say:'play_yagmur'});
    await g.wait(900);document.querySelector('.fall').classList.add('fadeout');document.querySelector('.clouds').classList.add('fadeout');
    document.querySelector('.clouds').insertAdjacentHTML('beforebegin',`<g class="bow" fill="none" stroke-width="11">${['#ff5a5a','#ff9f43','#ffd93d','#4cd17a','#4aa8ff','#a66bff'].map((c,i)=>`<path d="M${16+i*11} 200 A${184-i*11} ${172-i*11} 0 0 1 ${384-i*11} 200" stroke="${c}"/>`).join('')}</g>${sunny(20,30,.6,true,'pop')}`);g.SFX.ding();await g.wait(900);
  },
  async kar(g,on){
    g.scene(outside('kar',at(80,136,.76,ipek(on),'bob')+`<g id="man" transform="translate(222 276)"></g><g class="tapme" data-tap transform="translate(342 256)"><circle r="50" opacity="0"/><g class="flt"><circle r="30" fill="#fff" ${st()}/><path d="M-14 -8 Q-10 -18 0 -19" stroke="#cfe0f5" stroke-width="6" fill="none" stroke-linecap="round"/></g></g>`));
    const part=[`<circle cy="-34" r="42" fill="#fff" ${st()}/>`,`<circle cy="-92" r="31" fill="#fff" ${st()}/><circle cy="-100" r="3.5" fill="${INK}"/><circle cy="-86" r="3.5" fill="${INK}"/>`,`<circle cy="-140" r="25" fill="#fff" ${st()}/>`,`<path d="M-28 -98 L-62 -120 M28 -98 L62 -120" ${st(6)}/><g transform="translate(0 -140) scale(.55)">${eyes('mutlu',14,-6)}${mouth('mutlu',20)}<path d="M0 4 L34 10 L0 14Z" fill="#ff9f43" ${st(4)}/></g><path d="M-22 -118 Q0 -108 22 -118" fill="none" ${st(13)}/><path d="M-22 -118 Q0 -108 22 -118" fill="none" stroke="#e2435f" stroke-width="7"/><path d="M-26 -160 H26 M-16 -160 V-184 H16 V-160Z" fill="${INK}" ${st(5)}/>`];
    await g.taps('.tapme',4,(el,i)=>{g.noise(.2,0,.18,3000,.6,900);g.SFX.bell(i);$('man').insertAdjacentHTML('beforeend',`<g class="pop">${part[i]}</g>`);g.sparkle($('man'),'spark',8)},{say:'play_kar'});await g.wait(700);
  },
  async ruzgar(g,on){
    const Y=[186,140,100,62,30],X=[262,280,292,300,306];
    g.scene(outside('ruzgar',at(98,136,.76,ipek(on),'bob')+`<path id="string" fill="none" stroke="${INK}" stroke-width="3"/><g class="mv" id="kite"><g class="swg tapme" data-tap><circle r="54" opacity="0"/><path d="M0 -44 L32 0 L0 48 L-32 0Z" fill="#ff5a8a" ${st()}/><path d="M0 -44 V48 M-32 0 H32" ${st(3)}/><path d="M0 -44 L32 0 H0Z" fill="#ffd93d" ${st(3)}/><path d="M0 48 L-32 0 H0Z" fill="#5fd3b5" ${st(3)}/><path d="M0 48 q-14 14 0 26 t0 26" fill="none" ${st(3.5)}/><path d="M-8 68 L8 78 V66 L-8 80Z M-8 92 L8 102 V90 L-8 104Z" fill="#a66bff" ${st(2)}/></g></g>`));
    const set=i=>{$('kite').style.transform=`translate(${X[i]}px,${Y[i]}px) scale(${1-i*.09})`;$('string').setAttribute('d',`M133 212 Q${(133+X[i])/2+10} ${(212+Y[i])/2+36} ${X[i]} ${Y[i]+4}`)};set(0);
    await g.taps('.tapme',4,(el,i)=>{set(i+1);g.SFX.whoosh();g.SFX.bell(i);g.sparkle(el,'spark',6)},{say:'play_ruzgar'});await g.wait(900);
  }
};
const G=Oyun({key:'hava-v1',title:{tr:'Bugün Hava Nasıl?',en:"What's the Weather?"},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  start:day0,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#bfe6ff" ${st(5)}/>${sunny(38,40,.42,false)}${cloud(58,62,.6)}`),
  splash:()=>outside('gunes',at(100,128,.82,ipek(['gozluk','sapka','sandalet']),'bob')+at(304,134,.76,friend('kopek','mutlu'),'bob'))});
window.__oyun.days=days;window.__oyun.PLAY=PLAY;
