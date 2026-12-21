import {v,place,lerp,sin,cos,PI,smooth,windowed,mod} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,target,tube,star,ink,gold,brass,lightGold,paper,vellum,ruby,peacock,glass} from './kit.js';
import {candle} from './light.js';
import {blink} from './readers.js';
import {exhibit} from './display.js';

const green=0x159b84,blue=0x126477,carmine=0xe63859,ivory=0xffedaf;

// The dragon is the illustration on the last page. Its wing panels
// fold like a fan, alternating printed paper with a turquoise cover.
function fan(k){
 const b=new Shape();
 const pt=(x,y,z=0)=>v(k*x,y,z);
 const tips=[[.781,2.231,-.422],[1.778,3.061,-.281],[2.674,3.281,.099],
   [3.499,3.521,.025],[4.258,3.051,-.565],[5.641,2.748,-.483],
   [5.593,1.693,-1.014],[6.777,.868,-1.216],[5.726,.097,-1.71],
   [5.716,-1.151,-2.43],[4.459,-1.078,-2.627],[3.721,-2.674,-3.16],
   [2.394,-1.943,-3.11],[1.166,-2.148,-2.96],[.112,-1.242,-2.451]].map(p=>pt(...p));
 const base=pt(0,.197,-.192);
 for(let i=0;i<tips.length-1;i++){
   const a=tips[i],d=tips[i+1],u=lerp(base,a,.853),q=lerp(base,d,.853);
   b.tri(base,u,q,i%2?vellum:paper,.084);
   b.quad(u,q,d,a,i%2?green:blue,.175);
   b.rod(a,d,.069,gold,5,.48);
   if(i%2)b.rod(base,a,.061,brass,6,.438,.037);
   // Repeated illuminated lines follow the folds and stop before the margin.
   if(i>2&&i<12)for(let j=0;j<4;j++){
     const t=.465+j*.091,end=j===3?.721:.891;
     const p=(f,u)=>place(lerp(base,lerp(a,d,u),f),0,0,.021);
     b.quad(p(t,.131),p(t,end),p(t+.015,end),p(t+.015,.131),j===0?ruby:0xb97948,.116);
   }
 }
 return b;
}

function muzzle(){
 const b=new Shape();
 b.orb(v(0,.106,-.327),1.971,1.781,1.801,green,16,10,.203,true,.59);
 b.orb(v(0,.072,.674),1.843,1.388,1.242,ivory,14,9,.113,true,.718);
 for(const k of [-1,1]){
   const pt=(x,y,z=0)=>v(x*k,y,z);
   // Folded fins down the sides of the face and swept gilt horns.
   for(let i=0;i<4;i++){
     const a=pt(1.32,.688-.485*i,-.29),d=pt(3.356-.166*i,1.469-i*.925,-1.063),m=pt(1.93,.489-.427*i,.349);
     b.tri(a,d,m,i%2?carmine:ruby,.154);
     b.tri(m,d,place(a,0,-.663,0),i%2?ivory:gold,.203);
     b.rod(m,d,.053,gold,5,.496,.019);
   }
   b.rod(pt(1.014,1.221,-.4),pt(1.631,2.478,-.961),.448,brass,8,.428,.273,false);
   b.rod(pt(1.631,2.478,-.961),pt(2.016,2.981,-1.792),.299,lightGold,8,.418,.02,false);
   b.rod(pt(1.423,1.966,-.722),pt(1.134,2.764,-.688),.218,gold,7,.511,.024);
   b.orb(pt(.924,.411,1.021),.786,.933,.579,paper,13,9,.095);
   b.rod(pt(.491,.976,1.398),pt(1.724,1.563,.721),.114,peacock,7,.291,.217);
   b.rod(pt(1.724,1.563,.721),pt(2.417,1.434,-.137),.235,green,7,.312,.014);
   b.orb(pt(1.323,-.374,1.311),.314,.152,.102,0xff8963,11,6,.054);
 }
 b.orb(v(0,-.594,1.995),1.246,.603,1.009,0xf0bd65,14,8,.137,true,.714);
 b.orb(v(0,-.388,2.123),1.258,.538,.974,ivory,14,8,.187);
 for(const k of [-1,1]){
   const pt=(x,y,z)=>v(k*x,y,z);
   b.orb(pt(.492,-.183,2.996),.162,.111,.09,0x6a432e,8,5,.231);
   b.rod(pt(.817,-.769,2.569),pt(.739,-1.272,2.649),.148,paper,8,.171,.017);
   const whisker=[];
   for(let j=0;j<19;j++){
     const t=j/18;
     whisker.push(pt(1.013+2.77*t,-.509+.692*sin(5.697*t),2.59-.795*t*t));
   }
   tube(b,whisker,.047,lightGold,.376,5);
   star(b,whisker[18],.162,gold,4,-.388);
 }
 for(let i=0;i<4;i++){
   const a=v(0,1.294-i*.05,.768-i*.651);
   b.rod(a,place(a,0,1.223-.126*i,-.697),.446,carmine,6,.241,.015,false);
 }
 star(b,v(0,1.176,1.383),.391,lightGold,4,-.613);
 return b;
}

function eye(){
 const b=new Shape();
 b.orb(v(),.434,.584,.277,0x832c28,13,8,.177);
 b.orb(v(0,.011,.081),.39,.48,.237,ink,12,8,.226);
 b.orb(v(-.133,.169,.261),.125,.145,.075,paper,9,5,-.563);
 b.orb(v(.098,-.159,.294),.059,.061,.038,paper,7,5,-.451);
 return b;
}

