import {rng,windowed,smooth,hash} from './math.js';
import {street,floor} from './embers-street.js';
import {watchers} from './embers-cloaks.js';
import {kindle,firelight,airborne} from './embers-flames.js';
import {emberPlan} from './embers-plan.js';

export function campsites(route,seed,plan=emberPlan(seed)){
 const r=rng(seed+821);
 return plan.sites.map(site=>{
   const {s,x}=site;
   const frame=route.frame(s),p=frame.xyz(x);
   const depth=smooth(18,55,Math.abs(x));
   // The far camps sit on raised clearings looking back down the street.
   p.y=floor+(site.pier?0:depth*(2.54+3.88*hash(site.seed,42)));
   const bearing=Math.atan2(-frame.r.z,frame.r.x)-Math.sign(x)*(r(.17,.49)+depth*.4);
   return {...site,p,bearing,watchers:[],hems:[]};
 });
}

export function* lastFires(land){
 const plan=emberPlan(land.seed),camps=campsites(land.route,land.seed,plan);
 yield* street(land,camps,plan);
 for(const camp of camps){
   kindle(land,camp);
   watchers(land,camp);
   yield;
 }
 land.updaters.push(state=>{
   state.ashes=plan;
   const {s}=state,water=windowed(89,185,224,318,s);
   const smoke=windowed(229,281,326,370,s)*plan.mist;
   const copper=windowed(-67,18,43,159,s)+windowed(269,381,471,542,s);
   land.view.u.ashes.value.set(plan.wind,water,plan.copper*copper,smoke);
   firelight(land,camps,state);
 });
 land.particles=(state,lights,steam)=>airborne(camps,land,state,lights,steam);
}
