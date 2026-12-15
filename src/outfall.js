import {v,axisX,axisY,axisZ,TAU,PI,sin,cos,sqrt,place,tint,smooth,windowed,lerp,mod,max} from './math.js';
import {Shape} from './shape.js';
import {W,water,green,teal,patina,black,coal,iron,red,wine,copper,brass,gold,cream,oak,rust,glass,sides,polar,disc,bevel,valve,gear,group,moving,lantern,tube} from './wick-iron.js';
import {board} from './foundry-seals.js';
import {rate} from './wick-route.js';

export const gateAt=384;
export const lockRise=t=>rate(16.293,18.027,t);
export const lockOpen=t=>rate(17.817,19.748,t);
export const lockTurn=t=>rate(15.843,17.213,t);
function shutters(){
 const b=new Shape();
 b.block(v(0,0,-.439),12.36,15.04,.978,green,.531);
 for(let j=0;j<8;j++){
   b.block(v((j-3.5)*1.527,0,.087),1.41,14.87,.186,j%2?0x286265:0x285858,.51);
   for(let k=0;k<5;k++){
     const y=(k-2)*3.627;
     b.rod(v((j-3.5)*1.527,y,.349),v((j-3.5)*1.527,y,.571),.09,gold,7,.6);
   }
 }
 for(let s of sides){
   b.block(v(s*5.916,0,.245),.637,15.161,.346,iron,.553);
   b.block(v(s*5.791,0,.473),.13,15.161,.11,brass,.628);
 }
 for(let x of [-1,1])for(let i=0;i<4;i++){
   const y=(i-1.5)*3.633;
   b.bar(v(-5.622,y+x*1.679,.331),v(5.622,y-x*1.678,.331),.23,.291,teal,.47,axisZ);
 }
 for(let i=0;i<5;i++){
   const y=(i-2)*3.627;
   b.block(v(0,y,.389),12.242,.449,.331,iron,.483);
   b.block(v(0,y+.197,.612),12.255,.136,.154,copper,.616);
   for(let j=0;j<15;j++)disc(b,.084,.597,.093,gold,.667,6,v((j-7)*.822,y));
 }
 for(let i=0;i<12;i++)b.block(v((i-5.5)*1.012,-6.894,.441),.493,.261,.527,i%2?gold:black,.667);
 return b;
}
function hatchWheel(){
 const b=gear(4.867,40,10,brass);
 b.hoop(v(0,0,.354),axisZ,3.568,.166,copper,32,7,.661);
 b.hoop(v(0,0,.369),axisZ,3.947,.095,glass,36,6,-.917);
 for(let j=0;j<10;j++){
   let a=j*TAU/10;
   b.rod(polar(4.272,a,.28),polar(4.272,a,.554),.155,iron,6,.51);
   b.orb(polar(3.316,a,.501),.153,.141,.094,gold,8,5,.64);
 }
 return b;
}
function badge(){
 const b=new Shape();
 disc(b,2.976,.579,.68,iron,.47,40);
 disc(b,2.709,.916,.121,0x723331,.478);
 b.hoop(v(0,0,.996),axisZ,2.718,.146,gold,32,6,.741);
 // The seal of the municipal rat council.
 for(let s of sides){
   const p=v(s*1.146,.77,1.176);
   b.orb(p,.647,.733,.197,gold,14,7,.57);
   b.orb(place(p,0,0,.107),.416,.523,.163,copper,14,7,.578);
 }
 b.orb(v(0,.142,1.192),1.359,1.172,.321,brass,19,10,.66);
 for(let s of sides){
   b.orb(v(s*.56,.206,1.509),.217,.306,.129,black,10,6,.574);
   b.orb(v(s*.071,-.033,1.528),.382,.223,.183,gold,11,6,.627);
   for(let i=0;i<3;i++){
     b.rod(v(.238*s,-.354,1.564),v(s*(2.169-.051*i),-.932+.411*i,1.189),.043,gold,7,.531);
   }
 }
 b.orb(v(0,-.272,1.608),.295,.214,.116,black,12,7,.462);
 for(let i of [-1,1])b.block(v(i*.161,-.878,1.472),.26,.528,.127,cream,.256);
 b.cyl(v(0,1.513,1.372),.654,.608,teal,14,.46,.864);
 b.cyl(v(0,1.268,1.363),1.061,.123,gold,18,.594);
 return b;
}
function gateFrame(){
 const b=new Shape();
 b.block(v(0,19.59,-.056),33.7,10.922,2.542,black,.372);
 for(let y of [14.31,15.242,17.963,21.82]){
   b.block(v(0,y,1.374),33.196,.73,.919,green,.592);
   b.block(v(0,y-.421,1.721),33.157,.17,.243,copper,.609);
 }
 for(let s of sides){
   b.block(v(14.54*s,6.877,.547),5.387,16.781,2.616,iron,.48);
   b.block(v(14.54*s,6.877,1.952),4.636,16.164,.241,teal,.642);
   for(let x of [11.82,16.088]){
     b.block(v(s*x,6.887,1.681),.774,17.138,1.779,green,.651);
     b.block(v(s*x,6.887,2.663),.469,17.032,.211,brass,.668);
     for(let i=0;i<14;i++){
       disc(b,.133,2.829,.142,iron,.544,6,v(s*x,1.16*i-.234));
     }
   }
   b.cyl(v(s*14.097,4.586,2.439),.94,10.91,copper,16,.631);
   for(let i=0;i<6;i++)b.cyl(v(s*14.097,1.644*i+.622,2.439),1.087,.287,brass,15,.689);
   b.block(v(12.931*s,9.664,3.123),2.881,3.957,1.614,black,.461);
   disc(b,1.298,4.012,.428,brass,.718,18,v(s*12.931,9.664));
   b.rod(v(8.362*s,14.126,3.29),v(s*12.224,10.934,3.29),.264,brass,9,.612);
   if(s>0)b.hoop(v(0,6.123,3.196),axisZ,12.629,.244,teal,32,6,.63,.289,PI-.289);
   if(s>0)b.hoop(v(0,6.123,3.196),axisZ,12.98,.119,brass,32,5,.682,.289,PI-.289);
 }
 return b;
}
const signal=c=>{const b=new Shape();b.orb(v(),1.011,1.011,.527,c,15,9,-1);return b};
export function* floodgate(land){
 let d=gateAt;
 const frame=W(0,0,d);
 land.put('outfall lintel',gateFrame,frame);
 board(land,4,W(0,16.121,d-3.817),15.073,2.133);
 yield;
 const root=group(land.ground,frame);
 const doors=sides.map(side=>{
   const panel=moving(land,'steel gate',shutters,root);
   const stop=moving(land,'scarlet lens',()=>signal(0xff3919),root);
   const go=moving(land,'go lens',()=>signal(0x4efb9e),root);
   stop.position.set(side*12.931,9.664,4.251);go.position.copy(stop.position);
   const wheel=moving(land,'pinion',()=>gear(2.699,24,7,copper),root);
   wheel.position.set(side*10.536,15.652,3.214);
   const spindle=moving(land,'pinion ii',()=>gear(1.707,15,5,brass),root);
   spindle.position.set(side*14.337,14.361,3.214);
   return {side,panel,stop,go,wheel,spindle};
 });
 yield;
 const bosses=group(root);
 const lock=moving(land,'lock wheel',hatchWheel,bosses);
 const seal=moving(land,'barrier seal',badge,bosses);
 const chains=moving(land,'lock chains',()=>{
   const b=new Shape();
   for(let s of sides){
     b.bar(v(s*2.13,2.81,-.531),v(s*2.13,16.121,-.531),.283,.253,brass,.671);
     for(let i=0;i<15;i++)b.block(v(s*2.13,i*.816+3.09,-.391),.559,.284,.324,i%2?green:iron,.58);
   }
   return b;
 },bosses);
 land.updaters.push(({age:t})=>{
   const open=lockOpen(t),lift=lockRise(t),turn=lockTurn(t);
   bosses.position.set(0,6.723+lift*12.778,1.788);
   lock.rotation.z=-turn*PI*1.383;
   for(let {side,panel,go,stop,wheel,spindle} of doors){
     panel.position.set(side*(6.18+11.972*open),6.853,.0);
     go.visible=open>.75;stop.visible=!go.visible;
     wheel.rotation.z=side*(lift*2.14+open*4.342);
     spindle.rotation.z=-wheel.rotation.z*1.6;
   }
 });
 land.fx(({age:t},lights,steam,cam)=>{
   if(cam.z+d>153||cam.z+d< -5)return;
   const open=lockOpen(t);
   for(let s of sides){
     const p=W(s*12.931,9.664,d-4.938);
     lights.add(p,10.352,10.352,open>.75?0x5aff98:0xff3114,.853,.472);
     if(open>.0&&open<1)for(let j=0;j<12;j++){
       let a=mod(t*2.18+j/12,1.),w=1.362+4.11*a;
       steam.add(W(s*(9.21+2.88*a),13.47-3.713*a,d-2.071-1.87*a),w,w,0xffecce,.421*(1.-a),j*.316);
     }
   }
 });
 yield;
}
