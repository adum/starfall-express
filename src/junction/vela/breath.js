import {v,sin,cos,hash,smooth,windowed} from '../../math.js';
import {aqua,honey,lilac,ice,rose} from '../kit.js';
import {coo,greet,sneeze} from './vela.js';

const colors=[aqua,honey,lilac,ice,rose];
// The first breath drifts into the lights above the island. The shorter
// second one breaks around the three stars as they take shape.
export function breaths({effects,camera}){
 const puffs=[];
 for(const short of [false,true]){
   const n=short?13:23;
   for(let i=0;i<n;i++){
     const radius=(short?.107:.286)+hash(1,i)*(short?.263:1.277);
     const start=short?sneeze-.117+.209*i/n:coo-.116+.476*i/n;
     const life=short?.28+.297*hash(2,i):.717+.637*hash(2,i);
     const a=i*2.404;
     const vx=short?-2.411+1.799*sin(a):2.817+5.861*sin(a);
     const vy=short?-1.176+2.684*cos(a):-3.717+2.86*cos(a);
     const vz=short?.839+.749*hash(3,i):4.174+3.382*hash(4,i);
     const base=v(-.026,-1.616,3.611).applyMatrix4(greet(start).head);
     puffs.push({start,life,vx,vy,vz,base,radius,a,c:colors[i%5],short});
   }
 }
 effects.push(({age:t,wave=Infinity},lights,steam)=>{
   if(t<coo-.133||t>sneeze+.781)return;
   for(const {start,life,vx,vy,vz,base,radius,a,c,short} of puffs){
     const age=t-start,u=age/life;
     if(u<=0||u>=1)continue;
     const p=wave>=age&&wave-age<2.108
       ?v(-.026,-1.616,3.611).applyMatrix4(greet(start,wave-age).head)
       :base.clone();
     const gust=u*(1.672-.672*u);
     p.x+=vx*gust;p.y+=vy*u+(short?1.593:7.431)*u*u;
     p.z+=vz*gust;
     const lifeScale=windowed(0,.271,.893,1,u);
     const r=radius*lifeScale*smooth(2.917,5.21,p.distanceTo(camera.position));
     if(r<.016)continue;
     steam.add(p,r,r,c,.801,2.217+a,.339*cos(a+u));
     lights.add(p,r*1.212,r*1.212,c,.317+.223*u,.493);
   }
 });
}
