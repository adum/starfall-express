import {v,TAU,sin,cos,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,arc,leaf} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {marine,pearl,gold,honey,lemon,rose} from '../kit.js';
import {smile} from '../face.js';

export function carapace(){
 const b=new Shape();
 b.orb(v(0,0,-.073),1.387,.586,1.593,hide,16,9,.319,true,.793);
 b.orb(v(0,.15,-.113),1.47,.473,1.647,coat,17,8,.423);
 for(let i=0;i<11;i++){
   const a=i*TAU/11;
   const p=v(1.394*sin(a),.137,1.602*cos(a)-.146);
   b.rod(p,place(p,.161*sin(a),0,.161*cos(a)),.207,i%2?hide:trim,6,.563,.129,false);
 }
 b.orb(v(0,.169,1.378),.512,.483,.574,hide,12,6,.417);
 b.orb(v(0,.263,1.394),.561,.174,.621,gold,12,5,.493);
 const tip=v(0,.523,-1.961);
 tube(b,steps(6,arc(v(0,.01,-1.061),v(0,-.349,-1.832),v(0,.017,-2.281),tip)),
   u=>.291-.193*u,hide,.389,7);
 b.orb(tip,.171,.19,.174,trim,9,5,-.574);
 return b;
}

export function skull(){
 const b=new Shape();
 b.orb(v(),.849,.593,.727,hide,15,9,.342);
 b.orb(v(0,-.182,.239),.707,.384,.639,0xffe6ac,14,7,.32);
 smile(b,v(0,-.239,.873),.577,.079,.058,.042);
 for(const j of both){
   const p=v(j*.426,.113,.521);
   b.orb(p,.307,.321,.236,honey,10,6,.331);
   b.orb(place(p,.183*j,-.234,.017),.117,.063,.058,rose,8,4,.429);
   for(let i=0;i<3;i++){
     const a=v(j*.657,.013-i*.027,-.031);
     const end=place(a,(.572-i*.057)*j,.211-.22*i,-.282);
     leaf(b,a,end,v(.039*j,.157,.094),v(.052,.126,.037),trim,tint(trim,.677),.416,4);
   }
   b.orb(v(j*.153,-.061,.806),.047,.054,.047,marine,6,4,.395);
 }
 b.rod(v(0,.281,.649),v(0,.593,.734),.174,coat,6,.718,.026,false);
 return b;
}

// Each prong has a luminous tip. The branching antlers read as much
// larger antennae than the six fins under the cheeks.
export function antler(){
 const b=new Shape();
 const path=[v(),v(.243,.374,-.051),v(.377,.67,-.127),v(.313,.881,-.116)];
 for(let j=0;j<3;j++)b.rod(path[j],path[j+1],.109-.021*j,gold,7,.632,.089-.019*j);
 for(let j=1;j<3;j++){
   const p=path[j],tip=place(p,.243,.16,.033);
   b.rod(p,tip,.066,gold,6,.614,.043);
   b.orb(tip,.094,.089,.091,lemon,7,4,-.784);
 }
 b.orb(path[3],.109,.123,.112,trim,7,5,-.711);
 return b;
}

export function leg(){
 const b=new Shape();
 b.rod(v(),v(0,0,1),.276,hide,9,.474,.201);
 b.rod(v(0,0,.568),v(0,0,.726),.265,coat,9,.462,.247);
 b.rod(v(0,0,.746),v(0,0,.829),.247,trim,9,.581,.229);
 return b;
}
export function foot(){
 const b=new Shape();
 b.orb(v(0,.022),.288,.24,.306,tint(hide,.883),10,6,.423);
 for(let j=-1;j<=1;j++){
   const p=v(j*.146,-.081,.178-.049*j*j);
   b.rod(p,place(p,.031*j,-.103,.191),.099,pearl,7,.51,.024);
 }
 return b;
}
