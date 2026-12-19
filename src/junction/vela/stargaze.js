import {v,PI,TAU,place,sin,cos,max,mod,smooth,windowed,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,tube,steps,skin,both} from '../form.js';
import {ink,pearl,gold,lemon,aqua} from '../kit.js';
import {indigo,plum,silk} from './velvet.js';
import {mask} from './cheeks.js';
import {child} from '../tailor.js';

function iris(){
 const b=new Shape();
 b.orb(v(0,.021),.839,.974,.418,plum,23,15,.28);
 b.orb(v(0,-.041,.069),.794,.887,.417,silk,21,13,.336);
 skin(b,24,15,(u,t)=>{
   const a=TAU*u,h=PI*(t-.5),r=cos(h);
   return v(.743*r*sin(a),.83*sin(h),.164+.424*r*cos(a));
 },(u,t,p)=>blend(0xfbbb33,0x461d56,smooth(-.72,.417,p.y)),.468,true);
 b.orb(v(0,.056,.279),.584,.697,.397,ink,23,14,.398);
 b.orb(v(-.277,.326,.591),.214,.217,.108,pearl,13,7,-.982);
 b.orb(v(.141,.483,.574),.088,.089,.059,lemon,9,5,-.989);
 b.orb(v(-.292,-.389,.545),.083,.093,.057,aqua,9,5,-.816);
 for(let i=0;i<6;i++){
   const a=i*.163+.763;
   const p=v(.594*cos(a),-.662*sin(a),.434);
   b.orb(p,.034,.041,.036,gold,7,4,-.49);
 }
 return b;
}

function brow(){
 const b=new Shape();
 tube(b,steps(14,arc(v(-.633,-.039,.064),v(-.302,.304,.094),v(.312,.292),v(.712,-.044,-.221))),
   t=>.023+.074*sin(t*PI),indigo,.282,8,true);
 return b;
}

function shut(){
 const b=new Shape();
 tube(b,steps(12,arc(v(-.716,.053,-.068),v(-.246,-.471,.069),v(.334,-.338,.071),v(.78,.172,-.118))),
   t=>.043+.061*sin(PI*t),ink,.357,8,true);
 for(let i=0;i<3;i++){
   const p=v(.289+.196*i,-.178+.099*i,-.032*i);
   const z=place(p,.216+.031*i,-.274,-.03);
   b.rod(p,z,.057,plum,7,.358,.009);
 }
 return b;
}

export function stargaze(station){
 const small={far:144,shadow:0,mirror:0};
 const eyelid=station.batch(shut(),4,small),pupil=station.batch(iris(),4,small);
 const arch=station.batch(brow(),2,small);
 return ({head,t,look,sniff,hello,wave,shake,startle})=>{
   for(const j of both)for(let k=0;k<2;k++){
     const at=t-.084*k;
     const tired=windowed(13.44,13.685,13.748,13.921,at);
     const close=windowed(15.837,15.982,16.138,16.436,at);
     const wink=windowed(.241,.471,.748,1.134,wave-k*.128)*(j<0?.327:1);
     const blink=max(tired,close,wink,windowed(.025,.115,.171,.368,mod(at-2.331,4.617)));
     const a=k?1.011:.554,h=k?.358:.143;
     const yaw=(k?.908:.46)*j;
     const scale=k?.439:1;
     const open=(1-.902*blink)*(1-.077*sniff+.088*startle);
     const roll=j*(.064+.076*sniff);
     if(blink>.819){
       const p=mask(a*j,h,.159);
       eyelid(child(head,p,yaw,-h*.646,roll,v(j*scale,scale,scale)));
     }else{
       const p=mask(a*j,h,-.076);
       const x=.039*sin(t*3.648+j)-.095*sniff;
       pupil(child(head,p,yaw+x,-h*.44+.071*sniff,roll,v(scale,scale*open,scale*(1-.471*blink))));
     }
     if(k)continue;
     const rise=.568+.068*hello+.072*startle-.047*blink;
     const p=mask(j*.584,rise,.049);
     arch(child(head,p,j*.557,-.456,j*(.169*look-.085*shake),v(j,1,1)));
   }
 };
}
