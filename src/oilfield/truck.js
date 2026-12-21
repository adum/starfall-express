import {T,v,place,axisX,axisY,axisZ,tint,smooth,windowed,rng,mod,PI,TAU,cos,sin,abs} from '../math.js';
import {Shape} from '../shape.js';
import {levels,yard,steel,ink,blue,teal,gun,gold,chrome,wood,plank,brass,drum,badge,stencil,shadow} from './kit.js';
import {head} from './hands.js';

const red=0xc72e1e,ivory=0xffdf9d,coal=0x201c26;
const axles=[-5.86,-3.354,4.924];
function tire(){
 const b=new Shape();
 b.rod(v(-.529),v(.529),1.019,coal,16,.123);
 for(const k of [-1,1]){
   b.hoop(v(.393*k),axisX,.927,.196,ink,17,6,.213);
   b.rod(v(.525*k),v(.58*k),.768,ivory,15,.218);
   b.rod(v(.576*k),v(.621*k),.668,steel,15,.352);
   b.rod(v(.605*k),v(.733*k),.436,red,12,.437);
   b.orb(v(.693*k),.123,.261,.26,chrome,8,5,.634);
   for(let i=0;i<8;i++)b.orb(v(.629*k,.519*cos(i*PI/4),.519*sin(i*PI/4)),.063,.067,.067,brass,6,3,.64);
 }
 for(let i=0;i<20;i++){
   const a=TAU*i/20;
   b.box(v(0,1.072*cos(a),1.072*sin(a)),v(.407),v(0,.064*cos(a),.064*sin(a)),v(0,-.146*sin(a),.146*cos(a)),coal,.146);
 }
 return b;
}

function chassis(b,c){
 b.block(v(0,1.324,-.481),3.163,.772,14.954,steel,.452);
 b.block(v(0,1.947,-2.89),4.863,.482,10.158,c,.391);
 for(const z of axles)b.rod(v(-2.198,1.126,z),v(2.198,1.126,z),.264,gun,9,.339);
 for(const k of [-1,1]){
   b.block(v(k*2.319,.837,1.976),.949,.201,3.581,chrome,.428);
   b.rod(v(k*2.137,1.57,1.103),v(k*2.137,1.57,3.069),.537,gun,12,.633);
   for(let j=0;j<2;j++)b.hoop(v(k*2.137,1.57,1.441+j*1.287),axisZ,.532,.053,brass,12,4,.544);
   b.block(v(2.196*k,2.463,-4.672),1.447,.309,5.144,c,.354);
   b.block(v(2.21*k,1.553,-7.146),1.385,1.891,.228,ink,.246);
   // Half round front wheel arches, with a rolled painted lip.
   const at=(j,r,x)=>v(k*x,1.134+r*sin(j*PI/14),4.924+r*cos(j*PI/14));
   for(let j=0;j<14;j++){
     b.quad(at(j,1.387,1.029),at(j+1,1.387,1.029),at(j+1,1.387,2.816),at(j,1.387,2.816),c,.414);
     b.quad(at(j,1.28,2.817),at(j,1.393,2.817),at(j+1,1.393,2.817),at(j+1,1.28,2.817),ivory,.452);
   }
   b.hoop(v(k*2.781,1.134,4.924),axisX,1.349,.09,c,16,5,.53,0,PI);
   b.block(v(k*1.929,1.601,7.053),.246,1.114,.433,chrome,.603);
   b.orb(v(k*1.948,2.604,5.971),.576,.579,.894,c,12,7,.536);
   b.rod(v(k*1.948,2.612,6.506),v(k*1.948,2.612,6.879),.527,chrome,14,.669);
   b.orb(v(k*1.948,2.612,6.871),.398,.392,.157,0xffec91,11,6,-.866);
   b.orb(v(k*1.986,1.85,-7.993),.277,.179,.197,0xff3517,8,5,-.769);
 }
 for(const z of [-8.09,7.119])b.block(v(0,1.207,z),5.729,.644,.41,chrome,.615);
 b.block(v(0,1.296,7.364),1.078,.387,.084,0xf4a92e,.386);
 b.block(v(0,1.298,7.413),.824,.154,.02,ink,.183);
}

