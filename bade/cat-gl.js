'use strict';
// A local, offscreen WebGL2 renderer. Keep the room and the interactive props in
// the 2D canvas so ribbons, the bed rim, the blanket and the bowl can occlude Bade.
async function createBadeRenderer(){
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{antialias:false,depth:false,preserveDrawingBuffer:true,premultipliedAlpha:true});
  if(!gl)return null;
  let lost=false;
  canvas.addEventListener('webglcontextlost',()=>{lost=true});
  const vertex=`#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec4 uv;
  layout(location=3) in float kind;
  layout(location=4) in vec3 groom;
  uniform vec4 view;
  out vec3 n;
  out vec3 world;
  out vec3 flow;
  out vec4 atlas;
  flat out int material;
  void main(){
    world=position;
    float w=1.0-position.z/260.0;
    vec2 xy=vec2(position.x,position.y-.115*position.z);
    gl_Position=vec4((xy-view.xy*w)*view.zw-w,-(position.z+.115*position.y)*.014,w);
    n=normal;flow=groom;atlas=uv;material=int(kind);
  }`;
  const skin=`#version 300 es
  precision highp float;
  in vec3 n;
  in vec3 world;
  in vec3 flow;
  in vec4 atlas;
  flat in int material;
  uniform highp sampler2D faceTex,coatTex;
  uniform float blink,headAngle;
  uniform vec3 skull;
  layout(location=0) out vec4 base;
  layout(location=1) out vec4 coat;
  float sq(float x){return x*x;}
  float ramp(float a,float b,float t){return smoothstep(0.,1.,(t-a)/(b-a));}
  float noise(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  const vec3 dark=vec3(.235,.179,.145),orange=vec3(.78,.535,.316);
  vec3 faceAt(vec2 p,vec3 fill){
    vec3 c=texture(faceTex,(p+.5)/1254.).rgb;
    return mix(c,fill,ramp(.01,.118,c.b-c.r));
  }
  vec3 coatAt(float x,float y,float side){
    vec2 p=side<0.?vec2(x,y):vec2(1252.-x,607.+y*1.025);
    vec3 c=texture(coatTex,(p+.5)/1254.).rgb;
    return mix(c,vec3(.90,.888,.86),ramp(.01,.1,c.b-c.r));
  }
  void main(){
    float x=atlas.x,y=atlas.y,z=atlas.z,b=atlas.w;
    float strength=1.,hair=.69,shine=0.,rim=1.;
    vec3 color;
    vec3 normal=normalize(n);
    vec3 eye=normalize(vec3(-world.x/260.,.115-world.y/260.,1.));
    if(dot(normal,eye)<0.)normal=-normal;
    float facing=clamp(dot(normal,eye),0.,1.);
    float glint=0.;
    if(material==0){
      float ax=abs(x);
      vec3 marking=mix(dark,orange,ramp(-25.,18.,x+13.*sin(y*.04)));
      marking=mix(marking,vec3(.907,.897,.863),ramp(387.,494.,y));
      vec2 uv=vec2(314.+x,y);
      vec3 front=faceAt(uv,marking);
      float lid=331.+3.*sign(x)-(ax-90.)*.16;
      float region=ramp(64.,41.,abs(ax-96.))*ramp(60.,43.,abs(y-lid));
      float line=lid+6.+5.*exp(-sq((ax-80.)/29.));
      float aperture=45.*(1.-blink)*sqrt(max(0.,1.-sq((ax-95.)/45.)));
      float closed=max(ramp(.73,1.,blink),ramp(-3.,3.,abs(y-line)-aperture)*ramp(0.,.26,blink));
      vec3 lidColor=faceAt(uv+vec2(631.,5.),marking);
      front=mix(front,lidColor,region*closed);
      // Blended front and temple projections. Do not project the profile eye twice.
      float profile=ramp(137.,201.,ax);
      float sx=min(250.+z,mix(340.,518.,ramp(154.,38.,ax)));
      vec3 side=faceAt(vec2(x<0.?sx:1254.-sx,y+634.),marking);
      if(b<0.)profile=1.;
      color=mix(front,side,profile);
      color=mix(color,marking,.62*ramp(0.,-.62,b)*ramp(460.,291.,y));
      float nape=ramp(-30.,-168.,z)*ramp(204.,361.,y);
      float throat=max(nape,ramp(402.,505.,y)*ramp(241.,108.,z));
      throat=max(throat,ramp(425.,517.,y)*ramp(178.,69.,ax)*.14);
      color=mix(color,vec3(.931,.914,.887),.97*throat);
      float faceMask=ramp(.02,.49,b)*ramp(197.,117.,ax)*ramp(525.,470.,y);
      strength=mix(.85,.46,faceMask);
      float iris=ramp(1.,.78,sq((ax-96.)/40.)+sq((y-lid)/38.))*(1.-closed)*ramp(.1,.55,b);
      // A corneal highlight shifts independently from the iris as the head turns.
      vec2 spec=vec2(x-sign(x)*95.+8.*headAngle+5.,y-lid+12.);
      glint=iris*(.52*exp(-.12*dot(spec,spec))+.17*exp(-.045*dot(spec-vec2(-6.,2.),spec-vec2(-6.,2.))));
      hair=mix(.72,.105,faceMask);
      hair=max(hair,ramp(456.,515.,y)*.73);
      strength*=1.-.69*ramp(415.,529.,y);
      hair*=1.-iris;
      rim=(1.-.82*iris)*(1.-.96*ramp(438.,517.,y));
      float jaw=ramp(407.,490.,y)*ramp(262.,143.,z);
      color*=1.-.145*ramp(488.,556.,y)-.115*jaw;
      rim*=1.-jaw;
      color*=1.055;
    }else if(material==1){
      vec3 marking=x<0.?dark:orange;
      color=faceAt(atlas.xy+vec2(314.,0.),marking);
      color=mix(color,marking,ramp(0.,-.51,z)*.91);
      color*=1.06;
      hair=.27;strength=.63;
      shine=.058*ramp(.4,1.,z);
    }else if(material==2){
      float u=clamp(650.+13.82*x,400.,881.);
      float v=clamp(295.-y*94.+4.5*sin(.32*x)-9.*exp(-sq((x+12.)/3.5)),199.,383.);
      color=mix(coatAt(u,v,-1.),coatAt(u,v,1.),ramp(-.19,.19,z));
      color=mix(color,coatAt(823.+25.*z,279.-48.*y,-1.),ramp(9.,16.,x)*.94);
      color*=1.062;strength=.86;
      hair=.84;
    }else if(material==3){
      color=coatAt(802.+78.*x+15.*y,286.-47.*x-34.*y,-1.)*1.074;
      strength=.63;
      color*=.951+.057*ramp(.21,.59,x);
      hair=.97;
    }else if(material==4||material==5){
      float farSide=1.-step(1.5,b);
      float fore=mod(b,2.);
      float v=min(543.,232.+365.*x);
      float radius=1.-ramp(.20,.7,x)*.69;
      color=coatAt(802.+y*51.*radius,v,-1.);
      if(fore<.5){
        vec3 haunch=coatAt(clamp(650.+y*13.82,404.,590.),clamp(295.-94.*z,209.,379.),-1.);
        color=mix(haunch,coatAt(386.+12.*y,clamp(v,338.,541.),-1.),ramp(.33,.66,x));
      }
      color=mix(color,vec3(.88,.866,.85),.36*ramp(.36,.71,x));
      color*=1.071-.12*farSide;
      strength=.38+.49*ramp(.28,.72,x);
      hair=mix(.72,.37,ramp(.29,.78,x));
      if(material==5){
        color=vec3(.938,.919,.895)*(.87+.118*b);hair=.34;strength=.81;
      }
    }else if(material==6){
      float wave=cos(41.*x+1.17*y+.81*sin(13.*x));
      vec3 marking=mix(orange*(.95+.1*wave),dark,ramp(.03,.64,wave)*ramp(.94,.80,x));
      const vec2 path[9]=vec2[9](vec2(392,243),vec2(338,237),vec2(297,205),vec2(272,174),vec2(252,131),
        vec2(242,96),vec2(248,62),vec2(265,39),vec2(292,28));
      int i=min(7,int(x*8.));
      vec2 d=normalize(path[i+1]-path[i]),p=mix(path[i],path[i+1],8.*x-float(i))+vec2(-d.y,d.x)*y*18.;
      vec3 detail=coatAt(p.x,p.y,-1.);
      color=mix(marking,detail,.85*ramp(.71,.51,detail.b))*1.07;
      hair=.81;

    }else{
      color=faceAt(vec2(948.+x,491.+y*21.),vec3(.91,.48,.55));
      hair=0.;strength=.49;
    }
    // Broad window, warm carpet bounce, and grazing light along the guard hairs.
    vec3 key=normalize(vec3(-.5,.83,.51));
    float diffuse=dot(normal,key);
    float grazing=sq(1.-facing);
    float sun=clamp(dot(normal,normalize(vec3(-.48,.68,-.58))),0.,1.);
    float light=.834+.126*diffuse+.126*max(0.,diffuse)+.053*normal.y;
    color*=mix(1.,light,strength);
    color*=mix(vec3(.67,.60,.57),vec3(1.),ramp(.02,2.8,world.y));
    color+=vec3(1.,.90,.75)*(rim*(.032*grazing+.215*sun*grazing+.028*sun)+shine);
    // The head shades the fur beneath the cheeks even when the chin tilts.
    if(material>=2&&material<=5){
      vec3 offset=world-skull;
      float ao=1.-smoothstep(5.7,12.6,length(offset*vec3(.94,.95,.93)));
      float shade=1.-smoothstep(3.0,9.9,length(offset.xz-vec2(1.,-1.)));
      color*=1.-.237*ao-.152*shade*ramp(-18.,-8.,offset.y);
    }
    color+=vec3(.86,.97,1.)*glint;
    vec3 tangent=normalize(flow-normal*dot(flow,normal)+normal*.35);
    if(material==0)tangent=normalize(mix(tangent,vec3(normal.x*.44,-1.,0.),ramp(389.,509.,y)));
    vec2 direction=tangent.xy-vec2(0.,.115)*tangent.z;
    base=vec4(color,1.);
    coat=vec4(.5+.45*direction,hair,facing);
  }`;
  // Depth-tested ribbons stay fine and continuous at small render sizes.
  const whiskers=`#version 300 es
  layout(location=0) in vec3 position;
  layout(location=2) in vec4 uv;
  uniform vec4 view;
  uniform float width;
  out vec2 ribbon;
  void main(){
    float w=1.-position.z/260.;
    vec2 xy=vec2(position.x,position.y-.115*position.z);
    gl_Position=vec4((xy-view.xy*w)*view.zw-w,-(position.z+.115*position.y)*.014,w);
    gl_Position.y+=uv.y*width*w;
    ribbon=uv.xy;
  }`;
  const silk=`#version 300 es
  precision highp float;
  uniform highp sampler2D depthTex;
  uniform float strength;
  in vec2 ribbon;
  out vec4 pixel;
  void main(){
    float z=texelFetch(depthTex,ivec2(gl_FragCoord.xy),0).r;
    if(gl_FragCoord.z>z+.001)discard;
    float a=strength*(1.-abs(ribbon.y))*(1.-ribbon.x*.92);
    pixel=vec4(vec3(1.,.97,.9)*a,a);
  }`;
  const screen=`#version 300 es
  out vec2 uv;
  void main(){
    uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0.,1.);
  }`;
  const finish=`#version 300 es
  precision highp float;
  in vec2 uv;
  uniform highp sampler2D baseTex,flowTex,depthTex;
  uniform vec2 unit;
  uniform vec2 span;
  uniform float px;
  out vec4 pixel;
  float grain(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    vec2 p=uv*span;
    vec4 root=texture(baseTex,p);
    vec4 groom=texture(flowTex,p);
    float h=grain(gl_FragCoord.xy);
    vec2 fur=(groom.xy-.5)*2.22*groom.z;
    float alpha=1.;
    if(root.a<.5){
      // A short fringe projected outwards from nearby roots at the silhouette.
      vec2 g=vec2(.0);
      for(int i=0;i<4;i++){
        vec2 q=p+unit*.43*vec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0);
        g+=texture(baseTex,q).a*(q-p)/unit;
      }
      if(dot(g,g)<.03)discard;
      g=normalize(g);
      vec2 q=p+g*unit*(.06+.345*h);
      root=texture(baseTex,q);
      if(root.a<.1)discard;
      groom=texture(flowTex,q);
      fur=(groom.xy-.5)*2.22*groom.z;
      alpha=clamp((groom.z*.71-dot(g,fur)*.24-.61*h)*1.35,0.,.94);
      p=q;
    }
    float depth=texture(depthTex,p).r;
    float occ=0.,sum=1.;
    vec3 hue=root.rgb;
    vec2 dir=vec2(.76,.65);
    // Contact shadows in model units. Also scatter light across nearby hairs
    // at the jaw, shoulders and hips to soften the intersections.
    for(int i=0;i<12;i++){
      float r=.21+.039*float(i*i);
      vec2 q=p+dir*unit*r;
      float dz=(depth-texture(depthTex,q).r)*142.86;
      occ+=smoothstep(.53,1.95,dz/r)*(1.-smoothstep(3.,15.,dz));
      if(i<5){
        float weight=.19*groom.z*(1.-smoothstep(.22,1.8,abs(dz)));
        hue+=texture(baseTex,q).rgb*weight;
        sum+=weight;
      }
      dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
    }
    vec3 c=hue/sum;
    vec2 f=fur+vec2(.21,-.21)*(h-.5)*groom.z;
    vec2 seed=p-f*unit*(.15+.63*h);
    float delta=(depth-texture(depthTex,seed).r)*142.86;
    vec4 strand=texture(baseTex,seed);
    float fade=step(-.62,delta)*(1.-smoothstep(1.,2.7,delta))*strand.a;
    c=mix(c,strand.rgb,groom.z*.77*fade);
    // Fine strands are brighter at the tip. Sample the same shaft at successive
    // points along the comb direction so light follows the fur, not the pixel grid.
    vec2 axis=normalize(fur+vec2(.002));
    vec2 uvHair=gl_FragCoord.xy+vec2(178.,416.);
    float strandNoise=0.;
    for(int i=0;i<6;i++){
      strandNoise+=grain(floor(uvHair-axis*float(i)*.85))-.5;
    }
    c*=1.+groom.z*(.042*(h-.5)+.057*strandNoise);
    c*=1.012-.034*occ;
    pixel=vec4(c*alpha,alpha);
  }`;

  function compile(v,f){
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    return program;
  }
  function texture(slot,filter){
    const t=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter===gl.NEAREST?gl.NEAREST:gl.LINEAR);
  }
  const solid=compile(vertex,skin),soft=compile(screen,finish),fine=compile(whiskers,silk);
  const location=(program,name)=>gl.getUniformLocation(program,name);
  const mesh=gl.createVertexArray();gl.bindVertexArray(mesh);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  let offset=0;
  [3,3,4,1,3].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,14*4,offset*4);offset+=size;
  });
  gl.bindVertexArray(null);
  gl.useProgram(solid);
  const maps=await Promise.all(['face.webp','coat.webp'].map(async src=>{
    const img=new Image();img.src=src;await img.decode();return img;
  }));
  maps.forEach((img,i)=>{
    texture(i,gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(location(solid,i?'coatTex':'faceTex'),i);
  });
  const size=1024;
  canvas.width=canvas.height=size;
  const framebuffer=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.useProgram(soft);
  ['baseTex','flowTex','depthTex'].forEach((name,i)=>{
    const depth=i===2;
    texture(i+2,depth?gl.NEAREST:gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D,1,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,size,size);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,depth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
    gl.uniform1i(location(soft,name),2+i);
  });
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Missing geometry buffer');
  const build=createBadeMesh();
  const gaze={x:0,y:0,chest:0};
  let lastTime=-1,render,turnFrom,turnStart=0;
  let quality=1,slowFrames=0,fastFrames=0;
  function draw(name,u,dir,seconds,time,resolution,aim){
    if(lost||gl.isContextLost())return null;
    const dt=Math.min(.12,Math.max(0,time-lastTime));
    if(render&&render.name===name&&render.dir===dir&&dt<1/42&&Math.abs(u-render.u)<.08)return render;
    // Scale the render target, never the anatomy, on slower graphics devices.
    if(render&&dt>.055){
      fastFrames=0;
      if(++slowFrames===5){quality=Math.max(.47,quality*.73);slowFrames=0}
    }else{
      slowFrames=0;
      if(++fastFrames===90){quality=Math.min(1,quality*1.09);fastFrames=0}
    }
    lastTime=time;
    const focus=['rest','look','pet','nuzzle','rub'].includes(name);
    gaze.x+=((focus?aim.x:0)-gaze.x)*(1-Math.exp(-6.7*dt));
    gaze.y+=((focus?aim.y:0)-gaze.y)*(1-Math.exp(-6.7*dt));
    gaze.chest+=(gaze.x-gaze.chest)*(1-Math.exp(-3.6*dt));
    const a=badeMotion(name,u,dir,seconds,gaze);
    // Follow the stroke while leaning in. Carry the neck angles through
    // interrupted clips so tapping during a head turn doesn't snap the chin.
    if(name==='pet'||name==='rub'||name==='nuzzle'){
      a.face+=gaze.x*15;
      a.roll-=gaze.x*8;
      a.pitch+=gaze.y*7;
    }
    if(render&&render.name!==name){turnFrom=render.pose;turnStart=time}
    if(turnFrom&&time-turnStart<.21){
      const f=Math.max(0,(time-turnStart)/.21),k=f*f*(3-2*f);
      for(const key of ['face','pitch','roll','blink','ear','body']){
        a[key]=turnFrom[key]+(a[key]-turnFrom[key])*k;
      }
    }
    const {vertices,indices,contacts,bounds,skull,whiskerStart,whiskerEnd}=build(a);
    const [l,b,r,t]=bounds;
    const px=Math.min(size/(r-l),size/(t-b),Math.max(6.2,quality*Math.min(19,resolution*10.8)));
    const x=Math.floor(l*px)/px,y=Math.floor(b*px)/px;
    const w=Math.min(size,Math.ceil((r-x)*px)),h=Math.min(size,Math.ceil((t-y)*px));
    gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.useProgram(solid);
    gl.viewport(0,0,w,h);
    gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w+14,h+14);
    gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(mesh);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STREAM_DRAW);
    gl.uniform4f(location(solid,'view'),x,y,2*px/w,2*px/h);
    gl.uniform1f(location(solid,'blink'),a.blink);
    gl.uniform1f(location(solid,'headAngle'),Math.sin(a.face*Math.PI/180));
    gl.uniform3fv(location(solid,'skull'),skull);
    gl.drawElements(gl.TRIANGLES,whiskerStart,gl.UNSIGNED_SHORT,0);
    if(whiskerEnd<indices.length)gl.drawElements(gl.TRIANGLES,indices.length-whiskerEnd,gl.UNSIGNED_SHORT,whiskerEnd*2);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(soft);
    gl.disable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(location(soft,'unit'),px/size,px/size);
    gl.uniform2f(location(soft,'span'),w/size,h/size);
    gl.uniform1f(location(soft,'px'),px);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.useProgram(fine);gl.bindVertexArray(mesh);
    gl.uniform4f(location(fine,'view'),x,y,2*px/w,2*px/h);
    gl.uniform1f(location(fine,'width'),2.45/h);
    gl.uniform1i(location(fine,'depthTex'),4);
    gl.uniform1f(location(fine,'strength'),Math.min(.72,.038*px));
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawElements(gl.TRIANGLES,whiskerEnd-whiskerStart,gl.UNSIGNED_SHORT,whiskerStart*2);
    gl.disable(gl.BLEND);gl.bindVertexArray(null);
    render={canvas,w,h,x:x*8,y:-(y+h/px)*8,scale:8/px,contacts,pose:a,name,u,dir};
    return render;
  }
  return {draw};
}
