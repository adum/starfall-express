import {T,v,place,lerp,axisY,PI,sin,cos,rng,smooth,min} from '../math.js';
import {illustration} from './frontispiece.js';
import {Shape} from '../shape.js';
import {mahogany,brass,gold,vellum,paper,ruby,peacock,midnight} from './kit.js';

// Local X runs from the hinge to the deckled edge. Local Z runs along
// the binding toward the reader. A cover, a fan of leaves, and a separate
// curved printed sheet let even the oversized exhibits read as books.
const length=1.836,depth=1.302;
function curve(u){
 return .249+.28*sin(2.564*u)+.075*u;
}
export function openBook(c=peacock,illumination=0,side=0){
 const b=new Shape(),r=rng(c+47);
 if(side>=0)b.rod(v(0,.159,-1.434),v(0,.159,1.434),.175,c,12,.295);
 for(const k of [-1,1]){
   if(side&&k!==side)continue;
   const at=(u,z,dy=0)=>v(k*length*u,curve(u)+dy,z);
   const base=(x,z,h=0)=>v(x*k,.094+.087*x+h,z);
   b.bar(base(.0,0),base(1.964,0),2.873,.148,c,.226);
   for(const z of [-1.348,1.347])b.bar(base(0,z,.081),base(1.991,z,.081),.084,.053,gold,.56);
   for(let j=0;j<12;j++){
     const a=j/12,d=(j+1)/12;
     b.quad(at(a,-depth),at(a,depth),at(d,depth),at(d,-depth),paper,-.14);
     for(const side of [-1,1]){
       const pt=(t,h)=>lerp(base(t*length,depth*side,.064),at(t,depth*side),h);
       for(let h=0;h<4;h++){
         b.quad(pt(a,h/4),pt(d,h/4),pt(d,(h+1)/4),pt(a,(h+1)/4),
           h%2?0xd99a54:0xffce80,-.112);
       }
     }
   }
   b.quad(base(length,-depth,.055),at(1,-depth),at(1,depth),base(length,depth,.055),vellum,-.086);
   // Ruling follows the surface so it stays attached around the gutter.
   const line=(u,d,z,w,c,fin=.08)=>{
     const n=1+Math.floor((d-u)*9);
     for(let i=0;i<n;i++){
       const l=u+(d-u)*i/n,h=u+(d-u)*(i+1)/n;
       b.quad(at(l,z,.016),at(l,z+w,.016),at(h,z+w,.016),at(h,z,.016),c,fin);
     }
   };
   for(const z of [-1.143,1.126])line(.078,.926,z,.027,brass);
   for(const x of [.073,.915])b.bar(at(x,-1.125,.017),at(x,1.147,.017),.031,.014,brass,.419);
   if(illumination===3&&k>0){
     illustration(b,k,(u,z,y)=>at(u,z,.55*y));
     continue;
   }
   const col=illumination===1?midnight:ruby;
   line(.238,.774,-.947,.08,col);
   for(let i=0;i<12;i++){
     const z=i*.147-.706;
     if(illumination&&illumination!==3&&i>=2&&i<9)continue;
     line(.148,r(.532,.864),z,.041,mahogany);
   }
   if(illumination&&illumination!==3){
     const p=at(.505,.047,.04);
     b.hoop(p,axisY,.493,.029,illumination===1?brass:peacock,26,4,.371);
     for(let j=0;j<8;j++){
       const a=j*PI/4;
       b.rod(p,place(p,.44*sin(a),0,.44*cos(a)),.017,col,4,.25);
     }
     b.orb(p,.184,.044,.184,col,10,5,.349);
   }
 }
 if(side<0||illumination===3)return b;
 // Silk bookmark and the little gold weight at its tip.
 b.quad(v(.415,.482,.246),v(.519,.512,.246),v(.526,.506,1.405),v(.421,.482,1.405),ruby,.057);
 b.quad(v(.526,.506,1.405),v(.421,.482,1.405),v(.404,-.096,1.469),v(.514,-.097,1.469),ruby,.127);
 b.cyl(v(.458,-.113,1.469),.097,.142,gold,7,.451,.043);
 return b;
}

export function leaf(flat=false){
 const b=new Shape(),n=12;
 const at=(u,z,dy=0)=>v(length*u,(flat?0:.236*sin(u*PI)+.095*u)+dy,z);
 for(let j=0;j<n;j++){
   const a=j/n,d=(j+1)/n;
   b.quad(at(a,-depth),at(a,depth),at(d,depth),at(d,-depth),paper,-.23);
   if(j<1||j>10)continue;
   for(let i=0;i<10;i++){
     const z=i*.199-1.067;
     if(i%4===3&&j>6)continue;
     b.quad(at(a,z,.009),at(a,z+.043,.009),at(d,z+.043,.009),at(d,z,.009),i===0?ruby:mahogany);
   }
 }
 return b;
}

// A turn begins and ends with the sheet settled into the page block.
// The curve deepens as the outer edge rises.
export function turnPage(cast,sheet,root,phase){
 const t=smooth(.065,.913,phase);
 const curl=sin(t*PI);
 cast.stamp(sheet,root,v(0,.227+.043*curl,0),0,v(1-.08*curl,.244+1.122*curl,1),.022*curl,PI*t);
}

// The keeper turns one double-sided leaf. Its reverse carries the
// locomotive, so the turn reveals the complete title spread. Deform
// the ink and the paper together, always starting from flat coordinates.
export function titleLeaf(cast){
 const b=leaf(true);
 illustration(b,-1,(u,z,dy)=>v(length*u,-.638*dy,z));
 const g=b.geometry(),p=g.attributes.position;
 p.setUsage(T.DynamicDrawUsage);
 const sheet=cast.piece(g,1,false);
 const coords=p.array.slice();
 let previous=-1;
 return (book,t)=>{
   const angle=PI*t;
   if(t!==previous){
     const bend=sin(angle),side=cos(angle);
     for(let i=0;i<p.count;i++){
       const x=coords[3*i],z=coords[3*i+2],u=x/length;
       const edge=(side>0?.201:.078)*min(1,6*u);
       const bow=side*(curve(u)-curve(0)+edge)+bend*(.314*sin(PI*u)+.085*z*u);
       p.setXYZ(i,x*(1-.046*bend),coords[3*i+1]+bow,z);
     }
     p.needsUpdate=true;
     previous=t;
   }
   cast.stamp(sheet,book,v(0,curve(0)+.013),0,1,0,angle);
 };
}
