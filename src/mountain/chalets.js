import {v,place,axisZ,PI,TAU,cos,sin,rng,tint} from '../math.js';
import {Shape} from '../shape.js';

const wood=0x542b2b,frame=0x893e2a,honey=0xe49d56,ivory=0xffe9b7;
const glass=0x20314b,slate=0x234759,slab=0x787581,brass=0xedb449;
const signs=[-1,1];
const colors=[
 [0xffe1a9,0xcc3d21,0x267774],[0xffd690,0x82362e,0x39733c],
 [0xbf7043,0x1f6061,0xc22a28],[0xfff2da,0xd65a32,0xb52c22],
 [0x9f5738,0xca3a24,0x1e804d]
];

// A cross-gable is open at the eaves so the rafters project beyond
// the stone walls. The ridge follows the depth of the house.
export function gable(b,h,w,d,pitch,plaster,roof,snow=false,simple=false){
 const ridge=h+w*pitch;
 for(const k of signs){
   b.tri(v(-w,h,k*d),v(w,h,k*d),v(0,ridge,k*d),plaster,.1,v(0,0,k));
   const span=w+(simple?.21:.56),z=d+(simple?.24:.89),y=h-(span-w)*pitch;
   const p=v(k*span,y),q=v(0,ridge+.05);
   b.bar(p,q,z*2,.227,roof,.143);
   if(simple)continue;
   if(snow)b.bar(place(p,0,.196,0),place(q,0,.196,0),z*2+.12,.264,0xebfbff,.182);
   else for(let j=0;j<9;j++){
     const c=p.clone().lerp(q,j/9);
     b.block(place(c,0,.112,0),.144,.083,z*2,tint(roof,j%3===0?.82:1.176),.133);
   }
   for(const side of signs){
     b.bar(place(p,0,-.043,z*side),place(q,0,-.043,z*side),.096,.276,wood);
     b.bar(place(p,0,.007,(z+.067)*side),place(q,0,.007,(z+.067)*side),.086,.094,honey);
   }
   b.block(place(p,0,-.049,0),.161,.176,2*z+.28,wood);
   for(let j=0;j<4;j++){
     const c=p.clone().lerp(q,.143+.24*j);
     b.block(place(c,0,-.19,0),.191,.148,z*2+.26,frame);
   }
 }
}

function windowBox(b,x,y,z,paint,warm,box){
 const panes=warm?0xffc358:0x477d9c;
 b.block(v(x,y,z),.84,1.22,.084,wood);
 b.block(v(x,y,z+.054),.621,.932,.062,panes,warm?-.447:.357);
 b.block(v(x,y,z+.103),.078,1.051,.067,ivory);
 b.block(v(x,y+.106,z+.103),.693,.078,.061,ivory);
 for(const k of signs){
   b.block(v(x+k*.57,y,z+.016),.277,1.106,.089,paint);
   for(const s of signs)b.block(v(x+k*.573,y+.297*s,z+.081),.271,.062,.044,wood);
 }
 b.block(v(x,y-.592,z+.073),1.021,.148,.258,ivory);
 if(!box)return;
 b.block(v(x,y-.718,z+.254),1.319,.244,.361,frame);
 for(let j=0;j<9;j++){
   const c=v(x-.554+j*.139,y-.491+.041*sin(4*j),z+.306);
   b.orb(c,.161,.126,.155,0x49742b,4,2);
   b.orb(place(c,0,.052,.124),.104,.095,.09,j%3?0xe12736:0xfd8067,4,2,-.164);
 }
}
export function chalet(index,snow=false,simple=false){
 const b=new Shape(),rand=rng(742+index);
 const [plaster,roof,paint]=colors[index%colors.length];
 const h=index%2?5.144:4.671,w=index%3===2?2.53:2.754,d=2.166;
 b.block(v(0,simple?-2.843:-1.19),w*2+.154,simple?5.982:2.689,2*d+.16,slab);
 b.block(v(0,h/2),2*w,h,2*d,plaster,.034);
 gable(b,h,w,d,.574,wood,roof,snow,simple);
 b.block(v(1.296,h+1.068,-.56),.69,2.34,.681,slab);
 b.block(v(1.296,h+2.222,-.56),.914,.243,.832,wood);
 if(simple){
   b.block(v(0,2.354),2*w+.1,.321,2*d+.097,frame);
   for(const k of signs){
     b.block(v(k*(w-.164),h*.5),.213,h,2*d+.23,frame);
     for(const i of signs)for(const y of [1.24,3.53]){
       b.block(v(k*w,y,i*1.23),.1,1.34,.893,glass);
       b.block(v(i*1.48,y,k*d),.891,1.32,.113,glass);
     }
   }
   return b;
 }
 b.block(v(0,1.187,d+.062),1.241,2.348,.191,wood);
 b.block(v(0,1.08,d+.18),.953,2.126,.081,paint);
 b.block(v(0,1.702,d+.225),.584,.557,.064,ivory,-.228);
 b.orb(v(.362,1.043,d+.302),.086,.086,.095,brass,6,4,.61);
 for(const k of signs){
   for(const s of signs){
     b.block(v(k*(w-.07),h*.5,s*(d-.039)),.221,h+.06,.221,wood);
     b.block(v(k*w,2.21,s*1.38),.091,4.454,.138,frame);
     for(const y of [1.36,3.483]){
       b.block(v(k*w,y,s*.823),.094,1.264,.842,wood);
       b.block(v(k*(w+.061),y,s*.821),.057,1.017,.635,glass,.22);
       b.block(v(k*(w+.115),y,s*.821),.064,.083,.636,ivory);
     }
   }
   windowBox(b,1.743*k,1.302,d,paint,rand()>.72,true);
 }
 for(const k of [-1,0,1])windowBox(b,k*1.598,3.55,d,paint,rand()>.58,false);
 for(const y of [2.36,h])b.block(v(0,y),2*w+.192,.219,2*d+.194,frame);
 // Balcony with alternating painted balusters and carved brackets.
 const ledge=d+.96;
 b.block(v(0,2.446,d+.429),2*w+.251,.225,1.206,frame);
 b.block(v(0,3.228,ledge),w*2+.222,.131,.147,honey);
 for(let j=0;j<=18;j++){
   const x=w*(j/9-1);
   b.block(v(x,2.841,ledge),.202,.63,.124,wood);
   b.block(v(x,2.841,ledge+.053),.125,.236,.137,j%3?honey:paint);
   if(j%6===0)b.bar(v(x,1.768,d),v(x,2.383,ledge),.135,.17,wood);
 }
 b.rod(v(0,h+.694,d),v(0,h+.694,d+.11),.379,honey,12,.17);
 b.rod(v(0,h+.694,d+.109),v(0,h+.694,d+.131),.29,glass,12,.316);
 return b;
}

