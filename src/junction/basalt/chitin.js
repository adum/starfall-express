import {v,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join} from '../form.js';
import {opal,coal,onyx,damson,indigo,iris,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {letters} from '../type.js';
import {honey,lemon,ice,ink} from '../kit.js';

// Cross-sections from the keel upwards. Bevels and bands share the cut
// of the eight-sided frame so the narrow enamel lines keep their bevel.
export function shield(b,p,profile){
 let last;
 for(const [h,x,z,k,c,f=.43] of profile){
   const at=(i,j)=>place(p,i,h,j);
   const row=[at(x,z-k),at(x,-z+k),at(x-k,-z),at(k-x,-z),
     at(-x,-z+k),at(-x,z-k),at(k-x,z),at(x-k,z)];
   if(last)b.band(last,row,c,f);
   else b.cap(row,coal,.463,true);
   last=row;
 }
 const [,,,,c,f]=profile[profile.length-1];
 b.cap(last,c,f);
}

export function chassis(){
 const b=new Shape();
 shield(b,v(),[
   [1.777,1.662,5.619,.769],[2.281,2.552,6.211,1.117,coal],
   [2.531,2.669,6.327,1.117,brass,.623],[2.677,2.632,6.284,1.117,amber,.52],
   [3.496,2.749,6.417,1.267,onyx],[3.887,2.91,6.57,1.382,damson],
   [4.021,2.986,6.662,1.428,orchid,-.664],[4.87,3.067,6.843,1.561,indigo],
   [5.093,3.332,6.721,1.677,onyx],[5.321,3.529,6.679,1.568,brass,.618]
 ]);
 // Repeated sockets for the legs on the two sides of a truck.
 for(const j of both){
   const at=(x,y,z)=>v(x*j,y,z);
   for(let i=0;i<4;i++){
     const z=3.576*(i-1.5);
     b.rod(at(2.173,2.86,z),at(2.873,2.86,z),.717,onyx,10,.427,.639,false);
     b.rod(at(2.728,2.86,z),at(2.928,2.86,z),.625,teal,10,-.489,.521,false);
     b.rod(at(2.861,2.86,z),at(2.972,2.86,z),.466,coal,9,.645);
   }
   b.block(at(2.914,4.589,0),.437,.591,9.838,coal,.621);
   for(let k=-4;k<=4;k++)b.block(at(3.13,4.559,k*1.084),.071,.268,.855,k%2?teal:prism,-.647);
 }
 return b;
}

function badge(){
 const b=new Shape();
 const p=z=>v(0,0,z);
 b.rod(p(-.466),p(.017),1.273,onyx,8,.671,1.351,false);
 b.rod(p(.017),p(.138),1.331,amber,8,.77,1.223,false);
 b.rod(p(.137),p(.163),1.061,coal,8,.421,1.123,false);
 b.rod(p(.165),p(.219),1.051,ink,8,.479,.99,false);
 letters(b,(x,y)=>v(x,y,.266),'04',.853,ice);
 return b;
}

// An emerald visor runs under the heavy brow. The same cut appears on
// the rim of the station's portal and on every floating cargo capsule.
export function carapace(){
 const b=new Shape();
 const p=v(0,0,2.316);
 shield(b,p,[
   [3.912,2.13,4.589,1.516],[4.339,2.922,4.713,1.667,coal],
   [4.593,3.119,4.881,1.914,grape,.578],[4.931,3.269,4.827,1.873,onyx,.649],
   [5.414,3.863,4.946,2.214,brass,.71],[5.692,4.687,4.887,2.537,amber,.729],
   [5.781,4.784,4.876,2.573,lemon,-.518],[6.233,5.131,4.711,2.676,verdigris,.607],
   [7.916,5.192,4.499,2.773,coal,.629],[8.195,5.14,4.471,2.693,teal,-.649],
   [8.369,5.289,4.533,2.691,amber,.73],[8.713,5.396,4.37,2.717,iris,.648],
   [9.617,4.824,3.826,2.496,indigo,.661],[10.38,3.371,2.763,1.57,grape,.682],
   [10.581,2.929,2.407,1.439,damson,.549],[10.814,1.913,1.963,1.192,onyx,.538]
 ]);
 join(b,badge(),pose(v(0,5.194,7.368)));
 // Gold chevron at the top, supporting an array of charged crystals.
 for(const j of both){
   const a=v(.093*j,8.339,6.924),tip=v(2.413*j,10.335,5.178);
   b.bar(a,tip,.398,.288,amber,.691);
   b.bar(place(a,.213*j,.084,0),place(tip,.213*j,.04,0),.147,.191,honey,-.644);
   for(let k=0;k<4;k++){
     const x=j*(1.374+.378*k);
     b.block(v(x,4.961+.115*k,7.23-.123*k),.211,.49,.369,teal,-.823);
   }
   // Side eyes beneath a prismatic hinge.
   const x=j*4.981,y=7.097,z=2.516;
   b.rod(v(x,y,z),v(j*5.387,y,z),1.424,brass,10,.641,1.197,false);
   b.rod(v(j*5.337,y,z),v(j*5.504,y,z),1.086,onyx,10,.612,.986,false);
   opal(b,v(j*5.227,y,z),v(j*6.035,y,z),.908,verdigris,prism,8);
   b.bar(v(j*5.36,8.543,1.318),v(j*5.36,8.543,3.625),.278,.251,amber,.69);
   b.rod(v(j*4.837,8.106,.252),v(j*5.446,8.106,.252),.719,iris,9,.577,.627,false);
   b.orb(v(j*5.448,8.106,.252),.238,.451,.453,honey,8,6,-.811);
   for(let k=0;k<3;k++){
     const x=j*(1.841+.557*k);
     opal(b,v(x,9.582,3.762-k),v(x+.876*j,11.727-.394*k,3.897-1.669*k),.691-.063*k,
       k===1?verdigris:iris,k===1?prism:orchid,6,.723);
   }
 }
 opal(b,v(0,8.621,6.477),v(0,10.473,6.734),.861,teal,prism,6);
 for(let i=-2;i<=2;i++){
   const p=v(i*.49,4.378,7.079-.26*Math.abs(i));
   b.rod(p,place(p,0,-.693,.31),.192,amber,6,.513,.171,false);
 }
 return b;
}
