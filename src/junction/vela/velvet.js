import {v,TAU,PI,sin,cos,max,smooth,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,tube,skin,leaf,both,density} from '../form.js';
import {flex} from '../flex.js';
import {honey,aqua,lilac} from '../kit.js';
import {spine} from './vela.js';

export const indigo=0x353589,cloud=0xc595ff,floss=0xf0cdff,periwinkle=0x8874ff,
 plum=0x4d337d,lavender=0xbca1ff,silk=0xffe7da,
 jade=0x22bbbb,peacock=0x11759a;

// The same velvet coat runs from the haunches up the neck. Keep the
// cream patch on the throat, and reserve the darker hues for the mane.
function color(y,x,phase){
 const a=.217*sin(7.833*x+phase)+.113*cos(5.42*x-phase);
 const shadow=blend(indigo,periwinkle,smooth(-1,-.18,y));
 const scales=blend(shadow,lavender,smooth(-.34,.604,y+a*.234));
 return blend(scales,silk,smooth(.612,.813,y+.085*a));
}

export function pelt(a,h,puff=0){
 const r=max(.0001,cos(h))**.731;
 const x=r*sin(a),y=-r*cos(a),z=sin(h);
 const n=v(x,y,z).normalize();
 return v(3.726*x,3.313*y+.076*cos(h*3)+.463*z,5.711*z).addScaledVector(n,puff);
}

export function hide(){
 const b=new Shape();
 skin(b,density(48),density(29),(u,t)=>pelt(TAU*u,(t-.5)*PI),
   (u,t,p)=>color(-p.y/3.313,p.z*.332,1+3*u),.267,true);
 for(const j of both)for(let i=0;i<19;i++){
   const phase=i%2?.831:.518,h=-.956+i*.109;
   const a=j*(phase+.357+.121*cos(i*2.681));
   const p=pelt(a,h,.019);
   const r=i%2?.083:.127;
   b.orb(p,r,r,r*1.141,i%4===0?honey:i%2?floss:lilac,7,4,-.296);
 }
 return b;
}

const span=9.4;
function throat(){
 const b=new Shape();
 const radius=t=>1.428+.784*smooth(.673,0,t)+.129*smooth(.66,.979,t);
 const at=(a,t,q=0)=>v((radius(t)+q)*sin(a),(.886*radius(t)+q)*cos(a),-span*t);
 skin(b,density(39),density(38),(u,t)=>at(TAU*u,t),(u,t)=>{
   const a=TAU*u;
   return color(cos(a),t*2.196,a*.31);
 },.267,true);
 for(const j of both){
   const line=t=>j*(.823+.058*sin(16.15*t));
   const dotted=steps(27,u=>at(line(u),u,.019));
   tube(b,dotted,.041,floss,.223,6);
   for(let i=0;i<11;i++){
     const t=.136+.069*i;
     const p=at(j*(1.262+.172*cos(i*2.643)),t);
     const r=i%4===0?.227:i%2?.076:.121;
     b.orb(p,r,r,r*1.136,i%4?floss:aqua,7,5,i%4?-.29:-.612);
     if(i%2)continue;
     b.orb(at(j*1.727,t+.014),.102,.108,.179,honey,7,4,-.529);
   }
 }
 for(let i=0;i<13;i++){
   const t=.173+.061*i;
   const w=.996+.169*sin(i*2.17);
   const top=at(PI,t-.072,w*.729);
   leaf(b,at(PI,t+.049,-.089),top,v(.101,-.324,-.098),v(.327,.044,.033),
     peacock,i%3?jade:aqua,.312,7);
 }
 return b;
}

export function neck({land,view}){
 const n=24;
 const {mesh,update}=flex(throat(),view.surface,land.ground,span,n);
 return q=>{
   mesh.visible=!!q;
   if(!q)return;
   const frames=spine(q,n);
   update((s,i)=>frames[i],q.shoulder,13.472);
 };
}
