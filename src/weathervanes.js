import {T,v,axisX,axisY,axisZ,place,turn,rng,sin,cos,PI,TAU,abs,smooth,clamp,lerp,tint,mix,min,max} from './math.js';
import {Shape} from './shape.js';
import {signs,model,brass,marine,black,iron,red,rust,paint,crimson,glow,foil,chalk,honey,bronze,steel,edge,glaze,sky,section,flange} from './wright.js';
import {radial} from './ringers.js';
const glass=0xffa321,saffron=0xef8425,inlay=0x225060,plaster=0xe5b792,ceramic=0x15736e;
const roofTiles=[crimson,ceramic,glaze,0x99343e];
function cottage(style){
 const b=new Shape(),color=roofTiles[style],w=1.642+(style%2)*.382,h=2.863+(style>1?1.44:0),z=1.731;
 const wall=[plaster,0xa3b88e,0xe4974d,0xb16233][style];
 b.block(v(0,h*.5),w*2,h,2*z,wall,.167);
 b.block(v(0,.452),w*2+.211,.927,2*z+.112,iron,.211);
 b.block(v(0,.935),w*2+.254,.161,2*z+.153,bronze,.441);
 b.block(v(0,h-.283),w*2+.126,.281,2*z+.187,bronze,.431);
 const peak=h+2.891;
 for(let s of signs){
   const a=z*s;
   b.tri(v(-w,h,a),v(w,h,a),v(0,peak,a),wall,.194);
   b.rod(v(0,h+.784,a),v(0,h+.784,a+s*.107),.526,iron,8,.521);
   b.rod(v(0,h+.784,a),v(0,h+.784,a+s*.172),.354,glass,8,-.967);
   b.bar(v(-w,h-.294,a+s*.1),v(-w+.418,h-1.077,a+s*.1),.11,.155,bronze,.411);
   b.block(v(w*s,h*.5,-z),.176,h,.176,bronze,.52);
   b.block(v(w*s,h*.5,z),.176,h,.176,bronze,.52);
   for(let i=0;i<(style>1?2:1);i++)for(let j of signs){
     let y=1.657+i*1.38;
     b.block(v(j*w*.496,y,a+s*.043),1.177,1.191,.144,glaze,.411);
     b.block(v(j*w*.496,y,a+s*.133),.943,.947,.067,glass,-.953);
     b.block(v(j*w*.496,y,a+s*.184),.108,1.147,.13,bronze,.471);
     b.block(v(w*s,y,z*j*.391),.201,1.043,.926,glass,-1);
   }
   const q=(x,y,j)=>v(x*s,y,(z+.376)*j);
   for(let [x0,y0,x1,y1] of [[0,peak,.61*w,h+.966],[.61*w,h+.966,w+.57,h-.136]]){
     let p=q(x0,y0,0),r=q(x1,y1,0);
     b.bar(p,r,.287,2*z+.951,color,.448,axisZ);
     for(let side of signs)b.bar(q(x0,y0+.079,side),q(x1,y1+.079,side),.292,.227,brass,.634);
   }
   b.block(v((w+.566)*s,h-.244),.211,.279,2*z+1.019,color,.526);
 }
 b.rod(v(0,peak+.089,-z-.572),v(0,peak+.089,z+.572),.157,honey,6,.674);
 b.block(v(-.923,peak-1.193,-.833),.619,3.168,.685,bronze,.213);
 b.block(v(-.923,peak+.449,-.833),.88,.385,.921,iron,.316);
 b.block(v(-.923,peak+.722,-.833),.723,.201,.782,rust,.23);
 return b;
}
function millHouse(kind){
 const b=new Shape(),hue=roofTiles[kind],paint=kind===0?plaster:0xdfa65b;
 for(let [y,r,d,h,c] of [[-.232,3.62,3.474,.942,glaze],[.71,3.545,3.59,.236,brass],[.946,3.315,2.82,4.241,paint],
       [5.187,3.324,4.331,.566,hue],[5.753,4.331,4.411,.171,brass],[5.924,4.447,3.452,.531,hue],
       [6.455,2.682,2.161,4.411,paint],[10.866,2.613,2.916,.212,bronze],[11.078,3.047,3.026,.227,brass],
       [11.305,3.191,2.419,.573,hue],[11.878,2.419,1.073,1.943,hue],[13.821,1.073,.282,.514,brass],
       [14.335,.172,.08,1.873,honey]]){
   b.cyl(v(0,y+h*.5),r,h,c,12,.438,d,false);
 }
 for(let i=0;i<12;i++){
   let a=i*PI/6;
   let A=(r,h)=>radial(0,0,a,r,h);
   b.rod(A(3.212,.91),A(2.801,5.21),.112,bronze,6,.661,.141);
   b.rod(A(2.657,6.46),A(2.121,10.87),.107,bronze,6,.53,.125);
   b.rod(A(2.958,4.013),A(4.011,5.647),.12,bronze,6,.47);
   b.rod(A(4.167,6.103),A(4.167,7.312),.087,honey,5,.759);
   b.rod(A(4.167,7.224),radial(0,0,a+PI/6,4.167,7.224),.099,brass,5,.71);
   if(i%2)b.orb(A(4.167,7.346),.182,.276,.182,glass,6,4,-.977);
   const t=a+.262;
   for(let [y,r,w] of [[2.89,2.992,1.075],[8.778,2.269,.837]]){
     b.block(radial(0,0,t,r+.042,y),w,1.634,.262,glaze,.456,t);
     b.block(radial(0,0,t,r+.172,y),w*.697,1.332,.176,glass,-.933,t);
     b.block(radial(0,0,t,r+.26,y+.024),w*.968,.125,.089,iron,.521,t);
   }
 }
 b.rod(v(0,10.13,2.047),v(0,10.13,5.168),.649,iron,10,.763,.387);
 b.orb(v(0,15.941),.347,.355,.347,glow,8,5,-.916);
 return b;
}
function rotor(kind){
 const b=new Shape();
 for(let k=0;k<4;k++){
   const a=k*PI*.5,c=cos(a),s=sin(a);
   const at=(d,w,z=0)=>v(d*c-w*s,d*s+w*c,z);
   b.rod(at(.26,0,0),at(8.63,0,0),.209,bronze,7,.645,.114);
   b.rod(at(.39,0,.11),at(8.619,0,.06),.097,brass,5,.79,.066);
   b.rod(at(2.181,.941,-.221),at(8.399,1.991,-.064),.092,iron,5,.613,.083);
   const cloth=(t,x)=>at(2.142+6.216*t,x*(.951+t*1.04),.338*sin(x*PI)*(.3+.7*sin(t*PI))-.246*x*(1.-t));
   for(let m=0;m<7;m++){
     let hue=m===5||m===1?kind?marine:crimson:chalk;
     for(let j=0;j<3;j++){
       let f=m/7,g=(m+1)/7,u=j/3,w=(j+1)/3;
       b.quad(cloth(f,u),cloth(g,u),cloth(g,w),cloth(f,w),hue,m===5||m===1?.263:-.153);
     }
     if(m%2===0)b.rod(cloth(m/7,0),cloth(m/7,1.035),.058,bronze,5,.58,.031);
   }
   b.rod(cloth(1,0),cloth(1,1.051),.089,brass,6,.742);
   b.orb(at(8.627,0),.169,.172,.165,0xff7517,7,4,-1);
 }
 flange(b,v(0,0,-.221),1.236,.456,bronze,16);
 flange(b,v(0,0,.235),1.048,.226,brass,16);
 flange(b,v(0,0,.461),.783,.217,glaze,16);
 b.orb(v(0,0,.693),.58,.58,.346,glass,12,6,-1);
 return b;
}

