import {T,v,place,turn,TAU,cos,sin,tint} from './math.js';
import {Shape} from './shape.js';

export const wine=0xab1131,red=0xe42033,blue=0x0851a4,azure=0x0989cb;
export const gold=0xf6ac23,silk=0xffeca6,oak=0x824426,iron=0x283142;

// A little rampant lion, cut as separate pieces of gold cloth. Coordinates
// are fractions of the device, so the same arms fit pennants and shields.
function lion(b,p,c){
 function fan(x,y,outline){
   for(let i=0;i<outline.length;i+=2){
     const j=(i+2)%outline.length;
     b.tri(p(x,y),p(outline[i],outline[i+1]),p(outline[j],outline[j+1]),c,-.32);
   }
 }
 fan(.08,.05,[-.15,-.31,.1,-.32,.25,-.23,.21,-.08,.19,.1,.12,.27,-.19,.32,-.28,.2,-.16,.11,-.1,.01,-.15,-.2]);
 fan(-.12,.324,[-.3,.15,-.45,.27,-.46,.39,-.22,.417,-.25,.53,-.09,.46,.081,.53,.05,.38,.21,.21,.09,.23,.087,.09,-.09,.17]);
 fan(-.33,.056,[-.03,-.04,-.36,-.02,-.51,.16,-.595,.19,-.54,.245,-.429,.2,-.297,.109,-.118,.145]);
 fan(-.31,-.104,[-.18,-.022,-.43,-.083,-.55,-.008,-.61,-.09,-.429,-.21,-.12,-.135]);
 fan(-.092,-.31,[.121,-.199,-.16,-.209,-.26,-.417,-.375,-.404,-.433,-.527,-.17,-.52,-.07,-.373]);
 fan(.275,-.303,[.06,-.248,.123,-.132,.32,-.242,.349,-.436,.51,-.451,.48,-.526,.225,-.49,.19,-.345]);
 const tail=[[.135,-.167],[.36,-.097],[.43,.083],[.315,.291],[.402,.427],[.542,.35],[.502,.218]];
 for(let i=1;i<tail.length;i++){
   const [x,y]=tail[i-1],[u,w]=tail[i];
   b.quad(p(x-.037,y-.025),p(x+.037,y+.025),p(u+.037,w+.025),p(u-.037,w-.025),c,-.31);
 }
 fan(.494,.234,[.393,.109,.4,.251,.501,.313,.608,.231,.587,.083,.502,.129]);
}

export function device(b,p,royal=true){
 if(royal)lion(b,p,silk);
 else{
   // A silver eight-pointed star on the besiegers' blue field.
   const ray=i=>{const a=i*TAU/16,k=i%2?.217:i%4?.406:.582;return p(sin(a)*k,cos(a)*k)};
   for(let i=0;i<16;i++)b.tri(p(0,0),ray(i),ray(i+1),i%2?gold:0xfff5d1,-.33);
 }
}

export function tapestry(b,base,w,h,angle=0,royal=true){
 const color=royal?red:blue;
 const at=(x,y,z=0)=>turn(v(w*x,h*y,z+w*.033*cos(16*x)),angle).add(base);
 b.rod(at(-.65,.008,.077),at(.65,.008,.077),w*.029,iron,7,.41);
 for(const k of [-1,1])b.orb(at(k*.689,.008,.08),w*.054,w*.054,w*.054,gold,8,5,.54);
 for(let layer=0;layer<2;layer++)for(let i=0;i<10;i++){
   const p=(j,end)=>{
     const x=(.5-layer*.039)*(j/5-1);
     const y=end?-.993+.224*Math.abs(x)*2+.031*layer:-.016*layer;
     return at(x,y,w*.009*layer);
   };
   b.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),layer?tint(color,.88+.079*cos(i*1.59)):gold,-.164);
 }
 device(b,(x,y)=>at(x*.674,-.393+y*.642*w/h,w*.081),royal);
 for(const k of [-1,0,1]){
   const y=-.713+.053*Math.abs(k);
   b.quad(at(k*.208,y+.033,.06*w),at(k*.208-.036,y,.06*w),at(k*.208,y-.033,.06*w),at(k*.208+.036,y,.06*w),gold,-.214);
 }
}

