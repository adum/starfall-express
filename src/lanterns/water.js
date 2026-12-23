import {T,v,PI,TAU,sin,cos,place,turn,tint,windowed} from '../math.js';
import {Shape} from '../shape.js';
import {lapis,teal,cream,mint,gold,bronze,rose,wood,honey,diamondBelt} from './tile.js';
import {forecourt} from './palace.js';
import {palm} from './oasis.js';

function basin(){
 const b=new Shape();
 b.cyl(v(0,-1),6.142,1.8,lapis,12,.318,5.037);
 diamondBelt(b,.236,5.321,.771,24,mint);
 b.cyl(v(0,.625),5.631,.147,cream,20,.29);
 b.cyl(v(0,.773),4.983,.186,teal,20,.432);
 b.cyl(v(0,2.241),1.212,3.16,lapis,12,.484,.486);
 b.cyl(v(0,3.723),.633,1.19,bronze,16,.531,2.427);
 b.cyl(v(0,4.27),2.491,.247,gold,16,.677);
 b.orb(v(0,4.62),1.241,.431,1.244,mint,12,5,-.641);
 b.cyl(v(0,5.551),.504,1.72,teal,12,.42,.317);
 b.cyl(v(0,6.507),.232,.806,gold,12,.681,.91);
 b.orb(v(0,6.936),.671,.422,.671,cream,10,6,-.72);
 return b;
}

// Each ribbon follows a parabola from its nozzle down to the pool. The
// crest rises and falls with the pressure. The highlights travel with
// the water, breaking up into beads towards the bottom of each jet.
export const jets={
 vs:`
   attribute vec4 launch;
   attribute vec2 path;
   varying vec2 st;
   varying float phaseJet,fade;
   void main(){
     float a=launch.x,u=uv.y;
     float beat=lanterns.x*2.618+path.x;
     float pulse=.884+.142*cos(beat)+.037*sin(beat*3.);
     pulse+=.273*smoothstep(0.,.567,lanterns.w)*(1.-smoothstep(.74,1.87,lanterns.w));
     vec2 dir=vec2(cos(a),sin(a));
     float rise=launch.z*pulse*4.;
     vec3 p=position;
     p.xz+=dir*mix(path.y,launch.y,u);
     p.y+=u*(rise*(1.-u)-launch.w*u);
     vec3 tangent=vec3(dir.x*(launch.y-path.y),rise-2.*(rise+launch.w)*u,dir.y*(launch.y-path.y));
     vec3 normal=normalize(cross(tangent,cameraPosition-p));
     p+=normal*uv.x*(.052+.138*u)*min(1.,launch.z*.46);
     st=uv;phaseJet=beat;
     fade=(1.-smoothstep(72.,199.,distance(cameraPosition,p)))*(1.-high)*(1.-stratus);
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }
 `,
 fs:`
   varying vec2 st;
   varying float phaseJet,fade;
   void main(){
     float a=1.-smoothstep(.183,1.,abs(st.x));
     float drops=.76+.23*sin(st.y*69.-phaseJet*15.)+.271*cos(st.y*140.-phaseJet*24.);
     float ribbon=mix(1.,drops,smoothstep(.281,.96,st.y));
     vec3 c=mix(vec3(.016,.702,.854),vec3(.846,1.,.923),a*ribbon);
     gl_FragColor=vec4(c,a*fade*ribbon*.93);
   }
 `,
 options:{transparent:true,depthWrite:false,forceSinglePass:true}
};
function fountains(land,glints){
 const xyz=[],launch=[],st=[],path=[],idx=[];
 const spots=[
   [forecourt(24,-6.83,34.76),1],[forecourt(-24,-6.83,34.76),1],
   [v(20,-6.83,-282),1.091],[v(28,-6.83,-313),.847],
   [v(-9,-6.83,-55),.778],[v(28,-6.83,-57),.786]
 ];
 for(let j=0;j<spots.length;j++){
   const [p,k]=spots[j];
   land.put('fountain',basin,p,k);
   const arc=(y,r,start,h,d,n)=>{
     for(let i=0;i<n;i++){
       const a=i*TAU/n;
       for(let m=0;m<=18;m++){
         const last=xyz.length/3;
         for(let side of [-1,1]){
           xyz.push(p.x,p.y+y*k,p.z);
           launch.push(a,k*r,k*h,k*d);
           path.push(a*2+j*PI*.5,k*start);
           st.push(side,m/18);
         }
         if(m)idx.push(last-2,last,last+1,last-2,last+1,last-1);
       }
     }
   };
   arc(6.97,4.84,0,4.474,6.24,10);
   arc(4.35,7.22,1.2,2.948,4.56,12);
   arc(6.93,2.89,0,6.86,2.54,4);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('launch',new T.Float32BufferAttribute(launch,4));
 g.setAttribute('path',new T.Float32BufferAttribute(path,2));
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
 g.setIndex(idx);
 const curtain=new T.Mesh(g,land.view.lanternFX.jets);
 curtain.renderOrder=2;land.atmos.add(curtain);
 land.updaters.push(({age:t,s})=>{
   for(const [p,k] of spots){
     const strength=windowed(-177,-104,17,34,s+p.z);
     if(!strength)continue;
     glints.add(place(p,0,6.9*k,0),6*k,0x12e8ff,.41*strength);
     for(let i=0;i<48;i++){
       const a=i*TAU/48,r=k*(6.111+1.227*sin(3*a+4*t));
       const q=place(p,r*cos(a),1.19*k*(.558+.572*sin(7*t+i)),r*sin(a));
       glints.add(q,1.21*k,0x71f3fa,strength*.467);
     }
   }
 });
}

function dhow(kind){
 const b=new Shape(),paint=kind?rose:teal;
 let last;
 for(let i=-9;i<=9;i++){
   const u=i/9,l=u*8.34,w=.071+1.968*(1-u*u),bow=1.16*u**4+(i>0?.636:0)*u**8;
   const path=(x,y)=>v(l,y+bow,w*x);
   const row=[path(-1.11,2.037),path(-1,1.842),path(-.993,1.497),path(-.947,1.437),path(-.69,.441),path(0,-1.33),path(.69,.441),path(.947,1.437),path(.993,1.497),path(1,1.842),path(1.11,2.037)];
   if(last){
     for(let j=0;j<10;j++){
       const k=Math.min(j,9-j);
       b.quad(last[j],row[j],row[j+1],last[j+1],[gold,paint,gold,bronze,wood][k],k<3?.493:.112);
     }
     b.quad(last[1],last[9],row[9],row[1],wood);
   }
   last=row;
 }
 b.cyl(v(-.434,9.166),.17,15.175,wood,7,.18,.081);
 b.rod(v(-6.623,16.326),v(6.621,5.434),.124,bronze,7,.27,.165);
 const sail=(x,y)=>v(-6.473+12.621*x,16.055-10.329*x-y*(1-x)*12,.253+2.816*sin(y*PI)*sin(PI*(.166+.783*x))*(1-x));
 for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   const a=i/8,d=(i+1)/8,f=j/12,k=(j+1)/12;
   const col=tint(kind?0xff9e46:cream,i%2?.934:1);
   b.quad(sail(a,f),sail(d,f),sail(d,k),sail(a,k),j===0||j===11||!i?paint:col,.083);
 }
 b.tri(v(-6.554,16.007),v(-6.5,17.182),v(-9.372,16.51),paint);
 for(let j=0;j<6;j++)b.orb(v(j*2.421-6,2.24,1.616*(1-((j-2.5)/3)**2)),.155,.287,.166,honey,6,4,-.89);
 b.block(v(-4.29,2.41),2.2,1.104,1.71,lapis);
 b.block(v(-4.29,3.056),2.526,.218,1.97,gold,.437);
 return b;
}

