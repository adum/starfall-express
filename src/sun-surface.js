import {bursts,solarCurve} from './sun-cycle.js';

// Follow the hot gas back through progressively smaller swirls. Position
// and colour move together, and only the broadest rolls lift the surface.
const currents=`
 uniform sampler2D flowMap;
 uniform vec4 solar;
 const mat2 turn=mat2(.8,.6,-.6,.8);
 vec4 roll(vec2 p){
   vec2 drift=vec2(.009,-.0067)*solar.x;
   vec4 a=texture2D(flowMap,p*.00324+drift);
   vec4 b=texture2D(flowMap,turn*(p*.00592+.027*(a.rg-.5))-drift*.91);
   return vec4((a.rg-.5)+.47*((b.rg-.5)*turn),a.b,b.b);
 }
`;
const photosphere=`
 ${currents}
 ${solarCurve}
 // Center (XZ), radius and seconds from release. The second vector
 // holds peak height, lift, pressure and the flash at the rupture.
 uniform vec4 boil,swell;
 float levelAt(vec2 p){
   vec4 a=roll(p);
   float h=7.41*(a.b-.44)+4.88*(a.a-.44);
   return solarFloor(p)+clamp(h,-4.,4.1);
 }
`;
export const surfaceV=`
 ${photosphere}
 varying vec3 P;
 void main(){
   vec2 p=position.xz;
   float y=levelAt(p);
   if(boil.w> -4.){
     float r=length(p-boil.xy)/boil.z,t=boil.w;
     float lip=exp(-8.*(r-1.)*(r-1.));
     float center=1.-smoothstep(.12,1.32,r);
     y+=swell.z*(.91*lip+1.61*center);
     if(t>0.){
       float front=r-.64-1.68*t;
       float ripple=sin(front*6.1)*exp(-2.4*front*front);
       float sink=(1.-smoothstep(.13,1.62,t))*smoothstep(0.,.28,t);
       y+=2.18*ripple*smoothstep(0.,.24,t)*(1.-smoothstep(.54,2.41,t))-3.22*sink*center;
     }
   }
   P=vec3(p.x,y,p.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

export const capV=`
 ${photosphere}
 varying vec3 P;
 varying vec4 skin;
 void main(){
   float t=boil.w,s=position.y,open=max(t,0.),lift=swell.y;
   vec2 dir=position.xz;
   float wind=dot(boil.xy,vec2(.23,.19));
   float a=atan(dir.y,dir.x);
   float phase=wind+.73*solar.x;
   float bump=.39*sin(3.*a-phase)+.21*cos(5.*a+phase)+.09*sin(9.*a+3.*phase);
   float lobe=.48+.28*sin(7.*a+wind+1.8*sin(3.*a))+.19*sin(12.*a+wind);
   lobe+=.111*cos(23.*a-1.7*wind)+.087*sin(5.*a+wind);
   float tear=smoothstep(0.,.176+.304*lobe,open);
   float lip=1.-s;
   float theta=1.845*s+(1.08-.24*bump)*tear*lip;
   vec2 drift=vec2(cos(phase),sin(phase*.86))*.126;
   float width=boil.z*(.52+.48*lift);
   float radial=sin(theta)*(.994+.174*bump)+open*lip*(.76+.57*lobe);
   vec2 p=boil.xy+width*(dir*radial+drift*lip);
   p+=tear*lip*vec2(dir.y,-dir.x)*(lobe*3.6-1.);
   vec4 gas=texture2D(flowMap,p*.014+vec2(.073*t,.024*t));
   float pulse=1.+.044*sin(t*8.+wind)+.021*sin(5.*a+2.*phase)*radial;
   float y=levelAt(p);
   float h=swell.x*lift*pulse*(cos(theta)+.104*radial*bump);
   h+=lift*3.3*(gas.b-.46)-3.1*(1.-lift)-1.51*s;
   h+=open*lip*(6.+23.*lobe)*tear-42.*open*open;
   h+=tear*lip*(gas.a-.49)*6.;
   P=vec3(p.x,y+h,p.y);
   skin=vec4(dir*(s+.59*tear*lip),s,h);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export const surfaceF=`
 ${currents}
 uniform vec4 spots[${bursts.length}],shock[${bursts.length}],ripple,boil,swell;
 #ifdef CAP
   varying vec4 skin;
 #endif
 uniform float high;
 varying vec3 P;
 vec3 plasma(float k){
   vec3 color=mix(vec3(.045,.006,.036),vec3(.478,.009,.016),smoothstep(.059,.332,k));
   color=mix(color,vec3(1.,.19,.006),smoothstep(.27,.569,k));
   color=mix(color,vec3(1.,.713,.051),smoothstep(.535,.846,k));
   return mix(color,vec3(1.,.992,.708),smoothstep(.81,1.13,k));
 }
 float rippleAt(vec2 p,vec4 event){
   float d=length(p-event.xy)-event.z;
   return event.w*(exp(-.037*d*d)+.44*exp(-.469*abs(d+12.)));
 }
 void main(){
   vec2 p=P.xz;
   vec3 eye=cameraPosition-P;
   float d=length(eye),t=solar.x;
   #ifdef CAP
     // Project along the film, so the flow climbs the sides without
     // stretching into vertical stripes or pinching along the silhouette.
     p=boil.xy+skin.xy*boil.z*(1.96-.76*smoothstep(0.,.44,boil.w));
     p+=vec2(.46,.17)*skin.w+skin.yx*vec2(4.,-4.)*sin(2.86*t);
   #endif
   vec4 a=roll(p);
   vec2 warp=a.xy*10.4;
   vec2 q=p+warp;
   vec4 b=texture2D(flowMap,(turn*q)*.0118+vec2(.013,.011)*t);
   q+=3.61*((b.rg-.5)*turn);
   vec4 c=texture2D(flowMap,q*.0243+vec2(-.017,.014)*t);
   q+=(c.rg-.5)*1.33;
   vec4 fine=texture2D(flowMap,(turn*q)*.0513+vec2(.036,-.021)*t);
   vec4 wisps=texture2D(flowMap,q*.135+vec2(.037,.048)*t);
   // See a deeper, more diffuse layer at grazing angles.
   vec2 below=q+eye.xz*2.31/d;
   vec4 deep=texture2D(flowMap,below*.014+vec2(-.01,.017)*t);
   float live=.56*c.a+.44*fine.b;
   float thread=.58*b.a+.29*c.b+.13*fine.a;
   float curl=abs(thread-.497);
   float heat=.536+.32*(a.b-.44)+.22*(a.a-.44)+.27*(b.b-.44)+.16*(deep.b-.44);
   heat+=.194*(live-.46)+.136*(c.b-.44)+.13*(fine.a-.5)+.117*(wisps.b-.44);
   heat+=.141*(1.-smoothstep(.0,.062,curl))+.16*(thread-.43);
   heat+=.127*(1.-smoothstep(0.,.051,abs(live-.476)));
   heat+=.077*(wisps.a-.5)+.069*(1.-smoothstep(.0,.054,abs(.7*fine.b+.3*wisps.b-.56)));
   float cover=1.;
   #ifdef CAP
     // Hotter, thinner film along the skyline and the rim of the tear.
     vec3 n=normalize(vec3(skin.x,cos(skin.z*1.826)*.55,skin.y)+vec3(.0001));
     float rim=pow(1.-clamp(abs(dot(n,eye/d)),0.,1.),3.);
     float r=skin.z+.056*(c.a-.5)+.033*(b.a-.5);
     float tear=smoothstep(.052,.439,boil.w);
     float melt=.754*tear*(1.-.63*r)+.62*smoothstep(.22,.826,boil.w);
     float film=.418*b.b+.298*c.b+.193*fine.a+.091*wisps.a;
     float opening=film-melt+.068;
     // Let the rolling gas show through at the foot of the boil.
     cover=smoothstep(-.043,.079,opening)*smoothstep(-.48,4.71,skin.w+.93*(live-.5));
     if(cover<.01)discard;
     float edge=max(1.-smoothstep(.0,.09,r),1.-smoothstep(.0,.063,opening));
     float split=smoothstep(-.08,.12,boil.w)*edge;
     float capHeat=.479+.57*(b.b-.44)+.41*(live-.46)+.211*(fine.a-.49)+.182*(c.b-.44);
     capHeat+=.26*(1.-smoothstep(0.,.051,curl));
     capHeat+=.131*swell.y+.316*rim+.313*split+.498*swell.w*(1.-smoothstep(.02,.65,r));
     capHeat-=.155*smoothstep(.51,.93,r)+.132*tear;
     capHeat+=.107*(1.-smoothstep(.0,.049,abs(c.b-.474)));
     heat=mix(heat,capHeat,smoothstep(.0,2.37,skin.w));
   #else
   // The magnetic field draws the surrounding gas into the umbra.
   float range=4.;
   vec2 axis=vec2(1.,0.);
   for(int i=0;i<${bursts.length};i++){
     vec4 s=spots[i];
     vec2 l=(p-s.xy+warp*.62+(c.rg-.5)*1.08)/s.z;
     l.x+=s.w*l.y;
     l.y*=1.214;
     float r=dot(l,l);
     if(r<range){range=r;axis=l;}
   }
   float radius=sqrt(range)+.129*(b.a-.5)+.09*(c.a-.5);
   if(radius<1.63){
     float az=atan(axis.y,axis.x+.00001)*.159155;
     vec2 uv=vec2(az*3.+.168*radius+.026*a.y,radius*.137-.022*t);
     vec4 brush=texture2D(flowMap,uv);
     float hair=brush.a*.59+texture2D(flowMap,uv*vec2(4.,1.42)).b*.41;
     float line=radius+.228*(brush.b-.44)+.241*(hair-.46);
     float core=.042+.087*live+.075*wisps.b+.051*(deep.a-.5);
     float penumbra=mix(core,-.064+1.09*hair,smoothstep(.32,.66,line));
     penumbra+=.137*(fine.a-.48)+.18*(c.b-.42)+.17*(thread-.483);
     // Keep the underlying plasma visible through the cooler core.
     float spot=mix(penumbra,heat+.126*hair,smoothstep(.96,1.39,line));
     heat=mix(heat,spot,.64);
   }
   if(boil.w> -4.){
     float stamp=length(p-boil.xy+.19*warp+.95*(c.rg-.5))/boil.z;
     float age=max(boil.w,0.);
     float edge=stamp-.89;
     heat+=swell.z*(.256*exp(-24.*edge*edge)-.093*exp(-5.3*edge*edge));
     float pit=(1.-smoothstep(.31,1.65,age))*smoothstep(0.,.287,age);
     heat-=.23*pit*(1.-smoothstep(.31,1.03,stamp));
     float ring=stamp-.64-age*1.68;
     float crest=.328*exp(-34.*ring*ring)+.14*exp(-26.*(ring+.38)*(ring+.38));
     heat+=crest*smoothstep(0.,.138,age)*(1.-smoothstep(.61,2.56,age));
     heat+=.49*swell.w*(1.-smoothstep(.32,1.42,stamp));
   }
   #endif
   vec2 wake=p+.39*warp+1.49*(c.rg-.5);
   float shockwave=rippleAt(wake,ripple);
   for(int i=0;i<${bursts.length};i++)shockwave+=rippleAt(wake,shock[i]);
   heat+=.252*shockwave*(.59+wisps.b)+solar.y*.044;
   vec3 col=plasma(heat)+vec3(1.,.532,.081)*.31*shockwave;
   col=mix(col,vec3(1.,.532,.09),.45*smoothstep(69.,268.,d));
   col=mix(col,vec3(1.,.873,.364),smoothstep(182.,481.,d)*.713);
   gl_FragColor=vec4(col,cover*(1.-smoothstep(.145,.994,high)));
 }
`;
