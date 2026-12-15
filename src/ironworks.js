import {v} from './math.js';
import {Shape} from './shape.js';
import {prepare,ignition} from './crucible-fx.js';
import {stamping} from './stamping.js';
import {ironMaster} from './hammersmith.js';
import {factoryYard} from './crown-yard.js';
import {floorCrew} from './pitcrew.js';
import {gates} from './iron-gate.js';
import {casting} from './iron-pour.js';
import {rollingHall} from './works-hall.js';

export function* ironworks(land){
 prepare(land);
 const b=new Shape();b.block(v(0,-8.49,-165),1700,1.6,1630,0x49303b,.68);
 b.mesh(land.view.surface,land.ground);
 yield;
 yield* rollingHall(land);
 yield* gates(land);
 yield* casting(land);
 yield* stamping(land);
 yield* ironMaster(land);
 yield* factoryYard(land);
 yield* floorCrew(land);
 ignition(land);
}
