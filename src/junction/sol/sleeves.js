import {v,axisY,axisX,max,dir,lerp} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,arc} from '../form.js';
import {hinge,strut} from '../pivot.js';
import {honey,gold,marine,pearl,cobalt,ice} from '../kit.js';
import {velvet} from './conductor.js';

function sleeve(){
 const b=new Shape();
 b.orb(v(0,0,.163),.331,.331,.319,cobalt,11,7,.373);
 b.rod(v(0,0,.197),v(0,0,.866),.319,marine,11,.349,.218);
 b.rod(v(0,0,.274),v(0,0,.347),.327,gold,11,.591,.312);
 b.orb(v(0,0,.937),.254,.254,.216,velvet,10,6,.439);
 return b;
}

function cuff(){
 const b=new Shape();
 b.rod(v(),v(0,0,.83),.207,cobalt,11,.376,.283);
 for(const z of [.373,.481])b.rod(v(0,0,z),v(0,0,z+.061),.267,honey,11,.398,.273);
 b.rod(v(0,0,.638),v(0,0,.852),.323,marine,11,.517,.379);
 b.rod(v(0,0,.779),v(0,0,.869),.389,gold,11,.634,.391);
 b.orb(v(0,0,.924),.241,.241,.167,pearl,9,5,.373);
 return b;
}

function wave(){
 const b=new Shape();
 b.orb(v(),.529,.581,.278,pearl,15,9,.347);
 b.orb(v(.03,-.039,.221),.31,.372,.105,ice,11,7,.411);
 // Three long digits splay at the tips, with a shorter hooked thumb.
 for(let i=-1;i<=1;i++){
   const end=v(i*.552,1.17-.13*i*i,.049);
   const path=arc(v(i*.232,.087),v(i*.376,.413,.093),v(.492*i,.836,.039),end);
   tube(b,steps(7,path),t=>.204-.044*t,pearl,.352,9);
   b.orb(end,.161,.166,.16,pearl,9,6,.37);
 }
 tube(b,steps(7,arc(v(-.292,-.231,.041),v(-.372,.032,.049),v(-.736,.039,.144),v(-.791,.244,.198))),
   .174,pearl,.331,9);
 b.orb(v(-.791,.244,.198),.174,.176,.171,pearl,10,6,.411);
 return b;
}

function grip(){
 const b=new Shape();
 b.orb(v(.045,.018,-.146),.383,.418,.269,pearl,11,7,.323);
 for(let i=-1;i<=1;i++){
   const p=v(.067,i*.219,.162);
   b.orb(p,.358-.033*i*i,.164,.161,pearl,11,6,.337);
 }
 b.orb(v(-.231,.164,.203),.173,.243,.159,ice,9,6,.326);
 return b;
}

// Keep the wrist attached to its prop and bend each elbow away from
// the neighbouring pair. The soft segments lengthen together when Sol
// reaches the far end of a gesture.
export function arms({batch}){
 const opt={far:141,shadow:63,mirror:44};
 const upper=batch(sleeve(),6,opt),lower=batch(cuff(),6,opt);
 const glove=batch(grip(),5,opt),palm=batch(wave(),1,opt);
 return (body,pair,j,hand,open=false)=>{
   const shoulder=pair===0?v(j*1.379,.626,.089):pair===1?v(j*1.319,-.197,.338):v(j*1.157,-.892,.673);
   const pole=pair===0?v(.714*j,-.379,-.491):pair===1?v(.12*j,-.854,-.931):v(1.741*j,-.96,-.076);
   const center=v().applyMatrix4(hand);
   const length=max(pair===2?1.494:1.391,shoulder.distanceTo(center)*.509);
   const elbow=hinge(shoulder,center,pole,length,length*1.061);
   const wrist=lerp(elbow,center,1-(open?.329:.19)/elbow.distanceTo(center));
   const thickness=pair===0?1:pair===1?.957:.93;
   const segment=(a,b)=>{
     const across=Math.abs(dir(a,b).y)>.91?axisX:axisY;
     return body.clone().multiply(strut(a,b,across,thickness));
   };
   upper(segment(shoulder,elbow));lower(segment(elbow,wrist));
   (open?palm:glove)(body.clone().multiply(hand));
 };
}
