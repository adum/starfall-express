import {PI,TAU,cos,sin,place} from '../math.js';
import {services} from './map.js';

// Flat, illuminated enamel. Keeping the drawings in a common unit square
// makes the same line marks work on flags, rolling stock and luggage.
function drawing(b,at,c,f=-.917){
 function stroke(points,w){
   for(let i=2;i<points.length;i+=2){
     const x=points[i-2],y=points[i-1],X=points[i],Y=points[i+1];
     const k=.5*w/Math.hypot(X-x,Y-y),d=(X-x)*k,h=(Y-y)*k;
     b.quad(at(x-h-d*.24,y+d-h*.24),at(x+h-d*.24,y-d-h*.24),
       at(X+h+d*.24,Y-d+h*.24),at(X-h+d*.24,Y+d+h*.24),c,f);
   }
 }
 function round(x,y,r,w,a=0,z=TAU,n=12){
   const p=(s,j)=>at(x+s*cos(j),y+s*sin(j));
   for(let i=0;i<n;i++){
     const j=a+(z-a)*i/n,k=a+(z-a)*(i+1)/n;
     if(w>=r)b.tri(at(x,y),p(r,j),p(r,k),c,f);
     else b.quad(p(r-w,j),p(r,j),p(r,k),p(r-w,k),c,f);
   }
 }
 const dot=(x,y,r)=>round(x,y,r,r,0,TAU,8);
 return {stroke,round,dot};
}

export function emblem(b,id,p,r,c=services[id].color,f=-.917){
 const at=(x,y)=>place(p,r*x,r*y,0);
 const {stroke,round,dot}=drawing(b,at,c,f);
 if(id==='tide'){
   // Two swells beneath a crescent.
   round(0,.223,.687,.271,.016,PI-.016,9);
   for(let j=0;j<2;j++){
     const y=-.157-j*.457;
     stroke([-.995,y-.123,-.52,y+.13,.433,y-.123,.964,y+.124],.203);
   }
 }else if(id==='hive'){
   for(const [x,y] of [[0,.44],[-.465,-.349],[.465,-.349]])round(x,y,.464,.205,.523,TAU+.523,6);
 }else if(id==='bloom'){
   for(let i=0;i<5;i++){
     const a=TAU*i/5+PI*.5;
     const q=(d,x)=>at(d*cos(x),d*sin(x));
     b.quad(q(.318,a),q(.73,a-.429),q(1,a),q(.73,a+.429),c,f);
   }
   dot(0,0,.203);
 }else if(id==='march'){
   for(let j=-1;j<=1;j++){
     const x=.648*j,k=j?.68:1;
     b.quad(at(x-.261,.12*k),at(x,-k),at(x+.261,.12*k),at(x,k),c,f);
   }
 }else if(id==='halo'){
   round(0,0,.86,.273,-.891,PI*1.412,14);
   dot(0,0,.257);dot(.384,-.608,.219);
 }else{
   b.tri(at(-1,.841),at(.041,-1),at(-.168,.446),c,f);
   b.tri(at(-.04,-1),at(.41,.813),at(1,.949),c,f);
 }
}

// An interchange script based on a split circle, bearings and dots.
// The destination can be read in either language while the signs turn.
export function runes(b,p,word,h,c){
 const w=1.197*h;
 for(let i=0;i<word.length;i++){
   const code=word.charCodeAt(i)-65,x=(i-(word.length-1)*.5)*w;
   const at=(u,v)=>place(p,x+u*h,v*h,0);
   const {stroke,round,dot}=drawing(b,at,c);
   const a=code%4*PI*.5;
   round(0,0,.354,.113,.44+a,TAU+a-.81,8);
   const out=(code%2?1:-1)*.338;
   if(code&4)stroke([out,.21,out,.512,-out,.512],.103);
   else stroke([-.263,-.181,.276,.279],.098);
   if(code&8)stroke([.031,-.277,.031,-.48,-.461,-.48],.089);
   else dot(-.087,-.479,.081);
   if(code&16)dot(.438,.341,.111);
   else dot(-.417,.361,.101);
 }
}
