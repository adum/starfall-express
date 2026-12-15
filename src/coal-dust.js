import {T,v,axisX,axisY,axisZ,dir,cross,lerp,place,turn,sin,cos,sqrt,TAU,PI,min,max,abs,floor,ceil,clamp,mix,smooth,windowed,rng,hash,tint,blend,mod} from './math.js';
import {Shape} from './shape.js';
import {bay,edge,end,aisle,span,clockZ,overpass,world,loc,archAt,black,deep,iron,green,leaf,sea,gold,gilt,bronze,brass,copper,rust,red,wine,terra,brick,clay,sand,honey,cream,chalk,soot,stone,slate,navy,blue,sky,cyan,light,shine,lemon,fire} from './meridian-base.js';
import {material} from './render.js';
import {atmosphere} from './weather.js';

// Light glancing off dust and soot. A bounded, drifting volume wraps behind
// the car and dissolves as it moves past the near edges of the platforms.
export function flecks(view){
 return material(view.u,`
 uniform vec4 meridian;
 uniform vec2 resolution;
 uniform float night;
 varying float shine;
 varying vec3 dye;
 void main(){
   float age=meridian.x,seed=position.z*.119;
   vec3 p=position;
   p.x+=.513*sin(.772*age+seed)+.376*cos(1.563*age+5.6*seed);
   p.y+=.541*cos(1.043*age+seed)+sin(.807*age+seed*.5);
   p.z=mod(p.z+.172*age+meridian.y,85.)-meridian.y-73.;
   float d=length(p-cameraPosition);
   float fade=smoothstep(3.,9.,d)*(1.-smoothstep(28.,58.,d));
   float day=1.-smoothstep(.56,.91,night);
   float beam=1.-smoothstep(1.028,6.155,abs(mod(-p.z-.6342*p.y-2.5,36.)-18.));
   float bright=pow(.5+.5*cos(age*2.86+seed*13.17),4.);
   float blink=.177+.761*bright+.576*beam;
   float on=smoothstep(-23.,-18.,-p.z)*(1.-smoothstep(393.,405.,-p.z));
   shine=on*blink*fade*.635;
   dye=mix(vec3(1.,.53,.197),vec3(1.,.813,.464),day);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   gl_PointSize=clamp((.0165+.024*bright)*resolution.y/max(6.,d),.834,4.76);
 }
 `,`
 varying float shine;varying vec3 dye;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;
   gl_FragColor=vec4(dye,(1.-smoothstep(.0,1.,length(p)))*shine);
 }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
}

// Jets and slow convection live apart from the engine's puffs. Texture
// lookup in the same seeded noise field makes the envelopes consistent
// across successive frames, independent of the presentation rate.
export function mistPaint(view){
 return material(view.u,`
 uniform vec4 meridian;
 attribute vec4 source;attribute vec4 feed;
 varying float seed,alpha;
 varying vec2 coord;
 void main(){
   float t=meridian.x;
   vec3 p=source.xyz;
   float f=fract(t*feed.x+feed.y);
   float s=source.w;
   float size=s*(.168+f);
   float dt=distance(p,cameraPosition);
   float life=smoothstep(0.,.147,f)*(1.-smoothstep(.241,1.,f));
   float pulse=.653+.347*cos(1.68*t+feed.y*.817);
   alpha=life*feed.z*pulse*smoothstep(4.,15.,dt)*(1.-smoothstep(53.,118.,dt));
   alpha*=step(.673,cameraPosition.y);
   p.x+=size*(feed.w*f+.175*sin(t+feed.y*14.481));
   p.y+=size*1.012*f;
   p.z+=size*.281*cos(t*.647+feed.y*7.17);
   vec4 w=viewMatrix*vec4(p,1.);
   seed=feed.y;
   coord=position.xy;
   w.xy+=size*vec2(1.284,.925)*coord;
   gl_Position=projectionMatrix*w;
 }
 `,`
 ${atmosphere}
 varying float seed,alpha;
 varying vec2 coord;
 void main(){
   float r=dot(coord,coord);
   vec4 n=texture2D(grain,.087*coord+vec2(seed,.018*now));
   float mass=.465*(n.r-.5)+.25*(n.g-.5)+.226*(n.a-.5);
   float a=alpha*(1.-smoothstep(.065,.877,r+mass))*(.474+.527*n.x);
   vec3 col=mix(cloudLow,cloudHigh,.391+.38*n.r+.243*coord.y);
   col=mix(col,vec3(.89,.927,.865),.266);
   gl_FragColor=vec4(col,a);
 }
 `,{transparent:true,depthWrite:false,forceSinglePass:true});
}

export function roomAir(land){
 const r=rng(land.seed+5071),count=land.view.preview?619:1782;
 const coords=[];
 for(let j=0;j<count;j++)coords.push(r(-26,24),r(.996,28),r(0,85));
 const dots=new T.BufferGeometry();
 dots.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 let dust=new T.Points(dots,land.view.stationFX.embers);
 dust.frustumCulled=false;dust.renderOrder=33;
 land.atmos.add(dust);
 const pos=[],source=[],feed=[],idx=[];
 function blow(x,y,d,w,loud,drift,rate,n){
   const p=r(0,33);
   for(let j=0;j<n;j++){
     let id=pos.length/3;
     for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       pos.push(a,b,0);
       source.push(x,y,-d,w);feed.push(rate,p+j/n,loud,drift);
     }
     idx.push(id,id+1,id+2,id+2,id+3,id);
   }
 }
 for(let i=0;i<24;i++){
   const d=edge+bay*i+3.31;
   if(i%2===0)blow(-21.65,7.82,d,7.21,.387,.774,.246,4);
   if(i%3===1)blow(25.12,5.264,d,6.46,.404,-.53,.272,4);
   if(i%2!==0){
     const x=land.route.atZ(-d).x;
     blow(x-3.232,.569,d,2.156,.376,-.816,.479,4);
   }
   if(i%3===0)blow(-6.541,25.868,d,9.799,.148,1.327,.148,3);
 }
 for(let k of [-1,1]){
   for(let d of [clockZ-2.284,overpass+2.41,end-4.152]){
     blow(k*14.927,7.461,d,4.116,.513,k*.631,.377,5);
   }
   for(let d of [63.61,163.433,217.015,325.793,385.953])blow(k*17.218,.984,d,3.67,.543,-k*.497,.284,5);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
 g.setAttribute('source',new T.Float32BufferAttribute(source,4));g.setAttribute('feed',new T.Float32BufferAttribute(feed,4));
 const steam=new T.Mesh(g,land.view.stationFX.mist);
 steam.frustumCulled=false;steam.renderOrder=19;
 land.atmos.add(steam);
 land.updaters.push(({age})=>{steam.visible=dust.visible=age>-2.559&&age<23.857});
}

