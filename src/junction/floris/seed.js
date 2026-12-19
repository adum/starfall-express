import {v,axisZ,PI,TAU,sin,cos,smooth,blend,place} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,terrace,skin,density,tube,steps,arc,tile} from '../form.js';
import {fir,malachite,fern,mint,pistachio,plum,wine,peony,blush,pollen} from './botany.js';
import {marine,gold,honey,lemon,rose,ice,lime} from '../kit.js';
import {letters} from '../type.js';

// The hull tapers to a point in front of the cab. One surface supports
// all the long illuminated lines, so the paint hugs it around the nose.
function hull(a,u,h=0){
 const t=(u-.5)*PI;
 const f=sin(t),radius=cos(t)*(1-.149*f);
 const height=cos(a)>0?2.204-1.096*smooth(-.461,.51,f):2.486;
 const n=v(sin(a)*cos(t),1.54*cos(a)*cos(t),.746*f).normalize();
 return v(5.127*radius*sin(a),3.889-.494*f+height*radius*cos(a),.617+8.058*f).addScaledVector(n,h);
}

function keel(b){
 terrace(b,v(0,0,.036),8.19,14.282,3.871,[
   [1.065,1.623,marine],[1.218,.867,fir],[1.401,.327,gold],[1.582,.312,marine],
   [1.841,.116,malachite],[1.963,0,mint],[2.037,.074,pistachio,-.537],[2.459,.397,fir]
 ],6);
 skin(b,density(37),density(28),(s,t)=>hull(-s*TAU,t),
   (s,t)=>blend(fir,malachite,smooth(-.773,.826,cos(s*TAU))),.724,true);
 for(const side of both){
   // Gilded lines from the tip to the wheel guards.
   for(let i=0;i<3;i++){
     const path=steps(27,t=>hull(side*(1.654+.131*i+.419*sin(PI*t)),.124+.862*t,.134));
     tube(b,path,t=>.036+(i===1?.144:.072)*sin(PI*t),[gold,mint,pollen][i],i===1?-.627:.595,7,true);
   }
   tile(b,v(3.964*side,1.836,.038),9.403,1.119,.773,.557,fir,.643,side*PI*.5);
   tile(b,v(4.018*side,1.825,.082),8.914,.524,.431,.263,fern,.563,side*PI*.5);
 }
}

// The lower half of an unfurling leaf is captured in gold. Its free
// edge reaches back and rolls up into a curl over the next leaf.
function fairing(b,j,i){
 const root=v((1.178+.376*i)*j,3.322+.317*i,8.502-.661*i);
 const tip=v((5.213-.478*i)*j,4.698+2.027*i,-6.334+.695*i);
 const rim=arc(root,v(j*(4.746-.229*i),3.003+1.092*i,6.2),
   v(j*(6.331-.263*i),3.531+2.036*i,.87),tip);
 const inner=arc(place(root,-.071*j,-.319,0),v(4.633*j,1.539+i,4.624),
   v(5.183*j,1.764+1.124*i,-4.217),tip);
 const blade=(s,t)=>{
   const p=inner(t).lerp(rim(t),s);
   p.x+=.816*j*sin(s*PI)*sin(t*PI);
   return p;
 };
 skin(b,6,18,blade,(s,t)=>blend([fir,plum,wine][i],[mint,peony,blush][i],s*.668+t*.266),.683);
 tube(b,steps(21,rim),t=>.063+.139*sin(PI*t),i===1?rose:gold,i===1?-.709:.614,7,true);
 tube(b,steps(16,t=>blade(.32,t)),t=>.039+.05*sin(PI*t),i===0?lime:pollen,-.573,6);
 b.orb(tip,.219,.277,.219,i===2?lemon:rose,8,5,-.611);
}

function lamps(b){
 const p=v(0,3.297,8.319);
 for(const j of both){
   const q=place(p,1.871*j,.187,-.338);
   // Headlamps in rose-gold cups.
   b.rod(place(q,0,0,-.73),place(q,0,0,.538),.931,plum,15,.426,.769);
   b.rod(place(q,0,0,.441),place(q,0,0,.716),.861,gold,16,.523,.724);
   b.rod(place(q,0,0,.694),place(q,0,0,.748),.664,marine,14,.38);
   b.orb(place(q,0,0,.7),.554,.576,.29,lemon,13,8,-.844);
   const seam=arc(place(p,j*1.083,-.336,.552),place(q,j*1.511,-1.473,.198),
      place(q,j*1.651,.983,-.787),place(q,j*2.136,1.043,-1.866));
   tube(b,steps(13,seam),t=>.11+.182*t,wine,.614,7);
   b.hoop(place(q,0,0,.634),axisZ,.752,.054,rose,17,5,-.741);
 }
 tile(b,place(p,0,-.024,.71),2.396,1.514,1.113,.711,gold,.521);
 tile(b,place(p,0,-.024,.837),2.21,1.346,.763,.637,fir,.563);
 letters(b,(x,y)=>place(p,x,y-.02,.872),'03',.847,ice);
 const chin=v(0,1.911,7.322);
 terrace(b,chin,4.715,3.819,1.748,[
   [-.721,.793,marine],[-.612,.368,fir],[-.349,.147,fern],[-.19,0,mint],
   [-.091,.019,honey,-.427],[.196,.028,malachite],[.43,.284,fir],[.529,.587,gold]
 ],6);
 const ridge=arc(v(0,1.211,8.412),v(0,1.372,10.277),v(0,1.813,9.116),v(0,2.799,8.734));
 tube(b,steps(11,ridge),t=>.271-.169*t,gold,.717,8,true);
}

export function seed(){
 const b=new Shape();
 keel(b);
 for(const j of both)for(let i=0;i<3;i++)fairing(b,j,i);
 lamps(b);
 return b;
}
