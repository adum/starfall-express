import {v,place,axisZ,PI,sin,cos,tint,lerp,smooth,abs} from '../math.js';
import {Shape} from '../shape.js';
import {tube,gold,brass,lightGold,ink,midnight,ruby,vellum,paper,peacock,lilac} from './kit.js';

export const fur=[0xe55b26,0xffe3bd,0x884238,0x37334b];
const pale=[0xffdfa5,0xfff2da,0xffd691,0xffdc9a];
const rose=0xfc9988;

function specs(b,z,h,r,centers){
 for(const k of [-1,1]){
   b.hoop(v(k*centers,h,z),axisZ,r,.037,brass,23,5,.628);
   b.hoop(v(k*centers,h,z+.028),axisZ,r,.019,lightGold,11,4,.59,.24,2.419);
   b.rod(v(k*(centers+r),h,z),v(k*1.063,h,.131),.034,gold,5,.577);
   b.hoop(v(k*centers,h,z+.019),axisZ,r*.806,.025,paper,6,4,-.22,.72,1.466);
 }
 b.hoop(v(0,h,z),axisZ,centers-r,.032,gold,9,4,.65,0,PI);
}
function ear(b,k,c,pink,cat){
 const tip=v(k*(cat?.964:1.068),cat?1.26:1.572,-.079);
 const a=v(k*.252,.687,.314),d=v(k*1.024,.326,.097),rear=v(k*.61,.507,-.542);
 b.tri(a,tip,d,c,.142);b.tri(a,rear,tip,c,.099);b.tri(d,tip,rear,c,.081);
 b.tri(lerp(tip,a,.219),lerp(tip,d,.222),place(tip,0,0,.021),ink,.067);
 b.tri(place(lerp(tip,a,.864),k*.124,0,.062),place(lerp(tip,d,.746),-k*.059,0,.082),
   place(lerp(tip,rear,.265),0,0,.276),pink,.086);
}

export function owlHead(details=false){
 const b=new Shape();
 b.orb(v(0,.028,-.081),1.197,1.01,1.025,0x743444,20,12,.108,true,.617);
 b.orb(v(0,-.223,.416),1.059,.775,.69,vellum,18,10,.08,true,.691);
 for(const k of [-1,1]){
   const core=v(k*.492,.102,.663);
   b.orb(core,.684,.778,.442,0xc78951,14,10,.115);
   b.orb(place(core,0,.012,.054),.614,.686,.452,paper,14,10,.085);
   const pt=(x,y,z)=>v(k*x,y,z);
   // Brush-like tufts, not horns. Each side has its own ochre inner vane.
   b.tri(pt(.272,.757,.548),pt(1.215,1.173,-.119),pt(1.061,.22,.496),0x713340,.147);
   b.tri(pt(.272,.757,.548),pt(.738,.614,-.724),pt(1.215,1.173,-.119),0x9d5537,.113);
   b.tri(pt(.738,.614,-.724),pt(1.061,.22,.496),pt(1.215,1.173,-.119),0x733246,.132);
   b.tri(pt(.483,.711,.553),pt(1.126,1.069,.086),pt(.956,.643,.515),0xe7953a,.131);
   b.orb(pt(.773,-.272,1.009),.154,.082,.052,0xff9b77,9,5,.078);
   if(details){
     for(let j=0;j<9;j++){
       const a=.041+j*.318;
       const p=pt(.49+.603*cos(a),.08+.699*sin(a),.891);
       b.rod(p,place(p,.117*k*cos(a),.139*sin(a),-.117),.041,lightGold,5,.294,.019);
     }
   }
 }
 b.rod(v(0,-.114,1.064),v(0,-.381,1.355),.166,0xf6952f,7,.287,.021,false);
 b.rod(v(0,-.011,1.102),v(0,-.269,1.438),.208,0xffb839,7,.349,.012,false);
 for(let j=-1;j<=1;j++){
   b.rod(v(j*.196,.722,.683),v(j*.189,.55+abs(j)*.109,.989),.089,0x8c4833,6,.176,.016);
 }
 specs(b,1.212,.118,.433,.503);
 return b;
}

