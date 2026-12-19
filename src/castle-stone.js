import {v,turn,place,cos,sin,PI,TAU,mix,tint,rng,floor,abs,min,max} from './math.js';
import {Shape} from './shape.js';
import {masonry} from './castle-light.js';
import {tapestry,gold,iron} from './castle-fabric.js';

export const stone=0xd0b795,cream=0xf5daae,shade=0x937561,slate=0x29446c,ridge=0x57739a;
export const glass=0x15283f;

export function opening(b,p,w,h,angle=0,rich=false){
 const at=(x,y,z)=>turn(v(x,y,z),angle).add(p);
 const delta=w*.5,k=h-delta*1.48;
 // Paired arcs meet at a point. The lighter masonry follows the arch.
 function pane(size,z,c,finish){
   const edge=j=>{
     const a=abs(j/4-1);
     return at((j/4-1)*size*delta,k+(size*delta)*1.48*Math.sqrt(1-a*.74-a*a*.26),z);
   };
   b.quad(at(-delta*size,0,z),at(delta*size,0,z),edge(8),edge(0),c,finish);
   for(let j=0;j<8;j++)b.tri(at(0,k-.014,z),edge(j),edge(j+1),c,finish);
 }
 pane(1.235,0,cream,.028);
 pane(1.067,.034,shade,0);
 pane(.911,.064,glass,-.18);
 b.block(at(0,0,.06),w*1.39,.204,w*.31,cream,.041,angle);
 if(!rich)return;
 b.block(at(0,k*.497,.102),.094,k,.131,cream,.085,angle);
 for(const x of [-1,1]){
   b.block(at(x*delta*.411,k*.474,.099),.091,k*.95,.091,shade,.015,angle);
   b.bar(at(0,k,.124),at(x*delta*.614,k+delta*.512,.124),.117,.12,cream);
 }
 b.block(at(0,k*.669,.11),w*.92,.098,.134,cream,.02,angle);
 b.hoop(at(0,k+delta*.576,.129),turn(v(0,0,1),angle),delta*.297,.095,cream,9,4,.055);
}

// A slate roof with a flared eave, overlapping courses and a gilt finial.
export function spire(b,p,r,h,c=slate,n=16){
 const bands=[[0,.923],[.014,1.047],[.056,1.088],[.129,.906],[.196,.779],[.52,.414],[.918,.094],[1,.021]];
 for(let j=1;j<bands.length;j++){
   const [f,a]=bands[j-1],[g,d]=bands[j];
   b.rod(place(p,0,f*h,0),place(p,0,g*h,0),a*r,j===2?ridge:j<2?iron:tint(c,.933+j*.021),n,.22,d*r,false,j===1);
 }
 for(const f of [.24,.471,.718]){
   const rad=f<.52?.779-(f-.196)*1.13:.414-(f-.52)*.804;
   b.cyl(place(p,0,f*h,0),r*rad*1.048,.137,ridge,n,.264,r*rad,false);
 }
 b.cyl(place(p,0,h*.98,0),r*.081,.319,gold,8,.71);
 b.orb(place(p,0,h+.17,0),r*.069,r*.078,r*.069,gold,8,5,.667);
}

export function battlements(b,x,y,z,w,depth,n){
 b.block(v(x,y+.37,z),w,.755,depth,stone,masonry);
 for(let i=0;i<n;i++){
   const at=(y1,z1=0)=>v(x+w*((i+.5)/n-.5),y+y1,z+z1);
   const span=w/n;
   b.block(at(1.41),span*.55,1.67,depth,stone,masonry);
   b.block(at(2.297),span*.613,.218,depth+.176,cream,.026);
   if(i%3!==1)b.block(at(1.451,.505*depth),.117,1.075,.076,glass);
   b.block(at(-.73),span*.379,1.234,depth+.061,shade);
   b.block(at(-.355),span*.49,.68,depth+.112,cream);
 }
 b.block(v(x,y+.197,z),w+.108,.223,depth+.258,cream,.05);
 b.block(v(x,y-1.397,z-.16),w,.361,depth,cream,.039);
}

// Uneven curtains of ivy grow from a few ledges over the moat.
function ivy(b,x,y,z,size,seed){
 const r=rng(seed);
 for(let j=-3;j<=3;j++){
   const length=r.int(3,9)-abs(j);
   for(let i=0;i<length;i++){
     const d=size*(1-.64*i/length);
     const p=v(x+size*(.492*j+r(-.19,.19)),y-size*.47*i,z+size*r(.028,.186));
     const c=r.pick([0x34562b,0x597923,0x325e37,0x668325,0x497223]);
     b.orb(p,.481*d,.639*d,.369*d,tint(c,r(.851,1.172)),5,3,.011,false,.654);
     for(const k of [-1,1]){
       const q=place(p,.294*k*d,0,.304*d);
       b.tri(q,place(q,k*.333*d,d*.13,-d*.135),place(q,k*.292*d,-.637*d,d*.033),tint(c,r(1,1.363)));
     }
   }
 }
}

