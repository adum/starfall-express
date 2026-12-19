import {v,PI,TAU,cos,sin,hash,smooth,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose} from '../form.js';
import {badge,letters} from '../type.js';
import {emblem} from '../symbols.js';
import {pearl,honey,rose,ice,marine} from '../kit.js';
import {carriage} from '../trips.js';
import {landing,freight,shipment} from './freight.js';

function ticket(paper=honey,color=marine,line='hive'){
 const b=new Shape();
 // A real notch on each side, a perforated tear-off stub and the mark
 // of the issuing railway. Both sides are printed for the tumble.
 for(const side of both){
   const at=(x,y,z=0)=>v(side*x,y,side*(.008+z));
   for(let i=0;i<10;i++){
     const y0=-.391+.0782*i,y1=y0+.0782;
     const w=y=>.906-.091*Math.sqrt(Math.max(0,1-(y/.153)**2));
     b.quad(at(-w(y0),y0),at(w(y0),y0),at(w(y1),y1),at(-w(y1),y1),paper,-.51);
   }
   const stripe=(x,y,w,h,c=color)=>{
     b.quad(at(x,y,.014),at(x+w,y,.014),at(x+w,y+h,.014),at(x,y+h,.014),c,-.471);
   };
   for(const j of both)stripe(-.882,j*.32-.023,1.764,.046);
   for(let i=0;i<6;i++)stripe(.376,-.314+.113*i,.033,.064);
   const print=new Shape();
   badge(print,v(-.513,.016,.022),.261,color,color);
   letters(print,(u,h)=>v(.083+u,.062+h,.024),'04',.223,color);
   stripe(-.149,-.175,.457,.054);
   for(let i=0;i<6;i++)stripe(.479+i*.05,-.191,i%2?.024:.038,.128);
   emblem(print,line,v(.607,.123,.027),.128,color);
   b.add(print,v(),1,side>0?0:PI);
 }
 return b;
}

export const sneeze=landing+.601;
export function spillage(train,station){
 const {batch}=station;
 const opt={far:77,shadow:0,mirror:0};
 const stock=[ticket(),ticket(ice,marine,'march'),ticket(rose,pearl,'bloom')].map(b=>batch(b,4,opt));
 const dock=carriage(train.trip,sneeze,5).m;
 // Stagger the flights in three fans. One long ticket travels almost
 // level with the camera and turns face-on as it comes past.
 const fan=[[13,10],[12,15],[7.2,12],[5.42,12.12],[14,12],[11,9.41],
   [7.17,15.2],[4.71,9.08],[15.41,12.671],[10.8,17.1],[4.11,11.811]];
 const fare=fan.map(([dx,dy],i)=>{
   const time=sneeze+.033*i;
   const {m}=shipment(time,freight(time,false),false,dock);
   const p=v(.829+.731*hash(i,61),2.643,1.857).applyMatrix4(m);
   return {p,time,a:TAU*hash(i,3),dx,dy,
     dz:1.462+4.344*hash(i,71),w:i===3?.945:.231+.318*hash(i,6)};
 });
 station.motion.push(({age:t})=>{
   if(t<sneeze||t>sneeze+2.327)return;
   for(let i=0;i<fare.length;i++){
     const {p,time,a,dx,dy,dz,w}=fare[i];
     const k=t-time;
     if(k<=0||k>=1.389)continue;
     const u=smooth(0,.311,k);
     const x=p.x+dx*k+.23*sin(a+6.21*k)*u;
     const y=p.y+k*(dy-6.98*k)+.33*cos(a+7.83*k)*u;
     const z=p.z+k*(dz-6.919*k);
     const q=v(x,y,z);
     const size=w*windowed(0,.099,1.033,1.389,k)*smooth(3.458,6.718,q.distanceTo(station.camera.position));
     if(size<.001)continue;
     const phi=a+4.385*k;
     const roll=i===3?1.71-2.223*k:.657+phi*.828;
     stock[i%3](pose(q,.652*cos(phi),i===3?.48*sin(4.58*k):1.346*sin(phi),roll,size));
   }
 });
}
