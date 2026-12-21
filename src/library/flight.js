import {v,place,TAU,PI,cos,sin,mod,rng,max,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,mahogany,lightGold,gold,paper,vellum,ruby,peacock} from './kit.js';

// Hinged hardbacks are recognisably different from the little paper
// butterflies. A second pair of leaves lags behind the heavier covers.
function board(k,c){
 const b=new Shape();
 b.block(v(.611*k),1.238,.129,1.663,c,.114);
 b.block(v(.588*k,.142),1.134,.182,1.542,vellum,.087);
 b.block(v(.611*k,.238),1.187,.035,1.568,paper,-.073);
 for(const x of [.171,1.053])b.block(v(x*k,-.069),.042,.036,1.434,gold,.382);
 for(const z of [-.714,.714])b.block(v(k*.63,-.077,z),.903,.022,.051,gold,.474);
 b.block(v(.594*k,-.087),.369,.034,.379,gold,.36,.766);
 b.block(v(.59*k,.264,-.495),.713,.017,.131,ruby,.198);
 return b;
}
function leaf(k){
 const b=new Shape();
 const p=(x,z)=>v(k*x,.218+.116*sin(x*2.733),z);
 for(let i=0;i<6;i++){
   const l=i*.194,d=(i+1)*.194;
   b.quad(p(l,-.795),p(d,-.795),p(d,.795),p(l,.795),paper,-.145);
   if(!i||i===5)continue;
   for(let j=0;j<6;j++){
     const z=j*.189-.551;
     const pt=(x,u)=>place(p(x,u),0,.011,0);
     b.quad(pt(l,z),pt(d,z),pt(d,z+.048),pt(l,z+.048),j===0?ruby:0x92522e,.119);
   }
 }
 return b;
}

function spine(){
 const b=new Shape();
 b.rod(v(0,.05,-.846),v(0,.05,.846),.176,mahogany,8,.298);
 for(const z of [-.699,-.438,.438,.695])b.rod(v(0,.05,z),v(0,.05,z+.077),.189,gold,7,.49);
 b.quad(v(-.074,0,.598),v(.071,0,.598),v(.093,-.525,1.116),v(-.046,-.549,1.116),ruby,.163);
 return b;
}

export const flocks=[
 // Position of the flock, count, direction, height of the leading book
 [-40,7,-1,22],[25,11,1,13.06],[52,7,-1,15.8],
 [101,6,1,12.1],[151,7,-1,11.83],[213,4,1,19.65],
 [244,6,-1,14.17],[356,11,1,12.592],[385,6,-1,20.572],
 [429,13,1,13.2],[467,13,-1,19.61],[510,19,1,35.36]
];
const maxBooks=96;
export function* flight(land){
 const cast=land.cast,r=rng(land.seed+29232);
 const spines=cast.piece(spine,maxBooks,false);
 const boards=[];
 for(const c of [ruby,peacock,0x614199,0xdb7724]){
   boards.push([-1,1].map(k=>cast.piece(()=>board(k,c),maxBooks,false)));
   yield;
 }
 const leaves=[-1,1].map(k=>cast.piece(()=>leaf(k),maxBooks,false));
 const points=[];
 for(const [s,n,side,h] of flocks){
   for(let i=0;i<n;i++){
     const t=(i+.27)/n;
     const scale=r(.632,1.334)*(s>445?1.61:1);
     const x=side*(t-.5)*(s>438?36:22.5);
     const y=h+sin(t*PI*1.84)*1.451+r(-.69,1.623);
     const d=s+18*t-8+r(-2.139,2.139);
     points.push({s:d,mid:aisle(land,d),x,y,scale,side,id:r.int(0,3),phase:r(0,TAU)});
   }
 }
 const spawn=[];
 for(let j=0;j<12;j++)spawn.push({rho:r(0,TAU),k:r(.716,1.133),id:r.int(0,3)});
 const dust=[];
 const fly=(p,yaw,pitch,bank,k,theta,id)=>{
   const root=cast.pose(p,yaw,k,pitch,bank).clone();
   cast.put(spines,root);
   for(let i=0;i<2;i++){
     const dir=i?1:-1;
     cast.stamp(boards[id][i],root,v(),0,1,0,dir*(.282+.469*sin(theta)));
     cast.stamp(leaves[i],root,v(),0,1,0,dir*(.671+.413*sin(theta-.853)));
   }
   if(dust.length<50)dust.push(p);
 };
 cast.callbacks.push(({age,s,wave})=>{
   dust.length=0;
   const action=windowed(.057,.641,1.426,2.526,wave);
   for(const pt of points){
     if(s<pt.s-91||s>pt.s+38)continue;
     const {mid,x,y,side,scale,phase,id}=pt;
     const t=age+phase;
     const swing=side*2.474*sin(1.69*age+pt.s*.118);
     const p=mid.at(x+swing,y+1.059*sin(2.156*t)+action*2.47,2.469*cos(t*1.713));
     const fade=windowed(-91,-66,26,38,s-pt.s);
     fly(p,mid.yaw+.554*side+.163*sin(t),.751+.271*cos(4.263*t),.313*sin(3.43*t),scale*max(.012,fade),t*5.41,id);
   }
   if(!(wave>0&&wave<2.612)||s< -81||s>460)return;
   // A wave calls a flock from both sides. Start over the carts and
   // finish high over the train without crossing the passenger's face.
   for(let i=0;i<spawn.length;i++){
     const {rho,k,id}=spawn[i],t=(wave-.0332*i)*.515;
     if(t<=0||t>=1)continue;
     const display=windowed(138,166,325,347,s)+windowed(360,377,403,417,s);
     const pos=s+6.7+8.782*sin(rho)+12.71*t;
     const f=land.route.frame(pos);
     const side=i%2?1:-1;
     const x=side*(9.934-(4.729-4.017*display)*sin(t*PI)+2.61*sin(rho+5*t));
     const y=5.451+14.724*t+2.19*sin(rho+9*t)+display*3.124;
     const p=f.xyz(x,y,0);
     const scale=k*windowed(0,.142,.752,1,t)*(1-.413*display);
     fly(p,Math.atan2(-f.f.x,-f.f.z)+side*(t-1),.896-.163*sin(t*7),side*(t-.5),scale,rho+wave*7.13,id);
   }
 });
 land.emitters.push(({age,s},lights)=>{
   for(let j=0;j<dust.length;j++){
     const p=dust[j],d=p.distanceTo(land.view.u.eye.value);
     if(d>56)continue;
     const t=mod(.992*age+j*.41,1);
     lights.add(place(p,.711*sin(j),-.626-t,.149),.937,.937,lightGold,.826*(1-t),.83);
   }
   // Loose flakes of foil in the air pick out a shaft of lamplight.
   for(let i=0;i<126;i++){
     const p=mod(i*13.974,68.729);
     const u=mod(s+p,68.729);
     const f=windowed(0,5,41,68.729,u);
     if(f<.041)continue;
     const origin=land.route.frame(s-u+46);
     const q=origin.xyz(11.647*sin(i+age*.193),1.397+mod(i*11.367-age*.437,19.273));
     const l=.193+.187*cos(age*3+i);
     lights.add(q,l+.083,l+.083,i%3?lightGold:paper,f*.776,.511);
   }
 });
}
