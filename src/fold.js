import {v} from './math.js';
import {cars} from './locomotive.js';
import {Shape} from './shape.js';
import {setAxes} from './astronomy.js';
import {Trails} from './wakes.js';
import {branch} from './fold-line.js';

function* threads(pass,line,colour){
 const {frame,from,to}=line,trails=new Trails();
 const edge=(f,x)=>[[-.113,0],[.113,0],[.113,-.198],[-.113,-.198]].map(([dx,h])=>f.pos(x+dx,h));
 for(let i=from;i<to;i+=72){
   const b=new Shape();
   let a=frame(i);
   for(let s=i;s<Math.min(i+72,to);s+=2){
     const next=frame(s+2);
     for(const k of [-1,1]){
       b.band(edge(a,k*1.18),edge(next,k*1.18),colour,-.94);
       b.quad(a.pos(k*1.8,-.32),a.pos(k*1.8,-.49),next.pos(k*1.8,-.49),next.pos(k*1.8,-.32),0x939dbc,.85);
     }
     const length=(s-from)%12===0?2.32:2.03;
     b.box(a.pos(0,-.309),a.x.clone().multiplyScalar(length),a.y.clone().multiplyScalar(.087),
       a.f.clone().multiplyScalar(-.148),0x404776,.77);
     a=next;
   }
   pass.mesh(b);
   yield;
 }
 for(const k of [-1,1]){
   trails.add(t=>frame(from+(to-from)*t).pos(k*1.21,0),440,1.45,colour,.64,k*1.89,k);
 }
 trails.mesh(pass);
}

// A second version of our own train travels on the inverted railway.
// Use the same carriage bodies, including the rear observation platform.
function* reflection(pass,line){
 const stock=[];
 for(const {make,z,span} of cars){
   const b=make();
   if(z>30){
     b.cyl(v(0,4.26,-3.697),.44,1.06,0x242b46,14,.6,.762);
     b.cyl(v(0,4.8,-3.697),.791,.17,0xffdf9a,14,-.5);
     for(const side of [-1,1])for(let row=-1;row<=1;row++){
       const d=row*2.078+.093;
       b.rod(v(side*.91,.966,d),v(side*1.26,.966,d),.966,0x1c2144,14,.6);
       b.rod(v(side*1.26,.966,d),v(side*1.31,.966,d),.81,0xf87658,14,.45);
     }
   }
   const car=pass.mesh(b);
   if(!stock.length)for(const side of [-1,1])pass.lamp(car,v(side*1.2,2,4.77),3.1,0x95faff,.74,.26);
   stock.push({car,z,half:span*.5});
   yield;
 }
 pass.animate(t=>{
   // At the crest the echo falls behind and is overtaken from below.
   for(const {car,z,half} of stock){
     const {p,x,y,f}=line.echo(t,z,half);
     car.position.copy(p);
     setAxes(car,x,y,f);
   }
 });
}

export function* foldedRailway(pass){
 pass.view.compileFold();
 const twist=pass.alt?pass.rand.sign()*pass.rand(.81,1.1):1;
 for(const side of [0,1]){
   const line=branch(pass.route,pass.shift,side,twist);
   yield;
   if(!side)yield* reflection(pass,line);
   yield* threads(pass,line,side?0xffb990:0x66ffed);
 }
}
