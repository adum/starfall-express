import {v,axisY,place,turn,sin,cos,TAU,PI,max,rng,blend} from './math.js';
import {Shape} from './shape.js';

const navy=0x102953,sea=0x0c6888,sky=0x5bf6e9;
const gold=0xffae34,honey=0xffdb7e,lime=0xfff1b7,ivory=0xffdfac,opal=0xd7feff;
const colors=[[0x036a8c,0x3bfdd3],[0x542e95,0xc699ff],[0xad286a,0xff847e]];
const heights=[8.36,10.27,6.45];

const point=(a,r,h)=>v(r*sin(a),h,r*cos(a));

// Each spire is built from two occupied tiers, an open lantern gallery
// and a ribbed cupola. The whole assembly can share a single instance.
function crown(b,base,type,distant){
 const [enamel,tip]=colors[type];
 const ribs=10,steps=distant?30:50,levels=distant?8:16,height=heights[type];
 // Round onion domes, spiralled shells and scalloped bell roofs.
 const surface=(a,t)=>{
   const flare=type===0?4.63*(1-t)**1.23+2.21*sin(PI*t)**1.84:
     type===1?4.82*(1-t)**1.16+.57*sin(PI*t*3)*(1-t):5.41*(1-t)**2.31+.77*sin(PI*t);
   const fold=cos(a*ribs);
   const rim=type===2?.78*(1-t)**3*fold:0;
   return point(a+(type===1?1.44*t:0),flare*(.974-.084*fold),base+height*t+rim);
 };
 let last;
 for(let j=0;j<=levels;j++){
   const t=j/levels,q=[];
   for(let i=0;i<steps;i++){
     const a=TAU*i/steps,p=surface(a,t),s=.5-.5*cos(ribs*a);
     const c=blend(enamel,tip,.62*t+.236*s);
     const n=surface(a+.02,t*.997).sub(surface(a-.02,t*.997))
       .cross(surface(a,Math.min(t+.011,1)).sub(surface(a,max(t-.011,0)))).normalize();
     q.push(b.vert(p,n,c,.54));
   }
   if(last)for(let i=0;i<steps;i++){
     const k=(i+1)%steps;
     b.idx.push(last[i],last[k],q[k],last[i],q[k],q[i]);
   }
   last=q;
 }
 for(let i=0;i<ribs;i++){
   const a=TAU*i/ribs;
   let p=surface(a,0);
   for(let j=1;j<=levels;j++){
     const q=surface(a,j/levels);
     b.rod(p,q,.118,gold,distant?3:5,.63,.122,true,false);
     p=q;
   }
   const jewel=surface(a,0);
   if(type===2){
     const crest=point(a,5.38,base+3.64+(i%2));
     b.rod(jewel,crest,.42,gold,8,.62,.08);
     b.orb(crest,.32,.44,.32,tip,8,5,-.83);
   }
   if(!distant)b.orb(jewel,.25,.62,.25,honey,6,4,-.74);
 }
 const bands=[[0,5.08,.32,gold],[.34,4.74,.23,enamel],[height-.94,.72,.34,gold],[height-.55,.59,.14,lime]];
 for(const [z,r,h,col] of bands)b.cyl(v(0,base+z),r,h,col,20,col===lime?-.82:.54);
 b.orb(v(0,base+height+.43),.847,1.13,.847,opal,12,8,-.71);
 b.cyl(v(0,base+height+2.4),.283,2.49,gold,9,.48,.012);
}

