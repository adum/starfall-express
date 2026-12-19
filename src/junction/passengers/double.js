import {v,PI,TAU,axisY,sin,cos,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {terrace,steps,tube,both,leaf,skin} from '../form.js';
import {coat,hide,trim} from '../palette.js';
import {pearl,ink,marine,rose,gold,lemon,honey} from '../kit.js';
import {smile} from '../face.js';

export function sneaker(){
 const b=new Shape();
 terrace(b,v(0,0,.091),1.083,1.493,.421,[
   [.002,.063,marine],[.074,0,ink],[.174,.023,pearl],[.241,.039,trim],[.303,.126,hide]
 ],3);
 b.orb(v(0,.31,.429),.429,.183,.393,pearl,10,5,.561);
 b.orb(v(0,.353,-.106),.478,.242,.583,coat,11,6,.413);
 b.cyl(v(0,.554),.394,.126,trim,11,.431);
 for(let i=0;i<3;i++){
   b.rod(v(-.241,.455+i*.043,.396-.105*i),v(.241,.455+i*.043,.396-.105*i),.04,trim,6,-.592);
 }
 for(const j of both){
   const p=v(.439*j,.373,-.199);
   b.rod(p,place(p,.041*j,0,0),.14,gold,9,.487);
   b.rod(place(p,.036*j,0,0),place(p,.063*j,0,0),.094,pearl,7,-.67);
 }
 return b;
}

export function spring(){
 const b=new Shape();
 const helix=steps(30,t=>v(.32*sin(2.75*TAU*t),.32*cos(2.75*TAU*t),.244+.517*t));
 tube(b,helix,.045,trim,-.351,6);
 b.rod(v(0,0,.213),v(0,0,.787),.13,marine,9,.413);
 for(const t of [.241,.751])b.rod(v(0,0,t-.021),v(0,0,t+.021),.359,gold,11,.635);
 return b;
}

// Two shades of the same family. A stripe follows the curve of each scarf.
export function acrobat(){
 const b=new Shape();
 b.orb(v(),.839,.573,.728,hide,14,8,.437,true,.717);
 b.orb(v(0,-.07,.213),.693,.466,.548,0xffeed1,13,7,.407);
 for(const j of both){
   b.orb(v(j*.286,.067,.598),.234,.28,.164,pearl,10,6,.413);
   b.orb(v(j*.492,-.119,.597),.122,.079,.084,rose,7,4,-.48);
   b.orb(v(j*.664,.184,-.017),.238,.238,.239,coat,8,5,.421);
   b.orb(v(j*.689,.227,.084),.161,.197,.191,trim,8,4,-.431);
 }
 smile(b,v(0,-.239,.722),.381,.078,.011,.034);
 b.orb(v(0,.059,.766),.103,.078,.081,rose,7,4,.557);
 skin(b,24,4,(u,t)=>{
   const a=u*TAU,r=.555+.108*sin(t*PI)+.116*t;
   return v(r*sin(a),-.532+t*.274+.041*sin(a),.932*r*cos(a));
 },(u,t)=>t<.5?coat:t>.5?tint(coat,.76):trim,.466,true);
 b.cyl(v(0,-.523),.556,.041,coat,12,.483,.568);
 b.orb(v(.452,-.42,.429),.173,.169,.147,gold,8,4,.46);
 return b;
}

export function flounce(){
 const b=new Shape();
 b.rod(v(),v(.429,.026,.051),.137,coat,8,.45,.103);
 b.rod(v(.302,.021,.034),v(.417,.026,.051),.168,gold,8,.598);
 const end=v(.513,.066,.059);
 b.orb(end,.183,.222,.186,trim,8,5,-.493);
 for(let i=-1;i<=1;i++){
   const p=place(end,.184-.072*i*i,.198*i,.013);
   b.rod(end,p,.103,trim,6,-.498,.05);
   b.orb(p,.081,.081,.091,pearl,6,3,-.742);
 }
 return b;
}
export function beanie(){
 const b=new Shape();
 b.orb(v(0,.428),.511,.216,.514,coat,11,5,.47);
 b.hoop(v(0,.426),axisY,.502,.063,trim,12,5,-.347);
 b.cyl(v(0,.709),.064,.289,gold,7,.652);
 return b;
}
export function pinwheel(){
 const b=new Shape();
 b.orb(v(),.141,.126,.14,rose,8,5,.492);
 for(let i=0;i<3;i++){
   const a=i*TAU/3,x=sin(a),z=cos(a);
   leaf(b,v(),v(x*.754,.059,z*.754),v(z*.115,.114,-x*.115),v(z*.149,.08,-x*.149),
     i?honey:pearl,i?rose:lemon,-.528,4);
 }
 return b;
}
