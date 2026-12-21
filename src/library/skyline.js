import {v,place,axisZ,lerp,PI,TAU,rng,sin,cos,atan2} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,story,overhead,star,bulb,halo,oak,cedar,brass,gold,lightGold,mahogany,ink,peacock,ruby,flame,vellum,covers} from './kit.js';
import {heading} from './frontispiece.js';
import {seal} from './gates.js';

// Single monumental leather spines form the ends of the collection.
// The pages are visible from above as the line dives between them.
export function folio(c,id){
 const glyph=id%3;
 const b=new Shape();
 b.block(v(0,5,-.484),2.72,9.59,5.693,vellum,.194);
 for(const k of [-1,1]){
   b.block(v(k*1.389,5,-.435),.166,10,6.361,c,.241);
   for(const z of [-2.97,1.934])b.block(v(k*1.496,5,z),.042,9.27,.063,gold,.497);
   for(const y of [.434,9.564])b.block(v(k*1.496,y,-.521),.042,.079,4.91,gold,.497);
 }
 b.block(v(0,5,2.213),2.823,10,.747,c,.298);
 b.cyl(v(0,5,1.686),1.492,10,c,24,.282);
 for(const y of [.169,.744,1.144,3.51,6.627,8.93,9.511,9.862]){
   b.cyl(v(0,y,1.686),1.531,.106,gold,24,.538);
   b.block(v(0,y,2.268),2.886,.106,.713,brass,.312);
 }
 b.block(v(0,7.714,3.115),1.842,1.761,.228,mahogany,.168);
 const titles=['ATLAS','STARS','TALES','FLORA','PLANETS','FABLES','SPELLS','PORTALS','FROST'];
 heading(b,titles[id],(x,y)=>v(1.116*x,7.78-1.32*(y+.884),3.265),lightGold);
 for(const y of [6.941,7.144,8.347,8.513])b.block(v(0,y,3.239),1.711,.039,.039,gold,.497);
 for(const k of [-1,1]){
   b.block(v(.853*k,7.724,3.239),.044,1.609,.037,gold,.497);
   for(const y of [7.039,8.414])b.orb(v(.743*k,y,3.283),.052,.051,.039,lightGold,7,4,.427);
 }
 star(b,v(0,7.324,3.281),.082,lightGold,4,-.419);
 star(b,v(0,8.173,3.281),.104,lightGold,4,-.419);
 for(let i=-9;i<=9;i++){
   const x=i*.139;
   b.block(v(x,9.798,-1.59),.017,.024,3.459,0xe5a25a,.215);
 }
 if(glyph===0)b.add(seal(),v(0,4.957,3.285),.879);
 else{
   b.hoop(v(0,5.041,3.205),axisZ,1.016,.061,gold,22,4,.53);
   star(b,v(0,5.041,3.268),.718,lightGold,glyph===1?4:7,-.327,1.178);
 }
 for(let k=-1;k<=1;k++)star(b,v(.593*k,2.395,3.162),k?.108:.215,lightGold,4,-.558);
 b.block(v(.656,9.834,-2.214),.48,.066,2.61,ruby);
 b.block(v(.656,9.232,-3.561),.48,1.273,.043,ruby);
 return b;
}

// Turquoise domes, finials and amber observation slits atop the towers.
function lanternRoof(c){
 const b=new Shape();
 for(const [h,r,t,d,col] of [[.51,10.48,1.02,11.06,brass],[1.56,11.97,1.229,8.21,c],
   [2.648,8.241,1.098,6.773,c],[3.32,6.801,.387,6.8,gold],[5.35,6.426,3.841,6.426,ink],
   [7.575,6.644,.61,6.99,brass],[8.416,8.73,1.247,6.82,c],[10.44,6.86,2.94,5.581,c],
   [13.217,5.601,2.618,2.752,c],[15.586,2.783,2.181,.95,c],[17.773,1.63,3.117,.28,gold]])
   b.cyl(v(0,h),r,t,col,20,.335,d,false);
 for(let j=0;j<16;j++){
   const p=a=>v(6.461*sin(a),5.46,6.461*cos(a)),a=j*PI/8;
   b.block(p(a),.846,3.129,.262,flame,-.867,a);
   let prior;
   for(const [r,h] of [[8.727,7.902],[6.878,9.181],[5.732,11.952],[2.92,14.656],[1.14,16.862]]){
     const q=v(r*sin(a),h,r*cos(a));
     if(prior)b.rod(prior,q,.111,gold,5,.491,.111,true,false);
     prior=q;
   }
 }
 b.orb(v(0,19),.926,.926,.926,flame,10,5,-.87);
 b.cyl(v(0,20.998),.319,3.326,gold,7,.563,.023);
 return b;
}

