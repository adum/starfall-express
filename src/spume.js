import {T,v,axisY,PI,TAU,sin,cos,place,rng,max,abs,clamp,windowed,smooth,mod} from './math.js';
import {Shape} from './shape.js';
import {quay,pearl} from './bellavia.js';
import {players} from './fete.js';
const ice=0xf2fff4,mint=0x7af8ec,foam=0xd1fff3;
export function ripple(b,r,h,w,n=64,phase=0,color=ice){
 const base=a=>1+.039*sin(a*7+phase)*cos(3*a)+.024*cos(5*a+phase);
 for(let i=0;i<n;i++){
   const a=TAU*i/n,d=TAU*(i+1)/n,m=(i*48611%397)*.013677;
   const p=(t,x)=>v(sin(t)*r*(base(t)+x*w),h,cos(t)*r*(base(t)+x*w));
   if(sin(a*9+phase)+.46*sin(5*d)+.325*cos(m)<-.644)continue;
   b.quad(p(a,.26),p(a,.99+.404*sin(m)),p(d,.974),p(d,.127),color,-.266);
   if(cos(m)>.27)b.tri(p(a,1.558),p(d,2.032),p(d,1.561),mint,-.303);
 }
}
function wash(land){
 let b=new Shape();
 ripple(b,1.13,.027,.156,44,.4,foam);
 ripple(b,1.347,.012,.078,41,2.43,mint);
 let c=new Shape();ripple(c,1.508,.007,.043,53,4.18,foam);
 const wake=players(land,b,22,land.atmos),lace=players(land,c,22,land.atmos);
 const points=[],o=new T.Object3D();
 for(let s=0;s<=432;s+=24){
   let {p,yaw}=quay(land.route,s);p.y=land.level+.047;
   points.push({p,yaw,s});
 }
 land.updaters.push(({s,age:t})=>{
   let n=0;
   for(let {p,yaw,s:z} of points){
     if(z<s-36||z>s+173)continue;
     o.position.copy(p);o.rotation.y=yaw+.119*sin(t*2.1-z);
     let f=1+.036*sin(z+t*2.48);
     o.scale.set(2.519*f,1,1.918*f);
     o.updateMatrix();wake.setMatrixAt(n,o.matrix);
     o.rotation.y=yaw+.289*sin(t*1.071+z*.38);
     o.scale.multiplyScalar(1.094+.086*cos(t*1.938-z));o.updateMatrix();lace.setMatrixAt(n++,o.matrix);
   }
   for(let m of [wake,lace]){m.count=n;m.instanceMatrix.needsUpdate=true}
 });
}
// A hollow crown of breaking water, white-edged and cut apart into
// tongues towards the lip. Ballistic droplets continue past the lip.
function plume(seed){
 let b=new Shape(),r=rng(seed),N=64,s=0;
 let t=Array.from({length:N},(_,i)=>({
   w:r(.774,1.087),h:r(.336,1.12)+.123*cos(i*1.57),d:r(.098,.24)
 }));
 for(let i=0;i<N;i++){
   let j=(i+1)%N,A=TAU*i/N,B=TAU*(i+1)/N;
   let point=(angle,w,y)=>v(sin(angle)*w,y,cos(angle)*w);
   let x=t[i],y=t[j],p=point(A,x.w,.024),q=point(B,y.w,.029);
   let a=point(A,x.w*.84,x.h*.319),c=point(B,y.w*.84,y.h*.319);
   let d=point(A-.031,x.w*.849+x.d,x.h*.644),e=point(B-.031,y.w*.838+y.d,y.h*.654);
   b.quad(p,q,c,a,0x19c6cd,-.264,null,mint);
   if(i%5)b.quad(a,c,e,d,mint,-.307,null,foam);
   if(i%4)b.tri(d,e,point((A+B)*.5-.067,.999+x.d,x.h),ice,-.405);
 }
 return b;
}
export function spray(land,head,bones){
 const events=[];
 for(let [t,s,x,size,under] of [[9.176,218,-41.59,1,0],[11.994,251,34,.927,1],[12.826,275.3,27.218,1.236,0],[18.014,341.82,-31,1.081,1],[19.958,363,-46,.721,1],[21.206,440,23.086,1.326,0]]){
   let p=quay(land.route,s).point(x);p.y=land.level;
   events.push({t,p,size,under});
 }
 const slots=land.view.tile?149:276;
 const burst=new Shape(),lace=new Shape(),droplet=new Shape();
 ripple(burst,1,.091,.135,90,2.211);ripple(burst,.731,.107,.149,74,.417,mint);
 ripple(lace,1,.049,.047,69,.92,foam);
 droplet.orb(v(),.68,1,.68,ice,5,3,-.573);
 const ring=players(land,burst,16,land.atmos),edge=players(land,lace,16,land.atmos);
 const spring=players(land,plume(499),14,land.atmos);
 const drops=players(land,droplet,slots*4,land.atmos),o=new T.Object3D();
 const r=rng(50741),seeds=Array.from({length:slots},()=>({
   a:r(0,TAU),v:r(.62,1.349),h:r(.429,1.279),z:r(-.156,.112),
   shift:r(-.125,.651),width:r(.069,.292),life:r(.773,1.511)
 }));
 wash(land);
 const gloss=v(),mouth=v();
 const bubbles=Array.from({length:38},()=>({x:r(-5,6),phase:r(),spin:r(0,TAU),size:r(.347,1.433)}));
 land.particles=({age:t,wave,high},light,mist)=>{
   let n=0,m=0,d=0;
   function hit(p,roll,dx,dy,dz,r=0){
     o.position.copy(p);o.rotation.set(0,roll,r);
     o.scale.set(dx,dy,dz);o.updateMatrix();
   }
   for(let {t:start,p:P,size:k,under} of events){
     let a=t-start;if(a<-.489||a>3.44)continue;
     let rise=under?.82:1;
     for(let i=0;i<2;i++){
       const sec=a-.519*i,u=clamp((sec+.19)/1.673);
       const sq=k*(1-.291*i)*windowed(0,.187,.462,1,u);
       const rad=(3.455+5.743*u)*(1-.29*i)*k;
       if(sq>.001){
         hit(P,sec*.184+i*1.632,rad,.17+rise*12.659*sq,rad);spring.setMatrixAt(m++,o.matrix);
       }
       const l=clamp((sec+.34)/2.566);
       if(l>0&&l<1){
         let radius=k*(2.843+16.126*l),center=place(P,0,.137-.283*l*l,0);
         hit(center,.312*sec+i,radius,1,radius);ring.setMatrixAt(n,o.matrix);
         hit(center,1.16-.381*sec,radius*1.35,1,radius*1.36);edge.setMatrixAt(n++,o.matrix);
       }
     }
     let i=0;
     for(let {a:b,v:vel,z,h,shift,width:w,life} of seeds){
       let u=(a-shift+.071)/life;
       if(u<0||u>1)continue;
       const height=h*rise*(1-(shift+.12)*.434);
       let rad=k*vel*(1.342+11.076*u),Y=k*height*4*u*(1-u)*15.481;
       let x=cos(b)*rad,y=sin(b)*rad;
       let point=place(P,x,Y,y);
       let wide=k*w*smooth(1.04,.644,u);
       o.position.copy(point);
       o.quaternion.setFromUnitVectors(axisY,gloss.set(x,84.799*height*(.5-u),y).normalize());
       o.scale.set(wide,wide*(1.199+3.02*abs(1-2*u)),wide);o.updateMatrix();drops.setMatrixAt(d++,o.matrix);
       if(i++%5===1)light.add(point,2.352,2.352,ice,.718,1.41,b+t);
       if(i%8===1&&u>.136)mist.add(place(point,0,-Y*.387,0),6,4.238,foam,.36*sin(PI*u),.451*z,b);
     }
   }
   for(let [part,count] of [[spring,m],[ring,n],[edge,n],[drops,d]]){
     part.visible=count>0;part.count=count;part.instanceMatrix.needsUpdate=true;
   }
   // Fresnel flashes on the lantern and the bronze cap.
   if(t<2.67){
     const g=.39+.61*max(0,cos(t*3.22-.64))**7;
     light.add(place(land.lantern,1.839,0,1.265),12.6,12.6,0xffc454,g,.626,.072*t);
     light.add(place(land.lantern,1.739,0,1.169),4.161,4.161,pearl,g,1.224,.181*t);
   }
   if(t>10.05&&t<22.641)for(let {p,width} of land.falls){
     const fade=windowed(10.05,15.933,21.945,22.641,t);
     for(let i=0;i<18;i++){
       const a=mod(t*.811+i*.647,1);
       const x=width*(.581*sin(i*2.4731)+.106*a);
       const pt=place(p,x,1.199+a*6.838+sin(i+3.4*t),2.655+a*3.73*cos(i*.829));
       const size=4.94+5.771*a;
       mist.add(pt,size,.794*size,foam,fade*.731*sin(a*PI),i*.115,a*.523);
     }
   }
   if(t<9.052||t>26.134)return;
   // Spray drains from the frill; the long streak of sun flecks moves
   // down the spine from the shoulders to the two tips of the tail.
   for(let i=0;i<115;i+=2){
     let f=bones[i],p=f.p;
     if(p.y<land.level-2)continue;
     const phase=mod(t*1.577-.257*i,1),j=seeds[i];
     const x=j.v*(1.388+3.344*phase);
     gloss.set(p.x+x*cos(j.a),p.y-phase*phase*7.733,p.z+x*sin(j.a));
     let a=smooth(1,.121,phase)*.724;
     light.add(gloss,1.63+phase,1.72+phase,0xfff1ae,a,1.778,j.z+t*.352);
     if(i%8===2)mist.add(gloss,1.288+phase,1.288+phase,0xa8efff,a*.763,2.473+j.v);
   }
   const hey=windowed(.039,.332,1.433,2.239,wave),friendly=windowed(14.025,14.737,16.427,17.592,t);
   if(hey+friendly>0&&head.position.y>land.level+1.235){
     mouth.set(0,-1.309,4.265).applyMatrix4(head.matrixWorld);
     for(let i=0;i<21;i++){
       let {x,spin,phase,size}=bubbles[i],u=mod(phase+t*.721,1);
       const amp=(friendly*.579+hey*.656)*windowed(0,.211,.578,1,u);
       if(!amp)continue;
       const p=place(mouth,(x-1.487+sin(spin+u*7.23))*u,(x*.576+3.311)*u*u-2.942*u,2.433*u+u*x);
       mist.add(p,size,size,foam,amp,2.95+phase);
     }
     if(hey>0){
       const phase=smooth(.096,.716,wave);
       const center=place(mouth,.792,3.956*phase+wave*1.785,3.757);
       const cam=land.view.camera;
       const R=gloss.setFromMatrixColumn(cam.matrixWorld,0);
       const U=v().setFromMatrixColumn(cam.matrixWorld,1);
       for(let i=0;i<32;i++){
         let a=i*TAU/32,width=phase*3.419;
         const p=center.clone().addScaledVector(R,width*sin(a)**3).addScaledVector(U,width*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16);
         light.add(p,1.812,1.813,i%2?0xff5471:0xffb832,hey*1.279,.734,t);
         if(i%2===1)mist.add(p,.75,.75,0xff95aa,hey,4.46);
       }
     }
   }
 };
}
