import {T,v,TAU,sin,cos,windowed,smooth,orient} from '../math.js';
import {encounter,wormhole} from '../starline.js';
import {whaleBody} from './body.js';
import {face} from './face.js';

// Two calves catch the slipstream at different speeds. The leader
// resurfaces by the bow just as the train leaves the moving section.
function course(t,leader,out,approach){
 const cross=sin(t*.417-.4);
 if(leader){
   const rise=windowed(1.8,6.85,9.26,13.7,t),returning=windowed(14.36,18.25,22.89,27.9,t);
   const x=-64-approach*smooth(-1.31,-2.8,t)+8*cross-22*windowed(9,13,16,19.5,t)+13*smooth(19,22.9,t);
   // Clear the upward stroke of the adult's far flipper even if a
   // greeting turns the calf's own outstretched flippers upright.
   const vault=6.8*windowed(16.83,18.28,19.14,20.79,t);
   const y=-45+78*rise+61*returning+vault+4.75*cos(t*1.49);
   const z=14-14*t-64*smooth(10,18,t)-107*smooth(17,24.1,t);
   return out.set(x,y,z);
 }
 return out.set(-87+6*cross,
   -45+89*windowed(4.2,8.3,9.52,13.24,t)+71*windowed(11.7,16.4,17.6,21.3,t)+4.81*sin(t*1.21),
   97-14*t-80*smooth(10,18,t));
}

export function calf(land,leader,targets){
 // The tighter approach after a wormhole puts the rail in front of
 // the calf. Give it a wider berth until the camera swings out.
 const approach=encounter(land.route.index-1)===wormhole?18:9;
 const small=new T.Group();
 small.scale.setScalar(leader?.268:.187);
 small.userData.mobile=true;land.ground.add(small);
 const swim=whaleBody(small,land.view.whaleFX.skin,true,targets);
 const look=face(small,land.view.surface,true);
 const p=v(),f=v(),a=v(),c=v();
 land.updaters.push(({age:t,wave=100})=>{
   course(t,leader,p,approach);
   // Steering follows the chord through the current leap. Keep the
   // young whales buoyant even at the steepest part of the dive.
   f.subVectors(course(t+.47,leader,c,approach),course(t-.47,leader,a,approach));
   f.y*=.536;f.normalize();
   const tap=wave-(leader?.23:.671);
   const answer=windowed(0,.713,1.23,2.321,tap);
   const barrel=smooth(0,2.203,tap);
   p.y+=5.1*answer;
   const phase=leader?.22:1.33;
   orient(small,p,f,.25*sin(t*1.094+phase));
   if(barrel>0&&barrel<1){
     // The rig is measured from the saddle. Roll around the calf's
     // centre of mass instead, keeping that point on the same arc.
     const radius=23*small.scale.x;
     small.translateY(-radius);
     small.rotateZ((leader?-1:1)*barrel*TAU);
     small.translateY(radius);
   }
   const clock=t*(leader?1.57:1.77)+phase;
   swim(clock,answer);look(clock,answer);
 });
}
