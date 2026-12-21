import {v,axisY,axisZ,PI,TAU,sin,cos,tint} from '../math.js';
import {Shape} from '../shape.js';
import {star,tube,disc,trim,ink,oak,cedar,wood,gold,brass,lightGold,mahogany,midnight,peacock,jade,ruby,paper} from './kit.js';

export function desk(){
 const b=new Shape();
 for(const k of [-1,1])for(const sign of [-1,1]){
   const x=3.27*k,z=1.362*sign;
   b.cyl(v(x,1.424,z),.17,2.65,oak,10,.22,.346);
   b.orb(v(x,.244,z),.356,.237,.356,brass,9,6,.439);
   b.cyl(v(x,.772,z),.266,.132,gold,8,.488);
   b.cyl(v(x,1.969,z),.354,.238,wood,8,.319);
 }
 b.block(v(0,2.255),7.222,.611,3.412,mahogany,.138);
 for(let i=-1;i<=1;i++){
   b.block(v(2.311*i,2.241,1.734),2.217,.467,.111,cedar,.148);
   b.orb(v(2.311*i,2.273,1.833),.148,.109,.115,gold,8,5,.476);
 }
 trim(b,v(0,2.713),7.926,.383,3.905,oak);
 b.block(v(0,2.945),7.831,.079,3.802,wood,.179);
 b.block(v(0,3.001,.124),5.901,.046,3.179,0x194f4c,.151);
 return b;
}
export function lamp(c=jade){
 const b=new Shape();
 b.cyl(v(0,.093),.657,.186,brass,16,.423,.613);
 b.cyl(v(0,.226),.485,.171,gold,13,.531,.236);
 b.cyl(v(0,1.01),.107,1.652,brass,9,.624);
 b.orb(v(0,1.616),.208,.305,.208,gold,10,6,.574);
 for(const k of [-1,1]){
   tube(b,[v(0,1.63),v(.995*k,1.688),v(1.239*k,1.973),v(1.239*k,2.355)],.074,gold,.591);
   b.rod(v(k*.964,2.376),v(k*1.351,2.376),.119,brass,8,.583);
   b.orb(v(k*1.33,2.376),.155,.148,.149,gold,8,5,.467);
 }
 const pt=(x,j)=>v(x,2.172+.622*sin(PI*j/16),.649*cos(PI*j/16));
 for(let i=0;i<16;i++){
   const green=tint(c,.846+.424*sin(PI*i/16));
   b.quad(pt(-1.045,i),pt(1.045,i),pt(1.045,i+1),pt(-1.045,i+1),green,-.43);
   for(const k of [-1,1]){
     const x=k*1.045;
     b.tri(v(x,2.173),pt(x,i),pt(x,i+1),c,-.367);
     b.rod(pt(x,i),pt(x,i+1),.049,gold,5,.566,.049,true,false);
   }
 }
 for(const k of [-1,1])b.rod(pt(-1.083,k>0?0:16),pt(1.083,k>0?0:16),.043,gold,6,.613);
 b.orb(v(0,2.131),.997,.203,.535,paper,14,6,-1);
 b.rod(v(.813,2.246,.5),v(.813,1.234,.5),.028,lightGold,5,.573);
 b.orb(v(.813,1.19,.5),.076,.121,.076,gold,7,5,.519);
 return b;
}