// One dynamic buffer for every cloth in the field. Each free edge trails
// the point before it and the vertices at the hoist stay fixed.
export function banners(land,parent){
 const cloth=new Shape(),poles=new Shape(),list=[];
 function plant(x,y,z,height,width,royal=true,angle=-.248){
   const p=v(x,y,z),top=place(p,0,height,0);
   poles.rod(p,top,.052+width*.009,oak,7,.21,.042+.006*width);
   poles.cyl(top,.085+.016*width,.414+width*.047,gold,6,.57,.001);
   poles.orb(place(top,0,-.102,0),.11+.007*width,.11+.007*width,.11+.007*width,iron,6,4,.35);
   const start=cloth.count;
   const h=width*(width>5?.513:.454);
   const pennant=width<7.3;
   const george=!pennant&&royal&&Math.abs(z)>12&&x>0;
   const color=george?0xfff8e9:royal?red:azure,trim=george?0xffefc2:royal?gold:silk;
   const coord=(i,j)=>{
     const a=i/12,b=j/6;
     const k=pennant?.97-.9*a:!george&&a>.7?1-(a-.7)*.61:1;
     return v(width*a,-h*(.5+(b-.5)*k),0);
   };
   for(let i=0;i<12;i++)for(let j=0;j<6;j++){
     if(!pennant&&!george&&i>=10+Math.abs(j-2.5))continue;
     const edge=george?i===0:j===0||j===5||i===0;
     cloth.quad(coord(i,j),coord(i+1,j),coord(i+1,j+1),coord(i,j+1),edge?trim:color,-.271);
   }
   if(george){
     // St George's cross over the chapel, the royal lions over the keep.
     const point=(x,y)=>v(width*x,-h*y,.031);
     for(let i=0;i<12;i++)cloth.quad(point(i/12,.399),point((i+1)/12,.399),point((i+1)/12,.601),point(i/12,.601),red,-.243);
     for(const x of [.447,.5])cloth.quad(point(x,0),point(x+.053,0),point(x+.053,1),point(x,1),red,-.243);
   }else if(!pennant)device(cloth,(x,y)=>v(width*(.418+x*.415),h*(y*.587-.5),.056),royal);
   list.push({start,end:cloth.count,x,y:y+height-.184,z,w:width,angle});
 }
 function fly(){
   const mesh=cloth.mesh(land.view.surface,parent);
   mesh.userData.mobile=true;mesh.frustumCulled=false;
   poles.mesh(land.view.surface,parent);
   const pos=mesh.geometry.attributes.position;
   pos.setUsage(T.DynamicDrawUsage);
   const rest=cloth.pos;
   // Bend the heraldry with the same twelve folds as the cloth. Between
   // seams interpolate the deformation so the charges keep their shape.
   const folds=Array.from({length:13},()=>v());
   return (t,fanfare,wind)=>{
     for(const {start,end,x,y,z,w,angle} of list){
       const a=angle+.129*sin(x*.078+t*1.58)+fanfare*.226;
       const ca=cos(a),sa=sin(a),phase=.871*x+z-t*5.25*wind;
       for(let j=0;j<=12;j++){
         const u=j/12;
         folds[j].set(w*u*(.931+.024*sin(phase+6*u)),w*u*(.057*sin(phase*.677+4*u)+.146*fanfare-.067),
           w*Math.min(1,3*u)*(.079*sin(phase+8*u)+.039*sin(phase*1.54+14*u)));
       }
       for(let i=start;i<end;i++){
         const u=rest[3*i]/w,j=Math.min(11,Math.floor(u*12)),h=rest[3*i+1];
         const low=folds[j],high=folds[j+1],k=u*12-j;
         const across=low.x+(high.x-low.x)*k;
         const d=low.z+(high.z-low.z)*k+rest[3*i+2]+.032*h*u;
         pos.setXYZ(i,x+ca*across+sa*d,y+h+low.y+(high.y-low.y)*k,z+ca*d-sa*across);
       }
     }
     pos.needsUpdate=true;
   };
 }
 return {plant,fly};
}
