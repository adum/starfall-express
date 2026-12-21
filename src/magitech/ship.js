import {v,axisX,axisZ,place,dir,lerp,sin,cos,PI,TAU,tint} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {plume,spindle,gem} from './ornament.js';
import {star,cable,arc,disk,bezier,cyan,ice,mint,cream,ivory,coral,brass,gold,copper,chestnut,sun} from './kit.js';

const red=0xd22240,scarlet=0xff4740,ink=0x20224b,pine=0x106681;

function gasbag(){
 const b=new Shape();
 const center=v(.389,1.743);
 // Alternating gores are inflated between the meridians of the net.
 const at=(i,j,piping=0)=>{
   const a=i*TAU/54,h=.5*PI*j/13;
   const r=(2.028+.143*sin(a*9)**2+piping)*cos(h);
   return place(center,4.321*sin(h),r*sin(a),r*cos(a));
 };
 for(let i=0;i<54;i++){
   for(let j=-13;j<13;j++){
     const seamed=i%3===0;
     const white=Math.floor(i/3)%3===0;
     const colour=Math.abs(j+.5)>10?gold:Math.abs(j+.5)<3.5?red:white?ivory:Math.floor(i/3)%2?red:scarlet;
     b.quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),tint(colour,.816+.182*sin((i+.5)*PI/3)),.239);
     if(seamed)b.rod(at(i,j,.053),at(i,j+1,.053),.046,gold,5,.686,.046,true,false);
   }
 }
 for(const j of [-10,-6,6,10]){
   b.hoop(at(0,j).setZ(0),axisX,2.177*cos(.5*PI*j/13),.069,brass,33,6,.58);
 }
 b.rod(v(4.331,1.743),v(4.821,1.743),.709,brass,12,.428,.186);
 b.rod(v(4.802,1.743),v(5.642,1.743),.183,gold,10,.538,.018);
 b.orb(v(5.514,1.743),.126,.149,.144,ice,11,6,-.994);
 const p=v(.389,1.741,2.201);
 b.rod(place(p,0,0,-.325),p,.946,brass,20,.611);
 disk(b,place(p,0,0,.013),.873,pine);
 arc(b,place(p,0,0,.034),.772,.027,cream);
 star(b,place(p,0,0,.059),.857,gold,8,-.262);
 star(b,place(p,0,0,.071),.643,sun,4,-.434);
 gem(b,place(p,0,0,.108),.206,ice);
 for(let i=-1;i<=1;i++){
   for(const k of [-1,1]){
     const p=v(.389+k*.951,1.725+i*.205,2.121);
     plume(b,[p,place(p,k*.687,.021,-.186),place(p,k*(1.821-.29*Math.abs(i)),.036,-.539)],.092,.056,gold,0);
   }
 }
 // Scalloped sling cables hold the gondola.
 for(const k of [-1,1]){
   for(let j=-2;j<=2;j++){
     const p=v(.439+j*1.396,.591,(1.856-.139*j*j)*k);
     const anchor=v(.439+1.15*j,-2.016,k*.836);
     b.rod(p,anchor,.043,brass,6,.421);
     b.orb(p,.116,.131,.106,cream,9,6,.619);
     if(j!==2){
       const q=v(.439+(j+1)*1.396,.591,(1.856-.139*(j+1)**2)*k);
       const line=[p,place(lerp(p,q,.5),0,-.775,.129*k),q];
       cable(b,Array.from({length:9},(_,i)=>bezier(line,i/8)),.046,gold,.541);
       b.orb(bezier(line,.5),.117,.154,.127,mint,9,6,-.848);
     }
   }
 }
 return b;
}
function gondola(){
 const b=new Shape();
 const keel=[[-3.39,-1.813,.17,.16],[-2.637,-2.292,.691,.696],
   [-1.663,-2.688,.874,1.053],[.621,-2.718,.918,1.163],[1.987,-2.511,.794,.948],
   [3.086,-2.106,.652,.73],[3.896,-1.398,.156,.196]];
 spindle(b,keel,(i,j,t)=>sin(t)<-.51?ink:sin(t)>.714?brass:pine,20);
 for(const k of [-1,1]){
   for(const y of [-.616,.341,.722]){
     const points=keel.map(([x,h,r,w])=>v(x,h+y*r,k*w*Math.sqrt(1-y*y)));
     cable(b,points,y===.722?.098:.056,gold,.541,7);
   }
   for(let i=-2;i<=3;i++){
     const p=v(i*.664,-2.681+(i>1?.147*(i-1):0),k*(1.182-.012*i*i));
     b.hoop(p,axisZ,.204,.043,gold,13,5,.592);
     b.rod(place(p,0,0,-.198*k),p,.177,i%2?sun:ice,12,-.886);
   }
   b.rod(v(-1.718,-1.991,k*.793),v(1.528,-1.991,k*.793),.067,gold,7,.482);
 }
 // Lit chart room, forward bridge and a telescope.
 b.block(v(-.287,-1.653),2.984,1.132,1.497,chestnut,.171);
 b.block(v(-.287,-1.073),3.267,.234,1.717,brass,.493);
 for(let i=0;i<5;i++)b.block(v(-1.46+.568*i,-1.524),.438,.572,1.523,i%2?cream:ice,-.766);
 for(const k of [-1,1]){
   b.block(v(1.228,-1.511,k*.348),.083,.58,.553,sun,-.747);
   b.cyl(v(-1.132,-.854,k*.576),.164,.731,copper,10,.356);
   b.cyl(v(-1.132,-.534,k*.576),.21,.178,gold,11,.627);
 }
 const base=v(1.767,-1.137),q=v(3.599,-.322);
 b.cyl(v(1.767,-1.641),.148,1.15,brass,10,.598);
 b.rod(base,q,.143,brass,12,.586,.362);
 for(const t of [.194,.531,.931]){
   b.hoop(lerp(base,q,t),dir(base,q),.172+t*.221,.062,gold,14,5,.577);
 }
 b.orb(q,.213,.328,.337,ice,12,9,-.662);
 b.rod(v(3.109,-2.164),v(5.262,-.878),.153,copper,9,.461,.061);
 b.orb(v(5.262,-.878),.141,.157,.156,sun,9,6,-.67);
 b.cyl(v(-.265,-3.587),.411,.267,gold,15,.49);
 b.orb(v(-.265,-3.883),.325,.337,.323,ice,13,8,-.716);
 return b;
}

