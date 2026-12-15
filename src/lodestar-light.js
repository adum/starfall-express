import {cos,sin,TAU} from './math.js';
import {day,meridian,localTime,swell,front} from './dune-line.js';

// The angular orbit is seen obliquely. The little blue star slips under
// the primary once in the pass. Their locations also steer the specular
// lobes on nickel, glass and enamel, including in the mirror camera.
export function twinOrbit(u,state){
 const {age:t,s}=state,K=localTime(t,meridian(0,-s)),gust=front(K),high=swell(K);
 const angle=(t-5.41)*TAU/(2.854*day)+.11;
 const yaw=-.294-.037*sin(t*.134),h=.254+.014*cos(.712*t);
 const x=.214*cos(angle),y=.084*sin(angle)+x*.183;
 const direction=(Q,a,e)=>Q.set(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
 direction(u.sunDir.value,yaw-x*.534,h-y*.534);
 direction(u.orbDir.value,yaw+x*1.032,h+y*1.032);
 u.flux.value.set(t,s,gust,high);
 u.ping.value.set(0,0,0,0);
 u.echoCenter.value.set(0,-380,0);
}
export const dusk=`
 if(biome==18.&&high<.998){
   float k=1.-high;
   float thin=smoothstep(-4.,45.,p.y);
   float hot=pow(sat(dot(normalize(vEye),sunDir)),9.);
   float coldGlare=pow(sat(dot(normalize(vEye),orbDir)),14.);
   float low=1.-smoothstep(-4.,11.,p.y);
   vec3 plasma=mix(haze,horizon,.39*low+.24*hot);
   plasma=mix(plasma,sky,.47*thin);
   plasma+=vec3(.198,.093,.027)*hot+vec3(.04,.113,.261)*coldGlare;
   float dist=max(0.,d-12.);
   float a=1.-exp(-dist*(.00178+.000016*dist)*mix(1.15,.65,thin));
   a=mix(a,1.,smoothstep(295.,551.,d));
   fog=mix(fog,plasma,k);
   amount=mix(amount,a,k);
 }
`;
// The guide rail and the train pick up the passing field pulse as well.
export const ionLight=`
 if(biome==18.&&high<.999){
   float k=1.-high;
   vec3 flame=vec3(1.,.468,.188);
   vec3 ion=vec3(.195,.736,1.);
   float a=sat(dot(sunDir,refl)),b=sat(dot(orbDir,refl));
   float dist=length(P-eye);
   vec3 dawn=flame*(.153*pow(a,4.)+.849*pow(a,35.)+.56*pow(a,212.))
           +ion*(.083*pow(b,6.)+.713*pow(b,54.)+.44*pow(b,263.));
   float kiss=ping.w*(1.-smoothstep(.4,5.9,abs(length(P-echoCenter)-ping.x)));
   float line=.5+.5*sin(.449*P.z+1.92*flux.x);
   float ring=.422*flux.z+.118*flux.w*line+.231*ping.z;
   color*=1.-k*min(.126,.00078*dist);
   color+=k*(gloss*dawn*.841+back*(ion*.115+flame*.151));
   color+=k*vec3(.467,.161,.94)*(ring*(.51*back+.44*gloss+.15*base)+kiss*(.44+back));
   color+=k*(1.-smoothstep(12.,38.,dist))*(base*vec3(.092,.048,.07)+gloss*.022);
 }
`;
export const binarySky=`
 vec3 chromosphere(vec3 col,vec3 d,vec3 axis,float radius,float ion){
   vec3 U=normalize(cross(axis,vec3(0.,1.,0.))),V=cross(U,axis);
   vec2 q=vec2(dot(U,d),dot(V,d))/radius;
   float r=length(q);
   if(r>6.2||dot(d,axis)<0.)return col;
   float t=flux.x;
   float a=atan(q.y,q.x+.00001);
   vec2 dir=q/max(.0002,r);
   vec3 outer=mix(vec3(1.04,.183,.038),vec3(.038,.513,1.07),ion);
   vec3 inner=mix(vec3(1.,.867,.417),vec3(.442,1.,1.),ion);
   float power=1.+.371*flux.z+.149*flux.w;
   float glimmer=texture2D(grain,(dir+.25*q)*.616+vec2(t*.015,-t*.021)).r;
   float ray=texture2D(grain,dir*1.17+(q*.141-.065*t)).g;
   float edge=r-1.;
   float n=.081*sin(a*7.+.71*t)+.036*cos(4.*a-.91*t);
   float flare=exp(-abs(edge-.15-glimmer*n)*5.91)*(.12+glimmer*.529);
   float limb=1.-smoothstep(.986,1.014,r);
   vec3 light=outer*(.42*exp(-max(0.,edge)*1.54)+flare);
   light+=inner*(.194+.27*glimmer+.127*ray)*exp(-abs(edge)*3.841);
   light+=outer*(.036+.27*ray*ray)*exp(-abs(edge)*1.227);
   col+=light*(1.-smoothstep(4.,6.,r))*power;
   // Solar arches traced in the atmosphere beyond the disc.
   if(r<2.283){
     float loops=0.;
     for(int i=0;i<4;i++){
       float j=float(i),angle=2.382*j+.071*t+ion*2.372;
       vec2 p=vec2(cos(angle),sin(angle));
       float open=.146+.104*sin(.769*t+2.243*j);
       vec2 diff=(q-.941*p);
       vec2 v=vec2(dot(diff,p),dot(diff,vec2(-p.y,p.x)));
       float arc=length(vec2(v.x*.647,v.y*1.49))-.191-open;
       float width=.016+.014*ray;
       loops+=exp(-abs(arc)/width)*(.29+.49*ray)*smoothstep(.97,1.126,r);
     }
     col+=loops*mix(inner,outer,.59)*power;
   }
   if(r<1.023){
     float z=sqrt(max(0.,1.-r*r));
     vec2 uv=q/(.814+z*.482);
     uv.y+=.073*sin(q.x*3.+t*.137);
     vec4 cells=texture2D(grain,.463*uv+vec2(.026*t,.005*t));
     vec4 flake=texture2D(grain,.941*uv+cells.ra*.087-t*.012);
     float film=.334*cells.a+.251*cells.r+.316*flake.a+.119*flake.g;
     float k=smoothstep(.112,1.14,.647*z+.687*film);
     vec3 fire=mix(outer,inner,k*.969+.091);
     fire=mix(fire,vec3(1.228,1.164,.988),smoothstep(.691,1.41,z*.517+film)*.497);
     fire+=vec3(1.,.84,.512)*(.041+.742*exp(-abs(edge)*31.28));
     col=mix(col,fire,limb);
   }
   return col;
 }
 vec3 lodeSky(vec3 d){
   float h=max(0.,d.y);
   float a=atan(d.x,-d.z)+.293;
   vec2 st=vec2(a,h),drift=vec2(flux.x*.0077,-flux.x*.0027);
   vec4 fog=texture2D(grain,st*.274+drift*.368);
   vec4 mist=texture2D(grain,vec2(.44,1.586)*st+drift+fog.ra*.091);
   float heat=pow(sat(dot(d,sunDir)),8.);
   float blue=pow(sat(dot(d,orbDir)),11.);
   vec3 col=mix(horizon,sky,smoothstep(-.018,.32,h+.072*(fog.a-.53)));
   col=mix(col,zenith,smoothstep(.197,.568,h));
   col+=vec3(.123,.092,.179)*smoothstep(.371,.776,.631*fog.r+.364*mist.a);
   col+=vec3(.276,.138,.036)*heat+vec3(.018,.207,.388)*blue;
   // Dust lanes and stars in the thin upper atmosphere.
   vec2 p=vec2(a,h+.18*sin(2.64*a));
   float band=exp(-abs(p.y-.442-.134*fog.r)*12.);
   col+=band*(vec3(.19,.073,.343)*mist.r+vec3(.024,.157,.255)*fog.a);
   vec2 grid=vec2(a*113.,h*134.);
   vec2 id=floor(grid);
   float seed=fract(sin(dot(id,vec2(56.76,91.932)))*967.47);
   vec2 pixel=fract(grid)-.24-.53*fract(seed*vec2(51.124,1.031));
   float bright=pow(seed,9.)*exp(-dot(pixel,pixel)*111.)*smoothstep(.118,.323,h);
   col+=bright*mix(vec3(.46,.738,1.),vec3(1.,.845,.557),mist.r)*(.82+.28*sin(flux.x*2.4+seed*68.));
   // Lines of induction, bent away from the contact point.
   float t=flux.x,tilt=dot(orbDir-sunDir,vec3(0.,1.,0.));
   float bend=h-.295-.117*cos(a*4.16-.63*t)-.342*abs(a)+.116*sin(1.711*a+tilt*4.)+.183*(fog.a-.5);
   float ripple=bend+.026*mist.a;
   vec3 stream=mix(vec3(.082,.851,.937),vec3(.819,.262,1.),.5+.5*sin(7.21*a+.158*t));
   float strand=.53+.33*sin(ripple*114.+11.31*fog.r)+.141*sin(ripple*266.+mist.r);
   float silk=(.254*exp(-abs(ripple)*13.327)+.184*exp(-abs(ripple)*69.))*strand;
   silk+=.173*exp(-abs(ripple-.046)*132.)+.109*exp(-abs(ripple+.018)*91.);
   col+=stream*silk*(.879+.584*flux.z)*smoothstep(.071,.257,h)*smoothstep(.023,.398,abs(a));
   col=mix(col,vec3(.934,.348,.294),.217*pow(1.-smoothstep(.01,.147,h),2.)*mist.a);
   col=chromosphere(col,d,sunDir,.099,0.);
   col=chromosphere(col,d,orbDir,.067,1.);
   return col;
 }
`;
