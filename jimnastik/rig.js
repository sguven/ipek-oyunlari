/* İpek the gymnast: a small 2D skeleton drawn on canvas.
   A pose is a set of joint angles (degrees). Limbs: 0 hangs down, 90 points forward (to the right), 180 up, -90 back.
   Spine and head: 0 points up, positive leans forward. rot turns the whole body clockwise.
   turn is the way she faces: 0 at us, 90 to the right, 180 away. The lowest joint always rests on the floor, so a
   pose never floats; lift raises her for jumps. MOVES at the bottom play the gymnastics moves with these poses. */
'use strict';
(function(){
const INK='#3b2a5c',D=Math.PI/180;
const LEN={sp:14,neck:15,ua:15,fa:15,th:18,sh:18,head:15};
const BASE={turn:0,rot:0,s1:0,s2:0,h:0,aL1:-18,aL2:-10,aR1:18,aR2:10,lL1:-3,lL2:-1,lR1:3,lR2:1,pt:0,lift:0,arm:1};
const P={ /* front view */
  stand:{},
  open:{aL1:-52,aL2:-44,aR1:52,aR2:44,lL1:-8,lL2:-4,lR1:8,lR2:4},
  salute:{arm:1.15,aL1:-158,aL2:-166,aR1:158,aR2:166,lL1:0,lL2:0,lR1:0,lR2:0},
  tiptoe:{arm:1.15,aL1:-154,aL2:-188,aR1:154,aR2:188,lL1:0,lL2:0,lR1:0,lR2:0,pt:1},
  squat:{aL1:-40,aL2:-10,aR1:40,aR2:10,lL1:-52,lL2:28,lR1:52,lR2:-28},
  star:{aL1:-125,aL2:-125,aR1:125,aR2:125,lL1:-38,lL2:-38,lR1:38,lR2:38,pt:.8},
  flamingo:{aL1:-96,aL2:-100,aR1:96,aR2:100,lL1:0,lL2:0,lR1:62,lR2:-58,pt:.25},
  butterfly:{aL1:-26,aL2:22,aR1:26,aR2:-22,lL1:-82,lL2:62,lR1:82,lR2:-62,pt:.2},
  butterflyUp:{aL1:-26,aL2:22,aR1:26,aR2:-22,lL1:-112,lL2:44,lR1:112,lR2:-44,pt:.2},
  wheel:{arm:1.32,aL1:-158,aL2:-162,aR1:158,aR2:162,lL1:-36,lL2:-36,lR1:36,lR2:36,pt:.7},
  spin:{aL1:-150,aL2:-196,aR1:150,aR2:196,lL1:0,lL2:0,lR1:34,lR2:-42,pt:1},
  cheer:{aL1:-135,aL2:-165,aR1:135,aR2:165,lL1:-10,lL2:-6,lR1:10,lR2:6},
  think:{h:8,aL1:-14,aL2:-6,aR1:50,aR2:172},
  /* side view */
  side:{turn:50,aL1:14,aL2:22,aR1:-12,aR2:-2,lL1:4,lL2:2,lR1:-4,lR2:-2},
  step1:{turn:50,s1:3,s2:3,aL1:70,aL2:75,aR1:-70,aR2:-62,lL1:-20,lL2:-34,lR1:28,lR2:4},
  step2:{turn:50,s1:3,s2:3,aL1:-70,aL2:-62,aR1:70,aR2:75,lL1:28,lL2:4,lR1:-20,lR2:-34},
  plane:{turn:52,s1:66,s2:74,h:32,aL1:128,aL2:128,aR1:-52,aR2:-52,lL1:0,lL2:0,lR1:-98,lR2:-98,pt:.35},
  crouch:{turn:56,s1:34,s2:44,h:44,aL1:62,aL2:52,aR1:56,aR2:46,lL1:100,lL2:-42,lR1:94,lR2:-46},
  handsdown:{turn:80,s1:88,s2:112,h:150,aL1:30,aL2:10,aR1:26,aR2:6,lL1:62,lL2:-30,lR1:56,lR2:-34},
  ball:{turn:84,rot:0,s1:28,s2:66,h:104,aL1:66,aL2:52,aR1:60,aR2:46,lL1:128,lL2:-22,lR1:122,lR2:-26,pt:.6},
  tuck:{turn:52,s1:8,s2:16,h:12,aL1:58,aL2:92,aR1:52,aR2:86,lL1:122,lL2:-8,lR1:116,lR2:-14,pt:.8},
  bend:{turn:50,s1:10,s2:12,h:4,aL1:-40,aL2:-30,aR1:-52,aR2:-40,lL1:46,lL2:-30,lR1:40,lR2:-34},
  table:{turn:52,s1:-72,s2:-66,h:-30,aL1:4,aL2:-4,aR1:-2,aR2:-8,lL1:88,lL2:2,lR1:82,lR2:-2},
  sit:{turn:52,s1:-14,s2:-6,h:0,aL1:-30,aL2:-34,aR1:-36,aR2:-40,lL1:128,lL2:22,lR1:122,lR2:16},
  catflat:{turn:54,s1:76,s2:66,h:18,aL1:4,aL2:2,aR1:-2,aR2:-4,lL1:4,lL2:-88,lR1:-2,lR2:-92,pt:1},
  catround:{turn:54,s1:28,s2:106,h:134,aL1:6,aL2:4,aR1:0,aR2:-2,lL1:8,lL2:-86,lR1:2,lR2:-90,pt:1},
  ribbon:{turn:20,aR1:130,aR2:150,aL1:-60,aL2:-90,lL1:-4,lL2:-2,lR1:12,lR2:-14,pt:.3}
};
const full=p=>({...BASE,...(typeof p==='string'?P[p]:p)});
const mix=(a,b,t)=>{const o={};for(const k in BASE)o[k]=a[k]+(b[k]-a[k])*t;return o};
const EASE={io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),out:t=>1-(1-t)*(1-t),in:t=>t*t,lin:t=>t,back:t=>{const c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};

/* joints of a pose, before it is put on the floor */
function solve(p){
  const c=Math.cos(p.turn*D),s=Math.sin(p.turn*D);
  const up=(o,a,l)=>({x:o.x+Math.sin((a+p.rot)*D)*l,y:o.y-Math.cos((a+p.rot)*D)*l});
  const dn=(o,a,l)=>({x:o.x+Math.sin((a-p.rot)*D)*l,y:o.y+Math.cos((a-p.rot)*D)*l});
  const side=(o,a,l)=>({x:o.x+Math.cos((a+p.rot)*D)*l,y:o.y+Math.sin((a+p.rot)*D)*l});
  const j={hip:{x:0,y:0}};
  j.mid=up(j.hip,p.s1,LEN.sp);j.chest=up(j.mid,p.s2,LEN.sp);j.neck=up(j.chest,p.s2,5);
  j.head=up(j.neck,p.h,LEN.neck);
  for(const [k,q] of [['L',-1],['R',1]]){
    const sh=side(up(j.chest,p.s2,-1),p.s2,q*c*8.5),hp=side(j.hip,p.s1,q*c*4.6);
    j['sh'+k]=sh;j['el'+k]=dn(sh,p['a'+k+1],LEN.ua*p.arm);j['ha'+k]=dn(j['el'+k],p['a'+k+2],LEN.fa*p.arm);
    j['hp'+k]=hp;j['kn'+k]=dn(hp,p['l'+k+1],LEN.th);j['an'+k]=dn(j['kn'+k],p['l'+k+2],LEN.sh);
    const flat=Math.abs(s)*7*(s<0?-1:1)+q*c*2.6,a=p['l'+k+2],f1=dn(j['an'+k],a+90,flat*(1-p.pt)),t1=dn({x:0,y:0},a+8,7*p.pt);
    j['to'+k]={x:f1.x+t1.x,y:f1.y+t1.y+ (1-p.pt)*1.2};
  }
  return j;
}
const RAD={hip:8.5,mid:8,chest:8.5,head:LEN.head+1,elL:4,elR:4,haL:4,haR:4,knL:5,knR:5,anL:4.4,anR:4.4,toL:3.8,toR:3.8};
const low=j=>{let m=-1e9;for(const k in RAD)m=Math.max(m,j[k].y+RAD[k]);return m};

const C={skin:'#f6cfae',skinD:'#e9b995',hair:'#5a3a28',hairD:'#432a1c',suit:'#ff5fa2',suitD:'#d9437f',suit2:'#8e5bff',shoe:'#fff',shoeD:'#e4dcf5'};
/* cx: context whose origin is the floor under her, y down, 1 unit = 1/100 of her height. o: {blink,talk,smile,braid,shade} */
function draw(cx,pose,o={}){
  const p=full(pose),j=solve(p),dy=-low(j)-p.lift,c=Math.cos(p.turn*D),s=Math.sin(p.turn*D);
  for(const k in j)j[k].y+=dy;
  const sil=o.sil,ink=sil||INK;
  cx.save();cx.lineCap='round';cx.lineJoin='round';
  const line=(pts,w,col)=>{cx.beginPath();cx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))cx.lineTo(q.x,q.y);cx.lineWidth=w;cx.strokeStyle=col;cx.stroke()};
  const circ=(x,y,r,f,lw)=>{cx.beginPath();cx.arc(x,y,Math.max(.01,r),0,7);if(f){cx.fillStyle=sil||f;cx.fill()}if(lw){cx.lineWidth=lw;cx.strokeStyle=ink;cx.stroke()}};
  const lp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  const arm=(k,far)=>{const a=j['sh'+k],b=j['el'+k],h=j['ha'+k];line([a,b,h],9.4,ink);circ(h.x,h.y,4.6,ink);if(sil)return;
    line([a,b,h],6.4,far?C.skinD:C.skin);circ(h.x,h.y,3.3,far?C.skinD:C.skin);line([a,b],6.6,far?C.suitD:C.suit);const e=lp(a,b,.97);line([e,lp(b,h,.05)],6.6,C.suit2)};
  const leg=(k,far)=>{const a=j['hp'+k],b=j['kn'+k],n=j['an'+k],t=j['to'+k];line([a,b,n],11.6,ink);line([n,t],10.4,ink);if(sil)return;
    line([a,b,n],8.4,far?C.skinD:C.skin);line([lp(b,n,.72),n],8.4,far?C.shoeD:C.shoe);line([n,t],7.2,far?C.shoeD:C.shoe);const m=lp(b,n,.72);circ(m.x,m.y,.1);
    line([a,lp(a,b,.16)],9,far?'#7446dd':C.suit2)};
  const near=s>=0?'R':'L',far=near==='R'?'L':'R',sideish=Math.abs(s)>.6;
  /* braids: hang from behind the ears, or follow the chain of the actor */
  const H=j.head,R=LEN.head,ha=(p.h+p.rot)*D,hx=(x,y)=>({x:H.x+x*Math.cos(ha)-y*Math.sin(ha),y:H.y+x*Math.sin(ha)+y*Math.cos(ha)});
  const br=[-1,1].map(q=>{const az=(q*78+p.turn)*D,a=hx(R*.93*Math.sin(az),R*.32);return{q,a,front:Math.cos(az)>=-.15}});
  const braid=b=>{const ch=o.braid&&o.braid[b.q<0?0:1],n=5;let pts=[];
    if(ch&&ch.length)pts=ch.map(v=>({x:v.x+b.a.x,y:v.y+b.a.y}));else for(let i=1;i<=n;i++)pts.push({x:b.a.x+b.q*c*i*.7,y:b.a.y+i*5});
    pts.forEach((v,i)=>circ(v.x,v.y,4.3-i*.32,ink));if(!sil)pts.forEach((v,i)=>circ(v.x,v.y,3.1-i*.3,i%2?C.hairD:C.hair));
    const e=pts[pts.length-1];if(!sil)circ(e.x,e.y,2.4,'#ffd93d',1.2)};
  /* back to front */
  if(sideish){arm(far,true);leg(far,true)}
  br.filter(b=>!b.front).forEach(braid);
  if(!sideish){leg('L');leg('R');if(c<0){arm('L');arm('R')}}
  const w=15+4.5*Math.abs(c),torso=(col,ww)=>{cx.beginPath();cx.moveTo(j.hip.x,j.hip.y);cx.quadraticCurveTo(j.mid.x*2-(j.hip.x+j.chest.x)/2,j.mid.y*2-(j.hip.y+j.chest.y)/2,j.chest.x,j.chest.y);cx.lineWidth=ww;cx.strokeStyle=col;cx.stroke()};
  line([j.chest,j.neck,lp(j.neck,H,.4)],8.6,ink);
  torso(ink,w+3.2);if(!sil){line([j.chest,j.neck,lp(j.neck,H,.4)],5.6,C.skinD);
    const g=cx.createLinearGradient(j.chest.x,j.chest.y,j.hip.x,j.hip.y);g.addColorStop(0,C.suit);g.addColorStop(.55,C.suit);g.addColorStop(1,C.suit2);torso(g,w);
    if(c>-.2){const a=(p.s2+p.rot)*D,ox=s*4.6,x=j.chest.x+ox*Math.cos(a)-3*Math.sin(-a)*-1,y=j.chest.y+ox*Math.sin(a)+3*Math.cos(a);cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(Math.max(.35,c),1);star(cx,0,0,4.6);cx.fillStyle='#ffd93d';cx.fill();cx.restore()}}
  if(sideish)leg(near);
  /* head */
  cx.save();cx.translate(H.x,H.y);cx.rotate(ha);
  circ(0,0,R+1.4,ink);circ(0,0,R-.1,C.hair);
  const S=(az,el)=>{const a=(az+p.turn)*D;return{x:Math.sin(a)*Math.cos(el*D)*R,y:Math.sin(el*D)*R,k:Math.cos(a)}};
  if(!sil){
    for(const q of [-1,1]){const e=S(q*88,10);if(e.k>-.55){cx.beginPath();cx.ellipse(e.x*1.02,e.y,2.6,3.6,0,0,7);cx.fillStyle=C.skin;cx.fill();cx.lineWidth=1.3;cx.strokeStyle=INK;cx.stroke()}}
    cx.save();cx.beginPath();cx.arc(0,0,R-.1,0,7);cx.clip();
    if(p.turn>-125&&p.turn<125){const ex=Math.sin(p.turn*D)*R*.42,vis=Math.abs(p.turn)>90?Math.max(0,1-(Math.abs(p.turn)-90)/35):1;
      cx.beginPath();cx.ellipse(ex+(1-vis)*R*.9*Math.sign(p.turn),R*.24,R*.86*vis+.01,R*.86,0,0,7);cx.fillStyle=C.skin;cx.fill();
      /* parted fringe */
      const f=S(0,-34);cx.beginPath();cx.moveTo(f.x,f.y-1);cx.quadraticCurveTo(f.x-R*.5,-R*.42,f.x-R*1.05,R*.1);cx.lineTo(f.x-R*1.6,-R);cx.lineTo(f.x+R*1.6,-R);cx.lineTo(f.x+R*1.05,R*.1);cx.quadraticCurveTo(f.x+R*.5,-R*.42,f.x,f.y-1);cx.fillStyle=C.hair;cx.fill()}
    cx.restore();
    cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=1.6;cx.beginPath();cx.arc(0,0,R*.8,-2.6,-2);cx.stroke();
    for(const q of [-1,1]){const e=S(q*24,11);if(e.k>.12){const kx=Math.min(1,e.k*1.15);cx.save();cx.translate(e.x,e.y);cx.scale(kx,1);
        if(o.blink>.5||o.smile>.8){cx.beginPath();if(o.smile>.8)cx.arc(0,1.2,2.1,Math.PI*1.08,Math.PI*1.92);else{cx.moveTo(-2,0);cx.lineTo(2,0)}cx.lineWidth=1.5;cx.strokeStyle=INK;cx.stroke()}
        else{cx.beginPath();cx.ellipse(0,0,2.1,2.8,0,0,7);cx.fillStyle='#38241a';cx.fill();cx.beginPath();cx.arc(.7,-1,.85,0,7);cx.fillStyle='#fff';cx.fill()}
        cx.beginPath();cx.moveTo(-2.1,-4.8);cx.quadraticCurveTo(0,-5.8,2.1,-4.8);cx.lineWidth=1;cx.strokeStyle=C.hairD;cx.stroke();cx.restore()}
      const b=S(q*42,33);if(b.k>.1){cx.globalAlpha=.5;cx.beginPath();cx.ellipse(b.x,b.y,2.8*b.k,2,0,0,7);cx.fillStyle='#ff8fa8';cx.fill();cx.globalAlpha=1}}
    const m=S(0,38),n=S(0,22);if(m.k>.12){cx.save();cx.translate(m.x,m.y);cx.scale(Math.max(.45,m.k),1);const t=o.talk||0;
      cx.beginPath();if(t>.1||o.smile>.8){cx.moveTo(-3,-.6);cx.quadraticCurveTo(0,.4,3,-.6);cx.quadraticCurveTo(2.4,2.2+2*Math.max(t,o.smile||0),0,2.2+2*Math.max(t,o.smile||0));cx.quadraticCurveTo(-2.4,2.2+2*Math.max(t,o.smile||0),-3,-.6);cx.fillStyle='#d9506a';cx.fill()}
      else{cx.moveTo(-2.7,-.4);cx.quadraticCurveTo(0,2.4,2.7,-.4)}cx.lineWidth=1.3;cx.strokeStyle=INK;cx.stroke();cx.restore();
      cx.beginPath();cx.arc(n.x+s*1.2,n.y,1.1,.3,2.8);cx.lineWidth=1;cx.strokeStyle='#c98d6c';cx.stroke()}
    /* her round pink glasses, pushed up on her hair */
    const gl=[-1,1].map(q=>S(q*25,-44)).filter(e=>e.k>.05);
    if(gl.length===2){cx.beginPath();cx.moveTo(gl[0].x,gl[0].y);cx.lineTo(gl[1].x,gl[1].y);cx.lineWidth=2.6;cx.strokeStyle=INK;cx.stroke()}
    gl.forEach(e=>{const kx=Math.max(.35,Math.min(1,e.k));cx.beginPath();cx.ellipse(e.x,e.y,4.7*kx,4.7,0,0,7);cx.fillStyle='#3a3544';cx.fill();cx.lineWidth=3.6;cx.strokeStyle=INK;cx.stroke();cx.lineWidth=2;cx.strokeStyle='#ff8cc0';cx.stroke();cx.beginPath();cx.arc(e.x,e.y,2.7*kx,-2.7,-1.7);cx.lineWidth=.9;cx.strokeStyle='#fff';cx.stroke()});
  }
  cx.restore();
  br.filter(b=>b.front).forEach(braid);
  if(sideish)arm(near);else if(c>=0){arm('L');arm('R')}
  cx.restore();
  return {j,br};
}
function star(cx,x,y,r){cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.46:r;cx.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}cx.closePath()}