function propeller(p,axis,rad){
 const b=new Shape(),end=p.clone().addScaledVector(axis,.197);
 b.rod(p.clone().addScaledVector(axis,-.197),end,.21,gold,10,.618,.283);
 b.orb(end,.187,.184,.18,ice,12,7,-.544);
 for(let i=0;i<4;i++){
   const a=i*PI/2;
   const q=(u,t)=>place(p,axis.z*u*rad*cos(a+t),u*rad*sin(a+t),axis.x*u*rad*cos(a+t));
   plume(b,[p,q(.673,-.318),q(1,0)],rad*.173,.107,i%2?gold:ivory,brass,axis,.533);
 }
 return b;
}
export function ship(){
 const fig=new Figure(0xffb12d);
 const main=new Shape();
 main.add(gasbag(),v());main.add(gondola(),v());
 const tail=v(-3.817,1.751);
 main.rod(tail,v(-4.424,1.751),.394,brass,14,.614,.233);
 const pivot=v(-4.544,-1.924,.528);
 main.rod(v(-2.647,-2.353),pivot,.134,copper,9,.516,.203);
 main.hoop(pivot,axisZ,1.244,.078,gold,24);
 main.hoop(pivot,axisZ,1.363,.034,cyan,24,5,-.375);
 const body=fig.part(main);
 const rotor=fig.part(propeller(pivot,axisZ,1.18),pivot,body);
 const screw=v(-4.424,1.751);
 const aft=fig.part(propeller(screw,axisX,1.853),screw,body);
 const pennant=new Shape(),mast=v(3.206,-1.42,1.021);
 pennant.rod(mast,place(mast,0,1.751,0),.044,gold,6,.57);
 pennant.orb(place(mast,0,1.789,0),.102,.112,.111,mint,9,6,-.74);
 const f=(x,y)=>place(mast,x,y,0);
 pennant.quad(f(0,1.628),f(-1.578,1.792),f(-1.177,1.43),f(0,1.082),red,.12);
 pennant.tri(f(0,1.082),f(-1.177,1.43),f(-1.474,1.009),coral,.107);
 star(pennant,place(mast,-.512,1.362,.016),.199,cream);
 const flag=fig.part(pennant,mast,body);
 const fins=[-1,1].map(k=>{
   const b=new Shape(),p=v(-2.501,.963,.674*k);
   for(let i=0;i<4;i++){
     const tip=v(-5.411+i*.632,3.437-i*.701,k*(1.751+.374*i));
     plume(b,[p,place(p,-.596,.976+.508*(1-i),1.496*k),tip],.35,.141,i%2?ivory:red,gold);
   }
   return fig.part(b,p,body);
 });
 fig.trail(body,screw,gold,1.071);
 fig.trail(body,pivot,ice,1.24);
 fig.trail(body,v(-.265,-3.883),ice,.571);
 fig.animate=({stride,hello,leave})=>{
   const t=stride*.849;
   fig.move(body,.238*cos(t)-.166*hello,.193*sin(t),.123*cos(t-.914)+.142*hello);
   fig.move(rotor,0,0,-fig.elapsed*9.778-hello*PI);
   fig.move(aft,0,fig.elapsed*11.783+leave*3,0);
   fig.move(flag,.544*sin(t*6.714),.096*cos(t*7),.056*sin(t*4.14));
   for(let i=0;i<2;i++)fig.move(fins[i],.122*sin(t*1.881),(i?1:-1)*(.259*cos(t*2.217)-.484*hello));
 };
 return fig;
}
