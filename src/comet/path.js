import {T,v,smooth,min,windowed} from '../math.js';
import {beat} from '../resonance.js';

// Passage coordinates are in metres from the summit of the rail. On a
// narrow screen the close pass is higher, clearing the roof on the left.
export function nucleus(t,aspect,out=v()){
 const lift=smooth(1.58,.42,aspect);
 // Squarer windows have little spare sky above the chimney during
 // the approach. Bring the second vent inside the upper edge.
 const arc=lift*(4.54-4*lift)*windowed(-1.81,-.68,-.25,.85,t);
 return out.set(-59-7*t-9*t*t-12*min(0,t+1)**2+46*lift,
   12-8*t+11*min(0,t)**2+8*min(0,t+1)**2+21*lift-9.24*arc,
   -66-40*t+2.6*t*t-12*lift-11.4*arc);
}
export function tumble(t,out=new T.Quaternion()){
 return out.setFromEuler(new T.Euler(.144-.153*t,.524+.224*t,.258+.158*t,'YXZ'));
}

// Longitude faces the approaching train at zero. Each fissure has a
// location on the spinning body and an opening cue on the score.
export const fissures=[
 {x:-.63,angle:-.53,tick:95,pan:-.53,jet:[-34,-18,32]},
 {x:.54,angle:.21,tick:98,pan:.23,jet:[36,19,19]},
 {x:-.14,angle:-.29,tick:101,pan:-.61,jet:[-13,-17,35]}
];
export const release=vent=>(vent.tick-100)*beat;
