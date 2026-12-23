import {v,sin,cos,PI,turn} from '../math.js';
import {Shape} from '../shape.js';
import {plaster,carved,lapis,ink,teal,mint,gold,honey,cream,pearl,bronze,clay,rose,opening,archBand,jewel,lamp,dome,drum,diamondBelt,windowLight} from './tile.js';
import {street} from './line.js';
import {palm} from './oasis.js';
import {minaret} from './city.js';

// A deep pointed arch with a tiled soffit, three nested stone mouldings,
// and a stepped crown. Positive Z looks out of the front of the gateway.
export function arch(w,shoulder,peak,width,height,depth,c){
 const b=new Shape(),half=width*.5,top=peak+height;
 const border=half-w;
 for(let s of [-1,1])b.block(v((w+.5*border)*s,top*.5,0),border,top,depth,c,carved);
 const path=(z,d=0)=>opening(w+d,0,shoulder,peak+d*1.31,12).map(([x,y])=>v(x,y,z));
 const wall=(z,front)=>{
   const lip=path(z);
   for(let i=2;i<lip.length-1;i++){
     const a=lip[i-1],d=lip[i];
     b.quad(a,d,v(d.x,top,z),v(a.x,top,z),c,carved);
   }
   const tile=(u,k)=>path(z+front*u,border*k);
   archBand(b,lip,tile(.083,.12),gold,.72);
   archBand(b,tile(.083,.12),tile(.108,.33),lapis,.16);
   archBand(b,tile(.112,.33),tile(.15,.431),cream,.25);
   archBand(b,tile(.15,.431),tile(.12,.61),teal,.43,lapis);
   archBand(b,tile(.12,.61),tile(.17,.69),gold,.48);
   for(const s of [-1,1]){
     const x=(half-.126*border)*s;
     b.block(v(x,top*.5,z+.07*front),.123*border,top,.21,teal,.26);
     const y=peak+.63;
     jewel(b,(u,h,l)=>v(w*.744*s+u,y+h,z+front*(.11+l)),border*.425,lapis,gold,.63);
     for(let j=0;j<7;j++){
       const px=s*(w+border*.22),py=shoulder*(j+.5)/7;
       jewel(b,(u,h,l)=>v(px+u,py+h,z+front*(.16+l)),.082*border,honey,gold,.46,4);
     }
   }
 };
 const front=depth*.5;
 archBand(b,path(front),path(-front),0x79404f,carved,0x844459);
 wall(front,1);
 wall(-front,-1);
 b.block(v(0,top),width+.81,.61,depth+.816,bronze);
 b.block(v(0,top-.67),width+.36,.823,depth+.394,lapis,.22);
 for(const k of [-1,1])b.block(v(0,top-.67+.4*k),width+.86,.142,depth+.923,gold,.57);
 for(let i=-10;i<=10;i++){
   const x=i*(width-.68)/20;
   b.block(v(x,top+.614),width*.029,.91,.79,c);
   b.cyl(v(x,top+1.176),width*.022,.613,gold,4,.56,0,false);
   for(let k of [-1,1]){
     const z=k*(front+.219);
     b.quad(v(x-.39,top-.67,z),v(x,top-.97,z),v(x+.39,top-.67,z),v(x,top-.369,z),i%2?mint:honey,-.65);
   }
 }
 return b;
}

function crown(c,quality=1){
 const b=new Shape();
 drum(b,0,8.7,4.34,20,quality,pearl);
 diamondBelt(b,4.46,9.17,1.19,28,c===gold?teal:mint);
 dome(b,5.03,9.21,10.06,c,quality);
 return b;
}
function quay(){
 const b=new Shape();
 for(let i=-7;i<=7;i++){
   if(Math.abs(i)<2)continue;
   windowLight(b,(x,y,z)=>v(i*5.771+x,-6.837+y,26.527+z),3.16,6.05,i%3?ink:0xfc6c1d,2);
   b.block(v(i*5.771-Math.sign(i)*2.871,-3.75,26.617),.832,8,.81,bronze,.27);
 }
 for(const [y,w,h,d,c] of [
   [-4,87,9,53,0x814a59],[.423,88,.83,54,lapis],[.96,88.3,.29,54.3,gold],
   [1.5,87.4,.96,53.2,clay],[2,88.3,.25,54,pearl],
   [4,74,4,38,bronze],[5.69,75,.45,39,cream],[5.89,75.7,.114,39.6,gold]
 ])b.block(v(0,y),w,h,d,c,.15);
 for(let s of [-1,1]){
   for(let j=0;j<13;j++){
     b.block(v(s*(10+j*2.51),3.1,26.37),.66,2.37,.732,clay);
     b.cyl(v(s*(10+j*2.51),4.4,26.37),.53,.618,cream,4,.42,.182);
   }
   b.block(v(s*25.3,3.8,26.37),30.97,.235,.44,lapis);
   b.block(v(s*25.3,3.94,26.37),31.27,.093,.51,gold,.5);
 }
 for(let i=0;i<34;i++){
   const y=6.07-.373*i;
   b.block(v(0,(y-8)*.5,19.766+i*.488),18-i*.129,8+y,.644,i%2?pearl:clay);
 }
 return b;
}

