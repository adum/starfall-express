import {v,lerp,sin,cos} from './math.js';
import {Shape} from './shape.js';
import {white,chalk,frost,slate,steel,graphite,ink,orange,cyan,amber,ice,casing,sides} from './moon-kit.js';

// Hemispherical gold sunshade with a dark pressure seal, pale horizon
// and reflected bars of light. Local +Z is forward, the waist is at zero.
export function helmet(){
 const b=new Shape();
 b.orb(v(),.546,.557,.519,white,14,9,.591);
 b.orb(v(0,-.01,.204),.537,.461,.467,ink,14,8,.689);
 b.orb(v(0,-.011,.262),.502,.425,.46,0xff8b06,16,9,.837,true,.184);
 for(let j=0;j<8;j++){
   const a=(j-4)*.209,point=(q,h)=>v(.512*sin(q),h,.266+.465*cos(q));
   b.bar(point(a,-.042),point(a+.211,-.041),.032,.042,amber,-.464);
 }
 b.orb(v(-.194,.214,.614),.142,.059,.064,0xffefac,7,4,-.711);
 b.orb(v(.311,.141,.586),.041,.071,.052,ice,6,3,-.74);
 for(let j of sides){
   b.rod(v(.456*j,0),v(.566*j,0),.264,graphite,9,.613);
   b.rod(v(.539*j,0),v(.631*j,0),.202,white,9,.562);
   b.rod(v(.625*j,0),v(.654*j,0),.101,orange,9,.576);
   b.block(v(j*.282,.421,.253),.246,.135,.183,steel,.58);
   b.block(v(j*.282,.422,.342),.167,.074,.069,ice,-.893);
 }
 return b;
}

export function suit(c=orange){
 const b=new Shape();
 casing(b,v(0,.342),.909,.966,.736,.199,white);
 b.cyl(v(0,.151),.514,.147,graphite,12,.548);
 b.cyl(v(0,.725),.497,.162,c,12,.491);
 b.cyl(v(0,.817),.428,.096,ink,12,.528);
 casing(b,v(0,.459,-.481),.747,1.058,.527,.137,slate);
 b.block(v(0,.63,-.763),.61,.417,.107,white,.432);
 b.block(v(0,.334,-.753),.62,.107,.066,c,-.49);
 b.block(v(0,.486,.373),.597,.384,.19,graphite,.619);
 b.block(v(-.061,.527,.482),.344,.142,.053,cyan,-.689);
 for(const j of sides){
   b.block(v(.17*j,.385,.48),.129,.073,.036,j>0?orange:ice,-.559);
   b.cyl(v(.405*j,.414,-.572),.124,.824,chalk,7,.387);
   b.cyl(v(.405*j,.408,-.572),.131,.131,c,7,.427);
   b.orb(v(.449*j,.603),.231,.27,.269,white,8,5,.529);
   b.block(v(.38*j,.151,.209),.217,.231,.337,frost,.555);
 }
 return b;
}

export function sleeve(b,p,q,r,c,gauntlet=false){
 b.rod(p,q,r,white,7,.436,r*.873);
 b.rod(lerp(p,q,.526),lerp(p,q,.758),r*1.019,c,7,.457,r*.965);
 b.rod(lerp(p,q,.832),q,r,steel,7,.529);
 b.orb(q,r*1.065,r*1.077,r*1.065,gauntlet?graphite:frost,7,4,.46);
}
export function driver(){
 const b=suit();
 b.add(helmet(),v(0,1.241,.036),1,-.241);
 for(let s of sides){
   const elbow=v(.649*s,.269,.212),hand=v(.384*s,.469,.796);
   sleeve(b,v(.474*s,.613),elbow,.178,orange);
   sleeve(b,elbow,hand,.163,orange,true);
   b.rod(v(s*.254,0,0),v(s*.24,-.102,.72),.216,white,7,.537);
   b.rod(v(s*.24,-.102,.72),v(s*.253,-.464,.893),.206,frost,7,.49);
 }
 return b;
}
