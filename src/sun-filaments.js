import {T,v,sin,cos,TAU,PI,place,rng} from './math.js';
import {Spray} from './sun-clouds.js';
import {arches,magneticArch,solarFloor} from './sun-cycle.js';

// World-space bundles of magnetic field lines. Each sample has a second
// position and tangent for the expanded flux rope, so the corona can
// billow upwards while the two feet stay attached to the photosphere.
class Strands{
 constructor(clouds){
   this.clouds=clouds;
   this.pos=[];this.dir=[];this.rise=[];this.tilt=[];
   this.uv=[];this.ink=[];this.clock=[];this.idx=[];
 }
 add(path,n,radius,gain,speed,phase,event=null,kind=0){
   let last=path(0),p=last;
   for(let j=0;j<=n;j++){
     const t=j/n,next=j===n?p:path((j+1)/n);
     const f=next[0].clone().sub(last[0]);
     const up=p[1]?p[1].clone().sub(p[0]):v();
     if(radius>1.3&&j%9===4){
       this.clouds.add(p[0],up,4.86+1.68*radius,kind>0?.217:.131,speed,phase+t,event?.start||0,event?.duration||1,kind);
     }
     const df=next[1]?next[1].clone().sub(last[1]).sub(f):v();
     const base=this.pos.length/3;
     for(const k of [-1,1]){
       this.pos.push(...p[0].toArray());this.dir.push(...f.toArray());
       this.rise.push(...up.toArray());this.tilt.push(...df.toArray());
       this.uv.push(k,t);this.ink.push(radius,gain,speed,phase);
       this.clock.push(event?.start||0,event?.duration||1,kind);
     }
     if(j)this.idx.push(base-2,base-1,base,base,base-1,base+1);
     last=p;p=next;
   }
 }
 mesh(land){
   const g=new T.BufferGeometry();
   for(const [name,array,size] of [['position',this.pos,3],['along',this.dir,3],['rise',this.rise,3],['tilt',this.tilt,3],['uv',this.uv,2],['ink',this.ink,4],['cycle',this.clock,3]])
     g.setAttribute(name,new T.Float32BufferAttribute(array,size));
   g.setIndex(this.idx);
   const node=new T.Mesh(g,land.view.sunFX.strand);
   node.frustumCulled=false;node.renderOrder=4;land.atmos.add(node);
   return node;
 }
}

// A thick filament unravels into several loose, independently flowing
// braids, surrounded by finer strands raining back down along the field.
function* prominence(land,clouds,r,s,span,height,skew,lean,n){
 const field=new Strands(clouds),curve=magneticArch(land.route,s,span,height,skew,lean);
 for(let j=0;j<n;j++){
   const core=j<n*.43,wind=j%5===0;
   const w=wind?r(1.89,4.36):r(.22,.86);
   const phase=r(0,TAU),k=core?j%3+.4:r(-4.3,4.1);
   const twist=core?3.5:1.64+sin(.32*j);
   const offset=core?r(-2,2):r(-10,10);
   const spread=core?r(-1.2,1.6):r(-6.6,8.41);
   const extent=core?1:r(.66,1.38);
   const a=r(0,TAU),scatter=core?.33:1.26;
   field.add(u=>{
     const y=sin(PI*u),angle=phase+u*twist*TAU,braid=2.4*k+u*TAU*1.64;
     const dx=sin(angle)*.968+sin(braid)*2.17+.41*sin(u*TAU*6+a);
     const dy=cos(angle)*1.17+cos(braid)*2.78+.34*sin(u*TAU*5+a);
     const p=curve(u,offset+dx,spread+dy);
     p.y+=height*(extent-1)*y+scatter*(.67*sin(17.2*u+a)+.34*cos(39.*u+a));
     p.x+=scatter*(sin(26.21*u+a)+.23*sin(67.1*u));
     return [p];
   },84,w,(wind?.144:core?.811:.58)*r(.62,1.19),r(.41,1.23)*r.sign(),phase);
   if(j%16===15)yield;
 }
 const arch=field.mesh(land);
 // Allow for the animated strand width and flutter beyond the centreline.
 arch.geometry.computeBoundingSphere();
 arch.geometry.boundingSphere.radius+=16;
 arch.frustumCulled=true;
}

