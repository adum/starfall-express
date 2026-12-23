import {T,v,cross,rng,smooth,windowed,TAU,sin,cos,blend} from '../math.js';
import {Shape} from '../shape.js';
import {beside} from './specimens.js';
import {optics} from './light.js';

// Each point is tied to the body or to a particular socket. The legs paddle
// in pairs, with the last pair kicking backwards like tiny flippers.
export const bearSkin={
 vs:optics+`
   attribute vec4 ink,limb;
   varying vec4 paint;
   varying vec3 P,Q,N;
   mat2 twist(float a){
     float c=cos(a),s=sin(a);
     return mat2(c,s,-s,c);
   }
   void main(){
     float t=culture.x;
     vec3 p=position,n=normal;
     Q=p;
     float group=limb.w;
     vec3 socket=limb.xyz;
     float salute=smoothstep(0.,.36,culture.w)*(1.-smoothstep(1.37,2.43,culture.w));
     if(group>=1.&&group<9.){
       float leg=floor((group-1.)*.5);
       float side=sign(socket.z);
       float w=t*3.89-leg*1.067+side*1.02;
       float s=.332*sin(w)+.074*sin(2.*w);
       float lift=.166*cos(w);
       if(group<2.){
         s-=salute*(.893+.213*cos(12.3*t));
         lift+=salute*.33;
       }
       mat2 kick=twist(s),curl=twist(-side*lift);
       p-=socket;
       p.xy=kick*p.xy;n.xy=kick*n.xy;
       p.yz=curl*p.yz;n.yz=curl*n.yz;
       p+=socket;
     }else if(group==9.){
       float blink=1.-smoothstep(0.,.125,abs(t-13.42));
       blink+=1.-smoothstep(0.,.107,abs(t-16.38));
       p.y=mix(p.y,socket.y,.942*blink);
     }else if(group>9.){
       float breathe=.83+.154*cos(4.83*t);
       p.yz=mix(socket.yz,p.yz,breathe);
       p.x+=.29*(breathe-.96);
     }
     float l=smoothstep(-11.66,11.17,p.x);
     float h=.35*t+l;
     float b=sin(3.8*t+.28*p.x);
     float rear=smoothstep(2.,11.7,p.x);
     p.z+=.453*sin(.265*p.x+2.41*t)+rear*.63*sin(3.*t);
     p.y+=.384*b+.168*cos(h);
     p.x+=.15*cos(t*2.+p.x*.53);
     p.y+=.616*salute*(1.-l);
     N=normalize(mat3(modelMatrix)*n);
     P=(modelMatrix*vec4(p,1.)).xyz;
     paint=ink;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
 `,
 fs:optics+`
   varying vec4 paint;
   varying vec3 P,Q,N;
   void main(){
     vec3 e=normalize(eye-P),n=normalize(N);
     vec3 key=normalize(vec3(-.57,.71,.46));
     float rim=1.-abs(dot(n,e));
     float light=.5+.5*dot(n,key);
     float hot=dot(reflect(-e,n),key);
     float wave=flashAt(P);
     vec3 c=paint.rgb;
     if(paint.a>.91){
       c*=.77+.36*light;
       c+=.69*pow(max(0.,hot),48.)+vec3(.04,.19,.22)*rim;
     }else if(paint.a<.21){
       c*=1.16+.61*wave;
     }else{
       vec2 uv=vec2(.091*Q.x+.052*Q.z,.067*Q.y-.038*Q.z);
       vec4 n1=texture2D(grain,uv);
       vec4 n2=texture2D(grain,uv*3.27+n1.ar*.06);
       float pores=smoothstep(.707,.921,n2.g);
       float vein=exp(-46.*abs(n1.r+.19*n2.a-.587));
       vec3 base=mix(c,c*vec3(1.,.81,.89)+vec3(.037,.041,.067),culture.z);
       float shade=.507+.57*light+.09*(n1.a-.5)+.052*(n2.r-.5);
       c=base*shade+.075*vein+.098*pores;
       c+=vec3(.73,.46,.19)*.42*pow(max(0.,hot),12.);
       c+=vec3(.27,.612,.814)*.37*rim*rim;
       c+=vec3(.31,.158,.08)*pow(rim,3.);
       c+=wave*(.169*foam+.121*base);
     }
     gl_FragColor=vec4(mix(c,attenuate(c,P),.733),aperture(P));
   }
 `,
 options:{transparent:true,forceSinglePass:true,side:T.FrontSide}
};

