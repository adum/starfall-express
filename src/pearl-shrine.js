import {v,place,turn,sin,cos,PI,TAU,smooth,windowed,blend,rng} from './math.js';
import {Shape} from './shape.js';

const amber=0xffb534,lip=0xffecae,pink=0xeb478c,mint=0x65f7ea;
const hinge=v(-29.3,5.76,-241.9),yaw=.724;
const spot=(x,y,z)=>turn(v(x,y,z),yaw).add(hinge);
const radius=5.13;

// Model both valves of the scallop as fans growing from one hinge.
// The ridges flare into individual lobes edged with gold. The little
// pearl studs sit on the same surface as the ribs.
function valve(b,upper){
 const ridges=13,steps=ridges*12;
 const point=(i,t)=>{
   const a=PI*(i/steps-.5),h=cos(a),r=.5-.5*cos(TAU*i/12);
   const size=t*(15.9+2.47*h+1.65*r);
   const flute=1.26*r*t+.61*sin(t*PI);
   const x=1.076*sin(a)*size;
   const y=2.57*t+(upper?1.26:1.)*h*size;
   const bend=3.51*t-h*(3.71*sin(t*PI)+flute);
   return upper?spot(x,y,bend-2.6*t):spot(x,bend,y);
 };
 let last;
 for(let i=0;i<=steps;i++){
   const row=[],lobe=.5-.5*cos(TAU*i/12);
   for(let j=0;j<=12;j++){
     const t=j/12;
     const p=point(i,t);
     const across=point(i+.12,t+.002).sub(point(i-.12,t+.002));
     const n=across.cross(point(i,t+.004).sub(point(i,t-.004))).normalize();
     const deep=blend(0x5a1c83,0xff338b,.64*lobe+.31*t);
     const c=blend(deep,0xff9456,.51*t*t+.13*lobe);
     const idx=b.vert(p,n,c,-.27);
     row.push(idx);
     if(i&&j)b.idx.push(last[j-1],idx,row[j-1],last[j-1],last[j],idx);
     if(j&&i%12===0)b.rod(point(i,t-1/12),p,.174,amber,6,-.31,.166,true,false);
   }
   if(i){
     b.rod(point(i-1,1),point(i,1),.301,lip,7,-.59,.301,true,false);
     b.rod(point(i-1,.946),point(i,.946),.112,amber,5,-.65,.113,true,false);
   }
   if(i%12===6){
     b.orb(point(i,.9),.561,.561,.561,0xd9faff,10,7,-.52);
     b.orb(point(i,1),.41,.41,.41,0xffe8b2,8,6,-.81);
   }
   last=row;
 }
}

function dais(b){
 for(const [y,r,h,c,r1] of [
   [-11,15,14,0x126482,12.6],[-3.8,14.3,.87,amber],[-2.1,12.62,2.86,0x4d4893,16.37],
   [-.62,16.44,.52,mint],[0,16.98,.81,0x147e90],[.53,17.15,.32,amber],[1.04,16.65,.69,0xffc28c,14.62]
 ])b.cyl(spot(0,y,6.76),r,h,c,44,c===mint?-.76:.48,r1);
 for(let j=0;j<32;j++){
   const a=j*TAU/32;
   const p=spot(13.33*cos(a),-10.84,6.76+13.33*sin(a));
   b.cyl(p,.611,13.91,0xe8ccaa,8,.27,.427);
   b.orb(place(p,0,6.38,0),.718,.718,.718,amber,9,4,.544);
 }
 for(let i=0;i<12;i++){
   const t=TAU*i/12;
   const pos=(d,h,a)=>spot(d*cos(t+a),h+4.23,7.83+d*sin(t+a));
   const p=pos(2,-1.41,0),q=pos(5.79,4.82,0);
   const a=pos(4.16,1,-.29),d=pos(4.16,1,.29),m=pos(5.3,1.14,0);
   b.quad(p,a,q,m,i%2?0xff6d91:0x64ffe8,-.23);
   b.quad(p,m,q,d,i%2?pink:0x22babb,-.16);
   b.rod(m,q,.147,amber,6,.581,.079);
   b.orb(q,.26,.321,.26,lip,9,6,-.67);
 }
 b.cyl(spot(0,3.28,7.83),4.68,.83,amber,24,.51);
}

export function* shrine(land,g){
 const b=new Shape();
 dais(b);
 yield;
 valve(b,true);
 yield;
 valve(b,false);
 b.mesh(land.view.surface,land.ground);
 const r=rng(733);
 for(let j=0;j<49;j++){
   const t=j*2.4;
   const p=spot(15.5*cos(t),1.24,6.76+15.5*sin(t));
   if(j%9===0)g.kelp(p,6.66);
   else g.coral(p,r(1.6,3.2));
 }
 yield;
 const pearl=new Shape();
 pearl.orb(v(),radius,radius,radius,0xfffcf5,56,36,-126/127);
 const gem=pearl.mesh(land.view.surface,land.ground);
 gem.userData.mobile=true;
 gem.name='Pearl of the reef';
 const base=spot(0,14.91,7.83);
 const sparks=[];
 for(let i=0;i<63;i++){
   sparks.push({a:r(0,TAU),l:r(6.6,12.7),speed:r(.37,.73),beat:r(0,TAU)});
 }
 let reply=0;
 land.updaters.push(({age,wave})=>{
   reply=windowed(.048,.65,1.93,3.13,wave)*windowed(6.4,8,15.15,16.22,age);
   gem.position.copy(base);
   gem.position.y+=.66*sin(age*1.647)+3.21*reply;
   const p=gem.position;
   land.view.u.pearl.value.set(p.x,p.y,p.z,reply);
 });
 return ({age},lights)=>{
   const eye=land.view.camera.position,p=gem.position,d=eye.distanceTo(p);
   const show=smooth(147,62,d);
   if(show<=0||age>16.84)return;
   lights.add(p,33,33,0xffce66,show*(.31+.48*reply),.117);
   for(const {a,l,speed,beat} of sparks){
     const spin=a+age*speed;
     const q=spot(l*cos(spin),p.y-hinge.y+3.4*sin(spin*1.4+beat),7.83+l*sin(spin));
     const life=sin(3.3*age+beat)**6;
     const w=(.75+2.04*life)*(1+.41*reply);
     lights.add(q,w,w,beat<PI?0xffbe2e:0x69fff5,show*(.242+.76*life),.64);
   }
 };
}
