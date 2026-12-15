import {v,PI,TAU,dir,place,cross,axisY,axisZ,mix,smooth,rng,cos,sin,sqrt,abs,max,lerp,blend,tint} from './math.js';
import {Shape} from './shape.js';
import {sky,white,curve} from './astronomy.js';
import {Trails} from './wakes.js';

// Hexagonal crystals with oblique termination planes and bright internal faults.
function prism(b,start,tip,r,colors,rand,large){
 const [base,hue,light]=colors;
 const f=dir(start,tip),s=cross(axisZ,f).normalize(),u=cross(f,s),n=6,a0=rand(0,TAU);
 let lower=[],shoulder=[],crown=[],foot=lerp(start,tip,rand(.055,.18)),top=lerp(start,tip,rand(.675,.86));
 const low=place(start,s.x*r*.18,s.y*r*.18,s.z*r*.18);
 for(let j=0;j<n;j++){
   let a=TAU*j/n+a0,d=s.clone().multiplyScalar(cos(a)).addScaledVector(u,sin(a));
   lower.push(foot.clone().addScaledVector(d,r*rand(.61,.96)).addScaledVector(f,-r*.203*sin(a)));
   shoulder.push(top.clone().addScaledVector(d,r*rand(.81,1.04)).addScaledVector(f,r*.491*sin(a+.43)));
   crown.push(lerp(shoulder[j],tip,.61).addScaledVector(d,r*.135));
 }
 for(let j=0;j<n;j++){
   const k=(j+1)%n,A=lower[j],B=lower[k],C=shoulder[k],D=shoulder[j];
   let color=tint(hue,rand(.52,1.192)),end=blend(color,light,rand(.14,.613));
   b.tri(low,B,A,base,.615);
   b.quad(A,B,C,D,blend(base,color,rand(.07,.49)),.69,null,end);
   b.quad(D,C,crown[k],crown[j],tint(end,rand(.782,1.06)),.79,null,light);
   b.tri(crown[j],crown[k],tip,tint(light,rand(.7,1.135)),-.412);
   if(!large)continue;
   if(rand()>.36)b.rod(D,tip,.016*r,light,4,-.85,.005*r,false,false);
   if(j%2===0){
     b.rod(lerp(A,D,.326),D,.006*r,light,4,-.774,.016*r,false,false);
     const edge=lerp(A,D,.21),q=lerp(B,C,.49);
     b.quad(lerp(A,D,.218),lerp(B,C,.503),q,edge,light,-.75);
   }
 }
}
const tones=[[0x222d8e,0x198aea,0x83fffd],[0x32388c,0x38cfef,0xcffffc],[0x352384,0x9172fd,0xd7d4ff],[0x122980,0x11d2c8,0x91fff9]];
function ice(i){
 const rand=rng(7115+i*468),b=new Shape(),colors=tones[i%4];
 prism(b,v(0,-.49,0),v(0,.58,0),rand(.108,.16),colors,rand,true);
 if(i>3)return b;
 const n=rand.int(7,11);
 for(let j=0;j<n;j++){
   const a=j*TAU/n+rand(-.24,.24),x=cos(a),z=sin(a);
   const h=rand(.23,.68),flip=j%4===2;
   let root=v(x*.049,rand(-.28,-.148),z*.049),tip=place(root,x*h*rand(.38,.69),flip?-.19:h*.94,z*h*.488);
   prism(b,root,tip,h*rand(.095,.218),rand()<.28?rand.pick(tones):colors,rand,true);
 }
 return b;
}
function comet(pass,p,velocity,size,colour,seed,hero=false){
 const rand=rng(seed),node=pass.group(),b=new Shape(),trail=new Trails();
 b.orb(v(),size,size*.88,size*.91,white,12,8,-1,false);

 pass.lamp(node,v(),size*8,colour,1,.622,.17);
 pass.lamp(node,v(),size*3.7,white,.893,.836,.32);
 const axis=velocity.clone().normalize().negate(),up=cross(axis,axisZ).normalize(),side=cross(axis,up);
 let length=size*(hero?67:rand(42,73));
 function path(u){return axis.clone().multiplyScalar(u*length).addScaledVector(up,-.072*u*u*length)}
 trail.add(path,20,u=>size*(1.2+u*1.21),u=>blend(white,colour,sqrt(u)),u=>1.52*(1-u)**2,1.702,seed%5);
 trail.add(path,25,u=>size*(3.46+u*8.2),colour,u=>.471*(1-u),.872,seed*.09%2);
 if(hero){
   for(let j=0;j<19;j++){
     let r=rand(.44,4.57),phi=rand(0,TAU),w=rand(.034,.319),rate=rand(.38,1.94),span=rand(.421,1.21);
     const fn=u=>path(u*span).addScaledVector(up,size*r*sin(phi+u*rate)*sqrt(u)).addScaledVector(side,size*1.41*r*cos(phi+u*rate)*sqrt(u));
     trail.add(fn,18,u=>size*w*(1+3.14*u),j%4?colour:0xd4bcff,u=>(1-u)**1.397,.759,j*.71);
   }
   for(let j=0;j<32;j++){
     const u=rand(.026,.84);
     let c=path(u).addScaledVector(up,size*rand(-5,5)*sqrt(u)).addScaledVector(side,size*rand(-4,4)*sqrt(u));
     let w=size*rand(.019,.094)*(1-u);
     b.rod(c,c.clone().addScaledVector(axis,w*rand(4,28)),w,white,4,-.89,.003);
     if(j%3===0)pass.lamp(node,c,w*20,colour,.646,.38);
   }

 }
 pass.mesh(b,node);
 trail.mesh(pass,node);
 pass.animate(t=>{node.position.copy(p).addScaledVector(velocity,t);});
}

