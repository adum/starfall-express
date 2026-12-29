import {T,v,dir,orient,lerp,cos,sin,PI,smooth,abs,max} from '../math.js';
import {Shape} from '../shape.js';
import {breadth,river,waterline} from './valley.js';
import {flotilla,rapids} from './river.js';
import {greeting} from './line.js';
import {evening} from './light.js';

// Three pairs of paddlers straddle the side tubes with the cooler aft.
// Positive Z points upstream in the model.
function boat(color){
 const b=new Shape(),charcoal=0x2e343c;
 const rubber=0x302e32;
 b.block(v(0,.14),1.85,.205,3.87,charcoal);
 for(const sign of [-1,1]){
   let end=v(.949,.33,1.62*sign);
   for(let i=1;i<=8;i++){
     const a=i*PI/8;
     const p=v(.949*cos(a),.33+.22*sin(a),sign*(1.62+.86*sin(a)));
     b.rod(end,p,.285,color,7,.296,.285,true,false);
     end=p;
   }
   b.rod(v(.952*sign,.33,-1.67),v(.952*sign,.33,1.67),.291,color,9,.175);
   for(const z of [-1.34,-.22,1.33]){
     b.rod(v(.952*sign,.33,z-.052),v(.952*sign,.33,z+.045),.305,rubber,7);
   }
   b.rod(v(-.82,.35,sign*.68),v(.82,.35,sign*.68),.21,color,8);
 }
 for(let j=0;j<3;j++){
   for(let k of [-1,1]){
     const x=.786*k,z=j*.973-1.069;
     b.rod(v(x,.537,z),v(x*.89,.991,z-.046),.195,0xed4819,6,.053,.221);
     b.orb(v(x*.91,1.128,z-.116),.147,.168,.163,0xbb7546,7,4);
     b.orb(v(x*.91,1.204,z-.107),.171,.116,.178,j===0?0xffce35:0xf3ebcf,7,4);
     b.rod(v(x,.884,z+.151),v(x,.871,z+.222),.155,0x433333,5);
   }
 }
 b.block(v(0,.54,1.531),1.293,.49,.73,0x46698e);
 b.block(v(0,.81,1.531),1.31,.088,.754,0xe6e2d1);
 return b;
}
function paddles(side){
 const b=new Shape();
 for(let j=0;j<3;j++){
   const z=j*.973-1.056;
   const hand=v(1.062*side,0,z);
   const top=v(.256*side,.286,z-.301),tip=v(1.98*side,-.99,z+.24);
   b.rod(v(.731*side,.031,z),hand,.087,0xf1c28e,5);
   b.rod(hand,tip,.035,0xced9cf,5,.35);
   b.rod(hand,top,.035,0xced9cf,5,.35);
   b.bar(lerp(hand,tip,.66),tip,.192,.073,0xffcc4a);
 }
 return b;
}

export function raftCourse(t,i,late){
 const start=flotilla[i][0]+(late?8:0);
 // Downstream drifts across the backs of eddies; leave the gravel
 // tongues at the inside of each bend clear.
 const u=start-t*2.671,off=.127*sin(.061*u+1.27*i);
 const x=river(u)+off*breadth(u);
 let chop=0;
 for(const rapid of rapids)chop=max(chop,smooth(11,1,abs(rapid-u)));
 const y=waterline+.018+.038*sin(t*4.82+i)+.087*chop*sin(6.461*t);
 return v(x,y,-u);
}

export function rafts(land){
 const late=evening(land.route.index);
 const wakes=flotilla.map(()=>new T.Vector4());
 land.view.canyonFX.colorado.uniforms.wakes={value:wakes};
 for(const [i,[,color]] of flotilla.entries()){
   const hull=new T.Mesh(land.model('raft'+i,()=>boat(color)),land.view.surface);
   hull.userData.mobile=true;land.ground.add(hull);
   const oars=[-1,1].map(side=>{
     const arm=new T.Mesh(land.model('paddles'+side,()=>paddles(side)),land.view.surface);
     arm.position.y=.849;hull.add(arm);
     return arm;
   });
   const target={node:hull,radius:2.74,y:.51,kind:'raft'};
   const course=t=>raftCourse(t,i,late);
   land.updaters.push(({age:t,wave})=>{
     const p=course(t);
     const lift=greeting(t,wave);
     const heading=dir(course(t-.63),course(t+.63));
     orient(hull,p,heading,.052*sin(t*2.37+i));
     wakes[i].set(p.x,p.z,heading.x,heading.z);
     const swing=4.554*t+3.32*i;
     for(let k=0;k<2;k++){
       oars[k].rotation.set(.359*sin(swing),0,(k*2-1)*(.157+.231*cos(swing)+lift*1.327));
     }
     land.targets.push(target);
   });
 }
}
