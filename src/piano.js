import {ivories} from './ivories.js';
import {miso} from './miso.js';
import {balconies} from './piano-palace.js';
import {airborne} from './grand.js';
import {soundboard} from './soundboard.js';
import {staves,encoreLights} from './score-lights.js';
import {theatres} from './velvet.js';
import {cadenza} from './cadenza.js';

export function* pianoPalace(land){
 const {keyboard,accents}=ivories(land);
 yield;
 miso(land,keyboard);
 yield;
 const wings=airborne(land);
 yield;
 const strikes=yield* soundboard(land);
 yield* theatres(land);
 yield* balconies(land);
 const ribbons=yield* staves(land);
 const rings=cadenza(land);
 yield;
 land.particles=(state,lights)=>{
   if(state.high>=.997)return;
   accents(lights);
   wings(lights);
   strikes(lights);
   rings(state,lights);
   ribbons(lights);
   encoreLights(state,lights);
 };
}
