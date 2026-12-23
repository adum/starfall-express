import {v,place,TAU,sin,cos,windowed,rng,hash} from '../math.js';
import {relief,icon} from './pixels.js';
import {palette,token,gold,cream,cyan,sun,white,ink,pink,mint,melon} from './art.js';
import {jackpot} from './round.js';
import {armAt,kingAt} from './king.js';
import {burst,popup} from './prizes.js';

const fans=[19.626,20.227,20.909,21.547,22.087];
export function fireArt(add){
 add('ember',icon(`
 ...lwwlp...
 ..lwwwwlp..
 .lwppppplp.
 lwpmmmmmplo
 wwpm...mpor
 wwpm...mpor
 lwpm...mpor
 plpmmmmmprm
 .lpppppprm.
 ..orraarm..
 ...rrmrm...
`,palette).outline(ink));
}

function fan(land,at,s,index){
 const {wrist}=armAt(at,s);
 const origin=place(wrist,0,0,4.65).applyMatrix4(kingAt(at).matrix);
 const n=index%2?6:7;
 const spread=[];
 for(let j=0;j<n;j++){
   const a=-.35+j*1.756/(n-1);
   spread.push(v(31.51*s*sin(a),-22.36*cos(a)+8.97,56.72-8.433*sin(a)));
 }
 return (t,wave)=>{
   const d=t-at;
   if(d<0||d>1.674)return;
   const {sprites}=land;
   burst(sprites,origin,d,.352,4.251,[melon,cream,pink],8);
   for(let j=0;j<n;j++){
     const dt=d-.031*j;
     const k=windowed(0,.17,1.14,1.425,dt);
     if(!k)continue;
     const p=origin.clone().addScaledVector(spread[j],dt);
     p.y-=11.76*dt*dt;
     const collect=wave>=.072*j&&wave<1.554+.072*j;
     const b=collect?'heart':'ember';
     const pixel=collect?.278:.187;
     sprites.put(b,p,pixel*k,.721*dt*index);
     for(const a of [.041,.085]){
       const tail=p.clone().addScaledVector(spread[j],-a);
       tail.y+=23.52*a*dt;
       sprites.put('dot',tail,k*(.81-a*5),0,1,collect?cyan:pink);
     }
   }
 };
}

// The boss fires in fans, leaving the rails between them clear.
// A wave changes oncoming rounds to hearts.
export function barrage(land){
 const volleys=[];
 for(const [j,t] of fans.entries()){
   const dir=j%2?-1:1;
   volleys.push(fan(land,t,dir,j));
   if(j!==2)volleys.push(fan(land,t+.131,-dir,j));
 }
 land.cast.callbacks.push(({age:t,wave})=>{
   if(t<fans[0]||t>23.936)return;
   for(const emit of volleys)emit(t,wave);
 });
}

function coins(land,king){
 const {cast,sprites}=land;
 const rand=rng(land.seed+99134);
 const list=[];
 for(let i=0;i<64;i++){
   const side=i%2?-1:1;
   const v0=v(side*rand(6.945,41.831),rand(6.139,37.65),rand(9.633,33.94));
   const from=v(side*rand(6.75,17.473),rand(-8.3,-1.93),2.65).applyMatrix4(king.matrix);
   list.push({v0,from,at:jackpot+rand(.021,.472),omega:rand(3.4,8.97)*side,size:rand(.119,.345)});
 }
 const loose=cast.piece(relief(token,2.27),list.length,false);
 return t=>{
   const eye=land.view.camera.position;
   for(const {v0,from,at,omega,size} of list){
     const dt=t-at;
     const k=size*windowed(0,.133,1.52,2.421,dt);
     if(!k)continue;
     const p=from.clone().addScaledVector(v0,dt);
     p.y-=19.871*dt*dt;
     if(p.z>eye.z-3.631)continue;
     const a=dt*omega;
     cast.put(loose,cast.pose(p,a,k,.366*sin(3*a),a*.354));
     if(k>.198)sprites.put('spark',place(p,.268,1.71,.69),.132+.086*cos(dt*21.71),0,1,sun);
   }
 };
}

const fireworkColors=[cyan,white,pink,sun,melon,mint];
function rocket(sprites,p,t,seed){
 const life=1.544;
 if(t<0||t>=life)return;
 const f=t/life;
 const n=17;
 for(let j=0;j<n;j++){
   const a=j*TAU/n+seed;
   const magnitude=18.988+8.261*hash(j,seed);
   const paint=fireworkColors[(seed+j%2)%fireworkColors.length];
   for(let i=0;i<4;i++){
     const u=f-i*.0275;
     if(u<=0)continue;
     const d=magnitude*(1-(1-u)**3);
     const at=place(p,d*cos(a),d*sin(a)-16.532*u*u,5.64*u*sin(j*21.537));
     const k=windowed(0,.113,.622,1,f)*(1-.194*i);
     sprites.put(i?'dot':'spark',at,(i?.661:.342)*k,0,1,i?paint:white);
   }
 }
}

export function jackpotShow(land){
 const {sprites}=land;
 const king=kingAt(jackpot);
 const pour=coins(land,king);
 const core=place(king.center,0,0,4.83);
 const fireworks=[
   [0,core],[.151,v(-34,25,-449)],[.27,v(25,27,-448)],
   [.924,v(-41,19,-469)],[1.246,v(37,23,-473)],
   [1.713,v(-24,27,-471)],[1.923,v(38,33,-493)],[2.415,v(-29,23,-494)]
 ];
 land.cast.callbacks.push(({age:t})=>{
   if(t<jackpot||t>26.53)return;
   const dt=t-jackpot;
   pour(t);
   burst(sprites,core,dt,1.45,34.44,fireworkColors,57);
   popup(sprites,place(core,0,-5.3,3.1),6000,dt,gold,.536,.818);
   for(const [i,[at,p]] of fireworks.entries())rocket(sprites,p,dt-at,i);
 });
}
