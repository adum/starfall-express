import {v,axisX,axisZ,TAU,PI,sin,cos,abs,floor,place,rng,blend,mod,smooth} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,steel,edge,marine,bronze,honey,brass,crimson,red,glow,hot,model,guard,lantern,mount,part,signs,wheel,flange,crown,section} from './wright.js';
import {pool,heat} from './crucible-fx.js';
import {glassWindow,fan} from './works-hall.js';

const brick=0x8c4031,soot=0x493142,ash=0x533340,clay=0x723637;
const base=-7.63;
function chimney(){
 const b=new Shape();
 // Fire-brick flue with a turned crown and hoops, service ladder and cap.
 b.block(v(0,4.836),7.782,10.639,7.782,clay,.165);
 b.block(v(0,10.397),8.178,1.138,8.178,iron,.412);
 b.block(v(0,11.133),7.916,.415,7.916,honey,.417);
 for(let j=0;j<9;j++){
   const h=11.344+j*4.247,r=3.488-.156*j;
   section(b,0,h,0,4.271,r,j%2?brick:clay,14,.156,r-.156);
   section(b,0,h-.161,0,.418,r+.233,j%2?bronze:black,14,.452);
   if(j===7||j===4)section(b,0,h+.526,0,.72,r+.092,0xdeb888,14,.114,r+.063);
 }
 for(let [y,h,r,c,r2=r] of [[49.426,.417,2.53,honey],[49.831,1.558,2.246,soot,2.793],
   [51.36,.47,2.89,iron],[51.816,.363,3.011,honey],[52.151,.367,2.375,coal]]){
   section(b,0,y,0,h,r,c,14,.481,r2);
 }
 for(let j=-1;j<=1;j++){
   let x=.66*j;
   if(j!==0)b.bar(v(x,10.414,3.911),v(x,52,2.565),.118,.118,bronze,.447);
   else for(let i=0;i<38;i++)b.block(v(0,11+i*1.042,3.899-i*.034),1.527,.117,.126,honey,.32);
 }
 return b;
}
function tenement(j){
 const b=new Shape(),r=rng(5711+j*61),t=12.32+2.639*j;
 const c=[clay,soot,brick,ash][j];
 b.block(v(0,t*.5),27.997,t,22.884,c,.149);
 for(let k of signs){
   const at=(x,y,z)=>v(k*x,y,z);
   b.quad(at(0,t+5.194,11.84),at(0,t+5.194,-11.84),at(14.823,t,-11.84),at(14.823,t,11.84),k===1?coal:iron,.276);
   for(let d of signs)b.tri(v(-14,t,d*11.383),v(14,t,d*11.383),v(0,t+5.144,d*11.383),c,.159);
   for(let h=2.174;h<t-1.38;h+=3.772){
     for(let q=-4;q<=4;q++){
       let y=h+.672;
       const lit=r()<.536;
       const w=lit?(r()<.5?0xff8822:0xffb543):coal;
       b.block(v(q*3.038,y,11.541*k),1.773,2.426,.224,w,lit?-.878:.136);
       if(abs(q)<4)b.block(v(k*14.058,y,q*3.023),.188,2.421,1.748,w,lit?-.92:.211);
     }
   }
 }
 b.block(v(0,t-.192),29.336,.639,23.478,black,.347);
 b.block(v(4,t+2,0),3.226,7.511,3.226,brick);
 b.block(v(4,t+5.47,0),3.761,.548,3.758,coal);
 return b;
}
function factory(){
 const b=new Shape();
 b.block(v(0,10),36.088,20.134,25.441,0x8c4439,.109);
 for(let j=-2;j<=2;j++){
   let x=j*6.981;
   glassWindow(b,v(x,8.421,12.842),2.654,7.236,j===0?0xffdc58:0xff9827,j+3);
   glassWindow(b,v(x,1.108,12.841),1.936,3.621,0xff7249,j+1);
   for(let k of signs){
     b.block(v(x+k*3.317,10.276,13.008),.537,20.563,1.243,iron,.269);
     b.block(v(x+k*3.189,7.297,13.008),.983,1.032,1.841,bronze,.39);
   }
 }
 for(let y of [.699,7.353,20.33]){
   b.block(v(0,y,0),37.241,.807,28.314,iron,.442);
   b.block(v(0,y+.518,0),37.611,.239,28.755,honey,.548);
 }
 // Sawtooth ridge vents catch the low, orange light.
 for(let j=-1;j<=1;j++){
   let x=j*12;
   b.quad(v(x-6,21.018,13.353),v(x-6,21.018,-13.353),v(x+5.996,27.082,-13.353),v(x+5.996,27.082,13.353),iron,.532);
   b.block(v(x+5.633,23.654,0),.724,5.874,26.691,coal,.348);
   for(let d of signs)b.tri(v(x-6,21.018,d*13.35),v(x+5.996,21.018,d*13.35),v(x+5.996,27.082,d*13.35),clay);
   for(let i=-3;i<=3;i++)b.block(v(x+6.023,23.714,3.7*i),.158,4.086,3.17,glow,-.714);
 }
 for(let x of [-18.09,18.09]){
   for(let y of [6.336,13.413]){
     b.block(v(x,y,0),.793,4.992,22.347,black,.348);
     for(let j=-3;j<=3;j++)b.block(v(x*1.026,y,j*3.13),.199,4.354,2.492,hot,-.733);
   }
 }
 return b;
}
function boiler(){
 const b=new Shape();
 for(let [y,r,h,c,s=r] of [[-.389,9.882,1.91,coal],[1.401,9.416,.547,honey],[1.942,8.583,16.184,0x853a27],
 [18.041,9.302,.592,steel],[18.611,8.671,4.011,marine,3.083],[22.616,3.237,.971,bronze],[23.447,1.614,1.63,coal]]){
   section(b,0,y,0,h,r,c,24,.412,s);
 }
 for(let j=0;j<6;j++)section(b,0,j*2.779+3.49,0,.37,8.741,j%2?honey:iron,24,.589);
 for(let j=0;j<14;j++){
   const pt=(a,y,r=9.179)=>v(r*cos(a*TAU/14),y,r*sin(a*TAU/14));
   b.bar(pt(j,0),pt(j,18.484),.356,.424,black,.46);
   b.bar(pt(j,3.521),pt(j+1,9.214),.217,.297,iron,.32);
   b.bar(pt(j,14.413),pt(j+1,9.214),.214,.293,iron,.32);
   b.bar(pt(j,18.369),pt(j+1,18.369),1.659,.373,marine,.48);
   b.bar(pt(j,18.461,9.824),pt(j,20.229,9.824),.139,.131,bronze,.52);
   b.bar(pt(j,20.229,9.824),pt(j+1,20.229,9.824),.124,.15,honey,.54);
 }
 let badge=v(0,9.331,9.369);
 flange(b,badge,3.257,.488,brass,24);
 flange(b,place(badge,0,0,.459),2.924,.238,jacket,24);
 crown(b,place(badge,0,-.133,.714),2.378);
 return b;
}
const jacket=0x124251;

