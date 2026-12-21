import {T,v,place,dir,lerp,axisX,axisY,axisZ,PI,sin,cos,sqrt,max,min,abs,mod,mix,windowed,tint} from '../math.js';
import {Shape} from '../shape.js';
import {ink,steel,gun,brass,bulb,wood} from './kit.js';

// Skin, hair, hard hat, shirt, overalls, neckerchief.
const kits=[
 [0xb16542,0x2e1d24,0xffc116,0x387396,0x153048,0xff4623],
 [0xf4b07a,0x7c3923,0xff6d23,0x176f6b,0x185162,0xffbf19],
 [0x88402b,0x241a2b,0xffefcd,0xf26421,0x84342b,0x28c7bb],
 [0xe38c59,0x2a1f22,0x24b6b5,0xffbc4e,0x28436a,0xd1221d],
 [0xc97e48,0x673221,0xffbd13,0x375665,0x163040,0xf96621]
];
const leather=0x512a28,sole=0x21192a;
const white=0xfff5d1,glove=0xf9ac42,tab=0xffdd8e;
function helmet(b,c){
 b.orb(v(0,.35),.803,.608,.776,c,15,8,.52);
 b.orb(v(0,.334,.107),.896,.094,.922,c,17,6,.443);
 b.orb(v(0,.419),.141,.59,.765,c,10,8,.472);
 for(const k of [-1,1]){
   b.orb(v(.359*k,.418),.163,.492,.627,tint(c,.972),9,6,.39);
   b.block(v(.759*k,.29,.05),.153,.262,.352,steel,.344);
 }
 // Stamped badge on the front of the brim.
 b.rod(v(0,.595,.628),v(0,.595,.765),.185,ink,9,.431);
 b.orb(v(0,.59,.766),.082,.106,.028,bulb,8,5,-.357);
}
export function head(id,covered=true){
 const [skin,hair,hat]=kits[id],b=new Shape();
 b.orb(v(0,-.071,-.081),.731,.724,.69,hair,13,7);
 if(id===1||id===3){
   b.orb(v(0,-.264,-.645),.453,.381,.314,hair,10,5);
   b.orb(v(0,-.47,-.825),.254,.35,.243,hair,9,5);
   b.hoop(v(0,-.364,-.77),axisY,.274,.066,hat,11,4);
 }
 for(const k of [-1,1]){
   b.orb(v(k*.691,-.121,.06),.138,.239,.148,skin,8,5);
   b.orb(v(k*.597,.081,.186),.115,.268,.256,hair,8,4);
 }
 b.orb(v(0,-.087,.146),.677,.65,.644,skin,15,9,.086,true,.874);
 b.orb(v(0,-.132,.748),.135,.113,.093,tint(skin,.98,.89,.82),9,4,.121);
 if(id===0||id===2){
   b.orb(v(0,-.419,.317),.602,.391,.436,hair,13,6);
   for(const k of [-1,1])b.orb(v(k*.175,-.277,.746),.213,.102,.092,hair,9,5);
 }
 b.hoop(v(0,-.268,.747),axisZ,.169,.035,id===1?0x743629:white,11,4,.114,PI*1.111,PI*1.89);
 if(id===4){
   // Lifted side shields and curved blue glass on the welding hood.
   b.block(v(0,-.142,.705),1.274,1.269,.338,steel,.391);
   b.block(v(0,.056,.888),1.183,.561,.134,ink,.412);
   b.block(v(0,.063,.964),.936,.379,.064,0x1e8eac,.94);
   for(let i=0;i<3;i++)b.block(v(0,-.404-i*.103,.881),.561,.049,.061,ink,.633);
 }else for(const k of [-1,1]){
   b.bar(v(.144*k,.181,.776),v(.39*k,.209,.632),.057,.069,hair);
 }
 if(covered)helmet(b,hat);
 return b;
}

function bib(id){
 const [,,hat,shirt,pants,scarf]=kits[id],b=new Shape();
 b.orb(v(0,.469),.608,.768,.474,shirt,12,7,.13);
 b.cyl(v(0,.186),.596,.564,pants,12,.124,.543);
 b.cyl(v(0,.028),.626,.194,leather,12,.21);
 b.block(v(0,.027,.601),.331,.203,.119,brass,.716);
 b.block(v(0,.517,.426),.789,.594,.154,pants,.118);
 b.block(v(0,.535,.505),.423,.297,.112,tint(pants,1.32),.17);
 for(const k of [-1,1]){
   b.bar(v(.297*k,.61,.478),v(.347*k,1.102,.083),.153,.121,pants);
   b.bar(v(.347*k,1.102,.083),v(.171*k,.202,-.484),.137,.133,pants);
   b.orb(v(.301*k,.746,.469),.072,.076,.064,brass,7,4,.661);
   b.block(v(.57*k,.043),.252,.343,.425,k===1?gun:leather,.342);
   b.block(v(.579*k,.184),.293,.137,.443,k===1?steel:wood,.41);
 }
 b.cyl(v(0,1.124),.413,.288,scarf,11,.21,.379);
 b.hoop(v(0,1.055),axisY,.422,.114,scarf,12,5,.253);
 b.tri(v(-.33,1.112,.392),v(0,.759,.534),v(.348,1.117,.353),scarf,.14);
 b.orb(v(-.395,1.121,-.21),.196,.15,.165,scarf,8,4);
 b.bar(v(-.45,1.095,-.267),v(-.727,.852,-.543),.174,.152,scarf);
 return b;
}

