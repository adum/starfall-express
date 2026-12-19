import {v,axisY,sin,cos,smooth,min,mod,windowed,place} from '../../math.js';
import {pose} from '../form.js';
import {child} from '../tailor.js';
import {pearl} from '../kit.js';
import {greet,sneeze,stable} from './vela.js';
import {roll} from '../trips.js';
import {connection} from '../stock.js';
import {nightlights,radiance,crescent} from './nightlights.js';
import {heart} from '../post/airmail.js';
import {bubble,saucer,engine,chain,stack,wheels} from './bubbles.js';

const stars=[radiance,crescent,[0xff93c2,0xd943a4,0x802ba3]];

// The train is blown out towards us before it swings round to join
// the express. Each carriage starts at the muzzle a little later and
// fans out as its bubble inflates. Keep the dream entirely seekable.
export function dream(t,i,wave=Infinity){
 const start=sneeze-.082+.062*i,u=t-start;
 if(u<=0||u>=2.193)return null;
 const q=greet(start,wave>=u?wave-u:Infinity);
 const p=v(-.053,-1.679,3.784).applyMatrix4(q.head);
 const a=smooth(0,.294,u);
 const spread=i*1.248*windowed(.17,.329,.786,1.588,u);
 const x=6.238-1.136*sin(5.627*(u-.181))+3.146*roll(u-.376,.847);
 const origin=stable.z+10.713;
 const z=origin+16.293*u-48.116*roll(u,.252);
 const y=7.645-1.482*cos(4.84*(u-.098))+1.414*smooth(.237,.792,u)+3.71*roll(u-1.177,.512);
 const size=(i?.889-i*.132:.886)*windowed(.013,.294,1.782,2.193,u);
 const at=v(x+(1-a)*(p.x-7.206-4.802*u)+spread,
   y+(1-a)*(p.y-6.327-u*2.751),z+(1-a)*(p.z-origin));
 const yaw=-1.476-.776*smooth(.184,.522,u)-.628*smooth(.841,1.511,u);
 const pitch=-.154*sin(4.714*u)+.086*cos(6.814*u);
 return {at,size,u,yaw,pitch};
}

export function dreams(station){
 const {batch}=station;
 const opt={far:81,shadow:0,mirror:0};
 const base=batch(saucer(),3,{...opt,colors:true});
 const loco=batch(engine(),1,opt),spin=batch(wheels(),8,opt),link=batch(chain(),2,opt);
 const sphere=batch(bubble(),3,{...opt,order:4,material:station.view.junctionFX.pane});
 const children=nightlights(station,3),drops=[];
 const joy=batch(heart(),5,opt);
 const vapor=[];
 station.motion.push(({age:t,wave=Infinity})=>{
   drops.length=vapor.length=0;
   if(t<sneeze-.082||t>sneeze+2.24)return;
   let last;
   for(let i=0;i<3;i++){
     const c=dream(t,i,wave);
     if(!c||c.size<.002)continue;
     const {at,size,u,pitch,yaw}=c;
     const bank=.097*cos(9.472*u);
     const m=pose(at,yaw,pitch,bank,size);
     const dye=stars[i];
     base(m,dye);sphere(m);
     if(!i){
       loco(m);
       // Little hearts replace the bubbles from the stack during a wave.
       // Keep the steam drifting backwards in the engine's own frame.
       const signed=t-wave>13.817&&wave<4.116;
       for(let j=0;j<5;j++){
         const k=mod(u+j*.108,.54)/.54;
         const life=windowed(.014,.227,.753,1,k)*smooth(0,.24,u-.072);
         const r=(.162+.153*k)*life*size;
         if(r<.002)continue;
         const p=place(stack,.19*sin(j*6.61+k*4.414),k*1.598,-2.227*k*k).applyMatrix4(m);
         if(signed&&j%2===0)joy(pose(p,-.197,.03,.333*cos(6.128*k),r));
         else vapor.push({p,r:r*1.99,k});
       }
     }
     const lean=-.304-.291*smooth(.503,1.396,u);
     const bow=.091+.119*sin(6.221*u);
     const twirl=.229*sin(10.742*u)+.397*windowed(.263,.521,.66,.988,wave);
     const star=pose(place(at,0,.062*size,0),lean,bow,twirl,.684*size);
     children(star,dye,windowed(.218,.302,.368,.473,u));
     station.target(star,1.563*size,0,'stars');
     for(let k=0;k<(i?2:4);k++){
       const axle=v(0,-.988,-.479+.688*k);
       spin(child(m,axle,0,27.46*u,0,k>1?.821:1));
     }
     const joint=v(0,-.846).applyMatrix4(m);
     if(last){
       const r=min(last.size,size);
       link(connection(last.joint,joint,axisY).scale(v(r,r,1)));
     }
     last={joint,size};
     drops.push({p:at,c:dye[0],r:2.7*size});
   }
 });
 station.effects.push((state,lights,steam)=>{
   for(const {p,r,k} of vapor)steam.add(p,r,r,pearl,.913,2.817+k,.136*sin(7*k));
   for(const {p,c,r} of drops)lights.add(p,r,r,c,.327,.141);
 });
}
