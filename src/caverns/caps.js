import {v,place,cross,dir,turn,axisY,rng,TAU,PI,max,min,sin,cos,tint,blend} from '../math.js';
import {Shape} from '../shape.js';
import {lathe} from './kit.js';

// A continuous scalloped lip joins the pigmented skin to the underside.
// The radial gills and the raised warts follow the very same curved surface.
export function bell(b,p,size,rise,color,light,pattern=0,detail=1,lean=0){
 const n=detail>1?(Shape.tile?26:44):detail?22:size>1?12:8;
 const r=rng(662+pattern*693);
 const point=(q,a,below=false)=>{
   const x=cos(a),z=-sin(a);
   const curl=.044*cos(4*a+pattern)+.026*sin(a*7)+.016*sin(a*11);
   const w=size*q*(1+curl*.74);
   const h=below?-.114-.177*(1-q)**2:
     pattern===2?.09+.91*(1-q)**1.43+.063*sin(q*TAU):.08+.92*max(0,1-q*q)**(pattern===1?.73:.54);
   return place(p,w*x+.11*size*(1-q)*rise/size,h*(below?size:rise)+w*(lean*x+curl),w*z*.898);
 };
 let last,prior,paint,finish;
 const skin=(q,below,c,g)=>{
   const section=[],norms=[];
   for(let j=0;j<n;j++){
     const a=j*TAU/n;
     section.push(point(q,a,below));
     const u=dir(point(q,a-.018,below),point(q,a+.018,below));
     const w=dir(point(max(.00001,q-.013),a,below),point(min(1,q+.013),a,below));
     norms.push(cross(w,u).normalize().multiplyScalar(below?-1:1));
   }
   if(last)b.band(last,section,paint,finish,true,prior,norms,c);
   last=section;prior=norms;paint=c;finish=g;
 };
 skin(.04,true,tint(light,.47),-.29);
 if(detail)skin(.58,true,tint(light,.86),-.62);
 if(detail)skin(.965,true,light,-.85);
 skin(1,true,blend(light,color,.28),-.61);
 skin(1,false,tint(color,.86),.53);
 if(detail>1)skin(.987,false,tint(color,1.18),.46);
 if(detail)skin(.883,false,color,.423);
 skin(.681,false,tint(color,1.11),.34);
 if(detail)skin(.438,false,tint(color,1.22),.48);
 if(detail||size>1)skin(.177,false,blend(color,light,.184),.39);
 skin(.004,false,blend(color,light,.27),.38);
 b.cap(last,paint,.39,false,axisY);
 if(!detail)return;
 for(let j=0;j<n;j++){
   const a=j*TAU/n;
   // Each gill is folded along a curved, continuous ridge. Shorter
   // secondary gills alternate with the ones that reach the stem.
   let last;
   for(const q of [j%2?.161:.361,.585,.788,.967]){
     const u=a+.054*q*q,k=PI*.526/n;
     const lo=point(q,u-k,true),hi=point(q,u+k,true),ridge=point(q,u,true);
     ridge.y-=size*(.008+.066*sin(q*PI));
     lo.y+=size*.011;hi.y+=size*.011;
     if(last){
       b.quad(last.lo,lo,ridge,last.ridge,tint(light,.814),-.68);
       b.quad(last.ridge,ridge,hi,last.hi,blend(light,color,.552),-.487);
     }
     last={lo,hi,ridge};
   }
 }
 if(detail===1)return;
 for(const [q,count,width] of [[.252,4,.112],[.573,7,.118],[.82,11,.066]]){
   for(let j=0;j<count;j++){
     const a=TAU*(j+q*.72+r(-.13,.13))/count;
     const t=q+r(-.047,.05);
     const k=width*r(.56,1.27),z=k/t;
     const o=point(t,a);
     o.y+=size*.038;
     const c=blend(light,0xfff1c6,pattern===2?.31:.697);
     for(let i=0;i<9;i++){
       const edge=m=>{
         const ang=m*TAU/9;
         const p=point(t+k*cos(ang)*.81,a+z*sin(ang));
         p.y+=size*.009;
         return p;
       };
       b.tri(o,edge(i),edge(i+1),c,pattern===2?-.677:-.357);
     }
   }
 }
}

// Their crop is a luminous pear with a ribbed rind. The same fruit is
// visible in the planters, harvest panniers, rolling stock and shrine.
export function fruit(b,p,s,kind=0,large=false){
 const core=[0x65ffee,0xc0ff68,0x62d8ff][kind];
 const pear=new Shape();
 lathe(pear,v(),[
   [-.07,.09,0x11776e,-.26],[.07,.322,0x21b98a,-.68],
   [.372,.52,core,-.963],[.631,.456,blend(core,0xffffde,.28),-1],
   [.919,.233,core,-.91],[1.15,.126,0x38aea6,-.56],[1.25,.032,0x64bc81,-.29]
 ],large?24:8,.048,.93,-.04);
 const n=large?9:5;
 for(let j=0;j<n;j++){
   const a=TAU*j/n;
   const tip=(w,h,k=0)=>turn(v(w,h,k),a);
   const t=tip(.548,.417),u=tip(.178,1.047);
   pear.tri(t,tip(.482,.597,.106),u,0xfffeb1,-.961);
   pear.tri(t,tip(.451,.644,-.064),u,0xc7ffce,-.87);
   const q=tip(.148,.05),d=tip(.738,.49);
   pear.quad(q,tip(.472,.25,.198),d,tip(.539,.197),0x32965c,.23);
   pear.quad(q,tip(.539,.197),d,tip(.419,.249,-.213),0x81bf5b,.33);
   if(large){
     pear.orb(tip(.511,.566),.034,.061,.034,0xffffdb,6,4,-.97);
     pear.orb(tip(.297,.854),.026,.044,.026,0xfaffee,6,4,-.92);
   }
 }
 pear.rod(v(.02,1.089),v(.15,1.345),.067,0x94b94e,6,.31,.039);
 b.add(pear,p,s);
 return b;
}

export function cornucopia(){
 const b=new Shape();
 lathe(b,v(),[[0,.55,0x864224],[.088,.61,0xc17f31],[.923,.824,0x9a5223],[1.02,.836,0xe9a651]],13);
 for(let j=0;j<12;j++){
   const a=j*PI/6;
   b.rod(turn(v(.557,0),a),turn(v(.847,1.064),a),.049,0xc88a48,5);
 }
 for(let j=0;j<4;j++)b.hoop(v(0,.124+.273*j),axisY,.619+.072*j,.064,0xac7031,15,4,.18);
 for(let j=0;j<5;j++)fruit(b,turn(v(.471,.859),j*TAU/5),.529,j%3);
 fruit(b,v(0,1.116),.604);
 return b;
}