export function head(id){
 if(id===2)return owlHead();
 const b=new Shape(),c=fur[id],white=pale[id];
 const bun=id===1,fox=id===0,cat=id===3;
 for(const k of [-1,1]){
   if(bun){
     const a=v(k*.288,.47,0),d=v(k*.606,1.995,-.23);
     b.rod(a,d,.259,c,11,.074,.274);
     b.orb(d,.274,.333,.286,c,10,6,.091);
     b.rod(place(a,0,.19,.125),place(d,0,0,.14),.142,rose,8,.063,.178);
     b.orb(place(d,0,0,.141),.18,.234,.182,rose,9,5,.08);
   }else ear(b,k,c,fox?0x91302c:rose,cat);
 }
 b.orb(v(0,.011),1.127,.916,.896,c,16,10,.11,true,.729);
 for(const k of [-1,1]){
   const p=v(k*.517,-.28,.482);
   b.orb(p,.577,.436,.469,white,13,7,.061);
   if(fox||cat){
     for(let i=0;i<3;i++){
       const a=v(.742*k,.178-.204*i,.24),d=v(k*(1.327-.073*i),.113-.299*i,.338);
       b.rod(a,d,.329,i?white:c,7,.061,.016,false);
     }
     b.orb(v(k*.449,.536,.721),.119,.058,.043,cat?ink:0x772532,8,4,.123);
   }
   b.orb(v(.745*k,-.168,.917),.146,.074,.05,rose,9,5,.081);
   b.orb(v(k*.169,-.279,.861),.269,.224,.262,white,11,6,.079);
   if(!fox){
     for(let j=0;j<3;j++){
       b.rod(v(.481*k,-.267-.062*j,.961),v(1.168*k,-.191-.188*j,.867),.016,cat?paper:0xc57d56,5);
     }
   }
   const mouth=[];
   for(let j=0;j<=5;j++){
     const a=PI*j/5;
     mouth.push(v(k*(.101+.101*cos(a)),-.361-.068*sin(a),1.101));
   }
   tube(b,mouth,.019,ink,.035,5);
 }
 b.orb(v(0,-.189,1.082),.163,.11,.106,fox?ink:0xca645d,10,6,.288);
 if(fox||bun)specs(b,1.019,.121,.314,.461);
 return b;
}

// The eyelids close around the pupil. Highlights travel with the eyes.
export function eye(owl){
 const b=new Shape();
 if(owl){
   b.orb(v(),.296,.316,.171,0x4b2131,15,9,.05);
   b.orb(v(0,0,.069),.277,.291,.123,0xf4a332,15,9,.14);
 }
 b.orb(v(0,0,.134),owl?.214:.126,owl?.234:.193,.106,0x211329,14,8,.215);
 b.orb(v(-.053,.081,.221),.061,.065,.037,paper,8,5,-.578);
 b.orb(v(.058,-.069,.232),.026,.026,.016,paper,6,4,-.418);
 return b;
}
export function blink(age,seed){
 const phase=sin(age*1.834+seed);
 return 1-.962*smooth(.98,.999,phase);
}

export function waistcoat(id){
 const b=new Shape(),clothing=[peacock,lilac,midnight,0x466395][id];
 b.orb(v(0,.226),1.037,1.273,.747,clothing,15,9,.117,true,.642);
 b.orb(v(0,.343,.426),.687,.936,.434,paper,11,7,.07);
 for(const k of [-1,1]){
   b.tri(v(k*.111,.626,.859),v(k*.754,1.302,.364),v(k*.615,.515,.756),tint(clothing,1.35),.148);
   b.rod(v(k*.489,1.076,.74),v(k*.076,1.026,.851),.231,ruby,8,.259,.087,false);
 }
 b.orb(v(0,1.035,.931),.121,.119,.113,gold,8,5,.51);
 for(let j=0;j<3;j++)b.orb(v(0,.711-.294*j,.851),.066,.066,.041,brass,7,4,.47);
 return b;
}
export function arm(id){
 const b=new Shape();
 b.orb(v(0,0,.433),.253,.269,.64,[peacock,lilac,midnight,0x466395][id],11,6,.122);
 b.rod(v(0,0,.717),v(0,0,.812),.227,gold,9,.437);
 b.orb(v(0,0,1),.237,.227,.264,fur[id],9,6,.068);
 b.orb(v(-.183,.062,.973),.112,.119,.145,pale[id],8,5,.099);
 return b;
}
