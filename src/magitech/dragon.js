import {v,axisZ,TAU,place,dir,cross,lerp,sin,cos,clamp,blend} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {plume,gem,eyes,blink,ring} from './ornament.js';
import {cable,bezier,star,teal,gold,brass,ivory,cream,night} from './kit.js';

const moon={base:0x2374cb,light:0x32e8e9,low:0x46269e,hair:0x99ffed,gem:0xff5cad,ridge:0x7e65ff};
const sun={base:0xee3344,light:0xff9031,low:0x9c153e,hair:0xffdf6d,gem:0x03cade,ridge:0xff5532};

function antler(b,k){
 const path=[v(2.213,1.892,.522*k),v(1.828,2.796,.626*k),
   v(1.331,3.128,.792*k),v(.832,3.717,.924*k),v(.793,4.129,1.014*k)];
 if(k<0)for(let j=1;j<path.length;j++)path[j].x+=.269*j;
 for(let i=0;i<4;i++){
   const radius=.187-i*.035;
   b.orb(path[i],radius,radius,radius,gold,9,6,.576);
   b.rod(path[i],path[i+1],radius,gold,9,.584,radius*.748);
   if(i&&i<3){
     const tip=place(path[i],i===1?-.644:.077,i===1?.044:.721,.246*k);
     b.rod(path[i],tip,.117,gold,8,.529,.026);
   }
 }
 b.orb(path.at(-1),.092,.107,.091,cream,9,6,-.315);
 b.hoop(path[0],dir(path[0],path[1]),.241,.067,brass,15);
}

function head({base,light,low,hair,ridge,gem:stone}){
 const b=new Shape();
 b.orb(v(2.661,1.308),1.346,1.213,1.137,light,23,15,.212,true,.862);
 b.orb(v(2.526,1.827),1.267,.738,1.046,base,22,13,.194);
 b.orb(v(3.246,.908),1.183,.654,.965,ivory,20,12,.124);
 b.orb(v(3.909,1.108),.967,.497,.73,light,19,12,.169);
 b.orb(v(4.526,1.182),.587,.456,.757,base,18,11,.206);
 b.orb(v(3.877,.668),1.069,.179,.719,low,18,10,.183);
 for(const k of [-1,1]){
   antler(b,k);
   b.orb(v(4.753,1.477,.443*k),.158,.098,.162,night,11,7,.151);
   for(let i=0;i<2;i++){
     const p=v(4.473-.516*i,.797,.571*k);
     b.rod(p,place(p,.039,-.396+i*.063,.057*k),.136,ivory,8,.156,.026);
   }
   // Layered mane, a finned ear and a long painted eyebrow.
   for(let j=0;j<8;j++){
     const p=v(2.231,2.033-j*.212,k*(.829+.061*sin(.601*j)));
     const tip=place(p,-1.191-.619*sin(.519*j),1.173-.272*j,.093*k);
     plume(b,[p,place(p,-.544,.491-.153*j,.747*k),tip],.43,.196,j%3===0?ridge:j%3===1?hair:light,
       j%2?cream:gold);
   }
   const ear=v(2.404,1.736,.858*k);
   plume(b,[ear,place(ear,-.759,.324,.734*k),place(ear,-1.577,.974,.879*k)],.341,.196,low,gold);
   const brow=v(3.473,1.608,.812*k);
   plume(b,[brow,place(brow,-.491,.889,.512*k),place(brow,-1.556,.531,.188*k)],.21,.142,hair,ivory);
   b.orb(v(2.784,.896,1.069*k),.319,.129,.094,base,12,7,.174);
   const e=v(1.788,1.019,1.273*k);
   b.hoop(e,axisZ,.216,.051,gold,15);
   b.orb(place(e,0,-.224,0),.124,.167,.11,stone,9,6,-.492);
 }
 gem(b,v(3.436,2.124,.478),.206,stone);
 for(let i=0;i<3;i++){
   const p=v(2.718+i*.278,2.13,-.342);
   plume(b,[p,place(p,-.527,.945,-.113),place(p,-1.062,.866,-.27)],.258,.162,i%2?ridge:hair,gold);
 }
 return b;
}
function chin(colors){
 const b=new Shape();
 b.orb(v(3.826,.438),1.079,.312,.674,ivory,18,10,.115);
 for(let i=-2;i<=2;i++){
   const p=v(4.073,.271,i*.211);
   plume(b,[p,place(p,-.069,-.813,.167*i),place(p,-.807,-.989+.074*i,.383*i)],
     .226,.131,i%2?colors.hair:colors.ridge,cream);
 }
 return b;
}
function whisker({gem:stone},k){
 const b=new Shape();
 const path=[v(4.499,.937,.582*k),v(5.884,.968,1.544*k),
  v(6.123,-2.635,2.473*k),v(3.711,-2.603,2.12*k),v(4.263,-1.422,1.716*k)];
 const points=Array.from({length:29},(_,i)=>bezier(path,i/28));
 cable(b,points,.06,gold,.62,6);
 b.orb(points.at(-1),.131,.143,.123,stone,10,7,-.679);
 return b;
}

