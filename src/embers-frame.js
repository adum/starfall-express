import {T,v} from './math.js';
import {Shape} from './shape.js';
import {soot} from './embers-light.js';

export const rust=0x553839,iron=0x262430,concrete=0x555365,coal=0x1d1a23;
export function landmark(land,s,x,yaw=0,roll=0,elevation=-1.32){
 const frame=land.route.frame(s);
 const parent=new T.Group();
 parent.position.copy(frame.xyz(x));parent.position.y=elevation;
 parent.rotation.set(0,Math.atan2(-frame.r.z,frame.r.x)+yaw,roll,'YXZ');
 land.ground.add(parent);
 const mount=(b,p=v(),root=parent)=>{
   const mesh=b.mesh(land.view.surface,root);
   mesh.position.copy(p);
   return mesh;
 };
 return {parent,mount,b:new Shape()};
}

export function cable(b,p,q,dip,width=.061){
 let last=p;
 for(let i=1;i<=15;i++){
   const t=i/15,at=p.clone().lerp(q,t);at.y-=4*dip*t*(1-t);
   b.rod(last,at,width,coal,4,soot,width,false,false);
   last=at;
 }
}
