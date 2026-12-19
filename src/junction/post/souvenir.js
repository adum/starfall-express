import {v,axisY,PI,TAU,sin,cos,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {pose,lathe,skin,both} from '../form.js';
import {lemon,aqua,turquoise,gold,honey,ocean,marine,rose,berry} from '../kit.js';
import {eye,smile} from '../face.js';

const core=v(0,1.771);
// A blue miniature of the planet below the station. The whole system
// (one world and its tiny moon) travels under a fragile bell jar.
function bell(){
 const b=new Shape(),glass=new Shape();
 lathe(b,v(),[[.001,1.135],[.103,1.472,marine],[.231,1.479,gold],[.316,1.32,ocean],
   [.457,1.298,marine],[.501,1.342,honey,-.856],[.527,1.037,marine],[.509,.001,ocean]],17);
 lathe(glass,v(),[[.489,1.307],[1.957,1.302,aqua,.134],[2.446,1.223,aqua,.154],
   [2.857,.968,aqua,.173],[3.107,.513,aqua,.173],[3.181,.001,aqua,.156]],17);
 b.cyl(v(0,3.124),.448,.211,gold,12,.597,.376);
 b.orb(v(0,3.276),.246,.173,.24,lemon,11,6,-.901);
 for(let i=0;i<8;i++){
   const a=i*PI*.25;
   b.orb(v(1.351*cos(a),.372,1.351*sin(a)),.076,.077,.076,aqua,7,4,-.771);
 }
 return {b,glass};
}
function world(){
 const b=new Shape();
 const p=(u,t)=>{
   const a=u*TAU,latitude=PI*(t-.5)+.093*sin(a*3+t*2)*sin(PI*t),x=.81*cos(latitude);
   return v(x*sin(a),.808*sin(latitude),x*cos(a));
 };
 const colors=[ocean,turquoise,0x207fed,0x1150cc,aqua,0x3d76ef,ocean,0x1cabd7];
 skin(b,20,15,p,(u,t)=>colors[Math.floor(t*15.98/2)],.49,true);
 b.hoop(v(),axisY,.981,.098,gold,29,6,.639);
 b.hoop(v(),axisY,1.124,.039,lemon,30,6,-.858);
 return b;
}
function satellite(){
 const b=new Shape();
 b.orb(v(),.272,.271,.268,rose,11,6,.466);
 for(const j of both)eye(b,v(j*.103,.011,.231),.061,.078,.056,berry,.291*j,0,7);
 smile(b,v(0,-.108,.256),.147,.039,.021,.015);
 return b;
}

export function globes(station){
 const {b,glass}=bell(),{batch}=station;
 const opt={far:152,shadow:53,mirror:52};
 const base=batch(b,2,opt);
 const lens=batch(glass,2,{material:station.view.junctionFX.pane,shadow:0,mirror:0,far:154});
 const globe=batch(world(),2,opt);
 const moon=batch(satellite(),2,{far:91,shadow:0,mirror:0});
 return (m,t,wave)=>{
   const spin=t*2.483,hello=windowed(.27,.49,1.078,1.48,wave);
   base(m);lens(m);
   const tilt=.541+.117*cos(4.36*t)+.293*hello;
   const orbit=pose(core,-.716,0,tilt);
   globe(m.clone().multiply(orbit).multiply(pose(v(),spin,.012)));
   const p=v(.867*cos(spin),.624,.867*sin(spin)).applyMatrix4(orbit);
   moon(m.clone().multiply(pose(p,-.276-.514*hello+.562*sin(spin)*(1-hello),-.138-.339*hello,-tilt*.561+hello*.829,.763)));
 };
}
