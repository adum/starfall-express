import {ceil,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps} from '../form.js';
import {ceramic,silver,marine,dusk,ink,gold,pearl} from '../kit.js';
import {lightRails} from './comet.js';
import {services,frame,level} from '../map.js';

// Omit entire stretches under the mirror plane before submitting them
// to the GPU. The camera and the shadow map still see the track bed.
export function deckClearance(mesh){
 mesh.geometry.computeBoundingBox();
 if(mesh.geometry.boundingBox.max.y<level-.012)mesh.layers.set(1);
}

// Sweep the same rail profile around banked bends and the upside-down
// part of the orbital. In particular the running face never flips at a
// vertical tangent. The hive's suspension shoes hang below the spine.
export function lengths(b,frames,x,y,w,h,c,finish){
 let prev;
 for(const q of frames){
   const ends=[q.xyz(x-w/2,y-h/2),q.xyz(x-w/2,y+h/2),q.xyz(x+w/2,y+h/2),q.xyz(x+w/2,y-h/2)];
   if(prev)b.band(prev,ends,c,finish);
   prev=ends;
 }
}
export function sleeper(b,q,x,y,w,h,d,c,finish){
 b.box(q.xyz(x,y),q.r.clone().multiplyScalar(w*.5),q.u.clone().multiplyScalar(h*.5),q.f.clone().multiplyScalar(d*.5),c,finish);
}
function run(b,path,id){
 const {body,color}=services[id];
 const rail=(...args)=>lengths(b,path,...args);
 if(id==='hive'){
   rail(0,1.18,2.12,2.03,marine,.31);
   rail(0,2.01,2.43,.52,ceramic,.45);
   for(const side of both){
     rail(1.07*side,1.21,.31,.71,body,.53);
     rail(1.26*side,.846,.13,.175,color,-.926);
     rail(.712*side,.083,.841,.265,silver,.45);
   }
   return;
 }
 if(id==='halo'){
   rail(0,-.725,3.11,1.47,marine,.31);
   rail(0,-.31,3.63,.44,ceramic,.41);
   rail(0,-1.284,3.4,.221,body,.23);
   for(const side of both){
     rail(1.55*side,-.792,.395,.71,color,-.914);
     rail(1.78*side,-.947,.183,.221,pearl,-.831);
   }
   return;
 }
 rail(0,-1.12,4.621,1.26,marine,.356);
 rail(0,-.39,5.936,.532,dusk,.473);
 for(const side of both){
   rail(2.865*side,-.786,.786,.641,ceramic,.45);
   rail(3.23*side,-1.052,.189,.246,color,-.96);
   rail(2.98*side,-.405,.524,.127,body,.29);
   rail(1.988*side,-.085,.271,.172,pearl,.81);
   rail(1.646*side,-.112,.116,.09,color,-.777);
   if(id==='march'){
     // The Basalt service walks on a second pair of flanged beams.
     rail(4.283*side,-.56,.931,.966,dusk,.518);
     rail(4.283*side,-.16,.789,.321,ceramic,.671);
     rail(4.734*side,-.451,.16,.176,color,-.781);
   }
 }
}
function crosspieces(b,q,id,i){
 const {body,color}=services[id];
 if(id==='hive'||id==='halo'){
   if(i%3)return;
   const y=id==='hive'?1.28:-.79;
   sleeper(b,q,0,y,id==='hive'?2.614:3.84,id==='hive'?2.12:1.47,.647,body,.387);
   sleeper(b,q,0,y,id==='hive'?2.743:3.97,id==='hive'?1.29:.718,.277,color,-.61);
   return;
 }
 sleeper(b,q,0,-.847,id==='march'?9.29:6.74,.828,.665,silver,.33);
 for(const side of both){
   sleeper(b,q,side*3.271,-.638,.389,.784,.872,body,.412);
   sleeper(b,q,side*3.473,-.652,.106,.424,.46,i%4?ink:color,i%4?.21:-.872);
 }
 if(i%4)return;
 sleeper(b,q,0,-1.657,5.271,1.03,1.78,body,.44);
 sleeper(b,q,0,-2.246,3.631,.332,2.12,marine,.389);
 sleeper(b,q,0,-2.453,1.872,.156,2.49,color,-.813);
 for(const side of both)b.bar(q.xyz(side*3.11,-.69),q.xyz(side*2.29,-1.946),.889,.412,gold,.62,q.f);
}

export function* guideways(station){
 const {land,lines}=station;
 lightRails(station);
 for(const [id,line] of Object.entries(lines)){
   if(id==='kite')continue;
   // Small independent lengths keep a whole loop out of the close shadow
   // pass when only a handful of its sleepers are in view.
   const segments=ceil(line.length/74);
   const step=id==='halo'?4.32:3.21;
   const count=max(1,ceil(line.length/(step*segments)));
   const detail=id==='hive'?2:1;
   for(let n=0;n<segments;n++){
     const path=steps(count*detail,u=>frame(line,(n+u)*line.length/segments));
     const b=new Shape();
     // A straight platform can share a single beam across many sleepers.
     const straight=q=>q.f.x===0&&q.f.y===0;
     run(b,path.filter((q,i)=>!i||i===path.length-1||!straight(q)||
       !straight(path[i-1])||!straight(path[i+1])),id);
     for(let j=0;j<count;j++)crosspieces(b,path[j*detail],id,n*count+j);
     deckClearance(b.mesh(land.view.surface,land.ground));
     if(n%4===0)yield;
   }
 }
}
