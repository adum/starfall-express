import {v,axisX,axisY,axisZ,place,lerp,sin,cos,PI,smooth,abs,rng,tint} from './math.js';
import {Shape} from './shape.js';

const keel=0x382336,oak=0x783638,cedar=0xbd6241,trim=0xf6b856,verdigris=0x228588,rope=0x453143;
const width=z=>7.35-.0049*z*z-3.83*smooth(8,25,z);
const sheer=z=>2.82*smooth(7,24,z)+3.25*smooth(-11,-20,z);

// The timbers curve around transverse ribs. A few missing runs on the
// starboard side expose the interior, where the reef has grown through.
function hull(b,r){
 const pt=(z,j,k)=>v(k*width(z)*[.12,.54,.72,.84,.94,1,1,.992,.969,.93,.85][j],.59+1.19*j+sheer(z),z);
 for(let z=-21;z<24;z+=3){
   const next=z+3;
   for(const k of [-1,1]){
     for(let j=0;j<10;j++){
       const breach=k>0&&abs(z+1.5)<(j<4||j>8?0:r(3.5,8.1));
       if(!breach){
         const c=j<3?keel:j===6?verdigris:j===8?oak:r.pick([0x894033,0x9c4831,0x934037,0xae5032]);
         const a=pt(z,j,k),e=pt(next,j,k);
         b.quad(a,e,pt(next,j+1,k),pt(z,j+1,k),c,.17);
         b.bar(a,e,.082,.13,j===6||j===9?trim:keel,.3);
       }
       const p=pt(z,j,k),q=pt(z,j+1,k);
       b.bar(p,q,.259,.27,j===6?trim:oak,.14,axisZ);
     }
     const a=pt(z,10,k),e=pt(next,10,k);
     b.bar(a,e,.59,.44,trim,.57);
     if(z< -9||z>=9){
       b.rod(a,place(a,0,1.21,0),.153,cedar,7,.28);
       b.bar(place(a,0,1.21,0),place(e,0,1.21,0),.222,.18,trim,.47);
     }
     if(z< -9||z>=6){
       const p=pt(z+1.5,8,k),dir=v(k,0,-k*(width(next)-width(z))/3).normalize();
       const q=p.clone().addScaledVector(dir,.15);
       b.rod(p,q,.689,keel,16);
       b.hoop(q,dir,.609,.14,trim,16);
       b.rod(q,q.clone().addScaledVector(dir,.034),.461,z< -12?0xffc259:0x183458,14,z< -12?-.78:.45);
     }
   }
   b.quad(pt(z,10,-1),pt(z,10,1),pt(next,10,1),pt(next,10,-1),tint(oak,r(.84,1.15)));
 }
 for(const z of [-21,24]){
   for(let j=0;j<10;j++)b.quad(pt(z,j,-1),pt(z,j,1),pt(z,j+1,1),pt(z,j+1,-1),oak);
 }
 b.rod(v(0,14.1,18),v(0,19.42,34.1),.481,cedar,12,.33,.258);
 b.rod(v(0,19.42,34.1),v(0,19.91,35.6),.32,trim,12,.52,.22);
 for(let k of [-1,1])b.rod(v(k*3,13.5,19.7),v(0,19.48,34.25),.085,rope,6);
 // The remaining stern gallery, with a green copper roof.
 b.block(v(0,16.07,-17.1),7.82,4.26,7.71,keel);
 for(let k of [-1,1]){
   for(let j=0;j<4;j++){
     const z=-20+j*1.91;
     b.block(v(k*3.99,16.77,z),.24,2.01,1.52,0xffae59,-.72);
     b.block(v(k*4.18,16.77,z),.2,2.29,.136,verdigris,.45);
   }
   b.block(v(k*4.11,16.74,-17.1),.24,.131,7.96,trim,.55);
 }
 b.block(v(0,18.15,-17.1),9.48,.51,9.13,trim,.41);
 b.block(v(0,18.62,-17.1),9.07,.64,8.91,verdigris,.39);
}

function anchor(b){
 const x=6.98,y=7.13,z=12.87;
 const p=(h,w=0)=>v(x,h+y,z+w);
 for(let i=0;i<12;i++)b.hoop(p(3.86+.29*i,.214*i),i%2?axisX:axisZ,.304,.084,trim,10);
 b.hoop(p(3.03),axisX,.79,.192,verdigris,18);
 b.rod(p(2.33),p(-2.32),.268,verdigris,9,.48);
 b.rod(p(1.51,-1.5),p(1.51,1.5),.216,trim,9,.5);
 for(let k of [-1,1]){
   let q=p(-2.32);
   for(let i=1;i<=8;i++){
     const a=i*.17,end=p(-.031-2.28*cos(a),k*2.73*sin(a));
     b.rod(q,end,.252,verdigris,8,.4);
     q=end;
   }
   b.tri(p(-.76,1.6*k),p(1.09,2.68*k),p(-.91,3.43*k),trim,.44);
 }
}

