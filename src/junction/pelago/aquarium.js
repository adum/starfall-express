import {v,PI,TAU,sin,cos,place,mix,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,lathe,tube,skin,density,leaf,pose,join,terrace,tile} from '../form.js';
import {marine,ink,ocean,gold,honey,ice,ceramic,aqua,turquoise} from '../kit.js';
import {gardens} from './gardens.js';
import {shoal} from './shoal.js';
import {emblem} from '../symbols.js';

const azure=0x077bd3,tidal=0x085397;
// A single ellipsoid gives both sides of the pressure vessel and the
// bends of the metal bands. Angle v runs up the sphere from the floor.
function pane(a,b,offset=0){
 const c=cos(b);
 return v((5.136+offset)*c*sin(a),7.318+(4.861+offset)*sin(b),(6.237+offset)*c*cos(a));
}
function bowl(){
 const b=new Shape();
 skin(b,density(33),density(16),(u,t)=>pane(u*TAU,mix(-.949,.959,t)),0x23b9e9,.136,true);
 return b;
}
function fittings(b){
 const band=(start,span,h,c,f=.451)=>
    skin(b,density(33),2,(u,t)=>pane(u*TAU,start+t*span,h),c,f,true);
 band(-.968,.174,.122,tidal,.632);
 band(-.814,.081,.146,gold,.716);
 band(-.731,.046,.106,aqua,-.881);
 band(.738,.027,.096,ice,-.732);
 band(.789,.063,.126,gold,.714);
 band(.852,.137,.095,azure);
 for(const j of both){
   // Curved tubes on the aft third leave a broad panoramic window.
   const back=t=>.105*sin(t*PI)+2.374+.273*t;
   const rib=steps(19,t=>pane(j*back(t),mix(-.794,.901,t),.116));
   tube(b,rib,.18,ocean,.648,7,true);
   tube(b,steps(18,t=>pane(j*back(t),mix(-.783,.839,t),.288)),.069,aqua,-.773,5);
   const p=pane(j*back(.495),.045,.191);
   b.orb(p,.493,.73,.54,gold,10,6,.621);
   b.orb(place(p,j*.114,0,-.162),.452,.561,.458,tidal,10,6,.571);
   b.orb(place(p,j*.259,0,-.31),.393,.48,.371,aqua,10,6,-.591);
 }
}
function frame(){
 const b=new Shape();
 terrace(b,v(),8.886,11.636,4.381,[
   [1.217,1.133,marine],[1.418,.753,ink],[1.691,.229,ocean],[1.971,.151,ceramic],
   [2.12,.113,turquoise,-.833],[2.295,.077,marine],[2.527,0,azure],[2.78,.034,azure],
   [3.036,.187,tidal],[3.171,.38,gold],[3.337,.768,marine],[3.61,.933,ocean],[3.766,1.016,tidal]
 ],8);
 for(const j of both){
   const yaw=j*PI*.5;
   tile(b,v(j*4.52,2.241,0),6.26,1.341,.51,.558,marine,.609,yaw,4);
   tile(b,v(j*4.612,2.21,0),5.89,1,.478,.431,azure,.572,yaw,4);
   tile(b,v(j*4.681,2.21,0),5.52,.276,.344,.127,turquoise,-.771,yaw,3);
   const p=v(j*4.502,2.456);
   b.rod(p,place(p,.274*j,0,0),1.156,gold,17,.586,.993);
   b.rod(place(p,.273*j,0,0),place(p,.323*j,0,0),.893,marine,16,.497);
   const badge=new Shape();
   emblem(badge,'tide',v(),.679);
   join(b,badge,pose(place(p,.349*j,0,0),yaw));
 }
 // Enamel pressure hatch and the knob of a little dorsal sail.
 terrace(b,v(),6.413,7.844,3.193,[
   [10.998,.215,marine],[11.237,0,tidal],[11.429,.102,ceramic],
   [11.564,.29,azure],[11.701,.451,azure],[11.857,.838,tidal],
   [11.918,1.064,turquoise,-.739],[11.97,1.188,marine]
 ],7);
 lathe(b,v(0,11.954,0),[
   [-.013,1.631],[.102,1.606,gold],[.179,1.365,tidal],[.263,1.362,ocean],[.273,.001,ice,-.771]
 ],16);
 fittings(b);
 return b;
}

function sail(){
 const b=new Shape();
 for(let i=0;i<3;i++){
   const p=v(0,11.683,-.633-.63*i);
   const tip=v(0,13.827-.546*i,-2.617-.716*i);
   const path=leaf(b,p,tip,v(0,.59,.577),v(.504-.123*i,0,0),tidal,turquoise,.61,8);
   tube(b,steps(8,path),t=>.196-.131*t,i===0?gold:ice,i===0?.657:-.521,6);
   b.orb(tip,.164,.144,.173,i?turquoise:honey,7,4,-.841);
 }
 return b;
}

function flukes(){
 const b=new Shape();
 const p=v();
 const end=v(0,3.375,-2.968);
 const stem=steps(14,t=>place(p,0,t*(end.y-p.y)-.733*sin(t*PI),t*(end.z-p.z)-.822*sin(t*PI)));
 tube(b,stem,t=>1.379-.734*t,azure,.523,11,true);
 for(const side of both){
   const tip=place(end,side*5.154,3.264,-.724);
   for(let i=0;i<4;i++){
     const rib=s=>t=>end.clone().lerp(tip,t).add(v(
       side*(.377+s*.751)*sin(PI*t),(.968-2.322*s)*sin(PI*t),
       (.885-1.618*s)*sin(PI*t)
     ));
     const at=rib(i/4),next=rib(i/4+.25);
     b.band(steps(15,at),steps(15,next),blend(azure,tidal,i*.317),.61,false);
     tube(b,steps(15,at),t=>.046+(i?.042:.192)*sin(t*PI),i===0?gold:aqua,i?-.579:.619,6);
     if(i===3)tube(b,steps(15,next),t=>.071+.157*sin(t*PI),turquoise,-.58,7);
   }
   b.orb(tip,.163,.187,.218,honey,8,4,-.826);
 }
 return b;
}

export function* aquarium(station,train){
 const {batch,drive,vehicles}=train;
 const count=vehicles-1;
 const {pane,depths}=station.view.junctionFX;
 const chassis=batch(frame(),count,{far:336,shadow:85,mirror:48});
 yield;
 const glass=bowl();
 const window=batch(glass,count,{material:pane,far:312,shadow:0,mirror:0,order:2});
 const sea=batch(glass,count,{material:depths,far:336,shadow:0,mirror:0});
 const fin=batch(sail(),count-1,{far:139,shadow:67,mirror:0});
 const tail=batch(flukes(),1,{far:266,shadow:85,mirror:44});
 yield;
 yield* shoal(station,train);
 gardens(station,train);
 yield;
 drive(({index,m},{age:t})=>{
   if(!index)return;
   chassis(m);sea(m);window(m);
   if(index<count)fin(m);
   else tail(m.clone().multiply(pose(v(0,9.043,-4.183),.117*sin(t*3.42),.074*sin(t*2.72),.16*sin(t*2.971))));
 });
}