// A swelling cavity rises above a bright knot of trapped plasma. Field
// lines wind round the cavity, peel off and trail down to either foot.
function* ejection(land,clouds,r,event){
 const {p,width:w,height:h,slant,spread,stem}=event;
 const side=Math.sign(p.x),field=new Strands(clouds);
 const project=(x,y,z)=>place(p,x*side,y,z+.184*x);
 for(let i=0;i<85;i++){
   const seed=r(0,TAU),a=r(-.68,.68);
   const rope=i<41,gas=i%4===0;
   const k=rope?r(.94,1.08):r(.55,1.23);
   const start=r(-.23,.23),twist=r(1.09,3.66);
   const breadth=rope?r(.04,.137):r(.13,.29);
   const dip=r(.07,.23),sweep=r(.48,1.18);
   const flare=gas?r(1.34,3.36):r(.19,1.13);
   field.add(u=>{
     const arc=(u-.5)*PI,heel=sin(arc),top=cos(arc);
     const theta=seed+twist*u*TAU*stem;
     const curl=breadth*cos(theta)+.018*sin(2.23*theta+seed);
     const column=top*(k+.031*sin(theta*1.77));
     // A narrow stem at first, fanning out around the hollow core.
     const x=w*(heel*(.214+spread*top**1.53)*k+curl+start*.3);
     const y=h*stem*(column+curl*.34-dip*heel);
     const z=w*(a*.67+breadth*sin(theta)+.17*sin(7.*u+seed));
     const low=project(x*.324+6*heel,7*top+3*curl-3,z*.53);
     const upper=project(x+slant*h*column*sweep,y-9,z);
     return [low,upper];
   },99,flare,gas?.151:r(.32,.817),r(.41,1.12)*r.sign(),seed,event,1);
   if(i%12===11)yield;
 }
 const trails=field.mesh(land);
 // The leading edge of the ejection is already free of the star.
 const shell=new Strands(clouds);
 for(let j=0;j<83;j++){
   const core=j>52,gas=j%4===0;
   const a=r(-1,1),phi=r(0,TAU),roll=r(.4,2.76);
   const stretch=r(.94,1.11);
   const radius=core?r(.16,.41):r(.88,1.17);
   const head=j<18;
   const from=head?r(-.28,.12):r(-.58,1.55),span=head?r(.69,1.29):r(.32,1.45);
   shell.add(t=>{
     const turn=TAU*t*roll+phi;
     const angle=PI*(from+span*t);
     const rad=head?1.04+.049*a+.023*sin(turn):radius+.067*sin(turn)+.018*sin(turn*3.+a)+.009*cos(turn*5.);
     const x=w*spread*rad*cos(angle)*(1.+.137*sin(angle+phi)+.082*cos(turn));
     const y=h*.41*rad*(sin(angle)*stretch+.136*cos(angle*2.4+phi));
     const z=w*(a*.42+.169*cos(turn));
     const tail=core?.713:1.+.106*sin(phi);
     return [project(.181*x,.169*y+4,z*.31),
       project(x+slant*h*tail+.34*slant*y,y+h*(core?.861:1.143),z-6)];
   },92,gas?r(1.31,3.04):r(.19,1.02),gas?.16:r(.27,.57)*(head?1.72:.86),r(-.74,.98),phi,event,2);
   if(j%16===15)yield;
 }
 const front=shell.mesh(land);
 // Ejections on other parts of the route have tens of thousands of
 // vertices each. Skip the whole draw outside the shader's fade window.
 land.updaters.push(({age})=>{
   const phase=(age-event.start)/event.duration;
   trails.visible=phase>-.06&&phase<1;
   front.visible=phase>.061&&phase<1;
 });
}

// Smaller, less regular prominences on the far side of the visible
// disk. Some close back on the surface, others break off into the wind.
function* limb(land,clouds,r){
 const arcs=new Strands(clouds);
 for(const [x,z,w,h,drift] of [
   [-176,-89,44,46,-19],[164,-192,38,54,32],[-133,-304,53,41,-32],
   [187,-294,28,31,-25],[-187,-427,44,68,45],[96,-463,47,43,29],
   [111,-606,62,105,74],[-89,-650,65,79,-41]
 ]){
   const slope=r(-.58,.58);
   for(let i=0;i<27;i++){
     const phi=r(0,TAU),h0=h*r(.49,1.18),w0=w*r(.48,1.16);
     const start=r(-22,22),stretch=r(.38,1.29),open=i%3===1;
     const k=r(-11,11),twist=r(.5,1.5),faint=i%6===1;
     arcs.add(t=>{
       const a=PI*t,b=phi+a*twist,top=sin(a);
       const dx=w0*cos(a)+top*(drift*stretch+8.2*sin(b*2.3));
       const q=x+dx+2.62*sin(b*3.);
       const depth=z+slope*dx+k+top*11*cos(b*3.61);
       const climb=open?h0*t*(1.32+.26*sin(4.*t)):h0*top;
       return [v(q,solarFloor(q,depth)-4+climb+3*sin(b*4.)+start*top,depth)];
     },49,faint?r(1.63,3.52):r(.31,1.01),faint?.078:r(.094,.322),
       r(.41,1.23)*r.sign(),phi,null,open?-1:0);
   }
   yield;
 }
 arcs.mesh(land);
}

export function* filaments(land,events){
 const r=rng(land.seed+384),clouds=new Spray();
 for(const [i,arch] of arches.entries())yield* prominence(land,clouds,r,...arch,66+2*i);
 for(const event of events)yield* ejection(land,clouds,r,event);
 yield* limb(land,clouds,r);
 clouds.mesh(land,land.view.sunFX.cloud,3);
}
