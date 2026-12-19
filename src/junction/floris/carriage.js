import {v,PI,sin,cos,place,mix} from '../../math.js';
import {Shape} from '../../shape.js';
import {both,skin,tube,steps,tile,terrace,pose,join} from '../form.js';
import {fir,fern,malachite,mint,peony,wine,plum,pollen} from './botany.js';
import {gold,honey,rose,lemon,marine} from '../kit.js';
import {emblem} from '../symbols.js';

export const floor=1.657,portal=1.983;
const eave=6.92;

function end(b,glass,j){
 const contour=(a,y,r=0)=>v(j*(4.716+r)*sin(a),y,j*(portal+(4.06+r)*cos(a)));
 const edge=(u,y,r)=>contour(PI*(u-.5),y,r);
 const strips=profile=>{
   for(let i=1;i<profile.length;i++){
     const [h,r]=profile[i-1],[y,s,c,f=.541]=profile[i];
     skin(b,18,1,(t,u)=>edge(t,mix(h,y,u),mix(r,s,u)),c,f);
   }
 };
 strips([
   [1.183,-1.132],[1.464,.037,fir],[1.648,.214,gold],[1.763,.344,fern],
   [2.07,.39,malachite],[2.196,.418,mint,-.687],[2.439,.404,fir],
   [2.736,.296,wine],[2.846,.284,rose,-.747],[3.149,.079,peony],
   [3.217,.056,gold],[3.218,-.428,plum]
 ]);
 strips([
   [6.477,-.416,marine],[6.514,.182,gold],[6.689,.228,wine],
   [6.943,.267,peony],[7.09,.312,pollen,-.568],[7.21,.317,fern]
 ]);
 const at=(u,t,r=0)=>edge(u,3.113+t*3.487,.064+.212*sin(t*PI)+.078*t+r);
 skin(glass,18,7,at,0x25cfad,.133);
 for(const k of both){
   const sign=k===1?1:0;
   const frame=steps(9,t=>at(sign,t,.036));
   tube(b,frame,.167,malachite,.471,7);
   // Bifurcating mullion follows the curve of a stem.
   const branch=steps(10,t=>at(.5+k*(.261+.101*t),t,.039));
   tube(b,branch,t=>.171-.052*t,fir,.547,6);
   tube(b,steps(8,t=>at(.5+k*(.314-.181*t),.495+.5*t,.054)),.091,gold,.544,6);
   const root=v(4.529*k,1.366,2.127*j),tip=v(4.62*k,eave,2.135*j);
   b.rod(root,tip,.417,plum,9,.713,.314);
   b.rod(place(root,.233*k,.044,0),place(tip,.217*k,0,0),.283,peony,8,.531,.243);
 }
 const hub=v(0,3.036,j*6.232);
 b.rod(place(hub,0,0,-.211*j),place(hub,0,0,.233*j),1.171,plum,16,.432,1.037);
 b.rod(place(hub,0,0,.196*j),place(hub,0,0,.278*j),.987,gold,16,.619,.952);
 b.rod(place(hub,0,0,.276*j),place(hub,0,0,.314*j),.871,marine,16,.538);
 const badge=new Shape();
 emblem(badge,'bloom',v(),.699);
 join(b,badge,pose(place(hub,0,0,.33*j),j===1?0:PI));
}

// Half-round lounges on either side of the vestibule keep the end
// windows visible when the whole train is seen lengthways.
export function lounge(){
 const b=new Shape(),glass=new Shape();
 terrace(b,v(),10.183,12.471,4.291,[
   [1.054,1.333,marine],[1.198,.842,fir],[1.319,.467,fern],
   [1.47,.183,marine],[1.584,.091,honey,-.387],[floor,.091,malachite]
 ],6);
 terrace(b,v(),9.163,11.646,4.037,[
   [floor-.029,.19,marine],[floor+.021,.173,plum]
 ],5);
 terrace(b,v(),10.137,12.754,4.48,[
   [6.662,.817,plum],[6.777,.246,marine],[7.044,.044,wine],
   [7.179,.069,malachite],[7.336,.111,mint],[7.623,.476,fern],[7.901,1.128,fir]
 ],6);
 for(const j of both){
   end(b,glass,j);
   const yaw=j*PI*.5;
   tile(b,v(j*4.977,6.516,0),4.421,.743,1.169,.308,plum,.413,yaw);
   tile(b,v(j*5.016,6.627,0),3.997,.183,.391,.087,honey,-.742,yaw);
   terrace(b,v(j*4.414,0,0),1.501,4.021,.526,[
     [1.209,.321,marine],[1.463,.027,fern],[floor+.022,0,gold]
   ],3);
 }
 return {b,glass};
}

export function seats(){
 const b=new Shape();
 for(const j of both){
   const p=v(0,0,3.195*j);
   terrace(b,p,7.947,2.644,1.186,[
     [floor,.214,fir],[2.093,.163,plum],[2.253,.053,peony],
     [2.658,0,wine],[2.738,.081,gold],[2.911,.148,plum]
   ],4);
   const theta=j===1?0:PI;
   tile(b,place(p,0,3.941,-.493*j),5.797,2.601,.721,.952,fir,.432,theta);
   tile(b,place(p,0,3.887,-.363*j),5.547,2.357,.451,.893,malachite,.461,theta);
   for(let i=-1;i<=1;i++){
     b.orb(place(p,1.876*i,2.846,.28*j),.894,.216,.888,wine,10,5,.46);
   }
   const glow=place(p,0,6.311,.82*j);
   b.cyl(glow,.824,.389,gold,10,.533,1.062);
   b.orb(place(glow,0,-.116,0),.747,.263,.745,lemon,10,6,-.762);
 }
 return b;
}
