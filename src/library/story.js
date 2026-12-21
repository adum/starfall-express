import {v,place,axisZ,TAU,PI,sin,cos,mod,smooth,mix,windowed,abs} from '../math.js';
import {Shape} from '../shape.js';
import {aisle,star,halo,brass,gold,lightGold,vellum,paper,peacock,glass,midnight} from './kit.js';
import {candle} from './light.js';
import {openBook} from './pages.js';
import {exhibit} from './display.js';

const roof=0x128984,berry=0xd72a54,stream=0x2ac9e6;
function turrets(kind){
 const b=new Shape(),c=[berry,roof,0x4d307a][kind];
 const walls=[0xffdea2,0xe9c187,0xe99871][kind];
 // Tint the folded facets separately. The torn-looking battlements,
 // printed windows and conical roofs belong to the same little cut-out.
 const rings=[[0,1.12,.375,1.061,gold],[.375,1.024,4.13,1.024,walls],
   [4.13,1.024,4.392,1.256,lightGold],[4.392,1.269,4.666,1.269,walls],
   [4.666,1.422,5.173,1.05,c],[5.173,1.019,6.764,.159,c],
   [6.764,.157,7.094,.046,gold]];
 for(const [a,r,d,h,col] of rings)b.cyl(v(0,(a+d)/2),r,d-a,col,10,.159,h,false);
 for(let i=0;i<10;i++){
   const t=(i+.5)*TAU/10;
   const pt=(r,y)=>v(r*sin(t),y,r*cos(t));
   b.block(pt(1.112,4.544),.298,.509,.355,walls,.124,t);
   if(i%2===1){
     for(const y of [1.487,3.41]){
       b.block(pt(.998,y),.342,.614,.083,midnight,.131,t);
       b.orb(pt(1.025,y+.302),.162,.189,.157,midnight,8,5,.116);
       b.block(pt(1.064,y),.18,.434,.064,lightGold,-.686,t);
       b.block(pt(1.063,y-.333),.422,.101,.221,brass,.252,t);
     }
   }
   b.rod(pt(1.347,4.699),pt(.103,6.961),.029,gold,5,.421);
 }
 b.orb(v(0,7.125),.137,.137,.137,lightGold,7,4,-.463);
 b.cyl(v(0,7.65),.037,1.052,gold,5,.417);
 b.tri(v(0,7.529),v(0,8.123),v(1.629,7.931,.129),kind===0?peacock:berry,.214);
 return b;
}

function fort(){
 const b=new Shape();
 b.block(v(0,1.313),8.732,2.533,.816,paper,.183);
 b.block(v(0,2.516),8.906,.191,1.021,gold,.35);
 for(let j=-6;j<=6;j++)b.block(v(j*.711,2.769),.427,.592,.783,vellum,.157);
 b.block(v(0,1.781,.236),3.237,3.648,1.348,0xffb682,.161);
 for(let k=-2;k<=2;k++)b.block(v(k*.715,3.708,.247),.43,.569,1.304,paper,.174);
 b.block(v(0,.931,.979),1.794,1.783,.118,midnight,.047);
 b.rod(v(0,1.75,.936),v(0,1.75,1.085),.895,midnight,18,.089);
 b.hoop(v(0,1.749,1.102),axisZ,.932,.091,gold,14,5,.43,0,PI);
 for(const k of [-1,1]){
   b.block(v(.937*k,.872,1.07),.167,1.812,.19,gold,.436);
   b.block(v(1.324*k,2.383,1.024),.421,1.373,.117,berry,.115);
   star(b,v(1.324*k,2.332,1.099),.166,lightGold);
 }
 star(b,v(0,3.112,1.055),.41,lightGold);
 return b;
}

export function unfold(s){
 return smooth(252,284,s);
}

// The river is a strip of blue paper pleated down the fore-edge,
// over the projecting lip of the plinth and finally onto the floor.
const folds=[[0,4.26,2.556],[.208,3.691,4.805],[.32,3.378,5.476],[.376,2.812,5.644],
 [.498,2.704,6.896],[.731,1.832,7.208],[1,.268,7.721]];
