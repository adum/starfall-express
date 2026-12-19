import {sin,cos,rng} from '../math.js';

// A line sags under the load. Pins share the moving attachment point with
// the clothes, while the free ends swing further with the wind.
export const crossings=[
 [-13,17,1],[18,18,0],[96,19,1],[115,17,0],[188,20,1],[211,18.6,0],
 [255,20.5,2],[285,20,2],[310,19,2],[367,20,2],[390,21,1]
];
export function lineHeight(t,d,h,x){
 return h+.0091*x*x+.357*sin(t*1.77+x*.162+d);
}
export function washing(stage){
 const {s,t}=stage;
 for(const [d,h,kind] of crossings){
   if(d<s-28||d>s+174)continue;
   const k=d===255;
   const r=rng(d+stage.land.seed);
   const y=x=>lineHeight(t,d,h,x);
   const n=kind===2?9:8;
   for(const x of [-23,23]){
     stage.link('pole',x,y(x)+1.442,x*.968,-12,d+.21,.932,1);
     stage.card('glint',x,y(x)+1.735,d+.14,1.74,1.74,0);
   }
   for(let i=0;i<20;i++){
     const x=i*2.3-23;
     stage.link('cord',x,y(x),x+2.3,y(x+2.3),d,.262,.943,.127);
   }
   for(let j=0;j<n;j++){
     const x=(j+.541)*46/n-23;
     if(k&&x< -3)continue;
     const z=y(x)+.141;
     const a=r(-.146,.067)+.135*sin(t*2.373+d-j*1.21);
     const star=kind===2||r()<(kind===1?.317:.154);
     const size=r(3.72,5.973);
     if(star){
       const w=size*.896;
       stage.star(x+.442*w*sin(a),z-.434*w*cos(a),d-.11,w,a,1);
     }else{
       const id=r.pick(['sock','pants','gown','gingham','sock']);
       const w=size*(id==='sock'?.592:.772);
       stage.card(id,x,z,d-.13,w,size,a,.944,.5,.046,j%2);
     }
     stage.card('peg',x,z+.242,d-.274,.744,1.629,a-.124,1);
   }
 }
}
