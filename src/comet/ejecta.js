import {T,v,TAU,sin,cos,sqrt} from '../math.js';
import {tumble,fissures,release} from './path.js';
import {surface} from './crust.js';
import {tail} from './tails.js';

// Three instanced streams. The slow, tumbling solids and the fast spray
// are sampled at their actual release times, including on a direct jump
// into the middle of the flight. Accelerate the grains toward the tail.
const trajectory=`
 attribute vec4 origin,velocity,shape;
 uniform float passTime,space,mirrorPass;
 uniform vec3 coach,engine;
 varying float opacity;
 vec3 drift(float age){
   float wind=shape.w*shape.w;
   return vec3(1.,-.18,-.77)*(age*wind);
 }
 vec3 launch(float age){
   vec3 p=origin.xyz+age*(velocity.xyz+drift(age));
   float end=velocity.w;
   float live=smoothstep(0.,.09,age)*(1.-smoothstep(.71*end,end,age));
   opacity=live*smoothstep(.099,.704,space)*(1.-mirrorPass);
   return p;
 }
 float clearance(vec3 p,float size){
   vec3 f=engine-coach;
   vec3 q=p-coach-f*clamp(dot(p-coach,f)/max(1.,dot(f,f)),0.,1.);
   return smoothstep(2.8,7.2,length(q)-size);
 }
`;
export const chipV=`
 ${trajectory}
 varying vec3 local,P;
 varying vec2 kind;
 void main(){
   float age=passTime-origin.w;
   vec3 center=launch(age);
   float size=shape.x,seed=shape.w;
   opacity*=clearance(center,max(size,shape.y));
   if(opacity<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}
   vec3 axis=normalize(vec3(sin(seed*17.),cos(seed*31.),.41));
   float phase=seed*73.+age*(1.+seed*2.7)/(.65+.16*size);
   float s=sin(phase),c=cos(phase);
   local=position;
   float stony=1.-step(.5,shape.z);
   local.xz+=local.y*vec2(.132*seed,-.18)*(.46+stony);
   local*=1.+(.071+.18*stony)*sin(dot(position,axis)*18.+seed);
   vec3 p=local*vec3(size,shape.y,size*(.52+.42*stony+.191*seed));
   p=p*c+cross(axis,p)*s+axis*dot(axis,p)*(1.-c);
   P=(modelMatrix*vec4(center+p,1.)).xyz;
   kind=shape.zw;
   opacity*=smoothstep(5.,14.,length(P-cameraPosition)-size);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export const chipF=`
 uniform sampler2D grain;
 varying vec3 local,P;
 varying vec2 kind;
 varying float opacity;
 void main(){
   vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
   vec2 st=local.xy*.183+local.z*vec2(.076,-.112)+kind.y;
   vec4 noise=texture2D(grain,st);
   vec4 flecks=texture2D(grain,st*3.71+noise.ra*.083);
   float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
   float key=max(0.,dot(n,normalize(vec3(-.65,.58,.56))));
   float cold=max(0.,dot(n,normalize(vec3(.86,.14,-.33))));
   vec3 c;
   if(kind.x<.5){
     c=vec3(.09,.106,.172)+vec3(.574,.413,.334)*key+vec3(.071,.351,.569)*cold;
     c*=.248+noise.r*.64+noise.g*.46+flecks.g*.48;
     c+=vec3(.16,.7,.95)*smoothstep(.728,.92,noise.a*.6+flecks.r*.57);
     c+=rim*vec3(.44,.71,.91)+.27*smoothstep(.82,.95,noise.g);
   }else{
     vec3 ice=mix(vec3(.092,.35,1.),vec3(.028,.856,.861),fract(kind.y*3.1));
     if(kind.x>1.5)ice=mix(vec3(.974,.28,.126),vec3(1.,.674,.312),fract(kind.y*6.1));
     // The cleavages seen through adjacent faces slide past one another
     // as the shard tumbles. Keep the thin, frosted edges light.
     vec3 p=local+.38*refract(-v,n,.725);
     float line=p.y-.51*p.x+.33*p.z+.081*noise.g;
     float f=abs(fract(line*1.7)-.5);
     float frost=1.-smoothstep(.0,.038+fwidth(f),f);
     vec3 reflected=reflect(-v,n);
     float flash=pow(max(0.,dot(reflected,normalize(vec3(-.42,.66,.64)))),12.);
     c=ice*(.37+.52*cold+.43*noise.a+.21*flecks.r+.14*sin(13.*line));
     c+=vec3(.86,.929,1.)*(.62*key*key+.23*rim+.97*flash);
     c+=mix(ice,vec3(1.),.61)*(.27*pow(abs(local.y),5.)+(.14+.32*noise.g)*frost);
     c+=.27*smoothstep(.722,.93,flecks.g)*noise.r;
   }
   if(opacity<.008)discard;
   gl_FragColor=vec4(c,opacity);
 }
