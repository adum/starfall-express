import {abs,rng,hash} from '../math.js';

// The two outside lanes are a full 16.52 metres apart. One cell is
// half the width of the bend, so the straightaways are valid corridors.
export const cellSize=8.26,wallWidth=2.876,mazeOffset=1.55,mazeRows=17,sideLanes=12;
const xAt=i=>i*cellSize;
const zAt=j=>-mazeOffset-(j+.5)*cellSize;

export function mazeMap(route,seed){
 const rand=rng(seed+7127);
 const nodes=[],links=[],walls=[];
 const nx=2*sideLanes+1;
 const cell=(x,y)=>x< -sideLanes||x>sideLanes||y<0||y>=mazeRows?null:nodes[y*nx+x+sideLanes];
 for(let j=0;j<mazeRows;j++)for(let i=-sideLanes;i<=sideLanes;i++){
   const x=xAt(i),z=zAt(j);
   nodes.push({i,j,x,z,next:[],margin:abs(route.atZ(z).x-x)});
 }
 const leader=new Map(nodes.map(n=>[n,n]));
 function find(n){
   let root=n;
   while(leader.get(root)!==root)root=leader.get(root);
   while(n!==root){const parent=leader.get(n);leader.set(n,root);n=parent}
   return root;
 }
 // Each edge separates two cells, with a wall at right angles to it.
 // Reserve a clear path for the coaches before growing the rest.
 function edge(i,j,horizontal){
   const a=cell(i,j);
   const b=horizontal?cell(i+1,j):cell(i,j+1);
   const u=2*(i+sideLanes)+1+(horizontal?1:0),w=2*j+1+(horizontal?0:1);
   const x=(i+(horizontal?.5:0))*cellSize,z=zAt(j+(horizontal?0:.5));
   const dx=horizontal?wallWidth:cellSize+wallWidth,dz=horizontal?cellSize+wallWidth:wallWidth;
   let margin=Infinity;
   for(let l=-dz/2;l<=dz/2+.00001;l+=dz/8)margin=Math.min(margin,abs(route.atZ(z+l).x-x)-.5*dx);
   const must=margin<2.56;
   if(a&&b){
     const weight=hash(Math.abs(i)*47+j,horizontal?19:22,seed);
     links.push({u,w,a,b,must,weight});
   }else if(!must)walls.push({u,w});
 }
 for(let j=0;j<mazeRows;j++)for(let i=-sideLanes-1;i<=sideLanes;i++)edge(i,j,true);
 for(let j=-1;j<mazeRows;j++)for(let i=-sideLanes;i<=sideLanes;i++)edge(i,j,false);
 // A spanning tree joins every cell. Extra edges avoid long dead
 // ends so the wind-up bugs can circle back and trail the train.
 links.sort((a,b)=>Number(b.must)-Number(a.must)||a.weight-b.weight);
 for(const link of links){
   const {a,b,u,w}=link;
   const p=find(a),q=find(b);
   if(p===q&&!link.must&&rand()>.186)walls.push({u,w});
   else{
     link.open=true;
     a.next.push(b);b.next.push(a);leader.set(q,p);
   }
 }
 return {nodes,cell,walls,open:links.filter(e=>e.open)};
}

// For every wall, join its end squares to the intervening strip.
// An exposed edge only occurs once, even at a four-way junction.
export function pavement(walls){
 const cols=4*sideLanes+3,ny=2*mazeRows+1;
 const bits=new Uint8Array(cols*ny);
 for(const {u,w} of walls){
   const i=w*cols+u,d=u%2?1:cols;
   bits[i]=bits[i-d]=bits[i+d]=1;
 }
 const tiles=[];
 const filled=(i,j)=>i>=0&&i<cols&&j>=0&&j<ny&&bits[j*cols+i];
 const xs=i=>(i*.5-sideLanes-.5)*cellSize;
 const zs=j=>-mazeOffset-.5*j*cellSize;
 for(let j=0;j<ny;j++)for(let i=0;i<cols;i++){
   if(!filled(i,j))continue;
   tiles.push({
     x:xs(i),z:zs(j),w:i%2?cellSize-wallWidth:wallWidth,d:j%2?cellSize-wallWidth:wallWidth,
     edges:[!filled(i,j-1),!filled(i+1,j),!filled(i,j+1),!filled(i-1,j)],
     corners:[!filled(i-1,j-1),!filled(i+1,j-1),!filled(i+1,j+1),!filled(i-1,j+1)]
   });
 }
 return tiles;
}
