import {T,v,axisX,axisY,PI,sin,cos,windowed,smooth,clamp,mix} from '../math.js';
import {incline,placement,firstPlate,spacing} from './kit.js';

export const plateScale=1.51,lead=29.5;
export const kinds=['koi','hare','squid','bird','fox','ship','dragon'];

export function gallery(lap){
 const list=[];
 const reverse=lap%2?-1:1;
 const order=lap%2?[4,2,0,5,1,3,6]:[0,1,2,3,4,5,6];
 for(let i=0;i<order.length;i++){
   const duet=i===6;
   for(const k of duet?[-1,1]:[i%2?1:-1]){
     const s=firstPlate+spacing*i,side=k*reverse;
     const station=placement(s,side);
     list.push({...station,duet,kind:kinds[order[i]],id:order[i],index:i,start:(s-lead)/18});
   }
 }
 return list;
}

// The curl is an isometric roll. Behind the moving contact line the
// print stays exactly on the wall. The released part follows a circular
// arc and then continues along its tangent without growing in length.
export const curlLimit=2.775;
const rollStart=6.611,rollEnd=-6.963,releaseTime=1.153;
export function releaseAt(x,y,{u,v}){
 return (rollStart-u*x-v*y)*releaseTime/(rollStart-rollEnd);
}
export function release(t,id=0){
 const a=[-.511,.392,-.724,-2.954,-.391,.297,-.581][id];
 const edge=mix(rollStart,rollEnd,clamp(t/releaseTime));
 const curl=.669*smooth(1.375,.482,t);
 const depth=smooth(1.028,1.788,t);
 return {edge,curl,depth,u:cos(a),v:sin(a)};
}
export function lift(x,y,{edge,curl,u,v:w}){
 const d=Math.max(0,u*x+w*y-edge);
 if(d===0||curl<.0001)return v(x,y,0);
 const a=Math.min(curlLimit,d*curl),tail=d-a/curl;
 const shorter=d-sin(a)/curl-tail*cos(a);
 return v(x-u*shorter,y-w*shorter,(1-cos(a))/curl+tail*sin(a));
}

// The pose is sampled in route time, not advanced by frame deltas. A
// replay and a jump into the middle of a peel have the same silhouette.
export function escort(route,plate,state){
 const {age,s,wave=Infinity}=state;
 const {id,side,start,duet}=plate;
 const t=age-start,fold=release(t,id);
 const fly=smooth(.886,1.691,t);
 const stride=age*2.56+id*1.73+side*.671;
 const sendoff=t+(plate.index===5?1.446:0);
 const leave=duet?smooth(24.15,26.614,age):smooth(4.872,6.982,sendoff);
 const scaleOut=duet?smooth(26.119,27.276,age):smooth(6.21,7.283,sendoff);
 const hello=windowed(.015,.441,1.103,2.282,wave)*smooth(.935,1.718,t);
 const burst=sin(smooth(.01,1.912,wave)*PI);
 const heightBoost=id===1||id===4?.52:1;
 const bank=duet?side:1;
 const lag=1.923+3.279*cos((t-1.639)*1.689)+(duet?1.95:0);
 const distance=s+lag+leave*(duet?21:31);
 const track=route.frame(distance);
 const lane=8.737+.313*sin(stride*.791)-leave*(duet?0:3.91);
 const altitude=[6.482,4.473,7.601,7.221,4.544,7.744,8.112][id];
 const y=altitude+heightBoost*(.631*sin(stride)+.268*sin(stride*1.613))
       +hello*(heightBoost+.811)+leave*(duet?5.4:8.3);
 const escort=track.xyz(side*lane,y);
 const p=plate.at(0,0,.197).lerp(escort,fly);
 const glance=cos((t-1.951)*2.446+side*.461);
 const greet=id===2?1.14:1.346;
 const angle=mix(incline,mix(1.018+.531*glance,greet+.18*glance,hello)-.613*leave,fly);
 const scale=mix(plateScale,[1.017,1.021,.988,1.036,1.028,.993,.993][id],fly)*(1-.181*leave)*(1-scaleOut);
 // The mural's horizontal direction is the animal's nose. Its normal
 // becomes the near side of the body. Mirror both together on the right.
 const r=axisX.clone().lerp(track.r,fly).normalize(),u=v().copy(axisY).lerp(track.u,fly).normalize();
 const f=u.clone().cross(r).normalize();
 const x=r.clone().multiplyScalar(-side*sin(angle)).addScaledVector(f,cos(angle));
 const z=r.clone().multiplyScalar(-side*cos(angle)).addScaledVector(f,-sin(angle));
 const basis=new T.Matrix4().makeBasis(x,u,z);
 const tilt=(.109*sin(stride*1.34)+.152*hello*bank+.213*leave)*fly;
 const roll=fly*(.121*cos(stride*.97)+.087*burst);
 basis.multiply(new T.Matrix4().makeRotationZ(tilt));
 basis.multiply(new T.Matrix4().makeRotationX(roll));
 basis.scale(v(scale,scale,scale)).setPosition(p);
 return {t,age,s,id,hello,wave,side,fly,leave,scaleOut,stride,fold,scale,basis,p,distance};
}
