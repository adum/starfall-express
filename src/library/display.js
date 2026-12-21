import {v,place,PI,TAU,sin,cos,lerp} from '../math.js';
import {Shape} from '../shape.js';
import {disc,brass,gold,lightGold,mahogany,oak,ruby,target} from './kit.js';
import {openBook} from './pages.js';

function dais(c){
 const b=new Shape();
 disc(b,v(0,.019,0),1.925,1.638,0x211124);
 b.cyl(v(0,.085),1.832,.168,oak,28,.227,1.792);
 b.cyl(v(0,.181),1.658,.065,gold,28,.511);
 b.cyl(v(0,.361),1.607,.372,c,28,.246);
 b.cyl(v(0,.556),1.826,.066,brass,28,.47);
 b.cyl(v(0,.646),1.872,.125,mahogany,28,.356);
 b.cyl(v(0,.711),1.876,.034,gold,28,.536);
 for(let i=0;i<28;i++){
   const a=TAU*i/28;
   const p=v(1.597*sin(a),.355,1.597*cos(a));
   b.cyl(p,.039,.331,brass,6,.569);
   b.orb(place(p,0,0,0),.066,.067,.067,lightGold,6,4,-.39);
 }
 return b;
}

export function velvet(land,a,r,c=ruby,scale=1){
 const post=land.model('post',()=>{
   const b=new Shape();
   b.cyl(v(0,.12),.321,.242,gold,12,.46,.181);
   b.cyl(v(0,.724),.071,1.216,brass,9,.528);
   b.orb(v(0,1.43),.204,.204,.204,gold,10,6,.61);
   return b;
 });
 let last;
 const b=new Shape();
 for(let i=-3;i<=3;i++){
   const angle=i*PI/6.4;
   const p=a.at(r*sin(angle),.057,r*cos(angle));
   land.props.put(post,p,scale);
   p.y+=1.342*scale;
   if(last){
     let prev=last;
     for(let j=1;j<=9;j++){
       const t=j/9,q=lerp(last,p,t);
       q.y-=scale*1.358*t*(1-t);
       b.rod(prev,q,.084*scale,c,6,.112,.084*scale,true,false);
       prev=q;
     }
   }
   last=p;
 }
 const g=b.geometry();
 g.userData.cull=[0,89];land.props.put(g,v());
}

export function exhibit(land,a,size,c,style=0){
 const p=a.p,yaw=a.yaw;
 land.put('pedestal'+c,()=>dais(c),p,size,yaw);
 land.shade(a.at(0,.042),yaw,2.721*size,2.642*size,.86);
 if(style){
   const book=land.model('exhibit'+style,()=>openBook(c,style));
   land.props.put(book,a.at(0,.721*size),size,yaw,0,.104);
 }
 const hit=target(land,1.313*size);
 land.cast.callbacks.push(({s})=>{
   if(s>a.s-48&&s<a.s+12)hit(a.at(0,2.381*size));
 });
}
