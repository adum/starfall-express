import {v,min,max,abs,cos,sin,smooth,windowed,noise,fbm,blend,tint,rng,floor} from './math.js';
import {Shape} from './shape.js';
import {meadow} from './castle-line.js';
import {stone,cream,shade} from './castle-stone.js';
import {masonry} from './castle-light.js';

// The outer banks of the mere turn into a narrow moat at the curtain.
export function ground(x,z){
 const distance=max(0,abs(x)-100,z-100,-z-152);
 const rolling=smooth(3,94,distance);
 const rises=max(0,Math.hypot(x+34,z-56)-236);
 const green=(fbm(x*.0118,z*.0118,269)-.37)*19.16+2.3*cos(z*.057+x*.039);
 const hills=smooth(0,275,rises)*(77+114*(fbm(x*.006,z*.006,383)-.41));
 const moor=max(abs(x)-100,z,-z-138);
 const moat=windowed(3,9,17,23,moor);
 const brook=windowed(197,208,233,246,z+19*sin(.026*x));
 const pasture=meadow+rolling*green+hills;
 const valley=windowed(-342,-275,-185,-139,x)*smooth(169,228,z);
 const verge=max(valley,smooth(268,187,Math.hypot(x+34,z-49)));
 const road=windowed(-183,-163,-81,-55,x)*windowed(119,142,174,185,z);
 return max(min(pasture,-1.3+96*(1-verge))-7.91*moat-11.27*brook,meadow-12*(1-road));
}
function lawn(b,x0,x1,z0,z1,dx){
 const r=rng(91583),palette=[0x245936,0x498136,0x78a143,0x8ba636,0xc3af4d];
 let prev;
 for(let z=z0;z<=z1;z+=dx){
   const row=[];
   for(let x=x0;x<=x1;x+=dx){
     const a=x+(x===x0||x===x1||z===z0||z===z1?0:r(-.26,.26)*dx),d=z+(z===z0||z===z1||x===x0||x===x1?0:r(-.26,.26)*dx);
     let h=ground(a,d);
     // Collapse the extra edge samples onto the line of the coarser
     // neighbouring hillside, leaving no cracks along the field boundaries.
     if(dx===3){
       if(x===-384||x===192){
         const u=12*floor(z/12);h=ground(x,u)+(ground(x,u+12)-ground(x,u))*(z-u)/12;
       }else if(z===-192||z===384){
         const u=12*floor(x/12);h=ground(u,z)+(ground(u+12,z)-ground(u,z))*(x-u)/12;
       }
     }
     const k=fbm(a*.024,d*.024,54);
     const hedge=noise(a*.046,d*.046,13);
     const m=min(3.97,max(.06,5*(k-.161)+hedge*.42));
     const c=blend(palette[floor(m)],palette[floor(m)+1],m%1);
     const field=noise(.042*floor((a+d*.291)/36)*36,1.56*floor((d-a*.239)/42),313);
     const crop=blend(0x386c36,field>.623?0xcfaa44:0x99ad3d,.23+.7*field);
     const band=smooth(102,182,max(abs(a),abs(d)));
     const hue=blend(blend(c,crop,band*.813),0x2b684e,smooth(16,117,h));
     row.push([v(a,h,d),blend(hue,0x927238,smooth(-9.14,-12,h))]);
   }
   if(prev)for(let i=0;i<row.length-1;i++){
     const [[p,a],[q,c],[u,f],[w,g]]=[row[i],row[i+1],prev[i],prev[i+1]];
     b.tri(p,q,w,tint(blend(a,c,.45),r(.963,1.029)));
     b.tri(p,w,u,tint(blend(a,f,.48),r(.972,1.033)));
   }
   prev=row;
 }
}

export function* country({land,town,build}){
 for(let i=-4;i<=4;i++)for(let j=-3;j<=4;j++){
   const b=new Shape(),w=192;
   lawn(b,w*i,w*(i+1),w*j,w*(j+1),i>=-2&&i<=0&&j>=-1&&j<=1?3:12);
   b.mesh(land.view.terrain,town);yield;
 }
 const b=new Shape();
 for(const x of [0,-33,36,78,-80]){
   const width=x===0?14.7:6.46;
   b.block(v(x,meadow-.417,14),width,1.121,24,stone,masonry);
   for(let k of [-1,1]){
     const side=x+width*k*.49;
     b.block(v(side,meadow+.069,14),.468,.626,24,cream);
     for(let z=6;z<25;z+=8)b.block(v(side,-12.4,z),1.98,7.91,2.174,shade,masonry);
   }
 }
 build(b);
}
