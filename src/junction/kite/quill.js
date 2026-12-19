import {T,v,PI,sin,cross,dir,abs,max,pow,lerp,smooth,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,skin,density,join} from '../form.js';
import {pearl,honey,lemon,rose} from '../kit.js';

export const grouse=0x540d32,claret=0x9f1135,scarlet=0xe52029,
 tangerine=0xff6028,sunset=0xff932f,butter=0xffdc65,silk=0xfff2cd,
 sea=0x006870,jewel=0x09c5bd,foam=0x6ffaff,plum=0x6c2285;

// A pair of teardrop markings, one on each face of a primary feather.
// Follow the shaft and the local twist of the vane, even on bent tips.
export function ocellus(b,at,t,size){
 const p=at(.5,t);
 const z=dir(at(.5,t-.08),at(.5,t+.08));
 const y=cross(z,dir(at(.24,t),at(.76,t))).normalize();
 const eye=new Shape();
 eye.orb(v(),1.069,.364,1.647,grouse,12,7,-.137);
 eye.orb(v(0,0,.103),.929,.431,1.442,butter,12,7,-.614);
 eye.orb(v(0,0,.23),.747,.481,1.194,sea,12,7,.639);
 eye.orb(v(0,0,.357),.528,.534,.821,jewel,10,6,-.577);
 eye.orb(v(0,0,.496),.267,.582,.497,foam,8,5,-.863);
 const m=new T.Matrix4().makeBasis(cross(y,z),y,z).setPosition(p);
 join(b,eye,m.scale(v(size,size,size)));
}

const plumage=[
 [claret,scarlet,sunset,honey],
 [scarlet,sunset,honey,lemon],
 [claret,grouse,rose,sunset],
 [grouse,sea,jewel,foam],
 [tangerine,butter,silk,pearl],
 [grouse,plum,scarlet,tangerine]
];

// Sweep each vane across a bowed shaft. Its two sides droop away from
// the ridge at different angles. A shallow chevron changes the feather
// colour near the tip, following the diagonal barbs of the fan.
export function quill(b,root,end,bow,span,style=0,detail=1){
 const along=dir(root,end);
 const wing=span.clone().addScaledVector(along,-along.dot(span));
 const across=cross(wing,along).normalize();
 if(across.dot(bow)<0)across.negate();
 const width=wing.length();
 const at=(u,t)=>{
   const side=u*2-1,absSide=abs(side);
   const lift=max(.0002,sin(PI*t));
   const curl=lift*(1-.263*side*side);
   const w=pow(lift,.537)*(.734+.524*t);
   const skew=absSide*lift*.113;
   const p=lerp(root,end,t-skew*.521).addScaledVector(bow,curl);
   p.addScaledVector(wing,w*side*(1+.12*side));
   return p.addScaledVector(across,-width*w*(.27*side*side+.052*sin(4*side+5*t)));
 };
 const [base,mid,tip,line]=plumage[style];
 const color=(u,t)=>{
   const q=abs(2*u-1),k=t-.119*sin(t*PI)*q;
   const shaft=blend(base,mid,smooth(0,.614,k));
   const vane=blend(shaft,tip,smooth(.571,.899,k));
   const trim=.513*smooth(.919,1,t)+.206*q;
   return blend(vane,line,trim);
 };
 skin(b,detail?6:4,density(detail>2?28:detail?13:7),at,color,style===3?-.253:-.387);
 if(detail){
   const path=steps(density(detail>2?28:12),t=>at(.5,t));
   tube(b,path,t=>width*(.013+.047*(1-t)),line,style===3?-.821:-.649,5);
   if(detail>1){
     for(const i of [-1,1]){
       for(let k=0;k<3;k++){
         const edge=steps(5,u=>at(.5+i*(.131+.318*u),.69+.071*k-.083*u));
         tube(b,edge,t=>width*(.027-.009*t),k?line:base,k?-.724:-.219,4);
       }
     }
   }
 }
 return at;
}
