'use strict';
// One tray for the room and the close-up. Only the three occupied spots are saved.
function createLitterBox(){
 const button=$('#scoop'),dialog=$('#clean'),sand=$('#sand'),shovel=$('#shovel');
 const picture=$('#trayPic'),pen=picture.getContext('2d');
 const sheet=new Image();sheet.src='litter.webp';
 const spots=[[385,274],[758,171],[1149,311]];
 const targets=spots.map(([x,y],i)=>{
  const b=document.createElement('button');
  b.type='button';b.style.left=x/15.36+'%';b.style.top=y/7.30+'%';
  // Pointer gestures use sweep below. Only handle keyboard/assistive clicks here
  // so a touch that opened the dialog cannot also scoop the spot beneath it.
  b.addEventListener('click',e=>{if(e.detail===0)collect(i)});
  sand.append(b);return b;
 });
 const front=new Path2D('M0 330L57 343Q45 438 230 438H1310Q1487 438 1483 343L1536 330V650H0Z');
 let bits=Number(stored('sand','7'))&7;
 let pointer=null,finishTimer,returnTimer;
 const count=()=>spots.reduce((n,_,i)=>n+((bits>>i)&1),0);
 // Granules stay put between frames, even when the camera zooms in.
 function mound(seed){
  const c=document.createElement('canvas');c.width=292;c.height=180;
  const g=c.getContext('2d');
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function dot(x,y,w,h,color){
   g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fill();
  }
  g.save();g.translate(146,114);g.scale(1,.42);
  const shade=g.createRadialGradient(0,0,16,0,0,140);
  shade.addColorStop(0,'#663914b8');shade.addColorStop(1,'#67300d00');
  dot(0,0,140,140,shade);g.restore();
  const colors=['#765337','#93633c','#845634','#a87647','#b88b57','#cfa571','#dbb881'];
  const grains=[];
  for(let i=0;i<750;i++){
   const a=random()*Math.PI*2,r=Math.sqrt(random()),x=r*Math.cos(a),y=r*Math.sin(a);
   const z=Math.sqrt(1-r*r),dx=x*(93+12*Math.cos(5*a)),dy=y*48-z*57;
   const light=Math.round(2.3+2*z-x*1.7-y*2+random()*3-2);
   grains.push({x:146+dx,y:101+dy,r:3+random()*5,color:colors[Math.max(0,Math.min(6,light))]});
  }
  grains.sort((a,b)=>a.y-b.y);
  for(const p of grains){
   dot(p.x,p.y+2,p.r,p.r*.84,'#764722');
   dot(p.x,p.y,p.r,p.r*.79,p.color);
   dot(p.x-p.r*.27,p.y-p.r*.4,p.r*.43,p.r*.2,'#ffe1ae77');
  }
  return c;
 }
 const clumps=spots.map((_,i)=>mound(i+17));
 function draw(g,left,top,width,rim=false,occupied=true){
  g.save();g.translate(left,top);g.scale(width/1536,width/1536);
  if(rim)g.clip(front);
  g.drawImage(sheet,0,0,1536,650,0,0,1536,650);
  if(!rim&&occupied)spots.forEach(([x,y],i)=>{
   if(bits&(1<<i))g.drawImage(clumps[i],x-146,y-90);
  });
  g.restore();
 }
 function translate(){
  const tr=lang==='tr',n=count();
  label(button,n?(tr?'Kumu temizle':'Clean the litter'):(tr?'Bade’yi kum kabına çağır':'Call Bade to the litter box'));
  button.classList.toggle('clean',!n);
  button.querySelector('small').textContent=n;
  label($('#cleanClose'),tr?'Kapat':'Close');
  $('#cleanLabel').textContent=n?(tr?'Kumu temizle':'Scoop the litter'):(tr?'Tertemiz!':'All clean!');
  $('#progress').textContent=(3-n)+'/3';
  $('#cleanHint').textContent=n?(tr?'Topaklara dokun ya da küreği sürükle.':'Tap the clumps or drag the scoop.'):(tr?'Aferin İpek!':'Well done, Ipek!');
  targets.forEach((b,i)=>{
   label(b,(tr?'Topağı al ':'Scoop clump ')+(i+1));
   b.hidden=!(bits&(1<<i));
  });
 }
 function update(value){
  bits=value;save('sand',bits);translate();
  if(dialog.open){pen.clearRect(0,0,1536,650);draw(pen,0,0,1536)}
 }
 function move(x,y){
  shovel.style.left=x+'%';shovel.style.top=y+'%';
 }
 function resetTool(){
  clearTimeout(returnTimer);pointer=null;move(52,89);
 }
 function collect(i){
  if(!dialog.open||!(bits&(1<<i)))return;
  const [x,y]=spots[i],left=x/15.36,top=y/7.30;
  const keyboard=document.activeElement===targets[i];
  update(bits&~(1<<i));audio();sound('tap');note(530+(3-count())*110,.18,.045);
  if(keyboard)(targets.find(b=>!b.hidden)||$('#cleanClose')).focus({preventScroll:true});
  move(left,top);
  if(!reduced){
   shovel.getAnimations().forEach(a=>a.cancel());
   shovel.animate([{transform:'translate(-13%,-58%) rotate(-28deg)'},{transform:'translate(-19%,-42%) rotate(-7deg)',offset:.4},{transform:'translate(-22%,-86%) rotate(-16deg)'}],{duration:350});
   for(let j=0;j<3;j++){
    const star=document.createElement('span');star.className='spark';star.textContent='✦';
    star.setAttribute('aria-hidden','true');star.style.left=left+'%';star.style.top=top+'%';sand.append(star);
    star.animate([{transform:'scale(.3)'},{opacity:1,offset:.4},{transform:'translate('+(j-1)*46+'px,'+(-42-j%2*40)+'px) scale(.8)',opacity:0}],{duration:630,fill:'forwards'});
    setTimeout(()=>star.remove(),680);
   }
  }
  clearTimeout(returnTimer);
  if(pointer===null)returnTimer=setTimeout(resetTool,520);
  if(!bits){
   note(1046,.4,.064,.12);note(1318,.4,.052,.24);
   finishTimer=setTimeout(()=>dialog.close(),1650);
  }
 }
 function sweep(e){
  const r=sand.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  move(clamp(u,0,1)*100,clamp(v,0,1)*100);
  spots.forEach(([x,y],i)=>{
   const dx=(u-x/1536)*r.width,dy=(v-y/730)*r.height;
   if(Math.hypot(dx/Math.max(24,r.width*.09),dy/Math.max(24,r.width*.064))<1)collect(i);
  });
 }
 sand.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!bits)return;
  pointer=e.pointerId;sand.setPointerCapture(pointer);clearTimeout(returnTimer);
  const index=targets.indexOf(e.target);
  if(index>=0)collect(index);
  else sweep(e);
 };
 sand.onpointermove=e=>{if(e.pointerId===pointer&&bits)sweep(e)};
 sand.onlostpointercapture=e=>{
  if(e.pointerId===pointer){pointer=null;returnTimer=setTimeout(resetTool,500)}
 };
 $('#cleanClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{clearTimeout(finishTimer);resetTool();button.focus({preventScroll:true})};
 return {
  button,sheet,translate,draw,
  get dirty(){return bits!==0},
  get cleaning(){return dialog.open},
  refill(){update(7)},
  open(){
   if(!bits||dialog.open)return;
   resetTool();dialog.showModal();update(bits);
  }
 };
}
