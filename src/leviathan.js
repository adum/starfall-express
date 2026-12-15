import {v,axisX,axisY,axisZ,dir,cross,place,orient,PI,TAU,cos,sin,sqrt,abs,mix,clamp,rng,min,max,smooth,lerp,blend,tint,floor} from './math.js';
import {Shape} from './shape.js';
import {curve,sky,white,trim} from './astronomy.js';

// Cross sections from the blunt snout through the narrow tail stock.
// Each entry holds the position, half breadth, half height and spine height.
const sections=[
 [0,.001,.001,.023],[.014,.049,.028,.019],[.044,.078,.053,.014],
 [.094,.096,.079,.003],[.164,.109,.101,-.001],[.24,.117,.112,0],
 [.322,.119,.115,.003],[.42,.112,.109,.009],[.53,.092,.093,.011],
 [.64,.064,.068,.013],[.72,.043,.049,.012],[.79,.026,.036,.007],
 [.878,.019,.024,.002],[.921,.039,.014,0],[.956,.056,.009,0],[.981,.001,.001,-.002]
];
function section(u){
 let j=1;
 while(j<sections.length-1&&sections[j][0]<u)j++;
 const a=sections[j-1],b=sections[j],t=clamp((u-a[0])/(b[0]-a[0]));
 return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];
}
function body(u,a,k,h=0){
 const [rx,ry,y]=section(u);
 return v(k*(rx+h)*sin(a),y+(ry+h)*cos(a),u-.5);
}
function lip(u){return 1.44+.42*smooth(.025,.179,u)-.32*smooth(.184,.283,u)+.4*smooth(.284,.63,u)}
function fin(b,k,table,base,edge,vein){
 let prev;
 const n=10;
 for(let [x,y,z,chord,t] of table){
   const p=[];
   for(let j=0;j<n;j++){
     let a=j/n*TAU;
     p.push(v(k*x,y+sin(a)*t,z+cos(a)*chord));
   }
   if(prev){
     for(let j=0;j<n;j++){
       const next=(j+1)%n;
       b.quad(prev[j],p[j],p[next],prev[next],j===4||j===5?edge:j<5?base:vein,j===4?-.51:.31);
     }
   }
   prev=p;
 }
}
function* whale(calf=false){
 const b=new Shape(),rand=rng(39187);
 const top=calf?0x283da4:0x172c86,side=calf?0x26c4dd:0x168dbe;
 const pale=0xccf8ff,blue=0x62ecfa;
 for(let k of [-1,1]){
   const n=19,nr=42;
   for(let i=0;i<=nr;i++){
     if(i%9===0)yield;
     let u=.981*(1-cos(i/nr*PI))*.5;
     for(let j=0;j<=n;j++){
       let a=j<=10?lip(u)*j/10:mix(lip(u),PI,(j-10)/(n-10));
       let p=body(u,a,k);
       let tang=dir(body(u-.002,a,k),body(u+.002,a,k)),normal=cross(tang,dir(body(u,a-.003,k),body(u,a+.003,k))).multiplyScalar(k).normalize();
       let c=j<=10?blend(top,side,smooth(0,10,j)):blend(0x73ccea,pale,smooth(10,15,j));
       c=blend(c,0x3952b5,smooth(.6,.937,u)*smooth(8,16,j)*.65);
       const m=b.vert(p,normal,c,j>=11?-.255:.308);
       if(i&&j)b.idx.push(m-n-2,m-n-1,m-1,m-1,m-n-1,m);
     }
   }
   yield;
   // Throat pleats spread out into the pale underside behind the lower jaw.
   for(let j=0;j<8;j++){
     const fn=t=>{
       let u=.015+t*(.377+.164*j/8);
       let q=mix(.01,.109,t);
       return body(u,mix(lip(u),PI,.07+j*.113+q),k,.0015);
     };
     curve(b,fn,19,t=>.00125*(1-.39*t),j%2===0?0x4c95bf:0x6babcd,-.13,4);
   }
   curve(b,t=>body(.005+.246*t,lip(.005+.246*t),k,.002),20,t=>.0035*(1.07-.37*t),0x09224c,.22);
   curve(b,t=>body(.009+.236*t,lip(.009+.236*t)+.041,k,.002),16,.00155,0xffe0a4,-.748);
   const p=body(.225,1.49,k,.002);
   b.orb(p,.011,.021,.025,0x09163a,14,8,.36);
   b.orb(place(p,k*.008,.001,0),.007,.014,.016,0xffad35,12,7,-.85);
   b.orb(place(p,k*.012,.002,0),.005,.011,.011,0x0b2644,11,7,.51);
   b.orb(place(p,k*.016,.007,-.005),.0034,.0046,.0048,white,8,4,-.94);
   yield;
   // Narrow points of light on the flanks follow a constellation.
   for(let line=0;line<3;line++){
     const pos=u=>body(u,.43+.327*line+.29*sin(u*7+line*.79),k,.0024);
     curve(b,t=>pos(.073+line*.047+t*(.726-.048*line)),30,t=>(.0006+.0012*sin(t*PI))*(line===1?1:.7),line===1?blue:0x369be7,-.666,4);
     for(let j=0;j<=10;j++){
       const u=.109+.062*j+line*.029;
       const pt=pos(u),r=rand(.0021,.0054);
       b.orb(pt,r,r,r,line===2&&j%2?trim:white,6,4,-.981);
     }
   }
   for(let j=0;j<(calf?37:102);j++){
     if(j%26===0)yield;
     let u=rand(.034,.87),a=rand(.056,1.45),p=body(u,a,k,.0013);
     let r=rand(.0008,.0034)*(.52+.48*sin(PI*u));
     b.orb(p,r,r,r*1.23,rand.pick([0x65ffff,0xeafdff,0xffda78]),5,3,-.89,false);
   }
   // Long scalloped flippers, swept back from the shoulder.
   fin(b,k,[[.075,-.026,-.144,.064,.031],[.138,-.044,-.113,.058,.021],[.19,-.077,-.072,.057,.016],[.246,-.123,-.008,.052,.011],[.295,-.157,.063,.038,.008],[.318,-.168,.119,.023,.005],[.329,-.168,.162,.001,.001]],0x1d5aab,blue,0xa9f1ff);
   for(const [x,y,z] of [[.138,-.044,-.171],[.19,-.077,-.129],[.246,-.123,-.06],[.295,-.157,.026]]){
     b.orb(v(k*x,y,z),.007,.006,.009,0x83e9ff,7,4,-.346);
   }
   // Two curved lobes, with the characteristic notch in the middle.
   fin(b,k,[[0,0,.437,.044,.015],[.045,.004,.438,.062,.016],[.09,.011,.454,.061,.013],[.133,.019,.483,.052,.011],[.17,.021,.508,.039,.009],[.201,.017,.54,.018,.004],[.224,.008,.564,.001,.001]],0x2259a3,blue,0x74cfdc);
 }
 for(let k of [-1,1]){
   b.tri(v(.021*k,.073,.041),v(0,.138,.171),v(.014*k,.056,.173),0x174790,.418);
   b.tri(v(.01*k,.05,.118),v(0,.138,.171),v(.005*k,.036,.217),0x163878,.458);
 }
 b.rod(v(0,.087,.052),v(0,.138,.171),.0032,0x66d6ff,5,-.413,.0016);
 yield;
 return b;
}

export function* whalePod(pass){
 const drift=pass.alt?pass.rand(-7,7):0;
 const big=pass.geometry(yield* whale(),1,2.68,.945);
 yield;
 const young=pass.geometry(yield* whale(true),1,3.776,2.311);
 const animals=[];
 const mirror=pass.alt&&pass.rand()>.5?-1:1;
 for(let [g,len,x,y,z,speed,phase] of [
   [big,115,-31,32,-121,-60,0],[young,49,49,12.5,-121,-54,1.32],
   [young,31,78,16,-137,-59,2.37],[young,49,4,-18,-184,-38,4.97]
 ]){
   let obj=pass.mesh(g,pass.root,v(),len);
   animals.push({obj,x,y,z,speed,phase});
 }
 yield;
 pass.animate(t=>{
   for(let {obj,x,y,z,speed,phase} of animals){
     let a=t*1.07+phase;
     obj.position.set(mirror*(x+speed*t+drift),y-6.083*t+12.73*smooth(-.79,-2.142,t)+2.792*sin(a),z-13*t+phase*.181);
     const f=v(mirror*speed,-6.08+2.99*cos(a),-13);
     orient(obj,obj.position,f.normalize(),.122*sin(phase+t*1.51)+.327);
   }
 });
}
