import {v,axisZ,PI,sin,cos,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,terrace,lathe,leaf,tile,tube,steps} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {pearl,gold,marine,ink,coral,honey,lemon} from '../kit.js';
import {smile} from '../face.js';
import {emblem} from '../symbols.js';

export function coatTails(){
 const b=new Shape();
 lathe(b,v(),[[-.136,.09],[-.163,.619,coat],[.043,.627,tint(coat,.781)],
   [.181,.554,coat],[.267,.511,gold],[.798,.561,coat],[.898,.346,coat]],11);
 for(const j of both){
   leaf(b,v(j*.188,.711,-.267),v(j*.484,-.989,-.723),v(.091*j,.031,-.197),
     v(.316,0,.12*j),tint(coat,.741),coat,.371,5);
   b.bar(v(j*.35,.774,.366),v(0,.491,.527),.131,.121,trim,.457,axisZ);
 }
 b.rod(v(0,.614,.483),v(0,.614,.588),.132,gold,8,.718);
 b.rod(v(0,.614,.572),v(0,.614,.631),.084,lemon,8,-.857);
 b.cyl(v(0,.949),.316,.462,hide,10,.456);
 b.orb(v(0,.908),.647,.209,.604,trim,12,5,.453);
 b.orb(v(-.351,.914,.366),.254,.149,.233,trim,8,5,.536);
 return b;
}

export function brow(){
 const b=new Shape();
 b.orb(v(),1.081,.522,.761,hide,15,9,.406);
 b.orb(v(0,-.134,.319),.786,.342,.522,0xffecc4,13,7,.336);
 smile(b,v(0,-.186,.851),.763,.117,.064,.043);
 for(const j of both){
   b.orb(v(j*.681,-.149,.577),.167,.094,.096,coral,7,4,-.367);
   for(let i=0;i<2;i++){
     const p=v(j*.864,.049-i*.123,.064);
     const end=place(p,j*(.53-.085*i),.28-i*.249,-.316);
     leaf(b,p,end,v(.053*j,.033,.133),v(.022,.091,.033),trim,tint(trim,.774),.268,5);
   }
 }
 return b;
}

export function stalk(){
 const b=new Shape();
 b.cyl(v(0,.246),.105,.583,hide,8,.431,.123);
 b.orb(v(0,.576),.398,.422,.361,trim,11,7,.589);
 b.orb(v(0,.598,.159),.348,.372,.279,pearl,11,7,.39);
 return b;
}

// The upper and lower leg run from z=0 to 1. Their world lengths are
// the lengths of the two links in the walking rig.
export function leg(upper){
 const b=new Shape();
 b.rod(v(),v(0,0,1),upper?.173:.128,upper?coat:hide,8,.419,upper?.117:.097);
 if(upper){
   b.rod(v(0,0,.703),v(0,0,.841),.153,gold,9,.531);
   b.orb(v(0,0,.993),.169,.169,.188,trim,8,5,.58);
 }else{
   b.rod(v(0,0,.636),v(0,0,1.114),.195,marine,8,.449,.203);
   b.rod(v(0,0,.599),v(0,0,.709),.219,gold,8,.588);
 }
 return b;
}
export function shoe(){
 const b=new Shape();
 terrace(b,v(0,0,.131),.557,.894,.249,[[-.214,.042,ink],[-.153,0,marine],[-.058,.013,trim]],3);
 b.orb(v(0,-.006,.064),.267,.183,.344,marine,11,5,.591);
 b.orb(v(0,-.013,.358),.234,.137,.212,trim,9,5,.544);
 return b;
}

export function sleeve(upper){
 const b=new Shape();
 if(upper){
   b.orb(v(),.207,.214,.197,coat,8,5,.431);
   b.cyl(v(0,-.303),.113,.607,tint(coat,.832),7,.426,.161);
 }else{
   b.orb(v(),.141,.134,.141,gold,7,4,.633);
   b.cyl(v(0,-.167),.153,.399,coat,8,.46,.12);
   b.cyl(v(0,-.392),.158,.082,gold,8,.636);
   b.orb(v(0,-.538),.201,.204,.173,hide,9,5,.479);
   for(let i=-1;i<=1;i++)b.orb(v(.124*i,-.668,.011),.083,.161,.088,hide,6,4,.429);
 }
 return b;
}

export function briefcase(){
 const b=new Shape();
 const p=v(0,-.303);
 for(const [x,w,h,l,c] of [[0,.534,.772,1.113,coat],[.026,.461,.663,1.139,trim]]){
   tile(b,place(p,.262+x,0,0),l,h,w,.106,c,.506,PI*.5,2);
 }
 tube(b,steps(7,t=>v(0,.078+.233*sin(PI*t),.23*cos(PI*t))),.059,marine,.438,6);
 for(const j of both)b.block(v(0,-.319,j*.376),.594,.782,.078,gold,.529);
 const patch=new Shape();
 tile(patch,v(0,0,.032),.537,.523,.094,.097,marine,.412,0,2);
 emblem(patch,'hive',v(0,0,.071),.213,honey);
 for(const j of both)b.add(patch,v(.301*j,-.303),1,j*PI*.5);
 b.add(patch,v(0,-.311,.568),.692);
 return b;
}
