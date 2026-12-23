import {v,axisY,sin,cos,PI,rng,place,lerp,tint,blend,windowed,smooth,clamp} from '../math.js';
import {Shape} from '../shape.js';
import {marquee} from './attract.js';
import {label} from './letters.js';
import {relief} from './pixels.js';
import {token,spark,white,pink,cyan,gold,red,mint} from './art.js';
import {tube} from './tube.js';
import {creditTime} from './round.js';
import {burst} from './prizes.js';

const black=0x070514,rubber=0x110e23,slate=0x23233f,chromeTrim=0x686189;
const sides=[-1,1];

function bezelRing(x,y,z,r){
 const line=[];
 for(let j=0;j<4;j++){
   const u=j===0||j===3?1:-1,d=j<2?1:-1;
   for(let i=0;i<=5;i++){
     const a=(j+i/5)*PI*.5;
     line.push(v(u*(x-r)+r*cos(a),11.721+d*(y-r)+r*sin(a),z));
   }
 }
 return line;
}

function bezel(b,glow){
 const bands=[
   [27.4,18.26,.081,2.68,black,0],
   [27.55,18.51,.39,2.81,chromeTrim,.713],
   [27.97,18.91,1.1,3.16,rubber,.63],
   [28.17,19.12,1.18,3.45,glow,-.92],
   [30.21,20.47,2.64,3.11,slate,.451],
   [30.65,20.93,2.86,3.1,black,.381],
   [30.91,21.21,2.89,3.2,glow,-1],
   [32.26,22.39,2.88,3.07,rubber,.128],
   [33.73,23.16,2.817,.21,black,.33]
 ];
 let last;
 for(const [x,y,z,r,c,f] of bands){
   const next=bezelRing(x,y,z,r);
   if(last)b.band(next,last,c,f);
   last=next;
 }
}

function stick(b,x,lever=b){
 const z=13,y=-8.46;
 b.cyl(v(x,y,z),5.32,1.05,black,32,.7,4.87);
 b.cyl(v(x,y+.61,z),4.95,.31,0xff4885,28,-.83);
 b.cyl(v(x,y+1,z),4.88,.65,slate,28,.65,4.14);
 for(let j=0;j<4;j++)
   b.cyl(v(x,y+1.68+j*.442,z),4.02-j*.707,.49,rubber,24,.572,3.37-j*.718);
 const A=v(x,y+2.2,z),B=v(x+1.95,y+11.33,z+1.398);
 b=lever;
 b.rod(A,B,.868,0xb9cae7,24,.98);
 b.rod(lerp(A,B,.51),lerp(A,B,.73),1.1,black,24,.496);
 b.orb(B,3.91,3.91,3.91,0xf80c35,32,22,.89);
 const shine=place(B,1.16,1.854,3.041);
 b.orb(shine,.651,.489,.396,0xffd9c7,12,8,-.79);
 b.orb(place(B,2.24,1.077,3.001),.257,.238,.257,0xff977d,10,6,-.87);
}

function button(b,x,z,c,cap=b){
 const base=-8.127;
 const layer=(y,r,h,paint,f=.46,r2=r)=>b.cyl(v(x,base+y,z),r,h,paint,24,f,r2);
 layer(0,3.884,.896,black);
 layer(.66,3.531,.58,tint(c,.672),.497,3.426);
 layer(.971,3.32,.382,black);
 b=cap;
 layer(1.438,2.911,.746,c,.923);
 layer(1.951,2.866,.286,c,-.17,2.667);
 layer(2.091,2.56,.043,blend(c,white,.127),.61);
 b.hoop(v(x,base+2.15,z),axisY,2.25,.089,white,21,4,-.87,1.684,3.4);
}

// A coin tossed in from the aisle pitches flat to clear the slot.
// The last stretch is entirely horizontal. It disappears behind the trim.
const toss=-2.835,align=-2.295,inserted=-2.063;
const slot=v(6.8,-30.01,17.1);

export function quarter(t){
 const u=clamp((t-toss)/(align-toss)),k=(inserted-t)/(inserted-toss);
 const p=place(slot,29*(1-smooth(.13,1,u)),(1-u)**2*(198*u-3),-2.97+40*k+18.96*k*k);
 const flip=-PI*.5+2.5*PI*(1-u);
 return {p,flip,spin:.416*sin(PI*u)};
}

