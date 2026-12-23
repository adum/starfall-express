import {T,v,PI,sin,cos,lerp,clamp,windowed,smooth,mix,min,max,hash} from '../math.js';
import {Company} from '../shape.js';
import {timeline,SECONDS} from '../track.js';
import {lamp,gold,honey} from './tile.js';
import {replyNotes,noteGap} from './score.js';
import {weave,corner} from './silk.js';
import {street,canWave} from './line.js';
import {passenger,cargo,guide} from './travellers.js';

// The pilot stays clear of the two parapets and dips under the strings
// of lamps at the souk. Positions are in the moving frame of the track.
// Time, lateral offset, height, lead, bearing, nose up, bank.
const flight=[
 [-4,19,16,67,.23,.21,.12],
 [-2.46,12,9,32,.36,.18,.21],
 [-1.63,7.394,7.433,15,.48,.26,.38],
 [-.51,9.16,5.32,8.35,-.24,.266,-.23],
 [.86,10.05,5.71,7.4,-.28,.293,-.295],
 [2.27,9.13,6.52,8.1,.29,.252,.347],
 [3.79,6.4,8.14,13,.11,.18,.21],
 [5.38,8.28,5.71,10.36,-.19,.056,-.213],
 [6.91,8.91,5.21,7.12,.173,.27,.154],
 [7.92,7.9,7.32,8.42,.369,.489,.53],
 [8.82,-.87,11.24,9.71,.831,.215,.62],
 [10.24,-6.79,8.71,5.26,.56,.131,.264],
 [11.57,-6.34,7.734,4.82,-.38,.087,-.5],
 [12.54,-4.8,9.42,5.17,-.577,.356,-.68],
 [13.63,2.4,11.174,9,-.79,.18,-.75],
 [14.53,9.848,7.476,8.88,-.58,.087,-.519],
 [15.91,10.86,5.612,7.94,.274,.26,.232],
 [17.12,10.27,6.442,8.34,.45,.313,.42],
 [18.74,7.32,8.939,11.74,-.23,.28,-.12],
 [20.09,10.82,6.13,18,-.39,.13,-.52],
 [21.48,10.21,4.26,9.14,.174,.23,.11],
 [22.68,9.37,5.884,7.44,.426,.316,.32],
 [24.16,7.43,7.98,9.11,-.31,.581,-.48],
 [25.63,19.6,13,26,-.75,.34,-.81],
 [27.52,57,36,86,-.21,.34,-.21]
];
export function pilot(t,narrow=0){
 let j=0;
 while(j<flight.length-2&&t>flight[j+1][0])j++;
 const p=flight[max(0,j-1)],a=flight[j],b=flight[j+1],q=flight[min(j+2,flight.length-1)];
 const span=b[0]-a[0],f=clamp((t-a[0])/span);
 const slope=(l,c,r,k)=>(r[k]-c[k])*(c[k]-l[k])<=0?0:(r[k]-l[k])/(r[0]-l[0]);
 const key=a.map((x,k)=>mix(x,b[k],f*f*(3-2*f))+span*f*(1-f)*
   ((1-f)*slope(p,a,b,k)-f*slope(a,b,q,k)));
 // In narrow windows fly a little further ahead, inside the frame
 // on both banks without panning away from the train.
 const clearance=windowed(21.96,23.59,24.33,25.3,t);
 key[1]*=1-narrow*(key[1]>0?.224-.14*clearance:.081);
 key[3]+=narrow*2.48;
 return key;
}

// The other traffic crosses the rails in different directions and at
// different speeds. A few riderless carpets give a clear view of the weave.
const procession=[
 // crossing, duration, direction, depth, height, slope along track, scale, pattern, passenger
 [-1.98,4.3,1,51,14,-6,1.16,3,0],
 [-.53,4.1,1,18,13,-8,1.08,1,3],
 [.18,4.1,1,21,14,-8,.868,2,-1],
 [1.792,3.7,-1,13,11.16,-7,.964,2,1],
 [2.466,3.4,-1,16.49,13,-17.68,1.19,0,-1],
 [5.9,6,1,23,28,-14,1.38,3,3],
 [9.74,4.2,-1,22,15,-6,1.234,2,2],
 [10.953,4.7,-1,49,13,-8,1.274,0,3],
 [11.67,5.6,1,55,12,-8,.938,3,0],
 [12.806,4.3,1,23,13,-9,1.23,1,1],
 [13.66,3.46,1,18,16,-7,.973,3,-1],
 [14.98,5.29,-1,31,12,5,1.092,0,3],
 [15.63,5.29,-1,26,15,4,1.207,2,2],
 [16.326,5.07,-1,26,11,3,.964,3,-1],
 [17.951,5.28,1,39,12,-6,1.04,1,0],
 [19.252,4.67,1,48,15,-3,1.244,0,-1],
 [21.38,4.18,1,23.28,9,-6,1.056,3,2],
 [24.677,4.15,1,29,13,-3,.938,2,0]
];
const paints=[0xffb428,0x53ebff,0xf28fe7,0xff8646];
const glass=[honey,0xf04426,0x24cfbe];

function traffic(pass,t){
 const [at,duration,side,depth,altitude,slope]=pass,u=t-at,k=u/duration;
 const d=depth+u*slope;
 return [t,side*(.4+k*68),altitude+1.167*sin(t*3.14+depth)-9.26*k*k,d,
   -side*(.827-.024*slope)+.214*cos(t*1.52),.103+.13*cos(t*3.14+depth),side*(.42*sin(5.315*k)-.167)];
}
function carpetPose(company,route,s,key,k,reply){
 const [t,x,y,ahead,yaw,pitch,bank]=key;
 const road=street(route,s+ahead);
 const p=road.at(x,road.h+y+.197*sin(t*3.226)+.7*reply);
 return company.pose(p,road.yaw+yaw,k,pitch+.057*sin(4*t+x),bank+.067*sin(4.9*t)+.162*reply*sin(7*t)).clone();
}