/* ---------- actor: tweens between poses, breathes, blinks, and her braids swing ---------- */
class Stop extends Error{}
class Actor{
  constructor(){this.p=full('stand');this.x=0;this.base=0;this.flip=1;this.tw=null;this.tok=0;this.t=0;this.talk=0;this.smile=0;this.ch=null;this.speed=1;this.vis=this.p;this.onLand=null}
  /* stop whatever she is doing; the promise of the old tween rejects with Stop */
  halt(){this.tok++;if(this.tw){const r=this.tw.rej;this.tw=null;r(new Stop())}return this.tok}
  anim(ms,fn){if(this.tw){const r=this.tw.rej;this.tw=null;r(new Stop())}return new Promise((res,rej)=>{this.tw={t:0,ms:Math.max(1,ms/this.speed),fn,res,rej}})}
  to(pose,ms=400,ease='io',x=this.x){const a={...this.p},b=full(pose),x0=this.x,e=EASE[ease];
    a.rot=((a.rot%360)+360)%360;if(b.rot===0&&a.rot>180)a.rot-=360;
    return this.anim(ms,t=>{this.p=mix(a,b,e(t));this.x=x0+(x-x0)*e(t)})}
  /* a jump: up to `mid` and back down to `end` */
  jump(mid,h=34,ms=760,end='stand',x=this.x){const a={...this.p},m=full(mid),b=full(end),x0=this.x;
    return this.anim(ms,t=>{const k=Math.min(1,t/.38),d=Math.max(0,(t-.62)/.38);this.p=d>0?mix(m,b,EASE.io(d)):mix(a,m,EASE.out(k));this.p.lift=4*h*t*(1-t);this.x=x0+(x-x0)*t})}
  hold(ms,fn){const a={...this.p};return this.anim(ms,t=>{if(fn)this.p=fn(a,t)})}
  tick(dt){
    this.t+=dt;
    if(this.tw){const w=this.tw;w.t+=dt;const t=Math.min(1,w.t/w.ms);w.fn(t);if(t>=1&&this.tw===w){this.tw=null;w.res()}}
    const br=Math.sin(this.t/620),v=this.vis={...this.p};
    if(!this.tw&&!v.lift){v.s2+=br*1.2;v.h+=br*1.6;v.aL1-=br*2;v.aR1+=br*2}
    this.blink=(this.t%3400)<130?1:0;
    /* braids: two short chains pulled by gravity and by the motion of the head */
    const j=solve(v),dy=-low(j)-v.lift,H={x:j.head.x+this.x*this.flip,y:j.head.y+dy+this.base},ha=(v.h+v.rot)*D;
    this.ch=[-1,1].map((q,i)=>{const az=(q*78+v.turn)*D,lx=LEN.head*.93*Math.sin(az),ly=LEN.head*.32,ax=H.x+lx*Math.cos(ha)-ly*Math.sin(ha),ay=H.y+lx*Math.sin(ha)+ly*Math.cos(ha);
      let c=this.raw&&this.raw[i];if(!c||Math.hypot(c[0].x-ax,c[0].y-ay)>60)c=Array.from({length:5},(_,k)=>({x:ax,y:ay+k*5+5,px:ax,py:ay+k*5+5}));
      const f=Math.min(2,dt/16.7);let hx=ax,hy=ay;c.forEach((n,k)=>{const vx=(n.x-n.px)*.86,vy=(n.y-n.py)*.86;n.px=n.x;n.py=n.y;n.x+=vx*f+q*Math.cos(v.turn*D)*.06*f;n.y+=vy*f+.62*f*f;
        const d=Math.hypot(n.x-hx,n.y-hy)||1,L=4.9;n.x=hx+(n.x-hx)/d*L;n.y=hy+(n.y-hy)/d*L;
        const fl=this.base-2;if(n.y>fl)n.y=fl;hx=n.x;hy=n.y});
      (this.raw=this.raw||[])[i]=c;return c.map(n=>({x:n.x-ax,y:n.y-ay}))});
  }
  draw(cx,sc){cx.save();cx.translate(this.x*sc,this.base*sc);cx.scale(sc*this.flip,sc);const r=draw(cx,this.vis,{blink:this.blink,talk:this.talk,smile:this.smile,braid:this.ch});cx.restore();return r}
}

