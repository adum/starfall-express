import {T,v,axisX,axisY,axisZ,place,turn,sin,cos,PI,TAU,dir,lerp,mix,tint,smooth,sqrt,mod,min,max,rng} from './math.js';
import {Shape} from './shape.js';
import {W,green,teal,patina,red,brass,gold,glass,rust,black,iron,coal,copper,cream,stone,oak,water,wine,sides,polar,bevel,disc,tube,valve,group,moving,lantern,gear} from './wick-iron.js';

function scoop(){
 const b=new Shape();
 for(let k of sides){
   let z=1.361*k;
   const P=(r,a,h=0)=>polar(r,a,z+h*k);
   for(let r of [5.827,7.657])b.hoop(v(0,0,z),axisZ,r,.246,green,44,7,.543);
   b.hoop(v(0,0,z+.15*k),axisZ,7.862,.121,gold,48,6,.737);
   b.hoop(v(0,0,z+.151*k),axisZ,5.732,.113,brass,40,6,.696);
   for(let i=0;i<12;i++){
     let a=i*PI/6;
     b.bar(P(.861,a),P(7.866,a),.392,.353,red,.524,axisZ);
     b.bar(P(1.356,a,.243),P(7.826,a,.243),.141,.081,brass,.691,axisZ);
     b.bar(P(3.528,a),P(5.687,a+.532),.232,.247,green,.53,axisZ);
     for(let r of [5.874,7.661])b.rod(P(r,a,.164),P(r,a,.418),.155,gold,7,.636);
   }
 }
 for(let j=0;j<28;j++){
   const t=j*TAU/28,a=polar(7.496,t);
   b.box(a,polar(.978,t+.236),polar(.105,t+PI*.5+.236),v(0,0,1.236),j%2?copper:oak,.35);
   b.box(polar(8.446,t+.025),polar(.146,t+.236),polar(.146,t+PI*.5+.236),v(0,0,1.275),brass,.613);
   b.rod(polar(6.218,t,-1.578),polar(6.218,t,1.578),.101,teal,7,.456);
 }
 disc(b,1.84,0,3.677,green,.529,18);
 disc(b,1.662,1.98,.361,copper,.676,18);
 bevel(b,v(0,0,2.017),axisZ,1.478,brass,iron,12);
 disc(b,1.111,2.266,.461,gold,.712,18);
 b.bar(v(-2.784,0,2.619),v(2.943,0,2.619),.824,.619,iron,.61,axisZ);
 disc(b,.789,2.612,.81,brass,.681,18,v(2.889));
 disc(b,.943,2.612,.871,copper,.526,18,v(-2.771));
 disc(b,.398,2.834,.654,green,.631,12);
 return b;
}
function plinth(){
 const b=new Shape();
 for(let i of sides){
   let p=v(i*5.12,-8.59,-1.91),q=v(0,0,-1.91);
   b.bar(p,q,.869,1.073,iron,.624,axisZ);
   b.bar(place(p,0,0,.631),place(q,0,0,.631),.241,.213,brass,.688,axisZ);
   b.block(p,2.3,2.482,2.522,stone,.257);
   b.block(place(p,0,1.54,0),2.522,.478,2.733,rust,.316);
   // Cast iron guides for the working crosshead and the gilded cylinder.
   b.cyl(v(1.411*i,10.541,2.964),.149,14.767,brass,10,.724);
   b.block(v(1.411*i,5.634,2.964),.32,2.394,.318,iron,.52);
   b.block(v(i*2.208,13.739,.346),.49,15.388,.498,green,.517);
   b.bar(v(1.411*i,6.177,2.991),v(i*2.208,14.147,.346),.263,.292,copper,.691);
 }
 b.cyl(v(0,15.717,3.139),1.399,5.163,green,17,.663);
 for(let i of [13.092,13.579,15.718,17.611,18.298])b.cyl(v(0,i,3.139),1.548,.213,brass,18,.691);
 b.block(v(0,18.746,.678),6.398,.434,7.97,iron,.564);
 b.rod(v(0,0,-5.38),v(0,0,-1.286),.784,brass,12,.618);
 for(let i=0;i<12;i++){
   let a=i*TAU/12;
   b.cyl(v(1.371*cos(a),15.596,3.139+1.371*sin(a)),.087,3.75,copper,7,.542);
 }
 return b;
}
function piston(){
 const b=new Shape();
 b.cyl(v(0,3.864),.381,9.065,0xd0d1b1,14,.861);
 b.block(v(),3.261,.721,1.034,green,.647);
 for(let s of sides)b.cyl(v(1.411*s,0,0),.346,1.125,brass,10,.752);
 disc(b,.736,.646,.611,copper,.569,12);
 disc(b,.485,.949,.196,gold,.666,8);
 return b;
}
function drive(){
 const b=new Shape();
 b.block(v(0,4.25),.618,8.5,.441,red,.62);
 b.block(v(0,4.25,.225),.234,8.129,.111,brass,.748);
 for(let y of [0,8.5]){
   disc(b,.624,0,.796,iron,.467,13,v(0,y));
   disc(b,.442,.461,.418,brass,.752,13,v(0,y));
   disc(b,.239,.732,.138,green,.449,6,v(0,y));
 }
 return b;
}
function* wheel(land,x,d,scale,phase){
 const y=water+7.29*scale,where=W(x,y,d);
 const group0=group(land.ground,where,scale);
 land.put('pump support',plinth,where,scale);
 const turbine=moving(land,'big wheel',scoop,group0);
 yield;
 const slide=moving(land,'pump piston',piston,group0);
 const rod=moving(land,'link rod',drive,group0);
 const side=Math.sign(x),speed=side*(TAU/4.8);
 const W0=8.5;
 const spillX=x-side*5.449*scale;
 land.commotion(W(x,water,d),3.513*scale,1.532,0);
 land.commotion(W(spillX,water,d),1.932,1.185,0);
 land.updaters.push(({age})=>{
   group0.visible=age>-.621&&age<12.648;
   if(!group0.visible)return;
   let a=age*speed+phase;
   turbine.rotation.z=a;
   // The pin travels on the crank. The other end of the connecting rod
   // stays on the vertical guide, exactly one rod length from that pin.
   const x=2.889*cos(a),y=2.889*sin(a);
   const height=y+sqrt(W0*W0-x*x);
   slide.position.set(0,height,3.012);rod.position.set(x,y,3.931);
   rod.rotation.z=Math.asin(x/W0);
 });
 land.fx(({age},lights,steam,camera)=>{
   if(camera.z+d>82||camera.z+d< -11)return;
   let t=mod(age+phase/speed,1.2);
   for(let i=0;i<13;i++){
     const a=mod(t+i*.071,1.2)/1.2;
     const w=(.889+2.982*a)*scale;
     let p=place(where,side*(1.378+4.841*a)*scale,(14.626+a*2.44)*scale,3.166*scale);
     steam.add(p,w,w,0xffe3bd,.336*(1.-a),i*.183);
   }
 });
 yield;
}
function* pumpDeck(land){
 const b=new Shape();
 // The observation bridge is cradled by pierced wrought-iron trusses.
 for(let s of sides){
   const z=s*1.436;
   for(let h of [.023,-1.446,.91]){
     b.block(v(0,h,z),51.711,h===.91?.128:.197,.214,h===.91?brass:green,.542);
   }
   b.block(v(0,-.74,z),51.766,.171,.291,copper,.534);
   for(let j=-16;j<16;j++){
     const x=j*1.578;
     b.bar(v(x,0,z),v(x+.789,-1.401,z),.155,.139,teal,.571);
     b.bar(v(x+.789,-1.401,z),v(x+1.578,0,z),.155,.139,teal,.571);
     b.cyl(v(x,.521,z),.051,1.126,iron,7,.609);
     b.orb(v(x,1.079,z),.091,.11,.091,gold,6,4,.611);
   }
 }
 yield;
 b.block(v(0,-.213),51.734,.367,3.226,oak,.246);
 for(let x of [-18.946,-6.764,6.764,18.946]){
   const reach=10.397+sqrt(27.4**2-x**2)-15.638;
   for(let s of sides){
     const n=Math.ceil(reach/.637);
     for(let j=0;j<=n;j++){
       const p=v(x,j*.631-.37,s*1.317);
       b.hoop(p,j%2?axisX:axisZ,.401,.067,j%2?iron:copper,9,4,.531);
     }
   }
   yield;
 }
 land.put('beam deck',()=>b,W(0,15.638,149.82));
}
function powerWindow(){
 const b=new Shape();
 disc(b,5.246,0,.476,iron,.347,38);
 disc(b,4.893,.197,.138,0xff9a34,-.819,38);
 for(let i=0;i<21;i++){
   const a=TAU*i/21;
   b.rod(polar(.361,a,.429),polar(4.897,a,.429),.113,green,8,.569,.084);
   b.orb(polar(5.171,a,.43),.155,.155,.129,gold,7,5,.719);
 }
 for(let r of [1.151,2.727,4.943])b.hoop(v(0,0,.429),axisZ,r,.153,green,35,6,.68);
 disc(b,.941,.448,.27,brass,.586,19);
 b.hoop(v(0,0,.475),axisZ,5.491,.144,copper,36,6,.493);
 return b;
}
export function* liftEngine(land){
 for(let [x,d,s,phase] of [[-16.086,168.69,1.064,.44],[16.647,184.1,1.006,PI],[-16.39,126.48,.849,PI*.66],[17.642,136.386,.879,4.31]]){
   yield* wheel(land,x,d,s,phase);
 }
 for(let side of sides){
   const wall=-side*PI*.5;
   for(let d of [126,150,174]){
     land.put('rosette',powerWindow,W(side*23.946,19.47,d),1,wall);
     land.halo(W(side*23.,19.47,d),0xff8f21,19.712,.511,.073);
   }
   let b=new Shape();
   for(let d of [120,144,168]){
     b.block(W(24.963*side,20,d),1.267,16.87,24,0x692a25);
     for(let y of [13.411,25.689]){
       b.block(W(24.22*side,y,d),1.522,.484,24,green,.577);
       b.block(W(24.043*side,y+.441,d),1.846,.346,24,copper,.568);
     }
     for(let k=0;k<3;k++)b.rod(W((25.554-.691*k)*side,8.183,d+.713),W((25.554-.691*k)*side,29.14,d+.713),.386,k===1?brass:iron,8,.623);
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
 for(let d of [149.82]){
   yield* pumpDeck(land);yield;
   for(let x of [-18.946,-6.764,6.764,18.946]){
     lantern(land,W(x,12.36,d),1.548);
   }
 }
 const parts=[];
 for(let s of sides){
   let b=new Shape();
   for(let [x,y,d,r,phase,n] of [[6.511,24.911,187,4.419,0,30],[12.969,22.836,187,2.949,1,20],[15.26,17.458,187,3.601,0,24],[8.63,24.06,113,4.416,1,30]]){
     const node=moving(land,'transmission'+n,()=>gear(r,n,7,n===20?green:copper));
     let q=W(x*s,y,d);
     node.position.copy(q);parts.push([node,s*(phase?1:-1)*24/n]);
     b.rod(place(q,0,0,-4.928),place(q,0,0,1.447),.547,iron,11,.506);
     b.bar(place(q,0,0,-2.421),W(x*s,36,d+2.421),.538,.514,green,.511);
   }
   b.mesh(land.view.surface,land.ground);yield;
 }
 land.updaters.push(({age})=>{for(let [part,rate] of parts){part.visible=age>-.712&&age<12.08;part.rotation.z=rate*age}});
}
