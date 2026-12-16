import {v,axisZ,PI,TAU,sin,cos,smooth,abs} from './math.js';
import {Shape} from './shape.js';
import {gold,black,brass,velvet,star} from './notation.js';
import {grandKeys,score} from './piano-score.js';

export function wheel(){
 const b=new Shape();
 const point=(a,r,z)=>v(r*sin(a),r*cos(a),z);
 function key(angle,w,inner,outer,z,h,c,finish){
   const corners=t=>[point(angle-w,inner,t),point(angle+w,inner,t),point(angle+w,outer,t),point(angle-w,outer,t)];
   const a=corners(z),q=corners(z+h);
   b.band(a,q,c,finish);b.cap(q,c,finish);b.cap(a,c,finish,true);
 }
 for(let i=0;i<grandKeys.length;i++){
   const w=PI/grandKeys.length,a=2*i*w;
   key(a,w*1.018,15.48,24.1,-1,1,black,.61);
   key(a,w*.964,15.58,23.66,.003,.79,0xefe7d6,.148);
   if(grandKeys[i])key(a+w,w*.562,18.788,23.54,.779,.981,0x07061b,.16);
   const p=point(a,24.158,.63);
   b.orb(p,.277,.277,.216,0xffcb4a,8,5,-.968);
   if(i%2===1){
     const top=point(a,i%4===1?27.21:25.88,-.43);
     b.rod(point(a,24.06,-.43),top,.636,brass,8,.599,.037);
     star(b,top,.737,0xffc65b,-.696);
   }
 }
 for(const [z,r,w,c,finish] of [[.213,15.334,.39,gold,.611],[.252,14.75,.096,0xffba34,-.917],
   [.62,23.706,.179,velvet,.148],[0,24.24,.524,brass,.62],[0,24.824,.139,gold,.574]]){
   b.hoop(v(0,0,z),axisZ,r,w,c,104,7,finish);
 }
 return b;
}
export function cadenza(land){
 const wheels=[350,384,416,452].map((s,i)=>{
   const f=land.route.frame(s);
   const ring=land.actor('keyboard wheel',wheel,f.xyz(0,5.17),1+(i%2)*.16);
   ring.rotation.set(Math.asin(f.f.y),Math.atan2(-f.f.x,-f.f.z),0,'YXZ');
   return {s,ring,i};
 });
 land.updaters.push(({s,age:t})=>{
   for(const {s:at,ring,i} of wheels){
     ring.visible=s>at-212&&s<at+35;
     ring.rotation.z=i*.773+(i%2?1:-1)*(.137*t+.719*smooth(19.2,21.6,t));
   }
 });
 return ({age,s},lights)=>{
   if(age<15.6||age>25)return;
   for(const {s:at,ring,i} of wheels){
     if(!ring.visible||abs(s-at)>126)continue;
     for(const {at:start,pitch,hand} of score){
       const t=age-start;
       if(t<0||t>1||!hand)continue;
       const a=(pitch-72)*TAU/24+.53*i;
       for(let j=0;j<6;j++){
         const theta=a+j*PI/3;
         const p=ring.localToWorld(v(14.59*cos(theta),14.59*sin(theta),.87));
         const size=4.14+5.09*t;
         lights.add(p,size,size,i%2?0x41ecff:0xffab2e,.961*(1-t)**2,.532);
       }
     }
   }
 };
}
