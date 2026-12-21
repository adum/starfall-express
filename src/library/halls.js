import {T,v,place,axisY,axisZ,PI,TAU,sin,cos,min} from '../math.js';
import {Shape,Instances} from '../shape.js';
import {aisle,wall,local,grade,story,overhead,star,bulb,halo,oak,cedar,wood,brass,gold,lightGold,mahogany,flame,midnight,glass} from './kit.js';
import {alcove} from './alcoves.js';
import {candle} from './light.js';

export const chapters=[-24,64,160,256,344,432];
const pigments=[0x8a2435,0x19685e,0x193d74,0x9a325c,0x582568];
// Bay numbers within each hall. Each reading nook replaces two lower
// bays. The sandglass side of the atlas gallery has one to itself.
const nooks=[[8],[0,6],[4],[],[4]];
const rosettes=[[6],[2,5,9],[3,8],[1,5,9],[2,7]];
const lamps=[0xffbd55,0xffcf71,0x54ffff,0xffbe76,0xffb757];

export function radius(s){
 for(let i=1;i<chapters.length;i++){
   if(s>chapters[i])continue;
   const t=(s-chapters[i-1])/(chapters[i]-chapters[i-1]);
   return 13.84+[1.65,4.79,7.68,7.59,4.17][i-1]*sin(PI*t)**2;
 }
 return 13.84;
}

function parquet(land){
 const b=new Shape(),uv=[];
 for(let s=-26;s<436;s+=2){
   const a=land.route.frame(s),d=land.route.frame(s+2);
   const pt=(f,x)=>v(f.p.x+f.r.x*x,grade,f.p.z+f.r.z*x);
   for(let x=-34;x<34;x+=4){
     b.quad(pt(a,x),pt(a,x+4),pt(d,x+4),pt(d,x),oak,0,axisY);
     uv.push(x,s,x+4,s,x+4,s+2,x,s+2);
   }
 }
 const g=b.geometry();
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mesh=new T.Mesh(g,land.view.libraryFX.carpet);
 mesh.layers.set(1);land.ground.add(mesh);
}

// A curved ridge cap above each bay hides wall seams even on the
// tightest inner bend. The gilded lip doubles as the ladder track.
function gallery(rich){
 const b=new Shape();
 b.block(v(0,-.439,.633),8.14,.494,2.926,mahogany,.178);
 b.block(v(0,-.169,.633),8.16,.134,3.127,cedar,.195);
 b.block(v(0,-.45,2.146),8.16,.101,.087,gold,.51);
 b.block(v(0,-.101,2.198),8.16,.076,.171,brass,.46);
 b.block(v(0,1.31,2.096),8.19,.14,.148,gold,.465);
 b.block(v(0,.303,2.096),8.19,.095,.096,brass,.47);
 for(let j=0;j<=8;j++){
   b.block(v(j-4,.654,2.096),.07,1.4,.07,wood,.257);
   if(rich&&j<8){
     const at=(x,y)=>v(j-3.5+x,y,2.106);
     for(let k of [-1,1])for(let h of [-1,1])
       b.bar(at(.44*k,.798),at(0,.798+.461*h),.047,.047,brass,.446);
   }
 }
 return overhead(b.geometry());
}

function pier(h,c){
 const b=new Shape(),a=story*h;
 b.block(v(0,a*.5,-.391),.992,a,2.387,mahogany,.163);
 for(let j=0;j<h;j++){
   const y=j*story;
   b.cyl(v(0,y+5.217,.751),.603,9.34,cedar,12,.276,.469);
   for(const k of [-1,1])b.cyl(v(k*.414,y+5.171,.917),.106,9.722,brass,6,.48);
   for(const [u,w,d] of [[.155,1.72,.33],[.588,1.44,.545],[1.007,1.34,.207],[9.186,1.29,.17],[9.47,1.52,.327],[9.883,1.84,.428],[10.13,1.97,.099]]){
     b.block(v(0,y+u,.459),w,d,1.983,d<.217?gold:oak,d<.217?.49:.25);
   }
   b.block(v(0,y+4.143,1.246),.742,2.394,.234,c,.31);
   b.rod(v(0,y+4.044,1.213),v(0,y+4.655,2.041),.091,brass,6,.493);
   const p=v(0,y+5.27,2.062);
   bulb(b,p,.486,c===pigments[2]?glass:flame);
   b.cyl(place(p,0,.747,0),.669,.374,gold,8,.52,.169);
   for(let i=0;i<4;i++){
     const t=i*PI/2+.785;
     b.cyl(place(p,.534*cos(t),0,.534*sin(t)),.037,1.178,brass,5,.49);
   }
 }
 return overhead(b.geometry());
}

