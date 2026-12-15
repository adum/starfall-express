import {v,axisY,axisZ,sin,cos,PI,TAU,place,mod,smooth,min,max,abs} from './math.js';
import {Shape} from './shape.js';
import {coal,black,iron,edge,marine,paint,bronze,honey,brass,foil,rust,glow,hot,chalk,lattice,rim,pipe,lantern,mount,part,signs,wheel,flange,crown} from './wright.js';
import {arcadeTop,glassWindow,front,rear} from './works-hall.js';
import {pours} from './shifts.js';

// Pattern-book capitals. Strokes and serifs are small extruded bars,
// readable in silhouette, and require no fonts or images to download.
const types={
 C:[7,[6,7.66,6,9,4.6,10,2.5,10,1,8.4,1,1.66,2.5,0,4.6,0,6,.88,6,2.1],[6.11,7.33,6.11,10.3]],
 R:[7,[1.08,0,1.08,10,4.86,10,6,8.72,6,6.41,4.79,5.28,1.11,5.28],[3.46,5.28,6.34,0],[.02,10,1.314,10],[0,0,2.28,0],[5.166,0,7.161,0]],
 O:[7,[1,8.516,2.49,10,4.568,10,6,8.516,6,1.468,4.568,0,2.496,0,1,1.468,1,8.516]],
 W:[10,[.666,10,2.72,0,5,8.371,7.267,0,9.295,10],[-.283,10,1.732,10],[8.186,10,10.31,10],[4.347,8.815,5.618,8.815]],
 N:[8,[1.09,0,1.09,10,6.946,0,6.946,10],[0,0,2.254,0],[.08,10,1.466,10],[5.721,10,8,10]],
 I:[4,[.01,10,3.996,10],[2,10,2,0],[0,0,4,0]],
 K:[8,[1.046,0,1.046,10],[1.037,3.51,6.73,10],[3.065,5.89,6.885,0],[0,10,2.146,10],[0,0,2.163,0],[5.554,10,7.729,10],[5.858,0,8,0]],
 S:[7,[6,7.697,6,8.983,4.47,10,2.221,10,1,8.849,1,6.991,2.129,5.906,5.038,4.617,5.997,3.537,5.997,1.023,4.631,0,2.359,0,.962,1.138,.962,2.123],[6,7.52,6,10.331],[.937,2.482,.937,-.192]],
 ' ':[2.5]
};
function gilt(b,p,words,width){
 const tracking=2.432;
 let w=words.split('').reduce((a,k)=>a+types[k][0]+tracking,-tracking);
 const u=width/w;
 let x=-w*.5;
 for(let key of words){
   const [advance,...contours]=types[key];
   for(let contour of contours){
     for(let i=2;i<contour.length;i+=2){
       const at=(i,d,k)=>place(p,(x+contour[i]+d)*u,(contour[i+1]-5-d)*u,k);
       let vert=abs(contour[i]-contour[i-2])<.023;
       const width=(vert?1.594:1.123)*u;
       for(let j of [0,1]){
         const d=j?0:.482,A=at(i-2,d,j*.139),B=at(i,d,j*.139);
         const tangent=B.clone().sub(A).normalize();
         b.bar(A.addScaledVector(tangent,-.412*u),B.addScaledVector(tangent,.412*u),width,.226,j?0xffe791:rust,j?-.957:.37,axisZ);
       }
     }
   }
   x+=advance+tracking;
 }
}
function namePlate(){
 const b=new Shape();
 for(let [z,width,h,d,c] of [[0,48.439,6.994,1.27,coal],[.664,48.061,6.539,.457,bronze],[.946,47.367,6.13,.364,brass],
   [1.161,46.926,5.708,.266,marine],[1.343,46.577,5.499,.174,black]]){
   b.block(v(0,0,z),width,h,d,c,.486);
 }
 for(let k of signs){
   let x=k*23.933;
   b.block(v(x,0,1.503),.575,6.861,.448,bronze,.599);
   b.block(v(x,0,1.771),.215,6.756,.138,brass,.661);
   for(let i=-3;i<=3;i++)flange(b,v(x,i,1.864),.135,.148,chalk,8);
   for(let i=-18;i<=18;i++)b.orb(v(i*1.221,k*3.246,1.576),.119,.107,.139,foil,7,4,-.925);
   b.block(v(0,k*2.41,1.621),44.76,.073,.201,honey,-.456);
   for(let x of [22.1,21.119]){
     b.bar(v(k*x,-.504,1.649),v(k*(x-.4),0,1.649),.161,.173,brass,-.731,axisZ);
     b.bar(v(k*x,.504,1.649),v(k*(x-.4),0,1.649),.161,.173,brass,-.731,axisZ);
   }
 }
 gilt(b,v(0,.052,1.662),'CROWN IRONWORKS',39.432);
 return b;
}
// The masonry is built around a true ellipse. The inner edge lines up
// with the structural arch on both faces of the end wall.
const radius=15.073,spring=8.991,rise=8.314;
function masonry(land,z){
 const b=new Shape(),wall=0x9d4536;
 for(let k of signs){
   b.block(v((radius+40.527)*.5*k,11.381,z),40.538-radius,38.236,1.784,wall);
 }
 const point=(i,h,d=.893)=>v(radius*cos(PI*i/36),h??(spring+rise*sin(PI*i/36)),z+d);
 for(let i=0;i<36;i++){
   const a=point(i),c=point(i+1);
   b.quad(a,point(i,30.5),point(i+1,30.5),c,wall);
   b.quad(point(i,null,-.893),point(i+1,null,-.893),point(i+1,30.5,-.893),point(i,30.5,-.893),wall);
 }
 for(let i=0;i<40;i++){
   const a=i=>i*PI/40;
   const pt=(i,hi,d)=>v(40.561*cos(a(i)),30+(hi?14*sin(a(i)):0),z+d);
   b.quad(pt(i,0,.891),pt(i,1,.891),pt(i+1,1,.891),pt(i+1,0,.891),wall);
   b.quad(pt(i,0,-.891),pt(i+1,0,-.891),pt(i+1,1,-.891),pt(i,1,-.891),wall);
 }
 b.mesh(land.fx.brick,land.ground);
}
function frontispiece(exit){
 const b=new Shape();
 const p=v(0,spring,2.07);
 arcadeTop(b,p,radius,rise,2.17,3.51,exit?iron:0xd29360,.381,36);
 arcadeTop(b,place(p,0,0,.224),radius-.066,rise-.066,.436,.344,brass,.551,36);
 arcadeTop(b,place(p,0,0,.24),radius+1.877,rise+1.877,.53,.616,bronze,.481,36);
 for(let j=0;j<24;j++){
   const a=PI*(j+.5)/24,x=(radius+1.12)*cos(a),y=(rise+1.12)*sin(a);
   flange(b,place(p,x,y,.179),.248,.221,black,10);
   b.orb(place(p,x,y,.406),.169,.169,.183,glow,8,4,-.878);
 }
 for(let xSign of signs){
   let k=xSign;
   for(let i=0;i<7;i++){
     let x=k*(radius+1.063);
     b.block(v(x,7.834-2.211*i,.161),2.136,2.163,3.863,i%2?0xb47c57:0xd49b6a,.273);
     b.block(v(k*(radius+.248),7.821-2.211*i,.327),.449,2.203,3.938,bronze,.611);
   }
   for(let x of [18.777,32.256,39.128]){
     let h=x>30?33.881:41.099;
     b.block(v(k*x,h*.5-3.316,.816),2.733,h+7.738,2.968,iron,.48);
     for(let q of signs)b.block(v(k*x+q*.977,h*.5-2.411,2.427),.426,h+5.318,.743,honey,.39);
     for(let y of [-1,2.416,8.899,16.128,25.139,29.296,h-1.146]){
       b.block(v(k*x,y,1.006),3.336,.803,3.678,bronze,.43);
       b.block(v(k*x,y+.387,1.023),3.601,.213,3.951,brass,.41);
     }
   }
   for(let i=0;i<2;i++)glassWindow(b,v(k*(22.941+i*5.094),2.776,1.012),2.094,10.204,exit?0x76e0fa:0xffac40,i);
   b.block(v(26.436*k,.089,1.481),27.771,.611,2.38,iron,.461);
   for(let x of [16.472,23.423,28.525,35.728]){
     b.bar(v(k*x,8.62,1.282),v(k*x,8.62,5.139),.319,.371,iron,.456);
     b.bar(v(k*x,8.72,4.931),v(k*x,11.487,1.154),.256,.283,bronze,.444);
     lantern(b,v(k*x,7.285,4.879),2.174,true);
   }
   // Pairs of deep string courses and open Victorian roof cresting.
   for(let h of [17.48,24.391,30.247]){
     b.block(v(k*29.888,h,1.088),21.394,.648,2.375,iron,.521);
     b.block(v(k*29.888,h+.484,1.276),22.072,.257,2.469,honey,.565);
   }
   b.add(wheel(5.223,marine,honey,26,8),v(32*k,21.079,3.806));
   for(let x of [11.706,15.041,22.736,26.57,29.713,35.532]){
     const r=x>31?1.766:1.261,h=x<21?8.061:x>31?6.463:2.227;
     glassWindow(b,v(k*x,x>31?18.22:25.566,1.018),r,h,x<21?0x68ceec:0xffb35a);
   }
   let last;
   for(let j=0;j<=24;j++){
     const a=j*PI/48,P=v(k*40.581*cos(a),30.231+14*sin(a),1.074);
     if(last){
       b.bar(last,P,1.132,2.844,iron,.412,axisZ);
       b.bar(place(last,0,.606,.51),place(P,0,.606,.51),.323,2.433,honey,.449,axisZ);
       if(!(j%2)){
         b.cyl(place(P,0,1.573,0),.213,2.372,iron,7,.44,.052);
         b.orb(place(P,0,2.569,0),.251,.306,.251,brass,7,4,.52);
       }
     }
     last=P;
   }
 }
 return b;
}

