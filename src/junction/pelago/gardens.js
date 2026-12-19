import {v,PI,cos,sin,place,blend,fract,smooth} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,steps,tube,leaf,pose} from '../form.js';
import {marine,ocean,turquoise,ice,lime,gold,coral,rose,berry} from '../kit.js';

function fronds(b,p,k){
 for(let i=0;i<6;i++){
   const h=k*(1.91+.718*sin(i*1.471));
   const a=i*2.4;
   const q=place(p,k*.853*sin(a),h,k*.876*cos(a));
   const fold=v(.347*cos(a),.196,-.39*sin(a));
   const w=v(.361*sin(a),.037,.38*cos(a));
   const stem=leaf(b,p,q,fold,w,0x0c4792,i%2?0x00d4b7:lime,-.327);
   if(i===0||i===2)tube(b,steps(7,stem),.049,turquoise,-.523,5);
 }
}
function organ(b,p,top,k){
 const q=place(p,k*.641,k*1.383,0);
 const tip=place(p,-.373*k,k*1.297,.044);
 b.rod(p,q,.171*k,berry,6,-.186,.134*k);
 b.rod(p,tip,.13*k,rose,6,-.369,.091*k);
 b.orb(q,.151*k,.186*k,.131*k,top,7,4,-.597);
 b.orb(tip,.134*k,.172*k,.123*k,coral,7,4,-.473);
}
function garden(){
 const b=new Shape();
 for(let j=0;j<19;j++){
   const a=j*2.398;
   const s=(j%6)*.084+.149;
   const p=v(2.774*sin(a),3.776,3.118*cos(a));
   b.orb(p,s,.431*s,s,blend(ocean,0x32b2ae,.5+.4*sin(j*2.75)),7,4,.466);
 }
 fronds(b,v(-2.437,3.797,1.2),1.36);
 fronds(b,v(-1.271,3.771,-2.27),1.224);
 fronds(b,v(.493,3.783,2.911),.628);
 organ(b,v(1.188,3.763,-2.665),gold,.885);
 organ(b,v(-1.83,3.763,2.511),ice,1.116);
 organ(b,v(-1.19,3.763,2.684),gold,.726);
 return b;
}

function fry(){
 const b=new Shape();
 b.orb(v(),.149,.204,.484,gold,8,5,-.529);
 for(const j of both){
   b.orb(v(.127*j,.051,.206),.054,.063,.071,marine,6,3,.38);
   b.tri(v(0,.04,-.236),v(0,.244*j,-.661),v(0,0,-.53),coral,-.637);
 }
 return b;
}

function air(){
 const b=new Shape();
 b.orb(v(),1,1,1,0x4cd9ff,7,4,-.348);
 b.orb(v(.312,.624,.707),.363,.337,.341,ice,6,3,-.898);
 return b;
}

// Two rising currents in each carriage. Bubble paths bend with the
// contour of the glass near the cap and vanish before recycling.
export function gardens(station,train){
 const {batch,drive,vehicles}=train;
 const opts={far:83,shadow:0,mirror:0};
 const bed=batch(garden(),vehicles-1,opts);
 const shoal=batch(fry(),(vehicles-1)*5,opts);
 const bubbles=batch(air(),(vehicles-1)*13,opts);
 drive(({index:i,m,p},{age:t})=>{
   if(!i||p.distanceToSquared(station.camera.position)>91*91)return;
   bed(m.clone().multiply(pose(v(),.24*sin(i*1.19))));
   const k=t+i*17.463;
   for(let j=0;j<13;j++){
     const u=fract(k*(.409-.006*j)+j*.371);
     const h=u*6.94+3.819;
     const a=(j%2?.182:2.917)+.165*sin(1.413*k+j*1.082+u*4.32);
     const r=.529+.369*sin(PI*u);
     const p=v(4.5*r*sin(a),h,5.96*r*cos(a));
     const fade=smooth(0,.126,u)*smooth(1,.793,u);
     const s=(.057+.069*fract(j*.755))*fade;
     if(s>.006)bubbles(m.clone().multiply(pose(p,0,0,0,s)));
   }
   for(let j=0;j<5;j++){
     const a=.931*k+.212*j;
     const r=1+.044*sin(j*7.89);
     const p=v(3.866*cos(a)*r,6.085+.61*sin(2.41*a+j*5.152),4.836*sin(a)*r);
     shoal(m.clone().multiply(pose(p,-a+.235*sin(11.71*t+j),.212*sin(j+3*k),0,.521+.236*sin(j*1.814))));
   }
 });
}