// The paper serpent is a sequence of tangent-matched cubic curves. Its
// ridges, plates and claws bend with the corresponding vertebrae.
const curve=[
 [v(2.442,1.28),v(.481,1.283),v(.901,-1.842),v(-.734,-1.842)],
 [v(-.734,-1.842),v(-2.6,-1.842),v(-1.954,1.432),v(-3.548,1.432)],
 [v(-3.548,1.432),v(-4.93,1.432),v(-4.248,-.736),v(-5.137,-1.335)]
];
function at(t){
 const slot=clamp(Math.floor(t*3),0,2);
 return bezier(curve[slot],3*t-slot);
}
function width(t){return .104+.763*(1-t)**.641}
function serpent(fig,root,{base,light,low,hair,ridge}){
 const bones=Array.from({length:10},(_,i)=>at(i*.102));
 const n=Shape.tile?12:20,steps=Shape.tile?51:72;
 return fig.spine(bones,root,(b,attach)=>{
   let prev;
   for(let j=0;j<=steps;j++){
     const t=j/steps;
     const p=at(t),axis=dir(at(t-.004),at(t+.004)),up=cross(axis,axisZ).normalize();
     const widthAt=width(t)*(j%4?.984:1.015);
     const ns=[],row=[];
     for(let k=0;k<n;k++){
       const a=k*TAU/n;
       const m=up.clone().multiplyScalar(cos(a)).addScaledVector(axisZ,sin(a));
       ns.push(m);row.push(p.clone().addScaledVector(m,widthAt));
     }
     const c=j%4===0?gold:blend(base,light,j%4*.261);
     prev=ring(b,prev,row,ns,c,.281);
     if(j>0&&j%4===1){
       const q=p.clone().addScaledVector(up,widthAt*.633);
       const tip=q.clone().addScaledVector(up,widthAt*.931).addScaledVector(axis,widthAt*1.118);
       plume(b,[q,q.clone().addScaledVector(up,widthAt),tip],widthAt*.308,widthAt*.137,
         j%8===1?hair:ridge,gold,axisZ,.214,7);
       const side=place(p,0,0,widthAt*.942),r=widthAt*.3;
       b.orb(side,r,r*.86,r*.262,low,9,5,.263);
       star(b,place(side,0,0,.317*r),r*.938,cream,4,-.27);
       const scale=p.clone().addScaledVector(up,-widthAt*.756);
       b.orb(scale,.333*widthAt,.326*widthAt,widthAt*.749,ivory,9,6,.129);
     }
     if(j===steps){
       for(let i=-2;i<=2;i++){
         const q=place(p,-.457-.161*i,-1.304+.411*i,.221*i);
         plume(b,[place(p,.438,.656,0),place(p,.704,-.934,.473*i),q],.372,.166,i%2?hair:ridge,cream);
       }
     }
     attach(9.804*t-.286);
   }
 });
}

function claw(colors,p,k,back){
 const b=new Shape();
 const q=place(p,back?-.654:.183,-.526,.796*k);
 const wrist=place(q,back?.463:1.055,-.764,.086*k);
 b.rod(p,q,.327,colors.base,11,.184,.222);
 b.orb(q,.25,.256,.244,colors.light,10,6,.156);
 b.rod(q,wrist,.229,colors.light,11,.237,.202);
 b.hoop(lerp(q,wrist,.698),dir(q,wrist),.221,.053,gold,12);
 b.orb(wrist,.316,.252,.278,colors.base,11,7,.154);
 for(let j=-1;j<=1;j++){
   const finger=place(wrist,.424,-.191*j,.198*j);
   b.rod(wrist,finger,.153,colors.light,7,.174,.097);
   b.rod(finger,place(finger,.129,-.171,0),.108,cream,7,.164,.017);
 }
 return b;
}

export function dragon({side}){
 const palette=side>0?sun:moon;
 const fig=new Figure(palette.light);
 const base=fig.part(new Shape());
 const spine=serpent(fig,base,palette);
 const face=fig.part(head(palette),at(0),base);
 const eye=eyes(fig,face,v(3.009,1.401,1.082),.452,teal,1.082);
 const jaw=fig.part(chin(palette),v(3.091,.667),face);
 const feelers=[-1,1].map(k=>fig.part(whisker(palette,k),v(4.522,.952,.643*k),face));
 const legs=[];
 for(const back of [true,false])for(const k of [-1,1]){
   const i=back?5:1;
   const p=place(at(i*.102),0,back?-.18:-.308,k*.356);
   legs.push(fig.part(claw(palette,p,k,back),p,spine[i]));
 }
 fig.trail(spine[9],v(-5.891,-2.639),palette.light,1.46);
 fig.trail(spine[9],v(-5.544,-3.461),palette.hair,.773);
 fig.trail(face,v(.891,2.719),palette.gem,.629);
 fig.animate=({age,stride,t,hello,leave})=>{
   const wave=t*4.249+side*.987;
   fig.move(base,.201*sin(wave*.661),.119*sin(wave),.084*cos(wave*.918),0,.282*sin(wave));
   for(let j=0;j<spine.length;j++){
     const a=wave-j*.79;
     fig.move(spine[j],.286*sin(a),.103*cos(a),.194*cos(a+.537));
   }
   fig.move(face,-.339-.536*hello-.202*cos(wave),.098*sin(wave),.09*cos(wave)+.071*hello);
   fig.move(eye,0,0,0,0,0,0,blink(age,side*.631+1.673));
   fig.move(jaw,0,0,-.083-.091*sin(wave)-.417*hello-.13*leave);
   for(let i=0;i<2;i++)fig.move(feelers[i],.445*cos(wave+i),.597*sin(wave-i),.224*cos(wave+i));
   for(let i=0;i<legs.length;i++)fig.move(legs[i],.229*sin(stride+i),0,.56*sin(wave+.94*i)+(i===3?.623*hello:0));
 };
 return fig;
}
