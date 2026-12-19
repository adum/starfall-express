import {T,rng} from './math.js';
import {battlePlan} from './siege-plan.js';
import {company} from './castle-company.js';
import {siegeEffects} from './siege-fx.js';
import {doves} from './castle-doves.js';
import {bridleway,cavalry} from './castle-cavalry.js';
import {garrison} from './siege-rig.js';
import {ranks} from './siege-ranks.js';
import {assault} from './siege-assault.js';
import {besiege} from './siege-gate.js';
import {artillery} from './siege-engine.js';
import {castleFrame,bearing} from './castle-line.js';
import {banners} from './castle-fabric.js';
import {citadel} from './castle-ward.js';
import {hamlet} from './castle-hamlet.js';
import {clearing,groves} from './castle-groves.js';
import {country} from './castle-country.js';

export function* kingsmere(land){
 const {world,local,centre}=castleFrame(land.route);
 function district(root){
   const group=new T.Group();
   group.position.copy(centre);group.rotation.y=bearing;
   root.add(group);
   return group;
 }
 const town=district(land.ground),air=district(land.atmos);
 const flags=banners(land,town);
 const draw=rng((Math.random()*4294967296)^land.seed);
 const plan=battlePlan(draw.int(0,0x7fffffff));
 const site={land,town,air,flags,world,local,centre,plan,
   build:b=>b.mesh(land.view.surface,town),
   put:(name,make,p,scale=1,a=0)=>land.put(name,make,world(p.x,p.y,p.z),scale,bearing+a)};
 const cast=site.cast=company(site);
 const fx=site.fx=siegeEffects(site);
 yield* country(site);
 site.trail=bridleway(site);
 clearing(site);
 const village=yield* hamlet(site);
 yield* groves(site);
 yield* citadel(site);
 const shoot=yield* artillery(site);
 const storm=yield* besiege(site);
 const soldiers=garrison(site);
 const ride=cavalry(site,soldiers),rally=doves(site);
 const attack=assault(site,soldiers),charge=ranks(site,soldiers);
 const fly=flags.fly();
 land.replay=()=>Object.assign(plan,battlePlan(draw.int(0,0x7fffffff)));
 land.particles=fx.particles;
 land.updaters.push(state=>{
   const t=state.age;
   state.siege=plan;
   cast.reset();fx.clear();
   const cheer=rally(state);
   fly(t,cheer,plan.wind);shoot(t);storm(t);fx.haze(t);
   const part=ride(t,cheer);
   attack(t,cheer);charge(t,cheer,part);village(t);
   cast.finish();
 });
}
