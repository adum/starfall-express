import {v} from '../math.js';
import {Shape} from '../shape.js';
import {pose} from './form.js';
import {ink,pearl,ice} from './kit.js';

// A rig shares a batch for each moving part across the entire platform.
// Only the main shapes need a copy for the shadow map and floor.
export function tailor(station,count){
 const {batch}=station;
 const outfit=(b,n=1)=>batch(b,n*count,{colors:true,far:96,shadow:46,mirror:41});
 const embroidery=(b,n=1)=>batch(b,n*count,{colors:true,far:74,shadow:0,mirror:0});
 const detail=(b,n=1)=>batch(b,n*count,{far:76,shadow:0,mirror:0});
 const glass=(b,n=1)=>batch(b,n*count,{material:station.view.junctionFX.pane,far:83,shadow:0,mirror:0,order:2});
 return {outfit,embroidery,detail,glass};
}

export function button(c=ink){
 const b=new Shape();
 b.orb(v(),1,1,.651,c,12,7,.369);
 b.orb(v(-.27,.291,.594),.278,.27,.159,pearl,7,4,-.919);
 b.orb(v(.262,-.286,.597),.092,.091,.081,ice,5,3,-.796);
 return b;
}

export function child(root,p,yaw=0,pitch=0,roll=0,scale=1){
 return root.clone().multiply(pose(p,yaw,pitch,roll,scale));
}
