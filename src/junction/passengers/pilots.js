import {v,PI,cos,sin,sqrt,tint,fract} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,leaf} from '../form.js';
import {hide,trim} from '../palette.js';
import {ink,aqua,lemon,rose,pearl} from '../kit.js';
import {child,tailor} from '../tailor.js';
import {smile} from '../face.js';

function swimmer(){
 const b=new Shape();
 b.orb(v(),.48,.443,.477,hide,12,7,-.312);
 b.orb(v(0,-.109,.143),.423,.331,.377,0xfff1c6,11,6,-.253);
 for(const j of both){
   const end=v(j*.137,.541,-.016);
   b.rod(v(.134*j,.281,.051),end,.084,trim,6,.467,.037);
   b.orb(end,.073,.092,.071,lemon,6,4,-.831);
   b.orb(v(j*.196,.042,.411),.13,.154,.106,ink,9,5,.318);
   b.orb(v(j*.188-.034,.094,.51),.048,.047,.025,pearl,6,4,-.891);
   b.orb(v(j*.289,-.091,.388),.081,.044,.039,rose,7,4,-.429);
   leaf(b,v(0,.012,-.249),v(.335*j,.049,-.674),v(.014*j,.103,.048),
     v(.021,.201,0),trim,tint(trim,.714),-.439,4);
 }
 smile(b,v(0,-.137,.521),.174,.051,.011,.024);
 return b;
}
function fin(){
 const b=new Shape();
 leaf(b,v(),v(.323,.032,-.111),v(.076,.028,.111),v(.026,.117,.006),trim,tint(trim,.44),-.532,6);
 return b;
}

export function school(station,count){
 const {embroidery,detail}=tailor(station,count);
 const body=embroidery(swimmer(),3),fins=embroidery(fin(),6);
 const gleam=new Shape();
 gleam.orb(v(),1,1,1,aqua,6,3,-.742);
 gleam.orb(v(-.307,.286,.857),.326,.322,.22,pearl,5,3,-.887);
 const bead=detail(gleam,7);
 return (m,k,glance,tilt,hello,colors)=>{
   function pilot(p,scale,yaw,roll,t,palette){
     const q=child(m,p,yaw,tilt*.576,roll,scale);
     body(q,palette);
     for(const j of both){
       const lift=.311+.661*sin(t*14.818+j*.61)+hello*.694;
       fins(child(q,v(j*.343,-.024,.027),0,0,j*lift,v(j,1,1)),palette);
     }
   }
   const x=.076*sin(3.811*k);
   pilot(v(x,-.16+.033*cos(k*6.077),.368),.918,.31*glance+.242*sin(k*2.21),
     .14*cos(3.928*k),k,colors);
   for(const j of both){
     const phase=3.183*k+1.33*j;
     const high=.452+.086*cos(phase);
     const p=v(j*(.573+.069*sin(phase)),high,.012-.147*sin(phase));
     const yaw=.743*cos(phase)*(1-hello)+.263*glance;
     const tint=j>0?rose:aqua;
     pilot(p,.427,yaw,.167*sin(3.821*k+j),k+j*.43,[tint,colors[2],colors[0]]);
   }
   // A stream of bubbles on either side follows the inside radius.
   for(let i=0;i<7;i++){
     const u=fract(.764*k+.475*i);
     const y=-.536+1.511*u;
     const r=sqrt(1-y*y)*.911;
     const p=v(r*(i%2?1:-1),y,.177+.16*sin(7.119*k+i));
     const size=(.039+.041*u)*sin(u*PI);
     if(size>.006)bead(child(m,p,0,0,0,size));
   }
 };
}
