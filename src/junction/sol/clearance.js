import {v,axisZ,PI,sin,cos,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose} from '../form.js';
import {child} from '../tailor.js';
import {go} from './cues.js';
import {gold,honey,marine,pearl,lemon,copper,coral} from '../kit.js';

function baton(){
 const b=new Shape();
 b.cyl(v(0,.551),.109,2.221,marine,11,.467);
 b.cyl(v(0,.773),.121,.791,honey,11,.551);
 b.orb(v(0,-.539),.152,.171,.154,gold,10,6,.511);
 b.cyl(v(0,1.878),.122,1.651,copper,10,.677);
 return b;
}

// A stop disc on the back of the jade signal flips half a turn.
function paddle(){
 const b=new Shape();
 b.rod(v(0,0,-.147),v(0,0,.147),.951,marine,25,.441);
 b.hoop(v(),axisZ,.962,.091,gold,28,6,.498);
 for(const j of both){
   const open=j>0;
   const ink=open?0x0af0a0:coral;
   const at=(x,y,z=.228)=>v(x,y,j*z);
   b.rod(at(0,0,.089),at(0,0,.176),.829,open?0x056759:0xab1d48,24,.336);
   b.hoop(at(0,0,.161),axisZ,.817,.066,ink,25,5,-.94);
   if(open){
     for(const side of both){
       b.bar(at(side*.501,-.044),at(0,.492),.199,.061,lemon,-.932,axisZ);
     }
     b.bar(at(0,-.577),at(0,.512),.212,.066,lemon,-.937,axisZ);
   }else b.block(at(0,0),1.232,.239,.073,pearl,-.963);
 }
 return b;
}

export function clearance(station,arm){
 const opt={far:158,shadow:69,mirror:46};
 const grip=station.batch(baton(),1,opt),disc=station.batch(paddle(),1,opt);
 const light=v();
 station.effects.push(({age:t},lights)=>{
   if(t<7.183||t>13.851)return;
   const clear=t>go-.137;
   const flash=windowed(go-.062,go+.133,go+.151,go+.464,t);
   lights.add(light,3.16+flash*2.863,3.16+flash*2.863,clear?0x26ffd3:coral,.296+flash*.641,.172+.21*flash);
 });
 return q=>{
   const {m,t,cheer,hello}=q;
   const stop=smooth(go-.371,go+.058,t);
   const flag=.211*cos(t*7.283)*cheer;
   const flip=PI*(1-stop)-.147*sin(stop*PI*3);
   const lift=windowed(10.956,11.692,12.141,13.611,t);
   const wrist=v(-4.008+.362*lift,1.079+.758*lift+.141*sin(5.681*t),1.31+.342*lift);
   const hand=pose(wrist,.056,-.054,.246+.081*cos(t*3.81)-flag*.81);
   arm(m,0,-1,hand);
   const base=m.clone().multiply(hand);
   grip(base);
   const disk=child(base,v(0,1.917),flip);
   disc(disk);station.target(disk,1.058,0,'clear');
   light.set(0,0,stop<.5?-.391:.391).applyMatrix4(disk);
   // The free hand follows the signal with a three-fingered greeting.
   const wag=sin(t*11.291+.815*hello)*(.283+.194*hello);
   const height=1.831+.722*cheer+.168*sin(t*5.683);
   const p=v(3.827+.137*cos(t*8.744),height,1.443+cheer*.471);
   const palm=pose(p,-.115,-.122+.134*sin(t*6.817),-.239+wag,v(.941,.969,.914));
   arm(m,0,1,palm,true);
   station.target(m.clone().multiply(palm),.916,.411,'sol');
 };
}
