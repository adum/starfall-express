import {v,axisZ,sin,cos,place,dir,cross,TAU} from './math.js';
import {Shape} from './shape.js';

export const gold=0xffb344,amber=0xe77e25,brass=0x985223,black=0x100d21,pearl=0xffedd6,velvet=0xb30736;
export function star(b,p,r,c=gold,finish=-.65,n=4){
 const point=i=>{
   const angle=i*Math.PI/n,d=i%2?r*.37:r;
   return place(p,d*sin(angle),d*cos(angle),0);
 };
 const apex=place(p,0,0,r*.31);
 for(let i=0;i<n*2;i++)b.tri(apex,point(i),point(i+1),c,finish);
}
export function note(color=gold,pair=false,finish=-.52){
 const b=new Shape();
 for(const x of pair?[-.67,.67]:[0]){
   const y=x*.19;
   b.orb(v(x,y,0),.478,.334,.306,color,12,7,finish);
   b.rod(v(x+.389,y+.03,0),v(x+.389,y+1.898,0),.084,color,8,finish);
 }
 if(pair)b.bar(v(-.364,1.602),v(1.14,1.881),.18,.35,color,finish,axisZ);
 else{
   let top=v(.404,1.971),bottom=v(.404,1.571);
   for(let i=1;i<=9;i++){
     const t=i/9;
     const a=v(.404+.57*sin(t*1.963),1.971-t*1.36),d=v(a.x-.108*t,a.y-.39*(1-t));
     b.quad(top,bottom,d,a,color,finish);
     top=a;bottom=d;
   }
 }
 return b;
}

// Draw a round stroke through a string of cubic Bézier segments. The end
// of one segment is the first control point of the next.
export function stroke(b,pts,r,c,finish=.6,steps=8){
 const path=[v(...pts[0])];
 for(let i=1;i<pts.length;i+=3){
   const q=path[path.length-1],a=v(...pts[i]),m=v(...pts[i+1]),end=v(...pts[i+2]);
   for(let j=1;j<=steps;j++){
     const t=j/steps,k=1-t;
     const next=q.clone().multiplyScalar(k*k*k).addScaledVector(a,3*k*k*t).addScaledVector(m,3*k*t*t).addScaledVector(end,t*t*t);
     path.push(next);
   }
 }
 const sides=r>.3?16:7;
 let prev,normals;
 for(let i=0;i<path.length;i++){
   const p=path[i],t=dir(path[i-1]||p,path[i+1]||p);
   const x=cross(t,axisZ).normalize(),y=cross(t,x);
   const row=[],ns=[];
   for(let j=0;j<sides;j++){
     const a=TAU*j/sides,n=x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a));
     ns.push(n);row.push(p.clone().addScaledVector(n,r));
   }
   if(prev)b.band(prev,row,c,finish,true,normals,ns);
   prev=row;normals=ns;
 }
}
export function clef(c=gold,finish=-.37){
 const b=new Shape();
 stroke(b,[[-.13,-.51],[-.76,-.17],[-.28,.59],[.24,.33],
   [.99,.03],[.43,-1.06],[-.36,-.79],[-1,-.56],[-.97,.13],[-.32,.71],
   [.27,1.25],[.45,1.74],[.071,2.24],[-.41,1.91],[-.16,1.24],[-.08,.8],
   [.06,.02],[.27,-.83],[.21,-1.26],[.17,-1.72],[-.54,-1.78],[-.49,-1.35]],.078,c,finish);
 b.orb(v(-.408,-1.375),.174,.181,.141,c,11,7,finish);
 return b;
}
