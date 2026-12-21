import {T,v,place,axisY,axisZ,PI,sin,cos,lerp} from '../math.js';
import {Shape} from '../shape.js';
import {fixed,tunnelWidth,crystal,star,luminous,firstPlate,floorY,night,iron,slate,teal,
  brass,gold,copper,ice,mint,pink} from './kit.js';

const radius=tunnelWidth,expansion=radius/13.912,rise=1.207,spring=12.266*rise;
export const pavement=[`
 varying vec3 P;
 void main(){
   P=position;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`,`

 varying vec3 P;
 uniform vec4 companion[3];
 uniform vec3 enamel[3];
 float band(float d,float w){
   return 1.-smoothstep(w*.47,w*.62+min(.077,fwidth(d)*.51),abs(d));
 }
 void main(){
   float x=abs(P.x),s=-P.z;
   float zone=.5+.5*cos(s*.031+3.14159*dynamo.z);
   vec3 electric=mix(vec3(1.,.283,.442),vec3(.061,.916,1.),zone);
   vec3 gold=vec3(.963,.491,.161);
   vec2 p=vec2(x-7.633,mod(s+6.,12.)-6.);
   vec2 tile=abs(fract(vec2(x*.334,s*.16667))-.5);
   vec4 m=texture2D(grain,P.xz*vec2(.05,.137));
   vec3 c=mix(vec3(.041,.044,.124),vec3(.102,.192,.283),.372*m.r+.317*m.g);
   c*=1.-.594*smoothstep(.477,.497,max(tile.x,tile.y));
   c+=.11*electric*(.61+.39*sin(s*.785398))*(.56+.44*m.a);
   float d=length(p);
   float line=band(d-3.418,.071)+.614*band(d-3.093,.059);
   line+=band(abs(p.x)+abs(p.y)-3.094,.042);
   line+=band(x-4.06,.126)+band(x-4.39,.066)+band(x-11.373,.119);
   c+=gold*.559*line;
   float run=s-2.12*dynamo.y;
   float pulse=exp(-.14*abs(mod(run,36.)-18.));
   float lit=band(x-3.64,.152)+.485*band(x-11.827,.191);
   float chevron=abs(mod(s+x*.531,3.)-1.5);
   lit+=smoothstep(4.3,5.,x)*(1.-smoothstep(10.33,11.5,x))*band(chevron,.201)*pulse*dynamo.w;
   lit+=.58*band(d-.977,.149);
   c+=electric*(lit*(.538+.93*pulse)+.272*exp(-2.4*abs(x-3.64)));
   // Magically lit slate, with diffuse pools of reflected colour and
   // soft shadows that loosen and fade as each creature climbs.
   for(int i=0;i<3;i++){
     vec4 animal=companion[i];
     if(animal.w<=.001)continue;
     float h=max(.1,animal.y-P.y);
     vec2 delta=(P.xz-animal.xz)/vec2(3.+.139*h,2.713+.128*h);
     float shade=exp(-dot(delta,delta))*.873/(1.+.063*h);
     float k=(eye.y-P.y)/(eye.y-P.y+h);
     vec2 mirror=mix(eye.xz,animal.xz,k);
     vec2 spot=(P.xz-mirror)/vec2(1.79,4.396);
     spot+=vec2(.31,.12)*(m.rg-.5);
     float light=exp(-dot(spot,spot))*(.109+.193*m.a);
     c=c*(1.-animal.w*shade)+enamel[i]*animal.w*light;
   }
   c*=.693+.307*smoothstep(2.74,5.,x);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`];

