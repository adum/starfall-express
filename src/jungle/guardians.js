import {v,place,tint,PI} from '../math.js';
import {Shape} from '../shape.js';
import {stone,relief,sand} from './carving.js';

// Kneeling figures clasp the two long stone serpents. Their nearer
// shoulders turn towards the bridge, their faces towards the arrival.
function guardian(fierce){
 const b=new Shape();
 const dark=0x736142,rock=fierce?0x958461:0xb9a379;
 b.block(v(0,-1.663,.2),3.59,3.122,3.36,dark,stone);
 b.block(v(0,-.164,.2),3.868,.42,3.786,rock,stone);
 b.block(v(0,.118,.2),3.446,.29,3.38,sand,stone);
 for(const k of [-1,1]){
   b.orb(v(.786*k,.485,.068),.597,.477,1.388,rock,8,5,stone);
   b.orb(v(.823*k,.713,.867),.55,.558,.698,rock,8,5,stone);
 }
 b.cyl(v(0,1.167),1.092,1.278,rock,10,stone,.736);
 for(const y of [1.62,1.784])b.cyl(v(0,y),.949,.156,dark,10,stone,.946);
 b.orb(v(0,2.297),1.321,.86,.799,rock,10,7,stone);
 b.cyl(v(0,2.969),.611,.827,rock,9,stone,.581);
 b.cyl(v(0,2.89),.839,.218,dark,11,stone,.64);
 for(const k of [-1,1]){
   const shoulder=v(k*1.083,2.481,.029),elbow=v(k*1.417,1.391,.374),wrist=v(k*1.123,1.168,1.219);
   b.orb(shoulder,.47,.502,.526,rock,7,5,stone);
   b.rod(shoulder,elbow,.458,rock,7,stone,.336);
   b.orb(elbow,.371,.369,.378,rock,7,4,stone);
   b.rod(elbow,wrist,.366,rock,7,stone,.263);
   b.rod(place(wrist,0,0,-.254),wrist,.404,dark,8,stone);
   for(let i=0;i<4;i++){
     const x=k*(.895+.156*i);
     b.rod(v(x,.871,1.127),v(x,.966,1.672),.103,rock,6,relief);
     b.rod(v(x,.951,1.664),v(x,1.357,1.72),.104,rock,6,relief,.081);
   }
 }
 b.orb(v(0,3.789,.016),.967,1.03,.841,rock,12,9,relief);
 b.orb(v(0,3.311,.396),.683,.509,.526,rock,10,6,relief);
 for(const k of [-1,1]){
   b.orb(v(k*.91,3.624),.209,.468,.196,sand,7,5,relief);
   b.orb(v(k*.938,3.167),.198,.278,.202,dark,7,4,relief);
   b.orb(v(k*.386,3.871,.781),.258,.124,.082,dark,8,4,relief);
   b.rod(v(k*.119,fierce?3.917:4.039,.872),v(k*.73,4.079,.637),.105,rock,8,relief,.092);
   b.rod(v(0,3.263,.921),v(k*.396,fierce?3.176:3.374,.861),.061,dark,7,relief,.039);
   if(fierce)b.rod(v(k*.384,3.249,.889),v(k*.389,3.531,.958),.092,0xd4b782,6,relief,.016);
 }
 b.rod(v(0,3.999,.802),v(0,3.572,1.027),.119,rock,7,relief,.184);
 // A smooth round headdress on one side and a fluted peak on the other.
 for(let i=0;i<(fierce?4:3);i++){
   const radius=1.132-.221*i;
   b.cyl(v(0,4.413+.269*i),radius,.278,tint(sand,i%2?.796:1.042),10,stone,radius-.116);
 }
 if(fierce)b.cyl(v(0,5.948),.489,1.218,rock,8,stone,.026);
 else b.orb(v(0,5.071),.513,.518,.516,rock,9,6,stone);
 return b;
}
export function sentry(land,at,yaw,k){
 const key=k===1?'watcher':'sentinel';
 const model=land.model(key,()=>guardian(k===1));
 model.userData.ranges={eye:[0,157],mirror:[0,78],shadow:[0,54],bake:[0,0]};
 land.props.put(model,at(1.263*k,0,0),1,yaw-(PI*.5-.233)*k);
}
