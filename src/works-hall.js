import {v,axisY,axisZ,TAU,PI,sin,cos,abs,floor,place,tint,rng,lerp,blend,turn,smooth} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,steel,marine,bronze,honey,brass,rust,hot,model,lattice,bracket,guard,lantern,signs,wheel,flange,crown,section} from './wright.js';
import {pool} from './crucible-fx.js';

export const span=38.7,eave=30,peak=44,front=6,rear=342;
const cold=0x70caea;

// Cast radial glazing. Local positive Z faces into the building.
export function fan(b,p,r,c=steel,rays=12,arch=true,f=.347){
 const pt=(a,w,k=0)=>place(p,cos(a)*w,sin(a)*w,k);
 const n=rays*2;
 for(let j=0;j<n;j++){
   const a=j*PI/n,d=(j+1)*PI/n;
   for(let R of [r,r*.63])b.bar(pt(a,R),pt(d,R),.166,.249,c,f,axisZ);
   if(!(j%2))b.bar(pt(a,r*.229),pt(a,r),.151,.226,c,f,axisZ);
 }
 if(arch)b.bar(pt(PI,r),pt(0,r),.261,.34,c,f,axisZ);
 flange(b,p,r*.227,.29,c,16);
 flange(b,place(p,0,0,.28),r*.145,.161,honey,16);
}
export function arcadeTop(b,p,r,h,w,depth,c,gloss=.3,n=24){
 const pt=(i,offset,z)=>place(p,(r+offset)*cos(i*PI/n),(h+offset)*sin(i*PI/n),z);
 for(let i=0;i<n;i++){
   const z=i%2?.038:0;
   b.quad(pt(i,0,z),pt(i,w,z),pt(i+1,w,z),pt(i+1,0,z),tint(c,i%2?.889:1),gloss);
   b.quad(pt(i,0,z),pt(i,0,-depth),pt(i+1,0,-depth),pt(i+1,0,z),tint(c,.6,.73,.77),gloss);
 }
}
export function glassWindow(b,p,r,h,c=cold,j=0){
 const at=(x,y,z=0)=>place(p,x,y,z);
 const dark=0x253b50,gold=0xc48135;
 const color=k=>blend(c,k%2?0x9cedff:0xffe6c6,j%3?.103:.17);
 const n=8;
 for(let i=0;i<n;i++){
   let x=r*(2*i/n-1),w=2*r/n;
   for(let m=0;m<4;m++){
     let y=h*m/4,hi=y+h/4;
     b.quad(at(x,y),at(x+w,y),at(x+w,hi),at(x,hi),tint(color(i),.51+.085*m+.158*((i+3*m+j)%5===1)),-.596,null,color(i));
   }
   b.block(at(x,h*.5,.091),.104,h,.196,dark,.31);
 }
 for(let i=0;i<=4;i++)b.block(at(0,i*h/4,.086),r*2.06,.144,.243,dark,.32);
 for(let i=0;i<18;i++){
   const a=i*PI/18,d=a+PI/18;
   b.tri(at(0,h),at(r*cos(a),h+r*sin(a)),at(r*cos(d),h+r*sin(d)),color(i),-.642);
 }
 for(let k of signs){
   b.block(at(r*k,h*.5,.077),.354,h,.492,iron,.54);
   b.block(at(r*k*.5,h*.5,.196),.224,h,.386,black,.44);
 }
 const head=at(0,h,.225);
 fan(b,head,r,iron,10);
 arcadeTop(b,place(head,0,0,.039),r,r,.437,.384,gold);
 b.block(at(0,-.215,.098),2*r+.896,.512,.74,steel,.39);
}
// A pair of wrought arches with a lattice web. Horizontal girders run
// lengthwise above the moving crane decks.
function roofRib(){
 const b=new Shape();
 function point(t,beam=0){
   const a=t*PI*.5;
   return v((span-1.161+beam)*sin(a),eave-2.644+(14.362+beam)*cos(a),0);
 }
 for(let k of signs){
   const x=(span-1.153)*k;
   for(let i=0;i<18;i++){
     const a=k*i/18,d=k*(i+1)/18;
     for(let L of [0,1.944])b.bar(point(a,L),point(d,L),.536,.491,steel,.337,axisZ);
     b.bar(point(a,i%2?0:1.944),point(d,i%2?1.944:0),.311,.289,iron,.453,axisZ);
     if(i%2===0){
       b.bar(point(a),point(a,1.944),.277,.28,iron,.31,axisZ);
       flange(b,point(a),.436,.447,honey,8);
     }
   }
   b.block(v(x,10.468,0),1.714,37.889,1.594,iron,.47);
   for(let i of signs)b.block(v(x+i*.856,10.46,0),.315,37.77,2.102,steel,.445);
   for(let y of [-2,4.85,12.79,14.81,24.631,28.062]){
     b.block(v(x,y,0),2.604,.434,2.298,honey,.513);
     b.block(v(x,y+.324,0),2.42,.228,2.107,black,.507);
   }
   b.bar(v(x,18.379),point(.496*k),.971,1.203,iron,.414,axisZ);
   b.bar(v(x,16.967),v(k*19.879,30.495),.496,.456,steel,.422,axisZ);
   lattice(b,v(0,31.172,0),v(k*36.996,31.172,0),1.433,3.562,iron,axisY,.264);
   for(let i of [7.92,15.373,23.28]){
     let u=Math.asin(i/37.54)*2/PI;
     b.rod(v(k*i,31.498),point(k*u),.118,steel,6,.411);
     b.cyl(v(k*i,32.021),.274,.485,brass,7,.451);
   }
 }
 b.rod(v(0,31.98),v(0,42.7),.328,iron,9,.452);
 b.rod(v(0,31.846,.5),v(0,31.846,-.5),1.451,bronze,12,.376);
 crown(b,v(0,31.731,.541),1.225);
 return b;
}
function roofSheet(){
 const b=new Shape();
 const q=(i,z,d=0)=>v((span+.11)*sin(i*PI/36),eave-2.315+(16.15+d)*cos(i*PI/36),z);
 for(let i=-18;i<18;i++){
   const lit=[2,3,4,7,8,12].includes(floor(abs(i+.5)));
   for(let j=0;j<5;j++){
     let a=-10.51+4.204*j;
     let c=lit?tint(0x88bdde,j%3?.719:.539):i%2?0x243449:0x172439;
     b.quad(q(i,a),q(i+1,a),q(i+1,a+4.224),q(i,a+4.224),c,lit?-.687:.27);
     if(lit)b.bar(q(i,a,-.108),q(i+1,a,-.108),.258,.212,iron,.47);
   }
   b.bar(q(i,-10.51,-.202),q(i,10.51,-.202),.377,.387,black,.45);
 }
 return b;
}
function wallBay(index){
 const b=new Shape();
 for(let x of [-4.394,4.394])glassWindow(b,v(x,15.551,.095),3.426,8.836,index%3===1?0xf8ac63:0x7fd6eb,index);
 for(let y of [-2.17,1.19,9.886,13.844,15.038,28.817]){
   b.block(v(0,y,.451),21.025,.436,1.013,iron,.39);
   b.block(v(0,y+.329,.584),21,.181,1.214,tint(steel,.87),.38);
 }
 for(let k of signs){
   b.block(v(9.395*k,8.289,.522),1.087,34.8,.978,marine,.43);
   for(let j of [0,1,2]){
     let x=(7.711-.886*j)*k;
     b.cyl(v(x,1.943,1.133),.324,22.98,j===2?rust:steel,10,.49);
     for(let y of [-3.814,6.719,10.61])b.cyl(v(x,y,1.133),.46,.316,honey,10,.642);
   }
 }
 b.block(v(0,13.363,2.837),21,.417,5.75,iron,.519);
 guard(b,v(-10.5,13.528,5.524),v(10.5,13.528,5.524),1.541);
 lattice(b,v(-10.51,12.512,5.32),v(10.51,12.512,5.32),1.421,2.32,steel);
 b.cyl(v(0,6.623,4.239),.077,13.763,honey,7);
 for(let i of [-1,0,1]){
   const a=-10.551,c=10.551;
   let y=6.362+1.664*i;
   b.rod(v(a,y,1.836),v(c,y,1.836),.636,i?bronze:iron,11,.54);
   for(let x of [-7.262,2.688,8.837])b.rod(v(x,y,1.836),v(x+.418,y,1.836),.827,steel,12,.4);
 }
 return b;
}
function oven(i){
 const b=new Shape();
 const cut=(y,h,r,c,s=r,fn=.342)=>section(b,0,y,0,h,r,c,28,fn,s);
 cut(-7.941,1.824,6.777,black);cut(-6.186,8.732,6.381,rust,5.784);cut(2.473,6.759,5.953,iron,5.626);
 cut(9.15,4.833,5.735,marine,3.479);
 cut(13.849,2.43,3.65,iron,1.486);cut(16.246,10.1,1.581,coal);
 for(let [h,r] of [[-6,6.609],[.737,6.19],[2.184,6.267],[8.61,5.984],[12.44,4.535],[15.689,2.484],[17.787,1.793]]){
   cut(h,.646,r,steel);
   cut(h+.153,.282,r+.089,honey);
 }
 for(let j=0;j<16;j++){
   let a=j*TAU/16;
   const qp=(y,m=6.316)=>v(sin(a)*m,y,cos(a)*m);
   b.bar(qp(2.638,5.997),qp(8.759,5.733),.391,.733,bronze,.471);
   let p=turn(v(0,5.48,5.94),a+.207);
   b.block(p,1.416,3.51,.343,coal,.44,a+.207);
   for(let k=-2;k<=2;k++)b.block(place(p,.236*sin(a+.207),k*.58,.236*cos(a+.207)),.965,.283,.097,i?0xffa325:hot,-.964,a+.207);
 }
 const mid=v(0,-2.63,6.83);
 b.block(v(0,-3.887,5.24),10.112,6.249,3.126,black,.417);
 arcadeTop(b,mid,4.164,4.194,.891,.921,bronze,.64);
 b.rod(place(mid,0,0,-.129),place(mid,0,0,.017),4.188,hot,29,-.876);
 b.block(place(mid,0,-1.885,.005),8.386,3.864,.121,hot,-.946);
 for(let k of signs){
   b.block(place(mid,4.508*k,-2.117,.144),.923,4.333,.976,steel,.445);
   b.block(place(mid,4.571*k,.269,.21),1.302,.457,1.194,brass,.521);
 }
 for(let j=-4;j<=4;j++){
   const h=3.708*Math.sqrt(1-(j/4.934)**2);
   b.block(place(mid,.841*j,(h-4.299)*.5,.37),.287,h+4.299,.386,black);
 }
 for(let y of [-1.989,.625])b.block(place(mid,0,y,.427),8.612,.342,.37,black);
 return b;
}

