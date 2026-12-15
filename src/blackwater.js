import {v,PI,TAU,cos,sin,axisX,axisY,axisZ,place,rng,turn,tint,smooth,windowed,max} from './math.js';
import {Shape} from './shape.js';
import {brass,gold,glass,cream,green,teal,patina,oak,iron,black,coal,copper,stone,red,wine,water,
 W,sides,disc,lantern,tube,polar,brick,bevel} from './wick-iron.js';
import {spillway,waterfall} from './wick-pipes.js';
import {board} from './foundry-seals.js';

const clay=0x8f4838,oxblood=0x5a2a2b,bath=0xc99069,soot=0x252532,blue=0x224650,ash=0x7a5850;
// The landing and the lift-off share a stretch of the same river. The square
// clock towers belong to the hydraulic works, the rest grew up around them.
function clock(b,p){
 const point=(x,y,z)=>place(p,x,y,z);
 for(let [r,z,c,h] of [[4.31,.0,soot,.188],[4.026,.23,brass,.356],[3.801,.329,green,.414],[3.531,.408,0xffcd77,-.845]]){
   disc(b,r,z,.203,c,h,44,p);
 }
 for(let [r,z,h,c] of [[4.172,.187,.137,copper],[3.605,.508,.118,gold],[2.577,.53,.076,green],[2.27,.529,.039,wine]]){
   b.hoop(point(0,0,z),axisZ,r,h,c,45,5,.597);
 }
 for(let j=0;j<60;j++){
   const a=j*TAU/60;
   const at=r=>place(p,r*sin(a),r*cos(a),.559);
   b.bar(at(j%5?3.248:2.714),at(3.436),j%5?.067:.19,.112,black,.284,axisZ);
   if(j%5===0)b.orb(at(2.891),.162,.162,.136,black,7,4,.54);
 }
 for(let [a,r] of [[.855,3.15],[-1.127,2.065]]){
   const A=point(-sin(a)*.448,-cos(a)*.448,.643),B=point(r*sin(a),r*cos(a),.643);
   b.bar(A,B,.183,.145,black,.364,axisZ);
   b.rod(B,place(B,-.612*sin(a),-.612*cos(a),0),.021,black,5,.394,.216);
 }
 disc(b,.247,.72,.231,brass,.68,12,p);
}
function tower(){
 const b=new Shape();
 b.block(v(0,14.223),9.133,33.182,10.573,clay,.217);
 b.block(v(0,26.54),9.612,8.833,10.751,oxblood,.312);
 for(let [y,h,w,col] of [[.16,3.784,10.168,ash],[1.986,.487,10.4,stone],[3.089,.71,9.743,bath],
   [11.274,.632,9.882,bath],[11.881,.483,10.5,stone],[12.308,.39,10.017,copper],[22.191,.61,10.4,bath],
   [22.875,.821,10.908,iron],[29.659,.341,10.138,brass],[30.153,.52,10.448,bath],[30.84,.941,11.517,green]]){
   b.block(v(0,y,0),w,h,w+1.422,col,.316);
 }
 for(let side of sides){
   for(let j=0;j<9;j++){
     b.block(v(side*4.287,3.915+j*.882,5.367),.899,.812,.721,j%2?bath:ash,.374);
   }
   b.block(v(side*4.273,26.316,5.34),1.143,6.37,.851,clay,.301);
   b.cyl(v(side*4.227,16.854,5.73),.331,8.958,green,12,.468);
   b.cyl(v(side*4.227,26.31,5.827),.377,6.341,copper,12,.536);
   for(let y of [13.142,20.92,23.832,28.74])b.cyl(v(side*4.23,y,5.795),.523,.426,brass,12,.614);
 }
 for(let x of [-2.248,0,2.248]){
   for(let y of [8.615,27.443]){
     b.block(v(x,y-1.63,5.475),1.933,3.738,.431,black,.433);
     disc(b,.951,5.434,.481,black,.331,16,v(x,y));
     b.block(v(x,y-1.56,5.742),1.449,3.231,.141,0xffb45d,-.741);
     disc(b,.736,5.728,.173,0xffd07c,-.921,16,v(x,y));
     b.block(v(x,y-1.215,5.874),.163,3.898,.19,iron,.492);
     for(let k of [0,1.65])b.block(v(x,y-k,5.885),1.64,.156,.213,iron,.461);
     b.hoop(v(x,y,5.887),axisZ,.932,.156,bath,15,5,.381,0,PI);
     b.block(v(x,y-3.287,5.867),2.094,.312,.821,bath,.365);
   }
 }
 clock(b,v(0,17.14,5.667));
 b.cyl(v(0,31.94),5.578,1.719,teal,16,.641,5.184,false);
 b.orb(v(0,32.22),5.24,6.411,5.241,green,18,11,.613,false);
 for(let j=0;j<9;j++){
   const a=j*TAU/9;
   const pts=Array.from({length:10},(_,k)=>v(5.262*cos(a)*cos(k*PI/18),32.21+6.41*sin(k*PI/18),5.262*sin(a)*cos(k*PI/18)));
   tube(b,pts,.086,copper,5);
 }
 b.cyl(v(0,38.683),1.163,.727,brass,10,.661);
 b.cyl(v(0,39.614),.867,1.457,glass,9,-.856);
 b.cyl(v(0,41.31),1.316,2.19,teal,10,.671,.132);
 b.orb(v(0,42.57),.388,.389,.389,gold,9,6,.7);
 b.cyl(v(0,43.235),.143,2.342,iron,8,.552,.04);
 return b;
}
function frontArch(){
 const b=new Shape();
 for(let j=0;j<21;j++){
   let a=j*PI/21,q=(j+1)*PI/21;
   const ring=z=>[v(7.163*cos(a),8.21+7.163*sin(a),z),v(8.27*cos(a),8.21+8.27*sin(a),z),
    v(8.27*cos(q),8.21+8.27*sin(q),z),v(7.163*cos(q),8.21+7.163*sin(q),z)];
   const arc=ring(1.861),stone=j%2?bath:ash;
   b.band(ring(.01),arc,stone,.349);b.cap(arc,stone,.361);
 }
 for(let s of sides)b.block(v(s*7.695,3.705,1.024),1.09,9.192,1.691,stone,.336);
 b.hoop(v(0,8.21,1.897),axisZ,7.153,.147,copper,33,6,.596,0,PI);
 for(let [y,h,l,col] of [[.64,.535,1.782,ash],[1.268,.362,1.328,stone],[21.246,.675,1.525,bath],[22.031,.415,2.686,green],[30.32,1.168,1.61,oxblood]]){
   b.block(v(0,y,.226),19.214,h,l,col,.353);
 }
 for(let x of [-6,-3,0,3,6]){
   b.block(v(x,26.159,.663),2.791,6.719,1.081,ash,.178);
   b.block(v(x,26.355,1.261),2.226,5.779,.221,black,.367);
   for(let k=0;k<6;k++){
     b.block(v(x+(k%2-.5)*1.023,24.529+Math.floor(k*.5)*1.834,1.387),.859,1.607,.1,0xffaf4d,-.818);
   }
 }
 for(let s of sides){
   let x=s*8.77;
   b.cyl(v(x,16.46,1.739),.535,32.721,green,11,.612);
   for(let y of [1.29,6.24,11.96,17.529,23.855,29.996])b.cyl(v(x,y,1.739),.792,.436,copper,12,.617);
 }
 return b;
}
function* hydraulic(land,r){
 const b=new Shape();
 // The pump-room roof steps up above the neighbouring tunnels. Cap it with
 // a row of workshops so the street has a continuous silhouette from orbit.
 for(let m of [42,300])b.block(W(0,32.063,m),163.914,.574,m===42?132.2:216.2,blue,.242);
 b.block(W(0,38.171,150),163.807,.521,84.,ash,.262);
 for(let d of [107.986,192.014])b.block(W(0,35.183,d),163.805,6.391,.051,clay,.222);
 for(let x of [-81.6,81.6])b.block(W(x,35.183,150),.721,6.45,84.117,ash,.207);
 for(let s of sides){
   b.block(W(81.631*s,14.77,192),.7,35.15,431.942,clay,.164);
   b.block(W(58*s,1.262,-24.424),48,4.869,2.359,ash,.247);
   b.block(W(43.846*s,27.55,-24.83),53.584,1.174,2.141,oxblood,.317);
   for(let x of [53,62,71,80]){
     b.block(W(x*s,14.16,-24.481),1.736,34.16,2.646,bath,.33);
     b.block(W(x*s,3.833,-25.16),3.113,11.852,3.916,ash,.38);
     b.block(W(x*s,10.113,-25.153),3.318,.833,4.183,bath,.41);
   }
   land.put('wick clock tower',tower,W(23.67*s,0,-23.08));
   yield;
   lantern(land,W(23.67*s,11.139,-30.06),1.674);
   b.rod(W(23.67*s,9.408,-30.06),W(23.67*s,9.408,-28.302),.29,iron,9,.611);
   land.halo(W(23.67*s,17.125,-29.783),0xffb953,12,.439,.04);
   const x=s*38.83;
   land.put('wick main outfall',frontArch,W(x,0,-24));
   let p=W(x,8.218,-24.265);
   land.put('outfall',spillway,p,1.847);
   waterfall(land,p,0,1.847,r);
   board(land,s<0?13:15,W(x,18.597,-25.024),14.811,2.14);
   for(let k of [-1,1])lantern(land,W(x+k*7.336,17.012,-26.167),1.51);
   yield;
 }
 b.mesh(land.view.surface,land.ground);
}
function chimney(){
 const b=new Shape();
 b.block(v(0,4),10.15,8.5,10.15,oxblood,.218);
 b.cyl(v(0,31.443),4.946,53.551,clay,13,.316,2.317,false);
 for(let j=0;j<7;j++){
   let y=7.146+j*7.966;
   b.cyl(v(0,y),5.436-.0491*y,.438,j%3===0?bath:iron,13,.319);
 }
 b.cyl(v(0,57.174),2.393,2.815,bath,13,.338,2.989,false);
 b.cyl(v(0,59.137),3.049,1.677,soot,13,.493);
 b.cyl(v(0,60.116),2.784,.629,clay,13,.298);
 return b;
}
function warehouse(i){
 const b=new Shape(),paint=[0x633726,0x4e3940,0x903f2d,0x6e423a,0x99594b,0x64424a][i];
 let garden=rng(4138+i),h=[14.73,16.012,19.612,22.185,25.441,35.167][i],extra=i%2===1;
 b.block(v(0,h*.482),21.23,h*1.079,22.12,paint,.266);
 for(let d of sides){
   b.tri(v(-10.608,h,11.049*d),v(10.608,h,11.049*d),v(0,h+7.551,11.049*d),paint,.197);
   b.bar(v(-11.171,h,11.677*d),v(0,h+7.694,11.677*d),.491,.427,ash,.381,axisZ);
   b.bar(v(0,h+7.694,11.677*d),v(11.171,h,11.677*d),.491,.427,ash,.381,axisZ);
   let x=d*10.527;
   b.bar(v(x*1.076,h,0),v(0,h+7.679,0),23.315,.796,blue,.473);
   b.block(v(x,h-.27,0),.924,.814,23.33,iron,.391);
   for(let f of sides)b.block(v(x*.964,h*.511,10.913*f),1.312,h*1.033,1.252,oxblood,.311);
 }
 b.block(v(0,h+7.677),.944,.767,23.297,green,.477);
 for(let x of [-8.212,7.122]){
   const y=h+4.847+(x>0?2.113:1.179),depth=3.38*Math.sign(x);
   b.block(v(x,y-3.248,depth),2.374,6.616,3.984,oxblood,.202);
   b.block(v(x,y,depth),2.761,.541,4.251,ash,.291);
   for(let f of sides)b.cyl(v(x,y+.831,depth+f*.878),.673,1.141,clay,7,.282,.479);
 }
 const levels=Math.floor(h/5);
 for(let s=0;s<2;s++){
   const yaw=s*PI*.5,point=(x,y,d=0)=>turn(v(x,y,d+11.103-s*.421),yaw);
   b.block(point(0,h-.741),21.477,.672,.711,ash,.319,yaw);
   for(let l=0;l<levels;l++){
     let floor=l*(h-1.217)/levels;
     for(let j=-2;j<=2;j++){
       let x=j*3.736,y=floor+1.012,w=extra?.791:1.062;
       b.quad(point(x-w-.183,y-.151),point(x+w+.183,y-.151),point(x+w+.183,y+3.293),point(x-w-.183,y+3.293),black);
       let light=garden()<.65;
       let pick=garden.pick([0xfc9344,0xfbb750,0xfcc970,0xed7342]);
       for(let side of sides){
         let x1=side*w,x0=side*.094;
         b.quad(point(x+x0,y,.063),point(x+x1,y,.063),point(x+x1,y+2.061,.063),point(x+x0,y+2.061,.063),light?pick:soot,light?-.781:.416);
         b.quad(point(x+x0,y+2.252,.063),point(x+x1,y+2.252,.063),point(x+x1,y+3.041,.063),point(x+x0,y+3.041,.063),light?glass:blue,light?-.791:.312);
       }
     }
   }
 }
 disc(b,1.79,11.26,.611,soot,.384,15,v(0,h+2.638));
 disc(b,1.42,11.527,.184,glass,-.73,15,v(0,h+2.638));
 for(let a of [0,PI*.5]){
   let p=v(0,h+2.638,11.68);
   b.bar(p.clone().add(polar(1.673,a)),p.clone().sub(polar(1.673,a)),.209,.202,black,.483,axisZ);
 }
 return b;
}
function quay(){
 const b=new Shape();
 b.block(v(0,-1.091),24.012,3.112,5.941,ash,.219);
 b.block(v(0,.284,2.932),24.024,.766,.691,bath,.334);
 b.block(v(0,-.527,3.149),24.51,.468,.435,soot,.379);
 for(let i=0;i<6;i++){
   let x=-10+i*4;
   b.cyl(v(x,1.27,2.413),.08,1.749,iron,7,.457);
   b.cyl(v(x,.736,2.413),.247,.674,green,7,.479,.138);
   b.orb(v(x,2.134,2.413),.153,.176,.153,brass,7,4,.518);
 }
 for(let y of [1.21,2.067])b.rod(v(-12,y,2.41),v(12,y,2.41),.073,y>2?copper:iron,6,.487);
 b.cyl(v(0,2.866,1.769),.144,4.96,green,8,.521);
 b.cyl(v(0,1.269,1.769),.438,1.661,black,8,.571,.261);
 b.cyl(v(0,5.217,1.769),.375,.311,copper,8,.532);
 return b;
}
function* river(land,r){
 const stacks=[],deck=new Shape();
 const prop=(key,build,p,k=1,yaw=0)=>{
   const model='canal town '+key;
   land.put(model,build,p,k,yaw);
   const geo=land.models.get(model);
   if(!geo.userData.concealed){
     geo.userData.concealed=eye=>eye.z<14&&eye.z> -198;
     geo.userData.ranges={shadow:[0,120],mirror:[0,238]};
   }
 };
 const stack=(x,d,k,h=0)=>{
   prop('chimney',chimney,W(x,h,d),k);
   stacks.push({p:W(x,h+60.21*k,d),k,phase:r()});
 };
 for(let s of sides){
   for(let j=0;j<11;j++){
     const d=420+j*24;
     prop('quay',quay,W(29*s,0,d),1,-s*PI/2);
     lantern(land,W(s*27.231,6.831,d),1.482);
     if(j%3===2)stack(s*r(52,65),d+r(-8,9),r(.672,1.326));
   }
   deck.block(W(s*171,-2.078,540),284.911,4.231,264,ash,.228);
   deck.block(W(s*191,-1.934,192),223.977,3.916,432,ash,.214);
   for(let k=0;k<3;k++){
     for(let j=0;j<10;j++){
       const x=s*(44.137+k*25.507),d=426.6+j*24;
       const i=r.int(0,5),h=r(.816,1.193)+k*.182;
       prop('workshop'+i,()=>warehouse(i),W(x,0,d),v(1.015,h,1.01),s>0?-PI*.5:0);
       if(j%3===0)yield;
     }
     yield;
   }
   for(let j=0;j<46;j++){
     let x=s*r(113,289),d=r(281,742),i=r.int(1,5);
     prop('workshop'+i,()=>warehouse(i),W(x,-.412,d),v(r(1.36,2.071),r(1.04,2.18),r(1.,1.914)),s>0?-PI*.5:0);
     if(j%5===0)stack(x,d,r(.612,1.788));
   }
   // A skyline visible between the shoulders of the exiting arch.
   for(let j=0;j<8;j++){
     let d=682+r(-8,48),i=r.int(0,5);
     prop('workshop'+i,()=>warehouse(i),W(s*(10+j*26),-.419,d),v(1.142,r(1.073,1.875),1.211));
     if(j%2)stack(s*(10+j*26)+6,d+5,r(1.136,1.857));
   }
   yield;
 }
 deck.block(W(0,-1.848,724),445,3.71,110,ash,.214);
 prop('belfry',tower,W(-33.92,0,496),1.614,.221);
 prop('belfry',tower,W(42.613,0,591),2.166,-.164);
 prop('belfry',tower,W(-11.97,0,688),1.941,.116);
 for(let [x,d,k] of [[-32.03,442,.812],[36.278,532,1.316],[-38.18,554,1.421],[45.278,474,.942],[-56.42,478,1.278],[-77.671,638,1.818],[29.452,712,1.467]])stack(x,d,k);
 for(let j=0;j<11;j++)for(let k=0;k<5;k++){
   const x=(k-2)*26,d=j*26+8,i=r.int(0,5);
   prop('workshop'+i,()=>warehouse(i),W(x,d>99&&d<205?38:32.,d),v(1.07,r(.68,1.24),1.067));
   if(j%4===0&&k%2===1)stack(x+5,d+9,r(.568,.829),32.19);
 }
 deck.mesh(land.view.surface,land.ground);
 land.fx(({age,high},lights,steam,eye)=>{
   if(age>-.5&&age<19)return;
   for(let {p,k,phase} of stacks){
     const d=p.distanceTo(eye);
     if(p.z>eye.z||d>281||Math.abs(p.x)>135)continue;
     for(let j=0;j<8;j++){
       const q=(j/8+phase+age*.164+4)%1;
       const size=(9.242+q*21.584)*k;
       const point=place(p,k*(q*q*28.738+2.121*sin(7*q+phase*11)*q),k*(27*q+.449),k*q*4.772);
       const visible=(1.-high)*windowed(0,.147,.46,1,q)*(1.-smooth(148,281,d));
       steam.add(point,size,size*.879,0x635968,visible*.496,phase,.317*q);
     }
   }
 });
}
export function* blackwater(land){
 const r=rng(33895+land.seed);
 yield* hydraulic(land,r);
 yield* river(land,r);
}
