import {T,v,axisY,axisZ,axisX,rng,sin,cos,tint} from '../math.js';
import {Shape,Instances} from '../shape.js';
import {story,overhead,covers,cedar,wood,oak,mahogany,ink,brass,gold} from './kit.js';

const shelf=1.226,base=.477,width=8;

// A real spine, side boards and a page block for every book. Invisible
// bottoms and backs are omitted. The array carries local UVs and a stamp
// number to the gold tooling shader across all the instanced copies.
function volumes(seed){
 const r=rng(seed),b=new Shape(),tool=[];
 function face(a,d,e,f,c,code,normal){
   b.quad(a,d,e,f,c,0,normal);
   tool.push(0,0,code,1,0,code,1,1,code,0,1,code);
 }
 function book(x,y,w,h,lean,c,flat=false){
   const z=r(-.147,.101),pt=(u,t,depth=0)=>v(x+u+lean*t,y+t,z+depth);
   const a=pt(0,0),d=pt(w,0),e=pt(w,h),f=pt(0,h);
   const left=pt(0,0,-.772),right=pt(w,0,-.772),top=pt(0,h,-.772),end=pt(w,h,-.772);
   const style=r(0,8);
   if(flat)face(d,e,f,a,c,style,axisZ);
   else face(a,d,e,f,c,style,axisZ);
   face(left,a,f,top,c,flat?-1:-2,axisX);
   face(d,right,end,e,c,flat?-1:-2,axisX);
   face(f,e,end,top,c,flat?-2:-1,axisY);
 }
 for(let j=0;j<8;j++){
   const y=base+shelf*j;
   let x=-3.76,limit=3.76;
   // Matching volumes of an encyclopaedia, the occasional flat stack
   // or two dropped into a gap, then mismatched heights at the bookend.
   const leather=r.pick(covers),set=r.int(1,9),serial=r(.234,.418);
   if(r()<.39){
     const l=r(.95,1.288);
     let h=0;
     for(let j=0;j<4;j++){
       const dy=r(.151,.237);
       book(x+r(0,.082),y+h,l-r(.08,.22),dy,0,r.pick(covers),true);
       h+=dy+.01;
     }
     x+=l;
   }
   let i=0;
   const slant=r(.15,.28),lean=r()<.735;
   while(x<limit-.157&&i<42){
     const matching=i<set;
     let w=matching?serial:r(.169,.489);
     const end=limit-x;
     const angle=lean&&end<1.74?-slant:0;
     if(angle&&i>0&&x-w<limit-1.74)x+=slant;
     if(limit-x<.135)break;
     if(limit-x-w<.133)w=limit-x;
     const h=matching?1.027:r(.714,1.105);
     book(x,y,w-.013,h,angle,tint(matching?leather:r.pick(covers),r(.803,1.182)));
     x+=w;i++;
   }
 }
 const g=b.geometry();
 g.setAttribute('tool',new T.Float32BufferAttribute(tool,3));
 // At this distance a projecting page block covers less than a pixel.
 // Keep the original spine vertices, stamp coordinates and binding colour.
 const far=new T.BufferGeometry();
 for(const name of ['position','normal','ink','tool'])far.setAttribute(name,g.getAttribute(name));
 const faces=[];
 for(let i=0;i<b.count;i+=16)faces.push(i,i+1,i+2,i,i+2,i+3);
 far.setIndex(faces);
 return detail(g,far);
}

function detail(near,far){
 const cut=Shape.tile?36:64;
 near.userData.cull=[0,cut];
 far.userData.cull=[cut,197];
 far.boundingSphere=near.boundingSphere.clone();
 return [overhead(near),overhead(far)];
}

