'use strict';
// Coordinates follow the touch map: x = -200…200, height = 0…500, +z towards the player.
function createPofi(canvas) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-294,294,525,-25,1,2000);
  camera.position.z = 1000;
  const {PI,sin,cos,abs,max,min,sqrt,exp,pow} = Math;
  const rad = PI/180, vec = (x,y,z) => new T.Vector3(x,y,z);
  const clamp = n => min(1,max(0,n));
  function step(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
  const sq = x=>x*x, bell = (x,y)=>exp(-x*x-y*y);
  const rgb = hex=>[hex>>16,(hex>>8)&255,hex&255].map(x=>x/255);
  const mix = (a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const shade = (a,s)=>a.map(v=>v*s);
  const honey=rgb(0xffa147), copper=rgb(0xc45720), cream=rgb(0xfff4de);
  const cocoa=rgb(0x532236), ink=rgb(0x30182a);
  let seed=71;
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;

  // Color is painted once on the rest mesh. Normals and highlights move with each joint.
  function material(gloss=0, double=false) {
    return new T.ShaderMaterial({
      side:double?T.DoubleSide:T.FrontSide, vertexColors:true,
      uniforms:{gloss:{value:gloss}},
      vertexShader:`
        varying vec3 wool, norm;
        void main(){
          norm=normalMatrix*normal;
          wool=color;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 wool, norm;
        uniform float gloss;
        void main(){
          vec3 n=normalize(norm);
          float light=dot(n,vec3(-.53,.68,.5));
          float edge=pow(1.-clamp(n.z,0.,1.),2.);
          float glow=pow(max(0.,dot(n,vec3(-.66,.60,-.45))),2.);
          float key=smoothstep(-.80,1.,light);
          vec3 c=wool*mix(vec3(.68,.52,.58),vec3(1.045,1.017,.975),key);
          c+=vec3(.07,.062,.10)*max(0.,n.x)+vec3(.12,.07,.05)*max(0.,-n.y);
          c+=vec3(1.,.83,.51)*(edge*(.16+max(0.,light)*.18)+glow*.41);
          c+=gloss*(pow(max(0.,dot(n,vec3(-.36,.54,.761))),22.)*.65+.14*edge);
          gl_FragColor=vec4(c,1.);
        }`
    });
  }
  const wool=material(), strands=material(0,true), satin=material(.46), shine=material(1);
  const flat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  function place(parent,obj,x=0,y=0,z=0) {
    parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  const joint=(p,...pos)=>place(p,new T.Group(),...pos);
  const mesh=(p,g,m,...pos)=>place(p,new T.Mesh(g,m),...pos);
  function paint(g,fn) {
    const pos=g.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++)colors.push(...(typeof fn==='function'?fn(pos.getX(i),pos.getY(i),pos.getZ(i)):fn));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return g;
  }
  // Scatter tapered locks on triangles, combing them away from the muzzle.
  // Only the front and the silhouette can be seen in the range of neck rotation.
  function groom(obj,density,len,flow) {
    const g=obj.geometry, {position:P,normal:N,color:C}=g.attributes;
    const points=[],normals=[],colors=[],ids=g.index.array;
    const at=(attr,i)=>vec().fromBufferAttribute(attr,i);
    for(let i=0;i<ids.length;i+=3){
      const a=ids[i],b=ids[i+1],c=ids[i+2];
      if(N.getZ(a)<-.43)continue;
      const p=at(P,a),u=at(P,b).sub(p),v=at(P,c).sub(p);
      const count=Math.floor(.5*density*u.clone().cross(v).length()+rand());
      for(let j=0;j<count;j++){
        let h=rand(),k=rand();if(h+k>1){h=1-h;k=1-k}
        const root=p.clone().addScaledVector(u,h).addScaledVector(v,k);
        const interp=attr=>at(attr,a).multiplyScalar(1-h-k).addScaledVector(at(attr,b),h).addScaledVector(at(attr,c),k);
        const n=interp(N).normalize(),tint=interp(C);
        const d=flow?flow(root):vec(n.x*.7,-1,-.36);
        d.addScaledVector(n,-d.dot(n)).normalize().multiplyScalar(.82);
        d.addScaledVector(n,.30+.38*rand());
        d.x+=rand()*.42-.21;d.y+=rand()*.42-.21;
        const tip=root.clone().addScaledVector(d,len*(.32+.76*rand()));
        const w=vec(-d.y,d.x,0).normalize().multiplyScalar(.28+rand()*.42);
        const value=.86+.23*rand();
        for(const [vertex,light] of [[root.clone().sub(w),value],[root.add(w),value],[tip,value+.07]]){
          points.push(vertex.x,vertex.y,vertex.z);normals.push(n.x,n.y,n.z);
          colors.push(tint.x*light,tint.y*light,tint.z*light);
        }
      }
    }
    const locks=new T.BufferGeometry();
    for(const [name,data] of Object.entries({position:points,normal:normals,color:colors}))
      locks.setAttribute(name,new T.Float32BufferAttribute(data,3));
    mesh(obj,locks,strands);
  }
  function egg(parent,x,y,z,rx,ry,rz,fn,mat=wool,form=null,count=36){
    const g=new T.SphereGeometry(1,count,Math.ceil(count*.68));
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);
      pos.setXYZ(i,...(form?form(a,b,c):[a*rx,b*ry,c*rz]));
    }
    g.computeVertexNormals();
    return mesh(parent,paint(g,fn),mat,x,y,z);
  }
  function line(parent,coords,r,color,mat=wool){
    const path=new T.CatmullRomCurve3(coords.map(p=>vec(...p)));
    return mesh(parent,paint(new T.TubeGeometry(path,24,r,8,false),color),mat);
  }
  const root=joint(scene), trunk=joint(root), head=joint(root,0,325,0);
  const sides=[-1,1], eyes=[], ears=[], legs=[];
  // Ginger tabby coat with a white bib and warm reflected shadow under the chin.
  const body=egg(trunk,0,119,-10,0,0,0,(x,y,z)=>{
    let c=mix(honey,copper,step(56,94,abs(x))*step(.24,.56,cos(.134*y-.025*abs(x))));
    c=mix(c,cream,step(1.05,.87,sq(x/68)+sq((y-6)/122)));
    return shade(c,(1-.48*step(8,81,y))*(1-.33*step(-60,-112,y))*(1-.22*bell((abs(x)-51)/16,y/90)));
  },wool,(x,y,z)=>[97*x*(1-.28*y),117*y,89*z*(1-.16*y)],86);
  groom(body,.32,7);
  const tailBase=joint(root,80,53,-76);
  const tailCurve=new T.CatmullRomCurve3([[0,0,0],[58,4,1],[87,37,3],[90,88,4],[89,132,7],[107,156,9],[127,155,9]].map(p=>vec(...p)));
  const tailGeo=new T.TubeGeometry(tailCurve,96,21,28,false);
  paint(tailGeo,(x,y)=>mix(mix(honey,copper,step(.12,.45,cos(y*.132+x*.014))),cream,step(129,145,y)));
  const tail=mesh(tailBase,tailGeo,wool);
  groom(tail,.25,7,(p)=>vec(.005*p.y,1,-.24));
  const tip=egg(tailBase,127,155,9,21,21,21,cream);groom(tip,.26,7);
  for(const s of sides){
    const thigh=egg(trunk,s*79,62,-27,42,51,51,(x,y)=>shade(mix(honey,copper,.7*step(.28,.68,cos(y*.18-s*x*.06))),.90));
    thigh.rotation.z=s*-.46;groom(thigh,.26,6);
    const foot=egg(trunk,s*92,28,7,37,25,44,(x,y)=>mix(cream,honey,step(0,24,y)));
    groom(foot,.25,5);
    const leg=joint(root,s*57,165,34);
    const sleeve=egg(leg,0,-62,11,0,0,0,(x,y)=>shade(mix(mix(honey,copper,.84*step(.27,.62,cos(.16*y-x*s*.067))),cream,step(-28,-44,y)),(1-.37*step(0,67,y))*(1-.19*step(-13,-27,s*x))),wool,
      (x,y,z)=>[x*(25+4*y)-s*(1-y)*6,y*72,z*27+13*(1-y)],54);
    groom(sleeve,.28,6);
    const paw=joint(leg,-s*13,-134,45);
    const beans=joint(paw);
    const mitten=egg(paw,0,0,0,35,28,36,cream);groom(mitten,.31,5);
    for(let i=-1;i<=1;i++){
      const toe=egg(paw,i*17,-6+abs(i)*2,21-abs(i)*5,15,19-abs(i)*1.5,20,cream);
      groom(toe,.20,3);
      egg(beans,i*16,-25+abs(i)*2,24-abs(i)*5,6.5,6,7,rgb(0xfa9397),satin);
    }
    egg(beans,0,-27,-2,14,6,11,rgb(0xf58d8b),satin);
    legs.push({leg,paw,beans,s});
  }
  // Ribbed teal collar and the rounded enamel star tag.
  const necklace=joint(root,0,221,10);
  const collar=mesh(necklace,paint(new T.TorusGeometry(72,15,24,96),rgb(0x1eafb1)),satin);
  collar.rotation.x=-1.13;
  const ruff=egg(necklace,0,-1,-48,72,51,64,shade(cream,.76));
  groom(ruff,.31,5);
  const tag=joint(necklace,0,-40,85);
  const gold=rgb(0xffac1e);
  mesh(tag,paint(new T.TorusGeometry(7,2.5,10,24),gold),shine,0,8,0);
  const star=new T.Shape();
  const points=Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?10:20;return [r*cos(a),r*sin(a)]});
  star.moveTo((points[9][0]+points[0][0])/2,(points[9][1]+points[0][1])/2);
  points.forEach(([x,y],i)=>{const [a,b]=points[(i+1)%10];star.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2)});
  mesh(tag,paint(new T.ExtrudeGeometry(star,{depth:3,bevelThickness:4,bevelSize:3,bevelSegments:6}),rgb(0xffc530)),shine,0,-12,0);
  egg(tag,-4,-6,7,2,3,.7,cream,flat(0xfffba8));

  function faceCoat(x,y,z){
    const a=abs(x);
    let c=mix(rgb(0xffaf50),rgb(0xf5872d),step(12,130,a)*.82+step(45,120,y)*.16);
    const stripe=(dx,w)=>step(w+2,w-1,abs(dx));
    const crown=max(stripe(x,11*step(41,103,y)),stripe(a-27-.20*(y-57),10*step(53,105,y)));
    const cheek=max(stripe(y-5-(a-108)*.36,8*step(98,140,a)),stripe(y+19-(a-116)*.16,7*step(107,142,a)));
    c=mix(c,copper,.89*max(cheek*step(101,118,a),crown*step(41,60,y)));
    c=mix(c,cream,.9*bell((a-61)/35,(y-23)/25));
    c=mix(c,cream,max(step(1.08,.86,sq(x/92)+sq((y+90)/65)),step(1.16,.78,sq(x/21)+sq((y+44)/67))));
    c=mix(c,rgb(0xff7176),.88*bell((a-96)/24,(y+47)/13));
    return shade(c,1-.13*bell((a-61)/37,(y+3)/37));
  }
  const skull=egg(head,0,0,0,0,0,0,faceCoat,wool,(x,y,z)=>{
    const w=x*(144-13*y+8*bell(0,(y+.32)*3)),h=124*y;
    const puffs=bell((abs(w)-27)/30,(h+52)/27);
    const socket=bell((abs(w)-61)/32,(h+5)/32);
    return [w,h,116*z+(z>0?18*puffs+12*bell(w/28,(h+33)/39)-11*socket:0)];
  },148);
  groom(skull,.55,7,({x,y})=>vec(x*.016,y*.018-.1,-.8));
  // Small asymmetrical cowlick.
  for(const [x,h,lean] of [[-18,19,.94],[-4,22,.68],[11,16,.8]]){
    const tuft=egg(head,x,118,3,0,0,0,rgb(0xffac49),wool,
      (a,b,c)=>[a*10*(1-.52*b)-b*lean*h,b*h,c*12],26);
    groom(tuft,.48,6,()=>vec(-lean,1,0));
  }
  const pearl=flat(0xfffcf0);
  for(const s of sides){
    const ear=joint(head,s*96,73,-24);
    const shell=egg(ear,0,0,0,0,0,0,(x,y,z)=>{
      const f=(y-18)/74;
      const u=abs(x-s*33*f)/max(1,48*(1-.62*f)*sqrt(max(0,1-f*f)));
      let c=mix(copper,honey,step(-5,54,y));
      c=mix(c,cream,step(.72,.56,u)*step(90,81,y)*step(2,19,y));
      c=mix(c,mix(rgb(0xce5554),rgb(0xffada2),step(7,76,y)),step(.55,.41,u)*step(82,75,y)*step(7,22,y));
      return c;
    },wool,(a,b,c)=>[a*48*(1-.62*b)+s*33*b,18+74*b,c*34*(1-.44*b)-max(0,c)**4*20],82);
    groom(shell,.36,6,p=>vec(.65*s,1,-.4));ears.push({s,ear});
    const center=joint(head,s*61,-3,105);
    center.rotation.y=s*.25;
    const ball=joint(center);
    egg(ball,0,1,0,37,40,18,ink);
    const iris=new T.ShaderMaterial({
      uniforms:{aim:{value:new T.Vector2()}},
      vertexShader:`varying vec2 pt; void main(){pt=position.xy/vec2(34.,36.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        varying vec2 pt; uniform vec2 aim;
        float disk(vec2 p,float r){return 1.-smoothstep(r-.018,r+.006,length(p));}
        void main(){
          vec2 p=pt-aim;
          float r=length(p), a=atan(p.x,p.y);
          float ray=sin(63.*a+2.*sin(27.*a))*.052+sin(113.*a)*.027;
          vec3 lake=mix(vec3(.025,.19,.23),vec3(.23,.98,.82),clamp(.25-.78*p.y+ray,0.,1.));
          lake+=vec3(.39,.20,.03)*smoothstep(.64,.84,-p.y);
          lake*=1.-.67*smoothstep(.81,.99,r);
          vec3 eye=mix(vec3(.11,.085,.13),lake,disk(p,.99));
          eye=mix(eye,vec3(.053,.039,.095)+vec3(.05,.027,.03)*max(0.,-p.y),disk(p*vec2(1.07,1.),.76));
          eye+=vec3(.16,.29,.36)*disk((pt-vec2(-.13,.55))*vec2(.68,1.4),.61)*smoothstep(.07,.91,pt.y);
          eye+=vec3(.18,.24,.26)*disk(pt-vec2(-.33,.39),.34);
          eye=mix(eye,vec3(1.),disk(pt-vec2(-.31,.41),.194));
          eye=mix(eye,vec3(1.),disk(pt-vec2(.09,.23),.084));
          eye=mix(eye,vec3(.9,1.,.91),.89*disk(pt-vec2(.46,-.53),.074));
          gl_FragColor=vec4(eye,1.);
        }`
    });
    egg(ball,0,-1,4,34,36,18,cream,iris,null,62);
    const lid=line(center,[[-30,-9,9],[-18,1,12],[0,6,14],[18,1,12],[30,-9,9]],3.6,ink);
    eyes.push({ball,iris,lid,s});
    line(head,[[s*43,48,103],[s*57,53,101],[s*72,51,95]],3.3,copper);
    egg(head,s*43,48,103,3.3,3.3,3.3,copper);
    egg(head,s*72,51,95,3.3,3.3,3.3,copper);
    for(let i=0;i<3;i++){
      const w=line(head,[[s*54,-59-i*5,105],[s*92,-53-i*11,104],[s*(143+i*2),-47-i*18,99],[s*(178-i*7),-50-i*23,85]],.88,cream,pearl);
      w.renderOrder=1;
      egg(head,s*(37+(i%2)*11),-46-i*6,119-i*3,1.9,1.65,1.6,rgb(0xbe7752));
    }
  }
  // The lower lip hinges below the fixed smile. The tongue follows the jaw.
  const jaw=joint(head,0,-58,118);
  egg(jaw,0,-14,0,23,21,8,rgb(0x632338));
  egg(jaw,0,-24,5,16,10,5,rgb(0xff7789),satin);
  for(const s of sides){
    line(head,[[0,-53,124],[s*9,-61,126],[s*22,-62,125],[s*32,-56,124]],2.45,cocoa);
  }
  line(head,[[0,-40,127],[0,-48,126],[0,-54,124]],2,cocoa);
  egg(head,0,-36,129,0,0,0,rgb(0xfa8088),satin,(x,y,z)=>[x*15*(1+.46*y),y*10+abs(x)*2,z*10]);
  egg(head,-5,-32,137,3.6,1.9,1.6,cream,pearl);

  let px=0;
  function render(p){
    if(px!==p.size){
      px=p.size;renderer.setSize(Math.round(px*588/500),Math.round(px*550/500),false);
    }
    const {t,gx,gy,dance,tilt,talk,blink,wave}=p;
    root.scale.set(p.sx,p.sy,1);
    root.position.set(dance*15,0,0);
    head.rotation.set(.07*gy+.022*sin(2*t)+talk*.046,gx*.16,-tilt*rad,'ZXY');
    head.position.x=sin(tilt*rad)*25;
    head.position.y=325+3*sin(2*t)+3*talk;
    for(const {s,ear} of ears)ear.rotation.z=-s*rad*(p.ears+3*max(0,sin(t*3.1+s))**12);
    for(const {s,ball,iris,lid} of eyes){
      ball.scale.y=max(.01,1-blink);
      ball.visible=blink<.91;lid.visible=blink>=.91;
      iris.uniforms.aim.value.set(gx*.16-s*.045,-gy*.14+.04);
    }
    jaw.scale.y=max(.02,talk);jaw.visible=talk>.075;
    trunk.scale.x=1+(p.belly-1)*.44;
    body.scale.z=1+(p.belly-1)*.54;
    tag.rotation.z=-.32*dance+.04*sin(t*3)+wave*.04;
    tailBase.rotation.z=-p.tail*rad;
    tailBase.rotation.y=.13*sin(t*2.8);
    for(const {leg,paw,beans,s} of legs){
      const reach=s<0?p.left:-p.right;
      leg.rotation.z=s*rad*(reach*.82+3*abs(dance));
      leg.rotation.x=min(.26,-reach*.0038);
      beans.visible=reach>35;
      paw.rotation.x=.19-1.24*step(4,78,reach);
    }
    renderer.render(scene,camera);
  }
  return {render};
}
