/* Shared drawings: animal friends with feelings, and İpek. Every head is drawn around 0,0 and is about 100 wide. */
const ANIMAL={
  ayi:{c:'#c8915a',l:'#f3d6b0'},kedi:{c:'#ffb561',l:'#fff1dc'},tavsan:{c:'#f7f1ff',l:'#ffd3e3'},
  kopek:{c:'#f3d6b0',l:'#fffaf0',d:'#a86b3c'},kurbaga:{c:'#6fcf6b',l:'#c9f2b8'},fil:{c:'#a9bdd6',l:'#d5e1ef'},kus:{c:'#ffd93d',l:'#fff1a6'}
};
/* eyes and mouth for a feeling: mutlu, uzgun, kizgin, saskin, korkmus, uykulu, sakin (calm, the default) */
function eyes(mood,dx=19,y=-6){
  const two=f=>f(-dx,-1)+f(dx,1),ball=(r,py=0,pr=.55)=>two(x=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(3)}/><circle cx="${x}" cy="${y+py}" r="${r*pr}" fill="${INK}"/><circle cx="${x+r*.2}" cy="${y+py-r*.25}" r="${r*.2}" fill="#fff"/>`);
  if(mood==='mutlu')return two(x=>`<path d="M${x-9} ${y+3} Q${x} ${y-12} ${x+9} ${y+3}" fill="none" ${st(4.5)}/>`);
  if(mood==='uzgun')return ball(9.5,2)+two((x,s)=>`<path d="M${x-s*9} ${y-19} L${x+s*8} ${y-13}" fill="none" ${st(4)}/>`)+`<path class="flt" d="M${-dx-6} ${y+13} q-7 11 0 14 q8 -3 0 -14Z" fill="#7cc8ff" ${st(2.5)}/>`;
  if(mood==='kizgin')return ball(9,1)+two((x,s)=>`<path d="M${x-s*11} ${y-8} L${x+s*11} ${y-18}" fill="none" ${st(6)}/>`);
  if(mood==='saskin')return ball(12.5,0,.4)+two(x=>`<path d="M${x-8} ${y-20} Q${x} ${y-27} ${x+8} ${y-20}" fill="none" ${st(4)}/>`);
  if(mood==='korkmus')return ball(12,0,.28)+two((x,s)=>`<path d="M${x-s*8} ${y-22} L${x+s*9} ${y-16}" fill="none" ${st(4)}/>`)+`<path d="M46 -28 q-6 9 0 12 q7 -3 0 -12Z" fill="#a9defc" ${st(2.5)}/>`;
  if(mood==='uykulu')return two(x=>`<path d="M${x-9} ${y} Q${x} ${y+9} ${x+9} ${y}" fill="none" ${st(4.5)}/>`)+`<g class="flt" fill="none" ${st(3.5)}><path d="M44 -46 h11 l-11 12 h11"/><path d="M60 -66 h8 l-8 9 h8"/></g>`;
  return two(x=>`<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/><circle cx="${x+2.4}" cy="${y-2.6}" r="2.4" fill="#fff"/>`);
}
function mouth(mood,y=24){
  if(mood==='mutlu')return `<path d="M-16 ${y-4} Q0 ${y} 16 ${y-4} Q13 ${y+15} 0 ${y+15} Q-13 ${y+15} -16 ${y-4}Z" fill="#a8324f" ${st(3.5)}/><path d="M-8 ${y+11} Q0 ${y+4} 8 ${y+11} Q0 ${y+17} -8 ${y+11}Z" fill="#ff8fa8"/>`;
  if(mood==='uzgun')return `<path d="M-13 ${y+8} Q0 ${y-7} 13 ${y+8}" fill="none" ${st(4.5)}/>`;
  if(mood==='kizgin')return `<path d="M-15 ${y+8} Q-14 ${y-3} 0 ${y-3} Q14 ${y-3} 15 ${y+8}Z" fill="#fff" ${st(3.5)}/><path d="M-6 ${y-2} V${y+8} M6 ${y-2} V${y+8}" ${st(2.5)}/>`;
  if(mood==='saskin')return `<ellipse cx="0" cy="${y+6}" rx="9.5" ry="12.5" fill="#a8324f" ${st(3.5)}/>`;
  if(mood==='korkmus')return `<path d="M-15 ${y+4} q5 -7 10 0 t10 0 t10 0" fill="none" ${st(4)}/>`;
  if(mood==='uykulu')return `<ellipse cx="0" cy="${y+5}" rx="6.5" ry="5" fill="#a8324f" ${st(3)}/>`;
  return `<path d="M-11 ${y} Q0 ${y+11} 11 ${y}" fill="none" ${st(4)}/>`;
}
const cheeks=(y=12,x=33)=>`<ellipse cx="${-x}" cy="${y}" rx="8" ry="5.5" fill="#ff6f8f" opacity=".4"/><ellipse cx="${x}" cy="${y}" rx="8" ry="5.5" fill="#ff6f8f" opacity=".4"/>`;
function head(k,mood){
  const a=ANIMAL[k],f=eyes(mood),m=mouth(mood),nose=`<path d="M-6 9 H6 L0 16Z" fill="${INK}" ${st(2.5)}/>`,two=s=>s+`<g transform="scale(-1 1)">${s}</g>`;
  if(k==='ayi')return two(`<circle cx="-36" cy="-36" r="15" fill="${a.c}" ${st()}/><circle cx="-36" cy="-36" r="7" fill="${a.l}"/>`)+`<ellipse rx="50" ry="46" fill="${a.c}" ${st()}/><ellipse cy="22" rx="25" ry="19" fill="${a.l}"/>`+cheeks()+f+nose+m;
  if(k==='kedi')return two(`<path d="M-46 -14 L-42 -56 L-12 -40Z" fill="${a.c}" ${st()}/><path d="M-39 -25 L-37 -45 L-22 -37Z" fill="#ff9fc0"/>`)+`<ellipse rx="50" ry="44" fill="${a.c}" ${st()}/><path d="M-9 -43 V-29 M0 -44 V-26 M9 -43 V-29" stroke="#d9823a" stroke-width="5" stroke-linecap="round"/><ellipse cy="22" rx="23" ry="17" fill="${a.l}"/>`+two(`<path d="M-36 16 L-58 12 M-36 22 L-58 25" ${st(2.5)}/>`)+cheeks(10)+f+`<path d="M-5 8 H5 L0 14Z" fill="#ff6f8f" ${st(2.5)}/>`+m;
  if(k==='tavsan')return two(`<path d="M-30 -30 C-46 -74 -36 -100 -25 -98 C-10 -94 -8 -60 -10 -38Z" fill="${a.c}" ${st()}/><path d="M-26 -42 C-34 -72 -29 -86 -24 -85 C-17 -82 -16 -62 -17 -44Z" fill="${a.l}"/>`)+`<ellipse rx="47" ry="43" fill="${a.c}" ${st()}/>`+cheeks()+f+`<path d="M-5 8 H5 L0 14Z" fill="#ff6f8f" ${st(2.5)}/>`+m;
  if(k==='kopek')return `<ellipse rx="48" ry="45" fill="${a.c}" ${st()}/><path d="M4 -36 Q40 -36 38 -2 Q28 12 10 4 Q2 -16 4 -36Z" fill="${a.d}" opacity=".45"/>`+two(`<path d="M-36 -34 C-62 -36 -66 10 -56 22 C-44 30 -38 6 -36 -10Z" fill="${a.d}" ${st()}/>`)+`<ellipse cy="22" rx="24" ry="18" fill="${a.l}"/>`+cheeks(14,31)+f+`<ellipse cy="10" rx="8" ry="6" fill="${INK}"/>`+m;
  if(k==='kurbaga')return two(`<circle cx="-24" cy="-36" r="18" fill="${a.c}" ${st()}/>`)+`<ellipse cy="4" rx="54" ry="40" fill="${a.c}" ${st()}/><path d="M-39 -31 Q-24 -20 -9 -31 M39 -31 Q24 -20 9 -31" fill="none" stroke="${a.c}" stroke-width="10"/><ellipse cy="26" rx="30" ry="15" fill="${a.l}"/>`+cheeks(10,38)+eyes(mood,24,-34)+`<circle cx="-5" cy="3" r="2" fill="${INK}"/><circle cx="5" cy="3" r="2" fill="${INK}"/>`+mouth(mood,18);
  if(k==='fil')return two(`<path d="M-38 -26 C-84 -52 -94 18 -58 30 C-46 34 -40 20 -38 8Z" fill="${a.c}" ${st()}/><path d="M-44 -16 C-70 -30 -76 12 -56 18 C-48 20 -44 10 -44 2Z" fill="#ffc9dc"/>`)+`<ellipse rx="46" ry="44" fill="${a.c}" ${st()}/>`+cheeks(10,31)+f+`<g transform="translate(20 10) scale(.8)">${mouth(mood,20)}</g><path d="M-14 4 C-14 30 -18 46 -34 46 C-40 46 -40 58 -32 59 C-8 62 6 44 8 4" fill="${a.c}" ${st()}/><path d="M-12 22 H5 M-14 34 H1" ${st(2.5)} fill="none"/>`;
  /* kus */
  return `<path d="M-6 -44 q-8 -16 4 -18 q2 8 2 14 q6 -12 14 -8 q-4 10 -10 14" fill="${a.c}" ${st(3.5)}/><ellipse rx="46" ry="45" fill="${a.c}" ${st()}/>`+cheeks()+f+(mood==='saskin'||mood==='sark'?`<path d="M-14 10 L0 2 L14 10 L0 16Z M-11 18 L0 30 L11 18 L0 14Z" fill="#ff9f43" ${st(3.5)}/>`:`<path d="M-14 12 L0 4 L14 12 L0 22Z" fill="#ff9f43" ${st(3.5)}/><path d="M-12 12 H12" ${st(2.5)}/>`);
}
/* a sitting body under a head: the head is at 0,0, the feet at about y=118 */
function body(k,arms=true){const a=ANIMAL[k];
  return `<ellipse cx="-19" cy="112" rx="17" ry="9" fill="${a.d||a.c}" ${st()}/><ellipse cx="19" cy="112" rx="17" ry="9" fill="${a.d||a.c}" ${st()}/><path d="M-32 60 C-42 116 42 116 32 60 C26 34 -26 34 -32 60Z" fill="${a.c}" ${st()}/><ellipse cy="78" rx="20" ry="24" fill="${a.l}"/>`+(arms?`<path d="M-30 56 Q-50 70 -40 88 M30 56 Q50 70 40 88" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M-30 56 Q-50 70 -40 88 M30 56 Q50 70 40 88" fill="none" stroke="${a.c}" stroke-width="12.5" stroke-linecap="round"/>`:'')}
const at=(x,y,s,inner,cls='',attr='')=>`<g transform="translate(${x} ${y}) scale(${s})"${attr}>${cls?`<g class="${cls}">${inner}</g>`:inner}</g>`;
const friend=(k,mood,arms)=>body(k,arms)+head(k,mood);

/* İpek's head: two braids, a red bow (like the drawing on the home page, without her sunglasses) */
const SKIN='#f2c6a2',HAIR='#5a3a28',HAIR2='#432a1c';
function ipekHead(mood='sakin',o={}){
  const braid=s=>[0,1,2,3].map(i=>`<ellipse cx="${s*(47+i*1.5)}" cy="${22+i*13}" rx="${10-i*.8}" ry="9" fill="${i%2?HAIR2:HAIR}" ${st(3)}/>`).join('')+`<rect x="${s*52-6}" y="69" width="12" height="7" rx="3" fill="#ff7eb6" ${st(2.5)}/><path d="M${s*52-6} 77 q6 14 12 0Z" fill="${HAIR}" ${st(2.5)}/>`;
  return braid(-1)+braid(1)+`<ellipse cx="-46" cy="6" rx="7" ry="10" fill="${SKIN}" ${st(3.5)}/><ellipse cx="46" cy="6" rx="7" ry="10" fill="${SKIN}" ${st(3.5)}/><ellipse rx="46" ry="48" fill="${SKIN}" ${st()}/>`+
    `<path d="M-47 6 C-54 -40 -28 -56 0 -56 C28 -56 54 -40 47 6 C44 -14 34 -26 14 -31 C8 -33 3 -36 0 -42 C-3 -36 -8 -33 -14 -31 C-34 -26 -44 -14 -47 6Z" fill="${HAIR}" ${st()}/><path d="M0 -55 V-42" stroke="${HAIR2}" stroke-width="3"/>`+
    (o.bow===false?'':`<g transform="translate(-30 -38) rotate(-18)"><path d="M0 0 L-15 -10 Q-19 0 -15 10Z M0 0 L15 -10 Q19 0 15 10Z" fill="#e2333f" ${st(3)}/><circle r="4.5" fill="#e2333f" ${st(2.5)}/></g>`)+
    cheeks(14,31)+(o.eyes===null?'':eyes(o.eyes||mood,18,0))+`<path d="M-4 12 Q0 16 4 12" fill="none" stroke="#c98d6c" stroke-width="3" stroke-linecap="round"/>`+(o.mouth===null?'':mouth(o.mouth||mood,24));
}
const cloud=(x,y,s=1,c='#fff',cls='',attr='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attr}><g class="${cls}">${/data-tap/.test(attr)?'<ellipse cx="-8" rx="62" ry="42" fill="#fff" opacity="0"/>':''}<path d="M-40 16 C-60 16 -58 -10 -38 -8 C-36 -30 -4 -34 4 -16 C20 -28 44 -14 36 2 C54 2 52 18 38 16Z" fill="${c}" ${st(3.5)}/></g></g>`;
const sunny=(x,y,s=1,face=true,cls='')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${Array.from({length:12},(_,i)=>`<path d="M0 -40 V-54" transform="rotate(${i*30})" stroke="#ffb52e" stroke-width="8" stroke-linecap="round"/>`).join('')}<circle r="32" fill="#ffd93d" ${st()}/>${face?`<g transform="scale(.62)">${cheeks(10,28)}${eyes('mutlu',17,-6)}${mouth('sakin',12)}</g>`:''}</g></g>`;
/* sky and ground that reach far outside the picture, so the scene fills any screen shape */
const sky=(a,b,id='sky')=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-900" y="-600" width="2200" height="1000" fill="url(#${id})"/>`;
const ground=(y,c,line=true)=>`<path d="M-900 ${y} H1300 V1300 H-900Z" fill="${c}" ${line?st():''}/>`;
