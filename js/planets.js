/* Planets. Each address rolls its own recipe: one of 23 surfaces, 15 body shapes,
   things growing out of it, rings, moons, and three colours from the whole wheel,
   with sizes, scales and tilts drawn freely. The body is a solid shape found by
   stepping along each pixel's ray, so anything here can be cut, cracked or burned. */
window.Planets = (() => {
  const SURFACES = 23, SHAPES = 15, GROWTHS = 6;
  /* ---- the recipe ---- */
  function make(seed) {
    const r = Cosmos.random((seed * 2 ** 32) | 0), pick = (n) => Math.floor(r() * n), unit = Flight.unit;
    const way = () => { const z = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), z, q * Math.sin(a)]; };
    const growth = r() < .45 ? 0 : 1 + pick(GROWTHS - 1), bits = new Float32Array(16);
    for (let i = 0, n = 1 + pick(4); growth && i < n; i++) bits.set([...way(), .2 + r() * .32], i * 4);
    const ring = r() < .45 ? 0 : 1 + pick(8), inner = 1.5 + r() * .5;
    const moons = Array.from({ length: Math.max(0, pick(6) - 2) }, () => {
      const n = way(), u = unit([n[1] - n[2], n[2] - n[0], n[0] - n[1]]);
      const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      return { u, v, orbit: 2 + r() * .8, size: .06 + r() ** 2 * .22, speed: (r() < .5 ? -1 : 1) * (.1 + r() * .35), from: r() * 6.283 };
    });
    return {
      kind: pick(SURFACES), form: r() < .3 ? 0 : 1 + pick(SHAPES - 1), growth, bits,
      twist: [r(), r(), r()], grain: .6 + r() ** 1.5 * 1.5, paint: [0, 1, 2].map(() => Cosmos.anyColour(r)),
      ring, ringAxis: way().map((v, i) => v * .75 + [.1, .8, .35][i]), ringAxis2: way(), ringSize: [inner, inner + .2 + r() * .9],
      moons, axis: unit([r() - .5, 1.3, r() - .4])
    };
  }
  const row = new Float32Array(16);
  function moonsAt(moons, time) {
    row.fill(0);
    moons.forEach((m, i) => { const a = m.from + time * m.speed; row.set(m.u.map((c, j) => (c * Math.cos(a) + m.v[j] * Math.sin(a)) * m.orbit), i * 4); row[i * 4 + 3] = m.size; });
    return row;
  }

  /* ---- the drawing: built for one recipe at a time ---- */
  const VERTEX = `#version 300 es
precision highp float;out vec3 vDir;uniform mat4 uVP;uniform vec3 uPos,uR,uU;uniform float uRad;
void main(){vec2 p=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*uRad*4.2;vDir=uPos+p.x*uR+p.y*uU;gl_Position=uVP*vec4(vDir,1);}`;
  // Noise read from a small block of random numbers: far quicker to build than working it out.
  const NOISE = `precision highp sampler3D;uniform sampler3D uNoise;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNoise,(i+f+.5)/64.,0.).x;}
float fbm(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;
  const noiseBlock = () => { const r = Cosmos.random(7), b = new Uint8Array(64 ** 3 * 4); for (let i = 0; i < b.length; i++) b[i] = r() * 256; return b; };
  const FRAGMENT = `
in vec3 vDir;out vec4 o;uniform vec3 uPos,uLight,uTint,uAxis,uHit,uCut,uP1,uP2,uP3,uTwist,uRingAxis,uRingAxis2;uniform vec2 uRingSize;uniform mat4 uBits,uMoons;
uniform float uRad,uTime,uSeed,uReveal,uAlive,uScan,uRing,uShow,uBoom,uFate,uGrain;
vec3 L,cutDir,eyeDir;
vec3 spin(vec3 n){vec3 x=normalize(cross(uAxis,vec3(.3,.2,1.))),z=cross(x,uAxis);vec3 l=vec3(dot(n,x),dot(n,uAxis),dot(n,z));
 float a=uTime*.035;return vec3(cos(a)*l.x-sin(a)*l.z,l.y,sin(a)*l.x+cos(a)*l.z);}
