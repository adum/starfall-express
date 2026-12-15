import {T,v,place,axisZ,axisX,axisY,PI,TAU,sin,cos,lerp,tint,mix,max,windowed} from './math.js';
import {Shape} from './shape.js';
import {W,water,red,brass,cream,gold,coal,green,patina,copper,glass,iron,sides,disc,tube,group,moving} from './wick-iron.js';

const black=0x170f19,white=0xfff3dc,nose=0xff877c,pink=0xf68572,blush=0xffb59a;
const fur=[0x9e735a,0xa09498,0x83533b,0xc4874c,0x54515e];
const coat=[0x135d7e,0xb53129,0x2a8766,0xf98927,0x773c5b];
export function ratFace(kind=0){
 const b=new Shape(),c=fur[kind];
 b.orb(v(0,.162),.692,.606,.648,c,15,10,.187,true,.82);
 for(let s of sides){
   const p=v(s*.583,.49,-.102);
   b.orb(p,.386,.431,.211,c,13,9,.171);
   b.orb(place(p,s*.025,.009,.109),.306,.364,.141,pink,12,9,.252);
   b.orb(place(p,s*.031,-.009,.148),.245,.291,.112,blush,11,9,.237);
   // Black glass eyes and a little glint reflected from the lamps.
   b.orb(v(s*.313,.222,.539),.176,.234,.178,black,13,8,.326);
   b.orb(v(s*.313-.042,.297,.7),.064,.067,.034,white,8,5,-.839);
   b.orb(v(s*.313+.047,.152,.697),.033,.033,.024,gold,7,4,-.3);
   b.orb(v(s*.457,.0,.426),.147,.087,.126,nose,9,5,.26);
   b.orb(v(s*.17,-.082,.656),.264,.196,.271,cream,13,7,.287,true,.794);
   for(let j=0;j<3;j++){
     const a=v(s*.324,-.077+.029*j,.793);
     b.rod(a,v(s*(.994-.062*j),-.207+.161*j,.746+.082*j),.017,white,5,.236,.008);
   }
   b.block(v(s*.068,-.303,.776),.116,.221,.071,white,.157);
 }
 b.orb(v(0,.006,.896),.163,.12,.145,nose,12,7,.459);
 b.orb(v(-.033,.049,1.019),.042,.031,.019,white,7,4,-.32);
 if(kind===0){
   // Blue harbour master's cap and a brass badge.
   b.orb(v(0,.704,.212),.597,.106,.638,iron,16,7,.452);
   b.cyl(v(0,.858),.447,.319,0x10283b,18,.41,.626);
   b.cyl(v(0,1.049),.644,.094,0xffedbd,18,.371,.617);
   b.cyl(v(0,.77),.501,.073,brass,18,.667,.534);
   disc(b,.158,.607,.079,gold,.717,12,v(0,.943));
   disc(b,.106,.657,.041,green,.633,10,v(0,.943));
 }else{
   const h=kind===4?0x401d38:0x1b1e2c;
   b.cyl(v(0,.742),.659,.084,h,18,.396,.675);
   if(kind===4)b.cyl(v(0,1.083),.423,.682,h,14,.38,.499);
   else b.orb(v(0,.837),.48,.484,.476,h,16,9,.451);
   b.cyl(v(0,.899),.502,.151,kind===2?brass:red,16,.58,.494);
   if(kind===3)b.orb(v(.454,1.065,.111),.178,.17,.191,gold,9,6,.337);
 }
 return b;
}
function ratCoat(k=0){
 const b=new Shape(),cloth=coat[k];
 // The overcoat tapers in at the collar. The scrolled tail is tapered
 // too and curves away from both shoes.
 tube(b,Array.from({length:21},(_,j)=>{let t=j/20;return v(-.86*sin(4.55*t),.428-.308*sin(PI*t)+.382*t*t,-.158-t*1.297)}),(j)=>.064-.00265*j,pink,6,.22);
 for(let s of sides){
   b.cyl(v(.216*s,.397,0),.164,.574,iron,8,.22,.196);
   b.orb(v(s*.221,.142,.116),.223,.154,.373,black,10,6,.373);
 }
 b.cyl(v(0,.933),.481,.98,cloth,14,.258,.369);
 b.orb(v(0,.813,.127),.392,.539,.343,cloth,13,9,.242,true,.726);
 for(let s of sides){
   b.bar(v(s*.339,1.447,.176),v(.042*s,1.03,.476),.122,.068,cream,.311,axisZ);
   b.orb(v(s*.14,1.334,.458),.179,.126,.105,k===1?tealBlue:red,9,6,.245);
 }
 for(let y of [.63,.896,1.162])b.orb(v(0,y,.466),.051,.054,.049,gold,7,4,.601);
 b.orb(v(0,1.326,.492),.103,.103,.12,gold,10,7,.632);
 return b;
}
const tealBlue=0x24a6a0;
function sleeve(k){
 const b=new Shape();
 b.rod(v(),v(0,-.647,.156),.175,coat[k],9,.361,.143);
 b.cyl(v(0,-.554,.128),.163,.104,cream,9,.39);
 b.cyl(v(0,-.424,.099),.168,.047,brass,9,.671);
 b.orb(v(0,-.759,.183),.151,.204,.157,blush,10,6,.301);
 b.orb(v(-.107,-.721,.289),.07,.105,.076,pink,8,5,.31);
 return b;
}
export function citizen(k,hand){
 let b=ratCoat(k);
 b.add(ratFace(k),v(0,1.814,0));
 for(let s of sides){
   let arm=sleeve(k);
   if(s===hand){
     for(let i=1;i<arm.pos.length;i+=3){arm.pos[i]*=-1;arm.norm[i]*=-1}
   }
   b.add(arm,v(s*.484,1.257));
 }
 return b;
}
export function rat(land,parent,kind,p,size,yaw,phase,armSide=1){
 const root=group(parent,p,size,yaw);
 const suit=moving(land,'crew jacket '+kind,()=>ratCoat(kind),root);
 const face=moving(land,'crew ears '+kind,()=>ratFace(kind),root);
 const left=moving(land,'sleeve '+kind,()=>sleeve(kind),root);
 const right=moving(land,'sleeve '+kind,()=>sleeve(kind),root);
 left.position.set(-.447,1.266,.006);right.position.set(.447,1.266,.006);
 face.position.set(0,1.807,0);
 const act=(t,greeting,look=0)=>{
   let time=phase+4.91*t;
   root.position.y=p.y+.058*(.5+.5*sin(time*1.131))+.199*greeting*Math.abs(sin(6.8*t));
   face.rotation.set(.052*sin(time)-.11,-.069+.215*sin(time*.434)+look,.111*cos(time*.761)+.187*greeting,'YXZ');
   face.position.y=1.818+.046*sin(time);
   let a=windowed(.0,.238,.837,1.13,(t+phase)%2.91);
   let hello=max(greeting,a);
   for(let [s,m] of [[-1,left],[1,right]]){
     let wave=s===armSide?hello:0;
     m.rotation.z=s*(.365+.131*sin(time*1.077+s)+wave*(1.94+.436*sin(11.206*t)));
     m.rotation.x=-.414+.227*cos(time+s);
   }
   root.rotation.z=.039*sin(time*.651);
 };
 return {root,suit,face,act};
}
