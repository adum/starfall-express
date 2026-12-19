import {v,axisX,cos,sin} from '../../math.js';
import {both,pose} from '../form.js';
import {walk,footfall} from '../step.js';
import {strut} from '../pivot.js';
import {tailor,child} from '../tailor.js';
import {bubble,tank,suit,needle,sleeve,thigh,flipper} from './diving.js';
import {school} from './pilots.js';

export function pools(station,count){
 const {outfit,detail,glass}=tailor(station,count);
 const torso=outfit(suit()),gauge=detail(needle());
 const helmet=outfit(tank()),lens=glass(bubble());
 const swimmers=school(station,count);
 const arm=outfit(sleeve(),2),leg=outfit(thigh(),2),boot=outfit(flipper(),2);
 return ({basis,distance,speed,time:k,glance,tilt,hello,colors})=>{
   const stride=1.89;
   const {phase,swing,weight,up,moving}=walk(distance,stride,speed);
   const pivot=v(.112*weight,1.334+.116*up+.027*sin(3.946*k));
   const gait=pose(pivot,.084*swing,.033*moving,.098*weight+.021*sin(4.97*k));
   const body=basis.clone().multiply(gait);
   torso(body,colors);
   gauge(child(body,v(0,.038,.918),0,0,.719*sin(k*3.179)-.967*hello));
   const head=child(body,v(0,1.482),glance*.672,tilt*.486,.078*cos(3.119*k));
   helmet(head,colors);lens(head);
   swimmers(head,k,glance,tilt,hello,colors);
   for(const j of both){
     const raise=j<0?hello:0;
     const roll=j*(.317+raise*(1.642+.33*cos(12.463*k)));
     arm(child(body,v(j*.764,.214),.057*j,.429*j*swing-.271,roll),colors);
     const {along,lift,tilt:toe}=footfall(phase,j);
     const hip=v(j*.436,-.219).applyMatrix4(gait);
     const sole=v(j*.471,.002+.274*moving*lift,stride*along*moving);
     const knee=v(0,.331).add(sole);
     leg(basis.clone().multiply(strut(hip,knee,axisX)),colors);
     boot(child(basis,sole,.15*j,.489*toe*moving),colors);
   }
 };
}