vec3 hue(float t){return .5+.5*cos(6.283*(t+vec3(0.,.33,.67)));}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float corners(vec3 p){vec3 a=abs(p);return max(dot(a,vec3(.526,.851,0.)),max(dot(a,vec3(0.,.526,.851)),dot(a,vec3(.851,0.,.526))));}
// Distance to the body (x) and to a glowing inside, if it has one (y).
vec2 body(vec3 p){vec3 f=uTwist;
#if FORM==0
 return vec2(length(p)-1.,9.);
#elif FORM==1
 vec3 r=mix(vec3(.55),vec3(1.2),f);float a=length(p/r),b=length(p/(r*r));return vec2(a*(a-1.)/max(b,.001)*.9,9.);
#elif FORM==2
 float k=.05+.25*f.y;return vec2(box(p,vec3(.52,.52+.2*(f.x-.5),.52+.25*(f.z-.5)))-k,9.);
#elif FORM==3
 p.yz*=turn(.7+f.z*.7);return vec2(length(vec2(length(p.xz)-.85,p.y))-.2-.2*f.x,9.);
#elif FORM==4
 float a=length(p-vec3(.42,.1,0.))-.7,b=length(p+vec3(.62,.3*f.x,0.))-.34-.25*f.y,k=.05+.3*f.z,h=max(k-abs(a-b),0.)/k;return vec2(min(a,b)-h*h*k*.25,9.);
#elif FORM==5
 float l=length(p),m=corners(p/max(l,.001)),w=smoothstep(.86,1.,m);return vec2((l-.72-(.35+.5*f.x)*w*w)*.5,9.);
#elif FORM==6
 vec3 a=abs(p);a.y*=.55+.6*f.x;return vec2((a.x+a.y+a.z-1.12)*.56,9.);
#elif FORM==7
 vec3 c=normalize(vec3(f.x-.5,f.y-.5,.7))*(1.05+.15*f.z);return vec2(max(length(p)-1.,.72-length(p-c)),length(p)-.5);
#elif FORM==8
 vec3 h=normalize(vec3(f.x-.5,.7,f.y+.2));return vec2(max(length(p)-1.,dot(p,h)-.05),max(length(p)-.62,dot(p,h)-.09));
#elif FORM==9
 vec3 w=sin(p*vec3(3.,3.4,2.8)+f*6.28);return vec2((length(p*vec3(1.,1.15,.9))-.9-.2*(w.x*w.y+w.z*w.x))*.6,9.);
#elif FORM==10
 p.xz*=turn(p.y*(1.+1.6*f.x));return vec2((box(p,vec3(.5,.85,.5))-.06)*.55,9.);
#elif FORM==11
 vec3 a=abs(p);float hole=min(length(a-vec3(.526,.851,0.)),min(length(a-vec3(0.,.526,.851)),length(a-vec3(.851,0.,.526))))-.25-.17*f.x;return vec2(max(abs(length(p)-.95)-.05,-hole),length(p)-.35-.2*f.y);
#elif FORM==12
 float h=.26+.22*f.x,y=mod(p.y+h*.5,h)-h*.5;return vec2(max(length(p)-1.,abs(y)-h*.33)*.8,max(length(p.xz)-.2-.25*f.y,abs(p.y)-.92));
#elif FORM==13
 return vec2((max(abs(p.x+p.y)-p.z,abs(p.x-p.y)+p.z)-.8)*.577-.1*f.x,9.);
#else
 return vec2((length(p)-.88-.075*(sin(p.x*5.+uTime*1.1)+sin(p.y*(4.+3.*f.x)+uTime*1.4)+sin(p.z*5.-uTime)))*.6,9.);
#endif
}
// Things that grow out of it.
float grown(vec3 p){float d=9.;
#if GROWTH>0
 for(int i=0;i<4;i++){vec4 g=uBits[i];if(g.w<=0.)continue;float w=g.w,h=dot(p,g.xyz),r=length(p-g.xyz*h);
#if GROWTH==1
  d=min(d,length(p-g.xyz*.92)-w);
#elif GROWTH==2
  float top=1.2+w;d=min(d,max(dot(vec2(r,h-top),normalize(vec2(top-.5,w*.6))),.3-h));
#elif GROWTH==3
  d=min(d,min(length(p-g.xyz*clamp(h,.5,1.35))-.03,length(p-g.xyz*1.4)-w*.45));
#elif GROWTH==4
  vec3 u=normalize(cross(g.xyz,vec3(.31,.9,.22))),q=p-g.xyz*.85;d=min(d,length(vec2(length(vec2(dot(q,g.xyz),dot(q,u)))-.25-w*.6,dot(q,cross(g.xyz,u))))-.05);
#else
  d=min(d,max(r-w*.3,max(h-1.12-w*.8,.2-h)));
#endif
 }
#endif
 return d;}
