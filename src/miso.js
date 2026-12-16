import {T,v,PI,TAU,sin,cos,lerp,clamp,abs,max,smooth,windowed,mod} from './math.js';
import {Shape} from './shape.js';
import {gold,brass,black,pearl,velvet,star,stroke,note} from './notation.js';
import {keyBanks} from './ivories.js';
import {score,encore,flourish,hasSharp,naturals} from './piano-score.js';

const fur=0x17162e,cream=0xfff1d8,rose=0xff6472,ink=0x120921,red=0xea1535;
function face(){
 const b=new Shape();
 b.orb(v(),5.22,4.32,4.16,fur,40,27,.072,true,.61);
 // The white blaze follows the dome between the eyes.
 const skin=(x,y)=>v(x,y,4.17*Math.sqrt(max(0,1-(x/5.22)**2-(y/4.32)**2))+.052);
 let edge;
 for(let j=0;j<=20;j++){
   const t=j/20,y=1.73-t*3.48,w=.04+.51*sin(t*1.59)+2.25*t**4;
   const row=Array.from({length:11},(_,i)=>skin((i-5)*.2*w,y));
   if(edge)b.band(edge,row,cream,0,false);
   edge=row;
 }
 b.orb(v(0,-2.11,3.42),2.11,1.39,.789,cream,24,14,.03);
 b.orb(v(0,-1.987,4.122),.804,.709,.195,ink,18,9,.04);
 b.orb(v(0,-2.369,4.209),.491,.214,.129,0xf54764,14,7,-.22);
 for(const k of [-1,1]){
   b.orb(v(k*.827,-1.465,3.958),1.254,.791,.644,cream,19,13,.041);
   b.orb(v(k*3.363,-1.31,3.001),.602,.311,.261,0xf45369,15,9,-.32);
   stroke(b,[[k*1.541,1.93,3.596],[k*1.822,2.111,3.444],[k*2.163,2.003,3.362],[k*2.316,1.791,3.253]],.074,0xdea68a,.14,7);
   for(let j=0;j<3;j++){
     const q=j-1;
     b.orb(v(k*(1.22+.252*(j===1)),q*.164-1.471,4.572-(j===1?.098:.038)),.057,.055,.041,0x915249,7,4);
     stroke(b,[[2.22*k,-1.514+.216*q,3.92],[3.147*k,-1.446+.43*q,3.91],
       [4.72*k,-1.74+q*1.03,3.58],[(5.597+.358*(j===1))*k,-1.99+q*1.23,3.29]],.045,cream,-.428,6);
   }
 }
 b.orb(v(0,-1.117,4.522),.467,.286,.302,0x5a2634,16,8,.29);
 b.orb(v(0,-1.069,4.607),.361,.21,.245,0xf37970,16,8,.29);
 b.orb(v(-.12,-.995,4.842),.091,.041,.023,cream,8,5,-.86);
 return b;
}
function eye(){
 const b=new Shape();
 for(const [r,y,z,d,c,finish] of [[1.34,0,0,.461,0x0a0618,.1],[1.238,-.06,.046,.478,0x3c8493,.1],
   [1.144,-.073,.09,.46,0x46e5cb,-.39],[1.009,.048,.235,.467,0x0d1029,.074]]){
   b.orb(v(0,y,z),r,r*1.13,d,c,22,16,finish);
 }
 b.orb(v(-.419,.521,.624),.326,.333,.106,0xffffea,13,9,-.91);
 b.orb(v(.521,-.504,.594),.152,.152,.09,0x96eeff,9,6,-.75);
 b.orb(v(.312,.788,.547),.091,.091,.05,0xffffff,8,6,-.92);
 return b;
}
function ear(k){
 const b=new Shape(),point=(x,y,z)=>v(x*k,y,z);
 let ring;
 for(const [x,y,w,d] of [[0,0,2.24,1.48],[.604,1.593,1.738,1.113],[1.16,3.38,.847,.75],[1.502,4.197,.331,.392],[1.544,4.311,.047,.056]]){
   const next=[];
   for(let i=0;i<24;i++)next.push(point(x+w*cos(i*TAU/24),y,-d*sin(i*TAU/24)));
   if(ring)b.band(ring,next,fur,.084);
   ring=next;
 }
 const a=point(-.47,1.479,1.14),top=point(1.517,3.875,.66),d=point(1.945,.694,1.171);
 const mid=point(1.15,1.832,1.208);
 b.tri(a,top,mid,0xff7887,-.12);b.tri(top,d,mid,0xeb3e65,-.21);b.tri(d,a,mid,0xf5536b,-.17);
 return b;
}
function hat(){
 const b=new Shape();
 b.cyl(v(),2.43,.26,black,32,.52,2.45);
 b.cyl(v(0,1.15),1.616,2.231,black,32,.32,1.849);
 b.cyl(v(0,.421),1.699,.613,red,32,.16,1.747);
 for(const [y,r] of [[.741,1.746],[2.244,1.873],[.038,2.445]])b.cyl(v(0,y),r,.081,gold,32,.67);
 b.orb(v(0,.612,1.728),.418,.419,.11,gold,16,10,.44);
 b.orb(v(0,.612,1.783),.322,.323,.12,black,16,10,.54);
 star(b,v(0,.612,1.906),.32,0xffdf72,-.77,5);
 return b;
}
function jacket(){
 const b=new Shape();
 b.orb(v(0,4.09,.06),3.877,4.388,2.997,fur,26,16,.115);
 b.orb(v(0,5.024,1.948),2.143,3.11,1.322,cream,22,14,.024);
 for(const k of [-1,1]){
   b.tri(v(0,3.4,3.31),v(k*2.809,6.527,2.014),v(k*1.819,7.441,1.62),0x3e2846,.21);
   b.rod(v(k*2.81,6.513,2.035),v(k*.307,3.833,3.168),.061,gold,8,.6);
   b.rod(v(k*.325,6.324,3.3),v(k*1.741,6.38,3.368),.374,velvet,16,.16,1.005);
   b.orb(v(k*1.742,6.383,3.372),.566,1.005,1,red,14,10,.13);
   b.rod(v(k*.397,6.359,3.778),v(k*1.83,6.622,4.311),.077,0xff535c,8,.31,.123);
 }
 b.orb(v(0,6.324,3.45),.643,.674,.64,red,16,10,.246);
 b.orb(v(0,5.182,3.255),.219,.219,.114,gold,11,7,.56);
 return b;
}
function paw(){
 const b=new Shape();
 b.orb(v(),1.081,.836,.901,cream,20,12,.034);
 for(let i=-1;i<=1;i++){
   b.orb(v(i*.622,-.25,.492-.171*i*i),.454,.608,.607,cream,13,9,.048);
   b.orb(v(i*.633,-.747,.724-.201*i*i),.232,.131,.251,rose,12,7,.043);
 }
 b.orb(v(0,-.808,.046),.486,.102,.366,rose,14,8,.023);
 return b;
}

