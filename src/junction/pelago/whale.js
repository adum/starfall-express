import {v,PI,TAU,sin,cos,exp,abs,smooth,mix,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,skin,tube,steps,arc,pose,leaf,lathe,density} from '../form.js';
import {pearl,ceramic,marine,ink,ocean,gold,honey,aqua,ice,turquoise} from '../kit.js';

const blue=0x026fc2,back=0x12469e,tidal=0x23a5da,pale=0xffebce,cream=0xb8ebff;
const coat=(a,b,push=0)=>{
 const c=cos(b),f=c*cos(a);
 const pinch=1-.23*smooth(-.29,-.996,f);
 const x=6.32*(1+.251*f)*pinch*c*sin(a);
 const y=6.816+.436*f+5.267*pinch*(1+.117*f)*sin(b);
 const z=.682+9.779*f;
 // Offset along the normal of the parent ellipsoid for paint and seams.
 const n=v(.96*c*sin(a),1.17*sin(b),.708*f).normalize();
 return v(x,y,z).addScaledVector(n,push);
};
function jaw(a){
 const x=abs(a),k=(x-.731)/.368;
 return -.518+.384*exp(-k*k)-.202*smooth(.849,1.31,x)+.393*smooth(1.92,3.11,x);
}

// The mouth follows the change from the blue hull to the pleated chin.
// Continuous sections keep the seam aligned when viewed from underneath.
function enamel(b){
 const around=density(64);
 function mantle(n,top,c,f){
   skin(b,around,n,(u,t)=>{
     const a=TAU*(u-.5);
     return coat(a,mix(jaw(a),top?1.571:-1.571,t));
   },c,f,true);
 }
 mantle(density(21),true,(u,t,p)=>{
   const band=smooth(4.269,9.426,p.y);
   return blend(blue,t>.825?back:tidal,band*.742);
 },.584);
 mantle(density(10),false,(u,t)=>blend(pale,cream,smooth(.18,.927,t)),.383);
 function hem(h,w,c,f){
   skin(b,around,1,(s,t)=>{
     const a=TAU*(s-.5);
     return coat(a,jaw(a)+h+w*t,.052);
   },c,f,true);
 }
 hem(.014,.062,0x1068ae,.531);
 hem(.076,.023,turquoise,-.61);
 const mouth=steps(density(38),u=>{
   const a=1.546*(u-.5);
   return coat(a,jaw(a),.122);
 });
 tube(b,mouth,t=>.154+.128*sin(t*PI),ink,.183,9,true);
 for(const side of both){
   b.orb(coat(side*.773,jaw(.773),.138),.245,.223,.241,ink,10,5,.192);
 }
 tube(b,steps(density(36),u=>{
   const a=1.436*(u-.5);
   return coat(a,jaw(a)-.061,.093);
 }),t=>.061+.076*sin(PI*t),0xffce8c,.386,6);
 for(let j=-6;j<=6;j++){
   const a=j*.169;
   const path=steps(11,t=>coat(a,jaw(a)-.106-(1.12+jaw(a))*t,.054));
   tube(b,path,t=>.038+.014*t,0x83bdd5,.347,5);
 }
}

function patterns(b){
 for(const j of both){
   // Iridescent lines across the forehead and the three gill covers.
   for(let k=0;k<3;k++){
     const c=arc(coat(j*(.406+.178*k),.833,.189),coat(j*(.583+.083*k),.871+.087*k,.464),
       coat(j*(1.25+.151*k),.841+.061*k,1.423),coat(j*(1.931+.107*k),.617+.172*k,.107));
     tube(b,steps(16,c),t=>.031+.127*sin(t*PI),k===1?gold:aqua,k===1?.489:-.53,6,true);
     const at=(t,s=0)=>coat(j*(1.011+.157*k+.083*sin(t*PI)+s),.354-.721*t-.037*k,.118);
     tube(b,steps(12,t=>at(t)),t=>.052+.147*sin(t*PI),ocean,.464,8,true);
     tube(b,steps(12,t=>at(t,.019)),t=>.022+.049*sin(t*PI),aqua,-.607,6);
   }
   for(let i=0;i<8;i++){
     const p=coat(j*(.152+i*.124),.693+.054*sin(i*2.3),.052);
     const r=.058+.131*(.5+.5*cos(i*1.742));
     b.orb(p,r,r,r,i%3?ice:honey,8,4,-.719);
   }
   // A raised whorl on the cheek.
   for(let i=0;i<3;i++){
     const p=coat(j*(.593+i*.078),-.066-.046*(i%2),.112);
     b.orb(p,.141,.104,.133,0xffae75,8,5,-.46);
   }
 }
 // Bow flash and air scoops.
 for(const j of both){
   tube(b,steps(16,t=>coat(j*(.022+.474*t),.562+.411*t,.088)),
     t=>.042+.106*sin(t*PI),ice,-.71,7);
   const p=coat(j*.136,.276,.066);
   b.orb(p,.269,.162,.194,marine,11,6,.321);
 }
}

// The raised dorsal ears point to the rear so they trail the whistle.
function ears(b){
 for(const j of both){
   const basis=v(2.646*j,10.614,1.242);
   for(let k=0;k<3;k++){
     const q=v((5.437+.615*k)*j,14.388-k*.773,-2.718-k*1.346);
     const path=leaf(b,basis,q,v(1.031*j,1.394,1.182),v(-1.361*j,1.177,-.077),
       k===1?ocean:blue,k===1?turquoise:0x58deed,.558,10);
     tube(b,steps(11,path),t=>.216-.149*t,k===1?honey:aqua,-.478,7);
   }
 }
 lathe(b,v(0,11.323,-1.219),[
   [-1.51,1.689],[.329,1.573,marine],[.558,1.521,gold],[.744,1.443,aqua,-.858],
   [.967,1.472,ocean],[1.131,1.641,gold],[1.369,1.639,ceramic],[1.383,1.269,ice,-.924],
   [1.101,1.246,marine],[.674,.079,ink]
 ],22);
}
export function whale(){
 const b=new Shape();
 enamel(b);patterns(b);ears(b);
 return b;
}

export function whaleEye(){
 const b=new Shape();
 b.orb(v(),1.154,1.434,.617,0x083263,22,14,.491);
 b.orb(v(0,.018,.104),1.066,1.309,.678,0x061325,22,14,.29);
 b.orb(v(0,-.134,.293),.916,1.047,.596,0x085089,18,12,.441);
 b.orb(v(0,-.336,.403),.821,.784,.527,0x27dcd9,18,10,-.493);
 b.orb(v(0,.049,.561),.768,.968,.513,ink,20,12,.172);
 b.orb(v(-.342,.492,.916),.358,.341,.171,pearl,13,9,-.97);
 b.orb(v(.365,-.319,1.045),.152,.141,.071,aqua,10,6,-.815);
 return b;
}
export const socket=side=>pose(coat(side*.714,.236,.077),side*.927,-.146,-side*.063);
export function eyebrow(b,side){
 const path=steps(16,t=>coat(side*(.497+.46*t),.523+.054*sin(t*PI)-.033*t,.103));
 tube(b,path,t=>.054+.133*sin(PI*t),0x0e4d95,.38,7,true);
}
