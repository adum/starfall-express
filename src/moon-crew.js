import {T,v,place,sin,cos,atan2,clamp,windowed,hash,max,min} from './math.js';
import {Shape} from './shape.js';
import {teal,white,frost,steel,graphite,orange,sides,casing} from './moon-kit.js';
import {suit,helmet,sleeve} from './moon-suit.js';
import {foot} from './moon-array.js';
import {site} from './moon-hab.js';
import {gate,balcony} from './moon-station.js';
import {gardens} from './moon-plan.js';
import {floor,span} from './moon-dome.js';

const reach=.471,leg=.488,ankle=.176;
export const waist=leg*2+ankle;

function limb(radius,length,glove,color){
 const b=new Shape();
 sleeve(b,v(),v(0,-length,0),radius,color,glove);
 return b;
}
function boot(){
 const b=new Shape();
 casing(b,v(0,-.477,.096),.391,.313,.655,.112,white);
 casing(b,v(0,-.619,.115),.414,.094,.686,.068,graphite);
 b.cyl(v(0,-.244),.187,.413,frost,8,.494,.169);
 b.cyl(v(0,-.219),.203,.086,orange,8,.418);
 return b;
}

function glove(){
 const b=limb(.167,reach,true,steel);
 b.orb(v(.132,-reach+.024,.109),.085,.116,.107,graphite,6,4,.46);
 return b;
}

// Feet, knees, elbow and wrist positions are obtained by chaining the
// same joint transforms used to render the pressure suit. One batch per
// rigid part for everyone on the surface, including the visiting pilot.
export function spacesuits({batch,pose},n){
 const orangeSuit=batch(suit(),n),blueSuit=batch(suit(teal),n);
 const mask=batch(helmet(),n);
 const shoulder=batch(limb(.187,reach,false,orange),2*n),mitt=batch(glove(),2*n);
 const thigh=batch(limb(.218,leg,false,frost),2*n),shoe=batch(boot(),2*n);
 const part=new T.Matrix4();
 return (base,{id=0,t,cheer=0,jump=0,look=0,kick=0,flight=0,lean=0,hand=1})=>{
   const body=id%3===1?blueSuit:orangeSuit;
   body(base);
   const active=sin(t*8.646+id*1.736);
   const wave=min(1,cheer+jump*.633);
   const head=pose(v(0,1.226,.035),look+.115*sin(t*1.367+id),
     -.076+.124*cheer*cos(t*6.51+id),.125*wave);
   mask(part.multiplyMatrices(base,head));
   for(const j of sides){
     const side=j===hand?wave:jump*.737+flight*.22;
     const x=.507*j;
     const lift=j*(.139+1.893*side+.185*flight+.179*jump);
     const top=pose(v(x,.595),0,-.237-.457*jump+.111*flight,lift);
     const elbow=v(0,-reach).applyMatrix4(top);
     shoulder(part.multiplyMatrices(base,top));
     const swing=.352+side*(2.596+.556*active)+.121*sin(t*2.59+j+id);
     const lower=pose(elbow,0,-.671+.453*side-.264*flight,j*swing);
     mitt(part.multiplyMatrices(base,lower));
     const bend=jump*(j===hand?1.142:.546)+flight*(.681+.189*j);
     const hip=pose(v(j*.229,-.011,.016),0,-bend+kick*j-lean,j*(.088+.223*jump+.196*flight));
     const knee=v(0,-leg).applyMatrix4(hip);
     thigh(part.multiplyMatrices(base,hip));
     const shin=pose(knee,0,bend*.651+flight*.488+max(0,j*kick)-lean,j*.061);
     shoe(part.multiplyMatrices(base,shin));
   }
 };
}

