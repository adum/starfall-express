// The view through the carriage roof alternates between dust lanes,
// auroral curtains and the trailing arms of a spiral galaxy.
export const deepSky=`
 vec3 cosmos(vec3 d){
   vec2 st=d.xy+vec2(.34,-.146)*d.z;
   float turn=.617+sector*1.041+.19*cosmicSeed;
   vec2 uv=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*st;
   vec2 drift=vec2(.051+.18*leg+.065*sector,.276+.078*cosmicSeed);
   vec4 neb=texture2D(grain,uv*.246+drift);
   vec4 wisps=texture2D(grain,uv*.567+neb.ra*.113+drift);
   float w=texture2D(grain,uv*1.75+wisps.ra*.041).x;
   float q=uv.y+.186+(neb.x-.5)*.43+(wisps.a-.5)*.19;
   float light=exp(-abs(q)*4.38)*(.13+1.15*neb.a);
   float g=smoothstep(.258,.944,.486*neb.x+.674*wisps.r+.061*w)*1.324;
   vec3 tint=mix(veilA,veilB,smoothstep(.21,.82,neb.r+(w-.5)*.22));
   vec3 wave=voidInk+.068*veilA*neb.a;
   wave+=light*(.04+.704*g)*tint;
   wave+=mix(cold,vec3(1.),.48)*smoothstep(.668,1.15,g)*light*.405;
   wave*=.87+w*.285;
   if(sector==5.||sector==7.){
     // An inclined spiral viewed nearly edge-on with a glowing star cluster.
     vec2 m=st+vec2(.965-.264*(sector-5.),.089);
     if(sector==7.){wave*=.793;m.x-=.175;}
     m.y=(m.y+m.x*.353)*2.473;
     float r=length(m),a=atan(m.y,m.x)+r*8.3-.024*passTime;
     float lane=.5+.5*cos(a*2.+2.17*(wisps.r-.5));
     float wind=exp(-r*2.61)*pow(lane,1.87)*(.523+1.218*w);
     wave+=mix(veilB,cold,sat(lane))*wind;
     wave+=hot*(1.163*exp(-r*16.8)+.197*exp(-r*7.1));
   }
   if(sector==2.||sector==6.){
     float path=.148+.133*sin(d.x*7.+1.26+.29*passTime)+.261*d.z+.105*(neb.g-.5);
     float rays=texture2D(grain,vec2(d.x*1.3+neb.r*.096,d.y*.061+.003*passTime)).x;
     float curtain=exp(-9.4*abs(d.y-path))*smoothstep(path-.023,path+.011,d.y);
     curtain+=.45*exp(-15.*abs(d.y-path-.158))*smoothstep(path+.131,path+.159,d.y);
     wave+=mix(vec3(.106,.447,.934),veilB,smoothstep(.19,.952,rays))*(.26+1.126*rays*rays)*curtain;
   }
   return wave;
 }

 // Warm and cool members of the binary above the fleet.
 vec3 starSun(vec3 bg,vec3 d,vec3 center,float radius,float temp){
   float forward=dot(center,d);
   if(forward<.24)return bg;
   vec3 rt=normalize(cross(center,vec3(0.,1.,0.))),up=cross(rt,center);
   vec2 uv=vec2(dot(rt,d),dot(up,d))/(forward*radius);
   float r=length(uv);
   if(r>4.9)return bg;
   float aa=max(.002,fwidth(r));
   vec3 rim=mix(vec3(1.,.235,.061),vec3(.182,.723,1.),temp);
   vec3 tempC=mix(vec3(1.,.891,.486),vec3(.933,1.,1.),temp);
   vec2 ray=uv/max(r,.0001);
   vec4 flames=texture2D(grain,ray*.24+vec2(.031*passTime,r*.086));
   vec4 knots=texture2D(grain,ray*.73+.072*flames.xy+vec2(.046*passTime,r*.086));
   float heat=.643*flames.x+.357*knots.a;
   float halo=exp(-max(0.,r-1.)*2.91)*(.7+.55*heat);
   float matter=r-.947-heat*.136-.039*knots.y;
   float corona=exp(-abs(matter)*17.)*(.32+.58*heat);
   vec3 sky=bg+rim*(.624*halo+.91*corona)+tempC*exp(-19.*abs(r-1.));
   float shafts=pow(sat(heat*1.09),3.)*.438;
   sky+=rim*shafts*exp(-abs(r-1.)*1.39);
   if(r<1.+aa){
     float z=sqrt(max(.0,1.-r*r));
     vec2 pos=.362*uv+vec2(z*.076,passTime*.0095);
     vec4 a=texture2D(grain,pos);
     vec4 b=texture2D(grain,pos*2.9+.095*a.ar);
     float patches=.53*a.r+.36*b.a+.11*b.g;
     vec3 sphere=mix(rim,tempC,sat(1.1*patches+.36*z));
     sphere+=vec3(.74,.311,.096)*smoothstep(.596,.774,patches)*.699;
     sphere+=tempC*(.16*z+.398*smoothstep(.956,1.,r));
     sky=mix(sky,sphere,1.-smoothstep(1.-aa,1.+aa,r));
   }
   return sky;
 }
 // A thin hot disk with gravitationally bent images above and below it.
 vec3 vortex(vec3 bg,vec3 d){
   float front=dot(d,flyDir);
   if(front<.13)return bg;
   vec3 right=normalize(cross(flyDir,vec3(0.,1.,0.)));
   vec3 up=cross(right,flyDir);
   vec2 p=vec2(dot(d,right),dot(d,up))/(front*flyData.x);
   float c=cos(flyData.y),s=sin(flyData.y);
   p=mat2(c,-s,s,c)*p;
   float r=length(p),ang=atan(p.y,p.x);
   float inner=1.-smoothstep(.974,1.011,r);
   float haze=exp(-2.46*abs(r-1.));
   float lens=exp(-33.*abs(r-1.028));
   vec3 skyCol=bg+vec3(.84,.137,.026)*haze*.798;
   skyCol+=vec3(1.14,.73,.394)*lens;
   float bend=1.-smoothstep(.18,1.79,abs(p.x));
   float q=length(vec2(p.x,p.y*(p.y>0.?1.:1.17)));
   float arch=abs(q-1.247-.019*sin(ang*8.+.94*passTime));
   float a=texture2D(grain,vec2((q-.989)*.38,ang*.104+passTime*.061)).x;
   float swirl=pow(max(0.,sin(68.*q+a*10.4-ang*3.-passTime*2.7)),4.);
   vec3 fire=mix(vec3(.994,.206,.047),vec3(1.,.943,.568),sat(a*1.379-.038));
   skyCol+=fire*(.41+.42*swirl)*exp(-arch*6.8)*bend;
   skyCol=mix(skyCol,vec3(.018,.006,.031),inner);
   skyCol+=vec3(1.,.599,.244)*1.185*exp(-abs(r-.992)*117.);
   // Gas crosses in front of the shadow. Long streaks shear at different
   // speeds, with an approaching, brighter edge and a receding red edge.
   float y=p.y+.045*exp(-p.x*p.x*.635)+.026;
   float x=p.x*(.96-.064*abs(p.y));
   float ahead=1.-smoothstep(-1.83,1.71,x);
   float width=.082+.026*abs(x);
   float h=y/width;
   float u=x*.033+passTime*.048/(1.+abs(h)*.325);
   vec4 dirt=texture2D(grain,vec2(u,h*.217));
   vec4 film=texture2D(grain,vec2(u*2.1+.039*dirt.a,h*.477+.048*dirt.r));
   float detail=.613*dirt.r+.387*film.r;
   h+=.355*(detail-.5)+.113*sin(1.9*x+.327*passTime);
   float edge=1.-smoothstep(1.96,4.91,abs(x));
   float falloff=edge*exp(-abs(h)*1.076);
   float line=sin(18.71*h+detail*9.04);
   float filaments=.535+1.176*detail+.127*line;
   vec3 band=mix(vec3(1.094,.117,.018),vec3(1.,.863,.428),sat(.36*ahead+.667*detail+.259*exp(-abs(h)*2.65)));
   skyCol+=band*falloff*filaments*(.79+1.417*ahead);
   skyCol+=vec3(1.,.76,.38)*edge*(.779*exp(-abs(h)*9.)+.23*exp(-abs(h)*.484));
   return skyCol;
 }
`;

