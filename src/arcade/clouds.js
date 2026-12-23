import {v,PI,sin,cos,sqrt,floor,rng,tint,windowed} from '../math.js';
import {Pixels,icon} from './pixels.js';
import {palette} from './art.js';

function cumulus(id,friend=false){
 const w=friend?37:78,h=friend?21:29;
 const p=new Pixels(w,h);
 const masses=friend?[[9,12,8],[18,9,9],[28,13,7]]:
   id?[[8,19,6],[18,15,10],[32,18,8],[50,14,13],[39,20,6],[60,16,8],[67,20,6]]:
   [[12,19,6],[21,16,7],[28,10,10],[38,13,9],[41,15,10],[54,17,8],[62,19,6]];
 const colors=friend?[0x543288,0x4c91de,0x80dfef,0xbdffff,0xffffee]:
   [0x92b6f5,0xadceff,0xd5f4ff,0xfffee9,0xfffee9];
 // Nested offset silhouettes form a hard-edged highlight on each puff.
 for(let layer=0;layer<5;layer++){
   for(let [x,y,r] of masses){
     const spread=layer===3?1:2;
     const r1=r+1-.82*layer;
     for(let j=0;j<=h-spread;j++){
       const n=j-y+.64*layer;
       const dx=floor(sqrt(Math.max(0,r1*r1-n*n))*1.17);
       if(dx>0)p.fill(x-dx-layer%2,j,dx*2,1,colors[layer]);
     }
   }
 }
 if(friend){
   const face=icon(`
 ..b.......b..
 .bb.......bb.
 .bb.......bb.
 .bb.......bb.
 ...b.....b...
 ppp.bbbbb.ppp
`,palette);
   p.add(face,12,9);
   return p;
 }
 p.fill(4,22,w-8,2,colors[1]).fill(3,24,w-6,1,colors[0]);
 p.fill(0,25,w,4,-1).fill(id?7:45,26,19,1,colors[1]);
 p.fill(id?25:18,27,9,1,colors[1]);
 return p;
}

export function weatherArt(add){
 add('puff0',cumulus(0));add('puff1',cumulus(1));
 add('pals',cumulus(0,true));
}

export function cloudSea(land){
 const rand=rng(land.seed+7),clouds=[];
 for(let j=0;j<28;j++){
   const low=j<14;
   if(!low&&j%3===1)continue;
   clouds.push({
     p:v(rand(-202,-87),low?rand(-68,-41):rand(34,81),19-33*(j%14)+rand(-6,6)),
     size:rand(.5,1.21),key:'puff'+rand.int(0,1)
   });
 }
 for(let j=0;j<10;j++){
   const theta=j*PI/9-.5*PI;
   clouds.push({p:v(-132*sin(theta),rand(1,76),-348-54*cos(theta)),size:rand(.559,.964),key:'puff'+(j%2)});
 }
 // Close weather moves faster against the skyline.
 for(let j=0;j<7;j++){
   clouds.push({p:v(rand(-84,-42),rand(-35,-17),-133-26*j),size:rand(.489,.736),key:'puff'+(j%2)});
 }
 // A handful of low clouds between the dropped blocks and the
 // ocean give a sense of height, particularly on tall viewports.
 for(let j=0;j<13;j++){
   clouds.push({p:v(rand(-49,13),rand(-55,-37),-113-19*j),
     size:rand(.245,.49),key:'puff'+(j%2),low:true});
 }
 land.cast.callbacks.push(({age:t})=>{
   const lights=windowed(6.3,7.824,13.091,14.944,t);
   if(!lights)return;
   const sky=land.late?0xffc9be:0xffffff;
   const hue=tint(sky,.16+.8*lights,.151+.836*lights,.457+.543*lights);
   for(let j=0;j<clouds.length;j++){
     const {p,size,key,low}=clouds[j];
     const drift=sin(j+.82*t)*3.7+(t-10)*1.84;
     const at=v(p.x,p.y+Math.sign(p.y)*61*(1-lights),p.z+drift);
     land.sprites.put(key,at,size*lights,0,j%2?1:-1,hue,undefined,undefined,low?.742:1);
   }
   for(let j=0;j<2;j++){
     const x=-48-9*j,z=-168-99*j;
     const y=13.14+4.321*sin(1.511*t+3.17*j);
     land.sprites.put('pals',v(x,y,z),.392*lights,.071*sin(t+2*j));
   }
 });
}
