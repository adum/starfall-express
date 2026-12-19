import {v,place,PI,TAU,sin,mix} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,both,arc,tile,steps,terrace,tube} from '../form.js';
import {level,services} from '../map.js';
import {pearl,ceramic,silver,iris,marine,ink,ocean,dusk,gold,lemon,aqua,ice,turquoise} from '../kit.js';

const first=168,pitch=22.56,n=6;
const last=first+n*pitch;
const service=(side,z)=>side>0?z>246?'hive':'bloom':z>181?'march':'tide';

// Rounded ends and deep setbacks leave the passenger side of the hall
// open to the rails. The high-level route runs on the outside of the wall.
function hall(){
 const b=new Shape(),l=last-first;
 terrace(b,v(0,0),27.622,l+12.76,12.46,[
   [-7.196,2.871,marine],[-1.151,0,ocean],[.701,0,ceramic],[.891,.188,gold],
   [1.087,.391,silver],[1.19,.821,ocean],[12.692,.821,marine,.669],
   [13.081,.075,silver],[13.611,0,aqua,-.58],[16.271,0,dusk,.546],
   [16.881,.471,ink],[17.061,2.373,iris],[19.26,2.373,ocean,.697],
   [19.69,2.176,ceramic],[20.31,2.176,silver]
 ],9);
 // The express lift rail and the main observation terrace run in these
 // recesses. Leave enough room above to see the orbital trains pass.
 terrace(b,v(),32.92,l+22.13,15.93,[
   [8.712,4.213,marine],[8.932,2.982,gold],[9.971,.842,iris],
   [10.311,.043,ceramic],[10.689,.043,pearl],[10.89,.189,marine],
   [11.65,.09,ocean],[11.834,0,turquoise,-.845]
 ]);
 terrace(b,v(),39.171,l+18.83,17.891,[
   [14.437,3.87,marine],[14.78,3.03,silver],[15.37,2.067,pearl],
   [15.711,.06,marine],[16.013,.043,gold],[16.368,.074,ceramic],
   [16.49,.51,silver],[16.734,1.204,ice,-.86],[17.191,3.674,marine]
 ]);
 return b;
}

// Each two-storey bay has a pair of double doors and waiting-room lights.
// Faces +Z in model space with the platform leading towards the viewer.
function door(id){
 const {color,body}=services[id];
 const b=new Shape();
 tile(b,v(0,4.729,.032),20.32,9.34,.861,1.946,ocean,.64);
 tile(b,v(0,4.48,.163),19.162,7.791,.341,2.382,ink,.65);
 tile(b,v(0,3.474,.37),8.451,7.814,1.321,.915,silver,.46);
 tile(b,v(0,3.343,.492),7.756,7.749,.267,.92,body,.386);
 tile(b,v(0,3.485,.591),6.796,7.212,.237,.892,marine,.53);
 for(const j of both){
   tile(b,v(j*1.632,3.127,.706),3.141,6.173,.289,.712,iris,.477);
   tile(b,v(j*1.621,3.488,.782),2.891,4.633,.421,.792,0x145486,.73);
   tile(b,v(j*1.642,3.194,.829),2.898,.514,.28,.031,color,-.551);
   tile(b,v(j*3.975,4.016,.552),.256,4.127,.37,.107,color,-.727);
   for(let i=0;i<3;i++){
     const x=j*(5.39+1.456*i);
     tile(b,v(x,4.717,.253),1.297,5.934,.233,.638,i===1?ocean:0x16316a,.65,0,2);
     b.block(v(x,6.1,.3),1.141,1.372,.137,i===2?color:lemon,-.538);
     b.block(v(x,2.6,.3),1.141,1.241,.126,ocean,.716);
   }
 }
 b.block(v(0,7.418,.721),7.713,.366,1.332,color,-.84);
 for(let i=-4;i<=4;i++){
   b.block(v(2.281*i,11.269,.3),1.981,1.997,.816,i%3?0x1b6c90:0x475585,.513);
   b.block(v(2.281*i,11.971,.715),1.76,.438,.132,i%3?ice:gold,-.812);
 }
 return b;
}

