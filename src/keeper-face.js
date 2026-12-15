import {T,v,axisX,axisZ,sin,cos,mix,smooth,clamp,windowed,abs,PI,TAU,place,lerp,tint,blend} from './math.js';
import {Shape} from './shape.js';
import {snow,fleece,shade,polar,whisker,slate,ink,skin,rose,red,garnet,amber,brass,lemon,curl,tuft,star} from './keeper-craft.js';

// The keeper wears a pair of growth-ringed basalt horns, with a brass
// ferrule on each like the trim around the carriages.
function horns(b,k){
 const a=(x,y,z)=>v(k*x,y,z);
 const path=[a(1.821,1.042,-.204),a(2.388,1.242,-.14),a(2.96,1.564,-.06),
   a(3.267,2.086,0),a(3.397,2.628,.138),a(3.271,3.144,.316),a(3.012,3.566,.496),a(2.719,3.886,.536)];
 const radii=[.722,.754,.662,.542,.442,.312,.156,.008];
 const colors=[ink,0x103357,0x145887,0x2679a0,0x195683,0x10365d,0x18355b,ink];
 curl(b,path,radii,colors,.448,14,1);
 for(let i=1;i<=5;i++){
   const normal=path[i+1].clone().sub(path[i-1]).normalize();
   const gold=i===1||i===2;
   const p=path[i],R=radii[i];
   b.hoop(p,normal,R*(gold?1.018:.986),gold?.078:.042,gold?brass:0x132d55,14,5,.444);
   const q=p.clone().addScaledVector(normal,.086);
   b.hoop(q,normal,R*(gold?1.018:.969),gold?.086:.037,gold?amber:0x5dbae1,14,5,.432);
 }
 // Shell-pink ears and the tufts just ahead of them.
 tuft(b,a(2.082,.09,.008),a(2.981,-.237,.238),a(3.736,.422,.026),.657,polar,fleece,.734,11);
 tuft(b,a(2.39,.036,.386),a(2.849,-.072,.658),a(3.457,.292,.261),.333,0xf28580,rose,.544,9);
 if(k===1){
   b.hoop(a(2.976,-.619,.376),axisZ,.267,.074,amber,16,5,.562);
   star(b,a(2.976,-.984,.496),.308,lemon,amber,-.43);
 }
}
function mane(b){
 b.orb(v(0,.074,-.091),2.717,2.482,2.197,fleece,26,17,.023,true,.741);
 b.orb(v(0,-.671,.894),2.426,1.744,1.394,whisker,22,13,.012,true,.76);
 for(let k of [-1,1]){
   const a=(x,y,z)=>v(k*x,y,z);
   horns(b,k);
   tuft(b,a(1.58,1.64,-.21),a(2.69,1.028,-.03),a(3.02,.63,-.621),.64,shade,snow);
   tuft(b,a(2.072,.414,-.68),a(2.984,.154,-.482),a(3.242,-.861,-.807),.657,shade,fleece);
   tuft(b,a(2.014,-.341,-.495),a(2.982,-.679,-.412),a(3.282,-1.919,-.853),.828,shade,polar);
   tuft(b,a(1.948,-.821,.017),a(2.745,-1.226,.066),a(2.742,-2.322,-.047),.813,shade,whisker);
   tuft(b,a(1.983,.925,.812),a(2.782,.38,1.029),a(3.08,-.565,.697),.661,fleece,snow);
   tuft(b,a(1.978,.052,1.153),a(2.568,-.663,1.427),a(3.177,-1.28,1.1),.748,fleece,snow);
   tuft(b,a(1.854,-.593,1.197),a(2.72,-1.264,1.382),a(2.436,-2.083,1.161),.649,whisker,snow);
   tuft(b,a(1.58,-.997,1.144),a(2.072,-1.417,1.871),a(1.866,-2.466,1.193),.631,fleece,whisker);
   tuft(b,a(1.142,-1.036,1.618),a(1.625,-1.823,1.935),a(1.181,-2.634,1.421),.593,whisker,snow);
   tuft(b,a(.629,-1.21,1.729),a(.894,-1.963,2.166),a(.467,-2.719,1.703),.599,fleece,snow);
   tuft(b,a(1.808,.883,1.126),a(2.008,.101,1.697),a(2.53,-.242,1.713),.448,snow,fleece);
 }
 tuft(b,v(0,-1.444,1.724),v(.051,-2.184,2.119),v(-.127,-2.851,1.609),.664,fleece,snow);
 // Swept forelock and high crest.
 tuft(b,v(.481,1.634,-.924),v(.622,2.492,-.951),v(-.066,3.303,-1.078),.777,whisker,snow);
 tuft(b,v(-.311,1.626,-.366),v(-1.048,2.655,-.331),v(-1.727,2.902,-.62),.849,fleece,snow);
 tuft(b,v(.723,1.736,.114),v(1.473,2.61,.364),v(1.644,3.154,-.172),.879,fleece,snow);
 tuft(b,v(.13,1.964,.611),v(.225,3.263,.666),v(-.762,3.653,.07),.903,fleece,snow);
 tuft(b,v(-.671,1.786,.688),v(-1.24,2.581,1.171),v(-2.223,2.298,.359),.655,whisker,fleece);
 tuft(b,v(.717,1.814,.916),v(1.587,2.326,1.534),v(2.321,1.018,1.181),.688,fleece,snow);
 tuft(b,v(-.457,1.976,1.057),v(-1.163,2.253,1.674),v(-1.941,1.231,1.514),.837,fleece,snow);
 tuft(b,v(.314,2.091,1.108),v(.163,1.731,2.284),v(-.392,1.109,2.222),.665,fleece,snow);
}
function muzzle(b){
 b.orb(v(0,.057,1.611),2.071,1.638,.865,slate,24,16,.176);
 b.orb(v(0,-.552,1.928),1.82,1.098,.631,skin,24,12,.158,true,.748);
 for(let k of [-1,1]){
   const a=(x,y,z)=>v(k*x,y,z);
   b.orb(a(1.331,-.493,2.213),.432,.319,.15,0x529dc1,14,8,.184);
   b.orb(a(1.381,-.529,2.298),.304,.167,.121,rose,12,8,.13);
   for(let j=0;j<3;j++)b.orb(a(1.244+j*.135,-.507-.027*sin(j*1.3),2.419),.037,.04,.028,0xffdcc0,6,4,-.287);
   b.orb(a(.294,-.244,2.46),.475,.292,.163,0x65a7c5,12,8,.157);
 }
 b.orb(v(0,-.169,2.612),.572,.326,.313,ink,18,10,.438);
 b.orb(v(0,-.26,2.717),.382,.243,.223,ink,14,8,.368);
 b.orb(v(-.112,-.041,2.887),.201,.054,.031,0x9eefff,11,6,-.146);
}
function grin(b){
 const dark=0x351535;
 // A bowed open smile with a little pink tongue and two ivory canines.
 const upper=[],lower=[],pinkA=[],pinkB=[];
 for(let i=0;i<=22;i++){
   const x=(i-11)/11,f=1-x*x,depth=-x*x*.151;
   upper.push(v(1.076*x,.211-.184*f,depth));
   lower.push(v(1.076*x,.211-.811*f,depth));
   pinkA.push(v(.637*x,-.351+.087*f,.018+.011*f));
   pinkB.push(v(.637*x,-.333-.251*f,.027+.01*f));
 }
 b.band(lower,upper,dark,.042,false);
 b.band(pinkB,pinkA,0xff7481,.159,false);
 for(let k of [-1,1]){
   const a=(x,y,z)=>v(k*x,y,z);
   b.orb(a(1.041,.19,-.153),.099,.095,.089,ink,9,5,.122);
   curl(b,[a(.692,.125,-.065),a(.688,.023,-.04),a(.631,-.133,.01),a(.556,-.268,.059)],
     [.152,.166,.123,.016],[0xffe5a5,0xfff8ca,snow,snow],-.28,10,.642);
 }
}
function eye(b,k){
 b.orb(v(0,0,0),.617,.692,.228,ink,18,12,.704);
 b.orb(v(0,0,.057),.533,.58,.241,0xffd67a,16,11,.754);
 b.orb(v(-k*.039,.018,.14),.461,.521,.203,0xff8f1c,16,11,.754);
 b.orb(v(-k*.064,.077,.214),.396,.433,.183,0x110d29,16,11,.781);
 b.orb(v(-.181-k*.041,.255,.382),.141,.144,.047,0xfffaff,10,6,.853);
 b.orb(v(.102-k*.041,-.078,.4),.063,.063,.026,0xc0f4ff,8,5,.853);
}
function brow(b,k){
 const a=(x,y,z)=>v(k*x,y,z);
 curl(b,[a(-.566,-.063,-.011),a(-.291,.054,.014),a(.033,.089,.021),a(.442,.013,-.048),a(.757,-.242,-.156)],
  [.061,.156,.174,.134,.013],[whisker,snow,snow,whisker,polar],.056,9,1.062);
}
export function* keeperFace(part,parent){
 const h=part(parent);
 const hair=new Shape();
 mane(hair);muzzle(hair);
 part(h,hair);
 yield;
 const mouth=part(h,grin);mouth.position.set(0,-.807,2.585);
 const eyes=[],brows=[];
 for(let k of [-1,1]){
   const e=part(h,b=>eye(b,k));eyes.push(e);
   e.position.set(k*.858,.251,2.302);e.rotation.y=.167*k;
   const br=part(h,b=>brow(b,k));brows.push(br);
   br.position.set(k*.913,1.142,2.134);br.rotation.y=.186*k;
 }
 const express=(age,call,warm,wave,reply)=>{
   const shut=(windowed(7.56,7.652,7.696,7.819,age)+windowed(9.676,9.764,9.801,9.918,age)
     +windowed(11.621,11.693,11.747,11.885,age)+windowed(12.918,13,13.083,13.191,age));
   eyes[0].material.uniforms.blink.value=shut;
   mouth.scale.y=.326+.413*warm+.38*call+.142*wave+.136*reply;
   mouth.scale.x=.929+.05*warm+.088*wave+.043*reply-.083*call;
   for(let i=0;i<2;i++){
     const k=i*2-1;
     eyes[i].scale.y=(1-shut*.076)*(.897+.081*warm+.053*call);
     eyes[i].position.y=.21+.063*call+.031*sin(3.13*age);
     brows[i].rotation.z=k*(-.135+.12*wave+.16*call+.079*sin(3.78*age+i*.688));
     brows[i].position.y=1.048+.141*warm+.147*call+.048*sin(age*4+k*.65)-.173*shut+.081*reply;
   }
 };
 return {head:h,express};
}
