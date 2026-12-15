import {v,axisX,axisY,axisZ,TAU,PI,sin,cos,abs,min,max,dir,cross,lerp,blend,tint,rng,place,turn,mix,mod,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {column,slate,stone,peat,turf,fern,moss} from './basalt.js';
import {turfAt} from './cliffs.js';

const oil=0x111b29,gray=0x293744,cream=0xffedd4,white=0xfff8e1,poppy=0xe74216,amber=0xff8f15;
function puffin(){
 const b=new Shape();
 for(let k of [-1,1]){
   const x=.129*k;
   b.rod(v(x,.065,.038),v(x,.295,.02),.043,amber,7,.218);
   b.orb(v(x,.043,.066),.112,.053,.174,poppy,9,3,.257);
   for(let j=-1;j<=1;j++)b.rod(v(x,.046,.069),v(x+.078*j,.031,.249-.032*abs(j)),.037,amber,5,.233,.017);
 }
 b.orb(v(0,.502,-.06),.31,.418,.347,oil,12,8,.398);
 b.orb(v(0,.454,.043),.284,.346,.295,white,12,7,.268,true,.69);
 b.orb(v(0,.782,.034),.288,.158,.306,oil,11,6,.403);
 b.rod(v(0,.324,-.137),v(0,.285,-.571),.15,gray,7,.422,.04);
 return b;
}
function puffinHead(){
 const b=new Shape();
 b.orb(v(),.279,.286,.291,oil,14,9,.452);
 for(let k of [-1,1]){
   const q=(x,y,z)=>v(k*x,y,z);
   b.orb(q(.127,-.018,.099),.174,.204,.227,cream,12,7,.213);
   b.orb(q(.122,.018,.1),.166,.176,.225,white,10,6,.324);
   b.orb(q(.247,.043,.245),.058,.076,.049,poppy,10,5,.362);
   b.orb(q(.257,.047,.257),.045,.058,.043,oil,9,5,.48);
   b.orb(q(.269,.071,.289),.012,.015,.012,white,6,3,-.616);
   b.tri(q(.218,.067,.275),q(.252,.117,.189),q(.254,.061,.239),oil,.214);
   b.rod(q(.253,-.007,.243),q(.228,-.087,.277),.014,gray,6,.292,.002);
   b.orb(q(.158,-.064,.255),.076,.059,.076,amber,9,6,.27);
 }
 const beak=(x,y,h,z)=>[v(0,h,z),v(x,.001,z),v(.827*x,y,z),v(-.827*x,y,z),v(-x,.001,z)];
 const root=beak(.178,-.111,.131,.201),tip=beak(.049,-.091,-.048,.533);
 const section=t=>root.map((p,i)=>place(lerp(p,tip[i],t),0,i===0?.076*sin(PI*t):-.027*sin(PI*t),0));
 for(const [a,d,c] of [[0,.176,amber],[.176,.46,0x40627a],[.46,.538,0xffd340],[.538,.747,0xeb5917],[.747,.81,amber],[.81,1,poppy]])b.band(section(a),section(d),c,.373);
 b.cap(tip,0xad4017,.25);
 return b;
}
function feather(k){
 let b=new Shape();
 b.orb(v(k*.014,-.128,-.066),.087,.251,.191,gray,10,6,.386);
 for(let j=0;j<5;j++)b.rod(v(.04*k,-.136,.055-j*.059),v(.076*k,-.389-j*.034,-.172-j*.054),.071,j%2?oil:0x1f2832,7,.323,.013);
 return b;
}
function colony(land,r,s,k,x,level,size){
 const at=land.route.frame(s),foot=at.xyz(k*x);foot.y=at.p.y+level;
 let b=new Shape();
 const top=column(b,place(foot,0,-3.746,0),1.581,1.874,3.749,r,{rough:.186,lean:0});
 if(k<0){
   const stone=rng(8734+s+land.seed);
   const spur=at.xyz(-5.24,0);
   // The birds' grass ledge grows out of a stack all the way to the surf.
   for(let j=-2;j<=2;j++){
     const toe=place(spur,stone(-1.28,-.166),-14.21,j*1.13);
     const id=b.pos.length;
     column(b,toe,stone(1.383,2.615),stone(1.689,2.355),14.73-abs(j)*1.858,stone,
       {lean:stone(.442,.986),rough:.547,tilt:.144,spike:j?.482:0});
     for(let a=id;a<b.pos.length;a+=3){
       const q=land.route.atZ(b.pos[a+2]);
       b.pos[a]=min(b.pos[a],q.x-3.615);
       b.pos[a+1]=min(b.pos[a+1],foot.y-.261);
     }
   }
 }
 for(let j=0;j<top.length;j++){
   let a=top[j],c=top[(j+1)%top.length];
   b.tri(a,c,foot,turf,.19);
   let outside=place(a,0,-.068,0),end=place(c,0,-.068,0);
   b.quad(a,c,end,outside,peat,.142);
 }
 b.orb(place(foot,0,-.178,0),1.192,.223,1.29,0x7e843e,12,4,.112,false,.652);
 for(let j=0;j<43;j++){
   let a=TAU*r(),q=place(foot,r(.796,1.03)*cos(a),-.094,r(.856,1.09)*sin(a));
   b.tri(q,place(q,.079,0,0),place(q,r(.06,.246),r(.132,.468),.023),r.pick([turf,fern,moss]),.088);
 }
 b.mesh(land.view.terrain,land.ground).name='Nest ledge';
 for(let j=0;j<size;j++){
   const sc=r(1.116,1.251)*(j===2?.777:1);
   const center=place(foot,j===0?0:j===1?-.465:.434,.046,j===0?.188:j===1?-.542:-.546);
   const yaw=-k*(j===0?.267:1.189)+r(-.174,.174);
   let torso=land.actor('auk',puffin,center,sc,yaw),head=land.actor('auk mask',puffinHead,
     turn(v(0,.946*sc,.091*sc),yaw).add(center),sc,yaw);
   let right=land.actor('auk starboard',()=>feather(1),turn(v(.281*sc,.681*sc,-.017*sc),yaw).add(center),sc,yaw);
   let left=land.actor('auk port',()=>feather(-1),turn(v(-.281*sc,.681*sc,-.017*sc),yaw).add(center),sc,yaw);
   const phase=r(0,TAU);
   land.updaters.push(({age,s:d,wave})=>{
     const visible=(s-d)<99&&(s-d)>-27;
     torso.visible=head.visible=left.visible=right.visible=visible;
     if(!visible)return;
     const t=age*2.03+phase;
     head.rotation.y=yaw+.278*sin(t)-k*.661*smooth(24,-3,s-d);
     head.rotation.z=.193*cos(t*1.873);
     head.rotation.x=.143+.154*sin(2*t);
     const flutter=max(windowed(16,10,-1,-8,s-d),windowed(.07,.33,1.313,2.054,wave));
     const angle=.069+.048*sin(t)+(j?.181:1)*flutter*(1.121+.545*cos(16.16*age+phase));
     left.rotation.z=-angle;right.rotation.z=angle;
   });
 }
}

// A battered drystone boundary follows the uneven landward bank.
function cairn(r){
 const b=new Shape();
 const color=r.pick([slate,0x706154,0x847561,0x5a594e,0x645d57]);
 let low=[],high=[],lip=[];
 for(let j=0;j<7;j++){
   let a=j*TAU/7+.267;
   const p=v(.664*cos(a),r(-.633,-.402),.737*sin(a));
   low.push(p);
   high.push(place(p,r(-.091,.117),r(.741,.851),r(-.119,.096)));
   lip.push(v(p.x*.811,r(.409,.528),p.z*.847));
 }
 b.band(low,high,color,.201);b.band(high,lip,tint(color,1.17),.186);
 b.cap(lip,r()<.239?lichen:tint(color,1.286),.239);
 return b;
}
const lichen=0x8f8d57;
function* wall(land,r,a,d){
 const pt=s=>turfAt(land.route,s,8.818+.527*sin(.27*s));
 for(let j=0;j<5;j++){
   for(let s=a+r(0,.632);s<d;){
     let w=r(.499,1.037),h=.31;
     if(j===4)w*=.548;
     if(.58*sin(.53*s)+.36*sin(s*1.007)+r(.328,.622)>-.849+.17*j&&s+(j-2)*.72<d){
       const kind=r.int(0,7),loc=place(pt(s),r(-.104,.111),-.124+.271*j,0);
       if(j===4)loc.y+=.061;
       land.put('wind wall'+kind,()=>cairn(r),loc,v(.819-.073*j,j===4?r(.388,.612):.353,w),r(-.288,.256),r(-.174,.132));
     }
     s+=w;
   }
   yield;
 }
}
// Wind-pruned thorn. The fine branches bend away from the water.
function thorn(seed){
 const b=new Shape(),r=rng(seed);
 const trunk=[v(0,-.51,0),v(.287,.47,-.037),v(.272,1.343,-.114),v(.678,2.147,-.237),v(1.482,2.61,-.334),v(2.494,2.93,-.223)];
 const wood=0x49372c;
 for(let i=0;i<trunk.length-1;i++){
   const p=trunk[i],q=trunk[i+1];
   b.rod(p,q,.336-.045*i,wood,8,.193,.288-.042*i,false);
   b.orb(q,.289-.042*i,.253-.028*i,.293-.042*i,wood,8,4,.155,false);
 }
 for(let j=0;j<12;j++){
   let base=trunk[r.int(2,4)],a=j*2.4167;
   let tip=place(base,.636+1.318*cos(a),r(.59,1.271)+.037*j,1.586*sin(a));
   let fork=lerp(base,tip,.56);fork.x-=.741;fork.y+=.232;
   let end=place(tip,r(.632,1.427),r(-.03,.539),r(-.527,.653));
   b.rod(base,fork,.152,wood,7,.134,.112,false);
   b.rod(fork,tip,.117,wood,7,.151,.067,false);
   b.rod(tip,end,.07,wood,6,.144,.032,false);
   b.rod(fork,place(tip,-.442,.637,-.411),.059,wood,5,.163,.032,false);
   for(let l=0;l<5;l++){
     let q=place(lerp(tip,end,l*.25),r(-.367,.426),r(-.091,.184),r(-.694,.627));
     const c=r.pick([0x55601e,0x67752b,0x69642c,0x8a762e,0x8c903b,0x535823]);
     b.orb(q,r(.463,.962),r(.237,.512),r(.331,.636),c,6,3,.13,false,.438);
     if(l%3===2){
       let fruit=place(q,-.38,-.227,.26);
       for(let n=0;n<5;n++)b.orb(place(fruit,r(-.134,.137),r(-.15,.09),r(-.15,.152)),.076,.089,.076,0xe05526,5,2,.269,false);
     }
   }
 }
 return b;
}
export function* croft(land){
 const r=rng(land.seed+9237);
 for(let [a,d] of [[-15,15],[75,121],[129,146],[216,241],[289,313],[379,416]]){
   yield* wall(land,r,a,d);
 }
 for(const [s,x,f] of [[6,9.54,.873],[90,9.76,1.301],[98,11,.781],[142,9.41,.962],[219,10.122,1.168],[268,10.36,.963],[276,11.8,.752],[310,8.85,1.188],[387,9.8,.917],[394,10.47,1.127]]){
   const p=turfAt(land.route,s,x),j=r.int(1,3);
   land.put('windthorn'+j,()=>thorn(524+j),p,f,r(-.778,.713));
   yield;
 }
 for(let a of [[15,1,6.198,1.366,2],[75,-1,5.149,1.447,2],[122,1,6.719,1.233,3],[225,1,6.327,1.506,2],[291,-1,5.38,.911,2],[384,1,6.344,1.229,3]]){
   colony(land,r,...a);yield;
 }
 for(let [k,g] of land.models)if(k.startsWith('wind wall')||k.startsWith('windthorn'))g.userData.cull=[0,land.view.tile?106:186];
}

