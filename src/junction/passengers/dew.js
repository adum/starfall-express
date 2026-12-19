import {v,axisX,cos,sin,smooth} from '../../math.js';
import {Shape} from '../../shape.js';
import {both} from '../form.js';
import {drop,puddle} from '../orbit/droplet.js';
import {child,button,tailor} from '../tailor.js';
import {hide,trim} from '../palette.js';
import {strut} from '../pivot.js';
import {pearl,ink,ice,rose} from '../kit.js';

function bubble(){
 const b=new Shape();
 b.orb(v(),.422,.439,.41,trim,11,6,-.511,true,.677);
 b.orb(v(-.091,.293,.233),.104,.074,.097,ice,6,4,-.912);
 b.orb(v(0,.016,.299),.242,.252,.139,pearl,9,5,-.647);
 b.orb(v(0,.02,.401),.174,.182,.107,ink,8,5,.495);
 b.orb(v(-.051,.089,.503),.057,.057,.028,ice,6,3,-.907);
 for(const j of both)b.orb(v(.219*j,-.123,.309),.066,.052,.047,rose,6,4,-.539);
 return b;
}

export function dew(station,count){
 const {outfit,embroidery,detail,glass}=tailor(station,count);
 const body=outfit(drop(hide,false)),feet=outfit(puddle());
 const b=new Shape(),link=new Shape(),film=new Shape();
 b.orb(v(),1.461,1.238,.736,pearl,13,8,-.429);
 const eye=detail(b),pupil=detail(button());
 const small=outfit(bubble(),2);
 link.orb(v(0,0,.524),1,1,.594,hide,9,6,-.488);
 const neck=embroidery(link,2);
 film.orb(v(0,-.129,.026),2.497,2.189,2.317,0x83dcff,15,9,.132);
 const shine=glass(film);
 return ({basis,time:k,speed,distance,colors,glance,tilt,hello,blink})=>{
   const u=4.797*k+.363*distance;
   const pulse=.063*sin(u);
   const h=.578+pulse-.113*hello;
   const width=.506-.426*pulse-.019*hello;
   const yaw=.849*glance+.097*sin(4.712*k);
   const swivel=child(basis,v(),yaw);
   const size=v(width,h,width);
   const scale=.943-.376*pulse;
   feet(child(basis,v(),.743*k,0,0,v(scale,1,scale)),colors);
   const pivot=v(.037*sin(4.391*k),.292+2.026*h);
   const pose=child(swivel,pivot,0,.571*tilt+.047*speed,.114*cos(u),size);
   body(pose,colors);shine(pose);
   const open=1-.938*blink;
   const iris=child(pose,v(0,.558,1.724),0,0,0,v(1,open,1));
   eye(iris);
   pupil(child(iris,v(.317*glance,.184*sin(k*2.293),.579),.16*glance,-.027,0,v(.877,.906,.912)));

   for(const j of both){
     // The satellites pinch free asynchronously, and share the same
     // wobble with their parent until the little liquid bridge closes.
     const release=smooth(0,.952,hello*(1+.112*j));
     const phase=5.907*k+j*2.314;
     const x=j*(.969+.071*release+.052*sin(phase));
     const y=pivot.y+.739+release*(1.076+.144*cos(phase));
     const top=v(x,y,.241+.137*release+.097*sin(phase));
     const start=v(j*.631,pivot.y+.282);
     const radius=.281*(1-smooth(.179,.623,release));
     if(radius>.005)neck(swivel.clone().multiply(strut(start,top,axisX,radius)),colors);
     const s=.754+.261*release;
     const stretch=.16*sin(phase);
     const roll=.311*cos(phase);
     const shape=v(s*(1-stretch*.51),s*(1+stretch),s);
     small(child(swivel,top,j*.216*sin(phase)+.413*j*(1-release),.73*tilt,roll,shape),colors);
   }
 };
}
