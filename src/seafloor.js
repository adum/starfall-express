import {v,place,abs,min,mix,blend,tint,cos,sin,PI,TAU,noise,fbm,windowed,smooth,mod,hash,floor} from './math.js';
import {Shape} from './shape.js';
import {reefShift} from './reef-line.js';
import {gardens} from './reef-garden.js';
import {grove} from './reef-grove.js';
import {guardians} from './reef-guardians.js';
import {oona} from './oona.js';
import {shoals,rays,silverRun} from './reef-life.js';
import {whales} from './reef-whales.js';
import {city} from './pearl-city.js';
import {shrine} from './pearl-shrine.js';
import {wreck} from './reef-wreck.js';
import {jellyfish} from './nocturne.js';

// Height queries for the reef and its inhabitants use the same continuous
// sand bed. Sample along world Z so even the outside of a bend has no folds.
function bottom(land){
 const {route,seed}=land;
 return (x,z)=>{
   const a=route.atZ(z),w=abs(x-a.x);
   const shelf=smooth(9,43,w);
   const trench=windowed(227,272,354,407,a.s);
   const floor=-4.9-.89*sin(.04*z)+.79*cos(.069*x+.05*z)-2.47*trench;
   const roll=(fbm(x*.044,z*.051,seed)-.5)*(3.09+9*shelf);
   const ripple=.147*sin(.898*x+.65*z+.8*sin(.68*z));
   const ravine=windowed(137,185,327,375,a.s);
   const h=floor+roll+ripple+6*shelf-ravine*(2.54+8.7*shelf);
   return min(h,mix(a.y-2,11,smooth(3,12,w)));
 };
}
function* sand(land,height){
 const {route,view,seed}=land;
 const widths=[0,1.5,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,26,28,30,33,36,40,45,50,56,63,71,80,90,104,126,160];
 const xs=widths.slice(1).reverse().map(x=>-x).concat(widths);
 for(let start=-192;start<704;start+=32){
   const b=new Shape();
   let last;
   for(let i=0;i<=32;i++){
     const z=-start-i,center=route.atZ(z).x;
     const row=xs.map(w=>{
       const x=center+w,y=height(x,z),n=noise(x*.103,z*.127,seed+10);
       const color=blend(0xbba983,0xffe9b5,n);
       const shade=smooth(9,36,abs(w)+n*7)*.74+.16*smooth(-5,-8,y);
       return {p:v(x,y,z),c:blend(color,0x267784,shade)};
     });
     if(last)for(let j=1;j<row.length;j++){
       const a=last[j-1],e=last[j],c=row[j],d=row[j-1];
       b.tri(a.p,e.p,d.p,blend(a.c,e.c,.55));
       b.tri(d.p,e.p,c.p,blend(d.c,c.c,.55));
     }
     last=row;
   }
   b.mesh(view.terrain,land.ground);
   yield;
 }
}

