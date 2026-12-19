import {sin,abs,sqrt,smooth} from './math.js';

// The site plan uses eastings and distance north in metres. The access
// line curves between the two pads and bridges the west side of the pit.
export const apron=-5.8;
export const flyby=3.17;
export const bound={start:13.305,duration:2.67};
export const onApproach=age=>age>=-3.27&&age<=24.21;
export const pit={x:53,d:365,r:77};
export const pads=[
 {x:-44.5,d:119,r:23.5,land:3.84,size:1},
 {x:88,d:229,r:26,land:8.45,size:1.29},
 {x:-51,d:445,r:29,launch:21.19,size:1.23}
];
export const gardens=[
 {x:-27,d:246,r:25},
 {x:37,d:251,r:22.5},
 {x:-55,d:212,r:15.4},
 {x:-56,d:275,r:12.5}
];

export function rim(x,d){
 const dx=x-pit.x,dz=d-pit.d;
 const a=Math.atan2(dz,dx);
 return sqrt(dx*dx+dz*dz)+2.5*sin(3*a)+1.3*sin(6*a);
}
export function bench(r){
 let h=0;
 for(let k=0;k<5;k++){
   const edge=pit.r-12.4*k;
   h-=5.42*smooth(edge,edge-3.5,r);
 }
 return h;
}
export function yard(x,d){
 return apron+(abs(x-pit.x)<86&&abs(d-pit.d)<86?bench(rim(x,d)):0);
}
