import {v,mix,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {moveTime,chaseStart} from './pursuit.js';

const crumbId=(i,j)=>Math.round(i*3)+256*Math.round(j*3);
export function visits(walkers){
 const passed=new Map();
 for(const {steps} of walkers){
   for(let n=0;n+1<steps.length;n++){
     const a=steps[n],b=steps[n+1];
     for(const q of [0,1/3,2/3]){
       const id=crumbId(mix(a.i,b.i,q),mix(a.j,b.j,q));
       if(!passed.has(id))passed.set(id,[]);
       passed.get(id).push(chaseStart+(n+q)*moveTime);
     }
   }
 }
 return passed;
}

// Give every crumb the crossing times of just its own lane. This also
// lets a direct replay jump to any beat without simulating the swarm.
export function crumbs(land,walkers){
 const {route,board,cast}=land;
 const passed=visits(walkers);
 const dots=[],c=land.late?0x55ffed:0xffc67b;
 function stamp(a,b,q){
   const x=mix(a.x,b.x,q),z=mix(a.z,b.z,q);
   if(Math.abs(route.atZ(z).x-x)<3.76)return;
   const at=passed.get(crumbId(mix(a.i,b.i,q),mix(a.j,b.j,q)));
   dots.push({p:v(x,-.879,z),r:q?.485:.667,at});
 }
 for(const a of board.nodes)stamp(a,a,0);
 for(const {a,b} of board.open){
   stamp(a,b,1/3);
   stamp(a,b,2/3);
 }
 const b=new Shape();
 b.block(v(),1,.822,1,c,-.98);
 b.block(v(0,.445),.707,.091,.707,0xfffee1,-1);
 const piece=cast.piece(b,dots.length,false);
 cast.callbacks.push(({age})=>{
   if(age< -1.667||age>10.2)return;
   for(const {p,r,at} of dots){
     let size=r;
     if(at){
       for(const hit of at)size*=smooth(.17,.281,hit-age)+smooth(1.451,1.795,age-hit);
     }
     if(size>.02)cast.put(piece,cast.pose(v(p.x,p.y+board.drop,p.z),0,size));
   }
 });
}
