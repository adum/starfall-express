import {v,axisX,axisY,axisZ,TAU,PI,cos,sin,tint,rng,turn,place,max,min,smooth} from './math.js';
import {Shape} from './shape.js';
import {W,water,green,black,iron,red,cream,brass,gold,copper,teal,glass,moss,patina,sides,zones,zoneAt,moving,group,tube} from './wick-iron.js';

const leaves=[0x1b8961,0x27623b,0x6b9d2b,0x387741,0x599d44,0xb0ae43,0x1e6657];
function leaflet(b,p,k,r,a){
 const leaf=(x,y,z)=>turn(v(x*k,y*k,z*k),a).add(p);
 const mid=leaf(0,-.394,.403);
 const pts=[p,leaf(.27,.046,.094),leaf(.517,-.27,.168),leaf(.381,-.528,.338),leaf(.047,-1.041,.668),leaf(-.403,-.451,.316),leaf(-.491,-.13,.238),leaf(-.231,.047,.124)];
 const c=r.pick(leaves);
 for(let j=0;j<pts.length;j++)b.tri(mid,pts[j],pts[(j+1)%pts.length],j>=4?c:tint(c,.673),.381);
}
function creeper(n){
 const r=rng(68154+n),b=new Shape();
 for(let j=0;j<14;j++){
   b.orb(v(r(-2.83,2.83),r(.0,.57),r(-.23,.46)),r(.44,1.),r(.224,.489),r(.38,.747),tint(r.pick(leaves),.668),7,4,.283,false,.658);
 }
 for(let j=0;j<8;j++){
   const P=[];
   let x=-2.726+j*.768,L=r.int(4,13);
   for(let m=0;m<=L;m++){
     const p=v(x+.146*sin(m*.779+j),-.406*m+r(-.04,.04),.351+.413*smooth(.0,1.,m)+.141*sin(m*.672+j));
     P.push(p);
     const branch=place(p,(m%2?1:-1)*.121,.021,-.051);
     if(m!==L||j%2===0)leaflet(b,branch,r(.341,.841)*(1.-.367*m/L),r,r(-.62,.62)+(m%2?.841:-.841));
   }
   tube(b,P,i=>.082-.064*i/L,0x376835,4,.248);
 }
 return b;
}
function caps(style){
 const b=new Shape(),r=rng(style*916+124);
 for(let j=0;j<16;j++){
   const p=v(r(-1.346,1.346),.034,r(-.41,.471));
   b.orb(p,r(.328,.719),r(.143,.389),r(.283,.541),tint(r.pick(leaves),.53),7,4,.251,false,.747);
   if(j%2===1)leaflet(b,p,.373,r,r(-1.36,1.36));
 }
 for(let j=0;j<6;j++){
   const k=r(.346,1.046),x=(j-2.5)*.534;
   const bottom=v(x,.0,r(-.39,.31)),top=place(bottom,r(-.14,.14),k*1.028,r(.042,.11));
   b.rod(bottom,top,.117*k,0xabd8a3,7,.211,.079*k);
   b.orb(top,.449*k,.126*k,.449*k,0xb2ff9d,9,4,-.493);
   b.cyl(place(top,0,.105*k,0),.518*k,.171*k,style===1?0xff9669:0x27e8ba,11,-.698,.457*k,false);
   b.cyl(place(top,0,.332*k,0),.461*k,.283*k,style===1?0xf84e32:0x1cbdcb,11,-.39,.141*k,false);
   b.orb(place(top,.17*k,.411*k,.214*k),.076*k,.079*k,.077*k,0xfffbc3,6,4,-.95);
 }
 return b;
}
export function* greenway(land){
 const r=rng(773+land.seed);
 for(let side of sides){
   const turn=-side*PI/2;
   const spans=[34,59,80,199,207,214,222,228,239,248,261,274,280];
   for(let d of spans){
     if(r()<.24&&d!==222&&d!==214)continue;
     let [a,b,R,H]=zoneAt(d),garden=R===19.6;
     const n=r.int(0,3);
     // The creeping plants lie along the upper seam of the supply pipes.
     land.put('drain ivy '+n,()=>creeper(n),W(side*(R-2.532),H+3.084,d),garden?1.108:.775,turn);
     if(garden&&d%2===0){
       land.put('drain ivy '+(3-n),()=>creeper(3-n),W(side*(R-2.783),H+3.048,d-3.431),.827,turn);
     }
     const p=W(side*(R-2.271),.231,d+r(-1.031,1.301));
     const hue=garden?(d===228||d===280?1:2):1;
     let size=r(.71,1.119);
     land.put('wick mushrooms'+hue,()=>caps(hue),p,size,turn);
     land.halo(place(p,-side*.5,size*.921,.16),hue===1?0xff691d:0x00efcd,3.846*size,.361,.023);
     if(r()<.657)land.put('drain ivy '+n,()=>creeper(n),W(side*(R-3.37),-.264,d),v(.685,.315,.541),turn);
   }
   yield;
 }
 for(let [name,g] of land.models){
   if(name.startsWith('drain ivy')||name.startsWith('wick mushrooms')){
     g.userData.cull=[0,87];
     g.userData.ranges={shadow:[0,51],mirror:[0,59]};
   }
 }
}
