import {v,place,axisY,turn,TAU,lerp,dir} from './math.js';
import {Shape} from './shape.js';
import {sides,radial,belt,white,chalk,frost,slate,steel,graphite,glass,teal,orange,ice,casing,
 stencil} from './moon-kit.js';
import {site,beacon} from './moon-hab.js';
import {pads} from './moon-plan.js';

function dewar(){
 const b=new Shape();
 b.cyl(v(0,.377),4.541,1.576,graphite,14,.41,4.229,false);
 b.cyl(v(0,6.847),3.713,10.999,chalk,20,.538);
 b.orb(v(0,12.27),3.706,2.646,3.706,frost,20,8,.761);
 b.cyl(v(0,14.969),1.443,.686,slate,14,.491);
 b.cyl(v(0,15.49),1.19,.356,ice,14,-.437);
 for(const y of [1.926,10.649]){
   belt(b,3.756,y,1.133,teal,.521,3.756,20);
   belt(b,3.795,y+1.272,.196,steel,.564,3.795,20);
 }
 for(const s of sides){
   const x=2.692*s;
   b.cyl(v(x,6.48,2.986),.187,10.981,steel,7,.515);
   for(let j=0;j<3;j++)b.cyl(v(x,1.516+j*4.232,2.99),.264,.534,orange,7,.546);
 }
 b.block(v(0,6.682,3.546),4.37,3.562,.582,glass,.418);
 stencil(b,'02',(x,y)=>v(x,6.676+y,3.921),1.932,white);
 return b;
}
function globe(){
 const b=new Shape();
 for(let j=0;j<6;j++){
   const a=TAU*j/6;
   b.rod(radial(4.68,-.43,a),radial(4.68,7.79,a),.367,steel,7,.537);
   b.bar(radial(4.68,.682,a),radial(4.68,5.321,a+TAU/6),.281,.38,frost,.49);
 }
 b.cyl(v(0,6.37),5.219,.526,graphite,20,.624);
 b.orb(v(0,9.426),5.639,5.639,5.639,white,24,13,.62);
 belt(b,5.676,8.871,1.121,orange,.526,5.676,24);
 belt(b,5.613,10.156,.253,steel,.583,5.589,24);
 b.cyl(v(0,15.048),1.372,.591,steel,14,.51);
 beacon(b,v(0,15.171),2.71);
 return b;
}

// Parallel supply lines terminate in the buried trench under each pad.
function pipes(path){
 const b=new Shape();
 for(let i=1;i<path.length;i++){
   const a=path[i-1],d=path[i];
   const offset=dir(a,d).cross(axisY);
   for(const s of sides){
     const p=a.clone().addScaledVector(offset,s*.592),q=d.clone().addScaledVector(offset,s*.592);
     b.rod(p,q,.441,s>0?frost:orange,8,.573);
     for(let j=1;j<=3;j++)b.rod(lerp(p,q,j*.247),lerp(p,q,j*.247+.031),.524,steel,8,.599);
   }
   for(let t=0;t<1;t+=.207){
     const p=lerp(a,d,t);
     b.bar(place(p,-offset.x*1.266,-.637,-offset.z*1.266),place(p,offset.x*1.266,-.637,offset.z*1.266),
       .668,.466,steel,.53);
     b.cyl(place(p,0,-1.43,0),.543,1.703,graphite,6,.54);
   }
 }
 for(let j=1;j<path.length-1;j++)casing(b,path[j],2.43,1.85,2.43,.319,steel);
 return b;
}
export function* tankFarm(land){
 const stores=[
   [-92,121,.806,.461], [95,183,.876,-.383], [-101,462,1.073,.77]
 ];
 for(let i=0;i<stores.length;i++){
   const [x,d,size,yaw]=stores[i],p=site(x,d);
   for(const j of sides){
     const q=turn(v(j*5.162*size,0,0),yaw).add(p);
     land.put('dewar',dewar,q,size*(j>0?.814:1),yaw);
   }
   land.put('spherical tank',globe,turn(v(-2.31*size,0,-11.149*size),yaw).add(p),size,yaw);
   const zone=pads[i],target=site(zone.x,zone.d,1.081),a=site(x,d,1.408);
   const b=target.clone().addScaledVector(dir(target,a),zone.r-.711);
   const bend=lerp(a,b,.52);
   bend.x+=i===1?6.241:0;bend.z+=i===1?0:4.317;
   pipes([a,bend,b]).mesh(land.view.surface,land.ground);
   yield;
 }
}
