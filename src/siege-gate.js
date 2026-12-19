import {T,v,place,sin,cos,PI,smooth} from './math.js';
import {Shape} from './shape.js';
import {meadow} from './castle-line.js';
import {rams,gong,ramAt,ladders} from './siege-plan.js';
import {dark,beam,bronze,endgrain,cable,decking,flank} from './siege-timber.js';
import {iron,blue,azure,gold} from './castle-fabric.js';
import {rampart} from './castle-ward.js';
import {gateway} from './castle-stone.js';

const signs=[-1,1];

// A covered carriage with an open front and two suspended yokes.
function shelter(){
 const b=new Shape();
 decking(b,2.207,4.78,[-3.719,3.719],.852);
 for(const k of signs){
   for(const j of signs){
     const foot=v(k*2.207,1.18,3.727*j),top=v(k*1.981,5.352,3.727*j);
     b.bar(foot,top,.406,.46,beam);
     b.bar(place(foot,0,0,-1.854*j),place(top,0,-1.55,0),.274,.266,bronze);
     b.block(top,4.676,.425,.541,dark);
     b.block(foot,.588,.609,.849,iron,.291);
   }
   const a=v(0,6.73,-4.89),d=v(2.94*k,5.328,-4.89);
   b.quad(a,d,place(d,0,0,9.78),place(a,0,0,9.78),dark);
   for(let i=0;i<14;i++){
     const z=.6987*(i+.5);
     b.bar(place(a,0,.091,z),place(d,0,.09,z),.68,.147,i%4===0?azure:blue,.134);
   }
   for(let z of [.09,4.88,9.699])b.bar(place(a,0,.19,z),place(d,0,.19,z),.211,.184,gold,.31);
   b.block(v(k*2.836,5.369,0),.318,.349,10.056,beam);
   flank(b,2.816*k,4.586,0,2.561,1.704);
 }
 b.block(v(0,6.864,0),.359,.363,10.121,iron,.442);
 return b;
}

function head(){
 const b=new Shape();
 b.rod(v(0,0,-6.377),v(0,0,5.686),.824,bronze,12,.117,.704,false);
 for(let z of [-5.45,-3.47,-.67,1.54,3.51,5.328]){
   b.rod(v(0,0,z-.225),v(0,0,z+.225),.929,iron,12,.571);
   for(let j=0;j<8;j++)b.orb(v(.924*sin(j*PI/4),.924*cos(j*PI/4),z),.094,.094,.087,gold,5,3,.65);
 }
 for(let z of [-2.71,.217,2.757])b.rod(v(-2.67,-.16,z),v(2.67,-.16,z),.146,dark,7);
 // An iron ram's head with brass spiral horns and a broad striking face.
 b.orb(v(0,0,-6.886),1.114,1.102,1.302,0x526279,10,6,.622,false);
 b.rod(v(0,-.282,-7.266),v(0,-.394,-8.533),.879,iron,9,.565,.641);
 b.rod(v(0,-.394,-8.512),v(0,-.394,-8.642),.724,0x85879a,9,.721);
 for(let k of signs){
   b.orb(v(k*.759,.244,-7.625),.204,.207,.124,gold,7,5,.556);
   let p=v(k*.82,.695,-7.482);
   for(let i=1;i<19;i++){
     const a=i*.338,d=1.246-.042*i;
     const q=v(k*(1.134+.026*i),.189+d*cos(a),-6.735+d*sin(a));
     b.rod(p,q,.356-.013*i,i%3===0?bronze:gold,7,.412,.34-.013*i);p=q;
   }
 }
 return b;
}
function sallyPort(b,x){
 gateway(b,x,meadow,1.837,3.97,2.817,.913);
 for(let i=-5;i<=5;i++){
   const u=i*.5,h=3.964+Math.sqrt(2.815**2-u*u);
   b.block(v(x+u,meadow+h*.5,1.339),.482,h,.219,i%2?dark:beam);
 }
 for(let j=1;j<=4;j++)b.block(v(x,meadow+j*1.238,1.464),j<4?5.614:4.726,.245,.203,iron,.481);
}

