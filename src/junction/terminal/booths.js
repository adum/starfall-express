import {v,axisZ,PI,TAU,cos,sin,place,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,lathe,tile,pose,join,both} from '../form.js';
import {services,level} from '../map.js';
import {letters} from '../type.js';
import {ceramic,silver,marine,ink,ocean,iris,gold,honey,lemon,ice,lilac,cobalt,violet} from '../kit.js';

function number(b,p,id){
 const {color,body,number}=services[id];
 const n=id==='hive'?6:8;
 b.rod(place(p,0,0,-1.51),p,2.731,body,n,.419,2.61,false);
 b.rod(p,place(p,0,0,.25),2.537,color,n,-.716,2.423,false);
 b.rod(place(p,0,0,.249),place(p,0,0,.417),2.234,marine,n,.372,2.163,false);
 letters(b,(x,y)=>place(p,x,y,.464),'0'+number,1.929,ice,2);
}
function prism(b,origin,r,h,yaw,lean,c,tip){
 const q=new Shape();
 const pt=(i,r,y)=>v(r*cos(TAU*i/6),y,r*sin(TAU*i/6));
 for(let i=0;i<6;i++){
   const j=i+1,col=blend(c,tip,[.21,.81,.16,.44,.25,.59][i]);
   q.quad(pt(i,r*.54,0),pt(j,r*.54,0),pt(j,r,h*.664),pt(i,r,h*.664),c,.639,null,col);
   q.tri(pt(i,r,h*.664),pt(j,r,h*.664),v(-r*.181,h),blend(col,tip,i%2?.916:.237),.77);
   q.quad(pt(i,1.01*r,h*.661),pt(j,1.01*r,h*.661),pt(j,r,h*.68),pt(i,r,h*.68),tip,-.789);
 }
 join(b,q,pose(origin,yaw,0,lean));
}

// A crystal organ and its floating keystone above the Basalt terminus.
function basalt(){
 const b=new Shape();
 lathe(b,v(),[
   [0,4.211],[.273,4.499,iris],[.598,4.686,gold],[1.169,4.686,marine],
   [1.679,4.421,lilac,-.74],[2.263,4.42,cobalt],[2.672,4.203,ceramic],[3.006,.08,marine]
 ],10);
 b.cyl(v(0,4.413),2.453,4.638,marine,6,.68,2.728,false);
 for(let j=0;j<8;j++){
   const a=j*PI*.25;
   prism(b,v(sin(a)*2.77,2.78,cos(a)*2.77),1.329,4.723-2.512*cos(a)+1.19*sin(3.11*a),
     a,.227,violet,j%2?lilac:ice);
 }
 lathe(b,v(),[[5.891,2.326],[6.331,2.659,silver],[6.586,2.637,lilac,-.817],
   [7.379,.7,ocean],[7.427,.09,ice,-.906]],8);
 number(b,v(0,3.879,4.326),'march');
 return b;
}
function stone(){
 const b=new Shape();
 for(let j=0;j<6;j++){
   const at=(i,r,y)=>v(r*cos(i*PI/3),y,r*sin(i*PI/3));
   const p=at(j,1.812,-.411),q=at(j+1,1.812,-.411);
   b.tri(p,q,v(0,-2.446),j%2?cobalt:0x9446db,.747);
   b.tri(p,q,v(0,3.429),j%2?0x7957ff:lilac,.717);
   b.rod(p,q,.071,ice,5,-.97);
   b.rod(p,v(0,3.429),.053,lilac,5,-.781);
 }
 b.hoop(v(0,-.217),v(.57,1,.49),2.374,.098,honey,22,5,-.836);
 return b;
}

function cell(b,p,i){
 const c=i%3?honey:lemon;
 for(const [z,r,f,k] of [[0,1.676,marine,.47],[.18,1.587,gold,.62],[.24,1.335,ink,.53],[.389,1.261,c,-.713]]){
   b.rod(place(p,0,0,z-.316),place(p,0,0,z),r,f,6,k,r,false);
 }
 const q=place(p,0,-.079,.496);
 b.orb(q,.539,.746,.369,0xee7621,9,5,.671);
 b.orb(place(q,-.113,.287,.181),.309,.361,.169,lemon,7,4,-.741);
}

// A stop for the hanging cars, with a honeycomb of amber cells.
function apiary(){
 const b=new Shape();
 lathe(b,v(),[
   [0,3.741],[.978,4.276,ceramic],[1.323,4.221,marine],[1.484,4.138,lemon,-.677],
   [1.951,3.593,gold],[5.13,2.477,ocean],[5.961,3.725,gold],
   [6.318,3.871,lemon,-.746],[6.624,3.618,marine],[6.914,.093,silver]
 ],12);
 for(let i=0;i<6;i++){
   const a=PI*i/3;
   const p=v(3.147*sin(a+.524),8.954+3.147*cos(a+.524),2.431);
   cell(b,p,i);
 }
 for(const j of both){
   b.rod(v(1.27*j,6.156,-.236),v(2.196*j,11.742,1.76),.517,marine,8,.357,.247);
   b.rod(v(1.631*j,6.213,.039),v(2.591*j,11.884,1.761),.137,lemon,6,-.927);
 }
 cell(b,v(0,8.954,2.461),1);
 number(b,v(0,3.539,4.128),'hive');
 return b;
}

function endStop(){
 const b=new Shape();
 b.block(v(0,-1.391),7.66,1.791,6.821,ink,.542);
 b.block(v(0,-.479),7.42,.487,6.617,iris,.626);
 for(const j of both){
   b.bar(v(j*2.619,-1.011,2.68),v(j*2.619,2.13,-1.328),1.191,1.083,ceramic,.53);
   b.block(v(j*2.618,.841,-1.07),.989,2.913,1.367,marine,.631);
   b.rod(v(j*2.61,1.871,-.33),v(j*2.61,1.871,-3.469),.539,gold,14,.588);
   b.rod(v(j*2.61,1.871,-3.47),v(j*2.61,1.871,-3.879),.926,ink,14,.325);
 }
 tile(b,v(0,1.886,.696),6.971,2.337,.828,.642,ocean,.54);
 tile(b,v(0,1.888,.759),6.628,2.167,.211,.611,ink,.31);
 for(let i=-4;i<5;i++){
   const x=i*.624;
   b.bar(v(x-.346,1.241,.803),v(x+.346,2.531,.803),.276,.124,i%2?lilac:gold,-.836,axisZ);
 }
 return b;
}

export function* booths({model,batch,motion,lamp}){
 const a=point(-33.928,level,183.73),p=place(a,0,10.716,0);
 model('terminus',basalt,281,86,85)(a,1,.409);
 const gem=batch(stone(),1,{far:238,shadow:54,mirror:60});
 motion.push(({age:t})=>gem(pose(place(p,0,.516*sin(t*2.712),0),.965*t,0,.196*cos(t*1.833))));
 lamp(place(p,0,-2.483,0),lilac,7.563,.734,.423,196);
 model('end stop',endStop,219,87,73)(point(-22.8,0,170));
 const hive=model('honeycomb',apiary,344,93,79);
 hive(point(38.227,level,289.931),.927,-.616);
 hive(point(76.551,25.58,176.44),.677,-.571);
 hive(point(76.551,25.58,231.679),.677,-.96);
 lamp(point(36.741,9.452,287.417),honey,8.48,.484,.146,139);
 yield;
}
