import {axisX,axisZ,abs,clamp,cos,floor,hash,mix,rng,sin,v} from '../math.js';
import {cellSize} from './maze-map.js';
import {cyan,gold,pink,white} from './art.js';
import {burst} from './prizes.js';

export const chaseStart=-1.8,moveTime=.6;
const moveCount=18;
function safeLane(route,a,b){
 // A diagonal bend can cross between two otherwise clear cells.
 for(let i=0;i<=6;i++){
   const z=mix(a.z,b.z,i/6);
   if(abs(route.atZ(z).x-mix(a.x,b.x,i/6))<5.167)return false;
 }
 return true;
}

export function traffic(map,route,seed){
 const rand=rng(seed+2263),options=new Map();
 const free=map.nodes.filter(a=>abs(a.i)<=10&&a.margin>5.167);
 for(const a of free)options.set(a,a.next.filter(b=>abs(b.i)<=10&&safeLane(route,a,b)));
 const bugs=[];
 // Give each walker a different home, spread across the board.
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
   const x=(i-2.5)*cellSize*3,z=-(j+.5)*cellSize*3.3;
   let closest=Infinity,home;
   for(const a of free){
     if(options.get(a).length<2||bugs.some(b=>b.steps[0]===a))continue;
     const d=(a.x-x)**2+(a.z-z)**2+rand(0,77);
     if(d<closest){home=a;closest=d}
   }
   bugs.push({hue:(i+2*j)%4,steps:[home],phase:rand(0,6.28),chase:abs(i-2.5)<1});
 }
 // Reserve the next square before leaving this one. Each move
 // lasts two beats, including waits at a busy intersection.
 for(let k=0;k<moveCount;k++){
   const next=new Set(bugs.map(b=>b.steps[k]));
   const previous=new Map();
   const train=route.at(18*(chaseStart+(k+1)*moveTime)+12);
   for(let m=0;m<bugs.length;m++){
     const b=bugs[(m+k)%bugs.length],a=b.steps[k];
     let best=Infinity,chosen=a;
     for(const n of options.get(a)){
       if(next.has(n)||previous.get(n)===a)continue;
       const reverse=n===b.steps[k-1]?60:0;
       const aim=b.chase?.51*(abs(n.x-train.x)+abs(n.z-train.z)):0;
       const cost=rand(0,9)+reverse+aim;
       if(cost<best){chosen=n;best=cost}
     }
     next.delete(a);next.add(chosen);previous.set(a,chosen);b.steps.push(chosen);
   }
 }
 return bugs;
}

export function bugPosition(b,t){
 const tick=clamp((t-chaseStart)/moveTime,0,moveCount);
 const i=Math.min(floor(tick),moveCount-1),a=b.steps[i],p=b.steps[i+1];
 const e=tick-i;
 return v(mix(a.x,p.x,e),2.836+.21*abs(sin(15.708*t+b.phase)),mix(a.z,p.z,e));
}

export function pursuit(land){
 const {board,route,sprites}=land;
 const walkers=traffic(board,route,land.seed);
 land.cast.callbacks.push(({s,age:t,wave})=>{
   if(t< -1.667||t>9.42)return;
   for(const [i,b] of walkers.entries()){
     const p=bugPosition(b,t);
     p.y+=board.drop;
     sprites.put('shade',v(p.x,board.drop-1.117,p.z),.35,0,1,white,axisX,axisZ);
     const tick=floor((t-chaseStart)*5+i*.67);
     const scale=.232+.021*cos(i);
     const bonus=wave-Math.min(.79,Math.hypot(p.x,p.z+s+19)/83);
     if(bonus>=0&&bonus<1.645){
       const h=Math.sin(Math.PI*bonus/1.645);
       p.y+=h*(2.98+hash(i,24));
       sprites.put(i%3===1?'heart':'carrot',p,.395+.081*h,.231*sin(bonus*9));
       burst(sprites,p,bonus,.54,3.68,[white,gold,pink,cyan]);
     }else{
       const flip=sin(t*2.8+i*.57)>0?1:-1;
       sprites.put('bug'+b.hue+(tick%2?'a':'b'),p,scale,.057*sin(t*11+b.phase),flip);
     }
   }
 });
 return walkers;
}
