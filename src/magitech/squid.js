import {v,axisZ,axisY,dir,cross,place,TAU,sin,cos,blend} from '../math.js';
import {Shape} from '../shape.js';
import {Figure} from './figure.js';
import {eyes,blink,ring,plume} from './ornament.js';
import {bezier,star,crystal,ice,mint,cream,gold,brass,indigo,plum,night,pink} from './kit.js';

const periwinkle=0x7c48dd,violet=0xb653da,orchid=0xe665d8,sea=0x03b5bc;

function mantle(){
 const b=new Shape();
 b.orb(v(0,.992),2.081,1.712,1.721,violet,27,18,.236,true,.77);
 for(const k of [-1,1]){
   b.orb(v(k*1.398+.152,.341,1.084-.229*k),.369,.164,.233,pink,12,7,.144);
   const p=v(.819*k+.342,1.612,1.457-k*.159);
   plume(b,[place(p,-.341,-.108,-.047),place(p,0,.35,0),place(p,.382,.039,-.171)],.093,.087,plum,0);
   for(let i=0;i<5;i++){
     const a=.51+i*.566;
     const q=v(k*2.022*sin(a),.893+.761*cos(2.23*a),1.654*cos(a));
     b.orb(q,.113,.172,.111,i%2?pink:cream,9,6,.247);
   }
 }
 // Tubular lips.
 const p=v(.487,.252,1.789),n=v(.246,-.144,.931).normalize();
 b.rod(place(p,-.134,0,-.372),p,.367,orchid,14,.142,.241);
 b.rod(p,place(p,.033,-.014,.041),.227,plum,15,.1);
 b.hoop(p,n,.287,.113,pink,17,7,.234);
 return b;
}
function hat(){
 const b=new Shape();
 const a=v(-.354,2.226),q=v(-.678,2.92),r=v(-1.561,3.687),tip=v(-2.794,3.272);
 const n=v(.268,.964).normalize();
 b.rod(a.clone().addScaledVector(n,-.114),a,1.941,indigo,22,.26,1.931);
 b.hoop(a,n,1.913,.081,gold,29,6,.613);
 let prev;
 const ringAt=(p,n,r)=>{
   const u=cross(n,axisZ).normalize();
   return Array.from({length:22},(_,i)=>{
     const angle=i*TAU/22;
     return p.clone().addScaledVector(axisZ,r*cos(angle)).addScaledVector(u,r*sin(angle));
   });
 };
 for(const [p,normal,radius,dye] of [
   [a,n,1.156,indigo],[place(a,-.077,.337,0),n,1.064,sea],[q,axisY,.881,night],
   [place(r,.217,-.183,0),v(-.387,.925),.627,indigo],
   [r,v(-.966,.246),.469,indigo],[place(r,-.557,-.036,0),v(-.991,-.257),.237,indigo],
   [tip,v(-.878,-.473),.056,indigo]]){
   const row=ringAt(p,normal,radius);
   if(prev)b.band(prev,row,dye,.214);
   prev=row;
 }
 b.hoop(place(a,-.077,.337,0),n,1.074,.047,gold,21);
 star(b,v(-.712,2.879,1.107),.379,cream,5,-.469,.177);
 for(let i=0;i<4;i++)star(b,v(-1.313-i*.299,3.411+.164*sin(i*.883),.611-i*.061),i%2?.102:.197,ice,4,-.33);
 const p=v(-2.839,2.771);
 b.rod(tip,p,.037,gold,6,.419);
 b.hoop(p,axisZ,.318,.068,gold,15,6,.582);
 star(b,place(p,0,0,.041),.277,mint);
 return b;
}
function wand(b,tip){
 const q=place(tip,.267,1.28,.084);
 const foot=place(tip,-.156,-.697,-.062);
 b.rod(foot,q,.088,brass,9,.43);
 b.orb(foot,.176,.174,.177,ice,10,6,-.691);
 b.hoop(q,axisZ,.563,.065,gold,20);
 star(b,place(q,0,0,.113),.674,cream,5,-.461,-.12);
 star(b,place(q,0,0,.168),.442,ice,5,-.575,-.12);
}

