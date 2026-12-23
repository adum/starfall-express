import {T,v,smooth} from './math.js';
import {material} from './render.js';
import {wakeMaterial} from './wakes.js';
import {tails,veilF} from './comet/tails.js';
import {chipV,chipF,sprayV,sprayF,ejecta} from './comet/ejecta.js';
import {nucleus,fissures,release} from './comet/path.js';
import {breakup,stoneV,stoneF} from './comet/crust.js';

export function cometMaterials(view){
 const plume={...view.u,coach:{value:v()},engine:{value:v()}};
 return {
   chip:material(plume,chipV,chipF,{transparent:true,side:T.FrontSide}),
   spray:material(plume,sprayV,sprayF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true}),
   veil:wakeMaterial(view,veilF),
   stone:material(view.u,stoneV,stoneF,{side:T.FrontSide,transparent:true})
 };
}

export function* greatFlyby(pass){
 const head=pass.group();
 pass.animate((t,state)=>{
   const p=nucleus(t,pass.view.w/pass.view.h,head.position),origin=pass.root.position;
   let power=.65;
   for(const f of fissures){
     const age=t-release(f);
     power+=1.08*smooth(-.095,.071,age)*smooth(.682,.109,age);
   }
   pass.view.u.coma.value.set(p.x+origin.x,p.y+origin.y,p.z+origin.z,
     power*smooth(.1,.8,state.space)*smooth(2.41,1.31,t));
 });
 const stone=(parent,g)=>{
   const m=new T.Mesh(g,pass.comet.stone);
   m.renderOrder=7;parent.add(m);
   return m;
 };
 const rock=yield* breakup(pass,head,stone);
 yield* tails(pass,head,rock);
 yield* ejecta(pass,head);
}
