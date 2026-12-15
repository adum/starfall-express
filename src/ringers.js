import {T,v,axisY,axisZ,axisX,place,turn,sin,cos,PI,TAU,min,max,abs,tint,hash,rng,exp,mix,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {model,section,mount,marine,iron,red,crimson,black,coal,brass,bronze,honey,foil,glow,paint,sky,steel,edge,rust,glaze,signs,flange,hot} from './wright.js';
export const radial=(x,z,a,r,y=0)=>v(x+r*sin(a),y,z+r*cos(a));
import {life} from './storm-score.js';
const tile=0x155960,ridge=0x39ada3,bellGold=0xffa528,ember=0xff7827,bronzeware=0xb95211,cream=0xfff6b5;
const polar=(a,r,y)=>radial(0,0,a,r,y);
export const towerHeight=16.6;

// A flared, hollow casting. The inside has its own lip and the clapper
// turns from a second hinge inside the crown when the main yoke rocks.
function bell(){
 const b=new Shape(),n=24;
 const profile=(r,y)=>Array.from({length:n},(_,j)=>polar(j*TAU/n,r,y));
 const ring=(y,a,h,r,c,f=.817)=>b.band(profile(a,y),profile(r,h),c,f);
 b.rod(v(0,-.756),v(),.332,black,10,.834,.427);
 b.rod(v(0,0,-2.387),v(0,0,2.387),.188,bronze,10,.724);
 b.hoop(v(0,-.45),axisZ,.475,.162,brass,12,5,.713);
 let last=-.544,r=.638;
 for(let [h,s,c] of [[-.839,.84,brass],[-1.095,1.19,honey],[-1.196,1.346,foil],[-1.432,1.374,bellGold],
                      [-1.548,1.366,bronzeware],[-1.692,1.432,foil],[-2.479,1.521,honey],[-3.039,1.736,bellGold],
                      [-3.308,1.925,brass],[-3.411,2.006,bronzeware],[-3.507,2.089,glow],[-3.741,2.362,bellGold],
                      [-3.851,2.401,foil],[-4.033,2.354,honey],[-4.036,2.156,bronzeware],[-3.647,1.817,bronze],[-3.,1.497,0x581f0c],[-1.341,1.14,coal],[-1.269,.02,coal]]){
   ring(last,r,h,s,c,c===glow?-.811:.792);
   last=h;r=s;
 }
 for(let j=0;j<14;j++){
   const a=TAU*j/14;
   let top=polar(a,1.443,-1.786),bottom=polar(a,1.772,-3.133),left=polar(a-.146,1.58,-2.48),right=polar(a+.146,1.58,-2.48);
   b.quad(top,left,bottom,right,bronzeware,.821);
   b.rod(polar(a,1.571,-2.675),polar(a,1.628,-2.288),.086,cream,4,-.855,.139);
 }
 return b;
}
function tongue(){
 const b=new Shape();
 b.rod(v(),v(0,-3.292),.124,iron,9,.698,.172);
 b.orb(v(0,-3.39),.412,.431,.412,brass,12,7,.836);
 b.cyl(v(0,-3.471),.434,.196,glow,10,-.98);
 b.rod(v(0,-3.63),v(0,-4.113),.189,honey,8,.7,.041);
 return b;
}

function belfry(kind){
 let b=new Shape(),coating=[tile,crimson,0x294192][kind],edge=[ridge,red,0x617cdd][kind];
 // Masonry and the octagonal gallery of lanterns.
 for(let [y,h,r,d,c,f] of [
   [-.33,.68,4.991,4.49,iron,.46],[.35,.116,4.592,4.613,honey,.784],[.466,.431,4.326,4.248,glaze,.687],
   [.897,1.174,4.173,3.862,coal,.46],[2.071,.545,4.396,4.889,coating,.524],
   [2.616,.193,4.981,4.993,brass,.71],[2.809,.346,4.922,4.582,black,.712],[3.155,.142,4.416,4.352,edge,.711]
 ])section(b,0,y,0,h,r,c,10,f,d);
 for(let j=0;j<10;j++){
   let a=TAU*j/10;
   b.block(polar(a,3.973,1.492),1.688,.957,.133,glow,-.93,a);
   b.block(polar(a,4.081,1.492),.101,1.101,.136,bronze,.711,a);
   b.rod(polar(a+.314,3.886,.891),polar(a+.314,3.862,2.049),.158,honey,6,.66,.114);
 }
 // Twin bent frames leave the casting silhouetted against the sky.
 for(let z of [-2.05,2.05]){
   for(let x of [-3.391,3.391]){
     let s=Math.sign(x);
     b.block(v(x,6.777,z),.624,7.294,.641,coating,.678);
     b.block(v(x,6.698,z+Math.sign(z)*.337),.145,6.687,.12,honey,.706);
     b.bar(v(x,8.467,z),v(x-s*1.827,10.104,z),.262,.246,honey,.683);
     b.bar(v(x-s*.09,8.236,z),v(x-s*1.028,9.906,z),.147,.183,brass,.761);
     for(let [y,w,h,c] of [[3.51,1.043,.564,bronze],[3.898,.978,.155,brass],[4.362,.786,.684,glow],[4.814,.914,.204,honey],
                              [8.526,.847,.137,brass],[9.353,.76,.342,honey],[9.866,.891,.392,bronze]]){
       b.block(v(x,y,z),w,h,w,c,c===glow?-.972:.693);
     }
   }
   b.block(v(0,10.163,z),8.41,.614,.566,coating,.711);
   b.block(v(0,9.863,z),8.579,.111,.689,brass,.802);
   flange(b,v(0,9.281,z-.314),.718,.627,bronze,12);
   flange(b,v(0,9.281,z-.413),.492,.823,brass,12);
   flange(b,v(0,9.281,z-.471),.353,.971,glow,10);
   b.block(v(0,9.923,z),.712,1.138,.434,black,.656);
 }
 for(let x of [-3.391,3.391]){
   b.block(v(x,9.782,0),.786,.317,5.21,bronze,.687);
   for(let s of signs)b.bar(v(x,8.12,2.1*s),v(x,9.726,.437*s),.276,.224,brass,.687);
   b.block(v(x,3.766,0),.669,1.183,4.373,coating,.62);
 }
 // A weather cap with kicked eaves and a second, smaller tier.
 for(let [y,r,d,h,c] of [
   [10.178,5.014,5.728,.544,black],[10.722,5.743,5.778,.136,brass],[10.858,5.779,4.864,.233,edge],
   [11.091,4.864,2.48,.853,coating],[11.944,2.48,1.734,.716,coating],[12.66,1.865,1.756,.23,brass],
   [12.89,1.384,1.257,.776,glow],[13.666,2.418,2.466,.123,brass],[13.789,2.467,1.197,.562,coating],
   [14.351,1.197,.356,.875,edge],[15.226,.326,.142,.875,bronze]
 ])b.cyl(v(0,y+h*.5),r,h,c,8,c===glow?-.97:.706,d,false);
 for(let j=0;j<8;j++){
   let a=TAU*j/8-PI*.5;
   const q=polar(a,5.781,10.96),w=polar(a,2.469,11.996);
   b.rod(q,w,.14,brass,5,.789,.081);
   b.rod(w,polar(a,1.698,12.707),.084,brass,5,.736,.071);
   b.rod(q,polar(a,6.12,11.373),.226,brass,6,.63,.038);
   b.rod(polar(a,1.283,12.874),polar(a,1.276,13.786),.143,bronze,6,.726);
   if(j%2===1){
     const lamp=place(q,0,-1.002,0);
     b.rod(q,lamp,.07,honey,5,.556);
     b.cyl(lamp,.251,.682,glow,6,-.992,.314);
     b.cyl(place(lamp,0,-.438,0),.046,.214,ember,6,.651,.281);
   }
 }
 b.orb(v(0,15.759),.339,.406,.339,glow,10,6,-.898);
 b.rod(v(0,15.784),v(0,towerHeight),.186,foil,6,.789,.02);
 return b;
}
function returnSwing(t){
 return t<0||t>5.97?0:sin(4.62*t)*exp(-.572*t)*smooth(5.97,5.321,t);
}
export function ringingTower(land,site){
 const {p,yaw,scale,node}=site;
 const kind=(node.i+(node.kind?1:0))%3;
 model(land,'tower'+kind,()=>belfry(kind),p,scale,yaw,319,82);
 const hinge=place(p,0,9.271*scale,0);
 const mount=land.actor('cast-bell',bell,hinge,scale,yaw);
 const clapper=land.actor('tongue',tongue,v());mount.add(clapper);clapper.position.y=-1.261;
 const xy=(x,y,z)=>turn(v(x,y,z).multiplyScalar(scale),yaw).add(p);
 const eyes=[xy(0,9.279,2.614),xy(0,13.19,0),xy(-3.391,4.322,2.053),xy(3.391,4.322,2.053)];
 const knob=node.p;
 // Separate picking regions follow the three silhouettes without reaching
 // across the sky. Only the casting moves with its yoke.
 const tower=new T.Object3D();
 tower.position.copy(p);tower.scale.setScalar(scale);
 land.atmos.add(tower);
 const targets=[
   {node:tower,y:1.811,radius:4.248*scale},
   {node:mount,y:-2.57,radius:4.576*scale},
   {node:tower,y:10.766,radius:5.086*scale},
   {node:tower,y:14.514,radius:2.417*scale}
 ];
 const base=xy(0,1.464,3.738);
 land.updaters.push(({age:t,wave,s})=>{
   mount.visible=s-node.s<45&&node.s-s<232;
   if(!mount.visible)return;
   const dt=t-node.t;
   if(node.s-s<94&&node.s-s> -18)(land.view.keeperTarget??=[]).push(...targets);
   mount.rotation.z=.081*sin(2.579*t+node.i)+.845*returnSwing(dt)+.571*returnSwing(wave);
   clapper.rotation.z=-.564*returnSwing(dt-.172)-.471*returnSwing(wave-.169)+.087*cos(3.444*t);
   mount.rotation.x=.032*sin(.97*t+node.i);
 });
 land.flurries.push(({s,age:t,wave},lights)=>{
   if(!mount.visible)return;
   let fade=smooth(182,99,node.s-s);if(!fade)return;
   let flicker=(.653+.148*sin(2.84*t+node.i))*fade,dt=t-node.t;
   const pulse=life(dt-.104)+.68*life(wave-.126);
   for(let i=0;i<eyes.length;i++){
     const w=scale*(i<2?5.69:3.47);
     lights.add(eyes[i],w,w,0xff8d16,flicker*(.87+pulse),.491);
   }
   lights.add(base,11*scale,6.8*scale,0xff830e,(.436+.47*pulse)*fade,.177);
   lights.add(knob,5.581*scale,5.581*scale,0x7dfbff,(.714+pulse)*fade,.897);
   const lower=mount.localToWorld(v(0,-3.671,0));
   lights.add(lower,7.771*scale,6.812*scale,0xff991e,(.17+pulse*.497)*fade,.254);
   const jolt=dt<0||dt>1.36?wave:dt;
   if(jolt>=0&&jolt<1.373){
     const r=(2.15+jolt*8.33)*scale;
     for(let j=0;j<31;j++){
       let q=radial(hinge.x,hinge.z,j*TAU/31+.21*t,r,lower.y-1.753*jolt);
       lights.add(q,1.49*scale,1.461*scale,0xfdb942,.899*(1-smooth(.04,.881,jolt)),.135);
     }
   }
 });
}
