import {T,v,axisY,TAU,PI,clamp,place,turn,lerp,rng,sin,cos,mod,sqrt,max,smooth} from './math.js';
import {Shape} from './shape.js';
import {signs,coal,black,iron,marine,steel,edge,bronze,rust,honey,brass,foil,crimson,red,hot,glow,mount,part,rim,flange,axle,bolts,crown,lattice,section} from './wright.js';
import {pool,stream,heat,fizz} from './crucible-fx.js';
import {pours,tilt} from './shifts.js';

// Each pot hangs from the crane by two trunnions. Build the hollow lining,
// rolled lip and lower dish as a single turned section. A small trough at
// the right-hand rim directs the metal away from the hot refractory face.
function vessel(b){
 const N=36;
 let previous;
 for(let [y,R,c,finish=.438] of [[-5.855,1.7,black],[-5.786,3.118,iron],[-5.219,4.49,iron],[-4.146,5.229,iron],[-3.875,5.629,bronze],[-3.196,5.887,black],[-3.12,5.793,honey],[1.902,6.757,0x354553],[2.551,6.899,iron],[3.937,7.187,iron],[4.041,7.547,bronze],[4.54,7.565,steel],[4.864,7.211,edge],[4.865,6.233,0xc66538,-.21],[4.534,6.145,red,-.502],[2.536,5.872,hot,-.73],[-3,4.912,red,-.63],[-4.71,3.898,crimson,-.646]]){
   const edge=Array.from({length:N},(_,i)=>v(R*cos(TAU*i/N),y,R*sin(TAU*i/N)));
   if(previous)b.band(previous,edge,c,finish);
   if(!previous)b.cap(edge,black);previous=edge;
 }
 b.cap(previous,rust,-.706);
 for(let i=0;i<N;i++){
   const pt=(u,y,r)=>v(cos(u*TAU/N)*r,y,sin(u*TAU/N)*r);
   const a=i+.038,b0=i+.963;
   b.quad(pt(a,4.95,6.25),pt(b0,4.95,6.25),pt(b0,4.95,7.19),pt(a,4.95,7.19),i%3?honey:edge,.364);
   for(let j=0;j<4;j++){
     let y=4.514-1.816*j,u=6.091-j*.282,shift=j%2?.5:0;
     b.quad(pt(a+shift,y,u),pt(b0+shift,y,u),pt(b0+shift,y-1.751,u-.291),pt(a+shift,y-1.751,u-.291),[0xbe3a0c,0xe6390a,0xff4902,0xff690a][j],-.271-j*.179);
   }
 }
 for(let [y,r,w,c] of [[-4.73,4.834,.192,brass],[-3.832,5.618,.166,brass],[-3.118,5.907,.175,honey],[2.935,6.992,.164,honey],[3.949,7.205,.224,brass],[4.75,7.39,.14,foil]]){
   b.hoop(v(0,y),axisY,r,w,c,36,6,.711);
 }
 for(let j=0;j<24;j++){
   let a=j*TAU/24;
   const p=(y,r,z=0)=>turn(v(r,y,z),a);
   b.bar(p(-3.157,5.797),p(3.957,7.144),.275,.255,j%3?black:bronze,.477);
   b.bar(p(-5.118,4.475),p(-3.6,5.573),.174,.171,bronze,.437);
   for(let [y,h] of [[-3.427,5.84],[3.564,7.147],[4.319,7.555]]){
     b.rod(p(y,h),p(y,h+.139),.177,j%2?edge:brass,6,.514,.115);
   }
   if(j%3===1){
     for(let k=0;k<3;k++){
       let pt=p(1.742+.306*k,6.814+.056*k,.865);
       b.block(pt,.112,.133,1.044,k===1?glow:hot,-.93,a);
     }
   }
 }
 for(let k of signs){
   const face=v(0,0,k*6.3);
   let hub=new Shape();
   for(let [z,w,d,c] of [[-.431,2.966,1.075,black],[.597,2.864,.436,honey],[1.012,2.606,.321,marine],[1.316,2.213,.268,brass],[1.578,2.08,.263,iron]])flange(hub,v(0,0,z),w,d,c,28);
   bolts(hub,v(0,0,1.06),2.677,18,.129,foil);
   axle(hub,v(0,0,1.82),1.566,steel,1.305);
   b.add(hub,face,1,k===1?0:PI);
 }
 // Cast ribs and a thick pouring lip with two raised cheeks.
 b.block(v(7.378,4.407),2.62,.75,2.66,black);
 for(let k of signs){
   b.block(v(7.437,4.937,1.272*k),2.827,1.092,.376,iron,.532);
   b.block(v(7.437,5.462,1.272*k),2.887,.134,.476,brass,.65);
   b.bar(v(8.61,4.209,k*1.05),v(6.817,1.611,k*1.05),.436,.326,bronze,.36);
 }
 b.block(v(7.258,4.798),2.756,.093,2.241,0xff5009,-.71);
}
function cradle(){
 const b=new Shape();
 for(let k of signs){
   let x=k*6.712;
   b.block(v(x,-5.269),1.047,2.011,15.143,iron,.36);
   for(let i=0;i<6;i++)b.block(v(x,-4.612,(i-2.5)*2.514),1.193,.318,.71,brass,.52);
   b.block(v(x,-3.867),1.46,.338,15.39,steel,.51);
   b.block(v(0,-4.892,k*7.244),13.696,2.695,.876,iron,.414);
   b.block(v(0,-3.777,k*7.244),13.818,.354,1.161,edge,.36);
   b.block(v(0,-5.829,k*7.244),14.21,.273,1.156,bronze,.522);
   for(let i=-4;i<=4;i++)b.block(v(i*1.425,-4.752,k*7.258),.502,2.011,1.122,rust,.47);
 }
 b.block(v(0,-6.622),14.58,1.352,15.367,black);
 return b;
}
function rope(b,p,height){
 for(let k of signs){
   b.cyl(place(p,.437*k,height*.5,0),.174,height,coal,8,.316);
 }
 const n=Math.ceil(height/.825);
 for(let i=0;i<n;i++){
   let u=place(p,0,(i+.5)*height/n,0);
   b.block(u,1.184,.286,.397,i%3===0?bronze:steel,.417);
   if(i%3===0)b.rod(place(u,0,0,-.278),place(u,0,0,.279),.17,honey,6,.59);
 }
}
function yoke(b,top){
 for(let k of signs){
   const z=8.85*k;
   b.block(v(0,5.47,z),1.86,11.233,1.081,iron,.48);
   for(let side of signs){
     b.block(v(side*.924,5.494,z),.226,11.334,1.26,bronze,.46);
     b.bar(v(2.715*side,10.869,z),v(.961*side,5.162,z),.577,.663,steel,.45);
   }
   for(let i=0;i<5;i++)b.block(v(0,3.159+i*1.493,z),2.074,.361,1.314,steel,.46);
   b.rod(v(0,0,z-1.064),v(0,0,z+.91),1.99,black,22,.352);
   let face=new Shape();
   flange(face,v(),1.848,.216,honey,22);flange(face,v(0,0,.212),1.611,.171,coal,24);
   bolts(face,v(0,0,.254),1.739,12,.103,foil);
   crown(face,v(0,-.082,.41),1.156,brass,red);
   b.add(face,v(0,0,z+k*.901),1,k>0?0:PI);
   b.block(v(0,11.731,z),6.502,1.965,2.07,marine,.47);
   for(let y of [10.669,12.712])b.block(v(0,y,z),6.732,.28,2.273,brass,.459);
   b.rod(v(0,11.765,z-1.169),v(0,11.765,z+1.163),1.157,black,16,.378);
   b.rod(v(0,11.765,z-1.496),v(0,11.765,z+1.496),.668,honey,16,.441);
   rope(b,v(0,12.696,z),top-12.498);
 }
 b.block(v(0,11.436),1.36,1.212,18.241,iron,.43);
 lattice(b,v(0,11.843,-8.833),v(0,11.843,8.833),1.314,2.721,bronze);
}
function carrier(b,top){
 for(let k of signs){
   b.block(v(0,top,k*8.836),4.968,1.823,3.124,bronze,.512);
   b.block(v(0,top+1.157,k*8.836),5.394,.493,3.572,brass,.5);
   b.block(v(0,top-1.017,k*8.836),5.214,.327,3.272,black,.48);
 }
 lattice(b,v(0,top,-10.415),v(0,top,10.415),1.76,2.71,iron);
}
// Cut the liquid plane through the tilted lining at the level of the spout.
// A full stream is a sequence of sections released at different times. As
// the pot rights itself the last drops keep falling into the trough.
function metalAt(parent,b,mat){
 const m=part(parent,b,mat);
 m.frustumCulled=false;
 const pos=m.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage);
 return {m,pos};
}
function poolTop(parent,mat){
 const b=new Shape(),n=38;
 let base=v(0,1,0);
 b.cap(Array.from({length:n},(_,j)=>v(5*cos(j*TAU/n),1,5*sin(j*TAU/n))),pool,-1,false,axisY);
 const {pos}=metalAt(parent,b,mat);
 return (a,flow)=>{
   // A standing wave runs up the back of the ladle while it pours.
   a-=.316*flow;
   const h=4.976*cos(a)-6.338*sin(a)+.21*flow-2.038*(1-flow);
   const radial=(5.355+.161*h/cos(a));
   const minX=(-4.721*cos(a)-h)/max(.001,sin(a)),limit=clamp(minX/4.56,-1,1);
   const span=Math.acos(limit);
   for(let i=0;i<n;i++){
     const q=(i/(n-1)-.5)*2*span,r=radial/(1-.161*Math.tan(a)*cos(q));
     const x=r*cos(q);
     const y=(h+sin(a)*x)/cos(a);
     pos.setXYZ(i,x,y,r*sin(q));
   }
   pos.needsUpdate=true;
 };
}
function curtain(parent,mat,sample,level){
 const b=new Shape(),N=36,M=12;
 for(let j=0;j<=N;j++)for(let i=0;i<M;i++){
   const a=i*TAU/M;
   const q=b.vert(v(cos(a),-j,sin(a)),v(cos(a),0,sin(a)),i%4?stream:0xcafb00,-1);
   if(j>0){
     const B=q+(i===M-1?1-M:1);
     b.idx.push(q-M,B-M,q,B,B-M,q);
   }
 }
 const {m,pos}=metalAt(parent,b,mat);
 return (t,end)=>{
   const flow=sample(t).flow;
   m.visible=flow>0||sample(t-.921).flow>0;
   if(!m.visible)return;
   let index=0;
   for(let j=0;j<=N;j++){
     const tau=max(0,(j-5)*.032);
     const {angle:a,flow:f}=sample(t-tau);
     const s=sin(a),c=cos(a);
     const X=j<5?5.628+.595*j:8.586;
     let y=4.982+.14*f;
     const x0=X*c+y*s,y0=y*c-X*s;
     const x=x0+tau*(4.336-.958*tau),h=y0-5.344*tau-18.282*tau*tau;
     const e=smooth(-.68,.05,h-level)*sqrt(f);
     const size=(.571-.314*tau)*e*(j<5?.72:1),w=(1.238-.552*tau)*e;
     const ripple=t*18.1-tau*16.714;
     for(let i=0;i<M;i++){
       const u=TAU*i/M,L=cos(u)*size*(1+.223*sin(ripple+u*3)+.116*sin(ripple*.633+u));
       let x1=x+L*(j<5?s:1),z1=w*sin(u)*(1+.086*cos(ripple*1.221+i*3));
       pos.setXYZ(index++,x1,h+L*(j<5?c:0),z1+.078*sin(ripple*1.146));
     }
   }
   pos.needsUpdate=true;
   let tau=.636,z=0;
   for(let i=0;i<4;i++){
     let {angle:a}=sample(t-tau);
     let start=5.109*cos(a)-8.586*sin(a)-level;
     tau=(-5.344+sqrt(28.557+73.128*start))/36.564;
     z=8.586*cos(a)+5.108*sin(a)+tau*(4.336-.958*tau);
   }
   end.set(z,level,0);
   return sample(t-tau).flow;
 };
}
function ladle(land,[x,y,s,yaw,size,beat,hold],index){
 const {view,route,fx}=land;
 const pivot=v(x,y,route.at(s).z),h=(29.365-y)/size,level=(-3.651-y)/size;
 const root=mount(land.ground,pivot,yaw,size);
 const side=x>0?-1:1;root.scale.x*=side;
 const pot=mount(root);
 let b=new Shape();vessel(b);part(pot,b,view.surface);
 b=new Shape();yoke(b,h);carrier(b,h);part(root,b,view.surface);
 const body=poolTop(pot,fx.heat);
 const receiver=mount(root,v(11.736,level+3.565,0),0,.85);
 part(receiver,cradle(),view.surface);
 let basin=new Shape();
 basin.block(v(0,-3.775,0),12.641,.477,14.289,pool,-.88);
 part(receiver,basin,fx.heat);
 const transit=v(0,level,0);
 const sample=t=>tilt(t,beat,hold);
 const ribbon=curtain(root,fx.heat,sample,level);
 const spill=v(),lip=v();
 let power=0;
 const r=rng(56*index+1921);
 const jets=Array.from({length:land.view.tile?12:27},(_,i)=>({dx:r(-1.099,1.16),dz:r(-1.06,1.06),phase:r(),speed:r(.844,1.366),size:r(.046,.171)}));
 const grain=new Shape();grain.orb(v(),1,1,1,0xffc135,6,4,-1);
 let drops=new T.InstancedMesh(grain.geometry(),view.surface,jets.length);
 drops.frustumCulled=false;root.add(drops);
 let pose=new T.Object3D();
 land.updaters.push(({s:distance,age:t})=>{
   const dz=s-distance;
   root.visible=dz> -38&&dz<218;
   if(!root.visible){power=0;return}
   const {angle,flow}=sample(t);
   transit.set(11.736,level,0);
   pot.rotation.z=-angle;
   body(angle,flow);
   power=ribbon(t,transit)||0;
   root.updateWorldMatrix(true,false);
   lip.set(8.416*cos(angle)+5.02*sin(angle),5.02*cos(angle)-8.416*sin(angle),0);
   let n=0;
   if(flow>.02)for(let bit of jets){
     let a=mod(t*bit.speed+bit.phase,1)*.794;
     const A=sample(t-a).angle;
     let xx=8.569*cos(A)+5.173*sin(A),yy=5.173*cos(A)-8.569*sin(A);
     pose.position.set(xx+a*(4.336+bit.dx*2.675),yy-(5.344+bit.dz*3)*a-18.282*a*a,bit.dz*(1.169+a*1.932));
     if(pose.position.y<level)continue;
     let q=bit.size*flow;
     pose.scale.set(q,q*(1.476+a*4.23),q);pose.rotation.z=.525/(1+a*6);pose.updateMatrix();
     drops.setMatrixAt(n++,pose.matrix);
   }
   drops.count=n;drops.visible=n>0;drops.instanceMatrix.needsUpdate=true;
   lip.applyMatrix4(root.matrixWorld);spill.copy(transit).applyMatrix4(root.matrixWorld);
   heat(land,lip,.32+1.372*flow,8.68);
   heat(land,spill,.91+1.629*power,14.301);
   if(power>.011){
     fizz(land,lip,.457*power,47);
     fizz(land,spill,power*(1.012+.152*sin(9*t)),282);
     land.highlights.push([lerp(spill,lip,.4),7.1,16.762,0xff721b,.566*power,0]);
   }
 });
 land.vapors.push(({age:t},lights,steam,vis)=>{
   if(!root.visible||!power)return;
   const focus=1-smooth(51,132,spill.distanceTo(view.camera.position));
   for(let i=0;i<11;i++){
     let age=mod(.717*t+i*.618,1);
     const q=place(spill,sin(i*5.13)*(1.63+3.63*age),age*7.036,cos(i*2.372)*(2.11+age*3.806));
     let width=3.213+4.236*age;
     steam.add(q,width,width*.881,i%3?0xff9153:0xffccb6,vis*power*focus*sin(PI*age)*.297,i/19,.683*i);
   }
 });
}
export function* casting(land){
 for(let i=0;i<pours.length;i++){ladle(land,pours[i],i);yield}
}