// The console tilts toward the audience. Position each key from its
// actual scale degree, so the paws can meet it wherever it lies.
const spacing=.658,tilt=.32;
function consoleStage(){
 const b=new Shape();
 for(const [y,r,h,c,fin] of [[-5.52,13.61,1.14,black,.53],[-4.94,13.72,.173,gold,.71],[-4.622,13.31,.564,velvet,.291],[-4.31,13.354,.067,gold,.811],
   [-4.145,13.09,.351,0x470e2e,.077],[-6.277,12.86,.427,brass,.47],[-6.6,12.57,.21,0xff9224,-.847]]){
   b.cyl(v(0,y),r,h,c,56,fin);
 }
 b.block(v(0,1.41,4.936),20.5,2.81,5.081,black,.631);
 b.block(v(0,2.877,4.692),20.643,.213,5.597,gold,.713);
 b.block(v(0,.105,5.047),20.717,.327,5.363,gold,.724);
 b.block(v(0,-.128,5.047),20.443,.205,5.193,black,.528);
 for(let i=-5;i<=5;i++){
   const x=i*1.655;
   b.block(v(x,1.463,7.536),1.453,1.907,.237,0x352140,.443);
   star(b,v(x,1.463,7.661),.492,gold,-.07);
 }
 for(const k of [-1,1]){
   b.cyl(v(k*8.717,-2.139,5.681),.598,3.991,black,16,.57,1.113);
   for(const y of [-3.718,-.64])b.cyl(v(k*8.717,y,5.681),y===-.64?1.117:.773,.346,gold,16,.661);
 }
 return b;
}
function consoleKeys(land,root){
 const deck=new T.Group(),keys=new Map();
 deck.rotation.x=tilt;deck.position.set(0,3.781,5.486);root.add(deck);
 const b=new Shape();
 b.block(v(0,-.52),20.97,.538,4.913,black,.58);
 b.block(v(0,-.622,2.418),21.11,.188,.243,gold,.642);
 b.block(v(0,.285,-2.069),20.665,1.16,.571,black,.58);
 b.block(v(0,.254,-1.769),19.789,.538,.169,red,.16);
 for(const k of [-1,1]){
   b.block(v(10.031*k,-.026,0),1.07,1.024,4.847,black,.54);
   b.block(v(10.031*k,.513,0),.221,.074,4.763,gold,.723);
 }
 b.mesh(land.view.surface,deck);
 const make=(sharp,active)=>{
   const piece=new Shape(),c=active?0xff9e24:sharp?black:pearl;
   piece.block(v(),sharp?.394:.612,sharp?.415:.358,sharp?2.227:3.994,c,active?-.86:sharp?.424:.087);
   return piece.geometry();
 };
 const banks=keyBanks(deck,land.view.surface,make,[false,true],29),matrix=new T.Matrix4();
 for(let i=-14;i<=14;i++){
   const k=mod(i,7);
   for(let j=0;j<=(hasSharp(k)&&i<14?1:0);j++){
     const pitch=60+Math.floor(i/7)*12+naturals[k]+j;
     const position=v((i+j*.5)*spacing,.385*j,.306-j*.887);
     keys.set(pitch,{position,rest:position.y,sharp:j,lit:0});
   }
 }
 function draw(){
   banks.begin();
   for(const {position,sharp,lit} of keys.values())banks.add(sharp,lit,matrix.setPosition(position));
   banks.end();
 }
 return {keys,deck,draw};
}

