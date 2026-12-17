import {T,v,TAU,PI,sin,cos,max,abs,clamp,mix,blend,smooth,rng,mod,windowed} from './math.js';
import {Shape} from './shape.js';

// Three profiles share a forked tail. Only the tail is marked with
// finish byte 170, so it can beat independently of the shoal's heading.
function fish(species){
 const b=new Shape(),finish=42/127;
 const [c,tail,dark,belly]=[
   [0xff7819,0xff7614,0x221638,0xffc84a],
   [0x2062ff,0xffd12b,0x152352,0x7cdeff],
   [0xffca19,0xff8c17,0x302553,0xffeca8]
 ][species];
 const height=[.347,.396,.5][species];
 const bands=[
   [c,dark,0xfff7dc,0xfff7dc,dark,c,c,dark,0xfff7dc,dark,c,c],
   [tail,dark,dark,c,c,c,dark,dark,c,c,c,c],
   [tail,c,c,dark,c,c,0xfffeda,c,dark,dark,c,c]
 ][species];
 const xs=[-.66,-.53,-.49,-.41,-.34,-.31,-.14,.081,.12,.27,.31,.55,.72];
 const ws=[.22,.24,.31,.48,.61,.72,.94,1,.98,.9,.86,.59,.14];
 let last;
 for(let i=0;i<xs.length;i++){
   const row=Array.from({length:10},(_,j)=>{
     const t=TAU*j/10;
     return v(xs[i],sin(t)*height*ws[i],cos(t)*.194*ws[i]);
   });
   if(last)for(let j=0;j<10;j++){
     const k=(j+1)%10;
     let col=bands[i-1];
     if(j>4&&col===c)col=belly;
     if(species===1&&i>2&&i<9&&j===2)col=0x152352;
     b.quad(last[j],last[k],row[k],row[j],col,.19);
   }
   last=row;
 }
 b.cap(last,c);
 for(const k of [-1,1]){
   const fin=v(-.994,k*.286,0);
   b.quad(v(-.54,.076*k,0),v(-.61,-.056*k,0),v(-.862,0,0),fin,tail,finish);
   b.tri(fin,v(-.862,0,0),v(-1.082,.341*k,0),dark,finish);
   const h=k*height;
   b.quad(v(-.44,.35*h),v(-.42,1.26*h),v(.16,1.19*h),v(.28,.44*h),c,.13);
   b.tri(v(-.42,1.26*h),v(-.19,1.47*h),v(.16,1.19*h),dark);
   b.tri(v(.08,0,k*.184),v(-.27,-.19,k*.333),v(-.13,.038,k*.227),tail,.37);
   b.orb(v(.48,.069,k*.132),.094,.101,.046,0x21142f,8,5,.13);
   b.orb(v(.512,.099,k*.172),.032,.035,.021,0xffffff,6,4,-.91);
 }
 return b.geometry();
}

export function* shoals(land){
 const {route,view}=land,r=rng(3658+land.seed),dummy=new T.Object3D();
 // Distance along the railway, time of closest approach, lateral offset,
 // depth, species, number, direction and size.
 const schools=[
   [-12,-1,-7,8,2,12,1,1.1],[18,.3,-10,4,0,10,1,1.24],[36,.5,7,11,1,21,-1,.84],
   [63,2.2,-10,6,2,16,-1,1.03],[96,3.33,1,11,0,14,1,1.16],[113,4.4,9,11,1,10,-1,.8],
   [130,5.9,-9,5,2,8,1,1.06],[155,7,-6,8,1,14,1,1.29],[184,8.2,4,14,2,25,-1,.86],
   [195,9.8,-8,3,0,11,-1,1.26],[214,10.87,9,15,1,14,-1,.9],
   [249,12.84,6,12,2,18,1,1.33],[277,15.56,-6,8,1,18,-1,1.06],
   [306,17.68,-8,3,0,9,1,1.36],[334,18.2,3,13,2,23,-1,.82],
   [365,19.98,-7,7,0,14,-1,1.23],[384,21.2,6,17,1,17,1,1.17],
   [418,22.49,-8,4,2,14,1,1.27],[438,23.69,6,10,0,16,-1,1.1],[489,25,-23,9,2,21,1,.96]
 ];
 for(let species=0;species<3;species++){
   const fishery=[];
   for(const [s,time,x,y,type,count,sign,size] of schools){
     if(type!==species)continue;
     const frame=route.frame(s),speed=r(2.73,4.06);
     for(let i=0;i<count;i++){
       const u=i/count,a=2.4*i;
       const p=frame.xyz(x-sign*u*11+sign*4,y+2.26*sin(a)*u+r(-.53,.53),cos(a)*u*5+r(-1,1));
       fishery.push({s,time,p,sign,speed,scale:size*r(.64,1.16),phase:r(0,TAU)});
     }
   }
   const m=new T.InstancedMesh(fish(species),view.surface,fishery.length);
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.userData.mobile=true;
   m.frustumCulled=false;
   land.ground.add(m);
   land.updaters.push(({s,age:t})=>{
     let j=0;
     for(const f of fishery){
       const age=t-f.time;
       if(f.s<s-26||f.s>s+105||abs(age)>=6)continue;
       const a=age*1.26+f.phase,turn=age*.84+.11*f.phase;
       const p=dummy.position.copy(f.p);
       p.x+=f.sign*(age*f.speed+.52*sin(a));
       p.y+=.45*sin(a)+.21*cos(turn);
       p.z+=1.68*sin(turn)+.43*cos(a);
       // Shoals near the bottom turn up and over the passing glass.
       const line=route.atZ(p.z);
       p.y=max(p.y,line.y+8.02-6.8*smooth(3.5,8.71,abs(p.x-line.x)));
       const clearance=smooth(-7,4,p.x-line.x);
       p.y=max(p.y,line.y+clearance*(13.67+sin(f.phase)));
       // The chase camera rises over the city and the wreck. Have the
       // shoal clear that whole arc as the tail of the train goes by.
       const lift=smooth(-14,5,s-line.s)*smooth(18,3,abs(p.x-line.x));
       p.y+=max(0,line.y+17.22+1.52*sin(f.phase)-p.y)*lift;
       dummy.rotation.set(0,(f.sign>0?0:PI)-f.sign*.31*cos(turn)+.116*sin(8*a),.183*cos(a),'YXZ');
       dummy.scale.setScalar(f.scale*smooth(6,5.21,abs(age)));
       dummy.updateMatrix();
       m.setMatrixAt(j++,dummy.matrix);
     }
     m.count=j;m.visible=j>0;
     if(j)m.instanceMatrix.needsUpdate=true;
   });
   yield;
 }
}

