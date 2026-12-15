import {clamp,min} from './math.js';

// A single camshaft runs in both directions. Each point on this time scale
// corresponds to a real joint position, including when the page is resumed.
export const firstMove=17.4,stroke=5.7,unbolt=.12,returnRate=1.175;
export function camPhase(sec,trip){
 if(sec>=firstMove)return min(stroke,sec-firstMove);
 return trip>0?clamp(stroke-(sec-unbolt)*returnRate,0,stroke):0;
}
// Distance during a stroke with short acceleration and braking zones.
export function drive(a,b,t,r=.235){
 const u=clamp((t-a)/(b-a));
 const d=min(u,1-u);
 const p=(d<r?.5*d*d/r:d-r*.5)/(1-r);
 return u>.5?1-p:p;
}
// Each position is relative to its own car. The engine canopy travels toward
// the nose, so its whole mechanism sits on a half-turned mounting plate.
export const bays=[
 {car:0,head:-4.633,end:4.856,n:5,bottom:1.377,crown:4.748,shoulder:4.016,w:1.789,start:1.32,stop:3.32,hatch:true},
 {car:1,head:-4.646,end:4.659,n:5,bottom:1.377,crown:4.748,shoulder:4.016,w:1.789,start:1.037,stop:3.043},
 {car:2,head:-2.343,end:2.407,n:3,bottom:1.377,crown:3.939,shoulder:3.093,w:1.795,start:.825,stop:2.411},
 {car:3,head:-5.786,end:5.674,n:6,bottom:1.53,crown:5.342,shoulder:4.705,w:1.886,start:.612,stop:2.907,hatch:true,reverse:true}
];
export function mechanism(cam,bay){
 const nose=bay.reverse;
 const reach=drive(bay.start,bay.stop,cam,.205);
 const roll=drive(nose?2.972:3.354,nose?3.793:4.038,cam,.295);
 const drop=drive(nose?3.821:4.065,nose?4.883:5.091,cam,.302);
 const clampDown=drive(nose?4.905:5.113,nose?5.404:5.651,cam,.273);
 const pod=drive(.064,1.028,cam,.28);
 const burner=drive(4.723,5.488,cam);
 return {reach,roll,drop,clampDown,pod,burner};
}

