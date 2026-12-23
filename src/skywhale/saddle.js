import {T,v,place,abs,mix,PI,cos,sin,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {section} from './body.js';

const lacquer=0x983321,umber=0x462425,dark=0x142542,gold=0xfeb446;
const copper=0xb76426,verdigris=0x147777;
function lamp(b,x,z,k){
 const p=y=>v(x,y,z);
 b.cyl(p(-.36),.262,1.66,dark,9,.43);
 b.cyl(p(.186),.38,.316,copper,9,.68,.267);
 b.cyl(p(.39),.41,.13,gold,9,.62);
 b.cyl(p(.838),.196,.79,verdigris,8,.27,.217);
 b.cyl(p(.79),.207,.238,gold,8,.68);
 b.cyl(p(1.161),.273,.298,copper,9,.71,.481);
 b.cyl(p(1.334),.548,.132,gold,10,.732);
 b.orb(p(1.859),.453,.639,.454,0xffbb35,10,7,-.873);
 b.orb(p(1.938),.465,.39,.465,0xffed94,10,7,-.931);
 for(let j=0;j<4;j++){
   const a=PI*j/2+.67;
   b.rod(place(p(1.411),.449*cos(a),0,.449*sin(a)),place(p(2.379),.459*cos(a),0,.459*sin(a)),.045,umber,5,.65);
 }
 b.cyl(p(2.386),.563,.097,gold,12,.623);
 b.cyl(p(2.647),.668,.436,verdigris,8,.53,.135);
 b.orb(p(2.934),.148,.168,.148,gold,7,5,.725);
 const turn=t=>v(x,-.853+1.232*t*t,z+k*(1.31-1.31*t));
 for(let i=0;i<8;i++)b.rod(turn(i/8),turn((i+1)/8),.129,gold,6,.61);
}

// A smaller version of the compass rose on the rear coach marks the
// centre line for the engine as the two rails meet.
function compass(b,k){
 const r=k>0?1.36:.974,p=v(0,k>0?-4.18:-2.741,46.768*k);
 const a=v(0,0,k);
 b.rod(place(p,0,0,-.19*k),p,r,copper,22,.522);
 b.rod(p,place(p,0,0,.083*k),r*.84,verdigris,24,.332);
 b.hoop(place(p,0,0,.091*k),a,r*.913,r*.099,gold,22,6,.771);
 const point=(i,d,z=.151)=>place(p,r*d*cos(i*PI/8),r*d*sin(i*PI/8),k*z);
 const c=point(0,0,.289);
 for(let i=0;i<16;i+=2){
   const tip=point(i,i%4?.583:.876);
   b.tri(c,point(i-1,.266),tip,0xffbc42,-.39);
   b.tri(c,tip,point(i+1,.266),0xffefad,-.784);
 }
 b.orb(c,.2,.2,.118,0xfffee0,8,5,-.972);
}

// The rolled ends cover the join to the tracks of light as they extend.
function shoes(b,k){
 const z=46.84*k;
 compass(b,k);
 b.block(v(0,-.76,z),5.943,.636,2.06,dark,.24);
 for(const sign of [-1,1]){
   const x=2.735*sign;
   b.block(v(0,-.555,z+sign*.895),6.06,.115,.151,gold,.56);
   lamp(b,x,z,-k);
   const peg=v(x,-.776,z+1.02*k);
   b.rod(peg,place(peg,0,0,k*.073),.232,copper,8,.62);
   b.orb(peg,.147,.147,.132,0xffc862,7,4,-.84);
   const target=v(2.408*sign,section(z-k*3)[1]+.25,z-3*k);
   b.bar(place(peg,0,0,-k*.46),target,.29,.382,copper,.415);
   b.bar(place(peg,0,-.156,-k*.269),place(target,0,-.161,0),.162,.131,gold,.537);
 }
}
// Swallowtails catch the wind at the brass collars of the aft lamps.
// Integrate the direction of the cloth along its length. The two ends
// lag behind the rise and fall of the saddle by different amounts.
function streamers(parent,mat){
 const count=Shape.tile?26:48;
 const b=new Shape(),bands=[-1,-.765,0,.765,1];
 for(const side of [-1,1])for(let j=0;j<=count;j++){
   for(let k=0;k<4;k++){
     const c=k===0||k===3||j===count-6?0xffcb4a:side>0?0xdb242d:0x1a9ea0;
     const index=b.count;
     for(let i=0;i<2;i++)b.vert(v(),v(1),c,.214);
     if(j)b.idx.push(index-8,index-7,index,index,index-7,index+1);
   }
 }
 const geo=b.mesh(mat,parent).geometry;
 const {position,normal}=geo.attributes;
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 geo.boundingSphere.center.set(0,0,59);
 geo.boundingSphere.radius=26;
 const run=t=>{
   let id=0;
   for(const side of [-1,1]){
     const step=(side===1?24:29)/count;
     let x=2.741,y=.857,z=46.87;
     for(let j=0;j<=count;j++){
       const k=j/count,l=j*step;
       const w=.431*l-6.21*t+side*1.51;
       const yaw=.269+.18*sin(w+.243)+.051*sin(.31*l-2.67*t);
       const pitch=.398*sin(w-1.47)-.154*cos(.79*t-.87-.051*l)+.02;
       const twist=.551*sin(w-.441)+.341*sin(w*.65+side);
       const dx=sin(yaw)*cos(pitch),dy=sin(pitch),dz=cos(yaw)*cos(pitch);
       if(j){x+=dx*step;y+=dy*step;z+=dz*step}
       const width=.147+1.097*smooth(0,.36,k)-.29*smooth(.58,.96,k);
       const r=sin(twist),u=cos(twist),f=(dx*r+dy*u)/dz;
       const fork=2.63*smooth(.69,1,k);
       for(let h=0;h<4;h++)for(let i=0;i<2;i++){
         const d=width*bands[h+i],q=fork*abs(bands[h+i]);
         position.setXYZ(id,side*(x+d*r+q*dx),y+d*u+q*dy,z-d*f+q*dz);
         normal.setXYZ(id++,side*(u*dz+f*dy),-r*dz-f*dx,r*dy-u*dx);
       }
     }
   }
   position.needsUpdate=normal.needsUpdate=true;
 };
 run(0);
 return run;
}

export function saddle(parent,mat){
 const b=new Shape();
 // The deck has its own sleepers. It doesn't move through the saddle
 // along with the rest of the interplanetary track.
 for(const side of [-1,1]){
   b.block(v(.985*side,-.077),.162,.164,96,0xe5dfc9,.818);
   b.block(v(.985*side,-.192),.259,.081,96,dark,.43);
   b.block(v(1.846*side,-.88),.391,.871,96,lacquer,.22);
   b.block(v(2.043*side,-.643),.07,.123,96,gold,.73);
   b.block(v(2.032*side,-1.289),.16,.128,96,gold,.64);
 }
 for(let i=0;i<96;i++){
   let z=i-47.5;
   b.block(v(0,-.343,z),3.627,.217,.513,i%2?0x955238:0x783a26,.14);
 }
 b.block(v(0,-.736),3.44,.57,95.95,umber,.17);
 for(let i=-46;i<=46;i+=4){
   const edge=smooth(32,43,abs(i));
   const h=section(i)[1]+mix(1.09,.45,edge);
   b.block(v(0,(h-1)*.5,i),3.38,-1-h,1.2,dark,.26);
   const bottom=z=>section(z)[1]+mix(1.09,.45,smooth(32,43,abs(z)));
   const a=bottom(i-2),c=bottom(i+2);
   b.bar(v(0,a-.24,i-2),v(0,c-.24,i+2),5.87,.91,umber,.27);
   b.bar(v(0,a+.19,i-2),v(0,c+.19,i+2),5.42,.26,copper,.416);
   b.bar(v(0,a+.31,i-2),v(0,c+.31,i+2),5.057,.139,0xf9b947,.58);
   for(let side of [-1,1]){
     b.bar(v(side*2,-1,i-2),v(side*2,c+.37,i+2),.274,.24,gold,.47);
     b.bar(v(side*2,-1,i+2),v(side*2,a+.37,i-2),.274,.247,lacquer,.42);
     b.orb(v(2.095*side,-.948,i-2),.162,.206,.206,gold,7,4,.612);
     b.block(v(1.849*side,-.081,i),.132,.72,.417,copper,.32);
     b.block(v(1.849*side,.332,i),.23,.136,.54,0xffbc47,-.48);
   }
 }
 for(const sign of [-1,1])shoes(b,sign);
 b.mesh(mat,parent);
 return streamers(parent,mat);
}
