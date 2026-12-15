import {conduit,filings} from './flux.js';
import {predator} from './pulse-ray.js';
import {receivers} from './receivers.js';
import {copperwood} from './copperwood.js';
import {alloy} from './field-metal.js';
import {basin,domains} from './quicksand.js';

export function* lodestar(land){
 alloy(land);conduit(land);
 yield* basin(land);
 yield* copperwood(land);
 yield* domains(land);
 yield* filings(land);
 yield* receivers(land);
 yield* predator(land);
}
