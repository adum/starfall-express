import {v,place,turn,sin,cos,PI,TAU,tint,rng} from '../math.js';
import {Shape} from '../shape.js';
import {terraces} from './terraces.js';
import {stone,sand,portrait,lotus,finial} from './carving.js';

// All temple sections use local coordinates with +z facing the arriving
// train. Stacked cornices give the sanctuaries their stepped silhouettes.
function ledge(b,y,w,l,steps,c=sand){
 for(const [depth,h,k] of steps){
   b.block(v(0,y+h*.5),w+2*depth,h,l+2*depth,tint(c,k),stone);
   y+=h;
 }
 return y;
}
const plinth=[[1.09,.48,.74],[.92,.27,1.02],[.48,.31,.85],[.29,.19,1.06],[.1,.5,.81],[.35,.16,1.12]];
const cornice=[[.23,.284,.81],[.5,.32,1],[.785,.29,.883],[.94,.238,1.083],[.67,.25,.785],[.99,.39,.978]];

function tower(b,detail){
 ledge(b,-.59,12.76,12.76,plinth);
 b.block(v(0,6.406),12.15,11.07,12.15,0x918064,stone);
 for(const side of [-1,1])for(const sign of [-1,1]){
   const x=side*5.817,z=sign*5.817;
   b.cyl(v(x,6.5,z),1.058,10.33,0x8d7e62,8,stone,.83,false);
   for(let i=0;i<6;i++)b.cyl(v(x,2.14+i*1.751,z),1.216-.055*i,.352,sand,8,stone,1.15-.055*i,false);
   if(detail){
     b.orb(v(x,12.92,z),.873,1.891,.873,sand,8,5,stone,false);
     b.cyl(v(x,14.225,z),.485,1.35,sand,8,stone,.038,false);
   }
 }
 ledge(b,10.42,12.18,12.18,cornice);
 b.cyl(v(0,13.742),7.597,3.464,0x8f805e,16,stone,6.04,false);
 for(const [y,r,h,c] of [[12.742,7.76,.4,.882],[13.372,7.308,.339,1.078],[14.25,7.083,.44,.886],[14.641,7.124,.32,1.1],[15.228,6.833,.34,.798]])
   b.cyl(v(0,y),r,h,tint(sand,c),16,stone,r-.17,false);
 if(detail)for(let i=0;i<16;i++){
   const a=TAU*i/16;
   b.orb(v(6.32*sin(a),15.986,6.32*cos(a)),.638,1.178,.638,sand,7,4,stone,false);
 }
 finial(b,15.799,6.24,4);
 return b;
}
function headband(){
 const b=new Shape();
 b.block(v(0,9.877,.952),12,.942,2.829,0x92815a,stone);
 for(const [y,z] of [[9.346,2.375],[10.36,2.402],[10.749,2.076]]){
   b.block(v(0,y,z),12.65,.231,.607,sand,stone);
 }
 for(let i=-4;i<=4;i++)lotus(b,v(i*1.299,i===0?9.561:9.861,2.367),i===0?1.064:.52,0,i===0?12:6);
 return b;
}
export function placeTower(land,p,yaw,scale,sideFaces=true,detail=true){
 const at=(x,y,z)=>turn(v(x,y,z).multiplyScalar(scale),yaw).add(p);
 land.put('crown'+detail,()=>tower(new Shape(),detail),p,scale,yaw);
 for(const side of sideFaces?[0,-1,1]:[0]){
   const a=side*PI*.5,origin=at(6.044*sin(a),.06,6.044*cos(a));
   for(const model of land.reliefs)land.props.put(model,origin,scale,yaw+a);
   if(detail)land.props.put(land.ornament,origin,scale,yaw+a);
   if(!side){
     land.faces.push({p:at(0,5.271,8.22),r:scale*6.12,yaw});
   }
 }
}

