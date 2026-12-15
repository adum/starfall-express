import {T,v,PI,sin,cos,min,max,floor,clamp,windowed,mix} from './math.js';
import {quay} from './bellavia.js';
import {spray} from './spume.js';
import {dragonBody} from './seasilk.js';
import {dragonHead} from './luce.js';

// Time, station along the track, port/starboard offset, height,
// bearing towards the rider, pitch and bank in degrees.
// The animal swims *under* the surface between the three breaches.
const marks=[
 [4.00,126,-69,-64,108,0,0],
 [7.69,197,-55,-44,118,33,17],
 [8.49,209,-49,-34,117,41,11],
 [9.09,217,-43,-16,110,57,1],
 [9.76,226,-29,6.8,103,39,-12],
 [10.43,234,-8,16.174,98,13,-22],
 [10.91,238,8.3,15.29,91,-7,-13],
 [11.48,244,24,6.69,107,-33,6],
 [12.138,254,36,-18,139,-48,12],
 [12.43,263,34,-24,189,0,0],
 [12.89,277,25.67,-10,-111+360,47,-9],
 [13.411,284,12.088,10.68,279,39,9],
 [13.863,285,-3.23,15.09,295,2,13],
 [14.312,282.2,-14.72,10.32,337,-19,17],
 [14.816,281.5,-18.16,8.356,399,-7,6],
 [15.332,289.37,-16.289,8.872,419,1,-12],
 [15.944,300.21,-15.916,8.092,421,6,-3],
 [16.515,313.36,-17.724,9.741,419,1,9],
 [17.02,324.42,-17.772,8.619,433,-17,16],
 [17.537,335.24,-26.764,1.031,511,-35,9],
 [18.114,343.1,-31.976,-16.2,552,-58,-14],
 [19,366,-18,-36,540,0,0],
 [20.184,412,14,-32,511,0,0],
 [21.063,436,24,-19,577,42,14],
 [21.649,449,15,6.99,586,44,18],
 [22.204,459,1,15.358,609,11,7],
 [22.928,467,-16,14.436,628,-4,-11],
 [23.525,474,-25,10.763,576,4,-17],
 [24.148,490,-26,14.449,534,22,-13],
 [24.818,518,-23,27.548,525,37,13],
 [25.719,577,-26,65,547,44,24],
 [26.571,653,-56,128,574,33,14],
 [28.001,808,-135,235,598,27,18]
];
const C=120,begin=4,N=(28-begin)*C;
function tween(t,knots){
 let i=0;
 while(i<knots.length-2&&t>knots[i+1][0])i++;
 let a=knots[max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[min(i+2,knots.length-1)];
 let span=c[0]-b[0],u=clamp((t-b[0])/span),q=u*u,r=q*u;
 return b.map((v,k)=>v+(c[k]-v)*(3*q-2*r)+span*((r-2*q+u)*(c[k]-a[k])/(c[0]-a[0])+(r-q)*(d[k]-v)/(d[0]-b[0])));
}
export function* travel(route){
 const records=[];
 let distance=0;
 for(let i=0;i<=N;i++){
   const t=i/C+begin,[,s,x,h,yaw,tilt,bank]=tween(t,marks),fr=quay(route,s);
   let p=fr.point(x);p.y=h;
   if(i)distance+=p.distanceTo(records[i-1].p);
   records.push({p,d:distance,y:fr.yaw+yaw*PI/180,r:bank*PI/180,x:-tilt*PI/180});
   if(i%431===430)yield;
 }
 return (t,head,back)=>{
   const index=clamp((t-begin)*C,0,N-.0001),j=floor(index),a=records[j],b=records[j+1],u=index-j;
   const pos=mix(a.d,b.d,u);
   if(head){
     head.position.lerpVectors(a.p,b.p,u);
     head.rotation.set(mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.r,b.r,u),'YXZ');
   }
   let k=j;
   for(let i=0;i<back.length;i++){
     let d=pos-back[i].arc;
     while(k>0&&records[k].d>d)k--;
     const A=records[k],B=records[k+1];
     back[i].p.lerpVectors(A.p,B.p,(d-A.d)/(B.d-A.d));
   }
 };
}
export function* parade(land){
 const school=new T.Group();
 school.userData.mobile=true;land.ground.add(school);
 const {head,animate}=yield* dragonHead(land,school);
 const trail=yield* travel(land.route);
 head.scale.setScalar(1.192);
 const body=yield* dragonBody(land,school,head);
 const points=body.bones;
 head.name="Luce";school.name="Regatta flight";
 spray(land,head,points);
 land.updaters.push(({s,age:t,wave:w})=>{
   school.visible=t>8.4&&t<27.655;
   if(!school.visible)return;
   trail(t,head,points);
   let hi=windowed(.021,.41,1.241,1.876,w);
   head.rotateX(.168*hi*sin(w*8.726));
   head.rotateZ(.215*hi*cos(w*5.914));
   animate(t,w);
   body.animate(t,w);
   head.updateWorldMatrix(true,false);
   if(head.position.y>land.level-1.81&&t<25.8)land.view.keeperTarget=[{node:head,radius:5.119}];
 });
}
