import {v,axisY,dir,cross,place,lerp,turn,cos,sin,PI,atan2,mix,min,max,clamp,smooth} from './math.js';
import {Shape} from './shape.js';
import {gate} from './moon-station.js';
import {regolith} from './moon-ground.js';
import {sides,white,frost,slate,steel,graphite,glass,teal,yellow,amber,cyan,ice,casing} from './moon-kit.js';
import {beacon} from './moon-hab.js';

// The mine line threads the gap between the piers at s=372 and s=384.
// Its abscissa is convenient for the buildings, arc length for the wagons.
export function freightLine(x){
 const d=370.71+.29*(x-2.095)+16*smooth(8,82,x)-8*smooth(90,161,x);
 const y=-6.153+8.203*smooth(4,102,x)+8.423*smooth(-5,-52,x);
 return v(x,y,-d);
}
// After the station the shuttle turns north through the service gap
// between the cargo pad and glasshouse, then east towards its depot.
export function localLine(u){
 const a=42.513,r=18.586,b=a+PI*r/2,c=b+32.559,q=28.632;
 const top=gate.top;
 if(u<a)return v(u,top,-gate.d);
 if(u<b){
   const turn=(u-a)/r;
   return v(a+r*sin(turn),top,-gate.d-r*(1-cos(turn)));
 }
 const z=-gate.d-r-c+b;
 if(u<c)return v(a+r,top,z+c-u);
 const angle=min(PI/2,(u-c)/q);
 return v(a+r+q*(1-cos(angle))+max(0,u-c-PI*q/2),top,z-q*sin(angle));
}

export function alignment(line){
 const lo=-145,hi=line===localLine?181:156,points=[],dist=[0];
 for(let x=lo;x<=hi;x++){
   const p=line(x),k=x-lo;
   if(k)dist[k]=dist[k-1]+p.distanceTo(points[k-1]);
   points.push(p);
 }
 const distance=x=>{
   const i=clamp(Math.floor(x),lo,hi-1);
   return mix(dist[i-lo],dist[i-lo+1],x-i);
 };
 const at=s=>{
   let i=0,j=points.length-1;
   while(i+1<j){
     const mid=(i+j)>>1;
     if(dist[mid]<s)i=mid;else j=mid;
   }
   return lerp(points[i],points[j],(s-dist[i])/(dist[j]-dist[i]));
 };
 return {line,at,distance,lo,hi};
}

function pier(b,p,ore){
 const h=regolith(p.x,-p.z).y-.736;
 const base=v(p.x,h,p.z),top=place(p,0,-1.337,0);
 if(top.y<h+.851)return;
 b.cyl(base,2.336,2.726,graphite,10,.567,1.736);
 b.rod(base,top,1.329,white,10,.497,.955);
 for(let y=h+1.48;y<top.y-2.11;y+=8.07){
   b.cyl(v(p.x,y,p.z),1.494,.877,ore?yellow:teal,10,.557);
   b.cyl(v(p.x,y+.611,p.z),1.479,.323,steel,10,.57);
 }
 b.cyl(place(top,0,-.884,0),1.36,1.959,slate,10,.514,2.864);
 for(const i of sides)b.bar(place(top,0,-4.012,0),place(top,i*4.311,-.14,0),.776,.976,steel,.521);
}

function depot(ore){
 const b=new Shape(),c=ore?yellow:teal;
 casing(b,v(0,-.943),21.422,1.731,12.31,1.035,steel);
 for(const j of sides){
   casing(b,v(0,3.594,j*4.061),20.236,8.512,2.148,.52,white);
   b.block(v(0,3.917,j*5.137),19.868,3.086,.23,glass,.835);
   for(let k=-3;k<=3;k++){
     b.block(v(k*2.682,4.407,j*5.271),2.094,.915,.128,k%2?ice:amber,-.753);
     b.block(v(k*2.68,1.473,j*5.176),1.933,.337,.231,c,.592);
   }
 }
 casing(b,v(0,7.792),21.617,1.968,11.684,.987,c,.497);
 casing(b,v(0,8.982),18.347,.643,9.911,1.549,white);
 for(const s of sides){
   b.block(v(10.319*s,7.219),.753,.487,7.565,cyan,-.732);
   b.block(v(9.892*s,3.328,3.254),.831,6.594,.56,graphite,.693);
   b.block(v(9.892*s,3.328,-3.254),.831,6.594,.56,graphite,.693);
 }
 beacon(b,v(6,9.052,-3.321),2.651);
 return b;
}

export function* rightOfWay(land,line){
 const {lo,hi,at,distance}=line,ore=line.line===freightLine;
 const rail=(p,q,y)=>place(p,0,y,0).addScaledVector(q,1.397);
 // Between the terminals the guide beams follow the exact same path
 // used for the two bogies of each carriage.
 let i=0;
 for(let start=lo;start<hi;start+=75){
   const b=new Shape(),length=distance(min(hi,start+75))-distance(start);
   const n=Math.ceil(length/2.371);
   const point=j=>at(distance(start)+j*length/n);
   for(let k=0;k<n;k++,i++){
     const p=point(k),q=point(k+1),a=dir(p,q);
     const right=cross(a,axisY).normalize();
     const y0=p.clone().addScaledVector(a,-.055),y1=q.clone().addScaledVector(a,.055);
     b.bar(place(y0,0,-1.156,0),place(y1,0,-1.156,0),4.739,1.121,steel,.62);
     b.bar(rail(p,right.clone().negate(),-.448),rail(p,right,-.448),.494,.388,frost,.536);
     for(const s of sides){
       const n=right.clone().multiplyScalar(s);
       b.bar(rail(y0,n,-.169),rail(y1,n,-.169),.37,.357,white,.692);
       const u=n.clone().multiplyScalar(2.271);
       const c=i%7===0?amber:ore?yellow:cyan;
       b.bar(place(p,0,-1.076,0).add(u),place(q,0,-1.076,0).add(u),.359,.472,c,-.662);
     }
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
 const b=new Shape();
 const posts=ore?[-136,-116,-94,-73,-54,-34,-18,-6,13,28,42,56,69,85,103,119,131,149]:
  [-136,-121,-101,-80,-57,-36,53,77,96,120,141,162];
 for(const x of posts)pier(b,line.line(x),ore);
 for(const x of [lo+10.6,hi-10.6]){
   const p=line.line(x),d=dir(line.line(x-1),line.line(x+1));
   land.put('depot'+ore,()=>depot(ore),p,1,atan2(-d.z,d.x));
   const foot=regolith(p.x,-p.z).y;
   b.block(v(p.x,(p.y+foot)*.5-1,p.z),14.687,p.y-foot+.042,9.29,slate,.503,atan2(-d.z,d.x));
   for(let j=foot+.47;j<p.y-1.172;j+=4.3)b.block(v(p.x,j,p.z),15.117,.522,9.618,ore?yellow:teal,.506,atan2(-d.z,d.x));
 }
 b.mesh(land.view.surface,land.ground);
 yield;
}