function cabin(b,c){
 b.block(v(0,2.621,1.419),4.79,2.061,3.759,c,.388);
 b.block(v(0,4.526,-.313),4.622,2.914,.428,c,.36);
 b.block(v(0,4.617,-.068),3.977,1.782,.093,coal,.277);
 b.block(v(0,3.569,1.294),4.933,.383,3.843,ivory,.36);
 b.block(v(0,3.73,1.539),4.488,.266,3.395,steel,.28);
 b.orb(v(0,5.956,1.426),2.716,.514,2.347,c,18,7,.392);
 b.block(v(0,5.889,1.43),4.939,.38,3.83,c,.484);
 b.block(v(0,5.706,3.111),4.981,.158,1.327,ivory,.415);
 for(let j=-2;j<=2;j++)b.orb(v(.969*j,6.151,2.935),.199,.139,.249,0xff9220,9,5,-.589);
 for(const k of [-1,1]){
   b.bar(v(k*2.278,3.537,3.123),v(k*2.221,5.978,2.792),.231,.261,c,.417);
   b.bar(v(k*2.278,3.537,.585),v(k*2.221,5.978,.585),.207,.218,c,.411);
   b.rod(v(k*2.226,4.019,2.976),v(k*3.021,4.752,2.667),.067,chrome,6,.561);
   b.rod(v(k*2.226,5.416,2.757),v(k*3.021,4.752,2.667),.067,chrome,6,.561);
   b.block(v(k*3.018,4.763,2.681),.376,.719,.178,gun,.524,.149*k);
   b.add(badge(),v(k*2.439,2.657,1.962),.611,k*PI/2);
   b.block(v(k*2.431,3.112,.627),.146,.108,.458,chrome,.622);
 }
 b.bar(v(0,3.418,3.123),v(0,5.979,2.791),.14,.169,chrome,.363);
 // Driver, bench seat and wheel are visible through the open cab.
 b.block(v(0,3.947,.598),3.996,.956,.619,ink,.18);
 b.orb(v(-1.022,3.804,1.683),.616,.628,.44,blue,10,5,.09);
 b.add(head(1),v(-1.029,4.718,1.749),.858,-.107);
 b.hoop(v(-1.017,4.084,2.717),v(0,.378,1),.576,.058,ink,14,4,.459);
 for(let k of [-1,1]){
   const hand=v(-1.022+k*.527,4.206,2.633);
   b.rod(v(-1.022+k*.443,3.887,1.699),hand,.22,blue,8,.187,.164);
   b.orb(hand,.201,.187,.178,gold,8,4,.259);
 }
 b.block(v(0,2.594,4.915),2.994,2.293,3.386,c,.378);
 b.rod(v(0,3.163,3.114),v(0,3.163,6.457),1.519,c,18,.486,1.269);
 b.orb(v(0,3.163,6.46),1.36,1.276,.311,c,16,8,.45);
 for(let i=0;i<7;i++)for(const k of [-1,1])b.block(v(k*1.504,3.023,3.569+i*.296),.086,.659,.092,ink,.183);
 b.block(v(0,2.878,6.723),2.566,2.383,.217,chrome,.554);
 b.block(v(0,2.876,6.851),2.306,2.168,.107,coal,.268);
 for(let j=-5;j<=5;j++)b.block(v(.198*j,2.861,6.952),.091,2.138,.086,chrome,.57);
 b.add(badge(),v(0,3.388,7.065),.509);
 b.rod(v(0,4.496,5.407),v(0,4.466,6.391),.083,chrome,7,.719);
}

