import {T,v,axisY,axisX,axisZ,sin,cos,PI,TAU,abs,sqrt,max,min,clamp,mix,lerp,place,tint,smooth,rng} from './math.js';
import {material} from './render.js';
import {Shape} from './shape.js';

// An articulated shoulder, elbow and tapering, black-tipped primaries. A long
// stiff glide alternates with short bursts of wingbeats as they catch the gusts.
function gannet(){
 const b=new Shape(),white=0xfffbee,under=0xc6d9e4,grey=0x91a1ae,ink=0x151e2c;
 b.orb(v(0,.03,.013),.132,.142,.436,white,9,5,.074,true,.77);
 b.rod(v(0,.047,-.206),v(0,.088,-.427),.112,white,7,.113,.088);
 b.orb(v(0,.103,-.435),.107,.119,.131,0xffe6a1,8,5,.16,true,.837);
 b.rod(v(0,.085,-.504),v(0,.061,-.762),.075,0xffaf32,6,.166,.006,false);
 for(let k of [-1,1]){
   b.orb(v(.091*k,.126,-.471),.022,.024,.024,ink,5,3,.176);
   b.tri(v(0,.052,.217),v(k*.215,.028,.597),v(.011*k,.052,.673),white,.22);
   const band=[[.056,-.128,.272,.014],[.368,-.156,.221,.073],[.615,-.169,.177,.108],
     [.798,-.142,.133,.122],[1.014,-.052,.229,.084],[1.15,.044,.309,.043]];
   let last;
   for(let j=0;j<band.length;j++){
     let [x,a,d,h]=band[j];
     const q=[v(k*x,h,a),v(k*x,h+.052,a+(d-a)*.32),v(k*x,h+.022,d),v(k*x,h-.012,(d+a)*.5)];
     if(last){
       b.quad(last[0],last[1],q[1],q[0],j===5?ink:white);
       b.quad(last[1],last[2],q[2],q[1],j>4?ink:white,.112);
       b.quad(last[2],last[3],q[3],q[2],j===5?ink:under);
       b.quad(last[3],last[0],q[0],q[3],j===5?ink:white);
       const end=lerp(last[2],q[2],.327);
       b.tri(last[1],q[2],place(end,0,0,.046),j===5?ink:under,.142);
     }
     last=q;
   }
   for(let i=0;i<5;i++){
     const tip=v(k*(1.559-.076*i),-.078+.016*i,.236+.061*i);
     b.tri(lerp(last[0],last[2],i*.2-.03),lerp(last[0],last[2],i*.2+.26),tip,ink,.176);
   }
 }
 return b.geometry();
}
const flying=`
 attribute vec4 ink,formation,orbit,motion;
 uniform vec4 soundings;
 uniform mat4 shadowMatrix;
 varying vec4 hue;
 varying vec3 P,N,shadowUV;
 mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
    float t=soundings.x;
    float phase=motion.z;
    float a=t*motion.x+motion.y;
    float l=orbit.x*cos(a),r=orbit.y*sin(a);
    float h=sin(.933*t+phase)*.829+sin(1.729*a+phase)*orbit.z;
    vec3 center=formation.xyz+vec3(l,h,r);
    float flutter=t*motion.w+phase;
    float stroke=smoothstep(.092,.857,sin(.932*t+phase));
    float delta=stroke*(.378*sin(flutter))+.063*sin(2.037*t+phase);
    center.y-=.029*stroke*sin(flutter);
    float bank=-sign(motion.x)*(.291+.161*cos(2.1*a+phase))+.122*sin(phase+t*1.612);
    vec3 forward=normalize(vec3(-orbit.x*motion.x*sin(a),orbit.z*1.729*motion.x*cos(1.729*a+phase)+.773*cos(.933*t+phase),orbit.y*motion.x*cos(a)));
    vec3 right=normalize(cross(forward,vec3(0.,1.,0.))),up=cross(right,forward);
    mat3 basis=mat3(right,up,-forward);
    vec3 p=position,n=normal;
    if(abs(p.x)>.042&&p.z<.532){
       float s=sign(p.x);
       mat2 elbow=rotate(s*(delta*.519+.213*stroke*sin(flutter-.952)-.116));
       if(abs(p.x)>.791){
         vec2 join=vec2(s*.791,.121);
         p.xy=join+elbow*(p.xy-join);
         n.xy=elbow*n.xy;
       }
       mat2 shoulder=rotate(delta*s*smoothstep(.06,.236,abs(p.x)));
       p.xy=shoulder*p.xy;
       n.xy=shoulder*n.xy;
    }
    p.xy=rotate(bank)*p.xy;
    n.xy=rotate(bank)*n.xy;
    P=center+basis*p*formation.w;
    N=basis*n;
    hue=ink;
    shadowUV=(shadowMatrix*vec4(P,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
export function gannetPaint(view){return material(view.u,flying,view.surface.fragmentShader)}
export function seabirds(land){
 const {route,view,islet}=land,r=rng(land.seed+1847);
 const pos=[],circles=[],phases=[];
 function family(n,p,R,W,h,age,phase,speed,size,free=.417){
   for(let j=0;j<n;j++){
     const radius=R*r(.888,1.126),rate=speed*r(.914,1.089);
     const a=phase+r(-free,free)+j*.086;
     pos.push(p.x+r(-2.614,2.61),h+r(-2.314,2.318),p.z+r(-3.652,3.661),size*r(.896,1.121));
     circles.push(radius,W*r(.868,1.091),r(.693,2.389),j);
     phases.push(rate,a-rate*age,r(0,TAU),r(13.23,16.43));
   }
 }
 const over=(s,x)=>place(route.at(s),-x,0,0);
 family(7,over(162,97),23.54,24.63,21.3,5.06,1.891,-.496,1.198,2.394);
 family(3,over(139,68),16.1,22.5,7.43,4.373,.55,.569,1.24,.766);
 family(3,over(115,42),13.2,23.8,12.47,5.19,.419,-.447,1.268,.397);
 const point=islet.clone();
 family(6,point,19.45,20.96,13.281,14.27,1.52,-.494,1.091,2.97);
 family(3,over(270,51),18.32,24.77,11.85,14.92,.911,.542,1.203,.488);
 family(4,over(276,84),26.41,19.449,7.05,14.03,.913,-.423,.982,.883);
 family(6,over(480,56),16.592,29.121,13.8,21.941,.683,.479,1.296,2.619);
 family(3,over(435,32),14.852,19.432,13.482,22.601,.496,.551,1.148,.591);
 const g=new T.InstancedBufferGeometry();
 const src=gannet();
 g.setIndex(src.index);
 for(const [key,val] of Object.entries(src.attributes))g.setAttribute(key,val);
 for(const [key,val] of [['formation',pos],['orbit',circles],['motion',phases]]){
   g.setAttribute(key,new T.InstancedBufferAttribute(Float32Array.from(val),4));
 }
 g.instanceCount=pos.length/4;
 const birds=new T.Mesh(g,view.seaFX.birds);
 birds.name='Northern gannets';birds.frustumCulled=false;
 land.atmos.add(birds);
}

