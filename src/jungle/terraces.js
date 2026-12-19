import {v,sin,cos,rng,tint,place} from '../math.js';
import {Shape} from '../shape.js';
import {stone,sand,lotus} from './carving.js';
import {bough,crown} from './roots.js';

// An inset doorway between two square piers. Reuse the same stonework up
// the five terraces, letting the trees hide some of the surviving bays.
function gallery(){
 const b=new Shape();
 b.block(v(0,3.86,.113),5.17,6.77,.44,0x282e26,.048);
 for(const side of [-1,1]){
   const x=side*3.021;
   b.block(v(x,3.67,.39),1.27,7.37,1.713,0xa99167,stone);
   b.cyl(v(side*1.974,3.17,.892),.391,6.38,sand,7,stone,.318);
   for(let i=0;i<3;i++){
     const w=1.337+.336*i;
     b.block(v(x,6.119+i*.573,.613),w,.526,w,sand,stone);
     b.block(v(x,1.242-i*.433,.613),w,.44,w,0x887246,stone);
   }
 }
 for(let i=0;i<3;i++){
   b.block(v(0,6.19+i*.63,.596),4.716+.674*i,.66,1.129+i*.659,tint(sand,i===1?.72:.92),stone);
 }
 lotus(b,v(0,6.889,1.609),.882);
 return b;
}
function bud(){
 const b=new Shape();
 b.block(v(0,.919),2.637,1.78,2.612,sand,stone);
 b.block(v(0,1.849),3.217,.547,3.172,0xbba37a,stone);
 b.cyl(v(0,2.826),1.387,1.497,sand,8,stone,.697);
 b.cyl(v(0,4.349),.836,2.167,sand,8,stone,.022);
 return b;
}
export function* terraces(land,at,yaw){
 const r=rng(land.seed+4402),{spray,flush}=land.garden;
 for(let j=0;j<5;j++){
   const b=new Shape(),base=j*8.86-3,depth=151+6*j;
   const width=206-32*j;
   for(const k of [-1,1]){
     for(let x=15.148;x<width*.5-2;x+=7.44){
       const p=at(k*x,base,-depth);
       if(r()>.123)land.put('cloister',gallery,p,1,yaw);
       if(r()<.379)land.put('lotus bud',bud,at(k*x,base+8.95,-depth),r(.763,1.133),yaw);
       if(r()<.413)continue;
       const h=r(2.916,9.084);
       spray('arum',at(k*x,base+7.718,-depth+1.145),r(4,9.276),r(4.319,7.425),yaw,.933,1.296);
       for(let a=0;a<4;a++){
         const x1=x+r(-3.339,3.695);
         const drop=h*r(.466,1);
         spray(a%2?'creeper':'liana',at(k*x1,base+9.114-drop,-depth+2.137),r(1.912,4.85),drop,yaw,r(.713,1.12));
       }
     }
   }
   // Each flight projects far enough over the landing below it to leave
   // the shadow of a narrow step visible even from the second archway.
   const flight=12.738-1.155*j,front=124+j*10.331;
   for(let i=0;i<16;i++){
     const h=(i+1)*8.86/16,z=front+i*.587;
     b.block(v(0,base+h*.5,-(z+depth+1)*.5),flight*2,h,depth+2-z,tint(sand,i%2?.781:1.086),stone);
   }
   for(const k of [-1,1]){
     const x=k*flight;
     const foot=v(x,base+.62,-front),top=v(x,base+9.47,-front-9.28);
     b.bar(foot,top,1.684,2.86,0xa28c68,stone);
     b.rod(place(foot,0,1.657,0),place(top,0,1.657,0),.542,sand,8,stone);
     land.put('lotus bud',bud,at(x,base+8.475,-front-9.48),1.177,yaw);
   }
   const steps=b.mesh(land.view.surface,land.ground);
   steps.position.copy(at(0,0,0));steps.rotation.y=yaw;
   flush();yield;
 }
 const b=new Shape();
 for(const [x,j] of [[-72,1],[59,1],[41,3],[-32,2],[-51,2],[91,0]]){
   const depth=151+6*j;
   const p=at(x,8.86*j+5.33,-depth);
   const tip=place(p,r(-11,9),r(16,29),3.711);
   bough(b,[p,place(p,2,9.16,0),tip],[3.141,2.22,.647],0x897148,9,3);
   crown(land,tip,16,r);
   for(let i=0;i<7;i++){
     const u=at(x+r(-7,7),-2.622,-150+r(5,14));
     const lip=place(p,3*sin(i*2.72),-.711,2.58+cos(i));
     bough(b,[place(p,1,5,0),lip,place(lip,1,-3.949,1.188),u],[1.27,.859,.746,.264],0x998855,6);
   }
 }
 b.mesh(land.view.surface,land.ground);
 flush();yield;
}
