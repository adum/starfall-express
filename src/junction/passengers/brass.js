import {v,PI,sin,cos,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {lathe,steps,tube,arc,both} from '../form.js';
import {coat,hide,trim} from '../palette.js';
import {ink,pearl,gold,copper,honey,rose} from '../kit.js';

export function cheeks(){
 const b=new Shape();
 b.orb(v(),.939,.841,.721,hide,15,10,.342,true,.743);
 b.orb(v(0,-.174,.369),.681,.536,.407,hide,11,7,.362);
 for(const j of both){
   b.orb(v(.444*j,.202,.561),.268,.324,.167,pearl,10,6,.381);
   b.orb(v(.549*j,-.123,.533),.16,.085,.079,rose,8,4,-.571);
   for(let i=0;i<3;i++){
     const p=v(j*(.197+.173*i),.481-.044*i,.575-.061*i);
     b.orb(p,.054,.072,.062,trim,6,4,-.792);
   }
   const tusk=arc(v(j*.52,-.293,.395),v(j*.831,-.553,.739),
     v(j*.851,-.157,.954),v(j*.799,.039,.934));
   tube(b,steps(8,tusk),t=>.143-.142*t,0xfff5be,.473,7,true);
 }
 // A plume of tiny organ pipes. The tall one is in the middle.
 for(let i=-2;i<=2;i++){
   const p=(y)=>v(i*.164,y-.033*i*i,-.161);
   const h=1.137-.07*Math.abs(i);
   b.rod(p(.557),p(h),.081,gold,7,.718);
   b.rod(p(h-.132),p(h),.119,coat,7,.442,.093);
   b.orb(p(h),.097,.097,.097,trim,7,4,-.691);
 }
 return b;
}
export function ear(){
 const b=new Shape();
 // Pleated radial fan. Each brass spoke breaks beyond the membrane.
 const at=(i,u)=>{
   const a=-1.199+2.449*i/10;
   const r=u*(.931+.057*cos(9*a));
   return v(r*cos(a),r*sin(a),.066*sin(u*PI)+u*(.043*cos(i*PI)-.213));
 };
 for(let i=0;i<10;i++){
   const a=at(i,.78),b0=at(i+1,.78);
   b.tri(v(),a,b0,i%2?hide:tint(hide,.81),.437);
   b.quad(a,at(i,1),at(i+1,1),b0,i%2?coat:tint(coat,.71),.514);
   if(i%2)continue;
   const tip=at(i,1.029);
   b.rod(v(),tip,.041,gold,5,.557,.017,true,false);
   b.orb(tip,.047,.059,.052,trim,5,3,-.644);
 }
 return b;
}

export function trunk(){
 const b=new Shape(),path=arc(v(),v(0,-.599,.196),v(0,-.765,.459),v(0,-.514,.706));
 tube(b,steps(11,path),t=>.239-.092*t,hide,.486,10);
 for(const u of [.257,.482,.679,.913]){
   const p=path(u),n=path(u+.033).sub(p);
   b.hoop(p,n,.245-u*.093,.029,u===.679?trim:gold,11,5,.631);
 }
 for(const j of both){
   const p=(x)=>v(j*x,-.426,.316);
   b.rod(p(0),p(.34),.098,copper,9,.545);
   b.rod(p(.181),p(.322),.122,gold,9,.661);
 }
 return b;
}
export function flare(){
 const b=new Shape();
 lathe(b,v(),[
   [-.114,.174],[-.012,.194,coat],[.074,.198,gold,.626],
   [.221,.219,copper,.631],[.332,.324,gold,.668],
   [.361,.38,trim,-.386],[.423,.41,gold,.632],
   [.457,.373,honey,.581],[.346,.243,copper,.425],
   [.213,.164,0x932942],[.042,.103,0x471b40],[.037,.001,ink]
 ],16);
 return b;
}