export function answer(age,wave){
 return canWave(age-wave)?windowed(0,.395,1.457,2.662,wave):0;
}

export function* carpets(land,glints,lights){
 const {view,route}=land,company=new Company(land);
 const capacity=procession.length+1;
 const targets=Array.from({length:capacity},()=>({node:new T.Object3D(),radius:2.818,y:.682}));
 const active=[];
 let narrow;
 const rug=company.piece(weave,capacity);
 const loom=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2);
 rug.material=view.lanternFX.silk;
 rug.geometry.setAttribute('loom',loom.setUsage(T.DynamicDrawUsage));
 yield;
 const merchant=guide(company,glints);
 const lampLight={p:v(),s:0,power:1.86,r:2.8};
 lights.push(lampLight);
 const pilots=[];
 yield;
 for(let kind=0;kind<4;kind++)pilots.push(company.piece(passenger(kind),capacity));
 const fruit=company.piece(cargo,capacity);
 yield;
 const tokens=glass.map(c=>company.piece(()=>lamp(c),replyNotes.length*2,false));
 function spawn(xform,clock,dye,k){
   const i=rug.count;
   const hit=targets[i];
   hit.node.matrixWorld.copy(xform);hit.radius=2.771*k;
   active.push(hit);
   loom.setXY(i,clock,dye);
   company.put(rug,xform);
 }
 const length=view.tile?8:14;
 const wakes=(mat,time,ink,id,lead)=>{
   for(const s of [-1,1]){
     const p=corner(s,1,time).applyMatrix4(mat);
     glints.add(p,.546,paints[ink],.798,1.52);
     const tail=s===1?1:0;
     if(lead||id%2===tail)glints.add(p,.929,paints[ink],.173);
   }
 };
 function ribbons(t,pass,idx,reply){
   const lengthScale=pass?pass[6]:1.022,color=pass?paints[pass[7]]:gold;
   const count=pass?length:length*2;
   for(let j=1;j<=count;j++){
     const fraction=j/count,ago=fraction*(pass?.856:.585),time=t-ago;
     const pos=pass?traffic(pass,time):pilot(time,narrow);
     const s=timeline(route.index*SECONDS+time).s;
     const basis=carpetPose(company,route,s,pos,lengthScale,pass?0:reply);
     for(let x of [-1,1]){
       const u=hash(j,idx,x);
       const p=corner(x,1,time*5.213+idx).applyMatrix4(basis);
       p.y-=ago*ago*(.7+u*3);
       p.x+=ago*(u-.5)*1.162;
       const a=(1-fraction)*(.67+.22*sin(u*126+time*9.128));
       glints.add(p,.206+u*.234,color,a,1.33*u);
       if(!pass)glints.add(p,.716,color,.099*a);
     }
   }
 }
 company.callbacks.push(({age:t,s,wave=Infinity})=>{
   active.length=0;
   if(t< -3.325||t>26.831)return;
   const reply=answer(t,wave);
   narrow=smooth(1.341,.62,view.camera.aspect);
   const key=pilot(t,narrow);
   const frame=carpetPose(company,route,s,key,1.022,reply);
   spawn(frame,t*5.213,0,1.022);
   const look=Math.atan2(5.1-key[1],10.5+key[3])-key[4];
   lampLight.p.copy(merchant(frame,t,reply,look));
   lampLight.s=s+key[3];
   wakes(frame,t*5.213,0,0,true);
   ribbons(t,null,0,reply);
   for(let i=0;i<procession.length;i++){
     const pass=procession[i],[at,duration,side,,,,k,dye,rider]=pass;
     const fade=windowed(-.5,-.362,.369,.5,(t-at)/duration);
     if(!fade)continue;
     const key=traffic(pass,t);
     const basis=carpetPose(company,route,s,key,k*fade,0);
     spawn(basis,t*5.213+i+1,dye,k*fade);
     if(rider>=0)company.stamp(pilots[rider],basis,v(0,.04,-.63),side*.963,1.163,0,.15*sin(t*4.2+i));
     if(rider===0||rider===3)company.stamp(fruit,basis,v(0,.083,1.058),0,.83);
     wakes(basis,t*5.213+i+1,dye,i+1,false);
     if(fade>.81)ribbons(t,pass,i+1,0);
   }
   loom.needsUpdate=true;
   if(canWave(t))view.keeperTarget=active;
   if(reply>0)wishes(company,tokens,glints,route,s,wave,reply,lampLight.p);
 });
 land.updaters.push(state=>company.update(state));
}

// Each chime sends a pair of little lamps into the air. They twist
// around one another and drift over the engine as the train moves.
function wishes(company,tokens,glints,route,s,t,reply,origin){
 for(let i=0;i<replyNotes.length;i++){
   const d=t-i*noteGap;
   if(d<=0)break;
   const k=smooth(0,.785,d),a=d*4.418;
   const road=street(route,s+6+16*d);
   const r=(.714+.482*k+.266*d)*reply*smooth(0,.287,d);
   for(const side of [-1,1]){
     const goal=road.at(side*(7.818+2*d)*cos(a),road.h+7+5.481*d+side*3.536*sin(a));
     const p=lerp(origin,goal,k);
     p.y+=2.14*sin(PI*k);
     const kind=(i+side+1)%tokens.length;
     company.stamp(tokens[kind],null,p,a,r,.137,side*.304*sin(a));
     glints.add(p,2.347*r,glass[kind],.247*reply);
     glints.add(p,.987*r,0xffed98,.31*reply,.52);
   }
 }
}