export function armchair(c){
 const b=new Shape(),dark=tint(c,.594);
 for(const k of [-1,1])for(const h of [-1,1]){
   b.cyl(v(1.68*k,.736,1.147*h),.217,1.42,oak,8,.237,.42);
   b.orb(v(1.68*k,.174,1.147*h),.347,.223,.347,brass,9,6,.47);
 }
 b.block(v(0,1.563),4.293,.887,3.263,dark,.198);
 b.orb(v(0,1.975),2.353,.575,1.86,c,16,9,.219,true,.624);
 b.orb(v(0,4.34,-1.547),2.383,3.096,.863,dark,16,10,.144);
 b.orb(v(0,4.582,-1.129),2.162,2.686,.689,c,15,10,.189);
 for(let j=0;j<4;j++){
   for(let i=-2;i<=2;i++){
     const x=i*.74+(j%2?.23:0),y=3.873+j*.648;
     if(x*x+(y-5)*(y-5)>3.17)continue;
     const z=-1.127+.695*Math.sqrt(1-(x/2.162)**2-((y-4.582)/2.686)**2);
     b.orb(v(x,y,z),.088,.082,.054,lightGold,7,4,.394);
   }
 }
 for(const k of [-1,1]){
   b.orb(v(k*2.067,4.949,-.92),.646,2.218,.951,c,11,8,.188);
   b.orb(v(k*1.979,2.653,.116),.661,1.378,1.656,dark,11,8,.184);
   b.orb(v(k*2.179,3.415,.208),.659,.661,1.903,c,12,7,.176);
   b.hoop(v(k*2.179,3.416,1.954),axisZ,.27,.046,brass,16,4,.512);
   b.orb(v(k*2.179,3.415,2.081),.15,.15,.079,gold,8,4,.467);
   for(let j=0;j<7;j++){
     const t=.711*j/6;
     b.orb(v(k*2.314,4.614+2.245*t,-.044-.488*t*t),.071,.084,.09,brass,6,4,.377);
   }
 }
 return b;
}

export function cup(){
 const b=new Shape();
 b.cyl(v(0,.046),.65,.11,paper,18,.34,.747);
 b.cyl(v(0,.401),.287,.611,paper,14,.29,.509);
 b.cyl(v(0,.708),.485,.037,0x78301e,13,.178);
 b.hoop(v(0,.718),axisY,.494,.041,gold,14,4,.508);
 b.hoop(v(.524,.454),axisZ,.241,.062,paper,12,5,.286);
 b.cyl(v(0,.348),.391,.063,peacock,14,.45);
 star(b,v(0,.547,.472),.119,brass,4,-.096);
 return b;
}

// The long tapering vanes are separate from the shaft, with cuts into
// their edges so the feather silhouette reads against bright lettering.
export function quill(c=paper){
 const b=new Shape();
 const at=(t,x=0,z=0)=>v(.722*t+.744*t*t+x,3.616*t-.233*x,.286*t+z);
 let a=at(0);
 for(let i=1;i<=18;i++){
   const t=i/18,d=at(t),m=(i-1)/18;
   b.rod(a,d,.056,lightGold,6,.464,.047,true,false);
   if(i>4){
     const w=t=>.491*Math.max(0,sin(PI*(t-.213)/.787))**.71;
     for(const k of [-1,1]){
       const u=at(t+.067*(1-t),k*w(t),-.027);
       const v=at(m+.11*(1-m),k*w(m)*(i%4===2?.661:1),-.027);
       b.quad(a,d,u,v,k>0?c:tint(c,.836),.127);
     }
   }
   a=d;
 }
 return b;
}
export function inkwell(){
 const b=new Shape();
 b.cyl(v(0,.332),.58,.621,midnight,10,.511,.508);
 b.cyl(v(0,.686),.521,.178,peacock,10,.491,.283);
 b.cyl(v(0,.833),.299,.174,brass,12,.57);
 b.cyl(v(0,.921),.217,.024,ink,10,.272);
 b.block(v(0,.348,.535),.511,.358,.079,paper,.193);
 star(b,v(0,.364,.588),.112,ruby,4,-.073);
 return b;
}

export function rug(c=peacock){
 const b=new Shape();
 const layer=(k,y,col)=>disc(b,v(0,y,0),5.233*k,4.413*k,col);
 for(const [k,y,col] of [[1,.011,mahogany],[.982,.025,c],[.911,.031,brass],[.876,.039,c],[.73,.049,tint(c,.681)]]){
   layer(k,y,col);
 }
 for(let i=0;i<28;i++){
   const t=i*TAU/28,point=(u,a)=>v(5.233*u*sin(a),.052,4.413*u*cos(a));
   b.quad(point(.784,t),point(.823,t+.037),point(.867,t),point(.823,t-.037),gold,.13);
 }
 return b;
}
