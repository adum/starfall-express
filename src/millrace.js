import {T,v,axisY,PI,TAU,sin,cos,place,lerp,rng,min,abs,smooth,mod,tint,turn,blend} from './math.js';
import {Shape} from './shape.js';
import {stone,sea,brass,gold,red,ink,pearl,roof} from './bellavia.js';
import {bluff,rock} from './clifftown.js';
import {tree,hedge,batch,home} from './portico.js';
import {ripple} from './spume.js';

function windmill(){
 let b=new Shape();
 let section=(y,h,r,c,s=r)=>b.cyl(v(0,y+h*.5),r,h,c,19,.108,s);
 section(-.51,1.78,3.92,stone,3.722);
 section(1.22,10.847,3.582,pearl,2.678);
 section(4.62,.57,3.44,sea);
 section(5.14,.23,3.361,gold);
 section(11.57,.703,2.88,brass);
 section(12.17,.742,3.076,roof,2.771);
 section(12.896,3.431,2.77,red,.109);
 section(16.34,1.59,.072,brass);
 b.orb(v(0,16.198),.37,.319,.37,gold,8,4,.527);
 b.tri(v(0,17.86),v(1.972,17.288,-.75),v(0,16.842),red,-.14);
 for(let i=0;i<5;i++){
   let a=i*TAU/5;
   b.block(turn(v(0,2.36,3.481),a),1.328,2.688,.206,sea,.14,a);
   b.block(turn(v(0,2.611,3.627),a),.929,1.363,.139,ink,.27,a);
   b.block(turn(v(0,8.491,2.986),a),.962,1.783,.119,ink,.231,a);
   b.block(turn(v(0,7.465,3.016),a),1.309,.173,.343,gold,.2,a);
 }
 b.rod(v(0,10.316,1.999),v(0,10.316,3.941),.364,ink,12,.33);
 return b;
}
function rotor(){
 let b=new Shape();
 for(let i=0;i<4;i++){
   const a=PI*i*.5,point=(x,y,z=0)=>v(cos(a)*x-y*sin(a),sin(a)*x+y*cos(a),z);
   b.bar(point(0,0),point(0,8.722),.186,.271,0x75301c,.131);
   for(let j=0;j<7;j++){
     const y=1.83+.941*j,w=.367+.214*j;
     b.quad(point(.07,y),point(w,y,.186),point(w+.214,y+.962,.237),point(.063,y+.951),j===6||j===1?red:pearl,-.25);
     b.rod(point(-.339,y),point(w+.103,y,.227),.05,brass,5,.29);
   }
 }
 b.rod(v(0,0,-.28),v(0,0,.438),.847,red,18,.27,.751);
 b.rod(v(0,0,.428),v(0,0,.684),.472,gold,12,.44,.36);
 return b;
}
function mill(land,p,yaw,scale,seed){
 batch(land,'windmill',windmill,p,scale,yaw);
 let q=turn(v(0,10.316,4.021),yaw).multiplyScalar(scale).add(p);
 const sails=land.actor('sails',rotor,q,scale,yaw);
 land.updaters.push(({age})=>{
   sails.rotation.set(0,yaw,seed+(.656+.158*scale)*age,'YXZ');
 });
}
// A natural bridge worn through the middle of the outcrop.
function bridge(land,A,B){
 const b=new Shape(),r=rng(2176);
 let prev;
 for(let j=0;j<=28;j++){
   const t=j/28;
   let p=lerp(A,B,t),d=10.11-4.634*sin(PI*t)+r(-.527,1.053);
   let y=p.y+r(-1.146,.987);
   const bot=y-7.617-12.721*(1-sin(t*PI))**1.427;
   let f=[[d*.562,bot],[d,bot*.62+y*.38],[d+.18,y-2.482],[d-.628,y-.641],[d-1.314,y],[-d*.645,y+.255],[-d,y-2.513],[-d*.621,bot]];
   const row=f.map(([z,h])=>v(p.x+r(-.304,.304),h,p.z+z));
   if(j)for(let k=0;k<row.length;k++){
     const m=(k+1)%row.length,c=[0xbd643a,0xf5aa67,0xb8663b,0x5f9633,0x90c338,0x6d9d31,0xcb6136,0x9d5139][k];
     b.tri(row[k],row[m],prev[k],tint(c,r(.779,1.19)));
     b.tri(row[m],prev[m],prev[k],tint(c,r(.837,1.138)));
   }
   prev=row;
   if(j%4===0){
     const pt=v(p.x,y-.31,p.z);
     tree(land,pt,j,r(.74,1.381),j%3===1);
     hedge(land,place(pt,0,-.16,d-.76),j%3,r(1.767,2.957));
   }
 }
 b.mesh(land.view.terrain,land.ground);
}
// A curved lip and a falling curtain of foamy, braided rivulets. The
// descending white water is parameterized by free-fall time, not height.
function falls(land,all,bottom,top,width,a,start){
 const r=rng(start),b=new Shape(),d=turn(v(0,0,1),a),u=turn(v(1),a),H=top.y-bottom;
 function jet(t,x,y){
   let s=t*t;
   return top.clone().addScaledVector(u,x*width*(1-.068*sin(t*PI)+s*.159)).addScaledVector(d,y+(4.728*t+2.682*(1-(1-t)**8))).addScaledVector(axisY,.21+.282*(1-s)-H*s);
 }
 const W=land.view.tile?14:21;
 for(let i=0;i<W;i++){
   let a=i/W-.5,A=(i+1)/W-.5,z=sin(i*TAU/7)*.241+.226*cos(i*3.651);
   const hue=r.pick([0x19b1d1,0x37becd,0x9cf4f2,0x42d7e2,0x2db5d5,0x64e5e6,0x1f95bf]);
   let prev;
   for(let j=-1;j<=14;j++){
     let t=j/14;
     let p=jet(t,a,z),q=jet(t,A,sin((i+1)*TAU/7)*.241+.226*cos((i+1)*3.651));
     const light= .17+.312*(abs(t-.5)*2)**.65;
     if(j>=0)b.quad(prev[0],prev[1],q,p,blend(hue,0xecfffa,.061),-.526,null,blend(hue,0xddfff8,light));
     prev=[p,q];
   }
 }
 // Broken whitewater follows the lip across the cliff edge.
 const lip=rng(start*131);
 for(let j=0;j<=W;j++){
   const x=j/W-.5,y=lip(.29,1.608),w=width*lip(.38,1.086)/W;
   b.orb(jet(.055,x,y),w,w*.433,w*1.452,j%3?0xd5fffa:0x73f3f3,6,3,-.377);
 }
 for(let k of [-1,1]){
   rock(land,jet(.027,k*.558,.427).addScaledVector(axisY,-.946),start,1.219,.991,1.197,a);
 }
 b.mesh(land.view.surface,land.ground);
 const spray=new Shape(),bits=[];
 for(let i=0;i<(land.view.tile?75:143);i++){
   const x=r(-.514,.514),s=r(),w=r(.027,.152),g=r(.022,.134),h=r(.145,.881),start=spray.count;
   const p=jet(0,x,h),q=jet(1,x,h);
   spray.quad(p,place(p,.29,0,0),place(q,.29,0,0),q,s>.39?0xe0fffe:0xa7fffd,-.485);
   bits.push({x,s,w,g,h,start,v:r(.423,.729)});
 }
 let sheets=spray.mesh(land.view.surface,land.atmos);
 sheets.frustumCulled=false;
 let pos=sheets.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage);
 let basin=jet(1,0,0);basin.y=land.level;
 all.push({p:basin,width});
 let lace=new Shape();ripple(lace,1,.132,.146,64,1.519);
 let wave=lace.mesh(land.view.surface,land.atmos);wave.position.copy(basin);
 const sprayHead=new Shape();
 for(let i=0;i<29;i++){
   let x=r(-.637,.637)*width,z=r(-2.121,3.09),l=r(.562,2.42);
   sprayHead.orb(v(x,r(-.57,.75),z),l,.741*l,l,0xe9fff8,7,4,-.411);
 }
 const crest=sprayHead.mesh(land.view.surface,land.atmos);crest.position.copy(basin);crest.rotation.y=a;
 land.updaters.push(({s,age})=>{
   sheets.visible=s>117&&s<459;
   if(!sheets.visible)return;
   crest.position.y=land.level+.646+.336*sin(age*5.309+start);
   wave.rotation.y=a+.158*cos(age*1.39);
   wave.scale.set(width*(.827+.066*cos(age*2.6+width)),1,6.923+sin(age*1.982));
   let k=0;
   for(let bit of bits){
     let {x,s,w,g,h}=bit,t=mod(s+age*bit.v,1);
     const y=jet(t,x,h),z=jet(min(t+g,1.048),x,h),a=w*smooth(0,.087,t),c=a*.752;
     pos.setXYZ(k++,y.x-u.x*a,y.y,y.z-u.z*a);
     pos.setXYZ(k++,y.x+u.x*a,y.y,y.z+u.z*a);
     pos.setXYZ(k++,z.x+u.x*c,z.y,z.z+u.z*c);
     pos.setXYZ(k++,z.x-u.x*c,z.y,z.z-u.z*c);
   }
   pos.needsUpdate=true;
 });
}
export function* sunfalls(land){
 let all=[],r=rng(land.seed+6743);
 const {level}=land;
 bluff(land,-85,-399,23.38,22,20);
 bluff(land,-28,-404,17.2,16,16);
 bridge(land,v(-76,23.394,-402),v(-29,17.48,-407));yield;
 for(let [p,size,a] of [[v(-28,16.942,-401),1.184,.284],[v(-78,22.578,-399),1.308,.377],[v(-96,22.926,-400),.93,.391]])mill(land,p,a,size,p.x);
 for(let [x,z,h,w,d] of [[-28,-404,16.871,16,16],[-85,-399,23.053,22,20]]){
   for(let i=0;i<16;i++){
     const a=TAU*i/16;
     let p=v(x+w*cos(a)*.657,h,z+d*sin(a)*.615);
     if(i===3||i===4||i===5)continue;
     if(i%2===0&&i!==4)home(land,p,r.int(0,5),r(.085,.416),r(.781,1.158),2);
     else tree(land,p,i,r(1.135,2.367)*(i<8?.613:.858),i%4===1);
     hedge(land,place(p,w*.13*cos(a),-.054,d*.13*sin(a)),i%4,r(1.636,2.479),a);
   }
   yield;
 }
 for(let [x,y,z,w,a,seed] of [[-25.413,17.141,-391.674,10.207,.297,106],[-17.926,17.04,-395.476,3.447,.947,619],[-78,23.4,-382.281,13.73,.234,120],[-92,23.357,-382.166,4.86,-.162,123]]){
   falls(land,all,level,v(x,y,z),w,a,seed);yield;
 }
 // Terraced lemon groves below the mill. The west face opens towards
 // the viaduct so the low rise of the track reveals the falls all at once.
 for(let [x,z,y,scale] of [[-38,-373,-3.946,1],[-65,-368,1.212,1.283],[-16,-417,-4.056,.88],[-101,-376,4.352,1.647]]){
   bluff(land,x,z,y,8*scale,5.56*scale);
   for(let k=0;k<6;k++){
     let p=v(x+scale*(k-2.56)*1.783,y-.115,z+scale*1.557*sin(k*3.878));
     if(k%2===0)tree(land,p,k,scale*r(.821,1.368),k%3!==1);
     hedge(land,place(p,0,0,1.416),k%4,r(1.337,1.647)*scale);
   }
   yield;
 }
 land.falls=all;
}
