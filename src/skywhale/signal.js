import {v,place,TAU,cos,sin,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';

const blue=0x163752,black=0x111423,cream=0xffefd2,red=0xcf2427;
const brass=0xc77c32,gold=0xffbe49,boot=0xf4751c,teal=0x128573;

function balcony(b,p){
 const pt=(x,y,z)=>place(p,x,y,z);
 b.block(pt(-.246,-.296,0),3.831,.48,3.24,blue,.29);
 b.block(pt(-.246,-.036,0),3.87,.076,3.33,brass,.67);
 for(let i=-4;i<=4;i++)b.block(pt(-.245,.007,i*.361),3.81,.083,.332,0x853625,.243);
 for(const k of [-1,1]){
   const a=pt(1.541,-.391,k*1.28),c=pt(-1.963,-2.74,k*1.28);
   b.bar(a,c,.31,.33,brass,.52);
   b.bar(place(a,0,-.14,0),place(c,0,-.14,0),.09,.099,gold,.73);
   for(let i=0;i<4;i++){
     const p=pt(1.53-i*.94,0,1.486*k);
     b.cyl(place(p,0,.368,0),.056,.79,blue,6,.53);
     b.orb(place(p,0,.812,0),.12,.12,.12,gold,7,5,.46);
   }
   b.rod(pt(-1.32,.768,k*1.486),pt(1.541,.768,k*1.486),.058,gold,6,.62);
 }
 b.block(pt(1.663,-.249,0),.054,.088,3.18,gold,.671);
 b.rod(pt(1.53,.768,1.486),pt(1.53,.768,-1.486),.058,gold,6,.62);
 const pivot=pt(1.79,-.218,0),axis=v(1);
 b.rod(place(pivot,-.163,0,0),pivot,.521,blue,12,.239);
 b.hoop(pivot,axis,.453,.066,brass,18,5,.63);
 const star=a=>place(pivot,.018,.384*cos(a),.384*sin(a));
 for(let i=0;i<5;i++)b.tri(star(i*TAU/5),star((i+2)*TAU/5),star((i+3)*TAU/5),gold,-.411);
}

function puffin(b,sign){
 for(const k of [-1,1]){
   b.orb(v(k*.32,.165,.113),.298,.144,.391,boot,9,6,.224);
   b.orb(v(k*.316,.417,0),.225,.261,.238,blue,8,6,.13);
 }
 b.orb(v(0,.96,0),.683,.783,.538,blue,15,8,.12,true,.716);
 b.orb(v(0,.847,.182),.568,.614,.451,cream,13,8,.057);
 b.orb(v(0,1.439,0),.674,.207,.572,red,14,6,.12);
 b.orb(v(.523,1.343,.349),.192,.207,.223,red,8,5,.144);
 for(const j of [-1,1])b.rod(v(.453,1.318,.122),v(.854+j*.081,1.46+.131*j,-.835),.154,red,7,.151,.069);
 for(let j=0;j<3;j++)b.orb(v(-.06,.737+j*.226,.616),.072,.072,.069,gold,7,5,.52);
 b.orb(v(0,2.014,0),.735,.655,.633,black,16,10,.203);
 b.orb(v(0,1.952,.165),.708,.562,.528,cream,14,9,.114);
 for(const k of [-1,1]){
   const eye=v(k*.283,2.087,.652);
   b.orb(eye,.243,.263,.111,0x903f22,11,8,.293);
   b.orb(place(eye,0,0,.07),.203,.218,.114,black,13,9,.23);
   b.hoop(place(eye,0,0,.076),v(0,0,1),.226,.034,gold,14,5,.51);
   b.orb(place(eye,.046,.077,.172),.062,.062,.023,0xfffadd,7,5,-.92);
   b.orb(v(.657*k,2.113,.06),.115,.238,.219,brass,8,6,.68);
 }
 b.rod(v(0,1.843,.584),v(0,1.756,1.031),.202,boot,9,.213,.044);
 b.orb(v(0,1.848,.721),.23,.104,.25,0xffc539,10,6,.174);
 b.cyl(v(0,2.464,0),.623,.204,blue,12,.286,.697);
 b.orb(v(0,2.433,.355),.672,.068,.476,black,13,6,.37);
 b.cyl(v(0,2.536,0),.685,.091,gold,13,.666,.724);
 b.orb(v(0,2.672,0),.786,.21,.729,sign>0?teal:red,14,7,.27);
 b.orb(v(0,2.642,.708),.135,.161,.062,gold,8,6,.641);
 b.orb(v(0,2.869,0),.097,.067,.097,gold,8,6,.74);
}

// A pair of platform hands on the moving saddle. The stern gives
// the all-clear on boarding, then the bow repeats it before takeoff.
export function signalCrew(parent,mat,targets){
 const deck=new Shape(),crew=[];
 for(const sign of [-1,1]){
   const p=v(4.22,-.534,sign>0?27.65:-37.8);
   balcony(deck,p);
   const b=new Shape();puffin(b,sign);
   const bird=b.mesh(mat,parent);
   bird.position.copy(p);bird.position.y+=.069;
   targets.push({node:bird,radius:1.396,y:1.45});
   const wings=[];
   for(const k of [-1,1]){
     const arm=new Shape();
     arm.orb(v(k*.063,-.39),.16,.563,.341,blue,9,6,.19);
     arm.orb(v(k*.113,-.807),.107,.244,.219,black,8,5,.176);
     if(k===1){
       arm.rod(v(.078,-.74,0),v(.078,-2.421,0),.046,0x683b28,6,.164);
       arm.orb(v(.078,-2.421,0),.103,.103,.103,gold,7,4,.626);
       const flag=(y,z)=>v(.074+z*.813,y,z*.582+.126*sin(z*4.31));
       for(let j=0;j<4;j++)for(let i=0;i<4;i++){
         const y=-2.325+j*.241,z=i*.293;
         arm.quad(flag(y,z),flag(y+.241,z),flag(y+.241,z+.293),flag(y,z+.293),
           (i+j)%2?cream:sign>0?teal:red,-.157);
       }
     }
     const wing=arm.mesh(mat,bird);wing.position.set(k*.576,1.334,0);wings.push(wing);
   }
   crew.push({sign,bird,wings});
 }
 deck.mesh(mat,parent);
 return (t,wave)=>{
   for(const {bird,wings,sign} of crew){
     const alert=sign>0?windowed(-2.17,-.94,3.2,5.34,t):windowed(16.63,18.81,22.47,24.5,t);
     bird.rotation.y=sign>0?.34+.831*smooth(-1.2,5.2,t):1.572-.646*smooth(16,21,t);
     bird.rotation.y+=.12*sin(3.47*t+sign);
     bird.rotation.x=.097*alert*sin(t*5.91)+.17*wave;
     wings[1].rotation.z=1.55+alert*(.643+.617*sin(t*5.16+sign));
     wings[1].rotation.x=.17*cos(t*6.07+.31);
     wings[0].rotation.z=-.36-wave*(1.937+.376*sin(t*11.26));
   }
 };
}