export function settle(land,site){
 const {p,type,yaw,k,radius,far}=site;
 if(type!=='town'&&type!=='mill')return;
 const scale=Math.min(far?1.571:1.782,radius*.092);
 const r=rng(land.seed+24673+k*745);
 const at=(x,y,z)=>turn(v(x,y,z).multiplyScalar(scale),yaw).add(p);
 const s0=land.route.atZ(p.z).s;
 const homes=[];
 if(type==='mill'){
   const j=k%2;
   model(land,'millHouse'+j,()=>millHouse(j),p,scale,yaw,286,64);
   const center=at(0,10.13,5.171);
   const sails=land.actor('rainSails'+j,()=>rotor(j),center,scale,yaw);
   const rot=r(0,PI),speed=r(.681,1.249);
   land.updaters.push(({age:t,s})=>{
     sails.visible=s-s0<54&&s0-s<244;
     sails.rotation.z=rot-speed*(t*1.796-.181*cos(t*1.86)-.037*cos(4.071*t+.264)
        +1.46*Math.tanh(t-8.74)-.89*Math.tanh(t-13.284)+1.28*Math.tanh(t-19.18));
   });
   const heart=at(0,10.13,6.07);
   land.flurries.push(({age:t,s},lights)=>{
     if(!sails.visible||s0-s>161)return;
     lights.add(heart,6.1*scale,6.1*scale,0xff7712,(.735+.124*sin(4*t+rot))*smooth(161,82,s0-s),.371);
   });
   homes.push([-5.604,-2.346,.837],[5.19,1.294,.747]);
 }else{
   const u=far?min(2.7,.0701*radius):.981;
   for(let i=-1;i<=1;i++){
     for(let j=-1;j<=1;j++){
       if(i===0&&j===1&&site.wet)continue;
       if((i!==0||j!==0)&&r()<.143)continue;
       const g=1-.111*j;
       homes.push([4.91*i*u+r(-.441,.441),4.83*j*u+r(-.341,.341),g*r(.685,.927)*u]);
     }
   }
 }
 for(let [x,z,g] of homes){
   let style=r.int(0,3),q=at(x,-.065,z);
   model(land,'millCottage'+style,()=>cottage(style),q,g*scale,yaw+r(-.367,.367),296,64);
 }
 if(far)return;
 const lamps=homes.map(([x,z,g])=>at(x,1.86*g,z+1.946*g));
 land.flurries.push(({s,age:t},lights)=>{
   const d=s0-s;if(d>145||d< -45)return;
   let i=0;
   for(let a of lamps){
     i++;
     lights.add(a,7.4*scale,4.37*scale,0xff7e0b,(.479+.15*sin(t*1.841+i))*(1-smooth(71,142,d)),.129);
   }
 });
}
