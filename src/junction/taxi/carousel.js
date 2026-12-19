import {v,PI,TAU,sin,cos,place,hash,mod,clamp} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,lathe,tile,both,pose} from '../form.js';
import {forecourt} from './cabs.js';
import {suitcase} from '../passengers/valises.js';
import {ink,marine,coral,copper,pearl,aqua,silver,honey,gold,lemon} from '../kit.js';
import {travelers} from '../passengers/costumes.js';
import {letters} from '../type.js';
import {caseBeat} from '../refrain.js';

const center=point(38.285,forecourt,103.614),radius=3.567;
function belt(){
 const b=new Shape();
 lathe(b,v(),[
   [0,4.211],[.315,4.561,marine],[.463,4.639,aqua,-.619],
   [.541,4.684,marine],[.656,4.746,silver],[.739,4.767,gold],
   [.792,4.623,honey],[.754,4.554,marine],[.759,2.413,ink],
   [.876,2.346,marine],[.914,2.262,lemon,-.622],
   [1.628,1.776,marine],[1.802,1.716,gold],[1.827,.011,copper]
 ],32);
 b.cyl(v(0,2.322),.906,1.916,marine,12,.476,.749);
 b.cyl(v(0,2.687),.87,.261,aqua,12,-.643);
 for(const j of both){
   tile(b,v(0,3.491,j*.567),5.116,1.761,.588,.634,marine,.374,j<0?PI:0);
   tile(b,v(0,3.481,j*.641),4.82,1.566,.129,.586,coral,.418,j<0?PI:0);
   letters(b,(x,y)=>v(j*x,3.45+y,j*.721),'BAGS',.956,pearl);
 }
 return b;
}

function rollers(){
 const b=new Shape();
 for(let k=0;k<36;k++){
   const a=k*TAU/36;
   const p=v(radius*sin(a),.758,radius*cos(a));
   b.block(p,.097,.023,2.083,k%4?0x455577:honey,.433,a);
 }
 return b;
}

// A case can make more than one lap before its owner comes to collect
// it. Straps, clasps and the railway stamps match the porters' luggage.
export function carousel(station){
 const {batch,model,target}=station;
 model('carousel',belt,244,83,0)(center,1,-.593);
 const opt={far:151,shadow:64,mirror:0};
 const spin=batch(rollers(),1,opt);
 const bags=[0,1,2].map(i=>batch(suitcase(i),4,{...opt,colors:true}));
 const palette=travelers.porter[1];
 const cases=Array.from({length:12},(_,i)=>{
   const j=(i+station.land.seed)%12;
   const color=palette[Math.floor(hash(j,18)*palette.length)%palette.length];
   return {i,angle:i*TAU/12,color,scale:1.029+.219*hash(j,9),ticket:'bag'+i};
 });
 const sign=pose(center);
 station.motion.push(({age:t,wave,hail})=>{
   if(t>6.74)return;
   const turn=t*.976;
   spin(pose(center,turn));
   target(sign,2.647,3.423,'bags',cases[0].ticket);
   const first=cases.findIndex(b=>b.ticket===hail?.ticket);
   for(const {i,angle,color,scale,ticket} of cases){
     const a=turn+angle;
     // The tapped bag jumps first, with a little kick on every third beat.
     const beat=mod(i-first,cases.length);
     const u=first<0?0:clamp((wave-beat*caseBeat)/.351);
     const bounce=4*u*(1-u);
     const p=place(center,radius*sin(a),.783+bounce*(beat%3?.751:1.236),radius*cos(a));
     const m=pose(p,a,0,.293*(i%2?1:-1)*bounce*sin(TAU*u),scale);
     bags[i%3](m,color);
     target(m,.862,.563,'bags',ticket);
   }
 });
}
