import {v,floor,max,min,sqrt,abs,sin,cos,TAU,mix,blend,tint,rng,smooth,windowed,clamp,noise,fbm} from './math.js';
import {Shape} from './shape.js';
import {boundary,terraces} from './moon-terraces.js';
import {apron,pit,bench,rim,pads,gardens} from './moon-plan.js';

// The inner basin has been graded for the base. Outside, overlapping
// impact bowls and scarps run all the way to the mountains on the limb.
const impacts=[
 [-56,16,25],[39,6,23],[-21,-34,9],[-29,55,12],[61,57,13],[-94,88,14],
 [-65,342,26],[-19,402,8],[31,458,14],[81,520,56],[-65,547,31],
 [-28,-15,6],[14,-4,4.7],[-24,21,5.6],[5,33,6.2],[-43,58,4.1],
 [32,79,8.2],[-58,85,7.8],[20,115,3.7],[36,137,4.9],
 [-12,165,4.7],[1,185,3.6],[-31,294,7.7],[-15,300,4.8],
 [-20,335,7.6],[-38,375,6.4],[-89,447,9.1],[9,432,5.8]
];
const rimWidth=1.57;
function impactField(){
 const random=rng(518674),bins=new Map();
 const key=(x,d)=>floor(x/64)+floor(d/64)*128;
 const add=(x,d,r)=>{
   const extent=r*rimWidth;
   for(let i=floor((x-extent)/64);i<=floor((x+extent)/64);i++){
     for(let j=floor((d-extent)/64);j<=floor((d+extent)/64);j++){
       const k=i+j*128;
       if(!bins.has(k))bins.set(k,[]);
       bins.get(k).push({x,d,r});
     }
   }
 };
 for(const [x,d,r] of impacts)add(x,d,r);
 for(let i=0;i<750;i++){
   const x=random(-577,577),d=random(-160,893),r=3.2+random()**3*49;
   if(d+r> -63&&d-r<520&&abs(x)<143+r)continue;
   add(x,d,r);
 }
 return (x,d)=>bins.get(key(x,d));
}
const nearby=impactField();
export function regolith(x,d){
 const outer=max(abs(x)-127,-d-67,d-485);
 const relief=smooth(-9,78,outer);
 const offsite=smooth(-26,140,outer);
 const peak=smooth(43,303,outer);
 const detail=noise(.156*x,.156*d,314)-.5;
 const grain=fbm(.033*x,.033*d,186)-.473;
 const albedo=fbm(.012*x,.012*d,31);
 let h=grain*(1.12+19*relief)+detail*.187;
 if(outer>30){
   const fold=fbm(.0058*x+.009*grain,.0062*d,789);
   const crest=1.-2*abs(.51-fbm(.009*x,.008*d,281));
   h+=offsite*(8.15*(albedo-.46)+8.68*grain)+peak*(10.4+72*fold*fold+17*crest**4);
   h-=.000187*max(0,outer-297)**2;
 }
 let ray=0,impact=0;
 const list=nearby(x,d);
 if(list)for(const region of list){
   const {x:a,d:b,r}=region;
   const dist=sqrt((x-a)**2+(d-b)**2);
   if(dist>rimWidth*r)continue;
   const u=dist/r+grain*.104+.024*detail;
   impact=max(impact,smooth(1.57,1.17,u));
   const bowl=1-smooth(.24,.99,u),lip=1-smooth(0,.39,abs(u-.98));
   const ejecta=smooth(.88,1.03,u)*smooth(rimWidth,1,u);
   h+=r*(-.254*bowl+.105*lip+.037*ejecta);
   if(r>31)h+=.09*r*smooth(.3,0,u);
   ray+=.221*lip-.23*bowl+ejecta*(.159+.065*sin(37*Math.atan2(x-a,d-b)));
 }
 const cut=abs(x-pit.x)<86&&abs(d-pit.d)<86?bench(rim(x,d)):0;
 // Level the transport spine and leave the two ends rougher.
 const north=windowed(23,66,465,516,d);
 const graded=max(smooth(34,14,abs(x)),north*smooth(136,114,abs(x)));
 const level=mix(h,h*.24,graded*(1-impact));
 const y=apron+level+cut;
 const c=clamp(.513+1.272*(albedo-.47)+.423*grain+.338*detail+ray);
 let color=blend(0x4f4d59,0xbdb9ad,c);
 if(cut<-.3){
   const vein=noise(x*.135,d*.135,113);
   color=blend(color,blend(0x3a3c54,0x95887b,vein),.284+.488*clamp(-cut/27));
 }
 return {y,color,ray};
}
function sampling(start,end,step){
 const extra=[];
 for(let d=step;d<778;d+=step+.059*d)extra.push(d);
 const fine=Array.from({length:1+Math.round((end-start)/step)},(_,i)=>start+i*step);
 return [...extra.slice().reverse().map(d=>start-d),...fine,...extra.map(d=>end+d)];
}

