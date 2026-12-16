import {v,axisZ,PI,TAU,place,sin,cos,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {gold,amber,black,clef} from './notation.js';
import {portals} from './soundboard.js';

// The gathers tighten where the braid crosses the cloth. Hang each
// panel from a traveller on the rail and let the scalloped hem swing.
function curtain(side){
 const b=new Shape();
 function fabric(u,t){
   const fold=.763*sin(16*PI*u+.864*t)+.24*sin(32*PI*u);
   const tuck=windowed(.08,.596,.608,.98,t);
   const width=25.87-6.1*tuck;
   const x=u*width-.18;
   const y=27.27-32.8*t-3.832*u**2*(1-t)+.57*sin(PI*8*u)**2*t;
   const z=fold*(1.11-.48*tuck)+1.315*tuck*sin(PI*u);
   return v(side*x,y,z);
 }
 let prev;
 for(let j=0;j<=21;j++){
   const row=Array.from({length:97},(_,i)=>fabric(i/96,j/21));
   if(prev){
     for(let i=0;i<96;i++){
       const color=[0x840421,0xbb0425,0xe21a3d,0xd31034,0xa30523,0x640623,0x5b051e,0x730525,0x970926,0xb80834,0xbc0a2c,0x9b0524][i%12];
       b.quad(prev[i],prev[i+1],row[i+1],row[i],color,.086);
     }
   }
   prev=row;
 }
 for(const u of [.008,.04]){
   for(let j=0;j<21;j++)b.rod(place(fabric(u,j/21),0,0,.17),place(fabric(u,(j+1)/21),0,0,.17),.129,gold,6,.42);
 }
 for(const t of [.966,.986]){
   for(let j=0;j<96;j++)b.rod(place(fabric(j/96,t),0,0,.18),place(fabric((j+1)/96,t),0,0,.18),.126,gold,6,.388);
 }
 for(let j=0;j<2;j++){
   const point=i=>v(side*i,8.43+j*.464-.129*i+2.343*sin(i*.164),2.114);
   for(let i=0;i<20;i++)b.rod(point(i),point(i+1),.247,gold,9,.643);
   const p=point(1);
   const tip=place(p,side*(j+1),-3-j,.02);
   b.rod(p,tip,.161,amber,8,.598);
   b.orb(tip,.437,.566,.437,gold,12,7,.651);
   b.rod(place(tip,0,-.511,0),place(tip,0,-2.91,0),.284,amber,11,.338,.888);
 }
 return b;
}
function canopy(){
 const b=new Shape();
 for(let i=-2;i<=2;i++){
   let top,low;
   for(let j=0;j<=24;j++){
     const t=j/24,x=(i+t-.5)*10.59,z=1.363*sin(PI*t)+.24*cos(t*TAU*5)+1.394;
     const a=v(x,28.21-5.31*(x/27)**2,z);
     const d=place(a,0,-2.6-3.89*sin(PI*t),.53);
     if(j){
       b.quad(top,a,d,low,0xa6062b,.243);
       b.rod(low,d,.171,gold,8,.615);
       if(j%3===0)b.orb(place(d,0,-.38,0),.154,.278,.154,0xffbc41,8,5,-.821);
     }
     top=a;low=d;
   }
 }
 b.rod(v(0,23.1,3.62),v(0,23.1,4.59),3.572,black,32,.42);
 b.hoop(v(0,23.1,4.62),axisZ,3.572,.242,gold,36,7,.72);
 b.add(clef(),v(0,22.71,4.781),1.47);
 return b;
}

export function* theatres(land){
 for(const [s,from,to] of [[23,-2.128,-.818],[189,5.068,7.216]]){
   const f=land.route.frame(s),yaw=Math.atan2(-f.f.x,-f.f.z);
   if(s===23)portals(land,s);
   land.put('swags',canopy,f.p,1,yaw);
   for(const side of [-1,1]){
     const panel=land.actor('curtain'+side,()=>curtain(side),f.p,1,yaw);
     panel.layers.set(1);
     land.updaters.push(({age:t,s:tail})=>{
       panel.visible=tail<s+47;
       if(!panel.visible)return;
       const a=smooth(from,to,t),sway=sin(PI*a);
       panel.position.copy(f.xyz(side*17.54*a,-3.74*a,-1.17*sway-.86));
       panel.scale.x=1-.664*a;
       panel.rotation.z=side*.073*sway;
     });
     yield;
   }
 }
}
