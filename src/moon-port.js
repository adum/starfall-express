import {v,PI,TAU,cos,turn,place,smooth,fract} from './math.js';
import {Shape} from './shape.js';
import {radial,belt,ring,casing,stencil,sides,white,slate,frost,steel,graphite,ink,
 glass,amber,cyan,ice,yellow,orange,vermillion} from './moon-kit.js';
import {apron,pads} from './moon-plan.js';

export const deck=apron+1.08;
export const headings=[.313,-.568,.502];

function platform({r},id){
 const b=new Shape();
 // The dark heat-resistant centre has no joints to catch the exhaust.
 b.cyl(v(0,-.967),r+.54,1.54,graphite,48,.39,r-.12);
 b.cyl(v(0,-.16),r-.167,.32,slate,48,.34,r-.332);
 belt(b,r+.063,-.656,.269,orange,.31,r-.04,48);
 ring(b,.011,.719*r,.404*r,steel,.36);
 ring(b,.016,.255*r,.51*r,graphite,.368);
 ring(b,.023,.513*r,.354,white,.36);
 ring(b,.023,.47*r,.165,yellow,.44);
 ring(b,.022,.946*r,.374,white,.387);
 ring(b,.03,.29*r,.937,white,-.084);
 stencil(b,'0'+(id+1),(x,y)=>v(x,.086,-y),r*.247,white,-.355);
 for(let j=0;j<24;j++){
   const a=TAU*j/24;
   ring(b,.036,.89*r,1.64,j%3?ink:yellow,.3,5,a-.104,a+.104);
   ring(b,.051,.891*r,.244,j%3?ice:orange,-.77,5,a-.063,a+.063);
   b.block(radial(.718*r,.032,a+.13),.101,.06,.352*r,graphite,.5,a+.13);
   const p=radial(.645*r,.094,a);
   if(j%3===0){
     for(const s of sides){
       const q=place(p,0,0,0).add(turn(v(s*1.64,0,1.947),a));
       b.bar(p,q,.788,.084,yellow,.46);
     }
   }else{
     b.block(p,.305,.064,1.74,white,.44,a);
   }
   const lamp=radial(r-.185,.641,a);
   b.block(place(lamp,0,-.595,0),1.26,1.917,.934,graphite,.66,a);
   b.block(lamp,1.18,.368,.962,amber,-.624,a);
   b.block(place(lamp,0,.317,0),1.183,.268,.942,slate,.48,a);
 }
 return b;
}

function umbilicalTower(){
 const b=new Shape();
 casing(b,v(0,.274),7.4,1.854,7.3,.87,steel,.48);
 casing(b,v(0,1.533),6.13,1.2,6.33,.58,orange,.377);
 for(let j=0;j<6;j++){
   const h=2.22+3.626*j;
   for(const s of sides){
     const outside=(x,y)=>[v(x,y,1.87*s),v(1.87*s,y,x)];
     for(let i=0;i<2;i++){
       b.bar(outside(-1.88,h)[i],outside(1.88,h+3.626)[i],.275,.266,j%2?slate:white,.59);
       b.bar(outside(1.88,h)[i],outside(-1.88,h+3.626)[i],.274,.265,j%2?white:slate,.56);
     }
   }
   b.block(v(0,h),4.48,.418,4.48,j%3?steel:orange,.58);
 }
 for(let s of sides)for(const a of sides){
   b.block(v(s*1.969,13.39,a*1.969),.454,22.518,.454,white,.57);
 }
 for(const s of sides){
   b.cyl(v(s*.87,13.1),.477,21.8,s>0?yellow:vermillion,9,.51);
   b.block(v(s*2.227,10.89,.834),.395,17.42,.685,graphite,.64);
   b.block(v(s*2.435,10.89,.834),.122,16.98,.274,cyan,-.79);
 }
 casing(b,v(0,24.322),6.21,1.32,5.84,.654,graphite);
 casing(b,v(0,25.84),5.44,2.51,4.53,.374,white);
 b.block(v(0,26.17),5.63,.936,4.65,glass,.89);
 b.block(v(0,26.494),5.645,.185,4.677,cyan,-.59);
 b.cyl(v(0,28.95),.157,4.76,frost,7,.73,.089);
 b.orb(v(0,31.38),.294,.422,.294,0xff392b,7,4,-.976);
 for(const side of sides){
   b.block(v(side*2.616,25.077,2.947),.751,.729,.272,ice,-.88);
   b.rod(v(side*1.32,26.1),v(side*2.59,29.61),.071,frost,6,.62);
 }
 return b;
}

const armLength=15.21;
function swingArm(){
 const b=new Shape();
 // The walkways and all their piping turn about the same vertical pin.
 b.cyl(v(),1.766,3.66,graphite,12,.62);
 for(const s of sides){
   for(const y of [-1.05,.961])b.block(v(s*.907,y,armLength*.49),.247,.31,armLength,white,.43);
   for(let j=0;j<6;j++){
     b.bar(v(s*.928,-1.03,j*2.45),v(s*.928,.931,(j+1)*2.45),.218,.256,orange,.59);
   }
   b.rod(v(s*.558,0,0),v(s*.558,0,armLength),.392,s<0?steel:orange,8,.51);
 }
 casing(b,v(0,.1,armLength-.445),2.91,2.928,2.937,.44,steel);
 b.block(v(0,.379,armLength+.398),3.074,.398,.482,amber,-.48);
 b.rod(v(0,0,armLength),v(0,0,armLength+1.41),1.058,white,12,.43);
 return b;
}

export function* spaceport({land,pose,batch,particles,updates}){
 const arm=batch(swingArm(),pads.length);
 for(let i=0;i<pads.length;i++){
   const site=pads[i],{x,d,r,land:touch,launch,size}=site;
   const pad=v(x,deck,-d),angle=headings[i],side=i===1?1:-1;
   land.put('pad'+i,()=>platform(site,i),pad,1,angle);
   yield;
   const a=angle+side*2.16;
   const tower=pad.clone().add(radial(22.27*size,0,a));
   const yaw=a-PI,pin=place(tower,0,16.04*size,0);
   land.put('tower',umbilicalTower,tower,size,yaw);
   updates.push(({age:t,s})=>{
     if(d<s-57||d>s+436)return;
     const free=launch?smooth(launch-2.37,launch-.63,t):smooth(touch+1.21,touch+.093,t);
     arm(pose(pin,yaw+side*1.225*free,0,0,size));
   });
   particles.push(({age:t,s},lights)=>{
     if(d<s-42||d>s+276)return;
     const clear=launch?t<launch-2.27:t>touch+.096;
     const pulse=.42+.521*cos(9*t);
     lights.add(place(tower,0,31.414*size,0),6.8,6.8,0xff3019,.357+.692*pulse,.241);
     for(let k=0;k<24;k++){
       const a=angle+TAU*k/24;
       const wave=fract(t*1.56-k/8);
       const amp=(.451+.798*wave**3)*(clear?.921:1);
       const p=radial(r-.23,.699,a).add(pad);
       lights.add(p,5.84,4.63,clear?0x17ff96:0xff9723,amp,.153);
     }
   });
   yield;
 }
}
