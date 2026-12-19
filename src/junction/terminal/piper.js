import {v,axisZ,PI,sin,cos,place,tint} from '../../math.js';
import {Shape} from '../../shape.js';
import {arc,both,steps,tube,lathe,pose,join} from '../form.js';
import {hide,coat,trim} from '../palette.js';
import {marine,ink,copper,gold,honey,pearl,ice,rose} from '../kit.js';

export function claws(){
 const b=new Shape();
 for(const j of both){
   const m=v(j*.529,.113);
   b.rod(m,place(m,0,.974,-.096),.129,gold,8,.529,.18);
   b.rod(place(m,0,.194,-.015),place(m,0,.298,-.025),.186,copper,8,.711);
   b.orb(m,.324,.143,.341,honey,10,6,.439);
   for(let i=-1;i<=1;i++){
     const d=.198*i;
     const p=place(m,d,.007,.162);
     const q=place(m,d*1.164,-.128,.384);
     b.rod(p,q,.101,gold,7,.498,.076);
     b.orb(q,.08,.102,.083,honey,7,5,.568);
   }
 }
 return b;
}

export function piper(){
 const b=new Shape();
 b.orb(v(0,-.057,-.427),.961,.787,.842,coat,16,9,.651,true,.761);
 b.orb(v(0,.041),1.081,.922,.842,hide,18,11,.547,true,.698);
 b.orb(v(0,-.194,.083),1.053,.741,.838,pearl,17,10,.298);
 for(const j of both){
   // Eyebrows curl back to a pair of receiver discs.
   b.orb(v(.521*j,.379,.316),.541,.597,.549,hide,13,9,.514);
   b.orb(v(.539*j,.456,.52),.445,.473,.456,pearl,12,8,.284);
   const p=(x)=>v(j*x,.026,-.076);
   b.rod(p(.947),p(1.278),.352,coat,12,.481,.387);
   b.rod(p(1.177),p(1.301),.415,gold,12,.63,.368);
   b.rod(p(1.275),p(1.348),.29,trim,10,-.829);
   for(let k=0;k<3;k++){
     const p=v(j*(.772+.102*k),-.193+.064*k,.664-.143*k);
     b.orb(p,.084,.077,.09,k===1?hide:rose,7,4,-.62);
   }
 }
 for(let i=-1;i<=1;i++){
   const p=v(.182*i,.854-.061*i*i,-.15);
   const a=arc(p,place(p,0,.23,.087),place(p,.178*i,.244,-.152),place(p,.201*i,.302-.096*i*i,-.466));
   tube(b,steps(5,a),u=>.124-.098*u,i?trim:coat,.367,7,true);
 }
 return b;
}

// A whole horn is a flexible part of each bird. The rolled metal rim
// follows the squashing of the air chamber, as does the tongue inside.
export function speaker(){
 const b=new Shape(),bell=new Shape();
 lathe(bell,v(),[
   [0,.347],[.227,.409,coat],[.296,.426,copper],[.354,.397,gold],
   [.523,.541,honey],[.637,.713,gold],[.672,.779,trim,-.74],
   [.784,.761,trim,-.92],[.83,.704,pearl,-.7],
   [.788,.619,gold],[.674,.557,copper],[.579,.41,marine],[.422,.26,ink],[.413,.013,ink]
 ],19);
 join(b,bell,pose(v(),0,PI*.5));
 b.orb(v(0,-.227,.576),.192,.138,.049,rose,10,6,-.762);
 b.rod(v(0,.369,.554),v(0,.216,.577),.046,copper,7,.451);
 b.orb(v(0,.211,.579),.089,.116,.064,rose,8,5,.42);
 for(const j of both){
   b.orb(v(.411*j,.317,.778),.038,.086,.047,ice,6,4,-.891);
 }
 return b;
}

export function feathers(){
 const b=new Shape();
 for(let j=0;j<4;j++){
   const a=.911-.51*j;
   const r=1.142-.131*j;
   const v1=v(r*cos(a),r*sin(a),-.097);
   const p=arc(v(),v(.393,.026),place(v1,-.447,-.18,-.177),v1);
   tube(b,steps(7,p),u=>.049+.148*sin(PI*u)**.713,j%2?tint(hide,.82):coat,.29,8,true);
   b.orb(p(.976),.109,.112,.116,trim,8,5,-.778);
 }
 return b;
}

export function soundWave(){
 const b=new Shape();
 for(const j of both){
   const a=j<0?PI:0;
   b.hoop(v(),axisZ,1,.043,trim,12,5,-.892,a-.629,a+.629);
 }
 return b;
}
