import {v,PI,TAU,sin,cos,max,min,rng,tint} from './math.js';
import {Shape} from './shape.js';
import {soot} from './embers-light.js';
import {skyline} from './embers-skyline.js';
import {crossing} from './embers-crossings.js';
import {shore} from './embers-shore.js';
import {forest} from './embers-forest.js';

const iron=0x25242c,brick=0x39333a,slab=0x474754;
const bay=3.62,floor=4.14;

// The windows are holes. Each pier fails at its own height, exposing a
// different number of floors to the sky on either side of the same room.
function wall(r,heights,detail,c,damage=rng(445)){
 const b=new Shape(),n=heights.length-1,w=n*bay;
 const thick=r(.61,.94)+damage.pick([0,.27,.71,.99]),span=bay-thick;
 const missing=damage.int(-1,n);
 for(let i=0;i<=n;i++){
   const x=i*bay-w/2,h=heights[i]*floor,top=h+r(.14,2.34);
   const p=tint(c,r(.87,1.09));
   b.block(v(x,top/2,0),thick,top,.64,p,soot);
   if(detail&&i!==n){
     const tip=damage(.2,1.47);
     b.tri(v(x-thick/2,top,.31),v(x+thick/2,top,.31),v(x+damage(-.3,.3),top+tip,.31),p,soot);
   }
   if(detail&&r()<.58){
     for(const k of [-1,1])b.rod(v(x+k*.21,top,0),v(x+k*.21+r(-.47,.47),top+r(.26,1.62),0),.039,iron,4,soot);
   }
   if(i===n)break;
   const storeys=min(heights[i],heights[i+1]),mid=x+bay/2;
   const door=r()<.21;
   if(!door)b.block(v(mid,.41,0),span,.82,.64,c,soot);
   for(let j=1;j<=storeys;j++){
     const y=j*floor,broken=j===storeys&&r()<.49;
     if(i===missing&&j>1){
       if(detail&&damage()<.49)b.bar(v(x,y,.03),v(x+damage(.6,2.57),y-damage(1.1,3.97),.14),.36,.32,iron,soot);
     }else if(!broken){
       b.block(v(mid,y,0),span,1.37,.64,c,soot);
       if(damage()<.19&&(!door||j>1)){
         b.block(v(mid,y-floor/2,0),span,floor-1.37,.57,p,soot);
       }else if(detail&&damage()<.37){
         const corner=v(x+.5*thick,y-.68,.32);
         b.tri(corner,v(corner.x+span*damage(.31,.93),corner.y,.32),
           v(corner.x,corner.y-damage(.49,2.44),.32),c,soot);
       }
       if(detail&&r()<.77)b.block(v(mid,y-.53,.347),span+.16,.23,.16,slab,soot);
     }else{
       const sign=r.sign(),z=mid+.5*span*sign;
       b.bar(v(z,y+.18,0),v(z-r(.44,2.32)*sign,y-r(.21,1.37),0),.61,.53,c,soot);
     }
     if(detail&&r()<.27)b.bar(v(x,y-.57,.12),v(x+bay*r(.29,.85),y-r(1.56,3.28),.03),.09,.12,iron,soot);
   }
   if(detail&&r()<.59){
     const count=r.int(2,5),step=span/count;
     for(let j=0;j<count;j++){
       const size=r(.07,.82);
       b.block(v(x+thick/2+step*(j+.5),storeys*floor+.63+size/2,0),step,size,.63,c,soot);
     }
   }
 }
 return b;
}

function shell(seed,detail){
 const r=rng(seed),damage=rng(seed+35),b=new Shape(),c=r.pick([brick,0x39383e,0x292937,0x373843]);
 const n=r.int(3,6),m=r.int(2,4),width=bay*n,depth=bay*m,top=r.int(3,7);
 const ruin=(count,h)=>{
   const a=[h];
   for(let i=1;i<=count;i++)a.push(max(0,min(top,a[i-1]+r.int(-3,2))));
   return a;
 };
 const front=ruin(n,top),side=ruin(m,front[0]);
 b.add(wall(r,front,detail,c,damage),v(0,0,depth/2));
 b.add(wall(r,side,detail,c,damage),v(-width/2),1,PI/2);
 if(detail){
   const other=ruin(m,front[n]);
   b.add(wall(r,other,true,c,damage),v(width/2),1,PI/2);
   for(let j=1;j<=top;j++){
     const y=j*floor-.24;
     for(let i=0;i<n&&j<=front[i];i++){
       const x=i*bay-width/2;
       if(r()<.58){
         const length=r(.68,depth);
         b.bar(v(x,y,depth/2),v(x,y-r(0,2.71),depth/2-length),.255,.42,iron,soot);
         if(r()<.4)b.block(v(x+bay/2,y,depth/2-length*.32),bay,.32,length*.64,slab,soot);
       }
     }
   }
   for(let j=0;j<9;j++){
     const x=r(-width/2,width/2),z=r(-depth/2,depth/2);
     b.bar(v(x,.25,z),v(x+r(-4,4),r(.36,5.1),z+r(1.6,8.1)),r(.25,1.37),r(.23,.74),r.pick([c,iron,slab]),soot);
   }
 }
 return b;
}