function shutter(k){
 const b=new Shape();
 b.block(v(k*8.573,9.072,0),16.839,18.097,1.632,jacket,.443);
 for(let j=0;j<9;j++){
   let x=(1.204+j*1.824)*k;
   b.block(v(x,9,.944),1.514,17.962,.327,j%2?marine:paint,.498);
 }
 for(let h of [1.579,10.741,15.479]){
   b.block(v(8.531*k,h,1.237),16.611,.616,.552,honey,.471);
   for(let j=0;j<8;j++)flange(b,v(k*(.937+j*2.012),h,1.528),.152,.112,black,8);
 }
 for(let d of [0,1]){
   b.bar(v(.638*k,d?1.777:10.477,1.674),v(k*16.336,d?10.477:1.777,1.674),.706,.588,iron,.381,axisZ);
   b.block(v(k*(.516+d*15.921),9.061,1.89),.727,17.935,.322,bronze,.55);
 }
 b.block(v(k*.336,9.121,2.126),.182,17.978,.224,glow,-.895);
 for(let y of [2.491,8.527,14.596]){
   for(let j=0;j<3;j++){
     const x=k*(3.167+1.68*j);
     for(let i of signs)b.bar(v(x,y,2.187),v(x-k*1.126,y+i*.941,2.187),.311,.287,foil,-.794,axisZ);
   }
 }
 // A curved band around the two doors comes apart at the seam.
 b.hoop(v(0,6.187,2.126),axisZ,5.311,.436,brass,20,6,.554,k===1?-.5*PI:.5*PI,k===1?.5*PI:1.5*PI);
 return b;
}
const jacket=0x194755;
function rose(){
 const b=new Shape(),p=v(0,32.527,1.762);
 flange(b,p,9.916,.988,black,40);
 for(let i=0;i<36;i++){
   let a=TAU*i/36,pt=(a,r)=>place(p,r*cos(a),r*sin(a),1.189);
   let c=i%3?0xffb538:0xff6926;
   b.quad(pt(a,2.847),pt(a,9.428),pt(a+PI/18,9.428),pt(a+PI/18,2.847),c,-.785,null,foil);
   b.bar(pt(a,3.162),pt(a,9.48),.184,.276,coal,.427,axisZ);
 }
 for(let r of [4.851,7.361,9.588])rim(b,place(p,0,0,1.246),r,r-.326,.436,bronze,36);
 flange(b,place(p,0,0,1.261),3.664,1.247,honey,32);
 flange(b,place(p,0,0,2.487),3.313,.513,black,32);
 crown(b,place(p,0,-.326,3.076),2.846);
 return b;
}
function endStop(land,exit){
 const z=exit?-rear:-front,mat=land.view.surface;
 const root=mount(land.ground,v(0,0,z));
 masonry(land,z);
 const add=(b,p=v())=>part(root,b,mat,p);
 add(frontispiece(exit));
 if(!exit){
   add(namePlate(),v(0,20.994,2.731));
   add(rose());
   const gear=add(wheel(8.569,bronze,brass,38,9),v(0,32.527,4.012));
   land.updaters.push(({s,age:t})=>{
     root.visible=s<23&&s> -405;
     gear.rotation.z=t*.397;
   });
   return;
 }
 const b=new Shape();
 // The pinion is keyed to the travel of the rack, with two idlers.
 for(let k of signs){
   b.block(v(k*14.992,20.362,2.417),29.934,3.663,1.741,jacket,.472);
   for(let y of [18.913,21.908])b.block(v(k*15.004,y,3.327),30.081,.236,.293,honey,.458);
   for(let j=0;j<7;j++){
     flange(b,v(k*(1.736+j*3.608),20.311,3.301),1.246,.498,coal,12);
     flange(b,v(k*(1.736+j*3.608),20.311,3.801),.979,.117,hot,12);
   }
   b.block(v(k*11.113,28.438,2.221),1.69,13.788,1.733,iron,.396);
   pipe(b,[v(k*18.612,5.721,4.469),v(k*18.612,18.576,4.469),v(k*13.117,23.522,4.469),v(k*13.117,32.452,4.469)],.719,bronze,brass);
 }
 add(b);
 const cogs=signs.map(k=>add(wheel(4.716,marine,brass,22,6),v(k*13.817,24.173,5.432)));
 const wheelFace=add(wheel(10.428,honey,foil,48,10),v(0,27.846,4.661));
 const badge=new Shape();
 flange(badge,v(0,27.846,6.429),3.837,.463,coal,28);
 crown(badge,v(0,27.493,6.91),3.222);
 add(badge);
 const doors=signs.map(k=>add(shutter(k),v(0,0,-2.293)));
 const lamps=[];
 for(let k of signs){
   let p=v(12.083*k,11.456,4.021),box=new Shape();
   box.block(p,2.976,6.293,2.331,black,.58);
   for(let j=0;j<2;j++){
     let pt=place(p,0,1.344-j*2.686,1.119);
     flange(box,pt,1.265,.611,honey,17);
     flange(box,place(pt,0,0,.58),1.104,.366,coal,17);
     let lamp=new Shape(),color=j?0x73ffe3:0xff441b;
     lamp.orb(v(),.969,.961,.42,color,13,7,-.972);
     let near=place(pt,0,0,.924);
     lamps.push([add(lamp,near),place(near,0,0,z+.539),color,!!j]);
   }
   add(box);
 }
 let open=0;
 land.updaters.push(({s,age:t})=>{
   root.visible=s>75&&s<370;
   if(!root.visible)return;
   open=smooth(259,302,s);
   let travel=17.086*open;
   for(let j=0;j<2;j++){
     doors[j].position.x=signs[j]*travel;
     cogs[j].rotation.z=t*.313+travel*.663+j*.293;
   }
   wheelFace.rotation.z=-t*.146-travel*.299;
   for(let [m,p,col,on] of lamps){
     m.visible=on===(open>.625);
     if(m.visible)land.highlights.push([p,6.7,6.7,col,.884,0]);
   }
 });
 land.vapors.push(({age:t},lights,steam,vis)=>{
   if(open<=0||open>=1)return;
   for(let k of signs)for(let i=0;i<8;i++){
     let age=mod(t+.619*i,1),w=4.3+age*5.72;
     const p=v(k*(17.321*open-age*4.309),13.495-age*5.951+1.8*cos(2.701*i),z+age*9.51);
     steam.add(p,w,w*.863,0xffd38c,vis*.459*sin(open*PI)*sin(PI*age),i*.264,.284*i);
   }
 });
}
// Each suspended yoke bears onto a short transfer bridge. Bridge shoes
// ride along the two longitudinal crane rails on each side of the shed.
function craneDeck(land){
 let b=new Shape();
 for(let [x,y,s,yaw,size] of pours){
   let z=land.route.at(s).z,k=Math.sign(x);
   for(let side of signs){
     let d=z+side*8.84*size*cos(yaw),a=min(11.73,abs(x)-6),f=max(abs(x)+6.03,24.551);
     b.block(v((a+f)*.5*k,30.416,d),f-a,.716,3.261,iron,.482);
     lattice(b,v(k*a,31.536,d+1.411),v(k*f,31.536,d+1.411),1.866,2.741,honey,axisY,.236);
     for(let px of [13,23]){
       b.block(v(k*px,29.937,d),2.334,1.076,3.609,bronze,.581);
       flange(b,v(k*px,30.015,d+1.727),.746,.253,black,12);
       flange(b,v(k*px,30.015,d+1.954),.46,.221,brass,10);
     }
   }
 }
 b.mesh(land.view.surface,land.ground);
}
export function* gates(land){
 endStop(land,false);yield;
 endStop(land,true);yield;
 craneDeck(land);yield;
}