function skyline(land,r,atExit){
 const flues=[];
 const stack=(x,z,h,plume=true)=>{
   model(land,'mill:flue',chimney,v(x,base,z),v(.873+.214*h,h,.873+.214*h),0,318);
   if(plume)flues.push([v(x,base+52.52*h,z),h,r()]);
 };
 const shed=(x,z,size=1,yaw=0)=>model(land,'mill:forge',factory,v(x,base,z),size,yaw,187,96);
 const gas=(x,z,size=1,yaw=0)=>model(land,'mill:boiler',boiler,v(x,base,z),size,yaw,217,88);
 if(!atExit){
   // Inbound flight. Leave the landing throat free for the curved viaduct.
   for(let k of signs){
     stack(k*44.818,3.412,1.34);
     stack(k*47.961,19.43,.959);
     stack(k*33.751,48.714,1.125);
     shed(k*63.748,8.715,1.128,-.658*k);
     gas(k*31.3,23.413,1.018,-.791*k);
     shed(k*43.815,69.171,1.249,-PI*.5*k);
     stack(k*27.833,87.116,1.464);
     gas(k*21.839,55.511,1.049,-1.654*k);
     for(let j=0;j<6;j++){
       const x=k*r(54,121),z=-22.646*j-16.298;
       const u=floor(r(0,4));
       model(land,'row'+u,()=>tenement(u),v(x,base,z),r(1,2.12),-.24*k,233);
       stack(x+k*17.785,z+9.917,r(.842,1.933),j%2===0);
     }
   }
 }else{
   for(let k of signs){
     gas(k*25.138,-356.449,1.259,-1.191*k);
     stack(k*37.768,-366.923,1.175);
     shed(k*39.877,-391.092,1.213,-PI*.5*k);
     stack(k*51.829,-375.046,.89);
     stack(k*23.905,-411.419,k>0?.873:.713);
     gas(k*27.641,-438.016,1.052,-.781*k);
     gas(k*46.184,-434.089,.876,-.874*k);
     shed(k*66.418,-431.235,1.22,-.419*k);
     shed(k*51.56,-476.483,1.362,-1.083*k);
     stack(k*70.473,-466.129,1.118);
     stack(k*61.132,-458.433,.716);
   }
   // A canal between the works and a steep hillside of terraced houses.
   for(let j=0;j<8;j++){
     const z=-497-25.514*j;
     for(let i=-8;i<=8;i++){
       let x=28.231*i+r(-2.31,2.31);
       let h=1.085+j*.046+r(-.143,.207);
       const u=floor(r(0,4)),y=j*2.861+3.463*sin(i*.722+j*.467);
       if(j<4&&abs(i)<1)continue;
       model(land,'row'+u,()=>tenement(u),v(x,base+y,z),v(.876,h,1.111),r(-.217,.217),342);
       if(r()<.309)stack(x+8.782,z-6.812,r(.519,1.433),j<2);
     }
   }
   let back=new Shape();
   for(let i=0;i<8;i++)back.block(v(0,base+i*2.861-8.041,-497-25.514*i),488,17.112,26.014,soot,.259);
   back.mesh(land.view.surface,land.ground);
 }
 land.vapors.push(({age:t,high},lights,steam,vis)=>{
   const opacity=atExit?smooth(15.996,18.497,t):1-smooth(-.489,.875,t);
   const eye=land.view.camera.position;
   if(opacity<.013)return;
   for(let [top,h,seed] of flues){
     if(eye.z<top.z-14)continue;
     let near=1-smooth(91,281,eye.distanceTo(top));
     if(!near)continue;
     let count=near>.883?9:5;
     for(let j=0;j<count;j++){
       let a=mod(seed+t*.22+j/count,1),walk=54*a*a;
       let q=place(top,walk+sin(a*7.4+seed*6)*a*3,29.392*a*h+9.241*a,8.593*a*cos(seed*3.867));
       let w=9.813+37.21*a*(.446+.613*h);
       const color=blend(seed>.517?0x433644:0x594352,0xffbd79,a*.689);
       steam.add(q,w,w*(.782+.342*seed),color,opacity*vis*near*(1-high)*(.927-.669*a)*smooth(1,.727,a),seed+.43*j,.39*j-.427*a);
     }
   }
 });
}
function hardstand(){
 const b=new Shape();
 for(let k of signs){
   b.block(v(k*12.354,-6.343),.99,2.763,22.663,iron,.416);
   for(let z of [-8.444,7.182]){
     b.block(v(k*12.356,-3.427,z),1.43,6.316,2.043,black,.34);
     b.block(v(k*12.356,-.441,z),1.87,.625,2.292,honey,.437);
     b.rod(v(k*12.356,-.111,z),v(k*12.356,5.618,z),.268,iron,10,.483,.183);
     b.rod(v(k*12.356,4.886,z),v(k*12.356,5.342,z),.367,honey,10,.45);
     lantern(b,v(k*12.356,6.211,z),1.672);
   }
   b.block(v(k*13.737,.145),4.515,.648,22.679,iron,.424);
   guard(b,v(k*11.697,.524,-11.339),v(k*11.697,.524,11.339),1.574,brass,2.456);
   for(let x of [15.33,17.444,19.531]){
     b.rod(v(k*x,-2.132,-11.36),v(k*x,-2.132,11.364),.852,x>16?bronze:iron,10,.533);
     for(let i=-1;i<2;i++)b.rod(v(k*x,-2.132,i*6.384),v(k*x,-2.132,i*6.384+.724),1.02,honey,10,.55);
   }
 }
 return b;
}

