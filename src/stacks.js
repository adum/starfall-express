import {v,axisY,lerp,sin,cos,PI,TAU,sqrt,abs,clamp,max,min,rng,smooth,mix,tint,blend,turn,place} from './math.js';
import {tide} from './headlands.js';
import {column,reserve,basalt,coal,slate,grey,turf,peat,fern,moss} from './basalt.js';
import {Shape} from './shape.js';

// A broken offshore ridge. The open span is made of the same tilted beds as
// its feet, with a sloping roof of turf and a dark water-cut underside.
function causeway(land,r){
 const root=land.route.at(159);root.x-=96.34;root.y=tide;
 const b=new Shape();
 const rot=1.118;
 const p=(x,y,z=0)=>turn(v(x,y,z),rot).add(root);
 const rock=(x,z,w,h,tilt,lawn,d=1.24)=>{
   column(b,p(x,-6,z),w,w*d,h+6,r,{lean:tilt,aft:-tilt*1.38,lawn,tilt:.072,rough:.787});
 };
 for(let [x,z,w,h,l] of [[-24,0,11,25,-1.2],[-30,4,7,19,-2.4],[-20,-4,7,23,1.2],[-16,2,4,19,1.7],
   [24,2,10,33,-2.4],[21,-6,9,27,-1.9],[17,3,4.5,18,1.73],[30,-3.5,8,25,-2.3],[38,2,6,17,-1.3]]){
   rock(x,z,w,h,l,h>18);
 }
 for(let j=0;j<29;j++){
   let x=r(18,45)*r.sign(),z=r(2,11),w=r(1.331,4.176);
   rock(x,z,w,r(2.428,18.74)*smooth(58,19,abs(x)),r(-2,.58),r()>.56);
 }
 const section=[
    [-28,11,21],[-20,10,24.66],[-16.5,9.34,27.84],[-13.1,13,27.41],
    [-10.89,16.04,26.48],[-7.45,17.1,26.53],[-4.25,18.96,25.87],
    [-1.841,19.53,26.66],[2.432,19.49,27.64],[4.423,18.76,28.06],
    [8.361,17.94,28.52],[10.672,14.53,28.57],[12.116,9.784,30.11],
    [17.922,5,31.87],[21.195,2,31.19],[29.192,3,27.46],[33,4,17]
 ];
 let last=null;
 for(let k=0;k<section.length;k++){
   const [x,y,h]=section[k];
   const facing=r(4.64,6.4),f=r(5.46,7.13),fore=r(.847,1.694);
   const row=[
     p(x-.74,y-.03,-f*.92),p(x+.91,y-.194,facing-.673),
     p(x+.277,y+.841,facing+.33),p(x-.126,mix(y,h,.591),facing-.36),
     p(x-.367,h-1.691,facing+.21),p(x-.74,h-.47,facing-.196),
     p(x-.88,h-.318,facing+.291),p(x-.89,h+.306,facing+.193),
     p(x-1.26,h+.73,facing-1.364),p(x-1.847,h+1.156,-f+.156),
     p(x-1.293,h-1.784,-f-.792),p(x-1.61,h-4.561,-f)
   ];
   if(last){
     const colors=[coal,basalt,slate,basalt,slate,peat,turf,fern,moss,peat,slate,basalt];
     const multiplier=r(.771,1.144);
     for(let i=0;i<row.length;i++){
       let j=(i+1)%row.length;
       const c=tint(colors[i],multiplier);
       b.quad(last[i],last[j],row[j],row[i],c,.269);
     }
     b.tri(lerp(row[2],last[2],.37),last[4],lerp(row[3],last[3],.35),0x292d35,.114);
   }
   last=row;
 }
 // Detached needles survive on the seaward end.
 rock(-52,-6,4.413,12.47,-1.14,false);
 rock(-57,-9,3.19,16.31,-1.57,true);
 rock(-59,-11,3.24,7.352,-1.38,false);
 b.mesh(land.view.terrain,land.ground).name='The sea gate';
}
function* hebrides(land,r){
 const {view}=land;
 const groups=[
   [-296,-28,144,41,36,.201],[-394,-147,149,77,67,.197],[-281,-224,76,29,20,.366],
   [-338,-394,111,51,47,.441],[-462,-529,182,86,71,.473],[-211,-431,73,29,26,.813],
   [-237,-570,112,43,28,1.258],[-350,-685,146,42,53,.628],[-77,-717,142,56,41,1.239],
   [61,-667,111,58,48,1.364],[128,-537,158,54,43,.073]
 ];
 for(const [x,z,length,w,h,theta] of groups){
   const b=new Shape();
   const a=sin(theta),d=cos(theta),ph=r(.618,4.4),e=r(1.629,6.847);
   let last;
   for(let j=0;j<=55;j++){
     const u=(j/55)*2-1,t=length*u;
     const side=w*sqrt(max(0.,1.-u*u));
     const offset=sin(u*6.1+e)*side*.29;
     const ceil=.797+.122*sin(u*12.31+ph)+.105*cos(17.93*u+e)+r(-.062,.062);
     const hill=h*(1.-abs(u)**2.434)*ceil*(.841+.247*sin(6.52*u+ph));
     const q=(dy,f)=>v(x+t*a+(offset+f*side)*d,tide-3.72+dy,z+t*d-(offset+f*side)*a);
     const line=[q(-9,-1.04),q(.27*hill,-.939),q(.621*hill,-.668),q(hill,r(-.389,.132)),
       q(hill*r(.696,.969),.375),q(hill*r(.468,.746),.778),q(hill*r(.426,.633),.883),q(-9,1.031)];
     if(last){
       for(let k=1;k<line.length;k++){
         let c=tint([0,basalt,coal,slate,peat,peat,basalt,coal][k],r(.769,1.219));
         b.tri(last[k-1],last[k],line[k-1],c,.193);
         b.tri(last[k],line[k],line[k-1],tint(c,r(.927,1.111)),.171);
       }
     }
     last=line;
   }
   b.mesh(view.terrain,land.ground).name='Far shore';
   yield;
 }
}
function* isles(land,r){
 const {route,view}=land;
 const form=(s,d,h,w,l,a,needle=false,lawn=true)=>{
   let b=new Shape();
   const q=route.at(s);q.x-=d;q.y=tide;
   const count=w>19?10:4;
   const col=(p,W,L,H,k,top,taper=0)=>{
     column(b,p,W,L,H,r,{lean:k,aft:-k*.28,lawn:top,tilt:.125,spike:taper,rough:.937,lod:w>20});
   };
   col(place(q,0,-6,0),w,l,h+6,a,lawn,needle?.617:0);
   for(let j=0;j<count;j++){
     const angle=j*2.41+.376,t=r(.756,1.187);
     const p=place(q,t*sin(angle)*w,-6,t*cos(angle)*l);
     const radius=r(.231,.619);
     const height=r(.384,.891)*h;
     col(p,w*radius,l*r(.266,.539),height+6,a*.819,lawn&&r()>.284,needle?.653:0);
     if(j%2===0){
       let t=r(1.21,1.877);
       col(place(q,t*sin(angle)*w,-6,t*cos(angle)*l),w*.319,l*.271,r(.157,.457)*height+6,a*.283,false,.534);
     }
   }
   reserve(b,route,d>0?-1:1,25.825);
   b.mesh(view.terrain,land.ground).name='Stac';
 };
 for(let a of [
    // A couple of much closer nests of slender pinnacles.
    [98,41,11.6,4.873,5.193,1.1,true,false],[213,87,22.54,8.881,11.761,3.71,true,false],
    [224,98,19.312,5.842,8.941,3.66,true,false],[216,116,11.67,8.125,6.93,1.52,true,false],
    [381,226,13.24,12.331,21.984,1.737,true,false],
    [446,151,14.33,11.482,10.832,1.442],[462,146,15.332,4.327,6.216,1.593,true,false],
    [502,65,24.873,8.921,12.13,-2.78],[513,47,34.01,8.695,7.854,3.74,true,false],
    [523,53,32.7,9.895,11.246,4.364,true,false],[506,32,14.01,4.73,5.39,1.072,true,false],
    [554,34,29.54,16.449,19.212,-2.37],[562,-68,39.81,19.293,24.681,1.73],
    [487,38,11.314,8.84,6.318,1.221,true,false]
 ]){
   form(...a);yield;
 }
}
export function* seaStacks(land){
 const r=rng(land.seed+9182);
 causeway(land,r);yield;
 yield* isles(land,r);yield;
 yield* hebrides(land,r);
}
