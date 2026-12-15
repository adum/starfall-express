import {T,v,axisX,axisY,axisZ,place,lerp,turn,mix,tint,rng,hash,sin,cos,abs,exp,PI,TAU,min,max,atan2,smooth,windowed} from './math.js';
import {Shape} from './shape.js';
import {model,mount,part,section,signs,black,coal,brass,honey,bronze,iron,chalk,glow,foil,glaze,red,crimson,hot,paint,sky,flange} from './wright.js';
const navy=0x0d1e37,white=0xfff2d3,suit=0xffb000,gold=0xffdb13,orange=0xfe6b0d;
const scarlet=0xe92515,berry=0x861736,wine=0x582339,ink=0x0a0c1a,water=0x0ab6d4;
const polar=(a,r,y)=>v(r*sin(a),y,r*cos(a));

// A borrowed umbrella, turned inside out. The seams follow bowed ribs and
// the eight scallops are sewn to the tips. Its handle doubles as a rudder.
function umbrella(){
 const b=new Shape();
 const tip=(i,u,t)=>{
   let dip=sin(PI*u);
   const r=(2.212-.169*dip)*t;
   let p=polar((i+u)*TAU/8,r,-1.143+t*t*.931-.263*dip*t);
   return p;
 };
 for(let i=0;i<8;i++){
   const dye=i%2?scarlet:0xf54921;
   for(let j=0;j<6;j++){
     let u=j/6,w=(j+1)/6;
     for(let k=0;k<5;k++){
       let t=k/5,g=(k+1)/5,c=k===4?berry:dye;
       b.quad(tip(i,u,t),tip(i,w,t),tip(i,w,g),tip(i,u,g),c,.376);
     }
     b.quad(tip(i,u,.884),tip(i,w,.884),tip(i,w,.955),tip(i,u,.955),chalk,-.101);
     let A=tip(i,u,1),B=tip(i,w,1);
     b.rod(A,B,.042,brass,5,.732);
   }
   for(let k=0;k<4;k++){
     let A=tip(i,0,k/4),B=tip(i,0,(k+1)/4);
     A.y-=.014;B.y-=.014;
     b.rod(A,B,.044,brass,6,.71);
   }
   const e=tip(i,0,1);
   b.orb(e,.097,.107,.096,glow,8,5,-.691);
   b.rod(v(0,-.591),tip(i,0,.779),.041,bronze,5,.463);
 }
 section(b,0,-1.278,0,.225,.295,brass,10,.692,.366);
 section(b,0,-1.679,0,.42,.051,bronze,10,.57,.196);
 b.orb(v(0,-1.699),.145,.181,.145,glow,8,5,-.995);
 b.rod(v(-.362,-.746,-.693),v(-1.188,1.609,-.633),.064,honey,8,.681);
 let last=v(-1.188,1.609,-.633);
 for(let i=1;i<=17;i++){
   const a=i/17*PI*1.254;
   let q=v(-1.482+.294*cos(a),1.609+.33*sin(a),-.633);
   b.rod(last,q,.081,i%3?bronze:brass,8,.756);
   last=q;
 }
 b.orb(last,.111,.113,.106,brass,8,5,.818);
 // Parcel and waterproof mail pouch
 b.block(v(.914,-.182,.116),.681,.585,.628,0x995632,.25,-.247);
 b.block(v(.934,-.021,.126),.716,.157,.691,bronze,.532,-.247);
 b.block(v(.866,-.033,.437),.252,.248,.09,brass,.686,-.247);
 b.block(v(-.922,-.192,.424),.914,.643,.447,white,.21,.14);
 b.bar(v(-1.317,.061,.729),v(-.908,-.251,.683),.026,.032,red,.29);
 b.bar(v(-.908,-.251,.683),v(-.45,.064,.606),.032,.036,red,.29);
 b.orb(v(-.924,-.217,.705),.123,.117,.032,crimson,8,5,.38);
 // A small screw takes power from a dynamo under the shaft.
 b.rod(v(-1.401,-.465,.06),v(-1.949,-.267,.016),.103,iron,8,.554);
 b.rod(v(-1.906,-.259,-.318),v(-1.906,-.259,.384),.186,brass,9,.671);
 return b;
}
function screw(){
 const b=new Shape();
 b.hoop(v(),axisZ,.622,.027,brass,24,5,.708);
 for(let j=0;j<3;j++){
   const a=j*TAU/3,p=(q,r,z=0)=>v(r*cos(a+q),r*sin(a+q),z);
   b.quad(p(0,.145),p(.25,.58,.077),p(.647,.489,-.04),p(.351,.164,-.057),paint,.638);
   b.rod(p(0,.115),p(.251,.578,.083),.035,brass,6,.697);
 }
 b.orb(v(0,0,.056),.177,.175,.165,glow,8,6,-.734);return b;
}
function body(){
 const b=new Shape();
 b.orb(v(0,.136),.641,.814,.634,suit,16,11,.373,true,.615);
 b.cyl(v(0,-.185),.731,.136,orange,16,.549,.693);
 b.cyl(v(0,-.27),.731,.081,navy,16,.297,.74);
 b.bar(v(0,-.173,.679),v(0,.623,.558),.067,.06,bronze,.48);
 for(let j=0;j<3;j++)b.orb(v(-.099,-.053+j*.217,.641),.063,.061,.037,foil,8,4,.558);
 for(let s of signs){
   b.orb(v(s*.385,-.332,.546),.267,.148,.367,orange,10,7,.307);
   b.orb(v(s*.34,.631,.426),.291,.132,.204,gold,10,6,.419);
 }
 b.hoop(v(0,.791),axisY,.572,.156,scarlet,18,7,.224);
 b.hoop(v(0,.727),axisY,.571,.061,white,18,5,.17);
 b.orb(v(-.55,.742,.32),.204,.22,.181,crimson,9,7,.334);
 return b;
}
function head(){
 const b=new Shape();
 b.orb(v(),.789,.789,.718,navy,18,13,.239,true,.721);
 for(let s of signs){
   b.orb(v(s*.248,-.119,.316),.421,.518,.398,white,15,10,.204);
   b.orb(v(s*.461,-.178,.623),.136,.073,.052,0xff724e,11,7,.126);
 }
 b.orb(v(0,-.287,.617),.42,.279,.137,white,15,10,.184);
 b.orb(v(0,-.2,.809),.282,.123,.304,orange,15,9,.353,true,.77);
 b.orb(v(0,-.147,.846),.29,.093,.308,0xffac11,16,8,.422);
 // Sou'wester with a turned-up rim and a pair of storm goggles.
 b.orb(v(0,.475,-.057),1.01,.136,.916,suit,20,7,.363);
 b.cyl(v(0,.463,-.076),.999,.116,orange,23,.412,1.017);
 b.cyl(v(0,.525,-.057),.997,.116,gold,23,.419,.831);
 b.orb(v(0,.57,-.06),.717,.458,.688,suit,18,11,.443);
 b.cyl(v(0,.669,-.051),.713,.167,bronze,20,.384,.699);
 for(let s of signs){
   const center=v(s*.286,.728,.611);
   b.orb(center,.252,.236,.111,honey,14,8,.742);
   b.hoop(place(center,0,0,.074),axisZ,.211,.04,foil,16,6,.783);
   b.orb(place(center,0,0,.089),.194,.192,.089,marineLens,12,7,.91);
   b.orb(place(center,-.061,.062,.171),.059,.05,.018,white,7,4,-.7);
 }
 b.rod(v(0,.731,.631),v(0,.731,.713),.071,brass,8,.774);
 b.orb(v(0,1.023,-.095),.112,.092,.112,orange,8,6,.461);
 return b;
}
const marineLens=0x0e4c75;
function eyes(){
 const b=new Shape();
 for(let s of signs){
   const p=v(s*.262,0,.706);
   b.orb(p,.096,.144,.075,ink,12,8,.542);
   b.orb(place(p,-.023,.056,.063),.036,.041,.017,white,8,5,-1);
   b.orb(place(p,.039,-.023,.07),.014,.02,.011,water,6,4,-.758);
 }
 return b;
}

