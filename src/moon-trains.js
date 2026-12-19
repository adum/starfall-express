import {T,v,dir,lerp,atan2,sin} from './math.js';
import {sides,ice} from './moon-kit.js';
import {gate} from './moon-station.js';
import {freightLine,localLine,alignment,rightOfWay} from './moon-tracks.js';
import {shuttle,oreEngine,hopper,cargo} from './moon-carriages.js';

export const trains=[
 {line:localLine,speed:26.37,pass:9.294,marker:gate.x,cars:5},
 {line:freightLine,speed:-25.869,pass:19.361,marker:2.09,cars:7}
];

export const wagonOffset=(train,i)=>train.speed<0?i*9.219+(i?1.117:0):i*10.813;

export const chute=86;
export function passingTime(line,train,i,mark){
 const lead=(line.distance(mark)-line.distance(train.marker))/train.speed;
 return train.pass+lead+wagonOffset(train,i)/Math.abs(train.speed);
}

// Sample the rails under both bogies, not merely the tangent at the
// carriage centre. A loaded consist can occupy three grades at once.
export function wagon(line,train,t,i){
 const {speed,pass,marker,cars}=train;
 const ore=speed<0,travel=ore?-1:1;
 const tail=i===cars-1;
 const distance=wagonOffset(train,i);
 const s=line.distance(marker)+(t-pass)*speed-travel*distance;
 const direction=travel*(!ore&&tail?-1:1);
 const axle=ore?(i?2.633:3.207):3.28;
 if(s<line.distance(line.lo+5.5)||s>line.distance(line.hi-5.5))return;
 const a=line.at(s-axle*direction),b=line.at(s+axle*direction);
 const p=lerp(a,b,.5),d=dir(a,b);
 return {p,yaw:atan2(-d.z,d.x),grade:Math.asin(d.y)};
}
// The chute is fixed. Fire each stone down into its own slot as that
// part of the hopper passes. After impact the same stone rides the rails.
function shipment({batch,pose},line,train){
 const cast=[0,1,2,3,4].map(i=>batch(cargo(i),2*(train.cars-1)));
 const loads=[],drop=.231;
 for(let i=1;i<train.cars;i++){
   const center=passingTime(line,train,i,chute);
   const stones=loads[i]=[];
   for(let j=-2;j<=2;j++)for(let side of sides){
     const x=j*1.327;
     const impact=center-x/Math.abs(train.speed)+side*.006;
     const {p,yaw,grade}=wagon(line,train,impact,i);
     const slot=v(x,3.427,side*.859);
     const spin=i*3+j+side;
     const riding=pose(slot,spin).clone();
     const rest=pose(p,yaw,0,grade).clone().multiply(riding);
     const model=(j+2+side*i+10)%cast.length;
     stones.push({riding,rest,impact,stamp:cast[model]});
   }
 }
 const piece=new T.Matrix4(),spin=new T.Matrix4();
 return (m,i,t)=>{
   for(const {riding,rest,impact,stamp} of loads[i]){
     if(t<impact-drop)continue;
     if(t>=impact){
       stamp(piece.multiplyMatrices(m,riding));
     }else{
       const u=(t-impact+drop)/drop;
       piece.multiplyMatrices(rest,spin.makeRotationX(1.96*(1-u)));
       piece.elements[13]+=4.273*(1-u*u);
       stamp(piece);
     }
   }
 };
}
function traffic(plant,line,train){
 const {batch,updates,particles,pose}=plant;
 const ore=train.speed<0;
 const draw=ore?[batch(oreEngine(),1),...[0,1,2].map(i=>batch(hopper(i),2))]:
   [batch(shuttle(true),2),batch(shuttle(false),train.cars-2)];
 const load=ore?shipment(plant,line,train):null;
 const leading=new T.Matrix4(),trailing=new T.Matrix4();
 let bow=false,tail=false;
 updates.push(({age:t})=>{
   bow=tail=false;
   for(let i=0;i<train.cars;i++){
     const state=wagon(line,train,t,i);
     if(!state)continue;
     const {p,yaw,grade}=state;
     const m=pose(p,yaw,0,grade);
     const first=i===0,last=i===train.cars-1;
     const j=ore?(first?0:1+(i-1)%3):(first||last?0:1);
     draw[j](m);
     if(first){bow=true;leading.copy(m)}
     if(last){tail=true;trailing.copy(m)}
     if(ore&&!first)load(m,i,t);
   }
 });
 particles.push(({age:t},lights)=>{
   for(const j of sides){
     if(bow){
       const p=(ore?v(5.24,2.931,j*1.366):v(5.954,2.253,j*1.266)).applyMatrix4(leading);
       lights.add(p,7.91,4.931,ice,.839,.355);
       if(ore){
         const q=v(3.758,5.863,j*1.501).applyMatrix4(leading);
         lights.add(q,4.981,4.981,0xff770f,.572+.399*sin(13.177*t),.199);
       }
     }
     if(tail){
       const p=(ore?v(-4.034,1.61,j*1.766):v(5.954,2.251,j*1.266)).applyMatrix4(trailing);
       lights.add(p,3.978,3.978,0xff2819,.877,.163);
     }
   }
 });
}
export function* railwayColony(plant){
 for(let train of trains){
   const line=alignment(train.line);
   yield* rightOfWay(plant.land,line);
   traffic(plant,line,train);
   yield;
 }
}
