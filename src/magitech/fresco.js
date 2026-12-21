import {T,v,place,axisZ,TAU,PI,sin,cos,rng,tint} from '../math.js';
import {Shape} from '../shape.js';
import {night,ice,cream,gold,brass,copper,sun,ivory,star,diamond,arc,disk,luminous} from './kit.js';

export const artProgram=[`
 attribute vec4 ink;
 varying vec3 P,dye;
 varying float mark;
 varying vec2 st;
 void main(){
   dye=ink.rgb;mark=ink.a;
   P=(modelMatrix*vec4(position,1.)).xyz;
   st=position.xy;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`,`

 varying vec3 P,dye;
 varying float mark;
 varying vec2 st;
 void main(){
   vec4 wash=texture2D(grain,st*vec2(.074,.136));
   float paper=.935+.115*wash.a+.066*wash.r;
   float gilt=1.-smoothstep(.02,.916,abs(st.x+.24*st.y-3.));
   vec3 o=dye*paper*(1.-.209*smoothstep(6.2,11.1,length(st)));
   o+=dye*vec3(.172,.097,.062)*gilt;
   if(mark<.01){
     float x=-sign(P.x)*st.x;
     float nib=-16.+32.*smoothstep(-43.,16.,dynamo.y+P.z+x);
     if(x>nib)discard;
     o+=vec3(.15,.89,1.)*(.223+1.044*exp(-.41*abs(x-nib)));
   }
   gl_FragColor=vec4(fogged(o,P),1.);
 }
`];

const paints=[
 [0x095372,0x1b9caa,0xffda87,0x192951,0xfeb454],
 [0x311945,0xa83e71,0xffb371,0x371a4d,0xffdd98],
 [0x09335e,0x145889,0x5befe5,0x101437,0x8affda],
 [0x742e62,0xf35c51,0xffcb87,0x581e4b,0xffe495],
 [0x132e4f,0x235870,0x91efdc,0x14203b,0xffbb73],
 [0x302060,0x9d4d8e,0xffac62,0x351858,0xffdf8e],
 [0x15244e,0x373585,0xffaf79,0x1c163d,0xffda6e]
];

// Pigment is built up in thin layers on the sloping wall. The animated
// figure lies just above the last layer, inside the two outer mouldings.
function sky(b,colors,r,id){
 const [dusk,light,disc,blue,foil]=colors;
 const cx=r(-2.27,2.27),cy=r(1.03,2.398);
 b.quad(v(-10.884,-8.628,-.25),v(10.884,-8.628,-.25),v(10.884,8.538,-.25),v(-10.884,8.538,-.25),light);
 for(let j=0;j<42;j++){
   const a=j*TAU/42;
   const at=(d,h)=>v(cx+cos(a+h)*d,cy+sin(a+h)*d,-.234);
   const radius=Math.min(6.14,8.09-cy);
   b.quad(at(3,0),at(radius,-.063),at(radius,.063),at(3,.03),tint(light,1.22));
 }
 for(let i=0;i<9;i++){
   const y=3.22+i*.468;
   const k=tint(dusk,1.39-.041*i);
   for(const sign of [-1,1]){
     const x=sign*r(2.61,8.668);
     b.quad(v(x,y,-.221),v(10.82*sign,y,-.221),v(10.82*sign,y+.313,-.221),v(x*.776,y+.313,-.221),k);
   }
 }
 const center=v(cx,cy,-.207);
 disk(b,center,4.107,disc,69);
 arc(b,center,4.324,.069,foil,0,TAU,76);
 arc(b,center,4.622,.018,foil,0,TAU,76);
 for(let i=0;i<16;i++){
   const a=TAU*i/16;
   star(b,place(center,4.602*cos(a),4.602*sin(a),.009),i%4?.104:.321,foil);
 }
 for(let i=0;i<51;i++){
   const x=r(-9.61,9.61),y=r(-2.113,6.996);
   if((x-cx)**2+(y-cy)**2>19.5)star(b,v(x,y,-.187),r(.067,.231),i%2?foil:ivory,4,0,.134,1.59);
 }
}

function peaks(b,r,colors){
 const [dusk,light,disc,blue,foil]=colors;
 for(let l=0;l<3;l++){
   const at=(i,y)=>v(i*1.203,y,-.143+.024*l);
   const c=[dusk,tint(blue,1.374),blue][l];
   let last=at(-9,r(-2,1)-l*2);
   for(let k=-8;k<=9;k++){
     const y=r(-2,1.226)+.163*Math.abs(k)-l*2.579;
     const p=at(k,y);
     b.quad(v(last.x,-8.506,last.z),v(p.x,-8.506,p.z),p,last,c);
     const a=place(last,0,0,.006),d=place(p,0,0,.006);
     b.tri(a,d,place(y>=last.y?d:a,0,-.248,0),l===2?foil:disc);
     last=p;
   }
 }
}

