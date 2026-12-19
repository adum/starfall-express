import {v,PI,TAU,sin,cos,abs,place,windowed,mod,blend} from '../../math.js';
import {Shape} from '../../shape.js';
import {steps,pose,join,both,skin,tube} from '../form.js';
import {grouse,claret,scarlet,tangerine,sunset,butter,silk,sea,jewel as teal,foam,quill} from './quill.js';
import {jewel} from '../face.js';
import {emblem} from '../symbols.js';
import {badge} from '../type.js';
import {gold,honey,lemon,rose} from '../kit.js';

function cockade(){
 const b=new Shape();
 const z=h=>v(0,0,h);
 b.rod(z(-1.383),z(.394),1.696,grouse,20,.579,1.879);
 b.rod(z(.337),z(.573),1.943,gold,20,.647,1.749);
 b.rod(z(.573),z(.716),1.719,lemon,20,-.587,1.638);
 b.rod(z(.716),z(.798),1.632,sea,20,.586,1.493);
 emblem(b,'kite',z(.844),1.111,silk);
 return b;
}

function mask(){
 const b=new Shape();
 b.orb(v(0,.581,-.29),6.543,5.631,6.843,scarlet,28,18,.426,true,.52);
 b.orb(v(0,-.711,.571),6.739,4.473,6.052,tangerine,28,17,.482,true,.741);
 b.orb(v(0,-1.226,1.107),5.959,4.029,5.836,silk,27,16,-.193);
 b.orb(v(0,-2.613,1.447),4.481,2.934,5.142,claret,24,12,.56);
 const ear=cockade();
 for(const j of both){
   // Sweep the white feathers at the corners of the cheeks back into
   // the mane, exposing a gilt enamel plate behind each ear.
   const cheek=v(3.537*j,-1.357,3.792);
   b.orb(cheek,2.778,2.379,2.344,silk,16,9,-.314);
   b.orb(v(j*3.19,.551,4.917),2.838,2.91,2.641,grouse,20,13,.388);
   const frame=pose(v(j*3.318,.688,5.271),j*.587);
   const lens=new Shape();
   lens.orb(v(0,0,.41),2.834,2.923,2.017,sunset,20,12,.621);
   lens.orb(v(0,0,.792),2.682,2.783,1.898,butter,20,12,-.347);
   lens.orb(v(0,0,1.051),2.557,2.682,1.904,0xffefc4,24,14,-.187);
   join(b,lens,frame);
   join(b,ear,pose(v(j*6.271,.647,.579),PI*.5*j));
   for(let i=0;i<4;i++){
     const root=v(j*(4.347+.185*i),-2.231+.211*i,3.737);
     const end=v(j*(6.745+.733*i),-3.967+1.104*i,1.884-.367*i);
     quill(b,root,end,v(.351*j,-.512,.269),v(0,.857+.169*i,-.427),i===1?3:4);
   }
   // A swept brow floating above the pupil.
   const root=v(j*1.473,3.174,5.711);
   const end=v(j*7.56,5.092,2.318);
   quill(b,root,end,v(j*.259,1.19,.483),v(0,.771,.38),0,2);
   quill(b,v(j*1.437,3.347,5.323),v(j*6.274,5.978,1.898),
     v(.263*j,.927,.351),v(0,.783,.207),1);
   for(let i=0;i<3;i++){
     const p=v(j*(3.424+.568*i),-2.163+.154*i,6.312-.166*i);
     b.orb(p,.221,.191,.347,i===1?rose:tangerine,8,5,-.472);
   }
 }
 // The brow clasp and wings use the same transit mark as the gate.
 b.orb(v(0,3.384,5.089),1.112,1.173,.813,gold,14,9,.651);
 b.orb(v(0,3.526,5.453),.92,.899,.688,sea,14,8,.638);
 badge(b,v(0,3.578,6.162),.816,lemon,foam);
 return b;
}

