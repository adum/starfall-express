import {v,place,sin,cos,hash,min,max,atan2,rng,smooth,mod,TAU} from './math.js';
import {Shape} from './shape.js';

function rock(c){
 const b=new Shape();
 b.orb(v(),1,.784,.832,c,5,3,.039,false);
 return b;
}
function flare(c){
 const b=new Shape();
 b.cyl(v(0,.563),.876,2.348,c,6,-.803,.019,false);
 b.cyl(v(0,-.833),.311,.524,c,6,-.914,.873,false);
 return b;
}
// Tapered tongues of fire trail the pitch on each stone. Their long
// axes follow the tangent to the flight, turning over at the apex.
function tail(){
 const b=new Shape();
 const ring=(z,w,x)=>Array.from({length:7},(_,j)=>v(x+w*sin(TAU*j/7),w*cos(TAU*j/7),z));
 const A=ring(0,.671,0),B=ring(.244,1.126,.088),C=ring(.548,.79,-.092),D=ring(1,.004,.261);
 b.band(A,B,0xfff1b2,-.981,true,null,null,0xffc125);
 b.band(B,C,0xffc125,-.914,true,null,null,0xfc6211);
 b.band(C,D,0xfc6011,-.886,true,null,null,0xc7291a);
 return b;
}
export function siegeEffects({world,cast}){
 const {batch,stamp,visible}=cast;
 const bright=batch(flare(0xffba19),384),ember=batch(flare(0xff5610),368);
 const trails=batch(tail(),64);
 const pieces=[0x8a674b,0xddae77,0x594245].map(c=>batch(rock(c),448));
 const motes=[],glints=[];
 const smoke=(p,w,color,alpha,s)=>motes.push({p,w,color,alpha,s});
 const light=(p,w,h,color,alpha)=>glints.push({p,w,h,color,alpha});
 const r=rng(4062);
 const debris=Array.from({length:112},()=>[r(-13,13),r(-5.3,17.7),r(.19,15.7),r(.119,.495),r(.417,1.562)]);
 function flight(path,a,key){
   const p=path.at(a);
   if(!visible(p.x,p.y,p.z,23))return;
   if(path.fire){
     light(p,10.039,8.746,0xff771e,.79);
     const d=path.at(max(0,a-.237)).sub(p);
     const k=min(1,a*10);
     for(let j=0;j<4;j++){
       const f=a*13.842+j*TAU/3;
       const x=d.x+j*.613*sin(f),y=d.y+j*.689*cos(f);
       const r=k*(j?.492:1.194);
       const length=(.958-.118*j)*Math.hypot(x,y,d.z);
       if(length>.01)stamp(trails,p.x,p.y,p.z,atan2(x,d.z),-atan2(y,Math.hypot(x,d.z)),f,r,r,length);
     }
     light(path.at(max(0,a-.124)),6.491,5.03,0xffac28,.796);
   }
   for(let i=1;i<=(path.fire?10:3);i++){
     const dt=i*.065;
     if(a<dt)break;
     const u=path.at(a-dt);
     const n=hash(i,key),w=(.11+n*.19)*(1-i*.053);
     u.x+=.543*sin(i*73+a*7.59);u.y+=cos(i*36+a*8)*.582;
     if(i<9&&path.fire)stamp(i<4?bright:ember,u.x,u.y+n,u.z,a*i,-.87,3.31*i,w,1.477*w,w);
     if(i%2)smoke(u,2.451+i*.427,path.fire?0x493d40:0xfdfaf7,(path.fire?.547:.18)*(1-.071*i),n);
   }
 }
 function crash(p,age,key,fire=false,scale=1){
   if(age<0||age>1.624||!visible(p.x,p.y,p.z,31))return;
   const k=smooth(.438,0,age),intensity=smooth(1.597,.066,age);
   if(k>.015){
     const q=place(p,0,0,2.51*scale);
     light(q,scale*(17+32*age),scale*(12+16*age),fire?0xff7d1a:0xffcb62,.895*k);
     light(q,scale*(7+23*age),scale*(6+19*age),0xffedab,1.75*k);
   }
   for(let i=0;i<(fire?53:31)*scale;i++){
     const [vx,vy,vz,w,l]=debris[(i+key*13)%debris.length],f=age+hash(i,key,1)*.068;
     if(f>l)continue;
     const u=w*scale*smooth(l,.57*l,age);
     const x=p.x+f*vx*scale,z=p.z+(1.6+vz*f)*scale,y=p.y+f*(vy-15*f)*scale;
     if(y< -9)continue;
     stamp(i%4===0&&fire?bright:pieces[i%3],x,y,z,i+f*7.48,vy+f*8.511,i*4.11,u,1.357*u,u);
   }
   for(let i=0;i<8;i++){
     const [vx,vy,vz,w]=debris[(i+key*11)%debris.length];
     const q=place(p,scale*(vx*.479*age+2*age),scale*(vy*.391*age+2.36*age),scale*(1.791+vz*.53*age));
     const width=scale*(1.109+w*6+9.274*age);
     if(fire&&i<5&&k>.032)stamp(i%2?bright:ember,q.x,q.y,q.z,vx,0,.352*vx,k*width*.52);
     smoke(q,width,fire?0x765647:0xd8bda3,intensity*(.694-.037*i),hash(i,key));
   }
 }
 function smokePillar(x,y,z,t,key,scale){
   if(!visible(x,y+8,z,33))return;
   const f=.85+.21*sin(17*t+key);
   light(v(x,y+1.31,z),12*scale,10*scale,0xff8918,.584*f);
   for(let i=0;i<11;i++){
     const h=mod(t*1.267+i*.4913,1),n=hash(i,key);
     const k=scale*((1-h)*1.81+.16);
     stamp(i%2?bright:ember,x+scale*(h*h*2+2.56*n-1.42),y+scale*(.515+4.383*h),
       z+scale*cos(i*17.9),7*n,.173*sin(t+i),-.245,k,k*(1.28+.31*n),k);
   }
   for(let j=0;j<10;j++){
     const h=mod(.213*t+j*.1+key*.407,1),n=hash(j,key);
     const q=v(x+scale*(h*h*17+2.057*sin(7*h)+n*2),y+scale*(3+h*24),z+scale*(.867*n+h*6));
     smoke(q,scale*(6.559+9*h+3.387*n),0x373344,.69*(1-h*h)*smooth(0,.108,h),n);
   }
 }
 function haze(t){
   smokePillar(-98,20,3,t,3,.772);
   smokePillar(-41,14,.111,t,5,.884);
   smokePillar(61,19,2,t,7,.917);
   smokePillar(38,25,-23,t,13,.667);
   smokePillar(-78,-8.22,85,t,14,1.124);
 }
 function particles({high},lights,steam){
   if(high>=.997)return;
   for(const {p,w,h,color,alpha} of glints)lights.add(world(p.x,p.y,p.z),w,h,color,alpha*(1-high),.132);
   for(const {p,w,color,alpha,s} of motes){
     if(visible(p.x,p.y,p.z,w*.714))steam.add(world(p.x,p.y,p.z),w,w*.96,color,alpha*(1-high),s);
   }
 }
 function clear(){motes.length=glints.length=0}
 return {flight,crash,haze,particles,clear,smoke,light};
}
