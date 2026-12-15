import {v,place,max,abs,sin,cos,windowed,clamp,mix} from './math.js';
import {Shape} from './shape.js';
import {part,mount} from './wright.js';

// Maple's pieces are modeled around their pivots, including the two
// sets of eyelids, cheek ruffs and the alternating links in her tail.
const coal=0x25172a,black=0x151021,brown=0x482032,dark=0x592637,clay=0x93302c,
 fur=0xde3c15,apricot=0xff711b,orange=0xff9429,cream=0xfff4cf,light=0xfffff4,
 almond=0xf5bf81,rose=0xff8070,green=0x009579,jade=0x0ec4a1;
const put=(b,x,y,z,w,h,d,c,f=-.114)=>b.block(v(x,y,z),w,h,d,c,f);
const sides=[-1,1];

function seated(){
 const b=new Shape();
 put(b,0,3.94,-.56,7.317,6.99,5.913,clay);
 put(b,0,4.512,-1.176,8.438,4.453,5.398,fur);
 put(b,0,6.67,-.86,6.723,3.497,5.386,apricot);
 put(b,0,3.644,1.147,6.49,6.453,3.434,brown);
 put(b,0,3.841,2.443,4.856,5.262,1.334,coal);
 for(let k of sides){
   put(b,k*3.78,2.038,.836,3.303,3.958,5.426,dark);
   put(b,k*3.742,1.647,3.245,3.109,3.21,3.319,coal);
   put(b,k*3.742,1.324,4.817,1.57,1.113,.391,0x995155);
   for(let i of [-1,0,1])put(b,k*3.742+i*.826,2.314-.182*abs(i),4.917,.633,.642,.394,0xe99681);
 }
 // A teal station scarf, with the brass square on its knot.
 put(b,0,7.334,-.11,8.48,1.36,6.615,green);
 put(b,0,7.81,.096,8.122,.582,6.939,jade);
 put(b,-1.96,5.678,3.072,2.057,3.901,.977,green);
 put(b,-1.95,4.265,3.61,2.038,.402,.147,0xffce44);
 put(b,-1.131,7.123,3.548,2.046,1.673,1.316,jade);
 put(b,-1.112,7.193,4.202,1.078,1.067,.392,0xffba31,.416);
 put(b,-1.112,7.223,4.414,.466,.496,.14,light,-.703);
 return b;
}
function mask(){
 const b=new Shape();
 put(b,0,-.21,-.358,10.619,5.961,7.137,clay);
 put(b,0,.41,-.102,9.832,6.988,7.619,fur);
 put(b,0,.83,-.243,8.463,7.145,6.727,apricot);
 put(b,0,1.591,.225,8.692,4.357,7.56,apricot);
 put(b,0,3.869,-.029,5.417,1.592,5.667,orange);
 put(b,0,3.611,2.796,3.834,1.098,1.67,0xff8f22);
 put(b,0,-2.063,2.733,8.796,2.694,2.582,almond);
 put(b,0,-2.839,2.867,6.427,1.724,2.371,cream);
 for(let k of sides){
   // Cheeks turn the corner from the mask onto the sides of the head.
   put(b,k*4.822,-.784,.328,1.774,3.252,6.597,fur);
   put(b,k*4.511,-1.536,1.257,2.395,2.409,5.736,cream);
   put(b,k*5.647,-.985,1.296,1.497,1.079,4.817,light);
   put(b,k*5.986,-2.08,.502,1.381,.816,4.327,almond);
   put(b,k*3.731,.473,3.542,1.513,3.056,1.137,cream);
   put(b,k*4.67,-.013,3.328,.771,1.554,1.167,cream);
   put(b,k*2.886,-.669,3.896,1.861,3.382,.66,clay);
   put(b,k*3.531,-1.712,3.849,.881,1.213,.814,0xb23820);
   put(b,k*2.232,.054,3.983,1.784,2.318,.748,0xd4461c);
   put(b,k*2.145,2.243,4.117,1.571,.718,.421,cream);
   put(b,k*1.818,2.584,4.071,.996,.584,.445,cream);
   put(b,k*4.344,-1.234,4.146,1.077,.438,.171,rose);
   put(b,k*1.081,-1.791,4.479,1.663,1.423,1.605,cream);
   put(b,k*.956,-1.529,4.928,1.416,.983,.924,light);
 }
 put(b,0,-1.092,4.174,1.963,1.326,1.314,cream);
 put(b,0,-1.325,5.438,1.479,.766,.773,black);
 put(b,0,-1.767,5.382,.88,.677,.622,coal);
 put(b,-.287,-1.129,5.839,.468,.214,.076,0xc09995);
 put(b,0,-2.213,5.338,.228,.61,.129,brown);
 for(let k of sides)put(b,.363*k,-2.438,5.335,.677,.196,.184,brown);
 put(b,0,-2.799,4.264,2.279,.95,.788,coal);
 return b;
}
function ear(k){
 const b=new Shape();
 put(b,0,1.671,0,3.38,3.762,2.886,almond);
 put(b,0,1.784,.392,3.061,3.331,2.365,cream);
 put(b,k*.331,3.573,.034,2.65,1.721,2.293,cream);
 put(b,k*.4,4.501,.046,1.699,.923,1.604,light);
 put(b,0,1.656,1.626,2.337,2.153,.576,brown);
 put(b,k*.147,2.895,1.429,1.637,1.118,.533,brown);
 put(b,k*.067,1.386,1.961,1.689,1.173,.296,rose);
 put(b,k*.367,2.262,1.934,.817,.796,.232,0xe86953);
 put(b,-k*.592,.174,1.362,2.704,1.453,1.322,apricot);
 return b;
}
function eye(){
 const b=new Shape();
 put(b,0,0,0,1.379,1.699,.439,coal);
 put(b,0,.029,.191,1.132,1.875,.247,black);
 put(b,0,-.599,.336,1.087,.402,.08,0x77342e);
 put(b,-.261,.443,.412,.568,.552,.161,light,-.674);
 put(b,.291,-.323,.419,.261,.256,.149,cream,-.602);
 return b;
}
function arm(){
 const b=new Shape();
 put(b,0,1.419,-.114,2.438,3.291,2.486,brown);
 put(b,0,2.876,.135,2.34,2.217,2.282,coal);
 put(b,0,4.456,.37,3.175,2.955,2.419,coal);
 put(b,0,4.037,1.619,1.76,1.078,.285,0xc87370);
 put(b,0,4.43,1.61,1.17,.735,.304,rose);
 for(let j=-1;j<=1;j++){
   put(b,j*1.047,5.855-.287*abs(j),.472,.901,1.464,1.962,dark);
   put(b,j*1.044,5.482-.311*abs(j),1.615,.696,.747,.267,rose);
 }
 return b;
}
function love(){
 const b=new Shape();
 const rows=['01100110','11111111','11111111','01111110','00111100','00011000'];
 rows.forEach((s,i)=>{
   for(let j=0;j<s.length;j++)if(+s[j]){
     put(b,(j-3.5)*.57,(2.5-i)*.57,-.196,1.072,1.067,.651,0xfff2ae,-.771);
     put(b,(j-3.5)*.57,(2.5-i)*.57,0,.573,.573,.693,(i===1&&j===2)?0xffecd1:i>3?0xcc1046:0xff2749,-.824);
   }
 });
 return b;
}

