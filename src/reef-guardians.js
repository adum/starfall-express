import {T,v,place,turn,lerp,dir,sin,cos,TAU,PI,mix,blend,smooth,windowed,hash,mod} from './math.js';
import {Shape} from './shape.js';

const gold=0xffb335,light=0xffea93,white=0xf5fff7,navy=0x141438;
const paints=[
 [0xa41d70,0xff5a63,0xffbe35,0xffe6a3,0x14ffdd],
 [0x2444ad,0x039ce8,0x20f7ca,0xb9ffec,0xffbf27]
];
// The single tapering spine runs from the tip of the curl to the
// nape. Rotate each elliptical section so the belly stays on the
// inside of the curl and the dorsal spines follow the outside.
const knots=[
 [2.54,4.63,.23],[3.68,4.16,.41],[3.41,3.22,.57],[2.17,3.24,.65],
 [1.25,4.54,.76],[2.11,6.14,.88],[4.43,6.47,1.03],[6.11,4.83,1.18],
 [5.72,2.14,1.28],[3.18,.49,1.42],[-.24,.92,1.52],[-2.92,3.68,1.68],
 [-3.71,7.52,2.17],[-2.76,11.21,3.41],[-1.82,14.62,4.48],[-2.23,18.14,4.16],
 [-4.11,21.44,2.87],[-4.17,24.71,2.64],[-2.6,26.72,3.12],[.61,26.48,3.58]
];
function spine(u){
 const i=Math.min(knots.length-2,Math.floor(u)),t=u-i;
 const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)];
 return b.map((q,j)=>mix(q,c[j],smooth(0,1,t))+.5*t*(1-t)*((c[j]-a[j])*(1-t)-(d[j]-q)*t));
}
function trunk(colors){
 const [dark,skin,flame,cream,stone]=colors;
 const b=new Shape(),n=24,steps=114;
 let last;
 for(let j=0;j<=steps;j++){
   const s=j/6,[x,y,w]=spine(s),A=spine(Math.max(0,s-.04)),B=spine(Math.min(19,s+.04));
   const back=v(A[1]-B[1],B[0]-A[0]).normalize(),p=v(x,y);
   const bulge=1-.063*cos(s*TAU);
   const row=[];
   for(let i=0;i<n;i++){
     const a=TAU*i/n;
     const normal=back.clone().multiplyScalar(cos(a));
     normal.z=sin(a);
     const q=p.clone().addScaledVector(normal,w*bulge);
     q.z*=.762;
     const belly=smooth(-.19,-.72,cos(a));
     const c=blend(blend(dark,skin,.45+.52*sin(a)**2),cream,belly);
     const color=j%6===0?blend(c,flame,.58):c;
     row.push(b.vert(q,normal,color,-.26-.09*belly));
   }
   if(last)for(let i=0;i<n;i++){
     const k=(i+1)%n;
     b.idx.push(last[i],row[i],row[k],last[i],row[k],last[k]);
   }
   last=row;
   if(j%6===3){
     const spike=p.clone().addScaledVector(back,w*1.64);
     b.rod(p.clone().addScaledVector(back,.81*w),spike,w*.239,flame,8,.33,.043);
     b.orb(spike,.089*w,.089*w,.089*w,light,7,4,-.53);
     for(let k of [-1,1]){
       const jewel=p.clone().addScaledVector(back,.41*w);jewel.z=k*.731*w;
       b.orb(jewel,.159*w,.172*w,.103*w,gold,10,6,.54);
       b.orb(place(jewel,0,.011*w,k*.083*w),.107*w,.121*w,.057*w,stone,9,5,-.63);
       for(let i=0;i<3;i++){
         const pt=p.clone().addScaledVector(back,-w*(.047+.133*i));pt.z=k*.789*w;
         b.orb(pt,.038*w,.038*w,.038*w,white,6,4,-.41);
       }
     }
   }
 }
 return b;
}

function crest(colors){
 const [dark,skin,flame,cream,stone]=colors,b=new Shape();
 b.orb(v(.49,26.42),5.04,4.05,3.56,skin,32,18,-.23,true,.91);
 b.orb(v(2.33,24.51),3.41,2.14,2.92,cream,24,14,-.21);
 // The tubular muzzle flares out to a dark, gold-rimmed opening.
 const root=v(4.12,25.06),end=v(10.48,22.06),face=dir(root,end);
 b.rod(root,end,1.94,skin,20,-.293,1.35);
 b.rod(place(root,0,-.74,0),place(end,0,-.53,0),1.49,cream,16,-.14,.93);
 b.rod(lerp(root,end,.88),end,1.36,gold,22,.36,1.71);
 b.hoop(end,face,1.45,.291,light,24,8,.57);
 b.rod(end,end.clone().addScaledVector(face,.089),1.21,navy,20,.14,1.21);
 for(const k of [-1,1]){
   const e=v(2.42,26.81,k*3.08);
   b.orb(e,1.65,1.79,.742,dark,22,11,.32);
   b.orb(place(e,.08,.04,k*.16),1.48,1.62,.758,white,22,12,-.39);
   b.orb(place(e,.34,-.01,k*.461),1.142,1.29,.692,navy,22,12,.22);
   b.orb(place(e,.611,.533,k*1.048),.341,.341,.156,white,12,6,-.95);
   b.orb(place(e,.132,-.29,k*1.11),.132,.132,.092,stone,8,5,-.73);
   b.orb(v(.39,24.86,k*3.13),.87,.38,.211,0xff6b94,13,6,-.246);
   for(let j=0;j<4;j++){
     const p=v(-.75-j*.762,28.36-j*.56,k*(3.046-.186*j));
     b.orb(p,.221,.198,.206,light,9,5,-.54);
   }
 }
 // A swept coronet with alternating tall and short points.
 for(let i=0;i<5;i++){
   const p=v(2.54-i*1.42,29.22-.124*(i-1)**2);
   const tip=place(p,-1.43-i*.886,2.34+(i%2?1.31:0)+1.41*sin(i*.84),0);
   b.rod(p,tip,1.142,flame,11,.34,.139);
   b.rod(lerp(p,tip,.71),tip,.53,gold,11,.6,.224);
   b.orb(tip,.46,.46,.46,i%2?stone:light,10,6,-.62);
 }
 return b;
}