function waterfall(t,x){
 let i=1;
 while(i<folds.length-1&&t>folds[i][0])i++;
 const [u,y,z]=folds[i-1],[d,h,w]=folds[i],k=(t-u)/(d-u);
 return v(x*(1.061+.291*t)+.621*sin(1.986*t),mix(y,h,k),mix(z,w,k));
}
function ribbon(){
 const b=new Shape(),at=waterfall;
 for(let j=0;j<26;j++){
   const a=j/26,d=(j+1)/26;
   b.quad(at(a,-1),at(a,1),at(d,1),at(d,-1),j%2?0x198ccc:0x36cbe8,-.365);
   for(const x of [-1,-.738,.539,1]){
     const p=place(at(a,x),0,0,.03),q=place(at(d,x),0,0,.03);
     b.rod(p,q,.039,glass,5,-.573);
   }
 }
 for(let j=0;j<17;j++){
   const t=TAU*j/17;
   b.orb(v(.61+1.486*sin(t),.319,7.838+.716*cos(t)),.473,.215+.311*cos(t)**2,.49,0xbdeffa,7,4,-.493);
 }
 return b;
}

function castle(land){
 const a=aisle(land,301,12.753,0,-.604),{at,yaw}=a;
 const cast=land.cast,size=3.668;
 exhibit(land,a,size,peacock);
 const leaves=[-1,1].map(k=>cast.piece(()=>openBook(peacock,2,k)));
 const turretsByColor=[0,1,2].map(id=>cast.piece(()=>turrets(id),5));
 const front=cast.piece(fort),water=cast.piece(ribbon,1,false);
 const towers=[
   // Fold order, height, roof colour, page position.
   [0,1.615,1,0,-2.141],[.088,1.384,0,-2.492,-1.846],[.135,1.215,0,2.73,-1.827],
   [.181,1.161,2,-4.225,-.321],[.21,1.06,1,4.147,-.144],
   [.271,.825,1,-4.383,1.451],[.354,.836,0,4.368,1.314],
   [.32,.679,1,-1.81,.286],[.341,.661,2,1.661,.214]
 ];
 const root=cast.pose(a.p,yaw).clone();
 candle(land,a.s,at(0,10.94,4.041),0xffc083,14,.342);
 halo(land,a.s,at(0,11.13,-1),15.63,0xff7996,.395);
 cast.callbacks.push(({s,age,wave})=>{
   if(s<188||s>327)return;
   const t=unfold(s);
   const beat=windowed(.04,.308,.487,1.181,wave);
   for(let i=0;i<2;i++)cast.stamp(leaves[i],root,v(0,.743*size,0),0,size,.093,(i?1:-1)*1.27*(1-t));
   if(t<.14)return;
   for(const [delay,k,id,x,z] of towers){
     const f=smooth(.179+delay,.85+delay*.38,t);
     if(!f)continue;
     const y=3.589+1.061*sin(abs(x)*.422)-.124*z;
     const angle=(1-f)*(x>0?1:-1)*.197;
     const scale=k*f*(1+beat*.07);
     cast.stamp(turretsByColor[id],root,v(f*x,y,z),angle,v(scale,scale,scale),-1.211*(1-f),.102*(1-f));
   }
   const d=smooth(.384,.948,t);
   if(d>0)cast.stamp(front,root,v(0,4.165,1.557),0,v(d,1,1),1.393*(1-d));
   const g=smooth(.634,.982,t);
   if(g>0)cast.stamp(water,root,v(0,4.36*(1-g),0),0,v(g,g,1));
 });
 land.emitters.push(({s,age},lights)=>{
   const f=windowed(258,282,306,323,s);
   if(!f)return;
   for(let i=0;i<38;i++){
     const t=mod(age*.862+i*.618,1);
     const shift=waterfall(t,sin(i*4.86)*.831);
     const p=at(shift.x,shift.y+.116,shift.z+.109);
     lights.add(p,.786,.861,glass,f*.566,.449);
   }
   for(let i=0;i<33;i++){
     const t=mod(.559*age+i*.191,1),theta=i*2.354+age;
     const p=at(5.827*cos(theta),3.612+t*14.12,3.438*sin(theta));
     lights.add(p,1.413,1.413,lightGold,f*.907*sin(PI*t),1.24);
   }
 });
}

export function* story(land){
 castle(land);
 yield;
}
