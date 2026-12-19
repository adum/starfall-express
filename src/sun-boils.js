import {T,sin,cos,TAU,smooth,windowed} from './math.js';
import {spray} from './sun-splash.js';
import {boilSites} from './sun-cycle.js';

// A continuous sheet from pole to buried skirt. As it tears, the inner
// edge runs outwards, curls up in lobes and falls back into the surface.
function membrane(){
 const g=new T.BufferGeometry(),points=[],indices=[],n=192,steps=60;
 for(let i=0;i<=steps;i++){
   for(let j=0;j<n;j++){
     const a=j*TAU/n;
     points.push(cos(a),i/steps,sin(a));
     if(i){
       const k=i*n+j,next=i*n+(j+1)%n;
       indices.push(k-n,k,next,next,next-n,k-n);
     }
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setIndex(indices);
 return g;
}

export function solarBoils(land){
 const {sunFX}=land.view,{boil,swell,boilLight}=sunFX.surface.uniforms;
 const sites=boilSites(land.route),drops=spray(land);
 const cap=new T.Mesh(membrane(),sunFX.cap);
 cap.frustumCulled=false;cap.renderOrder=-3;land.atmos.add(cap);
 land.updaters.push(({age})=>{
   const site=sites.find(b=>age>b.pop-b.rise&&age<b.pop+2.65);
   if(!site){
     cap.visible=drops.visible=false;
     boil.value.set(0,0,1,-10);swell.value.set(0,0,0,0);
     boilLight.value.w=0;
     return;
   }
   const {p,pop,radius,height,rise}=site,t=age-pop;
   const lift=smooth(-rise,-.047,t),press=windowed(-rise,-.84,.03,.46,t);
   boil.value.set(p.x,p.z,radius,t);
   const flash=windowed(-.193,-.012,.066,.318,t);
   swell.value.set(height,lift,press,flash);
   boilLight.value.set(p.x,p.y+height*lift*.81,p.z,(.34*lift+.95*flash)*press);
   cap.visible=t<1.07;
   drops.visible=t>0&&t<2.29;
 });
}
