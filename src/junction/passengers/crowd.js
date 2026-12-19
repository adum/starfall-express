import {v,sin,cos} from '../../math.js';
import {Shape} from '../../shape.js';
import {ahead} from '../kit.js';
import {pose} from '../form.js';
import {pilgrims,choir} from './arrivals.js';
import {greeting} from './greeting.js';
import {action,location} from './passages.js';
import {travelers,silhouette} from './costumes.js';
import {medusae} from './medusae.js';
import {dew} from './dew.js';
import {jugglers} from './jugglers.js';
import {cloaks} from './cloaks.js';
import {horns} from './horns.js';
import {twins} from './twins.js';
import {pools} from './pools.js';
import {villages} from './villages.js';
import {trolleys} from './trolleys.js';
import {longsteps} from './longsteps.js';

const companies={
 bell:medusae,stride:longsteps,porter:trolleys,village:villages,pool:pools,twins,
 horn:horns,cloak:cloaks,gem:jugglers,dew,seed:pilgrims,chorus:choir
};

function gather(station,kind,party,contact,say){
 const {batch,motion,camera}=station;
 const n=party.length;
 const distant=batch(silhouette(kind),n,{colors:true,far:212,shadow:84,mirror:62});
 const draw=companies[kind](station,n);
 motion.push(state=>{
   const eye=camera.position,t=state.age;
   for(const actor of party){
     const spot=location(actor,t);
     const {p,yaw}=spot;
     if(ahead(camera,p)<-73)continue;
     const d=p.distanceToSquared(eye);
     if(d>216*216)continue;
     if(d<49*49&&!actor.outer&&!actor.bridge){
       const k=actor.scale*(kind==='village'?2.04:1.542);
       contact(pose(v(p.x,p.y+.019,p.z),yaw,0,0,v(k,1,k*1.127)));
     }
     const reach=actor.bridge?49:52+actor.scale*17;
     if(d<reach*reach){
       const q=action(actor,spot,state,eye);
       draw(q);
       if(state.hail?.ticket===actor.ticket)say(q,state.wave,state.hail);
       if(d<56*56)station.target(q.basis,1.497*actor.scale,actor.size*.62,kind,actor.ticket);
     }else{
       const phase=t*actor.tempo+actor.phase;
       const lean=.039*cos(phase*3.861);
       const swing=sin(1.49*phase)*.158;
       const m=pose(p,yaw+swing,0,lean,actor.scale);
       distant(m,actor.colors);
     }
   }
 });
}

export function* concourse(station){
 const say=greeting(station);
 const {people:plan,party:group}=station.company;
 const b=new Shape();
 b.quad(v(-1,0,1),v(1,0,1),v(1,0,-1),v(-1,0,-1),0);
 const contact=station.batch(b,plan.length,{material:station.view.junctionFX.foot,shadow:0,mirror:0,order:-2});
 for(const [kind,[size,palette]] of Object.entries(travelers)){
   const party=group(kind);
   for(const a of party){
     a.size=size;
     a.style%=palette.length;
     a.colors=palette[a.style];
   }
   gather(station,kind,party,contact,say);
   yield;
 }
}
