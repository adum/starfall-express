import {v,PI,cos,sin,TAU,clamp,mix,tint,blend} from '../math.js';
import {Shape} from '../shape.js';

export const lapis=0x17356c,ink=0x221639,teal=0x089598,mint=0x65f6d4,
 gold=0xffba43,honey=0xff9123,cream=0xffde9e,rose=0xc63c5b,bronze=0x854234,
 clay=0xc97b5b,pearl=0xffd2a1,wood=0x652b37,night=0x34244e;

// Reserve two of the low finish values for lime plaster and carved
// stone. The light shader works in wall coordinates to keep the stars
// the same size across large and small buildings.
export const plaster=-1/127,carved=-2/127;

// Two compass arcs meeting at the keystone. Used for full-depth doorways,
// light wells, and the small points in the tile borders.
function point(k){
 const t=Math.acos(1/3)*(1-Math.abs(k));
 return [Math.sign(k)*(1.5*cos(t)-.5),sin(t)*Math.SQRT2*.75];
}
export function opening(half,foot,shoulder,crown,n=7){
 const a=[[-half,foot]];
 for(let i=-n;i<=n;i++){
   const [x,y]=point(i/n);
   a.push([half*x,mix(shoulder,crown,y)]);
 }
 a.push([half,foot]);
 return a;
}

export function archBand(b,path,edge,color,finish=0,alternate=color){
 for(let i=1;i<path.length;i++){
   b.quad(path[i-1],path[i],edge[i],edge[i-1],i%2?color:alternate,finish);
 }
}

// A pierced lantern or a luminous window. The same local plane can
// lie on a flat facade or just above a facet of a polygonal drum.
export function windowLight(b,at,w,h,c,detail=0){
 const rows=opening(w*.5,0,h*.66,h,detail?4:1);
 b.cap(rows.map(([x,y])=>at(x,y,0)),c,c===ink?0:-.72,true);
 if(detail===0)return;
 const edge=rows.map(([x,y])=>at(x*1.21,y*1.1,.03));
 archBand(b,rows.map(([x,y])=>at(x,y,.028)),edge,detail===1?gold:pearl,.4);
 if(detail===1)return;
 const bar=(x,y,r,d,color)=>b.quad(at(x-r,y,.063),at(x+r,y,.063),at(x+r,d,.063),at(x-r,d,.063),color);
 bar(0,0,.033*w,h*.978,bronze);
 bar(0,h*.638,w*.53,h*.698,wood);
 for(const k of [-1,1])bar(k*w*.309,0,w*.025,h*.813,wood);
 bar(0,-h*.057,w*.708,h*.052,gold);
}
export function jewel(b,at,r,center,trim=gold,finish=.5,n=8){
 const ring=(i,k,z=0)=>at(sin(i*PI/n)*r*k,cos(i*PI/n)*r*k,z);
 const p=at(0,0,.057*r);
 for(let i=0;i<2*n;i++){
   const a=ring(i,i%2?.49:1),d=ring(i+1,i%2?1:.49);
   b.tri(a,p,d,trim,finish);
   b.tri(ring(i,i%2?.39:.69,.05*r),at(0,0,.112*r),ring(i+1,i%2?.69:.39,.05*r),center,-.47);
 }
}

export function lamp(hue=honey,detail=true){
 const b=new Shape();
 b.cyl(v(0,-.27),.19,.54,hue,6,-.85,.28,false);
 b.cyl(v(0,.21),.28,.42,blend(hue,0xffeba7,.45),6,-.89,.197,false);
 b.cyl(v(0,.52),.316,.21,bronze,6,.52,.085,false);
 b.cyl(v(0,.411),.308,.07,gold,6,.66,.316,false);
 b.cyl(v(0,-.63),.065,.212,bronze,6,.57,.259,false);
 b.cyl(v(0,-.51),.244,.058,gold,6,.47);
 if(detail){
   for(let j=0;j<6;j++){
     const a=j*PI/3,ring=(r,y)=>v(sin(a)*r,y,cos(a)*r);
     b.rod(ring(.204,-.496),ring(.286,0),.017,bronze,4,.39);
     b.rod(ring(.286,0),ring(.207,.415),.017,bronze,4,.39);
   }
   b.cyl(v(),.305,.054,gold,6,.43);
   b.orb(v(0,-.732),.068,.123,.068,gold,6,4,.69);
   b.hoop(v(0,.727),v(0,0,1),.126,.023,gold,9,4);
 }
 return b;
}

