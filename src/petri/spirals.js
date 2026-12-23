import {T,v,rng,TAU,cos,sin,PI,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {stains,beside,colony,specimen,gauze} from './specimens.js';
import {optics} from './light.js';

// Some of the smallest swimmers keep pace with the cars for a few
// seconds. The helical tail is a tube round a moving three-dimensional
// centreline. A second set travels in strings of little bead-like cells.
export const corkscrew={
 instanced:true,
 vs:stains+optics+`
   attribute vec4 specimen;
   varying vec3 P,N,paint;
   varying float pulse;
   vec3 center(float u,float t){
     float a=(u*(9.68+2.1*sin(specimen.z))+.91*t)*2.;
     float b=u*4.61+t*1.71;
     if(specimen.x<.5){
       float r=.134+.027*sin(2.*b);
       return vec3(u,r*cos(a)+.132*sin(b),r*sin(a));
     }
     return vec3(u,.111*sin(b),.132*cos(b));
   }
   void main(){
     float u=position.x;
     float t=culture.x*2.41+specimen.z;
     vec3 p=center(u,t);
     vec3 n=normal;
     if(specimen.x<.5){
       vec3 f=normalize(center(u+.002,t)-p);
       vec3 w=normalize(cross(f,vec3(0.,1.,0.)));
       vec3 a=cross(w,f);
       n=normal.y*w+normal.z*a;
       p+=n*(.048-.027*pow(abs(u),6.));
     }else{
       p+=normal*(.098+.011*cos(9.*u+t));
     }
     P=(instanceMatrix*vec4(p,1.)).xyz;
     N=normalize(mat3(instanceMatrix)*n);
     pulse=flashAt(P);
     paint=mix(dye(specimen.y),dye(7.),.184+.167*cos(u*7.+t)+.26*pulse);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:optics+`
   varying vec3 P,N,paint;
   varying float pulse;
   void main(){
     vec3 E=normalize(eye-P),n=normalize(N);
     float rim=1.-abs(dot(n,E));
     float shine=pow(max(0.,dot(E,reflect(normalize(vec3(.47,-.67,-.522)),n))),22.);
     vec3 c=paint*(.862+.237*n.y+.453*rim+.347*pulse)+.643*shine+.146*rim;
     float k=.81*aperture(P)*smoothstep(9.,21.,length(P-eye));
     gl_FragColor=vec4(attenuate(c,P),k);
   }
 `,
 options:{...gauze,side:T.FrontSide}
};

function helix(){
 const b=new Shape(),segments=Shape.tile?41:69,n=Shape.tile?4:6;
 for(let i=0;i<=segments;i++){
   for(let j=0;j<n;j++){
     const a=TAU*j/n,k=b.vert(v(i*2/segments-1),v(0,cos(a),sin(a)),0);
     const l=j===n-1?k-n+1:k+1;
     if(i)b.idx.push(k-n,l-n,k,k,l-n,l);
   }
 }
 return b.geometry();
}

function pearls(){
 const b=new Shape();
 for(let i=0;i<=11;i++){
   const k=b.count,x=i*2/11-1;
   b.orb(v(x,0),1,1,1,0,9,6);
   for(let j=k;j<b.count;j++)b.pos[j*3]=x;
 }
 return b.geometry();
}

export function eddies(land){
 const rand=rng(land.seed+5731);
 const groups=[[],[]];
 // Time of passage, lane, height, scale, stain, count and form.
 for(const [time,x,y,k,hue,count,kind] of [
   [.47,12.46,3.3,3.1,2,3,0],[2.47,-10,12.83,2.736,4,2,1],
   [4.91,12.63,-1.81,3.751,0,3,0],[9.617,-11.964,2.1,3.673,1,3,1],
   [11.25,13.81,1.042,3.12,2,3,0],[14.713,12.36,-3.1,3.118,4,2,1],
   [17.42,-12.47,11.67,3.347,3,3,0],[19.595,11.7,5.272,3.64,0,3,1]
 ]){
   for(let j=0;j<count;j++){
     const scale=k*(kind?.89:.84)*(j?rand(.524,.832):1);
     const item=specimen(kind,hue,rand(0,TAU),scale,v());
     Object.assign(item,{time:time+rand(-.39,.29),x:x+rand(-1.8,1.8),y:y+rand(-1.81,1.81),
       pace:rand(12.9,20.4),offset:rand(16,29)+j*6.31,reach:1.37});
     groups[kind].push(item);
   }
 }
 for(const [kind,items] of groups.entries()){
   const geo=kind?pearls():helix();
   colony(land,items,[[geo,land.view.dishFX.corkscrew,6]],({node,time,x,y,offset,seed,pace},{age})=>{
     const t=age-time,beat=seed+t*2.17;
     const s=18*time+offset+pace*2.82*Math.tanh(t/2.82);
     const leave=smooth(1.17,4.28,t);
     const dx=x+3.13*cos(.67*beat)+Math.sign(x)*9.61*leave;
     const h=y+1.358*sin(beat)-(y<10?2.38*leave:0);
     node.position.copy(beside(land.route,s,dx,h));
     const side=sin(.67*beat);
     node.rotation.set(.173*cos(beat),PI*.483+.513*side+.319*cos(.416*beat),.224*cos(beat),'YXZ');
   });
 }
}
