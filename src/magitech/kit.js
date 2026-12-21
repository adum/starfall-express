import {v,axisZ,TAU,PI,sin,cos,place,lerp} from '../math.js';
import {Shape} from '../shape.js';

export const coal=0x100d25,night=0x151434,iron=0x222748,slate=0x354c70,
 teal=0x096578,jade=0x08b8ad,mint=0x80ffdc,ice=0x3aeeff,cyan=0x0caccb,
 plum=0x562367,indigo=0x3c2d92,pink=0xff6897,coral=0xf83553,
 ivory=0xffefd0,cream=0xffd785,gold=0xffba46,brass=0xc76c2b,copper=0x903e24,
 chestnut=0x5c2b33,sun=0xffec88;
export const floorY=-1.153,spacing=64,firstPlate=25,incline=.297,width=19.517,height=7.662;
export const tunnelWidth=18.801;
export const placement=(s,side)=>{
 const c=cos(incline),t=sin(incline);
 const x=v(-side*t,0,-c),y=v(0,1,0),z=v(-side*c,0,t);
 const center=v(side*width,height,-s);
 return {center,x,y,z,s,side,at:(u=0,h=0,d=0)=>center.clone().addScaledVector(x,u).addScaledVector(y,h).addScaledVector(z,d)};
};
export function star(b,p,r,color=cream,points=4,glow=-.636,angle=0,stretch=1){
 const at=i=>{
   const t=angle+PI*i/points,d=i%2?.318*r:r;
   return place(p,d*sin(t),stretch*d*cos(t),0);
 };
 for(let j=0;j<points*2;j++)b.tri(p,at(j+1),at(j),color,glow,axisZ);
}
export function diamond(b,p,w,h,color=ice,f=-.822){
 b.quad(place(p,-w,0,0),place(p,0,-h,0),place(p,w,0,0),place(p,0,h,0),color,f,axisZ);
}
export function arc(b,p,r,w,c,a=0,d=TAU,n=48,f=.374){
 const pt=(i,r)=>place(p,r*cos(a+(d-a)*i/n),r*sin(a+(d-a)*i/n),0);
 for(let i=0;i<n;i++)b.quad(pt(i,r-w),pt(i,r+w),pt(i+1,r+w),pt(i+1,r-w),c,f,axisZ);
}
export function disk(b,p,r,c,n=36,f=.231){
 const pt=i=>place(p,r*cos(i*TAU/n),r*sin(i*TAU/n),0);
 for(let i=0;i<n;i++)b.tri(p,pt(i),pt(i+1),c,f,axisZ);
}
export function cable(b,pts,r,c=gold,finish=.47,n=6){
 for(let i=1;i<pts.length;i++)b.rod(pts[i-1],pts[i],r,c,n,finish,r,true,false);
}
export function bezier(points,t){
 const row=points.slice();
 for(let i=row.length-1;i>0;i--)
   for(let j=0;j<i;j++)row[j]=lerp(row[j],row[j+1],t);
 return row[0];
}
export function crystal(b,p,r,h,c,shine=ivory){
 const pt=(i,y)=>place(p,r*cos(i*PI/3),y*h,r*sin(i*PI/3));
 for(let i=0;i<6;i++){
   const a=pt(i,-.192),d=pt(i+1,-.192),u=pt(i,.113),q=pt(i+1,.113);
   b.tri(a,d,place(p,0,-h,0),c,-.441);
   b.quad(a,d,q,u,c,-.652,null,shine);
   b.tri(q,u,place(p,0,h,0),i%2?c:shine,-.611);
 }
}
// Wall fittings have painted shadows. Only smaller objects in the aisle
// should take part in the moving light pass.
export function fixed(g,far=167){
 g.userData.ranges={bake:[1,0],shadow:[0,0],eye:[0,far]};
 return g;
}
export function luminous(land,s,p,r,c=ice,alpha=.488,stretch=1){
 land.bulbs.push({s,p,r,c,alpha,stretch});
}
export function cog(n=20,c=brass){
 const b=new Shape();
 b.hoop(v(),axisZ,.812,.092,c,n*2,6,.638);
 b.hoop(v(0,0,.091),axisZ,.732,.023,gold,n*2,4,.615);
 for(let j=0;j<n;j++){
   const t=j*TAU/n,x=cos(t),y=sin(t);
   b.bar(v(.837*x,.837*y),v(1.008*x,1.008*y),.183,2.8/n,c,.486,axisZ);
   if(j%2===0)b.orb(v(x*.823,y*.823,.09),.024,.024,.019,cream,5,4,.43);
 }
 for(let j=0;j<6;j++){
   const a=TAU*j/6;
   b.bar(v(),v(.761*cos(a),.761*sin(a)),.157,.09,c,.38,axisZ);
 }
 b.rod(v(0,0,-.121),v(0,0,.14),.246,brass,12,.495);
 b.rod(v(0,0,.151),v(0,0,.184),.175,night,12,.36);
 star(b,v(0,0,.187),.142,mint,4,-.614);
 return b;
}