export function clockTower(){
 const b=new Shape();
 const patina=0x21817b,cap=0x17535c;
 b.block(v(0,2.941,-1.893),5.739,5.916,3.946,ivory,.044);
 b.block(v(0,5.951,-1.893),6.244,.409,4.431,frame);
 b.rod(v(0,6.044,-1.893),v(0,8.64,-1.893),3.714,0xe55031,6,.2,1.241,false);
 const spire=v(0,0,.946);
 b.block(place(spire,0,4.611,0),3.273,9.802,3.274,0xffecbb);
 b.block(place(spire,0,8.74,0),3.583,2.763,3.582,0xeeaf51);
 for(const y of [.262,4.478,6.617,7.471,10.184]){
   b.block(place(spire,0,y,0),3.857,.245,3.857,y>5?cap:frame);
   b.block(place(spire,0,y+.168,0),3.713,.158,3.713,ivory);
 }
 for(const k of signs){
   for(const j of signs){
     b.block(v(k*1.57,3.473,.946+j*1.576),.277,6.377,.263,0xde8545);
     b.block(v(k*.615,5.611,.946+j*1.653),.562,1.528,.146,slate);
     b.rod(v(k*.615,6.332,.946+j*1.582),v(k*.615,6.332,.946+j*1.725),.288,slate);
   }
   for(let i=0;i<3;i++){
     const z=-.648-i*1.208;
     b.block(v(k*2.886,3.056,z),.107,2.854,.768,cap);
     b.rod(v(k*2.869,4.432,z),v(k*2.948,4.432,z),.383,cap);
     b.block(v(k*2.953,3.159,z),.061,2.699,.073,0xffdc93,-.227);
   }
 }
 b.block(v(0,1.266,2.604),1.783,2.53,.229,wood);
 b.rod(v(0,2.541,2.515),v(0,2.541,2.72),.89,wood,15);
 b.rod(v(0,2.768,2.719),v(0,2.768,2.763),.405,brass,15,.501);
 for(const i of [0,1,3]){
   const dial=new Shape(),z=1.819;
   dial.rod(v(0,0,z-.15),v(0,0,z+.014),1.261,cap,28,.156);
   dial.rod(v(0,0,z+.012),v(0,0,z+.082),1.133,ivory,28,-.147);
   for(let j=0;j<12;j++){
     const t=TAU*j/12;
     const p=r=>v(r*cos(t),r*sin(t),z+.089);
     dial.bar(p(.981),p(j%3===0?.731:.838),.095,.097,wood,.088,axisZ);
   }
   dial.bar(v(.133,-.111,z+.138),v(-.464,.366,z+.138),.135,.159,wood,.198,axisZ);
   dial.bar(v(-.117,-.064,z+.138),v(.754,.491,z+.138),.103,.147,wood,.198,axisZ);
   dial.orb(v(0,0,z+.23),.151,.151,.091,brass);
   b.add(dial,place(spire,0,8.774,0),1,i*PI*.5);
 }
 // Copper ogee roof and wind vane.
 let last=[10.261,2.666];
 for(const [y,r,c] of [[11.277,1.251,cap],[11.581,1.219,brass],[12.553,1.85,patina],
     [13.128,1.59,patina],[14.697,.192,cap],[15.745,.052,brass]]){
   b.rod(place(spire,0,last[0],0),place(spire,0,y,0),last[1],c,12,.41,r,false);
   last=[y,r];
 }
 b.orb(place(spire,0,14.962,0),.337,.329,.337,brass,10,6,.622);
 b.rod(v(-.968,15.554,.946),v(1.114,15.554,.946),.067,brass,6,.613);
 b.tri(v(-1.296,15.564,.946),v(-.76,15.892,.946),v(-.76,15.231,.946),brass,.661);
 b.quad(v(.632,15.73,.946),v(1.033,15.893,.946),v(1.033,15.211,.946),v(.632,15.37,.946),brass,.49);
 return b;
}
