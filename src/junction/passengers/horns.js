import {v,axisX,axisZ,sin,max} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose} from '../form.js';
import {cheeks,ear,trunk,flare} from './brass.js';
import {uniform,sleeve,glove,shaker,boot} from './marchers.js';
import {coat} from '../palette.js';
import {gold,lemon} from '../kit.js';
import {button,child,tailor} from '../tailor.js';
import {fanfare} from '../refrain.js';
import {notation} from './notes.js';
import {strut} from '../pivot.js';
import {footfall,walk} from '../step.js';

// The upper hands control the valves. As the player takes a breath,
// the entire trumpet swings up, the elbows follow and the ears spread.
// The other hands play the rhythm on a pair of shakers.
export function horns(station,count){
 const {outfit,embroidery,detail}=tailor(station,count);
 const body=outfit(uniform()),head=outfit(cheeks()),fan=outfit(ear(),2);
 const face=detail(button(),2),nose=outfit(trunk()),bell=embroidery(flare());
 const palm=outfit(glove(),4),arms=outfit(sleeve(),4),rattle=embroidery(shaker(),2);
 const shoe=outfit(boot(),2);
 const b=new Shape(),plunger=new Shape();
 b.rod(v(),v(0,0,1),.206,coat,9,.347);
 plunger.rod(v(),v(.191),.051,gold,7,.438);
 plunger.rod(v(.173),v(.241),.117,lemon,8,.474);
 const shins=outfit(b,2),key=detail(plunger,2);
 const music=notation(station,count);
 return q=>{
   const {basis,t,time:k,colors,distance,speed,glance,hello,tilt,blink}=q;
   const stride=2.018;
   const {phase,up,weight,swing,moving}=walk(distance,stride,speed);
   const {blow,valve,shake}=fanfare(t);
   const puff=max(blow,hello);
   const pivot=v(.097*weight,1.278+.093*up+.039*shake+.048*puff);
   const gait=pose(pivot,.127*swing,.043*moving,.117*weight+.026*sin(3.182*k));
   const suit=basis.clone().multiply(gait);
   body(suit,colors);
   const look=child(gait,v(0,1.226),glance*.689,.433*tilt-.094*puff,.083*shake+.058*sin(3.917*k));
   const crown=basis.clone().multiply(look);
   head(crown,colors);
   const pipe=child(look,v(0,-.169,.601),.102*sin(3.193*k),.093-.246*puff-.068*shake);
   const tube=basis.clone().multiply(pipe);
   nose(tube,colors);
   const cone=child(tube,v(0,-.514,.706),0,1.048-.339*puff,.071*sin(8.7*k),
     v(.815+.153*puff,.837+.157*puff,.815+.153*puff));
   bell(cone,colors);
   music(q,v(0,.442).applyMatrix4(cone),v().setFromMatrixColumn(cone,1));
   for(const j of both){
     const flap=.557-.411*puff+.116*shake+.059*sin(4.731*k);
     fan(child(crown,v(j*.732,.121,-.036),j*flap,0,.094*j,v(j,1,1)),colors);
     const size=v(.193,.227*(1-.911*blink),.151);
     face(child(crown,v(j*.452,.211,.694),.397*j,-.111,0,size));
     const a=v(j*.446,-.235).applyMatrix4(gait);
     const {along,lift,tilt:toe}=footfall(phase,j);
     const p=v(j*.431,.001+.211*moving*lift,stride*along*moving);
     shins(basis.clone().multiply(strut(a,v(0,.361).add(p),axisX)),colors);
     shoe(child(basis,p,.13*j,.623*moving*toe),colors);
     const press=valve===j?blow:0;
     key(child(tube,v(j*(.272-.104*press),-.426,.316),0,0,0,v(j,1,1)));
     const hands=(pivot,tip,angle,stick)=>{
       arms(basis.clone().multiply(strut(pivot,tip,axisZ)),colors);
       const m=child(basis,tip,-.149*j,stick?.391:.173,angle,v(j,1,1));
       palm(m,colors);
       if(stick)rattle(m,colors);
     };
     const valveHand=v(j*(.632-.104*press),-.409,.318).applyMatrix4(pipe);
     hands(v(j*.742,.413,-.033).applyMatrix4(gait),valveHand,.669*j,false);
     const strike=sin(20.944*t+.62*j);
     const turn=max(0,-j*glance);
     const shakeHand=v(j*(1.241+.063*strike),.958+.154*strike+.127*hello-.17*turn,.66+.108*turn);
     hands(v(j*.709,-.151,.131).applyMatrix4(gait),shakeHand,-j*(.338+.211*shake+.134*hello),true);
   }
 };
}