`;

export const sprayV=`
 ${trajectory}
 uniform vec2 resolution;
 varying vec2 coord;
 varying vec3 colour;
 varying vec2 info;
 void main(){
   float age=passTime-origin.w;
   vec3 center=launch(age);
   vec4 eye=modelViewMatrix*vec4(center,1.);
   float d=-eye.z;
   float seed=shape.w;
   float f=shape.z;
   float cover=smoothstep(1.5,8.,d)*(1.-smoothstep(242.,464.,d));
   opacity*=cover*clearance(center,.5);
   if(opacity<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}
   coord=position.xy;
   if(f>3.5){
     // A short streamer follows the actual trajectory of the larger
     // ejected shards, ending exactly at the tumbling solid.
     float u=.5+.5*coord.y;
     float dt=u*min(max(age,0.),shape.y);
     vec3 vel=mat3(modelViewMatrix)*(velocity.xyz+drift(2.*age-dt));
     vec2 ray=vel.xy+eye.xy*vel.z/max(1.,d);
     vec2 side=normalize(vec2(ray.y,-ray.x)+.0001);
     eye.xyz-=vel*dt;
     eye.xy+=side*coord.x*shape.x*(.64+1.82*u);
     info=vec2(2.,seed-.83*age);
     colour=f>5.5?vec3(1.,.58,.191):vec3(.286,.789,1.);
     opacity*=.52*(1.-u)*(1.-u)*smoothstep(9.,26.,d);
   }else if(f>2.5){
     float r=shape.x*(.582+.81*max(0.,age));
     eye.xy+=coord*r;
     opacity*=shape.y*smoothstep(.43,2.02,d/r);
     info=vec2(1.,seed+age*.18);
     colour=mix(vec3(.074,.482,1.),vec3(.26,1.,.93),fract(seed*4.16));
   }else{
     float glint=pow(.5+.5*sin(18.*seed+passTime*(4.+4.4*seed)),9.);
     float radius=shape.x*(.82+glint*.894);
     float size=max(radius,d*1.26/resolution.y);
     vec3 vel=mat3(modelViewMatrix)*(velocity.xyz+2.*drift(age));
     vec2 ray=vel.xy+eye.xy*vel.z/max(1.,d);
     vec2 axis=normalize(ray+.0001);
     vec2 side=vec2(-axis.y,axis.x);
     eye.xy+=side*coord.x*size+axis*coord.y*(size+min(3.2,length(ray)*shape.y));
     vec3 c=mix(vec3(.264,.623,1.),vec3(.39,1.,.94),step(.5,f));
     if(f>1.5)c=vec3(1.,.557,.216);
     colour=mix(c,vec3(1.),.186+.53*glint);
     info=vec2(0.,glint);
     opacity*=min(1.,1.84*radius/size)*(.68+.59*glint);
   }
   gl_Position=projectionMatrix*eye;
 }
`;
export const sprayF=`
 uniform sampler2D grain;
 varying float opacity;
 varying vec2 coord;
 varying vec3 colour;
 varying vec2 info;
 void main(){
   float r2=dot(coord,coord);
   float a=1.-smoothstep(.07,1.,r2);
   if(info.x>1.5){
     vec4 jet=texture2D(grain,vec2(coord.x*.264,coord.y*.092+info.y));
     a=exp(-6.*coord.x*coord.x)*(.32+jet.r*jet.g);
   }else if(info.x>.5){
     vec2 p=coord*.22+info.y;
     vec4 steam=texture2D(grain,p*.56);
     vec4 smoke=texture2D(grain,p+steam.ra*.153);
     a*=smoothstep(.22,1.,.94*smoke.r+.391*steam.a+.11*smoke.g-.27*r2);
   }else{
     float sparkle=exp(-62.*abs(coord.x*coord.y));
     a*=.39+.93*exp(-5.*r2)+.84*info.y*sparkle;
   }
   gl_FragColor=vec4(colour,a*opacity);
 }