import {remoteLand} from './alien-light.js';
export const orbitalLimb=`
 float limbHeight(float x){
   float level=smoothstep(721.,1098.,phase);
   float horizonY=mix(-.85,-.10,level)-.08*x*x;
   // On the comet crossing, keep the limb below the wake until
   // the last slabs have swept overhead.
   if(sector==GREAT_COMET)horizonY-=.32*(1.-smoothstep(895.,1048.,phase));
   return horizonY;
 }
`;
export const surfaceFromOrbit=`
 ${orbitalLimb}
 vec3 homeward(vec3 stars,vec3 d){
   if(port==29.)return stars;
   float d0=d.y-limbHeight(d.x);
   if(d0>.339)return stars;
   if(port==28.){
     float edge=d0-.006*(texture2D(grain,d.xz*4.).g-.5);
     vec3 moon=lunarApproach(d)+vec3(.17,.19,.21)*exp(-24.*abs(edge));
     return mix(moon,stars,smoothstep(-.006,.007,edge));
   }
   // The compressed texture at the limb opens out to an overhead map.
   vec2 st=d.xz*(.763/(1.-.264*d.y)-.216*sqrt(max(.0,-d0)));
   st+=vec2(.191*port+.127*cosmicSeed,.119*port+phase*.00043);
   vec4 a=texture2D(grain,st*.653);
   vec4 b=texture2D(grain,st*2.32+a.ra*.104);
   vec4 c=texture2D(grain,st*5.18+b.ra*.042);
   float v=.474*a.a+.351*a.r+.124*b.a+.051*c.r;
   float rock=.56*b.r+.237*c.r+.222*a.g;
   if(port==27.){
     float detail=texture2D(grain,st*18.+b.ra*.083).g;
     float heat=.34*a.a+.26*b.r+.214*c.a+.186*detail;
     float edge=d0-.027*(c.r-.48);
     vec3 fire=mix(vec3(.631,.044,.001),vec3(1.,.411,.009),smoothstep(.311,.56,heat));
     fire+=vec3(.81,.691,.425)*smoothstep(.463,.746,heat);
     vec3 corona=vec3(1.,.207,.019)*exp(-abs(edge)*14.)*(.5+rock);
     corona+=vec3(1.,.866,.441)*exp(-abs(edge)*86.);
     return mix(fire,stars,smoothstep(-.014,.022,edge))+corona;
   }
   float ice=smoothstep(.412,.579,rock);
   float shore=smoothstep(.462,.501,v);
   float wave=smoothstep(.382,.576,.69*a.x+.31*b.x);
   vec3 seas=mix(ocean*.54,arrival*.86,ice);
   vec3 land=mix(seas,mix(vec3(.181,.616,.44),vec3(.762,.891,.445),wave),shore);
   vec3 clouds=mix(vec3(.961,.97,1.),glint,.28);
   float cloud=.74;
   if(port==1.){
     float dunes=.5+.5*sin(v*91.+6.*rock+st.y*4.);
     land=mix(vec3(.416,.129,.168),vec3(1.,.578,.242),wave*.86+dunes*.118);
     land=mix(land,vec3(1.,.709,.317),.386*ice*shore);
     cloud=.486;
   }else if(port==2.){
     land=mix(vec3(.039,.064,.19),vec3(.279,.155,.504),shore*.89+.11*ice);
     land+=vec3(.087,.623,.874)*exp(-abs(.482-v)*78.);
     land+=vec3(.93,.402,1.)*smoothstep(.618,.792,c.g)*ice;
     clouds=vec3(.515,.45,.94);cloud=.432;
   }else if(port==3.){
     land=mix(vec3(.033,.231,.539),vec3(.551,.868,1.),smoothstep(.397,.508,v));
     land=mix(land,vec3(.893,.943,1.),sat(shore+ice*.295));cloud=.536;
   }else if(port==4.){
     land=mix(vec3(.092,.434,.551),vec3(.205,.772,.752),wave);
     land=mix(land,mix(vec3(.692,.265,.36),vec3(1.,.758,.639),ice),shore);
   }else if(port==5.){
     float cracks=abs(v-.477);
     land=mix(vec3(.085,.042,.105),vec3(.302,.106,.087),wave*.76+.27*rock);
     land+=vec3(.964,.133,.01)*exp(-cracks*83.);
     land+=vec3(1.,.63,.056)*exp(-cracks*258.);
     clouds=vec3(.716,.263,.156);cloud=.336;
   }
   ${remoteLand}
   float cover=.254*a.r+.468*b.a+.225*c.r+.064*c.g;
   land=mix(land,clouds,smoothstep(.436,.729,cover)*cloud);
   land=mix(land,arrival,.135+.184*exp(-abs(d0)*7.));
   vec3 limb=mix(vec3(.288,.56,1.),arrival,.665);
   vec3 border=limb*exp(-abs(d0)*16.)*.874+mix(arrival,vec3(1.),.563)*exp(-abs(d0)*89.);
   land+=.171*limb*exp(-abs(d0)*6.);
   return mix(stars,land,1.-smoothstep(-.008,.004,d0))+border;
 }
`;
