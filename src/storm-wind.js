import {T,v,axisY,axisX,rng,hash,sin,cos,TAU,PI,tint,lerp,place,turn,windowed,mix,max,min,smooth} from './math.js';
import {material} from './render.js';
import {Shape} from './shape.js';
import {model,brass,marine,bronze,iron,glow,crimson,red,chalk} from './wright.js';
import {field} from './rainfall.js';
import {wind} from './storm-score.js';

// Scud and little scraps torn from the islands orbit the same curving
// axis as the volume. The nearer half of each spiral briefly catches light.
const scudV=`
 uniform vec4 squall,funnel,gale;
 uniform vec3 eye;
 attribute vec4 drops;
 attribute vec4 traits;
 varying vec4 dye;
 varying vec2 uv2d;
 void main(){
   float t=squall.x;
   float drift=traits.w;
   float a=mod(drops.x*86.+t*(2.13+6.*drops.w),86.);
   float q=position.x;
   float h=a-46.+q*mix(.864+.663*traits.y,.245,drift);
   float u=clamp((h+27.)/72.,0.,1.);
   float apron=smoothstep(23.,56.,-h);
   float radius=5.4+6.47*u+7.125*u*u+16.4*u*u*u+18.25*smoothstep(26.,63.,h)+16.*apron;
   vec2 shift=vec2(6.67*sin(h*.054+t*.47+.644),3.773*cos(.92*t-h*.068))*(1.-.366*u);
   float theta=6.283*drops.y+t*(1.438+.432*traits.y)+q*mix(.54+traits.z*.633,.0131,drift)-.036*h;
   vec2 norm=vec2(cos(theta),sin(theta));
   float spread=mix(.896+drops.z*.348,1.112+drops.z*.71,drift);
   vec2 turn=shift-vec2(.112,.031)*h+norm*radius*spread;
   float roll=sin(t*2.641+traits.y*6.28+q*1.38);
   h+=roll*.486+position.y*mix(.042+.216*traits.x,.134+.182*traits.x,drift);
   vec3 world=funnel.xyz+vec3(turn.x,h,turn.y);
   vec3 E=eye-world;
   float facing=smoothstep(-.13,.59,dot(normalize(E.xz),norm));
   float k=facing*funnel.w*(1.-smoothstep(114.,193.,length(E)));
   k*=smoothstep(3.,22.,a)*(1.-smoothstep(62.,85.,a));
   vec3 spray=mix(vec3(.25,.381,.611),vec3(.318,.841,1.),traits.z);
   vec3 fleck=mix(vec3(.021,.031,.067),vec3(.616,.469,.188),smoothstep(.671,.838,traits.x));
   vec3 col=mix(spray,fleck,drift)+vec3(.176,.231,.441)*gale.w;
   dye=vec4(col,k*mix(.079+.343*drops.z,.899,drift));
   uv2d=position.xy;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }
`;
const scudF=`
 varying vec4 dye;
 varying vec2 uv2d;
 void main(){
   float a=max(0.,1.-dot(uv2d,uv2d));
   gl_FragColor=vec4(dye.rgb,dye.a*a);
 }
`;

function chargeRibbons(land){
 const count=land.view.tile?64:151;
 const m=field(land,land.fx.scud,count,count*2,889,17);
 const points=[],index=[],n=13;
 for(let i=0;i<=n;i++){
   points.push(2.*i/n-1,-1,0,2.*i/n-1,1,0);
   if(i){
     let j=i*2-2;index.push(j,j+1,j+2,j+2,j+1,j+3);
   }
 }
 m.geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 m.geometry.setIndex(index);
 land.updaters.push(({age:t})=>{m.visible=t>=3.81&&t<=13.71});
}

