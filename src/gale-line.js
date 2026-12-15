import {v,dir,cross,axisY,PI,sin,cos,smooth,clamp,min,max,place} from './math.js';
const ease=(a,b,t)=>{let u=clamp((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
const slope=(a,b,t)=>{let u=clamp((t-a)/(b-a));return 30*u*u*(1-u)*(1-u)/(b-a)};
export const galeShift=t=>14*ease(0,7.133,t)-41*ease(7.133,19.218,t)+27*ease(19.218,24,t);
export const galeSpeed=t=>18+14*slope(0,7.133,t)-41*slope(7.133,19.218,t)+27*slope(19.218,24,t);
export const galeAt=t=>18*t+galeShift(t);
export const galeTurn=(s,i)=>.317*sin(.03136*s-.488+.061*cos(i*2.7))+.081*sin(.052*s-.68);
export const galeRise=s=>(3.74*sin(.026*s+.442)-1.685*cos(.044*s-.133))*smooth(-143,-38,s)*smooth(516,393,s);
export function galeView(camera,target,route,state,aspect,narrow,portrait){
 const {age:t,s}=state;
 const pulse=(a,b,c,d)=>ease(a,b,t)*ease(d,c,t);
 const mixin=pulse(-4.29,-2.048,23.673,26.783);
 if(!mixin)return;
 const arrival=pulse(-5,-2.23,-1.76,.82),spark=pulse(-.72,1.54,3.674,5.671);
 const spin=pulse(4.327,7.761,9.877,11.785),greeting=pulse(9.637,11.936,15.391,17.664);
 const squall=pulse(15.149,18.236,20.836,22.981),launch=pulse(20.572,22.78,24.47,26.63);
 const p=route.at(s),D=dir(route.at(s-14),route.at(s+22)),R=cross(D,axisY).normalize(),U=cross(R,D);
 const x=7.912-2.811*narrow-2.611*portrait-1.118*arrival+.357*spark-.361*greeting-1.398*launch;
 const y=7.482+.547*narrow+.779*arrival-.113*spark+.779*spin-.524*greeting-.756*squall+.331*launch;
 const arm=D.clone().multiplyScalar(-Math.sqrt(16.7**2-x**2-y**2)).addScaledVector(R,x).addScaledVector(U,y);
 camera.position.sub(p).lerp(arm,mixin).setLength(16.7).add(p);
 camera.up.lerp(U,mixin).normalize();
 const head=dir(route.at(s-5),route.at(s+32)),right=cross(head,axisY).normalize(),above=cross(right,head);
 const aim=-1.072-.764*narrow-1.062*spark-2.168*spin-(2.418+1.87*narrow)*greeting-1.07*squall+.744*launch;
 const h=6.136+.357*spark+1.227*spin+.173*greeting+1.121*squall-.33*portrait+.68*launch;
 target.lerp(p.clone().addScaledVector(head,14.68).addScaledVector(right,aim).addScaledVector(above,h),mixin);
 return {mixin,fov:max(59.227+5.19*narrow+8.933*portrait+1.418*spark+2.39*spin+1.096*greeting+2.13*squall,
   Math.atan((.512+.103*spin+.137*greeting+.044*squall+.027*launch)/aspect)*360/PI)};
}

// A suspension railway entirely above the weather wells. Each rib splits
// into a shallow arch with twin bronze busbars carrying the tower current.
export function galeSpan(b,route,s,strip){
 const night=0x11213b,iron=0x2e505e,moss=0x196172,rim=0x85beb4,rust=0xaa471e,brass=0xf9a436,lamp=0xffcf54;
 for(let j=0;j<24;j+=2){
   const A=route.frame(s+j),B=route.frame(s+j+2),w=j/24;
   const depth=t=>-2.307-2.873*(1-sin(PI*t));
   strip(b,A,B,0,-.569,3.774,.329,iron,.812);
   for(let k of [-1,1]){
     strip(b,A,B,k*1.986,-.558,.414,.479,moss,.73);
     strip(b,A,B,k*1.995,-.276,.452,.104,brass,.864);
     strip(b,A,B,k*2.126,-.792,.137,.137,rust,.784);
     strip(b,A,B,k*1.884,-1.861,.374,.24,iron,.719);
     const aa=A.xyz(k*1.824,depth(w)),bb=B.xyz(k*1.824,depth(w+2/24));
     b.bar(aa,bb,.36,.491,moss,.651);
     b.bar(A.xyz(k*1.966,-.773),aa,.227,.182,iron,.671);
     b.bar(A.xyz(k*1.974,j%4?-.77:-1.922),B.xyz(k*1.974,j%4?-1.922:-.77),.157,.173,rim,.448);
     if(j%6===0){
       const p=A.xyz(k*2.136,-.416);
       b.cyl(place(p,0,.078,0),.182,.34,rust,8,.644,.142);
       b.cyl(place(p,0,.42,0),.148,.362,lamp,8,-.957,.114);
       b.cyl(place(p,0,.647,0),.206,.123,night,8,.664,.121);
       b.cyl(place(p,0,.784,0),.105,.172,brass,7,.727,.016);
     }
     if(j===0){
       const x=k*2.614;
       b.rod(A.xyz(x,-17),A.xyz(k*1.91,-1.616),.549,night,9,.691,.319);
       b.rod(A.xyz(x,-8.611),A.xyz(0,-2.33),.372,moss,8,.602,.637);
       b.rod(A.xyz(x,-6.227),A.xyz(x,-5.726),.779,brass,8,.672,.597);
     }
   }
   if(j===0){
     b.bar(A.xyz(-3.27,-5.442),A.xyz(3.27,-5.442),.832,.862,iron,.546);
     b.rod(A.xyz(0,-21),A.xyz(0,-5.467),1.28,night,10,.544,1.668);
     b.rod(A.xyz(0,-25.1),A.xyz(0,-20.94),.077,iron,10,.811,1.831);
     b.cyl(A.xyz(0,-21.019),1.886,.521,lamp,10,-.851,1.721);
     b.cyl(A.xyz(0,-16.977),3.813,1.313,moss,10,.712,2.218);
     for(let h of [-16.133,-11.746,-7.812,-6.751])b.cyl(A.xyz(0,h),1.834,.417,rust,10,.672,1.96);
   }
 }
}
