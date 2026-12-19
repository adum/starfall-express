import {v} from '../../math.js';
import {point} from '../form.js';

// Each shot has two marks in the subject's coordinates. The first
// three numbers position the eye. The next three are its target,
// followed by vertical field of view in degrees and roll in radians.
// A bend adds an offset at mid-shot, falling to zero at both ends.
export function shot(at,voice,subject,from,to,{bend,ease=.294,width=1,track=false}={}){
 return {at,voice,subject,from,to,bend,ease,width,track};
}

// A moving frame can be a coach's xyz() or a model's transform matrix.
// Shots on the platform use positive track distances like the rail map.
export const platform=()=>point;
export const local=m=>(x,y,z)=>v(x,y,z).applyMatrix4(m);
export const level=p=>(x,y,d)=>point(x,y,d).add(p);
