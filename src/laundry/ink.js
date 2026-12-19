import {rng,TAU,sin,cos,min} from '../math.js';

export const ink='#292734',sepia='#553933',paper='#f8e5bf',cream='#fff0ca',
 gold='#f5bf50',red='#b64636',navy='#293f54',blue='#617e8b',teal='#52807e',
 moss='#818451',brown='#9e6144',peach='#df935d',blush='#ca7153';

// Work in the drawing's own units, with the nib following the outline
// twice. The second, finer pass deliberately misses the first a little.
export function press(c,seed=1){
 const r=rng(7781+seed);
 const oval=(x,y,w,h,a=0)=>{
   const q=new Path2D();q.ellipse(x,y,w,h,a,0,TAU);return q;
 };
 const path=q=>typeof q==='string'?new Path2D(q):q;
 function wash(x,y,X,Y,...palette){
   const q=c.createLinearGradient(x,y,X,Y);
   palette.forEach((color,i)=>q.addColorStop(i/(palette.length-1),color));
   return q;
 }
 function line(q,size=2,color=ink,alpha=1){
   c.save();c.lineWidth=size;c.strokeStyle=color;c.globalAlpha*=alpha;c.stroke(path(q));c.restore();
 }
 function clip(q,draw){
   c.save();c.clip(path(q));draw();c.restore();
 }
 function shape(d,fill,size=3,color=ink){
   const q=path(d);
   if(fill){c.fillStyle=fill;c.fill(q)}
   if(size){
     line(q,size,color);
     if(size>2){
       c.save();c.translate(size*r(-.56,.56),size*r(.31,.81));
       line(q,.367*size,color,.73);c.restore();
     }
   }
   return q;
 }
 const ellipse=(x,y,w,h,fill,size=2.6,a=0,color=ink)=>shape(oval(x,y,w,h,a),fill,size,color);
 function strand(x,y,X,Y,size=1.6,color=ink,alpha=1,bend=0){
   const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo((x+X)*.5+bend,(y+Y)*.5-bend,X,Y);
   line(p,size,color,alpha);
 }
 // Parallel, slightly bowed cut lines. Different lengths suggest a
 // soft boundary between the shaded area and the unprinted paper.
 function hatch(q,x,y,w,h,a=.5,gap=5,alpha=.57,curve=2,color=ink){
   clip(q,()=>{
     c.translate(x,y);c.rotate(a);
     const p=new Path2D();
     for(let i=-w/2;i<w/2;i+=gap*r(.82,1.23)){
       const a=i+r(-.77,.77),b=h*r(.306,.519),d=h*r(.4,.59);
       p.moveTo(a,-b);p.quadraticCurveTo(i+curve,0,a+r(-1.1,1.1),d);
     }
     line(p,min(1.46,gap*.301),color,alpha);
   });
 }
 function fur(q,x,y,w,h,count,a,len=18,color=ink){
   clip(q,()=>{
     for(let j=0;j<count;j++){
       const u=r(x,x+w),v=r(y,y+h),d=a+.28*sin(.063*u+.016*v)+r(-.269,.269),l=r(.26,1.34)*len;
       strand(u,v,u+l*cos(d),v+l*sin(d),r(.7,1.72),color,r(.39,.8),r(-.083,.166)*l);
     }
   });
 }
 function flower(x,y,d,color=cream){
   for(let i=0;i<5;i++){
     const a=i*TAU/5;
     ellipse(x+cos(a)*d*.583,y+sin(a)*d*.583,.42*d,.257*d,color,.84,a);
   }
   ellipse(x,y,.271*d,.271*d,gold,.91);
 }
 function eye(x,y,w,h,dx=0,dy=0){
   const q=ellipse(x,y,w,h,cream,2.91);
   hatch(q,x,y-h,w*2,h*.75,.33,3.37,.33);
   const d=min(w,h);
   ellipse(x+dx,y+dy,d*.453,d*.583,ink,1.24);
   ellipse(x+dx-.174*d,y+dy-.337*d,d*.117,d*.142,'#fff6d7',0);
   c.save();c.translate(x,y);c.scale(w/20,h/20);
   line('M-21 -7 Q-6 -32 22 -5',2.72);
   line('M-15 20 Q-3 29 12 21',1.2);
   c.restore();
 }
 function rouge(x,y,w,h){
   c.save();c.globalAlpha*=.618;
   const q=ellipse(x,y,w,h,blush,0);
   hatch(q,x,y,w*2,h*2,.471,4,.557,3,'#923223');c.restore();
 }
 function dots(q,x,y,w,h,step,diameter,color=cream){
   clip(q,()=>{
     for(let i=0;i<h/step;i++)for(let j=0;j<w/step;j++){
       ellipse(x+(j+.5*(i%2))*step,y+i*step,diameter,diameter,color,0);
     }
   });
 }
 function whiskers(x,y,side,length){
   for(let j=0;j<4;j++){
     const p=new Path2D();p.moveTo(x+side*r(0,12),y+7*j);
     p.quadraticCurveTo(x+length*side*.64,y+(j-2)*23,x+length*side*r(.86,1.11),y+(j-1.32)*36);
     line(p,1.75);
   }
 }
 return {c,r,oval,wash,clip,line,shape,ellipse,strand,hatch,fur,flower,eye,rouge,dots,whiskers};
}
