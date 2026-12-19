import {v,axisZ,sin,cos,smooth} from '../../math.js';
import {pose,both} from '../form.js';
import {rim,wheel,carriage,display,expression,grin,icons} from './porter.js';
import {claw,strutArm,luggage} from './valises.js';
import {tailor,child} from '../tailor.js';
import {strut,hinge} from '../pivot.js';

// The balancing porters can look in any direction without moving the
// tray. The top two cases tip on their outside corners in succession.
export function trolleys(station,count){
 const {outfit,embroidery,detail}=tailor(station,count);
 const motor=outfit(carriage()),roll=outfit(wheel()),screen=outfit(display());
 const eyes=embroidery(expression()),smile=embroidery(grin()),emoji=detail(icons());
 const arm=outfit(strutArm(),4),pliers=outfit(claw()),carry=luggage(outfit);
 return ({actor,basis,time:k,distance,speed,colors,glance,tilt,blink,hello})=>{
   const side=actor.x*cos(actor.yaw)<0?-1:1;
   const bounce=sin(4.628*k);
   const lean=.066*speed;
   const anchor=v(0,1.475);
   const housing=pose(anchor,0,lean,.043*side);
   roll(child(basis,v(0,rim),0,distance/rim),colors);
   motor(basis.clone().multiply(housing),colors);
   const nod=hello*-.153+.109*sin(2.17*k);
   const center=v(-side*.199,2.718+.047*bounce,.142*lean);
   const head=child(basis,center,glance*.847,tilt*.611,nod*side);
   screen(head,colors);
   const delight=smooth(.573,.781,hello);
   if(delight<.997){
     eyes(child(head,v(.071*glance,.061,.673),0,0,0,
       v(1,.968*(1-.916*blink)*(1-delight),1)),colors);
     smile(child(head,v(0,0,.657),0,0,0,1-delight),colors);
   }
   if(delight>.002)emoji(child(head,v(0,0,.66),0,0,.133*bounce,delight));
   for(const j of both){
     const start=v(j*.574,.157,-.047).applyMatrix4(housing);
     const end=j===side?v(j*(1.774+.052*bounce),1.561+.091*cos(5.712*k),.227)
       :v(j*(1.166+.243*hello+.088*sin(7*k)),1.417+.093*bounce+hello*(1.117+.167*cos(k*13.671)),.559);
     const pivot=hinge(start,end,v(.123*j,-1,.226),.827,.827);
     for(const [a,b] of [[start,pivot],[pivot,end]]){
       arm(basis.clone().multiply(strut(a,b,axisZ)),colors);
     }
     if(j===side){
       const tilt=.014*sin(8.913*k)+.017*hello*cos(4.913*k);
       const sway=.06+.079*speed+.281*hello;
       carry(child(basis,end,-.121*j,.028*bounce,j*tilt),j,sway*(.5+.5*sin(5.943*k)),colors);
     }else{
       const swivel=1.474-hello*(1.297+.553*cos(16.587*k));
       pliers(child(basis,end,glance*.27,.25,-j*swivel),colors);
     }
   }
 };
}