export const towerZ=11.739,deckHeight=6.338;
function siegeTower(){
 const b=new Shape();
 decking(b,3.273,4.702,[-3.881,0,3.881],1.163);
 for(const k of signs){
   for(const j of signs)b.block(v(3.299*k,12.634,4.152*j),.541,22.915,.652,dark);
   for(let i=0;i<3;i++){
     const y=2.092+i*deckHeight;
     for(const j of signs)b.bar(v(3.397*k,y,4.227*j),v(3.397*k,y+6.341,-4.227*j),.311,.386,bronze);
     for(let j=0;j<8;j++){
       b.block(v(0,y+.724+j*.704,-4.119),7.571,.671,.367,j%3?beam:bronze);
       b.block(v(k*3.402,y+.719+j*.704,0),.284,.661,8.269,j%3?beam:bronze);
     }
     for(let j of signs)b.block(v(3.599*k,y+3.146,j*3.694),.327,6.356,.446,iron,.391);
   }
   b.block(v(k*3.697,22.516,0),.55,2.622,9.73,beam);
   for(let i=-2;i<=2;i++)b.block(v(k*3.682,24.48,1.984*i),.58,1.47,1.123,bronze);
   flank(b,k*3.991,16.416,0,4.786,7.454);
 }
 // The open back exposes the stairs. Each flight reverses direction
 // at a small landing, all the way up to the folding bridge.
 for(let i=0;i<=3;i++){
   const y=2.092+i*deckHeight,k=i%2?-1:1;
   b.block(v(0,y,-1.48),7.766,.544,6.747,beam);
   b.block(v(-2.409*k,y,3.363),2.873,.549,2.997,bronze);
   b.block(v(0,y-.365,4.473),7.72,.456,.329,dark);
   if(i===3)break;
   for(const z of [2.133,4.053]){
     b.bar(v(-2.312*k,y,z),v(2.312*k,y+deckHeight,z),.289,.231,endgrain);
   }
   for(let j=0;j<10;j++){
     const u=j/10;
     b.block(v((u-.5)*4.624*k,y+u*deckHeight,3.093),.719,.124,1.922,j%2?beam:bronze);
   }
 }
 return b;
}
function gangway(){
 const b=new Shape();
 for(let i=0;i<10;i++)b.block(v(0,0,-.712*(i+.5)),6.61,.379,.684,i%2?bronze:beam);
 for(let k of signs)b.block(v(3.181*k,0,-3.479),.321,.592,7.117,iron,.339);
 return b;
}

export const towers=[-45.5,46.59];
export const ramStroke=(t,i,plan)=>{
 const a=ramAt(t,i,plan);
 const back=smooth(.014,.443,a)*(1-smooth(gong-.371,gong,a));
 return {a,back,travel:3.07*back,height:.761*back*back};
};
export function* besiege({land,town,plan,flags,put,build,fx}){
 const b=new Shape(),gates=[],platforms=[];
 for(const [i,x] of rams.entries()){
   const size=i?.68:1,z=i?7.408:6.985,y=meadow+(i?.14:.381);
   if(i)sallyPort(b,x);
   const base=v(x,y,z+1.467*size);
   put('cover',shelter,base,size);
   const log=new T.Mesh(land.model('ram',head),land.view.surface);
   log.userData.mobile=true;log.scale.setScalar(size);town.add(log);
   flags.plant(x,y+6.76*size,z+3.689*size,3.28*size,3.58*size,false);
   const yokes=new T.Group();
   yokes.userData.mobile=true;town.add(yokes);
   const straps=new Shape();
   for(const k of signs)for(const d of [-2.71,2.757]){
     straps.rod(v(k*.831,0,d),v(k*.831,-3.02,d),.109,cable,6);
   }
   straps.mesh(land.view.surface,yokes);
   yokes.position.copy(base);yokes.scale.setScalar(size);
   yokes.position.y+=5.37*size;
   gates.push({log,yokes,y,z,x,size});
   yield;
 }
 const ladder=new Shape();
 for(const k of signs)ladder.bar(v(k*.916,0,0),v(k*.916,24.361,-8.18),.222,.231,beam);
 for(let j=0;j<32;j++){
   const h=j*.757;
   ladder.block(v(0,h,-8.18*h/24.361),2.135,.161,.221,j%2?bronze:endgrain);
 }
 for(let x of ladders){
   put('ladder',()=>ladder,v(x,meadow+.352,8.937));
   b.block(v(x,meadow-.108,8.237),4.55,.617,4.16,beam);
   for(let k of signs)b.block(v(x+1.494*k,meadow-3.117,8.873),.531,6.799,.527,dark);
   b.block(v(x,meadow-.041,15.117),2.368,.527,14.91,beam);
   for(let i=0;i<21;i++)b.block(v(x,meadow+.186,9+i*.674),2.813,.195,.599,i%3?bronze:endgrain);
 }
 yield;
 for(let i=0;i<2;i++){
   const x=towers[i];
   b.block(v(x,meadow-.33,13.511),9.97,.844,14.927,dark);
   for(let j=-5;j<=5;j++)b.block(v(x,meadow+.081,13.511+j*1.327),10.513,.257,1.294,bronze);
   put('siege tower',siegeTower,v(x,meadow+.199,towerZ));
   const drop=new T.Mesh(land.model('drop',gangway),land.view.surface);
   drop.userData.mobile=true;drop.position.set(x,rampart+.361,7.047);town.add(drop);
   flags.plant(x+3.117,rampart+3.634,14.564,5.317,5.769,false);
   platforms.push(drop);yield;
 }
 build(b);
 return t=>{
   for(let i=0;i<gates.length;i++){
     const {log,yokes,x,y,z,size}=gates[i],{a,travel,height}=ramStroke(t,i,plan);
     log.position.set(x,y+(2.488+height)*size,z+travel*size);
     yokes.rotation.x=Math.atan2(1.467-travel,2.882-height);
     if(a<.507)fx.crash(v(x,y+2.632*size,i?1.66:-1.02),a,i+50,false,.389*size);
   }
   for(let i=0;i<platforms.length;i++){
     const a=t-plan.bridges[i];
     platforms[i].rotation.x=1.478*smooth(1.47,0,a)+.094+(a>1.47?.081*Math.exp(-6*(a-1.47))*sin(21*(a-1.47)):0);
   }
 };
}
