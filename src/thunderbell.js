import {downpour,rainEffects} from './rainfall.js';
import {eddyShaders,turbulence} from './storm-wind.js';
import {silk,rigging} from './storm-lines.js';
import {courier} from './pip.js';
import {cataract} from './cascades.js';
import {isles} from './rain-isles.js';
import {StormCore} from './storm-core.js';
import {tempest} from './storm-score.js';
import {lightning,flashShader} from './fulgur.js';

export function* thunderbell(land){
 const {view}=land;
 if(!view.stormCore)view.stormCore=new StormCore(view);
 if(!view.galeFX)view.galeFX={sky:view.stormCore.sky,charge:flashShader(view.u),...rainEffects(view.u),...eddyShaders(view.u),cataract:cataract(view.u),silk:silk(view.u)};
 land.fx=view.galeFX;
 view.compileStorm();
 land.flurries=[];
 land.particles=(state,lights,steam)=>{
   if(state.high<.985)for(let f of land.flurries)f(state,lights,steam);
 };
 tempest(land);
 yield;
 yield* downpour(land);
 yield* lightning(land);
 turbulence(land);
 yield* isles(land);
 yield* rigging(land);
 courier(land);
}
