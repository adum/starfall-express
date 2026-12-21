import {v,turn,place,dir,lerp,atan2,axisX,axisY,axisZ,abs,PI,TAU,sin,cos} from '../math.js';
import {Shape} from '../shape.js';

export const grade=-1.071;
export const ink=0x221f2b,steel=0x3a3842,gun=0x565159,rust=0x9d492b,
             oxide=0xcd4024,paint=0xf05a28,cream=0xffe3a1,gold=0xf8a223,
             brass=0xdc8939,chrome=0xcac5b6,teal=0x317c78,blue=0x266074,
             plank=0x99552f,wood=0xbb7745,bulb=0xffc350;
export function yard(land,s,x=0,y=0,angle=0){
 const {p,r,f}=land.route.frame(s);
 p.addScaledVector(r,x);
 p.y=grade+y;
 const yaw=atan2(-f.x,-f.z)+angle;
 const at=(u=0,h=0,z=0)=>turn(v(u,h,z),yaw).add(p);
 return {s,p,yaw,at};
}

export function pad(b,p,w,d,h=.23){
 b.block(place(p,0,-.123,0),w,.227+h,d,0x795246);
 b.block(place(p,0,h-.051,0),w+.06,.117,d+.06,0xaf8870,.139);
}

export function wheel(b,p,ax,r,c,spokes=6,wire=.069){
 b.hoop(p,ax,r,wire,c,18,5,.54);
 const along=abs(ax.z)>.97;
 const a=along?axisX:axisZ;
 for(let i=0;i<spokes;i++){
   const angle=TAU*i/spokes;
   const d=p.clone().addScaledVector(a,cos(angle)*r);
   d.y+=r*sin(angle);
   b.rod(p,d,wire*.68,c,5,.477,wire*.62,true,false);
 }
 b.rod(p.clone().addScaledVector(ax,-wire*1.2),p.clone().addScaledVector(ax,wire*1.3),wire*1.83,brass,8,.62);
}

// Flanges and elbows share their tangent frames with each run of pipe.
export function flange(b,p,ax,r,c=gun,bolts=0){
 const end=k=>p.clone().addScaledVector(ax,k*r);
 b.rod(end(-.296),end(.296),r*1.38,c,12,.51);
 b.rod(end(-.037),end(.037),r*1.424,ink,12,.56);
 if(!bolts)return;
 const dx=v().crossVectors(abs(ax.y)>.93?axisZ:axisY,ax).normalize(),dz=v().crossVectors(ax,dx);
 for(let i=0;i<bolts;i++){
   const pt=p.clone().addScaledVector(dx,1.152*r*cos(TAU*i/bolts)).addScaledVector(dz,1.152*r*sin(TAU*i/bolts));
   b.rod(pt.clone().addScaledVector(ax,-r*.41),pt.clone().addScaledVector(ax,r*.41),r*.113,brass,6,.684);
 }
}
export function pipe(b,points,r,c,finish=.42,n=8){
 let start=points[0];
 const connect=p=>{
   if(p.distanceToSquared(start)>.000001)b.rod(start,p,r,c,n,finish,r,true,false);
   start=p;
 };
 for(let i=1;i<points.length-1;i++){
   const p=points[i],a=points[i-1],d=points[i+1];
   const k=Math.min(2.47*r,a.distanceTo(p)*.484,p.distanceTo(d)*.484);
   const u=p.clone().addScaledVector(dir(p,a),k),w=p.clone().addScaledVector(dir(p,d),k);
   connect(u);
   for(let j=1;j<=5;j++){
     const t=j/5,q=lerp(lerp(u,p,t),lerp(p,w,t),t);
     const from=dir(start,q);
     b.rod(start.clone().addScaledVector(from,-.21*r),q.clone().addScaledVector(from,.21*r),r,c,n,finish,r,true,false);
     start=q;
   }
 }
 connect(points[points.length-1]);
}
export function fence(b,a,d,c=gold,h=1.307,posts=4){
 for(let j=0;j<=posts;j++){
   const p=lerp(a,d,j/posts);
   b.rod(p,place(p,0,h,0),.068,c,5,.382,.063,true,false);
 }
 for(const y of [h*.49,h])b.rod(place(a,0,y,0),place(d,0,y,0),.073,c,6,.44);
}
export function cord(b,a,d,sag,r=.047,c=ink,n=13){
 let last=a;
 for(let j=1;j<=n;j++){
   const t=j/n,p=lerp(a,d,t);
   p.y-=4*t*(1-t)*sag;
   b.rod(last,p,r,c,4,.298,r,false,false);
   last=p;
 }
}
export function stencil(b,at,x,y,z,w,h,count=7){
 // Painted diagonal bands across a sill facing the incoming train.
 for(let i=0;i<count;i++){
   const x0=x-w/2+i*w/count,strip=w/count;
   b.quad(at(x0,y,z),at(x0+strip*.49,y,z),at(x0+strip*.96,y+h,z),at(x0+strip*.47,y+h,z),ink,.24);
 }
}
export function rodShape(radius,c,n=7,g=.43){
 const b=new Shape();
 b.rod(v(),v(0,0,1),radius,c,n,g);
 return b;
}
export function shadow(b,p,w,d,c=0x6a3435){
 const count=17;
 for(let i=0;i<count;i++){
   const pt=j=>place(p,w*cos(j*TAU/count),0,-d*sin(j*TAU/count));
   b.tri(p,pt(i),pt(i+1),c,.04,axisY);
 }
}

// The drop is built in the same plane as its roundel so it also works
// at the small scale of a stencil on a drum. Local +Z is the front.
export function badge(){
 const b=new Shape();
 b.rod(v(0,0,-.072),v(),1,oxide,28,.294);
 b.rod(v(),v(0,0,.017),.902,cream,28,.364);
 const pt=(x,y)=>v(x,y,.034),center=pt(0,-.131);
 const points=[pt(0,.777),pt(-.224,.369),pt(-.398,.139)];
 for(let i=0;i<=18;i++){
   const t=.85*PI+i*1.3*PI/18;
   points.push(pt(.503*cos(t),-.169+.507*sin(t)));
 }
 points.push(pt(.405,.138),pt(.22,.356));
 for(let i=0;i<points.length;i++)b.tri(center,points[i],points[(i+1)%points.length],0x1b1b29,.381,axisZ);
 b.hoop(v(0,-.159,.049),axisZ,.36,.042,cream,11,4,.319,PI*.942,PI*1.363);
 return b;
}
export function drum(id=0){
 const b=new Shape(),c=[0xac2a1b,0x26627c,0x252132,0xe88b19][id];
 b.cyl(v(0,1.154),.897,2.244,c,15,.455);
 for(const y of [.066,.528,1.774,2.222])b.cyl(v(0,y),.933,.126,y<.17||y>2?steel:c,15,.6);
 b.cyl(v(0,2.267),.828,.056,tintDrum[id],15,.477);
 b.cyl(v(.491,2.332,.172),.148,.116,brass,8,.688);
 b.cyl(v(-.462,2.325,-.36),.109,.125,steel,7,.611);
 b.add(badge(),v(0,1.148,.932),.57);
 return b;
}
const tintDrum=[0xc74322,blue,steel,0xe7a64b];

// Two instanced meshes share one distance test. Copy the sphere so
// trimming small details cannot leave a frame with both models missing.
export function levels(full,simple,range){
 const near=full.geometry(),far=simple.geometry();
 far.boundingSphere=near.boundingSphere.clone();
 const cut=range*(Shape.tile ? .736 : 1);
 near.userData.cull=[0,cut];
 far.userData.cull=[cut,575];
 return [near,far];
}
