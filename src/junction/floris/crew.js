import {v,PI,sin,cos,place,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join} from '../form.js';
import {sprout,husk,vine} from './sprout.js';
import {lemon} from '../kit.js';

export function gardeners(station){
 const {batch}=station;
 const opt={far:91,shadow:0,mirror:49};
 const heads=[0,2].map(id=>batch(sprout(id),1,opt));
 const arms=both.map(side=>batch(vine(side),2,opt));
 const b=new Shape();
 for(const j of both)join(b,husk(j<0?0:2),pose(v(1.234*j,5.702,4.284),0,0,0,.693));
 const uniforms=batch(b,1,opt);
 const lamps=both.map(()=>v());
 station.effects.push(({age:t},lights)=>{
   if(t<6.743)for(const p of lamps)lights.add(p,3.232,3.232,lemon,.517,.277);
 });
 return (m,t,wave)=>{
   uniforms(m);
   for(let i=0;i<2;i++){
     const j=both[i];
     lamps[i].set(1.871*j,3.484,8.994).applyMatrix4(m);
     const waveBack=windowed(.033,.27,.846,1.177,wave-.217*i);
     const look=smooth(4.451,6.462,t)*(1-smooth(7.51,9.713,t));
     const yaw=-.619*look+.079*sin(3.47*t+j);
     const p=v(j*1.23,6.572-.097*waveBack,4.187);
     const nod=.088*sin(4.13*t+j)+.157*waveBack;
     heads[i](m.clone().multiply(pose(p,yaw,nod,.066*cos(t*4.693+j),.673)));
     for(let k=0;k<2;k++){
       const arm=place(p,0,-.632,0);
       const raise=k===0?waveBack:0;
       const angle=-.19-.768*raise+.116*sin(5.369*t+i+PI*k);
       arms[k](m.clone().multiply(pose(arm,0,angle,.163*raise*cos(12*t),.871)));
     }
   }
 };
}
