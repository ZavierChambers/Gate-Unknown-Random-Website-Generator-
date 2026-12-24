/* GLSL. Everything seen on screen is computed here; there are no image files. */
window.Shaders = (() => {
  const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;
  const H = "#version 300 es\nprecision highp float;\n";
  const screen = H + `out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p*2.-1.;gl_Position=vec4(vUv,0,1);}`;
  const all = {
    // Far clouds, drawn small and stretched: they are soft, so nobody can tell.
    nebula: [screen, H + NOISE + `
in vec2 vUv;out vec4 o;uniform vec3 uR,uU,uF,uCam,uC1,uC2;uniform vec2 uTan;uniform float uTime;
void main(){
 vec3 d=normalize(uF+vUv.x*uTan.x*uR+vUv.y*uTan.y*uU);
 vec3 p=d*1.7+uCam*.00035;
 vec3 q=vec3(fbm(p+uTime*.004,4),fbm(p+5.2,4),fbm(p+9.7,4));
 float f=fbm(p*1.4+q*2.1,5),g=fbm(p*3.1+q*1.4+3.,5);
 float cloud=smoothstep(.40,.78,f),fine=smoothstep(.35,.75,g);
 float lane=smoothstep(.30,.62,fbm(p*2.2-q*1.6+7.,4));
 vec3 c=vec3(.006,.009,.026);
 c+=uC1*cloud*(.35+1.1*fine);
 c+=uC2*smoothstep(.42,.75,q.x)*(.25+.8*fine)*.8;
 c+=vec3(.05,.42,.55)*pow(cloud*fine,2.2)*.75;
 c+=vec3(1.,.72,.86)*pow(cloud*fine,5.)*1.1;
 c*=mix(.28,1.15,lane);
 o=vec4(c,1);}`],
    puff: [H + `layout(location=0)in vec4 aPos;layout(location=1)in vec4 aCol;out vec2 vP;out vec4 vC;
uniform mat4 uVP;uniform vec3 uCam,uR,uU;
void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 c=aPos.xyz-uCam;float d=length(c);
 vC=vec4(aCol.rgb*smoothstep(aPos.w*.5,aPos.w*1.7,d)*smoothstep(1700.,900.,d),aCol.a);
 gl_Position=uVP*vec4(c+(vP.x*uR+vP.y*uU)*aPos.w,1);}`, H + NOISE + `
in vec2 vP;in vec4 vC;out vec4 o;void main(){float r=length(vP);if(r>1.)discard;
 float n=fbm(vec3(vP*1.8,vC.a*40.),4);o=vec4(vC.rgb*pow(1.-r,1.6)*smoothstep(.25,.75,n)*1.5,0);}`],
    composite: [screen, H + `
in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform float uWarp,uTime,uAspect;
void main(){vec2 s=vUv*vec2(uAspect,1.);float r=length(s);
 vec3 c=texture(uTex,(vUv*(1.-uWarp*.35*r))*.5+.5).rgb;
 c+=uWarp*(vec3(.35,.65,1.)*exp(-r*5.)+vec3(.30,.12,.65)*exp(-r*1.8)*.45);
 c*=1.-.38*smoothstep(.55,1.9,r);c=c/(1.+c*.35);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
 o=vec4(c,1);}`],
    backdrop: [H + `layout(location=0)in vec4 aPos;layout(location=1)in vec4 aCol;out vec4 vC;
uniform mat4 uVP;uniform float uTime,uScale,uWarp;
void main(){gl_Position=uVP*vec4(aPos.xyz*900.,1);gl_PointSize=max(1.,aPos.w*uScale);
 vC=vec4(aCol.rgb*(.78+.22*sin(uTime*(.6+aCol.a*2.)+aCol.a*50.))*(1.-uWarp),1);}`, H + `
in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord*2.-1.);o=vec4(vC.rgb*exp(-r*r*3.2),0);}`],
    dust: [H + `layout(location=0)in vec4 aPos;out float vA;uniform mat4 uVP;uniform vec3 uCam;uniform float uPx,uTime;
void main(){vec3 c=mod(aPos.xyz-uCam+sin(uTime*.1+aPos.w*20.)*.6+35.,70.)-35.;float d=length(c);
 vA=smoothstep(35.,12.,d)*smoothstep(.6,4.,d)*(.10+.25*aPos.w);gl_Position=uVP*vec4(c,1);gl_PointSize=clamp(uPx*.05/d,1.,7.);}`, H + `
in float vA;out vec4 o;void main(){float r=length(gl_PointCoord*2.-1.);o=vec4(vec3(.55,.75,1.)*vA*smoothstep(1.,0.,r),0);}`],
    // Galaxies seen from outside. The disc is tilted in 3D and drawn per pixel.
    // State: 0 unscanned, 1 scanning, 2 answered, 3 silent, 4 visited
    stars: [H + `layout(location=0)in vec4 aPos;layout(location=1)in vec4 aCol;layout(location=2)in vec4 aShape;layout(location=3)in vec4 aMid;layout(location=4)in vec4 aEnd;layout(location=5)in vec4 aForm;flat out vec4 vForm;
out float vPx;flat out vec3 vC1,vC2,vC3,vN,vT,vB;flat out float vStyle;flat out vec4 vK;flat out float vSeed;
uniform mat4 uVP;uniform vec3 uCam,uR,uU,uF;uniform float uPx,uFar,uTime,uPulse,uDim;
void main(){vec3 c=aPos.xyz-uCam;float d=length(c),R=aPos.w,state=floor(aCol.a);vSeed=fract(aCol.a);
 float code=floor(aShape.w),mode=floor(code/32.);vForm=aForm;vK=vec4(code-mode*32.,mode,fract(aShape.w),state);
 vec3 n=aShape.xyz,t=normalize(cross(abs(n.y)>.8?vec3(1,0,0):vec3(0,1,0),n)),b=cross(n,t);
 mat3 V=transpose(mat3(uR,uU,-uF));vN=V*n;vT=V*t;vB=V*b;
 float wave=exp(-pow((d-uPulse)*.13,2.))*step(0.,uPulse);
 float px=uPx*2.3*R/max(d,.01)*(state==1.?1.08+.08*sin(uTime*9.):1.)*(mode==1.||mode==4.?1.+vK.z*1.8:mode==3.?1.+min(vK.z*4.,1.)*1.2:1.);
 if(state==1.||state==2.||state==4.)px=max(px,30.);
 vPx=clamp(px,2.5,1000.);gl_PointSize=vPx;gl_Position=uVP*vec4(c,1);
 vStyle=aMid.w;float fade=smoothstep(uFar,uFar*.72,d)*smoothstep(R*1.1,R*2.8,d)*min(1.,.45+px/40.)*mix(.42,1.,smoothstep(185.,45.,d))*(1.+wave*2.)*uDim;vC1=aCol.rgb*fade;vC2=aMid.rgb*fade;vC3=aEnd.rgb*fade;}`, H + NOISE + Galaxies.GLSL + `
in float vPx;flat in vec3 vC1,vC2,vC3,vN,vT,vB;flat in float vStyle;flat in vec4 vForm;flat in vec4 vK;flat in float vSeed;out vec4 o;uniform float uTime;
void main(){vec2 p=vec2(gl_PointCoord.x*2.-1.,1.-gl_PointCoord.y*2.);float edge=length(p);if(edge>1.)discard;
 float type=vK.x,mode=vK.y,die=vK.z,state=vK.w,lod=smoothstep(8.,60.,vPx);
 if(mode==3.)p*=1.+min(die*4.,1.)*1.2;
 if(mode==6.&&die>0.)p/=vec2(1.-.97*smoothstep(.55,.82,die),1.-.97*smoothstep(.08,.45,die));
 float nz=vN.z<0.?min(vN.z,-.17):max(vN.z,.17);
 vec3 P=vec3(p,-(vN.x*p.x+vN.y*p.y)/nz)*1.15;vec2 q=vec2(dot(P,vT),dot(P,vB));
 float shrink=1.;
 if(die>0.&&mode==0.){float w=die*9.*(1.-min(length(q),1.));q=mat2(cos(w),-sin(w),sin(w),cos(w))*q/(1.-die*.97);shrink=1.-die*.97;}
 if(mode==4.&&die>0.){float w=die*die*16./(.35+length(q));q=mat2(cos(w),-sin(w),sin(w),cos(w))*q/(1.+die*die*.9);}
 float r=length(q),a=atan(q.y,q.x),dens=0.,bulge=exp(-dot(p,p)/(shrink*shrink)*46.);
 float clump=lod>.05?mix(.55,fbm(vec3(q*6.,vSeed*40.),3)*1.15,lod):.55;
 if(type==3.){vec2 e=vec2(dot(p,normalize(vT.xy+1e-4)),dot(p,normalize(vec2(-vT.y,vT.x)+1e-4))*1.5)/shrink;r=length(e);}
 float tex=floor(mod(vForm.w,8.)),extra=floor(vForm.w/8.),core=fract(vForm.x),sharp=smoothstep(5.,26.,vPx),fine=smoothstep(34.,100.,vPx);
 dens=mix(exp(-r*3.)*.7,shapeOf(type,q.x,q.y,r,a,floor(vForm.x),vForm.y,vForm.z)*(tex<.5?.35+1.2*clump:.95),sharp);
 if(tex>1.5)dens*=mix(1.,patternOf(tex,q.x,q.y,r,a,uTime),fine);
 bulge*=core*1.25;if(extra==4.)bulge=core*1.2*(exp(-dot(q-vec2(.17,0.),q-vec2(.17,0.))*120.)+exp(-dot(q+vec2(.17,0.),q+vec2(.17,0.))*120.));
 dens*=smoothstep(1.05,.7,r);
 vec2 u=type>2.5&&type<3.5?p/shrink:q;float way=floor(vStyle),turn=fract(vStyle)*6.283,ur=length(u),ua=atan(u.y,u.x)+turn,mixAt=0.;
 if(way==1.)mixAt=ur*1.35-.08;else if(way==2.)mixAt=.5+.8*(u.x*cos(turn)+u.y*sin(turn));else if(way==3.)mixAt=.5+.5*cos(ua);
 else if(way==4.)mixAt=.5+.5*cos(ua-2.3*log(ur+.06));else if(way==5.)mixAt=.5+.6*sin(u.x*7.+turn)*cos(u.y*7.-turn*2.);
 mixAt=clamp(mixAt,0.,1.);vec3 vC=mixAt<.5?mix(vC1,vC2,mixAt*2.):mix(vC2,vC3,mixAt*2.-1.);
 if(way==6.)vC=(.5+.5*cos(6.283*(ur*.8+vec3(0.,.33,.67))+ua))*length(vC1);
 vec3 warm=mix(vec3(1.,.86,.66),vC/max(max(vC.r,max(vC.g,vC.b)),.001),.6)*length(vC)*.75;
 vec3 c=vC*dens*1.15+mix(vC,vec3(1.)*length(vC)*.5,.5)*dens*dens*.5+warm*(bulge*1.15+exp(-r*9.)*.4*core);
 if(extra>.5&&sharp>0.){vec2 ax=normalize(vN.xy+vec2(1e-3,2e-3));float al=dot(p,ax),pe=dot(p,vec2(-ax.y,ax.x));vec3 g=vec3(0);
  if(extra==1.)g=(vC3+.3*length(vC3))*exp(-abs(pe)*(38.-14.*abs(al)))*exp(-abs(al)*2.2)*1.1;
  else if(extra==2.)g=vC3*near(length(q)-.93,24.)*pow(wave(atan(q.y,q.x)*26.),3.)*1.3; // dotted: a plain ring means it answered
  else if(extra==3.){for(float i=0.;i<3.;i++){float m=i*2.2+fract(vStyle)*6.283;vec2 h=q-vec2(cos(m),sin(m))*.84;g+=mix(vC3,vC1,i*.5)*(exp(-dot(h,h)*150.)*1.1+exp(-dot(h,h)*900.));}}
  else if(extra==5.)c*=1.-.88*exp(-al*al*420.)*smoothstep(.85,.3,abs(pe));
  else if(extra==6.)g=(vC1+.5*length(vC1))*(exp(-abs(p.x)*70.)*exp(-abs(p.y)*4.5)+exp(-abs(p.y)*70.)*exp(-abs(p.x)*4.5))*(.75+.35*sin(uTime*1.7+vSeed*40.));
  else if(extra==7.)g=vC2*smoothstep(.15,.7,edge)*smoothstep(.98,.6,edge)*.22;
  c+=g*sharp;}
 float grit=smoothstep(30.,80.,vPx)*smoothstep(420.,200.,vPx);if(grit>0.)c+=vC*pow(noise(vec3(q*46.,vSeed*9.)),12.)*dens*5.*grit;
 c=(1.-exp(-c*1.25))*.92;
 if(die>0.){
  if(mode==0.){float h=die*.16;c*=1.+die*1.6;c*=smoothstep(h*.7,h,edge);c+=vec3(1.,.8,.55)*exp(-abs(edge-h)*70.)*sin(min(die*4.,3.14))*1.3*length(vC);c*=1.-smoothstep(.9,1.,die);}
  else if(mode==1.)c=c*pow(1.-die,1.6)+vec3(1.,.85,.65)*length(vC)*(exp(-edge*edge*20.)*exp(-die*9.)*3.+exp(-abs(edge-die*.9)*18.)*(1.-die)*.7);
  else if(mode==3.){vec2 ax=normalize(vN.xy+vec2(1e-3,2e-3));float al=dot(p,ax),pe=dot(p,vec2(-ax.y,ax.x)),on=sin(min(die*3.5,1.57))*(1.-smoothstep(.72,1.,die));
   c*=1.-smoothstep(.25,.85,die);c+=vec3(.55,.8,1.)*length(vC)*on*(exp(-abs(pe)*(34.-9.*abs(al)))*smoothstep(die*7.,die*7.-.4,abs(al))*1.2+exp(-dot(p,p)*60.)*1.5);}
  else if(mode==4.)c*=(1.+die)*pow(1.-die,1.3);
  else if(mode==5.){float n=noise(vec3(q*11.,vSeed*50.));c*=step(die*1.08,n+.04);c+=vec3(1.,.93,.8)*length(vC)*exp(-abs(n-die*1.02)*46.)*smoothstep(1.,.5,r)*.9;}
  else if(mode==6.)c*=(1.+2.*smoothstep(.1,.5,die))*(1.-smoothstep(.88,.95,die));
  else c*=smoothstep(die*1.1-.12,die*1.1+.05,fbm(vec3(q*5.,vSeed*70.),3)*1.1)*(1.-die*.55);}
 c*=smoothstep(1.,.86,edge);
 vec3 ring=state==1.?vec3(.4,.95,1.):state==2.?vec3(.2,1.,.68):vec3(1.,.76,.28);
 if(state==1.||state==2.||state==4.)c+=ring*smoothstep(3.2/vPx,0.,abs(edge-.93))*.85*length(vC);
 o=vec4(c,0);}`],
    // The same galaxy from close by and inside: thousands of separate stars.
    swarm: [H + `layout(location=0)in vec4 aPos;layout(location=1)in vec4 aCol;out vec4 vC;
uniform mat4 uVP;uniform vec3 uC,uT,uB,uN;uniform float uRad,uPx,uShow,uDie,uMode,uTime;
void main(){vec3 q=aPos.xyz;float s=abs(aPos.w),rnd=aCol.a,glow=1.;
 if(uDie>0.){
  if(uMode<.5){float r=length(q.xy),k=smoothstep(r*.5,r*.5+.42,uDie),w=k*k*11.;q.xy=mat2(cos(w),sin(w),-sin(w),cos(w))*q.xy*(1.-k);q.z*=1.-k;glow=(1.+k*1.1)*(1.-smoothstep(.86,1.,k));}
  else if(uMode<1.5){vec3 v=normalize(q+(fract(vec3(rnd*17.3,rnd*31.7,rnd*47.1))-.5)*.7);q+=v*(1.-exp(-uDie*3.2))*(.5+3.*fract(rnd*91.));glow=(1.+5.*exp(-uDie*14.))*pow(1.-uDie,1.4);}
  else if(uMode>2.5&&uMode<3.5){float f=fract(rnd*53.),k=smoothstep(f*.45,f*.45+.3,uDie);if(fract(rnd*7.)<.6){q.xy*=1.-k*.97;q.z=mix(q.z,(fract(rnd*3.)<.5?-1.:1.)*max(0.,uDie-f*.45)*(2.+4.*f),k);q.xy*=1.+abs(q.z)*.6;glow=(1.+2.5*k)*(1.-smoothstep(.75,1.,uDie));}else glow=1.-smoothstep(.2,.8,uDie);}
  else if(uMode>3.5&&uMode<4.5){float r=length(q.xy),w=uDie*uDie*15./(.3+r);q.xy=mat2(cos(w),sin(w),-sin(w),cos(w))*q.xy*(1.+uDie*uDie*uDie*4.*(.4+fract(rnd*9.)));glow=(1.+uDie)*(1.-smoothstep(.6,1.,uDie));}
  else if(uMode>4.5&&uMode<5.5){float at=fract(rnd*37.)*.93;glow=(uDie<at?1.:0.)+7.*exp(-abs(uDie-at)*55.);s*=1.+2.*exp(-abs(uDie-at)*40.);}
  else if(uMode>5.5){q.yz*=1.-.995*smoothstep(.06,.42,uDie);q.x*=1.-.995*smoothstep(.55,.82,uDie);glow=(1.+.8*smoothstep(.1,.45,uDie))*(1.-smoothstep(.9,.95,uDie));}
  else{vec3 v=fract(vec3(floor(rnd*24.)*.377,floor(rnd*24.)*.719,floor(rnd*24.)*.531))-.5;q+=v*uDie*uDie*2.4+(fract(vec3(rnd*17.3,rnd*31.7,rnd*47.1))-.5)*uDie*.7;q.z-=uDie*uDie*1.6*fract(rnd*61.);glow=smoothstep(0.,.18,1.02-uDie-fract(rnd*13.)*.55)*(.7+.3*sin(uTime*14.+rnd*90.));}}
 vec3 c=uC+(q.x*uT+q.y*uB+q.z*uN)*uRad;float d=length(c),px=uPx*s*uRad/max(d,1e-6);
 float cloud=step(.02,s);gl_PointSize=clamp(px,1.2,mix(9.,420.,cloud));gl_Position=uVP*vec4(c,1);
 vC=vec4(aCol.rgb*glow*uShow*mix(min(1.,.35+px*.5),smoothstep(s*uRad*.3,s*uRad*1.5,d),cloud),cloud);}`, H + `
in vec4 vC;out vec4 o;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;o=vec4(vC.rgb*(vC.a>.5?pow(1.-r,2.)*.5:exp(-r*r*3.5)),0);}`],
    // Flashes and shock waves (kind 1) and the black hole (kind 0)
    blast: [H + `out vec2 vP;uniform mat4 uVP;uniform vec3 uPos,uR,uU;uniform float uRad;
void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=uVP*vec4(uPos+(vP.x*uR+vP.y*uU)*uRad,1);}`, H + NOISE + `
in vec2 vP;out vec4 o;uniform float uT,uKind,uTime;uniform vec3 uTint;
void main(){float r=length(vP);if(r>1.)discard;vec3 c=vec3(0);float a=0.,edge=1.-r;
 if(uKind<.5){float grow=smoothstep(0.,.35,uT)*(1.-smoothstep(.88,.99,uT)),h=.15*grow;
  a=(1.-smoothstep(h*.93,h,r))*step(.001,h);float ang=atan(vP.y,vP.x);
  float disk=exp(-abs(vP.y+vP.x*.12)*(60.-30.*uT))*smoothstep(h*.9,h*1.3,abs(vP.x)+.02)*exp(-r*4.5);
  c=vec3(1.,.72,.38)*(exp(-abs(r-h*1.08)*85.)*1.6+exp(-max(r-h,0.)*11.)*.45*(.7+.5*noise(vec3(cos(ang)*3.,sin(ang)*3.,uTime*3.)))+disk*1.5)*grow;
  c*=1.-a;float f=max(0.,1.-abs(uT-.95)/.05);c+=vec3(.75,.88,1.)*f*f*exp(-r*7.)*3.*edge;}
 else if(uKind>1.5)c=uTint*(exp(-r*r*16.)*1.7+exp(-r*4.)*.55)*edge*uT;
 else{float w=1.-exp(-uT*3.);float rough=noise(vec3(normalize(vP+1e-4)*4.,uT*2.));
  c=uTint*exp(-abs(r-w*.92)*(26.+30.*rough))*(1.-uT)*1.3+vec3(1.,.9,.75)*exp(-r*r*(8.+uT*60.))*exp(-uT*11.)*2.2+uTint*exp(-r*3.)*pow(1.-uT,3.)*.4;c*=smoothstep(0.,.12,edge);}
 o=vec4(c,a);}`],
    // Pieces of a planet
    debris: [H + `layout(location=0)in vec4 aPos;out vec4 vK;uniform mat4 uVP;uniform vec3 uPos;uniform float uRad,uPx,uT;
void main(){float sp=.25+aPos.w*2.6;vec3 c=uPos+aPos.xyz*uRad*(.55+sp*(1.-exp(-uT*2.4))*2.6);float big=pow(fract(aPos.w*37.),6.);
 gl_PointSize=clamp(uPx*uRad*(.012+.13*big)/max(length(c),1e-6),1.3,90.);gl_Position=uVP*vec4(c,1);vK=vec4(exp(-uT*(1.2+aPos.w*2.)),aPos.w,big,smoothstep(1.,.55,uT));}`, H + NOISE + `
in vec4 vK;out vec4 o;uniform vec3 uHot;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p)+(noise(vec3(p*2.2,vK.y*80.))-.5)*.75;if(r>.8)discard;
 vec3 rock=vec3(.24,.2,.19)*(.5+.6*clamp(-p.x-p.y+.4,0.,1.));vec3 hot=uHot*vK.x*2.2;
 float solid=step(.03,vK.z);vec3 c=rock*solid+hot*mix(1.,smoothstep(.25,.8,r)+.25,solid);o=vec4(c,solid)*vK.w;}`],
    // The sun of the planet you visit.
    sun: [H + `layout(location=0)in vec4 aPos;layout(location=1)in vec4 aCol;out vec2 vP;out vec4 vC;uniform mat4 uVP;uniform vec3 uR,uU;
void main(){vP=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*5.;vC=aCol;gl_Position=uVP*vec4(aPos.xyz+(vP.x*uR+vP.y*uU)*aPos.w,1);}`, H + NOISE + `
in vec2 vP;in vec4 vC;out vec4 o;uniform float uTime;
void main(){float r=length(vP);if(r>5.)discard;vec3 c=vec3(0);float a=0.;
 if(r<1.){vec3 n=vec3(vP,sqrt(1.-r*r));float f=fbm(n*7.+vec3(uTime*.12,vC.a*30.,uTime*.05),4);
  vec3 hot=vC.rgb*vC.rgb;c=mix(hot*.95,mix(vC.rgb,vec3(1.,.97,.93),.7),smoothstep(.22,.66,f))*(.55+.5*n.z)+hot*pow(1.-n.z,2.)*.5;a=1.-smoothstep(.95,1.,r);c*=a;}
 float ang=noise(vec3(normalize(vP+1e-4)*3.,uTime*.15+vC.a*9.));
 c+=vC.rgb*(exp(-max(r-1.,0.)*(2.+ang*1.6))*.85+exp(-r*.95)*.35)*(1.-a*.7)*smoothstep(5.,3.,r);
 o=vec4(c,a);}`],
    // The world at a destination. Mist hides it until a scan says what is there.
    streaks: [H + `layout(location=0)in vec4 aPos;out vec4 vC;uniform mat4 uProj;uniform float uWarp,uRun;
void main(){float z=-mod(aPos.z*160.-uRun*(.7+aPos.w*.6),160.);float l=uWarp*(14.+aPos.w*34.);
 vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 dir=normalize(aPos.xy);vec3 p=vec3(aPos.xy*22.+dir*1.4,z-e.y*l);
 p.xy+=vec2(-dir.y,dir.x)*(e.x-.5)*(.035+.07*aPos.w);
 vec3 c=mix(vec3(.45,.75,1.),vec3(.75,.5,1.),step(.6,aPos.w));c=mix(c,vec3(1.),step(.88,aPos.w));
 vC=vec4(c*uWarp*(1.-e.y)*smoothstep(-160.,-90.,z)*1.1,0);gl_Position=uProj*vec4(p,1);}`, H + `in vec4 vC;out vec4 o;void main(){o=vC;}`]
  };
  return all;
})();
