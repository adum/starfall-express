import {T,v,max,min,PI,cos,sin} from './math.js';
import {enamel} from './foundry-seals.js';
import {sprays} from './wick-drops.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';
import {sewerLight} from './wick-light.js';

const vert=`
 varying vec3 P,N;
 varying vec2 st;
 attribute vec4 ink;
 varying vec4 dye;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;
   N=mat3(modelMatrix)*normal;
   st=uv;
   dye=ink;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const mortarFS=`
 ${atmosphere}
 ${sewerLight}
 varying vec3 P,N;
 varying vec2 st;
 varying vec4 dye;
 void main(){
   if(mirrorPass>.5&&P.y<sea-.086)discard;
   vec3 E=normalize(cameraPosition-P),n=normalize(N);
   if(dot(E,n)<0.)n=-n;
   float dist=length(eye-P);
   vec2 u=st;
   vec4 stains=texture2D(grain,u*vec2(.018,.0054));
   vec4 chalk=texture2D(grain,u*.086+stains.ra*.056);
   vec4 pores=texture2D(grain,u*.423);
   vec2 coord=(u+vec2(.025*(chalk.a-.5),.04*(stains.x-.53)))*vec2(1.137,2.559);
   vec2 deriv=max(fwidth(coord),vec2(.001));
   float row=floor(coord.y);
   coord.x+=.5*mod(row,2.);
   vec2 ij=floor(coord),f=fract(coord);
   vec4 tint=texture2D(grain,(mod(ij,256.)+.5)/256.,-5.);
   vec2 edge=(.5-abs(f-.5))*vec2(2.25,1.);
   float e=min(edge.x,edge.y)+.023*(pores.r-.5);
   float aa=max(.008,.25*deriv.y);
   float frost=smoothstep(.04-aa,.064+aa,e);
   float detail=1.-smoothstep(.18,1.32,deriv.y);
   frost=mix(.865,frost,detail);
   vec3 stone=dye.rgb*(.674+.411*tint.b+.224*stains.x+.141*pores.y);
   float streak=smoothstep(.296,.758,.43*stains.r+.238*chalk.a+.329*stains.a+.06*tint.b);
   float mildew=smoothstep(.51,.753,.91*stains.a+.076*chalk.r+.093*pores.x);
   float edgeMoss=1.-smoothstep(.0,4.6,P.y+(chalk.r-.5)*3.4);
   vec3 plaster=mix(vec3(.346,.307,.293),vec3(.154,.152,.133),stains.a);
   stone=mix(plaster,stone,frost);
   stone*=1.-.33*streak;
   stone=mix(stone,stone*.4+vec3(.061,.126,.075),mildew*.746+edgeMoss*.218);
   stone=mix(stone,vec3(.055,.189,.143)*(.566+.631*chalk.r),edgeMoss*(.61+.23*stains.g));
   vec2 bevel=(1.-smoothstep(vec2(0.),vec2(.137,.172),edge))*sign(f-.5);
   vec3 D=abs(n.y)>.75?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n));
   n=normalize(n+(D*(bevel.x*.23+.053*(chalk.x-.5))+cross(n,D)*bevel.y*.331)*detail);
   float shine=.095+.44*streak+.273*edgeMoss;
   vec3 c=wickShade(stone,P,n,E,shine,0.,1.);
   float s=-P.z;
   float soot=exp(-sq(mod(s+6.,12.)-6.)*1.286);
   c*=1.-.394*soot;
   c+=.018*(pores.z-.51);
   vec3 exterior=stone*(ambient*.814+direct*.67*sat(dot(n,lightDir)));
   float outSide=smoothstep(409.,419.,s)+1.-smoothstep(-38.,-24.,s);
   float roof=23.6+step(108.,s)*step(s,192.)*14.2+step(192.,s)*step(s,288.)*4.8;
   outSide=max(outSide,smoothstep(roof-.213,roof+1.361,P.y));
   c=mix(c,exterior,max(outSide,high));
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
const waterVS=`
 varying vec3 P;
 varying vec4 proj;
 uniform mat4 reflectionMatrix;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;proj=reflectionMatrix*p;
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const waterFS=`
 ${atmosphere}
 uniform sampler2D reflection;
 uniform vec2 ducklings[4];
 uniform float useMirror;
 varying vec3 P;
 varying vec4 proj;
 float rings(vec2 p,float age,float scale){
   float r=length(p);
   float a=fract(r*scale-age);
   return smoothstep(.827,.944,a)*(1.-smoothstep(.968,1.,a))*(1.-smoothstep(1.81,4.146,r));
 }
 void main(){
   float age=canal.x;
   vec2 q=P.xz;
   float z=-P.z,span=abs(P.x);
   vec3 E=normalize(cameraPosition-P);
   float d=length(cameraPosition-P);
   vec2 current=vec2(0.,-age);
   vec4 a=texture2D(grain,(q+current*1.556)*vec2(.023,.043));
   vec4 b=texture2D(grain,(q+current*.92+a.ra*2.31)*vec2(.082,.156));
   vec4 c=texture2D(grain,(q+current*1.597+.96*b.ar)*.367);
   vec4 r=texture2D(grain,(q+current*.832)*vec2(.043,.086));
   float f=pow(1.-sat(E.y),2.);
   float rip=(a.x-.5)*.436+(r.a-.5)*.376+(b.r-.5)*.257+(c.r-.5)*.102;
   float u=a.a*.65+.28*b.r+.08*r.g;
   float highPool=step(191.,z)*step(z,288.);
   vec3 col=mix(vec3(.015,.109,.141),vec3(.063,.449,.371),smoothstep(.174,.822,u));
   col*=.729+.263*highPool;
   float shaft=exp(-.028*sq(P.x-.4)-.024*sq(mod(z+18.,48.)-24.));
   col+=vec3(.075,.323,.291)*shaft;
   float lamp=exp(-.02*sq(span-12.8)-.051*sq(mod(z+12.,24.)-12.));
   col+=vec3(.332,.132,.061)*lamp;
   vec2 cell=vec2(7.633,6.753);
   vec2 id=floor(q/cell),p=mod(q,cell)-.5*cell;
   float roof=smoothstep(-31.,-19.,z)*(1.-smoothstep(401.,421.,z));
   col=mix(mix(vec3(.071,.129,.162),vec3(.115,.268,.289),u),col,roof);
   vec2 seed=texture2D(grain,(mod(id,256.)+.5)/256.,-5.).bg;
   float t=fract(age*(.49+.29*seed.x)+seed.y*3.72);
   p+=(seed-.5)*.891;
   float drip=max(0.,1.-abs(length(p)-t*2.733)*8.)*(1.-t)*(.022+.978*roof)*(1.-smoothstep(18.,44.,d));
   float roll=rings(P.xz-barge.xy,age*1.59,1.111);
   roll+=rings(P.xz-barge.zw,age*.98,.947)*canal.z;
   if(abs(P.z-ducklings[0].y)<13.){
     for(int j=0;j<4;j++){
       vec2 e=q-ducklings[j];e.y*=.794;
       float band=abs(e.x)-(.461-.223*min(1.,float(j))-.25*e.y);
       float bow=1.-smoothstep(.0,.214,abs(band+.282*rip));
       roll+=.298*rings(e,age*1.363,1.197)+.362*bow*(1.-smoothstep(.52,3.84,abs(e.y)))*step(e.y,0.);
     }
   }
   vec2 tail=q-barge.xy;tail.y+=2.81;
   float wake=(1.-smoothstep(.061,.807,abs(abs(tail.x)-2.39-max(tail.y,0.)*.219+.81*rip)))*
    smoothstep(-4.,.0,tail.y)*(1.-smoothstep(5.,17.,tail.y));
   float crown=sat(roll+wake*.78+drip);
   vec2 dist=vec2((r.g-.5)*.015,rip*.128+.015*(c.g-.5)+crown*.018);
   vec3 reflected=mix(sky,cloudLow,.52);
   if(useMirror>.5){
     vec2 rc=proj.xy/proj.w;
     reflected=texture2D(reflection,clamp(rc+dist*.624,.002,.998)).rgb;
     reflected+=.17*texture2D(reflection,clamp(rc-dist*.596,.002,.998)).rgb;
   }
   float glow=dot(reflected,vec3(.44,.396,.164));
   col=mix(col,reflected,sat((.492+.364*f+.271*glow)*(.678+useMirror*.322)));
   float streak=smoothstep(.173,.264,rip+.048*(r.y-.51));
   float debris=smoothstep(.784,.877,c.g*.49+b.b*.166+r.a*.31);
   col+=vec3(.426,.885,.769)*(streak*.252+drip*.32+debris*.65);
   col=mix(col,vec3(.486,.956,.883),sat((.261+c.g*.611)*wake+.549*roll));
   vec2 toTail=P.xz-snowTail.xz;
   col+=vec3(.276,.043,.029)*exp(-.053*dot(toTail,toTail));
   gl_FragColor=vec4(fogged(col,P),1.);
 }