function fin(){
 const b=new Shape();
 b.orb(v(.198,-.04,0),.33,.233,.262,suit,11,8,.458);
 b.rod(v(.361,-.034),v(.497,-.038),.251,orange,10,.43,.221);
 b.orb(v(.659,-.029,.026),.408,.16,.222,navy,12,8,.282);
 return b;
}
function ribbon(){
 const b=new Shape();
 const p=(x,y)=>v(-x,y,-.096*sin(x*4.36));
 for(let i=0;i<6;i++){
   b.quad(p(i*.141,-.134),p((i+1)*.141,-.134),p((i+1)*.141,.134),p(i*.141,.134),i===4?white:scarlet,.34);
 }
 return b;
}
function pilot(land){
 const mat=land.view.surface;
 const root=mount(land.atmos),basket=part(root,umbrella(),mat);
 const fan=part(basket,screw(),mat,v(-1.906,-.259,.427));
 const coat=part(basket,body(),mat);
 const face=part(coat,head(),mat,v(0,1.432,.067));
 const eyelids=part(face,eyes(),mat,v(0,.027));
 const flipper=part(coat,fin(),mat,v(.562,.493,.064));
 const other=part(coat,fin(),mat,v(-.549,.433,.032));other.rotation.y=PI;
 const scarf=part(coat,ribbon(),mat,v(-.479,.762,-.132));
 const tail=part(scarf,ribbon(),mat,v(-.844,0));
 return {root,basket,fan,coat,face,eyelids,flipper,other,scarf,tail};
}
export function courier(land){
 const p=pilot(land);
 const {view,route}=land,{root,basket,fan,coat,face,eyelids,flipper,other,scarf,tail}=p;
 const loc=v(),q=v(),faceNormal=v(),golden=v();
 const touch={node:coat,radius:1.821,y:.614};
 land.courier=p;
 land.updaters.push(({s,age:t,wave})=>{
   root.visible=t>=10.174&&t<=17.684;
   if(!root.visible)return;
   const frame=route.frame(s);
   const approach=1-smooth(10.302,12.592,t),away=smooth(15.212,17.663,t);
   const lift=windowed(11.792,12.764,14.227,15.612,t);
   const show=windowed(11.121,11.824,15.627,16.762,t);
   const reply=windowed(.029,.261,1.325,2.029,wave),call=windowed(12.333,12.962,13.548,14.159,t);
   const rainPush=sin(3.137*t)+.38*sin(5.971*t+.589);
   const aspect=view.camera.aspect;
   const narrow=smooth(1.612,.953,aspect);
   const dist=-5.852-.362*rainPush-4.731*approach-1.281*away+.643*reply;
   const h=4.326+.468*rainPush+.541*lift-19.64*approach+20.11*away+.72*reply;
   const z=-1.232+1.525*narrow-3.629*approach-7.347*away+.487*sin(2.165*t+.651);
   root.position.copy(frame.xyz(dist,h,z));
   faceNormal.subVectors(view.camera.position,root.position);
   root.rotation.y=atan2(faceNormal.x,faceNormal.z)-.193+.083*sin(t*3.77);
   root.scale.setScalar((1.174-.121*narrow)*(1-.259*approach-.092*away));
   basket.rotation.z=.139*sin(4.363*t)+.083*sin(6.418*t+.241)+.482*approach-.674*away-.227*reply;
   basket.rotation.x=.153+.107*sin(3.183*t+.818)+.219*reply;
   fan.rotation.z=-17.638*t-.428*sin(t*3.771)-4.365*away;
   coat.rotation.z=-.517*basket.rotation.z+.042*sin(t*6.391);
   coat.position.y=.021+.057*sin(5.471*t)+.18*reply;
   face.rotation.y=.434-.367*lift+.114*sin(4.273*t)+.348*reply;
   face.rotation.z=.113*sin(3.671*t)-.282*reply-.147*call-.192*away;
   face.rotation.x=.117*sin(t*4.873)+.171*reply*sin(9.15*wave);
   eyelids.scale.y=1-.911*max(windowed(11.608,11.674,11.709,11.771,t),windowed(13.892,13.967,14.017,14.092,t),windowed(.812,.885,.918,.969,wave));
   flipper.rotation.z=-.67+.417*show+.226*sin(t*4.51)+max(reply,call)*(1.19+.521*cos(12.753*t));
   flipper.rotation.y=-.327-.392*reply;
   other.rotation.z=-.894+.399*away-.341*reply+.142*sin(4.71*t);
   scarf.rotation.z=.324*sin(7.26*t)+.091;scarf.rotation.y=-.217+.073*sin(6.065*t);
   tail.rotation.z=.71*sin(t*7.26-2.22);tail.rotation.y=.239*sin(t*3.458);
   if(show>.26)(view.keeperTarget??=[]).push(touch);
 });
 land.flurries.push(({s,age:t,wave},lights)=>{
   if(!root.visible)return;
   basket.localToWorld(golden.set(0,-1.697,0));
   const k=windowed(.086,.27,1.212,1.865,wave);
   lights.add(golden,1.73,1.81,0xff890c,.861+.216*sin(7.341*t),.632);
   fan.localToWorld(loc.set(0,0,.167));
   lights.add(loc,1.37,1.37,0xff8c23,.699+.362*sin(12.31*t),.297);
   for(let i=0;i<32;i++){
     let a=(.963*t+i*.1727)%1;
     q.set(-1.913-.411*sin(14*i)-3.589*a,-.271+.754*sin(7.88*i+a*5.07)*a,.423+sin(i*1.139)*a*.902);
     basket.localToWorld(q);
     const r=.104+.083*sin(i*6.433);
     lights.add(q,r*1.266,r,0xff911d,(1-a)*.871,.477);
   }
   if(k>0)for(let j=0;j<37;j++){
     let a=TAU*j/37;
     const h=2.967+cos(a)*.567-.219*cos(a*2)-.081*cos(3*a)-.044*cos(4*a);
     const x=.716*sin(a)*sin(a)*sin(a);
     q.set(.725+x*k,h+.463*wave,.839);
     coat.localToWorld(q);
     lights.add(q,.278,.273,0xff2341,1.197*k,.621);
   }
 });
}
