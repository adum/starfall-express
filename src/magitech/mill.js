import {v,axisY,axisZ,place,PI,TAU,sin,cos} from '../math.js';
import {Shape} from '../shape.js';
import {tunnelWidth,spacing,crystal,cog,star,arc,disk,luminous,fixed,ice,mint,teal,jade,
  brass,copper,gold,cream,pink,slate} from './kit.js';

const aged=0xa05636,bronze=0x965538,oil=0x1c2740,liner=0x0a1629,lapis=0x284e72;

// The drive train is recessed into a second tier behind each mural.
function drive(){
 const b=new Shape();
 for(const k of [-1,1]){
   const x=8.101*k;
   b.block(v(x,0),2.368,9.474,.713,oil,.324);
   for(let i=0;i<3;i++){
     const j=x+.569*(i-1),r=i===1?.287:.213;
     b.cyl(v(j,0,.424),r,9.691,i===1?aged:lapis,9,.435);
     for(const y of [-3.37,.84,3.81])b.cyl(v(j,y,.454),r+.064,.224,brass,8,.467);
   }
   for(const j of [-1,1]){
     const y=(3.498+.347*k)*j;
     b.rod(v(6.928*k,y,.241),v(3.644*k,y,.241),.194,bronze,8,.433);
     b.rod(v(6.871*k,y+.333*j,.241),v(2.831*k,y+.333*j,.241),.089,teal,7,-.292);
   }
   b.hoop(v(k*5.438,-.744*k,.22),axisZ,2.284,.157,bronze,24,5,.57);
   for(const h of [-3.041,3.041]){
     const at=v(k*5.99,h,.353);
     star(b,at,.567,teal);
     b.hoop(at,axisZ,.776,.052,brass,12,4,.451);
   }
 }
 const p=v(0,0,.155);
 disk(b,p,4.367,liner,40);
 b.hoop(p,axisZ,4.472,.266,aged,32,6,.481);
 arc(b,place(p,0,0,.124),4.142,.063,jade,0,TAU,48,-.514);
 for(let i=0;i<32;i++){
   const a=i*PI/16;
   const pt=r=>place(p,r*cos(a),r*sin(a),.156);
   b.bar(pt(i%4?3.746:3.313),pt(4.091),.077,i%4?.071:.187,i%4?bronze:cream,.286,axisZ);
 }
 return b;
}

function chamber(c){
 const b=new Shape();
 const p=v(0,0,.232);
 for(const k of [-1,1]){
   b.block(v(k*4.841,.032,-.11),8.02,9.208,.612,oil,.239);
   for(const j of [-1,1]){
     const y=j*3.716;
     b.rod(v(2.388*k,y,.396),v(8.119*k,y,.408),.276,bronze,9,.472);
     b.rod(v(3.421*k,y*.934,.496),v(9.7*k,y*.934,.496),.09,c,7,-.484);
     b.block(v(8.638*k,y,.584),1.477,1.331,.582,aged,.436);
   }
   for(let i=0;i<3;i++){
     const x=(4.687+i*1.473)*k;
     b.cyl(v(x,0,.348),.632,6.427,liner,10,.482);
     b.cyl(v(x,0,.875),.197,6.316,i%2?teal:slate,8,.443);
     for(const j of [-1,1]){
       b.cyl(v(x,j*2.834,.494),.614,1.391,bronze,10,.33);
       b.cyl(v(x,j*2.284,.581),.666,.193,brass,10,.47);
     }
     for(let j=0;j<4;j++)b.cyl(v(x,1.476-j*.985,.526),.569,.146,aged,10,.424);
   }
 }
 disk(b,p,4.436,liner,28);
 for(const [r,w,mat] of [[4.317,.194,brass],[3.987,.123,aged],[3.447,.051,c],[2.811,.039,slate]]){
   b.hoop(p,axisZ,r,w,mat,24,6,mat===c?-.576:.467);
 }
 for(let j=0;j<12;j++){
   const a=j*TAU/12;
   star(b,place(p,3.787*cos(a),3.787*sin(a),.116),.227,gold,4,-.23,a);
 }
 return b;
}

