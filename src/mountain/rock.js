import {v,cos,sin,mod,PI,TAU,mix,clamp,min,max,cross,smooth,windowed,noise,fbm,tint,blend,rng} from '../math.js';
import {Shape} from '../shape.js';
import {foot,taper,climb,chainage,polar} from './line.js';

// The whole massif is one radial field. Points on a given face share
// fault lines at every altitude. Strata break across them at a slant.
export const gorge=2.724,top=137;
export const lookout=5.619;
export const gap=(a,b)=>Math.abs(mod(a-b+PI,TAU)-PI);
export const ravine=a=>smooth(.513,.124,gap(a,gorge));
export const village=(a,y)=>windowed(.013,.153,1.943,2.24,mod(a,TAU))*smooth(48,39,y);
export const snowfield=(a,y)=>smooth(.922,.54,gap(a,lookout))*windowed(98,103.5,118,128,y);
export const margin=y=>foot-y*taper/climb;
export function bench(a,y){
 let d=Infinity;
 // Sample both passages and the short tangents that extend past the seam.
 for(let k=-1;k<=2;k++){
   const u=mod(a,TAU)+TAU*k;
   if(u<-.64||u>2*TAU+.712)continue;
   const t=y-chainage(u)*climb;
   if(Math.abs(t)<Math.abs(d))d=t;
 }
 return d;
}
export function cliff(a,y){
 const ca=cos(a),sa=sin(a);
 const tilt=y+4.68*sin(a*2+.33)+1.37*cos(8*a-.044*y);
 const valley=ravine(a);
 const ridge=fbm(3.42*ca+.015*y,3.42*sa+.008*y,279);
 const shell=noise(8.2*ca+.027*y,8.2*sa-.023*y,738);
 const crease=noise(17*ca+.025*tilt,17*sa+.052*tilt,863);
 const seam=noise(tilt*.15,ca*1.56-sa*.662,123);
 const broken=fbm(tilt*.323+ca*4,sa*8.4,615);
 const fault=(ridge-.5)*24+(shell-.5)*12+(crease-.5)*5;
 const erosion=5.23*(seam-.5)+3.8*(broken-.5);
 const cut=bench(a,y);
 const tooth=smooth(16,1,Math.abs(cut-2));
 const shelf=smooth(5,0,Math.abs(cut+3.7));
 const footHills=smooth(6,-37,y)*(23+fault*1.44);
 let r=margin(y)-5.8+fault+erosion+footHills;
 // Cut a seat for the masonry and keep a continuous loading gauge.
 // The near-vertical granite face falls away completely in the gorge.
 r=mix(r,margin(y)-6+fault*.325+erosion*.61,tooth);
 r+=shelf*(4.31+2.13*seam);
 const limit=margin(y)-4.343-.617*seam;
 if(cut>=-1.6&&cut<9)r=min(limit,r);
 else{
   const flanks=smooth(46,-14,y)*(11+11*ridge);
   const lip=min(8+flanks+fault*.213,Math.abs(cut-3.7)-4.5);
   r=min(limit+lip,r);
 }
 // Terraced pasture cut into the sunny lower face.
 if(y<48&&cut>-3&&cut<21){
   const terrace=margin(y)-13.5+.192*cut;
   r=mix(r,min(r,terrace),village(a,y)*windowed(-3,.42,14.2,21,cut));
 }
 r-=valley*(10+4.31*smooth(65,20,y));
 // The stream scours a deeper channel below the lowest bridge.
 if(y<25&&valley>0){
   const bed=y>8?24:y>-14?31:44;
   r=mix(r,min(bed,r),smooth(.257,.96,valley));
 }
 if(y<0&&gap(a,0)<1.47){
   const shore=smooth(1.36,.47,gap(a,0))*smooth(-18,-4,y);
   r=min(r,margin(y)+mix(15,-5,shore));
 }
 if(y>98){
   const cut=7.131+max(0,gap(a,lookout)-.282)*16;
   r=mix(r,min(cut,r),snowfield(a,y));
 }
 const crown=Math.pow(clamp((y-104)/(top-104)),1.43);
 r=mix(max(5.43,r),0,crown);
 return r;
}
export function face(a,y,d=0){
 const p=polar(a,cliff(a,y)+d,y);
 const k=smooth(108,top,y);
 p.x-=7.8*k;p.z+=k*(3.871+2.052*sin(k*4.96));
 return p;
}