function flank(seed){
 const b=new Shape(),r=rng(4528+61*seed);
 b.block(v(0,3.18),7.47,13.22,14.24,0x816f58,stone);
 for(let i=0;i<4;i++){
   const d=.41*(i+1);
   b.block(v(0,10.25+i*.883),7.53+d,.908,14.38+d*.43,tint(sand,r(.7,.98)),stone);
 }
 for(const z of [7.12,-7.12]){
   for(const x of [-2.912,2.912]){
     b.block(v(x,5.7,z),1.475,11.51,1.451,0x9d8965,stone);
     for(let i=0;i<3;i++)b.block(v(x,.56+i*.492,z),2.23-i*.234,.48,2.273-i*.234,sand,stone);
     for(let j=0;j<4;j++)b.block(v(x,9.15+j*.419,z),1.704+j*.229,.321,1.718+j*.212,sand,stone);
   }
   b.block(v(0,4.96,z),4.66,9.79,.565,0x635839,stone);
   for(const x of [-1.897,1.897])b.cyl(v(x,5.2,z+.37),.409,9.293,sand,9,stone,.372);
   if(z<0)continue;
   // The open petals curl around a recessed diamond in the lintel.
   for(let j=0;j<3;j++)lotus(b,v(0,1.97+3.144*j,7.46),1.309,.22+j*.2);
   for(let i=0;i<10;i++){
     const q=v(0,10.38);
     b.bar(place(q,-4.95+i*.988,0,7.88),place(q,-4.61+i*.988,1.61,8.019),.396,.36,sand,stone);
   }
 }
 return b;
}

function gateway(){
 const b=new Shape();
 for(let i=0;i<5;i++){
   const y=13.84+.491*i;
   b.block(v(0,y),32.59+(i%2?.31:0),.527,15.853+.29*i,tint(sand,i%2?.81:1),stone);
 }
 for(const side of [-1,1]){
   for(let i=0;i<6;i++){
     const x=side*(8.176-i*.84);
     b.block(v(x,11.11+.552*i),3.222,.56,14.25,0x8a7554,stone);
     b.block(v(x,11.11+.552*i,7.181),3.53,.518,.341,0xbba474,stone);
   }
   for(let i=0;i<6;i++)lotus(b,v(side*(3.367+2.108*i),14.894,8.331),.82,.42);
   b.add(flank(side),v(12.034*side,0));
 }
 lotus(b,v(0,15.3,8.406),2.674,.13,14);
 return b;
}

function wall(){
 const b=new Shape();
 b.block(v(0,3.45),12.01,12.8,4.43,0x87745a,stone);
 ledge(b,9.71,12,4.36,cornice);
 ledge(b,-1.03,12,4.36,plinth);
 for(const side of [-1,1]){
   for(let i=0;i<4;i++){
     const x=-4.5+i*3;
     b.block(v(x,5.6,side*2.241),2.127,6.8,.245,0x4f4938,stone);
     for(let j=0;j<4;j++){
       const p=v(x-.738+.494*j,5.4,side*2.448);
       b.cyl(p,.138,6.52,0xa28c67,6,stone);
       for(const k of [-1,1])b.cyl(place(p,0,2.5*k,0),.185,.31,sand,6,stone);
     }
     b.block(v(x,2.263,side*2.44),2.497,.28,.698,sand,stone);
   }
 }
 for(let i=0;i<8;i++){
   const s=i%2?1:-1,h=(i>>1);
   b.block(v(0,11.68+h*.529,s*(2.62-h*.718)),12.025,.732,1.614,tint(0x857150,1+h*.046),stone);
 }
 return b;
}
function pillar(){
 const b=new Shape();
 ledge(b,-1.4,1.47,1.47,plinth);
 b.block(v(0,4.52),1.86,8.22,1.86,sand,stone);
 for(const i of [-1,1])for(const j of [-1,1])b.block(v(i*.923,4.63,j*.923),.365,8.25,.365,0xb59d76,stone);
 for(let i=0;i<5;i++)b.block(v(0,8.54+i*.288),2.23+i*.224,.32,2.23+i*.224,tint(sand,i%2?.85:1.045),stone);
 return b;
}
export function site(land,s,x,y){
 const f=land.route.frame(s);
 return {at:(dx,h,z)=>f.xyz(x+dx,y+h,-z),yaw:Math.atan2(-f.f.x,-f.f.z)};
}
export const gates=[110,388];