function credit(land){
 const {sprites,cast}=land;
 const disk=relief(token,2).geometry();
 disk.translate(0,0,1);
 const coin=cast.piece(disk,1,false);
 cast.callbacks.push(({age:t})=>{
   if(t<toss||t>creditTime+.41)return;
   if(t<=inserted){
     const {p,flip,spin}=quarter(t);
     const size=.347*smooth(toss,toss+.081,t);
     cast.put(coin,cast.pose(p,spin,size,flip));
   }
   for(let i=1;i<=8;i++){
     const time=t-i*.018;
     if(time<toss||time>align)continue;
     const {p}=quarter(time);
     const r=windowed(toss,toss+.116,align-.11,align,time)*(1-i/10);
     sprites.put(i%3?'dot':'spark',p,r*(i%3?.78:.253),0,1,i%2?gold:white);
   }
   burst(sprites,place(slot,0,.18,.52),t-creditTime,.405,5.9,[white,gold,pink],15);
 });
}

function controls(b,glow,land){
 b.block(v(0,-12.83,10),66.9,6.82,18.6,rubber,.37);
 b.block(v(0,-8.945,10),66.4,.984,18.6,slate,.689);
 b.block(v(0,-8.99,19.43),66.8,.436,.48,glow,-1);
 for(let j=0;j<5;j++){
   const c=[0xfb386c,0xff7a21,0xffce2d,0x09dbdf,0x7e49fa][j];
   b.block(v(0,-10.732-j*.473,19.425),66.734,.376,.34,c,-.89);
 }
 for(const x of [-31.3,-6.5,4.7,31.3])for(const z of [5.24,17.81]){
   b.cyl(v(x,-8.349,z),.32,.252,chromeTrim,8,.8);
   b.block(v(x,-8.217,z),.483,.056,.067,black,0,.7);
 }
 // Two painted swoops under the buttons.
 for(let j=0;j<3;j++){
   const c=[red,gold,cyan][j],x=-27+.94*j;
   b.bar(v(x,-8.408,18.72),v(x+14,-8.408,4.34),.577,.089,c,-.792);
   b.bar(v(7+j,-8.408,18.72),v(21+j,-8.408,4.34),.577,.089,c,-.792);
 }
 const lever=land?new Shape():b;
 stick(b,-17.61,lever);
 const cap=land?new Shape():b;
 button(b,10.58,13.21,0xff2746,cap);
 button(b,18.67,11.24,0xffb21b);
 button(b,26.74,12.29,0x19cfe7);
 if(!land)return;
 credit(land);
 const handle=lever.mesh(land.view.surface,land.ground);
 const x=-17.61,y=-6.26;
 handle.geometry.translate(-x,-y,-13);
 handle.position.set(x,y,13);
 const push=cap.mesh(land.view.surface,land.ground);
 handle.userData.mobile=push.userData.mobile=true;
 land.updaters.push(({age,wave})=>{
   handle.visible=push.visible=age<1.39;
   if(!push.visible)return;
   handle.rotation.z=.412*windowed(-2.58,-1.906,-1.539,-.9,age)-.11*windowed(-.84,-.578,-.31,-.114,age);
   push.position.y=-.864*Math.max(windowed(-1.861,-1.648,-1.479,-1.23,age),windowed(0,.096,.203,.365,wave));
 });
}

function headerPanel(b,index,glow){
 // Overhanging light box. Twin banks of speaker slots under the lip.
 b.block(v(0,43.93,1.07),67.5,20.97,12.2,black,.221);
 b.block(v(0,44.81,7.4),65.54,17.38,.767,slate,.251);
 b.block(v(0,44.81,7.88),64.66,16.58,.394,0x170938,-.66);
 for(const k of sides){
   b.block(v(0,44.81+k*8.36,8.167),65.08,.316,.29,glow,-1);
   b.block(v(k*32.4,44.81,8.11),.316,16.97,.317,glow,-.92);
   for(let j=0;j<16;j++){
     const x=k*(12+j*1.19);
     b.block(v(x,34.696,7.29),.79,1.808,.363,slate,.44);
     b.block(v(x,34.696,7.472),.47,1.695,.2,black,.21);
   }
 }
 b.block(v(0,33.64,5.53),65.43,.31,2.881,0x7640ff,-.747);
 const sign=marquee(index);
 const unit=52/sign.w;
 b.add(relief(sign,.83),v(0,45,8.897),unit);
 for(const k of sides){
   const m=k===-1?token:spark.map(()=>glow);
   b.add(relief(m),v(k*28.7,44.293,8.929),5.73/m.w);
 }
}

