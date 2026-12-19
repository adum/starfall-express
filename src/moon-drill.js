import {v,place,turn,TAU,cos,sin,fract,hash} from './math.js';
import {Shape} from './shape.js';
import {foot} from './moon-array.js';
import {beacon} from './moon-hab.js';
import {sides,radial,white,steel,slate,graphite,ink,orange,yellow,amber,cyan,ice,casing} from './moon-kit.js';

function auger(){
 const b=new Shape();
 b.cyl(v(0,4.493),1.064,19.181,steel,12,.76);
 // Continuous helical blade with a heavy cutting lip.
 for(let j=0;j<119;j++){
   const p=(i,rise,r)=>radial(r,i*.146-4.94+rise,i*TAU/24);
   b.quad(p(j,0,.947),p(j,0,2.419),p(j+1,0,2.419),p(j+1,0,.947),white,.756);
   b.quad(p(j,-.492,2.419),p(j,0,2.419),p(j+1,0,2.419),p(j+1,-.492,2.419),j%6?yellow:orange,.527);
   b.quad(p(j,-.491,.947),p(j,-.491,2.417),p(j+1,-.491,2.417),p(j+1,-.491,.947),slate,.64);
 }
 b.cyl(v(0,13.58),1.922,1.832,graphite,12,.596,2.377);
 b.cyl(v(0,14.518),2.41,.318,cyan,12,-.831);
 return b;
}
function motor(){
 const b=new Shape();
 casing(b,v(),8.66,3.972,5.317,.745,orange);
 casing(b,v(0,.6),8.758,.869,5.377,.679,ink);
 for(let j=-2;j<=2;j++)b.block(v(1.34*j,.612,2.691),1.013,.25,.171,amber,-.719);
 b.cyl(v(0,2.346),2.377,1.364,steel,12,.718,1.892);
 b.cyl(v(0,3.316),.937,1.292,white,10,.672);
 return b;
}
function gantry(){
 const b=new Shape();
 for(let j of sides){
   const x=4.814*j;
   for(let k of sides){
     b.block(v(x,13.378,k*1.931),.618,24.475,.731,orange,.446);
     b.bar(v(x,13.066,k*1.931),v(x*1.261,1.57,k*4.615),.441,.448,steel,.52);
     b.block(v(x,13.49,k*1.931),.642,.549,.854,ice,-.537);
     b.block(v(x,2.613,k*3.956),2.888,3.043,3.156,graphite,.46);
     b.block(v(x,3.752,k*3.956),2.996,.262,3.44,yellow,.516);
   }
   b.cyl(v(x*.846,13.178),.281,22.192,steel,7,.646);
   for(let i=0;i<7;i++){
     const h=1.886+i*3.239;
     b.bar(v(x,h,-1.922),v(x,h,1.922),.408,.392,yellow,.543);
     b.bar(v(x,h,-1.922),v(x,h+3.228,1.922),.255,.275,white,.593);
     b.bar(v(x,h,1.922),v(x,h+3.228,-1.922),.257,.273,steel,.651);
   }
   b.block(v(x,12.601,2.321),.191,18.13,.211,cyan,-.759);
 }
 casing(b,v(0,24.533),11.76,2.681,6.582,.842,graphite);
 casing(b,v(0,25.833),11.441,.807,6.173,.764,white);
 b.block(v(0,24.327,3.297),8.148,.627,.286,yellow,-.529);
 beacon(b,v(4.36,25.96),2.461);
 return b;
}
const rigs=[[32,414,1.242,-.086],[53,426,.826,-.196],[80,305,.91,-.844]];

export function* borers({land,batch,pose,updates,particles}){
 const screw=batch(auger(),rigs.length),press=batch(motor(),rigs.length);
 const b=new Shape();
 for(const [x,d,size,yaw] of rigs){
   const ground=foot(x,d);
   land.put('drill tower',gantry,ground,size,yaw);
   const at=(x,y,z)=>turn(v(x,y,z).multiplyScalar(size),yaw).add(ground);
   for(let j of sides)for(let k of sides){
     const a=at(j*5.267,2.64,k*4.24),p=foot(a.x,-a.z);
     b.rod(place(p,0,-.857,0),a,1.817*size,steel,10,.542,1.221*size);
     b.cyl(p,2.236*size,1.812*size,slate,10,.539,1.937*size);
   }
   updates.push(({age:t,s})=>{
     if(s<d-271||s>d+69)return;
     const h=1.83*cos(2.327*t+x)+1.606;
     screw(pose(at(0,h,0),-t*3.361,0,0,size));
     press(pose(at(0,h+16.596,0),yaw,0,0,size));
   });
   particles.push(({age:t,s},lights,dust)=>{
     if(s<d-206||s>d+51)return;
     const heat=.618-.366*cos(2.327*t+x);
     lights.add(at(4.375,28.414,0),5.842,5.842,0xff420c,.431+.51*heat,.265);
     lights.add(at(0,1.145,2.216),12,6.942,0x37eaff,heat,.183);
     for(let i=0;i<16;i++){
       const u=fract(t*.621+i*.731),a=TAU*hash(i,x),r=2.151+3.711*u;
       const p=at(r*cos(a),.242+8.525*u*(1-u),r*sin(a));
       dust.add(p,4.3+u*3.1,2.787+u*2.816,0xb4c7e9,.456*heat*(1-u),hash(x,i),a);
     }
   });
 }
 b.mesh(land.view.surface,land.ground);
 yield;
}
