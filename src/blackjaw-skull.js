import {v,axisZ,axisY,dir,cross,PI,TAU,sin,cos,lerp,mix,abs,min,max,tint,rng} from './math.js';
import {Shape} from './shape.js';
import {reach} from './maw-line.js';

const hide=0x182439,shadow=0x080c1a,armor=0x344e71,facet=0x536a89,ice=0x9dd6e5;
const ember=0xff5d13,amber=0xffae24;
const sides=[-1,1];

// Each row of a sweep is [x, y, z, radius, colour, finish]. Keep the
// cross section parallel-transported around the curve of each horn.
export function sweep(b,path,n=10,flatten=1,smooth=true){
 let last,normals,up;
 for(let j=0;j<path.length;j++){
   const [x,y,z,r,c,f=.28]=path[j],p=v(x,y,z);
   const prior=path[max(j-1,0)],next=path[min(j+1,path.length-1)];
   const d=dir(v(prior[0],prior[1],prior[2]),v(next[0],next[1],next[2])),u=cross(up||(abs(d.z)<.91?axisZ:axisY),d).normalize();
   up=cross(d,u);
   const ring=[],N=[];
   for(let i=0;i<n;i++){
     const a=TAU*(i+.5)/n,k=u.clone().multiplyScalar(cos(a));
     ring.push(p.clone().addScaledVector(k,r).addScaledVector(up,flatten*r*sin(a)));
     N.push(k.addScaledVector(up,sin(a)/flatten).addScaledVector(d,(prior[3]-next[3])/max(.01,Math.hypot(next[0]-prior[0],next[1]-prior[1],next[2]-prior[2]))).normalize());
   }
   if(j)b.band(last,ring,path[j-1][4],f,true,smooth?normals:null,N,c);
   else b.cap(ring,c,f,true);
   if(j===path.length-1&&r>.05)b.cap(ring,c,f);
   last=ring;normals=N;
 }
}

export function horn(b,p,mid,tip,r,flat=.83,dark=false){
 const slots=[[0,1,hide],[.145,.95,armor],[.192,.88,shadow],[.218,.913,dark?facet:ember,-.48],
   [.248,.852,hide],[.41,.665,armor],[.448,.611,hide],[.493,.607,facet],[.71,.342,dark?armor:0x7890ae],[.885,.134,dark?facet:ice],[1,.006,dark?ice:0xe3fbff]];
 const path=slots.map(([t,rad,c,f])=>{
   const pos=lerp(lerp(p,mid,t),lerp(mid,tip,t),t);
   return [pos.x,pos.y,pos.z,r*rad,c,f];
 });
 sweep(b,path,9,flat,false);
}

// Ridged, overlapping cheek and neck scales. An inset ridge catches the
// moonlight, leaving the border and the pocket under the plate in shadow.
export function scute(b,p,u,w,normal,c=armor){
 const point=(x,y,z)=>p.clone().addScaledVector(u,x).addScaledVector(w,y).addScaledVector(normal,z);
 const poly=[[1.1,0],[.093,1],[-.68,.8],[-1,0],[-.68,-.8],[.093,-1]];
 const a=poly.map(([x,y])=>point(x,y,-.39));
 const rim=poly.map(([x,y])=>point(x*.94,y*.914,.22));
 const cut=poly.map(([x,y])=>point(x*.864,y*.82,.438));
 b.band(a,rim,shadow,.18);
 b.band(rim,cut,c,.37,true,null,null,tint(c,1.317));
 const center=point(.12,0,1);
 for(let i=0;i<6;i++)b.tri(cut[i],cut[(i+1)%6],center,tint(c,i===0||i===1?1.04:.721),.22);
}