// A column of silver fish curls up beyond the wreck. Follow the tangent
// of the current so each turn exposes a moving flash of silver belly.
export function silverRun(land){
 const b=new Shape(),count=584,r=rng(7284);
 const nose=v(.86,.012),tail=v(-.72),dark=0x095398;
 for(const k of [-1,1]){
   const back=v(.103,.236),belly=v(.104,-.211),stripe=v(.134,-.017,k*.169);
   b.tri(tail,back,stripe,dark,.29);
   b.tri(back,nose,stripe,0x18bdd2,.32);
   b.tri(stripe,nose,belly,0xfffcbc,-.42);
   b.tri(tail,stripe,belly,0xa5fbff,-.41);
   b.tri(v(-.53,k*.063),v(-1.09,k*.286),v(-.822),0xffc637,42/127);
   b.tri(v(-.53,k*.063),tail,v(-.822),0xffd04a,42/127);
 }
 const mesh=new T.InstancedMesh(b.geometry(),land.view.surface,count);
 mesh.name='Silver current';
 mesh.userData.mobile=true;mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 land.ground.add(mesh);
 const shoal=Array.from({length:count},(_,i)=>({
   id:(i+r())/count,phase:r(0,TAU),reach:r(-2.41,2.41),scale:r(.79,1.36)
 }));
 const fish=new T.Object3D();
 land.updaters.push(({age})=>{
   mesh.visible=age>11.11&&age<21.45;
   if(!mesh.visible)return;
   const t=age-18.23;
   for(let i=0;i<count;i++){
     const {id,phase,reach,scale}=shoal[i];
     const u=mod(id+.051*t,1),a=u*10.86+1.18+.14*sin(.83*t);
     const radius=15.34+4.37*cos(7*u+.46)+reach+.79*sin(2.16*t+phase);
     const x=11.57+sin(a)*radius,z=-342+cos(a)*radius;
     const lift=smooth(9,21,x);
     const y=9.45+26.15*u+2.09*sin(phase)+.58*sin(4.61*t+phase)+lift*10*(1-u);
     fish.position.set(x,y,z);
     fish.rotation.set(.47*sin(5.31*t+phase)+.84*sin(11*u-t*3.3),a+.107*sin(phase+3.7*t),.19+.11*cos(phase+t*3),'YXZ');
     fish.scale.setScalar(scale*windowed(0,.071,.92,1,u));
     fish.updateMatrix();
     mesh.setMatrixAt(i,fish.matrix);
   }
   mesh.instanceMatrix.needsUpdate=true;
 });
}