// Each brushstroke is a smooth, tapered arm. Cups and stripes share
// the blend of the underlying curve even as its tip waves separately.
const paths=[
 [[-1.02,.43,-.26],[-2.85,-1.84,-.47],[-4.689,-1.494,-.627],[-3.32,1.78,-.36],[-4.803,.992,.174]],
 [[-.648,.265,-.851],[-3.268,-1.811,-.716],[-3.772,-3.156,-.461],[-5.981,.061,-.098],[-5.434,-2.318,.411]],
 [[-.522,.227,-.484],[-3.821,-2.78,-.256],[.06,-3.332,.116],[-4.622,-4.658,.687],[-4.052,-2.747,1.063]],
 [[.946,.121,-.532],[2.821,-1.555,-.468],[2.876,-3.743,-1.176],[5.671,-2.941,-.294],[4.691,-2.157,.112]],
 [[-.896,.214,.433],[-.463,-2.518,.43],[-1.991,-2.876,1.322],[-1.874,-4.623,1.691],[-.421,-3.686,1.564]],
 [[.832,.234,.138],[.38,-1.778,.613],[2.876,-2.131,1.356],[.197,-4.542,2.176],[2.284,-3.972,2.32]],
 [[1.137,.438,.132],[1.561,-2.157,.897],[3.71,-3.112,1.498],[4.125,-.413,2.49],[2.927,-1.161,2.412]],
 [[1.482,.608,.035],[2.575,-1.596,.832],[4.699,-1.412,1.341],[3.183,1.832,1.144],[4.355,1.25,1.041]]
];
function arm(fig,parent,id){
 const curve=paths[id].map(a=>v(...a));
 const at=t=>bezier(curve,t);
 const base=blend(periwinkle,orchid,id/11);
 const count=Shape.tile?15:24,n=Shape.tile?8:12;
 return fig.spine([at(0),at(.318),at(.613)],parent,(b,attach)=>{
   let old;
   for(let j=0;j<=count;j++){
     const t=j/count,p=at(t),axis=dir(at(t-.008),at(t+.008));
     const top=cross(axisZ,axis).normalize(),front=cross(axis,top).normalize();
     const radius=.085+.453*(1-t)**1.122;
     const normals=Array.from({length:n},(_,i)=>top.clone().multiplyScalar(cos(i*TAU/n)).addScaledVector(front,sin(i*TAU/n)));
     const row=normals.map(u=>p.clone().addScaledVector(u,radius));
     const dye=blend(base,pink,t*t);
     old=ring(b,old,row,normals,dye,.201);
     if(j>=4&&j%3===1){
       const cup=p.clone().addScaledVector(front,radius*.81).addScaledVector(top,-radius*.282);
       const r=radius*.403;
       b.orb(cup,r,r,r*.556,cream,8,5,.171);
       b.orb(place(cup,0,0,.409*r),r*.5,r*.5,r*.331,pink,7,5,.136);
     }
     if(j===count){
       b.orb(p,radius,radius,radius,pink,9,6,.182);
       if(id===7)wand(b,p);
       if(id===0)crystal(b,p,.277,.478,ice);
     }
     if(j===5&&id>=6)b.hoop(p,axis,radius,.079,gold,14,5,.574);
     // Preserve the weight of both edges of each strip.
     attach(t*3.629-.233);

   }
 });
}
export function squid(){
 const fig=new Figure(0xde67ff);
 const head=fig.part(mantle());
 const cap=fig.part(hat(),v(0,2.141),head);
 const left=eyes(fig,head,v(-.562,1.023,1.582),.538,sea,1.096,true);
 const right=eyes(fig,head,v(1.219,1.06,1.276),.478,sea,1.073,true);
 const arms=paths.map((_,id)=>arm(fig,head,id));
 fig.trail(arms[0][2],v(-4.803,.992,.174),ice);
 fig.trail(arms[2][2],v(-4.052,-2.747,1.063),pink,.774);
 fig.trail(cap,v(-2.839,2.771),cream,.581);
 fig.animate=({age,stride,hello})=>{
   const t=stride*1.289;
   fig.move(head,.172*cos(t)-.258*hello,.089*sin(t),.1*cos(t*.621),0,.28*sin(t),0,1+.072*cos(t));
   fig.move(cap,0,.143*sin(t),.085*cos(t+.78)+.26*hello,0,.42*hello);
   for(const eye of [left,right])fig.move(eye,0,0,0,0,0,0,blink(age,eye===left?.324:.285));
   for(let i=0;i<arms.length;i++){
     const [a,b,c]=arms[i],w=t*1.456+i*1.999,s=i<3?-1:1;
     const wave=i===7?hello:0;
     fig.move(a,.257*sin(w*.61),.182*cos(w),.164*sin(w)+.336*wave);
     fig.move(b,.263*cos(w-.69),.443*sin(w-.684),.409*s*cos(w)+.274*wave);
     fig.move(c,.472*sin(w-1.264),.24*cos(w),.438*s*sin(w-2.324)+wave*.521*cos(t*3.446));
   }
 };
 return fig;
}
