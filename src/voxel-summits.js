import {v,rng,sin,cos,abs,floor,round,PI,TAU,tint,max,min,blend,place} from './math.js';
import {Shape} from './shape.js';
import {plant} from './voxel-grove.js';

// The peaks in the distance continue beyond the finely sampled valley.
// Broad strata give way to thin ledges and luminous snow at the crest.
function peak(b,x,d,h,r,rand){
 const levels=round(h/4.5);
 let dx=0,dz=0;
 for(let j=0;j<levels;j++){
   const t=j/(levels-1),y=-12+j*4.5;
   dx+=rand(-2.4,1.4);dz+=rand(-1.72,1.72);
   const w=r*(1.924-1.787*t)*(.918+rand(-.1,.13));
   const depth=w*rand(.665,.984);
   const icy=h>79&&t>.718+rand(-.05,.06);
   const col=icy?rand.pick([0xc2f2ff,0xfff8e4,0x8ac3e5]):t<.41?rand.pick([0x20796f,0x18596c,0x236b82]):rand.pick([0x3b537f,0x427a99,0x577992,0x445282]);
   b.block(v(x+dx,y,-d+dz),w,4.61,depth,col);
   b.block(v(x+dx,y-.235,-d+dz),w*.667,4.739,depth*1.324,tint(col,.948));
   for(let k of [-1,1]){
     const px=x+dx+k*w*.416;
     b.block(v(px,y,-d+dz+depth*.371),w*.366,4.516,depth*.382,rand()<.42&&icy?0xdaf6ff:tint(col,.901));
   }
 }
}
function island(land,b,x,d,y,w,r){
 const cap=r.pick([0x8cbe28,0x2ebe53,0x98c43a]);
 const bands=r.int(5,8);
 for(let i=0;i<bands;i++){
   const t=1-i/bands;
   const col=i===0?cap:i<3?0x954a43:i<6?0x5e3b53:0x364162;
   const h=w*.14,m=y-i*h-h*.5;
   b.block(v(x,m,-d),w*t,h+.017,w*t*.811,tint(col,r(.883,1.156)));
   b.block(v(x,m+.11,-d),w*.618*t,h,w*t,tint(col,r(.898,1.142)));
 }
 for(let j=0;j<13;j++){
   const h=r(1.61,7.619),w2=r(.527,1.146);
   const p=v(x+r(-.421,.421)*w,y-h*.5,-d+w*.431);
   b.block(p,w2,h,w2,r.pick([0x158452,0x41733e,0x76ad39]));
   if(r()<.45)b.block(place(p,0,-h*.5,0),.781,.913,.788,0xffbe24,-.831);
 }
 for(let i=0;i<4;i++)plant(land,v(x+r(-.26,.26)*w,y,-d+r(-.24,.24)*w),r.pick([0,0,1,3,4]),w*r(.039,.098),r.int(0,11));
 for(let j=0;j<7;j++){
   const p=v(x+r(-.68,.68)*w,y-r(.53,1.412)*w,-d+r(-.546,.514)*w),size=r(.677,2.197);
   b.block(p,size,size,size,r.pick([0x2b577d,0x966165,0x5e4962]));
 }
}

export function* skyline(land){
 const {view}=land,r=rng(land.seed+125);
 for(let side of [-1,1]){
   for(let j=-1;j<6;j++){
     const b=new Shape();
     for(let k=0;k<4;k++){
       const x=side*r(113,181),d=j*97+k*32;
       peak(b,x,d,r(64,157),r(30,66),r);
     }
     b.mesh(view.surface,land.atmos);
     yield;
   }
 }
 const last=new Shape();
 for(const [x,d,h,w] of [[-67,554,92,54],[-128,570,148,83],[-41,615,132,59],[42,597,84,43],[123,589,125,81],[66,557,53,43],[-97,534,93,43],[119,499,114,67]]){
   peak(last,x,d,h,w,r);
 }
 last.mesh(view.surface,land.atmos);
 yield;
 const up=new Shape();
 for(const p of [[-55,-6,39,19],[-35,88,47,23],[-5,278,32,11],[-49,335,56,22],[69,406,45,23],
    [-22,449,24,15],[-46,476,49,29],[36,495,29,17],[53,531,62,29],[-120,492,48,21]]){
   island(land,up,...p,r);
 }
 up.mesh(view.surface,land.ground);
 yield;
 // Slabs of cumulus with shallow undersides. Higher clouds cast no
 // shadow across the railway and drift independently of the mountains.
 for(let i=0;i<3;i++){
   const mist=new Shape();
   for(let j=0;j<14;j++){
     let x=r(-235,223),d=r(-50,622);
     if(d>402&&abs(x)<68)x+=(x>=0?1:-1)*106;
     const y=r(48,106)+i*17,h=r(2.821,7.913),w=r(28,89),z=r(13,51);
     mist.block(v(x,y,-d),w,h,z,0xaca9f3,-.552);
     mist.block(v(x+2,y+.6*h,-d+2),w*.86,h*.79,z*.82,0xfff7d7,-.625);
     for(let n=0;n<4;n++){
       const p=v(x+r(-.5,.5)*w,y+h*r(.29,2.514),-d+r(-.5,.5)*z);
       mist.block(p,w*r(.143,.479),h*1.891,z*.766,0xfbfaff,-.433);
     }
   }
   const m=mist.mesh(view.surface,land.atmos);
   land.updaters.push(({age})=>{m.position.x=(age-10)*(.573+.312*i)});
   yield;
 }
}