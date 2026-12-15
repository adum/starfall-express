import {v,axisY,sin,cos,abs,min,max,sqrt,clamp,smooth,lerp,hash,blend,tint,floor} from './math.js';

// Only refine the strip of snow with footprints. The perimeter links
// one-for-one to the larger triangles of the regular cross-track grid.
const steps=[[158.8,-11.25],[164.071,-9.75],[169.6,-12.281],[175,-10.4],
 [180.142,-13.365],[185.616,-10.97],[190.971,-13.468],[195.338,-10.567]];
const start=155.5,end=199.25,inner=3,outer=10;
export const cutSteps=(s,j)=>s>start&&s<=end&&j>inner&&j<=outer;
function stamp(s,x){
 const index=clamp(Math.round((s-158.67)/5.24),0,steps.length-1);
 const [ds,dx]=steps[index],k=index%2?1:-1;
 const a=s-ds,c=x-dx;
 const l=a+.196*k*c,w=c-.196*k*a;
 const t=l+.326;
 const ball=(w/(1.054+.093*t))**2+(t/1.293)**2;
 const toe=clamp(Math.round(w/.793),-1,1);
 const pad=((w-toe*.793)/.412)**2+((l-1.421+.184*toe*toe)/.493)**2;
 const dist=sqrt(min(ball,pad));
 const rough=.048*sin(11.6*x+12.92*s)*cos(x*6.81-2.662*s);
 const d=dist+rough;
 const low=1-smooth(.614,1.053,d);
 const rim=smooth(.877,1.032,d)*smooth(1.403,1.056,d);
 const h=-(ball>pad?.184:.279)*low+.074*rim;
 return [h,smooth(1.091,.757,d)*(.712+.221*smooth(.19,.899,dist))];
}
export function* impressions(b,cols,first,tile){
 const f=tile?7:10,n=outer-inner,m=(end-start)/1.75;
 const W=n*f,H=m*f;
 const field=new Uint32Array((H+1)*(W+1));
 const idx=(i,j)=>field[i*(W+1)+j];
 const base=(i,j)=>first+i*cols.length+inner+j;
 const point=i=>v(b.pos[i*3],b.pos[i*3+1],b.pos[i*3+2]);
 const tri=(a,c,d)=>b.idx.push(a,c,d);
 for(let i=0;i<=H;i++){
   const s=start+1.75*i/f,Y=floor(i/f),y=i/f-Y;
   for(let j=0;j<=W;j++){
     const X=floor(j/f),x=j/f-X;
     const q=base(Y,X),at=i*(W+1)+j;
     if(i===0||i===H||j===0||j===W){
       if(i%f===0&&j%f===0)field[at]=q;
       continue;
     }
     const across=cols[X+inner]*(1-x)+cols[X+inner+1]*x;
     const [h,d]=stamp(s,-across);
     const near=lerp(point(q),point(q+1),x),far=lerp(point(q+cols.length),point(q+cols.length+1),x);
     const p=lerp(near,far,y);p.y+=h;
     const color=blend(0xe5f7ff,0x406ba8,d);
     field[at]=b.vert(p,axisY,color,.112);
     if(i>1&&j>1){
       tri(idx(i-1,j-1),idx(i,j-1),idx(i-1,j));
       tri(idx(i,j-1),idx(i,j),idx(i-1,j));
     }
   }
   if(i%27===0)yield;
 }
 // Fans close the patch without T-junctions, including the four corners.
 function close(num,edge,line){
   for(let i=0;i<num;i+=f){
     const from=max(i,1),to=min(i+f,num-1),mid=i+floor(f/2);
     const a=edge(i),c=edge(i+f);
     for(let j=from;j<to;j++)tri(j<mid?a:c,line(j),line(j+1));
     tri(a,line(mid),c);
   }
 }
 close(W,j=>idx(0,j),j=>idx(1,j));
 close(H,i=>idx(i,W),i=>idx(i,W-1));
 close(W,j=>idx(H,W-j),j=>idx(H-1,W-j));
 close(H,i=>idx(H-i,0),i=>idx(H-i,1));
}
