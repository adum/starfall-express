import {v,place,PI,sin} from '../math.js';
import {Shape} from '../shape.js';
import {steps,tube,join,pose} from './form.js';
import {ink,pearl,ice} from './kit.js';

// Draw the catchlight in the animal's frame. It stays in the iris when
// the head tilts and the whole assembly can close in one squash.
export function jewel(c,detail=11){
 const b=new Shape(),m=Math.ceil(detail*.58);
 b.orb(v(),1,1,.644,c,detail,m,.542);
 b.orb(v(0,.039,.274),.836,.865,.596,ink,detail,m,.196);
 b.orb(v(-.255,.319,.813),.288,.263,.149,pearl,8,5,-.966);
 b.orb(v(.282,-.317,.824),.129,.117,.078,ice,6,4,-.782);
 return b;
}
export function eye(b,p,w,h,r,tint,yaw=0,roll=0,detail){
 join(b,jewel(tint,detail),pose(p,yaw,0,roll,v(w,h,r)));
}
export function smile(b,p,w,h,curve,r,c=ink){
 tube(b,steps(11,t=>place(p,(t-.5)*w,h*(t*2-1)**2,-curve*(t*2-1)**2)),
   t=>r*(.727+.273*sin(PI*t)),c,.24,6,true);
}