function trousers(c){
 const b=new Shape();
 for(const k of [-1,1]){
   const a=v(k*.438,0,k*.153);
   b.block(place(a,0,.098,.129),.574,.164,.879,sole,.259,.175*k);
   b.orb(place(a,0,.222,.179),.317,.223,.476,leather,9,6,.286);
   b.cyl(place(a,0,.419,0),.284,.422,leather,9,.171,.306);
   const p=place(a,0,.519,0),q=v(.29*k,1.531);
   b.rod(p,q,.267,c,9,.173,.31);
   b.rod(lerp(p,q,.092),lerp(p,q,.227),.298,tab,9,.151);
   b.orb(place(a,0,.939,.232),.237,.229,.118,tint(c,.683),8,5,.139);
 }
 return b;
}
function sleeve(c,fore){
 const b=new Shape();
 b.rod(v(),v(0,0,1),.243,c,9,.14,fore?.158:.21);
 b.orb(v(),.251,.246,.237,c,8,5,.172);
 if(fore)b.rod(v(0,0,.613),v(0,0,.973),.232,glove,9,.213,.191);
 else b.rod(v(0,0,.381),v(0,0,.599),.242,tab,9,.274,.236);
 return b;
}
function eyes(){
 const b=new Shape();
 b.orb(v(),.105,.133,.071,0x191627,8,6,.17);
 b.orb(v(.031,.046,.068),.029,.039,.023,white,6,4,-.466);
 return b;
}
function mitten(){
 const b=new Shape();
 b.orb(v(),.243,.238,.244,glove,9,5,.239);
 b.orb(v(.146,.106,.056),.127,.126,.117,tab,8,4,.215);
 return b;
}

export function* roughnecks(land){
 const {cast}=land;
 const outfits=[];
 for(let i=0;i<kits.length;i++){
   const [,,,shirt,pants]=kits[i];
   outfits.push({
     face:cast.piece(head(i),21),body:cast.piece(bib(i),21),legs:cast.piece(trousers(pants),21),
     upper:cast.piece(sleeve(shirt,false),42),lower:cast.piece(sleeve(shirt,true),42)
   });
   yield;
 }
 const pupil=cast.piece(eyes(),96),hand=cast.piece(mitten(),96);
 land.crew=({s,p,yaw},id,k,act,free=1,hatTrick=false)=>{
   const {face,body,legs,upper,lower}=outfits[id];
   const phase=s*1.516+p.x*.214;
   const hair=hatTrick?cast.piece(head(id,false)):null;
   const hat=hatTrick?cast.piece(()=>{
     const b=new Shape();helmet(b,kits[id][2]);return b;
   }):null;
   const node=new T.Object3D();
   land.atmos.add(node);
   const contact={node,radius:k*1.696};
   const base=new T.Matrix4(),torso=new T.Matrix4(),skull=new T.Matrix4();
   const worker={s,p,yaw};
   cast.callbacks.push(state=>{
     const t=state.age,delta=worker.s-state.s;
     if(delta< -36||delta>128)return;
     base.copy(cast.pose(worker.p,worker.yaw,k));
     const wave=state.wave-abs(delta)*.0038;
     const hello=windowed(.05,.318,1.289,1.892,wave);
     const u=t*2.421+phase;
     const a={
       base,t,phase,hello,wave,lower:0,hat:0,jump:0,lean:.069,tilt:.034*sin(u),
       look:.179*sin(.464*u),nod:.076*sin(u)-.078,
       left:v(-.899,1.551,.521),right:v(.923,1.574,.482)
     };
     act(a,state);
     if(hello>0){
       if(free){
         const g=free>0?a.right:a.left;
         g.lerp(v(free*(1.025+.47*sin(16*wave+phase)),3.67+.147*cos(14*wave),.589),hello);
       }
       const q=land.view.u.eye.value;
       const angle=Math.atan2(q.x-worker.p.x,q.z-worker.p.z)-worker.yaw;
       a.look=mix(a.look,max(-1.18,min(1.18,Math.atan2(sin(angle),cos(angle)))),hello);
       a.nod=mix(a.nod,-.311+.087*sin(12*wave),hello);
     }
     if(a.jump)base.elements[13]+=a.jump;
     cast.put(legs,base);
     const pivot=v(0,1.482+.042*sin(u)-a.lower,0);
     torso.copy(cast.pose(pivot,0,1,a.lean,a.tilt,base));
     cast.put(body,torso);
     skull.copy(cast.pose(v(0,1.848,.01),a.look,1,a.nod-a.lean,-a.tilt*.6,torso));
     if(hatTrick){
       cast.put(hair,skull);
       cast.stamp(hat,skull,v(-.206*a.hat,a.hat,.069*a.hat),a.hat*.916,1,.103*a.hat,.38*a.hat);
     }else cast.put(face,skull);
     const blink=1-.964*windowed(.02,.082,.154,.205,mod(t+phase,3.266));
     for(const sign of [-1,1]){
       if(id!==4)cast.stamp(pupil,skull,v(.282*sign,.004,.728),.313*sign,v(1,blink,1));
       // Solve the elbow in the plane of the shoulder and tool grip.
       const from=v(.522*sign,.907,.003).applyAxisAngle(axisZ,a.tilt).applyAxisAngle(axisX,a.lean).add(pivot);
       const grip=sign>0?a.right:a.left;
       const axis=dir(from,grip),out=v(.802*sign,-.913,-.674);
       out.addScaledVector(axis,-out.dot(axis)).normalize();
       const height=sqrt(max(.011,.77**2-from.distanceToSquared(grip)*.25));
       const elbow=lerp(from,grip,.5).addScaledVector(out,height);
       cast.span(upper,base,from,elbow);
       cast.span(lower,base,elbow,grip);
       cast.stamp(hand,base,grip,sign>0?PI:0);
     }
     if(delta<93){
       node.position.setFromMatrixPosition(skull);
       land.targets.push(contact);
     }
   });
   return worker;
 };
}
