import {v,PI,TAU,sin,cos,max,abs,smooth,mix,blend,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,tube,skin,steps,both,density} from '../form.js';
import {child} from '../tailor.js';
import {honey,coral} from '../kit.js';
import {silk,floss} from './velvet.js';
import {sneeze,coo} from './vela.js';

const center=v(0,-1.028,1.871);
const gum=0x771746,midnight=0x46163d,melon=0xff9f94,cream=0xffebda;
function face(a,b,h=0){
 const r=max(.000001,cos(b))**.836;
 const x=r*sin(a),y=sin(b),z=r*cos(a);
 return v(2.021*x,1.334*y,1.758*z).addScaledVector(v(.842*x,y,z).normalize(),h);
}
const smile=a=>-.294+.319*smooth(0,1.293,abs(a))-.011*cos(9.15*a);

function snout(){
 const b=new Shape();
 skin(b,density(54),density(16),(u,t)=>{
   const a=TAU*(u-.5);
   return face(a,mix(smile(a),PI*.5,t));
 },(u,t,p)=>{
   const blush=smooth(.317,1.461,p.y+.549*p.z);
   return blend(cream,melon,.297+.653*blush);
 },.271,true);
 const edge=steps(38,t=>face(3.197*(t-.5),smile(3.197*(t-.5)),.017));
 tube(b,edge,t=>.071+.049*sin(t*PI),midnight,.264,8,true);
 for(const j of both){
   const a=arc(face(1.216*j,-.017),v(2.197*j,.438,.473),
     v(2.491*j,-.264,.64),v(2.25*j,-.923,.46));
   tube(b,steps(12,a),t=>.247-.228*t,silk,.438,10,true);
   const rim=steps(4,t=>a(.372+.071*t));
   tube(b,rim,.181,honey,.741,10,true);
   for(let i=0;i<5;i++){
     const p=face(j*(.203+.164*i),.039+.031*sin(i*2.13),.034);
     const r=.044+(i%2)*.031;
     b.orb(p,r,r,r,i%2?silk:coral,9,5,-.213);
   }
 }
 // Carry the lining around the exact smile. Both lips cover its rim
 // at rest. The jaw rotates outside this inset shell as it opens.
 skin(b,density(47),9,(u,t)=>{
   const a=3.68*(u-.5);
   return face(a,smile(a)-.817+.993*t,-.087-.052*sin(t*PI));
 },midnight,.176);
 return b;
}

function nose(){
 const b=new Shape();
 b.orb(v(),.291,.186,.112,0xe97886,15,8,.213);
 b.orb(v(0,.031,.061),.222,.132,.093,gum,14,8,.208);
 b.orb(v(.036,.044,.091),.153,.097,.078,midnight,11,7,.274);
 tube(b,steps(10,arc(v(-.282,.052),v(-.242,.238),v(.097,.286,.054),v(.329,.041,-.014))),
   t=>.027+.047*sin(PI*t),cream,.354,7,true);
 return b;
}

function chin(){
 const b=new Shape();
 skin(b,density(54),density(10),(u,t)=>{
   const a=TAU*(u-.5);
   return face(a,mix(-PI*.5,smile(a)-.037,t));
 },(u,t)=>blend(floss,silk,t),.276,true);
 skin(b,16,4,(u,t)=>{
   const a=.877*(u-.5);
   return face(a,smile(a)-.047+.193*t*sin(PI*u),-.027);
 },0xff647b,.251);
 return b;
}

export function muzzle(station){
 const main={far:208,shadow:77,mirror:54};
 const lip=station.batch(snout(),1,main),jaw=station.batch(chin(),1,main);
 const spot=station.batch(nose(),2,{far:133,shadow:0,mirror:0});
 return ({head,hello,t,breath,sniff,look,shake})=>{
   const m=child(head,center,0,0,0,v(1,1+.027*breath,1+.042*sniff));
   lip(m);
   const purr=windowed(coo-.386,coo+.037,coo+.277,coo+.563,t);
   const blow=windowed(sneeze-.161,sneeze+.09,sneeze+.282,sneeze+.574,t);
   const angle=.029+.012*breath+.169*purr+.251*blow+.067*hello;
   jaw(child(m,v(),0,angle));
   for(const j of both){
     const size=1+.121*breath+.117*sniff+.116*shake;
     spot(child(m,face(j*.463,.379,.026),j*.397,-.374,-.344*j,v(j*size,size,size)));
   }
 };
}
