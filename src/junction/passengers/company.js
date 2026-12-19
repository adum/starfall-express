import {passengers} from './visitors.js';
import {growers} from '../floris/growers.js';
import {firecrests} from '../kite/firecrest.js';

// The balcony, trains and islands draw from the same cast. Allocate the
// two shared sets of meshes on their first train, with room for people
// coming and going on the platform as well as those on board.
export function company(station){
 const people=passengers(station.land.seed);
 const party=kind=>people.filter(a=>a.kind===kind);
 const seats=station.services.find(q=>q.id==='kite').cars-2;
 let nursery,choristers;
 return {
   people,party,
   orchard:()=>nursery??=growers(station,10+party('seed').length),
   choir:()=>choristers??=firecrests(station,2*seats+party('chorus').length+3,
     {far:179,shadow:54,mirror:37})
 };
}