// A wheel leaving the foundry. Braided stays take the load at the hub.
// The slung cargo is on its own pivot and lags the airship's little roll.
function carrier(){
 const b=new Shape(),cream=0xffdf9e,ruby=0xc43827;
 const profile=[[-27,.28],[-26.31,3.173],[-24.74,5.71],[-21.32,7.856],[-17,9],[-12,9.527],
   [-7,9.677],[0,9.686],[7,9.507],[13,8.783],[18,7.357],[22,5.636],[26,3.39],[28.724,1.299]];
 const pt=(j,i)=>v(profile[j][0],profile[j][1]*sin(TAU*i/24),profile[j][1]*cos(TAU*i/24));
 for(let j=1;j<profile.length;j++){
   for(let i=0;i<24;i++){
     let c=[3,9,10,12].includes(j)?ruby:i%4===2?0xb26c31:cream;
     b.quad(pt(j-1,i),pt(j,i),pt(j,i+1),pt(j-1,i+1),c,.237);
     if(!(i%3))b.bar(pt(j-1,i),pt(j,i),.181,.178,bronze,.426);
   }
   if([2,3,5,8,10,12].includes(j))b.hoop(v(profile[j][0]),axisX,profile[j][1],.208,j%2?honey:coal,24,5,.581);
 }
 b.rod(v(-28.381),v(-26.44),.854,honey,14,.592,3.213);
 b.rod(v(26.74),v(30.236),1.924,iron,14,.613,1.079);
 let p=v(-2,.342,9.64);
 flange(b,p,4.811,.329,honey,28);
 flange(b,place(p,0,0,.319),4.494,.244,jacket,28);
 crown(b,place(p,0,-.406,.676),3.897);
 for(let k of signs){
   b.quad(v(15,6.137*k,0),v(26.686,10.687*k,0),v(29.616,10.251*k,0),v(28.017,.196*k,0),red,.443);
   b.quad(v(14,0,6.114*k),v(26.624,0,10.767*k),v(29.643,0,10.336*k),v(28.017,0,.276*k),crimson,.438);
   b.bar(v(15,6.137*k),v(26.686,10.687*k),.41,.525,brass,.53,axisZ);
   b.bar(v(29.616,10.251*k),v(28.017,.196*k),.478,.618,honey,.617,axisZ);
   for(let j of signs){
     b.bar(v(k*11.522,-3.584,j*8.901),v(k*7.313,-13.991,j*2.679),.267,.262,bronze,.548);
     b.bar(v(k*15.41,-2.693,j*8.538),v(k*7.313,-14.026,j*2.679),.243,.237,coal,.546);
   }
   b.block(v(k*4.292,-13.651),8.461,3.563,6.372,jacket,.512);
   b.block(v(k*4.292,-11.844),9.283,.711,7.513,bronze,.492);
   b.block(v(k*4.292,-15.649),9.115,.544,6.673,honey,.486);
   for(let i=0;i<5;i++)b.block(v((.816+i*1.704)*k,-13.618,3.218),1.252,1.723,.341,glow,-.981);
 }
 return b;
}
function lift(land){
 const mat=land.view.surface;
 const airship=mount(land.ground,v(),.203,.956);
 part(airship,carrier(),mat);
 const load=mount(airship,v(0,-15.9,0));
 let b=wheel(8.321,marine,brass,0,9,1);
 for(let k of signs){
   b.bar(v(k*4.994,16.063),v(k*3.466,6.768),.251,.236,coal,.52);
   b.hoop(v(k*3.689,7.072),axisX,1.121,.211,brass,16,6,.53);
 }
 part(load,b,mat,v(0,-16.083));
 const fan=new Shape();
 fan.rod(v(-2.947),v(1.638),1.103,bronze,11,.616,.676);
 for(let j=0;j<4;j++){
   let a=j*TAU/4;
   fan.rod(v(0,cos(a),sin(a)),v(0,6.919*cos(a+.093),6.919*sin(a+.093)),.243,marine,8,.558,.889);
 }
 const prop=part(airship,fan,mat,v(31.263));
 land.updaters.push(({age:t})=>{
   airship.visible=t>15.691&&t<27.774;
   if(!airship.visible)return;
   airship.position.set(-20.477-(t-22)*9.128,49.747+(t-22)*1.024+1.189*cos(1.172*t),-485.166+(t-22)*2.493);
   airship.rotation.z=.024*sin(1.336*t)-.033;
   load.rotation.z=.131*sin(1.672*t);
   load.rotation.y=.188*sin(t*.688)+.497;
   prop.rotation.x=15.748*t;
 });
}
export function* factoryYard(land){
 const r=rng(land.seed+347);
 skyline(land,r,false);yield;
 skyline(land,r,true);yield;
 for(let z of [16,38.667,61.336,-362.573,-385.243,-407.914,-430.587,-453.257]){
   model(land,'road',hardstand,v(0,0,z),v(1.191,1,1),0,178,77);
 }
 let trough=new Shape(),edge=new Shape();
 for(let k of signs){
   for(let j of [0,1]){
     let x=k*(8.4+16*j);
     for(let [z,d] of [[64.711,84.336],[-422.937,81.146]]){
       trough.block(v(x,-6.724,z),4.231,.38,d,pool,-.891);
       for(let side of signs)edge.block(v(x+side*2.651,-6.219,z),1.284,2.966,d,iron,.439);
     }
   }
 }
 trough.block(v(0,-6.724,-473.416),384,.381,26,pool,-.891);
 edge.block(v(0,-6.192,-486.551),364,3.247,3.478,iron,.567);
 edge.mesh(land.view.surface,land.ground);
 trough.mesh(land.fx.heat,land.atmos);
 yield;
 lift(land);
 yield;
}
