import {v,axisY,axisZ,PI,TAU,sin,cos,sqrt,smooth,mix,mod,min,max,abs,clamp,dir,lerp,place,rng,blend,tint,hash,windowed} from './math.js';
import {Shape} from './shape.js';
import {onBank} from './snowfield.js';
import {star,lemon,amber,ink,brass} from './keeper-craft.js';

const stone=[0x35dff4,0x76fcff,0x4f95f9,0x6b6dfb,0xa879ff,0x44aaff];
// Bicolour, striated quartz. The brightest seam runs up the cut edges.
// Each specimen grows out of a common, dark blue root.
function quartz(b,p,h,r,X,Z,c,random,tips){
 const n=6,phi=random(-PI,PI),s=random(.603,.848);
 const high=blend(c,0xffffff,.463);
 const ridge=Array.from({length:n},()=>random(-.066,.066));
 const section=(y,w,skew=0)=>ridge.map((u,j)=>{
   const a=phi+j*TAU/n,l=y+skew*(.05*sin(a)+.047*cos(a)+u);
   return place(p,l*X+cos(a)*w*r,h*l,l*Z+sin(a)*w*r);
 });
 const base=section(-.177,1.062),middle=section(.173,1.011,.317);
 const crown=section(s,.828,1),tip=place(p,X,h,Z);
 for(let i=0;i<n;i++){
   const j=(i+1)%n;
   const dark=blend(0x101355,c,random(.006,.279)),k=random(.34,1.074);
   const low=tint(dark,k),body=blend(low,c,random(.04,.411));
   const mid=tint(c,k),end=blend(mid,high,random(.01,.332));
   b.quad(base[i],base[j],middle[j],middle[i],low,.966,null,body);
   b.quad(middle[i],middle[j],crown[j],crown[i],body,.966,null,mid);
   b.tri(crown[i],crown[j],tip,end,.966);
   let a=lerp(crown[i],crown[j],.098);
   a.addScaledVector(dir(p,crown[i]),.015);
   b.tri(a,place(crown[i],0,.014,.018),lerp(middle[i],crown[i],random(.057,.819)),high,-.536);
   if(i%2)b.tri(lerp(crown[i],tip,.016),lerp(crown[j],tip,.017),lerp(crown[i],tip,.06),high,-.57);
 }
 if(h>2.384)tips.push({p:tip,col:c,k:random(.75,1.36),phase:phi});
}
function* florets(land,b,tips,random){
 const bed=[
  [162,-13.2,5.4],[169,-17.31,7.72],[176,-19.72,8.11],[182,-19.47,3.64],
  [188,-18.62,8.75],[193.2,-19.42,4.29],[197,-20.68,6.79],[203.2,-20.3,10.2],
  [208.7,-16.92,6.63],[211.27,-12.616,4.14],[212.78,-8.748,5.552],
  [196.53,-15.99,2.116],[191.746,-15.48,1.763],[186.1,-15.183,2.701],
  [154.1,14.517,4.162],[159,15.531,6.381],[171,14.441,6.315],[179.1,14.881,4.893],
  [186.2,15.222,5.318],[194.27,14.698,7.978],[204.2,15.607,8.915],[210,14.35,3.38],
  [215.1,13.924,3.19]
 ];
 for(const [idx,[s,x,scale]] of bed.entries()){
   const main=idx%5,side=x<0?-1:1;
   const count=scale>3?9:5;
   for(let i=0;i<count;i++){
     const d=(i-(count-1)*.5)/count,q=(1-abs(d)*1.388);
     const dx=random(-1,1)*min(1.47,scale*.212);
     const p=onBank(land,s+d*scale*.672,x+dx,-.285);
     const col=stone[(main+random.int(0,2))%stone.length];
     const h=scale*q*random(.68,1.19);
     const X=side*max(-.98,random(-.34,.294)*h);
     quartz(b,p,h,random(.091,.153)*scale,X,-d*scale*.783,col,random,tips);
   }
   if(idx%6===5)yield;
 }
}
// Strings of little station lamps cross the grotto like a map of the
// stars. Every few bulbs a brass pendant carries the railway's compass.
function festoon(land,b,lights){
 const at=(s,x,y)=>land.route.frame(s).xyz(x,y);
 const string=(a,e,sag,n,swivel=0)=>{
   const along=t=>place(lerp(a,e,t),0,-4*t*(1-t)*sag,0);
   let p=a;
   for(let j=1;j<=n;j++){
     const q=along(j/n);
     b.rod(p,q,.038,0x252858,5,.25,.038,true,false);p=q;
     if(j===n)break;
     const long=j%5===3,hang=long?.821+.698*sin(j*1.873)**2:.136+.164*hash(j,n);
     const hub=place(p,0,-hang,.012);
     b.rod(p,hub,long?.031:.026,0x272944,6,.312);
     b.cyl(hub,long?.146:.096,.139,brass,7,.454);
     const f=place(hub,0,long?-.59:-.164,.012),radius=long?.548:.129;
     let lum=long?0xffae22:j%2?0xff8824:0xffee92;
     if(long){
       const face=new Shape();
       star(face,v(),radius,0xfff399,0xffa81c,-.94,0,4);
       star(face,v(0,0,.067),radius*.871,amber,lemon,-.783,PI*.25,4);
       face.orb(v(0,0,.132),.147,.148,.139,0xfffcef,9,6,-1);
       b.add(face,f,1,swivel);
     }else b.orb(f,radius,radius*1.36,radius,lum,8,5,-.991);
     lights.push({p:f,col:lum,k:long?3.51:1.748,phase:j*2.322+swivel});
   }
 };
 const lug=at(181.6,-23.54,13.279),hook=at(204.448,-20.953,15.314);
 const apex=at(207.349,-2.374,20.261),peg=at(210.831,16.644,12.875);
 string(at(151.167,-15.732,10.53),lug,2.57,17,1.24);
 string(lug,hook,3.34,14,1.138);
 string(hook,apex,2.224,14,.346);
 string(apex,peg,2.031,12,.013);
 string(peg,at(180,17.626,11.642),3.023,17,-1.016);
}
export function* adornCave(land,den){
 const random=rng(land.seed+7031),b=new Shape(),tips=[],bulbs=[];
 yield* florets(land,b,tips,random);
 yield;
 festoon(land,b,bulbs);
 const mesh=b.mesh(land.view.keeper,land.atmos);
 mesh.name='Quartz and star lights';
 for(const item of [...tips,...bulbs]){
   item.flash=den.home.distanceTo(item.p)*.103+8.862;
 }
 land.updaters.push(({s})=>{mesh.visible=s>51&&s<244});
 land.grottoFx=({age:t,s,wave},lights)=>{
   if(!mesh.visible)return;
   const camera=land.view.camera.position;
   const greet=windowed(.12,.417,1.254,1.877,wave);
   for(const l of bulbs){
     const flash=windowed(l.flash-.42,l.flash-.106,l.flash+.253,l.flash+.674,t);
     const pulse=.762+.18*sin(l.phase+3.93*t)+.577*flash+.479*greet;
     const p=l.p.clone().addScaledVector(dir(l.p,camera),.212);
     lights.add(p,l.k,l.k,l.col,pulse,.271+.22*flash,l.phase);
   }
   for(const l of tips){
     if(l.p.distanceToSquared(camera)>84*84)continue;
     const sparkle=(.5+.5*sin(t*3.11+l.phase*14.016))**7;
     const flash=windowed(l.flash-.41,l.flash-.08,l.flash+.238,l.flash+.627,t);
     const pulse=.099+.661*sparkle+.743*flash;
     const r=l.k*(2.24+1.602*flash);
     lights.add(l.p,r,r,l.col,pulse,.624+sparkle,.144*sin(t*3.116+l.phase));
   }
 };
}

