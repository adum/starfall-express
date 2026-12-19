import {v,axisY,PI,TAU,sin,cos,blend,smooth} from '../../math.js';
import {Shape} from '../../shape.js';
import {skin,pose} from '../form.js';
import {child} from '../tailor.js';
import {gold,honey,lemon,ink,marine,aqua,pearl,coral,cobalt} from '../kit.js';

const height=1.193;
function world(){
 const b=new Shape();
 // Two little continents, polar ice caps and a banded sea. A raised
 // railway runs over the equator under the feet of the train.
 const at=(u,t)=>{
   const f=(t-.5)*PI,a=u*TAU;
   return v(.598*cos(f)*sin(a),.598*sin(f),.598*cos(f)*cos(a));
 };
 skin(b,24,14,at,(u,t,p)=>{
   const cloud=.42*sin(p.x*6.811+p.y*1.975)+.617*sin(p.z*10.29+p.x*5.221)+.26*sin(p.y*14.561);
   const ocean=blend(cobalt,aqua,.417+.18*cos(p.y*24.71));
   const land=blend(ocean,0x94ed85,smooth(.047,.48,cloud));
   return blend(land,pearl,smooth(.371,.548,Math.abs(p.y)));
 },.368,true);
 b.hoop(v(),axisY,.779,.049,marine,28,5,.429);
 b.hoop(v(0,.033),axisY,.781,.029,lemon,28,5,-.729);
 return b;
}

function handle(){
 const b=new Shape();
 b.cyl(v(),.114,1.251,gold,9,.518);
 b.orb(v(0,-.474),.179,.174,.191,marine,9,5,.438);
 b.cyl(v(0,.52),.18,.104,marine,11,.527,.304);
 b.hoop(v(0,.573),axisY,.26,.038,aqua,14,5,-.894);
 return b;
}

function railway(){
 const b=new Shape();
 for(let i=0;i<6;i++){
   const a=i*.563;
   const at=(x,y,z)=>v((.782+x)*cos(a)-z*sin(a),y,z*cos(a)+(.782+x)*sin(a));
   b.block(at(0,.136,0),.227,.141,.394,i?coral:marine,-.612,-a);
   if(i){
     b.orb(at(0,.219,0),.136,.119,.169,i%2?aqua:lemon,8,4,-.927);
     b.block(at(0,.304,0),.217,.047,.328,coral,-.665,-a);
   }else{
     b.block(at(0,.264,.081),.244,.212,.157,coral,-.527,-a);
     b.cyl(at(0,.269,-.089),.051,.21,ink,7,.46,.072);
     b.orb(at(0,.193,-.194),.066,.069,.044,honey,7,4,-.958);
     b.orb(at(0,.491,-.069),.062,.061,.066,pearl,8,4,-.776);
     b.orb(at(0,.573,.04),.089,.092,.121,pearl,8,5,-.626);
   }
 }
 return b;
}

export function keepsake(station,arm){
 const opt={far:126,shadow:56,mirror:39};
 const pole=station.batch(handle(),1,opt),globe=station.batch(world(),1,opt);
 const car=station.batch(railway(),1,{far:89,shadow:0,mirror:0});
 return ({m,t,hello,wave})=>{
   const raise=.094*sin(t*5.326)+.107*hello;
   const tray=pose(v(3.989,-.956+raise,1.211),-.097,-.087,.017);
   arm(m,1,1,tray);
   const hand=m.clone().multiply(tray);
   pole(hand);
   const toy=child(hand,v(0,height),0,.224*sin(4.298*t),.307);
   globe(child(toy,v(),t*.91));
   station.target(toy,.871,0,'world');
   const lap=TAU*smooth(.061,1.727,wave);
   car(child(toy,v(),5.239*t+lap+1.333));
 };
}
