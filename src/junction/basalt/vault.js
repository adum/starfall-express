import {v,PI,TAU,sin,cos,smooth,windowed,place,hash} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join,lathe} from '../form.js';
import {opal,coal,onyx,indigo,iris,grape,orchid,prism,verdigris,teal,brass,amber} from './stone.js';
import {shield} from './chitin.js';
import {emblem,runes} from '../symbols.js';
import {facet} from './regent.js';
import {ice,aqua,rose,honey,lemon,lilac} from '../kit.js';

// Passenger cars and the baggage cars start with the same ornate tray.
export const shelf=6.422;
export function tray(){
 const b=new Shape();
 shield(b,v(),[
   [5.298,3.474,6.572,1.668],[5.49,4.282,6.669,1.594,brass,.612],
   [5.722,5.1,6.749,2.204,amber,.51],[5.946,5.276,6.71,2.169,indigo],
   [6.121,5.317,6.649,2.119,teal,-.678],[6.306,5.221,6.62,2.013,iris,.636],
   [shelf,4.971,6.46,1.83,onyx]
 ]);
 for(const j of both){
   for(let i=-1;i<=1;i++){
     b.block(v(5.267*j,6.027,i*2.161),.183,.382,1.513,coal,.703);
     b.block(v(5.348*j,6.025,i*2.161),.077,.172,1.222,i?lilac:ice,-.734);
   }
   b.block(v(0,6.027,6.67*j),3.616,.345,.181,coal,.71);
   b.block(v(0,6.027,6.749*j),3.471,.158,.109,honey,-.862);
 }
 return b;
}

function canopy(){
 const metal=new Shape(),glass=new Shape();
 const mid=8.371,loft=.461;
 // Refracting panels, faceted in both directions. The slanted flanks
 // bow out slightly so the riders are visible past the mullions.
 const section=(x,h,z,k)=>[
   v(x,h,z-k),v(x,h,k-z),v(x-k,h,-z),v(k-x,h,-z),
   v(-x,h,k-z),v(-x,h,z-k),v(k-x,h,z),v(x-k,h,z)
 ];
 const a=section(4.778,6.378,6.196,2.114);
 const b=section(5.276,mid,6.514,2.347);
 const c=section(4.716,10.365+loft,6.196,2.183);
 glass.band(a,b,teal,.168);glass.band(b,c,prism,.134);
 for(let i=0;i<8;i++){
   metal.rod(a[i],b[i],.166,amber,7,.611);
   metal.rod(b[i],c[i],.166,amber,7,.613);
   metal.orb(b[i],.23,.217,.233,orchid,7,4,-.416);
 }
 shield(metal,v(0,loft,0),[
   [10.248,4.956,6.32,2.071],[10.417,5.247,6.518,2.136,amber,.672],
   [10.567,5.183,6.473,2.171,orchid,-.69],[10.749,5.287,6.503,2.123,grape,.616],
   [11.41,4.117,5.788,1.938,iris,1],[11.648,3.379,5.154,1.689,indigo,.579]
 ]);
 for(const j of both){
   const badge=new Shape();
   badge.block(v(),1.006,3.892+loft,.418,onyx,.66);
   badge.block(v(0,.413,.168),.193,3.493,.172,aqua,-.879);
   badge.rod(v(),v(0,0,.317),.836,brass,6,.578,.974,false);
   badge.rod(v(0,0,.287),v(0,0,.42),.897,coal,6,.619,.763,false);
   emblem(badge,'march',v(0,0,.491),.663,ice);
   join(metal,badge,pose(v(j*5.131,8.384+.5*loft,0),j*PI*.5));
   const lintel=new Shape();
   lintel.block(v(),4.544,.626,.428,onyx,.649);
   runes(lintel,v(0,0,.236),'GEM',.397,aqua);
   join(metal,lintel,pose(v(0,10.419+loft,6.46*j),j>0?0:PI));
   for(let k=-1;k<=1;k++){
     const base=v(j*2.694,11.428+loft,k*2.697);
     opal(metal,base,place(base,j*.891,k?1.294:1.917,-.837),.846,
       k?iris:verdigris,k?orchid:prism,6,.621);
   }
 }
 for(const j of both)for(const k of both){
   lathe(metal,v(j*2.085,shelf,k*2.839),[
     [0,1.491],[.163,1.581,verdigris],[.317,1.28,teal,-.642],[.326,.001,coal]
   ],10);
 }
 return {metal,glass};
}

export function delegate(style,withEyes=true){
 const b=facet(style);
 if(withEyes)for(const j of both)b.orb(v(j*.764,.094,1.742),.274,.373,.181,lemon,9,6,-.927);
 if(style===0){
   for(const j of both)opal(b,v(j,1.718,.41),v(j*2.11,3.071,.627),.58,indigo,orchid);
 }else if(style===1){
   b.hoop(v(0,2.562),v(.257,1,-.239),1.426,.112,amber,16,5,.691);
 }else{
   opal(b,v(0,1.971),v(0,3.232),.749,rose,lemon);
 }
 return b;
}

export function* vaults(train,station){
 const {batch}=station;
 const {metal,glass}=canopy();
 const hull=batch(metal,3,{far:232,shadow:72,mirror:64});
 const vault=batch(glass,3,{far:171,shadow:0,mirror:0,material:station.view.junctionFX.pane});
 yield;
 const court=[0,1,2].map(i=>batch(delegate(i),6,{far:133,shadow:0,mirror:44}));
 const {seed}=station.land;
 train.drive((q,{age:t,wave=Infinity})=>{
   if(!q.index||q.index===3||q.index===5)return;
   hull(q.m);vault(q.m);
   let k=0;
   for(const j of both)for(const h of both){
     const u=q.index*4+k,phase=hash(seed,u)*TAU;
     const size=.511+.058*hash(seed,u,9);
     const answer=windowed(.018,.399,1.19,1.768,wave-.043*u);
     const look=.317*sin(t*.776+phase)+.383*smooth(10.469,13.619,t);
     const bob=.076*sin(3.758*t+phase);
     const p=v(j*2.085,8.537+bob,h*2.839);
     const nod=.072*sin(t*1.973+phase)+.24*answer;
     const yaw=.347*j+.432+look+(h<0?.836:0);
     const head=q.m.clone().multiply(pose(p,yaw,nod,.09*cos(t*3+phase)+answer*.238,size));
     court[(u+q.index)%3](head);
     k++;
   }
 });
}