// The royal court is a complete three-dimensional building. The same
// lanterns and colonnades seen from the bridge appear in the water below.
function court(){
 const b=new Shape();
 b.block(v(0,14.5,-4.63),34,29,25,clay,plaster);
 for(let s of [-1,1]){
   b.block(v(16.51*s,14.3,1.783),3.82,28.62,20.4,pearl);
   for(let j=0;j<5;j++)windowLight(b,(x,y,z)=>v(18.439*s+s*z,18.13+y,9-j*3.931-s*x),2.18,6.282,honey,2);
 }
 b.block(v(0,27.67,-3.18),37,1.782,27.073,teal,.32);
 b.block(v(0,28.5,-3.18),37.76,.513,27.438,cream,.31);
 b.block(v(0,27,-3.18),37.44,.233,27.17,gold,.58);
 for(let i=-4;i<=4;i++)windowLight(b,(x,y,z)=>v(i*3.39+x,17.72+y,7.914+z),1.97,6.106,honey,2);
 for(let i=-1;i<=1;i++)windowLight(b,(x,y,z)=>v(i*4.86+x,6.131+y,7.929+z),3.81,9.413,i?0xff8627:mint,2);
 for(let j=-1;j<=1;j++)b.block(v(0,10+j*2.51,8.15),29,.131,.091,bronze,.24);
 return b;
}
function wing(){
 const b=new Shape();
 b.block(v(0,8.38,-.23),14.201,16.778,23.752,pearl,carved);
 b.block(v(0,13.433,0),14.418,1.12,24.253,teal,.31);
 b.block(v(0,16.351,0),15.23,.901,24.658,lapis,.21);
 b.block(v(0,16.923,0),15.531,.231,24.993,gold,.48);
 b.block(v(0,13.92,0),14.522,.15,24.432,gold,.42);
 for(let side=0;side<4;side++){
   const x=sin(side*PI/2),z=cos(side*PI/2),n=side%2?3:1;
   const d=side%2?7.118:11.924;
   for(let j=-n;j<=n;j++){
     const u=j*(n===3?3.28:4.36);
     windowLight(b,(a,h,k)=>v((d+k)*x+(a+u)*z,6.242+h,(d+k)*z-(a+u)*x),n===3?1.92:2.91,5.835,honey,2);
     b.block(v(d*x+u*z,14.851,d*z-u*x),.71,.73,.263,teal,.52);
   }
 }
 return b;
}

function gatehouse(){
 const b=new Shape();
 b.block(v(0,1.49),24,19,6.5,clay,plaster);
 b.block(v(0,10.32),24.35,.64,7.11,pearl);
 b.block(v(0,9.354),24.35,.938,7,lapis);
 for(let i=-3;i<=3;i++){
   b.block(v(i*3.534,11),1.09,1.343,.95,gold,.51);
   windowLight(b,(x,y,z)=>v(i*3.377+x,y+.323,3.278+z),1.73,6.722,honey,2);
 }
 return b;
}

const center=v(-87,0,-377),angle=.716;
export function forecourt(x,y,z=0){return center.clone().add(turn(v(x,y,z),angle))}

export function* palace(land,lights){
 const {route}=land;
 // The city gate straddles the entire track and the off-centre camera.
 const {at,yaw}=street(route,77);
 land.put('city gate',()=>arch(13.56,12.1,25.5,34.72,6,4.31,0xc07554),at(0,-6),1,yaw);
 yield;
 for(const s of [-1,1]){
   minaret(land,at(s*18.51,-1),s<0?1.326:1.181,s<0?0:2);
   land.put('city wall',gatehouse,at(s*31,-.47),1,yaw);
   land.put('gate crown',()=>crown(teal),at(s*30.197,10.11),.821,yaw);
   const p=at(s*12.81,6.411,-4);
   land.put('sconce',lamp,p,1.713);
   lights.push({p,s:77,power:1.66});
 }
 yield;
 // A flight of broad steps leading out of the water to a great iwan.
 const spot=forecourt;
 land.put('island',quay,center,1,angle);
 land.put('court',court,center,1,angle);
 yield;
 land.put('marble gate',()=>arch(9.77,10.422,21.07,28,7.833,9.654,pearl),spot(0,5.86,12.696),1,angle);
 yield;
 land.put('gilt crown',()=>crown(gold,2),spot(0,28.56,-1.39),1.777,angle);
 yield;
 for(const s of [-1,1]){
   land.put('terrace wing',wing,spot(23.77*s,2.53),1,angle);
   land.put('side dome',()=>crown(teal,2),spot(s*23.74,19.404),.954,angle);
   for(const j of [-1,1])minaret(land,spot(s*36.321,2,j*17.536),j>0?1.276:1.7,j>0?0:1);
   for(let j=0;j<2;j++)minaret(land,spot(s*14.003,4.71,14.014-24*j),j?.965:1.049,2);
   for(let i=0;i<4;i++)palm(land,spot(s*(15+5.721*i),2.627,21.342),i%2?1.213:.849,s*(i+1));
   for(let i=0;i<5;i++)land.put('sconce',lamp,spot(s*(10+7.536*i),5.023,26.37),1.158);
   yield;
 }
 for(const [x,y,z,k,c] of [[-81,13,-127,1.27,rose],[-119,13,-218,1.65,gold],[72,14,-186,1.53,teal],[47,8,-313,1.18,gold],[-107,7,-501,1.52,teal],[-76,14,-585,2.1,teal],[12,17,-619,1.49,gold]]){
   land.put('island base',()=>{
     const b=new Shape();
     b.block(v(0,-5),20,10.18,24.36,clay,plaster);
     b.block(v(),20.84,.51,25.231,teal,.34);
     return b;
   },v(x,y-14.9,z),v(k,1,k));
   land.put('islet',wing,v(x,y-14.9,z),v(k*1.34,1,k),0);
   land.put('kiosk'+c,()=>crown(c),v(x,y+1.87,z),k,0);
   minaret(land,v(x-13*k,-1,z-4),1.167*k,c===gold?2:1);
   minaret(land,v(x+13*k,-1,z+4),1.277*k,0);
   yield;
 }
}