function rib(){
 const b=new Shape();
 // The open fork carries both the inner canopy and the gallery behind it.
 const path=arc(v(0,.588),v(0,9.67),v(0,13.321,1.719),v(0,15.917,5.823));
 const brace=arc(v(0,4.621),v(0,10.078),v(0,9.681,-2.69),v(0,13.612,-7.24));
 tube(b,steps(14,path),t=>1.452-.698*t,ceramic,.513,9);
 tube(b,steps(10,brace),.927,silver,.453,7);
 for(const j of both){
   tube(b,steps(13,t=>place(path(t),j*(1.377-.678*t),0,.07)),.217,ocean,.491,6);
 }
 tube(b,steps(11,t=>place(path(t*.676),0,0,1.344-.293*t)),.297,marine,.432,6);
 tube(b,steps(11,t=>place(path(t*.688),0,.016,1.581-.321*t)),.135,aqua,-.914,6);
 b.cyl(v(0,.737),1.98,1.669,marine,14,.419,1.84);
 b.cyl(v(0,1.381),1.99,.281,gold,14,.496);
 return b;
}

// A continuous wave over the doors. The change in section as well as
// the curve of the soffit is visible from the last carriage.
const front=first-7.234,rear=last+7.723;
function section(d){
 const a=TAU*2*(d-front)/(rear-front)-.418;
 return {x:32.58-2.69*sin(a),y:18.78+1.53*sin(a+.63)};
}
function canopy(side){
 const b=new Shape();
 const at=(t,x,y)=>{
   const along=mix(front,rear,t);
   const q=section(along);
   return point(side*(q.x+x),q.y+y,along);
 };
 const outline=[[17.4,3.95],[20.13,-1.5],[9.56,-2.321],[1.23,-2.231],[-.99,-1.458],
   [-1.809,-.371],[-1.941,.217],[-1.147,.957],[2.492,1.731],[9.988,3.075]];
 const kinds=[iris,marine,marine,iris,pearl,aqua,silver,ceramic,pearl,ceramic];
 const paths=outline.map(([x,y])=>steps(64,t=>at(t,x,y)));
 for(let i=0;i<paths.length;i++){
   const c=kinds[i];
   b.band(paths[i],paths[(i+1)%paths.length],c,c===aqua?-.846:.517,false);
 }
 for(const k of [0,64])b.cap(paths.map(row=>row[k]),silver,.51);
 for(let j=0;j<48;j++){
   const t=(j+.09)/48,k=(j+.91)/48;
   const col=j%6===0?gold:ice;
   b.quad(at(t,2,-2.271),at(t,6.04,-2.311),at(k,6.04,-2.311),at(k,2,-2.271),col,-.677);
 }
 tube(b,steps(51,t=>at(t,-1.698,.64)),.328,gold,.451,8);
 return b;
}

export function* galleries({land,view,model,lamp}){
 const rooms=model('station wing',hall,541,144,123);
 const doors=new Map(['tide','hive','bloom','march'].map(id=>[id,model('landing '+id,()=>door(id),207,68,67)]));
 const support=model('bifurcation',rib,251,114,92);
 for(const side of both){
   const a=-PI*.5*side;
   rooms(point(side*57.62,0,(first+last)*.5));
   for(let i=0;i<=n;i++){
     const d=first+i*pitch;
     const q=section(d);
     const reach=39.639-q.x-1.063;
     support(point(39.639*side,level,d),v(1,(q.y-1.971-level)/15.917,reach/5.823),a);
     lamp(point(side*38.041,7.13,d),aqua,5.59,.429,.161,141);
     if(i===n)continue;
     const id=service(side,d);
     doors.get(id)(point(44.451*side,level,d+pitch*.5),1,a);
     lamp(point(side*43.05,8.431,d+pitch*.5),services[id].color,9.791,.423,.145,121);
   }
   canopy(side).mesh(view.surface,land.ground);
   yield;
 }
}
