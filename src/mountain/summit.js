import {T,v,place,axisY,axisZ,TAU,PI,sin,cos,windowed,tint} from '../math.js';
import {Shape} from '../shape.js';
import {polar} from './line.js';
import {lookout} from './rock.js';

const navy=0x172a48,blue=0x1e4770,rim=0x397e8e,verdigris=0x288a83;
const brass=0xe89c31,copper=0xb04e24,ivory=0xffe5a8,frost=0xdcf1ff,coal=0x111729;
const elevation=104.087;
const yaw=lookout+PI/2;
const signs=[-1,1];
const center=polar(lookout,13.231,elevation);

function base(){
 const b=new Shape();
 const drum=(r,y,h,c,n=36,f=.23,r2=r)=>b.cyl(v(0,y),r,h,c,n,f,r2,false);
 const pt=(a,r,y)=>v(r*cos(a),y,-r*sin(a));
 drum(3.02,-4.21,8.97,0x606277,17,.09,6.522);
 drum(6.156,-1.423,1.889,blue,24,.24,7.32);
 drum(7.401,-.539,.346,copper,32,.41);
 drum(7.447,-.211,.353,frost);
 drum(5.395,.264,.539,navy);
 drum(5.48,.576,.18,brass,32,.55);
 drum(5.143,2.468,3.878,0x852f25,24);
 drum(5.49,4.343,.344,navy);
 drum(5.75,4.568,.208,brass,36,.56);
 drum(5.836,4.737,.174,frost);
 drum(5.281,5.267,1.09,navy);
 // Tall amber-lit arched windows and iron buttresses.
 for(let j=0;j<24;j++){
   const a=TAU*(j+.5)/24;
   const q=(x,y,d=0)=>pt(a+x,5.132+d,y);
   for(const [r,c,d] of [[.552,navy,.061],[.441,ivory,.12],[.361,0xfba339,.166]]){
     const low=.911;
     const top=3.267;
     b.quad(q(-r*.19,low,d),q(r*.19,low,d),q(r*.19,top,d),q(-r*.19,top,d),c,c===navy?.117:-.281);
     for(let i=0;i<7;i++){
       const arch=t=>q(cos(t)*r*.19,top+r*sin(t),d);
       b.tri(q(0,top,d),arch(PI*i/7),arch(PI*(i+1)/7),c,c===navy?.117:-.281);
     }
   }
   b.bar(q(0,.981,.196),q(0,3.578,.196),.071,.071,navy);
   for(const h of [1.982,3.233])b.bar(q(-.076,h,.178),q(.076,h,.178),.064,.078,navy);
   b.bar(q(.131,.711,.097),q(.131,4.244,.097),.241,.236,navy);
   b.orb(q(.131,3.897,.221),.14,.124,.14,brass,6,4,.641);
   b.bar(q(-.119,5.273,.142),q(.116,5.273,.142),.145,.386,rim,.273);
 }
 for(let i=0;i<36;i++){
   const a=i*TAU/36;
   b.cyl(pt(a,7.239,.418),.067,1.047,navy,5,.317);
   if(i%3===0)b.orb(pt(a,7.239,1.039),.16,.169,.163,brass,6,4,.566);
 }
 for(const h of [.411,.948])b.hoop(v(0,h),axisY,7.239,.063,h>.5?brass:navy,36,5);
 return b;
}

