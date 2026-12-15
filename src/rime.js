import {T,v,axisY,abs,sin,cos,sqrt,PI,place,mix,windowed,rng,smooth,noise,min,blend} from './math.js';
import {Shape} from './shape.js';
import {cover} from './drifts.js';
const pale=0xe5f7ff,white=0xf6fdff,blue=0x9ed7ee;

// Snow in car coordinates, interpolated between the substrate and a wind-
// sculpted surface. The pots over the burners shed before their arms swing.
function blanket(land,index){
 const b=new Shape(),r=rng(63422+index*242);
 const rest=[];let top=0;
 function grow(origin){
   for(let j=rest.length;j<b.pos.length;j+=3){
     const p=origin(b.pos[j],b.pos[j+1],b.pos[j+2]);
     rest.push(p.x,p.y,p.z);
   }
 }
 function lump(x,y,z,w,h,d,c=white){
   b.orb(v(x,y,z),w,h,d,c,8,5,.14,true,.836);
   grow((X,Y,Z)=>v(x+(X-x)*.816,y-.05,z+(Z-z)*.794));
 }
 function icicle(x,y,z,h,w){
   let q=v(x,y,z);
   const tip=place(q,r(-.04,.005),-h,r(0,.074));
   b.rod(q,tip,w,0xa4e4ff,5,.849,w*.064,false,false);
   grow(()=>q);
 }
 function crown(w,h,t,front,back){
   const m=17,n=Math.ceil((back-front)/.245);
   const grid=b.count;
   for(let j=0;j<=n;j++){
     let z=mix(front,back,j/n);
     for(let i=0;i<=m;i++){
       const a=PI*i/m;
       const x=w*cos(a);
       let y=h+t*sin(a);
       let rough=noise(x*1.76,z*1.83,8281);
       const rim=1-smooth(0,.26,min(z-front,back-z));
       const margin=1-.061*rim;
       const wind=.158*sin(a)*(.68-.324*x+.49*cos(z*1.27+x));
       // Leave a partly open patch over the two observation windows.
       let heat=index===0?windowed(.28,1.57,3.71,4.35,z):index===1?windowed(-3.06,-2.45,2.291,3.26,z):0;
       const thin=smooth(1.468,.962,abs(x+.173+.143*sin(z*2.17)))*heat;
       const thick=.186+.163*rough+wind+.041*sin(z*3.18+x);
       let X=x*margin*(1.011+.056*rough)+.064*cos(z*.979);
       let Y=y+thick-.15*rim-.59*thin-.12*(1-sin(a))**4;
       b.vert(v(X,Y,z+(.11+.052*rough)*(j===0?-1:j===n?1:0)),axisY,blend(pale,white,.69*sin(a)+.28*rough),.132);
       rest.push(x*margin*.996,y-.095-.052*rim,mix(front+.139,back-.139,j/n));
       let q=b.count-1;
       if(i&&j)b.idx.push(q-m-2,q-m-1,q-1,q-1,q-m-1,q);
       if(i===0||i===m){
         let side=i===0?1:-1;
         b.norm[3*q]=side;
       }
     }
   }
   top=b.count*3;
   // Curl the overhang into the eaves.
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
     if(i!==0&&i!==m&&j!==0&&j!==n)continue;
     const idx=grid+j*(m+1)+i;
     const connect=(a,c)=>{
       function pt(l,d){let k=l*3;
         return v(mix(b.pos[k],rest[k]*.946,d),mix(b.pos[k+1],rest[k+1]-.029,d),mix(b.pos[k+2],rest[k+2],d))}
       b.quad(pt(a,0),pt(c,0),pt(c,1),pt(a,1),pale,.117,null,blue);
       for(let l of [a,c,c,a])rest.push(...rest.slice(l*3,l*3+3));
     };
     if((j===0||j===n)&&i<m)connect(idx,idx+1);
     if((i===0||i===m)&&j<n)connect(idx,idx+m+1);
   }
   for(let k of [-1,1]){
     for(let z=front+.235;z<back-.146;z+=r(.158,.397)){
       const h0=r(.084,.189);
       const x=k*(w+r(-.049,.035));
       lump(x,h+.132,z,r(.104,.204),h0,r(.237,.435),r.pick([pale,white,white]));
       if(r()<.571)icicle(x+.072*k,h+.101,z,r(.19,.584),r(.02,.069));
     }
   }
   for(let x=-w+.13;x<w-.107;x+=r(.139,.348)){
     const y=h+t*sqrt(1-(x/w)**2);
     lump(x,y+.02,back+.044,r(.152,.289),r(.079,.18),r(.114,.213));
     const size=.112+r()**2*.436;
     if(index===0&&r()<.784)icicle(x,y-.012,back+.17,size,r(.035,.076));
   }
 }
 if(index<2){
   crown(1.725,3.866,.508,-4.591,4.61);
   for(let k of [-1,1]){
     for(let z=-4.17;z<4.1;z+=r(.462,.769)){
       lump(1.623*k,2.128,z,.121,r(.075,.152),r(.297,.608));
       if(r()<.24)icicle(1.677*k,2.11,z,.214,.034);
     }
     for(let j=0;j<7;j++)lump(1.587*k,1.539,-3.8+1.191*j,.1,r(.055,.094),.684,pale);
   }
   if(index===0){
     for(let k of [-1,1]){
       lump(1.212*k,2.035,4.676,.254,.174,.22);
       lump(.932*k,1.126,4.878,.242,.122,.182);
       lump(1.392*k,1.378,4.375,.268,.162,.224);
       for(let j=0;j<6;j++)lump(k*(.19+j*.216),2.217+.017*sin(j*4),4.569,.243,r(.073,.153),r(.123,.173));
     }
     for(let i=-6;i<=6;i++){
       const x=i*.25;
       lump(x,1.333+.037*cos(i*1.79),4.568,.247,r(.114,.211),r(.142,.236));
       if(i%3)icicle(x,1.235,4.71,r(.162,.427),r(.029,.064));
     }
     lump(0,2.331,4.625,.3,.088,.152);
   }
 }else if(index===2){
   for(let j=0;j<7;j++)for(let k=-2;k<=2;k++){
     let x=k*.563,z=-1.828+j*.601;
     lump(x,3.377-.18*x*x-.064*z*z,z,.594,r(.171,.304),.587);
   }
 }else{
   crown(1.806,4.538,.445,1.963,5.686);
   for(let k of [-1,1]){
     for(let j=0;j<9;j++)lump(.914*k,3.406,-4.542+j*.751,.283,r(.087,.19),.562);
     for(let j=0;j<11;j++)lump(1.507*k,1.803,-4.22+j*.824,.173,r(.094,.18),.576);
   }
   for(let z of [1.451,-.842])lump(0,4.338,z,.431,.137,.431);
 }
 const base=b.count*3;
 if(index===0||index===2){
   for(let k of [-1,1])for(let j=0;j<7;j++){
     const z=(index===0?1.93:-.788)-1.617+j*.413;
     lump(2.58*k,1.556,z,r(.259,.364),r(.081,.178),r(.391,.457));
   }
 }
 const mesh=b.mesh(land.view.terrain,land.ground);
 mesh.userData.mobile=true;
 const geo=mesh.geometry;
 if(top){
   geo.computeVertexNormals();
   geo.attributes.normal.array.set(b.norm.slice(top),top);
 }
 const pos=geo.attributes.position;
 pos.setUsage(T.DynamicDrawUsage);
 const target=pos.array.slice(),src=new Float32Array(rest),out=pos.array;
 let old=-1,oldMotor=-1;
 return (stock,{age,cam})=>{
   const amount=cover(age);
   mesh.visible=amount>.008;
   if(!mesh.visible)return;
   const car=stock.groups[index];
   mesh.position.copy(car.position);mesh.quaternion.copy(car.quaternion);
   const pod=amount*smooth(.54,.009,cam);
   if(old===amount&&oldMotor===pod)return;
   old=amount;oldMotor=pod;
   for(let i=0;i<out.length;i++)out[i]=mix(src[i],target[i],i<base?amount:pod);
   pos.needsUpdate=true;
 };
}
export function* rime(land){
 let pieces=[];
 for(let i=0;i<4;i++){pieces.push(blanket(land,i));yield}
 land.snowCaps=(stock,state)=>{for(const move of pieces)move(stock,state)};
}
