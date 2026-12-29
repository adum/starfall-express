import {v,rng,PI,TAU,sin,cos,abs,max,min,tint} from '../math.js';
import {Shape,Instances} from '../shape.js';
import {rapids} from './river.js';
import {river,breadth,spans,waterline} from './valley.js';

const vs=`
 attribute vec4 ink;
 uniform mat4 shadowMatrix;
 varying vec3 P,N,shade,paint;
 void main(){
   vec4 pt=vec4(position,1.);
   N=normal;
   #ifdef USE_INSTANCING
     pt=instanceMatrix*pt;
     mat3 m=mat3(instanceMatrix);
     N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
   #endif
   P=pt.xyz;
   paint=ink.rgb;
   shade=(shadowMatrix*pt).xyz;
   gl_Position=projectionMatrix*viewMatrix*pt;
 }
`;

const fs=`
 uniform sampler2D cliff,talus,fissures;
 varying vec3 P,N,shade,paint;
 void main(){
   vec3 n=normalize(N);
   if(dot(n,cameraPosition-P)<0.)n=-n;
   vec2 uv=vec2((abs(n.x)>abs(n.z)?P.z:P.x),P.y)*vec2(.134,.262);
   vec3 plate=texture2D(cliff,uv).rgb;
   #ifndef MASONRY
     vec3 soil=texture2D(talus,P.xz*.283).rgb;
   #else
     // Crushed stone between sleepers, weathered concrete on the piers.
     vec3 soil=texture2D(talus,P.xz*.72).rgb;
   #endif
   vec2 bump=texture2D(fissures,uv).rg-.5;
   float flatness=smoothstep(.42,.92,n.y);
   n=normalize(n+mix(vec3(bump.x*.479,bump.y,bump.x),soil-.47,flatness)*.71);
   float nl=max(dot(n,lightDir),0.);
   float key=shadow(shade,nl,P);
   vec3 light=ambient*(.57+.198*n.y)+vec3(.103,.057,.045);
   light+=direct*(.79*nl+.118)*key;
   float strata=mix(.286+1.713*plate.g,.17+1.75*soil.g,flatness);
   #ifdef MASONRY
     float speckle=texture2D(grain,P.xz*1.45).a;
     float seam=smoothstep(.433,.5,abs(fract(P.y*1.47)-.5));
     float slab=.822+.41*plate.g-.105*seam;
     strata=mix(slab,(2.39*soil.g+.56*speckle-.129),flatness);
   #endif
   float wet=smoothstep(sea,sea+.44,P.y);
   vec3 c=paint*strata*light*(.42+.58*wet);
   gl_FragColor=vec4(fogged(c,P),1.);
 }
`;
export const rubble={vs,fs};
export const masonry={vs,fs:'\n#define MASONRY\n'+fs};

function block(seed,small){
 const r=rng(seed),b=new Shape();
 const sides=small?5:8,points=[];
 const color=r.pick(small?[0x845549,0xba8058,0xcc966e,0x66483c,0x966955]:
   [0x944933,0xb76741,0xad694d,0xb3714e,0x98513b,0xc78159]);
 const arch=r(.59,.87),d=r(-.14,.14),l=r(-.235,.235);
 const corners=small?[-.63,.22,.68]:[-.98,-.08,.49,.706];
 for(let i=0;i<sides;i++){
   const t=(i+r(-.184,.184))*TAU/sides,s=r(.745,1.18);
   const square=k=>Math.sign(k)*Math.pow(abs(k),arch)*s;
   points.push([square(cos(t)),square(sin(t))]);
 }
 let prev;
 for(let i=0;i<corners.length;i++){
   const y=corners[i];
   const curr=points.map(([x,z])=>{
     const reduce=r(.86,1.03)*(i===corners.length-1?r(.53,.86):i===0?.89:1);
     return v(x*reduce+d*y,y+r(-.058,.058)+l*x,z*reduce);
   });
   if(prev){
     for(let k=0;k<sides;k++){
       const next=(k+1)%sides,base=i===1?.64:i===2?.89:1;
       b.quad(prev[k],prev[next],curr[next],curr[k],tint(color,base*r(.69,.92)),0,null,tint(color,base*r(1.03,1.24)));
     }
   }else b.cap(curr,tint(color,.48));
   prev=curr;
 }
 b.cap(prev,tint(color,r(.989,1.29)),0,true);
 return b;
}

