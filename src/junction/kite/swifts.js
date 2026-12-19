import {T,v,PI,TAU,axisY,sin,cos,clamp,dir,hash,round,smooth,windowed,cross} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose} from '../form.js';
import {sendsBirds} from '../hello.js';
import {carriage} from '../trips.js';
import {silk,scarlet,foam,jewel,tangerine} from './quill.js';
import {ink,lemon,honey,pearl} from '../kit.js';

// The choir folds the foil from its tickets into tiny swifts. A greeting
// on the outbound line releases a handful to race alongside the Express.
const number=7;
const foils=[
 [tangerine,honey,silk],[jewel,foam,pearl],[scarlet,tangerine,lemon]
];
function swift(i){
 const [dark,bright,light]=foils[i],b=new Shape();
 const bill=v(0,.198,1.136),crown=v(0,.383,.572);
 const keel=v(0,-.361,.297),aft=v(0,.036,-.989);
 for(const j of both){
   const p=v(.342*j,.099,.44);
   b.tri(p,bill,crown,light,-.91);
   b.tri(keel,bill,p,bright,-.73);
   b.tri(keel,p,aft,dark,-.69);
   b.tri(aft,p,crown,bright,-.67);
   const tip=v(j*.41,.24,-1.544);
   b.tri(v(),v(.163*j,-.178,-.391),tip,light,-.649);
   b.tri(v(),tip,aft,dark,-.719);
   b.orb(v(.212*j,.184,.681),.062,.064,.069,ink,7,4,.337);
 }
 return b;
}
function wing(i){
 const b=new Shape();
 const [dark,bright,light]=foils[i];
 const a=v(0,0,.11),end=v(1.527,.17,-.71),back=v(.767,-.095,-.869);
 const fold=v(.626,.143,-.414);
 b.tri(a,end,fold,light,-.88);
 b.tri(v(0,-.068,-.593),fold,back,dark,-.796);
 b.tri(fold,end,back,bright,-.841);
 b.tri(a,fold,v(0,-.068,-.593),bright,-.837);
 return b;
}

// The start stays on the carriage that answered. Approach through a
// shallow arc, spend a few beats abreast of the train, then pull up
// and break formation. All points are functions of time, including the
// tangent used to bank the body and the fading wake behind each wing.
function fly(route,s,start,side,i,u){
 const chase=1-smooth(384,432,s);
 const over=side>0&&start.x<0;
 const a=TAU*i/number+u*3.87;
 const join=smooth(.031,.479,u),leave=smooth(.63,1,u);
 const spread=smooth(.009,.263,u)*(3.947+leave*13.522);
 const rise=spread*sin(a);
 const lane=side*(9.929+chase*2.792+leave*25.61);
 const height=5.301+leave*18.616;
 const d=s+.443+leave*36.449;
 const q=route.frame(d),p=q.xyz(lane,height);
 p.lerp(start,1-join);
 const bow=sin(PI*smooth(.013,.418,u));
 p.addScaledVector(q.r,side*spread*cos(a));
 p.addScaledVector(q.u,rise);
 p.addScaledVector(q.f,spread*.573*sin(2*a));
 p.x+=side*(over?3.126:5.713)*bow;
 p.y+=2.279*bow;
 if(over)p.y+=6.014*windowed(.086,.235,.36,.487,u);
 return p;
}

export function swifts(station,train){
 const {batch,land:{route},effects,motion}=station;
 const opt={far:305,shadow:0,mirror:0};
 const bodies=foils.map((_,i)=>batch(swift(i),number,opt));
 const wings=foils.map((_,i)=>batch(wing(i),number*2,opt));
 const {trip}=train;
 const dots=[];
 motion.push(({age:t,wave,s,v:speed,hail})=>{
   dots.length=0;
   const cue=hail?.flock??t-wave;
   if(!sendsBirds(cue))return;
   const delay=.109,duration=2.36,u=(t-cue-delay)/duration;
   const scale=windowed(.031,.243,.716,1,u);
   if(scale<.001)return;
   const select=round((trip.position(cue+.183)-151.7)/trip.pitch);
   const index=clamp(select,0,trip.cars-1);
   const car=carriage(trip,cue+delay,index);
   const start=index?car.xyz(-5.012,4.723,-.521):car.xyz(-4.748,6.261,8.616);
   // When the train ducks under us, the flock crosses high over the
   // passenger roofs, coming down on the gate side for the last look.
   const side=cue>22.041||start.x>=0?1:-1;
   for(let i=0;i<number;i++){
     const position=dt=>fly(route,s+dt*speed,start,side,i,u+dt/duration);
     const p=position(0);
     const front=dir(position(-.026),position(.026));
     const right=cross(axisY,front).normalize();
     const path=new T.Matrix4().makeBasis(right,cross(front,right),front).setPosition(p);
     const tilt=side*(.27+.479*sin(6.064*u+i*.613));
     const m=path.multiply(pose(v(),0,0,tilt,scale*(.878+.196*hash(i,141))));
     const family=i%3;
     bodies[family](m);
     const beat=sin(15.92*t+.956*i);
     for(const j of both){
       const root=v(.191*j,.051,.369);
       wings[family](m.clone().multiply(pose(root,0,.041,j*(.234+.897*beat),v(j,1,1))));
     }
     const c=foils[family][1];
     dots.push({p,c,size:2.116*scale,alpha:.376*scale});
     for(let k=1;k<=6;k++){
       const p=position(-k*.027);
       p.y+=.113*sin(k*2.1+t*12);
       const size=(.932-k*.095)*scale;
       dots.push({p,c,size,alpha:.774*size});
     }
   }
 });
 effects.push((state,lights)=>{
   for(const {p,c,size,alpha} of dots)lights.add(p,size,size,c,alpha,.369);
 });
}