export function* sanctuaries(land){
 land.faces=[];
 land.ruins=[];land.pillars=[];
 // Carve a few courses per frame. Only the close view needs the fine
 // eyelids and earrings, so they can stay out of shadow and mirror passes.
 const simple=(yield* portrait(false)).geometry(),close=(yield* portrait(true)).geometry();
 simple.userData.ranges={eye:[83,345]};
 close.userData.ranges={eye:[0,83],mirror:[0,0],shadow:[0,0],bake:[0,0]};
 land.reliefs=[simple,close];
 land.ornament=headband().geometry();
 land.ornament.userData.ranges={eye:[0,173],mirror:[0,99],shadow:[0,0],bake:[0,0]};
 yield;
 for(const s of gates){
   const {at,yaw}=site(land,s,0,0);
   const final=s===gates[1];
   land.put('causeway gate',gateway,at(0,0,0),1,yaw);
   yield;
   placeTower(land,at(0,15.722,0),yaw,final?1.31:1.22);
   for(const k of [-1,1]){
     for(let i=0;i<6;i++)land.put('enclosure',wall,at(k*(21.94+12*i),-.12,0),1,yaw);
     for(let i=0;i<2;i++){
       const p=at(k*(14.08+i*20.03),i?10.72:15.471,-.72);
       placeTower(land,p,yaw,i?(final?1.02:.862):.58,true,i>0);
     }
     land.ruins.push({at,yaw,k,final});
     yield;
   }
 }
 // The sanctuaries are staggered. Each close portrait looks down its own
 // length of the colonnade, and the next is visible round the last one.
 const towers=[
  [151,-22,1.18,.33],[184,26,1.53,-.69],[218,-19,1.21,.61],
  [254,33,1.34,-.63],[276,-25,1.57,.35],[322,32,1.78,-.47],
  [350,-46,1.4,.68],[423,-24,1.53,.46],[434,27,1.74,-.47]
 ];
 for(const [s,x,scale,a] of towers){
   const {at,yaw}=site(land,s,x,0);
   const b=new Shape(),k=scale*.94;
   let h=-3.51;
   for(let j=0;j<3;j++){
     const w=(20.34-2.311*j)*k;
     b.block(v(0,h+.87),w,1.76,w,sand,stone);
     h=ledge(b,h+1.727,w*.94,w*.94,plinth);
   }
   const base=b.mesh(land.view.surface,land.ground);
   base.position.copy(at(0,0,0));base.rotation.y=yaw+a;
   placeTower(land,at(0,h-.31,0),yaw+a,scale);
   yield;
 }
 const r=rng(land.seed+330);
 for(const k of [-1,1]){
   for(let i=0;i<18;i++){
     const s=135+i*7.097,{at,yaw}=site(land,s,k*9.914,0);
     if(r()<.194||k>0&&i<6)continue;
     const post={k,s,at,yaw,roof:false};land.pillars.push(post);
     land.put('pillar',pillar,at(0,-.18,0),1,yaw);
     if(r()<.44)land.put('pillar',pillar,at(7*k,-.18,0),1,yaw);
     if(r()<.891){
       post.roof=true;
       const b=new Shape();
       for(let j=0;j<3;j++)b.block(v(0,10.1+j*.485),3.37+.247*j,.492,7.44,tint(sand,j%2?.82:1),stone);
       if(r()<.65)b.block(v(0,11.765),3.19,.771,r(3,7),0x897a54,stone);
       const m=b.mesh(land.view.surface,land.ground);m.position.copy(at(0,-.18,0));m.rotation.y=yaw;
     }
   }
   yield;
 }
 // Project the old causeway along level ground beyond the last lagoon.
 // The rails have left the ground long before they pass the last spire.
 const {at,yaw}=site(land,420,0,0);
 for(let j=0;j<5;j++){
   const b=new Shape(),w=206-32*j;
   b.block(v(0,4),w,8.15,84-j*12,0x8e7e5f,stone);
   ledge(b,7.47,w,84-j*12,cornice);
   const m=b.mesh(land.view.surface,land.ground);m.position.copy(at(0,j*8.86-3,-193));m.rotation.y=yaw;
   for(const k of [-1,1])placeTower(land,at(k*(w*.5-3),j*8.86+5.348,-167-j*4),yaw,1.17+j*.113,false,false);
 }
 placeTower(land,at(0,41,-195),yaw,1.79,true);
 yield* terraces(land,at,yaw);
 yield;
}
