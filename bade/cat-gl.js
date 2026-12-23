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
  layout(location=5) in vec2 portrait;
  uniform vec4 view;
  out vec3 n;
  out vec3 world;
  out vec3 flow;
  out vec4 atlas;
  out vec2 photo;
  flat out int material;
  void main(){
    world=position;
    float w=1.0-position.z/260.0;
    vec2 xy=vec2(position.x,position.y-.115*position.z);
    gl_Position=vec4((xy-view.xy*w)*view.zw-w,-(position.z+.115*position.y)*.014,w);
    n=normal;flow=groom;atlas=uv;photo=portrait;material=int(kind);
  }`;
  const skin=`#version 300 es
  precision highp float;
  in vec3 n;
  in vec3 world;
  in vec3 flow;
  in vec4 atlas;
  in vec2 photo;
  flat in int material;
  uniform highp sampler2D faceTex,standTex,sitTex;
  uniform float blink,headAngle,seated,frontal;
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
    return mix(c,fill,ramp(.004,.07,c.b-c.r));
  }
  // The crown lies outside the front portrait. Mirror the forehead fur upwards.
  vec3 frontAt(vec2 p,vec3 fill){
    p.y=178.+abs(p.y-178.);
    return faceAt(p,fill);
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
      vec3 front=frontAt(uv,marking);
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
      profile=mix(profile,1.,ramp(0.,-.4,b))*ramp(158.,226.,y+90.*ramp(-.3,-.9,b));
      color=mix(front,side,profile);
      color=mix(color,marking,.5*ramp(-.1,-.9,b)*ramp(460.,291.,y));
      float nape=ramp(-30.,-168.,z)*ramp(322.,420.,y);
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
      color=mix(color,marking,ramp(-.03,.02,color.b-color.r));
      color=mix(color,marking,ramp(0.,-.51,z)*.91);
      color*=1.06;
      hair=.27;strength=.63;
      shine=.058*ramp(.4,1.,z);
    }else if(material<7){
      // The body wears the photographs: real light, real markings, real hair.
      vec3 standing=texture(standTex,atlas.xy/1254.).rgb*vec3(1.09,1.075,1.06);
      vec3 sitting=texture(sitTex,photo/vec2(960.,1320.)).rgb*vec3(1.12,1.085,1.045);
      // Seen from the front, the seated portrait knows her chest and forelegs better.
      float chest=material<4||material<6&&mod(b+.1,2.)>.5?frontal:0.;
      color=mix(standing,sitting,ramp(.5,.86,max(seated,chest)));
      strength=mix(material==3?.24:.42,.16,seated);
      if(material==3&&b>0.){
        // z runs across the neck: tabby on one side, orange on the other.
        vec2 p=vec2(118.-88.*(1.-b),930.-95.*b+40.*sin(z*3.));
        vec3 tabby=faceAt(p,dark),ginger=faceAt(vec2(1254.-p.x,p.y),orange);
        color=mix(color,mix(tabby,ginger,ramp(-.18,.18,z))*1.055,b*(1.-seated));
      }
      rim=.35;hair=material==4||material==5?.45:.8;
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
      color*=1.-(material==3?.4:1.-.55*seated)*(.237*ao+.152*shade*ramp(-18.,-8.,offset.y));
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
  void main(){
    vec2 p=uv*span;
    // Soften the triangle edges. The guard hairs drawn afterwards cover the rest.
    vec4 root=texture(baseTex,p)*2.;
    float weight=2.;
    vec2 texel=unit/px;
    for(int i=0;i<4;i++){
      vec2 o=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.);
      root+=texture(baseTex,p+o*texel*.75)*.5;weight+=.5;
    }
    float alpha=root.a/weight;
    if(alpha<.02)discard;
    vec3 c=root.rgb/root.a;
    float inside=texture(baseTex,p).a;
    float occ=0.;
    if(inside>.5){
      vec3 sharp=texture(baseTex,p).rgb;
      float lift=texture(flowTex,p).b;
      c=mix(c,sharp,.7);
      // Contact shadows in model units, and light scattered between nearby hairs
      // where the legs, the jaw and the chest meet.
      float depth=texture(depthTex,p).r,sum=1.;
      vec2 dir=vec2(.76,.65);
      for(int i=0;i<12;i++){
        float r=.21+.039*float(i*i);
        vec2 q=p+dir*unit*r;
        float dz=(depth-texture(depthTex,q).r)*142.86;
        occ+=smoothstep(.53,1.95,dz/r)*(1.-smoothstep(3.,15.,dz));
        if(i<4){
          float w=.07*lift*(1.-smoothstep(.22,1.8,abs(dz)));
          c+=texture(baseTex,q).rgb*w;sum+=w;
        }
        dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
      }
      c/=sum;
    }
    c*=1.012-.034*occ;
    pixel=vec4(c*alpha,alpha);
  }`;

  // Guard hairs: one tapered, curved ribbon per root. Roots ride on the animated mesh,
  // read from a data texture, and take their colour from the finished skin pass.
  const hairs=`#version 300 es
  precision highp float;
  precision highp int;
  layout(location=0) in uvec3 tri;
  layout(location=1) in vec4 seed;   // barycentric u, v, random, length
  uniform highp sampler2D meshTex,baseTex,depthTex;
  uniform vec4 view;
  uniform vec2 span,pixels;
  uniform float seated;
  out vec4 tint;
  out float across;
  vec4 cell(uint i,int k){return texelFetch(meshTex,ivec2(int(i&255u)*4+k,int(i>>8)),0);}
  vec4 project(vec3 p){
    float w=1.-p.z/260.;
    return vec4((vec2(p.x,p.y-.115*p.z)-view.xy*w)*view.zw-w,-(p.z+.115*p.y)*.014,w);
  }
  float rnd(float k){return fract(sin(seed.z*91.7+k*37.3)*4375.85);}
  void main(){
    gl_Position=vec4(2.,2.,2.,1.);tint=vec4(0.);across=0.;
    vec4 a=cell(tri.x,0),b=cell(tri.y,0),c=cell(tri.z,0);
    vec3 root=a.xyz*(1.-seed.x-seed.y)+b.xyz*seed.x+c.xyz*seed.y;
    vec4 a1=cell(tri.x,1),a2=cell(tri.x,2),a3=cell(tri.x,3);
    vec3 n=normalize(vec3(a.w,a1.xy)),flow=vec3(a2.w,a3.xy);
    float kind=a2.z;
    vec4 at=project(root);
    vec3 ndc=at.xyz/at.w;
    vec2 uv=(ndc.xy*.5+.5)*span;
    float skin=texture(depthTex,uv).r;
    if(ndc.z*.5+.5>skin+.0026)return;            // the root is behind another part
    vec4 base=textureLod(baseTex,uv,0.);
    if(base.a<.6)return;
    vec3 eye=normalize(vec3(-root.x/260.,.115-root.y/260.,1.));
    float facing=dot(n,eye);
    if(facing<-.25)return;
    vec3 side=normalize(cross(n,flow)+vec3(1e-4));
    vec3 comb=normalize(flow-n*dot(flow,n));
    float edge=1.-smoothstep(.08,.55,facing);
    float len=seed.w*(.62+.76*rnd(1.))*mix(.8,1.,edge);
    vec3 dir=normalize(comb+n*(.30+.42*rnd(2.))*mix(1.,.8,edge)+side*(rnd(3.)-.5)*.72);
    float t=float(gl_VertexID>>1)/4.;
    vec3 curl=(-n*.30+vec3(0.,-.22,0.)+side*(rnd(4.)-.5)*.35)*t*t;
    vec3 p=root+len*(dir*t+curl);
    vec3 ahead=dir+2.*curl/max(t,.01)*step(.01,t);
    vec4 q=project(p),q2=project(p+ahead*.05);
    vec2 d=(q2.xy/q2.w-q.xy/q.w)*pixels;
    d=dot(d,d)>1e-8?normalize(d):vec2(0.,1.);
    across=(gl_VertexID&1)==0?-1.:1.;
    float unitPx=view.z*pixels.x*.5;
    float width=max(.62,.047*unitPx)*(1.-.72*t);
    q.xy+=vec2(-d.y,d.x)*across*width*2./pixels*q.w;
    gl_Position=q;
    // Light catches the upper shafts and the tips; the roots sit in shade.
    float upward=clamp(dot(normalize(ahead),normalize(vec3(-.5,.83,.51))),-1.,1.);
    float pale=smoothstep(.45,.8,dot(base.rgb,vec3(.33)));
    float spread=mix(.34,.13,pale)*mix(1.,.72,seated);
    float shade=1.+spread*(rnd(5.)-.52)+.055*upward+mix(.10,.035,pale)*(t-.45);
    float cover=mix(.42,.86,edge)*mix(1.,.62,seated*(1.-edge));
    tint=vec4(min(vec3(1.),base.rgb*shade),cover*(1.-t*t*.85)*smoothstep(-.12,.16,t+.05));
  }`;
  const shaft=`#version 300 es
  precision highp float;
  uniform highp sampler2D depthTex;
  in vec4 tint;
  in float across;
  out vec4 pixel;
  void main(){
    float z=texelFetch(depthTex,ivec2(gl_FragCoord.xy),0).r;
    if(gl_FragCoord.z>z+.0034)discard;
    float a=tint.a*(1.-.55*across*across);
    pixel=vec4(tint.rgb*a,a);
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
  const solid=compile(vertex,skin),soft=compile(screen,finish),fine=compile(whiskers,silk),fur=compile(hairs,shaft);
  const location=(program,name)=>gl.getUniformLocation(program,name);
  const mesh=gl.createVertexArray();gl.bindVertexArray(mesh);
  const meshData=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,meshData);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  let offset=0;
  [3,3,4,1,3,2].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,16*4,offset*4);offset+=size;
  });
  gl.bindVertexArray(null);
  gl.useProgram(solid);
  const maps=await Promise.all(['face.webp','stand.webp','sit.webp'].map(async src=>{
    const img=new Image();img.src=src;await img.decode();return img;
  }));
  maps.forEach((img,i)=>{
    const slot=[0,1,5][i];
    texture(slot,gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(location(solid,['faceTex','standTex','sitTex'][i]),slot);
  });
  const size=1280;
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
  // Plant the guard hairs once, evenly over the coat; bare skin, eyes and nose stay clean.
  const coat=gl.createVertexArray();
  const planted=[];
  texture(6,gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,1024,192);
  gl.useProgram(fur);
  [['meshTex',6],['baseTex',2],['depthTex',4]].forEach(([name,slot])=>gl.uniform1i(location(fur,name),slot));
  function plant(){
    let state=7919;
    const random=()=>(state=(state*48271)%2147483647)/2147483647;
    const {vertices:v,indices:ix,whiskerStart}=build(badeMotion('stand',0,1,4,{x:0,y:0,chest:0}));
    const at=(i,k)=>v[i*16+k],ids=[],seeds=[];
    const step=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
    // Hair length and hairs per square unit at one root.
    function style(i){
      const kind=at(i,10),x=at(i,6),y=at(i,7),z=at(i,8),b=at(i,9);
      if(kind===0){
        const ax=Math.abs(x),front=b>.02;
        if(!front)return [.95,15];
        const eye=((ax-95)/52)**2+((y-333)/46)**2,nose=(x/40)**2+((y-436)/24)**2,mouth=(x/64)**2+((y-478)/20)**2;
        if(eye<1||nose<1||mouth<1)return [0,0];
        const rim=Math.max(step(125,205,ax),step(478,535,y));
        return [.32+.75*rim,rim*17+3];
      }
      if(kind===1)return b>.25?[.55,3]:[.4,16];
      if(kind===2)return [1.3,15];
      if(kind===3)return [1.65,16];
      if(kind===4)return [1.1-.7*step(355,450,y%628),16];
      if(kind===5)return [.3,17];
      if(kind===6)return [1.12,24];
      return [0,0];
    }
    const from=[];
    for(let k=0;k<whiskerStart;k+=3){
      const [a,b,c]=[ix[k],ix[k+1],ix[k+2]],[l,density]=style(a);
      if(!l)continue;
      const p=[a,b,c].map(i=>[at(i,0),at(i,1),at(i,2)]);
      const e=[0,1,2].map(j=>p[1][j]-p[0][j]),f=[0,1,2].map(j=>p[2][j]-p[0][j]);
      const area=.5*Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]);
      const wanted=area*density;let n=Math.floor(wanted);if(random()<wanted-n)n++;
      while(n--){
        let u=random(),w=random();if(u+w>1){u=1-u;w=1-w}
        from.push([at(a,10)<2?1:0,random(),a,b,c,u,w,random(),l]);
      }
    }
    // Body first, head over the ruff. Shuffled inside each group, so a slower
    // tablet can draw a thinner coat without bald patches.
    from.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const body=from.findIndex(h=>h[0]===1);
    planted.push([0,body],[body,from.length-body]);
    for(const h of from){ids.push(h[2],h[3],h[4]);seeds.push(h[5],h[6],h[7],h[8])}
    const buffer=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b};
    gl.bindVertexArray(coat);
    coat.ids=buffer(new Uint16Array(ids));coat.seeds=buffer(new Float32Array(seeds));
    for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
    gl.bindVertexArray(null);
  }
  plant();
  const texels=new Float32Array(1024*192*4);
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
    const px=Math.min(size/(r-l),size/(t-b),Math.max(6.2,quality*Math.min(25,resolution*11.5)));
    const x=Math.floor(l*px)/px,y=Math.floor(b*px)/px;
    const w=Math.min(size,Math.ceil((r-x)*px)),h=Math.min(size,Math.ceil((t-y)*px));
    gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.useProgram(solid);
    gl.viewport(0,0,w,h);
    gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w+14,h+14);
    gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER,meshData);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STREAM_DRAW);
    gl.uniform4f(location(solid,'view'),x,y,2*px/w,2*px/h);
    gl.uniform1f(location(solid,'blink'),a.blink);
    const frontal=Math.max(0,Math.min(1,(58-Math.abs(a.body))/22));
    gl.uniform1f(location(solid,'seated'),a.sit);
    gl.uniform1f(location(solid,'frontal'),frontal*(1-a.prone));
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
    // Upload this pose for the roots, then comb the coat over the skin.
    const rows=Math.ceil(vertices.length/4096);
    texels.set(vertices);
    gl.activeTexture(gl.TEXTURE6);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1024,rows,gl.RGBA,gl.FLOAT,texels);
    gl.useProgram(fur);gl.bindVertexArray(coat);
    gl.uniform4f(location(fur,'view'),x,y,2*px/w,2*px/h);
    gl.uniform2f(location(fur,'span'),w/size,h/size);
    gl.uniform2f(location(fur,'pixels'),w,h);
    gl.uniform1f(location(fur,'seated'),a.sit);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    for(const [start,n] of planted){
      gl.bindBuffer(gl.ARRAY_BUFFER,coat.ids);gl.vertexAttribIPointer(0,3,gl.UNSIGNED_SHORT,6,start*6);
      gl.bindBuffer(gl.ARRAY_BUFFER,coat.seeds);gl.vertexAttribPointer(1,4,gl.FLOAT,false,16,start*16);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,10,Math.floor(n*Math.min(1,.25+.75*quality)));
    }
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
