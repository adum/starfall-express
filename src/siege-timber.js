import {v,place,PI,axisX,sin,cos} from './math.js';
import {Shape} from './shape.js';
import {iron,gold,blue,device} from './castle-fabric.js';
import {pivot,length} from './siege-plan.js';

export const endgrain=0xd0944d,beam=0x80401c,dark=0x4c261c,bronze=0xbb6d28,cable=0xc08a54;

export function wheel(b,p,r){
 const q=(x,y=0,z=0)=>place(p,x*r,y*r,z*r);
 b.rod(q(-.49),q(.49),r*.254,iron,8,.411);
 b.hoop(p,axisX,.862*r,.138*r,beam,16,5,.18);
 b.hoop(p,axisX,.975*r,.062*r,iron,16,4,.55);
 for(let i=0;i<4;i++){
   const a=i*PI/4,y=cos(a)*.83,z=sin(a)*.83;
   b.bar(q(0,y,z),q(0,-y,-z),r*.15,r*.172,endgrain);
 }
 for(let k of [-1,1]){
   b.rod(q(.246*k),q(.34*k),.281*r,bronze,9,.439);
   b.rod(q(.484*k),q(.526*k),.169*r,gold,8,.676);
 }
}
export function decking(b,w,d,zs,r){
 for(let k of [-1,1]){
   b.block(v(k*w,r+.234,0),r*.624,r*.711,d*2+.455,beam);
   b.block(v(k*w,r+.506,0),r*.674,r*.24,d*2+.497,endgrain);
   for(let z of zs)wheel(b,v(k*(w+.679*r),r,z),r);
 }
 for(let z of zs){
   b.rod(v(-w-.816*r,r,z),v(w+.816*r,r,z),.208*r,iron,8,.348);
   b.block(v(0,r+.417,z),w*2,.582*r,.481*r,dark);
 }
}
export function flank(b,x,y,z,w,h){
 const at=(u,v1,d=0)=>v(x+Math.sign(x)*d,y+h*v1,z+u*w);
 b.quad(at(-.5,.5),at(.5,.5),at(.5,-.351),at(-.5,-.351),blue,-.17);
 b.tri(at(-.5,-.35),at(.5,-.35),at(0,-.555),blue,-.17);
 for(let k of [-1,1])b.bar(at(k*.475,.496),at(k*.475,-.371),.075,.095,gold,.35);
 device(b,(a,c)=>at(a*.681,c*.64+.08,.051),false);
}

export function frame(heavy){
 const b=new Shape(),h=pivot(heavy),d=heavy?9.266:5.55,w=heavy?2.937:2.067;
 decking(b,w,d,[-d*.793,d*.793],heavy?1.441:1.057);
 b.rod(v(-w-1.182,h,0),v(w+1.182,h,0),.514,iron,9,.521);
 for(let k of [-1,1]){
   const q=(a,b,c=0)=>v(k*(w+c),a,b);
   for(let j of [-1,1]){
     const low=q(1.792,d*j*.85),tip=q(h,0);
     b.bar(low,tip,.819,.992,beam,.098);
     b.bar(place(low,.412*k,0,0),place(tip,.412*k,0,0),.145,.733,bronze,.135);
     b.block(q(1.884,j*d*.857),1.212,1.28,1.651,iron,.284);
     b.rod(q(2.019,d*j*.847,.542),q(2.019,d*j*.847,.716),.259,gold,7,.518);
     b.rod(q(2.246,d*j),q(h-.366,.118,.391),.083,cable,5);
     if(heavy)b.rod(q(3.11,0),q(h*.658,d*j*.33),.215,endgrain,6);
   }
   b.block(q(h*.51,0,.529),.465,.58,d*.972,dark);
   b.block(q(h,0),1.2,1.181,1.781,bronze,.346);
   b.rod(q(h,0,.517),q(h,0,.871),.787,iron,10,.462);
   b.rod(q(h,0,1.17),q(h,0,1.29),.354,gold,8,.528);
   if(heavy)flank(b,k*(w+.79),h*.622,0,3.23,3.3);
 }
 // A slotted bed and a rope windlass.
 for(let j=-3;j<=3;j++)b.block(v(j*.547,heavy?1.816:1.345,heavy?4:1.424),.511,.318,heavy?10:8,bronze,.073);
 b.rod(v(-w-.346,2.533,d*.773),v(w+.346,2.533,d*.773),.484,dark,9,.261);
 for(let i=-4;i<=4;i++)b.rod(v(.24*i-.1,2.533,d*.773),v(.24*i+.1,2.533,d*.773),.58,cable,8);
 if(!heavy){
   b.block(v(0,h+.121,-1.12),w*2+.489,.813,.851,beam);
   for(let i=-5;i<=5;i++)b.rod(v(.244*i-.109,h+.121,-1.12),v(.244*i+.109,h+.121,-1.12),.566,cable,7);
 }
 return b;
}
export function arm(heavy){
 const b=new Shape(),l=length(heavy),short=heavy?4.87:1.621;
 b.block(v(0,0,(l-short)*.5),.765,.801,l+short,bronze,.189);
 b.block(v(0,-.323,(l-short)*.5),.778,.367,l+short,beam);
 for(let z of [-short+.43,-.727,.706,l*.62,l-.271]){
   b.block(v(0,-.041,z),.902,1.076,.447,iron,.461);
   for(let k of [-1,1])b.rod(v(.44*k,0,z),v(.493*k,0,z),.133,gold,6,.587);
 }
 if(heavy)b.rod(v(-1,0,-short),v(1,0,-short),.256,iron,8,.421);
 else{
   b.cyl(v(0,.239,l),1.056,.603,beam,12,.19,1.654,false);
   b.hoop(v(0,.521,l),v(0,1,0),1.603,.145,iron,14,5,.262);
 }
 return b;
}
export function weight(){
 const b=new Shape();
 for(const k of [-1,1])b.block(v(.874*k,-1.277,0),.309,2.722,.478,dark);
 b.block(v(0,-3.628,0),3.69,3.56,3.614,dark);
 for(let j=-2;j<=2;j++)b.block(v(0,-3.681+.651*j,0),3.978,.616,3.794,j%2?beam:bronze);
 for(let k of [-1,1]){
   b.block(v(0,-3.617+1.622*k,0),4.181,.347,3.98,iron,.407);
   b.block(v(0,-3.617,1.507*k),4.08,3.56,.346,iron,.407);
   flank(b,k*2.089,-3.661,0,2.439,2.791);
 }
 return b;
}
export function pouch(){
 const b=new Shape();
 for(let k of [-1,1]){
   b.rod(v(0,0,0),v(k*.981,0,3.66),.089,cable,6);
   b.rod(v(.98*k,0,3.66),v(0,-.893,3.66),.116,cable,6);
 }
 b.orb(v(0,-.817,3.66),.916,.242,.793,dark,8,4);
 return b;
}