export function* cometGarden(pass){
 const rand=pass.rand,models=[];
 for(let k=0;k<8;k++){models.push(pass.geometry(ice(k)));yield}
 const clusters=[
   [672,55,2,64,1],[714,-47,-16,41,3],[749,62,-14,44,0],[790,-83,28,73,2],
   [823,48,-17,53,1],[862,-42,-18,45,0],[899,81,17,78,3],[954,-63,-7,70,1],
   [986,58,2,45,2],[1034,-67,30,53,0],[1087,67,-21,59,1]
 ];
 for(let [s,x,y,h,k] of clusters){
   const frame=pass.frame(s,x+rand(-5,5),y+rand(-6,6));
   const m=pass.mesh(models[k],frame,v(),h);
   let a=rand(0,TAU),tilt=rand(-.44,.44);
   pass.animate(t=>{
     m.rotation.set(tilt*.47,a+t*.121,tilt+.058*t);
     m.position.y=sin(.79*t+a)*1.452;
   });
   pass.lamp(m,v(0,.58,0),h*.194,tones[k][2],.761,.91,.034);
   for(let j=0;j<5;j++){
     let p=v(rand(-.3,.3),rand(-.7,.68),rand(-.44,.44)),len=rand(.025,.089);
     const o=pass.mesh(models[4+(j+k)%4],frame,p.multiplyScalar(h),len*h);
     o.rotation.set(rand(0,PI),rand(0,PI),rand(0,PI));
     if(j%3===0)pass.lamp(o,v(),len*h*1.6,tones[(j+k)%4][2],.423,.75,.136);
   }
 }
 yield;
 for(let j=0;j<25;j++){
   const p=pass.frame(rand(614,1080),rand(21.5,48)*rand.sign(),rand(-34,44));
   const l=rand(1.2,5.4),k=rand.int(0,3),m=pass.mesh(models[k+4],p,v(),l);
   pass.animate(t=>{m.rotation.set(j*.7+t*.54,j+t*.32,j*.94);m.position.y=t*.893});
   pass.lamp(m,v(),l*1.113,tones[k][2],.46,.565,.245);
 }
 yield;
 const sign=pass.alt&&rand()<.5?-1:1;
 comet(pass,v(-44,20,-145),v(89*sign,-28,13),3.58,0x62fdff,4056,true);
 yield;
 comet(pass,v(144,31,-38),v(94,-39,-7),2.74,0x98c0ff,5093,true);
 yield;
 for(let i=0;i<19;i++){
   const d=rand(71,133),x=rand(-302,231),y=rand(-72,183);
   const colour=rand.pick([0x5bcfff,0x82f7ff,0xc69aff,0xffce9e]);
   // Keep every background trajectory beyond the farthest descending coach.
   comet(pass,v(x,y,rand(-321,-251)),v(d*sign,-rand(23,46),rand(-2,2)),rand(.64,1.98),colour,771+37*i);
   if(i%5===4)yield;
 }
}
