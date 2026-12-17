import {T,v,place,dir,sin,cos,PI,TAU,smooth,clamp,mix,max,abs,rng,blend,tint} from './math.js';
import {Shape} from './shape.js';

// Longitudinal sections from tailstock to snout. The low, broad head
// has a shallow upper jaw and a deep pouch of pleated white skin below.
const spine=[
 [-25,.33,.41,.06],[-22,.86,1.04,-.05],[-17,1.09,1.43,.3],
 [-13,1.74,2.16,.67],[-8,2.88,3.17,.82],[-4,3.75,3.86,.71],
 [1,4.79,4.67,.45],[6,5.14,4.94,.15],[10,5,4.78,-.14],
 [14,4.39,4.07,-.54],[17,3.41,3.02,-.73],[19.2,2.1,1.91,-.74],
 [20.4,1.02,1.01,-.62],[20.8,.28,.31,-.6],[20.88,.02,.035,-.61]
];
const indigo=0x132659,cream=0xecfffa,foam=0x4ce9e8;

function section(u){
 const i=Math.min(spine.length-2,Math.floor(u)),t=u-i;
 const A=spine[max(i-1,0)],B=spine[i],C=spine[i+1],D=spine[Math.min(i+2,spine.length-1)];
 return B.map((b,j)=>mix(b,C[j],t*t*(3-2*t))+.5*t*(1-t)*((C[j]-A[j])*(1-t)-(D[j]-b)*t));
}
function skin(r,a){
 const [x,w,h,center]=r;
 return v(x,center+h*sin(a),w*cos(a));
}
function head(b,calf){
 const blue=calf?0x4962c2:0x175197,r=rng(718);
 const scale=spine.length-1,count=scale*4,steps=64;
 let last;
 for(let i=0;i<=count;i++){
   const u=i/4,rib=section(u),[x]=rib,row=[];
   const front=section(Math.min(scale,u+.014)),back=section(max(0,u-.014));
   for(let j=0;j<steps;j++){
     const a=j*TAU/steps,p=skin(rib,a);
     const n=dir(skin(back,a),skin(front,a)).cross(dir(skin(rib,a-.005),skin(rib,a+.005))).normalize();
     const y=sin(a),pouch=smooth(-15,3,x),mouth=smooth(10,18,x);
     const edge=mix(-.71,-.255,pouch)+mouth*.32+.05*sin(.63*x);
     const belly=smooth(edge+.086,edge-.031,y);
     const c=blend(indigo,blue,smooth(-.26,.84,y));
     const shade=blend(0x799fbb,cream,.64+.32*pouch);
     const hue=blend(c,shade,belly);
     row.push(b.vert(p,n,hue,.29-belly*.524));
   }
   if(last)for(let j=0;j<steps;j++){
     const k=(j+1)%steps;
     b.idx.push(last[j],row[j],row[k],last[j],row[k],last[k]);
   }
   last=row;
 }
 // Throat grooves follow the pouch all the way to the curved jaw.
 for(let j=-10;j<=10;j++){
   let p;
   for(let i=0;i<=24;i++){
     const t=i/24,ring=section(5.06+.014*j*j+t*(6.24-.018*j*j));
     const a=-PI*.5+j*(.067+.058*t);
     const q=skin(ring,a);
     if(p)b.rod(p,q,.047,0x668fac,5,-.12,.047,true,false);
     p=q;
   }
 }
 for(const k of [-1,1]){
   let p;
   for(let i=0;i<=27;i++){
     const t=i/27,ring=section(7.77+t*6.17);
     const q=skin(ring,-.224+.43*sin(.85*t*PI)+.07*t);
     q.z*=k;
     if(p)b.rod(p,q,.122-.053*t,0x101332,7,.19,.118-.053*t,true,false);
     p=q;
   }
   const e=skin(section(7.48),-.045);e.z*=k;
   b.orb(e,1.08,.977,.438,0x0e1c47,19,12,.16);
   b.orb(place(e,.12,.035,.14*k),.79,.787,.418,0x09b3ca,20,10,-.27);
   b.orb(place(e,.133,.039,.29*k),.676,.678,.39,0x10102a,19,12,.36);
   b.orb(place(e,.37,.265,.645*k),.215,.221,.087,0xffffff,10,6,-.89);
   b.orb(place(e,-.108,-.161,.668*k),.087,.081,.039,0x48ebff,8,5,-.83);
   // Pale tubercles along the nose and a dotted flank behind the eye.
   for(let j=0;j<22;j++){
     const p=skin(section(r(8.74,11.68)),r(.31,1.49)),d=r(.11,.236);
     p.z*=k;
     b.orb(p,d,d,d,0x557ebe,7,4,.27);
   }
   for(let j=0;j<111;j++){
     const u=r(1.32,7.09),a=(j%4?.12+.149*cos(2.71*u)+r(-.098,.109):r(.34,1.42));
     const rib=section(u),p=skin(rib,a),d=(j%13===0?.264:r(.031,.158))*smooth(0,3,u);
     p.z*=k;
     b.orb(p,d*1.46,d,d*.63,j%4===0?cream:foam,7,4,-.56);
   }
 }
 // Hooked dorsal fin set well aft.
 for(let k of [-1,1]){
   const top=v(-12.51,5.26);
   const root=v(-11.86,2.83,.69*k);
   b.tri(root,v(-6.56,3.85,.35*k),top,blue,.22);
   b.tri(root,v(-11.57,4.39),top,blue,.22);
   b.tri(root,v(-13.73,2.54),v(-11.57,4.39),blue,.22);
 }
}

