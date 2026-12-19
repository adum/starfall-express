import {T,v,PI,TAU,sin,cos,smooth,mod,hash,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {lathe,steps,pose,join,plate} from '../form.js';
import {frame,services} from '../map.js';
import {lastFlight} from '../hello.js';
import {gateBeat} from '../refrain.js';
import {ceramic,marine,ink,silver,gold,honey,ice} from '../kit.js';

// Aperture radius and centre height relative to this line's running face.
const throats={
 tide:[17.7,6.263],hive:[13.57,-4.311],bloom:[17.413,5.162],
 march:[17.976,5.312],kite:[21.918,6.391]
};
const radial=(r,a,z=0)=>v(r*cos(a),r*sin(a),z);

function iris(id){
 const {color,body}=services[id];
 const b=new Shape(),mount=new Shape();
 lathe(mount,v(),[
   [-.126,1.064],[-.091,1.17,silver],[-.054,1.191,marine],
   [-.018,1.222,body],[.024,1.222,color,-.736],[.089,1.168,marine],
   [.099,1.131,gold],[.111,1.064,ceramic],[.089,1.047,body],
   [.081,1.006,ink],[.064,.963,color,-.948],[.019,.954,ice,-.91],
   [-.071,.964,marine],[-.126,1.064,silver]
 ],80);
 join(b,mount,pose(v(),0,PI*.5));
 const count=id==='hive'?6:id==='march'?9:id==='tide'?5:id==='bloom'?8:12;
 for(let i=0;i<count;i++){
   const a=i*TAU/count+PI*.5;
   const at=(x,y,z)=>v((1.152+y)*cos(a)-x*sin(a),(1.152+y)*sin(a)+x*cos(a),.137+z);
   // A different silhouette for each of the gate builders.
   let notch;
   if(id==='tide')notch=[[-.55,-.015],[-.412,.275],[-.072,.389],[.341,.187],[.48,-.076],[.142,-.115]];
   if(id==='hive')notch=[[-.244,.015],[-.112,.236],[.112,.236],[.244,.015],[.127,-.103],[-.127,-.103]];
   if(id==='march')notch=[[-.133,-.085],[-.103,.211],[-.028,.431],[.125,.037],[.104,-.088]];
   if(id==='bloom')notch=[[-.251,.052],[-.199,.276],[0,.467],[.199,.276],[.251,.052],[.125,-.109],[-.125,-.109]];
   if(id==='kite')notch=[[-.112,-.073],[.021,i%2?.218:.406],[.132,.094],[.082,-.099]];
   plate(b,at,notch,.281,body,.443,ceramic);
   plate(b,(x,y,z)=>at(x*.657,y*.743,z+.013),notch,.019,color,-.728);
   if(id==='bloom'||id==='tide')plate(b,(x,y,z)=>at(x*.42,y*.571,z+.029),notch,.018,body,.481);
   const h=.052;
   b.rod(at(0,0,-.147),at(0,0,.047),.102,marine,9,.427);
   b.rod(at(0,0,.038),at(0,0,.073),h,ice,9,-.95);
 }
 for(let i=0;i<60;i++){
   const a=TAU*i/60,d=i%3?.017:.039;
   b.quad(radial(1.061,a,.117),radial(1.064+d,a,.117),radial(1.064+d,a+.05,.117),
     radial(1.061,a+.05,.117),i%5?marine:color,-.425);
 }
 return b;
}
function viewDisk(number,color){
 const b=new Shape();
 b.cap(steps(72,t=>radial(1,t*TAU)),color,number/127);
 return b;
}

// How much of the field is being carried away by the leading or last
// car. Use the same distance and clock that place the train itself.
function charge(service,t,s){
 const nose=service.position(t)-s;
 const tail=nose-service.pitch*(service.cars-1)-service.lead;
 return smooth(-31,-5,nose)*smooth(25,0,tail);
}

// A spoken greeting passes through both ends of the line. Four
// successive ripples leave the rim on the notes of the station call.
function echo({m,r,color},wave,lights){
 for(let i=0;i<4;i++){
   const u=(wave-i*gateBeat)/.927;
   if(u<=0||u>=1)continue;
   const radius=.39+1.819*u*(1.874-.874*u);
   const fade=windowed(.01,.113,.366,1,u);
   for(let j=0;j<32;j++){
     const a=TAU*(j+.5*i)/32+(i%2?-.317:.317)*u;
     const p=radial(radius,a,.189+.191*u).applyMatrix4(m);
     const big=!(j%4),size=r*(big?.649:.286)*(1-.44*u);
     lights.add(p,size,size,i%2?color:ice,fade*(big?.933:.697),big?.817:.116);
   }
 }
}

export function* gates({land,view,lines,services:trips,motion,effects,lamp,camera,target}){
 const kite=trips.find(q=>q.id==='kite'),hive=trips.find(q=>q.id==='hive');
 const flow=view.junctionFX.gate.uniforms.flow.value;
 const active=[],doors=[];
 motion.push(({age:t})=>{
   flow.set(charge(kite,t,0),charge(kite,t,kite.line.length),charge(hive,t,0));
   for(const {m,r,p,id} of doors){
     if(p.distanceToSquared(camera.position)<314*314)target(m,r*1.173,0,'portal',id);
   }
 });
 for(const [id,[r,y]] of Object.entries(throats)){
   const {number,color}=services[id];
   const line=lines[id],model=iris(id).geometry();
   for(const end of id==='march'?[false]:[false,true]){
     const q=frame(line,end?line.length:0),p=q.xyz(0,y),sign=end?-1:1;
     const m=new T.Matrix4().makeBasis(q.r.multiplyScalar(sign),q.u,q.f.multiplyScalar(sign))
       .scale(v(r,r,r)).setPosition(p);
     doors.push({m,r,p,id,color});
     const ring=new T.Mesh(model,view.surface);
     const glass=viewDisk(sign*number,color).mesh(view.junctionFX.gate,land.atmos);
     land.atmos.add(ring);
     for(const mesh of [ring,glass]){
       mesh.applyMatrix4(m);mesh.layers.set(1);
     }
     for(let i=0;i<6;i++){
       const a=(i+.5)*TAU/6;
       lamp(radial(1.061,a,.159).applyMatrix4(m),color,r*.691,.629,.169,322);
     }
     if(id==='kite'||id==='hive'&&!end)active.push({m,r,color,k:id==='hive'?2:end?1:0});
   }
   yield;
 }
 effects.push(({age:t,wave=Infinity,hail},lights)=>{
   if(wave<1.38){
     const id=hail?.ticket??(t-wave>lastFlight?'kite':null);
     for(const door of doors)if(door.id===id)echo(door,wave,lights);
   }
   for(const {m,r,color,k} of active){
     const wake=flow.getComponent(k);
     if(wake<.006)continue;
     for(let j=0;j<38;j++){
       const a=TAU*hash(j,71)+t*(1.47+.477*hash(j,33));
       const q=mod(t*1.53+hash(j,94),1);
       const dist=.916-.23*q+.09*hash(j,144);
       const p=radial(dist,a,.061+.49*q).applyMatrix4(m);
       const w=r*(.05+.158*hash(j,11));
       lights.add(p,w,w,j%3?color:honey,wake*sin(PI*q)*.773,.537);
     }
   }
 });
}
