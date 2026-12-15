import {T,v,axisY,axisZ,sin,cos,place,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,steel,edge,marine,paint,bronze,honey,brass,foil,crimson,red,glow,hot,chalk,model,rim,axle,bolts,guard,lantern,mount,signs,flange,crown,section} from './wright.js';
import {fizz,heat} from './crucible-fx.js';

const floor=.629;
function dutyBox(grinder){
 const b=new Shape();
 for(let [y,w,h,d,c] of [[-.17,5.668,1.249,5.847,marine],[-.645,5.845,.364,6.027,black],[.454,5.914,.351,6.071,steel],[.382,5.987,.118,6.182,honey]]){
   b.block(v(0,y,0),w,h,d,c,.52);
 }
 for(let k of signs){
   for(let q of signs){
     let x=k*2.211,z=q*2.151;
     b.cyl(v(x,-4.093,z),.483,6.771,iron,10,.479);
     for(let y of [-6.176,-1.64])b.cyl(v(x,y,z),.616,.566,honey,9,.55);
     b.bar(v(x,-4.491,z),v(-x,-.961,z),.279,.218,bronze,.489,axisZ);
   }
   guard(b,v(k*2.746,floor,-2.737),v(k*2.746,floor,2.722),1.342,brass,1.377);
   for(let c of [-2.716,2.715]){
     b.rod(v(k*2.743,floor,c),v(k*2.743,2.122,c),.114,iron,8,.463);
     if(c<0)lantern(b,v(k*2.743,2.591,c),.966);
   }
   for(let h of [-.307,.176])for(let j=-1;j<=1;j++)flange(b,v(k*(1.621+.636*j),h,2.954),.093,.108,brass,6);
 }
 guard(b,v(-2.74,floor,-2.773),v(2.74,floor,-2.773),1.392);
 b.block(v(0,1.082,2.341),5.602,.921,.638,black,.451);
 b.block(v(0,1.608,2.378),5.678,.175,.812,bronze,.547);
 b.block(v(0,1.127,2.704),5.349,.637,.079,paint,.516);
 for(let j=-4;j<=4;j++)flange(b,v(j*.563,1.146,2.731),.153,.146,j%2?brass:coal,8);
 // A ladder and two tall valve rods behind the operator.
 for(let j=0;j<10;j++)b.block(v(-2.462,-.832-.647*j,2.899),.883,.102,.176,honey,.437);
 for(let k of signs)b.cyl(v(-2.462+.49*k,-3.641,2.902),.071,7.612,steel,7,.438);
 for(let j=0;j<2;j++){
   const x=-2.04+j*.746;
   b.rod(v(x,.583,-1.762),v(x,3.823+j*.751,-1.762),.259,bronze,10,.463);
   for(let h of [.891,1.34,3.303+j*.751,3.832+j*.751])b.cyl(v(x,h,-1.762),.332,.291,honey,8,.592);
 }
 b.block(v(-1.376,1.514,-.232),1.83,1.772,1.728,marine,.576);
 if(grinder){
   b.block(v(-1.496,2.861,-.428),.486,1.501,.819,iron,.535);
   b.block(v(-.361,2.436,.837),.429,.978,.443,iron,.512);
   b.rod(v(-.791,2.453,.974),v(.646,2.964,.179),.168,edge,8,.573);
 }else{
   flange(b,v(-1.35,2.349,.584),.915,.431,coal,20);
   flange(b,v(-1.35,2.349,1.009),.838,.174,brass,20);
   flange(b,v(-1.35,2.349,1.17),.734,.126,chalk,20);
   for(let j=-5;j<=5;j++){
     let a=.374*j,at=r=>v(-1.35+r*sin(a),2.349+r*cos(a),1.324);
     b.bar(at(.483),at(.71),.081,.066,black,.38,axisZ);
   }
 }
 return b;
}
function worker(){
 const b=new Shape();
 for(let k of signs){
   b.block(v(k*.326,.166,.162),.543,.354,.959,black,.357);
   b.cyl(v(k*.326,.536),.225,.669,jacket,9,.486);
   b.cyl(v(k*.326,.496),.238,.152,honey,8,.562);
   b.orb(v(k*.695,1.676,0),.352,.346,.359,honey,11,6,.527);
 }
 section(b,0,.826,0,.938,.664,paint,14,.535,.794);
 section(b,0,1.745,0,.329,.781,jacket,14,.547,.549);
 b.block(v(0,1.146,.586),1.093,1.081,.343,0x622e25,.365);
 b.block(v(0,1.439,.741),.75,.626,.163,0x834127,.329);
 crown(b,v(0,1.269,.852),.431);
 b.cyl(v(0,2.019),.666,.254,crimson,13,.466);
 b.orb(v(.072,1.856,.696),.463,.163,.216,red,10,5,.399);
 b.bar(v(-.673,1.733),v(-1.129,1.542,.941),.31,.311,iron,.531);
 b.orb(v(-1.151,1.545,.934),.338,.347,.316,brass,9,5,.496);
 return b;
}
const jacket=0x164452;
function goggles(){
 const b=new Shape();
 b.orb(v(0,0),1.046,.976,.982,honey,16,9,.496);
 b.cyl(v(0,.128),1.047,.391,black,16,.423);
 b.cyl(v(0,-.739),.672,.255,bronze,14,.482);
 for(let k of signs){
   const p=v(.454*k,.049,.765);
   flange(b,p,.495,.239,coal,17);flange(b,place(p,0,0,.229),.434,.097,foil,17);
   flange(b,place(p,0,0,.312),.369,.076,black,16);
   b.orb(place(p,0,0,.383),.182,.279,.109,0x63ffff,10,6,-.989);
   b.orb(v(k*1.029,.066,0),.212,.363,.368,bronze,10,6,.47);
   b.orb(v(k*.517,-.395,.741),.176,.091,.133,0xff6659,8,4,-.417);
 }
 b.hoop(v(0,-.256,.934),axisZ,.337,.041,coal,10,4,.316,3.776,5.656);
 b.cyl(v(0,.637),1.205,.168,black,18,.452);
 b.cyl(v(0,.844),.944,.361,marine,17,.491,1.041);
 b.orb(v(0,1.071),1.061,.364,1.066,jacket,13,6,.385);
 b.hoop(v(0,.838),axisY,.99,.08,honey,17,5,.521);
 flange(b,v(0,.994,1.011),.256,.094,bronze,12);
 flange(b,v(0,.994,1.098),.199,.046,glow,12);
 return b;
}
function flagArm(signal){
 const b=new Shape();
 b.cyl(v(0,.622),.223,1.352,iron,10,.533);
 for(let y of [.271,.981,1.142])b.cyl(v(0,y),.278,.154,honey,8,.54);
 b.orb(v(0,1.336),.337,.352,.316,brass,12,6,.581);
 if(signal){
   b.cyl(v(0,1.983,.066),.066,2.076,bronze,8,.511);
   b.orb(v(0,3.066,.066),.13,.134,.129,foil,8,5,.529);
   const edge=(x,y)=>v(x,y+.122*sin(x*3),.06+.214*sin(x*4.187));
   for(let i=0;i<4;i++){
     let l=i*.426,r=l+.426;
     for(let h=0;h<2;h++){
       const a=1.918+.524*h;
       b.quad(edge(l,a),edge(r,a),edge(r,a+.524),edge(l,a+.524),(i<2)===!!h?0xff531f:chalk,-.493);
     }
   }
 }
 return b;
}