// A manta's leading edge pulls the broad tips up first, then a slower
// wave travels along the trailing edge. The belly and back share a rim.
function manta(){
 const b=new Shape(),r=rng(8725);
 const midnight=0x103567,ocean=0x1169a1,pearl=0xb2fcf5,teal=0x29d5dc;
 const point=(x,t,side)=>{
   const w=abs(x)/9.8;
   const front=3.1-4.92*w**1.51;
   const back=-3.91+3.64*sin(w*PI*.86)+1.1*w;
   const h=sin(t*PI)**.53*(1-w)**.55*(.43+.79*Math.exp(-x*x*.31));
   return v(x,h*side+.32*sin(PI*w),mix(front,Math.min(back,front-.032),t));
 };
 for(let side of [-1,1]){
   let prev;
   for(let j=0;j<=48;j++){
     const x=(j/24-1)*9.8,w=abs(x)/9.8;
     const row=[];
     for(let i=0;i<=14;i++){
       const t=i/14;
       const p=point(x,t,side);
       const dx=point(clamp(x+.01,-9.8,9.8),t,side).sub(point(clamp(x-.01,-9.8,9.8),t,side));
       const dz=point(x,Math.min(1,t+.01),side).sub(point(x,max(0,t-.01),side));
       const normal=dx.cross(dz).normalize().multiplyScalar(side);
       let color=side>0?blend(midnight,ocean,w):blend(pearl,0x4699ba,w);
       if(i===0||i===14||w>.94)color=teal;
       else if(side>0&&w>.22&&w<.39&&t<.41)color=blend(teal,pearl,.68);
       else if(side<0&&(t>.82||w>.71+.12*t))color=midnight;
       const k=b.vert(p,normal,color,side>0?.32:-.25);
       row.push(k);
       if(prev&&i)b.idx.push(prev[i-1],prev[i],k,prev[i-1],k,k-1);
     }
     prev=row;
   }
 }
 for(const k of [-1,1]){
   for(let j=0;j<39;j++){
     const x=k*r(1.16,8.89),t=r(.12,.84),w=r(.048,.15);
     const p=point(x,t,1);
     b.orb(p,w,.061,w,pearl,6,4,-.64);
   }
   for(let j=0;j<5;j++){
     const y=-.99+.035*j;
     b.rod(v(k*.48,y,1.55-.38*j),v(k*1.52,y+.28,1.16-.38*j),.073,midnight,7);
   }
   const a=v(1.83*k,.05,2.38),c=v(k*1.74,-.34,3.97),d=v(k*1.21,.15,4.61);
   b.rod(a,c,.62,ocean,12,.3,.37);
   b.rod(c,d,.37,teal,12,.22,.132);
   b.orb(v(k*2.19,.091,2.44),.415,.436,.524,midnight,12,8);
   b.orb(v(k*2.28,.062,2.68),.312,.318,.389,0x0b1028,12,8,.44);
   b.orb(v(k*2.36,.174,3.012),.091,.091,.091,pearl,8,5,-1);
 }
 b.orb(v(0,-.142,2.956),1.52,.337,.271,midnight,20,8);
 b.rod(v(0,0,-3.02),v(0,-.52,-10.3),.207,midnight,9,.32,.024);
 b.tri(v(0,.17,-1.95),v(0,1.64,-3.19),v(0,.023,-3.99),ocean);
 return b.geometry();
}

export function rays(land){
 const {route,view}=land;
 const base=manta();
 for(const [s,time,x,y,size,yaw,beat] of [[384,20.84,-15,21,.81,.63,.44],[404,21.42,-9,16,1.13,.89,1.05],[419,21.61,8,13,.62,-.32,2.67],[425,22.81,-6,18,.78,-.5,.84]]){
   const m=new T.Mesh(base.clone(),view.surface),home=route.frame(s).xyz(x);
   m.userData.mobile=true;
   m.scale.setScalar(size);land.ground.add(m);
   const {position,normal}=m.geometry.attributes;
   position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
   const rest=base.attributes.position.array,N=base.attributes.normal.array;
   land.updaters.push(({age:t})=>{
     const elapsed=t-time;
     m.visible=elapsed> -6.1&&elapsed<3.92;
     if(!m.visible)return;
     const phase=2.51*elapsed+beat;
     const heading=yaw+.093*sin(.71*elapsed);
     m.position.set(home.x+6.7*elapsed*sin(yaw),y+.74*sin(phase-.24),home.z+6.7*elapsed*cos(yaw));
     m.rotation.set(-.238+.072*cos(phase),heading,.37*sin(elapsed+beat),'YXZ');
     for(let i=0;i<position.count;i++){
       const k=i*3,x=rest[k],z=rest[k+2];
       const w=abs(x)/9.8,a=phase-1.62*w+z*.236;
       const angle=.57*w*sin(a),c=cos(angle),s=Math.sign(x)*sin(angle);
       position.setXYZ(i,x*c-rest[k+1]*s,x*s+rest[k+1]*c,z);
       normal.setXYZ(i,N[k]*c-N[k+1]*s,N[k]*s+N[k+1]*c,N[k+2]);
     }
     position.needsUpdate=normal.needsUpdate=true;
   });
 }
}