function bill(lower){
 const b=new Shape();
 const upper=!lower;
 // A rounded wedge curving over a darker, separately hinged lower bill.
 // Elliptical cross-sections share the seam along the mouth.
 const ring=(u,t)=>{
   const a=u*TAU;
   const w=(lower?2.211:2.783)*(1-t*t*.9997);
   const y=upper?.131-.873*t*t*t:-.171-.724*t*t;
   const height=sin(a)>0?upper?1.769:.132:upper?.204:1.153;
   const h=height*(1-t*t*.9997);
   return v(w*cos(a),y+h*sin(a),t*(lower?3.89:4.721));
 };
 skin(b,24,12,ring,(u,t)=>{
   const top=sin(u*TAU)>0;
   if(top!==upper)return grouse;
   return blend(lower?0xdc4726:sunset,lower?tangerine:butter,
     .191+.574*t+.198*abs(sin(u*TAU)));
 },.574,true);
 if(upper){
   for(const j of both){
     const p=v(1.107*j,1.471,1.37);
     b.orb(p,.382,.167,.532,claret,9,5,.36);
     b.orb(place(p,0,.054,.073),.244,.153,.393,grouse,9,5,.413);
     const a=steps(10,t=>ring(j>0?0:.5,t));
     tube(b,a,t=>.129-.112*t,lemon,-.464,6);
   }
 }else b.orb(v(0,.014,1.436),.981,.167,1.211,0xe03055,14,7,.451);
 return b;
}

function plume(){
 const b=new Shape();
 for(let i=-3;i<=3;i++){
   const k=abs(i);
   const root=v(i*1.041,3.436,1.597-.254*k);
   const end=v(i*2.672,11.244-k*1.369,-3.824+.976*k);
   const bend=v(i*.151,1.673,1.436);
   const across=v(2.007,-.318*i,-.213*i);
   quill(b,root,end,bend,across,k%2?0:2,2);
   const tip=place(end,-.362*i,-1.174,.207);
   quill(b,place(root,0,.241,.349),tip,place(bend,0,.192,.236),across.multiplyScalar(.604),1,1);
 }
 return b;
}

export function* sunbird(station){
 const {batch}=station;
 const opt={far:541,shadow:72,mirror:0};
 const head=batch(mask(),1,opt);
 yield;
 const crest=batch(plume(),1,opt);
 const upper=batch(bill(false),1,opt),lower=batch(bill(true),1,opt);
 const eye=batch(jewel(teal,19),2,opt);
 const axis=v(0,7.348,2.847);
 const lamp=v(),throat=v();
 let strength=0;
 station.effects.push(({age:t},lights)=>{
   if(t<17.58||t>24.57)return;
   lights.add(lamp,4.892,5.283,foam,.295+.319*strength,.467);
   lights.add(throat,6.788,5.216,honey,.559*strength,.318);
 });
 return (m,t,wave)=>{
   const hail=windowed(.067,.372,1.008,1.653,wave);
   const nod=windowed(20.541,21.083,21.496,22.243,t);
   const yaw=-.781*windowed(20.843,21.772,21.909,22.681,t);
   const pitch=.05+.307*nod+.088*hail+.046*cos(4.012*t);
   const bank=.104*sin(3.92*t)-.194*windowed(21.067,21.708,22.1,23.045,t);
   const bird=m.clone().multiply(pose(axis,yaw,pitch,bank));
   head(bird);
   crest(bird.clone().multiply(pose(v(),0,-.046+.107*sin(5.172*t)+.171*hail)));
   const blink=windowed(.214,.337,.355,.518,mod(t+.461,3.269));
   const call=windowed(20.374,20.751,21.171,21.791,t);
   const mouth=v(0,-1.169,5.367);
   strength=Math.max(call,hail);
   lamp.set(0,3.53,6.249).applyMatrix4(bird);
   throat.set(0,-2.139,9.328).applyMatrix4(bird);
   upper(bird.clone().multiply(pose(mouth)));
   lower(bird.clone().multiply(pose(mouth,0,.057+.557*Math.max(call,hail))));
   for(const j of both){
     const p=v(3.584*j-.358*nod,.471,6.872+.046*j*nod);
     const size=v(2.145,2.329*(1-.928*blink),1.979);
     eye(bird.clone().multiply(pose(p,.463*j-.139*nod,.117,.071*j,size)));
   }
   station.target(bird,8.371,0,'kite');
 };
}
