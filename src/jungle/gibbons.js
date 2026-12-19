import {T,v,axisY,dir,place,lerp,turn,tint,sin,cos,clamp,PI,TAU,floor,smooth,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {bough} from './roots.js';
import {site} from './temple.js';

const amber=0xffb245,coal=0x685557,wheat=0xffedbb,skin=0x48313b;
const perches=[181,245],height=14.78,depth=3.615;
function head(fur){
 const b=new Shape();
 b.orb(v(0,0,-.084),.716,.741,.686,fur,14,10,.013,true,.67);
 // Crown tuft, white cheek ruffs and a ring of dark skin around the eyes.
 for(let j=-3;j<=3;j++){
   const p=v(j*.119,.51,.018);
   b.rod(p,place(p,-.109,.437-.023*j*j,-.242),.171,fur,6,0,.008);
 }
 for(const k of [-1,1]){
   b.orb(v(k*.659,-.01,.017),.186,.239,.115,skin,9,6);
   for(let j=0;j<5;j++){
     const p=v(k*(.462-.064*j),.179-.12*j,.351);
     b.rod(p,place(p,k*.242,-.474,.079),.194,wheat,7,.03,.009);
   }
 }
 b.orb(v(0,-.048,.359),.624,.615,.335,wheat,14,10,-.187);
 b.orb(v(0,-.067,.457),.533,.542,.301,skin,14,9,-.156);
 for(const k of [-1,1]){
   const p=v(.229*k,.035,.719);
   b.orb(p,.156,.177,.089,0x1c141c,11,7);
   b.orb(place(p,0,-.043,.058),.115,.116,.069,0xb96819,10,6,-.08);
   b.orb(place(p,0,-.016,.109),.082,.124,.044,0x1c1019,9,6);
   b.orb(place(p,-.048,.029,.143),.046,.047,.032,0xfff6c9,7,4,-.87);
   b.rod(place(p,-.139,.197,0),place(p,.148,.184,-.056),.043,0xdf9864,7,0,.068);
 }
 b.orb(v(0,-.269,.69),.327,.235,.197,0xd68150,12,8,-.119);
 b.orb(v(0,-.18,.874),.154,.087,.072,0x241b21,10,6);
 b.orb(v(0,-.352,.878),.123,.093,.04,0x341a26,9,6);
 return b;
}
function chest(fur){
 const b=new Shape();
 b.orb(v(0,-.671),.752,1.154,.604,fur,13,9,.05,true,.673);
 b.orb(v(0,-.721,.241),.581,.875,.458,tint(fur,1.34),11,8,.022);
 for(const k of [-1,1]){
   b.orb(v(.589*k,-.015,.016),.34,.316,.33,fur,8,6);
   for(let j=0;j<7;j++){
     const p=v(k*(.57-.061*j),-.23-.121*j,.379+.049*j);
     b.rod(p,place(p,k*(.16-.029*j),-.429,-.027),.134,tint(fur,1.281),5,0,.003);
   }
 }
 b.orb(v(0,-1.416),.591,.687,.549,fur,12,8,.031);
 return b;
}
function palm(){
 const b=new Shape();
 b.orb(v(0,-.141,.089),.269,.256,.249,skin,9,6);
 for(let j=0;j<4;j++){
   const p=v(-.189+j*.122,-.057,.246);
   const q=place(p,0,.29,-.036);
   b.rod(p,q,.077,skin,6);b.rod(q,place(q,0,.067,-.391),.075,skin,6,0,.047);
 }
 b.rod(v(-.149,-.212,.168),v(-.31,-.033,.038),.091,skin,7,0,.077);
 return b;
}
function limb(fur,lower,leg){
 const b=new Shape(),r=leg?.317:lower?.191:.222;
 b.orb(v(0,.373),r,.628,r,fur,10,7,.031);
 b.rod(v(),v(0,1),r*.889,fur,8,.04,r*.75);
 b.orb(v(0,.976),r*.816,.105,r*.816,lower?skin:fur,8,5);
 if(!lower)b.orb(v(0,.983),r*1.11,leg?.306:.164,r*1.11,fur,9,6);
 for(let j=0;j<5;j++){
   const a=j*TAU/5;
   const p=v(r*.82*sin(a),.412,r*.82*cos(a));
   b.rod(p,place(p,.49*p.x,.311,.49*p.z),r*.436,tint(fur,j%2?.87:1.065),5,0,.007);
 }
 return b;
}
function foot(){
 const b=new Shape();
 b.orb(v(0,-.063,.137),.205,.188,.418,skin,8,6);
 for(let i=-1;i<3;i++)b.orb(v(.082*i,-.094,.469),.081,.09,.178,skin,6,4);
 return b;
}

// Solve a two-link limb in the plane given by the shoulder, wrist and
// preferred bend. The fingertips stay put while the body swings below.
function hinge(a,b,reach,pole){
 const axis=dir(a,b);
 pole.addScaledVector(axis,-axis.dot(pole)).normalize();
 const h=Math.sqrt(Math.max(0,reach*reach-.25*a.distanceToSquared(b)));
 return lerp(a,b,.5).addScaledVector(pole,h);
}
function span(mesh,a,b){
 mesh.position.copy(a);
 mesh.quaternion.setFromUnitVectors(axisY,dir(a,b));
 mesh.scale.y=a.distanceTo(b);
}
const stride=3.176;
export function swing(time,i,wave){
 const step=clamp(time*1.435+2.47,0,5);
 const n=Math.min(4,floor(step)),u=step-n,phase=u*PI;
 const under=sin(phase);
 let x=(step-2.5-.037*sin(phase*2))*stride;
 let y=-2.596-.657*under*under;
 const hand=[];
 if(!i){
   // On each half swing one hand remains on the branch and the other
   // reaches past it. Both are attached when the next half swing begins.
   for(const k of [-1,1]){
     const hold=k===(n%2?1:-1);
     // Brief double support keeps a solid grip even when a rendered
     // frame straddles the instant the load changes hands.
     const release=clamp((u-.062)/.876);
     const reach=hold?0:2*smooth(0,1,release)-1;
     const arc=hold?0:sin(release*PI);
     hand.push(v((n-2+reach)*stride,-1.477*arc,-k*1.519*arc));
   }
 }else{
   const angle=.148+.617*sin(time*2.741);
   x=1.34+3.16*sin(angle);
   y=-3.176*cos(angle);
   hand.push(v(.715,0,0));
   const a=.624+.584*sin(4.13*time)+wave*.764*sin(12*time);
   hand.push(v(x+1.751+1.12*cos(a),y+1.35+1.48*sin(a),.928));
 }
 return {hand,x,y,sway:i?sin(time*2.741):sin(TAU*step),nod:sin(3.22*time)};
}
function acrobat(land,s,i){
 const {at,yaw}=site(land,s,0,0);
 const branch=new Shape(),line=[-12.216,-10,-6,0,6,10,12.19].map((x,j)=>
   at(x,height+(j===0||j===6?4.52:0),depth+(j===0||j===6?-2.484:0)));
 bough(branch,line,[.792,.314,.22,.213,.231,.272,.879],0x835129,8,1);
 branch.mesh(land.view.surface,land.ground);
 const group=new T.Group(),fur=i?coal:amber;
 group.userData.mobile=true;
 land.ground.add(group);
 group.position.copy(at(0,height,depth));group.rotation.y=yaw;
 const joint=(key,build)=>{
   const mesh=new T.Mesh(land.model('gibbon '+key,build),land.view.surface);
   group.add(mesh);return mesh;
 };
 const torso=joint('chest'+i,()=>chest(fur)),face=joint('face'+i,()=>head(fur));
 const sides=[-1,1].map(k=>({
   k,hand:joint('palm',palm),foot:joint('heel',foot),
   arm:joint('arm'+i,()=>limb(fur,false,false)),wrist:joint('wrist'+i,()=>limb(fur,true,false)),
   thigh:joint('thigh'+i,()=>limb(fur,false,true)),shin:joint('shin'+i,()=>limb(fur,true,true))
 }));
 land.updaters.push(({age,wave})=>{
   const t=age-s/18+.771;
   group.visible=t>=-5.452&&t<2.181;
   if(!group.visible)return;
   const greet=windowed(.017,.329,1.413,2.125,wave);
   const {hand,x,y,sway,nod}=swing(t,i,greet);
   const angle=i?-.376:.914+.276*nod;
   torso.position.set(x,y,-.023);
   torso.rotation.set(-.11-.177*sway,angle,.229*sway,'YXZ');
   const local=(x,y,z)=>v(x,y,z).applyQuaternion(torso.quaternion).add(torso.position);
   face.position.copy(local(0,.712,.219));
   face.rotation.set(.32+.117*nod+.176*greet*sin(age*10),angle*.41-.058*x,.139*sway,'YXZ');
   for(const [j,b] of sides.entries()){
     const {k}=b;
     const p=local(k*.647,-.022,.068),tip=hand[j];
     const elbow=hinge(p,tip,1.804,v(1.31*k,-.711,-.612*k));
     span(b.arm,p,elbow);span(b.wrist,elbow,tip);
     b.hand.position.copy(tip);
     b.hand.rotation.z=i&&j?.361*sin(6*t+greet*5*t):.028*sway;
     const hip=local(k*.369,-1.419,.017);
     const ankle=local(k*(.614+.256*nod),-2.837+.332*k*sway,k*.55*sway-.138);
     const knee=hinge(hip,ankle,1.03,turn(v(.572*k,.196,1),angle));
     span(b.thigh,hip,knee);span(b.shin,knee,ankle);
     b.foot.position.copy(ankle);b.foot.rotation.set(.41+.337*k*sway,angle,.15*k);
   }
 });
 return {node:torso,radius:2.215};
}
export function gibbons(land){
 return perches.map((s,i)=>acrobat(land,s,i));
}