// A foil is a series of thin elliptical ribs. Both flukes have a
// concave trailing edge, separate from the long scalloped flippers.
function foil(k,tail){
 const b=new Shape();
 let last;
 for(let i=0;i<=32;i++){
   const t=i/32,q=sin(PI*t)**.7;
   const sweep=tail?2.13*t+4.23*t**3:6.91*t+4.04*t*t;
   const z=tail?8.3*t:3.2+11.17*t;
   const front=(tail?-22.52:5.68)-sweep+q*(tail?.38:.94)+.153*q*sin(t*PI*17);
   const depth=(1-t)*(tail?3.83:3.62)+(tail?1.77:2.14)*q+.08;
   const y=tail?1.32*t*t+.36*q:-1.12-2.71*t+2.89*t*t-.48*q;
   const row=[];
   for(let j=0;j<12;j++){
     const a=TAU*j/12;
     const p=v(front-.5*depth*(1-cos(a)),y+.118*depth*sin(a),z*k);
     const n=v(cos(a),4.1*sin(a),k*(tail?.7:1.08)*cos(a)).normalize();
     const white=tail?smooth(.02,-.21,sin(a)):smooth(.13,.61,t);
     const c=blend(0x184181,cream,white);
     row.push(b.vert(p,n,j===0?foam:tint(c,.91+.086*sin(6*t)),j===0?-.52:.22-white*.47));
   }
   if(last)for(let j=0;j<12;j++){
     const l=(j+1)%12;
     b.idx.push(last[j],last[l],row[l],last[j],row[l],row[j]);
   }
   last=row;
 }
 return b;
}

function humpback(land,calf){
 const b=new Shape();
 head(b,calf);
 for(let k of [-1,1])b.add(foil(k,true),v());
 const bodyEnd=b.count;
 for(let k of [-1,1])b.add(foil(k,false),v());
 const mesh=b.mesh(land.view.surface,land.ground);
 mesh.name=calf?'Humpback calf':'Humpback';
 mesh.userData.mobile=true;
 mesh.frustumCulled=false;
 const {normal,position}=mesh.geometry.attributes;
 for(const a of [normal,position])a.setUsage(T.DynamicDrawUsage);
 // Precompute the weights. Only the peduncle and flippers flex, the
 // eye, face and pleats remain in the rigid forward part of the body.
 const joints=[],steps=42,span=24.1,dx=span/steps;
 const axis=Array.from({length:steps+1},()=>({x:.66,y:0,c:1,s:0}));
 for(let j=0;j<b.count;j++){
   const i=j*3,x=b.pos[i],z=b.pos[i+2],fin=j>=bodyEnd;
   const u=fin?clamp((abs(z)-3.2)/11.17):clamp((.66-x)/span);
   if(u>0){
     const k=Math.min(steps-1,Math.floor(u*steps));
     joints.push({i,j,u,fin,k,f:u*steps-k,tip:Math.min(0,x+span-.66)});
   }
 }
 return ({age:t})=>{
   const dt=t-(calf?2.53:2.04);
   mesh.visible=t> -3.52&&t<7.22;
   if(!mesh.visible)return;
   const phase=dt*(calf?2.7:1.92)+(calf?2.8:.24),size=calf?.52:1.21;
   const heading=-.135+.16*sin(.67*dt);
   mesh.scale.setScalar(size);
   mesh.position.set(calf?-10.4+dt*9.1:4+dt*9.87,(calf?10.19:21.76)+1.04*sin(.79*dt),(calf?-72.4:-86)+dt*.61);
   mesh.rotation.set(.092*sin(dt*.88)+.039,heading,.079*cos(.79*dt),'YXZ');
   // Integrate a travelling wave at constant arc length so that the
   // tailstock cannot stretch. The flukes share the final tangent.
   for(let k=1;k<=steps;k++){
     const u=k/steps,a=phase-2.24*u,p=axis[k-1],q=axis[k];
     const angle=.232*u*(2.24*u*cos(a)-2*sin(a));
     q.c=cos(angle);q.s=sin(angle);
     q.x=p.x-dx*(p.c+q.c)*.5;
     q.y=p.y-dx*(p.s+q.s)*.5;
   }
   for(const {j,i,u,fin,k,f,tip} of joints){
     const y=b.pos[i+1],z=b.pos[i+2],nx=b.norm[i],ny=b.norm[i+1],nz=b.norm[i+2];
     if(fin){
       const side=Math.sign(z),d=z-side*3.2;
       const angle=side*(.287*sin(phase-u*1.16-1.57)-.265);
       const c=cos(angle),s=sin(angle);
       position.setXYZ(j,b.pos[i],-1.12+(y+1.12)*c+d*s,side*3.2+d*c-(y+1.12)*s);
       normal.setXYZ(j,nx,ny*c+nz*s,nz*c-ny*s);
     }else{
       const a=axis[k],b=axis[k+1],s=mix(a.s,b.s,f),c=mix(a.c,b.c,f);
       position.setXYZ(j,mix(a.x,b.x,f)+tip*c-y*s,mix(a.y,b.y,f)+tip*s+y*c,z);
       normal.setXYZ(j,nx*c-ny*s,nx*s+ny*c,nz);
     }
   }
   position.needsUpdate=normal.needsUpdate=true;
 };
}
export function* whales(land){
 for(const calf of [false,true]){
   land.updaters.push(humpback(land,calf));
   yield;
 }
}