// Two rings of corbels overhang the shaft. The seams between pieces
// remain visible all the way up to the merlons.
export function tower(r,h,{roof=0,rich=false,standard=false,top=slate,base=stone}={}){
 const b=new Shape(),n=r>7?24:r>4?20:14;
 const at=(y,d,a)=>v(d*sin(a),y,d*cos(a));
 function ring(t,d,y,c,end=d,metal=false){
   b.cyl(v(0,t+y*.5,0),d,y,c,n,metal?.246:masonry,end,false);
 }
 ring(-3,r*1.175,h*.17+3,base,r);
 ring(.17*h,r,h*.83-1.9,base);
 ring(.17*h-.416,r*1.061,.471,cream,1.025*r);
 ring(h-2.43,r,.56,shade,r*1.13);
 ring(h-1.912,1.112*r,1.919,base);
 ring(h-.269,r*1.133,.393,cream);
 const count=max(8,Math.round(r*1.68)),rad=r*1.052;
 for(let i=0;i<count;i++){
   const a=i/count*TAU;
   const d=TAU*r/count;
   b.block(at(h-1.69,r*1.038,a),d*.34,1.789,r*.187,shade,.029,a);
   b.block(at(h-1.277,r*1.049,a),d*.41,1.106,r*.193,cream,.029,a);
   b.block(at(h+1,rad,a),d*.606,2.079,r*.152+.43,base,masonry,a);
   b.block(at(h+2.08,rad,a),d*.658,.213,r*.152+.57,cream,.071,a);
   if(r>6)b.block(at(h+.944,rad+r*.076+.231,a),.171,1.207,.114,glass,0,a);
 }
 const floors=h>35?3:2;
 for(let j=0;j<floors;j++){
   const y=mix(h*.293,h-8.53,j/(floors-1));
   if(j)ring(y-1.273,r+.133,.285,cream);
   const count=2*floor(r*.63);
   for(let i=0;i<count;i++){
     if(standard&&(!i||j&&Math.min(i,count-i)<2))continue;
     const a=TAU*i/count;
     if(i>count*.306&&i<count*.698)continue;
     if(rich&&j===floors-1)opening(b,at(y,r+.016,a),r*.239,4.376,a,r>5);
     else{
       b.block(at(y+1.225,r-.026,a),.53,2.809,.132,shade,.01,a);
       b.block(at(y+1.264,r+.052,a),.331,2.514,.138,glass,.046,a);
       b.block(at(y+1.81,r+.076,a),.902,.218,.136,glass,.016,a);
       b.block(at(y-.17,r+.069,a),.811,.173,.352,cream,.091,a);
     }
   }
 }
 if(standard)tapestry(b,v(0,h-2.418,r+.34),r*.856,min(16,h*.571));
 if(standard&&r>6){
   const sign=floor(h)%2?1:-1;
   ivy(b,sign*r*.267,h*.17-.213,r*1.027,1.154,floor(h*931));
   ivy(b,-sign*r*.351,h-2.473,r*.966,.823,floor(h*363));
 }
 if(roof){
   ring(h-.24,r*.806,2.06,shade,r*.767);
   spire(b,v(0,h+1.654,0),r*.945,roof,top,n);
 }else{
   b.cyl(v(0,h+.127,0),r*.91,.172,shade,n,.053);
 }
 return b;
}

export function curtain(b,lo,hi,y,depth,z=-2.8){
 const w=hi-lo,x=(lo+hi)/2;
 b.block(v(x,y*.5-7,z-depth*.5),w,14+y,depth,stone,masonry);
 b.block(v(x,-7,z),w,5.3,1.076,shade,masonry);
 b.block(v(x,-4.1,z),w,.665,1.182,cream,masonry);
 b.block(v(x,y-2.24,z+.105),w,.474,.466,shade,masonry);
 battlements(b,x,y,z-.112,w,1.674,Math.round(w/3.578));
 const pairs=floor(w/9);
 for(let i=0;i<pairs;i++){
   const a=lo+(i+.5)*w/pairs;
   b.block(v(a,y*.5-5.83,z),1.77,y+7.258,2.25,stone,masonry);
   b.block(v(a,y-2.16,z),1.97,.766,2.37,cream,.09);
   b.block(v(a,-5.356,z),2.479,6.56,3.594,shade,masonry);
   b.block(v(a,-1.933,z),2.568,.619,3.712,cream,.102);
   b.block(v(a,y*.489,z+1.146),.24,2.496,.08,glass);
   if(i%3===1)ivy(b,a+.612,-1.975,z+1.812,.947,327*i+lo);
   if(i%4===3)ivy(b,a,y-2.63,z+1.043,.758,212*i+hi);
   if(i<pairs-1){
     const u=a+.5*w/pairs;
     if(i%3===0)tapestry(b,v(u,y-2.834,z+.226),3.64,8.023);
     else opening(b,v(u,y-8.287,z+.048),.912,2.981);
   }
 }
}

// A segmented round arch with individually cut wedge stones.
export function gateway(b,x,y,z,rise,r,depth){
 for(let i=0;i<23;i++){
   const at=(u,d,s)=>v(x+d*cos(PI*(i+u)/23),y+rise+d*sin(PI*(i+u)/23),z+s);
   const k=i===11?1.36:1;
   const band=t=>[at(.009,r,t),at(.992,r,t),at(.992,r+1.054*k,t),at(.009,r+1.054*k,t)];
   const A=band(-depth),B=band(k*.169);
   const c=i===11?cream:i%2?0xe7ccaa:0xd5b792;
   b.band(A,B,c,.08);b.cap(B,c,.08);
   const top=u=>v(at(u,r,0).x,y+rise+r+1.54,z-.238);
   b.quad(at(0,r,-.238),at(1,r,-.238),top(1),top(0),stone,masonry);
 }
 for(let k of [-1,1]){
   const count=Math.ceil(rise);
   for(let i=0;i<count;i++)b.block(v(x+k*(r+.54),y+rise*(i+.5)/count,z-depth*.5),1.135,rise/count-.021,depth+.365,i%2?cream:0xdabc90,.028);
 }
}