function playHand(land,root,keys,hand){
 const k=hand?1:-1,mat=land.view.surface;
 const limb=new Shape();
 limb.cyl(v(0,.5),.811,1,fur,18,.18,.763);
 const arm=limb.mesh(mat,root);
 const cuff=new Shape();
 cuff.cyl(v(0,.5),.844,1,gold,18,.47);
 cuff.cyl(v(0,.527),.875,.691,velvet,18,.11);
 const band=cuff.mesh(mat,root);
 const mitt=paw().mesh(mat,root);
 const shoulder=v(k*2.79,5.23,1.067),up=v(0,1,0);
 // A rolled chord is one gesture. Aim for the middle key while the
 // individual keys still go down in sequence.
 const notes=[];
 for(const n of score){
   if(n.hand!==hand)continue;
   const last=notes[notes.length-1];
   if(last&&n.at-last.at<.068){
     last.tones.push(n.pitch);
     last.pitch=last.tones[Math.floor(last.tones.length/2)];
   }else notes.push({at:n.at,pitch:n.pitch,tones:[n.pitch]});
 }
 const position=pitch=>{
   while(pitch>84)pitch-=12;
   while(pitch<36)pitch+=12;
   const key=keys.get(pitch),y=key.rest+.84,z=key.rest?-.488:1.086;
   return v(key.position.x,3.781+y*cos(tilt)-z*sin(tilt),5.486+z*cos(tilt)+y*sin(tilt));
 };
 const stretch=(node,a,b)=>{
   node.position.copy(a);
   const delta=b.clone().sub(a);
   node.scale.y=delta.length();
   node.quaternion.setFromUnitVectors(up,delta.normalize());
 };
 return (t,reply,wave)=>{
   // Move to the next key during the lift, then drop on the attack.
   let n=0;
   while(n+1<notes.length&&notes[n+1].at<=t)n++;
   const a=notes[n],b=notes[n+1]||a;
   const move=smooth(max(a.at+.037,b.at-.367),b.at,t);
   const p=lerp(position(a.pitch),position(b.pitch),move);
   p.y+=1.078*sin(PI*move)+.215*smooth(0,.167,t-a.at);
   if(hand){
     p.lerp(v(6.527+.757*sin(9.27*wave),9.823+.542*cos(8.76*wave),3.48),reply);
     mitt.rotation.z=-.19+reply*(.69+.474*sin(9.27*wave));
   }else mitt.rotation.z=.14;
   mitt.rotation.x=tilt-1.992*(hand?reply:0);
   mitt.position.copy(p);
   stretch(arm,shoulder,p);
   const fraction=.59/max(1.36,arm.scale.y);
   stretch(band,lerp(shoulder,p,1-fraction*2.119),lerp(shoulder,p,1-fraction*1.39));
 };
}

