import {v,lerp,place,PI,TAU} from './math.js';
import {Shape} from './shape.js';
import {chalk,white,frost,slate,steel,graphite,ink,glass,teal,orange,vermillion,yellow,
 amber,cyan,ice,sides,radial,belt,casing,port,badge,stencil} from './moon-kit.js';

export const livery=[orange,teal,yellow];
export const boosterOffset=[7.15,8.07,6.66];
export const nozzle=3.17;

// Turn a sheet of enamel around the body axis. Each station specifies
// the finish up to that height, so adjacent rings share the same seam.
function hull(b,sections,n=36){
 for(let i=1;i<sections.length;i++){
   const [y,r]=sections[i-1],[top,width,color,finish]=sections[i];
   belt(b,r,y,top-y,color,finish??.46,width,n);
 }
}

function engine(b,r,y){
 const jet=new Shape();
 hull(jet,[[0,1],[.112,1,steel],[.19,.938,amber,-.81],[.98,.594,ink],[1.33,.605,slate],
   [1.36,.875,steel],[1.57,.865,steel]],20);
 jet.cyl(v(0,.121),.818,.21,0x399ee7,18,-.86,.795);
 for(let j=0;j<12;j++){
   const a=j*TAU/12;
   jet.rod(radial(.966,.085,a),radial(.651,.954,a),.039,frost,4,.7);
 }
 b.add(jet,v(0,y),r);
}

// Swept stabilisers with two layers of painted fairing.
function fin(b,profile,z,r,c){
 const cut=s=>profile.map(([x,y])=>v(x,y,z+s*r));
 const a=cut(-1),d=cut(1);
 b.band(a,d,c,.54);b.cap(a,c,.46,true);b.cap(d,c,.46);
}
function booster(i){
 const b=new Shape(),c=livery[i],cargo=i===1;
 const w=cargo?2.19:i===0?1.55:1.91,h=cargo?17.6:i===0?10.47:15.35;
 engine(b,w*.735,3.43);
 hull(b,[[4.61,w*.752],[5.25,w,steel],[5.47,w,amber,-.59],[5.86,w,graphite],
   [7.22,w,c],[7.52,w,white],[h+1.1,w,cargo?chalk:c],[h+1.46,w*.982,steel],
   [h+1.8,w*.967,white],[h+2.96,w*.862,chalk],[h+4.08,w*.57,c],[h+5.08,w*.15,c],
   [h+5.18,.001,chalk]],20);
 if(cargo){
   for(let j=0;j<4;j++){
     b.block(v(0,9.33+j*.58,w),1.85,.237,.124,ink,.58);
   }
   for(const side of sides)b.block(v(w*.739*side,12.75,w*.652),.27,9.62,.342,c,.42,side*.65);
   belt(b,w+.018,h-3.1,1.55,c,.54,w+.018,20);
 }else{
   belt(b,w+.019,h-.62,.38,white,.53,w+.019,20);
 }
 fin(b,[[.67,5.29],[3.63,3.83],[3.41,6.25],[w*.777,10.42],[.62,10.23]],0,.42,c);
 fin(b,[[1.31,5.16],[3.64,3.82],[3.6,4.63],[1.31,6.22]],0,.428,ink);
 b.orb(v(3.425,5.93),.218,.363,.22,0xff6031,8,4,-.9);
 return b;
}

function bridge(b,i){
 const c=livery[i],lift=i===2?2.55:0;
 // Frameless wrap-around viewport cut by deep champagne mullions.
 const y=22.4+lift;
 hull(b,[[21.26,5.37],[y-.72,5.33,chalk],[y-.5,5.27,steel],[y-.28,5.24,frost],
   [y,5.2,graphite],[y+2.7,4.57,ink,.79],[y+2.92,4.51,graphite],[y+3.17,4.446,white],
   [y+4.74,3.84,white],[y+5.59,3.36,c],[y+5.881,3.2,chalk],[y+7.19,2.302,c],
   [y+8.37,1.41,c],[y+9.48,.51,graphite],[y+9.76,.027,steel]],44);
 for(let j=-5;j<=5;j++){
   const a=j*.36,w=.159;
   belt(b,5.209,y+.18,2.32,glass,.91,4.672,5,a-w,a+w);
   belt(b,5.15,y+.513,.164,j===0?ice:cyan,-.72,5.112,5,a-w+.009,a+w-.009);
   belt(b,4.774,y+2.182,.226,0x339ee5,-.46,4.723,5,a-w+.012,a+w-.029);
   belt(b,5.207,y+.19,2.304,0x428fba,.82,4.672,2,a+.058,a+.095);
 }
 for(const side of sides){
   const p=v(side*4.24,y+1.39,-1.91);
   b.rod(p,place(p,side*.34,3.75,-.67),.078,slate,6,.49);
   b.orb(place(p,side*.34,3.75,-.67),.114,.21,.119,amber,7,4,-.77);
 }
}