float map(vec3 p){vec2 b=body(p);float d=min(min(b.x,b.y),grown(p));if(dot(uCut,uCut)>.5)d=max(d,-dot(p,cutDir));return d;}
// Closest and second closest of scattered points, and a number for the closest.
vec3 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int n=0;n<27;n++){vec3 g=vec3(n%3,(n/3)%3,n/9)-1.;vec4 k=texelFetch(uNoise,ivec3(i+g)&63,0);
 vec3 r=g+k.xyz-f;float l=dot(r,r);if(l<a){b=a;a=l;id=k.w;}else if(l<b)b=l;}return vec3(sqrt(a),sqrt(b),id);}
vec3 ramp(float t){t=clamp(t,0.,1.);return t<.5?mix(uP1,uP2,t*2.):mix(uP2,uP3,t*2.-1.);}
// Twenty kinds of world. s is the spot on the ball, q the same spot in this planet's own noise.
vec3 design(vec3 s,vec3 q,vec3 n,vec3 d,float sun,out vec3 glow,out float land){glow=vec3(0);land=1.;
 float e=fbm(q*1.9+fbm(q*1.3,3)*.9,6),fine=fbm(q*9.,4),dark=1.-smoothstep(-.15,.25,sun);vec3 c;
#if KIND==0
 {land=smoothstep(.49,.51,e);vec3 sea=mix(uP2*.06,uP2*.42,smoothstep(.3,.5,e));vec3 soil=mix(uP1*.45,uP3*.6,smoothstep(.5,.66,e));soil=mix(soil,vec3(.95),smoothstep(.68,.76,e+abs(s.y)*.12));
  c=mix(sea,soil,land)+(1.-land)*pow(max(dot(reflect(d,n),L),0.),40.)*vec3(1.,.85,.65)*.9;c=mix(c,vec3(.93),smoothstep(.5,.74,fbm(q*2.6+vec3(uTime*.012,0,0)+4.,5))*.7);}
#elif KIND==1
 {float w=fbm(vec3(q.x*2.,q.y*3.,q.z*2.)+uTime*.01,5);c=ramp(.5+.5*sin(s.y*17.+w*7.))*(.45+.5*w);vec3 spot=normalize(vec3(.8,-.35,.5));float r=length((s-spot)*vec3(1.,2.,1.));
  c=mix(c,mix(uP3,vec3(1.),.4)*(.6+.35*sin(r*38.-uTime*.4)),smoothstep(.34,.27,r));}
#elif KIND==2
 {float k=smoothstep(.0,.10,abs(fbm(q*4.,5)-.47));c=mix(uP2*.55,mix(vec3(.85,.93,1.),uP1,.25)*(.65+.4*fine),k);}
#elif KIND==3
 {float k=1.-smoothstep(.0,.075,abs(fbm(q*3.4+uTime*.006,5)-.47));c=vec3(.07,.055,.06)*(.5+fine);glow=mix(uP1,vec3(1.,.45,.08),.55)*k*(1.1+.5*fine);}
#elif KIND==4
 {float w=sin(q.y*46.+fbm(q*3.,4)*24.);c=mix(uP1,vec3(.85,.62,.36),.5)*(.42+.14*w+.4*e);}
#elif KIND==5
 {c=mix(uP1,vec3(.55),.6)*(.35+.6*fine);for(float i=1.;i<2.5;i++){float r=cells(q*2.6*i).x*1.6;c*=mix(.42,1.,smoothstep(.3,.5,r));c+=.16*exp(-abs(r-.52)*22.);}}
#elif KIND==6
 {vec3 v=cells(q*3.2);float edge=smoothstep(0.,.07,v.y-v.x);c=ramp(v.z)*(.35+.75*fract(v.z*7.3));c=mix(vec3(1.)*.8,c,edge);glow=ramp(v.z)*pow(max(dot(n,-d),0.),9.)*.12+(1.-edge)*uP2*.25;}
#elif KIND==7
 {float w=fbm(q*2.4+vec3(fbm(q*3.+uTime*.01,4)*2.),5);c=mix(uP2*.10,uP2*.62,w);land=smoothstep(.64,.66,fbm(q*4.5,5));c=mix(c,mix(uP1,vec3(.9,.8,.55),.4)*.7,land)+(1.-land)*(pow(max(dot(reflect(d,n),L),0.),30.)*vec3(1.,.9,.75)+vec3(.5)*pow(w,5.));}
#elif KIND==8
 {vec3 w=vec3(fbm(q*1.6,4),fbm(q*1.6+5.,4),fbm(q*1.6+9.,4));c=ramp(smoothstep(.25,.72,fbm(q*1.5+w*4.+uTime*.01,5)))*(.45+.45*fine);}
#elif KIND==9
 {float a=atan(s.z,s.x),w=smoothstep(-.12,.12,sin(a*4.+s.y*9.));c=mix(uP1,mix(uP2,vec3(1.),.5),w)*(.55+.2*fine);}
#elif KIND==10
 {vec3 v=cells(q*6.);float dot1=smoothstep(.36,.08,v.x);c=mix(uP2*.16,uP2*.36,fine)+uP1*dot1*.25;glow=ramp(v.z)*dot1*(.25+1.1*dark)*(.7+.3*sin(uTime*1.3+v.z*30.));}
#elif KIND==11
 {float a=atan(s.z,s.x);vec2 g=vec2(a*3.82,s.y*9.),i=floor(g),f=abs(fract(g)-.5);float id=h3(vec3(i,uSeed*50.)),line=smoothstep(.44,.48,max(f.x,f.y));c=mix(vec3(.42),uP1,.35)*(.35+.55*id);c*=1.-line*.7;
  c+=pow(max(dot(reflect(d,n),L),0.),14.)*.5*(1.-line);glow=uP2*line*step(.55,h3(vec3(i,3.)))*(.25+.5*dark);}
#elif KIND==12
 {float t=fbm(q*2.,5)*2.2+dot(n,-d)*1.1;c=hue(t+uSeed)*.62+.08;c+=pow(max(dot(reflect(d,n),L),0.),24.)*.7;}
#elif KIND==13
 {float w=fbm(q*2.2+fbm(q*2.+uTime*.03,4)*2.,5);c=mix(uP1*.08,mix(uP1,vec3(.7),.5)*.5,w);float tick=floor(uTime*3.),on=step(.55,h3(vec3(tick,uSeed*9.,1.)))*(1.-fract(uTime*3.));vec3 at=normalize(vec3(h3(vec3(tick,2.,5.)),h3(vec3(tick,7.,1.)),h3(vec3(tick,4.,8.)))-.5);
  glow=mix(uP2,vec3(.85,.92,1.),.6)*on*exp(-length(s-at)*4.5)*pow(w*1.7,3.)*2.;}
#elif KIND==14
 {float side=s.x+.35*(fbm(q*3.,4)-.47);float k=1.-smoothstep(0.,.08,abs(fbm(q*4.,5)-.47));vec3 ice=mix(vec3(.85,.94,1.),uP2,.3)*(.6+.4*fine);c=mix(vec3(.08,.05,.05),ice,smoothstep(-.06,.06,side));glow=(vec3(1.,.38,.07)*k*1.2)*smoothstep(.02,-.08,side)+uP1*exp(-abs(side)*24.)*.35;}
#elif KIND==15
 {c=hue(s.y*.48+.5+.05*fbm(q*4.,4))*(.62+.25*fine);}
#elif KIND==16
 {vec3 v=cells(q*2.4);c=ramp(.5+.5*sin(v.x*26.-uTime*.35))*(.45+.4*v.z);}
#elif KIND==17
 {float cap=smoothstep(.62,.68,abs(s.y)+.14*(e-.47));c=ramp(smoothstep(.36,.62,e))*(.32+.5*fine);c*=mix(.5,1.,smoothstep(0.,.05,abs(fbm(q*2.3+3.,5)-.47)));c=mix(c,vec3(.95),cap);}
#elif KIND==18
 {vec3 v=cells(q*4.);float web=smoothstep(.14,.0,v.y-v.x);c=vec3(.05)+uP3*.10*fine;glow=ramp(.5+.5*sin(uTime*.8+q.y*4.))*web*.85;}
#elif KIND==19
 {c=ramp(s.y*.5+.5+.18*(e-.47))*(.62+.25*fine);c=mix(c,vec3(1.),smoothstep(.52,.75,fbm(vec3(q.x*2.,q.y*7.,q.z*2.)+uTime*.012,5))*.55);}
#elif KIND==20 // an eye that watches you
 {float r=acos(clamp(dot(normalize(s),eyeDir),-1.,1.)),k=.62+.05*sin(uTime*.7);vec3 iris=mix(uP1,uP2,smoothstep(.15,k,r))*(.55+.6*fbm(normalize(s-eyeDir*dot(s,eyeDir)+1e-4)*7.+r*2.,4));c=mix(vec3(.9,.86,.84)-vec3(0.,.45,.45)*(1.-smoothstep(0.,.06,abs(fbm(q*2.6,5)-.47)))*smoothstep(.5,1.6,r),iris,smoothstep(k+.02,k-.03,r));c*=smoothstep(.0,.05,abs(r-k)+.02);c*=smoothstep(.2,.25,r+.05*sin(uTime*.9));c+=smoothstep(.12,.05,length(normalize(s)-normalize(eyeDir+vec3(.22,.26,0.))))*.9;}
#elif KIND==21 // alive: veins that beat
 {float v=1.-smoothstep(0.,.07,abs(fbm(q*2.4+fbm(q*2.,3),5)-.47)),beat=pow(.5+.5*sin(uTime*2.6-length(s-vec3(.5))*3.),4.);c=mix(uP1*.45,uP2*.5,fine)*(.7+.5*e);glow=uP3*v*(.12+.8*beat);}
#else // patchwork: every patch its own pattern
 {vec3 v=cells(q*2.2);float k=fract(v.z*7.13),w=k<.25?step(.5,fract(q.x*9.+q.y*9.)):k<.5?step(.32,v.x):k<.75?step(0.,sin(q.x*26.)*sin(q.y*26.)*sin(q.z*26.)):fine*1.4;c=mix(ramp(v.z),ramp(fract(v.z+.45)),w)*.75;c*=smoothstep(.01,.06,v.y-v.x);}
#endif
 return c;}
