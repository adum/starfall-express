import {T,v,place,PI,sin,cos,mod,mix,rng,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {site,terrace} from './terrace.js';
import {gable} from './chalets.js';

const frame=0x173149,claret=0x942727,red=0xf03926,ivory=0xffdf9f,gold=0xffac39;
const steel=0x56667a,blue=0x367a9d,sky=0xa6e3f1,glass=0x214568;
const angle=4.24,line=site(angle,0,0),track=2.082;
const upper=30.4,lower=82.8,span=lower-upper;
const signs=[-1,1];

// Each half of the cable has its own sag between supports. Both
// the suspension clamps and the rendered wires sample the same curve.
export function cable(k,t){
 const j=t<.5?0:1;
 const y=[77.72,28.17,-22.64];
 const u=t*2-j;
 const h=mix(y[j],y[j+1],u)-(j?6.44:5.82)*u*(1-u);
 return line(k*track,h,upper+span*t);
}

// Slow around the bullwheels inside the terminal sheds. Two pairs
// of cabins share the loop, including when the station is in shot.
const wheel=.211,cycle=2+2*wheel;
const passing=[.414,.414+1+wheel,2+wheel-.23,1-.23];
function pulley(low,t){
 const a=PI*t;
 return line((low?1:-1)*track*cos(a),low?-22.64:77.72,
   low?lower+2.72*sin(a):upper-.57*sin(a));
}
export function carriage(slot,age){
 const t=mod(passing[slot]+.078*(age-7.6),cycle);
 if(t<=1)return cable(1,t);
 if(t<1+wheel)return pulley(true,(t-1)/wheel);
 if(t<=2+wheel)return cable(-1,2+wheel-t);
 return pulley(false,(t-2-wheel)/wheel);
}

function cabin(){
 const b=new Shape();
 // Local origin is on the haul rope. Gravity keeps the cabin upright.
 b.cyl(v(0,-.647,1.23),.117,1.36,frame,8,.621);
 b.bar(v(0,-1.292,1.23),v(0,-1.613,-.561),.178,.151,steel,.52);
 b.cyl(v(0,-.651,1.23),.19,.388,red,8,.334);
 b.orb(v(0,-.058,1.23),.199,.158,.26,steel,6,4,.42);
 for(const k of signs){
   b.bar(v(0,-1.462,.342),v(0,-2.273,k*.941),.152,.135,frame,.342);
   b.bar(v(.091*k,-2.16,-.971),v(.091*k,-2.16,.971),.159,.131,gold,.41);
 }
 const outline=(h,a,d)=>{
   const c=.381;
   return [[a,d-c],[a,-d+c],[a-c,-d],[-a+c,-d],[-a,-d+c],[-a,d-c],[-a+c,d],[a-c,d]].map(([x,z])=>v(x,h,z));
 };
 let prior;
 for(const [y,a,d,c] of [[-5.203,1.12,1.314,frame],[-5.012,1.425,1.553,frame],
   [-4.343,1.486,1.662,red],[-4.232,1.487,1.661,ivory],[-4.142,1.478,1.64,claret],
   [-2.674,1.343,1.484,glass],[-2.542,1.527,1.677,ivory],[-2.328,1.43,1.59,red],[-2.213,1.087,1.307,claret]]){
   const row=outline(y,a,d);
   if(prior)b.band(prior,row,c,c===glass?.798:.316);
   else b.cap(row,frame,.132,true);
   prior=row;
 }
 b.cap(prior,red,.433);
 for(const k of signs){
   for(const j of signs){
     b.bar(v(k*1.43,-4.271,j*1.323),v(k*1.343,-2.571,j*1.152),.153,.167,ivory);
     b.bar(v(k*1.13,-4.271,j*1.626),v(k*.982,-2.571,j*1.494),.141,.147,red);
     b.bar(v(k*1.481,-4.257,j*.461),v(k*1.353,-2.623,j*.391),.085,.083,red);
     b.bar(v(j*.619,-4.249,k*1.666),v(j*.552,-2.617,k*1.475),.097,.119,red);
   }
   // Glints of sky and the silhouettes of two passengers.
   for(const side of [true,false]){
     const pt=(x,h,z)=>side?v(z*k,h,x):v(x,h,z*k);
     const glass=(x,y,z)=>pt(x,y,z+(side?1.489:1.654)-.102*(y+4.2));
     b.quad(glass(-.92,-3.036,.02),glass(.921,-3.219,.02),glass(.875,-2.76,.02),glass(-.925,-2.775,.02),blue,.614);
     b.tri(glass(-.795,-3.18,.039),glass(-.472,-2.86,.039),glass(-.141,-2.84,.039),sky,.54);
     for(const j of signs){
       const body=side?.742:.58;
       const color=j>0?0xf37d28:0x32b193;
       b.orb(glass(body*j,-4.012,-.031),side?.154:.281,.268,side?.298:.157,color,6,4);
       b.orb(glass(body*j,-3.625,-.043),side?.153:.234,.27,side?.233:.153,j>0?0xc9794f:0xffbc87,8,5,.045);
       for(const s of signs)b.orb(glass(body*j+.079*s,-3.63,.103),.037,.054,.04,frame,5,3);
       b.orb(glass(body*j,-3.426,-.026),side?.171:.248,.152,side?.248:.167,j>0?0xffc638:0xc6352a,8,4);
     }
   }
   b.rod(v(k*1.452,-4.676,0),v(k*1.519,-4.676,0),.24,gold,12,.352);
   b.block(v(k*1.458,-4.663,0),.125,.089,2.654,ivory);
   b.block(v(0,-4.66,k*1.62),1.994,.078,.12,ivory);
 }
 for(let i=2;i<b.pos.length;i+=3)b.pos[i]-=1.23;
 return b;
}

function pylon(b){
 const r=upper+span*.5;
 const at=(x,y,z=0)=>line(x,y,r+z);
 const leg=(i,k,j)=>at(k*(.428+.114*i),27.884-3.48*i,j*(.327+.099*i));
 for(const k of signs){
   for(const j of signs){
     const p=leg(11,k,j);
     b.bar(p,place(p,0,6.62,0),1.829,1.773,0x777880);
     b.bar(leg(0,k,j),p,.361,.338,steel,.457);
     for(let i=0;i<10;i++){
       b.bar(leg(i,k,j),leg(i+1,k,-j),.158,.164,frame,.241);
       b.bar(leg(i,k,j),leg(i+1,-k,j),.153,.14,blue,.269);
     }
   }
   const q=cable(k,.5);
   b.bar(at(0,26.54),q,.316,.341,frame,.36);
   b.cyl(q,.224,.441,gold,8,.48);
   b.rod(place(q,-.229,.178,0),place(q,.229,.178,0),.461,steel,10,.35);
 }
 b.bar(at(-2.597,28.364),at(2.597,28.364),.409,.53,red,.36);
}

function terminal(b,atTop,rand){
 const r=atTop?upper-.51:lower+1.924;
 const h=atTop?66.238:-28.929;
 const a=angle+(atTop?0:PI);
 const pt=site(angle,r,h);
 terrace(b,site(angle,r-(atTop?2.74:0),h),5.671,4.28,rand,atTop);
 const shed=new Shape();
 const tall=atTop?13.811:14.232;
 gable(shed,tall,4.83,3.354,.438,ivory,claret,atTop);
 shed.block(v(0,tall-.89),9.674,1.816,6.771,claret);
 shed.block(v(0,tall-1.77),9.932,.278,6.921,ivory);
 shed.block(v(0,tall*.5,-3.369),9.643,tall,.326,ivory);
 for(const k of signs){
   shed.block(v(k*4.342,tall*.5),.97,tall,6.677,0xac5435);
   shed.block(v(k*4.336,.516),1.214,1.187,6.793,steel);
   for(let j=0;j<3;j++){
     shed.block(v(k*4.856,tall*.63,-2+j*2),.144,2.4,1.31,glass,.363);
     shed.block(v(k*4.912,tall*.64,-2+j*2),.073,.136,1.36,ivory);
   }
   shed.block(v(k*4.364,tall*.5,3.336),.621,tall,.241,ivory);
   shed.block(v(k*2.138,tall*.383,-3.165),3.72,tall*.768,.271,frame);
   shed.orb(v(k*2.077,tall-.878,3.496),.341,.327,.178,gold,8,5,-.467);
 }
 if(atTop)shed.block(v(0,tall*.5,3.293),.643,tall,.841,0x98332c);
 // Deep eaves, half timbering and two levels of windows.
 for(const k of signs){
   for(const z of [-3.13,3.13]){
     shed.block(v(4.902*k,tall*.5,z),.269,tall+.16,.236,frame);
     shed.block(v(k*4.451,3.86,z),.688,.174,.546,gold);
   }
   for(let i=0;i<3;i++){
     const z=(i-1)*2;
     shed.block(v(4.876*k,3.16,z),.146,1.828,1.154,blue,.417);
     for(const y of [3.16,tall*.63])shed.block(v(4.952*k,y,z),.091,1.814,.128,ivory);
   }
   shed.block(v(k*4.869,10.119),.221,.349,6.914,ivory);
   for(const side of signs){
     shed.bar(v(4.899*k,5.48,side*2.878),v(4.899*k,7.151,0),.173,.174,frame);
   }
   shed.bar(v(k*4.322,10.689,3.651),v(k*3.03,12.188,3.651),.21,.237,frame);
 }
 for(const y of [1.71,4.657,7.06,11.624]){
   for(const k of signs)shed.block(v(4.891*k,y),.251,.17,6.373,frame);
 }
 // Keep the doorways between the two guide rails clear.
 b.add(shed,pt(0),1,a+PI/2);
 for(const k of signs){
   if(atTop){
     b.bar(pt(k*4.139,-.228,3.541),pt(k*2.932,-7.52,-7.63),.718,.704,frame);
     b.bar(pt(k*4.139,-.228,3.541),pt(k*2.932,-.537,-7.63),.578,.657,red);
     b.bar(pt(k*3.542,-.371,1.834),pt(k*2.932,-4.186,-2.555),.437,.435,steel);
   }else{
     for(let i=0;i<=3;i++){
       b.cyl(pt(k*4.682,-8.23,i*2.6-3.84),.557,16.49,steel,9);
       b.cyl(pt(k*4.682,-1.672,i*2.6-3.84),.653,.461,red,9);
     }
   }
 }
}

export function* lift(land){
 const b=new Shape(),rand=rng(914);
 for(const k of signs){
   for(let i=0;i<40;i++){
     b.bar(cable(k,i/40),cable(k,(i+1)/40),.077,.072,frame,.35);
   }
 }
 pylon(b);
 for(const atTop of [false,true]){
   terminal(b,atTop,rand);
   for(let j=0;j<16;j++)b.bar(pulley(!atTop,j/16),pulley(!atTop,(j+1)/16),.084,.091,steel);
   yield;
 }
 b.mesh(land.view.surface,land.ground);
 const cars=land.cast.piece(cabin,4);
 const contacts=Array.from({length:4},()=>{
   const node=new T.Object3D();
   land.atmos.add(node);
   land.targets.push({node,radius:2.263});
   return node;
 });
 land.cast.callbacks.push(state=>{
   const swing=windowed(.033,.462,1,1.85,state.wave);
   for(let i=0;i<4;i++){
     const p=carriage(i,state.age);
     const rock=sin(state.t*1.79+i*2)*.025+(swing?.078*swing*sin(state.wave*8.5):0);
     land.cast.stamp(cars,null,p,angle+PI*.5,1,.025*sin(state.t*1.23+i),rock);
     contacts[i].position.set(p.x-1.23*cos(angle),p.y-3.761,p.z+1.23*sin(angle));
   }
 });
}
