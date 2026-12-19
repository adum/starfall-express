import {v,TAU,sin,cos,hash,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,leaf,steps,tube} from '../form.js';
import {peony,blush,peach,pollen} from './botany.js';
import {ahead,lilac,rose,honey,lemon} from '../kit.js';

function flake(a,c){
 const b=new Shape();
 const vein=leaf(b,v(0,0,-.671),v(.126,.041,.655),v(.064,-.185,.09),v(.481,.114,-.093),a,c,-.621,6);
 tube(b,steps(5,vein),u=>.039-.028*u,c,-.817,4);
 return b;
}

// Sunlight from the newly opened lamp shakes a ribbon of petals loose.
// They stay in the air behind the Express, independent of its speed.
// Use absolute release times so rewinding through the shower works too.
export function orchard(station,train){
 const tones=[[peony,blush],[rose,lilac],[peach,lemon]];
 const count=23,seed=station.land.seed;
 const scatter=tones.map(([a,c])=>station.batch(flake(a,c),count,{far:99,shadow:0,mirror:0}));
 const petals=Array.from({length:count*tones.length},(_,i)=>{
   const h=j=>hash(seed,i,j);
   const birth=5.272+1.114*h(1);
   const base=train.line.at(train.trip.position(birth));
   return {birth,life:2.013+1.06*h(2),base,index:i%tones.length,
     a:TAU*h(3),size:.291+.499*h(4),span:17.173+18.783*h(5),
     lift:4.208*h(6)-2.934,breeze:32.617*h(7)+3.114,rate:3.167+3.374*h(8)};
 });
 station.motion.push(({age:t})=>{
   if(t<5.272||t>9.46)return;
   for(const {birth,life,base,index,a,size,span,lift,breeze,rate} of petals){
     const k=t-birth,u=k/life;
     if(u<=0||u>=1)continue;
     const up=sin(Math.PI*u),f=a+rate*k;
     const x=-1.399-span*u*(1.722-.722*u)+.739*up*cos(f);
     const y=10.547+(lift+1.486)*up-2.073*u*u+.61*sin(f)*up;
     const z=-.608+4.611*sin(5.036*u)-breeze*u*u;
     const p=base.clone().add(v(x,y,z));
     const r=size*windowed(0,.116,.748,1,u)*smooth(2.943,6.611,p.distanceTo(station.camera.position));
     if(r>.008)scatter[index](pose(p,a+2.6*u,.419+.765*cos(f),f,r));
   }
 });
 // Smaller showers play in sequence above the carriages, and repeat
 // when a passenger hails a particular service.
 station.effects.push(({age:t,wave=Infinity},lights)=>{
   if(t<5.17||t>15.963)return;
   for(const q of train.active){
     if(ahead(station.camera,q.p)<-14)continue;
     const i=q.index;
     const automatic=t-(i?6.398+(i-1)*.237:5.319);
     const respond=wave-.133*i;
     const k=respond<1.687&&automatic>1.483?respond:automatic;
     if(k<0||k>1.793)continue;
     const n=i?15:36;
     for(let j=0;j<n;j++){
       const f=(k-.491*hash(j,i,61))/(.917+.381*hash(j,i,27));
       if(f<=0||f>=1)continue;
       const a=j*2.41+f*.672+i*.446;
       const r=(i?6.843:8.631)*f;
       const p=i?q.xyz(r*sin(a)-2.993*f,10.186+4.292*f*(1.715-f),r*cos(a)):
         q.xyz(-1.223-12.671*f,10.466+r*sin(a)*.583,1.003+.692*r*cos(a));
       const light=windowed(0,.174,.691,1,f);
       const d=(.917+1.11*hash(j,61))*smooth(6.714,19.117,p.distanceTo(station.camera.position));
       lights.add(p,d,d,j%3?j%2?lemon:pollen:i%2?honey:lilac,.646*light,.627);
     }
   }
 });
}
