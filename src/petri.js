import {slide,agar,glass,film} from './petri/dish.js';
import {silica,diatoms} from './petri/diatoms.js';
import {pipette,splashRim,dropper} from './petri/dropper.js';
import {corkscrew,eddies} from './petri/spirals.js';
import {plankton,suspension} from './petri/motes.js';
import {laboratory,cabinet} from './petri/bench.js';
import {bearSkin,tardigrade} from './petri/bear.js';
import {island,buds,gardens} from './petri/bed.js';
import {objective,shaft,microscope} from './petri/scope.js';
import {startSlide} from './petri/specimens.js';
import {cellMaterials,swimmers} from './petri/cells.js';

export function* petriPassage(land){
 land.view.compileDish({agar,glass,film,cabinet,objective,shaft,island,buds,bearSkin,plankton,pipette,splashRim,silica,corkscrew,...cellMaterials});
 yield;
 startSlide(land);
 slide(land);
 microscope(land);
 laboratory(land);
 yield;
 gardens(land);
 yield;
 yield* swimmers(land);
 tardigrade(land);
 suspension(land);
 yield;
 dropper(land);
 diatoms(land);
 eddies(land);
 yield;
}
