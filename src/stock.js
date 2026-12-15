import {Shape} from './shape.js';
import {T,v,axisX,axisY,axisZ,sin,cos,PI,TAU,lerp,mix,dir,cross,place,turn,max,min,tint,blend,rng,clamp,smooth,orient} from './math.js';

export const paint={
 red:0xe23427, cherry:0xb41721, wine:0x75162a, glaze:0xf84828,
 gold:0xfeb548, sun:0xffda76, bronze:0x97512b,
 ivory:0xffebba, bone:0xecba73, navy:0x173147, silk:0x315568, dark:0x101d30,
 charcoal:0x262b35,steel:0x70868b,window:0xffb030,honey:0xffe086,aqua:0x299bad,ink:0x171628
};
const {red,cherry,wine,glaze,gold,sun,bronze,ivory,bone,navy,silk,dark,charcoal,steel,window:amber,honey,aqua,ink}=paint;
const signs=[-1,1];
function roundPath(w,l,r,n=4){
 const points=[];
 for(let i=0;i<4;i++){
   const x=(i===0||i===3?1:-1)*(w/2-r),z=(i<2?1:-1)*(l/2-r);
   for(let j=0;j<=n;j++){
     const a=PI*.5*(i+j/n);
     points.push([x+r*cos(a),z+r*sin(a)]);
   }
 }
 return points;
}
function casing(b,p,w,h,l,r,col,finish=.25,n=4,cap=true){
 const path=roundPath(w,l,r,n);
 const a=path.map(([x,z])=>place(p,x,-h/2,z)),c=path.map(([x,z])=>place(p,x,h/2,z));
 b.band(a,c,col,finish);
 if(cap){b.cap(a,col,finish,true);if(cap!=='open')b.cap(c,col,finish)}
}
function cornice(b,y,w,l,r,col,h=.07,finish=.55){
 casing(b,v(0,y),w,h,l,r,col,finish,5,false);
}
function crest(b,x,y,z,scale=1){
 // Winged compass medallion on the observation car.
 const P=(a,b,c=0)=>v(x+a*scale,y+b*scale,z+c*scale);
 for(let sign of signs)for(let j=0;j<3;j++){
   let w=sign*(1.03-.164*j),d=.14-.132*j;
   b.quad(P(.17*sign,d-.057),P(w,d+.02),P(w+.09*sign,d+.095),P(.17*sign,d+.044),gold,.85);
 }
 b.rod(P(0,0,.01),P(0,0,.082),.439,bronze,40,.63);
 b.rod(P(0,0,.08),P(0,0,.12),.412,gold,40,.62);
 b.rod(P(0,0,.12),P(0,0,.138),.352,navy,40,.5);
 b.hoop(P(0,0,.134),axisZ,.326*scale,.012*scale,sun,36,4);
 for(let j=0;j<8;j++){
   let a=PI*.25*j,rad=j%2?.227:.315;
   let tip=P(rad*sin(a),rad*cos(a),.169);
   for(let k of signs)b.tri(P(0,0,.211),tip,P(.117*sin(a+k*PI/8),.117*cos(a+k*PI/8),.161),k===1?honey:gold,-.3);
 }
 b.orb(P(0,0,.20),.073*scale,.073*scale,.034*scale,0xfff6ac,10,5,-.84);
}
function bogie(b,z0,length=1.56,r=.47){
 for(let side of signs){
   const X=side*1.19;
   b.block(v(X,.61,z0),.23,.48,length+.57,dark,.25);
   b.block(v(X,.82,z0),.28,.073,length+.68,steel,.48);
   for(let z of [z0-length*.5,z0+length*.5]){
     b.rod(v(side*.83,r,z),v(side*1.12,r,z),r,ink,16,.34);
     b.rod(v(side*1.09,r,z),v(side*1.135,r,z),r*.9,steel,16,.7);
     b.rod(v(side*1.12,r,z),v(side*1.18,r,z),r*.78,charcoal,16,.35);
     b.rod(v(side*1.17,r,z),v(side*1.37,r,z),r*.35,bronze,10,.57);
     b.rod(v(side*1.345,r,z),v(side*1.389,r,z),r*.18,gold,10,.55);
   }
   for(let k=0;k<3;k++)b.block(v(side*1.315,.44+k*.075,z0),.076,.056,.85-.18*k,steel,.23);
 }
}
function frame(b,l,withWheels=true){
 casing(b,v(0,1.09),3.01,.375,l,.22,navy,.42);
 casing(b,v(0,1.288),3.13,.095,l+.06,.21,gold,.55);
 b.block(v(0,.77),1.82,.49,l*.94,dark,.4);
 for(let s of signs){
   b.block(v(1.37*s,.98),.23,.10,l*.92,bronze,.48);
   for(let k=0;k<3;k++)b.rod(v(s*(.91+k*.15),.62,-1.33),v(s*(.91+k*.15),.62,1.33),.082,k===1?gold:silk,7,.44);
   for(let z of [-1.18,-.46,.46,1.18])b.block(v(s*1.19,.61,z),.49,.32,.066,dark,.33);
   for(let j=0;j<3;j++)b.block(v(s*(1.3+.068*j),1.21-.192*j,-l*.393),.34,.073,1.04,j===0?gold:navy,.31);
 }
 if(withWheels)for(let z of signs)bogie(b,z*l*.298);
}
function barrelRoof(b,center,w,h,l,col=red,ribs=5){
 const P=(x,y,z)=>place(center,x,y,z);
 let prev,pn;
 function section(z,scale=1,raise=0){
   let pts=[],norm=[];
   for(let i=0;i<=18;i++){
     let a=PI*i/18,s=sin(a),c=cos(a);
     pts.push(P(c*w*.5*scale,s*h*scale+raise,z));norm.push(v(c*h,s*w*.5,0).normalize());
   }
   return [pts,norm];
 }
 const profile=[[-l*.5,.78,.03],[-l*.5+.095,.966,.018],[-l*.5+.28,1,0],[l*.5-.28,1,0],[l*.5-.095,.966,.018],[l*.5,.78,.03]];
 for(let [z,k,y] of profile){
   let [a,n]=section(z,k,y);
   if(prev)b.band(prev,a,col,.54,false,pn,n);
   else b.cap(a,col,.44,true);
   pn=n;prev=a;
 }
 b.cap(prev,col,.44);
 for(let j=0;j<ribs;j++){
   let z=(l-.92)*(j/(ribs-1)-.5),edge=j===0||j===ribs-1;
   let [a,n]=section(z-.023,1.006,.009),[c,m]=section(z+.023,1.006,.009);
   b.band(a,c,edge?gold:cherry,edge?.81:.45,false,n,m);
 }
 for(let side of signs){
   b.rod(P(side*(w*.5-.05),.01,-l*.47),P(side*(w*.5-.05),.01,l*.47),.041,gold,8,.7);
 }
}
// The last three metres of the observation car are an open veranda.
// The brass arch and the waist rail leave the sightline between them clear.
export const piers=[-4.095,-2.062,-.058,1.928,4.095];
function carShell(b,back){
 for(let side of signs){
   const p=(x,y,z)=>v(x*side,y,z);
   for(let [i,z] of piers.entries()){
     const end=i===0||i===4,w=end?.219:.166;
     b.block(p(1.523,2.961,z),.139,1.718,w,ivory,.42);
     b.block(p(1.594,2.972,z),.033,1.659,w-.056,end?cherry:bone,.446);
     for(let e of signs){
       b.rod(p(1.611,2.155,z+e*w*.48),p(1.611,3.819,z+e*w*.48),.031,bronze,7,.712);
       b.rod(p(1.636,2.185,z+e*w*.494),p(1.636,3.793,z+e*w*.494),.015,sun,6,.614);
     }
     if(end)b.rod(p(1.657,2.17,z),p(1.657,3.794,z),.033,gold,8,.741);
     for(let y of [2.217,3.702]){
       b.block(p(1.556,y,z),.216,.126,w+.134,bronze,.597);
       b.block(p(1.568,y+.058,z),.228,.048,w+.155,gold,.612);
     }
   }
   for(let i=0;i<4;i++){
     const start=piers[i]+.094,end=piers[i+1]-.094;
     const head=3.642;
     // Clerestory and rounded arch shoulders above clear windows.
     b.bar(p(1.561,head,start),p(1.561,head,end),.134,.058,navy,.481);
     b.bar(p(1.624,head+.022,start),p(1.624,head+.022,end),.034,.023,trimColor,.714);
     for(let s of signs){
       let old;
       const x=s>0?start:end;
       for(let j=0;j<=6;j++){
         const a=PI*.5*j/6;
         let k=p(1.606,head-.258+.258*sin(a),x+s*.232*(1-cos(a)));
         if(j)b.rod(old,k,.025,gold,6,.63,.025,true,false);
         old=k;
       }
       b.block(p(1.552,3.731,x+s*.31),.075,.181,.039,bronze,.6);
     }
     b.orb(p(1.577,3.73,(start+end)/2),.076,.091,.091,sun,6,4,-.475,false);
   }
   b.bar(p(1.54,2.14,-4.074),p(1.54,2.14,4.074),.25,.09,wine,.689);
   b.bar(p(1.647,2.14,-4.074),p(1.647,2.14,4.074),.039,.051,sun,.712);
   for(let s of signs){
     let column=v(side*1.383,2.947,s*4.335);
     b.cyl(column,.213,1.764,ivory,16,.48);
     b.block(v(side*1.294,2.941,s*4.415),.159,1.744,.16,wine,.343);
     b.rod(v(side*1.241,2.116,s*4.53),v(side*1.241,3.834,s*4.53),.035,gold,10,.693);
     if(side>0&&(s===-1||!back))b.block(v(0,2.966,s*4.46),2.553,1.798,.131,ivory,.272);
   }
 }
 if(back){
   b.block(v(0,2.128,4.449),2.71,.121,.314,bronze,.622);
   b.rod(v(-1.314,2.174,4.546),v(1.314,2.174,4.546),.066,gold,12,.723);
   for(let side of signs){
     let pt=v(1.238*side,3.501,4.523);
     for(let j=1;j<=10;j++){
       let d=j/10*PI*.5,m=v(side*(.916+.322*cos(d)),3.501+.287*sin(d),4.523);
       b.rod(pt,m,.036,brassColor,7,.784,.036,true,false);pt=m;
     }
   }
 }
}
const brassColor=0xffb334,trimColor=0xffe09a;
// Part red enamel, part vaulted glass. Each body has a different roof profile.
function roof(b,back,panes){
 const top=(a,z,d=0)=>v((1.712+d)*cos(a),3.862+(.501+d)*sin(a),z);
 function arc(a,c,z0,z1,d,color,finish,n=18,target=b){
   let near=[],far=[],norm=[];
   for(let i=0;i<=n;i++){
     let q=mix(a,c,i/n);
     near.push(top(q,z0,d));far.push(top(q,z1,d));
     norm.push(v(.501*cos(q),1.712*sin(q),0).normalize());
   }
   if(target)target.band(near,far,color,finish,false,norm,norm);
 }
 const start=back?.711:-3.176,stop=back?4.337:3.014,edge=back?.136:.526;
 if(!panes){
   for(let [z0,z1,n] of [[-4.629,start+.046,back?4:2],[stop-.049,4.629,back?0:2]]){
     barrelRoof(b,v(0,3.862,(z0+z1)*.5),3.453,.508,z1-z0,red,n);
   }
   arc(0,edge,start,stop,.008,red,.652,6);arc(PI-edge,PI,start,stop,.008,red,.652,6);
   for(const a of [edge,PI-edge])arc(a-.023,a+.023,start,stop,.024,gold,.821,2);
   const ribs=back?3:5;
   for(let i=0;i<=ribs;i++){
     let z=mix(start,stop,i/ribs),w=i===0||i===ribs?.072:.044;
     arc(edge,PI-edge,z-w,z+w,.027,navy,.717,22);
     arc(edge,PI-edge,z-w*.53,z+w*.53,.039,gold,.742,22);
   }
   for(let side of signs)b.rod(v(1.679*side,3.888,-4.306),v(1.679*side,3.888,4.296),.04,gold,8,.7);
 }else arc(edge,PI-edge,start,stop,.006,aqua,0,22,panes);
}
export function coachGlass(back){
 const panes=new Shape();
 roof(null,back,panes);
 for(let s of signs)for(let j=0;j<4;j++){
   const at=(y,z)=>v(1.553*s,y,z);
   const a=piers[j]+.06,c=piers[j+1]-.061;
   const bottom=back&&j===3?2.478:2.163;
   panes.quad(at(bottom,a),at(3.84,a),at(3.84,c),at(bottom,c),aqua,0,v(s,0,0));
 }
 return panes;
}
export function coach(back=true){
 let b=new Shape(),l=9.08;
 frame(b,l);
 casing(b,v(0,1.713),3.19,.82,l,.365,red,.4,4,back?true:'open');
 if(!back){
   for(let k of signs){
     b.block(v(k*1.496,2.092,0),.172,.059,8.538,wine,.228);
     b.block(v(0,2.083,k*4.371),2.803,.076,.309,wine,.246);
   }
 }
 cornice(b,1.45,3.217,l+.04,.381,cherry,.116);
 cornice(b,1.539,3.237,l+.052,.383,gold,.046);
 cornice(b,2.05,3.239,l+.05,.38,gold,.071);
 cornice(b,2.097,3.211,l+.031,.383,bone,.041);
 carShell(b,back);
 cornice(b,3.816,3.241,l+.049,.4,cherry,.097);
 cornice(b,3.857,3.391,l+.174,.448,navy,.076);
 cornice(b,3.904,3.417,l+.183,.449,gold,.044);
 roof(b,back);
 for(let z of back?[-3.578]:[-3.806,3.811]){
   casing(b,v(0,4.358,z),.92,.098,.793,.136,cherry,.28);
   casing(b,v(0,4.421,z),.795,.063,.695,.12,bronze,.49);
   for(let i=0;i<5;i++)b.block(v(0,4.46,z+(i-2)*.122),.68,.057,.06,gold,.57);
 }
 for(let s of signs){
   for(let j=0;j<13;j++)b.orb(v(s*1.602,1.962,(j-6)*.627),.029,.037,.037,gold,5,3,.7);
   b.block(v(s*1.598,1.862,0),.069,.376,1.412,bronze,.52);
   b.block(v(s*1.643,1.862,0),.04,.29,1.294,navy,.58);
   for(let j=-1;j<=1;j++){
     let x=s*1.679,z=j*.29;
     b.quad(v(x,1.986,z),v(x,1.862,z+.066),v(x,1.74,z),v(x,1.862,z-.066),gold,-.24);
   }
 }
 for(let s of signs){
   if(back&&s>0)continue;
   for(let k=0;k<5;k++){
     let z=(4.57+.083*k)*s;
     casing(b,v(0,2.43,z),1.82-.06*(k%2),2.51,.103,.04,k%2?dark:charcoal,.16,2);
   }
 }
 if(back){
   crest(b,0,1.854,4.604,.99);
   for(let s of signs){
     let x=s*1.205;
     let pipe=(z,k,r,col,finish=.5)=>b.rod(v(x,1.857,z),v(x,1.857,k),r,col,20,finish);
     pipe(4.48,4.693,.209,navy);pipe(4.675,4.749,.181,gold);
     pipe(4.736,4.787,.138,0xbe1126);
     b.orb(v(x,1.857,4.777),.122,.122,.073,0xff2533,14,8,-1);
     b.orb(v(x,1.874,4.836),.061,.064,.021,0xffdb84,10,5,-1);
     for(let y of [2.251,3.599])b.bar(v(s*1.328,y,4.449),v(s*1.328,y,4.675),.067,.078,gold,.7);
     b.rod(v(s*1.328,2.251,4.659),v(s*1.328,3.599,4.659),.031,gold,8,.7);
     b.rod(v(s*.93,.939,4.42),v(s*.93,.939,4.89),.134,dark,12,.26);
     b.rod(v(s*.93,.939,4.83),v(s*.93,.939,4.98),.242,steel,18,.67);
     b.rod(v(s*.93,.939,4.975),v(s*.93,.939,5),.205,dark,18,.65);
   }
   b.block(v(0,1.116,4.621),2.83,.165,.223,cherry,.41);
   b.block(v(0,.809,4.713),.33,.29,.46,bronze,.5);
   b.hoop(v(0,.609,4.861),axisX,.23,.047,steel,14,6);
 }
 return b;
}
export function tender(){
 let b=new Shape(),l=4.56;
 frame(b,l,false);
 for(let z of signs)bogie(b,z*1.22,.971,.398);
 casing(b,v(0,1.99),3.11,1.47,l,.272,cherry,.45);
 cornice(b,1.54,3.144,l+.05,.292,gold,.063);
 cornice(b,2.46,3.151,l+.061,.296,gold,.104);
 cornice(b,2.588,3.265,l+.15,.338,red,.14);
 cornice(b,2.723,3.267,l+.15,.339,navy,.134);
 const rand=rng(1658);
 for(let i=0;i<110;i++){
   let x=rand(-1.31,1.31),z=rand(-1.95,1.95);
   b.orb(v(x,3.03-.18*x*x-.06*z*z,z),rand(.19,.43),rand(.13,.36),rand(.19,.51),rand.pick([dark,navy,charcoal,ink]),6,4,.18,false);
 }
 for(let s of signs){
   b.rod(v(1.54*s,1.97,-1.35),v(1.641*s,1.97,-1.35),.21,gold,10,.69);
   b.rod(v(1.54*s,1.97,1.35),v(1.641*s,1.97,1.35),.21,gold,10,.69);
   b.block(v(1.57*s,2.02),.076,.428,1.65,gold,.58);
   b.block(v(1.62*s,2.02),.053,.34,1.53,navy,.48);
 }
 return b;
}
