import {T,v,hash,smooth,mod} from './math.js';
import {value} from './weather.js';
import {material} from './render.js';

import {Assembly} from './plant.js';
import {mechanism,bays} from './motion.js';
import {glazing} from './glazing.js';
import {buildCanopy} from './linkage.js';
import {endScreen} from './visor.js';
import {boosters} from './nacelle.js';

class Canopy {
 constructor(view,stock){
   const contact=this.contact=value(0);
   const glass=glazing(view,contact,this.spread=value(0));
   this.pods=[];
   this.units=bays.map(bay=>{
     const kit=new Assembly(view,stock.groups[bay.car],bay.reverse);
     const {leader,plan}=buildCanopy(kit,bay);
     const hatch=bay.hatch?endScreen(kit,bay,leader,plan):null;
     if(bay.car===0||bay.car===2)this.pods.push(...boosters(kit,bay));
     kit.finish(view,glass);
     return {bay,kit,leader,plan,hatch};
   });
 }
 update(state){
   this.contact.value=smooth(5.568,5.7,state.cam);
   this.spread.value=smooth(1.026,2.933,state.cam);
   for(const {bay,kit} of this.units)kit.apply(state.cam,mechanism(state.cam,bay));
 }
}

const jetV=`
 varying vec2 xy;
 uniform float now,fire;
 void main(){
   float a=uv.x*6.283185,d=uv.y;
   float r=(1.-pow(d,.78))*(1.+.098*sin(23.*d-now*31.)+.065*sin(a*6.+12.*d+now*9.));
   float length=6.75+.41*sin(now*26.)+.25*cos(now*47.);
   vec3 pos=vec3(cos(a)*r*.333,sin(a)*r*.333,d*length*fire);
   xy=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }
`;
const jetF=`
 uniform float now,fire;
 varying vec2 xy;
 void main(){
   float q=xy.y;
   float wave=sin(15.*q-now*35.+13.*xy.x)*.065;
   float z=smoothstep(.08,.9,q+wave);
   vec3 c=mix(vec3(1.,.99,.70),vec3(1.,.27,.045),smoothstep(.00,.4,q+wave));
   c=mix(c,vec3(.34,.22,.94),smoothstep(.27,.76,q));
   c+=vec3(.12,.64,1.)*exp(-q*13.);
   gl_FragColor=vec4(c,fire*(1.-z*.95));
 }
`;
export class Capsule {
 constructor(view,stock){
   this.canopy=new Canopy(view,stock);
   this.fire=value(0);this.pods=this.canopy.pods;
   const mat=material({...view.u,now:view.u.flightTime,fire:this.fire},jetV,jetF,
       {side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
   const plume=new T.PlaneGeometry(1,1,12,20);
   for(let pod of this.pods){
     const jet=new T.Mesh(plume,mat);
     jet.renderOrder=28;jet.frustumCulled=false;
     view.misc.add(jet);pod.jet=jet;
   }
 }
 update(route,state){
   this.canopy.update(state);
   this.fire.value=state.fire;
   for(const {nozzle,tip,car,jet} of this.pods){
     jet.visible=state.fire>.001;
     jet.quaternion.copy(car.quaternion);
     jet.position.copy(tip).applyMatrix4(nozzle.matrixWorld).applyQuaternion(jet.quaternion).add(car.position);
   }
 }
 flares(layer,steam,state){
   const {fire,t,cam,age,sec,world}=state;
   const rear=this.canopy.units[0],car=rear.kit.car;
   const point=p=>p.applyQuaternion(car.quaternion).add(car.position);
   const contact=this.canopy.contact.value;
   // The pilot lamp is bolted to the hatch handwheel, not to the car.
   if(cam>4.45){
     let p=point(v(0,.538,0).applyMatrix4(rear.hatch.wheel.matrixWorld));
     layer.add(p,.663, .663,0x51ccfe,smooth(4.45,4.968,cam)*.458,.32);
     layer.add(p,1.213,1.213,0x45ffdc,.882*contact,.36);
     layer.add(p,.316,.316,0xb1ffec,.986*contact,.74);
   }
   // Short vents of steam as the bottom seal seats or releases.
   const since=sec>17?sec-22.449:world?age-.139:2;
   if(!state.submerged&&since>0&&since<.68){
     for(let k of [-1,1])for(let j=0;j<9;j++){
       let a=since-j*.0205;
       if(a<=0||a>.506)continue;
       const n=hash(j,k),w=.233+a*(2.17+n*.84),h=w*(.68+.21*n);
       let p=point(v(k*(rear.plan.outer+.181+a*(2.72+n*1.554)),rear.hatch.P.base+.062+a*(1.67+n*.836),
             rear.bay.end+.332+a*(3.832+n*1.277)));
       steam.add(p,w,h,0xdcffff,.51*smooth(0,.042,a)*smooth(.49,.097,a),n,-k*.306);
     }
   }
   if(fire<=.001)return;
   for(let {jet,k,seed:d} of this.pods){
     const pos=(x,y,z)=>v(x,y,z).applyQuaternion(jet.quaternion).add(jet.position);
     let p=pos(0,0,.039);
     layer.add(p,3.567,3.567,0xff6c23,fire*.86,.35);
     layer.add(p,1.935,1.935,0xfff599,fire,.18);
     for(let i=0;i<17;i++){
       let q=i/17,w=1.634*(1-q*.73);
       layer.add(pos(0,0,0.075+q*7.39*fire),w,w,q<.27?0xff9c0c:q<.66?0xff5524:0x6e8eff,(1-q)*.45*fire);
     }
     for(let j=0;j<19;j++){
       let r=hash(j,k+d*15),y=hash(j+21,k+d),u=mod(t*(1.775+r)+y,1);
       let p=pos((r-.5)*u*2.14,(y-.5)*u*2.363,0.103+u*9.19*fire);
       layer.add(p,.11+.11*r,.11+.13*r,r>.36?0xffcb4d:0x90bbff,(1-u)*fire,1);
     }
   }
 }
}