function sail(b,r,z,y,w,h,tear){
 // Rows of surviving canvas are attached to the yard at their top
 // edge. Split the lower edge along the seams into tattered streamers.
 const pt=(u,t)=>v(w*u,y-t*h-.74*(1-u*u),z+1.99*sin(PI*t)*(.88-.43*u*u)+.79*u+.31*sin(7*u+5*t));
 const at=x=>v(x*w*1.11,y+.13,z+x*.79);
 b.rod(at(-1),at(1),.184,cedar,10,.31);
 for(let k of [-1,1]){
   b.rod(at(k),at(k*.93),.21,trim,10,.52);
   b.rod(at(k),v(0,y+2.65,z),.066,rope,6);
 }
 for(let i=0;i<26;i++){
   const u=i/13-1,u1=u+1/13;
   const depth=(i%8===2||i===22?r(.23,.67):r(.82,1))*(tear&&u>.13?.6:1);
   const c=tint(i%6===0?0xcbb282:0xffe1a9,r(.86,1));
   for(let j=0;j<8;j++){
     const a=j*.125;
     if(a>=depth)break;
     const end=Math.min(a+.125,depth);
     b.quad(pt(u,a),pt(u1,a),pt(u1,end),pt(u,end),j?c:0xbe4431,.11);
   }
 }
}

export function wreck(land,bed,g,lamps){
 const b=new Shape(),r=rng(825);
 hull(b,r);anchor(b);
 const base=v(0,11.85,-4),mast=v(0,40.1,-4);
 b.rod(base,mast,.623,cedar,12,.29,.347);
 for(let y of [15,21.3,29.7,34.42,39.72])b.cyl(v(0,y,-4),.66,.37,trim,10,.42);
 b.cyl(v(0,29.4,-4),1.48,1.14,oak,12,.18,2.02);
 b.hoop(v(0,30,-4),axisY,2,.136,trim,18);
 sail(b,r,-3.4,28.72,12.23,12.28,true);
 sail(b,r,-3.4,38.18,8.13,7.38,false);
 for(const k of [-1,1]){
   const a=v(k*6,13,-9.39),e=v(k*6,13,.75);
   const end=v(0,29.74,-4);
   for(let i=0;i<5;i++)b.rod(lerp(a,e,.25*i),end,.069,rope,6);
   for(let i=0;i<19;i++)b.rod(lerp(a,end,i*.046),lerp(e,end,i*.046),.058,rope,6);
 }
 b.rod(v(0,39,-4),v(0,18.9,-20),.08,rope,6);
 b.rod(v(0,39,-4),v(0,19.48,34.25),.087,rope,6);
 // The foremast has snapped and fallen over the port rail.
 b.rod(v(0,12.1,11),v(0,17.13,11),.62,oak,10,.47,.5);
 b.rod(v(0,16.42,11),v(-12.11,23.51,15.34),.48,cedar,10,.26,.32);
 b.rod(v(-7.12,20.52,5.2),v(-7.12,20.52,20.62),.207,cedar,9,.28);
 for(let i=0;i<7;i++){
   const a=v(-7.12,20.5,5.21+i*2.16),drop=r(1.06,6.6);
   b.quad(a,place(a,0,0,2.16),place(a,2,-drop,1.95),place(a,2,-drop,.13),0xb78658);
 }
 // Amber storm lanterns survive on the bowsprit and the stern gallery.
 const sockets=[v(0,19.72,35.2),v(4.11,18.84,-13.2),v(-4.11,18.84,-13.2),v(0,40.1,-4)];
 for(const p of sockets){
   b.cyl(place(p,0,.37,0),.131,1.02,verdigris,8,.47);
   b.cyl(place(p,0,.84,0),.57,.31,trim,8,.57,.43);
   b.cyl(place(p,0,1.55,0),.44,1.16,0xffad3e,8,-.93,.54);
   b.cyl(place(p,0,2.29,0),.77,.53,verdigris,8,.29,.18);
   for(let i=0;i<4;i++){
     const a=i*.5*PI;
     b.rod(place(p,.42*cos(a),.87,.42*sin(a)),place(p,.55*cos(a),2.18,.55*sin(a)),.06,trim,5,.46);
   }
 }
 const ship=b.mesh(land.view.surface,land.ground);
 ship.position.set(7.65,bed(7.65,-308)-2.96,-308);
 ship.rotation.set(-.109,-.186,.318,'YXZ');
 ship.updateMatrixWorld();
 for(const p of sockets)lamps.push({p:place(p,0,1.55,0).applyMatrix4(ship.matrixWorld),size:7.5,c:0xff852d});
 for(let i=0;i<38;i++){
   const z=r(-20,21);
   const p=v(r(.52,1)*width(z),12.24+sheer(z),z).applyMatrix4(ship.matrixWorld);
   if(i%7===0)g.kelp(p,r(3.97,7.48));
   else g.coral(p,r(1.19,3.57));
 }
 for(let i=0;i<23;i++){
   const z=r(-326,-282),x=r(13.8,19.79);
   const p=v(x,bed(x,z),z);
   g.rock(p,r(1.71,3.37),2.6,r(1.55,3.36));
   g.coral(place(p,0,2,0),r(1.66,3.44));
 }
}