vec4 rings(vec3 ro,vec3 rd,vec3 axis,float far,float which){float dn=dot(rd,axis);if(abs(dn)<1e-4)return vec4(0);float t=-dot(ro,axis)/dn;vec3 w=ro+rd*t;float rr=length(w),x=(rr-uRingSize.x)/(uRingSize.y-uRingSize.x);
 if(t<0.||t>far||x<0.||x>1.)return vec4(0);
 vec3 e=normalize(cross(axis,vec3(.3,.2,1.)));float a=atan(dot(w,cross(axis,e)),dot(w,e)),soft=smoothstep(0.,.08,x)*smoothstep(1.,.9,x),g=0.,lit=1.;vec3 c=mix(uP3,uP1,x);
 if(uRing<1.5)g=fbm(vec3(rr*14.,uSeed*9.,0.),3)*.8;                                                                    // dusty
 else if(uRing<2.5)g=smoothstep(.55,.8,abs(sin(x*15.7+which)))*.8;                                                      // thin hoops
 else if(uRing<3.5){g=smoothstep(.06,.12,abs(x-.5))*.75;c=x<.5?uP2:uP3;}                                                // two colours, with a gap
 else if(uRing<4.5){vec2 k=vec2(a*rr*9.+uTime*.25,rr*11.);float id=h3(vec3(floor(k),2.));vec2 v=fract(k)-.5;g=step(length(v),.12+.33*id)*step(.35,id);c=mix(uP1,vec3(.7),.4)*(.4+.6*id);} // rocks
 else if(uRing<5.5){g=.7;c=hue(x+uSeed);}                                                                               // rainbow
 else if(uRing<6.5){g=step(.0,sin(a*(3.+floor(uTwist.x*6.))+uTime*.2+floor(x*3.)*2.))*smoothstep(.0,.1,abs(fract(x*3.)-.5)*-1.+.45)*.85;} // broken arcs
 else if(uRing<7.5){g=.55+.3*sin(rr*50.);}                                                                              // crossed pair
 else{g=pow(.5+.5*sin(a*3.+x*12.-uTime*1.2),3.);c=uP2*1.5;lit=2.;}                                                      // living light
 float along=dot(w,L);if(lit<1.5&&along<0.&&length(w-L*along)<1.)lit=.08;g*=soft;return vec4(c*g*lit*.95,lit>1.5?g*.3:g);}
