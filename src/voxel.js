import {village} from './voxel-mill.js';
import {maple} from './maple.js';
import {skyline} from './voxel-summits.js';
import {groves,leavesInAir} from './voxel-grove.js';
import {terraces} from './voxel-terrain.js';
import {rapids} from './voxel-water.js';
import {geode,windows} from './voxel-geode.js';

export function* voxelVale(land){
 land.motes=[];
 land.particles=(state,lights,steam)=>{
   if(state.high<.98)for(const f of land.motes)f(state,lights,steam);
 };
 yield* terraces(land);
 yield* skyline(land);
 yield* windows(land);
 yield* rapids(land);
 yield* geode(land);
 yield* groves(land);
 leavesInAir(land);
 maple(land);
 village(land);
}