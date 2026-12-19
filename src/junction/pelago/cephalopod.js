import {v,TAU,PI,cos,sin,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,lathe,leaf,tube,steps,arc,pose,join,tile} from '../form.js';
import {eye,smile} from '../face.js';
import {ink,pearl,coral,marine,cobalt,turquoise,gold,honey,rose} from '../kit.js';

const tangerine=0xff7124,paprika=0xe93636,butter=0xffd17b;

function cloak(b){
 lathe(b,v(),[
   [-1.632,1.222],[-1.406,1.423,paprika],[-1.353,1.686,gold],
   [-1.267,1.713,honey,-.521],[-.957,1.562,marine],[-.828,1.551,cobalt],
   [-.783,1.586,gold],[-.594,.137,ink]
 ],18);
 for(const j of both){
   const p=v(j*.122,-1.096,1.476);
   const root=v(.491*j,-1.052,1.748);
   b.rod(p,root,.226,j===1?rose:coral,8,.579,.43);
 }
 b.orb(v(0,-1.098,1.773),.279,.318,.31,honey,10,5,-.551);
}

// Dumbo-like fins, a velvet bow and a peach-coloured mantle.
export function ambassador(){
 const b=new Shape();
 b.orb(v(0,.342),1.935,1.799,1.679,tangerine,21,13,-.354,true,.62);
 b.orb(v(0,-.173,.448),1.764,1.048,1.348,butter,18,10,-.423,true,.77);
 b.orb(v(0,.725,-.36),1.587,1.622,1.602,coral,18,10,-.119);
 for(const side of both){
   const p=v(side*1.321,.314,-.169);
   const tip=place(p,side*1.351,1.154,-.568);
   const fold=v(.253*side,.176,.668);
   const rim=leaf(b,p,tip,fold,v(.491*side,-.672),tangerine,rose,-.384,9);
   tube(b,steps(9,rim),t=>.196-.142*t,butter,-.446,6,true);
   const at=v(side*.944,.241,1.496);
   eye(b,at,.497,.628,.54,0x792332,.431*side,-.093*side,13);
   b.orb(place(at,.237*side,-.557,-.111),.333,.128,.13,paprika,9,5,-.279);
   for(let i=0;i<3;i++){
     const dx=(i-1)*.166;
     b.orb(place(at,.252*side+dx,-.564,-.013-dx*.515*side),.056,.045,.051,pearl,6,4,-.66);
   }
   // Bubbles trapped in the crests of the mantle.
   for(let i=0;i<4;i++){
     const r=.172-.021*i,a=.251+.231*i;
     b.orb(v(1.382*side*sin(a),1.641-.164*i,1.201*cos(a)+.134*i),r,r,r,butter,7,4,-.657);
   }
 }
 smile(b,v(0,-.236,1.828),.771,.161,.083,.083);
 cloak(b);
 return b;
}

// A tentacle sweeps radially out of the sleeve. Its spiral curls back
// just far enough for the traveller to hold a thin transfer ticket.
export function curl(ticket){
 const b=new Shape();
 const path=arc(v(),v(0,-1.616,.172),v(-.081,-2.105,1.661),v(.246,-.913,2.072));
 tube(b,steps(13,path),t=>.513-.354*t,coral,-.264,8,true);
 const tip=path(1);
 for(let i=0;i<4;i++){
   const t=.306+.171*i,p=path(t);
   const q=place(p,.335-.168*t,-.139,.028);
   b.orb(q,.127,.137,.135,i===3?honey:butter,7,4,-.49);
 }
 if(ticket){
   const paper=new Shape();
   tile(paper,v(),.989,.617,.059,.071,pearl,-.644,0,2);
   paper.block(v(-.26,0,.023),.276,.461,.028,turquoise,-.532);
   paper.block(v(.15,.099,.025),.407,.088,.034,marine);
   for(let j=0;j<6;j++)paper.block(v(.051*j,-.066,.025),.028,.137,.032,ink);
   join(b,paper,pose(place(tip,.028,.237,0),-.894,0,.431));
 }
 b.orb(tip,.182,.178,.176,blend(coral,tangerine,.43),8,5,-.321);
 return b;
}

export function swimArms(frame,t,arm,ticket){
 for(let i=0;i<8;i++){
   const a=(i+.5)*TAU/8;
   const p=v(.916*sin(a),-1.222,.916*cos(a));
   const bring=i===1;
   const sway=sin(4.612*t+i*1.237);
   const pitch=bring?-.671-.21*sway:.244*sway+.062;
   (bring?ticket:arm)(frame.clone().multiply(pose(p,a+.081*sway,pitch,0,.944+.064*cos(i*PI))));
 }
}
