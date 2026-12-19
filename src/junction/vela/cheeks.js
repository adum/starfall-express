import {v,TAU,PI,sin,cos,abs,smooth,max,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,pose,skin,leaf,join,tube,both,density} from '../form.js';
import {aqua,lemon,honey,pearl} from '../kit.js';
import {cloud,floss,silk,indigo,lavender,periwinkle} from './velvet.js';

// Coordinates on Vela's head. Use the same surface for the light mask,
// freckles, secondary eyes and the embroidered forehead marks.
export function mask(a,b,h=0){
 const rise=sin(b),r=max(.00001,cos(b))**.896;
 const x=r*sin(a),z=r*cos(a);
 const p=v(x*(3.258-.277*rise-.244*z),.254+2.782*rise-.391*z,2.488*z);
 return p.addScaledVector(v(.777*x,rise,z).normalize(),h);
}

function shade(u,t,p){
 const a=TAU*(u-.5),b=PI*(t-.5);
 const ear=smooth(.34,1.517,abs(a));
 const edge=blend(indigo,periwinkle,smooth(-2.14,-.344,p.y));
 const cheek=blend(edge,cloud,smooth(-.42,.559,b+.439*cos(a))*.764);
 const taper=1-smooth(.917,1.91,abs(a));
 const frame=.853-.313*smooth(.13,.681,abs(a))+.061*cos(9.407*a);
 const arch=smooth(frame+.097,frame-.118,b);
 const eye=blend(cheek,lavender,.891*taper*arch);
 const blaze=1-smooth(.14,.631,abs(a)+.387*max(0,b-.046));
 const face=blend(eye,floss,(.612*blaze+.243)*taper*arch);
 return blend(face,silk,taper*smooth(.018,-.431,b+.13*ear));
}

export function cheeks(){
 const b=new Shape();
 skin(b,density(66),density(36),(u,t)=>mask(TAU*(u-.5),PI*(t-.5)),shade,.247,true);
 // Soft spots sit just over the cheekbone, below the glowing lash.
 for(const j of both){
   const yaw=j*.799;
   const patch=new Shape();
   patch.orb(v(),.556,.236,.074,0xfe90bf,18,8,.273);
   for(let i=0;i<4;i++){
     const p=v((i-1.5)*.214,.053*cos(2.381*i),.069);
     patch.orb(p,.064,.058,.049,silk,8,4,-.491);
   }
   join(b,patch,pose(mask(j*.846,-.268,.031),yaw,.092,j*.151));
   for(let i=0;i<5;i++){
     const p=mask(j*(1.068+i*.114),-.118+.207*sin(i*.536),.033);
     const r=i%2?.069:.116;
     b.orb(p,r,r,r,i%2?lemon:floss,9,5,-.518);
   }
 }
 return b;
}

export function fringe(){
 const b=new Shape();
 for(let i=-3;i<=3;i++){
   const a=i*.261;
   const p=mask(a,1.318,-.219);
   const z=mask(a*.947-.109,.838+.054*cos(i*2.76),.112);
   const bend=v(.293,.549,.463);
   const across=v(.615*cos(a),-.078,-.394*sin(a));
   const at=leaf(b,p,z,bend,across,indigo,i%2?periwinkle:floss,.344,12);
   tube(b,steps(8,t=>at(.18+.752*t)),t=>.083-.07*t,i%2?aqua:lavender,-.493,6);
 }
 // A four-point marking, with droplets descending towards the nose.
 skin(b,32,7,(u,t)=>{
   const a=TAU*u,r=(.0001+.367*t)/(1+1.632*abs(sin(2*a)));
   return mask(r*sin(a),.62+r*cos(a),.061);
 },lemon,-.851,true);
 for(const j of both){
   for(let i=0;i<3;i++){
     const r=.087-.013*i;
     b.orb(mask((.279+.14*i)*j,.69+.088*i,.062),r,r,r,i?pearl:honey,8,5,-.753);
   }
 }
 return b;
}