const gold=0xe99e30,ginger=0xba5726,honey=0xffcb52,cream=0xffdf9b;
const speckle=0xffeb9d,teal=0x49eddb;
function plump(b){
 // Axial profile running from the snout to the last body fold. Keep a
 // single skin across the creases so the back can flex continuously.
 const rings=[
   [-13.32,.36,-.27,ginger],[-13.07,1.83,-.245,gold],
   [-12.34,2.96,.056,honey],[-11.34,3.94,.279,honey],
   [-9.9,4.439,.486,honey],[-8.44,4.349,.437,gold],
   [-7.8,3.889,.24,gold],[-7.53,3.842,.18,ginger],
   [-7.24,4.343,.18,gold],[-6.67,4.721,.17,honey],
   [-5.08,5.083,.21,honey],[-3.73,5.056,.14,gold],
   [-3.11,4.663,.13,gold],[-2.801,4.31,.14,ginger],
   [-2.475,4.692,.22,gold],[-1.5,5.184,.28,honey],
   [.256,5.421,.23,honey],[1.39,5.147,.18,gold],
   [1.974,4.741,.11,gold],[2.28,4.4,.163,ginger],
   [2.596,4.76,.11,gold],[3.383,5.16,.194,honey],
   [4.79,5.209,.146,honey],[5.88,4.965,.137,gold],
   [6.58,4.471,.16,gold],[6.92,4.131,.111,ginger],
   [7.18,4.382,.08,gold],[8.09,4.649,.02,honey],
   [9.4,4.393,-.257,gold],[10.51,3.761,-.487,gold],
   [11.448,2.74,-.64,honey],[12.047,1.731,-.66,gold],[12.26,.01,-.701,ginger]
 ];
 const n=Shape.tile?24:48;
 for(let i=0;i<rings.length;i++){
   const [x,r,y,c]=rings[i];
   const prev=rings[i-1]??rings[i],next=rings[i+1]??rings[i];
   const slope=(prev[1]-next[1])/(next[0]-prev[0]);
   for(let j=0;j<n;j++){
     const a=TAU*j/n,h=cos(a),w=sin(a);
     const color=blend(c,cream,smooth(-.21,-.73,h)*.94);
     const k=b.vert(v(x,y+r*h*.941,r*w),v(slope,h/.941,w).normalize(),color);
     const l=(j+1===n?k+1-n:k+1);
     if(i)b.idx.push(k-n,l-n,k,k,l-n,l);
   }
 }
 // Opalescent speckles clustered in a broken stripe over each segment.
 const rand=rng(79147);
 for(const [x,r,y] of rings.filter((_,i)=>[10,16,22,27].includes(i))){
   for(const sign of [-1,1]){
     for(let j=0;j<11;j++){
       const a=j?rand(.27,1.55):1.12,k=j?rand(.05,.24):.43;
       const p=v(x+(j?rand(-.864,.754):0),y+.941*r*cos(a),sign*r*sin(a));
       b.orb(p,k,k,k,j?rand.pick([cream,speckle,ginger]):teal,9,5,j?.2:-.79);
     }
   }
 }
}

function face(b,rig){
 for(const side of [1,-1]){
   const p=v(-12.214,.931,side*2.637);
   b.orb(p,.773,.78,.752,0xf49726,16,10);
   const q=p.clone().add(v(-.39,.043,side*.201));
   b.orb(q,.63,.679,.627,0x1f1229,20,12,.97);
   b.orb(q.clone().add(v(-.336,.336,side*.383)),.222,.222,.222,0xfffbea,10,7,-1);
   b.orb(q.clone().add(v(-.317,.086,side*.545)),.083,.083,.083,0x8befff,7,4,-1);
   rig(q,9);
   for(let i=0;i<3;i++){
     const x=-11.81+i*.372;
     b.orb(v(x,-.325-i*.133,side*(3.52+i*.175)),.139,.139,.139,speckle,7,4);
   }
   rig();
 }
 const p=v(-13.86,-.31);
 b.orb(v(-13.14,-.31),1.41,1.87,1.85,0xe79136,28,15);
 b.orb(v(-14.441,-.31),.44,1.15,1.15,0x622036,26,13);
 b.orb(v(-14.803,-.31),.17,.604,.604,0x270f28,18,9);
 b.hoop(v(-14.511,-.31),v(1),1.15,.435,0xffc672,30,10);
 b.hoop(v(-14.705,-.31),v(1),.855,.164,0xcb663d,30,8);
 rig(p,10);
}

