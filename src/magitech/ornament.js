import {v,axisZ,place,cross,dir,mix,sin,cos,PI,TAU,mod,smooth,tint} from '../math.js';
import {Shape} from '../shape.js';
import {coal,ivory,gold,night,sun,brass,star,bezier,cable} from './kit.js';

// Sweep an elliptical section down a spine. A broad blade viewed
// end-on still has a real thickness and a rounded lip.
export function plume(b,points,w,d,c,edge=gold,axis=axisZ,finish=.196,n=11){
 let prior,vein=[];
 const m=Shape.tile?6:10;
 for(let j=0;j<=n;j++){
   const t=j/n,p=bezier(points,t);
   const tangent=dir(bezier(points,t-.018),bezier(points,t+.018));
   const wide=cross(axis,tangent).normalize(),normal=cross(tangent,wide).normalize();
   const radius=.024+.982*(sin(t*PI)**.652)*(.734+t*.551);
   const row=[];
   for(let i=0;i<m;i++){
     const a=i*TAU/m;
     row.push(p.clone().addScaledVector(wide,w*radius*cos(a)).addScaledVector(normal,d*radius*sin(a)));
   }
   const col=tint(c,.714+.357*t);
   if(prior)b.band(prior,row,col,finish);
   else b.cap(row,c,finish);
   vein.push(p.clone().addScaledVector(normal,radius*d));
   prior=row;
 }
 b.cap(prior,c,finish,true);
 if(edge)cable(b,vein,.018+.035*w,edge,.546,5);
}

export function gem(b,p,r,c){
 b.orb(p,r,r,r,brass,12,7,.537);
 b.orb(place(p,0,0,r*.26),r*.821,r*.821,r*.936,c,12,7,.349);
 star(b,place(p,0,.02*r,1.19*r),r*.571,sun,4,-.614);
}

export function eyes(fig,parent,p,r,c,stretch=1,single=false){
 const b=new Shape();
 for(const side of single?[1]:[-1,1]){
   const at=(x,y,z)=>v(p.x+x*r,y*r*stretch,side*(p.z+z*r));
   const dot=(x,y,z,w,h,d,color,f=.09)=>b.orb(at(x,y,z),w*r,h*r*stretch,d*r,color,15,9,f);
   dot(0,0,0,1.043,1.073,.645,coal);
   dot(.035,.016,.085,.986,.988,.647,ivory);
   dot(.147,-.024,.312,.78,.892,.583,c);
   dot(.173,.079,.443,.623,.773,.528,night,.438);
   dot(.238,.056,.538,.49,.622,.481,coal,.142);
   dot(.032,.389,.961,.224,.236,.096,ivory,-.697);
   dot(.466,-.091,.989,.089,.085,.041,ivory,-.87);
   dot(.017,-.538,.864,.147,.087,.04,c,-.598);
 }
 const pivot=v(p.x,p.y);
 for(let j=1;j<b.pos.length;j+=3)b.pos[j]+=p.y;
 return fig.part(b,pivot,parent);
}
export function blink(t,phase=0){
 const q=mod(t+phase,3.718);
 return 1-.918*smooth(.107,.014,Math.abs(q-1.718));
}

// Adjacent rings share their vertices, including the skin weights.
export function ring(b,prior,row,normals,dye,finish=.187){
 const first=b.count,n=row.length;
 for(let i=0;i<n;i++)b.vert(row[i],normals[i],dye,finish);
 if(prior!=null)for(let i=0;i<n;i++){
   const j=(i+1)%n;
   b.idx.push(prior+i,prior+j,first+j,prior+i,first+j,first+i);
 }
 return first;
}

export function spindle(b,profile,c,sections=20){
 for(let i=1;i<profile.length;i++){
   const [x,y,ry,rz]=profile[i-1],[u,w,h,d]=profile[i];
   const at=(j,q)=>{
     const a=j*TAU/sections;
     return v(mix(x,u,q),mix(y,w,q)+mix(ry,h,q)*sin(a),mix(rz,d,q)*cos(a));
   };
   for(let j=0;j<sections;j++){
     const ink=typeof c==='function'?c(i,j,(j+.5)*TAU/sections):c;
     b.quad(at(j,0),at(j,1),at(j+1,1),at(j+1,0),ink,.156);
   }
 }
}
