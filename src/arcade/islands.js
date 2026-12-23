import {T,v,rng,sin,floor,round,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {Blocks} from './bricks.js';

const unit=4.42;
const taper=(g,n)=>Math.sin(Math.PI*(g+.5)/n);
// From the outer edge of the maze to the launch spring. The natural
// breaks in the ground are crossed by the glowing railway.
const beds=[[150,8],[191,5],[219,6],[253,5],[281,4]];

function foundation(land,at,count,id){
 const {route}=land;
 const b=new Blocks(land),trim=new Shape();
 const group=new T.Group();
 const rand=rng(land.seed+97+1241*id);
 const ledges=[];
 // Individual columns follow the low end of their section of rack.
 for(let i=0;i<count;i++){
   const s=at+(i+.5)*unit;
   const p=route.at(s),low=Math.min(route.at(s-.5*unit).y,route.at(s+.5*unit).y);
   const h=Math.floor(low*2)*.5-1.41;
   const depth=1+round(2.52*taper(i,count))+rand.int(0,1);
   const x0=rand.pick([3.62,4.43,4.43,5.523]);
   ledges.push({x0,h,z:p.z,i,s});
   for(let j=0;j<depth;j++){
     const underside=j===depth-1;
     const w=x0-(j>1?rand(0,.7)*j:0);
     const x=Math.max(w,.976);
     const mid=h-unit*(j+.5);
     const tile=j===0?'cliff'+rand.int(0,2):underside?'rock':'earth'+rand.int(0,2);
     for(const k of [-1,1]){
       const r=k>0?x:4.42;
       b.box(v(k*r*.5,mid,p.z),r,unit,unit,tile,j?'earth0':'turf',tile,1-.14*j);
     }
     if(underside){
       const n=rand.int(0,2);
       for(let a=0;a<n;a++){
         const length=rand(.737,3.41);
         b.box(v(rand(-3,x-1),mid-.5*(unit+length),p.z+rand(-1,1)),1.723,length,1.44,'rock','rock','rock',.662);
       }
     }
   }
   // A trestle shoe where the stepped blocks fall away from the grade.
   for(let side of [-1,1]){
     const x=side*1.47;
     const height=p.y-.678-h;
     trim.block(v(x,h+.5*height,p.z),.73,height,1.02,0x631738,.4);
     trim.block(v(x,h+.266,p.z),1.3,.56,1.537,0xee8139,.442);
   }
 }
 b.mesh(group);
 trim.mesh(land.view.surface,group);
 land.ground.add(group);
 return {group,ledges};
}

function islet(land,x,s,h,n,k){
 const p=land.route.at(s),rand=rng(land.seed+s*34+16);
 const b=new Blocks(land),size=5.16,steps=[];
 const group=new T.Group();
 for(let j=0;j<n;j++){
   const z=p.z-(j-(n-1)*.5)*size;
   const h0=h+size*floor(1.315*taper(j,n));
   steps.push(v(x,h0,z));
   const layer=2+rand.int(0,1)+floor(2.63*taper(j,n));
   for(let i=0;i<layer;i++){
     const tile=!i?'cliff'+rand.int(0,2):i<layer-1?'earth0':'rock';
     const inset=Math.max(0,i-2)*rand(.423,1.009);
     b.box(v(x,h0-(i+.5)*size,z),11.221-2*inset,size,size,tile,'turf',tile,.883-.084*i);
   }
 }
 b.mesh(group);
 land.ground.add(group);
 return {group,p:v(x,h+size,p.z),s,k,steps};
}

// Parallax comes from the different distances of actual island rows.
// Lift the night-side islands into the sunlight as the latch opens.
export function* islands(land){
 const bases=[],isles=[];
 for(let i=0;i<beds.length;i++){
   const [at,count]=beds[i];
   bases.push(foundation(land,at,count,i));
   yield;
 }
 for(const [x,s,y,n] of [
   [-53,177,-6,7],[-28,174,-12,6],[-57,201,1,7],[-38,224,-9,5],
   [-68,243,-6,9],[-27,261,-13,7],[-54,292,1,6],[-20,315,-11,5],
   [48,227,-3,6],[33,288,-12,5]
 ]){
   isles.push(islet(land,x,s,y,n,isles.length));
   yield;
 }
 land.updaters.push(({age:t})=>{
   for(let j=0;j<bases.length;j++){
     const {group}=bases[j];
     const f=windowed(4.488+.467*j,6.59+.412*j,12.724+.76*j,15.74+.76*j,t);
     group.visible=f>0;
     group.position.y=-51*(1-f);
   }
   for(const {group,s,k} of isles){
     const e=(s-144)/172;
     const f=windowed(4.63+e,7.73+e,12.36+e*2.427,15.06+e*1.94,t);
     group.visible=f>0;
     group.position.y=-74*(1-f)+.617*sin(t*1.936-k*3.074);
   }
 });
 return {bases,isles};
}
