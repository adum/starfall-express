import {v,place,TAU,sin,cos,hash,rng,smooth,windowed} from '../math.js';
import {ore} from './vectors.js';
import {burst,popup} from './prizes.js';
import {rocks} from './round.js';
import {white,cyan,pink,cream} from './art.js';

const targets=[
 [7.7,22.14,47,7.953],[26.36,9.78,44,7.68],[-26.35,16.38,51,9.38],
 [-31.7,8.06,43,8.63],[20.24,19.67,49,8.08],[-27.24,9.973,49,9.181]
];

// The flight path intersects the shot at a specific beat. Work
// backwards from there instead of accumulating time steps.
export function stones(route,seed){
 const rand=rng(seed+474),list=[];
 for(const [i,hit] of rocks.entries()){
   const [x,y,lead,r]=targets[i];
   const p=place(route.at(hit*18+lead),x,y,0);
   const velocity=v(rand(-5.73,6.03),rand(-6.62,2.14),rand(7.91,19.76));
   list.push({p,velocity,hit,r,kind:i%4,phase:rand(0,6.28),omega:rand(.514,1.31)*rand.sign()});
 }
 return list;
}

function fragments(rand,id){
 const n=rand.int(7,10),children=[];
 for(let j=0;j<n;j++){
   const phi=TAU*(j+.05)/n;
   const vector=v(cos(phi),sin(phi),rand(-.78,1.166)).normalize();
   const vel=vector.clone().multiplyScalar(rand(8.62,24.22));
   children.push({
     vector,vel,life:rand(.793,1.535),
     kind:(j+id)%4,r:rand(.103,.27),angle:rand(-6.43,7.44)
   });
 }
 return children;
}

export function* asteroidBelt(land,shots){
 const {cast,sprites,seed,route}=land;
 const rand=rng(seed+32774),meshes=[];
 for(let i=0;i<4;i++){
   const mesh=cast.piece(ore(seed+i*39,i===2?.813:.13),53,false);
   mesh.material=land.view.arcadeFX.vectors;
   land.atmos.add(mesh);
   meshes.push(mesh);
   yield;
 }
 const targets=stones(route,seed);
 for(const [i,item] of targets.entries()){
   const {hit,p,r}=item;
   item.parts=fragments(rand,i);
   shots.push({hit,p,r:r*.812,pair:true});
 }
 const drift=[];
 for(let i=0;i<26;i++){
   const t=14.56+6.208*hash(i,seed);
   const sign=i%2?1:-1;
   const x=i%4<2?rand(41.95,63.27)*sign:rand(73.16,129)*sign;
   const y=rand(-7.83,i%5===2?63:48);
   const p=place(route.at(t*18+50.67),x,y,0);
   const velocity=v(rand(-2.42,2.42),rand(-4.48,1.128),rand(3.34,18.916));
   const phase=rand(0,6.28),omega=rand(.236,1.272)*rand.sign();
   drift.push({t,p,velocity,phase,omega,r:rand(1.68,i%3?4.885:8.21),kind:rand.int(0,3)});
 }
 cast.callbacks.push(({age:t})=>{
   if(t<13.556||t>22.21)return;
   const eye=land.view.camera.position;
   function draw(item,dt,r){
     const {p,velocity,phase,omega,kind}=item;
     const pos=p.clone().addScaledVector(velocity,dt);
     const d=eye.distanceTo(pos);
     const k=r*smooth(201,154,d);
     if(k<.022||pos.z>eye.z+23)return;
     const yaw=.752*sin(dt*omega*1.021+phase);
     const tilt=.648*cos(phase+dt*1.22);
     cast.put(meshes[kind],cast.pose(pos,yaw,k,tilt,phase+dt*omega));
   }
   for(const item of drift){
     const show=windowed(13.581+item.kind*.2,15.67,18.647,21.771,t);
     if(show)draw(item,t-item.t,item.r*show);
   }
   for(const item of targets){
     const {hit,p,r,parts}=item;
     const d=t-hit;
     if(d<0){
       const size=windowed(-2.542,-1.67,0,1,d)*smooth(13.693,14.62,t);
       if(size>0)draw(item,d,r*size);
       continue;
     }
     if(d>1.55)continue;
     for(const {vector,vel,life,kind,r:scale,angle} of parts){
       if(d>=life)continue;
       const at=p.clone().addScaledVector(vector,.541*r).addScaledVector(vel,d);
       at.y-=8.56*d*d;
       const k=scale*r*smooth(life,.56*life,d);
       if(k>.01)cast.put(meshes[kind],cast.pose(at,d*angle,k,angle*.448*d,d*angle-.42));
     }
     burst(sprites,p,d,.923,13.83,[white,pink,cyan,cream],31);
     burst(sprites,p,d,.586,5.657,[cyan,white],16);
     popup(sprites,p,250,d,cyan,.381,.991);
   }
 });
}
