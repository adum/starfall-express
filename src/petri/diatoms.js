import {T,v,rng,TAU,sin,cos,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {optics} from './light.js';
import {beside,stains,gauze,colony,specimen} from './specimens.js';

// One glass frustule has two shallow convex valves and a fluted girdle.
// Preserve its UVs as the disc stretches into a lance or a triangular fan.
export const silica={
 instanced:true,
 vs:stains+`
   attribute vec4 specimen;
   varying vec3 P,N,Q,tint;
   varying vec2 shape;
   void main(){
     vec3 p=position,n=normal;
     float kind=specimen.x;
     float a=atan(p.y,p.x);
     float r=length(p.xy);
     Q=p;
     if(kind>1.5){
       p.xy*=.874+.155*cos(3.*a)+.021*cos(6.*a);
     }else if(kind>.5){
       p.x*=1.271;
       p.y*=.426-.178*p.x*p.x;
       n.x*=.79;
       n.y*=2.6;
       p.z+=.136*p.x*p.x;
     }
     p+=.007*normal*sin(a*54.);
     tint=dye(specimen.y);
     shape=specimen.xz;
     P=(instanceMatrix*vec4(p,1.)).xyz;
     N=normalize(mat3(instanceMatrix)*n);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:optics+`
   varying vec3 P,N,Q,tint;
   varying vec2 shape;
   float wire(float d,float w){
     float z=fwidth(d);
     return 1.-smoothstep(w*.391,w+.58*z,abs(d));
   }
   float lace(vec2 q){
     vec2 p=fract(q)-.5;
     float h=length(p);
     float k=max(fwidth(q.x),fwidth(q.y));
     return (1.-smoothstep(.125,.254+.47*k,h))*(1.-smoothstep(.36,1.13,k));
   }
   void main(){
     vec3 e=normalize(eye-P),n=normalize(N);
     float r=length(Q.xy),a=atan(Q.y,Q.x);
     float turn=a*.15915494;
     float rim=pow(1.-abs(dot(e,n)),2.);
     float shine=pow(max(0.,dot(reflect(-e,n),normalize(vec3(-.47,.72,.51)))),14.);
     float band=wire(r-.951,.024)+.62*wire(r-.836,.021)+.51*wire(r-.79,.014);
     float pores,radial,hub;
     float spine=0.;
     if(shape.x>.5&&shape.x<1.5){
       float rib=Q.x*24.+.56*Q.y*Q.y*Q.x;
       radial=wire(fract(rib)-.5,.139);
       pores=lace(vec2(rib+.5,Q.y*6.8));
       float seam=Q.y+.159*sin(4.11*Q.x);
       hub=wire(seam,.065);
       spine=wire(abs(seam)-.155,.021);
     }else{
       float spoke=turn*32.+.484*r;
       radial=wire(fract(spoke)-.5,.094)*smoothstep(.217,.334,r);
       pores=lace(vec2(spoke+.5,r*8.))*smoothstep(.21,.34,r);
       float rosette=.176+.045*cos(a*8.);
       hub=wire(r-.249,.031)+wire(r-rosette,.023)+.526*(1.-smoothstep(.088,.19,r));
       spine=.737*wire(r-.327,.017)+.42*wire(r-.61,.011);
       spine+=wire(fract(turn*57.)-.5,.127)*smoothstep(.816,.862,r);
     }
     float grit=texture2D(grain,Q.xy*1.81).g;
     float bar=.26+.45*abs(n.y)+.162*grit;
     float gilding=.54*band+.372*radial+.53*hub+.378*spine;
     float wave=flashAt(P);
     vec3 c=tint*(bar+.341+gilding+.447*rim+.29*wave);
     c+=vec3(.764,.926,1.)*(.316*gilding+.274*rim+.71*shine+.16*wave);
     float a0=(.43+.615*gilding+.379*rim+.086*grit)*(1.-.861*pores);
     gl_FragColor=vec4(attenuate(c,P),min(.958,a0)*aperture(P)*smoothstep(6.,15.,distance(eye,P)));
   }
 `,
 options:{...gauze,side:T.FrontSide}
};

function valves(){
 const b=new Shape(),n=Shape.tile?46:84;
 // The two valves meet at a stepped, raised rim.
 const rings=[[.002,.21],[.29,.197],[.753,.138],[.891,.134],
   [.972,.117],[1,.094],[1,.035],[.965,.021]];
 const path=[...rings,...rings.slice().reverse().map(([r,z])=>[r,-z])];
 for(let i=0;i<path.length;i++){
   const [r,z]=path[i];
   const prev=path[i-1]??path[i],next=path[i+1]??path[i];
   const nr=prev[1]-next[1],nz=next[0]-prev[0];
   for(let j=0;j<n;j++){
     const a=TAU*j/n,x=cos(a),y=sin(a);
     const k=b.vert(v(x*r,y*r,z),v(nr*x,nr*y,nz).normalize(),0);
     const l=j===n-1?k+1-n:k+1;
     if(i)b.idx.push(k-n,k,l-n,k,l,l-n);
   }
 }
 return b.geometry();
}

export function diatoms(land){
 const rand=rng(land.seed+756),items=[];
 // A loose group often turns edge-on, revealing the thickness of the shell.
 function flotilla(s,x,y,k,hue,kind,angle,count){
   const p=beside(land.route,s,x,y);
   for(let j=0;j<count;j++){
     const r=j?rand(.26,.61)*k:k;
     const a=angle+rand(-.514,.497);
     const q=p.clone();
     if(j){
       const d=k*(1.13+j*.774);
       q.x+=d*cos(a);
       q.y+=d*sin(a)*.74;
       q.z+=rand(-4,3);
     }
     const offset=Math.abs(land.route.atZ(q.z).x-q.x);
     if(offset<r+(x>0?12:9)||Math.abs(x)>=48&&offset<39)continue;
     const item=specimen(kind,hue,rand(0,TAU),r,q);
     Object.assign(item,{p:q,time:(s-31)/18,tilt:angle+j*.358,speed:rand(.319,.671),side:Math.sign(x)});
     items.push(item);
   }
 }
 for(const row of [
   [-7,19.2,-1.41,4.62,4,0,.41,3],[43,-35,5,6.47,5,2,.25,2],
   [69,19,-2,4.075,4,1,.731,3],[125,-26,9.1,4.761,0,1,.571,2],
   [141,21,-.69,6.16,4,0,.3,1],[183,-18,-3.1,4.768,2,2,-.51,3],
   [230,18.7,.14,4.934,4,1,.48,1],[246,-15,-4.1,4.363,0,0,-.53,1],
   [275,-36,2.473,5.17,4,2,.133,2],[298,19,-2.31,3.744,0,1,.51,2],
   [342,19.8,.482,6.1,4,0,-.27,2],[356,-26,1.64,4.88,1,1,-.28,2],
   [420,-61,-3.441,5.81,3,2,-.493,2],[449,16,5.71,4.1,4,0,-.32,2]
 ])flotilla(...row);
 for(let i=0;i<20;i++)flotilla(rand(32,383),rand.sign()*rand(48,103),rand(-5,9),
   rand(3.1,7.4),rand.pick([4,0,3,2,5]),rand.int(0,2),rand(-1,1),rand.int(2,4));
 colony(land,items,[[valves(),land.view.dishFX.silica,3]],({node,p,time,speed,tilt,side,seed},{age})=>{
   const t=speed*age+seed;
   node.position.set(p.x+2.23*cos(t)+side*4.48*smooth(1.26,2.64,age-time),p.y+1.811*sin(t*1.574),p.z+3.53*sin(t));
   node.rotation.set(.328+.663*sin(t),-.36*side+.681*cos(.713*t),tilt+sin(t*.83)*.731,'YXZ');
 });
}