const domeRadius=5.149;
function dome(){
 const b=new Shape();
 // Form a real slot all the way over the crown. The shutter rails
 // are two parallel arches, leaving the tube free to rise between them.
 const r=domeRadius;
 const roof=(a,t,d=r)=>v(d*sin(a),d*cos(a)*sin(t),d*cos(a)*cos(t));
 const n=Shape.tile?14:26;
 b.orb(v(0,.031),r-.24,r-.216,r-.24,coal,32,18,.183);
 for(const k of signs){
   for(let i=0;i<8;i++){
     const a=.267+(PI/2-.267)*i/8;
     const c=.267+(PI/2-.267)*(i+1)/8;
     for(let j=0;j<n;j++){
       const t=j*PI/n,u=(j+1)*PI/n;
       const p=roof(k*a,t),q=roof(k*c,t),s=roof(k*c,u),w=roof(k*a,u);
       const ink=tint(i%2?verdigris:rim,.71+.371*cos(a));
       const normal=roof(k*(a+c)*.5,(t+u)*.5,1);
       if(i<7)b.quad(p,q,s,w,ink,.544,normal);
       else b.tri(p,q,w,ink,.55,normal);
       b.bar(p,w,i?.117:.269,i?.12:.362,i===0||i%3===0?brass:0x185560,.64);
       if(i===0&&j%2===0)b.orb(roof(k*a,t,r+.174),.103,.111,.114,ivory,6,3,.551);
     }
   }
 }
 for(let i=0;i<7;i++){
   const t=PI*(.582+.41*i/7),u=PI*(.582+.41*(i+1)/7);
   b.quad(roof(-.268,t),roof(.268,t),roof(.268,u),roof(-.268,u),copper,.45);
   b.bar(roof(-.268,t),roof(.268,t),.164,.156,brass,.565);
 }
 b.hoop(v(0,.101),axisY,r,.18,brass,40,6,.589);
 return b;
}
function telescope(){
 const b=new Shape();
 b.rod(v(0,0,2),v(0,0,8.944),1.083,brass,24,.513,.88);
 for(let j=0;j<12;j++){
   const q=(r,z)=>v(r*cos(j*PI/6),r*sin(j*PI/6),z);
   b.bar(q(1.049,4.74),q(.907,8.736),.099,.072,copper,.334);
 }
 for(const [a,z,r,c] of [[4.61,5.09,1.188,navy],[4.996,5.377,1.174,brass],[6.53,6.75,1.019,navy],
   [7.637,8.009,1.177,navy],[7.98,8.843,1.243,copper],[8.151,8.578,1.271,brass],
   [8.807,9.106,1.362,brass],[9.074,9.181,1.219,navy]]){
   b.rod(v(0,0,a),v(0,0,z),r,c,24,.693);
 }
 b.orb(v(0,0,9.125),1.041,1.041,.26,0x288fc1,20,11,.88);
 b.orb(v(-.253,.33,9.354),.441,.139,.077,0xc6f5ff,11,6,-.663);
 b.hoop(v(0,0,9.167),axisZ,1.016,.077,0x62faff,24,5,-.712);
 b.rod(v(0,1.061,5.753),v(0,1.433,6.239),.104,navy);
 b.rod(v(0,1.466,5.092),v(0,1.466,7.399),.177,brass,12,.629);
 b.rod(v(0,1.466,7.249),v(0,1.466,7.501),.23,navy,12,.629);
 return b;
}

export function* observatory(land){
 land.put('summit',base,center,1,yaw);
 yield;
 const cast=land.cast;
 const drum=cast.piece(dome,1);
 const scope=cast.piece(telescope,1);
 const pivot=place(center,0,5.801,0);
 const node=new T.Object3D();
 node.position.copy(pivot);
 land.atmos.add(node);land.targets.push({node,radius:6.319});
 const lens=land.lens=v();
 cast.callbacks.push(state=>{
   const answer=windowed(.064,.718,1.289,2.534,state.wave);
   const turn=yaw+.33*cos((state.age-19.4)*.89)-.18-.477*answer;
   const tilt=.72+.113*sin((state.age-20.87)*1.359)+.361*answer;
   cast.stamp(drum,null,pivot,turn);
   const mount=cast.pose(pivot,turn,1,-tilt);
   cast.put(scope,mount);
   lens.set(0,0,9.366).applyMatrix4(mount);
 });
}
export function glint(land,state,lights){
 const flare=windowed(.193,.659,.817,1.443,state.wave);
 const d=1.601+3.131*flare;
 lights.add(land.lens,d,d,0x83f1ff,.45+.381*flare);
}