/* ---------- the moves. Each plays once and ends standing; n(i) is called on every count (holds count 1..5) ---------- */
const rest=(a,ms=350)=>a.to('stand',ms);
const counts=async(a,o,wob)=>{const n=o.n||2;for(let i=1;i<=n;i++){o.count&&o.count(i);await a.hold(o.beat||900,wob)}};
const MOVES={
  tiptoe:{hold:true,pose:'tiptoe',async play(a,o={}){await a.to('squat',260);await a.to('tiptoe',480,'back');await counts(a,o,(p,t)=>({...p,s1:Math.sin(t*6.28)*2,s2:Math.sin(t*6.28)*-1}));await rest(a)}},
  star:{pose:'star',lift:16,async play(a,o={}){const n=o.n||1;for(let i=1;i<=n;i++){await a.to('squat',240);o.count&&o.count(i);o.whoosh&&o.whoosh();await a.jump('star',38,780,'squat');o.land&&o.land()}await rest(a,260)}},
  roll:{pose:{...P.ball,rot:70},adult:true,async play(a,o={}){const n=o.n||1,dx=o.dx||0;for(let i=1;i<=n;i++){const x0=a.x;await a.to('side',220);await a.to('crouch',360);await a.to('handsdown',330);o.count&&o.count(i);o.whoosh&&o.whoosh();
      const h={...a.p},b=full('ball'),c=full('crouch'),x1=x0+dx;await a.anim(o.ms||1050,t=>{const k=Math.min(1,t/.22),d=Math.max(0,(t-.8)/.2);a.p=d>0?mix(b,c,EASE.io(d)):mix(h,b,EASE.io(k));a.p.rot=360*(o.turns||1)*EASE.io(t);a.x=x0+(x1-x0)*EASE.io(t)});
      a.p.rot=0;o.land&&o.land()}await a.to('cheer',380,'back');await a.hold(260);await rest(a)}},
  flamingo:{hold:true,pose:'flamingo',async play(a,o={}){await a.to('flamingo',560);await counts(a,o,(p,t)=>{const s=Math.sin(t*6.28)*3;return{...p,s1:s,s2:-s,aL1:p.aL1+s*2,aR1:p.aR1+s*2}});await rest(a)}},
  plane:{hold:true,pose:'plane',async play(a,o={}){await a.to('side',260);await a.to('plane',720);await counts(a,o,(p,t)=>{const s=Math.sin(t*6.28)*3;return{...p,s1:p.s1+s*.5,s2:p.s2+s*.5,aL1:p.aL1+s,aR1:p.aR1+s,lR1:p.lR1+s*.6,lR2:p.lR2+s*.6}});await a.to('side',460);await rest(a,240)}},
  tuck:{pose:'tuck',lift:18,async play(a,o={}){const n=o.n||1;await a.to('bend',240);for(let i=1;i<=n;i++){o.count&&o.count(i);o.whoosh&&o.whoosh();await a.jump('tuck',o.h||44,860,'bend');o.land&&o.land();await a.to('bend',o.gap||160)}await rest(a,260)}},
  butterfly:{pose:'butterfly',async play(a,o={}){const n=o.n||3;await a.to('squat',380);await a.to('butterfly',420);for(let i=1;i<=n;i++){o.count&&o.count(i);await a.to('butterflyUp',380);await a.to('butterfly',o.beat?o.beat-380:380)}await a.to('squat',420);await rest(a)}},
  table:{hold:true,pose:'table',async play(a,o={}){await a.to('side',220);await a.to('sit',620);await a.hold(150);await a.to('table',620);await counts(a,o,(p,t)=>{const s=Math.sin(t*6.28)*2;return{...p,s1:p.s1+s,s2:p.s2+s}});await a.to('sit',460);await a.to('crouch',420);await rest(a,420)}},
  cat:{pose:'catround',async play(a,o={}){const n=o.n||2;await a.to('side',220);await a.to('catflat',680);for(let i=1;i<=n;i++){o.count&&o.count(i);await a.to('catround',440);await a.to('catflat',(o.beat||880)-440)}await a.to('crouch',420);await rest(a,380)}},
  spin:{pose:'spin',async play(a,o={}){const n=o.n||1;await a.to('squat',240);await a.to({...full('spin'),turn:0},300);for(let i=1;i<=n;i++){o.count&&o.count(i);o.whoosh&&o.whoosh();await a.anim(o.beat||1000,t=>{a.p=full('spin');a.p.turn=((360*EASE.io(t)+180)%360)-180})}a.p.turn=0;await rest(a)}},
  wheel:{pose:{...P.wheel,rot:120},adult:true,async play(a,o={}){const n=o.n||1,dx=o.dx||0;for(let i=1;i<=n;i++){await a.to('wheel',360);o.count&&o.count(i);o.whoosh&&o.whoosh();const x0=a.x,w=full('wheel');await a.anim(1250,t=>{const e=EASE.io(t);a.p={...w,rot:360*e};a.x=x0+dx*e});a.p.rot=0;o.land&&o.land()}await a.to('salute',320);await a.hold(300);await rest(a)}},
  salute:{hold:true,pose:'salute',async play(a,o={}){await a.to('stand',160);await a.to('salute',460,'back');const s=a.smile;a.smile=1;try{await counts(a,o)}finally{a.smile=s}await rest(a)}}
};
const ORDER=Object.keys(MOVES);
/* a still picture of a move, on a card or as a shadow */
function still(cv,id,o={}){
  const r=o.size||Math.round((cv.clientWidth||120)*Math.min(2,window.devicePixelRatio||1));cv.width=r;cv.height=r;const cx=cv.getContext('2d'),m=MOVES[id],p=full(m?m.pose:id);
  const j=solve(p);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const k in RAD){x0=Math.min(x0,j[k].x-RAD[k]);x1=Math.max(x1,j[k].x+RAD[k]);y0=Math.min(y0,j[k].y-RAD[k]);y1=Math.max(y1,j[k].y+RAD[k])}
  const lift=m&&m.lift?m.lift:0,w=x1-x0+8,h=y1-y0+lift+12,k=Math.min(r/w,r/h,r/(o.min||88))*(o.fill||.94);
  cx.save();cx.translate(r/2-(x0+x1)/2*k,r/2+(h/2-6)*k);
  if(!o.sil&&!o.noShadow){cx.beginPath();cx.ellipse((x0+x1)/2*k,1*k,Math.min(30,w*.36)*k,4*k,0,0,7);cx.fillStyle='rgba(59,42,92,.18)';cx.fill()}
  cx.scale(k,k);draw(cx,{...p,lift},{sil:o.sil,smile:o.smile==null?.5:o.smile});cx.restore();
}
window.Rig={INK,P,C,LEN,full,mix,solve,low,draw,star,still,Actor,Stop,MOVES,ORDER,EASE};
})();