function paw(b,index,side,rig){
 const socket=v([-6.07,-1.01,4.04,8.96][index],-2.292,side*2.88);
 const rear=index===3;
 const f=v([-.43,-.069,.19,1.39][index],-1,side*.56).normalize();
 const u=cross(f,v(0,0,1)).normalize(),w=cross(f,u).normalize();
 const at=(length,a=0,c=0)=>socket.clone().addScaledVector(f,length)
   .addScaledVector(u,a).addScaledVector(w,c);
 let row,prev;
 const profile=[[-.72,.69,ginger],[.32,1.71,gold],[.976,1.813,honey],
   [1.89,1.663,honey],[2.49,1.28,gold],[2.741,1.29,ginger],
   [2.941,1.412,honey],[3.61,1.24,cream],[3.98,.814,gold],[4.12,.02,gold]];
 for(let j=0;j<profile.length;j++){
   const [r,k,c]=profile[j],pts=[],normals=[];
   const l=profile[j-1]??profile[j],m=profile[j+1]??profile[j];
   const bend=(l[1]-m[1])/(m[0]-l[0]);
   const n=Shape.tile?8:16;
   for(let a=0;a<n;a++){
     const d=TAU*a/n;
     pts.push(at(r,k*cos(d),k*sin(d)));
     normals.push(u.clone().multiplyScalar(cos(d)).addScaledVector(w,sin(d)).addScaledVector(f,bend).normalize());
   }
   if(row)b.band(row,pts,c,0,true,prev,normals);
   row=pts;prev=normals;
 }
 for(const offset of [-.71,0,.71]){
   let a=at(3.84,0,offset);
   for(let j=1;j<=5;j++){
     const h=j/5;
     const q=at(3.84+.981*sin(h*1.932),(rear?-1:1)*.726*h*h,offset*(1+.521*h));
     b.rod(a,q,.288*(1-h+.2),j<3?0xe28b45:cream,6,.56,.302*(1-h)+.011,true,false);
     a=q;
   }
 }
 rig(socket,1+index*2+(side===1?0:1));
}

function model(){
 const b=new Shape(),joints=[];
 function rig(p=v(),index=0){
   while(joints.length/4<b.count)joints.push(p.x,p.y,p.z,index);
 }
 plump(b);rig();
 face(b,rig);
 for(let i=0;i<4;i++)for(const side of [1,-1])paw(b,i,side,rig);
 const g=b.geometry();
 g.setAttribute('limb',new T.Float32BufferAttribute(joints,4));
 return g;
}

// Drift alongside the right-hand bend, then turn towards the windows and
// kick away. The snout always clears both the cars and the chase camera.
export function bearPose(route,t){
 const s=300+24*Math.tanh((t-13.3)*.36);
 const x=20.95+17.71*smooth(14.83,18.91,t)+24*smooth(13.57,7,t);
 const p=beside(route,s,x,10.61+.951*sin(2.01*t));
 const turn=windowed(12.46,16.81,16.84,20.24,t);
 return {p,yaw:.261+.724*turn+.086*sin(t*2.04),
   bank:.128*cos(t*1.92)-.113,roll:.123+.154*sin(t*1.685)};
}

export function tardigrade(land){
 const bear=new T.Mesh(model(),land.view.dishFX.bearSkin);
 bear.scale.setScalar(1.163);
 bear.frustumCulled=false;
 bear.renderOrder=-1;
 land.atmos.add(bear);
 const head=new T.Object3D(),paw=new T.Object3D();
 head.position.set(-10.67,0,0);
 paw.position.set(9,0,0);
 bear.add(head,paw);
 const hits=[{node:head,radius:6.18},{node:bear,radius:7.97},{node:paw,radius:5.736}];
 land.updaters.push(({age})=>{
   const {p,yaw,bank,roll}=bearPose(land.route,age);
   bear.position.copy(p);
   bear.rotation.set(roll,yaw,bank,'YXZ');
   bear.visible=land.inFrame(p,21);
   bear.updateMatrixWorld(true);
   if(bear.visible&&age>=9)land.view.keeperTarget?.push(...hits);
 });
}
