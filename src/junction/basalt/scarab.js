import {v} from '../../math.js';
import {Shape} from '../../shape.js';
import {frame} from '../map.js';
import {pose,both} from '../form.js';
import {hinge,strut} from '../pivot.js';
import {footfall} from '../step.js';
import {opal,coal,onyx,indigo,grape,prism,teal,brass,amber} from './stone.js';
import {lilac} from '../kit.js';

const gauge=4.283;
export const stride=5.814;
const space=3.576;
export const stepOffset=i=>.189-.126*i;

// Each side of a four-segment truck has its own wave of footfalls.
// The phases at the stop are all within the planted part of the cycle.
export function foothold(line,s,toGo,j,i){
 const phase=-toGo/stride+stepOffset((i+(j<0?2:0))%4);
 const {along,lift,tilt}=footfall(phase,-1);
 const q=frame(line,s+stride*along);
 const height=lift*(.536+.191*lift);
 const ankle=q.xyz(j*gauge,.438+height);
 return {q,ankle,lift,tilt};
}

function shoe(){
 const b=new Shape();
 const p=(x,y,z)=>v(x,y-.438,z);
 b.block(p(0,.121,0),.612,.241,.914,coal,.481);
 b.rod(p(-.331,.404),p(.331,.404),.34,onyx,9,.478);
 b.block(p(0,.243,0),.718,.115,.896,brass,.713);
 for(const j of both){
   b.rod(p(.257*j,.42,0),p(.374*j,.42,0),.311,amber,8,.563,.244);
   b.orb(p(.382*j,.416,0),.099,.164,.164,lilac,7,5,-.771);
 }
 return b;
}
function femur(){
 const b=new Shape();
 const p=(z,h=0)=>v(0,h,z);
 b.rod(p(-.021),p(1.029),.294,coal,8,.419,.341);
 b.rod(p(.057),p(.671),.391,indigo,7,.597,.342,false);
 b.rod(p(.563),p(.686),.411,teal,8,-.58,.382,false);
 b.bar(p(.282,.274),p(.944,.319),.213,.231,amber,.67);
 b.orb(p(.027),.462,.445,.174,brass,10,6,.62);
 return b;
}
function tibia(){
 const b=new Shape();
 const z=t=>v(0,0,t);
 b.rod(z(.011),z(.973),.321,coal,7,.469,.193);
 b.rod(z(.057),z(.641),.424,indigo,7,.64,.307,false);
 b.rod(z(.613),z(.756),.342,amber,7,.588,.267,false);
 b.rod(z(.718),z(.751),.326,prism,7,-.72,.291,false);
 b.bar(v(0,.351,.156),v(0,.262,.69),.187,.158,teal,-.695);
 const hub=z(0);
 b.orb(hub,.516,.573,.172,onyx,10,6,.541);
 b.orb(v(0,.291,0),.473,.421,.15,amber,9,5,.611);
 opal(b,v(0,.441,.101),v(0,.976,-.018),.384,grape,prism,5);
 return b;
}

export function stalks(train){
 const {line,drive,batch,vehicles,trip}=train;
 const count=vehicles*8;
 const opt={far:184,mirror:64,shadow:68};
 const talon=batch(shoe(),count,{...opt,far:117});
 const upper=batch(femur(),count,opt),lower=batch(tibia(),count,opt);
 const finish=trip.position(12);
 drive((car,{age:t})=>{
   const remaining=finish-trip.position(t);
   for(let i=0;i<4;i++){
     const z=space*(i-1.5);
     for(const j of both){
       const {q,ankle,tilt}=foothold(line,car.s+z,remaining,j,i);
       const sole=q.m.clone().setPosition(ankle);
       talon(sole.multiply(pose(v(),0,-tilt*.67)));
       const hip=car.xyz(j*2.473,2.86,z);
       const out=car.r.clone().multiplyScalar(j).addScaledVector(car.u,.623);
       const knee=hinge(hip,ankle,out,2.412,3.073);
       const axis=car.f.clone().multiplyScalar(-j);
       upper(strut(hip,knee,axis));lower(strut(knee,ankle,axis));
     }
   }
 });
}