// Station, height of the lip, crown (or chin), and breadth. Flat palates
// and the rolled-over outer cheeks are part of the same closed surface.
const roof=[
 [-19,1,9,4],[-14,-2.5,15,11],[-9,-4,19.52,14.31],[-4,-2.6,21,15.5],
 [0,.1,21.36,15.27],[4,3.4,20.38,14.8],[9,5.88,18.94,13.7],[14,6.49,16.3,12.84],
 [19,6.89,15.1,11.98],[24,7.58,15.59,11.19],[28,7.64,16.13,10.89],[32,6.49,17.3,10.22],
 [36,5.72,17.86,9.25],[39,5.87,16.82,7.57],[41,6.47,14.77,4.69],[42,8.1,12.89,1.1]
];
const chin=[
 [-15,0,10,6],[-10,-3,13.4,12.8],[-5,-4.72,13.94,14.35],[0,-.49,13.12,14.83],
 [5,3.84,12.1,14.11],[10,5.72,11.8,13.51],[15,6.42,12.75,12.17],[20,6.54,13.72,11.48],
 [25,7.06,13.42,10.89],[28,6.92,13.51,10.54],[32,6.03,13.2,10.02],[36,5.33,13.65,8.58],
 [38,5.82,12.49,6.99],[39.7,6.69,11.06,4.36],[40.34,8,10.41,1.1]
];
function section(rows,x){
 const j=max(1,rows.findIndex(row=>row[0]>=x)),a=rows[j-1],b=rows[j];
 return a.map((u,i)=>mix(u,b[i],(x-a[0])/(b[0]-a[0])));
}
function jaw(b,sign,rows){
 const tones=[0x35132c,0x481532,0x832642,0x532342,0x0c0e1c,0x223047,0x34425c,0x344b6d,0x34425c];
 const contour=[[0,.21],[.51,.17],[.76,.065],[.861,.002],[.932,.026],[.987,.145],[1,.458],[.898,.769],[.625,.954],[0,1]];
 for(const k of sides){
   let last;
   for(const [x,lo,hi,w] of rows){
     const line=contour.map(([z,h])=>{
       const palate=mix(lo,hi,h);
       const height=x<9&&z<.66?max(5.53,palate):palate;
       return v(x,sign*height,k*z*w);
     });
     if(last){
       for(let i=0;i<9;i++){
         const color=tones[i];
         b.quad(last[i],last[i+1],line[i+1],line[i],color,i<4?.17:.29);
       }
     }else b.cap(line,hide);
     last=line;
   }
   b.cap(last,hide);
   const ridge=rows.slice(2,-1).map(([x,lo,hi,w])=>[x,sign*mix(lo,hi,.099),k*.961*w,.59,hide]);
   sweep(b,ridge,8,1,false);
 }
}

// The opposing rows interlock past the rail. The shorter cutting teeth
// either side of the track bear on the circular guard instead of the cars.
const upper=[
 [6.1,5.2,2.5,1.1],[9.6,8,1.22,1.26],[13.66,11.35,.27,1.53],[17.83,15.94,-1.93,1.95],
 [21.32,19.84,1.21,1.35],[24.26,23.26,2.8,1.16],[27.68,reach,4.464,1.41],
 [30.53,30.3,3.14,1.12],[34.52,32.44,-2.79,1.89],[37.66,36.77,.55,1.27],[39.97,39.44,1.17,1.29]
];
const lower=[
 [6.85,6.24,1.67,1.12],[10.95,10.2,.18,1.3],[14.86,13.74,-.84,1.49],[19.33,18.11,-.18,1.63],
 [22.58,21.41,-1.45,1.4],[25.04,24.87,3.62,1.09],[27.68,reach,4.067,1.14],
 [31.02,30.77,2.61,1.39],[34.77,34.72,-1.64,1.49],[37.48,38.4,.62,1.19]
];
function tooth(b,sign,x,y,z,tx,ty,tz,r){
 const path=[];
 for(const [t,w,c] of [[0,1.15,0x8b5448],[.139,1,0xd39c70],[.221,.925,0xf1cea2],[.469,.737,0xffebc8],[.742,.416,0xfff3dc],[.901,.173,0xfffffa],[1,.006,0xf5ffff]]){
   path.push([mix(x,tx,t)+r*.487*sin(t*PI),sign*mix(y,ty,t),mix(z,tz,t),w*r,c,.295]);
 }
 sweep(b,path,10,.829);
}
function teeth(b,sign,rows){
 for(const k of sides){
   for(const [x,tx,ty,r] of sign>0?upper:lower){
     const [,lo,hi,w]=section(rows,x),z=w*.813*k;
     tooth(b,sign,x,lo+1.03,z,tx,ty,z*.923,r);
   }
   for(let i=0;i<2;i++){
     const x=(sign>0?40.74:39.02)-i*.39,z=k*(1.22+2.37*i);
     tooth(b,sign,x,7.71,z,x-.49,(sign>0?1.29:1.82)-.58*i,z*.93,1.1);
   }
 }
}