export function miso(land,keyboard){
 const {view,route}=land,mat=view.surface;
 const root=new T.Group();
 root.position.copy(route.frame(230).xyz(-17.91,0));root.rotation.y=.506;
 land.ground.add(root);
 consoleStage().mesh(mat,root);
 const {keys,deck,draw}=consoleKeys(land,root);
 const local=new T.Matrix4(),origin=v(),dir=v();
 const hit=(eye,ray)=>{
   local.copy(deck.matrixWorld).invert();
   origin.copy(eye).applyMatrix4(local);
   dir.copy(ray).transformDirection(local);
   if(dir.y>=0)return;
   let nearest;
   for(const [pitch,key] of keys){
     const p=key.position;
     const distance=(p.y+(key.rest?.209:.182)-origin.y)/dir.y;
     if(distance<0||distance>=nearest?.distance)continue;
     if(abs(origin.x+dir.x*distance-p.x)>(key.rest?.209:.329))continue;
     if(abs(origin.z+dir.z*distance-p.z)>(key.rest?1.13:2.06))continue;
     nearest={pitch,distance};
   }
   return nearest;
 };
 const body=new T.Group();
 body.userData.mobile=true;root.add(body);
 jacket().mesh(mat,body);
 const head=face().mesh(mat,body),ears=[],eyes=[],lids=[],hands=[];
 for(const k of [-1,1]){
   const flap=ear(k).mesh(mat,head);
   flap.position.set(k*2.758,1.534,-.061);ears.push(flap);
   const lens=eye().mesh(mat,head);
   lens.layers.set(1);
   lens.position.set(k*2.009,.126,3.759);lens.rotation.y=k*.33;
   eyes.push(lens);
   const curve=new Shape();
   stroke(curve,[[-.991,-.125,.21],[-.49,.596,.364],[.48,.596,.364],[.991,-.125,.21]],.096,cream,-.331);
   const lid=curve.mesh(mat,head);
   lid.layers.set(1);lid.position.copy(lens.position);lid.rotation.copy(lens.rotation);lids.push(lid);
   hands.push(playHand(land,body,keys,k===1?1:0));
 }
 const cap=hat().mesh(mat,head);
 cap.position.set(-.761,3.993,-.18);cap.rotation.z=.157;
 const tail=new Shape();
 stroke(tail,[[0,0,0],[3.12,1.5,0],[4.91,1.2,0],[5.981,4.83,.45],[6.633,7.957,1.63],[3.51,8.422,2.39],[3.742,6.464,2.322]],.691,fur,.147,15);
 tail.orb(v(3.774,6.275,2.322),.695,.829,.705,cream,20,14,-.147);
 const plume=tail.mesh(mat,body);plume.position.set(-2.5,1,-1);plume.rotation.y=PI;
 const targets=[{node:head,radius:5.54},{node:body,radius:4.4,y:5.13}];
 const chimes=encore.map((_,i)=>{
   const q=note(i%2?0x5fefff:0xffba26,i===5,-.87).mesh(mat,body);
   q.layers.set(1);return q;
 });
 const press=(pitch,age)=>{
   while(pitch>84)pitch-=12;
   while(pitch<36)pitch+=12;
   const key=keys.get(pitch);
   key.position.y=key.rest-.205*windowed(-.033,.021,.146,.287,age);
   if(age>=0&&age<.216)key.lit=1;
 };
 land.updaters.push(({age:t,wave})=>{
   keyboard.soloHit=t>7.46&&t<15.54?hit:null;
   body.visible=deck.visible=t>1.14&&t<17.3;
   if(!body.visible)return;
   if(t>7.48&&t<15.29)view.keeperTarget=targets;
   const reply=windowed(.085,.548,1.727,2.357,wave);
   const pulse=sin(TAU*t/1.2),beat=cos(TAU*t/.6);
   const nod=windowed(0,.21,.26,.587,wave);
   const eyeLine=clamp(Math.atan2(view.camera.position.x-root.position.x,view.camera.position.z-root.position.z)-root.rotation.y,-.43,.85);
   head.position.set(.324*pulse,11.184-.168*beat-.456*nod,.024);
   head.rotation.set(.121+.127*nod+.052*beat,eyeLine+.087*pulse,-.088*pulse+.153*reply);
   cap.position.y=3.971+.193*max(0,-beat)+.511*nod;
   plume.rotation.z=.167*sin(4.26*t)+.144;
   const blink=max(windowed(10.46,10.531,10.598,10.68,t),windowed(13.897,13.97,14.037,14.131,t));
   for(let i=0;i<2;i++){
     ears[i].rotation.z=(i?1:-1)*(.078*beat+.09*reply);
     const closed=max(blink,i?windowed(.427,.573,.818,.939,wave):0);
     eyes[i].scale.y=1-.948*closed;
     eyes[i].visible=closed<.79;lids[i].visible=!eyes[i].visible;
     hands[i](t,reply,wave);
   }
   for(const key of keys.values()){
     key.position.y=key.rest;key.lit=0;
   }
   for(const {at,pitch} of score)if(t>=at-.033&&t<at+.31)press(pitch,t-at);
   for(const {pitch,at} of keyboard.live)if(t-at<.3)press(pitch,t-at);
   for(let i=0;i<chimes.length;i++){
     const a=wave-i*flourish,q=chimes[i];
     q.visible=a>0&&a<1.926;
     if(!q.visible)continue;
     if(a<.297)press(encore[i],a);
     q.position.set(6.19+5.3*sin(2.686*a)+.176*i,9.31+11.379*a-.553*i,4.11+.22*i);
     q.rotation.z=.31*sin(4.14*a+.33*i);
     q.scale.setScalar(.975*windowed(0,.134,1.103,1.557,a));
   }
   draw();
 });
}
