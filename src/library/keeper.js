import {v,place,sin,cos,smooth,lerp,windowed,max} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,star,bulb,tube,halo,overhead,target,oak,wood,brass,gold,lightGold,ruby,flame,midnight,mahogany,peacock,cedar} from './kit.js';
import {candle} from './light.js';
import {owlHead,eye,blink} from './readers.js';
import {openBook,titleLeaf} from './pages.js';
import {quill} from './furniture.js';
import {closed} from './bindery.js';

const station=411,plum=0x572445,teal=0x123a52;

function keeper(){
 const b=owlHead(true);
 // A soft scholar's cap with a bent gold tassel.
 b.cyl(v(0,.912,-.171),.684,.347,teal,18,.187,.812);
 b.cyl(v(0,.842,-.174),.737,.091,gold,18,.439);
 b.block(v(0,1.128,-.182),1.789,.117,1.789,midnight,.129,.773);
 b.block(v(0,1.189,-.182),1.762,.022,1.762,peacock,.148,.773);
 b.orb(v(0,1.202,-.181),.088,.071,.093,gold,7,5,.461);
 tube(b,[v(0,1.208,-.181),v(.741,1.203,.311),v(.913,1.152,.372),v(1.177,.758,.527)],.034,lightGold,.543);
 b.orb(v(1.18,.77,.53),.065,.077,.061,brass,7,5,.566);
 b.cyl(v(1.202,.618,.553),.087,.237,gold,8,.547,.046);
 return b;
}

function torso(){
 const b=new Shape();
 b.orb(v(),4.241,4.566,3.46,teal,19,12,.178,true,.644);
 b.orb(v(0,.28,2.286),3.457,3.923,1.868,0xf7c784,16,10,.108);
 for(const k of [-1,1]){
   b.rod(v(k*3.774,2.581,1.617),v(k*.996,.841,4.01),.815,0x184456,9,.218,.409,false);
   b.rod(v(k*3.71,2.817,1.545),v(k*1.108,1.253,4.073),.109,gold,7,.512);
   b.rod(v(k*2.025,1.319,3.636),v(k*.146,1.23,4.198),.869,ruby,8,.206,.461,false);
 }
 b.orb(v(0,1.285,4.21),.682,.701,.457,brass,9,6,.467);
 star(b,v(0,1.285,4.671),.49,lightGold);
 return b;
}

function pinions(k){
 const b=new Shape();
 const feathers=[0x743148,0xac4937,0xe89c48,0x82434a,0x5e2942];
 for(let i=0;i<11;i++){
   const angle=.168-i*.147;
   const reach=9.188-.326*i-.016*i*i;
   const a=v(.812*k,-.917,.287);
   const d=v(k*reach*cos(angle),reach*sin(angle),.068*i-.608);
   b.rod(a,d,1.092,feathers[i%5],9,.189,.427,true);
   b.orb(d,.427,.446,.433,feathers[i%5],9,6,.165);
   b.rod(lerp(a,d,.772),lerp(a,d,.849),.591,0xf6b14e,8,.318,.536);
   b.rod(lerp(a,d,.421),lerp(a,d,.467),.836,0xffd98c,8,.327,.764);
 }
 b.orb(v(1.852*k,-.793,.44),2.593,2.085,1.416,plum,14,8,.215);
 for(let j=0;j<7;j++){
   const t=.587-j*.307;
   const x=3.291*cos(t),y=2.068*sin(t);
   b.orb(v(k*x,y,1.177),.739,.613,.667,0xa5533c,10,6,.167);
   b.orb(v(k*x,y-.069,1.729),.159,.278,.187,0xffd39b,7,5,.266);
 }
 return b;
}

