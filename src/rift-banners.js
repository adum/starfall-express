import {v,axisZ,TAU,cos,sin,rng,min,max} from './math.js';
import {Shape} from './shape.js';
import {floorAt} from './rift-terrain.js';

// The standards borrow the eye counts and colours of their own troops.
// Two shared sheets are flexed from their rest positions, so the trim,
// insignia and swallowtails all follow the same folds.
function pennant(team){
 const b=new Shape(),base=team?0x192796:0xbc2911;
 const cloth=team?0x118bca:0xff7610,edge=team?0x66ffdf:0xffdf46;
 const dark=0x250f3e;
 const pt=(x,y,z=0)=>v(x,y+8.3,z);
 const tip=x=>4.94+min(0,5.48-x)*1.354;
 for(let j=0;j<16;j++){
   const x=j*.48,w=x+.48;
   for(const k of [-1,1]){
     const path=(x,q)=>pt(x,2.47+.5*k*tip(x)*q);
     for(const [l,r,c] of [[0,.73,cloth],[.73,.84,edge],[.84,1,base]]){
       b.quad(path(x,l),path(w,l),path(w,r),path(x,r),c,c===edge?-.26:.12);
     }
   }
 }
 function circle(x,y,r,z,c){
   const p=[];
   for(let i=0;i<19;i++)p.push(pt(x+r*cos(i*TAU/19),y+r*sin(i*TAU/19),z));
   b.cap(p,c,c===dark?.07:-.28,false,axisZ);
 }
 if(team){
   for(let k of [-1,1]){
     b.bar(pt(3.34,1.9,.043),pt(3.34+k*1.31,3.16,.043),.34,.061,dark);
     circle(3.34+1.31*k,3.16,.763,.1,dark);
     circle(3.34+1.31*k,3.16,.56,.132,edge);
     circle(3.34+1.31*k,3.16,.331,.158,dark);
   }
 }else for(const k of [-1,1]){
   b.tri(pt(3.34+.51*k,2.69,.051),pt(3.34+2.11*k,3.98,.052),pt(3.34+1.61*k,2.3,.051),0xffedac);
 }
 const y=team?2.14:2.45;
 circle(3.34,y,1.467,.165,dark);
 circle(3.34,y,1.251,.194,edge);
 circle(3.34,y,1.041,.224,0xffffee);
 circle(3.34,y,.764,.25,dark);
 circle(3.095,y+.314,.234,.29,0xffffff);
 for(let k of [-1,1]){
   b.rod(pt(.079,k*2+2.47,-.18),pt(.079,k*2+2.47,.16),.208,edge,7,.56);
 }
 b.cyl(v(0,6.87),.131,14.91,dark,8,.42);
 b.cyl(v(0,13.65),.172,1.331,base,8,.46);
 b.orb(v(0,14.52),.356,.366,.356,edge,9,6,-.56);
 return b;
}

export function standards(land,cast){
 const r=rng(63717),{route}=land;
 const flags=[0,1].map(team=>{
   const mesh=cast.batch(pennant(team),48,true);
   const pos=mesh.geometry.attributes.position;
   return {mesh,pos,rest:pos.array.slice()};
 });
 const places=[];
 for(let k of [-1,1]){
   for(let j=0;j<16;j++){
     const z=17-j*37.93+r(-6,6),team=(j+(k>0?1:0))%2;
     const x=k*(j%3===1?r(45,73):r(26,42));
     const y=floorAt(x,z);
     places.push({x:route.atZ(z).x+x,y,z,team,scale:r(.852,1.26),angle:-k*r(.36,.92),phase:r(0,TAU)});
   }
 }
 return ({age:t})=>{
   for(const [team,{rest,pos}] of flags.entries()){
     const lift=.087*sin(t*4.33+team),yaw=.148*cos(4.73*t+2.3*team);
     for(let j=0;j<pos.count;j++){
       const x=rest[3*j],y=rest[3*j+1];
       if(x<=.21)continue;
       // The embroidered patch is stiff. Keep all its overlapping
       // colour layers coplanar, allowing the free end to curl.
       const fold=max(0,x-5.18),phase=x*1.3+team*2.38-.266*y-6.74*t;
       pos.setXYZ(j,x-.079*fold*sin(phase),y+x*lift+.154*fold*sin(phase+.25),
         rest[3*j+2]+x*yaw+.477*fold*cos(phase));
     }
     pos.needsUpdate=true;
   }
   const eye=land.view.camera.position;
   for(const {team,x,y,z,scale,angle,phase} of places){
     if(z>eye.z||z<eye.z-194||!cast.inFrame(x,y+8,z,14))continue;
     cast.stamp(flags[team].mesh,x,y-.461,z,angle+.14*sin(1.44*t+phase),.094*sin(t*2.78+phase),
       .084*sin(3.62*t+phase),scale);
   }
 };
}