function arch(c){
 const b=new Shape();
 const base=12.266;
 const at=(i,r,z)=>v(r*cos(i*PI/32),base+r*sin(i*PI/32),z);
 for(let j=0;j<32;j++){
   const p=(r,z)=>at(j,r,z),q=(r,z)=>at(j+1,r,z);
   b.quad(p(12.246,.52),q(12.246,.52),q(14.241,.52),p(14.241,.52),j%2?iron:slate,.327);
   b.quad(p(12.246,.52),q(12.246,.52),q(12.246,-.51),p(12.246,-.51),brass,.45);
   b.rod(p(12.477,.566),q(12.477,.566),.112,c,6,-.727);
   b.rod(p(12.169,.569),q(12.169,.569),.119,gold,6,.533);
   b.rod(p(13.731,.566),q(13.731,.566),.161,brass,6,.491);
   const m=at(j+.5,13.135,.554);
   star(b,m,j%4?.256:.523,j%4?gold:c,4,-.441,j*PI/16);
 }
 for(const k of [-1,1]){
   const x=13.217*k;
   b.block(v(x,5.613),1.854,13.38,1.55,iron,.414);
   b.cyl(v(x,6.083,.784),.792,12.772,brass,12,.516,.653);
   b.cyl(v(x,5.896,1.436),.171,11.743,c,8,-.891);
   for(const h of [.112,1.471,3.611,8.64,10.628,11.479,12.264]){
     b.cyl(v(x,h,.669),1.069,.428,brass,8,.48);
     b.cyl(v(x,h+.183,.669),1.097,.097,gold,8,.558);
   }
   b.cyl(v(x,-.081,.34),1.523,2.164,slate,8,.379,1.284);
   b.rod(v(x,6.226,1),v(x,6.226,1.769),1.218,night,12,.222);
   b.hoop(v(x,6.226,1.742),axisZ,1.214,.104,gold,12,6,.62);
   crystal(b,v(x,6.251,1.936),.61,1.457,c);
 }
 return b;
}
function vault(land,s,length){
 const b=new Shape();
 const at=(j,d)=>v(radius*cos(j*PI/28),spring+radius*sin(j*PI/28),-d);
 for(let i=0;i<28;i++){
   const a=at(i,0),d=at(i+1,0);
   b.quad(a,d,at(i+1,length),at(i,length),i%2?night:iron,.283);
   for(const j of [i]){
     const accent=j%7===0;
     b.rod(a,at(j,length),accent?.473:.109,accent?brass:slate,7,.347);
   }
   if(i%4===1){
     const p=lerp(a,d,.5);p.x*=.982;p.y-=.231;
     b.rod(p,place(p,0,0,-length),.162,i%3?teal:gold,7,-.623);
   }
 }
 b.block(v(0,spring+radius+1.6,-length/2),42,2.968,length,iron,.322);
 for(const k of [-1,1]){
   b.block(v(19.42*k,17.361,-length/2),9.46,1.141,length,iron,.347);
   b.block(v(k*24.298,8.519,-length/2),1.55,19.942,length,night,.212);
 }
 land.props.put(fixed(b.geometry(),204),v(0,0,-s));
}
function wall(land,a,d,k){
 const b=new Shape();
 const at=(p,y)=>v(p.x,y,p.z);
 for(const [h,y,c] of [[floorY,1.056,slate],[1.056,14.269,night],[14.269,17.6,iron]]){
   b.quad(at(a,h),at(d,h),at(d,y),at(a,y),c,.31);
 }
 for(const [y,r,c] of [[.284,.399,brass],[.716,.131,ice],[1.071,.251,gold],
    [1.54,.137,teal],[11.197,.277,brass],[11.637,.123,gold],[12.078,.261,teal],[12.616,.321,copper]]){
   b.rod(at(a,y),at(d,y),r,c,8,c===ice?-.918:.426);
 }
 land.props.put(fixed(b.geometry()),v());
}
function bulkheads(land,plates){
 const at=(s,k)=>v(k*radius,0,-s);
 for(const k of [-1,1]){
   let last=-24;
   for(const p of plates){
     if(p.side!==k)continue;
     const a=p.at(-11.126),d=p.at(11.126);
     wall(land,at(last,k),at(p.s-19,k),k);
     wall(land,at(p.s-19,k),a,k);
     wall(land,d,at(p.s+16,k),k);
     last=p.s+16;
   }
   wall(land,at(last,k),at(432,k),k);
 }
}
export function shadows(land,draws){
 const floor=land.view.magitechFX.floor;
 const presence=Array.from({length:3},()=>new T.Vector4());
 const dye=Array.from({length:3},()=>v());
 floor.uniforms={...floor.uniforms,companion:{value:presence},enamel:{value:dye}};
 return ()=>{
   let i=0;
   for(const {pose,figure} of draws){
     const {p,fly,scaleOut}=pose;
     if(fly<=0||scaleOut>.999)continue;
     const color=figure.accent;
     dye[i].set((color>>16)/255,(color>>8&255)/255,(color&255)/255);
     presence[i++].set(p.x,p.y,p.z,fly*(1-scaleOut));
   }
   while(i<presence.length)presence[i++].w=0;
 };
}

export function* bore(land,plates){
 const floor=new Shape();
 floor.quad(v(-24,floorY,24),v(24,floorY,24),v(24,floorY,-432),v(-24,floorY,-432),iron,.225,axisY);
 floor.mesh(land.view.magitechFX.floor,land.ground).layers.set(1);
 yield;
 bulkheads(land,plates);
 for(let j=0;j<19;j++){
   vault(land,j*24-24,24);
   yield;
 }
 for(let j=-1;j<13;j++){
   const s=firstPlate+j*32+(j%2?7:17);
   const c=[ice,ice,pink,mint][Math.floor((s+10)/64)%4]??ice;
   const g=land.model('arch'+c,()=>arch(c));
   land.props.put(fixed(g),v(0,0,-s),v(expansion,rise,rise));
   for(const k of [-1,1])luminous(land,s,v(13.21*k*expansion,6.231*rise,2.3*rise-s),9.441,c,.83,1.41);
   yield;
 }
}