function seat(land,a){
 const b=new Shape();
 for(let k=-1;k<=1;k++){
   closed(b,v(0,10.02+.583*(1+k),-.316),14.586-.543*k,.571,6.542,[ruby,peacock,midnight][k+1],k*.126);
 }
 for(const k of [-1,1]){
   const x=k*9.406;
   b.block(v(x,5.503,-.316),4.923,10.207,5.583,mahogany,.249);
   for(const y of [.412,9.317,9.973,10.394]){
     b.block(v(x,y,-.316),6.026,.461,6.69,y>10?cedar:wood,.29);
     b.block(v(x,y+.226,-.316),6.21,.104,6.983,gold,.542);
   }
   b.cyl(v(k*6.93,5.013,2.426),.527,9.656,oak,12,.411);
   b.cyl(v(k*6.93,5.019,2.909),.147,10.037,gold,9,.458);
   const p=v(k*6.877,6.614,3.448);
   bulb(b,p,.578);
   b.cyl(place(p,0,.992,0),.779,.492,gold,9,.473,.104);
   b.rod(place(p,0,-.719,0),place(p,0,-1.258,-.724),.156,brass,8,.472);
   halo(land,station,a.at(p.x,p.y,p.z),8.75,flame,.548);
   land.shelve(a.at(x,.68,2.651),a.yaw,4.449,8.334);
 }
 for(const z of [-3.77,3.532]){
   b.block(v(0,9.942,z),16.923,.248,.33,gold,.456);
   for(let j=-8;j<=8;j++)star(b,v(j*.749,9.554,z),.147,lightGold);
 }
 land.props.put(overhead(b.geometry()),a.p,1,a.yaw);
}

export function spread(s,wave){
 return max(windowed(364,393,410,431,s),windowed(.087,.611,1.214,2.431,wave));
}

export function* custodian(land){
 const a=aisle(land,station),{p,at,yaw}=a;
 const cast=land.cast;
 seat(land,a);
 yield;
 const head=cast.piece(keeper,1,false),body=cast.piece(torso,1,false);
 const eyes=cast.piece(()=>eye(true),2,false);
 const wings=[-1,1].map(k=>cast.piece(()=>pinions(k),1,false));
 const volume=cast.piece(()=>openBook(ruby,3),1,false);
 const turn=titleLeaf(cast);
 const marker=cast.piece(()=>quill(0x7afbe6),1,false);
 const hit=target(land,5.414);
 const root=cast.pose(p,yaw).clone();
 yield;
 halo(land,station,at(0,17.412,-1.226),24,0xffac59,.393);
 candle(land,station-5,at(0,17.785,11.674),0xffd894,16,.697);
 cast.callbacks.push(({age,s,wave})=>{
   if(s<station-147||s>station+29)return;
   const attention=spread(s,wave),greet=windowed(.021,.398,1.247,2.282,wave);
   const t=age-21.591,f=sin(2.315*t);
   cast.stamp(body,root,v(0,15.631+.136*f,-.414),0,1,.047);
   const bow=.399-.26*attention+.051*f;
   const h=cast.pose(v(.284*f,20.475+.542*attention,.724),-.108*sin(2.306*t),4.249,bow,
      -.042-.067*cos(t*3.216)-.156*greet,root).clone();
   cast.put(head,h);
   const eyesOpen=blink(age,1.881);
   if(s>station-64&&s<station+9)hit(v(0,0,.889).applyMatrix4(h));
   const glance=sin(2.154*t);
   for(const k of [-1,1]){
     const dot=.487*k-.041*glance;
     cast.stamp(eyes,h,v(dot,.092+.031*attention,.969),0,v(1,eyesOpen,1));
     const tilt=-.994+1.299*attention+.136*f+.314*greet*(k>0?sin(11.786*t):.28);
     cast.stamp(wings[k>0?1:0],root,v(3.737*k,16.313,0),-.061*k,1,-.14,k*tilt);
   }
   const book=cast.pose(v(0,14.137+.087*f,5.531),.048*f,3.434,.927-.17*greet,0,root).clone();
   cast.put(volume,book);
   turn(book,smooth(19.941,21.375,age));

   cast.stamp(marker,root,v(5.214,14.209,4.506),0,1.794,.25,-.174+.092*f);
 });
}