export function lowerJaw(){
 const b=new Shape();
 jaw(b,-1,chin);
 teeth(b,-1,chin);
 // The tongue runs along the floor of the mouth and turns up at the tip.
 sweep(b,[[-4,-8.6,0,1.54,0x431433],[1,-8.2,0,2.632,0x60203c],[5,-7.7,0,2.89,0x872443],
   [10,-6.67,0,2.771,0xb13451],[13,-6.2,0,2.69,0xb8404b],[17,-6.01,0,2.31,0xd65c6c],
   [21,-6.42,0,1.864,0xe17b87],[23,-6.88,0,1.43,0xc14f5a],[25,-8,0,.51,0x601428]],16,2.12);
 for(let k of sides){
   for(let i=0;i<8;i++){
     const x=2.2+i*4.71,[,lo,hi,w]=section(chin,x);
     scute(b,v(x,-mix(lo,hi,.548),k*w*.97),v(-3.33,-.593,k*.58),v(0,2.12,0),v(.36,-.29,1.14*k),i%2?0x3f6380:armor);
   }
   for(let i=0;i<5;i++){
     const x=2+6.64*i,z=k*(10.4-.97*i);
     horn(b,v(x,-10,z),v(x-1.53,-14.93,z*1.24),v(x-6.76,-18.87+.89*i,z*1.24),2.36-.18*i,.74,true);
   }
   horn(b,v(-2,-6,10.5*k),v(-7.6,-6,19*k),v(-18,-10.2,22.1*k),4,.71);
 }
 for(let x=4;x<38;x+=4.18){
   const [,lo,hi,w]=section(chin,x);
   scute(b,v(x,-hi+.44,0),v(-3.4,-.64,0),v(0,0,w*.826),v(0,-1.218,0),0x5c81a0);
 }
 return b;
}

export function upperJaw(){
 const b=new Shape();
 jaw(b,1,roof);
 teeth(b,1,roof);
 for(let k of sides){
   // The arched brow, heavy nasal bridge and the sweep of the cheek
   // carry the line of the eye back into the crown.
   sweep(b,[
     [-11,19,10*k,3.9,hide],[-4,19,13.66*k,3.1,facet],[2.3,18.73,14.29*k,2.31,armor],
     [8.3,16.72,14.01*k,1.98,0x496085],[12.4,14.21,12.94*k,1.27,armor],[17,12.41,11.99*k,.17,hide]
   ],10,.757,false);
   sweep(b,[
     [-8,7.61,13*k,4.94,hide],[-3,8,15*k,3.35,armor],[3.7,10.16,14.53*k,1.56,facet],
     [8.8,11.3,13.87*k,.873,0x395981],[14,12,12.26*k,.17,hide]
   ],9,.677,false);
   for(let i=0;i<4;i++){
     const x=-4-i*4.22,h=16.28-i*.86;
     horn(b,v(x,h-1,9.3*k),v(x-7.51,h+3,17.58*k),v(x-19.56,h+4.6-i*2.74,(21.3-i*1.59)*k),4.917-i*.61,.795);
   }
   // Blade-like crown out of the same strata as the surrounding peaks.
   horn(b,v(-4,16,8.43*k),v(-9,32,13.66*k),v(-28,36.84,16.84*k),5.31,.919);
   horn(b,v(-10,11,11.91*k),v(-15,21,19.34*k),v(-33,23.41,26.62*k),4.47);
   horn(b,v(-1,16.52,12.41*k),v(-1,23.42,16.8*k),v(-10.3,27.8,20.82*k),3.36,.791,true);
   for(let i=0;i<4;i++){
     const y=14-i*4.31;
     scute(b,v(-3.41-i*.8,y,16.41*k),v(-7.11,3.77,.934*k),v(1.91,2.81,0),v(.48,.1,1.54*k),armor);
     const p=v(-2.23-i*.79,y-2.9,16.873*k);
     sweep(b,[[p.x+1,p.y,p.z,.128,0x9b3312,-.45],[p.x-2.6,p.y+1,p.z+k*.521,.39,amber,-.91],
       [p.x-7.61,p.y+3.44,p.z+k*.33,.03,ember,-.73]],6,.81);
   }
   for(let i=0;i<6;i++){
     const x=13.9+i*4.52,[,lo,hi,w]=section(roof,x);
     scute(b,v(x,mix(lo,hi,.394),.993*k*w),v(-3.16,1.024,.522*k),v(.43,1.58,0),v(.23,.09,1.029*k),i%2?armor:0x3e6185);
   }
   for(let i=0;i<5;i++){
     const x=11.67+i*5,[,lo,hi,w]=section(roof,x);
     scute(b,v(x,mix(lo,hi,.757),.875*k*w),v(-3.28,1.18,.458*k),v(.36,1.637,-1.31*k),v(.322,.86,1.06*k),0x354b70);
   }
   // Paired recessed nostrils and a hooked plate at the nose.
   b.orb(v(36.57,14.63,7.26*k),3.1,2.19,2.41,armor,14,8,.33,false);
   b.orb(v(37.72,14.53,8.55*k),2.076,1.243,1.416,shadow,14,7,.08);
   b.orb(v(38.32,14.39,9.33*k),1.281,.651,.67,0xda4012,12,6,-.626);
   horn(b,v(29,14,6.81*k),v(27.92,17.74,8.22*k),v(25.77,20.84,8.78*k),2.28,.92,true);
 }
 for(let i=0;i<7;i++){
   const x=28-i*4.56,[,lo,hi,w]=section(roof,x);
   scute(b,v(x,hi-.31,0),v(-4,1.12,0),v(0,0,w*.724),v(0,1.18,0),i%2?0x446087:armor);
 }
 horn(b,v(35.6,14.27,0),v(37.14,21.27,0),v(32.05,26.12,0),3.39,1.14);
 horn(b,v(2,19.03,0),v(.59,26.12,0),v(-10.1,33.08,0),4.06,1.19,true);
 horn(b,v(-9,16,0),v(-16.89,28.49,0),v(-32,31.29,0),5.28,1.15,true);
 return b;
}