const gustV=`
 uniform vec4 squall,gale;
 uniform float high;
 uniform vec3 eye;
 attribute vec4 drops;
 attribute vec4 traits;
 varying vec4 dye;
 varying vec2 uv2d;
 void main(){
   float t=squall.x,air=squall.z;
   // Wind ribbons have slightly different flight times. Thin windrows
   // are advected across the sleepers in front of the approaching train.
   float interval=fract(drops.x+t*(.412+.252*drops.y));
   float gust=smoothstep(0.,.157,interval)*(1.-smoothstep(.71,1.,interval));
   float run=2.*interval-1.;
   float worldZ=eye.z-mod(drops.z*55.+eye.z-t*6.11,55.);
   float w=traits.w;
   float d=eye.z-worldZ;
   float y=eye.y+traits.y*24.-15.+run*(traits.x-.5)*8.;
   float s=t*2.437+drops.x*51.;
   vec3 P=vec3(eye.x-8.+34.*run,y,worldZ);
   P.y+=1.341*sin(s)+.479*cos(3.14*run-s);
   P.x+=2.1*sin(s*.671);
   float a=smoothstep(.21,.963,air+.18);
   float alive=gust*smoothstep(7.,14.,d)*(1.-smoothstep(32.,54.,d))*(1.-high)*squall.y*a;
   float flutter=s*4.1+traits.x*4.176;
   vec3 tangent=vec3(1.,.137*sin(flutter)+.092,0.);
   P+=tangent*position.x*mix(.426+traits.z*1.056,.041+.073*drops.x,w);
   P+=vec3(0.,1.,0.)*position.y*mix(.009+.038*drops.z,.036+.038*drops.y,w);
   vec3 wet=vec3(.679,.847,1.);
   vec3 leaf=mix(vec3(.119,.421,.113),vec3(.989,.772,.147),drops.w);
   leaf*=.514+.486*sin(flutter);
   dye=vec4(mix(wet,leaf,w),alive*mix(.238,.986,w));
   uv2d=position.xy;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export function eddyShaders(u){
 const make=v=>material(u,v,scudF,{transparent:true,forceSinglePass:true,depthWrite:false});
 return {scud:make(scudV),gusts:make(gustV)};
}

export function turbulence(land){
 chargeRibbons(land);
 const gusts=field(land,land.fx.gusts,land.view.tile?122:314,land.view.tile?54:88,59157,23);
 land.updaters.push(({age})=>{gusts.visible=age> -2.66&&age<25.8});
 land.flurries.push(({age:t,s},lights,steam)=>{
   const f=land.view.u.funnel.value;
   const approach=windowed(4.45,6.221,11.78,13.437,t);
   if(approach>.001)for(let j=0;j<27;j++){
     const h=-25+j*1.707+1.732*cos(t*.853+j*.483);
     const a=t*1.986+j*2.4;
     const r=13.349+.209*h+1.544*sin(t+j);
     const p=v(f.x+4.244*sin(h*.054+t*.47+.644)+r*cos(a),5+h,f.z+r*sin(a));
     const w=9.767+5.784*hash(j,74,11);
     steam.add(p,w,w*.344,j%2?0x243675:0x91aded,.264*approach*max(0,sin(a)),j*.174,.119);
   }
   // Blown spindrift skims a few spans of the bridge. A low soft plume
   // precedes each gust, then thins out on the right side of the deck.
   const blow=max(windowed(1.119,2.6,3.26,4.73,t),windowed(6.17,7.57,9.49,11.281,t),windowed(16.876,18.139,20.917,22.31,t));
   if(blow<.01)return;
   for(let j=0;j<24;j++){
     const a=(t*.576+24.85+j*.57651)%1;
     const q=land.route.at(s+11.397+j*1.581-26.21*a);
     q.x+=-21.316+34.162*a;
     q.y+=-.437+3.116*a+1.419*sin(j*4.07+t*1.861);
     const mask=blow*windowed(0,.212,.675,1,a);
     steam.add(q,11.176+3.11*sin(j+t),2.637+.78*cos(1.36*j+t),0xabcdde,mask*.158,j*.462,.097+.048*cos(j+t));
   }
 });
}
