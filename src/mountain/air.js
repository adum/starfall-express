import {TAU,cos,sin,rng} from '../math.js';
import {polar} from './line.js';

// Banks of cloud hang in the side valleys. Breaks in the lower layer
// keep the water and the first turn visible through the ascent.
export function alpineClouds(index){
 const rand=rng(index*813+4732);
 const list=[];
 function bank(a,r,y,size,count){
   for(let j=0;j<count;j++){
     const angle=a+rand(-.131,.131),u=r+rand(-.24,.16)*size;
     const p=polar(angle,u,y+rand(-.057,.048)*size);
     list.push([p,size*rand(.72,1.33),rand(.02,.261),8+rand.int(0,7)]);
   }
 }
 for(let i=0;i<22;i++){
   const a=TAU*i/22;
   bank(a,rand(154,256),rand(36,72)+13*sin(4*a),rand(83,173),3);
   if(i%6===1)bank(a,rand(207,249),rand(129,157),rand(77,121),3);
 }
 for(let i=0;i<15;i++){
   const a=TAU*i/15+.235;
   if(cos(4*a)<-.75)continue;
   bank(a,rand(98,148),32+17*sin(3*a),rand(46,84),3);
 }
 for(const [a,y] of [[3.2,58],[.23,28],[1.85,56],[5.246,78],[.93,7],[4.18,57]]){
   bank(a,53,y,28,2);
 }
 return list.sort((a,b)=>b[0].lengthSq()-a[0].lengthSq());
}
