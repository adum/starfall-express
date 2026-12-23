import {festival} from './lanterns/festival.js';
import {waterGardens,jets} from './lanterns/water.js';
import {oasis} from './lanterns/oasis.js';
import {roc} from './lanterns/roc.js';
import {market} from './lanterns/souk.js';
import {carpets} from './lanterns/flight.js';
import {silk} from './lanterns/silk.js';
import {sparks,fireflies,illuminate} from './lanterns/lights.js';
import {palace} from './lanterns/palace.js';
import {desert,skyline} from './lanterns/city.js';

export function* thousandLanterns(land){
 land.view.compileLanterns({sparks,silk,jets});
 const lights=[],glints=fireflies(land);
 yield* desert(land);
 yield* skyline(land);
 yield* palace(land,lights);
 yield* carpets(land,glints,lights);
 yield* market(land,lights);
 yield* oasis(land,glints,lights);
 yield* waterGardens(land,glints);
 roc(land,glints);
 festival(land,glints,lights);
 yield;
 land.updaters.push(illuminate(land,lights,glints),glints.finish);
}
