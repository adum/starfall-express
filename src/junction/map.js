import {T,axisY,TAU,max,ceil,cos,sin,lerp,cross,dir} from '../math.js';
import {arc,point} from './form.js';
import {aqua,lemon,lilac,lime} from './kit.js';

// Distances increase northwards (-Z). The station has two main islands
// between the ordinary railway and the wide-gauge visiting services.
export const level=1.06,lip=4.14,edge=17.28;
export const center=216;
export const services={
 tide:{number:1,name:'PELAGO',color:aqua,body:0x017bba},
 hive:{number:2,name:'VESPA',color:lemon,body:0xe9920b},
 bloom:{number:3,name:'FLORIS',color:0xff95cd,body:0xe12e72},
 march:{number:4,name:'BASALT',color:lilac,body:0x7a46be},
 halo:{number:5,name:'ORBIT',color:lime,body:0x19884b},
 kite:{number:6,name:'KITE',color:0xff895f,body:0xcb3038}
};

// Convert a chain of Bezier curves to a distance table. Cars, rail joints,
// supports and gate centres all read from the same alignment in metres.
// Each segment is either a straight or two handles and an end point.
export function alignment(origin,...segments){
 let p=point(...origin);
 const marks=[{p,s:0}],joints=[0];
 let length=0;
 for(const ends of segments){
   const line=ends.length===3&&typeof ends[0]==='number';
   const a=p,z=line?point(...ends):point(...ends[2]);
   const path=line?t=>lerp(a,z,t):arc(a,point(...ends[0]),point(...ends[1]),z);
   const n=line?1:max(32,ceil(a.distanceTo(z)*1.72));
   for(let j=1;j<=n;j++){
     const q=path(j/n);
     length+=p.distanceTo(q);
     p=q;
     marks.push({p,s:length});
   }
   joints.push(length);
 }
 // A train's couplers can extend past a portal into the next world.
 function at(s){
   let i=0,k=marks.length-1;
   while(k-i>1){
     const j=(k+i)>>1;
     if(marks[j].s>s)k=j;else i=j;
   }
   const a=marks[i],b=marks[k];
   return lerp(a.p,b.p,(s-a.s)/(b.s-a.s));
 }
 return {at,length,joints};
}

// The local +Z axis points towards the locomotive. Taking a chord between
// two bogies gives a rigid body even on the sharply banked sections.
export function frame(line,s,chord=0){
 const half=chord*.5||.24;
 const a=line.at(s-half),b=line.at(s+half);
 const p=chord?lerp(a,b,.5):line.at(s);
 const f=dir(a,b),r=cross(line.up?line.up(s):axisY,f).normalize(),u=cross(f,r);
 const m=new T.Matrix4().makeBasis(r,u,f).setPosition(p);
 const xyz=(x=0,y=0,z=0)=>p.clone().addScaledVector(r,x).addScaledVector(u,y).addScaledVector(f,z);
 return {p,f,r,u,m,xyz};
}

export const orbitTilt=.74;
function orbital(){
 // On the ring railway gravity always points outwards. The train uses
 // the underside of the upper arc and climbs vertically at the sides.
 const r=149,h=-22,tilt=orbitTilt;
 const at=s=>point(r*sin(s/r),h+r*cos(s/r)*cos(tilt),center+r*cos(s/r)*sin(tilt));
 const up=s=>point(-sin(s/r),-cos(s/r)*cos(tilt),-cos(s/r)*sin(tilt));
 return {at,up,length:r*TAU,joints:[0,r*TAU],loop:true};
}
export function railMap(){
 const tide=alignment([-212,-11,159],
   [[-161,11.36,158],[-89,9.53,153.85],[-62,7.9,152]],
   [[-42,6.693,150.63],[-26,2,134],[-26,2,113]],[-26,2,78],
   [[-26,2,22],[-59,-4,-6],[-135,-6,-54]]);
 const hive=alignment([-162,51,137],
   [[-114,51,100],[-78,31,10],[-37,31,65]],
   [[-20,31,88],[-3,31,96],[31,31,96]],
   [[75,31,96],[85,31,114],[85,31,165]],[85,31,268],
   [[85,31,351],[107,54,398],[186,50,426]]);
 const bloom=alignment([117,8,445],
   [[61,7,403],[22.8,0,358],[22.8,0,257]],[22.8,0,144],
   [[22.8,0,63],[67,11,18],[144,15,-28]]);
 const march=alignment([-143,31,442],
   [[-89,27,422],[-22.8,0,389],[-22.8,0,293]],[-22.8,0,170]);
 const kite=alignment([-118,51,515],
   [[-66,48,490],[-36,7.4,467],[-28,7.8,440]],
   [[-20,8.2,413],[-11,18.65,407],[5,18.5,407]],
   [[31,18.26,407],[45,12.5,433],[46,15,475]],
   [[47,17.5,517],[43,32,554],[68,43,567]]);
 return {tide,hive,bloom,march,halo:orbital(),kite};
}
