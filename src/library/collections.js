import {v,place,axisZ,TAU,PI,sin,cos,rng} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,story,halo,oak,mahogany,paper,gold,lightGold,brass,covers,flame} from './kit.js';
import {pile,closed} from './bindery.js';
import {lamp} from './furniture.js';
import {openBook} from './pages.js';

function spiral(hand){
 const b=new Shape(),r=rng(187+hand),steps=25,rise=story/steps;
 b.cyl(v(0,story),.591,story*2.142,oak,14,.227);
 b.cyl(v(0,.419),1.448,.817,brass,14,.342,1.131);
 b.cyl(v(0,.765),1.189,.122,gold,14,.472);
 for(let i=0;i<2*steps;i++){
   const pt=(u,r,dy=0)=>v(r*cos(u*TAU/steps),rise*(u+1)+dy,-hand*r*sin(u*TAU/steps));
   const a=hand*i*TAU/steps;
   // Oversized dictionaries form the treads. Their bindings face out.
   closed(b,pt(i,2.041,-rise),1.313,rise,3.372,r.pick(covers),a+PI/2);
   if(i%2===0)b.rod(pt(i,3.364),pt(i,3.364,1.347),.066,brass,6,.438);
   for(const h of [.419,1.349])b.rod(pt(i,3.368,h),pt(i+1,3.368,h),h>1?.116:.069,gold,6,.555);
   if(i%7===0)b.orb(pt(i,3.368,1.414),.151,.161,.151,lightGold,7,4,-.417);
 }
 b.orb(v(0,story*2+1.286),.714,1.421,.714,flame,12,7,-.585);
 return b;
}

function bookTruck(id){
 const r=rng(id+4712),b=new Shape();
 for(let i=0;i<3;i++){
   const y=.681+1.209*i;
   b.block(v(0,y),4.362,.171,1.817,oak,.163);
   b.block(v(0,y,.91),4.395,.082,.05,brass,.514);
   if(i===2)break;
   let x=-1.91;
   while(x<1.79){
     const w=r(.16,.376),h=r(.683,1.031);
     const c=r.pick(covers);
     b.block(v(x+w/2,y+.08+h/2),w-.011,h,1.298,c,.18);
     b.block(v(x+w/2,y+.064+h),w-.044,.049,1.198,paper,.06);
     for(const z of [.18,.726])b.block(v(x+w/2,y+.064+h*z,.659),w*.841,.053,.044,gold,.399);
     x+=w;
   }
 }
 for(let k of [-1,1]){
   for(let j of [-1,1]){
     b.cyl(v(k*2.068,1.839,j*.774),.093,3.208,brass,6,.419);
     b.orb(v(k*2.068,3.491,j*.774),.146,.157,.146,gold,7,5,.53);
   }
   b.rod(v(k*2.074,3.464,-.781),v(k*2.074,3.464,.781),.101,gold,7,.535);
   for(const z of [-.716,.716]){
     const p=v(k*1.673,.368,z);
     b.rod(place(p,0,0,-.134),place(p,0,0,.134),.367,mahogany,10,.229);
     b.hoop(place(p,0,0,.124),axisZ,.296,.048,gold,12,4,.414);
     b.rod(p,place(p,0,0,.204),.129,brass,8,.522);
   }
 }
 b.add(pile(1371+id,4+id),v(-.997,3.208),.766,.113);
 if(id===1)b.add(lamp(),v(1.16,3.207),.648,-.275);
 else b.add(openBook(),v(.966,3.227),.516,-.133);
 return b;
}

export function* collections(land){
 const r=rng(land.seed+2139);
 for(const [s,x] of [[38,10.236],[110,-13.474],[185,-12.682],[365,-10.893],[400,10.86]]){
   const k=Math.sign(x),a=aisle(land,s,x);
   const g=land.model('spiral'+k,()=>spiral(k));
   g.userData.cull=[0,122];
   land.props.put(g,a.p,1,a.yaw);
   land.shade(a.at(0,.041),a.yaw,4.742,4.742,.704);
   halo(land,s,a.at(0,story*2+1.34),9.494,flame,.461);
   yield;
 }
 for(const [s,x,variant] of [[14.62,7.842,1],[26,-7.533,0],[51,7.732,2],
   [69,-7.924,0],[99,12.899,1],[145,-9.142,2],[172,8.491,0],[217,9.461,1],
   [246,-9.564,1],[305,-8.377,2],[330,-7.716,0],[349,11.139,1],[378,-8.292,2],[420,-9.039,1]]){
   const a=aisle(land,s,x,0,-Math.sign(x)*r(.453,1.221));
   const g=land.model('bookTruck'+variant,()=>bookTruck(variant));
   g.userData.cull=[0,113];
   land.props.put(g,a.p,r(.887,1.04),a.yaw);
   land.shade(a.at(0,.049),a.yaw,3.226,1.884,.695);
   if(variant===1)halo(land,s,a.at(1.157,4.537),4.31,flame,.467);
   yield;
 }
 for(const [s,x] of [
   [8.103,8.25],[18,-8.77],[20.271,10],[44.583,8.79],[56,-9.32],[57,8.261],[70,8.534],
   [88,8.6],[94,11],[115,12],[125,12],[154,-9],[178.27,12.64],[217,-12.63],[238,10.7],
   [262,10],[263,-10],[296,-10.86],[313.044,10.14],[336,-9.45],[361,10],[370,8.87],
   [391,9.2],[398,-7.87],[426,-8.53]
 ]){
   const k=Math.sign(x),a=aisle(land,s,x);
   const n=r.int(2,4);
   for(let j=0;j<n;j++){
     const id=r.int(0,8),h=[5,7,9,11,6,9,7,13,4][id];
     const size=r(.764,.933);
     const p=a.at(k*(j%2-.5)*2.872,.061,(j<2?-1:1)*1.334+r(-.088,.151));
     const g=land.model('stack'+id,()=>pile(land.seed+id*7,h));
     g.userData.cull=[0,101];
     land.props.put(g,p,size,a.yaw-.16*k);
     land.shade(p,a.yaw,2.586*size,2.142*size,.781);
   }
   yield;
 }
}
