import {circuit} from './line.js';
import {windowed} from './math.js';
import {Company} from './shape.js';
import {gates,irisProgram} from './magitech/gates.js';
import {sparks} from './magitech/sparks.js';
import {trails,trailsProgram} from './magitech/trails.js';
import {mill} from './magitech/mill.js';
import {charts} from './magitech/charts.js';
import {bore,pavement,shadows} from './magitech/bore.js';
import {fresco,artProgram} from './magitech/fresco.js';
import {gallery,escort} from './magitech/motion.js';
import {transfer,transferProgram} from './magitech/transfer.js';
import {koi} from './magitech/koi.js';
import {hare} from './magitech/hare.js';
import {squid} from './magitech/squid.js';
import {bird} from './magitech/bird.js';
import {fox} from './magitech/fox.js';
import {ship} from './magitech/ship.js';
import {dragon} from './magitech/dragon.js';

const artists={koi,hare,squid,bird,fox,ship,dragon};

export function* muralEngine(land){
 land.view.compileMagitech({trails:trailsProgram,iris:irisProgram,floor:pavement,art:artProgram,transfer:transferProgram});
 land.cast=new Company(land);
 land.bulbs=[];land.targets=[];
 const plates=gallery(Math.floor(land.route.index/circuit));
 const draws=[];
 yield;
 yield* bore(land,plates);
 yield* gates(land);
 yield* mill(land);
 yield* charts(land,plates);
 for(const plate of plates){
   fresco(land,plate);
   yield;
   const figure=artists[plate.kind](plate);
   yield;
   const show=yield* transfer(land,plate,figure);
   draws.push({plate,show,figure});
   yield;
 }
 const wake=trails(land,draws);
 const shade=shadows(land,draws);
 const glints=sparks(land,draws);
 land.updaters.push(state=>{
   land.targets.length=0;
   wake.begin();
   for(const rec of draws){
     rec.pose=escort(land.route,rec.plate,state);
     wake.trace(rec);
     rec.show(rec.pose);
   }
   wake.end();
   shade();
   land.cast.update(state);
   land.view.keeperTarget=state.age<25.08?land.targets:null;
 });
 land.particles=(state,lights)=>{
   if(state.high>.97)return;
   glints(lights);
   for(const rec of draws)wake.lights(rec,lights);
   for(const {s,p,r,c,alpha,stretch} of land.bulbs){
     const f=windowed(-107,-51,12,29,state.s-s);
     if(f>0)lights.add(p,r,r*stretch,c,alpha*f);
   }
 };
}
