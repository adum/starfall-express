import {v,PI,sin,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,pose,join,terrace,tile,steps,tube} from '../form.js';
import {emblem} from '../symbols.js';
import {badge,letters} from '../type.js';
import {hook} from './freight.js';
import {pearl,ice,aqua,marine,ink,lilac,honey,gold,rose,coral} from '../kit.js';

const saddle=0x641935,mouth=0x270d36,bronze=0xb14b26;
const tags=[
 {side:0x137f83,rim:0x27dcd6,trim:0x53306b,origin:'tide'},
 {side:0xb72147,rim:0xf4503a,trim:0x7e2132,origin:'hive'}
];
export const hingePoint=v(0,2.105,-1.721);
const width=5.088,depth=3.857;

// These two do travel as checked baggage, including a small collection
// of stamps from other railways. The top half doubles as the upper jaw.
export function trunk(style){
 const b=new Shape();
 const {side,rim,trim,origin}=tags[style];
 terrace(b,v(),width,depth,.564,[
   [.692,.334,trim],[.826,.126,bronze],[.919,0,gold],[1.769,0,side,.526],
   [1.927,.071,rim],[2.014,.146,saddle],[2.026,.241,mouth]
 ],4);
 for(const j of both){
   b.block(v(1.827*j,1.414,1.939),.521,1.009,.155,trim,.657);
   tile(b,v(1.827*j,1.438,2.064),.611,.741,.108,.176,bronze,.747);
   tile(b,v(1.827*j,1.492,2.104),.464,.414,.102,.09,gold,.633);
   b.orb(v(1.827*j,1.538,2.165),.092,.088,.065,ink,6,4,.437);
   b.block(v(1.641*j,1.299,-1.92),.414,1.017,.144,saddle,.632);
   b.rod(v(1.611*j,1.967,-1.807),v(1.611*j,1.967,-2.141),.241,gold,8,.661);
   const stamp=new Shape();
   stamp.rod(v(),v(0,0,.073),.476,pearl,9,.396,.429,false);
   stamp.rod(v(0,0,.074),v(0,0,.102),.392,marine,9,.486,.368,false);
   emblem(stamp,j<0?origin:'march',v(0,0,.146),.299,j<0?honey:lilac);
   join(b,stamp,pose(v(2.539*j,1.387,.746),j*PI*.5,0,-j*.196));
   for(let k=0;k<3;k++)b.orb(v(j*2.514,1.612-.263*k,-.929),.127,.086,.086,honey,7,4,.757);
 }
 // A tapered lower lip and an inset in the colour of its home line.
 b.orb(v(0,1.982,.243),2.297,.131,1.642,mouth,14,6,.261);
 tile(b,v(-.852,1.317,1.979),.823,.568,.13,.119,pearl,.513);
 badge(b,v(-.864,1.318,1.999),.316,style?coral:marine,style?marine:rose);
 for(let i=-2;i<=2;i++){
   const p=v(i*.634,1.336,-1.95);
   b.block(p,.121,.416,.139,i%2?bronze:honey,.524);
 }
 return b;
}

export function lid(style){
 const b=new Shape();
 const {side,rim,trim}=tags[style];
 terrace(b,v(),width,depth,.576,[
   [2.24,.189,mouth],[2.379,.077,saddle],[2.432,0,bronze],
   [2.569,0,honey,.641],[3.327,0,rim,.443],[3.661,.147,side,.569],[3.826,.381,rim]
 ],5);
 b.rod(v(-2.301,2.127,-1.717),v(2.301,2.127,-1.717),.254,saddle,9,.525);
 for(const j of both){
   b.block(v(j*1.823,3.102,1.939),.431,.941,.136,trim,.512);
   for(const k of both){
     const p=v(j*1.798,3.462,k*1.637);
     b.orb(p,.523,.389,.421,gold,9,5,.703);
     b.orb(place(p,.269*j,.165,.181*k),.16,.157,.167,honey,7,4,.653);
   }
   b.block(v(0,2.978,1.916*j),2.817,.453,.144,trim,.373);
   // Ivory bumps beneath the catch. The tongue fits between them.
   for(let i=0;i<2;i++){
     const p=v(j*(.947+.517*i),2.296,1.757-.084*i);
     b.orb(p,.201,.237-.047*i,.196,pearl,8,6,.34);
   }
   b.rod(v(j*1.379,3.782,0),v(j*.948,hook-.153,0),.134,gold,8,.611);
   b.orb(v(j*1.384,3.822,0),.259,.14,.259,bronze,8,5,.486);
 }
 b.rod(v(-1.056,hook-.161),v(1.056,hook-.161),.163,saddle,10,.714);
 for(const j of both){
   b.rod(v(j*.761,hook-.168),v(j*1.144,hook-.168),.178,gold,8,.562);
 }
 // Sockets for three independently blinking eyes.
 for(let i=-1;i<=1;i++){
   const r=i?.654:.752;
   const p=v(1.159*i,3.349-.246*Math.abs(i),1.817);
   b.orb(p,r,r*1.073,r*.63,trim,12,7,.33);
   b.orb(place(p,0,0,.212),r*.986,r,r*.636,honey,12,6,.642);
   if(i)b.orb(place(p,i*.407,-.357,.213),.421,.143,.329,rose,9,5,-.512);
 }
 const seal=new Shape();
 tile(seal,v(),1.836,.714,.093,.113,marine,.31);
 letters(seal,(x,y)=>v(x,y,.019),'04',.499,style?aqua:ice);
 join(b,seal,pose(v(0,3.139,-2.031),PI));
 return b;
}


export function tongue(){
 const b=new Shape();
 const path=steps(10,u=>v(.176*sin(4.82*u),-.034*u-.476*u*u,.997*u));
 tube(b,path,t=>.247+.159*sin(PI*t*.733),rose,.472,9,true);
 b.orb(path[10],.394,.417,.323,rose,11,8,.489);
 tube(b,path.map((p,i)=>place(p,0,.221+.16*sin(PI*i*.0733),0)),.079,0x98214f,.38,5);
 return b;
}

export function tread(){
 const b=new Shape();
 b.rod(v(0,.922),v(0,.219),.197,saddle,7,.36,.139);
 b.orb(v(),.374,.287,.461,bronze,11,6,.427);
 b.orb(v(0,.083,.126),.343,.216,.462,honey,10,5,.614);
 b.orb(v(0,.264,.024),.321,.127,.312,0x98214f,9,5,.461);
 return b;
}
