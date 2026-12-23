import {T,v,PI,sin,cos,orient,cross,dir,max,windowed,place,rng} from '../math.js';
import {Shape} from '../shape.js';
import {section,hide} from './body.js';

function socket(parent,mat,side,small){
 const z=-49.41;
 const profile=section(z);
 const angle=side*Math.acos((2*(profile[4]+5.76)-profile[1]-profile[2])/(profile[1]-profile[2]));
 const p=hide(profile,angle);
 const dx=dir(hide(section(z-.1),angle),hide(section(z+.1),angle));
 const dy=dir(hide(profile,angle-.005),hide(profile,angle+.005));
 const eye=new T.Group();
 orient(eye,p,cross(dx,dy).normalize().negate());
 parent.add(eye);
 eye.scale.setScalar(small?1.264:1);
 const socket=new Shape();
 const dark=0x071128,teal=0x117080;
 const size=small?13:30;
 // Tapered shelf of skin above the eye.
 for(let j=0;j<18;j++){
   const point=t=>v(3.12*(t-.5)*2,1.39+1.03*sin(t*PI)+side*.216*(1-2*t),.117-.418*(2*t-1)**2);
   const radius=t=>.023+.295*sin(t*PI);
   socket.rod(point(j/18),point((j+1)/18),radius(j/18),teal,7,.23,radius((j+1)/18),true,false);
 }
 socket.orb(v(0,0,-.242),2.857,.133,.403,dark,16,6,.06);
 socket.mesh(mat,eye);

 const open=new T.Group();eye.add(open);
 const rim=new Shape();
 rim.orb(v(0,0,-.361),2.85,2.378,.895,0x113252,size,10,.33);
 rim.orb(v(0,0,-.068),2.449,2.173,.876,0x061328,size,12,.29);
 rim.orb(v(0,0,.372),2.111,1.894,.791,0xffe1a0,size,12,.17);
 rim.orb(v(0,0,.634),1.86,1.803,.687,0xae461d,size,11,.27);
 rim.orb(v(0,-.103,.782),1.761,1.669,.723,0xfc9737,size,12,-.31);
 rim.mesh(mat,open);
 const iris=new Shape();
 iris.orb(v(),1.337,1.417,.485,0x03091a,size,11,.23);
 iris.orb(v(side*.56,.654,.39),.444,.429,.147,0xfffdeb,12,8,-.99);
 iris.orb(v(-side*.672,-.491,.418),.187,.213,.072,0x91eaff,9,7,-.93);
 const pupil=iris.mesh(mat,open);
 return (t,smile)=>{
   let blink=0;
   for(const at of [2.41,8.28,14.43,17.98,22.23])blink=max(blink,windowed(at,at+.121,at+.186,at+.394,t));
   open.scale.y=1-.972*blink-.117*smile;
   open.scale.z=1-.89*blink;
   pupil.position.set(side*(-.26+.33*sin(.496*t)),.08+.154*cos(t*.86)+smile*.19,1.22);
 };
}

export function face(parent,mat,small=false){
 const b=new Shape(),eyes=[];
 const rand=rng(812);
 for(const side of [-1,1]){
   eyes.push(socket(parent,mat,side,small));
   // Rounded tubercles along the upper jaw, in three broken rows.
   for(let j=0;j<(small?1:3);j++){
     for(let i=0;i<12;i++){
       const z=-78+i*1.84+j*1.67+rand(-.28,.28);
       const angle=side*(1.001-.342*j+rand(-.025,.025));
       const r=rand(.27,.554)*(1.12-j*.105);
       const p=hide(section(z),angle,-r*.42);
       b.orb(p,r,r,r*1.29,rand.pick([0x258e9d,0x226877,0x268996]),8,5,.31);
       if(i%5===1)b.orb(hide(section(z),angle,r*.44),r*.4,r*.4,r*.5,0x98ffeb,6,5,-.43);
     }
   }
   if(!small){
     const a=hide(section(-53.8),side*.048,.063);
     b.orb(a,.791,.237,1.394,0x127487,13,7,.36);
     b.orb(place(a,0,.178,0),.481,.143,1.039,0x091d32,11,6,.17);
   }
 }
 b.mesh(mat,parent);
 return (t,w)=>{for(const update of eyes)update(t,w)};
}
