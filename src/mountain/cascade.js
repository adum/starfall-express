import {T,v,sin,cos,PI,sqrt,mix,fract,rng,tint} from '../math.js';
import {Shape} from '../shape.js';
import {polar} from './line.js';
import {gorge} from './rock.js';

// The same stream crosses behind both trestles. A broken lip at each
// plunge pool splits the flow into sheets with different launch speeds.
const tiers=[
 // lip, crest, plunge, foot, width, transverse shift
 [17.42,102,21.91,60.34,3.65,-.24],
 [25.03,60,29.76,9.32,5.29,-.06],
 [33.71,9,40.51,-13.73,5.64,1.24],
 [45.67,-14,54.31,-31.34,6.74,1.72]
];
const across=v(-sin(gorge),0,-cos(gorge));
const point=(r,y,x)=>polar(gorge,r,y).addScaledVector(across,x);

const vert=`
 uniform float now;
 attribute vec4 flow;
 varying vec3 P;
 varying vec4 uvw;
 void main(){
   P=position;
   uvw=flow;
   float t=flow.y-now;
   float a=flow.x*3.8+flow.z;
   float wave=sin(6.6*t+a)+.52*cos(t*12.71-2.1*a);
   P.xz+=vec2(-.131,.083)*wave*smoothstep(0.,.95,flow.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;
const frag=`
 varying vec3 P;
 varying vec4 uvw;
 void main(){
   vec2 st=vec2(uvw.x*.137,(uvw.y-now)*.271)+uvw.z;
   vec4 a=texture2D(grain,st);
   vec4 b=texture2D(grain,st*vec2(4.93,2.32)+.122*a.ra);
   vec4 c=texture2D(grain,st*vec2(13.1,5.31)+b.ra*.166);
   float churn=smoothstep(0.,2.34,uvw.y);
   float noise=.68*a.r+.46*b.r+.25*c.a;
   float edge=smoothstep(.56,1.,abs(uvw.w));
   float opacity=1.-smoothstep(.68,1.05,abs(uvw.w)+(.63-noise)*(.41+.34*churn));
   float jet=smoothstep(.42,.91,noise+.22*churn);
   float froth=smoothstep(.64,.87,b.a*.46+c.r*.37+a.r*.39);
   vec3 foam=mix(vec3(.818,.974,1.),vec3(1.),froth);
   vec3 color=mix(vec3(.122,.612,.776),foam,.121+.86*jet);
   color+=vec3(.071,.126,.158)*smoothstep(.41,.84,c.r);
   color*=mix(vec3(1.),vec3(.769,.826,1.),night);
   color*=.82+.18*noise;
   opacity*=mix(.43,.981,jet)*(1.-.37*edge);
   gl_FragColor=vec4(fogged(color,P),opacity*(1.-high));
 }
`;

function chute(buffers,step,x,w,skew,seed){
 const [r,y,d,h]=step;
 const seconds=sqrt((y-h+.86)/4.905);
 const {pos,flow,index}=buffers;
 const n=Shape.tile?5:9,rows=Shape.tile?18:34;
 for(let j=0;j<=rows;j++){
   const t=j/rows,dt=t*seconds;
   for(let i=0;i<=n;i++){
     const u=i/n*2-1,a=u*w+seed;
     const spread=1-.16*sin(3.6*t)+.159*t;
     const z=mix(r-.49,d+skew,t)+.26*cos(a*2.23)+.18*sin(a*5.71+.2);
     const p=point(z,y+.22-4.905*dt*dt,x+u*w*spread+.104*sin(a+t*3)+.85*t*skew);
     const k=pos.length/3;
     pos.push(p.x,p.y,p.z);
     flow.push(u*w,dt,seed,u);
     if(j&&i)index.push(k-1,k-n-2,k,k-n-2,k-n-1,k);
   }
 }
}

function plunge(b,tier,rand){
 const [r,y,,,w,x]=tier;
 const ice=y>90;
 const wall=ice?0x82b3d3:0x414656;
 // The pools recede under the cliff, and the outside of the lip is
 // undercut, so that the fall hangs clear of the stone beneath it.
 const c=point(r-6.38,y-.25,x);
 b.block(point(r-7.86,y-2.65,x),15,4.76,w*2.36,wall,.094,gorge);
 b.block(c,12.41,.48,w*1.918,0x43b9cd,.431,gorge);
 for(let i=0;i<26;i++){
   const u=i/25*2-1;
   const k=rand(-.82,.1),out=rand(.71,2.131);
   const h=rand(3.24,8.02);
   const p=point(r-1.56+k,y-h*.51-.251,x+w*u);
   b.rod(point(r-5,y-h-3,x+w*u),p,out*1.174,tint(wall,rand(.873,1.39)),6,.132,out,false);
   b.rod(p,point(r-1.29+k,y-.19,x+w*u),out,tint(wall,rand(.819,1.346)),6,.125,1,false);
 }
 for(const sign of [-1,1]){
   for(let i=0;i<16;i++){
     const d=rand(0,10),w0=rand(.72,2.19);
     const p=point(r-d,y+rand(-.77,1.983),x+sign*(w+rand(.589,2.51)));
     const paint=ice?0xd5f6ff:rand.pick([0x4e5564,0x53626c,0x91909a]);
     b.orb(p,w0*1.32,w0*1.582,w0,paint,6,4,.167,false,.521);
     if(ice)b.cyl(p,rand(.266,.97),rand(3.54,6.887),0xb8e9ff,5,.367,.18);
   }
 }
}

export function compileFalls(view){view.compileMountain(vert,frag)}

export function* cascade(land){
 const rand=rng(186);
 const data={pos:[],flow:[],index:[]},b=new Shape();
 for(const tier of tiers){
   const [,,,,w,x]=tier;
   plunge(b,tier,rand);
   for(const [a,t,k] of [[-.64,.237,-.38],[-.083,.455,.143],[.426,.209,-.51],[.71,.106,.75],[-.936,.077,.486],[-.39,.141,1.39],[.197,.124,1.07]]){
     chute(data,tier,x+a*w,t*w,k,rand(0,42));
   }
   yield;
 }
 b.mesh(land.view.terrain,land.ground);
 const mat=land.view.waterfall;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));
 geo.setAttribute('flow',new T.Float32BufferAttribute(data.flow,4));
 geo.setIndex(data.index);
 const mesh=new T.Mesh(geo,mat);
 mesh.renderOrder=2;
 land.atmos.add(mesh);
}

export function spray(state,lights,steam){
 const {t,high}=state;
 for(const [,,r,y,w,x] of tiers){
   for(let i=0;i<21;i++){
     const a=i*2.407,n=fract(i*.6192);
     const u=fract(t*(.38+.141*n)+n);
     const p=point(r+sin(a)*u*5.7,y+u*(7.4+n*4.86)-.5,x+cos(a)*w*(.68+u));
     const size=(.583+u)*(4+3.57*n);
     steam.add(p,size,size*.828,0xddf6ff,.527*(1-high)*sin(u*PI),n,a*.31);
   }
   for(let j=0;j<37;j++){
     const a=j*2.03,u=fract(t*1.02+j*.14113);
     const p=point(r+sin(a)*u*5.3,y+1+u*(1-u)*(8+3*sin(j)),x+cos(a)*w);
     lights.add(p,.229,.241,0xbeefff,.547*(1-high)*sin(PI*u),.34);
   }
 }
}
