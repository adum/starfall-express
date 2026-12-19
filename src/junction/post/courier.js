import {v,place,max,mod,sin,cos,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,join,leaf,tube,steps,both,lathe,arc} from '../form.js';
import {marine,gold,lemon,honey,coral,ocean} from '../kit.js';
import {scarlet,vanilla,burgundy} from './dispatch.js';
import {smile,jewel} from '../face.js';
import {envelope} from './postroom.js';
import {airmail} from './airmail.js';

export const mint=0x42f6c9,sea=0x0daeb5,suit=0x235bb2;
const muzzle=0xe1fff1;
export function rabbit(){
 const b=new Shape();
 b.orb(v(),1.016,.802,.854,mint,19,12,.368,true,.854);
 for(const k of both){
   const p=v(k*.398,.073,.741);
   b.orb(place(p,.181*k,-.33,-.201),.334,.21,.154,coral,10,6,.52);
   b.orb(place(p,-.237*k,-.261,.061),.292,.227,.177,muzzle,11,7,.372);
   b.hoop(p,v(.272*k,.14,1),.332,.063,gold,18,6,.661);
   b.rod(v(k*.637,.047,.662),v(k*.988,.051,.183),.057,ocean,7,.616);
   for(let i=0;i<2;i++){
     const a=v(k*.612,-.199-.113*i,.648),z=v(k*1.082,-.167-i*.218,.557);
     b.rod(a,z,.026,muzzle,6,-.624,.011);
   }
 }
 b.rod(v(-.12,.136,.91),v(.12,.136,.91),.062,gold,7,.617);
 b.orb(v(0,-.144,.948),.119,.074,.071,burgundy,10,5,.451);
 smile(b,v(0,-.311,.941),.359,.069,.062,.032);
 // A peaked cap with a brass winged stamp on the front.
 const hat=new Shape();
 lathe(hat,v(),[[0,.507],[.106,.691,marine],[.183,.698,gold],[.344,.854,scarlet],
   [.439,.726,scarlet],[.497,.421,scarlet],[.51,.001,scarlet]],16);
 hat.orb(v(0,.028,.524),.766,.078,.589,marine,15,6,.39);
 envelope(hat,v(0,.292,.803),.171);
 join(b,hat,pose(v(.058,.548,-.102),.108,-.111,-.117));
 return b;
}

// Long webbed ears trail behind the mail train like four ribbons.
// Two of them carry the signal colours of the sorting rooms.
export function ears(){
 const b=new Shape();
 const tip=v(.789,.66,-1.12),side=v(.107,-.316,-.092),curl=v(.14,.128,.191);
 const path=leaf(b,v(),tip,curl,side,sea,mint);
 tube(b,steps(8,path),t=>.048-.027*t,honey,-.572,5);
 leaf(b,v(.024,.041,.039),place(tip,-.053,-.069,.226),v(.185,.142,.23),
   v(.06,-.164,-.073),coral,vanilla,.458);
 b.orb(tip,.122,.116,.121,lemon,8,5,-.743);
 return b;
}

export function gauntlet(b,p){
 b.orb(p,.251,.243,.211,vanilla,10,6,.409);
 for(let i=-1;i<=1;i++)b.orb(place(p,i*.138,.142,.066),.101,.147,.121,muzzle,7,4,.307);
}
function consoleSeat(){
 const b=new Shape();
 b.orb(v(0,2.62,-.471),.718,.873,.646,suit,16,9,.524);
 b.orb(v(0,2.994,-.436),.769,.212,.653,scarlet,17,7,.449);
 for(const j of both){
   const p=v(j*.564,2.791,.847);
   b.rod(place(p,.124*j,-.814,.278),p,.066,marine,7,.789);
   b.rod(place(p,-.21,0,0),place(p,.21,0,0),.119,gold,9,.567);
   if(j<0)continue;
   const a=v(.536,2.71,-.397);
   tube(b,steps(7,arc(a,v(1.174,2.619),v(.716,2.834,.581),p)),.201,suit,.38,8);
   gauntlet(b,p);
 }
 return b;
}

function delivery(){
 const b=new Shape();
 b.rod(v(),v(0,0,.873),.22,suit,9,.523,.166);
 b.rod(v(0,0,.737),v(0,0,.878),.214,gold,9,.576);
 return b;
}
function emptyHand(){
 const hand=new Shape();
 gauntlet(hand,v());
 return hand;
}

function gesture(m,run,t,wave){
 const k=t+2.791*run,swing=cos(17.112*k);
 const signal=windowed(.091,.251,.927,1.41,wave);
 const pass=windowed(.64,1.087,1.587,2.256,t-run*2.716);
 const greet=max(pass,signal),turn=-.113-.694*greet+.124*sin(k*3.913);
 const arm=pose(v(-.579,2.701,-.267),-.111-1.713*greet,-.053+greet*(.164*swing-.462));
 const grip=v(0,0,1.035).applyMatrix4(arm);
 const glove=m.clone().multiply(pose(grip,turn,-.197-greet*.163,.141+.228*swing*greet));
 const letter=glove.clone().multiply(pose(v(-.037,.407,.069)));
 return {arm,glove,letter,k,greet,turn};
}

export function couriers(station,train,runs){
 const {batch}=station;
 const opt={far:138,shadow:67,mirror:57},extra={far:97,shadow:0,mirror:0};
 const coat=batch(consoleSeat(),2,opt),cap=batch(rabbit(),2,opt);
 const ear=batch(ears(),8,opt),eyes=batch(jewel(sea,9),4,extra);
 const sleeve=batch(delivery(),2,opt),hand=batch(emptyHand(),2,opt);
 const send=airmail(station,runs,gesture);
 train.drive((q,{s,age:t,wave=Infinity,hail})=>{
   if(q.index)return;
   coat(q.m);
   const {k,greet,turn,arm,glove,letter}=gesture(q.m,q.run,t,wave);
   const p=v(-.134*greet,3.63+.033*sin(k*8.419),-.382);
   const head=q.m.clone().multiply(pose(p,turn,-.146*greet,.069*cos(k*5.34)));
   cap(head);station.target(head,1.738,0,'post');
   for(const j of both){
     for(let i=0;i<2;i++){
       const roll=(.143*cos(13.791*k+i)-.794*i)*j;
       const base=v(j*.741,.261-i*.193,-.213);
       ear(head.clone().multiply(pose(base,j*.156,-.241*i,roll,
         v(j*(1-.119*i),1-.216*i,1-.414*i))));
     }
     const blink=windowed(.47,.533,.551,.641,mod(k,2.846));
     eyes(head.clone().multiply(pose(v(j*.401,.074,.766),j*.293,-.1,0,v(.26,.271*(1-.941*blink),.263))));
   }
   sleeve(q.m.clone().multiply(arm));
   hand(glove);
   send(q.run,letter,s,t,hail?.mail[q.run]??t-wave);
 });
}
