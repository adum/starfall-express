import {v,sin,cos,TAU,mix,lerp,place,tint,hash} from './math.js';
import {boreAt} from './headlands.js';

const bed=0x444041,iron=0x393033,drift=0x725038,hemp=0xa88d65,cap=0xa59473;
// Splitting line, packed stone shoulders, driftwood posts and tarred rope.
export function saltSpan(b,route,s,strip,r){
 for(let i=0;i<24;i+=2){
   const d=s+i,a=route.frame(d),c=route.frame(d+2);
   strip(b,a,c,0,-1.073,6.992,1.066,0x473f39,.129);
   strip(b,a,c,0,-.674,4.636,.486,r.pick([0x424345,0x4a4644,0x434246]),.112);
   for(let k of [-1,1]){
     const rim=(f,t)=>f.xyz(k*(2.634+.362*t+.023*sin(.32*f.s)),t>1?-.636:-.422-.076*t);
     const stones=[0x433e40,0x655544,0x524e4e,0x58504a,0x61584c];
     b.quad(a.xyz(k*2.28,-.441),c.xyz(k*2.28,-.441),rim(c,2),rim(a,2),r.pick(stones),.176);
     for(let j=0;j<10;j++){
       const t=r(),p=lerp(a.xyz(k*2.423,-.462),c.xyz(k*2.423,-.462),t);
       const w=r(.091,.341),h=w*r(.421,.917),z=r(.104,.339);
       p.addScaledVector(a.r,k*r(-.524,.762));
       let n=p.clone().addScaledVector(a.u,h),g=r.pick(stones);
       let row=[place(p,w,0,0),place(p,0,0,z),place(p,-w,0,0),place(p,0,0,-z)];
       for(let j=0;j<4;j++)b.tri(row[j],row[(j+1)%4],n,tint(g,r(.62,1.46)),.174);
     }
   }
   for(let j=0;j<2;j++){
     let P=a.xyz(-3.37,-.699,j+.5);
     b.box(P,a.r.clone().multiplyScalar(r(.199,.344)),a.u.clone().multiplyScalar(r(.224,.413)),a.f.clone().multiplyScalar(-.491),r.pick([0x50413c,0x675644,0x625646,0x686462]),.168);
   }
   if(i%4||boreAt(d+1.41,3,1)>.491)continue;
   const post=(f,y)=>f.xyz(-3.186-.156*hash(f.s,2)*y,.878*y+.049*sin(f.s*2.017)-.229);
   const end=route.frame(d+4);
   b.rod(post(a,-.621),post(a,1.157),.142,r.pick([drift,0x574130,0x5d4027]),6,.177,.102,false);
   for(let h of [.61,.891,.994])b.rod(post(a,h),post(a,h+.067),.127,h>.7?hemp:iron,7,.287);
   if(boreAt(d+4,1.419,1.831)>.518)continue;
   for(let h of [.422,.941]){
     let start=post(a,h),stop=post(end,h);
     let p=place(lerp(start,stop,.5),0,-r(.092,.167),0);
     b.rod(start,p,.034,hemp,5,.224);
     b.rod(p,stop,.034,hemp,5,.224);
   }
   if(i%12===0)b.rod(post(a,1.127),post(a,1.176),.097,cap,6,.127);
 }
}

