import {v,axisY,TAU,sin,cos,mix,place,smooth} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,point,steps,skin,tile,pose} from '../form.js';
import {badge} from '../type.js';
import {pearl,ceramic,silver,iris,marine,ink,ocean,gold,lemon,honey,aqua,ice,turquoise} from '../kit.js';

export const crossing=269.52,walk=21.39;
const span=35.43;
const section=(x,r,a)=>point(x,walk+2.921+4.398*r*sin(a),crossing-5.086*r*cos(a));

// The front of the gallery is transparent. The luminous far wall reads
// in silhouette behind the passengers on the two moving walkways.
function gallery({land,view}){
 const b=new Shape(),pane=new Shape();
 const strip=(a,z,r,c,f=.381,n=5,shape=b)=>skin(shape,1,n,
   (u,t)=>section(mix(-span,span,u),r,mix(a,z,t)),c,f);
 strip(-.713,.718,1,0x389ecd,.113,24,pane);
 strip(.717,.819,1.011,silver);
 strip(.819,.884,1.06,turquoise,-.861);
 strip(.884,1.117,1.02,marine);
 strip(1.117,1.631,1.031,pearl,.526,8);
 strip(1.631,2.577,1,iris,.416,10);
 strip(2.577,3.912,1,marine,.43,10);
 strip(3.912,TAU-.693,1,silver,.58,16);
 const wall=(x,y)=>point(x,y,crossing+3.581);
 b.quad(wall(-span,walk),wall(span,walk),wall(span,walk+5.98),wall(-span,walk+5.98),
   0x1273a8,-.714,null,0xaaffeb);
 b.block(point(0,walk-.227,crossing),span*2,.468,8.437,marine,.57);
 for(const j of both){
   const at=(x,y,d=0)=>point(x,walk+y,crossing-j*(4.021+d));
   b.block(at(0,-.559),span*2,1.328,.516,marine,.673);
   b.block(at(0,-.761,.208),span*2,.384,.282,gold,.479);
   b.block(at(0,-1.177,.208),span*2,.219,.146,ice,-.868);
   b.block(at(0,5.689,-.296),span*2,.213,.421,honey,-.936);
   b.block(at(0,5.145,-.091),span*2,.116,.393,ice,-.731);
   for(let i=-5;i<=5;i++){
     const x=6.518*i;
     b.block(at(x,.191,-.471),.08,5,.138,silver,.584);
     b.block(at(x,-.413,.31),.943,1.761,.619,ocean,.68);
     b.block(at(x,-.403,.68),.168,1.213,.279,aqua,-.886);
   }
 }
 for(let j=-2;j<=2;j++){
   const x=j*13.038;
   skin(b,1,32,(u,t)=>section(x+.379*(u-.5),1.013,TAU*t),ceramic,.634);
 }
 // Load-bearing belly. The spine deepens toward the lift towers.
 for(const j of both){
   const row=(z,k)=>steps(24,t=>point(j*span*t,walk-1.389-k*(.682+3.861*t*t),crossing-z));
   const layers=[[-3.691,0],[-3.761,.401],[-3.416,.68],[-3.253,.763],[-2.44,1],
     [2.44,1],[3.253,.763],[3.416,.68],[3.761,.401],[3.691,0]];
   const colors=[ceramic,marine,turquoise,iris,marine,iris,turquoise,marine,ceramic];
   for(let i=0;i<colors.length;i++){
     const c=colors[i];
     b.band(row(...layers[i]),row(...layers[i+1]),c,c===turquoise?-.872:.49,false);
   }
   for(let i=0;i<11;i++){
     const t=(i+.5)/11,h=walk-2.135-3.861*t*t,a=-j*Math.atan(7.722*t/span);
     const p=point(j*span*t,h,crossing);
     b.box(p,v(1.212*cos(a),1.212*sin(a)),v(-.072*sin(a),.072*cos(a)),v(0,0,1.386),i%3?ice:aqua,-.704);
   }
 }
 b.mesh(view.surface,land.ground);
 pane.mesh(view.junctionFX.pane,land.atmos).renderOrder=3;
}

function well(){
 const b=new Shape();
 const cyl=(y,r,h,c,f=.497,top=r)=>b.cyl(v(0,y),r,h,c,28,f,top);
 cyl(2.82,4.917,5.26,marine,.469,4.174);
 cyl(1.612,5.097,.82,ceramic);
 cyl(2.472,4.929,.271,turquoise,-.926);
 cyl(12.858,2.844,17.319,ink,.501);
 for(let i=0;i<6;i++){
   const a=TAU*i/6;
   const at=(r,y)=>v(sin(a)*r,y,cos(a)*r);
   b.rod(at(3.847,3.77),at(4.767,21.24),.487,silver,8,.587,.591);
   b.rod(at(4.241,3.87),at(5.162,21.14),.163,aqua,6,-.862);
   b.rod(at(2.816,4.829),at(2.816,20.496),.347,iris,6,.482);
 }
 cyl(18.19,4.88,2.273,iris,.54,6.691);
 cyl(19.149,6.841,.532,gold,.53);
 cyl(19.839,6.998,.956,marine,.44);
 cyl(20.616,6.919,.631,ceramic);
 cyl(24.13,6.474,6.855,ocean,.81);
 cyl(27.741,6.921,.657,silver);
 cyl(28.075,7.141,.398,turquoise,-.84);
 cyl(28.688,7.48,.864,pearl);
 b.orb(v(0,29.13),6.978,1.811,6.978,silver,22,10,.472);
 b.hoop(v(0,30.277),axisY,5.496,.25,marine,21,5);
 const p=v(0,24.225,6.813);
 tile(b,p,7.714,5.823,.794,2.778,marine,.51);
 badge(b,place(p,0,0,.122),2.869,honey,aqua);
 return b;
}

function car(){
 const b=new Shape();
 for(const [y,r,h,c,f=.56] of [[0,3.437,4.79,ocean,.75],[-.141,3.519,2.561,0x277798,.79],
   [-2.039,3.688,.498,ceramic],[1.668,3.582,.219,lemon,-.894],[2.183,3.613,.649,ceramic]]){
   b.cyl(v(0,y),r,h,c,22,f);
 }
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   tile(b,v(3.516*sin(a),0,3.516*cos(a)),1.376,1.907,.107,.443,i%3?ice:honey,-.792,a,2);
 }
 return b;
}
export function* overhead(station){
 const {model,motion,batch,lamp}=station;
 gallery(station);
 yield;
 const tower=model('walkway lifts',well,457,147,98);
 const cabin=batch(car(),2,{far:234,shadow:68,mirror:0});
 for(const side of both){
   tower(point(side*span,0,crossing));
   lamp(point(side*span,24.977,crossing-7.228),lemon,8.19,.579,.184,181);
 }
 motion.push(({age:t})=>{
   const h=smooth(-.79,.79,sin(t*.922+.52));
   for(const side of both)cabin(pose(point(side*span,11.157+9.917*side*(h-.5),crossing)));
 });
}
