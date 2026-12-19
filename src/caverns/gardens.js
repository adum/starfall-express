import {T,v,axisZ,place,turn,rng,PI,TAU,cos,sin,mix,smooth,windowed,mod,tint} from '../math.js';
import {Shape} from '../shape.js';
import {site,lathe,oak,cedar,iron,brass,wick} from './kit.js';
import {ledge,bounds} from './stone.js';
import {fruit,cornucopia} from './caps.js';
import {pier,festoon} from './timber.js';

function bed(){
 const b=new Shape();
 b.block(v(0,.319),2.268,.589,7.13,0x452436);
 for(const k of [-1,1]){
   b.block(v(k*1.124,.388),.179,.792,7.176,cedar,.211);
   b.block(v(0,.412,k*3.516),2.346,.833,.141,oak,.32);
   for(const z of [-3.071,0,3.071]){
     b.block(v(k*1.237,.441,z),.174,.87,.411,iron,.391);
     b.block(v(k*1.227,.738,z),.206,.182,.452,brass,.298);
   }
 }
 return b;
}

function leaf(b,p,a,h,c){
 const t=(x,y,z)=>turn(v(x*h,y*h,z*h),a).add(p);
 const end=t(.863,.617,0),rib=t(.431,.712,.027);
 const u=t(.313,.397,-.328),w=t(.226,.541,.279);
 b.quad(p,u,end,rib,tint(c,.67),.37);
 b.quad(p,rib,end,w,c,.39);
 b.tri(p,t(.386,.744,.074),end,tint(c,1.426),.42);
}
function plant(k){
 const b=new Shape(),r=rng(k*1346+71);
 const h=.64+.327*k;
 for(let j=0;j<7;j++)leaf(b,v(),j*TAU/7,r(.711,1.496),r.pick([0x428c59,0x2c9d79,0x327a66,0x69b650]));
 b.rod(v(),v(.059,h),.162,0x459e52,7,.27,.103);
 fruit(b,v(.059,h),1.059,k);
 if(k===2)fruit(b,v(.372,h-.725,.114),.526,1);
 return b;
}
function rows(land,s,x,y,yaw,r){
 const pos=site(land,s,x,y,yaw);
 land.put('seedbed',bed,pos.p,1,pos.yaw);
 for(let j=0;j<4;j++){
   const k=r.int(0,2);
   const scale=r(.684,1.34);
   const p=pos.at(.242*(j%2?1:-1),.593,2.484-j*1.659);
   land.put('pears'+k,()=>plant(k),p,scale,r(-PI,PI));
 }
}
function kettle(){
 const b=new Shape();
 lathe(b,v(),[[-.458,.435,0x8e5027,.64],[-.336,.546,0xa45128,.53],[.294,.561,0xc36b38,.67],[.369,.501,brass,.62],[.496,.294,brass,.59]],14);
 b.cyl(v(0,.482),.29,.031,0x3d2728);
 b.hoop(v(-.589,0,0),axisZ,.39,.071,brass,15,5,.57);
 b.hoop(v(0,.378),axisZ,.459,.055,iron,17,5,.58,0,PI);
 b.rod(v(.308,-.24),v(1.231,.331),.182,brass,10,.67,.09);
 b.rod(v(1.115,.253),v(1.418,.359),.128,iron,10,.64,.308);
 b.rod(v(1.414,.359),v(1.466,.371),.277,0x80eeef,10,-.55);
 return b;
}
function watering(land,tools,s,x,y,k){
 const angle=.264;
 const {yaw,at}=site(land,s,x,y,angle);
 const cast=land.cast,drip=new T.Matrix4();
 const sprout=at(2.396*k,.591*k,1.285*k);
 land.shade(at(2.396*k,0,1.285*k),yaw,1.74*k,1.657*k);
 land.put('tray',()=>{const b=new Shape();b.cyl(v(),1.114,.589,cedar,11,.29,1.236);b.cyl(v(0,.286),1.156,.047,0x341d28,11);return b},place(sprout,0,-.302*k,0),k);
 land.inhabitant(s,x,y,0,angle,k,a=>{
   const {t,base,left,right,extraL,extraR}=a;
   const w=t-s/18+.633;
   const rain=windowed(-1.016,-.689,.814,1.282,mod(w+1.34,2.834)-1.34);
   a.look+=rain*.44;a.lean+=.146*rain;a.nod+=.27*rain;
   const center=v(.227+.175*rain,1.744+.522*rain,1.314);
   const roll=-.037-rain*.547;
   drip.copy(cast.pose(center,0,1,0,roll,base));
   cast.put(tools.can,drip);
   const grip=(x,h)=>v(x,h,0).applyAxisAngle(axisZ,roll).add(center);
   left.copy(grip(-.961,.047));right.copy(grip(.306,.364));
   extraL.copy(grip(-.692,-.249));extraR.copy(grip(.173,-.419));
   const glow=smooth(-.581,.947,w);
   cast.stamp(tools.bud,null,sprout,yaw,k*(.311+.444*glow));
   if(rain<.18)return;
   const tip=grip(1.462,.356);
   for(let j=0;j<23;j++){
     const u=mod((t-s*.045)*2.463+j*.641,1);
     const z=.136*cos(j*2.8)+.109*u;
     const point=place(tip,u*(.552+.054*sin(j)),.19*u-1.493*u*u,z);
     if(point.y<.505||u>rain*1.22)continue;
     cast.stamp(tools.drop,base,point,0,v(.059,.101+.031*u,.054),0,-.36+u*.61);
   }
 });
}

