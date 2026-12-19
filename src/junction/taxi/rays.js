import {v,PI,TAU,abs,min,exp,smooth,sin,cos,mix,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,tube,steps,both,pose,join,density} from '../form.js';
import {flex} from '../flex.js';
import {pearl,aqua,honey,lemon} from '../kit.js';

export const liveries=[
 [0x6d155b,0xe81d53,0xff8246,0xffb450],
 [0x22286d,0x4945bd,0x1e9bc9,0x19ecdb],
 [0x501d87,0x9929a7,0xf97cac,0xffd96a]
];
const half=12.2;
const ribs=44;

// Section through the mantle, from the snout around the trailing edge.
// There is no hinge seam. Spots, light strips and fins all run over
// the same surface and roll up and down with each travelling wave.
export function ray(x,a,r=0){
 const s=min(1,abs(x)/half);
 const lead=4.52-3.85*s*s-4.464*s**1.61;
 const aft=-6.052+5.08*s**.91-2.822*s**4;
 const h=(1.687*exp(-10.42*s*s)+.237)*smooth(1.003,.94,s);
 const arch=.169*sin(PI*s)-.177*s;
 const y=arch+h*sin(a)*(.965+.142*cos(a));
 return v(x,y+r*sin(a),mix(aft,lead,.5+.5*cos(a))+r*cos(a));
}
function mantle(i){
 const b=new Shape(),[shadow,coat,bright,tip]=liveries[i];
 const n=i?40:64,k=i?20:32;
 skin(b,density(k),density(n),(u,t)=>ray(half*(2*t-1),u*TAU),(u,t,p)=>{
   const a=u*TAU,s=abs(p.x)/half;
   const belt=.114*sin(17.071*s+3.616*a);
   const ventral=blend(pearl,tip,.317*s);
   const shade=blend(shadow,coat,smooth(.93,-.081,s+.231*cos(a*2.7)));
   const edge=blend(shade,bright,smooth(1.331,.067,a+belt));
   const back=blend(edge,tip,smooth(.839,1.01,s));
   return blend(back,ventral,smooth(.032,-.312,sin(a)));
 },.431,true);
 for(const j of both){
   const at=(s,a,h=.032)=>ray(s*j*half,a,h);
   const count=i?18:27;
   tube(b,steps(count,t=>at(.302+.672*t,.161+.071*cos(7.43*t))),
     t=>.041+.054*sin(t*PI),tip,-.644,6);
   // Broad bands, then finer white dashes, like a reef fish.
   for(let k=0;k<3;k++){
     const ridge=(u,t)=>{
       const s=.311+.136*k+.059*u+.317*t;
       return at(s,.497+.531*k+1.237*t,.031);
     };
     skin(b,4,10,ridge,k===1?bright:shadow,.32);
     tube(b,steps(10,t=>ridge(.929,t)),.036,k===1?honey:aqua,-.612,5);
   }
   for(let k=0;k<9;k++){
     const s=.289+.069*k,a=2.49+.286*sin(3.147*k+.617);
     const p=at(s,a),r=(k%2?.146:.233)*(1-.297*s);
     b.orb(p,r,r*.579,r,k%2?aqua:lemon,7,4,-.757);
   }
 }
 const flat=new Shape();
 join(flat,b,pose(v(0,0,-half),PI/2));
 return flat;
}

export function rayWings(station,i){
 const {view,land}=station;
 const wing=flex(mantle(i),view.surface,land.ground,half*2,ribs);
 const step=2*half/ribs,n=ribs/2;
 const frame=Array.from({length:ribs+1},()=>({x:0,y:0,angle:0}));
 const transverse=pose(v(),-PI/2);
 const tips=[v(),v()];
 function fold(q){
   wing.mesh.visible=!!q;
   if(!q)return;
   const {gait,phase,greet,m,p,size}=q;
   const swing=.328+.488*gait+.226*greet;
   for(const j of both){
     let x=0,y=0;
     for(let k=1;k<=n;k++){
       const u=k/n;
       const amplitude=smooth(.216,.84,u);
       const theta=(.319+swing*sin(phase-3.442*u-.139*j))*amplitude;
       const bone=frame[n+k*j];
       const slope=(theta+j*frame[n+(k-1)*j].angle)*.5;
       x+=step*cos(slope);y+=step*sin(slope);
       bone.x=j*x;bone.y=y;bone.angle=theta*j;
     }
     tips[(j+1)/2].set(j*x,y,-3.794).applyMatrix4(m);
   }
   wing.update((s,k)=>{
     const {x,y,angle}=frame[k];
     return m.clone().multiply(pose(v(x,y),0,0,angle)).multiply(transverse);
   },p,14.629*size);
 }
 return {fold,tips};
}
