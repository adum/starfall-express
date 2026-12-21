import {TAU,PI,sin,cos,ceil,rng} from '../math.js';
import {ink,gold,ruby,brass,paper,peacock,midnight,lightGold} from './kit.js';

// Hand lettering in coordinates of the printed sheet. The outlines,
// pictures and text follow the same curvature as the physical pages.
const initials={
 S:['60100103145465685909'],
 T:['0060','3039','1949'],A:['09204069','1555'],
 R:['09005061645505','3569'],F:['090060','0454'],
 L:['00096967','0020'],E:['60000969','0454','6062'],
 X:['0069','6009'],P:['09005061645505'],
 O:['105061685919080110'],N:['09006960'],B:['09005061635404','5465685909']
};
export function heading(b,word,at,color=0x70142d){
 const w=1.379/word.length,unit=w/9.56;
 for(let i=0;i<word.length;i++){
   for(const path of initials[word[i]]){
     const pt=j=>at((i-.5*(word.length-1))*w+(Number(path[j])-3)*unit,-1.018+.0264*Number(path[j+1]),.043);
     for(let j=2;j<path.length;j+=2){
       const a=pt(j-2),d=pt(j),axis=d.clone().sub(a).setLength(unit*.629);
       b.bar(a.sub(axis),d.add(axis),unit*1.42,unit*1.39,color,.084);
     }
   }
 }
}

export function illustration(b,k,sheet){
 const at=(x,z,y=.021)=>sheet(.5+x*k/1.836,z,y);
 const r=rng(k*4836);
 const rect=(x,z,w,h,c,y=.077,finish=.087)=>{
   const n=ceil(w/.115);
   const pt=(i,t)=>at(x+w*(i/n-.5),z+t*h,y);
   for(let j=0;j<n;j++)b.quad(pt(j,-.5),pt(j+1,-.5),pt(j+1,.5),pt(j,.5),c,finish);
 };
 const disk=(x,z,w,h,c,y=.069)=>{
   const p=at(x,z,y);
   const pt=i=>at(x+w*cos(i*TAU/18),z+h*sin(i*TAU/18),y);
   for(let j=0;j<18;j++)b.tri(p,pt(j),pt(j+1),c,.089);
 };
 const sparkle=(x,z,d)=>{
   const p=at(x,z,.048);
   const pt=i=>at(x+(i%2?.274:1)*d*cos(i*PI/4),z+(i%2?.38:1.36)*d*sin(i*PI/4),.049);
   for(let j=0;j<8;j++)b.tri(p,pt(j),pt(j+1),lightGold,-.242);
 };
 heading(b,k<0?'STARFALL':'EXPRESS',at);
 rect(0,.029,1.363,1.273,brass,.019);
 rect(0,.029,1.302,1.216,midnight,.032);
 for(let j=0;j<24;j++)sparkle(r(-.611,.623),r(-.531,.569),r(.014,.048));
 for(let j=0;j<3;j++){
   const w=r(.912,1.276);
   rect((1.231-w)*-.5,.794+j*.107,w,.034,ink,.026);
 }
 if(k<0){
   disk(-.327,-.254,.214,.221,0xffc355);
   disk(-.231,-.316,.202,.211,midnight,.084);
   // Brass engine, cab, steam and drive wheels.
   rect(0,.449,1.262,.036,lightGold,.044);
   rect(-.037,.279,1.047,.082,brass);
   rect(.131,.122,.638,.253,ruby);
   rect(-.263,.004,.408,.456,ruby);
   rect(-.263,-.236,.501,.052,gold,.096);
   for(let i=0;i<2;i++)rect(-.352+i*.186,-.085,.118,.151,lightGold,.107);
   rect(.292,-.086,.113,.272,peacock,.099);
   rect(.292,-.219,.236,.055,gold,.113);
   for(let i=0;i<3;i++){
     rect(.023+.153*i,.112,.026,.239,gold,.123);
     disk(.239-.094*i,-.322-.061*i,.041+i*.013,.044,paper,.107);
   }
   disk(.453,.062,.074,.079,lightGold,.118);
   for(let i=0;i<4;i++){
     disk(-.404+i*.244,.324,.113,.112,gold,.109);
     disk(-.404+i*.244,.324,.069,.068,ink,.122);
   }
   rect(-.063,.329,.782,.029,paper,.132);
 }else{
   disk(.093,-.047,.346,.343,peacock,.119);
   disk(.134,-.096,.276,.279,0x359595,.14);
   const pt=(j,r)=>at(.116+r*cos(TAU*j/48),-.047+.42*(r-.312)*sin(TAU*j/48)-r*.444*cos(TAU*j/48),j<=24?.213:.069);
   for(let j=0;j<48;j++)b.quad(pt(j,.557),pt(j,.654),pt(j+1,.654),pt(j+1,.557),lightGold,.269);
   disk(-.411,-.325,.098,.106,gold,.087);
   sparkle(-.326,.304,.108);sparkle(.486,.242,.081);
 }
}
