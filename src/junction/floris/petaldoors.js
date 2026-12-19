import {v,PI,sin,cos,mix,smooth,clamp} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,tube,steps,leaf,pose} from '../form.js';
import {floor} from './carriage.js';
import {fir,fern,mint,malachite,plum,wine,peony,blush,pollen} from './botany.js';
import {gold,honey,lemon,rose,lime} from '../kit.js';

const hinge=4.982,run=2.137,rise=.603;
const incline=Math.asin(rise/run);
const ground=floor+.028-rise;
export function gangplank(x){
 return mix(floor+.028,ground,clamp((x-hinge)/(run*cos(incline))));
}

function ramp(){
 const b=new Shape();
 b.block(v(0,-.082,.5*run),3.739,.164,run,fir,.514);
 for(let i=0;i<6;i++){
   b.block(v(0,.003,.2+i*.337),3.139,.042,.157,malachite,.436);
 }
 for(const j of both){
   b.block(v(j*1.734,.012,.5*run),.194,.091,run,gold,.609);
   b.block(v(j*1.612,.033,.5*run),.091,.111,run-.097,lime,-.786);
   const p=v(j*.02,-.161,run-.096);
   const tip=v(j*1.715,-.174,.118);
   leaf(b,p,tip,v(.311*j,-.465,.264),v(.608*j,0,.291),fern,mint,.458);
 }
 b.block(v(0,-.016,run-.081),3.574,.086,.143,pollen,-.623);
 return b;
}

// The large leaf shades the opening. Its ribbed underside and three
// downlights are visible from the Express once it lifts.
function shade(){
 const b=new Shape();
 b.block(v(0,0,1.311),3.721,.299,2.671,plum,.531);
 for(const j of both){
   const path=steps(9,t=>v(j*(1.812+.164*sin(t*PI)),.078,t*2.71));
   tube(b,path,.112,gold,.641,7,true);
 }
 for(let i=-1;i<=1;i++){
   const p=v(i*.817,.098,-.071),tip=v(i*1.213,.071,i?2.557:2.963);
   const stem=leaf(b,p,tip,v(-.096*i,.687,.014),v(.936,.046,0),i?wine:peony,i?peony:blush,.437,10);
   tube(b,steps(9,stem),t=>.164-.118*t,i?rose:gold,i?-.414:.574,6);
   b.orb(tip,.114,.167,.184,honey,7,5,-.726);
   b.orb(v(i*1.011,-.157,1.944),.247,.114,.239,lemon,8,5,-.816);
 }
 return b;
}

export function leaves(train){
 const n=(train.vehicles-1)*2;
 const lower=train.batch(ramp(),n,{far:134,shadow:72,mirror:69});
 const upper=train.batch(shade(),n,{far:177,shadow:84,mirror:83});
 return (m,amount)=>{
   for(const j of both){
     const down=smooth(.163,1,amount),up=smooth(0,.844,amount);
     lower(m.clone().multiply(pose(v(j*hinge,floor+.028),j*PI*.5,mix(-PI*.5,incline,down))));
     upper(m.clone().multiply(pose(v(j*4.775,6.351),j*PI*.5,mix(PI*.5,-.235,up))));
   }
 };
}
