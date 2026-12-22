'use strict';
// Continuous joint controls. The game owns the clip clock, direction, and floor position.
function badeMotion(name, u, dir, seconds, gaze) {
  const {sin, cos, PI, max, min} = Math;
  const tau=2*PI, cycle=tau*u;
  const unit=x=>max(0,min(1,x));
  const ease=(from,to,t)=>{const v=unit((t-from)/(to-from));return v*v*(3-2*v)};
  const pulse=(a,b,c,d)=>ease(a,b,u)*ease(d,c,u);
  const blink=(at,speed=1)=>pulse(at-.085*speed/seconds,at,at+.042*speed/seconds,at+.146*speed/seconds);
  const a={
    body:90*dir, face:76*dir, pitch:0, roll:0, ear:0, blink:0, tongue:0, sit:0,
    look:0, breath:0, wave:0, walk:0, phase:0, turn:0, turnPhase:0, sniff:0,
    prone:0, chin:0, wash:0, wipe:0, dip:0, lash:0, stretch:0, crouch:0,
    airborne:0, flex:0, reach:0, lean:0, bat:0, eat:0, chew:0, arch:0, hang:0, tilt:0, rock:0
  };
  const sit=()=>{a.sit=1;a.body=dir*51;a.pitch=2.5;a.face=0};
  if(name==='start'||name==='walk'||name==='stop'){
    a.walk=ease(0,1,name==='start'?u:name==='stop'?1-u:1);
    a.phase=(name==='start'?(u-1)*16/28:name==='stop'?u*16/28:u)+.06;
    a.wave=.17*sin(tau*a.phase)*a.walk;
    a.face+=dir*a.walk*(8+3*sin(tau*a.phase-.62));
    a.pitch=a.walk*(-6+2*sin(2*tau*a.phase));
  }else if(name==='turn'){
    a.turn=Math.pow(max(0,sin(PI*u)),.6); a.turnPhase=u;
    a.body=dir*(90-180*ease(.096,.996,u));
    a.face=dir*(76-76*ease(0,.34,u)-76*ease(.5,.91,u));
    a.pitch=7*a.turn;a.look=a.turn*.52;
    a.roll=dir*7*sin(cycle)*a.turn;a.wave=-.65*sin(cycle)*a.turn;
    a.blink=blink(.62);
  }else if(name==='sit'){
    a.sit=ease(.08,.99,u);
    a.body=dir*(90-39*ease(0,.76,u));
    a.face=dir*(76-76*ease(0,.57,u));
    a.pitch=2.5*a.sit-5*sin(PI*u);a.roll=dir*3.8*sin(cycle);
    a.turn=.53*pulse(0,.16,.52,.81);a.turnPhase=u*.84;
    a.wave=-.73*sin(PI*u);a.blink=blink(.56,1.23);
  }else if(name==='rest'||name==='lick'){
    sit();a.breath=sin(cycle);a.wave=sin(cycle)*.68;
    if(name==='rest'){
      a.roll=-dir*9*pulse(.1,.32,.59,.83);
      a.face=dir*(12*pulse(.15,.43,.51,.69)-15*pulse(.66,.82,.84,1));
      a.pitch+=6*pulse(.1,.46,.5,.74);
      a.ear=.76*pulse(.16,.20,.23,.32)+.57*pulse(.74,.78,.81,.88);
      a.blink=blink(.63,1.6);
      // Listen and follow the player's hand. The shoulders follow the neck a little later.
      a.face+=gaze.x*31;a.pitch+=gaze.y*15;
      a.body+=gaze.chest*8;a.roll-=4*gaze.chest;
    }else{
      a.roll=dir*4*sin(cycle);a.pitch-=6*sin(PI*u);
      a.blink=pulse(.18,.29,.58,.76);a.tongue=pulse(.26,.40,.64,.78);
    }
  }else if(name==='look'){
    const f=pulse(0,.26,.82,1);
    a.face=dir*(76*(1-f)-9*pulse(.43,.53,.64,.80))+25*gaze.x*f;
    a.look=f*.57;a.roll=dir*11*pulse(.24,.42,.58,.78);
    a.pitch=(8+9*gaze.y)*f;a.ear=.85*pulse(.48,.52,.57,.63);
    a.wave=-.73*sin(cycle);a.blink=blink(.67,1.46);a.breath=sin(cycle);
  }else if(name==='sniff'){
    a.sniff=pulse(0,.39,.76,1)*(.92+.05*sin(4*cycle));
    a.pitch=-42*a.sniff;a.face+=dir*8*a.sniff;
    a.wave=.38*sin(cycle);a.ear=.58*pulse(.55,.61,.64,.71);
  }else if(name==='pet'||name==='rub'){
    const r=pulse(.01,.27,.75,1);
    if(name==='pet')sit();
    else{a.face=dir*(76-60*pulse(0,.19,.82,1));a.arch=.79*r}
    a.lean=r;a.face+=dir*r*(10*sin(cycle*1.34)+3);
    a.roll=dir*r*(11+6*sin(cycle*1.24));a.pitch+=r*(13+6*sin(cycle*1.32));
    a.blink=pulse(.13,.25,.68,.85);
    a.ear=.58*pulse(.14,.19,.24,.36)+.5*pulse(.69,.73,.78,.86);
    a.wave=.69*sin(cycle);a.breath=sin(cycle);
  }else if(name==='eat'){
    const low=pulse(.04,.24,.77,.91),chew=sin(tau*(u-.24)*8.6);
    const bites=pulse(.22,.27,.71,.8),taste=pulse(.87,.94,.968,1);
    a.eat=low-.142*bites*(chew*.5+.5);a.chew=bites*(.5+.5*sin(tau*u*17.2));
    a.pitch=-44*low+4.7*bites*chew+4.2*taste;
    a.face=dir*(76+12*low-35*taste);a.blink=.65*pulse(.14,.23,.72,.81)+.78*taste;
    a.ear=.53*pulse(.33,.36,.39,.45);a.tongue=taste;
    a.breath=sin(cycle*2);a.wave=-.83*low+.16*sin(cycle);a.rock=low*.65;
  }else if(name==='jump'){
    const t=unit((u-.32)/.348),leap=4*t*(1-t);
    a.airborne=leap*31;a.rock=pulse(.07,.31,.54,.88)*.94;
    a.tilt=leap*(42-63*t);
    a.crouch=pulse(.07,.235,.245,.335)+.93*pulse(.636,.716,.736,.94);
    a.reach=pulse(.29,.44,.51,.675);a.hang=pulse(.28,.36,.405,.51);
    a.flex=pulse(.401,.54,.61,.732);a.arch=a.flex*1.3;
    a.pitch=23*pulse(0,.135,.39,.52)-17*pulse(.5,.65,.73,.94);
    a.face=dir*(76+9*leap);a.wave=-.43*sin(cycle);a.blink=blink(.73,.74);
  }else if(name==='down'){
    a.prone=ease(.04,.9,u);a.crouch=.96*pulse(0,.35,.42,.88);
    a.body=dir*(90-19*ease(.02,.97,u));a.face=dir*(76-56*ease(.32,1,u));
    a.pitch=-18*pulse(0,.3,.46,.88);a.roll=dir*3*sin(cycle);
    a.wave=-.63*sin(PI*u);a.blink=blink(.63,1.64);a.stretch=pulse(.17,.44,.54,.99);
  }else if(name==='nap'||name==='nuzzle'){
    a.body=dir*71;a.face=dir*20;a.prone=1;a.breath=sin(cycle*1.35)*sin(PI*u);
    a.ear=pulse(.67,.71,.75,.83);a.wave=.74*sin(cycle);
    a.lash=.72*pulse(.11,.16,.19,.29)+.49*pulse(.64,.69,.71,.78);
    if(name==='nap'){
      a.chin=pulse(.04,.34,.77,1);a.face+=dir*13*a.chin;
      a.roll=dir*8*a.chin;a.pitch=-6*a.chin;a.stretch=.37*a.chin;
      a.blink=pulse(.12,.29,.83,.98);
    }else{
      a.lean=pulse(0,.24,.68,1);a.blink=pulse(.11,.23,.68,.91);
      a.pitch=16*a.lean;a.face-=dir*17*a.lean;a.roll=dir*16*a.lean;
    }
  }else if(name==='wash'||name==='tail'){
    sit();a.breath=sin(cycle);
    if(name==='wash'){
      a.wash=pulse(.018,.224,.807,.992);a.wipe=pulse(.587,.728,.742,.84);
      for(const f of [.203,.341,.479]){
        a.dip+=pulse(f,f+.046,f+.071,f+.13);
        a.tongue+=pulse(f-.017,f+.03,f+.073,f+.114);
      }
      a.face=dir*(4*a.wash-9*a.wipe);a.pitch-=a.wash*(29+7*a.dip-15*a.wipe);
      a.roll=dir*a.wash*(7-19*a.wipe);
      a.blink=.72*pulse(.127,.22,.59,.65)+pulse(.6,.66,.792,.921);
      a.wave=-.66*sin(cycle);a.ear=.9*pulse(.687,.713,.784,.87);
    }else{
      a.wave=1.42*sin(cycle)*sin(PI*u);
      a.lash=pulse(.04,.16,.22,.43)+.86*pulse(.54,.64,.68,.88);
      a.face=-dir*22*pulse(0,.29,.48,.87);a.pitch+=4*a.wave;
      a.ear=.84*pulse(.25,.31,.34,.41);a.blink=blink(.75,1.54);
    }
  }else if(name==='bat'){
    const prep=pulse(0,.31,.65,1);
    a.bat=pulse(.25,.46,.515,.725);a.crouch=.46*prep;a.sniff=.58*prep;
    a.pitch=-35*prep;a.ear=.67*pulse(.10,.17,.23,.32);
    a.wave=-.55*sin(cycle);a.rock=.43*prep;
  }else if(name==='dig'){
    const check=pulse(0,.082,.236,.347)+pulse(.627,.72,.89,1),top=pulse(.255,.36,.575,.681);
    const rake=pulse(.06,.113,.133,.165)+pulse(.15,.20,.214,.247)+pulse(.67,.724,.754,.796)+pulse(.786,.842,.866,.915);
    a.face=76-63*pulse(.31,.431,.506,.638)+6*check;a.crouch=.56*check+.91*top;
    a.sniff=.74*check;a.sit=.47*top;a.bat=.695*rake;
    a.pitch=-34*check+4*top;a.roll=-6*top;a.arch=1.2*top;
    a.breath=sin(u*2*tau);a.blink=blink(.49,1.6)+blink(.85);
    a.ear=.91*pulse(.475,.505,.513,.56);a.wave=-.8*sin(tau*u)*sin(PI*u)-.19*sin(tau*u*3);
    a.rock=.46*check+.86*top;
  }else{
    a.wave=.67*sin(cycle);a.face+=dir*8*sin(cycle);a.breath=sin(cycle);
    a.pitch=6*(1-cos(cycle));a.ear=.66*pulse(.43,.50,.51,.62);a.blink=blink(.65);
  }
  return a;
}
