// One orthographic camera for the three tabletop sets. World units are metres.
function makeHouse(canvas,place){
 const T=THREE, renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const world=new T.Scene(),cam=new T.OrthographicCamera(-6,6,4,-4,.1,60)
 const sun=new T.DirectionalLight(0xfff3dc,.46)
 sun.position.set(-4,10,6)
 sun.castShadow=true
 sun.shadow.mapSize.set(768,768)
 Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7})
 sun.shadow.normalBias=.024
 sun.shadow.bias=-.00025
 world.add(sun,new T.HemisphereLight(0xfffaff,0xffcbdb,.78))
 const cream=0xfff4db,wood=0xc97b4d,dark=0x452337,rose=0xf65982,mint=0x39c8ac,
 gold=0xffba29,green=0x6abf47,blue=0x53baf8,lav=0x9979ed
 const sphere=new T.SphereGeometry(1,18,12),materials=new Map(),boxes=new Map()
 function put(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
 function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
 function shape(p,geo,color,x,y,z){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.76}))
  const m=new T.Mesh(geo,materials.get(color))
  m.castShadow=m.receiveShadow=true
  return put(p,m,x,y,z)
 }
 function oval(p,c,x,y,z,a,b=a,d=a){
  const m=shape(p,sphere,c,x,y,z);m.scale.set(a,b,d);return m
 }
 function box(p,c,x,y,z,w,h,d,r=.08){
  const key=[w,h,d,r].join()
  if(!boxes.has(key)){
   r=Math.min(r,w/2,h/2,d/2)*.99
   const geo=new T.BoxGeometry(w,h,d,6,6,6),{position,normal}=geo.attributes
   const v=new T.Vector3(),core=v.clone(),n=v.clone(),limit=new T.Vector3(w/2-r,h/2-r,d/2-r),low=limit.clone().negate()
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i)
    core.copy(v).clamp(low,limit)
    n.subVectors(v,core).normalize()
    v.copy(core).addScaledVector(n,r)
    position.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i,n.x,n.y,n.z)
   }
   boxes.set(key,geo)
  }
  return shape(p,boxes.get(key),c,x,y,z)
 }
 function cyl(p,c,x,y,z,r,h,b=r){return shape(p,new T.CylinderGeometry(r,b,h,32),c,x,y,z)}
 function line(p,c,r,...pts){
  const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
  return shape(p,new T.TubeGeometry(curve,24,r,8,false),c,0,0,0)
 }
 const both=[-1,1],rooms=[],animations=[[],[],[]],anchors=[],start=Array(9).fill(-100)
 let index=0,entered=-100
 function target(i,x,y,z,size){anchors[i]={point:new T.Vector3(x,y,z),size}}
 function animate(i,f){animations[Math.floor(i/3)].push(t=>f(t,t-start[i]))}
 function pot(p,x,y,z){
  cyl(p,rose,x,y+.23,z,.36,.46,.25)
  cyl(p,cream,x,y+.42,z,.38,.09)
  for(let i=-2;i<=2;i++)oval(p,i%2?mint:green,x+i*.14,y+.76,z+Math.cos(i)*.14,.14,.43,.13).rotation.z=-i*.48
 }
 function flower(p,c,x,y,z,s){
  const head=group(p,x,y,z);head.scale.setScalar(s)
  for(let j=0;j<6;j++)oval(head,c,Math.cos(j*1.047)*.28,Math.sin(j*1.047)*.28,0,.2,.2,.14)
  oval(head,gold,0,0,.13,.21,.21,.14)
  return head
 }
 function base(k){
  const p=group(world);rooms.push(p)
  box(p,k===2?0x79ba55:wood,0,-.24,0,9.8,.54,5.9,.23)
  if(k===2){box(p,0xace166,0,0,0,9.84,.27,5.92,.13);return p}
  for(let j=0;j<10;j++)box(p,j%2?0xffca91:0xffd5a1,0,.045,-2.61+j*.58,9.64,.1,.58,.035)
  const wall=k?0x97dfdc:0xffb2b7
  box(p,wall,0,2.28,-2.8,9.8,4.6,.28)
  box(p,wall,-4.74,2.28,0,.3,4.6,5.8)
  box(p,cream,0,.23,-2.58,9.5,.29,.16)
  box(p,cream,-4.53,.23,0,.16,.29,5.6)
  box(p,cream,0,4.57,-2.81,9.83,.14,.34)
  box(p,cream,-4.75,4.57,0,.34,.14,5.86)
  for(let j=-7;j<8;j++)for(let y=1;y<7;y++)oval(p,k?0xc2ece3:0xffd3c9,j*.61,y*.65,-2.655,.043,.043,.02).castShadow=false
  const win=group(p,k?2.3:-2.15,2.86,-2.54)
  box(win,cream,0,0,0,3,2.52,.23)
  box(win,0x70d6ff,0,0,.12,2.69,2.23,.08)
  oval(win,gold,.69,.59,.2,.31,.31,.05)
  for(const j of both){
   oval(win,green,j*.57,-.9,.2,.76,.24,.05)
   for(let n=-1;n<2;n++)oval(win,0xffffff,j*.65+n*.16,j*.26,.23,.2,n?.11:.18,.05)
   for(let n=0;n<3;n++)oval(win,k?gold:mint,j*(1.17+n*.19),.03,.32,.21,1.37,.18).rotation.z=-j*.09
  }
  box(win,cream,0,0,.26,.1,2.34,.1)
  box(win,cream,0,0,.27,2.74,.11,.1)
  box(win,cream,0,-1.27,.18,3.44,.15,.54)
  return p
 }
 function living(){
  const p=base(0)
  for(const j of both)for(const k of both)cyl(p,wood,-1.64+j*1.82,.27,-1.26+k*.62,.13,.38)
  box(p,0xee556d,-1.64,1.14,-1.97,4.5,1.66,.74,.34)
  box(p,0xff7485,-1.64,.65,-1.17,4.55,.65,1.92,.27)
  for(const j of both){
   box(p,0xff8894,-1.64+j*2.09,1,-1.18,.56,1.13,1.96,.27)
   box(p,0xffabba,-1.64+j*.91,.95,-1.03,1.81,.36,1.5,.17)
   const cushion=box(p,j===1?gold:cream,-1.64+j*1.21,1.54,-1.33,.98,.94,.42,.2)
   cushion.rotation.set(-.2,.12,-j*.28)
  }
  const art=group(p,1.18,3.18,-2.43)
  box(art,wood,0,0,0,2,1.67,.16)
  box(art,cream,0,0,.08,1.83,1.5,.07)
  ;[rose,gold,mint,lav].forEach((c,i)=>{
   const r=.7-i*.145
   line(art,c,.08,[-r,-.29,.17],[-r*.7,r*.7-.29,.17],[0,r-.29,.17],[r*.7,r*.7-.29,.17],[r,-.29,.17])
  })
  pot(p,3.89,.1,.35)
  const rug=group(p,-.66,.11,1.16)
  ;[mint,cream,0x76e1cf].forEach((c,i)=>{const m=cyl(rug,c,0,i*.02,0,2.84-i*.16,.035);m.scale.z=.52})
  const cat=group(p,-1.28,.16,1.02),fur=0xff9739
  oval(cat,fur,0,.58,0,.57,.65,.53)
  oval(cat,cream,0,.55,.39,.39,.43,.2)
  const tail=group(cat,-.35,.37,0)
  line(tail,fur,.13,[0,0,0],[-.64,-.08,.02],[-.84,.44,0],[-.68,.58,0])
  oval(tail,cream,-.68,.58,0,.14)
  const head=group(cat,0,1.25,.1),eyes=[]
  oval(head,fur,0,0,0,.81,.69,.66)
  for(const j of both){
   oval(cat,cream,j*.35,.15,.38,.22,.16,.28)
   cyl(head,fur,j*.51,.56,0,.03,.68,.34).rotation.z=-j*.32
   oval(head,0xff829a,j*.54,.55,.19,.14,.19,.06).rotation.z=-j*.32
   const eye=group(head,j*.315,.05,.606);eyes.push(eye)
   oval(eye,dark,0,0,0,.091,.125,.062);oval(eye,0xffffff,-.024,.05,.049,.032)
   oval(head,cream,j*.14,-.16,.598,.24,.18,.09)
   oval(head,0xff7880,j*.52,-.127,.493,.097,.057,.036)
   oval(head,wood,j*.2,.49,.423,.054,.14,.043).rotation.x=-.68
  }
  oval(head,dark,0,-.075,.694,.08,.06,.043)
  cyl(p,rose,-.38,.32,1.96,.4,.31,.52)
  cyl(p,cream,-.38,.48,1.96,.42,.07)
  const food=group(p,-.38,.49,1.96)
  for(let j=0;j<9;j++)oval(food,wood,Math.sin(j*2)*.25,j*.011,Math.cos(j*2)*.22,.094)
  target(0,-1.21,1.13,1.09,2.15)
  animate(0,(t,u)=>{
   const eat=u<2.4?Math.sin(u*Math.PI/2.4)**2:0
   food.scale.setScalar(u>10?.001:Math.max(.001,1-u*.38))
   head.rotation.x=eat*(.62+.16*Math.cos(14*u))
   head.position.set(eat*.69,1.27+.035*Math.sin(t*3)-eat*.52,.1+eat*.52)
   tail.rotation.z=Math.sin(t*3)*.31
   eyes.forEach(e=>e.scale.y=t%4<.14||eat>.52?.08:1)
  })
  const lamp=group(p,3.28,.1,-1.69)
  cyl(lamp,wood,0,.1,0,.58,.19)
  cyl(lamp,wood,0,1.66,0,.074,3.18)
  const shade=cyl(lamp,0xffae32,0,3,0,.54,.97,.89)
  shade.material=shade.material.clone()
  cyl(lamp,cream,0,2.53,0,.9,.09)
  const glow=put(lamp,new T.PointLight(0xffb532,0,5),0,2.38,.2)
  target(1,3.28,3,-1.69,1.84)
  animate(1,()=>{glow.intensity=state.lamp?2:0;shade.material.emissive.set(state.lamp?0xffa522:0)})
  const radio=group(p,2.14,.1,.69)
  for(const j of both)for(const k of both)cyl(radio,wood,.59*j,.41,k*.38,.09,.82)
  box(radio,0xffb26a,0,.84,0,1.87,.19,1.27)
  const player=group(radio,0,.95,0)
  line(player,cream,.083,[-.53,.94,0],[-.44,1.38,0],[.43,1.38,0],[.52,.94,0])
  box(player,lav,0,.54,0,1.58,1.09,.8,.18)
  const speaker=group(player,-.27,.55,.42)
  ;[cream,dark,rose].forEach((c,j)=>oval(speaker,c,0,0,.04*j,.41-j*.122,.41-j*.122,.06))
  for(const j of both)oval(player,j===1?gold:mint,.43,.53+j*.205,.43,.149,.149,.09)
  target(2,2.14,1.62,.74,1.83)
  animate(2,(t,u)=>{const beat=u<3.4?Math.sin(14*u):0;player.rotation.z=.11*beat;speaker.scale.setScalar(1+beat*.12)})
 }
 function kitchen(){
  const p=base(1)
  box(p,wood,-2.18,3.17,-2.29,3.69,.15,.73)
  for(let j=0;j<4;j++){
   const x=-3.47+j*.85
   cyl(p,[rose,cream,lav,gold][j],x,3.57,-2.24,.29,.63)
   cyl(p,wood,x,3.91,-2.24,.31,.1)
   oval(p,cream,x,3.59,-1.96,.16,.15,.04)
  }
  box(p,cream,0,.99,-1.45,8.72,1.78,2)
  box(p,0xf5af72,0,1.98,-1.45,8.88,.22,2.18)
  for(const j of [-3.27,-1.72,1.72,3.27]){
   box(p,mint,j,1,-.41,1.45,1.59,.14)
   oval(p,gold,j,1.52,-.3,.107)
  }
  pot(p,3.83,2.1,-1.95)
  const oven=group(p,0,.1,-.25)
  box(oven,rose,0,.93,0,2.31,1.86,.49)
  box(oven,dark,0,.76,.26,2.05,1.29,.12)
  const door=group(oven,0,.14,.37)
  box(door,0x685574,0,.6,0,1.87,1.18,.09)
  box(door,cream,0,1.07,.1,1.66,.113,.19)
  for(const j of both)oval(oven,cream,j*.75,1.62,.27,.13,.13,.08)
  const tray=group(oven,0,.53,.35)
  box(tray,0x7588ad,0,0,0,1.77,.1,.92)
  for(let j=-1;j<2;j++)for(const k of both){
   cyl(tray,0xe79744,j*.55,.129,k*.205,.22,.14)
   for(let a=0;a<3;a++)oval(tray,dark,j*.55+.11*Math.sin(a*2),.2,k*.205+.11*Math.cos(a*2),.04)
  }
  target(4,0,1,.19,2.12)
  animate(4,(t,u)=>{
   const open=state.cookies?Math.min(1,u*1.6):0
   door.rotation.x=1.55*open
   tray.visible=open>.52
   tray.position.z=.36+Math.max(0,open-.52)*1.37
  })
  const table=group(p,-2.72,.1,1.22)
  cyl(table,wood,0,.55,0,.21,1.1,.4)
  cyl(table,0xffb960,0,1.1,0,1.39,.2)
  cyl(table,rose,0,1.6,0,.85,.77,.47)
  cyl(table,cream,0,1.98,0,.87,.11)
  oval(table,0xffcd80,0,2,0,.8,.18,.8)
  const stir=group(table,0,2,0)
  cyl(stir,wood,.43,.53,0,.076,1.36).rotation.z=-.31
  oval(stir,wood,.65,1.2,0,.146)
  target(3,-2.7,1.99,1.22,2.04)
  animate(3,(t,u)=>{stir.rotation.y=Math.min(u,2.5)*7.54})
  const tea=group(p,2.24,2.1,-1.22)
  oval(tea,lav,0,.52,0,.7,.59,.64)
  cyl(tea,cream,0,1,0,.38,.1,.49)
  oval(tea,gold,0,1.14,0,.14)
  line(tea,lav,.14,[-.52,.43,0],[-.89,.58,0],[-1.15,.97,0])
  line(tea,lav,.09,[.5,.85,0],[.99,.77,0],[.98,.36,0],[.53,.26,0])
  flower(tea,cream,0,.53,.62,.49)
  for(let j=0;j<5;j++){
   const puff=oval(tea,cream,-1,1,0,.1)
   animate(5,(t,u)=>{
    const a=(t+j*.2)%1
    puff.visible=u<4;puff.position.set(-1.16+.11*Math.sin(6*a),1+1.29*a,0);puff.scale.setScalar(.12*Math.sin(a*3.14))
   })
  }
  target(5,2.16,2.73,-1.21,2.1)
 }
 function garden(){
  const p=base(2)
  for(let i=-7;i<=7;i++)box(p,cream,i*.64,.93,-2.41,.53,1.7,.16,.08)
  box(p,cream,0,.87,-2.28,9.62,.19,.13)
  for(let i=-4;i<=4;i++)oval(p,i%2?green:mint,i,.48,-1.9,.73,.69,.5)
  cyl(p,wood,-3.57,1.36,-1.33,.23,2.7,.36)
  for(let j=-1;j<=1;j++)oval(p,j===0?0x6cca4e:green,-3.48+j*.83,j?2.85:3.73,-1.29,.99,1.04,1)
  for(let j=-2;j<=2;j++)oval(p,rose,-3.51+j*.52,3.19+.48*Math.cos(j*4),-.37,.174)
  for(let i=0;i<3;i++){
   const f=group(p,-3.38+i*1.19,.14,1.35)
   cyl(f,0xe78248,0,.36,0,.51,.72,.35)
   cyl(f,0xffba69,0,.69,0,.55,.16)
   const stem=group(f,0,.75,0)
   cyl(stem,green,0,.59,0,.056,1.18)
   for(const j of both)oval(stem,green,j*.21,.44,0,.29,.126,.124).rotation.z=j*.65
   const bloom=flower(stem,[rose,cream,lav][i],0,1.21,0,1.23)
   animate(6,(t,u)=>{
    const a=state.flowers?Math.min(1,Math.max(0,u-i*.28)*1.45):0
    stem.scale.y=.56+a*.44
    stem.rotation.z=Math.sin(t*2+i)*.085
    bloom.scale.setScalar(.26+a*1.02)
   })
  }
  for(let i=0;i<15;i++){
   const drop=oval(p,blue,-3+i*.16,2,1.5,.047,.096,.047)
   animate(6,(t,u)=>{drop.visible=u<1.27;drop.position.y=3.4-((u*1.8+i*.31)%1)*2.53})
  }
  target(6,-2.27,1.39,1.32,2.35)
  const fly=group(p,.06,3.05,-.14)
  oval(fly,dark,0,0,0,.102,.43,.1)
  for(const j of both){
   const wing=group(fly)
   oval(wing,rose,j*.41,.21,0,.45,.43,.091)
   oval(wing,lav,j*.32,-.26,0,.32,.29,.08)
   oval(wing,gold,j*.52,.27,.086,.16,.16,.04)
   line(fly,dark,.025,[0,.33,0],[j*.07,.51,0],[j*.19,.57,0])
   animate(7,t=>{wing.rotation.y=j*(.52+.45*Math.sin(t*9))})
  }
  animate(7,(t,u)=>{
   const a=Math.min(1,u/3)*6.283
   fly.position.set(.06+1.43*Math.sin(a),3.05+.12*Math.sin(3*t)-.55*(1-Math.cos(a)),.57*(1-Math.cos(a)))
  })
  target(7,.06,3.05,0,1.91)
  const stand=group(p,2.96,.14,.03)
  cyl(stand,wood,0,1,0,.133,2)
  box(stand,wood,0,2,0,2.29,.19,1.58)
  for(const j of both){
   cyl(stand,wood,j*.94,2.84,-.46,.07,1.68)
   box(stand,rose,j*.61,3.99,-.04,1.57,.2,1.95).rotation.z=-j*.49
  }
  const bird=group(stand,0,2.11,.1)
  oval(bird,blue,0,.47,0,.54,.46,.47)
  oval(bird,cream,0,.38,.21,.42,.37,.31)
  oval(bird,blue,0,.959,0,.48,.46,.46)
  for(const j of both){
   oval(bird,dark,j*.21,1.04,.413,.064)
   oval(bird,0x3875ce,j*.48,.53,.02,.17,.3,.25)
  }
  oval(bird,gold,0,.91,.46,.163,.096,.133)
  for(let j=0;j<8;j++){
   const seed=oval(stand,gold,Math.sin(j*2)*.46,2.14,.6+.09*Math.cos(j),.05)
   animate(8,(t,u)=>{seed.visible=u<1+j*.27})
  }
  animate(8,(t,u)=>{bird.rotation.x=u<3?.56*(1-Math.cos(7*u)):0;bird.rotation.y=.3*Math.sin(2*t)})
  target(8,2.95,2.99,.18,2.13)
  for(let j=0;j<11;j++)flower(p,j%2?cream:rose,1+j*.32,.26,1.99+.37*Math.sin(j*3.7),.34)
 }
 living();kitchen();garden()
 const shadowCanvas=document.createElement('canvas')
 shadowCanvas.width=shadowCanvas.height=256
 const brush=shadowCanvas.getContext('2d')
 brush.filter='blur(12px)';brush.fillStyle='#84385866';brush.fillRect(28,31,202,194)
 const contact=new T.Mesh(new T.PlaneGeometry(12.25,7.95),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}))
 contact.rotation.x=-Math.PI/2;contact.position.y=-.55;world.add(contact)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Drag to turn the room without accidentally activating an object.
 const board=canvas.parentElement||document.getElementById('board')
 let drag,angle=.28,moved=false
 board.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return
  moved=false;drag={x:e.clientX,angle,id:e.pointerId}
 })
 board.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(Math.abs(dx)>9){
   moved=true
   board.setPointerCapture(e.pointerId)
   angle=Math.max(.03,Math.min(.63,drag.angle-dx/w*1.6))
   dirty=true
  }
 })
 for(const event of ['pointerup','pointercancel'])board.addEventListener(event,()=>drag=null)
 board.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true)
 let w,h,last=-1,dirty=true
 reduced.addEventListener("change",()=>{dirty=true})
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  dirty=true;renderer.setSize(w,h,false)
  const width=Math.max(11.58,8.65*w/h)
  cam.left=-width/2;cam.right=width/2;cam.top=width*h/w/2;cam.bottom=-cam.top
  cam.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(canvas)
 function draw(ms){
  requestAnimationFrame(draw)
  if(!w||!h||ms-last<32||(!dirty&&reduced.matches))return
  dirty=false
  last=ms
  const time=ms/1000,t=reduced.matches?101:time
  const turn=reduced.matches?0:Math.max(0,1-(time-entered)*1.4)**3
  cam.position.set(15.6*Math.sin(angle+turn*.13),9,15.6*Math.cos(angle+turn*.13))
  cam.lookAt(0,2.1,0)
  animations[index].forEach(f=>f(t))
  renderer.render(world,cam)
  anchors.forEach(({point,size},i)=>{
   if(Math.floor(i/3)!==index)return
   const v=point.clone().project(cam)
   place(i,(v.x+1)*50,(1-v.y)*50,size*w/(2*cam.right))
  })
 }
 resize()
 requestAnimationFrame(draw)
 return {
  show(i){dirty=true;if(index!==i)entered=performance.now()/1000;index=i;rooms.forEach((p,j)=>p.visible=i===j)},
  play(i){dirty=true;start[i]=reduced.matches?97:performance.now()/1000}
 }
}