// Lift the pear out of its cup. Both hands close on its flanks, rotate
// it over the hamper, then release it for the last short drop.
function gather(land,tools,s,x,y,k,style=0){
 const side=x<0?1:-1,angle=side*.441;
 const {yaw,at}=site(land,s,x,y,angle);
 const cast=land.cast;
 const basket=at(-side*1.315*k,0,1.117*k);
 land.shade(basket,yaw,1.173*k,1.173*k);
 land.put('hamper',cornucopia,basket,k*.833,yaw);
 const plant=at(side*.884*k,0,1.2*k);
 land.put('clipped',()=>{
   const b=new Shape();
   for(let i=0;i<8;i++)leaf(b,v(),i*PI/4,1.05,0x368e72);
   return b;
 },plant,k);
 land.inhabitant(s,x,y,style,angle,k,a=>{
   const u=mod(a.t-s/18+1.214+(k<1?.81*sin(s+side):0),2.673);
   const lift=windowed(.166,.934,1.442,1.9,u);
   const stroke=windowed(.654,1.508,1.9,2.612,u);
   const open=smooth(1.419,1.781,u);
   const x=side*mix(.884,-1.315,stroke);
   a.lean=.293-.252*lift;a.nod+=.239*(1-lift);
   a.lower=.336*(1-lift);
   a.look+=x*.418;
   const p=v(x,.323+lift*1.627+1.08*open,1.179+.145*lift);
   if(u<1.96)cast.stamp(tools.pod,a.base,p,u*.762,.881);
   else if(u>1.988)cast.stamp(tools.pod,a.base,v(.884*side,.323,1.18),0,.881*smooth(1.988,2.677,u));
   const grasp=v(x*.913,.963+1.336*lift+.296*stroke,1.161);
   a.left.copy(place(grasp,-.425-.177*open,0,0));
   a.right.copy(place(grasp,.425+.177*open,0,0));
 });
}

