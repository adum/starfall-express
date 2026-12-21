import {T,v,axisY,place,TAU,sin,cos,min,max,abs,sqrt,smooth,rng,mod,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {yard,grade,gun,steel,flange} from './kit.js';
import {principal,discovery} from './derrick.js';

export const strike=12.477;
const breakout=.768,lift=22.86;
const crude=0x141120,gravity=18.91;

// These are the parcel's initial conditions at launch, not a snapshot
// of pressure at the head. A pulse has to travel all the way up the well.
export function pressure(t){
 return windowed(strike-.084,strike+.253,19.6,20.744,t)*(.978+.021*cos(4.423*t));
}
export function stream(t,age,i,speed,direction,spread){
 const at=t-age;
 const force=pressure(at-breakout);
 const a=direction+.063*sin(at*2.1+i)+.034*sin(at*6.2+i*1.91);
 const q=age*spread*(1+.064*sin(at*6.43+i));
 const reach=age*speed*force;
 const h=reach-.5*gravity*age*age;
 const drift=.086*age*age;
 return v(q*cos(a)+drift,h+lift,q*sin(a));
}

function basin(){
 const b=new Shape();
 let last;
 const n=74;
 for(const [size,y,c,g] of [
   [14.34,-.278,0xa74a28,.26],[13.61,.343,0x98512f,.338],[13.24,.51,0xbd6938,.24],
   [12.67,.425,0x603433,.281],[12.09,.207,0x4d3030,.71],[11.583,.216,crude,1],
   [10.36,.203,crude,1],[9.906,.211,crude,1],[8.43,.213,crude,1],[7.36,.226,crude,1],
   [6.83,.211,crude,1],[5.265,.219,crude,1],[3.11,.226,crude,1]
 ]){
   const ring=[];
   for(let i=0;i<n;i++){
     const a=TAU*i/n;
     const r=size*(1+.047*sin(6*a)+.044*sin(9*a)+.029*cos(5*a+.83));
     ring.push(v(r*cos(a),y+(g===1?.009:.074)*sin(19*a+.36*size),-r*sin(a)*1.116));
   }
   if(last)b.band(last,ring,c,g);
   last=ring;
 }
 b.cap(last,crude,1,false,axisY);
 b.cyl(v(0,2.403),.94,2.726,steel,16,.387);
 for(const h of [2.164,2.951,3.696])flange(b,v(0,h),axisY,.934,gun,10);
 return b;
}

// A mesh following a jet in flight. Put its rings across the local
// velocity, so the stream keeps its rounded section over the crest.
function ribbon(land,origin,i,speed,direction,spread,width){
 const rows=Shape.tile?28:51,n=Shape.tile?6:9;
 const b=new Shape(),axis=v(0,1,0);
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
   const u=b.vert(v(),axis,crude,1),next=k+1<n?u+1:u-n+1;
   if(j>0)b.idx.push(u-n,next-n,next,u-n,next,u);
 }
 const mesh=b.mesh(land.view.surface,land.ground);
 mesh.userData.mobile=true;mesh.frustumCulled=false;mesh.position.copy(origin);
 const g=mesh.geometry,pos=g.attributes.position,norm=g.attributes.normal;
 pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);
 const across=v(-sin(direction),0,cos(direction));
 const tangent=v(),up=v(),normal=v();
 const trail=(1.31+.186*cos(14*i))*speed/gravity;
 const pts=[];
 let length=0;
 mesh.select=(_f,_p,_l,pass)=>{mesh.visible=length>0&&pass!=='bake'};
 land.cast.callbacks.push(({age:t})=>{
   length=0;
   if(t<strike||t>22.01)return;
   const trunk=i<3;
   const dt=min(t-strike-breakout,trail);
   if(!trunk&&dt<.01)return;
   const base=trunk?16:0;
   const distance=lift*smooth(0,breakout,t-strike);
   for(let j=0;j<=rows;j++){
     if(j<base){
       const u=j/base;
       pts[j]=v(.707*u*cos(t*7+i*2-u*4),u*distance,.684*u*sin(i*2-t*6+u*4));
       length++;
       continue;
     }
     if(dt<=0)break;
     const age=dt*(j-base)/(rows-base);
     const p=stream(t,age,i,speed,direction,spread);
     if(p.y< -3.69&&j>2)break;
     pts[j]=p;
     length++;
   }
   if(length<3){length=0;return}
   for(let j=0;j<length;j++){
     const a=j<base?-1+j/base:dt*(j-base)/(rows-base),p=pts[j];
     tangent.subVectors(pts[min(j+1,length-1)],pts[max(j-1,0)]).normalize();
     up.crossVectors(across,tangent).normalize();
     const u=1+sin(11.317*a-8.22*t+i)*.209+.172*cos(18.6*a-17.91*t);
     const u0=max(0,(j-base)/(rows-base));
     const tear=.54+.46*sin(63.84*a-i-58.2*t);
     const breakup=smooth(.22,.813,u0)*smooth(.237,.92,tear);
     const size=width*(1+min(a,0)*.365)*u*(1-.96*breakup)*(1-.987*smooth(.47,1,j/(length-1)));
     for(let k=0;k<n;k++){
       const angle=k*TAU/n+.561*a;
       const m=j*n+k;
       const radius=size*(1+.337*sin(3*angle-9.1*t+8.83*a)+.116*sin(22.46*a+2*angle-17*t));
       normal.copy(across).multiplyScalar(cos(angle)).addScaledVector(up,sin(angle));
       pos.setXYZ(m,p.x+radius*normal.x,p.y+radius*normal.y,p.z+radius*normal.z);
       norm.setXYZ(m,normal.x,normal.y,normal.z);
     }
   }
   g.setDrawRange(0,n*6*(length-1));
   pos.needsUpdate=norm.needsUpdate=true;
 });
}

