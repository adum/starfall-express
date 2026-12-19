import {v,axisZ,place,sin} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,leaf,steps,tube,both,pose,join} from '../form.js';
import {gold,copper,pearl,aqua,coral,honey,lemon} from '../kit.js';
import {amber,nectar} from './conductor.js';

export const tip=v(.983,2.017,.139);
export function feather(){
 const b=new Shape();
 const stem=arc(v(),v(.42,1.127,-.398),v(1.24,1.194),tip);
 tube(b,steps(14,stem),t=>.117-.073*t,copper,.428,8);
 for(let j=0;j<7;j++){
   const x=.223+j*.092,p=stem(x);
   for(const k of both){
     const w=.131+.34*sin(j*.497);
     leaf(b,p,place(p,.18+k*w*.929,.311-w*.434*k,-.062),
       v(-.063,.041,.132),v(.14*k,-.084,.017),coral,j<4?amber:honey,.422,5);
   }
 }
 b.orb(tip,.203,.191,.176,honey,11,6,.43);
 const ring=new Shape();
 ring.hoop(v(),axisZ,.313,.043,gold,14,5,.613);
 join(b,ring,pose(tip,.141,.92,-.414));
 b.orb(place(tip,0,0,.103),.128,.139,.137,lemon,9,5,-.891);
 return b;
}

export function slipper(){
 const b=new Shape();
 const sole=v(0,-.779,.399);
 b.rod(v(),place(sole,0,.039,-.338),.164,0x33194b,9,.48,.199);
 b.cyl(v(0,-.309,.023),.287,.193,nectar,10,.467);
 b.orb(sole,.433,.354,.687,0x1c1f48,13,7,.471);
 b.orb(place(sole,0,-.179,.119),.441,.17,.717,gold,13,6,.626);
 for(let i=0;i<2;i++)b.orb(place(sole,0,.112,.342+i*.223),.372,.19,.307,i?pearl:aqua,10,5,.377);
 return b;
}
