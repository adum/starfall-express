import {v,PI,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,leaf} from '../form.js';
import {eye} from '../face.js';
import {claret,scarlet,tangerine,sunset,butter,sea,jewel,silk,foam} from './quill.js';
import {ice,lilac,lemon,gold,honey,rose,berry} from '../kit.js';

const families=[
 [sea,jewel,foam,honey,scarlet],
 [berry,rose,lilac,lemon,sea],
 [claret,tangerine,butter,ice,sea]
];

// A travelling choir of firecrests. Each throat has four little pipes
// in the collar, a family colour, and its own pair of conducting wings.
function singer(index){
 const b=new Shape();
 const [base,mid,bright,tip,dark]=families[index];
 b.orb(v(0,1.121,-.097),1.041,1.028,.961,base,13,8,.378);
 b.orb(v(0,1.09,.342),.824,.842,.637,mid,12,7,-.312);
 b.orb(v(0,1.513),1.066,.287,.966,honey,14,6,.711);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.279,h=.254+.071*i;
   const p=v(x,1.539,.913-.312*x*x);
   b.rod(p,place(p,0,-h,.161),.127,gold,6,.534,.104);
   b.orb(place(p,0,-h,.161),.157,.133,.158,tip,6,4,-.632);
 }
 b.orb(v(0,2.312),1.366,1.11,1.148,mid,17,10,-.298);
 b.orb(v(0,2.433,.415),1.175,.863,.881,bright,15,9,-.274);
 for(const j of both){
   const p=v(.524*j,2.336,.942);
   b.orb(p,.551,.596,.497,silk,12,8,-.264);
   eye(b,place(p,.027*j,-.059,.382),.401,.437,.354,dark,j*.327,j*.082,10);
   for(let k=0;k<2;k++){
     const start=v(.847*j,2.219-.217*k,.543);
     leaf(b,start,v(j*(1.73-.16*k),2.389-k*.496,.113),
       v(.212*j,.087,.271),v(.026,.251,.117),base,bright,-.336,6);
   }
   b.orb(v(.836*j,1.977,1.187),.186,.112,.121,rose,7,4,-.58);
   b.orb(v(.476*j,.137,.184),.385,.166,.523,sunset,9,5,.423);
 }
 // Two short halves of the bill point down towards the planet.
 b.rod(v(0,2.224,1.155),v(0,2.029,1.894),.303,gold,8,.548,.063);
 b.rod(v(0,1.963,1.074),v(0,1.803,1.723),.237,claret,8,.369,.053);
 for(let i=-1;i<=1;i++){
   const u=PI*i*.317;
   const tipHeight=4.317-.401*i*i-.13*index;
   const a=v(i*.267,3.079,.028);
   const z=v(.865*sin(u),tipHeight,-.458*cos(u));
   const arcTop=v(i*.133,.164,.391);
   const width=v(.298,-.038*i,0);
   leaf(b,a,z,arcTop,width,base,tip,-.297,6);
   b.orb(z,.161,.181,.18,tip,7,5,-.736);
 }
 return b;
}
function wing(index){
 const [base,mid,bright,tip]=families[index];
 const b=new Shape();
 b.orb(v(.246,-.129),.419,.461,.468,base,9,6,.458);
 for(let i=0;i<3;i++){
   const p=v(.126,-.062,.179-i*.157);
   const q=v(1.423-.166*i,.178-.421*i,.237-.231*i);
   leaf(b,p,q,v(.125,.161,.286),v(.16,.326,.114),mid,i?bright:tip,-.451,6);
 }
 return b;
}

export function firecrests(station,count,options){
 const singers=families.map((_,i)=>station.batch(singer(i),count,options));
 const feathers=families.map((_,i)=>station.batch(wing(i),count*2,options));
 return (m,index,t,hail)=>{
   const i=index%families.length;
   singers[i](m);
   for(const side of both){
     const beat=sin(t*9.172+index+.724*side);
     const lift=-.709+.123*beat+hail*(1.372+.572*beat);
     const p=v(side*.846,1.304,.107);
     feathers[i](m.clone().multiply(pose(p,-.103*side,.173,lift*side,v(side,1,1))));
   }
 };
}
