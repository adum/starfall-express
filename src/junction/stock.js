import {T,v,PI,sin,cos,place,dir,lerp,cross} from '../math.js';
import {Shape} from '../shape.js';
import {both,tile,pose} from './form.js';
import {frame,services} from './map.js';
import {carriage} from './trips.js';
import {pearl,silver,marine,iris,ink,gold} from './kit.js';

// Every component of a moving train shares one sample of each car pose.
// Keep the same frames for the passenger animation and particle pass.
export function convoy(station,id,runs=station.services.filter(service=>service.id===id)){
 const trip=runs[0],{cars,line}=trip;
 const drivers=[],active=[];
 station.motion.push(state=>{
   const t=state.age;
   active.length=0;
   for(let j=0;j<runs.length;j++){
     const run=runs[j],s=run.position(t);
     const apron=run.apron??22,end=run.runout??apron;
     if(!line.loop&&(s<-apron||s>line.length+(cars-1)*run.pitch+run.lead+end))continue;
     let previous=null;
     for(let i=0;i<cars;i++){
       const q=carriage(run,t,i);
       if(!line.loop&&(q.s<-apron||q.s>line.length+(i===cars-1?end:apron)))continue;
       q.index=i;q.run=j;
       active.push(q);
       for(const move of drivers)move(q,state,previous);
       previous=q;
     }
   }
 });
 return {
   trip,id,active,line,batch:station.batch,vehicles:cars*runs.length,
   drive:move=>drivers.push(move)
 };
}

function coupler(color,width){
 const b=new Shape();
 const at=z=>v(0,0,z);
 b.rod(at(-.5),at(.5),width*.93,marine,10,.423);
 for(let i=-2;i<=2;i++){
   const z=i*.188;
   b.rod(at(z-.047),at(z+.047),width*1.029,i%2?color:iris,10,i%2?-.68:.491);
 }
 for(const side of both){
   const p=v(side*width*.942,-.093);
   b.rod(place(p,0,0,-.523),place(p,0,0,.523),width*.169,ink,6,.518);
 }
 return b;
}

// A flexible gangway uses the two actual hitch points, so it shortens
// on the inside of a bend. The frames supply an up vector even overhead.
export function connection(a,b,up){
 const f=dir(a,b),x=cross(up,f).normalize(),y=cross(f,x);
 const center=lerp(a,b,.5);
 return new T.Matrix4().makeBasis(x,y,b.clone().sub(a)).setPosition(center);
}
export function bellows(train,y,width,reach,overhang,color=services[train.id].color){
 const {batch,vehicles,trip,drive}=train;
 const link=batch(coupler(color,width),vehicles-1,{far:258,shadow:70,mirror:75});
 drive((q,state,previous)=>{
   if(!previous)return;
   const rear=-reach-(q.index===1?overhang??trip.lead:0);
   link(connection(q.xyz(0,y,reach),previous.xyz(0,y,rear),q.u));
 });
}

// The two ground lines with ordinary wheels run on the same gauge.
// Each truck swivels independently of the carriage on its own tangent.
function truck(id){
 const b=new Shape(),{body,color}=services[id];
 b.block(v(0,1.032),3.758,1.151,2.447,ink,.42);
 for(const k of both){
   b.rod(v(-2.769,.692,k*.896),v(2.769,.692,k*.896),.271,iris,8,.52);
   for(const j of both){
     const p=(r,y=.681)=>v(r*j,y,k*.899);
     b.rod(p(1.689),p(2.28),.694,marine,14,.581);
     b.rod(p(1.652),p(1.866),.758,silver,14,.463);
     b.rod(p(2.241),p(2.349),.581,silver,12,.664);
     b.rod(p(2.318),p(2.531),.451,ink,12,.47);
     b.rod(p(2.487),p(2.971),.217,gold,10,.594);
   }
 }
 for(const j of both){
   const yaw=j*PI*.5;
   tile(b,v(j*2.836,.931),3.227,.816,.56,.361,marine,.536,yaw,3);
   tile(b,v(j*2.921,1.106),2.871,.468,.237,.214,body,.612,yaw,3);
   tile(b,v(j*2.982,1.159),2.414,.187,.178,.089,color,-.773,yaw,2);
   b.rod(v(j*1.859,1.011),v(j*1.859,2.091),.641,iris,8,.441,.532);
 }
 return b;
}

function runner(){
 const b=new Shape();
 for(const side of both){
   for(let i=0;i<3;i++){
     const a=i*PI/3;
     const p=v(2.361*side,.494*cos(a),.494*sin(a));
     b.bar(p,v(p.x,-p.y,-p.z),.084,.083,pearl,.719);
   }
 }
 return b;
}
export function bogies(train){
 const {trip,batch,drive,line,id,vehicles}=train;
 const axles=batch(truck(id),vehicles*2,{far:135,shadow:51,mirror:58});
 const spin=batch(runner(),vehicles*4,{far:61,shadow:0,mirror:0});
 drive(q=>{
   for(const side of both){
     const s=q.s+.5*side*trip.span;
     const {m}=frame(line,s,1.798);
     axles(m);
     for(const axle of both){
       spin(m.clone().multiply(pose(v(0,.681,axle*.897),0,s/.694)));
     }
   }
 });
}