function cargoDeck(b,c){
 // Broad freight lock and a short, armoured nose on the supply ship.
 hull(b,[[21.26,5.37],[21.83,5.69,graphite],[22.26,5.69,c],[22.58,5.51,white],[24.34,5.2,ink],
   [24.6,5.12,frost],[26.27,4.41,chalk],[27.15,3.21,c],[27.42,2.7,white],[27.43,.01,white]]);
 b.cyl(v(0,27.65),1.87,.52,ink,24,.6);b.cyl(v(0,27.93),1.53,.18,cyan,24,-.64);
 for(let j=-4;j<=4;j++){
   belt(b,5.519,22.8,1.29,0x169acc,.91,5.298,5,j*.38-.16,j*.38+.16);
   belt(b,5.487,23.18,.174,ice,-.83,5.456,5,j*.38-.16,j*.38+.16);
 }
 casing(b,v(0,14.52,4.83),8.66,12.1,2.79,1.26,graphite);
 casing(b,v(0,14.57,5.69),7.55,10.85,1.44,.61,white);
 for(const side of sides){
   b.block(v(side*1.731,14.49,6.42),3.332,9.18,.04,c,.45);
   for(let j=0;j<5;j++)b.block(v(side*1.72,10.64+j*1.934,6.481),2.742,.291,.21,steel,.63);
   b.block(v(side*3.885,14.43,6.012),.189,6.53,.195,amber,-.77);
 }
 b.block(v(0,14.621,6.6),6.37,3.46,.56,ink,.52);
 stencil(b,'02',(x,y)=>v(x,14.6+y,6.991),2.307,ice,-.738);
}

export function ship(i){
 const b=new Shape(),c=livery[i],cargo=i===1;
 engine(b,2.481,nozzle);
 hull(b,[[5.67,3.9],[6.29,4.7,graphite],[6.57,4.7,slate],[6.74,4.81,ice,-.834],
   [7.59,5.25,ink],[8.18,5.25,c],[8.34,5.32,graphite],[8.91,5.35,c],
   [13.49,5.49,chalk],[13.77,5.5,slate],[14.06,5.5,c],[18.32,5.49,cargo?chalk:c],
   [18.58,5.46,white],[18.84,5.46,steel],[20.94,5.38,white],[21.26,5.37,c]]);
 for(let j=0;j<8;j++){
   const a=(j+.5)*TAU/8;
   b.block(radial(5.369,11.24,a),.198,4.11,.232,frost,.49,a);
   b.block(radial(5.365,8.514,a),.387,.295,.16,chalk,.58,a);
   b.block(radial(5.341,19.75,a),.146,1.808,.223,slate,.72,a);
 }
 if(cargo)cargoDeck(b,c);
 else{
   bridge(b,i);
   for(let j=-2;j<=2;j++){
     const a=j*.407;
     port(b,radial(5.426,11.203,a),radial(1,0,a),.934,j%2?cyan:glass,frost);
     if(!(j%2))b.block(radial(5.636,11.399,a),1.012,.158,.105,ice,-.66,a);
   }
   for(const a of [0,PI]){
     const n=radial(1,0,a);
     b.rod(radial(5.16,16.146,a),radial(5.511,16.146,a),2.259,white,28,.67);
     b.rod(radial(5.47,16.146,a),radial(5.62,16.146,a),2.056,ink,28,.43);
     badge(b,n.multiplyScalar(5.663).add(v(0,16.146)),1.537,a);
   }
   for(const side of sides){
     for(let j=0;j<4;j++)b.block(radial(5.539,15.06+j*.667,side*.713),
       1.85,.21,.14,steel,.58,side*.713);
   }
 }
 const tank=booster(i);
 for(let side of sides){
   const x=boosterOffset[i]*side;
   b.add(tank,v(x),1,side>0?0:PI);
   for(const y of [7.54,cargo?18.1:11.4]){
     b.block(v(.835*x,y),4.23,1.511,2.43,steel,.5);
     b.block(v(.817*x,y+.34),3.21,.34,2.65,white,.48);
   }
 }
 return b;
}

// Local +Z points down the outrigger. The strut concertinas about
// its inboard pin, taking up the last few centimetres of touchdown.
export const hip=8.54,foot=.55,reach=5.75;
export function outrigger(){
 const b=new Shape(),end=v(0,foot-hip,reach);
 for(const side of sides){
   const a=v(.69*side,-.03,-.28),c=v(side*.25,end.y+2.81,reach-1.29);
   b.rod(a,c,.263,graphite,8,.66);
   b.rod(a,lerp(a,c,.47),.354,chalk,8,.533);
   b.rod(lerp(a,c,.104),lerp(a,c,.223),.363,orange,8,.51);
   b.rod(v(.723*side,-1.237,-.72),lerp(a,c,.723),.213,slate,7,.65);
   b.rod(c,end,.199,frost,7,.78);
 }
 b.rod(v(-.97,0,0),v(.97,0,0),.456,steel,9,.72);
 b.rod(place(end,0,3.27,-1.48),end,.363,steel,9,.74);
 b.rod(place(end,0,3.67,-1.667),place(end,0,1.285,-.58),.444,white,9,.54);
 b.rod(place(end,0,3.26,-1.486),place(end,0,2.71,-1.227),.453,vermillion,9,.53);
 b.cyl(place(end,0,.076,0),.73,.403,graphite,10,.42,.41);
 return b;
}
export function shoe(){
 const b=new Shape();
 b.cyl(v(0,.126),1.286,.252,graphite,12,.48);
 b.cyl(v(0,.337),1.277,.172,yellow,12,.38,1.109);
 b.cyl(v(0,.491),1.112,.162,slate,12,.7,.521);
 return b;
}