function mantle(colors){
 const [dark,,flame,,stone]=colors;
 const b=new Shape();
 let previous;
 for(let j=0;j<=24;j++){
   const t=j/24,a=mix(1.29,-1.29,t),w=5.15+3.49*sin(PI*t)**.6+.69*cos(j*TAU/4);
   const base=v(0,7.53*(t-.5)),p=v(-.58*w*cos(a),w*sin(-a)*.94),tip=v(-w*cos(a),w*sin(-a));
   tip.z=.49*cos(j*TAU/4);
   if(previous){
     b.quad(previous.base,base,p,previous.p,dark,-.23,null,flame);
     b.quad(previous.p,p,tip,previous.tip,flame,-.31,null,stone);
     b.rod(previous.tip,tip,.111,light,6,-.73,.111,true,false);
   }
   if(j%4===0){
     b.rod(base,tip,.127,gold,6,.46,.083);
     b.orb(tip,.171,.171,.171,white,8,5,-.61);
   }
   previous={base,p,tip};
 }
 return b;
}

export function* guardians(land,bed,g){
 const {route,view}=land;
 const frame=route.frame(475),angle=Math.atan2(-frame.f.x,-frame.f.z);
 const at=(x,y,z=0)=>turn(v(x,0,z),angle).add(v(frame.p.x,y,frame.p.z));
 const guards=[];
 for(let side of [-1,1]){
   const colors=paints[side>0?1:0],root=new T.Group();
   const p=at(side*21.26,0);
   const rock=v(p.x,bed(p.x,p.z),p.z);
   const h=2.98-rock.y;
   g.rock(rock,9.64,h,8.89);
   for(let j=0;j<21;j++){
     const q=place(rock,7.06*sin(j*2.4),h*.732,5.83*cos(j*2.4));
     if(j%7===0)g.kelp(q,7.1);
     else g.coral(q,2.68+1.04*sin(j*1.487));
   }
   root.userData.mobile=true;
   root.name=side<0?'Coral seahorse':'Azure seahorse';
   root.scale.x=-side;
   root.position.copy(p);
   land.ground.add(root);
   trunk(colors).mesh(view.surface,root);
   yield;
   const pivot=new T.Group();
   root.add(pivot);pivot.position.set(-3.4,24.83,0);
   const head=crest(colors).mesh(view.surface,pivot);
   head.position.copy(pivot.position).negate();
   const fin=mantle(colors);
   const back=fin.mesh(view.surface,root);
   back.position.set(-5.28,15.16,0);
   const wings=[-1,1].map(k=>{
     const mesh=new T.Mesh(back.geometry,view.surface);
     root.add(mesh);
     mesh.position.set(-2.41,18.07,2.91*k);
     mesh.scale.set(.476,.446,.474);
     return mesh;
   });
   guards.push({side,root,pivot,back,wings});
   yield;
 }
 land.updaters.push(({age:t,wave})=>{
   const bow=windowed(22.61,24.11,24.71,25.7,t);
   const salute=windowed(.11,.51,1.32,1.88,wave);
   for(const {side,root,pivot,back,wings} of guards){
     root.visible=t>15.49&&t<26.8;
     if(!root.visible)continue;
     const kick=2.17*t+side*1.32;
     root.position.y=5.39+sin(kick)*.93+1.96*salute;
     root.rotation.set(.035*sin(kick),angle+side*(.441-.18*bow),side*(.031*cos(kick)+.039*bow),'YXZ');
     pivot.rotation.z=.043*sin(kick+.76)-.183*bow+.16*salute;
     back.rotation.y=.354*sin(kick*2.15);
     for(let i=0;i<2;i++){
       wings[i].rotation.set(.121,(2*i-1)*(.77+.311*sin(kick*3.71)),.517,'YXZ');
     }
   }
 });
 // Blow two crossing streams. The first bubbles follow the moving
 // mouth, then curl under the opposite stream and rise to the light.
 return ({age:t,wave},lights,steam)=>{
   const amount=windowed(20.46,22.29,25.47,26.08,t);
   if(!amount)return;
   const salute=windowed(.11,.51,1.32,1.88,wave);
   for(const {side,pivot} of guards){
     const lip=pivot.localToWorld(v(13.88,-2.77,0));
     const color=side>0?0x62eaff:0xff78b7;
     lights.add(lip,6,6,color,amount*(.37+.33*salute));
     for(let i=0;i<26;i++){
       const u=mod(.32*t+i/26+.09*side,1),a=hash(i,side),phase=TAU*u;
       const fade=amount*windowed(0,.062,.79,1,u);
       const q=lerp(lip,at(-4.23*side,lip.y,3.1),1-(1-u)**3);
       q.x+=(4.87*side*sin(phase+.99)+1.31*cos(phase*3+14*a))*u;
       q.z+=u*(side*2.31*cos(phase)+1.83*sin(phase+9*a));
       q.y+=u*(37*u-10+2.27*sin(phase*2+i));
       const w=(.42+1.43*a+.67*u)*(1+.37*salute);
       steam.add(q,w,w*1.02,color,fade,5.1+2*a);
       if(i%3===0)lights.add(q,2.16*w,2.16*w,color,.47*fade,.21);
     }
   }
 };
}