function relay(){
 const b=new Shape();
 b.rod(v(0,0,-.071),v(0,0,.115),1,teal,12,.473,.847);
 b.hoop(v(0,0,.137),axisZ,.673,.117,gold,12,5,.526);
 star(b,v(0,0,.167),.619,mint);
 return b;
}
function movingCrystal(c){
 const b=new Shape();
 crystal(b,v(),.87,2.246,c);
 b.hoop(v(),axisY,1.167,.079,brass,18,5,.641);
 b.hoop(v(),v(.461,.792,-.49),1.464,.064,gold,18,5,.628);
 return b;
}

// Mounted high enough that the departing figures pass below.
// The wheel hangs on twin rods from the ceiling spine.
function hanger(){
 const b=new Shape();
 const p=v(0,24.664);
 for(const k of [-1,1]){
   const q=place(p,k*3.176,5.956,0);
   b.rod(q,place(p,k*1.948,.352,0),.151,brass,8,.447);
   b.rod(place(q,.613*k,0,0),place(p,2.427*k,.438,0),.081,teal,7,-.64);
   b.rod(place(p,k*13.317,-7.021,0),place(p,2.233*k,.458,0),.191,copper,8,.394);
   b.rod(place(p,k*14.616,-5.948,0),place(p,2.191*k,.957,0),.062,teal,7,-.474);
   for(let i=0;i<4;i++){
     const x=k*(6.248+i*2.241);
     const y=22.362-i*1.491;
     b.cyl(v(x,y-.713),.087,2.13,brass,7,.453);
     crystal(b,v(x,y-1.983),.334,.829,i%2?gold:teal);
   }
 }
 b.rod(place(p,0,0,-.558),place(p,0,0,.145),3.196,oil,20,.417);
 b.hoop(p,axisZ,3.322,.254,brass,36,7,.528);
 b.hoop(place(p,0,0,.146),axisZ,3.034,.074,jade,36,5,-.79);
 b.cyl(place(p,0,-3.244,0),.759,.741,brass,12,.456,.927);
 crystal(b,place(p,0,-4.773,0),.776,1.533,ice);
 return b;
}

export function* mill(land){
 const {cast}=land;
 const gear=cast.piece(()=>cog(24,bronze),24,false);
 const pinion=cast.piece(()=>cog(12,aged),32,false);
 const brake=cast.piece(relay,24,false);
 const drives=fixed(land.model('drive',drive),112);
 const overhead=fixed(land.model('hanger',hanger),137);
 const inks=[jade,pink,ice];
 const crystals=inks.map(c=>cast.piece(()=>movingCrystal(c),8,false));
 const cells=inks.map(c=>fixed(land.model('cell'+c,()=>chamber(c)),113));
 yield;
 for(let i=-1;i<6;i++){
   const station=53+spacing*i;
   land.props.put(overhead,v(0,0,-station));
   luminous(land,station,v(0,19.883,1.15-station),7.926,ice,.423,1.322);
   cast.callbacks.push(({s,age})=>{
     if(station-s>122||station-s< -26)return;
     cast.stamp(gear,null,v(0,24.664,.523-station),0,2.727,0,-.495*age);
     cast.stamp(brake,null,v(0,24.664,.943-station),0,.88,0,.72*age);
   });
   for(const k of [-1,1]){
     const idx=(i+2+(k<0?1:0))%3;
     const pump=i>=0&&(k<0?i%2===0:i%2===1);
     const yaw=-k*PI/2,origin=v(k*(tunnelWidth-.112),6.373,-station);
     land.props.put(pump?cells[idx]:drives,origin,1,yaw);
     const at=(x,y,d)=>place(origin,-k*d,y,k*x);
     if(pump)luminous(land,station,at(0,0,2),8.199,inks[idx],.511,1.267);
     cast.callbacks.push(({s,age})=>{
       const d=station-s;
       if(d>102||d< -26)return;
       const spin=age*.476+.69*i;
       if(pump){
         cast.stamp(crystals[idx],null,at(0,.463*sin(age*2.831+i),1.016),yaw+spin*3);
         for(const sign of [-1,1]){
           cast.stamp(pinion,null,at(6.161*sign,.847*sin(4*spin+sign),1.363),yaw,1.349,0,sign*spin*1.8);
         }
       }else{
         cast.stamp(gear,null,at(0,0,.721),yaw,3.736,0,k*spin);
         cast.stamp(brake,null,at(0,0,1.179),yaw,1.203,0,k*spin);
         for(const sign of [-1,1])cast.stamp(pinion,null,at(5.208*sign,-.739*sign,.705),yaw,1.824,0,-k*spin*2+.209);
       }
     });
   }
   yield;
 }
}