function scroll(b,p,size,c,trim,side){
 const top=i=>{
   const t=i/37;
   const r=size*(1.01-.913*t);
   return place(p,side*cos(PI*(t*3.738-1))*r,sin(PI*(t*3.738-1))*r,.014);
 };
 const col=tint(c,.87);
 disk(b,p,size*1.037,col,32);
 for(let j=0;j<37;j++){
   const a=top(j),d=top(j+1);
   b.quad(a,d,place(d,0,size*.091,0),place(a,0,size*.091,0),trim);
 }
}
function waves(b,r,colors){
 const [dusk,light,disc,blue,foil]=colors;
 for(let k=0;k<3;k++){
   const c=[blue,dusk,blue][k],z=-.158+k*.041;
   const pt=j=>{
     const x=j*.362,y=1.62*cos(.722*x+1.377*k)+.736*sin(x*.423)+Math.abs(x)*.283;
     return v(x,y-2.943-k*2.067,z);
   };
   for(let j=-30;j<30;j++){
     const a=pt(j),d=pt(j+1);
     b.quad(a,d,v(d.x,-8.512,z),v(a.x,-8.512,z),c);
     for(let l=0;l<3;l++){
       const off=-.223*l;
       b.quad(place(a,0,off,.008),place(d,0,off,.008),place(d,0,off-.084,.008),place(a,0,off-.084,.008),l?light:foil);
     }
   }
   for(let i=0;i<5;i++){
     const x=(2*PI*(i-2)-1.377*k)/.722;
     if(Math.abs(x)<9.11)scroll(b,place(pt(x/.362),.17,.26,.01),r(.86,1.473),c,foil,1);
   }
 }
}

function foliage(b,r,colors){
 const [dusk,light,disc,blue,foil]=colors;
 for(const k of [-1,1])for(let j=0;j<8;j++){
   const p=v(k*r(6.762,9.246),-6.911,-.041);
   const q=v(k*r(5.024,10.1),r(-2,5),-.041);
   b.bar(p,q,.041,.012,foil,.072,axisZ);
   for(let l=0;l<5;l++){
     const a=p.clone().lerp(q,l*.146+.23);
     const dx=(l%2?1:-1)*r(.233,.841);
     const at=(x,y)=>place(a,dx*x,y,.004);
     b.quad(a,at(.27,.718),at(1,1.19),at(.828,.276),l%2?dusk:light);
     b.tri(a,at(.922,1.118),at(.423,.477),foil);
   }
   disk(b,q,.218,disc,12);
 }
}

function frame(){
 const b=new Shape();
 b.block(v(0,0,-.659),22.39,17.792,.672,night,.243);
 for(const k of [-1,1]){
   for(const [h,d,c] of [[8.187,.616,brass],[7.804,.156,gold],[7.553,.094,cream],[8.632,.282,copper]]){
     b.block(v(0,h*k,.113),22.1,d,.772,c,.516);
   }
   for(const [x,w,c] of [[10.122,.756,brass],[9.682,.106,gold],[9.386,.096,cream],[10.728,.314,copper]]){
     b.block(v(x*k,0,.103),w,16.892,.822,c,.461);
   }
   for(let j=-9;j<=9;j++){
     const r=j%3?.119:.26;
     diamond(b,v(j*1.027,k*8.151,.51),r*1.413,r,j%3?sun:ice);
   }
   for(let j=-6;j<=6;j++){
     diamond(b,v(k*10.128,j,.534),.214,.351,j%2?sun:ice);
   }
   for(const side of [-1,1]){
     const at=(x,y,z=.052)=>v((9.65-x)*k,(7.863-y)*side,z);
     b.tri(at(0,0),at(3.176,0),at(0,3.176),brass,.396);
     b.tri(at(.177,.177,.064),at(2.694,.177,.064),at(.177,2.694,.064),night);
     star(b,at(.943,.927,.08),.462,cream,4,-.663);
   }
 }
 return b;
}
function hang(land,plate,g){
 const mesh=new T.Mesh(g,land.view.magitechFX.art);
 mesh.matrixAutoUpdate=false;
 mesh.matrix.makeBasis(plate.x,plate.y,plate.z).setPosition(plate.center);
 mesh.matrixWorldNeedsUpdate=true;mesh.layers.set(1);land.ground.add(mesh);
}
export function fresco(land,plate){
 const r=rng(land.seed+plate.side*177+plate.index*323);
 const b=new Shape(),colors=paints[plate.id];
 sky(b,colors,r,plate.id);
 if(plate.id===0||plate.id===2||plate.id===6)waves(b,r,colors);
 else peaks(b,r,colors);
 if(plate.id===1||plate.id===4)foliage(b,r,colors);
 hang(land,plate,b.geometry());
 const rim=land.model('fresco',frame);
 const mesh=new T.Mesh(rim,land.view.surface);
 mesh.matrixAutoUpdate=false;mesh.layers.set(1);
 mesh.matrix.makeBasis(plate.x,plate.y,plate.z).setPosition(plate.center);
 mesh.matrixWorldNeedsUpdate=true;land.ground.add(mesh);
 for(const k of [-1,1])luminous(land,plate.s,plate.at(9.821*k,7.68,1.3),5.642,gold,.427);
}