export function* wildcat(land){
 const [s,x,k,id,yaw]=principal.find(row=>row[0]===discovery);
 const {p,at}=yard(land,s,x,0,yaw),{cast}=land;
 const pool=basin().mesh(land.view.surface,land.ground);
 pool.position.copy(p);
 const origin=at(0,3.593);
 const r=rng(land.seed+48536);
 for(let i=0;i<25;i++){
   const core=i<3;
   const speed=core?24.14-i*1.069:r(11.39,23.35);
   const spread=core?.471+i*.917:r(2.69,7.21);
   const width=core?1.363-i*.235:r(.392,.817);
   ribbon(land,origin,i,speed,i*2.399,spread,width);
   if(i%5===0)yield;
 }
 const count=Shape.tile?736:1756;
 const scatter=cast.piece(()=>{
   const b=new Shape();
   b.orb(v(),.865,.918,1.27,crude,6,4,1);
   return b;
 },count*2,false);
 const rings=cast.piece(()=>{
   const b=new Shape();
   b.hoop(v(),axisY,1,.057,0x69513e,13,3,.751);
   return b;
 },count,false);
 const parcels=[];
 for(let i=0;i<count;i++){
   const fast=i%4>0;
   const speed=fast?r(14.1,27.61):r(4.11,12.79);
   parcels.push({i,speed,spread:r(.816,fast?4.44:5.417),seed:r(0,1),a:r(0,TAU),size:r(.076,.373)});
 }
 const obj=new T.Object3D(),zAxis=v(0,0,1);
 cast.callbacks.push(({age:t,s:d})=>{
   if(t<strike||d>413)return;
   for(const {i,speed,spread,seed,a,size} of parcels){
     const period=(speed+sqrt(speed*speed+2*gravity*(lift+3.375)))/gravity+.703;
     const age=mod(t-strike-breakout+period*seed,period);
     if(t-age<strike+breakout)continue;
     const u=pressure(t-age-breakout);
     const impact=(speed*u+sqrt((speed*u)**2+2*gravity*(lift+3.375)))/gravity;
     const time=min(age,impact);
     const q=stream(t-age+time,time,i,speed,a,spread).add(origin);
     const heading=speed*u-age*gravity;
     if(age<=impact){
       const w=size*(.87+.213*sin(time*12+i));
       obj.position.copy(q);
       obj.scale.set(w,w,w*(1.03+.051*abs(heading)));
       obj.quaternion.setFromUnitVectors(zAxis,v(spread*cos(a),heading,spread*sin(a)).normalize());
       obj.updateMatrix();cast.put(scatter,obj.matrix);
     }else if(age-impact<.663&&q.distanceToSquared(p)<119){
       const dt=age-impact;
       q.y=grade+.257;
       const w=.17+1.379*dt;
       cast.stamp(rings,null,q,0,w);
       if(dt<.341){
         for(const k of [-1,1]){
           const pos=place(q,k*dt*1.173,dt*(3.414-10.131*dt),dt*.649);
           cast.stamp(scatter,null,pos,0,.114);
         }
       }
     }
   }
 });
 land.emitters.push(({age:t},lights,dust)=>{
   for(let j=0;j<21;j++){
     const u=mod(t*.653+.319*j,1),a=j*2.399;
     const height=j%2?lift+u*9.57:1.51+u*6.3;
     const p=place(origin,cos(a)*u*7.11,height,sin(a)*u*7.11);
     const w=3.17+5.694*u;
     dust.add(p,w,w*.732,0x44313b,.451*(1-u)*pressure(t-.5*u-(j%2?breakout:0)),2.356+j*.58,a);
   }
 });
}