// Ring vertices are shared along the dome. A subtle change in radius
// gives each strip of glazed tile its own scalloped reflection.
const onion=[[.92,0],[1,.19],[1.023,.36],[.982,.53],[.871,.67],[.696,.79],[.454,.89],[.237,.971],[.108,1.04],[.02,1.163]];
const round=[[.973,0],[1,.173],[.968,.32],[.886,.476],[.76,.629],[.57,.772],[.352,.877],[.139,.939],[.018,1.037]];
export function dome(b,y,r,h,hue,quality=1,bulb=true){
 const style=bulb?onion:round;
 const rings=quality===0?style.filter((q,i)=>i%2===0||i===style.length-1):style;
 const n=quality===0?10:quality===1?32:64;
 const rim=(i,j,relief=0)=>{
   const t=TAU*i/n,[radius,z]=rings[j];
   const rr=r*radius*(1+(quality&&(i%2===0)?.018:0))+relief;
   return v(sin(t)*rr,y+z*h,cos(t)*rr);
 };
 let prev=0;
 for(let j=0;j<rings.length;j++){
   const [,z]=rings[j];
   const col=blend(tint(hue,.65),hue,clamp(z*2.6));
   const k=b.count;
   for(let i=0;i<n;i++){
     const a=TAU*i/n;
     const lo=rings[Math.max(0,j-1)],hi=rings[Math.min(rings.length-1,j+1)];
     const normal=v(sin(a),(lo[0]-hi[0])*r/(h*(hi[1]-lo[1])),cos(a)).normalize();
     b.vert(rim(i,j),normal,i%2||!quality?col:blend(col,cream,.13),quality?.61:.24);
     if(j){
       const l=k+i,m=k+(i+1)%n;
       b.idx.push(prev+i,prev+(i+1)%n,l,prev+(i+1)%n,m,l);
     }
   }
   prev=k;
   if(j&&quality){
     for(let i=0;i<n;i+=quality===2?4:8){
       const w=.032*r*(1-.7*z),a=TAU*i/n;
       const u=v(w*cos(a),0,-w*sin(a)),p=rim(i,j-1,.007*r),q=rim(i,j,.007*r);
       b.quad(p.clone().sub(u),p.add(u),q.clone().add(u),q.sub(u),gold,.74);
     }
   }
 }
 const top=y+h*style[style.length-1][1];
 b.cyl(v(0,top+r*.13),.062*r,.44*r,gold,7,.72,.008*r);
 if(!quality)return;
 b.orb(v(0,top+.047*r),r*.112,r*.116,r*.112,gold,9,5,.7);
 b.orb(v(0,top+.218*r),r*.062,r*.064,r*.062,cream,8,5,.61);
 b.cyl(v(0,y),r*1.034,r*.119,lapis,32,.27);
 b.cyl(v(0,y+.067*r),r*1.04,r*.034,gold,32,.58);
 if(quality===1)return;
 // Leaves of gold, each inset with a blue or green diamond.
 for(let i=0;i<n;i+=2){
   const lower=rim(i,1,.017*r),a=rim(i+1,2,.019*r),tip=rim(i,4,.02*r),d=rim(i-1,2,.019*r);
   b.quad(lower,a,tip,d,gold,.65);
   const vtx=rim(i,2,.029*r);
   b.quad(vtx.clone().lerp(lower,.52),vtx.clone().lerp(a,.78),vtx.clone().lerp(tip,.58),vtx.clone().lerp(d,.78),hue===gold?teal:lapis,.42);
 }
 crescent(b,top+.417*r,.14*r);
}

export function crescent(b,y,r){
 let a,c;
 for(let j=0;j<=18;j++){
   const u=j/18,angle=mix(.147*PI,1.624*PI,u);
   const p=v(-r*cos(angle),y-r*sin(angle),0);
   const inner=r*(1-.43*sin(PI*u));
   const q=v(-inner*cos(angle),y-inner*sin(angle),.037*r);
   if(j)b.quad(a,p,q,c,gold,-.68);
   a=p;c=q;
 }
}

export function diamondBelt(b,y,r,h,n=24,hue=teal){
 b.cyl(v(0,y),r,h,lapis,n,.19);
 for(let i=0;i<n;i++){
   const t=i*TAU/n;
   const pt=(k,u)=>v(sin(t+k*TAU/n)*r*1.011,y+u*h,cos(t+k*TAU/n)*r*1.011);
   b.quad(pt(0,-.468),pt(.479,0),pt(0,.468),pt(-.479,0),i%2?gold:hue,.38);
 }
 for(let k of [-1,1])b.cyl(v(0,y+k*h*.5),r*1.014,h*.126,gold,n,.62);
}

export function drum(b,y,r,h,count,detail,hue,lit=honey){
 // A flat front per window, tangent to the circular plan.
 const d=r*cos(PI/count)+.021;
 b.cyl(v(0,y+h*.5),r,h,hue,count,.1,r,false);
 for(let i=0;i<count;i++){
   const a=TAU*(i+.5)/count,x=sin(a),z=cos(a);
   const at=(u,v0,w)=>v((d+w)*x+u*z,y+h*.103+v0,(d+w)*z-u*x);
   windowLight(b,at,r*1.16*sin(PI/count),h*.73,(i+3)%7?lit:ink,detail);
 }
}