function shifts(){
 const jobs=[];
 const ground=(x,d,angle,size=1.04,start=0)=>{
   jobs.push({p:foot(x,d),angle,size,start});
 };
 // Survey team, pad marshals and the builders on the south apron.
 ground(-23.4,68,.543,1.173,2.28);ground(-26,68.9,.16,1.019);
 ground(4,54,-.78,1.116);
 ground(-17.81,91,.182,1.052,3.93);ground(-14.764,92.721,-.123,1.026);
 ground(22.49,110,-.443,1.106,5.74);ground(23.926,108.2,-1.12);
 ground(28.722,130.532,-.597,1.042);
 ground(-4.79,143,.487,1.131,6.58);ground(-6.714,141.159,1.105);
 ground(20.871,138,-.92,1.098);
 ground(20.39,161.89,-.541,1.067,8.42);
 ground(2.84,176,.13,1.076,9.327);ground(.73,178,.593,1.012);
 // Some wait under cover, others bound up from the viewing gallery.
 for(const s of sides){
   const x=gate.x+s*balcony.x;
   for(let k=0;k<4;k++){
     const d=gate.d-4.777+3.104*k;
     const p=site(x-.653*s,d,balcony.h);
     jobs.push({p,angle:-s*.661,size:1.08+k*.031,start:k===1?11.164:k===3?11.733:0});
   }
 }
 for(const i of [0,1]){
   const {x,d,r}=gardens[i];
   const p=site(x+(i?-.554:.624)*r,d-(i?.392:.476)*r,floor*r/span+.067);
   jobs.push({p,angle:i?-.865:.721,size:1.096,start:0});
 }
 ground(-9.223,287.42,.673,1.173,14.736);
 ground(-6.647,286.194,.923,1.043);
 ground(-11.741,300.785,.486,1.125,15.536);
 ground(-31.8,365,.927,1.112);
 ground(-16.741,389.12,.752,1.053);
 // Photograph at the first landing site.
 ground(-2.551,435.49,-.262,1.116,22.782);
 ground(.235,433.851,-.524,1.114,23.123);
 ground(-5.319,443.779,-.414,1.02);
 return jobs;
}

export function* groundCrew(plant){
 const {land,pose,updates}=plant;
 const positions=shifts(),wear=spacesuits(plant,positions.length+1);
 plant.wear=wear;
 const matrix=new T.Matrix4();
 const anchors=positions.map(({p,size},id)=>{
   const node=new T.Object3D();
   node.position.copy(p);land.atmos.add(node);
   return {node,radius:size*1.143,id};
 });
 plant.astronauts=[];
 yield;
 updates.push(({age:t,s,wave})=>{
   const list=plant.astronauts;
   list.length=0;
   const camera=land.view.camera.position;
   for(let id=0;id<positions.length;id++){
     const {p,angle,size,start}=positions[id];
     const d=-p.z;
     if(d<s-46||d>s+134)continue;
     const waveDelay=hash(id,431)*.304;
     const signal=windowed(0,.347,1.733,2.749,wave-waveDelay);
     const watch=windowed(-75,-36,10,37,s-d);
     const cheer=max(signal,(id%3===1?.388:1)*watch);
     const progress=start?clamp((t-start+.998)/1.996):0;
     const follow=clamp((wave-waveDelay-.27)/2.137);
     const arc=max(4*progress*(1-progress),id%3===0?4*follow*(1-follow):0);
     const target=atan2(camera.x-p.x,camera.z-p.z);
     const shift=clamp(atan2(sin(target-angle),cos(target-angle)),-1.28,1.28);
     const rot=angle+(watch*.423+.156)*shift;
     const scale=1.038*size;
     const position=place(p,0,scale*waist+arc*1.175+.019*sin(t*2.737+id),0);
     matrix.copy(pose(position,rot,0,.067*arc*sin(id),scale));
     wear(matrix,{id,t,cheer,jump:arc,look:.427*shift,hand:id%2?-1:1});
     const a=anchors[id];
     a.node.position.copy(position);
     if(d>s-18&&d<s+72)list.push(a);
   }
 });
}
