import {radar} from './pulse-ray.js';
import {radio} from './receivers.js';
import {blossom} from './copperwood.js';
import {sparkEffects} from './flux.js';
import {atmosphere} from './weather.js';
import {material,shadows,waterVert} from './render.js';

// Warm and cool bands reflected in the alloy. The mobile ridges and
// stationary dunes use the same sky and the same clock as the pools.
const fields=`
 uniform vec3 remitter;
 vec3 steelSky(vec3 d){
   float y=abs(d.y);
   float lane=smoothstep(.17,.71,d.x*.31+d.z*.42+.35);
   vec3 hotBand=mix(vec3(.854,.369,.185),vec3(.978,.756,.509),lane);
   vec3 bright=mix(vec3(.481,.689,.926),vec3(.777,.906,1.),lane);
   vec3 cool=mix(vec3(.084,.057,.167),vec3(.164,.219,.351),lane);
   vec3 c=mix(hotBand,bright,smoothstep(.039,.183,y));
   c=mix(c,cool,smoothstep(.132,.509,y));
   float k=abs(d.y-.322*d.x-.341*d.z-.12);
   c+=vec3(.251,.368,.627)*exp(-k*24.);
   c=mix(c,vec3(.106,.075,.169)+vec3(.078,.099,.177)*lane,smoothstep(-.028,.375,-d.y));
   return c;
 }
 vec3 reflectPair(vec3 d){
   float a=sat(dot(sunDir,d)),b=sat(dot(orbDir,d));
   return vec3(1.,.504,.123)*(.534*pow(a,11.)+.897*pow(a,73.)+1.12*pow(a,231.))
     +vec3(.103,.607,1.07)*(.377*pow(b,13.)+.838*pow(b,114.)+1.041*pow(b,279.));
 }
 float magnetic(vec2 p){
   return mod(flux.x-dot(p,vec2(.023,.0097))+.116*sin(dot(p,vec2(.032,.043))),9.732);
 }
 float hush(vec3 P){return ping.w*(1.-smoothstep(.129,4.141,abs(length(P-echoCenter)-ping.x)));}
 float attack(float u){return smoothstep(.521,1.329,u)*(1.-smoothstep(1.469,2.423,u));}
 float sink(float u){return smoothstep(4.,5.019,u)*(1.-smoothstep(5.134,6.206,u));}
 vec3 waveGlow(vec3 P,float u){
   float d=length(P-eye);
   float a=exp(-34.*abs(u-1.3))+.41*exp(-51.*abs(u-1.14));
   float b=exp(-27.*abs(u-5.136));
   float gain=1.-smoothstep(99.,288.,d);
   float ring=ping.z*(1.-smoothstep(.059,2.769,abs(length(P.xz-remitter.xz)-ping.y)));
   return gain*(vec3(.169,.828,1.)*(a+ring*.866)+vec3(.897,.214,1.)*(b+.88*hush(P)));
 }
`;
const groundVert=`
 attribute vec4 ink;
 varying vec3 P,N,shade;
 varying vec4 tone;
 uniform mat4 shadowMatrix;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;N=normal;tone=ink;
   shade=(shadowMatrix*p).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const duneFrag=`
 ${atmosphere}
 ${shadows}
 ${fields}
 varying vec3 P,N,shade;
 varying vec4 tone;
 void main(){
   if(mirrorPass>.5&&P.y<sea-.05)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(N);
   float d=length(P-eye);
   vec2 p=P.xz;
   float u=magnetic(p);
   float grainSize=1.-smoothstep(42.,153.,d);
   vec4 sweep=texture2D(grain,p*.00974+P.y*.0073);
   vec4 cut=texture2D(grain,p*vec2(.045,.091)+sweep.ar*.058);
   // Comb ripples in the dust and long bands of exposed magnetite.
   float dune=.658*sweep.a+.286*sweep.r+.156*cut.a;
   float bend=.427*sin(p.x*.266+p.y*.136)+2.317*cut.r+5.383*sweep.a;
   float comb=sin(p.x*2.13+p.y*7.416+3.541*bend+2.408*sin(p.x*.493+1.694*sweep.a));
   float grainy=texture2D(grain,p*.207+cut.ra*.071).b;
   float ridge=pow(.5+.5*comb,3.)*(1.-smoothstep(24.,75.,d));
   float shore=1.-smoothstep(.0,.524,P.y-sea);
   n.xz+=vec2(.047,.135)*ridge+(cut.ga-.5)*.096*grainSize;
   n=normalize(n);
   float sunlit=shadow(shade,.79,P),facing=sat(dot(n,lightDir));
   vec3 refl=reflect(-v,n);
   float fres=pow(1.-sat(dot(n,v)),3.2);
   float zone=clamp(tone.r+.46*(dune-.574),0.,1.);
   vec3 coal=mix(vec3(.075,.063,.111),vec3(.252,.236,.357),zone);
   float copper=smoothstep(.478,.83,tone.g*.497+.573*dune);
   copper*=.47+.53*smoothstep(.164,.41,abs(sweep.g-.33)*.3+tone.r*.398);
   vec3 dust=mix(coal,vec3(.614,.292,.208),copper*.827);
   dust*=.677+.313*dune+.31*grainy+.116*ridge;
   dust*=ambient+direct*facing*sunlit*.88;
   float seam=1.-smoothstep(.024,.169,abs(dune-.498));
   float vein=abs(fract(3.117*P.y+.134*p.x+.127*p.y+2.153*sweep.a)-.5);
   float polish=pow(fres,.63)*.614+.297*seam+.442*shore+.184*tone.b;
   vec3 c=mix(dust,steelSky(refl)*(.637+.203*sweep.r),clamp(polish,0.,.848));
   c+=reflectPair(refl)*(.17*polish+.37*shore)*(.349+.651*sunlit);
   float stripe=(1.-smoothstep(.012,.116,vein))*(1.-smoothstep(49.,136.,d));
   c+=stripe*(.009+seam*.063)*vec3(.993,.524,.291);
   c+=vec3(.292,.516,1.)*(.016+.063*seam)*attack(u);
   float flash=.111*attack(u)+.069*sink(u)+.732*hush(P);
   float quartz=smoothstep(.832,.981,grainy)*grainSize;
   c+=quartz*(.367+.663*flash)*mix(vec3(.384,.787,1.),vec3(1.,.629,.33),cut.r);
   c+=vec3(.553,.209,.794)*flash+waveGlow(P,u)*(.167+.841*cut.r);
   c+=vec3(.969,.735,.512)*(.337+.343*grainy)*exp(-max(.0,P.y-sea)*15.);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
const mercury=`
 ${atmosphere}
 ${shadows}
 ${fields}
 varying vec3 P,shade;
 varying vec4 reflected;
 uniform sampler2D reflection;
 uniform float useMirror;
 void main(){
   vec3 V=normalize(eye-P);
   float d=length(P-eye);
   vec2 p=P.xz;
   float t=flux.x,u=magnetic(p);
   float near=1.-smoothstep(31.,139.,d);
   vec4 r=texture2D(grain,p*.0186+vec2(.007,-.013)*t);
   vec4 q=texture2D(grain,p*vec2(.048,.071)+.046*r.ar+t*.015);
   float wave=sin(6.534*p.y+1.811*p.x+12.08*r.r+1.292*q.g+.982*t);
   float beat=attack(u)+.717*sink(u)+.721*hush(P);
   vec2 ripple=near*(vec2(r.a,q.r)-.5)*(.048+.071*beat)+vec2(.0021*wave,.0067*wave+.0037*(q.a-.5));
   vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
   vec3 D=reflect(-V,n);
   float rim=1.-smoothstep(.042,.553,V.y);
   vec3 metal=steelSky(D);
   vec3 surface=metal*.88+reflectPair(D)*.556;
   if(useMirror>.5){
     vec2 uv=reflected.xy/reflected.w;
     vec2 warped=uv+ripple*vec2(.516,.851);
     vec2 box=abs(uv-.5);
     float available=1.-smoothstep(.426,.522,max(box.x,box.y));
     surface=mix(surface,texture2D(reflection,clamp(warped,.002,.998)).rgb,available);
   }
   float shadowed=shadow(shade,.88,P);
   float oil=abs(fract(.96*r.r+.516*q.a+.16*r.a+.09*q.g)-.5);
   vec3 scale=.5+.5*cos(6.283*(oil*2.+vec3(.15,.48,.88)));
   // Nickel is nearly a mirror head-on, with a slick of rainbow oxide.
   vec3 c=mix(metal*.376+vec3(.012,.044,.097),surface*(.91+.167*rim),.772+.181*rim);
   c+=reflectPair(D)*(.107+.13*beat)+.147*scale*near*near;
   c+=vec3(.376,.524,.617)*near*(.082+.164*beat)*pow(sat(.5+.5*wave),6.);
   c*=.736+.264*shadowed;
   c+=waveGlow(P,u)*(.928+.214*wave);
   c+=vec3(.283,.368,.767)*exp(-abs(oil-.236)*109.)*near*.413;
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;

// Black ferrofluid takes a distinct crystalline habit in the presence
// of the field. Local UVs give each fluted face its hammered rim.
const spireVert=`
 attribute vec4 ink;
 varying vec3 P,N,shade;
 varying vec4 facet;
 uniform mat4 shadowMatrix;
 void main(){
   mat4 M=modelMatrix;
   #ifdef USE_INSTANCING
     M=M*instanceMatrix;
   #endif
   vec4 p=M*vec4(position,1.);
   P=p.xyz;
   mat3 m=mat3(M);
   vec3 scale=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(normal/scale));
   facet=vec4(ink.r,position.y,ink.b,fract(dot(M[3].xz,vec2(.314,.573))));
   shade=(shadowMatrix*p).xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const spireFrag=`
 ${atmosphere}
 ${shadows}
 ${fields}
 varying vec3 P,N,shade;
 varying vec4 facet;
 void main(){
   if(mirrorPass>.5&&P.y<sea-.051)discard;
   vec3 V=normalize(cameraPosition-P);
   float d=distance(eye,P);
   float u=magnetic(P.xz);
   float h=facet.y,across=facet.x,id=facet.w;
   float size=1.-smoothstep(53.,163.,d);
   vec4 r=texture2D(grain,vec2(across*.328-.165*h+id,.504*h+facet.z));
   float age=attack(u)+.64*sink(u);
   float edge=1.-smoothstep(.004,.024+fwidth(across)*.532,min(across,1.-across));
   vec3 n=normalize(N);
   n.y+=size*(r.r-.5)*.024+.102*h*h;
   vec3 refl=reflect(-V,normalize(n));
   float gloss=.19+.693*pow(1.-abs(dot(V,n)),2.);
   float sh=shadow(shade,.74,P);
   float side=sat(dot(lightDir,n));
   float band=h+.03*r.a+.044*across+.011*id;
   float stripe=smoothstep(.155,.265,band)*(1.-smoothstep(.736,.927,band));
   float cut=step(.681,fract(band*14.+1.76*r.r));
   float cool=step(.172,fract(.203+.718*id+facet.z));
   vec3 sky=steelSky(refl);
   vec3 glint=reflectPair(refl);
   vec3 copper=vec3(1.05,.413,.155);
   vec3 steel=vec3(.31,.712,1.);
   vec3 patina=mix(copper,steel,cool);
   float gradient=.336+.389*stripe+.231*facet.z+.219*id;
   float satiny=.17+.167*side+.213*facet.z+.36*gloss+.1*r.g;
   vec3 col=mix(vec3(.021,.017,.063),sky*mix(patina,vec3(1.),.848),gradient*satiny);
   col+=glint*(.49+.524*h);
   float highlight=pow(.5+.5*cos(27.*h+across*.648+4.314*id),22.);
   col+=patina*(.172+.317*gloss)*highlight*(.737+.263*r.a);
   col*=mix(.507,1.,sh)*(.813+.384*h+.14*side);
   col+=cut*.055*stripe*patina*size;
   col+=(.42+.58*sh)*edge*mix(sky,patina,.367)*(.55+.391*h);
   float tip=smoothstep(.855,1.,h);
   float rim=exp(-abs(band-.72)*165.)+.418*exp(-abs(band-.704)*192.);
   col+=patina*(tip*(.496+.661*age)+.46*rim*size);
   float crest=sin(6.9*flux.x-8.1*h+14.*id);
   col+=vec3(.216,.739,1.)*age*(.11+edge*.46+tip*.832+.326*pow(.5+.5*crest,12.));
   col+=vec3(.524,.262,1.)*sink(u)*(.297+.153*edge)+waveGlow(P,u)*.546;
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;
export function alloy(land){
 const {view}=land;
 if(!view.ionFX){
   const u=view.u;
   view.ionFX={
     ...sparkEffects(u),...radio(u),...radar(u),bloom:blossom(u),
     sand:material(u,groundVert,duneFrag),
     water:material(u,waterVert,mercury),
     spire:material(u,spireVert,spireFrag)
   };
 }
 land.fx=view.ionFX;
 view.compileDunes();
}