`;

function fragment(g,stone){
 // Unequal, rotated rings with sharp slanted end planes. Short squat
 // chunks expose dark rock, longer slivers catch the sun like prisms.
 const points=[-.16,-1,.12,.22,1,-.18],indices=[];
 const n=stone?7:5;
 for(let ring=0;ring<4;ring++)for(let j=0;j<n;j++){
   const a=TAU*j/n+(stone?.38:.041)*ring;
   const r=[.523,1,.89,.548][ring]+.123*sin(a*3.4+ring);
   const y=[-.782,-.37,.45,.77][ring]+.14*sin(a);
   points.push(r*cos(a),y,r*sin(a));
   const l=2+n*ring+j,m=2+n*ring+(j+1)%n;
   if(ring===0)indices.push(0,l,m);
   if(ring===3)indices.push(1,m,l);
   else indices.push(l,l+n,m,m,l+n,m+n);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setIndex(indices);
}
class Swarm{
 constructor(){
   this.start=[];this.motion=[];this.shape=[];
 }
 add(p,when,speed,life,r,l,kind,seed){
   this.start.push(p.x,p.y,p.z,when);
   this.motion.push(speed.x,speed.y,speed.z,life);
   this.shape.push(r,l,kind,seed);
 }
 mesh(parent,mat,stone){
   const g=new T.InstancedBufferGeometry();
   if(stone===undefined){
     g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
     g.setIndex([0,1,2,0,2,3]);
   }else fragment(g,stone);
   for(const [name,data] of [['origin',this.start],['velocity',this.motion],['shape',this.shape]])
     g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),4));
   g.instanceCount=this.start.length/4;
   const mesh=new T.Mesh(g,mat);
   mesh.renderOrder=stone===undefined?14:8;
   mesh.frustumCulled=false;
   parent.add(mesh);
 }
}
export function* ejecta(pass,head){
 const rand=pass.rand,rock=new Swarm(),ice=new Swarm(),spray=new Swarm();
 const scatter=r=>v(rand(-r,r),rand(-r,r),rand(-r,r));
 function cast(i,p,t,velocity,life,kind,factor=1){
   const seed=rand(.53,3.24);
   if(i%21===0){
     const size=factor*(.21+rand()**2*1.64);
     if(kind===0)rock.add(p,t,velocity,life,size,size*rand(.63,1.38),0,seed);
     else ice.add(p,t,velocity,life,size*.56,size*rand(.94,2.18),kind,seed);
     if(size>.92)spray.add(p,t,velocity,life,size,kind===0?.216:.348,4+kind,seed);
   }else{
     const size=factor*(.048+rand()**3*.31);
     spray.add(p,t,velocity,life,size,rand(.0006,.014),kind,seed);
   }
 }
 // First the solid plugs break free, followed by three widening cones
 // of shale, frozen splinters, vapour and reflective dust.
 for(const vent of fissures){
   const start=surface(vent.x,vent.angle),when=release(vent);
   for(let i=0;i<1680;i++){
     const birth=when+rand()**2*.644;
     const p=start.clone().applyQuaternion(tumble(birth)).add(scatter(2.13));
     const speed=v(...vent.jet).multiplyScalar(rand(.51,1.86)).add(scatter(rand(3,29)));
     if(i%32===1)spray.add(p,birth,speed,.91,rand(1.8,8.37),.152,3,rand());
     else cast(i,p,birth,speed,rand(1.24,2.4),rand.pick([0,0,1,1,2]),1.27);
   }
   yield;
 }
 // A low, continuous shower at the limb makes it possible to see the
 // rotation before the first fault opens.
 for(let i=0;i<5410;i++){
   const birth=rand(-6.27,1.85);
   const p=surface(rand(-1,1),rand(0,TAU)).applyQuaternion(tumble(birth));
   const speed=p.clone().setLength(rand(5,29)).add(scatter(5.72));
   if(i%28===1)spray.add(p,birth,speed,rand(1.28,2.94),rand(4,12),.156,3,rand());
   else cast(i,p,birth,speed,rand(2.14,5.35),rand.pick([0,1,1,2]));
   if(i%1300===1299)yield;
 }
 // Earlier outgassing has left rubble far ahead of the head. As the
 // train overtakes the nucleus, the line dives through this older fan.
 for(let i=0;i<7030;i++){
   const dust=rand()<.86,d=rand(24,284);
   const p=tail(d,dust).add(scatter(dust?21+d*.18:9+d*.09));
   const velocity=v(rand(9,29),dust?-.082*d:8,-rand(6,17)).add(scatter(6.8));
   const age=rand(3.79,5.54),seed=rand(.13,.649);
   p.addScaledVector(velocity,-age).addScaledVector(v(1,-.18,-.77),-(age*age*seed*seed));
   const kind=dust?rand.pick([0,0,1,1,2,2,2]):1;
   if(i%23===0){
     const r=rand(.37,1.84);
     if(kind===0)rock.add(p,-age,velocity,12,r,r*rand(.86,1.26),kind,seed);
     else ice.add(p,-age,velocity,12,r*.49,r*1.21,kind,seed);
   }else spray.add(p,-age,velocity,12,.084+rand()**3*.272,rand(.001,.012),kind,seed);
   if(i%1500===1499)yield;
 }
 rock.mesh(head,pass.comet.chip,true);
 ice.mesh(head,pass.comet.chip,false);
 spray.mesh(head,pass.comet.spray);
 pass.animate((t,state)=>{
   const {coach,engine}=pass.comet.chip.uniforms;
   coach.value.copy(pass.at(state.raw,0,2.36)).sub(head.position);
   engine.value.copy(pass.at(state.raw+39,0,2.66)).sub(head.position);
 });
}