function tool(grind){
 const b=new Shape();
 if(grind){
   flange(b,v(),1.102,.451,bronze,24);
   flange(b,v(0,0,.442),1.074,.131,steel,24);
   rim(b,v(0,0,.572),1.152,.823,.128,edge,28);
   axle(b,v(0,0,.547),.495,brass,.436);
   bolts(b,v(0,0,.634),.708,7,.099,bronze);
 }else{
   b.block(v(0,.189),.083,.804,.111,crimson,.571);
   flange(b,v(0,0,.061),.106,.096,black,7);
 }
 return b;
}
export function* floorCrew(land){
 // Outside the hot-metal lane, at the levers for each pair of cranes.
 const stations=[
  [-6.134,30.262,.796,0],[-5.619,71.22,.632,1],[8.022,105.64,-.696,0],
  [-10.182,179.199,.713,1],[-7.911,207.593,.68,0],[-8.961,263.731,.641,1],
  [5.124,294.632,-.757,0],[-12.49,324.937,.712,0]
 ];
 let index=-1;
 for(let [x,s,yaw,grind] of stations){
   const i=++index,shout=!grind&&i!==2;
   let rig=mount(land.ground,v(x,0,land.route.at(s).z),yaw,.886);
   const add=(id,create,p=v())=>{
     const mesh=new T.Mesh(land.model('crew:'+id,create),land.view.surface);
     mesh.position.copy(p);rig.add(mesh);return mesh;
   };
   add('platform'+grind,()=>dutyBox(grind));
   add('coat',worker,v(.759,floor,.144));
   let head=add('cap',goggles,v(.759,floor+2.944,.144));
   let flag=add('arm'+shout,()=>flagArm(shout),v(1.424,floor+1.684,.111));
   let disc=add('tool'+grind,()=>tool(grind),grind?v(-1.494,3.384,.189):v(-1.35,2.349,1.394));
   rig.updateWorldMatrix(true,false);
   let p=v(-.717,2.555,.762).applyMatrix4(rig.matrixWorld);
   land.updaters.push(({s:now,age:t,wave})=>{
     let d=now-s;
     rig.visible=d<27&&d> -121;
     if(!rig.visible)return;
     let waveBack=windowed(0,.184,1.629,2.203,wave);
     let greet=windowed(-43,-26,6,21,d);
     const breath=sin(t*5.23+i);
     head.rotation.set(.116+.129*breath+.238*waveBack*sin(wave*9.3),yaw*(.273+smooth(-24,23,d))+.195*breath,greet*.122*breath,'YXZ');
     head.position.y=floor+2.923+.054*cos(t*6.82+i);
     flag.rotation.z=-(2.271+.051*breath)*(1-greet)-greet*(.486+.377*sin(8.24*t+i)+waveBack*.23*sin(wave*14));
     disc.rotation.z=grind?t*-11.244:1.562*sin(t*4.417+i);
     if(grind&&d> -71){
       const intensity=.679+.278*sin(t*8.612+i*1.581);
       fizz(land,p,intensity,117);
       heat(land,p,.873*intensity,3.89);
     }
   });
   yield;
 }
}