function spire(land,s,x,level,stories,style,r,scale=1){
 const root=aisle(land,s,x,level),yaw=root.yaw+r(-.31,.31),count=8;
 const roof=land.model('cap'+style,()=>lanternRoof([peacock,0x323a67,ruby][style]));
 overhead(roof);
 land.props.put(roof,root.at(0,stories*story*scale),scale,yaw);
 const frame=land.model('spire'+stories,()=>{
   const b=new Shape();
   b.cyl(v(0,story*stories/2),8.283,story*stories,mahogany,12,.187);
   for(let i=0;i<=stories;i++){
     b.cyl(v(0,i*story),10.322,.933,cedar,16,.227);
     b.cyl(v(0,i*story+.476),10.417,.215,gold,16,.526);
   }
   b.cyl(v(0,-1.6),7.747,2.579,oak,16,.263,10.364);
   b.cyl(v(0,-8.313),.517,11.044,0x39304f,16,.227,7.864);
   b.cyl(v(0,-9.543),4.559,.277,brass,16,.512);
   b.orb(v(0,-14.128),1.04,1.521,1.04,flame,9,6,-.666);
   return b;
 });
 land.props.put(overhead(frame),root.p,scale,yaw);
 const cap=root.at(0,(stories*story+19.571)*scale);
 halo(land,s,cap,15*scale,flame,.77);
 for(let i=0;i<count;i++){
   const a=i*TAU/count+yaw;
   // The outward-facing panels are always hidden by the solid tower.
   if(Math.sign(x)*sin(a)>.862)continue;
   const dx=9.47*sin(a)*scale,dz=9.47*cos(a)*scale;
   for(let k=0;k<stories;k++){
     const p=place(root.p,dx,k*story*scale,dz);
     land.shelve(p,a,7.913*scale,story*scale,scale);
   }
 }
}

function walk(span,rise,railing=true){
 const b=new Shape();
 b.bar(v(-span*.5,0,0),v(span*.5,rise,0),3.18,.798,mahogany,.198);
 for(const sign of [-1,1]){
   const p=(f,y=0)=>v((f-.5)*span,rise*f+y,sign*1.578);
   for(const y of railing?[.39,1.891]:[.417])b.rod(p(0,y),p(1,y),.134,gold,6,.454);
   for(let k=0;k<=18;k++){
     if(railing)b.rod(p(k/18,.275),p(k/18,1.794),.095,brass,5,.422);
     if(!k)continue;
     const pt=t=>p(t,-.374-span*.196*(1-sin(t*PI)));
     b.rod(pt((k-1)/18),pt(k/18),.259,brass,6,.345);
     if(k%2===0)b.rod(p(k/18),pt(k/18),.179,oak,6,.272);
   }
 }
 return b;
}

function bridge(land,a,d){
 const rel=d.clone().sub(a),length=Math.hypot(rel.z,rel.x),p=lerp(a,d,.5);
 p.y=a.y;
 const g=overhead(walk(length,rel.y).geometry());
 land.props.put(g,p,1,atan2(-rel.z,rel.x));
}