function tower(type,distant){
 const b=new Shape(),[enamel,tip]=colors[type];
 // Widely flared feet, alternating ledges and gold bands.
 b.rod(v(0,-14),v(0,1),7.31,navy,20,.31,5.98);
 for(const [base,r,h,c,r2] of [
   [0,7.16,2.1,sea,6.24],[2.1,6.22,1.14,ivory,5.39],[3.14,5.96,.42,gold],
   [3.56,4.95,8.61,enamel,4.79],[11.68,5.18,.61,ivory,5.94],[12.29,6.31,.32,gold],
   [12.61,6.21,.87,sea,5.72],[13.48,5.91,.27,tip],[13.75,4.37,8.53,navy,3.84],
   [21.52,4.87,.84,honey,5.44],[22.36,5.51,.57,sea],[22.93,5.68,.46,gold],
   [23.39,4.89,.29,opal],[23.68,2.59,4.8,enamel,2.1],[28.08,4.28,.67,ivory,4.91]
 ])b.cyl(v(0,base+h*.5),r,h,c,20,c===tip||c===opal?-.78:.36,r2);
 for(const [floor,radius,width,h] of [[3.66,5.22,1.06,6.62],[13.91,4.57,.927,6.32]]){
   for(let i=0;i<10;i++){
     const a=TAU*i/10;
     const pt=(x,y,z=0)=>turn(v(x,floor+y,radius+z),a);
     const c=i%3===2?0x49f7ff:0xffb942;
     const contour=(s,d)=>[pt(-width*s,.6,d),pt(width*s,.6,d),pt(width*s,h-1.46,d),
       pt(width*.78*s,h-.52,d),pt(0,h+.47*s,d),pt(-width*.78*s,h-.52,d),pt(-width*s,h-1.46,d)];
     if(!distant)b.cap(contour(1.14,.01),gold,.57);
     b.cap(contour(.93,.07),navy,.17);
     const pane=contour(.74,.101);
     b.quad(pane[0],pane[1],pane[2],pane[6],i%3===2?0x3266d9:0xfa5918,-.82,null,c);
     b.cap(pane.slice(2),blend(c,opal,.41),-.91);
     b.bar(pt(0,.6,.131),pt(0,h+.26,.131),.106,.109,sea,.56);
     const column=point(a+PI/10,radius+.093,floor);
     b.rod(column,place(column,0,h+1.41,0),.42,ivory,distant?4:8,.214,.297);
     if(!distant){
       for(const y of [1.71,h-1.46])b.bar(pt(-width*.79,y,.13),pt(width*.79,y,.13),.122,.1,sea);
       b.orb(pt(0,h-1.46,.18),.277,.51,.11,tip,7,4,-.71);
       b.cyl(place(column,0,.46,0),.494,.46,gold,8,.53);
       b.cyl(place(column,0,h+.87,0),.328,.61,honey,8,.41,.651);
     }
     if(floor>10){
       const p=point(a,3.89,23.67);
       b.rod(p,place(p,0,4.81,0),.311,ivory,distant?4:8,.38,.212);
       b.orb(point(a+.31,2.74,25.99),.56,2.03,.56,tip,distant?4:7,4,-.88);
     }
   }
 }
 crown(b,28.71,type,distant);
 return b;
}

// Arches use a path in the horizontal plane so the stonework can span
// between any two of the towers, including a bend over the railway.
function bridge(b,A,B,foot,rise,span,lights){
 const a=v(A[0],foot,A[1]),c=v(B[0],foot,B[1]);
 const across=c.clone().sub(a).normalize(),side=v(-across.z,0,across.x);
 const length=a.distanceTo(c),n=Math.max(1,Math.round(length/span));
 const w=length/(2*n),high=foot+rise+1.35;
 const point=(x,y,d=0)=>a.clone().addScaledVector(across,x).addScaledVector(axisY,y-foot).addScaledVector(side,d);
 for(let j=0;j<n;j++){
   const x=j*w*2;
   if(j){
     const p=point(x,foot);
     b.rod(point(x,-18),p,2.21,sea,10,.3,1.47);
     b.cyl(p,1.88,1.41,ivory,10,.22,2.46);
     b.cyl(place(p,0,-.91,0),1.77,.41,gold,10,.48);
     b.bar(point(x,foot),point(x,high),3.36,2.56,ivory,.24,across);
   }
   let last;
   for(let i=0;i<=20;i++){
     const t=PI*i/20;
     const offset=x+w-cos(t)*(w-1.27),y=foot+rise*sin(t);
     const row=[point(offset,y,-1.68),point(offset,y,1.68),point(offset,high,1.68),point(offset,high,-1.68)];
     if(last){
       b.band(last,row,i%2?ivory:0xe8b47c,.28,false);
       b.quad(last[3],row[3],row[0],last[0],i%2?ivory:0xe8b47c,.28);
       for(let k=0;k<=1;k++)b.rod(last[k],row[k],.18,sky,6,-.71,.18,true,false);
     }
     last=row;
   }
 }
 // A double festoon of pearls on the wide central span. Each pendant
 // is mounted above the clearance of the train and chase camera.
 if(n===1&&length>38){
   for(let i=0;i<=48;i++){
     const t=i/48,x=5+t*(length-10),drop=2.28*sin(PI*4*t)**2;
     const p=point(x,high-.46-drop,1.84);
     b.orb(p,.163,.191,.163,i%3?honey:opal,7,4,-.82);
     if(i%12===6){
       const q=place(p,0,-1.05,0);
       b.cyl(p,.094,1.51,gold,6,.54);
       b.orb(q,.48,.81,.48,0xffad44,10,6,-.93);
       b.hoop(q,side,.92,.079,gold,16,5,.56);
       lights.push({p:q,c:0xff9c32,size:6.1});
     }
   }
 }
 for(let k of [-1,1]){
   b.bar(point(0,high,1.67*k),point(length,high,1.67*k),.52,.76,sea,.33);
   b.bar(point(0,high+.46,1.67*k),point(length,high+.46,1.67*k),.58,.23,gold,.53);
   b.bar(point(0,high+1.74,1.67*k),point(length,high+1.74,1.67*k),.26,.21,gold,.53);
   for(let i=0;i<=n*11;i++){
     const x=i*length/(n*11),p=point(x,high+1.04,1.67*k);
     b.cyl(p,.126,1.42,ivory,6,.25);
     if(i%3===0)b.orb(place(p,0,.79,0),.248,.342,.248,honey,7,4,-.83);
   }
 }
}