function* nursery(land,bed,g){
 const {route,rand:r}=land;
 for(let z=135;z>=-604;z-=4){
   const {s}=route.atZ(z);
   const bay=windowed(-18,27,101,127,s);
   const city=windowed(131,163,341,363,s);
   const opening=windowed(336,369,479,514,s);
   const clear=1-.77*bay-.82*city-.62*opening;
   for(const k of [-1,1]){
     // Leave the swept volume of the camera and the wreck's deck clear.
     const wreck=k<0&&s>274&&s<349,den=k<0&&s>208&&s<254;
     const site=(lo,hi,spread=2)=>{
       const a=z+r(-spread,spread),b=route.atZ(a).x+k*r(lo,hi);
       return v(b,bed(b,a)-.12,a);
     };
     if(r()<.63){
       const p=site(40,92),h=r(12,32)*clear,w=r(6,22);
       if(wreck||den)p.x=Math.min(p.x,(wreck?-21:-27)-1.32*w);
       g.rock(p,w,h,w*r(.57,1.32));
       if(r()<.76)g.rock(place(p,-k*w*.7,0,4),w*.6,h*.63,w*.66);
     }
     if(r()<.67&&!wreck){
       const p=site(den?35:22,den?46:39),h=r(4,21)*clear,w=r(3,9);
       g.rock(p,w,h,r(4,9));
       for(let i=0;i<4;i++){
         const q=place(p,r(-.38,.38)*w,r(.81,.94)*h,r(-.36,.36)*w);
         if(i===0)g.kelp(q,r(4,10));
         else g.coral(q,r(1.8,4.4));
       }
     }
     if(!wreck&&!den&&r()<.77){
       const p=site(14.4,23.5),w=r(2.05,5.51),h=r(1.6,8.87)*(1-.46*bay-.22*city);
       g.rock(p,w,h,w*.87);
       for(let j=0;j<6;j++){
         const q=place(p,r(-.48,.48)*w,.82*h,r(-.43,.43)*w);
         if(j===1)g.kelp(q,r(3.1,8.3));
         else g.coral(q,r(1.42,3.8));
       }
       if(r()<.53)g.kelp(place(p,-k*w*.91,0,1),r(5,14));
     }
     if(!wreck||r()<.37){
       const p=site(6.5,13.1),w=r(1.11,3.02),h=r(1.07,3.44);
       g.rock(p,w,h,w*.88);
       const kind=r.int(0,9);
       for(let j=0;j<4;j++){
         const q=place(p,r(-.52,.52)*w,.84*h,r(-.53,.53)*w);
         g.coral(q,r(.78,2.29),j<2?kind:r.int(0,9));
       }
       if(k<0&&r()<.37&&!den)g.kelp(place(p,-1.07,0,0),r(3.1,6.8));
     }
     for(let j=0;j<5;j++){
       const p=site(3.14,14.5);
       g.weed(p,r(.45,1.91));
       const w=r(.12,.84);
       g.rock(place(p,.2,0,.3),w,w*r(.61,1.44),w*1.28);
     }
     if(r()<.6){
       const p=site(3.49,6.9);
       p.y+=.257;
       g.star(p,r(.48,1.17));
     }
   }
   if((135-z)%32===0)yield;
 }
 // Oversize oysters open towards the train.
 for(const [s,x,w] of [[-8,-9,1.62],[46,-12,2.26],[95,-8,1.59],[171,-11,2.36],[218,-9,1.55],[267,-9,2.21],[359,-10,1.73],[411,-11,2.24]]){
   const p=route.frame(s).xyz(x);
   p.y=bed(p.x,p.z);
   g.rock(p,2.2*w,.84*w,1.95*w);
   g.shell(place(p,0,w*.75,0),w,.67);
 }
}

function arch(land,g){
 const {route,rand:r}=land;
 const b=new Shape(),frame=route.frame(133);
 const at=frame.xyz;
 let last;
 for(let i=0;i<=24;i++){
   const a=i*PI/24,x=-cos(a),y=sin(a),w=r(4.2,6.6),d=r(5.6,8.1);
   const row=[];
   for(let j=0;j<12;j++){
     const t=j*TAU/12,k=cos(t)*r(.92,1.15);
     const p=at(x*(21.4+w*k),-4+y*(26.1+w*k)+r(-.74,.74),sin(t)*d+3*x);
     row.push(p);
     if(j<4&&i%2===0){
       g.rock(p,r(1.79,3.52),r(1.21,3.1),r(1.82,3.22));
       g.coral(place(p,0,1.02,0),r(2.87,6.74));
     }
   }
   if(last)for(let j=0;j<12;j++){
     const k=(j+1)%12;
     const c=tint(j<3||j>9?0x417988:0x2e4565,r(.78,1.14));
     b.tri(last[j],row[j],row[k],c);
     b.tri(last[j],row[k],last[k],tint(c,r(.82,1.12)));
   }
   last=row;
 }
 b.mesh(land.view.terrain,land.ground);
 for(let k of [-1,1]){
   const p=at(k*18,-9,k*3);
   g.rock(p,7,13,10);
   for(let j=0;j<14;j++)g.coral(place(p,r(-4,4),11,r(-4,6)),r(2,5));
   g.kelp(place(p,0,10,-2),10);
 }
}

// Each set of wheels strikes the same spot on the water. Project
// droplets away from the rail at that point, even after the train has
// cleared the surface. Use a short ballistic arc for the upward spray.
function spray(frame,t,eye,lights,steam){
 if(t<=0||t>1.22)return;
 for(let i=0;i<84;i++){
   const a=t-.54*hash(i,671);
   if(a<=0||a>.68)continue;
   const angle=i*2.4,h=hash(i,17),d=2.48+(7+12*hash(i,131))*a;
   const p=place(frame.p,d*cos(angle),2.43+a*(5.66+10.81*h-16.26*a),d*sin(angle));
   const wet=windowed(0,.08,.24,.68,a)*smooth(5,13,eye.distanceTo(p));
   const w=.119+.39*h;
   steam.add(p,w,w*(1.26+.42*h),0x92dfff,.87*wet,3+h);
   lights.add(p,2.9*w,3.6*w,0xcffffe,.36*wet,.09);
 }
}