export function maple(land){
 const {view}=land,mat=view.surface;
 const den=mount(land.ground,v(-21.6,-1.535,-245.287),.641,1.119);
 const trunk=part(den,seated(),mat),head=mount(den,v(0,11.585,.687));
 part(head,mask(),mat);
 const eyes=[],smiles=[],ears=[],paws=[],stripes=[];
 for(let k of sides){
   ears.push(part(head,ear(k),mat,v(k*3.938,2.454,-.427)));
   eyes.push(part(head,eye(),mat,v(k*2.255,.27,4.284)));
   let b=new Shape();
   put(b,0,0,0,1.31,.327,.431,coal);
   for(const s of sides)put(b,s*.647,-.296,-.038,.316,.49,.377,coal);
   smiles.push(part(head,b,mat,v(k*2.266,.479,4.447)));
   paws.push(part(den,arm(),mat,v(k*3.736,5.359,1.461)));
 }
 const mouth=new Shape();
 put(mouth,0,0,0,1.231,.537,.483,rose);
 const tongue=part(head,mouth,mat,v(0,-3.076,4.614));
 // The ringed tail curves behind the haunch then back towards the sun.
 let joint=mount(den,v(-3.086,1.777,-2.439));
 for(let j=0;j<9;j++){
   const b=new Shape(),w=3.27+.613*sin(j*.485);
   put(b,0,.76,0,w,2.041,w*.942,j%2?clay:j===8?cream:apricot);
   put(b,0,.814,0,w*.723,2.034,w*1.048,j%2?0xaf301d:j===8?almond:orange);
   const p=mount(joint,v(0,j?1.687:0,0));
   part(p,b,mat);stripes.push(p);joint=p;
 }
 const heart=part(den,love(),mat);
 const picks=[{node:head,radius:6.39},{node:trunk,y:4.206,radius:5.3},{node:paws[1],y:4,radius:2.7}];
 let beat=0;
 land.updaters.push(({age:t,s,wave})=>{
   den.visible=t>3.75&&t<17.35;
   if(!den.visible)return;
   if(t>9.1&&t<16.29)view.keeperTarget=picks;
   const hello=windowed(10.194,11.872,15.89,16.892,t);
   const waveBack=windowed(.089,.632,2.132,2.994,wave)*windowed(9.294,10.266,16.17,16.713,t);
   const automatic=windowed(11.71,12.5,14.71,15.61,t);
   const raised=max(waveBack,automatic);
   const wag=sin(7.81*t+.551)*raised;
   const breathe=sin(t*3.52);
   const look=land.route.at(s+4);
   const yaw=Math.atan2(look.x-den.position.x,look.z-den.position.z);
   const tracking=clamp(yaw-.641,-.557,.892);
   const beam=windowed(.584,.724,1.583,1.793,wave);
   trunk.scale.y=1+.0167*breathe;
   head.position.y=11.736+.172*breathe+hello*.45+.364*waveBack;
   head.rotation.order='YXZ';
   head.rotation.set(.115+.064*cos(3.67*t)+.079*hello+.156*waveBack*sin(wave*7.291),
     mix(-.21,tracking,hello),.08*sin(3.039*t)+.118*raised-.245*waveBack);
   const blink=max(windowed(11.819,11.882,11.967,12.051,t),windowed(14.327,14.397,14.474,14.565,t));
   for(let j=0;j<2;j++){
     let k=sides[j];
     ears[j].rotation.z=-k*(.177+.058*sin(5.9*t+j)+.153*waveBack+.064*sin(13*t)*raised);
     eyes[j].scale.y=1-.879*blink;
     smiles[j].visible=beam>.51;eyes[j].visible=!smiles[j].visible;
     const up=j?raised:waveBack*.589;
     const a=-k*(2.809-2.601*up+.395*wag*up);
     paws[j].position.set(k*(3.609+2.064*up),5.47+.127*breathe+up*.809,1.97+up*.827);
     paws[j].rotation.order='YXZ';
     paws[j].rotation.y=.124*k;paws[j].rotation.x=mix(-.591,.276+.276*waveBack,up);
     paws[j].rotation.z=a;
   }
   tongue.scale.y=.647+.531*hello+.532*waveBack;
   for(let j=0;j<stripes.length;j++){
     stripes[j].rotation.z=(j===0?1.486:j<4?-.148:j<7?-.372:-.274)+.056*sin(t*3.78-j*.734)+.037*wag;
     stripes[j].rotation.x=.036*sin(t*3.19-j*.918);
   }
   beat=windowed(.301,.781,1.96,2.541,wave)*waveBack;
   heart.visible=beat>.01;
   if(heart.visible){
     heart.position.set(11.622,14.968+1.874*wave,.673);
     heart.rotation.y=.13*tracking;heart.rotation.z=.148*sin(t*4.11);
     heart.scale.setScalar(beat*(1.226+.074*cos(t*12.111)));
   }
 });
 const pixel=v();
 land.motes.push(({age:t,wave},lights)=>{
   if(!den.visible||!heart.visible)return;
   den.updateWorldMatrix(true,false);
   pixel.copy(heart.position).applyMatrix4(den.matrixWorld);
   lights.add(pixel,11.37,11.37,0xff3844,.37*beat,.3);
   for(let j=0;j<11;j++){
     const a=j*5.1+t*.443,w=(3.62+wave*1.634)*beat;
     const p=place(pixel,w*cos(a),w*sin(a),.53*cos(a*3.4));
     lights.add(p,.621,2.468,0xffdd35,.91*beat,.72);
     lights.add(p,2.48,.549,0xfff573,.91*beat,.72);
   }
 });
}