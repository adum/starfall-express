import {v,TAU,cos,sin,atan2,place,turn,tint,rng,windowed,clamp} from './math.js';
import {Shape} from './shape.js';
import {soot,cloth,hollow} from './embers-light.js';

const wool=[0x252330,0x29252c,0x22272c,0x302831];
const shoulders=standing=>standing?3.16:1.86;

// Cross sections of the mantle, gathered at the shoulder and pooled on
// the ground. The extra length at the front covers the bent knees.
function mantle(kind,standing){
 const b=new Shape(),c=wool[kind],height=shoulders(standing),knees=standing?0:1;
 const fold=(y,rx,rz,z,droop=0)=>Array.from({length:32},(_,i)=>{
   const a=TAU*i/32,pleat=1+.071*cos(a*9+kind+.25*y)+.039*sin(14*a-y*.44);
   const f=cos(a);
   return v(sin(a)*rx*pleat,y-droop*(f*f+.23*sin(3*a+kind)),z+rz*f*pleat);
 });
 let previous;
 for(const [y,w,d,z] of [
   [-.031,1.17+.23*knees,.984+.35*knees,.039],
   [.17,1.134+.19*knees,.945+.34*knees,.04],
   [.63,.951+.26*knees,.793+.412*knees,.09],
   [height*.67,.867+.258*knees,.676+.366*knees,.103],
   [height*.874,1.011,.701,.049],
   [height,.848,.627,.165],
   [height+.33,.48,.43,.243]
 ]){
   const next=fold(y,w,d,z);
   if(previous)b.band(previous,next,c,cloth);
   previous=next;
 }
 // A double cowl hangs below the opening, with a narrow turned hem.
 for(let i=0;i<2;i++){
   const below=height-.32+.24*i;
   const edge=fold(below,1.128-.063*i,.853-.045*i,.183,.24-.07*i);
   const seam=fold(below+.047,1.133-.068*i,.864-.041*i,.192,.24-.07*i);
   const collar=fold(height+.19,.589,.46,.14,.13);
   b.band(edge,seam,tint(c,2.03),cloth);
   b.band(seam,collar,tint(c,1.31+i*.21),cloth);
 }
 for(const side of [-1,1]){
   const h=height-.71;
   const arm=v(.94*side,h,.46),sleeve=v((standing?.41:.19)*side,h+.03,standing?.96:1.15);
   b.rod(v(.793*side,height-.024,.037),arm,.308,c,9,cloth,.337,false);
   b.rod(arm,sleeve,.332,tint(c,1.18),10,cloth,.385,false);
   b.rod(sleeve,place(sleeve,-.085*side,.012,.027),.355,tint(c,1.61),10,cloth,.313,false);
 }
 if(standing&&kind%2===0){
   b.rod(v(.779,0,1),v(.496,3.61,1.064),.069,0x584338,7,soot,.084,false);
   b.rod(v(.496,3.61,1.064),v(.637,3.913,1.039),.084,0x534135,7,soot,.055,false);
 }
 return b;
}

// The front rim curls inward to an entirely lightless lining. There is
// deliberately no head, face or eye geometry inside it.
function hood(kind){
 const b=new Shape(),c=wool[kind];
 const loop=(w,h,y,z,tip)=>Array.from({length:20},(_,i)=>{
   const a=TAU*i/20,t=cos(a),point=Math.max(0,t)**(kind===1?3:9);
   const crown=[.24,1.12,1.93,.58][kind],width=kind===3?1.11:kind===2?.93:1;
   return v(width*w*sin(a)*(1-.16*t),y+h*t+tip*crown*point,z+.127*t+.08*point-.035*cos(a*3));
 });
 let last;
 for(const [w,h,y,z,point,light] of [
   [.045,.068,.56,-.644,.038,.7],
   [.51,.574,.48,-.493,.128,.79],
   [.727,.791,.46,-.137,.13,1],
   [.754,.831,.452,.27,.184,1.15],
   [.667,.77,.424,.641,.185,1.31],
   [.611,.705,.418,.751,.176,1.7],
   [.535,.643,.394,.736,.143,2.56],
   [.52,.614,.396,.67,.139,.82]
 ]){
   const next=loop(w,h,y,z,point);
   if(last)b.band(last,next,tint(c,light),cloth);
   else b.cap(next,c,cloth);
   last=next;
 }
 const well=v(0,.39,.54);
 for(let i=0;i<last.length;i++)b.tri(last[i],last[(i+1)%last.length],well,0,hollow);
 return b;
}

export function boatman(b,p){
 b.add(mantle(3,true),p);
 b.add(hood(3),place(p,0,shoulders(true)+.31,.418));
}

// Leave the approach to the fire open, like a horseshoe. Neighbours
// share its warmth but never turn or bow at quite the same instant.
export function watchers(land,camp){
 const {p,count,size,bearing,seed}=camp,r=rng(seed+442);
 for(let i=0;i<count;i++){
   const arc=count===2?1.17:count===3?1.67:count===4?2.08:2.39;
   const a=bearing+(count===1?.61:arc*(2*i/(count-1)-1))+r(-.084,.084);
   const kind=r.int(0,3),standing=(i===1||count===1)&&r()<.76||count>=5&&i===3&&r()<.28;
   const face=a+r(-.146,.146),scale=size*r(.91,1.1);
   const foot=p.clone().add(turn(v(0,0,-r(3.26,3.87)*size),a));
   land.put('cloak'+kind+standing,()=>mantle(kind,standing),foot,scale,face);
   camp.hems.push({foot,width:(standing?.98:1.18)*scale});
   const base=foot.clone().add(turn(v(0,shoulders(standing)+.31,.418).multiplyScalar(scale),face));
   const head=land.actor('cowl'+kind,()=>hood(kind),base,scale,face);
   const phase=r(0,TAU),delay=r(.043,.47),lean=r(.136,.33);
   camp.watchers.push((state,camera,answer)=>{
     const time=state.age,breath=sin(time*1.46+phase);
     const look=atan2(camera.x-base.x,camera.z-base.z)-face;
     const wave=answer*windowed(delay,delay+.65,delay+1.27,delay+2.34,state.wave);
     head.rotation.set(lean+.041*breath-.4*wave,
        face+.045*sin(time*.81+phase)+wave*clamp(atan2(sin(look),cos(look)),-.99,.99),.048*sin(phase),'YXZ');
     head.position.y=base.y+scale*(.024*breath+.11*wave);
   });
 }
}
