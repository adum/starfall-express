import {v,PI,sin,cos,clamp,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,tile,pose,terrace} from '../form.js';
import {frame} from '../map.js';
import {marine,ink,silver,gold,honey,ice,ceramic} from '../kit.js';

export const amber=0xf7960a,amberDark=0xc44619,chocolate=0x431936;
function shuttle(){
 const b=new Shape();
 for(const j of both){
   const p=v(j*1.256,-.38,0);
   tile(b,p,2.283,1.014,2.499,.386,marine,.593,j*PI*.5);
   tile(b,place(p,j*.143,0,0),1.593,.491,.811,.244,amber,.678,j*PI*.5);
   for(const k of both){
     const p=v(j*1.261,-.413,.529*k);
     b.rod(p,place(p,j*.186,0,0),.421,ink,10,.42);
     b.rod(place(p,j*.121,0,0),place(p,j*.233,0,0),.296,silver,10,.52);
     b.rod(place(p,j*.224,0,0),place(p,j*.316,0,0),.179,honey,9,-.739);
   }
 }
 b.block(v(0,-.938),2.089,.508,1.492,silver,.58);
 b.cyl(v(0,-1.169),.738,.416,ink,10,.492);
 return b;
}

function hanger(){
 const b=new Shape();
 terrace(b,v(),2.446,7.142,1.115,[
   [-1.983,.316,marine],[-1.632,.037,ink],[-1.487,0,amberDark],
   [-1.346,.071,amber],[-1.203,.16,ceramic]
 ],5);
 for(const j of both){
   tile(b,v(1.22*j,-1.438,0),5.711,.104,.277,.047,honey,-.914,PI*.5*j);
   b.rod(v(-1.491,-1.711,1.897*j),v(1.491,-1.711,1.897*j),.526,marine,11,.511);
   for(const k of both){
     const p=v(1.461*k,-1.711,1.897*j);
     b.rod(p,place(p,.147*k,0,0),.419,gold,10,.654,.396);
     b.rod(place(p,.137*k,0,0),place(p,.22*k,0,0),.217,ice,9,-.807);
   }
 }
 return b;
}

// Sample the signed change in the running direction at each bogie. The
// hanging car swings out of a turn and settles slowly as the train docks.
export function hanging(train){
 const {line,drive,batch,trip,vehicles}=train;
 const truck=batch(shuttle(),2*vehicles,{far:156,shadow:81,mirror:0});
 const arm=batch(hanger(),vehicles,{far:237,shadow:67,mirror:0});
 const calls=[];
 drive((q,state)=>{
   const {age:t}=state;
   const ahead=frame(line,q.s+trip.span*.5,1.27);
   const back=frame(line,q.s-trip.span*.5,1.27);
   truck(ahead.m);truck(back.m);arm(q.m);
   const bend=back.r.dot(ahead.f);
   const motion=clamp((trip.position(t+.1)-trip.position(t-.1))*.191);
   const angle=clamp(-.61*bend,-.228,.228)*motion+.043*sin(t*3.317-q.index*.787);
   const pitch=.028*cos(3.74*t+.521*q.index);
   const m=q.m.clone().multiply(pose(v(0,-1.697,0),0,pitch,angle));
   for(const show of calls)show(q,state,m);
 });
 return show=>calls.push(show);
}