function lowerJaw(){
 const b=new Shape();
 b.orb(v(0,-.163,.702),1.142,.373,1.092,ivory,13,7,.071);
 b.orb(v(0,.061,.671),1.129,.207,1.044,0x92253c,12,6,.088);
 b.orb(v(0,.117,.977),.78,.168,.631,0xff6f6a,11,6,.173);
 return b;
}
function paw(){
 const b=new Shape();
 b.rod(v(),v(0,-.893,1.114),.426,green,8,.164,.388);
 b.rod(v(0,-.893,1.114),v(0,-.764,1.971),.398,blue,9,.237,.29);
 for(let j=-1;j<=1;j++)b.rod(v(.137*j,-.838,1.82),v(.391*j,-1.011,2.352),.212,lightGold,7,.215,.018);
 return b;
}

// Parameterise the spine in the book's upright frame. The tail stays in
// the gutter while the front of the body curls up and over the train.
export function dragonFlight(s,age,wave){
 const rise=smooth(254,287,s);
 const fly=smooth(284,342,s);
 const hello=windowed(.019,.417,1.254,2.422,wave);
 const base=v(-12.376,3.936,-2.324);
 const head=v(-12.442+2.368*rise+20.16*fly,
    8.893+2.365*rise+2.324*fly+1.515*sin(2.825*age)+2.071*hello,
    -1.882+5.187*rise+1.446*sin(PI*fly));
 const shoulder=place(head,-1.473*fly,-1.094,-3.887);
 const bend=v(-10.283+7.401*fly,9.164+2.199*fly,-6.224);
 const grip=v(-14.176,7.792,2.318);
 function back(t){
   const a=lerp(base,grip,t),d=lerp(grip,bend,t),u=lerp(bend,shoulder,t);
   const p=lerp(lerp(a,d,t),lerp(d,u,t),t);
   p.y+=sin(PI*t)*1.484*cos(7.382*t+2.376*age);
   p.z+=sin(PI*t)*3.441*sin(t*7.567+age*2.166);
   return p;
 }
 return {head,shoulder,hello,rise,fly,back};
}

export function* dragon(land){
 const cast=land.cast;
 const a=aisle(land,315);
 const book=aisle(land,317.32,-12.376,0,.623);
 exhibit(land,book,3.307,peacock,2);
 candle(land,book.s,book.at(0,8.717,1.986),0x53ffd3,14,.811);
 const head=cast.piece(muzzle),jaw=cast.piece(lowerJaw),pupil=cast.piece(eye,2,false);
 const fans=[-1,1].map(k=>cast.piece(()=>fan(k)));
 const toes=cast.piece(paw,2);
 yield;
 const shell=cast.piece(()=>{
   const b=new Shape();
   b.orb(v(),1,.978,1,green,11,7,.207,true,.535);
   b.orb(v(0,-.359,.141),.943,.719,.959,ivory,10,7,.115,true,.807);
   b.rod(v(0,.754),v(0,1.68,-.394),.426,carmine,6,.24,.011,false);
   b.rod(v(0,.611),v(0,1.28,-.371),.334,gold,6,.35,.027,false);
   for(const k of [-1,1])b.orb(v(k*.89,.017,.437),.183,.326,.193,lightGold,7,5,.377);
   return b;
 },46);
 const spot=target(land,3.757);
 const root=cast.pose(a.p,a.yaw).clone();
 const nose=v();
 cast.callbacks.push(({s,age,wave})=>{
   if(s<221||s>356)return;
   const f=dragonFlight(s,age,wave),{head:p,shoulder,hello,rise,fly}=f;
   const beat=sin(age*6.264);
   const yaw=.637-.846*fly+.188*sin(age*2.32);
   const nod=.289+.093*beat-.359*hello;
   const hinge=cast.pose(p,yaw,.91,nod,-.147+.231*sin(3.173*age),root).clone();
   cast.put(head,hinge);
   if(s>252&&s<331)spot(v(0,.129,1.456).applyMatrix4(hinge));
   for(let j=0;j<42;j++){
     const t=j/41;
     cast.stamp(shell,root,f.back(t),.811, .339+.991*smooth(0,.866,t),.141,.174*cos(age+t*6.4));
   }
   for(let j=1;j<=4;j++)cast.stamp(shell,root,lerp(shoulder,p,j/5),yaw,1.406-.083*j);
   const stretch=blink(age,.542);
   for(const k of [-1,1]){
     cast.stamp(pupil,hinge,v(k*.877,.328,1.484),0,v(1,stretch,1));

     const origin=place(shoulder,k*.792,.414,0);
     const size=.693+.456*rise;
     const wing=cos(age*5.112+k*.118);
     cast.stamp(fans[k>0?1:0],root,origin,-.141,
       v(size*(k<0?.566+.434*smooth(.016,.412,fly):1),size,size),-.061,k*(.563+.356*wing+.17*hello));
     cast.stamp(toes,root,place(shoulder,k*1.076,-.227,.781),k*.469,1,-.07+.478*beat,k*.241);
   }
   cast.stamp(jaw,hinge,v(0,-1.012,1.073),0,1,.155+.077*beat+.27*hello);
   nose.set(0,-1.195,3.103).applyMatrix4(hinge);
 });
 land.emitters.push(({age,s,wave},lights)=>{
   const f=windowed(252,286,319,338,s);
   if(!f)return;
   const hello=windowed(.031,.383,1.322,2.478,wave);
   for(let j=0;j<35;j++){
     const u=mod(j*.323+age*1.332,1),t=j*1.51+age*3;
     const d=1.32+2.477*hello;
     const p=place(nose,d*u*(sin(t)*.638-.45),d*u*(.427*cos(t)-.956),.959*d*u);
     const h=(.37+.62*sin(PI*u))*(.538+.315*hello);
     lights.add(p,h,h,j%3?lightGold:glass,f*sin(PI*u)*(.414+.331*hello),1.224);
   }
 });
}
