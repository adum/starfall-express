import {v,axisY,PI,sin,cos,clamp,mix,smooth,windowed} from '../../math.js';
import {level} from '../map.js';
import {point,pose} from '../form.js';

const yaw=-1.386;
export const reception=pose(point(-7.717,level,201.811),yaw);
export const postmark=7.342;
export const landing=9.872;

// Coordinates in a little stage across the platform. The letter opens
// on the far side. Three parabolic flights carry its occupant into the
// courier's hands. Leave a short interval for the crouch between jumps.
const hops=[
 [7.468,8.241,postmark,1.549,4.781,.602,.954],
 [8.362,8.917,4.781,.602,3.468,.602,.683],
 [9.104,landing,3.468,.602,1.512,1.616,.831]
];
function approach(t){
 let jump=0;
 const p=v(.15,1.549,postmark);
 for(const [a,b,x,h,y,l,rise] of hops){
   if(t<=a)break;
   const u=clamp((t-a)/(b-a));
   jump=4*u*(1-u);
   p.set(.15*(1-smooth(7.468,8.241,t)),mix(h,l,u)+jump*rise,mix(x,y,u));
 }
 const crouch=windowed(7.131,7.363,7.405,7.529,t)+windowed(8.221,8.296,8.302,8.383,t)
   +windowed(8.896,8.984,9.016,9.129,t);
 p.y-=.117*crouch;
 return {p,crouch,jump};
}

export function embrace(t){
 const spin=smooth(10.14,10.941,t);
 const scoop=windowed(9.293,9.914,10.029,10.661,t);
 const hug=smooth(9.679,10.078,t);
 const turn=1.657*spin;
 const recoil=windowed(9.856,10.083,10.121,10.688,t);
 const height=1.367-.174*scoop-.112*recoil+.034*sin(5.927*t);
 const root=v(-.04*spin,height,.004-.14*recoil);
 const torso=pose(root,turn,.127*scoop-.191*recoil-.075*spin,.079*spin);
 const neck=v(0,1.326,-.073).applyMatrix4(torso);

 const {p,crouch,jump}=approach(t);
 const weight=windowed(9.848,10.181,10.258,10.87,t);
 const pull=smooth(9.849,10.373,t);
 const cuddle=windowed(9.841,10.071,10.123,10.467,t);
 const lift=windowed(10.117,10.621,10.729,11.28,t);
 p.x-=.951*spin+.063*pull;
 p.y+=.328*spin-.176*weight+.061*cuddle+.118*lift+.038*spin*cos(6.931*t);
 p.z-=.13*pull+.31*spin+.326*cuddle;
 const position=p.clone().applyAxisAngle(axisY,turn);
 const look=mix(1.711,PI-.339,smooth(7.031,7.956,t))+.181*jump;
 const direction=turn+mix(look,1.989,pull)-1.798*spin;
 const lean=.14*jump-.234*smooth(9.271,9.884,t)+.137*pull;
 const tilt=.123*cos(t*9.319)+.097*spin;
 const width=.657+.072*crouch-.037*jump;
 const size=v(width,.659-.135*crouch+.067*jump,width);
 const child=pose(position,direction,lean,tilt,size);
 return {t,turn,root,neck,torso,hug,cuddle,scoop,recoil,pull,spin,lift,jump,child,position};
}

// Release one foot at a time for the turn. The second one catches up
// with the first once the full weight of the letter has been taken.
export function sole(t,j){
 const begin=j>0?10.059:10.466;
 const lift=smooth(begin,begin+.398,t);
 const angle=1.657*lift;
 const u=sin(PI*lift);
 const p=v((.469+.133*u)*j,.336*u,-.257*j*(1-lift)-.034*u);
 p.applyAxisAngle(axisY,angle);
 return {p,angle:angle+.187*j,tip:.117*u*cos(PI*lift)};
}