export function* rockfall(land){
 const {route,elevation:height,view}=land;
 const r=rng(2303),pool=new Instances(land.ground,view.canyonFX.rubble);
 const shapes=Array.from({length:16},(_,i)=>{
   const geo=block(141+i,i<7).geometry();
   geo.userData.cull=[0,i<7?137:405];
   return geo;
 });
 function stone(x,t,size,yaw,stretch=1,anchor=null,roll=0){
   const h=anchor??height(x,t);
   if(anchor===null){
     const dx=height(x+.45,t)-height(x-.45,t);
     const dz=height(x,t+.45)-height(x,t-.45);
     if(dx*dx+dz*dz>1.28)return;
     const lane=route.atZ(-t);
     if(abs(lane.x-x)<2.12+size*1.41&&size>.38)return;
   }
   // Seat broad slabs against the *downslope* edge too. A flat patch
   // at the centre can be a very narrow shelf on the edge of the cut.
   let drop=0;
   if(anchor===null&&size>.295){
     const d=size*1.04;
     const low=min(height(x+d,t),height(x-d,t),height(x,t+d),height(x,t-d));
     drop=.63*max(0,h-low-.17*size);
   }
   const p=v(x,h-size*(anchor===null?.28:.194)-drop,-t);
   const geo=shapes[size<.69?r.int(0,6):r.int(7,15)];
   const scale=v(size*stretch,size*r(.53,1.06),size*r(.67,1.1)),pitch=r(-.166,.166);
   if(drop<size*.46)pool.put(geo,p,scale,yaw,roll,pitch);
 }
 // Talus fans accumulate at the mouths of side canyons. A few of the
 // largest fragments are submerged, with just their tops in the rapids.
 for(let t=-118;t<615;t+=r(.87,2.7)){
   const side=r.sign(),center=river(t),width=breadth(t);
   const x=center+side*width*r(.88,1.17);
   const size=r(.29,1.65);
   for(let i=0;i<5;i++){
     const dx=x+r(-1,1)*size,dt=t+r(-1.08,1.08)*size;
     const h=height(dx,dt);
     if(h<waterline-1.31||h>waterline+5)continue;
     stone(dx,dt,i?size*r(.21,.685):size,r(0,PI),r(.72,1.65),max(waterline-.51,h));
   }
   if(t%25<2)yield;
 }
 for(const t of rapids){
   for(let j=0;j<15;j++){
     const f=t+r(-3,4.86),x=river(f)+breadth(f)*r.sign()*r(.493,.958);
     stone(x,f,r(.34,1.34),r(0,TAU),r(.72,1.33),waterline-r(.02,.23));
   }
 }
 yield;
 // Clusters on ledges and at the rail cut. Break up the berm with
 // occasional sheets still loosely attached to the wall.
 for(let i=0;i<375;i++){
   const s=r(-100,474),f=route.frame(s),side=r.sign();
   const edge=side*r(5.8,32),p=f.xyz(edge),maxSize=min((abs(edge)-3.9)*.43,3.3);
   const size=maxSize*r(.135,.686);
   const h=height(p.x,-p.z);
   if(h<waterline+.62||h>f.p.y+17||spans.some(([a,z])=>s>a&&s<z&&abs(edge)<7))continue;
   const a=Math.atan2(f.r.x,f.r.z)+r(-.68,.68);
   for(let k=0;k<6;k++){
     const q=f.xyz(edge+r(-1.12,1.12)*size,0,r(-2,2)*size);
     const z=k===0?size:size*r(.15,.65);
     stone(q.x,-q.z,z,a+r(-.37,.37),r(1.01,1.87),null,r(-.32,.32));
   }
   if(i%32===0)yield;
 }
 for(let i=0;i<510;i++){
   const s=r(-99,465),f=route.frame(s);
   if(spans.some(([a,z])=>s>a-2&&s<z+2))continue;
   const x=r.sign()*r(2.062,5.1),size=r(.086,.527);
   for(let j=0;j<6;j++){
     const p=f.xyz(x+r(-.239,.239),0,r(-1.05,1.05));
     stone(p.x,-p.z,j?size*r(.199,.589):size,r(0,TAU),r(.692,1.22));
   }
   if(!(i%50))yield;
 }
 pool.finish();
}
