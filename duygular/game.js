/* Duygu Arkadaşları: find the friend with a feeling, see what happened to a friend and help, make faces in the mirror. */
const MOODS=['mutlu','uzgun','kizgin','saskin','korkmus','uykulu'],ZOO=['ayi','kedi','tavsan','kopek','kurbaga','kus'];
const flower=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V22" stroke="#4cb85c" stroke-width="4"/>${[0,72,144,216,288].map(a=>`<circle cy="-7" r="5.5" fill="${c}" ${st(2)} transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#ffcb3d" ${st(2)}/></g>`;
const meadow=()=>sky('#aee2ff','#fff6e0')+sunny(40,40,.6,false)+cloud(320,44,.8,'#fff','flt')+cloud(170,26,.55,'#fff','flt')+`<path d="M-900 190 Q-500 130 -160 176 T220 168 T640 172 T1300 160 V400 H-900Z" fill="#b5e6a0"/>`+ground(214,'#8fd97a')+[[24,262,'#ff7eb6'],[136,282,'#fff'],[264,284,'#ffd93d'],[380,258,'#c79bff'],[-70,250,'#ffd93d'],[470,262,'#ff7eb6'],[70,350,'#fff'],[330,350,'#ff7eb6']].map(f=>flower(...f)).join('');
const face=(k,m)=>svg(head(k,m),k==='tavsan'?'-66 -102 132 154':'-66 -62 132 124');
const cls=m=>m==='korkmus'?'shk':m==='uykulu'?'bob':m==='mutlu'?'swg':m==='kizgin'?'':'bob';
/* tap a friend in the picture; another one is named and the question is asked again */
async function find(g,m,first){
  g.full(true);const n=first?2:3,ks=shuffle(ZOO).slice(0,n),ms=shuffle([m,...shuffle(MOODS.filter(x=>x!==m)).slice(0,n-1)]),X=n===2?[116,284]:[72,200,328];
  g.scene(meadow()+ks.map((k,i)=>`<g class="who" data-tap data-m="${ms[i]}" transform="translate(${X[i]} 140) scale(${n===2?1.05:.94})"><rect x="-64" y="-95" width="128" height="222" opacity="0"/><g class="${cls(ms[i])}">${friend(k,ms[i])}</g></g>`).join(''));
  let miss=0,say=first?['hello','find_'+m]:['find_'+m];
  for(;;){const el=await g.taps('.who',1,null,{say,again:()=>g.say('find_'+m),answer:()=>document.querySelector(`.who[data-m="${m}"]`)});
    if(el.dataset.m===m){g.SFX.ding();g.sparkle(el,'spark',14);await g.say(g.good(),'is_'+m);return}
    miss++;g.SFX.soft();say=['is_'+el.dataset.m,'find_'+m];if(miss>1){const w=document.querySelector(`.who[data-m="${m}"]`);g.wait(2500).then(()=>{if(w.isConnected&&g.ask)g.pointAt(w)})}}
}
/* ---------- little stories ---------- */
const block=(x,y,c,r=0)=>`<rect x="${x-19}" y="${y-19}" width="38" height="38" rx="7" fill="${c}" ${st()} transform="rotate(${r} ${x} ${y})"/>`;
const tower=()=>`<g class="pop">${block(312,238,'#ff5a5a')}${block(312,199,'#ffd93d')}${block(312,160,'#4aa8ff')}<path d="M290 140 L312 112 L334 140Z" fill="#5fd3b5" ${st()}/></g>`;
const lamp=on=>`<g transform="translate(312 160)"><path d="M0 0 V84 M-26 90 H26" ${st(9)}/><path d="M-22 -40 H22 L38 6 H-38Z" fill="${on?'#ffe45c':'#b9b2cc'}" ${st()}/>${on?'<circle cy="0" r="120" fill="#fff3a8" opacity=".38"/>':''}</g>`;
const night=(inner,c='#2f3566')=>sky(c,'#6a6fb0')+Array.from({length:26},(_,i)=>`<circle class="star2" cx="${-260+(i*137)%920}" cy="${-150+(i*61)%310}" r="${2+i%3}" fill="#fff6c9" style="animation-delay:-${i*.3}s"/>`).join('')+inner;
const balloon=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 34 q-10 26 0 50 t0 40" fill="none" ${st(3)}/><path d="M0 34 C-34 14 -32 -36 0 -36 C32 -36 34 14 0 34 l-6 9 h12Z" fill="${c}" ${st()}/><path d="M-14 -12 Q-12 -22 -3 -25" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
const star=(k,m,x=140,y=136,s=1.12,c)=>`<g id="hero" data-tap data-k="${k}" transform="translate(${x} ${y}) scale(${s})"><g class="${c==null?cls(m):c}">${friend(k,m)}</g></g>`;
const mood=(k,m)=>{const h=$('hero');h.innerHTML=`<g class="${cls(m)}">${friend(k,m)}</g>`};
const STORY={
  balon:{k:'tavsan',m:'uzgun',o:['mutlu','uykulu'],
    async show(g){g.scene(meadow()+star('tavsan','mutlu')+`<g id="bal">${balloon(250,90,'#ff5a8a')}</g>`);await g.wait(1100);g.noise(.16,0,.5,1500,.5);const r=g.center($('bal'));$('bal').innerHTML=`<g transform="translate(262 226)"><path d="M-30 6 Q-10 -14 0 2 T32 0 Q16 16 0 8 T-30 6Z" fill="#ff5a8a" ${st()}/></g>`;g.burst(r.x,r.y-30,'confetti',18);await g.wait(250);mood('tavsan','uzgun')},
    async help(g){await g.taps('#hero',3,(el,i)=>{g.sparkle(el,'heart',7+i*4);g.SFX.bell(i+1);el.firstChild.setAttribute('class','bnc');if(i===1)mood('tavsan','sakin')},{say:'ok_balon'});mood('tavsan','mutlu');g.sparkle($('hero'),'heart',16)}},
  hediye:{k:'kedi',m:'mutlu',o:['uzgun','uykulu'],
    async show(g){g.scene(meadow()+star('kedi','sakin')+`<g id="gift" data-tap transform="translate(300 214)"><circle r="62" opacity="0"/><g class="pop"><rect x="-44" y="-30" width="88" height="66" rx="8" fill="#7cc8ff" ${st()}/><path d="M0 -30 V36" stroke="#ff5a8a" stroke-width="13"/><g class="lid"><rect x="-51" y="-46" width="102" height="22" rx="7" fill="#a9defc" ${st()}/><path d="M0 -46 C-34 -76 -40 -40 0 -46 C34 -76 40 -40 0 -46" fill="#ff5a8a" ${st()}/></g></g></g>`);g.SFX.ding();await g.wait(900);mood('kedi','mutlu')},
    async help(g){await g.taps('#gift',2,(el,i)=>{g.SFX.bell(i+2);const s=el.children[1];s.setAttribute('class','');void s.getBoundingClientRect();s.setAttribute('class','bnc')},{say:'ok_hediye'});const gi=$('gift');gi.querySelector('.lid').remove();g.SFX.yay();g.sparkle(gi,'confetti',36);
      gi.insertAdjacentHTML('afterbegin',`<g transform="translate(0 -52)"><g class="pop"><circle r="34" fill="#c79bff" ${st()}/><path d="M-30 -14 Q0 -30 30 -10 M-33 2 Q0 -14 33 6 M-27 18 Q0 2 28 18 M-12 -31 Q16 -4 4 33" fill="none" stroke="#8d5fd6" stroke-width="4"/></g></g>`)}},
  kule:{k:'kopek',m:'kizgin',o:['mutlu','uykulu'],
    async show(g){g.scene(meadow()+star('kopek','mutlu')+`<g id="tow">${tower()}</g>`);await g.wait(1000);[0,.12,.26,.36].forEach(t=>g.tone(150,.2,t,'sine',.35,60));$('tow').innerHTML=block(260,244,'#4aa8ff',20)+block(306,248,'#ff5a5a',-8)+block(352,244,'#ffd93d',34)+`<path d="M288 212 L314 188 L334 216Z" fill="#5fd3b5" ${st()}/>`;await g.wait(250);mood('kopek','kizgin')},
    async help(g){await g.say('ok_kule');
      for(let i=0;i<2;i++){
        $('tray').className='tray big';$('tray').innerHTML=`<button class="opt breathe" data-tap>${svg(`<g class="bl" style="transform-origin:50px 78px">${balloon(50,46,'#5fd3b5',1).replace(/<path d="M0 34 q[^>]*>/,'')}</g>`)}</button>`;
        const bl=document.querySelector('.bl'),hero=$('hero'),puff=p=>{bl.style.transform=`scale(${.35+p*.85})`;hero.setAttribute('transform',`translate(140 ${136-p*7}) scale(${1.12+p*.07} ${1.12+p*.1})`)};puff(0);
        await g.hold('.breathe',3000,puff,{say:'breatheIn',down:()=>g.noise(2.6,0,.05,500,.8,1400)});
        const sp=g.say('breatheOut');g.noise(3,0,.06,1400,.8,350);for(let q=30;q>=0;q--){puff(q/30);await g.wait(95)}await sp;mood('kopek',i?'mutlu':'sakin')}
      g.clearTray();$('tow').innerHTML=tower();g.SFX.ding()}},
  gok:{k:'ayi',m:'korkmus',o:['mutlu','uykulu'],
    async show(g){g.scene(night(`<g class="flash"><path d="M262 -40 L226 44 H252 L232 120 L296 24 H266 L290 -40Z" fill="#ffe45c" ${st()}/><rect x="-900" y="-600" width="2200" height="2000" fill="#fff" opacity=".35"/></g>`+cloud(200,20,1.4,'#6b7396')+cloud(330,40,1.2,'#6b7396')+cloud(70,36,1.2,'#6b7396')+ground(214,'#4d5a80')+star('ayi','sakin',124)+`<g id="lamp" data-tap><rect x="250" y="90" width="124" height="180" opacity="0"/><g>${lamp(false)}</g></g>`));
      g.noise(1.8,.1,.55,130,.5,60);g.tone(60,1.5,.1,'sawtooth',.16,35);await g.wait(700);mood('ayi','korkmus')},
    async help(g){await g.taps('#lamp',1,null,{say:'ok_gok'});g.SFX.pop();$('lamp').lastChild.innerHTML=lamp(true);document.querySelector('.flash').remove();$('sky').children[0].setAttribute('stop-color','#f0a860');$('sky').children[1].setAttribute('stop-color','#ffe9b8');mood('ayi','mutlu');g.sparkle($('hero'),'heart',10)}},
  gece:{k:'kurbaga',m:'uykulu',o:['mutlu','kizgin'],
    async show(g){g.scene(night(`<g transform="translate(326 52)"><path d="M10 -38 A38 38 0 1 0 34 14 A30 30 0 0 1 10 -38Z" fill="#ffe45c" ${st()}/></g>`+ground(214,'#5a4b8a')+`<rect x="42" y="118" width="20" height="150" rx="8" fill="#a86b3c" ${st()}/><rect x="50" y="216" width="236" height="44" rx="14" fill="#fff" ${st()}/><rect x="270" y="170" width="20" height="98" rx="8" fill="#a86b3c" ${st()}/><ellipse cx="140" cy="172" rx="76" ry="42" fill="#fff" ${st()}/>`+star('kurbaga','uykulu',140,150,1)+`<g id="cov"></g>`));g.tone(330,.5,0,'sine',.12,262);g.tone(294,.6,.5,'sine',.1,220);await g.wait(600)},
    async help(g){$('tray').className='tray big';const q=`<path d="M8 18 Q50 6 92 18 V84 Q50 96 8 84Z" fill="#ff8fb8" ${st()}/><path d="M8 40 Q50 28 92 40 M8 62 Q50 50 92 62 M36 13 V89 M64 13 V89" fill="none" stroke="#fff" stroke-width="5"/>`;$('tray').innerHTML=`<button class="opt quilt" data-tap>${svg(q)}</button>`;const el=await g.taps('.quilt',1,null,{say:'ok_gece'});const f=g.fly(svg(q),el,$('hero'));g.clearTray();await f;
      $('cov').innerHTML=`<path class="pop" d="M66 204 Q140 176 278 206 Q290 262 268 268 H72 Q56 258 66 204Z" fill="#ff8fb8" ${st()}/><path class="pop" d="M66 228 Q140 204 282 232 M116 194 V266 M170 192 V266 M224 197 V266" fill="none" stroke="#fff" stroke-width="5"/>`;[392,330,294,262].forEach((x,i)=>g.tone(x,.6,i*.4,'sine',.13))}}
};
async function story(g,id){
  const s=STORY[id];g.clearTray();g.full(false);await s.show(g);
  await g.choose({say:'st_'+id,ok:s.m,opts:shuffle([s.m,...s.o]).map(m=>({key:m,html:face(s.k,m)})),wrong:m=>['is_'+m,'look']});
  await g.wait(400);g.clearTray();await s.help(g);await g.wait(300);await g.say('end_'+id);await g.wait(600);
}
/* ---------- the mirror ---------- */
const mirror=(eye,mo)=>`<rect x="-900" y="-600" width="2200" height="2000" fill="#ffe3ec"/>${Array.from({length:16},(_,r)=>Array.from({length:18},(_,c)=>`<path d="M0 6 C-10 -2 -6 -9 0 -4 C6 -9 10 -2 0 6Z" fill="#ffc9da" transform="translate(${-520+c*84+(r%2)*42} ${-380+r*56})"/>`).join('')).join('')}<path d="M-900 266 H1300 V1400 H-900Z" fill="#c79bff" ${st()}/>
  <ellipse cx="200" cy="140" rx="126" ry="134" fill="#ffcb3d" ${st(5)}/><ellipse cx="200" cy="140" rx="108" ry="116" fill="#dff4ff" ${st()}/><path d="M118 100 Q130 66 158 48" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M150 268 H250 L262 292 H138Z" fill="#ffcb3d" ${st()}/><g id="mir" transform="translate(200 138) scale(1.5)"><g class="${eye&&mo?'bnc':''}">${ipekHead('sakin',{eyes:eye||null,mouth:mo||null})}</g></g>`;
const PAIR={mutlu:['uzgun','kizgin'],uzgun:['mutlu','saskin'],kizgin:['mutlu','saskin'],saskin:['mutlu','uzgun']};
async function make(g,m){
  g.full(false);
  g.scene(mirror());const o=PAIR[m];
  await g.choose({say:'mouth_'+m,ok:m,opts:shuffle([m,...o]).map(x=>({key:x,html:svg(mouth(x,0),'-26 -16 52 44')})),wrong:()=>['look','mouth_'+m]});
  g.scene(mirror(null,m));g.sparkle($('mir'),'spark',8);await g.wait(500);
  await g.choose({say:'eyes',ok:m,opts:shuffle([m,...o]).map(x=>({key:x,html:svg(eyes(x,18,0),'-42 -44 84 76')})),wrong:()=>['look','eyes']});
  g.scene(mirror(m,m));g.sparkle($('mir'),'heart',12);g.clearTray();await g.say('face_'+m);await g.wait(900);
}
let bag=[];
async function start(g){
  const N=8,ms=shuffle(MOODS);let n=0;
  for(let i=0;i<3;i++){g.steps(N,n++);await find(g,ms[i],i===0);await g.wait(300)}
  g.done('bul',3);g.star();await g.wait(900);
  if(bag.length<3)bag=[...bag,...shuffle(Object.keys(STORY).filter(k=>!bag.includes(k)))];
  for(const id of bag.splice(0,3)){g.steps(N,n++);await story(g,id)}
  g.done('yardim',3);g.star();await g.wait(700);await g.say('make');
  for(const m of [pick1(['mutlu','saskin']),pick1(['uzgun','kizgin'])]){g.steps(N,n++);await make(g,m)}
  g.steps(N,N);g.done('ayna',3);g.full(true);g.star(true);
  g.scene(meadow()+['kedi','ayi','tavsan','kopek','kurbaga'].map((k,i)=>at(40+i*80,i%2?178:140,.62,friend(k,'mutlu'),'swg')).join(''));await g.wait(500);await g.say('end');await g.wait(1800);g.go(start);
}
const G=Oyun({key:'duygular-v1',title:{tr:'Duygu Arkadaşları',en:'Feelings Friends'},lines:LINES,
  report:(done,total)=>window.ipekKayit?.asama(done,total), /* the parents' page */
  start,
  logo:svg(`<circle cx="50" cy="50" r="45" fill="#ffd93d" ${st(5)}/><g transform="translate(50 50)">${eyes('mutlu',16,-6)}${mouth('mutlu',16)}</g>`),
  splash:()=>meadow()+at(70,150,.9,friend('tavsan','uzgun'),'bob')+at(330,150,.9,friend('kopek','mutlu'),'swg')});
Object.assign(window.__oyun,{start,story,make,find,STORY});