function sidesAndSlot(b,glow){
 b.block(v(0,-31,2.34),67.31,32.1,25,black,.27);
 b.block(v(0,-31,14.97),36,26,.52,rubber,.43);
 b.block(v(0,-31,15.26),34.37,24.43,.291,black,.36);
 for(let j=0;j<2;j++){
   const x=j?slot.x:-slot.x;
   b.block(v(x,-27.2,15.67),8.76,10.32,1.17,chromeTrim,.7);
   b.block(v(x,-27.2,16.32),8.12,9.65,.57,rubber,.4);
   b.block(v(x,-25.44,16.75),6.68,4.715,.57,red,-1);
   b.add(relief(label('25¢')),v(x,-25.41,17.05),.339);
   b.block(v(x,slot.y,16.893),5.9,1.267,.38,black,.1);
 }
 for(const k of sides){
   const x=34.24*k;
   b.block(v(x,3.21,-1.67),1.53,102.52,12.8,rubber,.41);
   b.block(v(x,-31.07,6.24),1.53,28.54,18,slate,.47);
   b.block(v(x,-11.89,11),1.53,8.39,17.1,slate,.47);
   b.block(v(x,44.32,6.23),1.53,20.3,4.64,slate,.47);
   const rim=(z,y,l)=>b.block(v(x,y,z),.828,l,.444,glow,-.849);
   rim(4.931,12.61,43.83);
   rim(8.721,44.32,20.3);
   rim(19.761,-11.89,8.41);
   rim(15.454,-31.07,30.41);
   for(let j=0;j<4;j++){
     b.block(v(k*(21.35+j*2.82),-31.6,14.97),1.867,30,.346,[0x922abc,0xe9408e,0xff683f,0xffc22a][j],-.586);
   }
 }
 b.block(v(0,-47.63,4.13),69.8,1.83,29.8,rubber);
 b.block(v(0,-46.42,19.24),67.97,.43,.76,glow,-.961);
}

function machine(land,p,index,yaw,size){
 const b=new Shape(),glow=[pink,cyan,0xff9c2a,0x926bff,mint][index];
 bezel(b,glow);
 controls(b,glow,index?null:land);
 sidesAndSlot(b,glow);
 headerPanel(b,index,glow);
 const mesh=b.mesh(land.view.surface,land.ground);
 mesh.position.copy(p);
 mesh.rotation.y=yaw;
 mesh.scale.setScalar(size);
 const crt=tube(land,p,yaw,size,index);
 return [mesh,crt];
}

function arcadeFloor(land){
 const b=new Shape();
 // A hovering disk of arcade carpet. The illuminated hoops show the
 // outline of the floor against space as the train descends.
 const center=v(0,-50.271,55);
 b.cyl(center,117,4.114,black,56,.278,125);
 for(const [j,c] of [pink,cyan,0x4944f9].entries()){
   b.hoop(place(center,0,1.583-j*1.513,0),axisY,125-2.962*j,.446,c,64,4,-.817);
 }
 const rand=rng(791);
 for(let j=0;j<336;j++){
   const angle=rand(0,PI*2),r=rand(3,118);
   const p=v(sin(angle)*r,-48.189,55+r*cos(angle));
   const c=rand.pick([0x7436d3,0x1165b0,0xd6207e,0x473ca6]);
   b.block(p,rand(.26,1.81),.045,rand(1.37,5.73),c,-.924,r);
   if(j%3===0)b.block(place(p,2,0,.63),.56,.045,.56,cyan,-.81,angle);
 }
 return b.mesh(land.view.surface,land.ground);
}

export function* cabinets(land){
 const pieces=[arcadeFloor(land),...machine(land,v(),0,0,1)];
 yield;
 for(const k of sides){
   pieces.push(...machine(land,v(k*68.72,-1.43,10.96),k>0?1:2,-k*.351,.978));
   yield;
   pieces.push(...machine(land,v(k*106.47,-2.64,68.3),k>0?3:4,-k*1.303,.953));
   yield;
 }
 land.updaters.push(({age})=>{
   for(const mesh of pieces)mesh.visible=age<1.93;
 });
}
