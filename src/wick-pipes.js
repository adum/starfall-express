import {T,v,sin,cos,sqrt,axisX,axisY,axisZ,PI,TAU,min,max,lerp,place,mix,dir,cross,turn,tint,blend,rng,hash,smooth,mod} from './math.js';
import {outfalls} from './wick-route.js';
import {Shape} from './shape.js';
import {brass,gold,glass,green,teal,patina,black,iron,copper,oak,red,rust,coal,moss,stone,foam,water,W,zoneAt,zones,sides,polar,lantern,disc,bevel,valve,tube,moving,group} from './wick-iron.js';

function pipeTrio(){
 const b=new Shape();
 for(let [x,y,r,c] of [[0,0,.891,copper],[1.71,.36,.438,green],[1.91,-.586,.232,brass]]){
   b.rod(v(x,y,-6.002),v(x,y,6.002),r,c,16,.651);
   for(let z of [-3.952,2.048]){
     let p=v(x,y,z);
     if(x===0)bevel(b,p,axisZ,r,brass,iron,10);
     else b.rod(place(p,0,0,-.122),place(p,0,0,.122),r*1.28,iron,10,.59);
   }
   b.rod(v(x,y,-.267),v(x,y,.267),r+.062,brass,12,.588);
 }
 b.block(v(.71,1.21),3.88,.204,.295,iron,.625);
 b.bar(v(1.926,1.08),v(1.457,3.56),.171,.171,black,.28);
 b.bar(v(1.066,1.181),v(.113,3.019),.141,.141,iron,.31);
 return b;
}
function manifold(){
 const b=new Shape();
 for(let [x,r,k] of [[-2.94,.291,green],[0,.513,copper],[1.182,.283,green]]){
   b.rod(v(x,-.122,1.7),v(x,9.17,1.7),r,k,12,.616);
   for(let y of [.727,6.7])bevel(b,v(x,y,1.7),axisY,r,brass,iron,7);
   b.block(v(x,2.02,.814),.447,.184,1.637,iron,.413);
 }
 const bend=[];
 for(let j=0;j<=11;j++){
   const q=j*PI/11;
   bend.push(v(-1.47-cos(q)*1.468,9.165+sin(q)*1.47,1.7));
 }
 tube(b,bend,.367,copper,10);
 b.rod(v(0,3.1,1.571),v(0,3.1,2.679),.493,green,12,.625);
 bevel(b,v(0,3.1,2.39),axisZ,.498,brass,iron,9);
 b.add(valve(1.321),v(0,3.1,2.811));
 disc(b,.756,2.25,.39,brass,.547,24,v(0,5.472));
 disc(b,.641,2.469,.136,0xffe5a2,-.664,24,v(0,5.472));
 for(let i=0;i<11;i++){
   const p=v(0,5.472,2.555),a=PI*(1.125-1.25*i/10);
   b.bar(p.clone().add(polar(.414,a)),p.add(polar(.575,a)),.063,.052,i===10?red:iron,.28,axisZ);
 }
 b.bar(v(0,5.472,2.611),v(.301,5.854,2.611),.091,.073,red,.512,axisZ);
 return b;
}
function ladder(){
 const b=new Shape();
 for(let s of sides){
   const x=.642*s;
   b.cyl(v(x,5.6,.72),.07,11.2,brass,7,.693);
   for(let y of [1.13,8.73])b.rod(v(x,y,0),v(x,y,.75),.103,iron,6,.599);
 }
 for(let j=0;j<19;j++)b.rod(v(-.683,.364+j*.57,.72),v(.683,.364+j*.57,.72),.061,copper,7,.532);
 for(let y=3.91;y<11.06;y+=1.417)b.hoop(v(0,y,.72),axisY,.782,.04,iron,12,4,.57);
 return b;
}
function hatch(grille){
 const b=new Shape(),r=3.722;
 const p=v(0,1.837);
 // An iron inspection passage curves away into darkness. Recessed bars
 // carry a sliver of the pale green light from the next waterway.
 const at=(R,t,z)=>place(p,R*cos(t),R*sin(t),z);
 for(let s of sides){
   b.block(v(s*(r+.335),1.078,.541),.804,2.03,1.648,stone,.312);
   b.block(v(s*(r+.321),1.721,.661),1.154,.423,1.692,copper,.516);
 }
 b.block(v(0,.988,.177),2*r,1.755,.286,0x020913);
 for(let i=0;i<21;i++){
   const l=PI*i/21,q=PI*(i+1)/21,extra=i===10?.26:0;
   let edge=z=>[at(r-.061,l,z),at(r+.838+extra,l,z),at(r+.838+extra,q,z),at(r-.061,q,z)];
   const A=edge(-.103),B=edge(1.24+extra);
   let c=i===10?brass:i%2?0x9a6350:0xd49c72;
   b.band(A,B,c,.28);b.cap(B,c,.29);
   b.tri(v(0,p.y,.21),at(r,l,.21),at(r,q,.21),0x071523);
 }
 b.hoop(v(0,p.y,1.143),axisZ,r-.105,.126,iron,26,6,.564,0,PI);
 b.hoop(v(0,p.y,.478),axisZ,r-.255,.167,green,26,6,.653,0,PI);
 b.hoop(v(0,p.y,.357),axisZ,r-.458,.072,grille?0x21d5bb:glass,26,6,-.806,0,PI);
 b.block(v(0,2.264,.263),3.838,3.921,.08,grille?0x123843:0x38201d,-.531);
 for(let x=-6;x<=6;x++){
   let k=x*.511,y=p.y+sqrt(r*r-k*k);
   b.cyl(v(k,(y+.241)*.5,.918),.114,y-.23,iron,7,.62);
   if(!grille&&Math.abs(x)<4){
     b.block(v(k,2.737,.423),.312,2.441,.063,0xf39237,-.65);
   }
 }
 for(let y of [1.36,3.287]){
   b.block(v(0,y,1.095),y<2?7.436:6.81,.247,.151,black,.654);
   for(let s of sides)b.rod(v(s*2.801,y,1.076),v(s*2.801,y,1.243),.111,brass,6,.651);
 }
 return b;
}
export function spillway(){
 const b=new Shape();
 // Nested flanges leave an actual well behind the flowing water.
 const rim=(r,z)=>Array.from({length:32},(_,i)=>polar(r,i*TAU/32,z));
 for(let [a,z,c] of [[.27,4.14,0x217267],[.481,.926,iron],[1.138,1.311,brass],[3.687,4.313,copper],[4.09,4.272,iron]]){
   const r=a===.27?2.386:a<1?3.222:a<2?2.651:2.812;
   b.band(rim(r,a),rim(r,z),c,.532);
   b.band(rim(2.22,z),rim(r,z),c,.57);
 }
 disc(b,2.349,.157,.25,0x041216,.13,32);
 b.band(rim(2.229,.246),rim(2.229,4.261),0x172c30,.331);
 b.hoop(v(0,0,4.323),axisZ,2.337,.083,brass,32,6,.735);
 b.hoop(v(0,0,4.302),axisZ,2.789,.078,patina,32,5,.62);
 b.hoop(v(0,0,.423),axisZ,2.137,.113,0x40b29c,24,5,-.419);
 for(let i=0;i<16;i++){
   const t=i*TAU/16;
   b.rod(polar(2.576,t,4.201),polar(2.576,t,4.471),.138,gold,6,.676);
 }
 for(let i=-3;i<=3;i++){
   const x=i*.613,y=sqrt(2.24**2-x*x);
   b.rod(v(x,-y,2.72),v(x,y,2.72),.086,iron,8,.653);
 }
 return b;
}
export function waterfall(land,origin,yaw,scale,r){
 // A shallow torrent spreads as it pours over the lip. Its centre falls
 // ballistically, with the texture moving in the same direction as the flow.
 const b=new Shape(),uv=[],w=r(.876,1.027),h=origin.y-water;
 const world=(x,y,z)=>turn(v(x*scale,y,z*scale),yaw).add(origin);
 const range=r(3.029,4.859);
 const mesh=(j,k)=>{
   const f=j/19,a=k*TAU/23;
   const run=max(0,(f-.211)/.789);
   const top=mix(-1.25*scale,-h-.749,run*run);
   const rz=(.473-.179*run)*scale,rx=(1.662+.416*run)*w;
   const radial=1+.061*sin(9*a+f*1.39)+.052*sin(5*a);
   const along=dir(v(),v(0,(-h-.749+1.25*scale)*2*run,range*scale));
   const point=world(radial*rx*cos(a),top+radial*rz*along.z*sin(a),4.297+(f-.211)*range/.789-radial*rz*along.y*sin(a));
   const normal=turn(v(cos(a)/rx,along.z*sin(a)/rz,-along.y*sin(a)/rz).normalize(),yaw);
   return [point,normal];
 };
 for(let j=0;j<=19;j++)for(let i=0;i<=23;i++){
   let [p,n]=mesh(j,i),k=b.vert(p,n,foam);
   uv.push(i/23,j/19);
   if(i&&j)b.idx.push(k-25,k-1,k,k-25,k,k-24);
 }
 const g=b.geometry();
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const m=new T.Mesh(g,land.view.wickFX.jet);m.renderOrder=1;
 land.atmos.add(m);
 const foot=world(0,-h,4.297+range);
 land.commotion(foot,2.194*scale,1.8,yaw);
 land.halo(place(foot,0,.614,0),0x26ffcb,6.31,.289,.024);
}
function elbow(b,x,y,d,r,col,sign,s){
 const p=[];
 const side=s>0?1:-1;
 const length=16.744-Math.abs(x);
 for(let i=0;i<=10;i++){
   let a=i*PI/20;p.push(W(x+side*length*(1.-cos(a)),y,d+sign*3.091*sin(a)));
 }
 tube(b,p,r,col,12,.62);
 bevel(b,p[0],axisZ,r,brass,iron,7);
 b.rod(p[10],place(p[10],side*.569,0,0),1.21*r,iron,12,.594);
}
function crossing(R,H,s){
 const b=new Shape(),k=R>21?1.62:1,h=H+6.947;
 for(let [y,depth,r,c] of [[0,-1.42,.345,teal],[1.176,.069,.956,copper],[-.223,.551,.207,brass]]){
   const P=(x)=>v(x,h+y,depth);
   b.rod(P(-R*.92),P(R*.92),r,c,16,.637);
   for(let x=-R*.64;x<=R*.742;x+=7.718)bevel(b,P(x),axisX,r,brass,iron,9);
   if(c===copper){
     for(let x of [-6.82,6.82]){
       b.rod(P(x),place(P(x),0,0,1.613),.411,green,12,.561);
       b.add(valve(.852),place(P(x),0,0,1.854));
     }
   }
 }
 for(let x of [-7.68,0,7.68]){
   b.block(v(x,h-.711),.307,.297,4.16,iron,.54);
   for(let z of [-1.871,1.871])b.rod(v(x,h-.691,z),v(x,H+sqrt(R*R-x*x),z),.071,black,7,.649);
 }
 return b;
}
export function* plumbing(land){
 const rand=rng(land.seed+1588),entries=outfalls;
 for(let [a,b,R,H] of zones){
   for(let d=a;d<b;d+=12){
     for(let side of sides){
       const yaw=-side*PI*.5;
       let x=R*side,p=W(x,0,d+6),phase=mod((d+24)/12+(side>0?1:3),5);
       const key='flank '+R;
       const lane=d>=288&&d<360;
       if(d<372||d>=396)land.put('three mains',pipeTrio,W((R-(lane?4.86:2.346))*side,H+(lane?7.455:2.66),d+6),1,side===-1?0:PI);
       if(lane)continue;
       if(entries.find(q=>q[0]===d+6&&q[1]===side)){
         const scale=rand(.861,1.052)*(side<0&&d<71?(d<24?.711:.809):1.),y=rand(4.111,5.081);
         const angle=yaw*(.893+rand(-.031,.021));
         const center=W(x,y,d+6);
         land.put('outfall',spillway,center,scale,angle);
         waterfall(land,center,angle,scale,rand);
         yield;
       }else if(phase===0||phase===2){
         const grille=phase===2;
         land.put('inspection '+phase,()=>hatch(grille),p,1,yaw);
         land.halo(place(p,-side*1.071,2.281,0),grille?0x37f1be:0xff9135,5.35,.341,.033);
       }else if(phase===1||phase===4){
         land.put('manifold',manifold,p,1,yaw);
       }else{
         land.put('climb',ladder,p,1,yaw);
       }
     }
     if(d%24===0)yield;
   }
   yield;
 }
 const bent=new Shape();
 for(let s of sides){
   for(let [d,sign] of [[372,1],[396,-1],[408,1],[-24,-1]])for(let [dx,dy,r,c] of [[0,0,.891,copper],[1.71,.36,.438,green],[1.91,-.586,.232,brass]]){
     elbow(bent,(14.454-dx)*s,9.46+dy,d,r,c,sign,s);
   }
   for(let [d,sign] of [[288,1],[360,-1]])for(let [dx,dy,r,c] of [[0,0,.891,copper],[1.71,.36,.438,green],[1.91,-.586,.232,brass]]){
     let arc=Array.from({length:12},(_,j)=>{
       let t=j/11,a=t*t*(3-2*t);
       return W(s*(14.454-dx-2.514*a),9.46+dy+4.795*a,d+(t-.5)*sign*3.469);
     });
     tube(bent,arc,r,c,11,.607);
   }
   yield;
 }
 bent.mesh(land.view.surface,land.ground);
 for(let d of [11,72,115,216,278,324,396]){
   let [a,b,R,H]=zoneAt(d);
   land.put('across'+R,()=>crossing(R,H),W(0,0,d));yield;
 }
 for(let [name,r] of [['outfall',171],['manifold',118],['climb',110],['inspection 2',174],['inspection 0',174],['three mains',171]]){
   const geo=land.models.get(name);if(geo)geo.userData.cull=[0,r];
 }
 yield;
}
