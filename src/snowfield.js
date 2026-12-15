import {T,v,axisY,sin,cos,abs,mix,clamp,min,max,smooth,blend,tint,noise,fbm,floor,ceil} from './math.js';
import {cutSteps,impressions} from './keeper-tracks.js';
import {Shape} from './shape.js';
import {depth,blade,groundLine,shelfSpace} from './drifts.js';

const edge=4.5;
const base=(p,s)=>{const d=max(0,-s,s-432);return p.y*(1-smooth(24,62,d))-smooth(26,97,d)*8.65};
function lip(s,k){
 return .29+.293*(1+sin(s*.227+k*2.121))+.27*cos(s*.521+k)+depth(s)*.428;
}
function ridge(x,w){
 let f=max(0,1-x*x/(w*w));return f*f;
}
export function shelves(seed,s,x){
 const d=abs(x),k=x<0?-1:1;
 const u=noise(s*.017,k*9.32,seed);
 const fold=sin(s*.047+1.159*k)+.86*cos(s*.093-.617*k)+.31*sin(s*.171+k);
 const crest=k<0?10.15+fold*1.93:18.54+fold*2.861;
 const steep=smooth(4.5,crest,d);
 const amt=k<0?3.4+6.4*u+2.6*fold:4.63+10.48*u+2.584*fold;
 const cross=s*.079+d*.234+.96*fold;
 const y=lip(s,k)*(1-steep*.54)
   +max(2.73,amt)*steep*(1-.446*smooth(crest,crest+9+u*12,d))
   +smooth(5,15,d)*(.69*sin(cross)+.17*sin(cross*2.314)+.532*cos(.54*d+.16*s))
   +smooth(15,42,d)*(fbm(s*.028,x*.046,seed+1)*16.2-6.16)
   +smooth(30,96,d)*(.56*max(0,29+13*fold)+19.322*noise(s*.013,d*.011,seed+93))
   +smooth(69,161,d)*(58*noise(s*.007,d*.031,seed+14)+41*(1-abs(.5-noise(s*.021,d*.012,seed+10))*2));
 if(k===1&&d<16)return min(y,1.74+.216*(d-4.5)+max(0,d-10)*1.48);
 if(k===-1&&s>128&&s<229&&d<30){
   const seat=mix(lip(s,k),1.36+.074*sin(s*.55+.76*d),smooth(edge,7.18,d));
   return mix(y,seat,shelfSpace(s)*smooth(30,21,d));
 }
 return y;
}
// Use the local cross-track axis near the rail and gently straighten the
// grid beyond the cut to prevent the outside of a hairpin folding over.
function xyz(f,s,x,h){
 const across=clamp(x,-19,19);
 return v(f.p.x+f.r.x*across+(x-across),base(f.p,s)+h,f.p.z+f.r.z*across);
}
export function onBank(land,s,x,raise=0){
 return xyz(land.route.frame(s),s,x,shelves(land.seed,s,x)+raise);
}
const widths=[edge,5.24,6.05,6.95,7.83,8.92,10.09,11.5,13.15,14.91,17.48,20.3,23.14,27.3,32.1,38.1,45,53,62,74,89,105,124,147,178,217,258,308,381];
function* flanks(land,k){
 const {seed,route}=land;
 const b=new Shape(),xCount=widths.length;
 let row=0,bankOrigin;
 const joins=[];
 const bank=(s)=>{
   if(k<0&&s===155.5)bankOrigin=b.count;
   const f=route.frame(s);
   for(let j=0;j<xCount;j++){
     const x=k*widths[j];
     const h=shelves(seed,s,x),t=fbm(x*.037,s*.034,seed+802);
     const tint=clamp(.89+.171*t+.064*sin(.22*s+.51*x)-.245*smooth(44,113,h));
     b.vert(xyz(f,s,x,h),axisY,blend(0x6291bf,0xf0fbff,tint),.112);
     if(row&&j){
       const u=b.count-1-xCount-1;
       if(j===1&&s>-100&&s<=544){joins.push([s,u]);continue}
       if(k<0&&cutSteps(s,j))continue;
       if(k===1)b.idx.push(u,u+1,u+xCount,u+xCount,u+1,u+xCount+1);
       else b.idx.push(u,u+xCount,u+1,u+xCount,u+xCount+1,u+1);
     }
   }
   row++;
 };
 for(let s=-274;s<-100;s+=6)bank(s);
 for(let s=-100;s<=544;s+=1.75){bank(s);if(row%19===0)yield}
 for(let s=548;s<739;s+=5)bank(s);
 if(k<0)yield* impressions(b,widths,bankOrigin,land.view.tile);
 // The two resolutions meet at a shared horizontal profile. Stitch each
 // subdivision to a real vertex, so no slits open over a curved rail.
 const n=land.view.tile?3:4;
 for(let [s,a] of joins){
   const c=a+xCount,tri=(p,q,w)=>k===1?b.idx.push(p,q,w):b.idx.push(p,w,q);
   let left=a;
   for(let m=1;m<=n;m++){
     const d=s-1.75+m*1.75/n;
     const right=m===n?c:b.vert(xyz(route.frame(d),d,k*edge,lip(d,k)),axisY,0xe8f7ff,.112);
     if(m===2)tri(left,a+1,c+1);
     tri(left,m<2?a+1:c+1,right);
     left=right;
   }
 }
 const mesh=b.mesh(land.view.terrain,land.ground);
 mesh.geometry.computeVertexNormals();
}
const stations=[0,.41,.676,.803,.91,1.043,1.162,1.323,1.504,1.674,1.953,2.267,2.549,2.78,2.974,3.167,3.431,3.691,4.004,4.252,edge];
const line=[...stations.slice(1).reverse().map(x=>-x),...stations];
function deepBed(s,x,churn,edgeH){
 return mix(.385+.209*churn+.225*sin(s*.22+.31*x),edgeH,smooth(1.63,edge,abs(x)));
}
// Continue the snow at valley level underneath the elevated end spans.
// Both ends have the exact profile and vertices of the moving bed.
function apron(land,lo,hi,step){
 const b=new Shape(),n=line.length;
 for(let s=lo;s<=hi;s=s===544?548:s+step){
   const f=land.route.frame(s);
   for(let i=0;i<n;i++){
     const x=line[i],side=x<0?-1:1;
     const churn=noise(s*.912,x*1.313,land.seed),h=deepBed(s,x,churn,lip(s,side));
     let q=b.vert(xyz(f,s,x,h),axisY,blend(0xf1fcff,0x5082a9,.173*(1-churn)),.116);
     if(i&&q>=n)b.idx.push(q-n-1,q-n,q-1,q-1,q-n,q);
   }
 }
 const mesh=b.mesh(land.view.terrain,land.ground);
 mesh.geometry.computeVertexNormals();
}
// Two indexed profiles share the same vertices. A moving, raked dividing
// line peels off the deep bed and leaves compacted berms and wheel flanges.
// Only one narrow band of rows needs to change in a normal frame.
function* cutting(land){
 const {route}=land;
 const step=land.view.tile?1.75/3:1.75/4,n=line.length,start=-100,end=544;
 const rows=ceil((end-start)/step)+1;
 const b=new Shape(),cut=new Float32Array(rows*n);
 const rack=new Float32Array(rows*n);
 for(let i=0;i<rows;i++){
   const s=start+i*step,f=route.frame(s),h=depth(s),g=groundLine(s);
   const shift=.235*sin(.421*s)+.12*sin(.631*s);
   for(let j=0;j<n;j++){
     const x=line[j],k=x<0?-1:1,d=abs(x),q=i*n+j;
     let edgeH=lip(s,k);
     const trough=g*ridge(d-.988,.247),churn=noise(s*.912,x*1.313,land.seed);
     let variation=.67+.22*sin(s*.47+k*1.12)+.11*sin(s*.977-k*.713);
     const fresh=mix(-.192+.843*h+.132*churn+.19*depth(s-.648*x)*ridge(x+.724,3.31)
        +.084*sin(2.12*x+.512*s)+.149*cos(s*.426-x*.587)-.191*trough,edgeH,smooth(1.82,edge,d));
     const bare=-.316+.054*churn-.102*trough+.152*smooth(1.25,2.04,d);
     const pile=(.78+.413*variation+.271*churn+.43*h)*smooth(2.572,3.49+.11*shift,d);
     const cleared=mix(bare+pile,edgeH,smooth(3.61,edge,d));
     // Curl a fresh windrow outward even where the wing meets an existing bank.
     const lipWeight=smooth(3.045,3.504,d)*smooth(edge,3.681,d);
     const after=cleared+lipWeight*max(0,fresh+.13+.159*h-cleared);
     // An airborne train casts a shadow, never a second set of grooves.
     const untouched=deepBed(s,x,churn,edgeH);
     let p=xyz(f,s,x,mix(untouched,fresh,g));
     cut[q]=base(f.p,s)+mix(untouched,after,g);
     rack[q]=s+d*.833+.205*shift;
     const color=blend(0xf1fcff,0x5082a9,.554*trough+.173*(1-churn)+.06*ridge(d-2.66,.49));
     b.vert(p,axisY,color,.086);
     if(i&&j)b.idx.push(q-n-1,q-n,q-1,q-1,q-n,q);
   }
   if(i%67===0)yield;
 }
 const mesh=b.mesh(land.view.terrain,land.ground),geo=mesh.geometry;
 mesh.userData.mobile=true;
 const pos=geo.attributes.position;
 pos.setUsage(T.DynamicDrawUsage);
 geo.computeVertexNormals();
 const normal=geo.attributes.normal;
 normal.setUsage(T.DynamicDrawUsage);
 const raw=pos.array,nn=normal.array;
 const intact=new Float32Array(rows*n),fine=nn.slice();
 for(let q=0;q<cut.length;q++){intact[q]=raw[q*3+1];raw[q*3+1]=cut[q]}
 geo.computeVertexNormals();
 const scraped=nn.slice();
 for(let q=0;q<cut.length;q++)raw[q*3+1]=intact[q];
 nn.set(fine);
 let prior=start-10;
 land.updaters.push(({s})=>{
   // Don't rasterize the spent trench, or buried track
   // behind the fog bank. Keep the full cross section for the moving shadow.
   const front=clamp(floor((s-start-44)/step),0,rows-1);
   const back=clamp(ceil((s-start+247)/step),front,rows-1);
   geo.setDrawRange(front*(n-1)*6,(back-front)*(n-1)*6);
   const nose=s+blade;
   if(nose===prior)return;
   const first=clamp(floor((min(nose,prior)-start-6)/step),0,rows);
   const last=clamp(ceil((max(nose,prior)-start+1)/step),0,rows);
   prior=nose;
   if(first===last)return;
   for(let q=first*n;q<last*n;q++){
     const w=smooth(-.143,.928,nose-rack[q]);
     let m=q*3;
     raw[m+1]=mix(intact[q],cut[q],w);
     for(let j=m;j<m+3;j++)nn[j]=mix(fine[j],scraped[j],w);
   }
   for(let attr of [pos,normal]){
     attr.clearUpdateRanges();
     attr.addUpdateRange(first*n*3,(last-first)*n*3);
     attr.needsUpdate=true;
   }
 });
}
export function* snowfield(land){
 yield* flanks(land,-1);yield;
 yield* flanks(land,1);yield;
 apron(land,-274,-100,6);
 apron(land,544,738,5);yield;
 yield* cutting(land);
}
