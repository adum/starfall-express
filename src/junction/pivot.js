import {T,dir,cross,clamp,sqrt,max} from '../math.js';

// Locate the hinge of two rigid links between moving points. 'out' is
// the direction in which the joint folds, projected onto its swing plane.
export function hinge(a,b,out,upper,lower){
 const length=max(.000001,a.distanceTo(b));
 const f=dir(a,b);
 const k=clamp((length*length+upper*upper-lower*lower)/(2*length*upper),-1,1);
 const bend=out.clone().addScaledVector(f,-out.dot(f)).normalize();
 return a.clone().addScaledVector(f,upper*k).addScaledVector(bend,upper*sqrt(1-k*k));
}

// Place a unit link modelled on +Z, from z=0 to z=1. A shared transverse
// direction keeps the polished side of each link on the outside.
export function strut(a,b,across,width=1){
 const length=b.clone().sub(a);
 const up=cross(length,across).normalize();
 const side=cross(up,length).normalize();
 return new T.Matrix4().makeBasis(side.multiplyScalar(width),up.multiplyScalar(width),length).setPosition(a);
}