function currents(land,bed,lamps,pearl,bubbles){
 const {route,view,rand:r}=land;
 // A small bloom in the shade of the arch, clear of the running line.
 const bloom=jellyfish(land,[
   [5,10,-109,1.1],[-1,14,-112,.73],[6,15,-116,.48],
   [2,10,-144,1.22],[.4,15,-150,.59],[6,12,-159,.77],
   [31,14,-146,.72],[33,9,-148,.92]
 ]);
 const vents=[];
 for(let s=-56;s<520;s+=19){
   const p=route.frame(s).xyz(r.sign()*r(5.4,13.6));
   p.y=bed(p.x,p.z);
   vents.push({p,s,seed:r(0,TAU)});
 }
 const plankton=Array.from({length:306},()=>[r(-29,29),r(-6,27),r(0,78),r(.061,.296)]);
 const dive=route.frame(-135),rise=route.frame(567);
 land.particles=(state,lights,steam)=>{
   const {s,age:t}=state,eye=view.camera.position;
   if(t<0)spray(dive,t+3.6,eye,lights,steam);
   else spray(rise,t-26.58,eye,lights,steam);
   const wet=windowed(-2.94,-2.09,26.45,27.09,t);
   if(!wet)return;
   land.reply(state,lights,steam);
   pearl(state,lights);
   bubbles(state,lights,steam);
   for(const {p,size,c} of lamps){
     const fade=wet*smooth(158,35,p.distanceTo(eye));
     if(fade>0)lights.add(p,size,size,c,fade*.72,.56);
   }
   for(const {mesh,scale} of bloom){
     const alpha=wet*smooth(65,19,eye.distanceTo(mesh.position));
     lights.add(mesh.position,10*scale,8*scale,0xce73ff,.61*alpha);
   }
   // Sample each pressure release at its original position on the track.
   // The little vortices rise in place as the train pulls away.
   const rate=18;
   for(let j=0;j<48;j++){
     const id=floor(t*rate)-j,a=t-id/rate,k=id%2?1:-1;
     const n=hash(id,57),m=hash(id,92),w=.104+n*.247+a*.084;
     const at=s-a*18+reefShift(t-a)-reefShift(t);
     const p=route.frame(at+(j%3?3.7:34.1)).xyz(k*(2.24+a*.75),1.86);
     p.y+=(3.1+m*1.78)*a;
     p.x+=.44*sin(a*4+n*6);
     steam.add(p,w,w*1.08,0x97faff,.79*wet*smooth(2.64,.77,a)*smooth(3,7,eye.distanceTo(p)),3+n);
   }
   for(const vent of vents){
     const {p,seed}=vent;
     if(vent.s<s-14||vent.s>s+67)continue;
     for(let j=0;j<17;j++){
       const a=mod(.151*t+seed+j*.059,1),w=.124+.48*hash(j,vent.s);
       const q=place(p,a*sin(6*a+seed)+.311*sin(3*j+t),21*a,a*cos(3*a+seed)+.33*cos(3*j+t));
       const fade=wet*smooth(1,.71,a)*windowed(4,9,28,60,eye.distanceTo(q));
       steam.add(q,w,w*1.06,0xb1f6ff,.82*fade,3+w);
     }
   }
   for(const [x,y,z,w] of plankton){
     const p=v(x+3*sin(t*.39+z)+11,y+sin(t*.86+x),eye.z-mod(eye.z-z,78));
     const fade=windowed(1,8,31,67,eye.z-p.z);
     lights.add(p,w,w,0xa2fff9,wet*fade*(.55+.29*sin(z+t*2.13)));
   }
 };
}

export function* pearlReef(land){
 const bed=bottom(land),g=gardens(land,bed);
 yield* sand(land,bed);
 yield* nursery(land,bed,g);
 arch(land,g);
 yield;
 oona(land);
 yield* whales(land);
 yield* shoals(land);
 rays(land);
 yield;
 const lamps=[];
 wreck(land,bed,g,lamps);
 silverRun(land);
 yield;
 yield* city(land,g,lamps);
 const pearl=yield* shrine(land,g);
 yield* grove(land,bed,g);
 const bubbles=yield* guardians(land,bed,g);
 currents(land,bed,lamps,pearl,bubbles);
}