function crag(b,a,p,q,random){
 const n=cross(p.clone().sub(a),q.clone().sub(a));
 if(n.lengthSq()<.000001)return;
 n.normalize();
 const x=(a.x+p.x+q.x)/3+foot,y=(a.y+p.y+q.y)/3,z=(a.z+p.z+q.z)/3;
 if(n.x*x+n.z*z<0)n.negate();
 const field=fbm(x*.086+z*.019,y*.084+z*.051,381);
 const ledge=max(0,n.y);
 const face=noise(.155*x+z*.31,y*.038,88);
 const seam=noise(y*.247+z*.095+x*.083,z*.066-x*.04,241);
 let c=blend(0x495069,0xb69787,clamp(seam*.57+face*.61-.126));
 c=blend(c,0x495870,.539*smooth(48,84,y));
 const water=ravine(Math.atan2(-z,x));
 const roof=smooth(.13,.65,ledge);
 const grass=smooth(63,29,y+(field-.5)*29)*smooth(.243,.59,field*.486+ledge*.64+.12);
 const plants=blend(0x236050,0x97b553,clamp(.71*field+roof*.59-.186));
 c=blend(c,plants,grass*(1-.7*water));
 const snow=smooth(75,99,y+(face-.5)*27+ledge*20+field*8);
 const frost=clamp(snow*(.151+1.33*ledge+.341*(seam-.32))+.56*smooth(107,131,y));
 c=blend(c,blend(0x82b9dd,0xf9fdff,smooth(-.25,.66,n.y)),frost);
 c=tint(c,random(.93,1.04)*(.74+.26*smooth(-.67,.3,n.y))*(1-.169*water));
 b.tri(a,p,q,c,.022+.115*frost,n);
}
export function* massif(land){
 const rand=rng(542);
 const n=Shape.tile?123:183,rows=Shape.tile?96:137;
 let prior;
 for(let j=0;j<=rows;j++){
   const y=mix(-39,top,j/rows),row=[];
   for(let i=0;i<n;i++){
     const t=TAU*(i+rand(-.382,.382))/n;
     row.push(face(t,y+(j===rows?0:rand(-.476,.476))));
   }
   if(prior){
     const b=prior.rock;
     for(let i=0;i<n;i++){
       const k=(i+1)%n;
       if(rand()>.5){
         crag(b,prior[i],prior[k],row[k],rand);
         crag(b,prior[i],row[k],row[i],rand);
       }else{
         crag(b,prior[i],prior[k],row[i],rand);
         crag(b,prior[k],row[k],row[i],rand);
       }
     }
     if(j===rows)needles(b,rand);
     if(j%22===0||j===rows)b.mesh(land.view.terrain,land.ground);
     else row.rock=b;
   }
   if(!row.rock)row.rock=new Shape();
   prior=row;
   if(j%2===0)yield;
 }
}

// Subsidiary summits form a ridge transverse to the line of sight on
// the last bend. Each facet uses the cliff's slope and snow rules.
function needles(b,rand){
 for(const [x,z,h,r,lean] of [[-6,-10.5,127.5,6.23,-1.96],[-1,-14.1,120,3.93,-1.32],
   [-7.4,9.41,123.3,5.92,2.43],[-4.17,8.67,121.7,4.326,1.93],[-3.64,.166,132.65,6.537,.561]]){
   const n=17;
   const rings=Array.from({length:n},(_,i)=>[TAU*i/n+rand(-.107,.107),rand(.612,1.09)]);
   let previous;
   for(let j=0;j<=11;j++){
     const t=j/11;
     const row=rings.map(([a,u])=>{
       const d=r*u*(1-t)*rand(.738,1.217);
       return v(x-foot+cos(a)*d-2.41*t,mix(101,h,t)+rand(-1.9,1.64)*(1-t),z-sin(a)*d+lean*t);
     });
     if(previous)for(let i=0;i<n;i++){
       const k=(i+1)%n;
       crag(b,previous[i],previous[k],row[k],rand);
       crag(b,previous[i],row[k],row[i],rand);
     }
     previous=row;
   }
 }
}
