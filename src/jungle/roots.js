import {v,place,lerp,axisX,axisY,cross,dir,abs,sin,cos,TAU,max,min,floor,mix,tint} from '../math.js';
import {Shape} from '../shape.js';

function sample(path,t){
 const k=min(path.length-2,floor(t)),w=t-k;
 const a=path[max(0,k-1)],b=path[k],c=path[k+1],d=path[min(path.length-1,k+2)];
 const q=(s,u,x,y)=>u+.5*w*(x-s+w*(2*s-5*u+4*x-y+w*(3*u-s-3*x+y)));
 return v(q(a.x,b.x,c.x,d.x),q(a.y,b.y,c.y,d.y),q(a.z,b.z,c.z,d.z));
}

// A transported frame keeps the buttresses fluted all the way down to
// their toes, including where a root hooks over the lip of a cornice.
export function bough(b,path,radii,c,n=7,steps=3){
 let side,base;
 const end=path.length-1;
 for(let i=0;i<=end*steps;i++){
   const u=i/steps,j=min(floor(u),end-1),radius=mix(radii[j],radii[j+1],u-j);
   const p=sample(path,u),ahead=dir(sample(path,max(0,u-.02)),sample(path,min(end,u+.02)));
   if(!side)side=abs(ahead.x)>.94?axisY:axisX;
   const across=cross(ahead,side).normalize();
   side=cross(across,ahead).normalize();
   const row=b.count;
   for(let k=0;k<n;k++){
     const a=k*TAU/n+u*.13;
     const N=side.clone().multiplyScalar(cos(a)).addScaledVector(across,sin(a));
     const lobe=1+.071*sin(3*a-.246*u)+.082*sin(5*a-.62*u);
     b.vert(p.clone().addScaledVector(N,radius*lobe),N,tint(c,.883+1.29*(lobe-1)+.162*cos(k*3.2)),8/127);
     if(i){
       const q=(k+1)%n;
       b.idx.push(base+k,base+q,row+q,row+q,row+k,base+k);
     }
   }
   base=row;
 }
}

export function festoon(b,land,p,end,fall,r,bloom=true){
 const path=[];
 for(let i=0;i<=6;i++){
   const f=i/6,q=lerp(p,end,f);
   q.y-=4*fall*f*(1-f);q.z+=.46*sin(f*6.29);
   path.push(q);
   if(i&&bloom){
     const h=r(1.14,4.77);
     land.garden.spray(r()<.6?'twig':'creeper',place(q,0,-h+.12,0),h*r(.156,.389),h,r(-.71,.71),r(.79,1.11),.37);
   }
 }
 const k=r(.048,.14);
 bough(b,path,[k*1.72,k,k,k*.87,k,k,k*1.36],0x555620,5,2);
}

export function crown(land,p,spread,r,near=true){
 const {spray}=land.garden;
 const n=near?13:6;
 for(let i=0;i<n;i++){
   const a=TAU*i/n,d=r(.12,.53)*spread;
   const w=r(.69,1.25)*spread,h=w*r(.57,.97);
   const y=r(-.51,-.119)*spread,q=place(p,sin(a)*d,y,cos(a)*d);
   spray(i%3?'walnut':'lime',q,w,h,a,r(.78,1.064)+.37*y/spread,r(-.52,.67)*h,r(-.45,.49));
 }
}

export function tree(land,p,h,spread,r,near=true,b=new Shape()){
 const c=r.pick([0x745544,0x786749,0x9b8861,0x594732]);
 const root=h*r(.029,.061),dx=r(-1,1)*spread*.22,dz=r(-1,1)*spread*.19;
 const elbow=place(p,dx,h*.52,dz),top=place(p,dx*.8,h,dz);
 const path=[place(p,0,-1.2,0),place(p,dx*.26,h*.224,dz*.58),elbow,place(p,dx*.713,h*.794,dz*1.36),top];
 bough(b,path,[root*1.586,root,root*.726,root*.441,root*.133],c,near?11:6,near?3:1);
 crown(land,top,spread,r,near);
 const count=near?6:3;
 for(let i=0;i<count;i++){
   const a=TAU*i/count+r(-.23,.25),x=sin(a),z=cos(a);
   const length=spread*r(.53,1.09);
   const pt=place(elbow,x*length,h*r(.074,.418),z*length);
   const mid=place(lerp(elbow,pt,.518),r(-1,1),-h*r(0,.151),r(-1,1));
   bough(b,[elbow,mid,pt],[root*.67,root*.406,root*.128],c,near?7:5,near?3:1);
   crown(land,pt,spread*r(.51,.92),r,false);
   if(near){
     const tip=place(mid,x*length*.73,r(.91,2.4),z*length*.78);
     bough(b,[mid,lerp(mid,tip,.57),tip],[root*.36,root*.156,.021],c,5,2);
     crown(land,tip,spread*.391,r,false);
     if(i%2)festoon(b,land,pt,top,h*r(.183,.33),r);
     const foot=place(p,x*root*r(2.38,6.13),-1.41,z*root*r(2.28,7.16));
     const knee=place(lerp(p,foot,.32),r(-.63,.63),root*1.576,r(-.72,.72));
     bough(b,[path[1],knee,foot],[root*.391,root*.49,root*.114],tint(c,1.21),7);
   }
 }
 if(near)b.mesh(land.view.surface,land.ground);
}
