import {v,TAU,sin,cos,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,steps,tube,lathe,leaf} from '../form.js';
import {lemon,honey,gold,copper,coral,rose,berry,marine,aqua} from '../kit.js';
import {jade,plum,floss,peacock} from './velvet.js';

export const hook=v(4.631,4.414,.867);
export const horns=[v(2.179,5.166,-.849),v(3.416,5.582,-.093),v(4.789,5.163,.816)];
export function beam(){
 const b=new Shape();
 const root=v(1.391,1.929,-.83);
 const path=arc(root,v(2.176,4.283,-.654),v(3.537,2.922,.68),hook);
 tube(b,steps(18,path),t=>.35-.247*t,plum,.382,11);
 for(let i=0;i<4;i++){
   const p=path(.073+.047*i);
   b.rod(p,path(.095+.047*i),.384-.012*i,i===2?jade:gold,11,.711,.364-.011*i);
 }
 for(let i=0;i<horns.length;i++){
   const base=path([.316,.6,.937][i]),top=horns[i];
   const a=arc(base,place(base,-.474,.73,.017),place(top,.421,-.637,-.334),top);
   tube(b,steps(10,a),t=>.191-.148*t,peacock,.38,9);
   for(let k=0;k<2;k++){
     const t=.669+k*.096;
     b.rod(a(t),a(t+.064),.121-.014*k,gold,9,.632,.112-.013*k);
   }
   const r=i===1?.226:.171;
   b.orb(top,r,r*1.333,r,i===1?honey:aqua,10,6,-.769);
   if(i<2){
     const z=place(a(.548),-.617,.437,-.151);
     leaf(b,a(.39),z,v(-.14,-.014,.116),v(-.193,-.128,.046),peacock,aqua,.458,7);
   }
 }
 for(let i=0;i<10;i++){
   const t=.265+.071*i;
   const p=place(path(t),-.021,-.109,.186);
   b.orb(p,.073,.083,.071,i%2?coral:honey,8,5,-.617);
 }
 b.orb(hook,.176,.178,.174,gold,11,7,.633);
 b.hoop(hook,v(0,0,1),.219,.059,gold,13,5,.693);
 return b;
}

export const wick=-1.316;
export function lamp(){
 const b=new Shape();
 b.cyl(v(0,-.392),.033,.833,marine,7,.511);
 for(let i=0;i<3;i++){
   const y=-.257-.162*i;
   b.orb(v(0,y),.069,.071,.065,i===1?aqua:honey,7,5,-.687);
 }
 lathe(b,v(0,wick),[
   [-.672,.009],[-.62,.181,copper],[-.542,.257,gold],
   [-.493,.283,berry],[-.36,.415,coral,-.769],[-.142,.502,rose,-.771],
   [.069,.531,floss,-.847],[.25,.491,lemon,-.877],[.42,.346,honey,-.913],
   [.493,.269,coral,-.777],[.586,.347,marine],[.619,.368,gold],[.658,.136,marine],
   [.743,.083,gold],[.74,.006,gold]
 ],18);
 for(let i=0;i<7;i++){
   const a=i*TAU/7;
   const at=(h,r)=>v(r*sin(a),wick+h,r*cos(a));
   tube(b,steps(8,arc(at(-.563,.197),at(-.288,.667),at(.287,.689),at(.491,.279))),.024,copper,.629,5);
 }
 b.cyl(v(0,wick-.84),.052,.413,gold,7,.531);
 b.orb(v(0,wick-.953),.107,.129,.109,aqua,9,5,-.694);
 for(let i=-1;i<=1;i++){
   const end=v(.141*i,wick-1.291-.168*(1-i*i),.062*i);
   b.rod(v(0,wick-.927),end,.036,rose,7,.392,.067);
 }
 return b;
}