function lines(){
 const b=new Shape();
 for(let x of [-23,-13,13,23]){
   b.block(v(x,29.592,0),1.337,1.166,21.018,coal,.55);
   for(let k of [-1,1])b.block(v(x,29.6+k*.539,0),1.828,.23,21.048,honey,.387);
 }
 for(let k of signs){
   let x=k*28.723;
   b.block(v(x,20.751,0),2.984,.523,21.021,steel,.337);
   guard(b,v(x-1.418*k,21.008,-10.53),v(x-1.418*k,21.008,10.51),1.572,brass,1.772);
   for(let j of [-1,0,1]){
     let p=v(x+k*1.726,18.151+j*1.656,0);
     b.rod(place(p,0,0,-10.505),place(p,0,0,10.505),.637,j?bronze:iron,12,.489);
     for(let i of [-8.4,.124,7.248])b.rod(place(p,0,0,i),place(p,0,0,i+.414),.767,brass,11,.489);
   }
   for(let z of [-4.22,4.22]){
     bracket(b,v(x-1.429*k,26.778,z),v(x-4.733*k,26.778,z),1.811);
     b.rod(v(x-4.718*k,26.778,z),v(x-4.718*k,24.596,z),.102,iron,8,.422);
     lantern(b,v(x-4.718*k,23.602,z),1.736);
   }
 }
 return b;
}
function runnerBridge(index){
 const b=new Shape(),height=index%2?17.445:16.312;
 b.block(v(0,height,0),64.634,.484,3.38,iron,.478);
 for(let k of signs){
   lattice(b,v(-32.545,height-1.43,k*1.552),v(32.545,height-1.43,k*1.552),1.97,2.431,steel,axisY,.25);
   guard(b,v(-32,height+.24,k*1.552),v(32,height+.24,k*1.552),1.741,honey,1.426);
   b.block(v(0,height-.332,k*1.65),63.66,.291,.331,brass,.471);
   for(let x of [5.661,18.483]){
     b.cyl(v(k*x,(height+29.519)/2,0),.178,29.519-height,steel,9,.39);
     b.cyl(v(k*x,height-3.444,0),.124,3.064,honey,8,.39);
     lantern(b,v(k*x,height-5.513,0),1.698,true);
   }
 }
 return b;
}
function shafts(land,j,z){
 const b=new Shape();
 for(let k of signs){
   const a=(x,y,d)=>v(k*x,y,z+d);
   const N=k<0?4:3;
   for(let l=0;l<N;l++){
     let Z=(l-1.5)*4+1.39*cos(j*3.3),d=1.39;
     let start=a(36.71,26.183,Z),end=a(4.271,-.932,Z+7.422);
     const high=[place(start,0,0,-d),place(start,0,0,d)],low=[place(end,0,0,-d*1.632),place(end,0,0,d*1.632)];
     let sides=[0,.174,.844,1];
     for(let i=0;i<3;i++){
       const q=(m,t)=>lerp(lerp(high[0],high[1],sides[m]),lerp(low[0],low[1],sides[m]),t);
       const colors=j%4===1?0xffbd71:0x9ddfff;
       const idx=b.count;
       for(let [m,t] of [[i,0],[i+1,0],[i+1,1],[i,1]]){
         b.vert(q(m,t),axisY,colors,t||m===0||m===3?0:.193);
       }
       b.idx.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
     }
   }
 }
 const m=b.mesh(land.fx.shafts,land.atmos);m.renderOrder=12;
}
function troughs(land){
 let b=new Shape(),flow=new Shape();
 for(let k of signs){
   for(let x of [8.369,24.371]){
     for(let [shift,w,c,ht] of [[0,4.762,black,.964],[-2.279,.632,steel,1.886],[2.279,.632,steel,1.886],[-2.362,.347,bronze,2.026],[2.362,.347,bronze,2.026]]){
       b.block(v((x+shift)*k,-7.873+ht*.5,-180),w,ht,405,c,.416);
     }
     flow.block(v(k*x,-6.742,-180),4.084,.594,405,pool,-.65);
     for(let j=0;j<25;j++){
       let z=23-j*16.5+(x>16?1:0);
       b.block(v(k*x,-5.728,z),5.248,.487,1.301,iron,.52);
       b.block(v(k*x,-5.501,z),5.366,.117,.617,brass,.42);
     }
   }
   for(let x of [15.6,18.7]){
     b.rod(v(x*k,-6.87,36),v(x*k,-6.87,-396),.661,bronze,8,.514);
   }
 }
 b.mesh(land.view.surface,land.ground);flow.mesh(land.fx.heat,land.atmos);
}
export function* rollingHall(land){
 const {view}=land;
 const block=new Shape();
 for(let k of signs)block.block(v(k*(span+1),12.58,-174),2.07,40.631,336.81,0x95473c);
 block.mesh(land.fx.brick,land.ground);
 let ground=new Shape();ground.block(v(0,-8.614,-180),116.6,1.725,482,0x393442,.376);
 for(let j=-4;j<=4;j++)ground.block(v(j*7.685,-7.689,-175),.26,.169,459,iron,.527);
 ground.mesh(view.surface,land.ground);yield;
 troughs(land);yield;
 const r=rng(land.seed+377);
 for(let j=0;j<=16;j++){
   const z=-front-j*21;
   model(land,'roof-truss',roofRib,v(0,0,z),1,0,330);
   if(j===16)break;
   model(land,'roof-panel',roofSheet,v(0,0,z-10.5),1,0,332);
   model(land,'ceiling-lines',lines,v(0,0,z-10.5),1,0,214);
   if(j%2===0)shafts(land,j/2,z-10.5);
   for(let k of signs){
     let index=(j+(k>0?1:0))%3;
     const yaw=-k*PI*.5,mark=z-10.5;
     model(land,'brickbay'+index,()=>wallBay(index),v(span*k,0,mark),1,yaw,288);
     const ovenType=(j+(k>0?1:0))%2;
     if((j+3*k)%4!==2&&!(j>=9&&j<=11&&k<0)){
       const p=v(k*32.904,0,mark+.264);
       model(land,'kiln'+ovenType,()=>oven(ovenType),p,v(1,r(.85,1.056),1),yaw,206);
       land.vapors.push((state,lights,steam,vis)=>{
         let d=land.view.camera.position.z-mark;
         if(d<2||d>129)return;
         lights.add(v(k*25.44,-2.786,mark),17.276,11.463,0xff8128,vis*.815*(1-smooth(52,129,d)),0);
       });
     }else{
       const gear=land.actor('belt-drive'+index,()=>wheel(7.458,index===0?rust:marine,brass,46,10),v(k*29.198,4.19,mark),1,yaw);
       gear.userData.mobile=true;
       land.updaters.push(({age:t,s})=>{gear.visible=s+mark<24&&s+mark> -167;gear.rotation.order='YXZ';gear.rotation.z=k*t*.337+index});
     }
   }
   if([0,4,8,12,15].includes(j)){
     const i=j%2;
     model(land,'bridge'+i,()=>runnerBridge(i),v(0,0,z-(j===4?11:j===8?10:j===12?-.141:j===15?11:8)),1,0,199);
   }
   yield;
 }
}