// With the long view down the centre of the nave it is important that
// the ceiling wraps around the same curve as the bookcases below.
function vault(land,a,d){
 const b=new Shape();
 const point=(s,r,t)=>aisle(land,s,r*cos(t),story*3+9.74+r*.465*sin(t)).p;
 let p=point(a,radius(a),0),q=point(d,radius(d),0);
 for(let j=1;j<=18;j++){
   const t=j*PI/18,x=point(a,radius(a),t),y=point(d,radius(d),t);
   b.quad(p,q,y,x,j%2?0x211b44:0x281736,.161);
   if((a/8)%2===0)b.rod(p,x,.369,brass,7,.37,.369,true,false);
   if(j%3===0)b.rod(x,y,.229,cedar,6,.277,.229,true,false);
   p=x;q=y;
 }
 return b;
}

function windowFrame(){
 const b=new Shape();
 for(const [r,w,c] of [[1.035,.119,oak],[1.122,.026,gold],[.984,.033,gold],[.848,.019,brass],[.212,.028,gold]]){
   b.hoop(v(),axisZ,r,w,c,40,5,.472);
 }
 for(let i=0;i<12;i++){
   const t=(i+.5)*PI/6;
   b.rod(v(.203*cos(t),.203*sin(t)),v(.84*cos(t),.84*sin(t)),.012,brass,5,.449);
   b.orb(v(.91*cos(t),.91*sin(t),.026),.028,.028,.028,lightGold,6,4,-.61);
 }
 star(b,v(0,0,.046),.169,gold,8,-.936,1.08);
 return b;
}

function windows(land){
 const b=new Shape();
 for(let i=0;i<48;i++){
   const pt=k=>v(cos(k*TAU/48),sin(k*TAU/48),0);
   b.tri(v(),pt(i),pt(i+1),0xffffff);
 }
 const g=overhead(b.geometry());
 const pool=land.windows=new Instances(land.ground,land.view.libraryFX.glass);
 land.rose=({s,at,yaw},x,y,z,r,c,a=.38)=>{
   const p=at(x,y,z);
   pool.put(g,p,r,yaw);
   land.put('rose',windowFrame,at(x,y,z+.021*r),r,yaw);
   halo(land,s,at(x,y,z+.172*r),r*4.64,c,a);
 };
}

function pane(h,c){
 const b=new Shape();
 b.block(v(0,h*.5,-.88),8.14,h,.937,midnight,.188);
 for(const x of [-3.83,3.83]){
   b.block(v(x,h*.5,-.083),.436,h,1.871,mahogany,.218);
   b.cyl(v(x,h*.5,.849),.144,h,brass,6,.394);
 }
 for(let j=0;j<3;j++){
   const y=h*(j+.5)/3;
   b.block(v(0,y,-.28),6.86,6.87,.389,c,.33);
   for(const k of [-1,1])for(const side of [-1,1])star(b,v(k*2.885,y+side*2.862,.109),.412,gold,4,-.44);
   for(const x of [-2.27,0,2.27])b.block(v(x,y,-.19),.084,h/3,.611,brass,.415);
 }
 return overhead(b.geometry());
}

export function* halls(land){
 parquet(land);windows(land);yield;
 const rails=[gallery(true),gallery(false)];
 for(let j=0;j<chapters.length-1;j++){
   const first=chapters[j],end=chapters[j+1];
   const c=pigments[j],color=lamps[j],post=pier(4,c),panel=pane(story*3,c);
   yield;
   const arch=new Shape();
   for(let s=first;s<end;s+=8){
     arch.add(vault(land,s,s+8),v());
     const index=(s-first)/8;
     for(const k of [-1,1]){
       const a=aisle(land,s,k*radius(s)),d=aisle(land,s+8,k*radius(s+8));
       const bay=wall(a.p,d.p,k,s+4);
       const {at,yaw,width}=bay;
       const recess=(j!==2||k>0)&&nooks[j].includes(index-index%2);

       if(recess&&index%2===0){
         const end=aisle(land,s+16,k*radius(s+16));
         alcove(land,a.p,end.p,s+8,k,c);
       }
       const isGlass=rosettes[j].includes(index);

       if(isGlass){
         land.props.put(panel,bay.p,v(width/8,1,1),yaw);
         land.glassLight(at(.764,.027,7.923),yaw+.103,color);
         for(let l=0;l<3;l++)land.rose(bay,0,story*(l+.515),.18,min(3.77,width*.439),color);
       }
       for(let l=0;l<4;l++){
         if(recess&&l<2)continue;
         if(!isGlass||l===3)land.shelve(at(0,story*l),yaw,width+.149);
         if(l>0)land.props.put(rails[l===1?0:1],at(0,story*l),v(width/8,1,1),yaw);
       }
       if(index%2===0){
         land.props.put(post,a.p,1,yaw);
         for(let l=0;l<3;l++){
           const p=local(a.p,yaw).at(0,story*l+5.27,2.062);
           halo(land,s,p,6.734,color,.652);
           if(!l)candle(land,s,p,color,14.52,.883);
         }
       }
     }
     yield;
   }
   const mesh=arch.mesh(land.view.surface,land.ground);
   mesh.layers.set(1);
   yield;
 }
}
