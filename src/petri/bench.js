import {T,v,axisY,sin,cos,TAU} from '../math.js';
import {Shape} from '../shape.js';
import {bottom} from './line.js';
import {gauze} from './specimens.js';

// The bench comes into focus outside the dish. Through the liquid only
// the silhouettes and the brightest reflections on the glass survive.
export const cabinet={
 vs:`
   attribute vec4 ink;
   varying vec3 N,P,Q;
   varying vec4 coat;
   void main(){
     Q=position;
     P=(modelMatrix*vec4(position,1.)).xyz;
     N=normalize(mat3(modelMatrix)*normal);
     coat=ink;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:`
   varying vec3 N,P,Q;
   varying vec4 coat;
   void main(){
     vec3 n=normalize(N),e=normalize(eye-P),r=reflect(-e,n);
     float d=length(eye-P);
     float rim=pow(1.-abs(dot(n,e)),2.);
     float bar=exp(-17.*abs(r.x+.78))+.41*exp(-77.*abs(r.x+.87));
     bar+=.466*exp(-34.*abs(r.x-.231))+.58*pow(max(0.,r.y),8.);
     float side=smoothstep(.1,.8,n.z);
     vec3 tint=coat.rgb;
     float opacity=1.;
     vec3 c;
     if(coat.a<.12){
       float etch=1.-smoothstep(.28,.713,abs(mod(Q.y+4.,8.)-4.));
       float lengthMark=.17+.267*step(12.,mod(Q.y+12.,24.));
       etch*=side*(1.-smoothstep(lengthMark,lengthMark+.071,abs(n.x+.24)));
       etch*=smoothstep(7.,12.,Q.y)*(1.-smoothstep(72.,80.,Q.y));
       c=tint*(.38+.44*rim)+foam*.14;
       c+=vec3(.82,.97,1.)*(.513*bar+.387*rim+.59*etch);
       opacity=.126+.47*bar+.439*rim+.573*etch;
     }else if(coat.a<.36){
       c=tint*(.602+.413*n.y+.351*bar+.464*rim)+.141*bar;
       opacity=.84;
     }else if(coat.a<.66){
       float light=max(0.,dot(n,normalize(vec3(-.49,.91,.24))));
       c=tint*(.43+.51*light+.226*bar)+.187*rim+.113*bar;
     }else{
       c=tint*(.54+.16*n.y+.29*bar)+.41*rim;
       opacity=.34+.346*rim;
     }
     float fog=1.-exp(-.00221*max(0.,d-139.));
     c=mix(c,haze,.75*fog);
     float focus=smoothstep(12.,45.,eye.y);
     opacity*=mix(.071,1.,focus)*(1.-smoothstep(469.,863.,d));
     gl_FragColor=vec4(c,opacity*(1.-high)*(1.-stratus));
   }
 `,
 options:{...gauze,side:T.FrontSide}
};

const aqua=0x96e5ff,alloy=0x6d98b6,blue=0x13294e;
function bottle(hue){
 const b=new Shape();
 function collar(y,r,w,c){
   b.hoop(v(0,y),axisY,r,w,c,48,7,.38);
 }
 function barrel(y,h,r,top,color,finish){
   b.cyl(v(0,y+h*.5),r,h,color,56,finish,top);
 }
 barrel(.8,4,48,51,hue,-.56);
 barrel(4.8,40,51,34.7,hue,-.56);
 collar(44.8,34.59,.746,hue);
 barrel(0,5,48.3,54,aqua,-1);
 barrel(5,89,54,17.64,aqua,-1);
 barrel(94,33,17.64,17.64,aqua,-1);
 collar(3.01,50.2,2.39,aqua);
 collar(96,17.66,1.24,aqua);
 collar(126.7,17.61,2.619,aqua);
 return b;
}

function tubes(){
 const rack=new Shape();
 rack.block(v(0,4),312,7,64,blue);
 rack.block(v(0,9),313,3,64,alloy);
 for(const x of [-150,150])rack.cyl(v(x,40),5,70,alloy,20);
 for(const y of [39,69])rack.block(v(0,y,-22),307,6,13,blue);
 const colors=[0x28f8d1,0xf3386d,0xffaf37,0x12c8ef,0xb663fc];
 for(let i=0;i<colors.length;i++){
   const color=colors[i],x=(i-2)*57;
   const height=[147,163,142,175,157][i],fill=[82,56,96,109,71][i];
   rack.orb(v(x,31),17.6,17.6,17.6,color,24,12,-.56);
   rack.cyl(v(x,(fill+31)/2),17.67,fill-31,color,32,-.56);
   rack.orb(v(x,31),20,20,20,aqua,24,12,-1);
   rack.cyl(v(x,(height+31)/2),20,height-31,aqua,38,-1);
   rack.cyl(v(x,height-2),22,5,alloy,34);
   rack.cyl(v(x,height+9),22.94,18,color,32);
   rack.cyl(v(x,height+19),23.11,4,blue,32);
   for(let j=0;j<24;j++){
     const a=j*TAU/24;
     rack.block(v(x+22.8*sin(a),height+9,22.8*cos(a)),1.47,13,1.02,blue,0,a);
   }
 }
 for(const y of [39,69]){
   rack.block(v(0,y,22),307,6.72,13,blue);
   rack.block(v(0,y+2,28),307,1.51,4,alloy);
 }
 return rack;
}

function slide(){
 const b=new Shape();
 b.block(v(0,1.68),143,3.01,53,0x85e4ff,.8);
 b.block(v(-51,3.29),38,.27,52,0xc3dcea);
 for(let j=0;j<11;j++)b.block(v(-65+2.63*j,3.542,-12),j%3?.86:1.45,.24,11.08,blue);
 b.block(v(-51,3.58,8),24,.21,2.63,0x019fae);
 b.block(v(-51,3.58,14),24,.21,1.31,alloy);
 b.orb(v(16,3.63),15.42,2.53,15.43,0xb64fd7,32,10,-.57);
 for(let j=0;j<24;j++){
   const a=2.397*j,r=3.17*Math.sqrt(j);
   b.orb(v(16+r*sin(a),5,r*cos(a)),2.17,1.04,1.31,j%3?0xf0a6ff:0x7b3974,8,4,-.51);
 }
 b.block(v(16,6.39),43,.794,42,0xb0e5ff,.8,.062);
 return b;
}

export function laboratory(land){
 const put=(part,x,z,k,angle=0)=>{
   const prop=part.mesh(land.view.dishFX.cabinet,land.atmos);
   prop.position.set(x,bottom,z);
   prop.rotation.y=angle;
   prop.scale.setScalar(k);
   prop.renderOrder=-5;
 };
 put(bottle(0xff9831),-319,-48,1.114);
 put(bottle(0x41edce),-237,26,.614);
 put(slide(),-139,85,.912,-.442);
 put(tubes(),-241,-679,1.037,.184);
 put(bottle(0xea4271),97,-773,1.473);
 put(bottle(0x42e8ff),312,-612,1.83);
}