`;
const spoutFS=`
 ${atmosphere}
 varying vec3 P,N;
 varying vec2 st;
 varying vec4 dye;
 void main(){
   if(mirrorPass>.5&&P.y<sea-.01)discard;
   float age=canal.x;
   vec2 uv=vec2(st.x,st.y-age*1.36);
   vec4 a=texture2D(grain,uv*vec2(1.699,.296));
   vec4 b=texture2D(grain,uv*vec2(3.831,.266)+a.ra*.16);
   float grainy=smoothstep(.286,.763,a.a*.38+a.x*.273+b.r*.297+b.y*.11);
   float crest=smoothstep(.569,.789,grainy)+.437*smoothstep(.67,1.,st.y);
   vec3 eye=normalize(cameraPosition-P);
   float edge=pow(1.-abs(dot(normalize(N),eye)),2.);
   vec3 c=mix(vec3(.029,.175,.153),vec3(.225,.792,.665),grainy);
   c=mix(c,vec3(.821,.97,.857),sat(.441*crest+edge*.58));
   c*=.42+.58*smoothstep(.0,.147,st.y);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
export function wickPaint(view){
 const u=view.u;
 return {enamel:enamel(view),drops:sprays(view),water:material(u,waterVS,waterFS),brick:material(u,vert,mortarFS),jet:material(u,vert,spoutFS)};
}
