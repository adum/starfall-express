import {v,place,sin,cos,windowed,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {white,cream,gold,sun,melon,red,cyan,blue,sea,ink,pink,violet,zip} from './art.js';
import {sortie,gunAt,jetAt} from './sortie.js';
import {burst,boost} from './prizes.js';


export function pilotArt(add){
 for(let frame=0;frame<4;frame++){
   const drawing=zip(frame);
   drawing.fill(0,21,drawing.w,6,-1);
   add('pilot'+frame,drawing);
 }
}

const hull=0xcfeeff,azure=0x4488e8,shadow=0x191746,coral=0xf63854;
function rocket(){
 const b=new Shape();
 function body(x,y,z,w,h,d,c,f=-.9){
   b.block(v(x,y,z),w,h,d,c,f);
 }
 // The hull is stepped from the nose back to two square nozzles.
 body(0,-.438,-1.41,2.85,1.574,7.633,shadow);
 body(0,-.112,-1.39,2.94,1.161,7.167,azure);
 body(0,.323,-2.565,2.849,.557,4.797,hull);
 body(0,-.28,-5.305,1.543,1.083,2.34,coral);
 body(0,-.23,-6.472,.664,.822,1.284,gold,-1);
 body(0,.59,-3.571,.794,.226,2.738,coral,-1);
 body(0,.629,.08,3.512,.602,3.974,ink);
 body(0,.919,.08,3.018,.22,3.75,sea);
 body(0,.173,2.294,3.056,1.283,.701,coral);
 body(0,.014,2.738,2.586,.682,.312,gold,-1);
 body(0,.026,2.917,1.453,.383,.221,cream,-1);
 for(const s of [-1,1]){
   const x=s*1.815;
   body(x,.665,.189,.452,.772,3.689,white);
   body(x,.086,-2.066,1.288,1.268,2.154,coral);
   body(x,-.136,.393,1.802,1.889,4.996,hull);
   body(x+.312*s,.818,.395,.77,.257,4.767,azure);
   body(x,-.624,2.754,1.846,1.585,.632,coral);
   body(x,-.431,3.087,1.892,1.733,.734,shadow);
   body(x,-.431,3.43,1.562,1.36,.292,coral,-1);
   body(x,-.431,3.592,1.247,1.091,.257,sun,-1);
   body(x,-.431,3.734,.739,.756,.192,white,-1);
   body(x+s*.616,.569,2.359,.553,1.884,2.713,coral);
   body(x+s*.616,1.622,2.926,.444,.881,1.697,hull);
   body(x+s*.616,2.2,3.443,.49,.427,.75,coral,-1);
 }
 return b;
}

function foil(s){
 const b=new Shape();
 // Swept, jointed wings taper by one pixel at a time. The guns
 // sit at the outer tips even when the ship rolls through a turn.
 for(let i=0;i<=5;i++){
   const x=.686*i*s,z=.256+i*.443;
   const d=5.546-i*.551;
   b.block(v(x,-.375,z),.702,.48,d,shadow,-.965);
   b.block(v(x,-.073,z-.106),.702,.342,d-.297,i===1?azure:hull,-.886);
   b.block(v(x,.085,z+d*.5-.81),.702,.394,.868,coral,-.994);
   b.block(v(x,.092,z-d*.5+.31),.702,.368,.435,cyan,-1);
 }
 const x=4.22*s;
 b.block(v(x,.034,1.961),1.132,.952,3.482,blue,-.865);
 b.block(v(x,.543,2.411),.74,.729,1.593,white,-1);
 b.block(v(x,.935,2.544),.52,.417,.857,coral,-1);
 b.block(v(x,.182,.795),.786,.707,2.717,shadow,-1);
 b.block(v(x,.182,-.631),.933,.837,.765,cyan,-1);
 b.block(v(x,.182,-1.029),.647,.568,.154,white,-1);
 b.block(v(x,0,3.786),.662,.556,.422,cyan,-1);
 return b;
}

function flame(){
 const b=new Shape();
 for(let i=0;i<6;i++){
   const w=1.209-i*.17;
   b.block(v(0,0,.6+i*.944),w,w,1.07,[white,cream,sun,gold,melon,red][i],-1);
 }
 return b;
}

export function fighter(land){
 const {cast,route,sprites}=land;
 const hull=cast.piece(rocket(),1,false);
 const jets=cast.piece(flame(),2,false);
 const wings=[-1,1].map(side=>cast.piece(foil(side),1,false));
 const dock=sortie(route,14.4);
 cast.callbacks.push(({age:t,wave})=>{
   if(t<=14.231||t>=25.918)return;
   const f=sortie(route,t),{matrix,spread,seat,roll}=f;
   const size=smooth(14.231,14.532,t),light=smooth(14.451,14.71,t);
   cast.stamp(hull,matrix,v(),0,size);
   const power=windowed(0,.12,1.132,1.765,wave);
   for(let i=0;i<2;i++){
     const side=i*2-1;
     if(spread>.01)cast.stamp(wings[i],matrix,v(1.808*side),0,v(spread,size,size));
     if(light>.01){
       const scale=(1.02+.132*sin(48*t+i)+.682*power)*light;
       cast.stamp(jets,matrix,v(side*1.815,-.43,3.577),0,v(scale,scale,scale));
       const flare=gunAt(f,side);
       sprites.put('spark',flare,.161+.067*cos(t*16.89+i),0,1,cyan);
     }
   }
   burst(sprites,dock.origin,t-14.373,.712,9.23,[cyan,gold,white],27);
   if(t<14.579)return;
   for(let i=1;i<=16;i++){
     const h=i*.031;
     if(t-h<14.41)break;
     const trail=sortie(route,t-h);
     for(const side of [-1,1]){
       const p=jetAt(trail,side);
       const q=place(p,.35*sin(41*h+t*17),.134*cos(17*h),h*10.149);
       const color=power?(i%3===1?pink:i%3===2?violet:cyan):i<7?gold:i<10?melon:red;
       sprites.put(i%6?'dot':'spark',q,(1-i/19)*(i%6?.442:.18)*(1+power),0,1,color);
     }
   }
   const cheer=t>22.5||power>.4;
   const phase=cheer?3:Math.floor(10*t)%2?2:1;
   const k=.25+.015*smooth(22.6,23.387,t);
   sprites.put('pilot'+phase,seat,k,roll,-Math.sign(f.origin.x)||1);
   boost(land,seat,t,wave);
 });
}