function tanker(){
 const b=new Shape();
 chassis(b,red);cabin(b,red);
 b.rod(v(0,4.719,-7.133),v(0,4.719,-1.576),2.574,ivory,24,.39);
 for(let k of [-1,1]){
   const p=v(0,4.719,-4.351+k*2.791);
   b.orb(p,2.589,2.579,1.004,ivory,21,10,.43);
   b.hoop(p,axisZ,2.579,.111,red,23,5,.463);
   for(const y of [3.987,4.882]){
     const x=k*(y>4?2.582:2.468);
     b.block(v(x,y,-4.326),.104,y>4?.911:.222,6.136,red,.412);
   }
   b.add(badge(),v(k*2.659,4.817,-4.346),1.413,k*PI/2);
 }
 b.add(badge(),v(0,4.719,-8.165),1.282,PI);
 b.cyl(v(0,7.296,-4.252),.956,.401,red,14,.469);
 b.cyl(v(0,7.54,-4.252),1.014,.196,steel,14,.559);
 b.block(v(0,7.139,-4.281),2.412,.148,6.955,gun,.442);
 for(const k of [-1,1]){
   b.rod(v(.639*k,1.61,-8.273),v(.639*k,7.326,-8.273),.074,steel,6,.478);
   b.block(v(k*1.622,2.137,-7.719),1.074,.881,.431,red,.339);
 }
 for(let i=0;i<8;i++)b.rod(v(-.651,1.847+i*.762,-8.283),v(.651,1.847+i*.762,-8.283),.058,chrome,6,.429);
 return b;
}
function flatbed(){
 const b=new Shape();
 chassis(b,teal);cabin(b,teal);
 for(let j=0;j<8;j++)b.block(v(0,2.303,-1.027-.91*j),5.349,.296,.899,j%2?wood:plank,.129);
 for(const k of [-1,1]){
   for(let j=0;j<4;j++)b.block(v(2.617*k,3.231,-.767-2.379*j),.214,2.032,.204,steel,.469);
   for(let j=0;j<3;j++)b.block(v(2.551*k,2.611+.586*j,-4.104),.167,.467,7.691,j%2?plank:wood,.161);
   for(let j=0;j<3;j++)b.add(drum((j+(k>0?2:0))%4),v(k*.966,2.462,-1.584-2.004*j));
 }
 b.block(v(0,2.657,-7.783),5.37,.719,.189,gold,.299);
 stencil(b,v,0,2.331,-7.663,5.316,.64,8);
 return b;
}

const offset=9.518;
export const truckAt=t=>60.45-12.573*t;
function distant(tank){
 const b=new Shape(),c=tank?red:teal;
 b.block(v(0,1.472,-.461),3.953,1.027,15.222,steel);
 b.block(v(0,2.639,1.413),4.788,2.106,3.749,c);
 b.block(v(0,4.684,1.404),4.604,2.341,3.11,ink);
 b.block(v(0,5.988,1.446),4.998,.498,3.901,c);
 b.block(v(0,2.923,4.922),3.04,2.593,3.663,c);
 b.block(v(0,2.848,6.912),2.49,2.318,.291,gun);
 b.block(v(0,1.167,7.119),5.712,.646,.431,chrome,.624);
 for(const k of [-1,1])b.orb(v(k*1.948,2.611,6.873),.431,.431,.192,ivory,7,4,-.891);
 if(tank){
   b.rod(v(0,4.712,-7.613),v(0,4.712,-1.134),2.553,ivory,12,.438);
   b.cyl(v(0,7.248,-4.252),.93,.453,red,8,.431);
   for(let k of [-1,1])b.block(v(k*2.549,4.812,-4.382),.143,1.134,6.343,red,.332);
 }else{
   b.block(v(0,3.003,-4.073),5.15,1.922,7.664,wood);
   for(let k of [-1,1])for(let z of [-1.58,-3.57,-5.61])b.cyl(v(.99*k,4.122,z),.895,1.166,red,6);
 }
 return b;
}
function shade(){
 const b=new Shape();
 shadow(b,v(0,0,-.447),2.531,7.619,0x7f4535);
 for(const z of axles)for(const k of [-1,1])shadow(b,v(2.142*k,.009,z),.867,1.493,0x4c2c2a);
 return b;
}
function highway(land){
 const b=new Shape(),r=rng(land.seed+11869);
 const stones=[0x9e5f41,0xc88b58,0xb47951,0xdf9953];
 let prev;
 for(let j=-46;j<=87;j++){
   const s=-113+j*2.484;
   const {at}=yard(land,s,offset+smooth(-109,-224,s)*18.748);
   const row=[-4.393,-3.414,-2.636,-2.2,-1.63,0,1.63,2.2,2.636,3.414,4.393].map((x,i)=>{
     const n=abs(i-5);
     return at(x+r(-.046,.046)*(n>3?5:1),n===5?-.145:n===3?.016:.065,0);
   });
   if(prev)for(let i=0;i<row.length-1;i++){
     const n=abs(i-4.5);
     b.quad(prev[i],prev[i+1],row[i+1],row[i],tint(n===4.5?0xd89958:n===2.5?0xac6546:0xd7864b,r(.952,1.039)),.059,axisY);
   }
   prev=row;
   if(j%2)for(let i=0;i<6;i++){
     const a=r(.086,.293);
     b.orb(at(r.sign()*r(2.922,3.646),.053,r(-1.216,1.218)),a,.118,a*.727,r.pick(stones),5,3,.12,false);
   }
   if(j%5===0&&j>=0){
     const u=at(4.27,.632);
     b.cyl(u,.135,1.395,ivory,7,.147);
     b.cyl(place(u,0,.366,0),.147,.237,red,7,.153);
   }
 }
 b.mesh(land.view.surface,land.ground);
}

