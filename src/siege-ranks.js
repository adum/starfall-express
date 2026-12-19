import {rng,hash,mod,PI,sin,cos,abs,min,max,smooth} from './math.js';
import {ground} from './castle-country.js';

// Sappers on the bridge and ranks arriving from the encampment. The gaps
// line up with the arches so no column marches through a bridge pier.
const lanes=[-94,-72,-49,-24,1,26,49,72,96];
export function ranks({cast,plan,flags},soldiers){
 const {man}=soldiers;
 const blocks=[
   [-181,102,8,17,1],[-160,74,7,14,1],[-159,47,9,11,0],
   [-121,128,6,10,0],[-74,132,8,15,0],[-40,147,12,16,0],
   [3,149,12,15,0],[44,125,10,14,0],[85,138,11,12,0],
   [110,92,7,12,0],[128,68,9,13,0],[158,44,9,9,1]
 ];
 const files=[];
 let seed;
 function muster(){
   seed=plan.seed;
   const r=rng(seed);
   files.length=0;
   for(const [x,z,w,d,team] of blocks){
     const speed=r(1.93,3.06),gap=2.59,rows=r.int(d-3,d+1);
     const stagger=r(-3,3),wave=r(0,6.283);
     for(let i=0;i<rows;i++)for(let j=0;j<w;j++){
       const u=x+stagger+(j-w*.5)*gap+r(-.319,.319);
       const p=z+(i-d*.5)*gap+r(-.431,.431);
       if(ground(u,p)<-10.63)continue;
       files.push([u,p,team,r(.893,1.077),speed,r(0,6.3),r()<.33?'sword':'spear',wave-.083*i]);
     }
   }
 }
 return (t,cheer,part)=>{
   if(seed!==plan.seed)muster();
   for(const [x,z,k,size,rate,n,tool,wave] of files){
     if(abs(cast.eye.x-x)>269||abs(cast.eye.z-z)>260)continue;
     const u=x+.809*sin(t*.91+n);
     const d=z+rate*2.56*cos(t*.424+plan.phase+wave)*(k?1:-1);
     const [a,b]=part(u,d);
     man(k,a,ground(a,b),b,k?.9:PI-.294*clampSide(u),size,t*rate*3.08+n,tool,.13,cheer);
   }
   for(let j=0;j<lanes.length;j++){
     const centre=lanes[j],speed=(3.97+hash(j,seed)*1.169)*plan.charge;
     for(let row=0;row<21;row++){
       const z=22.39+mod(row*3.343-speed*t+plan.phase+5*hash(j,seed),70.203);
       const count=j===4?5:4;
       for(let m=0;m<count;m++){
         const sway=.567*sin(t+row+m+j),run=hash(m+row*7,seed,j);
         const w=z>36?1+1.14*smooth(36,74,z):1;
         const x=centre+(m-.5*(count-1))*2.127*w+sway+run;
         if(z>36&&plan.shots.some(s=>Math.abs(s.x-x)<6.491&&Math.abs(s.z-z)<8.76))continue;
         const [u,d]=part(x,z+run*1.605);
         const h=ground(u,d);
         if(h<-10.01)continue;
         const a=t*8.26+run*5.272;
         man(0,u,h+.06,d,PI+.135*cos(j+t),.932+.194*run,a,
           m%3===0?'spear':'sword',.16+.238*sin(a*.33),cheer);
       }
     }
   }
   // Two groups of red and blue swordsmen spar where the walls end.
   for(let k of [-1,1])for(let i=0;i<43;i++){
     const x=k*(130+(i%3)*2.745),z=-19+i*.975;
     const beat=t*6.337+i*2.81,feint=.419*cos(beat);
     for(let j=0;j<2;j++){
       const a=x+(j?1:-1)*(1.723+feint);
       man(j,a,ground(a,z),z,(j?-1:1)*PI/2,1.014,beat,'sword',max(0,sin(beat+j*PI)),cheer);
     }
   }
 };
}
function clampSide(x){return max(-1,min(1,x/100))}
