import {v,PI,TAU,sin,cos,smooth,windowed,mix} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,arc,pose,leaf} from '../form.js';
import {orchid,plum,wine,fern,mint,pollen} from './botany.js';
import {gold,honey,lemon,rose,pearl} from '../kit.js';

const radial=(r,a,z)=>v(r*cos(a),r*sin(a),z);
const layers=[
 {count:11,size:1,offset:.621,first:4.179,last:5.748},
 {count:8,size:.693,offset:.406,first:4.716,last:5.871}
];

function calyx(){
 const b=new Shape();
 b.orb(v(0,0,-.246),1.869,1.823,1.303,fern,22,12,.592);
 for(let i=0;i<9;i++){
   const a=i*TAU/9;
   const start=radial(.71,a,-1.181),tip=radial(3.356,a,.017);
   const bend=radial(.491,a,-.461);
   const path=leaf(b,start,tip,bend,radial(1.335,a+PI*.5,.112),fern,mint,.617,8);
   tube(b,steps(9,path),t=>.122-.067*t,gold,.526,6);
 }
 return b;
}

function centre(){
 const b=new Shape();
 const forward=v(0,0,1);
 b.orb(v(0,0,.378),1.862,1.864,.742,wine,24,12,.656);
 b.hoop(v(0,0,.879),forward,1.474,.149,gold,27,7,.651);
 b.hoop(v(0,0,.951),forward,1.321,.084,pollen,26,6,-.911);
 b.orb(v(0,0,1.046),1.143,1.143,.784,plum,22,11,.631);
 // The centre is the lamp of the engine. The orbit of its small stamens
 // echoes the large astrolabe suspended above the tracks.
 b.orb(v(0,0,1.412),.893,.893,.623,gold,18,10,-.633);
 b.orb(v(0,0,1.761),.71,.713,.466,lemon,16,9,-.961);
 b.orb(v(0,0,1.917),.531,.527,.346,pearl,13,8,-.911);
 for(let i=0;i<15;i++){
   const a=i*TAU/15;
   const p=radial(1.553,a,.544);
   const q=radial(1.936+.456*sin(i*2.83),a+.193,1.393+.234*cos(i*2.4));
   const path=arc(p,radial(1.961,a,.976),radial(2.199,a+.187,.818),q);
   tube(b,steps(6,path),t=>.103-.05*t,honey,.557,6);
   b.orb(q,.201,.209,.186,i%3?lemon:rose,8,5,-.683);
 }
 return b;
}

export function* corolla(station){
 const {batch}=station;
 const outer=batch(calyx(),1,{far:314,shadow:82,mirror:71});
 const light=batch(centre(),1,{far:263,shadow:0,mirror:46});
 const under=pose(v(-.292,9.743,-2.724));
 yield;
 const petals=layers.map(({count},i)=>batch(orchid(i),count,{far:332,shadow:84,mirror:79}));
 const heart=v();
 let shine=0;
 station.effects.push(({age:t},lights)=>{
   if(t<6.93&&shine>.01)lights.add(heart,5.51,5.51,lemon,shine,.633);
 });
 yield;
 return (m,t,wave)=>{
   const greeting=windowed(0,.318,1.147,1.969,wave);
   const yaw=-.411-.39*smooth(5.541,6.841,t)+.046*sin(.873*t);
   const pitch=-.407+.071*cos(1.816*t)+.106*greeting;
   const axis=m.clone().multiply(under).multiply(pose(v(),yaw,pitch,.067*sin(1.211*t)));
   outer(axis);
   light(axis.clone().multiply(pose(v(),0,0,.433*t+1.119*greeting)));
   heart.set(0,0,2.326).applyMatrix4(axis);
   shine=windowed(4.469,5.399,6.309,6.791,t)*(.662+.113*sin(t*7.861)+.209*greeting);
   if(t>2.27&&t<6.724)station.target(axis,4.984,0,'floris');
   for(let layer=0;layer<layers.length;layer++){
     const {count,size,offset,first,last}=layers[layer];
     for(let i=0;i<count;i++){
       const a=i*TAU/count+layer*.247;
       const dt=.149*sin(2*a)+.266*(1-cos(a-1.27));
       const open=windowed(first+.413*dt,last+.448*dt,16.823-.52*dt,18.213-.416*dt,t);
       const folded=1.34+.026*sin(i+t);
       const spread=.041+.087*cos(i*3.78)+.14*layer+.043*sin(3.528*t+i)-.169*greeting;
       const petal=axis.clone().multiply(pose(radial(offset,a,.05+layer*.419),0,0,a));
       const scale=size*(1-.457*smooth(.17,-.857,sin(a)));
       petal.multiply(pose(v(),-mix(folded,spread,open),.112*sin(i*2.66)+.092,0,
         v(scale,scale*(layer?.869:.817),scale)));
       petals[layer](petal);
     }
   }
 };
}