export function* convoy(land){
 const {cast}=land;
 highway(land);
 yield;
 const tank=levels(tanker(),distant(true),139),bed=levels(flatbed(),distant(false),139);
 const tireShape=new Shape();
 tireShape.rod(v(-.513),v(.513),1.114,ink,8,.102);
 const wheels=levels(tire(),tireShape,98);
 for(const [s,x,yaw,tanker] of [[-18,21.55,.457,true],[51,-21.263,.934,false],[117.6,23.37,-.674,false],[180,-18.987,-.35,true],
   [270.41,10.83,-.229,true],[323,21.878,-1.08,false],[399,23.899,-1.418,true],[424,-13.882,.667,false]]){
   const scale=tanker?.938:.882;
   const site=yard(land,s,x,0,yaw);
   for(const g of tanker?tank:bed)land.props.put(g,site.p,scale,site.yaw);
   land.put('wheelShade',shade,site.at(0,-.004),scale,site.yaw);
   for(const z of axles)for(let k of [-1,1]){
     for(const g of wheels)land.props.put(g,site.at(k*2.129*scale,1.123*scale,z*scale),scale,site.yaw);
   }
 }
 yield;
 const under=cast.piece(shade(),1,false),truck=cast.piece(tank[0]),tires=cast.piece(wheels[0],6);
 const base=new T.Matrix4(),lights=[v(),v()];
 const lead=new T.Object3D();
 land.atmos.add(lead);
 const target={node:lead,radius:3.916};
 cast.callbacks.push(({age:t,s})=>{
   const d=truckAt(t);
   if(d-s< -61||d-s>204)return;
   const {p,yaw}=yard(land,d,offset,.071);
   const heave=.047*sin(t*9.47)+.036*cos(t*17.43);
   base.copy(cast.pose(p,yaw,1));
   cast.stamp(under,base,v());
   cast.stamp(truck,base,v(0,heave),0,1,.0161*cos(t*7.51),heave*.249);
   for(const z of axles)for(let k of [-1,1]){
     cast.stamp(tires,base,v(k*2.129,1.113,z),0,1,-d/1.112);
   }
   lead.position.set(-1.029,4.718,1.749).applyMatrix4(base);
   land.targets.push(target);
   for(let j=0;j<2;j++)lights[j].set((j-.5)*3.896,2.656+heave,7.06).applyMatrix4(base);
 });
 land.emitters.push(({s,age:t,wave},light,dust)=>{
   const d=truckAt(t);
   const a=windowed(-52,-27,88,145,d-s);
   if(!a)return;
   const wink=windowed(0,.16,.311,.526,wave)+windowed(.55,.645,.79,1.063,wave);
   for(let j=0;j<2;j++)light.add(lights[j],3.151+wink*3.11,3.151+wink*3.11,0xffc759,a*(.639+1.417*wink),.236);
   for(let i=0;i<32;i++){
     const u=mod(t*.712+.367516*i,1);
     const width=3.061+u*6.279;
     const p=yard(land,d+5.59+17.133*u,offset+(i%2?2.159:-2.159)+u*sin(i*7.78)*2.48,u*2.181+.479+.423*sin(i)).p;
     dust.add(p,width,width*.747,0xe6924d,a*(1-u)*.613,2.417+.361*i,i+u);
   }
 });
}
