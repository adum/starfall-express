import {T,v,axisY,sin,cos,PI,TAU,sqrt,hash,rng,place,mix,clamp,smooth,mod,windowed,lerp,dir,blend,max,min,floor} from './math.js';

import {mawShift} from './maw-line.js';
import {rumbleShift} from './rumble-line.js';
import {pianoShift} from './piano-line.js';
import {valeShift} from './voxel-line.js';
import {galeShift} from './gale-line.js';
import {duneShift} from './dune-line.js';
import {worksShift} from './works-road.js';
import {lockShift} from './wick-route.js';
import {hallShift} from './meridian-base.js';
import {passShift,lee} from './drifts.js';
import {atmosphere} from './weather.js';
import {material} from './render.js';

const vert=`
 attribute vec4 params;
 attribute vec4 rgba;
 attribute float spark;
 varying vec2 p;
 varying vec4 dye;
 varying float seed;
 void main(){
   vec4 pt=viewMatrix*vec4(position,1.);
   float c=cos(params.z),s=sin(params.z);
   pt.xy+=mat2(c,s,-s,c)*(uv-.5)*params.xy;
   gl_Position=projectionMatrix*pt;
   p=uv*2.-1.;
   seed=params.w;dye=rgba;
 }
`;
const steam=`
 ${atmosphere}
 varying vec2 p;
 varying vec4 dye;
 varying float seed;
 void main(){
   if(biome==21.&&seed>8.){
     vec2 q=vec2(abs(p.x),p.y)*1.19;
     q.y+=.28-.63*sqrt(q.x);
     float r=length(q);
     float rim=smoothstep(.61,.85,r);
     float sparkle=1.-smoothstep(.073,.17,length(p-vec2(-.37,.38)));
     vec3 c=mix(dye.rgb,vec3(1.,.92,.84),.72*rim+sparkle);
     gl_FragColor=vec4(c,dye.a*(.71+.26*rim)*(1.-smoothstep(.86,.93,r)));
     return;
   }
   if((biome==0.||biome==21.||biome==29.)&&seed>2.){
     float l=length(p);
     if(l>1.)discard;
     float arc=1.-smoothstep(.014,.117,abs(l-.891));
     vec3 soap=.67+.33*cos(p.y*2.6+p.x*1.67+seed+vec3(2.,4.,0.));
     float spot=1.-smoothstep(.08,.24,length(p-vec2(-.34,.56)));
     spot+=1.-smoothstep(.064,.102,length(p-vec2(-.518,.273)));
     vec3 c=mix(dye.rgb*.66+soap*.404,vec3(1.),spot);
     if(biome==21.&&seed>5.){
       c+=vec3(.39,.35,.26)*arc+.23*soap*l;
       c+=.54*exp(-142.*dot(p-vec2(.49,-.54),p-vec2(.49,-.54)));
     }
     gl_FragColor=vec4(c,dye.a*sat(spot+.73*arc+.28*l*l+.11)*(1.-smoothstep(.954,1.,l)));return;
   }
   vec2 st=p*.072+vec2(seed*9.23,now*.023);
   float r=length(p);
   vec4 a=texture2D(grain,st);
   float s=r+(a.x-.53)*.53+.12*(a.g-.53);
   float alpha=(1.-smoothstep(.45,.94,s))*(.65+.35*a.a);
   float light=sat(.57+.26*(p.y-p.x)+.53*(a.r-.5));
   vec3 c=mix(cloudLow,cloudHigh,light);
   c=mix(c,dye.rgb,.21+.47*light);
   if(biome==33.&&high<.99&&seed>2.){
     c=dye.rgb*(.695+.498*light);
     alpha*=.66+.56*texture2D(grain,st*2.69).a;
   }
   if(biome==28.&&high<.99){
     float grit=texture2D(grain,st*2.38).a;
     c=dye.rgb*(.65+.61*light);
     alpha*=smoothstep(0.,.71,grit+.137);
   }
   if(biome==26.&&high<.99){
     vec3 soot=seed>2.?dye.rgb:cloudHigh;
     c=mix(c,soot*(.68+.48*light),1.-high);
     alpha*=1.-smoothstep(.62,1.,r);
   }
   if(seed>1.88&&biome==13.){
     float fray=s+(a.a-.58)*.39+.103*(a.g-.5);
     alpha=(1.-smoothstep(.248,.978,fray))*(.43+.772*a.a);
     c=mix(dye.rgb,vec3(.811,.928,1.),.167)*(.681+.479*light);
     c+=vec3(.145,.156,.146)*smoothstep(.57,.89,fray);
     c*=mix(vec3(1.),vec3(.724,.814,.96),smoothstep(.62,.978,night));
   }
   gl_FragColor=vec4(c,dye.a*alpha);
 }
`;
const lamp=`
 varying vec2 p;
 varying vec4 dye;
 varying float seed;
 void main(){
   float r=length(p);
   float shaft=exp(-abs(p.x*p.y)*53.)*max(0.,1.-r);
   float disc=exp(-r*r*6.)*.276+exp(-r*7.);
   float core=exp(-r*r*74.);
   float falloff=(disc+core*.62+seed*shaft)*clamp(1.-r*r,0.,1.);
   gl_FragColor=vec4(dye.rgb,falloff*dye.a);
 }
`;
export class Motes {
 constructor(view,n,glow=true,order=30){
   let geo=this.geo=new T.BufferGeometry(),index=[],corners=[];
   this.props={};
   for(let [name,num] of [['position',3],['params',4],['rgba',4]]){
     let arr=new T.BufferAttribute(new Float32Array(n*4*num),num);
     arr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,arr);this.props[name]=arr;
   }
   for(let i=0;i<n;i++){
     let j=i*4;index.push(j,j+1,j+2,j,j+2,j+3);
     corners.push(0,0,1,0,1,1,0,1);
   }
   geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2));geo.setIndex(index);
   const mat=material(view.u,vert,glow?lamp:steam,{blending:glow?T.AdditiveBlending:T.NormalBlending,transparent:true,depthWrite:false,forceSinglePass:true});
   this.mesh=new T.Mesh(geo,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=order;
   view.misc.add(this.mesh);this.count=0;this.cap=n;
 }
 add(p,w,h,col,alpha,seed=0,turn=0){
   if(this.count>=this.cap||alpha<.001)return;
   const n=this.count++*4;
   let r=(col>>16)/255,g=(col>>8&255)/255,b=(col&255)/255;
   for(let i=n;i<n+4;i++){
     this.props.position.setXYZ(i,p.x,p.y,p.z);
     this.props.params.setXYZW(i,w,h,turn,seed);
     this.props.rgba.setXYZW(i,r,g,b,alpha);
   }
 }
 emit(){
   this.mesh.visible=this.count>0;
   for(let a of Object.values(this.props)){
     a.clearUpdateRanges();a.addUpdateRange(0,this.count*4*a.itemSize);a.needsUpdate=true;
   }
   this.geo.setDrawRange(0,this.count*6);this.count=0;
 }
}
export class Atmospherics {
 constructor(view){
   this.view=view;
   this.steam=new Motes(view,224,false,20);
   this.lights=new Motes(view,700,true,33);
 }
 train(route,state,stock){
   const {age,world,t,s,seal,high}=state;
   // Sample the position of the chimney at emission, so the vapour is left
   // drifting over the curve. The last puffs escape before the canopy meets.
   if(age<22.4&&!route.petri&&!route.reef&&!route.sun&&!route.moon&&!route.junction&&!route.laundry){
     let rate=7.3,k=floor(t*rate);
     for(let j=0;j<19;j++){
       const id=k-j,a=t-id/rate;
       const amount=smooth(18.309,17.708,age-a)*(world===0?1:smooth(4.021,4.748,age-a));
       let alpha=amount*(1-smooth(.58,2.47,a));
       if(alpha<.01)continue;
       let n=hash(id,1),r=hash(id,2);
       const tunnel=route.blizzard?lee(s+35.17):0;
       alpha*=1-.69*tunnel;
       if(route.embers)alpha*=.4;
       if(route.castle)alpha*=.36;
       if(route.jungle)alpha*=.28;
       if(route.caverns)alpha*=.17;
       if(route.library||route.magitech)alpha*=.13;
       if(route.arcade)alpha*=.073;
       if(route.mountain)alpha*=.5;
       if(route.canyon)alpha*=.43;
       if(route.oilfield)alpha*=.28;
       if(route.maw)alpha*=.46*smooth(11.73,10.58,age-a);
       if(route.rumble)alpha*=.25;
       if(route.piano)alpha*=.3-.21*windowed(7.4,9.5,15.3,16.4,age);
       if(route.vale)alpha*=.61-.408*windowed(4.33,5.44,15.11,17.017,age);
       if(route.squall)alpha*=.34;
       if(route.dunes)alpha*=.42-.245*windowed(9.13,10.41,16.19,18.448,age);
       if(route.bella)alpha*=1-.722*windowed(8.29,9.41,16.63,17.993,age)-.347*windowed(2.743,3.879,6.721,7.79,age);
       let f=route.frame(s+35.17-a*(12.07+n*.68)+(route.maw?mawShift(age-a)-mawShift(age):route.rumble?rumbleShift(age-a)-rumbleShift(age):route.piano?pianoShift(age-a)-pianoShift(age):route.vale?valeShift(age-a)-valeShift(age):route.squall?galeShift(age-a)-galeShift(age):route.dunes?duneShift(age-a)-duneShift(age):route.blizzard?passShift(age-a)-passShift(age):route.station?hallShift(age-a)-hallShift(age):route.works?worksShift(age-a)-worksShift(age):route.sewer?lockShift(age-a)-lockShift(age):0));
       let p=f.xyz(a*(-1.742+(r-.5)*1.81),5.18+a*(4.987+n*.63)+.185*sin(id*.83));
       if(route.station){
         const puff=windowed(3.934,5.31,10.615,12.051,age);
         p.x-=a*(2.216+2.597*puff);p.y-=a*(.477+.68*puff);
         alpha*=.926-.158*puff;
       }
       if(route.squall){
         p.x+=a*(2.86+5.72*this.view.u.squall.value.z);p.y-=a*1.77;
         alpha*=.732;
       }
       if(route.atlantic){
         p.x+=a*5.754;p.z-=1.421*a;
         alpha*=.812;
       }
       if(route.blizzard)p.addScaledVector(f.r,-a*(2.94+this.view.u.winter.value.x*3.758));
       let w=.972+a*(2.53+r*.463);
       this.steam.add(p,w,w*(.85+.15*n),0xfffde4,alpha*.886,n,(r-.5)*.49);
       this.steam.add(place(p,.48*a,a*.56,.37),w*.69,w*.77,0xffefce,alpha*.42,r,a*.19);
     }
   }
   for(let k of [-1,1]){
     let p=v(1.205*k,1.864,4.908);
     stock.groups[0].localToWorld(p);
     this.lights.add(p,1.039,1.039,0xff2626,.563+.23*high,.42);
     this.lights.add(p,.44,.44,0xff7736,.83,.1);
   }
   let p=v(0,2.63,-5.69);stock.groups[3].localToWorld(p);
   this.lights.add(p,4.4,4.4,0xffbe4a,.57+.41*high,.13);
 }
 update(route,state,stock,world,capsule,transit){
   this.train(route,state,stock);
   stock.saloon.lights(this.lights,this.view.camera.position);
   capsule.flares(this.lights,this.steam,state);
   transit.lights(this.lights,state);
   if(world.particles)world.particles(state,this.lights,this.steam);
   this.steam.emit();this.lights.emit();
 }
}