// Empty brick arches of an engine shed. A few rafters are still hanging
// from the ridge, the rest have fallen into the central bay.
function roundhouse(gable){
 const b=new Shape(),r=rng(453);
 const arch=(x,h,radius,w,z,start,end)=>{
   const at=(a,d)=>v(x+d*cos(a),h+d*sin(a),z);
   for(let i=0;i<16;i++){
     const a=start+(end-start)*i/16,q=start+(end-start)*(i+1)/16;
     const inner=at(a,radius),outer=at(a,radius+w),top=at(q,radius+w),next=at(q,radius);
     b.quad(inner,outer,top,next,brick,soot);
     b.bar(inner,next,.839,.251,iron,soot);
     b.bar(outer,top,.738,.23,brick,soot);
   }
 };
 for(const z of [-8,8]){
   for(const x of [-11.5,-5,5,11.5]){
     const h=(Math.abs(x)<6&&gable?15:8)+r(-.3,1.9);
     b.block(v(x,h/2,z),1.57,h,1,brick,soot);
     b.block(v(x,6,z),2.13,.53,1.41,slab,soot);
   }
   arch(0,6,4.13,1.7,z,0,z<0?1.21:PI);
   arch(-8.25,6,2.43,.921,z,z<0?.51:0,PI);
   arch(8.25,6,2.43,.921,z,0,1.78);
   if(z>0&&gable){
     b.block(v(0,12.14,z),10,.94,.79,brick,soot);
     arch(0,14.71,2.13,.66,z,-PI,PI);
     b.bar(v(-5,15.5,z),v(0,18.6,z),.52,.71,iron,soot);
     b.bar(v(0,18.6,z),v(3.2,16.71,z+.6),.41,.52,iron,soot);
   }
 }
 for(const k of [-1,1]){
   if(gable)b.bar(v(k*5,15.5,8),v(k*5,k<0?15.5:10,-8),.37,.47,iron,soot);
   b.bar(v(k*11.5,7,8),v(k*11.5,7,-8),.47,.59,iron,soot);
   for(let i=0;i<6;i++){
     const z=i*2.8-7;
     b.bar(v(k*11.5,7,z),v(k*r(4,9),r(.1,11),z+r(-1,1)),.31,.37,iron,soot);
   }
 }
 return b;
}

function stack(seed){
 const b=new Shape(),r=rng(seed);
 const h=r(36,55);
 b.cyl(v(0,h/2,0),3.3,h,brick,14,soot,1.94,false);
 for(let i=0;i<6;i++){
   b.cyl(v(0,h*(.19+.158*i),0),3.31-.207*i,.51,iron,14,soot);
 }
 for(let i=0;i<14;i++){
   const a=TAU*i/14,y=r(.1,2.4)*(1+sin(a));
   b.block(v(1.69*sin(a),h+y/2,1.69*cos(a)),.8,y,.47,brick,soot,a);
 }
 return b;
}

function cistern(){
 const b=new Shape();
 const corner=(i,y)=>v((4.5-y*.056)*sin(i*PI/3),y,(4.5-y*.056)*cos(i*PI/3));
 for(let i=0;i<6;i++){
   b.bar(corner(i,0),corner(i,24),.46,.43,iron,soot);
   for(let y=0;y<24;y+=8){
     b.bar(corner(i,y),corner(i+1,y),.22,.28,iron,soot);
     b.bar(corner(i,y),corner(i+1,y+8),.18,.21,iron,soot);
     b.bar(corner(i+1,y),corner(i,y+8),.18,.21,iron,soot);
   }
 }
 b.cyl(v(0,24),5.24,.55,iron,16,soot);
 b.cyl(v(0,28),4.5,8,brick,16,soot,4.48,false);
 for(const y of [25,28,31.8])b.cyl(v(0,y),4.65,.28,iron,16,soot);
 b.cyl(v(0,33.3),4.91,2.63,iron,16,soot,.64,false);
 b.cyl(v(0,35),.54,.9,iron,8,soot);
 return b;
}

