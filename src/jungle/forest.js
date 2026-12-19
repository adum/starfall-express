import {v,place,sin,cos,TAU,PI,rng,smooth,fbm} from '../math.js';
import {Shape} from '../shape.js';
import {bough,tree,crown} from './roots.js';
import {site} from './temple.js';

// A pair of dissected jungle ridges, a much lower mossy bank, then
// strands of vegetation reach out into the moat from the stone walk.
function bank(s){
 return 54-22*smooth(76,142,s)*smooth(287,237,s)+16*smooth(400,524,s);
}

export function* forest(land){
 const {route,garden:{spray,fronds,flush}}=land;
 const r=rng(143819+land.seed);
 for(const side of [-1,1]){
   const b=new Shape(),seed=land.seed+side;
   let prev;
   for(let i=-31;i<=141;i++){
     const s=i*5,z=-s,center=route.atZ(z);
     const edge=bank(s)+6.36*sin(s*.077+side)+3.16*cos(s*.092-side);
     const x0=side*Math.max(5.97,edge);
     const row=[];
     for(let j=-1;j<41;j++){
       const d=(j+1)**1.331*2.12;
       const x=center.x+x0+side*(d+r(-1.25,1.22));
       const hill=fbm(x*.013,z*.012,seed);
       const ridge=smooth(59,205,d);
       const h=j===-1?-5.3:-1.89+hill*5.19+(hill*126-21)*ridge+r(-1.03,1.03);
       const shade=r.pick([0x53762b,0x466b29,0x224e32,0x2c6037,0x36592e]);
       const k=b.vert(v(x,h,z),v(0,1,0),j<0?0x382e28:shade);
       row.push(k);
       if(i>-31&&j>=0){
         const t=prev[j];
         b.idx.push(t,k-1,k,k,t+1,t);
       }
       if(j>0&&j<31&&r()<(j>10?.157:.139)){
         const w=r(20,34);
         spray('walnut',v(x,h-4,z),w,w*r(.777,1.27),r(-.861,.861),r(.48,.85),side*r(-5,5),r(-.38,.38));
       }
     }
     prev=row;
     if(i%19===0){flush();yield}
   }
   b.mesh(land.view.surface,land.ground);
   let trees=new Shape();
   for(let i=-13;i<=78;i++){
     const d=i*8+r(-3,3),z=-d,{x}=route.atZ(z);
     const edge=Math.max(10,bank(d)+5*sin(d*.077+side)+3.16*cos(d*.092-side));
     const p=v(x+(edge+r(4,18))*side,-2.35,z);
     const size=r(15,35)*(d<78?1:1.11);
     tree(land,p,size,r(7.51,14.92),r,false,trees);
     if(i%2===0){
       for(let j=0;j<4;j++){
         const q=place(p,side*r(9,52),12,r(-7,7));
         crown(land,q,r(18,31),r,false);
       }
     }
     for(let j=0;j<9;j++){
       const w=r(3,8),q=v(x+side*r(edge-.719,edge+8),-2.51,z+r(-6,6));
       spray(j%2?'arum':'fern',q,w,w*r(.627,.918),r(-1.4,1.4),r(.661,1.184),r(-1.53,1.817));
     }
     if(i%9===0||i===78){
       trees.mesh(land.view.surface,land.ground);trees=new Shape();
       flush();yield;
     }
   }
   flush();
 }
 // On both approaches, rows of sugar palms open out to give the gates
 // their own patch of bright sky. Their leaves bend back towards the water.
 for(const [s,x,h] of [
   [-39,21,24],[-13,-24,28],[3,31,21],[36,-25,21],[57,31,16],[79,-42,24],
   [84,28,19],[126,-28,23],[137,38,28],[167,-36,27],[212,26,22],[251,-31,25],
   [277,16,20],[291,19,15],[319,-40,26],[341,32,24],[351,-29,16],[368,26,23],
   [421,-42,26],[460,52,32],[504,-45,21]
 ]){
   const {at}=site(land,s,x,0);
   const p=at(0,-2.76,0);
   p.y=-2.73;
   const b=new Shape();
   b.orb(p,9.47,2.86,8.72,0x384226,17,6,0,false,.59);
   for(let i=0;i<3;i++){
     const q=place(p,r(-5,5),2,r(-4,4)),height=h*r(.63,1.08);
     const tip=place(q,r(-4,4),height,r(-2,2));
     const mid=place(q,r(-1.34,1.34),height*.44,r(-.79,.79));
     bough(b,[q,mid,tip],[.64,.39,.307],0x8e6f4d,8,5);
     fronds(tip,r(0,PI),r(.79,1.34),r);
   }
   b.mesh(land.view.surface,land.ground);
   for(let i=0;i<33;i++){
     const a=r(0,TAU),d=r(1.7,10.57),w=r(2.73,5.41);
     const q=place(p,d*sin(a),2.69-d*.232,d*cos(a));
     spray(i%3?'fern':'arum',q,w,w*r(.67,1.148),a,r(.662,1.211),r(-1,1));
   }
   flush();yield;
 }
 // Long trunks bracket the covered walk. Their crowns meet above the track.
 for(const [s,x,h,w] of [
   [-21,-23,29,15],[29,36,34,14],[61,-48,28,16],[97,52,34,13],
   [132,-31,38,14],[160,27,35,16],[183,-25,41,20],[208,24,36,13],[234,-22,36,15],
   [252,24,47,22],[287,-32,34,15],[307,43,33,17],[345,-58,41,16],
   [369,45,28,13],[399,-28,37,18],[405,39,32,14],[454,-49,30,18]
 ]){
   const {at}=site(land,s,x,0);
   const p=at(0,-2.46,0);p.y=-2.46;
   tree(land,p,h,w,r);
   const b=new Shape();
   b.orb(p,7.9,2.34,7.11,0x32411a,15,5,.04,false,.53);
   b.mesh(land.view.surface,land.ground);
   for(let j=0;j<21;j++){
     const a=r(0,TAU),size=r(3,8);
     const q=place(p,r(-7,7),r(.11,1.27),r(-6.69,6.68));
     if(land.clear(q.x,q.z)>6.06)spray(j%2?'fern':'arum',q,size,size*r(.74,1.126),a,r(.63,1.225),1);
   }
   flush();yield;
 }
}
