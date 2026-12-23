'use strict';
// The spine runs along +X in anatomical space. +Y is up. In view space +Z is toward us.
function createBadeMesh(){
  const {PI,sin,cos,abs,sqrt,exp,min,max,floor}=Math, tau=PI*2, rad=PI/180;
  const mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const smooth=(a,b,t)=>{t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
  const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
  const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const unit=([x,y,z])=>{const f=1/(sqrt(x*x+y*y+z*z)||1);return [x*f,y*f,z*f]};
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const bell=x=>exp(-x*x);
  function spline(p,t){
    const x=max(0,min(1,t))*(p.length-1),i=floor(x),h=x-i;
    const a=p[max(0,i-1)],b=p[i],c=p[min(i+1,p.length-1)],d=p[min(i+2,p.length-1)];
    return b.map((v,k)=>v+.5*h*(c[k]-a[k]+h*(2*a[k]-5*v+4*c[k]-d[k]+h*(d[k]-a[k]+3*(v-c[k])))));
  }

  // Interleaved position, smooth normal, texture coordinates, material, coat direction,
  // and the matching pixel of the seated portrait.
  const stride=16,verts=new Float32Array(48000*stride),indices=new Uint16Array(48000*6);
  const contacts=[],rings=new Map();
  let count,used,faceStart,parts=[],left,right,top,bottom,whiskerStart,whiskerEnd;
  function vertex(p,x,y,z,w,material,groom){
    const i=count++*stride;
    verts[i]=p[0];verts[i+1]=p[1];verts[i+2]=p[2];
    verts[i+6]=x;verts[i+7]=y;verts[i+8]=z;verts[i+9]=w;verts[i+10]=material;
    verts[i+11]=groom[0];verts[i+12]=groom[1];verts[i+13]=groom[2];
    const s=260/(260-p[2]),vx=p[0]*s,vy=(p[1]-.115*p[2])*s;
    left=min(left,vx);right=max(right,vx);top=max(top,vy);bottom=min(bottom,vy);
  }
  function grid(m,n,makeRow,sign=1){
    const start=count,cols=m+1;
    if(!rings.has(m))rings.set(m,Array.from({length:cols},(_,i)=>[cos(tau*i/m),sin(tau*i/m)]));
    const ring=rings.get(m);
    for(let j=0;j<=n;j++){
      const row=makeRow(j/n);
      for(let i=0;i<=m;i++)row(ring[i][0],ring[i][1],i/m);
    }
    // Central differences across the wrap keep the nose and the back seamless.
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const q=start+j*cols+i,k=q*stride;
      const l=k+(i===0?m-1:-1)*stride,r=k+(i===m?1-m:1)*stride;
      const b=j===0?k:k-stride*cols,t=j===n?k:k+stride*cols;
      const x=verts[r]-verts[l],y=verts[r+1]-verts[l+1],z=verts[r+2]-verts[l+2];
      const X=verts[t]-verts[b],Y=verts[t+1]-verts[b+1],Z=verts[t+2]-verts[b+2];
      const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,f=sign/(sqrt(nx*nx+ny*ny+nz*nz)||1);
      verts[k+3]=nx*f;verts[k+4]=ny*f;verts[k+5]=nz*f;
      if(i&&j){
        indices[used++]=q-cols-1;indices[used++]=q-1;indices[used++]=q-cols;
        indices[used++]=q-cols;indices[used++]=q-1;indices[used++]=q;
      }
    }
  }

  // Height, half breadth, front, rear and temple depth in the facial atlas.
  // The lower jaw rounds back into the throat, instead of ending below the chin.
  const skull=[
    [143,1,0,-6,-3],[149,64,53,-90,-12],[167,119,94,-148,-27],
    [197,157,133,-178,-34],[235,187,165,-204,-33],[270,206,184,-217,-23],
    [305,217,187,-223,-19],[334,222,191,-223,-13],[363,222,203,-217,-9],
    [392,216,218,-208,-6],[411,205,241,-200,-3],[431,188,262,-189,3],
    [447,170,267,-180,11],[465,150,263,-164,20],[484,126,246,-137,32],
    [499,107,229,-105,45],[518,86,219,-58,70],[534,63,205,10,99],
    [548,53,180,65,121],[555,24,155,104,128],[557,1,130,127,128]
  ];
  const inner=[[68,185],[100,103],[130,69],[154,48],[179,34],[194,26],[201,23]];
  const outer=[[201,247],[215,179],[222,126],[223,87],[220,52],[212,31],[201.3,23]];
  function face(a,origin){
    const yaw=rad*a.face,pitch=-(a.pitch+.45*a.tilt)*rad,roll=rad*a.roll;
    const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
    function rotate(x,y,z){
      const u=x*cr-y*sr,v=x*sr+y*cr,w=v*sp+z*cp;
      return [u*c+w*s,v*cp-z*sp,w*c-u*s];
    }
    const head=(x,y,z)=>add(origin,...rotate(x*.0316,(335-y)*.0308,z*.0305));
    grid(116,68,t=>{
      const [h,width,front,rear,side]=spline(skull,t);
      const y=h+5*a.chew*smooth(463,493,h);
      return (b,l)=>{
        const x=width*l,r=abs(x);
        let z=side+(b>0?front-side:side-rear)*b;
        if(b>0){
          const bump=(xx,yy,rx,ry)=>bell((r-xx)/rx)*bell((h-yy)/ry);
          // Bridge, nose leather, whisker pads, orbital recess, rounded corneas and brows.
          z+=smooth(0,.38,b)*(11*bump(0,395,38,60)+16*bump(0,437,32,19)
            +19*bump(56,462,43,36)-17*bump(90,343,54,49)
            +18*bump(95,330,36,31)*(1-a.blink*.63)+12*bump(104,283,65,35)
            -21*bump(122,422,47,45)+7*bump(173,384,45,40));
        }
        vertex(head(x,y,z),x,h,z,b,0,rotate(x/190,.6-1.5*smooth(243,343,h),-.72));
      };
    },-1);
    for(const sign of [-1,1]){
      const flick=a.ear*(sign>0?1:-.42),up=rotate(sign*.28,1,-.21);
      grid(40,27,t=>{
        const [xi,yi]=spline(inner,t),[xo,yo]=spline(outer,t);
        const bend=Math.pow(1-t,.66);
        return (b,sn)=>{
          const w=.5+.5*sn,x=mix(xi,xo,w),y=mix(yi,yo,w);
          // Taper with height, so the ear is a triangle in profile too.
          const taper=.06+.9*Math.pow(max(0,min(1,(y-20)/170)),.75);
          const z=mix(52,-95,w)*taper-54*t+(b>0?39*b-67*b*b:95*b)*bend;
          const p=head(sign*(x+42*t*flick),y+abs(flick)*24*t-5*t,z-70*t*flick);
          vertex(p,x*sign,y,b,w,1,up);
        };
      },sign);
    }
    whiskerStart=used;
    for(const sign of [-1,1]){
      // Tapering whiskers on the curved muzzle. Ribbons are subpixel at game scale.
      for(let k=0;k<11;k++){
        const X=48+23*sin(k*2.42),Y=427+k*4.1+8*sin(k*13.2),L=164+47*sin(.42+k*24.85)+25*(k%3);
        const slope=k*8.4-66;
        for(let i=0;i<=11;i++){
          const t=i/11;
          const p=head(sign*(X+t*L),Y+t*slope+t*t*(35+18*sin(k)),240+66*t-103*t*t+14*sin(k*7));
          for(const h of [-1,1]){
            const q=count;
            vertex(p,t,h,0,0,7,[0,0,0]);
            if(i){
              indices[used++]=q-2;indices[used++]=q-1;indices[used++]=q;
            }
          }
        }
      }
    }
    whiskerEnd=used;
    if(a.tongue>.02){
      const down=rotate(0,-1,.5);
      grid(26,12,v=>(b,sn)=>{
        const h=sin(PI*v),x=40*sn*Math.pow(h,.55);
        const y=479+(37+56*a.wash)*v*a.tongue,z=246+16*b*h+15*sin(2*v)-4*v+14*v*a.wash;
        vertex(head(x,y,z),x,v,b,0,8,down);
      },-1);
    }
  }

  // Bade's two reference photos: seated, and standing seen from either side. For every
  // body part, the outline of that part in the photo as [height, left edge, right edge].
  // The mesh is fitted to these outlines once per direction, so the silhouette and
  // every hair of the photo line up with the moving body.
  const seatedLines={
    body:[290,1200,[[290,640,925],[380,618,945],[440,600,950],[470,584,961],[500,546,966],[530,494,972],[560,452,973],
      [590,416,972],[620,372,968],[650,328,960],[680,288,955],[710,253,945],[740,227,935],[770,213,925],[800,199,912],
      [830,185,895],[860,173,862],[890,167,815],[920,161,765],[950,158,715],[980,164,684],[1010,176,668],[1040,190,663],
      [1070,204,657],[1100,216,641],[1130,228,612],[1160,250,585],[1200,300,530]]],
    foreNear:[0,1251,[[640,604,790],[700,606,796],[760,612,798],[800,618,792],[850,627,782],[900,640,773],[950,654,773],
      [980,662,777],[1010,670,781],[1040,679,786],[1070,686,793],[1100,695,800],[1130,701,807],[1160,712,820],[1175,714,838],
      [1190,716,849],[1220,722,857],[1240,738,846],[1251,765,825]]],
    foreFar:[0,1229,[[640,800,955],[700,798,945],[760,794,927],[800,790,915],[850,784,907],[900,778,906],[950,782,909],
      [980,790,912],[1010,801,912],[1040,812,916],[1070,822,919],[1100,830,921],[1130,841,934],[1150,846,962],[1175,853,986],
      [1200,861,993],[1220,874,984],[1229,900,960]]],
    hindNear:[0,1239,[[700,262,430],[760,222,480],[820,194,525],[880,175,560],[940,166,590],[1000,176,612],[1050,192,618],
      [1090,212,606],[1120,226,588],[1145,246,572],[1160,270,583],[1180,320,591],[1200,390,593],[1220,470,588],[1239,515,560]]],
    hindFar:[0,1204,[[760,330,560],[900,380,620],[1000,450,640],[1070,520,640],[1110,548,644],[1130,566,656],[1150,570,674],
      [1175,572,679],[1190,582,674],[1204,602,655]]]
  };
  // Center line and half width of the tail around the haunch, and raised.
  const seatedTail=[[196,985,14],[182,1020,25],[166,1062,38],[143,1112,50],[128,1158,60],[146,1203,61],[196,1230,51],[262,1237,44],
    [340,1237,43],[420,1236,43],[474,1231,40],[506,1221,24],[520,1215,3]];
  const raisedTail=[[400,243,19],[366,250,28],[336,238,31],[314,218,34],[294,194,35],[271,161,35],[254,130,34],[242,97,29],
    [243,66,27],[258,41,25],[279,28,20],[295,26,16],[308,28,3]];
  // The standing trunk is long and level, so its table runs along x: [x, back, belly].
  const trunk=[[378,262,395],[390,238,400],[410,222,402],[440,206,400],[480,194,400],[520,191,402],[560,193,404],[600,195,405],
    [680,197,407],[760,197,405],[800,193,400],[830,189,392],[860,184,376],[885,184,353],[908,192,330]];
  // Local detail differs a little between the two sides.
  function standing(d,up,belly,top){
    const shift=(t,l,q)=>t.map(([y,a,b])=>[y,a+l,b+q]);
    return {
      body:[378,908,trunk.map(([x,a,b])=>[x,a-up,b-belly]),'x'],
      hindNear:[0,588-d*.4,shift([[230,392,520],[290,381,560],[330,383,570],[360,387,556],[390,384,538],[410,379,515],[430,371,478],
        [450,364,462],[470,354,440],[490,353,411],[510,354,401],[530,355,400],[550,357,401],[570,361,424],[588,378,412]],d,d*1.1)],
      hindFar:[0,577-d*.3,shift([[300,430,570],[390,440,547],[410,440,546],[430,438,532],[450,434,518],[470,434,500],[490,437,490],
        [510,442,491],[530,452,498],[550,462,525],[560,468,533],[577,480,525]],-d*.3,-d*.2)],
      foreNear:[0,588-d*.4,shift([[190,745,868],[300,748,873],[380,765,866],[410,766,848],[430,770,840],[470,774,832],[510,779,828],
        [540,779,828],[555,782,838],[570,785,846],[588,797,838]],d*.5,d*.5)],
      foreFar:[0,574-d*.1,shift([[300,795,900],[380,815,880],[410,816,859],[450,820,854],[490,823,851],[530,826,851],[545,826,866],
        [560,830,880],[574,842,872]],d*.8,d)],
      tail:raisedTail.map(([x,y,w],i)=>[x-top*min(1,i/2),y-top*[0,.5,.45,.15][min(i,3)]*(i<4),w])
    };
  }
  const photos={
    sit:()=>({unit:26.4,floor:1245,paw:788,eyes:[787,286],lines:{...seatedLines,tail:seatedTail},atlas:[-60,-300,-60,30]}),
    stand:dir=>({unit:13.82,floor:584,origin:650,lines:dir>0?standing(0,0,0,0):standing(15,21,12,16),
      atlas:dir>0?[0,0,0,0]:[0,628,0,628]})
  };
  const row=(table,y)=>{
    let i=1;while(i<table.length-1&&table[i][0]<y)i++;
    const p=table[i-1],q=table[i],t=max(0,min(1,(y-p[0])/(q[0]-p[0])));
    return [mix(p[1],q[1],t),mix(p[2],q[2],t)];
  };
  const fits={};
  function fit(stance,dir){
    const portrait=photos[stance](dir),{lines,atlas}=portrait;
    const a=badeMotion(stance==='sit'?'rest':'stand',0,dir,4,{x:0,y:0,chest:0});
    a.breath=a.wave=a.roll=a.blink=a.ear=0;
    const model=pose(a,true),n=faceStart,K=portrait.unit;
    const px=new Float32Array(n),py=new Float32Array(n),persp=new Float32Array(n);
    for(let i=0;i<n;i++){
      const k=i*stride,w=260/(260-verts[k+2]);
      persp[i]=w;px[i]=dir*verts[k]*w;py[i]=(verts[k+1]-.115*verts[k+2])*w;
    }
    const near=parts.find(p=>p.name==='foreNear'),far=near.start+(near.end-near.start)*.9|0;
    let mid=0,m=0;for(let i=far;i<near.end;i++){mid+=px[i];m++}
    const X=x=>portrait.origin?portrait.origin+x*K:portrait.paw+(x-mid/m)*K,Y=y=>portrait.floor-y*K;
    const shift=new Float32Array(n*2),photo=new Float32Array(n*2),strideTail=19,loose=[];
    for(const part of parts){
      const {name,start}=part;
      // The neck bends freely over a standing trunk; seated, both form one outline.
      const level=name==='body'&&stance==='stand';
      const end=level?part.torsoEnd:part.end,usedEnd=level?part.torsoUsed:part.usedEnd;
      if(level)for(let i=end;i<part.end;i++){
        // Withers to nape above, breastbone to throat below: the fur of the real neck.
        const t=max(0,min(1,verts[i*stride+6])),up=verts[i*stride+7],h=.5-.5*(i<part.ruffStart?up:up*.45-.5);
        photo[i*2]=mix(mix(806,900,h),mix(876,934,h),t);
        photo[i*2+1]=mix(mix(214,330,h),mix(186,262,h),t)-(dir<0?14:0);
        loose.push(i);
      }
      if(name==='tail'){
        const count=(end-start)/strideTail;
        const centers=Array.from({length:count},(_,j)=>{
          let x=0,y=0;for(let i=0;i<18;i++){x+=px[start+j*strideTail+i]/18;y+=py[start+j*strideTail+i]/18}
          return [X(x),Y(y)];
        });
        for(let j=0;j<count;j++){
          const t=j/(count-1),[cx,cy,r]=spline(lines.tail,t),u=spline(lines.tail,min(1,t+.01)),v=spline(lines.tail,max(0,t-.01));
          const [tx,ty]=unit([u[0]-v[0],u[1]-v[1],0]);
          const A=centers[max(0,j-1)],B=centers[min(count-1,j+1)],[ax,ay]=unit([B[0]-A[0],B[1]-A[1],0]);
          let R=1e-3;const across=[];
          for(let i=0;i<strideTail;i++){
            const q=start+j*strideTail+i,d=(X(px[q])-centers[j][0])*-ay+(Y(py[q])-centers[j][1])*ax;
            across.push(d);R=max(R,abs(d));
          }
          for(let i=0;i<strideTail;i++){
            const q=start+j*strideTail+i,d=across[i]/R*r;
            photo[q*2]=cx-ty*d;photo[q*2+1]=cy+tx*d;
          }
        }
        continue;
      }
      let [from,to,table,axis]=lines[name],top=1e5,low=-1e5;
      const along=axis?i=>X(px[i]):i=>Y(py[i]),wide=axis?i=>Y(py[i]):i=>X(px[i]);
      for(let i=start;i<end;i++){top=min(top,along(i));low=max(low,along(i))}
      if(!from)from=top;
      // Outline of the fitted part, found along its triangle edges.
      const bins=56,L=new Float32Array(bins).fill(1e5),R=new Float32Array(bins).fill(-1e5);
      for(let k=part.used;k<usedEnd;k+=3)for(let e=0;e<3;e++){
        const p=indices[k+e],q=indices[k+(e+1)%3];
        const y0=(along(p)-top)/(low-top)*(bins-1),y1=(along(q)-top)/(low-top)*(bins-1);
        const steps=max(1,Math.ceil(abs(y1-y0)*2));
        for(let j=0;j<=steps;j++){
          const t=j/steps,b=Math.round(mix(y0,y1,t)),x=mix(wide(p),wide(q),t);
          L[b]=min(L[b],x);R[b]=max(R[b],x);
        }
      }
      for(let i=start;i<end;i++){
        const v=max(0,min(1,(along(i)-top)/(low-top))),f=v*(bins-1),b=min(bins-2,floor(f)),h=f-b;
        const l=mix(L[b],L[b+1],h),r=mix(R[b],R[b+1],h),y=mix(from,to,v);
        const [pl,pr]=row(table,y),t=max(0,min(1,(wide(i)-l)/max(1,r-l)));
        photo[i*2]=axis?y:mix(pl,pr,t);photo[i*2+1]=axis?mix(pl,pr,t):y;
      }
    }
    for(let i=0;i<n;i++){
      shift[i*2]=dir*(photo[i*2]-X(px[i]))/K/persp[i];
      shift[i*2+1]=(Y(py[i])-photo[i*2+1])/K/persp[i];
    }
    for(const i of loose)shift[i*2]=shift[i*2+1]=0;
    const tail=parts.find(p=>p.name==='tail').start;
    for(let i=0;i<n;i++){
      photo[i*2]+=atlas[i<tail?0:2];
      photo[i*2+1]+=atlas[i<tail?1:3];
    }
    if(!portrait.eyes)return {shift,photo,head:[0,0]};
    const w=260/(260-model.skull[2]),hx=dir*model.skull[0]*w,hy=(model.skull[1]-.115*model.skull[2])*w;
    return {shift,photo,head:[dir*(portrait.eyes[0]-X(hx))/K/w,(Y(hy)-portrait.eyes[1])/K/w]};
  }

  function pose(a,raw){
    const side=a.body<0?-1:1;
    if(!raw&&!fits[side])fits[side]={sit:fit('sit',side),stand:fit('stand',side)};
    const fitted=raw?null:fits[side];
    parts=[];
    const begin=name=>{parts.push({name,start:count,used})};
    const finish=()=>{const p=parts[parts.length-1];p.end=count;p.usedEnd=used};
    count=used=0;left=bottom=100;right=top=-100;contacts.length=0;
    const s=a.sit,lie=a.prone,ph=a.phase*tau,w=a.walk,br=a.breath;
    const yaw=a.body*rad,c=cos(yaw),sn=sin(yaw),ct=cos(rad*a.tilt),st=sin(rad*a.tilt);
    function rotate(x,y,z){
      const u=x*ct-y*st;
      return [z*c+u*sn,x*st+y*ct,u*c-z*sn];
    }
    const origin=add(rotate(0,-19,0),0,19+a.airborne,0);
    const world=p=>add(origin,...rotate(...p));
    // Sweep an elliptical cross section on a curved centerline. Transport the
    // local basis along the tail to prevent sudden flips at a vertical tangent.
    function sweep(rows,m,n,kind,groom,extra=0){
      let across=[0,0,1];
      grid(m,n,t=>{
        const v=spline(rows,t),axis=unit(diff(spline(rows,t+.001),spline(rows,t-.001)));
        const bend=unit(cross(across,axis));
        across=cross(axis,bend);
        const flow=rotate(...(groom||axis));
        return (up,side)=>{
          const k=v[3]*up,d=v[4]*side;
          const q=add(v,k*bend[0]+d*across[0],k*bend[1]+d*across[1],k*bend[2]+d*across[2]);
          q[1]=max(.065,q[1]);
          vertex(world(q),kind===4?q[0]:v[5]??t,kind===4?q[1]:up,side,extra,kind,flow);
        };
      },-1);
    }
    const hipY=19.94+.52*cos(2*ph-.7)*w-a.crouch*5.45;
    const shY=19.56+.47*cos(2*ph+2.4)*w+br*.12-a.crouch*6.12;
    const hip=mix(-13.05,-8.8,s),shoulder=mix(11,8.35,s);
    const sh=mix(mix(shY,20.4,s)-a.sniff*2.8-a.eat*2.65,8.12+br*.25,lie)-a.wash*1.25;
    const hy=mix(mix(hipY,7.05,s),6.83,lie),sway=w*.49*sin(ph);
    const torso=[];
    begin('body');
    function section(x,y,r,d,xx,yy,rr,dd,low){
      torso.push([mix(x,xx,s),mix(mix(y,yy,s),low+br*.21*bell((torso.length-7)/3),lie),
        sway*max(-1,min(1,-x/11)),mix(r,rr,s),mix(d,dd,s)*(1+.105*lie),x]);
    }
    section(-20.6,hipY-.55,.12,.1,-17.4,6.5,.1,.1,6.1);
    section(-19.9,hipY-.63,3.51,3.45,-16.55,7.2,3.7,3.6,6.75);
    section(-18,hipY-.45,6.17,5.75,-14.4,7.6,5.9,5.8,7.31);
    section(-14,hipY-.35,8.05,6.88,-11.4,8.6,7.67,7.28,7.58);
    section(-10,hipY-.81,7.94,6.75,-7.5,10.3,8.32,7.45,7.75);
    section(-5,19.12-a.crouch*4.85+a.arch,7.68,6.56,-3.85,12.55,8.2,7.21,7.44);
    section(0,18.71-a.crouch*5.16-a.eat*.82+a.arch*.8,7.93+br*.17,6.74+br*.14,-.64,15.6,7.51,6.7,7.31);
    section(5,sh-.98,7.93+br*.17,6.83+br*.15,2.4,18.56,7.41,6.45,7.43);
    section(10,sh-.6,8.1,6.42,5.6,20.5,7.3,6.49,7.69);
    section(13.8,sh-.05,7.28,5.86,8.62,21.5,6.64,5.96,8.33);
    section(16.7,sh+.29,5.34,4.44,11.6,22.4,5.17,4.33,8.8);
    section(18.35,sh+.74,2.63,2.45,13.6,22.8,2.74,2.35,9.1);
    section(18.82,sh+1,.1,.1,14.3,23,.1,.1,9.4);
    sweep(torso,42,50,2,[-.8,-1,0]);
    const torsoEnd=count,torsoUsed=used;

    const hx=mix(mix(19.75,9.78,s)-1.9*a.look+1.6*a.sniff+.38*w*sin(2*ph)
      +2.46*a.eat-1.65*a.crouch+.69*a.lean,17.69+2.51*a.chin,lie)+1.24*a.wash;
    const headY=mix(mix(27.85,30.85,s)+br*.21+w*.34*cos(2*ph-1.77)+a.look*1.6
      -a.sniff*7.6-6.33*a.crouch-13.86*a.eat+.48*a.chew+.86*a.lean,
      14.88+br*.24-6.03*a.chin,lie)-(4.55+a.dip*1.82)*a.wash;
    // Lengthen the cervical arc when alert, folding it back for contact with
    // the bowl, the grooming paw or the bed. Striding reaches forward more.
    const tucked=max(lie,a.wash,a.eat,a.sniff,a.crouch,a.rock,a.flex);
    const extension=1-smooth(0,.82,tucked);
    const neckReach=extension*mix(2.35+.65*w,.62,s);
    const alert=smooth(2,14,a.pitch);
    const neckLift=extension*(mix(2.35-.67*w,3.7,s)+.53*alert+.38*a.look+.13*br);
    const look=sin(rad*(a.face-a.body));
    const head=[hx+neckReach-.16*abs(look),headY+neckLift+.34*abs(look),-sway+2.17*look-a.lean*1.13];
    // Follow the skull at the atlas joint, behind the center of the eye line.
    const forward=cos(rad*(a.face-a.body));
    const atlas=add(head,-1.72*forward,.2,-1.72*look);
    const bow=max(a.eat,a.sniff);
    const base=[shoulder-2.14,sh-.4*bow,-sway];
    // Broad at the shoulders, narrow just below the ears. The nape bows
    // gently back into the shoulder blades as the head rises.
    const taper=t=>1-.13*extension*bell((t-.66)/.28);
    function neck(t,r,d,bias){
      const bend=extension*bell((t-.54)/.26);
      return [...add(lerp(base,atlas,t),bias-.83*bend,.48*bend*(1-s),0),r*taper(t),d*taper(t)];
    }
    sweep([neck(-.28+.22*bow,2.8-1.6*bow,2.36,0),neck(.1*bow,6.46-.5*bow,5.82,0),neck(.28,6.88+.35*bow,6.31,.13),
      neck(.54,6.49,6.19,.06),neck(.75,6.17,5.94,0),neck(.94,5.88,5.64,0),
      neck(1.17,3.69,3.61,.19),neck(1.27,.1,.1,.22)],36,24,3,[-.38,-1,0]);
    const ruffStart=count;

    // A separate soft ruff from the sternum to the underside of the jaw.
    // Its leading edge follows the chin as she turns or lifts her head.
    const ruffBase=[shoulder+.2,sh-2,-sway];
    const relaxed=(1-.88*max(a.eat,a.sniff,a.wash,lie*a.chin))*(1-.29*s);
    function ruff(t,offset,r,d){
      const q=lerp(ruffBase,head,t),k=offset*relaxed;
      return [q[0]+forward*k, q[1]-k*.38, q[2]+look*k, r*taper(t),d*taper(t)];
    }
    sweep([ruff(-.14,0,1,1),ruff(.1,.45,4.54,4.17),ruff(.31,1.17,5.58,5.32),
      ruff(.55,1.74,5.18,5.04),ruff(.71,1.81,4.46,4.57),ruff(.84,1.57,3.34,3.23),
      ruff(.95,.9,1.1,1.1)],36,22,3,[-.32,-1,0]);
    finish();
    Object.assign(parts[0],{torsoEnd,torsoUsed,ruffStart});
    for(const front of [0,1])for(const side of [-1,1]){
      const step=(a.phase+(side>0?.5:0)-(front?.195:0)+2)%1;
      const air=max(0,(step-.6)/.4),lift=sin(PI*air)**2;
      const offset=8.7-29*step+29*smooth(0,1,air);
      const t=(a.turnPhase*2+2-(side>0?0:.25)-(front?.125:0))%1;
      const up=2.94*sin(PI*min(1,t*1.85))**2*a.turn;
      const swivel=3.8*sin(t*tau-PI*.12)*a.turn;
      const near=side*sn<0?1:0;
      begin((front?'fore':'hind')+(near?'Near':'Far'));
      const reach=front*a.reach*(.84+.16*near),strike=front*a.bat*near,wash=front*near*a.wash;
      let height=lift*(front?3.64:3.08)*w+up+(front?13.1*reach+3.5*a.flex+3.65*strike:6.53*a.flex+a.hang);
      let fx=mix(front?12.6:-14.29,front?9.71:-3.4,s)+(front?side*1.29:4.1*side*sn-1.6)*(1-w)+offset*w+swivel;
      fx+=front?15.52*reach+14.7*strike:5.29*a.flex-6.6*a.hang;
      const z=side*(front?3.29:3.87);
      fx=mix(fx,front?23.27+side*1.21+a.stretch*(2.7+side):-7.45+side*.73,lie);
      fx=mix(fx,15.88+1.4*a.wipe,wash);height+=wash*(12.87+8.29*a.wipe);
      const footZ=mix(mix(z+.28*w*sin(ph)*lift+swivel*(front?-1:1)*.48,side*(front?2.57:5.45),lie),
        side*(5.01+1.83*a.wipe),wash);
      const pad=[fx,height+1.28,footZ];
      const root=[front?shoulder+1.46*w*sin(tau*step+.83):hip+.69*w*cos(tau*step),front?sh:hy,z+sway*(front?-1:1)];
      let wrist=[fx-.42-1.46*w*lift-2.18*(reach+strike),height+2.62+(front?1.2:1.1)*w*lift-.64*reach,footZ];
      let leg;
      if(front){
        const trail=fx-root[0];
        let elbow=add(root,-1.47+.28*trail+2.23*reach-1.97*a.crouch,-5.33+.19*height+.12*max(0,trail)+a.crouch*1.96,.19*side);
        const scapula=add(root,-1.28+.33*trail,5.3,-.48*side);
        elbow=lerp(lerp(elbow,[9.1,2.8,side*4.29],lie),[10.65,11.29+2.76*a.wipe,side*4.7],wash);
        wrist=lerp(lerp(wrist,[fx-2.24,1.72,footZ],lie),[fx-.94,height-.89,footZ],wash);
        const mid=add(lerp(elbow,wrist,.51),-.18,0,0);
        leg=[[...scapula,.15,.15],[...lerp(scapula,root,.46),3.69,1.9],[...root,4.23,2.91],
          [...lerp(root,elbow,.64),3.42,2.74],[...elbow,3.09,2.51],[...lerp(elbow,mid,.56),2.56,2.12],
          [...mid,2.17,1.93],[...add(lerp(mid,wrist,.58),-.09,0,0),1.73,1.69],[...wrist,1.61,1.68],[...pad,1.38,1.44],[...add(pad,0,-.76,0),.25,.25]];
      }else{
        let hock=lerp([root[0]-3.19+(fx-root[0])*.74-2.11*lift*w,7.88+height*.67-a.crouch*2.8,footZ],[-11.37,2.51,side*4.9],s);
        hock=lerp(hock,[-15.8,2.47,side*5.18],lie);
        const knee=add(lerp(root,hock,.5),3.65+.52*lift*w+1.1*a.crouch+lie*2.49,1.18+.9*s,.32*side);
        const high=add(root,-.25,5.63,0);
        leg=[[...high,.16,.2],[...lerp(high,root,.63),4.75,3.16],[...root,5.51,3.71],
          [...lerp(root,knee,.68),4.88,3.37],[...knee,4.12,2.97],[...lerp(knee,hock,.48),3.21,2.36],
          [...hock,2,1.9],[...lerp(hock,wrist,.62),1.58,1.52],[...wrist,1.63,1.53],[...pad,1.4,1.38],
          [...add(pad,0,-.75,0),.2,.2]];
      }
      sweep(leg,22,32,4,[-.34,-1,0],front+2*near);
      const angle=.96*wash-.62*w*lift*(1-smooth(.37,.87,air));
      const pawFlow=rotate(.7,-1,0);
      function paw(x,y,z,rx,ry,rz){
        grid(14,9,v=>{
          const h=max(.005,sin(v*PI)),Y=y+ry*cos(v*PI);
          return (b,l)=>{
            const X=x+rx*b*h;
            const q=add(pad,X*cos(angle)-Y*sin(angle),Y*cos(angle)+X*sin(angle),z+rz*l*h);
            q[1]=max(.075,q[1]);
            vertex(world(q),v,b,l,front+2*near,5,pawFlow);
          };
        },-1);
      }
      paw(.4,0,0,2.39,1.63,1.85);
      for(const k of [-1,0,1])paw(1.93-.22*abs(k),-.28,k*1.04,1.23,1.16,.78);
      finish();
      contacts.push([...world(pad),count-60]);
    }

    const tail=[];
    let p=lerp(lerp([-18.22,hipY+2,sway],[-14,6.36,0],s),[-17.64,6.81,0],lie);
    for(let k=0;k<=30;k++){
      const t=k/30,r=1.68+.25*sin(t*PI)-.34*t;
      tail.push([...p,r,r]);
      if(p[1]<3.5&&k%3===0)contacts.push([...world(p),-1-k]);
      const el=rad*(5+43*smooth(.10,.44,t)+12*smooth(.24,.8,t)+94*smooth(.69,1,t)+a.wave*(12+31*t)-a.rock*(24+15*t));
      const angle=.34*sin(4*t+1.07+a.wave*1.5)+.15+.56*smooth(75,0,abs(a.body))*smooth(.1,.68,t);
      const bend=3.06*smooth(.06,.62,t)+a.wave*.44*smooth(.66,1,t);
      const bend2=1.12*smooth(.12,.51,t)+1.16*smooth(.57,1,t)+a.wave*.39*smooth(.29,1,t);
      const dir=lerp([-cos(el)*cos(angle),sin(el)*cos(angle),sin(angle)],
        unit([-cos(bend),-.66*smooth(.39,.07,t),-sin(bend)]),s);
      dir[2]-=.29*sin(s*PI);
      const d=lerp(dir,unit([-cos(bend2),-.72*smooth(.44,.1,t),-sin(bend2)]),lie);
      d[1]+=a.lash*(.56*smooth(.67,.90,t)-.37*smooth(.94,1,t));
      p=add(p,...unit(d).map(x=>x*mix(1.04,1.12,s)));p[1]=max(1.75,p[1]);
    }
    const tip=tail[30],axis=unit(diff(tip,tail[29]));
    for(const [t,r] of [[.82,1.21],[1.35,.67],[1.56,.04]])tail.push([...add(tip,...axis.map(x=>x*t)),r,r]);
    begin('tail');
    sweep(tail,18,74,6);
    finish();
    faceStart=count;
    const eyes=world(head);
    if(fitted){
      // Settle into the photographed outlines while she stands or sits down.
      const {sit,stand}=fitted,tailStart=parts[parts.length-1].start;
      const up=(1-s)*(1-lie),ax=up*side*sn,az=up*side*c;
      // Halfway down, the tail swings freely instead of averaging two curls.
      const near=i=>i<tailStart?s:s*s*s,far=i=>i>=tailStart?(1-s)**2
        // With her head in the bowl the shoulders round off into the lowered neck.
        :i<parts[0].torsoEnd?1-bow*smooth(790,870,stand.photo[i*2]):1;
      const X=i=>sit.shift[i*2]*near(i)+stand.shift[i*2]*ax*far(i),Z=i=>stand.shift[i*2]*az*far(i);
      const Y=i=>sit.shift[i*2+1]*near(i)+stand.shift[i*2+1]*up*far(i);
      left=bottom=100;right=top=-100;
      for(let i=0;i<count;i++){
        const k=i*stride;
        verts[k]+=X(i);verts[k+1]+=Y(i);verts[k+2]+=Z(i);
        const w=260/(260-verts[k+2]),x=verts[k]*w,y=(verts[k+1]-.115*verts[k+2])*w;
        left=min(left,x);right=max(right,x);top=max(top,y);bottom=min(bottom,y);
        // Lying down, the folded thigh continues the markings of the flank behind it.
        const fold=lie&&verts[k+10]===4?lie*smooth(1.2,4.6,verts[k+7]):0;
        // The colours of the head run down the nape and thin out into the white neck.
        if(verts[k+10]===3)verts[k+9]=i<parts[0].ruffStart?smooth(.44,.74,verts[k+6]+.10*verts[k+7])*smooth(-.55,.45,verts[k+7]):0;
        verts[k+6]=mix(stand.photo[i*2],650+13.82*verts[k+6],fold);
        verts[k+7]=mix(stand.photo[i*2+1],(side>0?402:1012)-13.9*verts[k+7],fold);
        verts[k+14]=sit.photo[i*2];verts[k+15]=sit.photo[i*2+1];
      }
      for(const c of contacts){
        const i=c[3]<0?tailStart+Math.round((-1-c[3])/33*74)*19:c[3];
        c[0]+=X(i);c[2]+=Z(i);
        // A paw drawn higher in the photo stands further back on the floor.
        if(c[3]>=0)c[2]-=Y(i)/.115;
      }
      eyes[0]+=sit.head[0]*s;eyes[1]+=sit.head[1]*s;
    }
    if(!raw)face(a,eyes);
    return {vertices:verts.subarray(0,count*stride),indices:indices.subarray(0,used),contacts,whiskerStart,whiskerEnd,skull:eyes,faceStart,
      bounds:[left-2.5,bottom-2.5,right+2.5,top+2.5]};
  }
  return pose;
}
