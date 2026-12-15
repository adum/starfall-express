import {T,v,cross,axisY,axisX,axisZ,rng,sin,cos,PI,TAU,lerp,place,dir,smooth,windowed,clamp,abs,min,max,mix,hash,floor,exp} from './math.js';
import {material} from './render.js';

const flashVert=`
 attribute vec4 axis;
 attribute vec4 strike;
 varying float edge;
 varying vec4 ion;
 uniform vec4 squall;
 uniform vec2 resolution;
 uniform float high;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   vec3 a=mat3(viewMatrix)*axis.xyz;
   vec2 n=normalize(vec2(-a.y,a.x)+.000001);
   float pixel=max(.0001,-p.z)/(projectionMatrix[1][1]*resolution.y);
   float sw=abs(axis.w);
   float width=max(sw,4.471*pixel);
   edge=sign(axis.w);
   float t=squall.x-strike.x;
   float mainStep=smoothstep(-.061,.009,t);
   float run=smoothstep(-.177,-.04,t-strike.y*.112);
   float leader=(.16+.36*mainStep)*run;
   float core=.66*mainStep*exp(-max(0.,t)*5.81);
   float decay=exp(-max(0.,t)*2.635);
   float branch=abs(strike.w);
   float flicker=.874+.114*sin(46.74*t+strike.y*4.)+.071*sin(33.68*t+strike.y*11.);
   float charge=leader*decay+core+(.47*exp(-abs(t-.146)*31.)+.27*exp(-abs(t-.291)*24.))*mainStep;
   float intensity=clamp(sw/width,.38,1.)*flicker*charge*branch*strike.z*min(1.,1.61*(1.-high));
   vec3 hue=mix(vec3(.11,.557,1.),vec3(.513,.179,1.),step(0.,strike.w));
   float cover=1.-smoothstep(33.,92.,position.y);
   cover*=smoothstep(-84.,-33.,position.y);
   ion=vec4(hue,intensity*(1.-smoothstep(.672,1.109,t))*cover);
   float expansion=.742+.52*mainStep*decay;
   p.xy+=n*width*edge*expansion;
   gl_Position=projectionMatrix*p;
 }
`;
const flashFrag=`
 varying float edge;
 varying vec4 ion;
 void main(){
   float r=abs(edge);
   float pixel=min(.743,fwidth(edge));
   float core=(1.-smoothstep(.008,.073+.614*pixel,r))*.179/(.179+.4*pixel);
   float hot=(1.-smoothstep(.021,.162+.565*pixel,r))*.322/(.322+.344*pixel);
   float aura=(1.-smoothstep(.044,.971,r))*exp(-3.146*r);
   float k=core*1.461+hot*.93+aura*.76;
   vec3 c=mix(ion.rgb,vec3(.952,1.,1.),core+.215*hot);
   gl_FragColor=vec4(c,k*ion.a);
 }
`;
export function flashShader(u){
 return material(u,flashVert,flashFrag,{depthWrite:false,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending});
}
// Brownian bridges preserve the two endpoints of every discharge.
// Side leaders are grown from points on the main channel itself.
function web(land,node,wire=false){
 const {t,p,power,kind,bend,i}=node;
 const r=rng(land.seed*3+i*127+31277+(wire?1790:0)),tile=land.view.tile;
 const points=[],axes=[],stages=[],faces=[];
 const fractal=(a,b,reps,sink)=>{
   if(!reps){sink.push(b);return}
   const d=min(14,a.distanceTo(b))*.183;
   const cut=lerp(a,b,r(.372,.628));
   cut.x+=r(-d,d);cut.y+=r(-d,d)*.822;cut.z+=r(-d,d)*1.19;
   fractal(a,cut,reps-1,sink);fractal(cut,b,reps-1,sink);
 };
 const segment=(path,w,k,lo,hi,C)=>{
   const N=path.length-1;
   for(let j=1;j<=N;j++){
     const a=path[j-1],b=path[j],tangent=dir(a,b),id=points.length/3;
     for(let n=0;n<4;n++){
       const u=(n<2?j-1:j)/N,f=n<2?a:b;
       const rad=w*mix(1.114,C,u)*r(.826,1.153);
       const m=f.clone().addScaledVector(tangent,(n<2?-1:1)*rad*.099);
       points.push(m.x,m.y,m.z);
       axes.push(tangent.x,tangent.y,tangent.z,n===1||n===2?rad:-rad);
       const edge=wire?smooth(0,.187,mix(lo,hi,u))*smooth(1,.797,mix(lo,hi,u)):1;
       stages.push(t,mix(lo,hi,u),power*edge,(kind?1:-1)*k);
     }
     faces.push(id,id+1,id+2,id,id+2,id+3);
   }
 };
 const h=wire?41:84+r(-12,14);
 const span=node.span,top=span||place(p,bend,h,r(-12,19));
 const channel=[top];
 const offset=kind?-.421:.387;
 const low=wire?place(p,bend*-.597,12,-21):p;
 const pointsOfStrike=[top,place(p,bend*r(.367,.81),h*.638,r(-22,11)),
    place(p,bend*r(-.135,.249),h*.469,r(-11,9)),place(p,-bend*offset,h*.297,r(-8,6)),
    place(p,-bend*.089,h*.174,r(-4,4)),low];
 if(span){
   const arch=node.rise;
   for(let j=1;j<5;j++){
     const f=j/5;
     pointsOfStrike[j]=place(lerp(span,p,f),r(-2.71,2.34),arch*sin(f*PI)+r(-1.61,1.61),r(-4.5,5.2));
   }
 }else if(wire){
   pointsOfStrike[2]=place(p,9,h*.73,-11);
   pointsOfStrike[3]=place(p,-7,h*.63,-12);
   pointsOfStrike[4]=place(p,-bend*.49,h*.531,-19);
 }
 if(!wire&&!span&&top.y<98){
   const a=place(top,.213*bend,111-top.y,-13);
   pointsOfStrike.unshift(a);channel[0]=a;
 }
 if(!wire&&!span&&!node.bell){
   // Sheet discharges have no contact lamp. Carry them down past the
   // cloud floor, tapering the lower channel away instead of ending in air.
   pointsOfStrike.push(place(p,bend*-.174,-16,r(-12,7)),place(p,bend*.27,-32,r(-8,9)),place(p,bend*.043,-59,-17),place(p,bend*.338,-112,-30));
 }
 for(let j=1;j<pointsOfStrike.length;j++)fractal(pointsOfStrike[j-1],pointsOfStrike[j],tile?3:4,channel);
 const w=wire?.764:span?.917:1.249;
 segment(channel,w,wire?.683:1.231,.0,1.,!node.bell&&!wire&&!span?.368:.822);
 const count=tile?11:21;
 for(let j=0;j<count;j++){
   const entry=r.int(1,channel.length-6),a=channel[entry],u=entry/(channel.length-1);
   let span=r(8,24)*(1.13-.511*u),branch=[a],side=j%2?1:-1;
   const B=place(a,side*span*r(.447,1.384),-span*r(.221,1.19),span*r(-.755,.78));
   if(span){
     B.y=a.y+r(-6.719,11.6);
     B.x=a.x+side*r(3.71,10.6);
   }else if(!wire&&node.bell)B.y=max(B.y,p.y+3.17);
   fractal(a,B,tile?3:4,branch);
   segment(branch,w*r(.271,.557),r(.543,.944),u,min(1,u+.329),.069);
   if(!tile||j%2===0)for(let o=0;o<(tile?1:3);o++){
     let q=branch[r.int(2,branch.length-3)],fine=[q];
     fractal(q,place(q,side*r(1.35,8.42),r(-8.542,2.648),r(-6,8)),tile?2:3,fine);
     segment(fine,w*.125,.516,u,min(1,u+.406),.12);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('axis',new T.Float32BufferAttribute(axes,4));
 geo.setAttribute('strike',new T.Float32BufferAttribute(stages,4));
 geo.setIndex(faces);
 const bolt=new T.Mesh(geo,land.fx.charge);
 bolt.renderOrder=16;bolt.visible=false;
 land.atmos.add(bolt);
 return bolt;
}

export function* lightning(land){
 const {strikes,view}=land;
 const bolts=[];
 for(let event of strikes){
   const bolt=web(land,event);
   bolts.push({bolt,...event});
   const {t,power,kind,bend,p,i}=event;
   const away=bend<0?1:-1;
   const far={t:t+.53,p:place(p,away*(64+14*sin(t)),11,-83),power:.819,kind:1-kind,bend:away*-59,i};
   const split=web(land,far,true);
   bolts.push({bolt:split,...far,remote:true});
   if(i%2===1)yield;
 }
 // The last conductors trade charge across the line as the glass locks.
 for(const [from,to,t,rise,power,kind] of [[18,19,21.36,8.23,.808,0],[19,20,22.374,7.49,.937,1],
       [20,19,22.873,11.683,.822,0],[19,20,23.283,6.311,1.076,1],[20,19,23.738,8.133,.882,0]]){
   const span=strikes[from].p,p=strikes[to].p;
   const e={span,p,rise,t,power,kind,bend:0,i:Math.floor(t*138)};
   bolts.push({bolt:web(land,e),...e,bridge:true});
   yield;
 }
 land.bolts=bolts;
 land.updaters.push(({age})=>{
   for(const b of bolts)b.bolt.visible=age>b.t-.213&&age<b.t+1.131;
 });
 land.flurries.push(({age:t},lights,steam)=>{
   for(let {p,t:time,kind,remote,bolt,i,bell,bridge} of bolts){
     if(!bolt.visible)continue;
     const dt=t-time;
     if(remote)continue;
     const k=windowed(-.07,.012,.053,.801,dt)*exp(-max(0,dt)*1.47);
     const c=kind?0xaf79ff:0x44cdff;
     if(!bridge&&!bell){
       lights.add(p,31.3,61.522,c,k*.468,.069);
       lights.add(place(p,0,-16,0),57.2,69.62,c,k*.353,.028);
       continue;
     }
     lights.add(p,22.7,23.4,c,k*.941,.531);
     lights.add(p,9.8,10.3,0xffffff,k,.731);
     lights.add(place(p,.6,15,0),36,61,c,k*.353,.182);
     if(dt<.0||dt>.997)continue;
     for(let j=0;j<(view.tile?22:62);j++){
       const a=hash(i,j,871)*TAU;
       const v=1.39+hash(i,j,19)*8.32,x=v*cos(a)*dt,y=dt*(hash(j,i,2)*14-18.96*dt);
       const q=place(p,x+dt*dt*1.842,y,v*sin(a)*dt);
       const r=.274+.34*hash(i,j,906);
       lights.add(q,r,r*1.541,j%3?0xffbc4d:c,1.198*(1-smooth(.31,.841,dt)),.641);
     }
   }
 });
}
