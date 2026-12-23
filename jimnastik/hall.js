/* the gym hall (drawn once per size and colour, then reused) and Coach Bade the cat. 1 unit = 1/100 of İpek's height */
'use strict';
(function(){
const INK='#3b2a5c';
const rr=(cx,x,y,w,h,r)=>{cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()};
const fs=(cx,f,lw=2)=>{if(f){cx.fillStyle=f;cx.fill()}if(lw){cx.lineWidth=lw;cx.strokeStyle=INK;cx.stroke()}};
let cache=null,key='';
/* W,H: window; ox,fy: screen point of the world origin on the floor; k: pixels per unit; wall: two wall colours */
function hall(cx,W,H,ox,fy,k,wall,dpr,show){
  const nk=[W,H,Math.round(ox),Math.round(fy),k.toFixed(2),wall,dpr,show].join();
  if(nk!==key){key=nk;cache=document.createElement('canvas');cache.width=W*dpr;cache.height=H*dpr;const c=cache.getContext('2d');c.scale(dpr,dpr);paint(c,W,H,ox,fy,k,wall,show)}
  cx.drawImage(cache,0,0,W,H);
}
function paint(cx,W,H,ox,fy,k,wall,show){
  const hz=fy-30*k; /* where the wall meets the floor */
  let g=cx.createLinearGradient(0,0,0,hz);g.addColorStop(0,wall[0]);g.addColorStop(1,wall[1]);cx.fillStyle=g;cx.fillRect(0,0,W,hz);
  const u=k,vf=Math.max(1,Math.min(1.75,(hz-60)/(150*k))),span=92*u,n=Math.ceil(W/span/2)+1;
  if(show){ /* stage curtains and lights */
    for(let x=0;x<W;x+=26*u){const q=cx.createLinearGradient(x,0,x+26*u,0);q.addColorStop(0,'rgba(120,30,110,.0)');q.addColorStop(.5,'rgba(120,30,110,.16)');q.addColorStop(1,'rgba(120,30,110,0)');cx.fillStyle=q;cx.fillRect(x,0,26*u,hz)}
    cx.globalAlpha=.3;for(const s of [-1,0,1]){cx.beginPath();cx.moveTo(ox+s*90*u,-20);cx.lineTo(ox+s*20*u-46*u,fy+16*u);cx.lineTo(ox+s*20*u+46*u,fy+16*u);cx.closePath();cx.fillStyle='#fff7c9';cx.fill()}cx.globalAlpha=1;
  }else for(let i=-n;i<=n;i++){ /* round-topped windows with sky and a hill */
    const x=ox+i*span,w=44*u,top=hz-(74*vf+44)*u,bot=hz-44*u;if(Math.abs(i)%2===1){bars(cx,x,hz,u,vf);continue}
    const p=()=>{cx.beginPath();cx.moveTo(x-w/2,bot);cx.lineTo(x-w/2,top+w/2);cx.arc(x,top+w/2,w/2,Math.PI,0);cx.lineTo(x+w/2,bot);cx.closePath()};
    p();cx.save();cx.clip();g=cx.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#8fd3ff');g.addColorStop(1,'#e4f7ff');cx.fillStyle=g;cx.fillRect(x-w,top,2*w,bot-top);
    cx.fillStyle='#fff';for(const [a,b,r] of [[-10,26,7],[-3,23,9],[6,27,6]]){cx.beginPath();cx.arc(x+a*u,top+b*u,r*u,0,7);cx.fill()}
    cx.fillStyle='#9be37a';cx.beginPath();cx.ellipse(x-8*u,bot+6*u,34*u,20*u,0,0,7);cx.fill();cx.fillStyle='#7fd062';cx.beginPath();cx.ellipse(x+18*u,bot+9*u,26*u,18*u,0,0,7);cx.fill();cx.restore();
    p();fs(cx,null,2.6*u+2);p();cx.lineWidth=2.6*u;cx.strokeStyle='#fffdfb';cx.stroke();cx.beginPath();cx.moveTo(x,top);cx.lineTo(x,bot);cx.moveTo(x-w/2,(top+bot)/2+4*u);cx.lineTo(x+w/2,(top+bot)/2+4*u);cx.lineWidth=2*u;cx.stroke();
    rr(cx,x-w/2-4*u,bot-1*u,w+8*u,4.5*u,2*u);fs(cx,'#fffdfb',1.6);
  }
  /* bunting */
  const by=Math.max(8,hz-(74*vf+66)*u),cols=['#ff7eb6','#ffcb3d','#5fd3b5','#7cc8ff','#c79bff'];let q=0;
  for(let x=ox-Math.ceil(ox/(80*u))*80*u;x<W;x+=80*u){cx.beginPath();cx.moveTo(x,by);cx.quadraticCurveTo(x+40*u,by+20*u,x+80*u,by);cx.lineWidth=1.6;cx.strokeStyle=INK;cx.stroke();
    for(let t=.1;t<.95;t+=.2){const px=x+80*u*t,py=by+40*u*t*(1-t);cx.beginPath();cx.moveTo(px-5.5*u,py-.5*u);cx.lineTo(px+5.5*u,py-.5*u);cx.lineTo(px,py+10*u);cx.closePath();fs(cx,cols[q++%5],1.4)}}
  /* dado and floor */
  cx.fillStyle='rgba(255,255,255,.45)';cx.fillRect(0,hz-10*u,W,10*u);cx.fillStyle=INK;cx.fillRect(0,hz-1.5,W,3);
  g=cx.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#f3c998');g.addColorStop(1,'#ffdfb5');cx.fillStyle=g;cx.fillRect(0,hz+1.5,W,H-hz);
  cx.strokeStyle='rgba(170,105,50,.28)';cx.lineWidth=1.5;for(let i=-22;i<=22;i++){cx.beginPath();cx.moveTo(ox+i*16*u,hz+2);cx.lineTo(ox+i*16*u*3.2,H+40);cx.stroke()}
  cx.beginPath();cx.moveTo(0,hz+20*u);cx.lineTo(W,hz+20*u);cx.moveTo(0,hz+64*u);cx.lineTo(W,hz+64*u);cx.stroke();
  g=cx.createRadialGradient(ox,fy,0,ox,fy,130*u);g.addColorStop(0,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');cx.save();cx.beginPath();cx.rect(0,hz,W,H);cx.clip();cx.fillStyle=g;cx.fillRect(0,hz,W,H);cx.restore();
}
function bars(cx,x,hz,u,vf){ /* wall bars */
  const w=36*u,h=96*u*vf,n=Math.round(9*vf);cx.lineCap='round';for(let i=1;i<n;i++){const y=hz-i*h/n;cx.beginPath();cx.moveTo(x-w/2,y);cx.lineTo(x+w/2,y);cx.lineWidth=3.6*u;cx.strokeStyle='#c98a4e';cx.stroke();cx.lineWidth=1.4*u;cx.strokeStyle='#f0bd83';cx.stroke()}
  for(const s of [-1,1]){rr(cx,x+s*w/2-2.6*u,hz-h,5.2*u,h,2*u);fs(cx,'#e2a565',1.6)}
}
/* a gym mat lying on the floor, centre x, seen a little from above */
function mat(cx,x,w,col,d=11){cx.beginPath();cx.moveTo(x-w/2+3,-d);cx.lineTo(x+w/2-3,-d);cx.lineTo(x+w/2+2,d*.72);cx.lineTo(x-w/2-2,d*.72);cx.closePath();cx.lineJoin='round';fs(cx,col,1.6);
  cx.beginPath();cx.moveTo(x-w/2-2,d*.72);cx.lineTo(x+w/2+2,d*.72);cx.lineTo(x+w/2+2,d*.72+4.5);cx.lineTo(x-w/2-2,d*.72+4.5);cx.closePath();fs(cx,col,1.6);cx.fillStyle='rgba(59,42,92,.18)';cx.fill();
  cx.strokeStyle='rgba(255,255,255,.65)';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(x-w/2+7,-d+3.5);cx.lineTo(x+w/2-7,-d+3.5);cx.stroke()}

/* Coach Bade: a calico cat with a headband and a whistle. o: {talk 0..1, joy 0..1, t ms} */
function bade(cx,x,y,s,o){
  const t=o.t/1000,joy=o.joy||0;cx.save();cx.translate(x,y-Math.abs(Math.sin(t*9))*7*joy);cx.scale(s,s);cx.lineJoin='round';cx.lineCap='round';
  const el=(a,b,c,d,f,l=1.8,r=0)=>{cx.beginPath();cx.ellipse(a,b,c,d,r,0,7);fs(cx,f,l)};
  const W='#fffaf3',O='#f2a04c',K='#5b4a52';
  cx.beginPath();cx.moveTo(12,-4);cx.bezierCurveTo(30,-2,30+Math.sin(t*2)*4,-20,24+Math.sin(t*2)*5,-28);cx.lineWidth=8;cx.strokeStyle=INK;cx.stroke();cx.lineWidth=5;cx.strokeStyle=O;cx.stroke();
  el(0,-15,15.5,16,W);cx.save();cx.beginPath();cx.ellipse(0,-15,14.6,15,0,0,7);cx.clip();cx.fillStyle=O;cx.beginPath();cx.ellipse(-14,-18,8,11,0,0,7);cx.fill();cx.fillStyle=K;cx.beginPath();cx.ellipse(15,-8,7,9,0,0,7);cx.fill();cx.restore();
  el(-6.5,-1.5,5.4,3.6,W);el(6.5,-1.5,5.4,3.6,W);
  const wv=joy>.2?Math.sin(t*12)*10:0;for(const q of [-1,1]){cx.save();cx.translate(q*11,-20);cx.rotate(q*(joy>.2?-2.3:-.25)+wv*.02);cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,11);cx.lineWidth=8;cx.strokeStyle=INK;cx.stroke();cx.lineWidth=5;cx.strokeStyle=q<0?O:W;cx.stroke();cx.restore()}
  cx.translate(0,-41);cx.rotate(Math.sin(t*1.7)*.05);
  for(const q of [-1,1]){cx.beginPath();cx.moveTo(q*17,-3);cx.lineTo(q*16,-22);cx.lineTo(q*4,-14);cx.closePath();fs(cx,q<0?O:K,1.8);cx.beginPath();cx.moveTo(q*14,-9);cx.lineTo(q*14,-17);cx.lineTo(q*8.5,-13);cx.closePath();cx.fillStyle='#ffb3c8';cx.fill()}
  el(0,0,18.5,15.5,W);cx.save();cx.beginPath();cx.ellipse(0,0,17.6,14.6,0,0,7);cx.clip();cx.fillStyle=O;cx.beginPath();cx.ellipse(-13,-9,12,11,.4,0,7);cx.fill();cx.fillStyle=K;cx.beginPath();cx.ellipse(13,-11,10,9,-.4,0,7);cx.fill();
  cx.fillStyle='#ff7eb6';cx.fillRect(-20,-11.5,40,4.6);cx.fillStyle='#fff';cx.fillRect(-20,-9.9,40,1.4);cx.restore();
  const bl=(o.t%4100)<140;for(const q of [-1,1]){if(bl||joy>.2){cx.beginPath();cx.arc(q*7.5,1,3,Math.PI*1.1,Math.PI*1.9);fs(cx,null,1.8)}else{el(q*7.5,-.5,3.2,3.9,'#7fce6a',1.3);el(q*7.5,-.2,1.5,3,'#2b2030',0);el(q*7.5+1,-1.8,.9,.9,'#fff',0)}}
  cx.beginPath();cx.moveTo(-1.9,4);cx.lineTo(1.9,4);cx.lineTo(0,6);cx.closePath();fs(cx,'#ff8fa8',1);
  const m=Math.max(o.talk||0,joy*.8);cx.beginPath();cx.moveTo(-4,7.2);cx.quadraticCurveTo(-2,9,0,6.8);cx.quadraticCurveTo(2,9,4,7.2);if(m>.08){cx.quadraticCurveTo(2.5,8.5+m*5,0,8.5+m*5);cx.quadraticCurveTo(-2.5,8.5+m*5,-4,7.2);cx.fillStyle='#d9506a';cx.fill()}cx.lineWidth=1.4;cx.strokeStyle=INK;cx.stroke();
  cx.lineWidth=1;cx.strokeStyle='rgba(59,42,92,.6)';for(const q of [-1,1])for(const a of [0,3.4]){cx.beginPath();cx.moveTo(q*11,4.5+a*.6);cx.lineTo(q*21,3+a*1.4);cx.stroke()}
  cx.beginPath();cx.moveTo(-8,13.5);cx.quadraticCurveTo(0,20,8,13.5);cx.lineWidth=2;cx.strokeStyle='#5b6bd6';cx.stroke();el(1,20,4,3.6,'#ffcb3d',1.5);cx.beginPath();cx.rect(3,17,6,3.4);fs(cx,'#ffcb3d',1.5);
  cx.restore();
}
/* soft toys in the audience */
const TOYS=[['#c98d5a','bear'],['#fff','bunny'],['#ffd93d','chick'],['#f59b4b','fox'],['#b9a2ff','bunny'],['#8fd3a8','bear']];
function toys(cx,x0,x1,y,o){const n=Math.max(4,Math.round((x1-x0)/34));for(let i=0;i<n;i++){const [c,k]=TOYS[i%TOYS.length],x=x0+(i+.5)*(x1-x0)/n,j=o.joy?Math.abs(Math.sin(o.t/110+i*1.3))*6*o.joy:Math.sin(o.t/700+i)*.6;cx.save();cx.translate(x,y-j);
    const e=(a,b,r,s,f=c)=>{cx.beginPath();cx.ellipse(a,b,r,s,0,0,7);fs(cx,f,1.6)};
    if(k==='bunny'){e(-4.5,-22,3,9);e(4.5,-22,3,9)}else if(k==='chick'){e(0,-13,2.4,4,'#ff9f43')}else if(k==='fox'){for(const q of [-1,1]){cx.beginPath();cx.moveTo(q*10,-4);cx.lineTo(q*9,-15);cx.lineTo(q*2,-9);cx.closePath();fs(cx,c,1.6)}}else{e(-8,-9,4,4);e(8,-9,4,4)}
    e(0,8,9,9);e(0,-2,11.5,10);for(const q of [-1,1]){cx.beginPath();cx.arc(q*4,-3,1.5,0,7);cx.fillStyle=INK;cx.fill()}cx.beginPath();if(k==='chick'){cx.moveTo(-2,0);cx.lineTo(2,0);cx.lineTo(0,3);cx.closePath();fs(cx,'#ff9f43',1)}else{cx.arc(0,0,2.6,.3,2.8);fs(cx,null,1.3)}cx.restore()}}
window.Hall={hall,mat,bade,toys,rr,fs};
})();
