import {v,axisX,abs,cos,sin} from '../../math.js';
import {pose,both} from '../form.js';
import {walk,footfall} from '../step.js';
import {child,button,tailor} from '../tailor.js';
import {hinge,strut} from '../pivot.js';
import {coatTails,brow,stalk,leg,shoe,sleeve,briefcase} from './stilt.js';

// Longsteps plant each foot in platform coordinates. Bend the knee
// afterwards, so even a very long leg stays attached to its heel.
const stepLength=2.571;
export function longsteps(station,count){
 const {outfit,embroidery,detail}=tailor(station,count);
 const jacket=outfit(coatTails()),head=outfit(brow());
 const antennas=outfit(stalk(),3),iris=detail(button(),3);
 const thigh=outfit(leg(true),2),shin=outfit(leg(false),2),boot=outfit(shoe(),2);
 const shoulder=outfit(sleeve(true),2),hand=outfit(sleeve(false),2);
 const bag=outfit(briefcase());
 return ({basis,time:k,distance,speed,hello,glance,blink,tilt,colors})=>{
   const {phase,moving,swing,weight,up}=walk(distance,stepLength,speed);
   const pivot=v(.087*weight,1.694+.134*up+.029*sin(3.947*k));
   const turn=.111*swing;
   const torso=pose(pivot,turn,.106*moving-.099*hello,.057*weight+.047*sin(2.271*k));
   const body=basis.clone().multiply(torso);
   jacket(body,colors);
   const face=child(body,v(0,1.421,.041),glance,.717*tilt,.053*cos(k*2.969));
   head(face,colors);
   for(let i=-1;i<=1;i++){
     const base=v(.68*i,.219-.107*abs(i),.101);
     const lean=.096*cos(2.731*k+i);
     const stretch=1+.064*sin(k*3.818+i)+.083*hello;
     const m=child(face,base,i*.191,.092+lean,lean-i*.18,v(1,stretch,1));
     antennas(m,colors);
     const gaze=v(.086*glance+.057*sin(1.784*k),.598+.048*hello,.409);
     iris(child(m,gaze,.211*glance,-.107,0,v(.248,.279*(1-.922*blink),.196)));
   }
   for(const j of both){
     const {along,lift,tilt:toe}=footfall(phase,j);
     const hip=v(j*.347,-.067).applyMatrix4(torso);
     const ankle=v(j*.419,.215+.419*moving*lift+.027*moving*abs(toe),along*stepLength*moving);
     const knee=hinge(hip,ankle,v(j*.172,0,1),.886,.864);
     thigh(basis.clone().multiply(strut(hip,knee,axisX)),colors);
     shin(basis.clone().multiply(strut(knee,ankle,axisX)),colors);
     boot(child(basis,ankle,j*.149,toe*.752*moving),colors);
     const wave=j<0?hello:0;
     const wind=.216*sin(k*15.673);
     const roll=j*(.456+wave*.71);
     const pitch=j*.361*swing-.107-.399*wave;
     const arm=child(body,v(j*.542,.726,.084),0,pitch,roll);
     shoulder(arm,colors);
     const wrist=child(arm,v(0,-.601),0,-.241+.292*wave,j*wave*(1.263+wind));
     hand(wrist,colors);
     if(j>0){
       // Find the hand in the body's frame, then cancel the two arm
       // rotations so the handle hangs vertically on the downswing.
       const glove=v(0,-.594).applyMatrix4(pose(v(0,-.601),0,-.241));
       const grip=glove.applyMatrix4(pose(v(j*.542,.726,.084),0,pitch,roll)).applyMatrix4(torso);
       grip.y-=.272;
       bag(child(basis,grip,.111+turn,.147*swing),colors);
     }
   }
 };
}