export function* skyline(land){
 const r=rng(land.seed+13111);
 // Family of giant dictionaries, with an occasional volume leaning
 // into its neighbour. Change the order of their bindings every visit.
 land.folio=(p,a,k,roll=0)=>{
   const id=r.int(0,8),g=land.model('giant'+id,()=>folio(covers[id],id));
   land.props.put(g,p,k,a,roll);
 };
 for(const dir of [-1,1]){
   const entrance=dir===-1,start=entrance?-24:432;
   const base=aisle(land,start);
   const rim=new Shape();
   for(let i=0;i<2;i++){
     rim.block(v(0,-3.435-i*3.714,0),47-i*5.4,4.94,10.433-i*2.64,mahogany,.195);
     rim.block(v(0,-1.114-i*4.757,0),47.6-i*4.742,.478,12.195,gold,.512);
   }
   rim.block(v(0,-.672,0),49,1.317,13,oak,.16);
   rim.block(v(0,story*4.561,0),32,.78,5.571,brass,.44);
   for(let side of [-1,1]){
     const x=14.34*side;
     rim.cyl(v(x,story*2.32),1.013,story*4.672,oak,10,.216);
     for(let y=0;y<=45;y+=5)rim.cyl(v(x,y),1.176,.286,brass,10,.461);
   }
   land.props.put(overhead(rim.geometry()),base.p,1,base.yaw);
   for(const side of [-1,1]){
     spire(land,start+dir*3,side*24,-3*story,8,0,r);
     for(let i=0;i<5;i++){
       const pos=base.at(side*(36+i*6.451),-13.48,-dir*r(-4,2.8));
       land.folio(pos,base.yaw+r(-.359,.343),v(2.21,r(3.681,7.609),2.668),-.054*side);
     }
     yield;
     const x=side*(entrance?19.96:23.805);
     for(let j=0;j<3;j++){
       const pt=aisle(land,start+dir*(24+7.24*j),x,-14);
       land.folio(pt.p,pt.yaw-side*1.243,v(2.319,r(2.967,4.855),2.997),r(-.029,.06));
     }
     const s=start+dir*61;
     spire(land,s,side*28,-4*story,7,1,r,1.146);
     bridge(land,aisle(land,start,side*23).p,aisle(land,s,side*28,6.3).p);

     for(let i=0;i<6;i++){
       const q=aisle(land,start+dir*(52+i%3*41),side*r(44,74),r(-35,27));
       land.folio(q.p,r(-.66,.66),v(r(2,4),r(3,6),3.67),r(-.25,.25));
     }
     yield;
     for(let j=0;j<4;j++){
       const s=start+dir*(97+j*37.541),x=side*(j%2===0?47:28);
       spire(land,s,x,r(-53,-23),r.int(5,8),r.int(0,2),r,r(.842,1.25));
       if(j%2){
         const y=r(-2,19);
         bridge(land,aisle(land,s,x,y).p,aisle(land,s-dir*37.541,side*47,y+6.5).p);
       }
       yield;
     }
   }
   // The platform narrows into a freestanding bridge before the stars.
   const b=new Shape();
   for(let j=0;j<72;j+=2){
     const a=land.route.frame(start+j*dir),d=land.route.frame(start+(j+2)*dir);
     for(let side of [-1,1]){
       const at=(f,x,y)=>f.xyz(side*x,y,0);
       b.quad(at(a,0,-1.194),at(d,0,-1.194),at(d,5.126,-1.194),at(a,5.126,-1.194),oak,.138);
       b.quad(at(a,5.126,-1.194),at(d,5.126,-1.194),at(d,5.126,-2.2),at(a,5.126,-2.2),mahogany,.319);
       for(const y of [-1.163,.545])b.rod(at(a,5,y),at(d,5,y),.103,gold,6,.535);
       b.rod(at(a,5,-1.222),at(a,5,.542),.099,brass,6,.495);
       if(j%8===0){
         b.cyl(at(a,5,.121),.208,2.689,cedar,8,.42);
         const lamp=at(a,5,1.851);
         bulb(b,lamp,.407);
         halo(land,a.s,lamp,6.23,flame,.681);
       }
     }
   }
   b.mesh(land.view.surface,land.ground);
   yield;
 }
}
