import {v,PI,TAU,axisZ,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join} from '../form.js';
import {scarlet,claret,grouse,tangerine,silk,jewel,sea,butter,quill} from './quill.js';
import {gold,lemon,honey,ink} from '../kit.js';
import {emblem} from '../symbols.js';
import {letters} from '../type.js';

// The guard's van carries the bell and the drum that pays out the tail.
// Its scalloped rim sits just behind the last pair of light pickups.
function van(){
 const b=new Shape();
 b.orb(v(0,6.133,-.319),4.543,3.912,3.624,scarlet,26,16,.561,true,.49);
 b.orb(v(0,5.373,-.293),4.581,2.657,3.488,tangerine,24,12,.618);
 b.orb(v(0,5.816,-.387),4.812,2.298,3.494,claret,24,12,.417);
 b.orb(v(0,4.427,-.273),4.1,1.371,3.762,gold,24,10,.669);
 b.orb(v(0,9.571,-.472),2.187,1.131,2.073,grouse,18,8,.482);
 b.cyl(v(0,10.06,-.512),1.68,.587,gold,18,.639,1.141);
 b.orb(v(0,10.419,-.492),1.083,.916,1.126,butter,16,9,-.676);
 for(const j of both){
   const edge=v(4.747*j,6.427,-.473);
   const p=(x,y=0,z=0)=>place(edge,j*x,y,z);
   b.rod(p(-1.824),p(-.189),2.66,grouse,24,.436,2.19);
   b.rod(p(-.189),p(.199),2.19,scarlet,24,.664,1.964);
   b.rod(p(.197),p(.392),1.896,sea,24,.713,1.797);
   b.rod(p(.391),p(.437),1.667,ink,24,.547);
   const name=new Shape();
   letters(name,(x,y)=>v(x,y-.313,0),'KITE',.57,silk);
   emblem(name,'kite',v(0,.586),.588,lemon);
   join(b,name,pose(p(.452),PI*j*.5));
   for(let i=0;i<4;i++){
     const a=p(-2.427,1.318-.375*i,-.736);
     const z=p(1.595-i*.422,3.371-i*1.16,-3.882-.465*i);
     quill(b,a,z,v(.62*j,.631,-.296),v(.539*j,.951,0),[0,1,2,3][i],2);
   }
 }
 const inlet=v(0,6.724,-3.287);
 b.rod(inlet,place(inlet,0,0,-.806),2.147,sea,24,.697,1.927);
 b.hoop(place(inlet,0,0,-.867),axisZ,1.893,.211,honey,21,7,.591);
 return b;
}
function ratchet(){
 const b=new Shape();
 const at=(r,a,z=0)=>v(r*cos(a),r*sin(a),z);
 b.hoop(v(),axisZ,2.451,.237,gold,24,8,.719);
 b.hoop(v(0,0,.229),axisZ,2.275,.113,butter,28,6,-.519);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   b.rod(at(1.571,a,.319),at(2.142,a+.141,.122),.147,gold,6,.639,.304);
   b.orb(at(2.432,a,.214),.247,.247,.167,i%2?jewel:lemon,8,5,-.724);
 }
 return b;
}
export function rearguard(train){
 const {drive,batch,trip}=train;
 const body=batch(van(),1,{far:541,shadow:82,mirror:0});
 const gears=batch(ratchet(),2,{far:229,shadow:68,mirror:0});
 drive(({m,index,s})=>{
   if(index!==trip.cars-1)return;
   body(m);
   for(const j of both){
     gears(m.clone().multiply(pose(v(4.249*j,6.427,-.473),PI*j*.5,0,.264*s)));
   }
 });
}