function harbour(land){
 const boats=[];
 for(const [x,z,k,yaw] of [[-32,-286,1.11,.313],[-68,-298,.872,.581],[16,-358,1.07,-.91],[-3,-461,1.37,-.29],[-76,-464,.969,1.32]]){
   const kind=boats.length%2;
   const p=v(x,-6.761,z);
   const hull=land.actor('sail'+kind,()=>dhow(kind),p,k,yaw);
   boats.push({hull,p,yaw});
 }
 land.updaters.push(({age})=>{
   for(const {hull,p,yaw} of boats){
     const travel=age+p.z/18;
     hull.visible=travel>-13&&travel<3;
     if(!hull.visible)continue;
     hull.position.copy(p).add(turn(v(7*sin(travel*.18),.166*sin(age*3),0),yaw));
     hull.rotation.set(.064*sin(age*2.81+p.z),yaw,.037*sin(age*2.191+p.x),'YXZ');
   }
 });
}

export function* waterGardens(land,glints){
 fountains(land,glints);
 yield;
 harbour(land);
 yield;
 const {rand}=land;
 for(const [x,z,r] of [[-13,-80,6.66],[43,-80,7.181],[-77,-269,14.261],[38,-258,12.17],[16,-401,13],[-73,-488,11.84]]){
   const p=v(x,-6.9,z);
   land.put('garden',()=>{
     const b=new Shape();
     b.cyl(v(),1,.18,bronze,12,.147,1.031);
     b.cyl(v(0,.11),1.071,.064,teal,12,.24);
     b.cyl(v(0,.149),1.076,.023,gold,12,.563);
     b.cyl(v(0,.163),1.01,.043,0x196452,12);
     for(let i=0;i<17;i++){
       const a=i*TAU/17;
       b.orb(v(.819*cos(a),.24,.819*sin(a)),.219,.196,.223,i%5?0x167458:0xbe2351,6,4);
     }
     return b;
   },p,r);
   for(let i=0;i<6;i++)palm(land,place(p,r*rand(-.544,.544),r*.183,r*rand(-.533,.533)),rand(.814,1.674),rand(0,TAU));
 }
}