// Every strip uses the same spacing on its boundary. Normals come from
// the height samples on both sides, even at the edge of a draw batch.
export function* lunarGround(land){
 // Resolve wheel tracks and the crater rims near the line. Past the
 // aprons a coarser grid carries the distant relief out to the horizon.
 const xs=sampling(-72,81,1.5),ds=sampling(-60,495,1.5);
 const w=xs.length,h=ds.length;
 const {edge,inside}=boundary(xs,ds);
 const heights=new Float32Array(w*h),colors=new Uint32Array(w*h);
 for(let j=0;j<h;j++){
   for(let i=0;i<w;i++){
     const k=i+j*w,{y,color}=regolith(xs[i],ds[j]);
     heights[k]=y;colors[k]=color;
   }
   if(j%9===8)yield;
 }
 yield* terraces(land,edge,regolith);
 const span=74;
 for(let start=0;start<h-1;start+=span)for(let col=0;col<w-1;col+=span){
   const end=min(h-1,start+span),last=min(w-1,col+span);
   const b=new Shape(),row=last-col+1;
   for(let j=start;j<=end;j++){
     const back=max(0,j-1),ahead=min(h-1,j+1);
     for(let i=col;i<=last;i++){
       const left=max(i-1,0),right=min(i+1,w-1),k=i+j*w;
       const dx=(heights[j*w+right]-heights[j*w+left])/(xs[right]-xs[left]);
       const dd=(heights[i+ahead*w]-heights[i+back*w])/(ds[ahead]-ds[back]);
       const index=b.vert(v(xs[i],heights[k],-ds[j]),v(-dx,1,dd).normalize(),colors[k]);
       if(j>start&&i>col&&!inside(i,j))b.idx.push(index-row-1,index-row,index,index,index-1,index-row-1);
     }
   }
   if(!b.idx.length)continue;
   const mesh=b.mesh(land.view.terrain,land.ground);
   mesh.geometry.computeBoundingBox();
   mesh.select=frustum=>{mesh.visible=frustum.intersectsBox(mesh.geometry.boundingBox)};
   yield;
 }
}

function basalt(i){
 const r=rng(4279+i*1237),b=new Shape(),hue=r.pick([0x686776,0x8b8992,0x4d4b5a,0x827b74,0x605960]);
 const n=r.int(5,8),foot=[],edge=[],crown=[];
 for(let k=0;k<n;k++){
   const a=(k+r(-.21,.21))*TAU/n;
   const x=cos(a)*r(.73,1.19),z=-sin(a)*r(.76,1.21),w=r(.43,.71);
   foot.push(v(x*.83,-.48,z*.84));
   edge.push(v(x,r(-.08,.36),z));
   crown.push(v(.14+x*w,r(.4,.87),z*w));
 }
 for(let k=0;k<n;k++){
   const j=(k+1)%n;
   b.quad(foot[k],foot[j],edge[j],edge[k],tint(hue,.632));
   b.tri(edge[k],edge[j],crown[k],tint(hue,r(.823,1.18)));
   b.tri(edge[j],crown[j],crown[k],tint(hue,r(.876,1.16)));
   b.tri(crown[k],crown[j],v(.19,.759,-.04),tint(hue,r(.92,1.128)));
 }
 return b;
}

// Coarse basalt in fans around old impacts. Small nearby fragments and
// larger distant outcrops have separate clipping distances.
export function* ejecta(land){
 const r=rng(land.seed+7313),cleared=[...pads,...gardens];
 const chip=(x,d,w)=>{
   const i=r.int(0,6),small=w<.32;
   const geometry=land.model('basalt'+i+small,()=>basalt(i));
   geometry.userData.cull=[0,small?117:391];
   const {y}=regolith(x,d);
   land.props.put(geometry,v(x,y,-d),v(w,w*r(.54,1.48),w*r(.64,1.33)),r(0,TAU),r(-.38,.38));
 };
 const safe=(x,d,w)=>!cleared.some(site=>(x-site.x)**2+(d-site.d)**2<(site.r+w+1)**2);
 for(let i=0;i<757;i++){
   let x,d,w;
   if(i<impacts.length*8){
     const [a,b,l]=impacts[i%impacts.length],u=r(0,TAU),f=l*r(.85,1.65);
     x=a+f*cos(u);d=b+f*sin(u);w=r(.09,.58);
   }else{
     x=r(-191,191);d=r(-81,633);
     w=r(.14,.77)+smooth(95,188,abs(x))*r(.4,4.76);
   }
   if(i%54===0)yield;
   if(!safe(x,d,w))continue;
   const at=land.route.atZ(-d),offset=abs(x-at.x);
   if(offset<3.6||offset<32&&d>67&&d<277)continue;
   if(rim(x,d)<pit.r+4)continue;
   const size=w*min(1,offset*.046);
   chip(x,d,size);
   for(let j=0;j<7;j++){
     const s=r(0,TAU),range=r(1,12)*max(.42,size);
     chip(x+cos(s)*range,d+sin(s)*range,size*r(.08,.74));
   }
 }
}