function cabinet(){
 const b=new Shape();
 b.block(v(0,story*.5,-.96),8.09,story,1.116,ink);
 for(let j=0;j<9;j++){
   const y=base+shelf*j;
   b.block(v(0,y-.066,-.349),width,.132,1.092,j%2?oak:mahogany,.24);
   b.block(v(0,y-.031,.208),width,.057,.078,j===0||j===8?brass:wood,.322);
 }
 for(const sign of [-1,1]){
   const x=sign*(width*.5-.097);
   b.block(v(x,story*.5,-.31),.294,story,1.298,oak,.183);
   b.block(v(x,story*.5,.366),.142,story,.128,cedar,.207);
   b.block(v(x,story*.5,.438),.061,story,.036,brass,.453);
   for(const y of [.44,story-.46])b.block(v(x,y,.217),.443,.425,.547,brass,.46);
 }
 b.block(v(0,.187,-.297),width,.391,1.69,mahogany,.198);
 b.block(v(0,.41,.54),width,.109,.122,brass,.44);
 b.block(v(0,story-.175,-.451),width,.367,1.691,cedar,.22);
 b.block(v(0,story-.112,.412),width,.083,.112,gold,.446);
 const simple=new Shape();
 simple.block(v(0,story*.5,-.96),8.09,story,1.116,ink);
 function lip(x,y,w,h,z,c){
   simple.quad(v(x-w*.5,y,z),v(x+w*.5,y,z),v(x+w*.5,y+h,z),v(x-w*.5,y+h,z),c,.18,axisZ);
 }
 for(let j=0;j<9;j++){
   const y=base+shelf*j;
   lip(0,y-.133,width,.139,.196,oak);
   lip(0,y-.063,width,.059,.223,wood);
 }
 for(const sign of [-1,1]){
   const x=sign*(width*.5-.097);
   lip(x,0,.308,story,.346,oak);
   lip(x,0,.086,story,.445,brass);
 }
 lip(0,0,width,.422,.42,mahogany);
 lip(0,.391,width,.091,.55,brass);
 lip(0,story-.309,width,.31,.376,cedar);
 lip(0,story-.112,width,.09,.419,gold);
 return detail(b.geometry(),simple.geometry());
}

// Keep shelves of books in their own pool. They never obscure a light
// source in the aisle, so can be skipped in both shadow passes.
export function* bindery(land){
 const pool=new Instances(land.ground,land.view.libraryFX.bindings);
 const frame=cabinet(),sets=[],r=rng(land.seed+1537);
 const count=Shape.tile?5:11;
 for(let i=0;i<count;i++){sets.push(volumes(land.seed+471*i));yield}
 land.shelve=(p,yaw,w=width,h=story,depth=1)=>{
   const size=v(w/width,h/story,depth);
   for(const g of frame)land.props.put(g,p,size,yaw);
   for(const g of r.pick(sets))pool.put(g,p,size,yaw);
 };
 land.bindings=pool;
}

// A hand bound folio, lying on a desk. Its spine faces the visitor.
export function closed(b,p,w,h,d,c,a=0){
 const pt=(x,y,z)=>v(p.x+x*cos(a)+z*sin(a),p.y+y,p.z+z*cos(a)-x*sin(a));
 const edge=h*.139;
 b.block(pt(0,h*.5,0),w*.952,h*.844,d*.934,0xeaba7c,.144,a);
 for(const y of [edge*.5,h-edge*.5])b.block(pt(0,y,0),w,edge,d,c,.218,a);
 b.rod(pt(-w*.5,h*.5,d*.456),pt(w*.5,h*.5,d*.456),h*.513,c,8,.352);
 for(const k of [-.41,-.32,.32,.41])
   b.rod(pt(w*k-.028,h*.5,d*.456),pt(w*k+.028,h*.5,d*.456),h*.558,gold,7,.492);
 b.block(pt(0,h*.5,d*.466+h*.487),w*.36,h*.157,.024,gold,.441,a);
}

export function pile(seed,count=7){
 const b=new Shape(),r=rng(seed);
 let y=0;
 for(let i=0;i<count;i++){
   const size=r(1.69,2.56),h=r(.243,.494);
   closed(b,v(r(-.139,.139),y,r(-.16,.16)),size,h,size*.809,r.pick(covers),r(-.343,.381));
   y+=h;
 }
 return b;
}