// Contoured eyelids, amber radial iris and a split pupil. The curve of
// the cornea wraps around the skull instead of facing the camera.
export function eye(k){
 const b=new Shape(),rnd=rng(35216);
 const iris=(radius,a,depth=0)=>{
   const x=cos(a)*radius,y=sin(a)*radius;
   return v(x*5.51,y*2.157*(1-.34*abs(x))+.37*x*x,k*(.43+1.43*(1-x*x)-.57*y*y+depth));
 };
 let last;
 for(const [r,col,f] of [[1.35,shadow,.08],[1.05,shadow,.08],[.99,0xb32806,-.56],[.869,0xff5b08,-.97],[.668,0xffac12,-1],[.449,0xffed61,-1],[0,0xffffb5,-1]]){
   const line=[];
   for(let i=0;i<40;i++)line.push(iris(r,i*TAU/40));
   if(last){
     for(let i=0;i<40;i++){
       const j=(i+1)%40;
       b.quad(last[i],last[j],line[j],line[i],f<0?tint(col,rnd(.864,1.09)):col,f);
     }
   }
   last=line;
 }
 for(const [width,height,depth,c,f] of [[1.49,1.977,1.86,0xfff887,-1],[1.09,1.94,2.03,0x090519,.03]]){
   const ring=[];
   for(let i=0;i<26;i++){
     const a=TAU*i/26;
     ring.push(v(width*cos(a)*(1-.59*abs(sin(a)))+1.09,sin(a)*height-.13,k*(depth-.34*sin(a)**2)));
   }
   b.cap(ring,c,f);
 }
 b.orb(v(.54,.71,2.154*k),.418,.323,.121,0xffffff,9,5,-1);
 b.orb(v(1.417,.422,2.17*k),.139,.123,.11,0xfffeff,7,4,-1);
 return b;
}

export function throat(){
 const b=new Shape();
 // Turn the lip of the throat back into the skull, broken into a series
 // of soft overlapping folds with a warm light deep behind the teeth.
 let last;
 for(const [x,r,c,f] of [
   [-16,10,hide,.21],[-8,15.28,hide,.21],[-1,14,0x17152a,.18],[4,12,0x32132f,.134],
   [6.86,10.21,0x602040,.17],[7.74,8.97,0x96343d,.107],[7.27,8.16,0x591327,.19],
   [5.2,7.57,0x420b1a,.144],[4.93,7.17,0x781c26,-.353],[4.31,6.52,0x411321,-.23],
   [2.42,6.12,0x98241a,-.56],[2,5.64,0xc24313,-.72],[1.38,4.95,0xf64c10,-.826],
   [-.03,3.56,0xff6c19,-.846],[-.64,1.61,0xffc538,-.94],[-1.1,.004,0xffe592,-1]
 ]){
   const ring=[];
   for(let i=0;i<42;i++){
     const a=i*TAU/42,k=r*(1+.036*sin(a*5+r*.473)+.056*sin(a*3-.45*r));
     ring.push(v(x+.31*sin(5*a+.672*r),k*cos(a),k*sin(a)*1.15));
   }
   if(last)b.band(last.ring,ring,last.c,f,true,null,null,c);
   last={ring,c};
 }
 for(let k of sides){
   b.orb(v(-3,-.5,k*12.56),7.41,9.24,4.43,hide,13,9,.25,false);
   sweep(b,[[-4,-9.17,k*11.32,2.79,hide],[2,-5.82,k*14.24,1.47,armor],
     [3,-1.07,k*15.27,1.12,0x4a6287],[1,3.46,k*15.47,2.07,armor],[-3,7.28,k*13.68,2.61,hide]],9,.83,false);
   for(let i=0;i<3;i++){
     const x=1.8-i*4.22;
     scute(b,v(x,0,16*k),v(-3,5.32,k*1.12),v(1.882,.717,0),v(.521,.49,k*1.41),0x304566);
   }
 }
 return b;
}