export function* city(land,g,lights){
 // Leave a wide bay in the middle for the pearl curtain and the den.
 // Each site fixes a point on the seabed, width, height and roof glaze.
 const seats=[
   [-15,-177,.74,.86,2],[-37,-207,.96,1.34,0],[-56,-218,.77,1.09,1],
   [36,-194,.83,.9,1],[38,-230,1.04,1.3,0],[57,-248,.91,1.08,2],
   [-48,-264,.98,1.49,1],[-25,-276,.82,.99,0],[1,-272,.95,1.07,2],
   [44,-266,.66,.74,2],[65,-289,.94,1.19,0],
   [-24,-160,.58,.57,0],[-22,-189,.57,.62,1],[-48,-192,.49,.68,2],
   [-63,-250,.83,.77,0],[57,-183,.6,1.22,0],[46,-203,.57,1.19,2],
   [24,-211,.64,.68,2],[30,-240,.7,.73,1],[-65,-302,1.04,1.54,2],
   [-15,-301,.65,1.25,0],[-42,-316,1.14,1.15,0],[85,-271,.85,1.45,1],
   [-29,-343,.65,.81,1],[69,-337,1.25,1.44,2]
 ];
 const rand=rng(1963);
 for(let i=0;i<seats.length;i++){
   const [x,z,w,h,c]=seats[i],p=v(x,-6,z);
   const geo=land.model('coronet'+c,()=>tower(c,false));
   const far=land.model('spire'+c,()=>tower(c,true));
   // Both representations have the same limit and centre. Keep the
   // window tracery only where a passing camera can resolve it.
   far.boundingSphere.copy(geo.boundingSphere);
   geo.userData.ranges={eye:[0,88],shadow:[0,69],bake:[1,88]};
   far.userData.ranges={eye:[88,196],shadow:[0,0],bake:[0,196]};
   const size=v(w,h,w),yaw=rand(-.27,.27);
   land.props.put(geo,p,size,yaw);
   land.props.put(far,p,size,yaw);
   const lamp=place(p,0,(29.14+heights[c])*h,0);
   lights.push({p:lamp,size:12.3*h,c:c===1?0xf2b2ff:0xffbd4e});
   for(let j=0;j<9;j++){
     const q=point(j*2.4,w*5.94,2.12*h).add(p);
     g.coral(q,rand(1.3,3.81));
   }
   for(let j=0;j<7;j++){
     const upper=j>3;
     const q=point(i*3.6+j*.38,w*(upper?5.01:5.43),(upper?23.55:13.52)*h).add(p);
     g.coral(q,w*rand(.79,2.71));
   }
   if(i<3||i%5===4)yield;
 }
 for(const [i,j,h,l,n] of [[0,1,5,9,16],[1,2,13,7,21],[3,4,4,7,19],[4,5,13,10,28],
   [6,7,4,8,16],[7,8,1,8,14],[8,9,10,9,44],[9,10,2,8,17],[6,19,10,10,21],[19,21,9,7,16]]){
   const b=new Shape();
   bridge(b,seats[i],seats[j],h,l,n,lights);
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}
