import {v,sin,floor,sqrt,rng,tint,clamp,windowed,smooth} from '../math.js';
import {Pixels} from './pixels.js';
import {sun,cyan,white,cream,pink,violet} from './art.js';

function ringed(late){
 const p=new Pixels(158,92);
 const bands=late?[0x160f51,0x292384,0x1547ac,0x2062d3,0x1e98db,0x1db9e9,0x33edee,0x68ffff,0xbffff5]:
   [0x200a4a,0x4c175d,0x86206a,0xc6286d,0xf03973,0xff6848,0xff982b,0xffdb48,0xfffba3];
 const rings=late?[0x4940dd,0x75a4f9,0xc8fffd,0xffe7ff]:
   [0xac246a,0xff6667,0xffba65,0xfffe9c];
 const r=39.08;
 for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){
   const x=i-78.5,y=j-45.5;
   const u=x*.964-y*.266,v=x*.266+y*.964;
   const radius=Math.hypot(x,y);
   const cloud=sin(floor(v*.58)*1.619);
   const surface=sqrt(Math.max(0,1-(radius/r)**2));
   const dither=(i+j)%2;
   const distance=Math.hypot(u,v*4.73);
   if(radius<=r){
     const light=.526+.23*surface-.311*x/r-.508*y/r;
     let n=8.1*light+.729*cloud+.36*dither;
     // Thin horizontal bands drop out on the shadow side.
     if(y>-.4&&j%6<1+floor(y*.067))n-=2.514;
     if(radius>r-1.263)n=Math.max(4,n+2);
     if(v>0&&v<.6*surface*r+3.4&&v>.78*surface*r-5.2)n-=1.4;
     p.set(i,j,bands[clamp(floor(n),0,8)]);
   }else if(radius<r+1.391)p.set(i,j,bands[2]);
   if(radius>r||v>0){
     let c=-1;
     if(distance>46&&distance<49)c=1;
     if(distance>51&&distance<60)c=dither+1;
     if(distance>=60&&distance<62)c=2;
     if(distance>64&&distance<66)c=3;
     if(distance>72&&distance<78)c=1;
     if(distance>79&&distance<81)c=0;
     if(c>=0)p.set(i,j,rings[v<0?Math.max(c-1,0):c]);
   }
 }
 return p;
}

function crescent(){
 const p=new Pixels(37,37);
 for(let y=0;y<37;y++)for(let x=0;x<37;x++){
   const s=Math.hypot(x-18,y-18);
   if(s>18)continue;
   const shade=Math.hypot(x-11,y-18);
   const c=shade>=21||s>=17?0xaceaee:shade>=19?0x497cea:
     shade>=16?0x4245b7:y%5===0?0x391878:0x281768;
   p.set(x,y,c);
 }
 return p;
}

export function planetArt(add){
 add('giant',ringed(false));add('ocean',ringed(true));
 add('moonlet',crescent());
}

export function deepSky(land){
 const {sprites,late}=land;
 const points=[],rand=rng(land.seed+815);
 for(let i=0;i<106;i++){
   const p=v(rand(-342,324),rand(-59,211),rand(-734,-616));
   points.push({p,size:rand(.514,1.628),c:rand.pick([sun,cream,cyan,pink,white])});
 }
 const moon=v(-226,116,-672);
 const far=v(171,119,-661);
 const satellite=v(-151,153,-658);
 land.cast.callbacks.push(({age:t})=>{
   const show=windowed(13.512,15.532,24.915,26.664,t);
   if(!show)return;
   const paint=tint(white,.548+.452*show);
   const set=smooth(20.46,24.861,t);
   moon.y=116-33*set;
   satellite.y=153-33*set;
   sprites.put(late?'ocean':'giant',moon,1.085*show,0,1,paint);
   sprites.put('moonlet',far,1.25*show,.753,-1,paint);
   sprites.put('moonlet',satellite,.446*show,-.652,1,paint);
   for(let i=0;i<points.length;i++){
     const {p,size,c}=points[i];
     const f=sin(t*2.729+8.796*i);
     sprites.put('spark',p,(.593+.507*f)*size*show,0,1,c);
   }
   // Six little shooting stars shear across the far side of the sky.
   for(let j=0;j<6;j++){
     const direction=j%2?1:-1;
     const d=t-13.84-1.858*j;
     const e=windowed(0,.4,1.485,2.042,d)*show;
     if(!e)continue;
     for(let i=0;i<27;i++){
       const u=d-.0144*i;
       const x=direction*(81.3+u*79.1),y=137-67*u+j*2;
       sprites.put(i?'dot':'spark',v(x,y,-558),e*(i?1.736-.048*i:1.494),0,1,i>11?violet:i>2?cyan:white);
     }
   }
 });
}
