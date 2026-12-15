import {v,axisX,axisZ,TAU,sin,cos,place,mix} from './math.js';
import {Shape} from './shape.js';
import {paint} from './stock.js';
import {glassRoof,transoms,railBed,rib,panelPlan,gap} from './glazing.js';
const {gold,bronze,red,cherry,navy,steel,silk,sun,ivory}=paint;
export const pair=[-1,1];

// Fixed length scissors constrain adjacent runners. Both ends of each bar
// describe the same pin position as the adjacent bar throughout the stroke.
function scissors(kit,bay,plan){
 const {n,head,end,bottom}=bay;
 const {step,outer,length,park}=plan;
 const first=head+length-.03,nLinks=2*(n-1),ym=bottom+.604;
 const armLength=Math.hypot(step*.5,.412);
 const sets=[];
 const legs=[new Shape(),new Shape()];
 const pin=new Shape(),axle=new Shape();
 for(let side of pair){
   const x=(outer+.111)*side,q=v(x,ym,first);
   const shaft=(b,y,r0,r1,width,c)=>b.rod(v(side*(outer+r0),y,0),v(side*(outer+r1),y,0),width,c,8,.619);
   // The two layers of bronze bars pass each other on opposite sides of the pin.
   for(let i=0;i<2;i++){
     const b=legs[i],u=side*(outer+.101+i*.048);
     b.block(v(u,0,0),.041,.081,armLength,i?gold:bronze,.59);
     b.block(v(u+side*.022,0,0),.007,.033,armLength-.065,i?ivory:red,.6);
   }
   shaft(pin,0,.073,.19,.063,navy);shaft(pin,0,.189,.205,.043,gold);
   shaft(axle,0,.072,.182,.061,bronze);
   shaft(axle,0,.181,.205,.042,steel);
   kit.fixed.block(place(q,0,0,0),.11,armLength+.094,.103,navy,.44);
 }
 for(let j=0;j<nLinks;j++){
   const up=kit.part(legs[0]),down=kit.part(legs[1]),center=kit.part(pin);
   const top=kit.part(axle),foot=kit.part(axle);
   sets.push({up,down,center,top,foot});
 }
 const lastHi=kit.part(axle),lastLo=kit.part(axle);
 kit.actions.push(({reach})=>{
   let pitch=mix(park,step,reach)*.5;
   let a=Math.acos(pitch/armLength),height=.5*armLength*sin(a);
   for(let j=0;j<nLinks;j++){
     let {up,down,center,top,foot}=sets[j];
     let z=first+pitch*j;
     center.position.set(0,ym,z+.5*pitch);
     up.position.copy(center.position);down.position.copy(center.position);
     up.rotation.x=-a;down.rotation.x=a;
     top.position.set(0,ym+height,z);foot.position.set(0,ym-height,z);
   }
   lastHi.position.set(0,ym+height,first+pitch*nLinks);
   lastLo.position.set(0,ym-height,first+pitch*nLinks);
 });
}
function carriageDrive(kit,bay,plan,leader){
 const {outer:W,length:L,n,head,step,park}=plan;
 const y=bay.bottom;
 const driveWheel=new Shape();
 const f=new Shape();
 for(let k of pair){
   const x=k*(W+.124);
   f.block(v(x,y+.582,-.027),.068,1.168,.157,navy,.57);
   f.block(v(x+k*.056,y+.527,-.032),.041,.925,.059,steel,.71);
   const p=v(k*(W+.132),0,0);
   const barrel=(a,b,r,c)=>driveWheel.rod(place(p,k*a,0,0),place(p,k*b,0,0),r,c,16,.69);
   barrel(-.111,.051,.209,navy);barrel(.05,.082,.163,bronze);barrel(.081,.093,.129,silk);
   for(let i=0;i<8;i++){
     const t=i*TAU/8,c=cos(t),s=sin(t);
     driveWheel.bar(place(p,.098*k,.077*c,.077*s),place(p,.098*k,.177*c,.177*s),.05,.04,gold,.68,axisX);
   }
   barrel(.088,.134,.071,sun);
 }
 const wheel=kit.part(driveWheel,leader,0,y+.209,.008);
 kit.solid.add(leader,f);
 kit.actions.push(({reach})=>{wheel.rotation.x=(n-1)*(step-park)*reach/.211});
}
export function buildCanopy(kit,bay){
 const plan=panelPlan(bay);
 const {head,bottom,n}=bay;
 const {length:L,step,park}=plan;
 const ribs=[];
 railBed(kit.fixed,bay,plan);transoms(kit,bay,plan);
 for(let j=0;j<n;j++){
   const metal=new Shape(),glass=new Shape();
   rib(metal,bay,j,plan);
   glassRoof(glass,bay.w+j*gap,bay.crown+j*gap,bay.shoulder+j*gap,bottom+.082,L);
   const joint=kit.part(metal);
   kit.glass.add(joint,glass);
   ribs.push(joint);
 }
 kit.actions.push(({reach})=>{
   const spacing=mix(park,step,reach);
   for(let i=0;i<n;++i)ribs[i].position.z=head+L+spacing*i;
 });
 const leader=ribs[n-1];
 scissors(kit,bay,plan);
 carriageDrive(kit,bay,plan,leader);
 return {leader,plan};
}

// Three concentric piston pieces. The tubes slide inside one another with
// a minimum amount engaged, rather than changing the length of a mesh.
export function ram(kit,parent,side,length,r=.105){
 const sleeve=new Shape(),center=new Shape(),rod=new Shape();
 const section=(b,f,t,w,c,w2=w)=>b.rod(v(0,0,f*length),v(0,0,t*length),r*w,c,10,.723,r*w2);
 section(sleeve,0,.96,1.11,cherry);
 section(sleeve,.051,.813,1.175,red);
 for(let z of [.042,.156,.789,.887])section(sleeve,z,z+.055,1.215,gold);
 section(sleeve,.93,1,1.225,navy);
 section(center,0,.987,.957,bronze);
 section(center,.133,.977,.91,gold);
 section(center,.926,1,1.036,steel);
 section(rod,0,1,.647,0xccccbd);section(rod,.895,.976,.787,bronze);
 const a=kit.part(sleeve,parent),b=kit.part(center,a),c=kit.part(rod,b);
 return (start,end)=>{
    let dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z;
    let dist=Math.hypot(dx,dy,dz),q=(dist-length)*.5;
    a.position.copy(start);
    a.quaternion.setFromUnitVectors(axisZ,v(dx/dist,dy/dist,dz/dist));
    b.position.z=q;c.position.z=q;
 };
}
export function bearing(b,k,p,r,deep=.148,c=gold){
 const cap=(d0,d1,w,col)=>b.rod(place(p,k*d0,0,0),place(p,k*d1,0,0),w,col,12,.637);
 cap(-.82*deep,.1*deep,r,navy);
 cap(.075*deep,.32*deep,r*.879,c);
 cap(.319*deep,.64*deep,r*.576,bronze);
 cap(.638*deep,.81*deep,r*.367,sun);
}