function pump(land,tools,s,x,y,k){
 const angle=-.23;
 const {yaw,at}=site(land,s,x,y,angle);
 const cast=land.cast,b=new Shape();
 // The lever, piston and stream all share the same crank phase.
 const post=(x,h,z)=>at(x*k,h*k,z*k);
 const pivot=post(-1.821,1.331,1.139);
 const height=pivot.y-y;
 b.cyl(place(pivot,0,-.5*height,0),.553,height,iron,13,.641,.448);
 for(let j=0;j<3;j++)b.cyl(place(pivot,0,-height*(.132+.39*j),0),.562,.159,brass,13,.612);
 b.rod(post(-1.823,1.019,1.123),post(-2.937,1.229,1.042),.196,brass,8,.57);
 b.rod(post(-2.917,1.227,1.042),post(-2.948,.979,1.046),.218,brass,9,.417);
 b.hoop(pivot,turn(axisZ,yaw),.449,.087,brass,16,6,.491);
 b.mesh(land.view.surface,land.ground);
 land.inhabitant(s,x,y,3,angle,k,a=>{
   const w=sin(a.t*5.04);
   const roll=.33+w*.382,d=v(-1.821,1.331,1.14);
   a.lower=.218*(1-w);a.lean=.196-.083*w;
   const end=place(d,1.91*cos(roll),1.91*sin(roll),0);
   cast.stamp(tools.handle,a.base,d,0,1,0,roll);
   a.left.lerpVectors(d,end,.644);a.right.copy(end);
   for(let i=0;i<12;i++){
     const t=mod(i/12+2.591*a.t,1);
     cast.stamp(tools.drop,a.base,postLocal(t,w,i),0,v(.057,.145,.066));
   }
 });
 function postLocal(t,w,i){return v(-2.948-(.34+.131*w)*t,.98-1.371*t*t,1.043+.041*sin(i))}
}

export function* gardens(land){
 const r=rng(land.seed+721),cast=land.cast;
 const tools={
   can:cast.piece(kettle(),2),
   bud:cast.piece(plant(0),2),
   drop:cast.piece(()=>{const b=new Shape();b.orb(v(),1,1,1,0x76eeff,6,4,-.79);return b},84),
   handle:cast.piece(()=>{const b=new Shape();b.rod(v(),v(2,0,0),.076,cedar,8,.614);b.rod(v(1.1,0,0),v(2,0,0),.094,brass,8,.62);return b}),
   pod:cast.piece(()=>fruit(new Shape(),v(),1,0,true),13)
 };
 for(const [s,x,k,action] of [
   [-6,-9.18,1.364,watering],[9,9.24,1.238,gather],
   [28,-8.67,1.487,gather],[48,10.77,1.437,pump],
   [71,-9.17,1.344,watering],[93,9.65,1.39,gather]
 ]){
   const side=Math.sign(x),y=s===28?1.26:.47;
   const d=s===48?17.43:15.87;
   pier(land,s,x+side*2.16,y,13.93,d);
   action(land,tools,s,x,y,k);
   for(const j of [0,1]){
     const z=s+(j?3.7:-3.7);
     rows(land,z,x+side*5.84,y+.014,0,r);
   }
   const {at,yaw}=site(land,s,x,y);
   for(let j=0;j<3;j++)land.put('hamper',cornucopia,at(side*(j===2?1.991:.276),0,-(3.19+j%2*1.829)),r(.827,1.197),yaw);
   yield;
 }
 // Cascading beds sit in steps, so that one spring irrigates a whole bank.
 for(const side of [-1,1]){
   for(const s of [4,27,51,76,97]){
     const w=bounds(s).half;
     const count=w>41?2:1;
     for(let bank=0;bank<count;bank++){
       const x=(22.8+bank*11.63)*side;
       const y=1.9+bank*3.74+r(-.97,.946);
       const {p,yaw,at}=site(land,s,x,y);
       ledge(land,p,8.43,y+4.23,14.85,yaw,s*79+bank,0x374c47);
       for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
         if(!i&&!bank)continue;
         rows(land,s+7.369*j,x+i*3.116,y,0,r);
       }
       if(!bank){
         const c=new Shape();
         for(const k of [-1,1]){
           c.rod(at(-side*4.89,-.39,9.84*k),at(-side*4.89,6.32,9.84*k),.151,oak,8,.37);
         }
         festoon(c,at(-side*4.89,6.11,-9.84),at(-side*4.89,6.11,9.84),1.72,5,wick,.767);
         c.mesh(land.view.surface,land.ground);
         gather(land,tools,s,x,y,.844,side>0?0:3);
       }
       yield;
     }
   }
 }
}
