import {v,place,axisY,axisZ,turn,lerp,dir,cross,TAU,PI,rng} from './math.js';
import {Shape} from './shape.js';
import {sides,radial,casing,port,badge,white,chalk,frost,slate,steel,graphite,ink,glass,yellow,
 orange,ice,teal} from './moon-kit.js';
import {foot} from './moon-array.js';
import {regolith} from './moon-ground.js';

// The small lander predates the spaceport. Its descent stage still
// wears crinkled foil pieced together in eight trapezoidal panels.
const x=4.8,d=443,angle=-.489;
function foil(b){
 const random=rng(1871);
 for(let i=0;i<8;i++){
   const panel=(u,y)=>{
     const r=4.927-.284*y;
     const corner=j=>radial(r,2.684+3.77*y,(j-.5)*TAU/8);
     return lerp(corner(i),corner(i+1),u);
   };
   let row;
   for(let j=0;j<=5;j++){
     const points=[];
     for(let k=0;k<=5;k++){
       const p=panel(k/5,j/5);
       if(k>0&&k<5&&j>0&&j<5)p.add(radial(random(-.185,.185),random(-.123,.127),i*TAU/8));
       points.push(p);
       if(k===0||j===0)continue;
       b.tri(row[k-1],row[k],points[k],random.pick([0xffb512,0xde7e0a,0xf69009]),.831);
       b.tri(row[k-1],points[k],points[k-1],random.pick([0xffca25,0xf6a301,0xe79811]),.811);
     }
     row=points;
   }
 }
}

function lander(){
 const b=new Shape(),gold=0xfaa917;
 foil(b);
 b.cyl(v(0,2.78),4.438,.527,graphite,12,.59);
 b.cyl(v(0,1.84),2.141,1.932,ink,16,.654,1.017);
 b.cyl(v(0,6.582),4.813,.468,steel,12,.683,4.298);
 for(let j=0;j<4;j++){
   const a=PI*j/2,p=radial(7.173,0,a);
   const q=turn(p,angle);
   const y=regolith(x+q.x,d-q.z).y-regolith(x,d).y;
   p.y=y+.422;
   b.cyl(place(p,0,-.24,0),1.249,.391,graphite,12,.573,1.081);
   b.cyl(p,1.073,.218,gold,12,.667,.785);
   const h=radial(4.251,6.246,a);
   b.rod(p,h,.246,frost,9,.681,.397);
   b.rod(lerp(p,h,.172),lerp(p,h,.631),.441,gold,9,.629);
   for(const j of sides){
     b.rod(radial(4.445,3.323,a+j*.494),lerp(p,h,.24),.191,steel,7,.531);
     b.rod(radial(4.596,5.986,a+j*.242),lerp(p,h,.841),.182,white,7,.591);
   }
 }
 // Ladder from the octagonal hatch right down to the forward footpad.
 for(const s of sides)b.rod(v(s*.863,1.04,7.147),v(s*.863,7.312,4.136),.083,white,6,.757);
 for(let j=0;j<=10;j++){
   const p=lerp(v(0,1.241,7.078),v(0,7.136,4.223),j/10);
   b.rod(place(p,-.87,0,0),place(p,.87,0,0),.067,steel,6,.659);
 }
 casing(b,v(0,9.33,-.232),7.322,5.327,6.653,1.649,frost,.586);
 casing(b,v(0,11.749,-.452),6.794,1.438,6.142,1.417,white,.473);
 for(const s of sides){
   const tank=v(s*3.274,8.829,-.178);
   b.orb(tank,1.655,1.788,1.643,chalk,12,7,.697);
   b.cyl(tank,1.668,.412,graphite,12,.591);
   const eye=v(s*1.661,10.81,3.023);
   b.block(eye,2.412,2.041,.552,graphite,.517,s*.156);
   b.tri(place(eye,-s*1.01,.786,.503),place(eye,s*1,.786,.503),place(eye,-s*.591,-.831,.526),0x2b7cae,.842);
   b.bar(place(eye,-s*1.02,.893,.517),place(eye,s*.947,.893,.517),.164,.163,ice,-.739);
   const nozzle=v(3.516*s,10.79,1.252);
   b.block(nozzle,1.785,.782,1.363,slate,.694);
   b.rod(place(nozzle,.716*s,0,0),place(nozzle,1.625*s,0,0),.152,ink,9,.589,.634);
 }
 b.cyl(v(0,12.781),1.531,.765,graphite,12,.651);
 b.cyl(v(0,13.212),1.334,.342,frost,12,.568);
 b.rod(v(-2.47,11.713,-1.469),v(-2.419,15.903,-1.382),.163,steel,7,.644);
 b.rod(v(-2.419,15.43,-1.382),v(-2.785,16.307,-.436),.126,white,12,.569,1.456);
 b.rod(v(-2.419,15.43,-1.382),v(-2.958,16.897,.282),.082,graphite,7,.614);
 b.rod(v(2.53,11.822,-1.872),v(2.627,17.173,-2.491),.087,white,6,.592);
 b.orb(v(2.627,17.284,-2.491),.155,.24,.152,0xff4418,7,4,-.837);
 port(b,v(0,8.298,3.148),axisZ,1.613,graphite,white,10);
 badge(b,v(0,8.341,3.46),.827);
 return b;
}
function flag(){
 const b=new Shape();
 b.cyl(v(0,3.076),.097,6.824,frost,8,.577,.063);
 b.cyl(v(0,.67),.283,1.671,steel,9,.54,.209);
 b.rod(v(0,6.413),v(-4.12,6.413),.077,white,6,.511);
 b.orb(v(0,6.491),.172,.172,.172,yellow,8,4,.419);
 b.block(v(-2.068,5.173),3.827,2.404,.083,glass,.414);
 b.block(v(-2.068,4.188),3.861,.432,.094,teal,.577);
 b.block(v(-2.068,6.103),3.851,.271,.087,orange,.554);
 badge(b,v(-2.198,5.191,.065),.741,0,ice);
 return b;
}

function footprints(b,p,q){
 const a=dir(p,q),r=cross(a,axisY),yaw=Math.atan2(a.x,a.z);
 const n=Math.floor(p.distanceTo(q)/.528);
 for(let i=0;i<n;i++){
   const s=i%2?1:-1;
   const point=lerp(p,q,i/n).addScaledVector(r,.205*s);
   point.y=regolith(point.x,-point.z).y+.065;
   b.block(point,.309,.043,.416,0x3b3850,0,yaw+s*.115);
   b.block(place(point,0,.027,0),.248,.033,.112,0x686574,0,yaw+s*.115);
 }
}
export function* memorial({land}){
 const p=foot(x,d),a=foot(-3.361,438.782);
 land.put('early lander',lander,p,1,angle);
 land.put('colony colours',flag,a,1,-.149);
 const b=new Shape();
 footprints(b,turn(v(0,0,7.773),angle).add(p),foot(-2.476,435.31));
 footprints(b,foot(-2.476,435.31),foot(-5.344,443.738));
 footprints(b,foot(-5.344,443.738),foot(3.734,451.559));
 b.mesh(land.view.surface,land.atmos);
 yield;
}