// A ragged factory roof with the glass blown out of the sawtooth lights.
function foundry(){
 const b=new Shape(),r=rng(287);
 b.add(wall(r,[2,2,2,1,1,0,2,2,2],true,brick),v(0,0,7));
 b.add(wall(r,[2,2,1,1,0],true,brick),v(-4*bay,0,-.24),1,PI/2);
 for(let i=-2;i<=2;i++){
   const x=i*bay*2;
   b.bar(v(x,0,-7),v(x,8.44,-7),.42,.42,iron,soot);
   if(i===2)continue;
   for(const z of [-7,0,7]){
     if(i===0&&z===7)continue;
     b.bar(v(x,8.25,z),v(x+2*bay,8.25,z),.27,.31,iron,soot);
     b.bar(v(x,8.25,z),v(x,11.9,z),.25,.28,iron,soot);
     b.bar(v(x,11.9,z),v(x+2*bay,8.25,z),.27,.31,iron,soot);
   }
   b.bar(v(x,11.9,-7),v(x,11.9,i===0?-2:7),.26,.24,iron,soot);
 }
 return b;
}

export function* ruins(land,ground,plan,clearings){
 const r=rng(land.seed+5163),{route}=land;
 const which=plan.side;
 skyline(land,plan,false);yield;
 skyline(land,plan,true);yield;
 crossing(land,plan);yield;
 shore(land,plan);yield;
 yield* forest(land,plan,ground,clearings);
 function site(s,lateral,kind,size,yaw=0,roll=0){
   const {p}=route.frame(s),z=p.z;
   let x=p.x+lateral;
   for(const camp of clearings){
     if(Math.sign(lateral)!==Math.sign(camp.x)||Math.abs(camp.p.z-z)>14*size+7)continue;
     const behind=camp.p.x+Math.sign(lateral)*(15*size+8);
     x=lateral>0?max(x,behind):min(x,behind);
   }
   const far=kind>=18;
   const build=kind==='tank'?cistern:kind==='stack'?()=>stack(4218):
     kind==='mill'?foundry:kind==='arch'||kind==='shed'?()=>roundhouse(kind==='shed'):()=>shell(891+139*kind+land.seed,!far);
   land.put('husk'+kind,build,v(x,ground(x,z)-.56,z),size,yaw,roll);
 }
 // Leave patches of open sky between the few remaining street fronts.
 for(const [s,x,k,size,angle,roll] of [
   [2,which*42,3,.96,.17],[38,-which*34,r.pick([13,'arch']),1.16,-.34,.047],
   [79,-which*38,'tank',.79,0,.115],[93,which*55,2,1.21,.24],
   [131,55,'stack',1.1],[146,51,'stack',.71,.08,-.069],
   [154,-39,5,1.19,.31,-.024],[168,39,11,1.04,-.16],
   [263,53,8,.8,-.21],[274,-47,'tank',.76,0,-.182],
   [374,-45,7,.89,.04],[401,which*41,'mill',.91,.29],
   [438,which*42,r.pick([4,'shed']),1.27,.32],[467,-which*44,10,1.1,-.24],
   [483,-38,'tank',1.13],[532,43,12,1.46,-.66],[552,-47,5,1.23,.12]
 ]){
   site(s+r(-4,4),x+r(-3.6,3.6),k,size*r(.9,1.13),angle,roll);
   yield;
 }
 for(const side of [-1,1]){
   for(let row=0;row<3;row++){
     for(let s=-45;s<798;s+=r(26,61)){
       const k=r()<.08?'stack':r.int(18,29);
       if(s>166&&s<366&&row===0)continue;
       site(s,side*r(85+row*57,111+row*58),k,r(.61,s>166&&s<366?1.23:2.04),r(-1.3,1.3),r(-.093,.093));
       yield;
     }
   }
 }
 for(let s=618;s<799;s+=31)site(s,r(-41,41),r.int(18,29),r(.9,2.1),r(-1,1));
}
