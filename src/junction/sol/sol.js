import {v,PI,TAU,sin,cos,axisZ,mix,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,arc,leaf,skin,lathe} from '../form.js';
import {smile} from '../face.js';
import {badge} from '../type.js';
import {gold,honey,lemon,ink,marine,cobalt,aqua,pearl,rose,violet} from '../kit.js';
import {sunset,amber,nectar,fur,velvet} from './conductor.js';

export function face(){
 const b=new Shape();
 // A softly squared, heart-shaped mask. Warm scales show through
 // around the mouth and below the two pairs of side whiskers.
 const at=(s,t)=>{
   const a=TAU*s,k=PI*(t-.5),r=Math.max(.001,cos(k))**.811;
   const cheeks=1-.156*sin(k)**2-.036*sin(k);
   return v(2.476*r*sin(a)*cheeks,1.848*sin(k),1.765*r*cos(a));
 };
 skin(b,40,22,at,(s,t,p)=>{
   const shadow=blend(0xff5711,amber,.427+.573*sin(PI*t));
   const cream=Math.max(0,Math.min(1,.636-p.y*.816-.194*p.x*p.x-.83*(1.64-p.z)));
   return blend(shadow,fur,cream);
 },.296,true);
 for(const j of both){
   for(let i=0;i<3;i++){
     const x=j*(2.167-i*.121),y=-.091-.274*i;
     leaf(b,v(x*.874,y,.396),v((2.831-i*.303)*j,y+.413-.296*i,.177),
       v(.466*j,-.123,.338),v(.089*j,.421,.07),sunset,nectar,.326,8);
   }
   const cheek=v(j*1.534,-.401,1.378);
   b.orb(cheek,.409,.251,.166,0xff7052,15,8,.257);
   for(let i=0;i<3;i++){
     const q=place(cheek,j*(i-1)*.19,i===1?.078:-.031,.16);
     b.orb(q,.047,.049,.029,fur,7,4,-.522);
   }
   // Tiny cleft at the top of the grin.
   b.orb(v(j*.122,-.387,1.671),.181,.14,.131,nectar,10,6,.249);
 }
 return b;
}

// Draw a star in each pupil, then articulate the whole lid and
// catchlight together. An eyelid can close without squashing the face.
export function sunEye(){
 const b=new Shape();
 b.orb(v(0,.018,-.039),.683,.816,.39,0x9f441a,20,13,.282);
 b.orb(v(0,-.023),.641,.767,.396,fur,20,12,.336);
 b.orb(v(.004,.021,.152),.581,.698,.381,0x311957,19,11,.322);
 b.orb(v(0,-.029,.237),.514,.616,.339,violet,19,12,.41);
 b.orb(v(.004,.072,.281),.476,.534,.371,ink,19,12,.396);
 const p=v(-.224,.317,.565);
 b.orb(p,.181,.196,.112,pearl,12,7,-.992);
 b.orb(v(.181,.362,.589),.071,.079,.066,honey,8,5,-.894);
 b.orb(v(-.269,-.27,.53),.058,.054,.04,aqua,8,4,-.926);
 for(let i=0;i<4;i++){
   const q=(k,r)=>v(.208+r*cos(k),-.197+r*sin(k),.629),a=i*PI*.5;
   b.quad(q(0,0),q(a-.785,.063),q(a,.157),q(a+.785,.063),lemon,-.958);
 }
 return b;
}

export function laughter(){
 const b=new Shape();
 const bottom=s=>-.541*(1-s*s)**.824;
 const at=(u,t)=>{
   const s=2*u-1;
   return v(s*.582,mix(bottom(s),-.054*(1-s*s),t),.042-.069*s*s);
 };
 skin(b,18,3,at,0x470e33,.283);
 skin(b,15,3,(u,t)=>{
   const s=.691*(u-.5)*2;
   return v(s*.582,bottom(s)+.179*t*sin(PI*u),.061-.071*s*s);
 },rose,.247);
 smile(b,v(0,-.033,.05),1.169,.046,.062,.044,0x711d32);
 return b;
}

export function brow(){
 const b=new Shape();
 tube(b,steps(11,arc(v(-.371,-.121,.083),v(-.181,.106,.121),v(.264,.154,.017),v(.474,-.091,-.19))),
   t=>.044+.057*sin(PI*t),0x72252b,.372,7,true);
 return b;
}

export function closed(){
 const b=new Shape();
 tube(b,steps(14,arc(v(-.536,-.076,-.058),v(-.229,.298,.078),v(.243,.259,.086),v(.553,-.086,-.085))),
   t=>.046+.057*sin(PI*t),ink,.253,8,true);
 return b;
}

export function cap(){
 const b=new Shape();
 lathe(b,v(),[
   [-.362,.201],[-.303,1.308,ink],[-.141,1.336,marine],
   [-.071,1.361,gold],[.247,1.489,cobalt],[.277,1.521,aqua,-.781],
   [.311,1.636,marine],[.439,1.736,marine],[.519,1.711,gold],
   [.617,1.576,cobalt],[.746,1.24,cobalt],[.827,.562,cobalt],[.843,0,marine]
 ],32);
 // Crescent-shaped visor below the crossing emblem.
 const edge=(s,t)=>{
   const a=s*PI-PI*.5;
   const r=1.312+.728*t*cos(a)**.873;
   return v(sin(a)*r,-.108-.266*t*cos(a),cos(a)*r);
 };
 skin(b,23,5,edge,marine,.55);
 tube(b,steps(25,u=>edge(u,1)),.063,gold,.83,7);
 const p=v(0,.237,1.688);
 b.rod(place(p,0,0,-.519),p,.456,gold,18,.718);
 b.rod(p,place(p,0,0,.047),.382,velvet,18,.574);
 badge(b,place(p,0,0,.065),.355,honey,aqua);
 for(const j of both){
   for(let i=0;i<3;i++){
     const a=v(j*.394,.241-i*.123,1.601);
     const z=v(j*(1.234-.236*i),.372-i*.153,1.126+i*.101);
     b.bar(a,z,.103,.113,i===0?lemon:gold,.741,axisZ);
   }
 }
 return b;
}