void main(){vec3 wd=normalize(vDir);float pix=length(fwidth(wd));L=spin(uLight);cutDir=spin(uCut);vec3 ro=spin(-uPos/uRad),rd=spin(wd);eyeDir=normalize(ro);
 bool cut=dot(uCut,uCut)>.5;vec3 col=vec3(0);float a=0.,tHit=1e9;vec3 air=mix(uTint,mix(vec3(.25,.6,1.),uP2,.6),uReveal*uAlive);
 float mid=-dot(ro,rd),gap=dot(ro,ro)-mid*mid,R=1.95,close=9.,tc=max(mid,0.);
 {bool in1=gap<R*R;float s=in1?sqrt(R*R-gap):0.,t=max(mid-s,.001),end=in1?mid+s:-1.;
  for(int i=0;i<80;i++){float m=map(ro+rd*t),e=pix*t;if(m/e<close/(pix*tc)||i==0){close=m;tc=t;}if(m<e*.35){close=0.;tc=t;break;}t+=m;if(t>end)break;}
 }
 float edge=1.-smoothstep(0.,1.6,close/max(pix*tc,1e-6));
 if(edge>0.){tHit=tc;vec3 p=ro+rd*tc,n=vec3(0);float e=max(.0015,pix*tc),nook=1.;for(int i=0;i<5;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);if(i==4){n=normalize(n);k=n*.16/e;}float m=map(p+k*e);if(i<4)n+=k*m;else nook=clamp(m*10.,.25,1.);}
  float sun=dot(n,L),day=smoothstep(-.12,.65,sun),rim=pow(1.-max(dot(n,-rd),0.),3.);
  vec3 s=p,q=p*uGrain+uSeed*17.,glow=vec3(0);float land=1.;vec2 b=body(p);float g=grown(p);vec3 look;
  if(g<b.x&&g<b.y){look=ramp(.5+.5*sin(length(p)*26.+fbm(q*3.,3)*5.))*(.4+.5*fbm(q*8.,3));look=mix(look,uP3*.6,.4);glow=uP3*rim*.35;}
  else if(b.y<b.x){float hot=fbm(p*4.+uTime*.12,4);look=vec3(.1);glow=mix(vec3(1.,.42,.08),uP2,.55)*(.25+1.7*hot*hot*2.);}
  else look=design(s,q,n,rd,sun,glow,land);
  vec3 surf=look;float lights=0.,crack=fbm(q*3.2+7.,5);
  float open=smoothstep(0.,.25,uReveal*1.3-fbm(q*2.4,3)*1.05+.02);if(uReveal>.995)open=1.;if(uReveal<.005)open=0.;
  if(uAlive>.5){float town=smoothstep(.46,.72,fbm(q*5.+2.,3)*1.25);lights=land*(town*pow(fbm(q*34.,3)*1.35,5.)*3.2+town*town*.10);} // somebody lives here
  else{vec3 dead=vec3(.12,.10,.11)*(.6+smoothstep(0.,.05,abs(crack-.47)));surf=mix(look,mix(dead,vec3(dot(look,vec3(.3,.5,.2))),.35),open*.8);glow*=1.-open*.7;}
  col=surf*(day*1.45+.05)*nook+glow+mix(vec3(1.,.72,.34),uP3,.65)*lights*open*(1.-smoothstep(-.1,.18,sun))*1.5;
  col+=air*rim*(day*1.25+.05)*mix(.35,1.,max(uAlive,1.-open));
  if(uBoom>0.){
   if(uFate>2.5&&uFate<3.5){float cold=smoothstep(0.,.25,uBoom*1.5-crack*.8),vein=1.-smoothstep(0.,.5,abs(noise(q*13.)-.5)*9.);
    col=mix(col,vec3(.50,.76,1.)*(.20+day*.95)+vec3(.8,.95,1.)*vein*(.12+.5*uBoom)*(.25+day),cold);}
   if(uFate<2.5||uFate>5.5){float heat=(1.-smoothstep(0.,.9,abs(crack-.47)*(26.-20.*uBoom)))*smoothstep(0.,.25,uBoom);
    if(uFate>5.5){float away=acos(clamp(dot(normalize(p),spin(uHit)),-1.,1.))/3.1416;heat*=smoothstep(away-.06,away+.06,uBoom*1.3);heat+=exp(-away*9.)*1.2+exp(-abs(away-uBoom*1.3)*26.)*.6;}
    col=mix(col,vec3(.05,.03,.03),uBoom*.4)+vec3(1.,.36,.07)*heat*(1.+5.*uBoom)+vec3(1.,.6,.25)*pow(uBoom,9.)*2.;}}
  if(uScan>0.){float y=dot(p,spin(vec3(0,1,0))),sw=sin(uTime*2.2);col+=uScan*vec3(.3,.95,1.)*(exp(-abs(y-sw)*34.)+.22*smoothstep(.95,1.,abs(sin(s.y*24.)))+.16*smoothstep(.97,1.,abs(sin(atan(s.z,s.x)*12.))));}
  if(cut&&dot(p,cutDir)<e*2.+.004){float churn=fbm(p*5.+uTime*.15,4),rr=length(p);col=mix(mix(vec3(1.,.93,.62),vec3(1.,.38,.06),smoothstep(.22,.62,rr+churn*.2-.1)),vec3(.16,.07,.05),smoothstep(.78,.95,rr))*(.9+.6*churn);}
  col=(1.-exp(-col*1.25))*edge;a=edge;
  if(uFate>3.5&&uFate<4.5&&uBoom>0.){float burnt=uBoom*2.1-(.5-sun*.5)*1.2-fbm(q*4.,4)*.75,keep=1.-smoothstep(0.,.03,burnt);col=col*keep+a*vec3(1.,.42,.08)*exp(-abs(burnt)*16.)*1.5;a*=keep;}
 }
 if(!cut)col+=(1.-edge)*(uFate>3.5&&uFate<4.5?1.-uBoom:1.)*air*exp(-max(close,0.)*11.)*smoothstep(-.35,.75,dot(normalize(ro+rd*tc),L))*.6*mix(.3,1.,max(uAlive,1.-uReveal));
 if(uRing>.5){ // moons and rings leave together when it starts to die
  for(int i=0;i<3;i++){vec4 m=uMoons[i];if(m.w<=0.)continue;vec3 k=ro-m.xyz;float b=dot(k,rd),h=b*b-dot(k,k)+m.w*m.w;if(h<0.)continue;float t=-b-sqrt(h);if(t<0.||t>tHit)continue;
   vec3 n=normalize(k+rd*t);float f=float(i);vec3 c=ramp(fract(f*.37+uTwist.y)+.2*sin(n.y*9.+f*3.))*(.45+.7*noise(n*5.+f*9.));float cover=smoothstep(0.,pix*t*m.w*3.,h);col=mix(col,(1.-exp(-c*(max(dot(n,L),0.)*1.6+.04)*1.3)),cover);a=mix(a,1.,cover);tHit=t;}
  if(uRing<8.5){vec4 r=rings(ro,rd,spin(uRingAxis),tHit,0.);col=col*(1.-r.a)+r.rgb;a=a*(1.-r.a)+r.a;
   if(uRing>6.5&&uRing<7.5){r=rings(ro,rd,spin(uRingAxis2),tHit,2.);col=col*(1.-r.a)+r.rgb;a=a*(1.-r.a)+r.a;}}}
 o=vec4(col,a)*uShow;}`;
  const key = (p) => p.kind + "/" + p.form + "/" + p.growth;
  const source = (p) => [VERTEX, `#version 300 es\nprecision highp float;\n#define KIND ${p.kind}\n#define FORM ${p.form}\n#define GROWTH ${p.growth}\n` + NOISE + FRAGMENT];
  return { make, moonsAt, noiseBlock, key, source, SURFACES, SHAPES, GROWTHS };
})();
