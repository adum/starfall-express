import {v,PI,sin,cos,axisY,smooth} from '../math.js';
import {Shape} from '../shape.js';
import {mazeMap,pavement,cellSize,sideLanes,mazeRows,mazeOffset} from './maze-map.js';

const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
function boundary(tile){
 const {x,z,w,d,edges}=tile;
 const points=[];
 for(let i=0;i<4;i++){
   const [u,r]=corners[i],prev=edges[(i+3)%4],next=edges[i];
   const x0=x+u*w*.5,z0=z+r*d*.5;
   if(prev&&next){
     // Quarter-circle cap where two exposed edges of this square meet.
     for(let t=0;t<=3;t++){
       const a=(2-i-t/3)*PI*.5;
       points.push([x0-1.156*u,z0-1.156*r,cos(a),sin(a),true]);
     }
   }else{
     const dx=i%2?next:prev,dz=i%2?prev:next;
     points.push([x0-1.156*u*dx,z0-1.156*r*dz,u*dx,r*dz,next]);
   }
 }
 return points;
}

function wallTile(b,tile,late){
 const path=boundary(tile);
 const main=late?0x9732f6:0x1c4cff;
 const edge=late?0xff55d2:0x28acf9;
 const top=late?0x291044:0x0b1451;
 const project=(y,r)=>path.map(([x,z,u,w])=>v(x+u*r,y,z+w*r));
 let prior=project(-1.31,1.156);
 const rise=(y,r,c,finish,shade=c)=>{
   const next=project(y,r);
   for(let j=0;j<next.length;j++){
     if(!path[j][4])continue;
     const k=(j+1)%next.length;
     b.quad(prior[j],prior[k],next[k],next[j],c,finish,null,shade);
   }
   prior=next;
 };
 rise(-.619,1.156,0x060d46,-.982,main);
 rise(-.363,1.156,main,-1);
 rise(1.414,1.156,0x0b0d27,-1,0x1b1956);
 rise(1.684,1.156,main,-1);
 rise(1.886,.998,edge,-1);
 rise(1.911,.725,main,-1);
 rise(1.916,.524,0x08083a,-1);
 rise(1.921,.383,edge,-1);
 b.cap(prior,top,-.937,false,axisY);
 // Close the inset stripes at the inside of an L. Two adjacent
 // strips are occupied here but the diagonal square is open.
 for(let i=0;i<4;i++){
   if(!tile.corners[i]||tile.edges[i]||tile.edges[(i+3)%4])continue;
   const [a,c]=corners[i];
   const pt=(r,t)=>v(tile.x+a*(tile.w*.5-r*cos(t)),1.934,tile.z+c*(tile.d*.5-r*sin(t)));
   for(let n=0;n<3;n++){
     const l=n*PI/6,h=l+PI/6;
     for(const [r1,r2,col] of [[0,.158,edge],[.158,.431,main],[.431,.632,0x08083a],[.632,.773,edge]]){
       const p=pt(r2,l),q=pt(r2,h);
       if(!r1)b.tri(p,q,pt(0,l),col,-1,axisY);
       else b.quad(p,q,pt(r1,h),pt(r1,l),col,-1,axisY);
     }
   }
 }
}

export function* labyrinth(land){
 const {view,route,seed}=land;
 const map=land.board=mazeMap(route,seed);
 const pieces=[],late=land.late;
 const parts=pavement(map.walls);
 const length=mazeRows*cellSize;
 const width=(2*sideLanes+1)*cellSize;
 const floor=new Shape();
 floor.block(v(0,-2.286,-mazeOffset-length*.5),width+4.43,2.16,length+3,0x090626,-1);
 for(let j=0;j<=mazeRows;j++){
   const z=-mazeOffset-j*cellSize;
   floor.block(v(0,-1.175,z),width+3,.028,.061,0x25134b,-1);
 }
 for(let j=0;j<=sideLanes*2+1;j++){
   floor.block(v((j-sideLanes-.5)*cellSize,-1.177,-mazeOffset-length*.5),.055,.025,length,0x25134b,-1);
 }
 pieces.push(floor.mesh(view.surface,land.ground));
 yield;
 // Split the rows for both culling and incremental construction.
 for(let j=0;j<parts.length;j+=44){
   const b=new Shape();
   for(const piece of parts.slice(j,j+44))wallTile(b,piece,late);
   pieces.push(b.mesh(view.surface,land.ground));
   yield;
 }
 land.updaters.push(({age})=>{
   const show=age>=-1.68&&age<10.2;
   map.drop=-94*smooth(8.437,10.144,age);
   for(const mesh of pieces){mesh.visible=show;mesh.position.y=map.drop}
 });
}
