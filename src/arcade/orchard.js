import {v,place,sin,cos,PI,rng,windowed,floor,tint} from '../math.js';
import {Shape} from '../shape.js';
import {icon,Pixels} from './pixels.js';
import {palette,cream,white,cyan,gold,sun,melon} from './art.js';

function appleTree(berry){
 const p=icon(`
 ........jjjjjjj........
 ......jjggggggggg......
 ....jjggwgggggggggg....
 ...jggwggggggggggggg...
 ..jgwwgggggggggggggge..
 ..jgwggggggggggggggge..
 .jgggggggggjggggeeegge.
 .jggggggggeeeggeeeegge.
 gggeggggeeeggggeegggeee
 ggeeegeeegggggggggggeee
 eeegeegggegggggggggeeed
 eeeeeegeeeegeggggeeeedd
 .deeeeeeeeeeeeeeeeeedd.
 .dddeeeeeebhaaeeeeedd..
 ...ddddddbbhaaddddd....
 .....bbbbbbbaaaaa......
 ........bbbhha.........
 .........bbha..........
 .........bbha..........
 .........bbha..........
 .........bbha..........
 ........bbbhha.........
 .......bbhbhhaa........
`,{j:0xc7fc5b,g:0x74e232,w:0xf8ff83,e:0x15b951,d:0x0a8054,b:0x671e4b,h:0xc24e27,a:0xff9833});
 const apple=icon('..e. .ryr rwor mrrr .mm.',{...palette,...(berry?{r:0x8970fb,m:0x6822a9,o:0xeb56fa}:{})});
 p.add(apple,6,2).add(apple,14,4).add(apple,2,8).add(apple,10,8).add(apple,18,7);
 return p.outline(0x282054);
}
function bloom(kind){
 const flower=icon(`
 ...ooo...
 ..owooo..
 owwollooo
 oolyyyaoo
 oolyyyaoo
 ..ooaoo..
 ...ooo...
 ....e....
 ggg.e..gg
 .gggeggg.
 ..eeeee..
 ...ee....
`,{...palette,o:[white,0xff458c,0xff9130,0xab6dfe][kind]});
 return flower.outline(0x44194b);
}

export function gardenArt(add){
 for(let k=0;k<2;k++)add('tree'+k,appleTree(k));
 for(let k=0;k<4;k++)add('bloom'+k,bloom(k));
 add('stream',new Pixels(1,6).fill(0,0,1,6,white));
}

// Front faces point along local +Z. Shorter versions are the little
// tile-roofed pump houses feeding the waterfalls.
function mill(tower){
 const b=new Shape();
 const body=tower?[8.8,8,7,6.2]:[9];
 const roof=tower?[8.6,7,5.4,3.8,2.2]:[11,9,7,5,3,1];
 const coral=0xff5e48,wall=0xffe1ae,trim=0x92204e,blue=0x302573;
 let y=0;
 for(const [i,w] of body.entries()){
   const h=tower?3.21:5.83;
   const z=w*.5;
   b.block(v(0,y+h/2),w,h,w,wall,-.76);
   b.block(v(0,y+.353),w+.26,.71,w+.26,i===0?trim:0xce826a,-.83);
   const pane=(x,k)=>{
     const j=y+1.947;
     b.block(v(x,j,z),1.296*k,1.795*k,.321,trim,-.96);
     b.block(v(x,j,z+.16),.997*k,1.6*k,.292,blue,-1);
     for(const s of [-1,1])b.block(v(x+.235*k*s,j+.19*k,z+.321),.292*k,.861*k,.041,cyan,-1);
     b.block(v(x,j-.926*k,z+.106),1.763*k,.427*k,.622,coral,-.9);
     b.block(v(z,j+.2,x),.149,1.649*k,1.196*k,trim,-.96);
     b.block(v(z+.119,j+.2,x),.102,1.23*k,.915*k,blue,-1);
   };
   if(i===0){
     b.block(v(0,1.474,z),2.422,2.948,.166,trim,-1);
     b.block(v(0,1.33,z+.107),1.786,2.66,.242,blue,-1);
     b.block(v(.46,1.2,z+.228),.418,.33,.102,gold,-1);
     b.block(v(0,2.992,z),3.363,.52,1.181,coral,-.92);
     for(const k of [-1,1])pane(k*2.876,.84);
   }else if(i<3)pane(0,1);
   if(i===2)b.block(v(0,y),w+2.56,.584,w+2.56,trim,-.86);
   y+=h;
 }
 for(const [i,w] of roof.entries()){
   const h=1.117;
   const c=i===0?trim:i===1?0xe3204b:coral;
   b.block(v(0,y+h/2),w,h,w,c,-.875);
   b.block(v(-w/2+.542,y+.559,w/2),1.082,h,.184,i<2?0xe33c4b:0xffbb69,-.97);
   y+=h;
 }
 if(!tower){
   b.block(v(-2.89,y-1.274),1.348,4.347,1.444,trim,-.84);
   b.block(v(-2.89,y+.867),1.94,.832,1.92,coral,-.94);
 }else{
   b.block(v(0,y+1.451),.59,3.611,.59,blue,-.94);
   b.block(v(0,y+3.283),1.03,1.034,1.03,gold,-1);
   b.block(v(2,y+1.897),3.997,1.887,.189,coral,-.97);
   b.block(v(4.4,y+1.337),2.36,1.78,.19,0xe72e5b,-.97);
   b.block(v(1.643,y+2.105),1.082,.799,.238,cream,-1);
 }
 return b;
}

function arms(){
 const b=new Shape();
 for(let i=0;i<4;i++){
   const a=i*PI/2;
   const step=(x,y,w,h,z,d,c)=>
     b.box(v(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z),
       v(.5*w*cos(a),.5*w*sin(a)),v(-.5*h*sin(a),.5*h*cos(a)),v(0,0,d*.5),c,-.978);
   step(0,5.13,.566,10.26,0,.46,0x65204b);
   step(1.57,7.56,2.63,5.414,-.18,.513,0xdd4760);
   step(1.382,6.463,2.2,5.268,.1,.422,cream);
   step(.615,6.553,.422,5.051,.359,.19,0xfead63);
   step(1.361,8.19,2.29,.631,.352,.284,melon);
   step(1.107,3.616,1.769,.689,.187,.47,sun);
 }
 b.block(v(),2.451,2.451,1.31,0x68204f,-1);
 b.block(v(0,0,.68),1.72,1.73,.721,gold,-1);
 b.block(v(0,0,1.084),.785,.785,.372,cream,-1);
 return b;
}

// Horizontal streaks on the lip turn into vertical ribbons over the
// edge. Droplets run down each channel on a different clock.
function falls(b,p,rand){
 const run=[];
 for(let j=0;j<9;j++){
   const z=(j-4)*.56;
   const c=[0xc9ffff,0x61eaff,0x00bcec,0x388afa,0x5cdfff][j%5];
   const x=5.76+rand(0,.28);
   const len=rand(37,54);
   b.block(place(p,3,.16,z),5.272,.386,.56,c,-.963);
   b.block(place(p,5.662,-.261,z),.87,1.23,.561,0xb4ffff,-.967);
   b.block(place(p,x,-len/2-.415,z),.492,len,.56,c,-.945);
   run.push({p:place(p,x+.332,0,z),speed:rand(13.22,24.79),start:rand(1,12)});
 }
 return run;
}

export function* orchard(land,{bases,isles}){
 const {cast,sprites}=land;
 const rand=rng(land.seed+2346),front=PI*.5;
 const mills=[mill(false),mill(true)],rotor=cast.piece(arms(),isles.length,false);
 yield;
 const props=[],rotors=[],water=[];
 for(const {group,k,p,steps} of isles){
   const tower=k===0||k===4||k===6||k===8;
   const b=new Shape(),scale=tower?rand(.89,1.135):rand(.616,.886);
   const yaw=front+rand(-.336,.217);
   const q=place(p,-1.07,0,0);
   b.add(mills[+tower],q,scale,yaw);
   if(tower){
     const at=place(q,5.29*scale*sin(yaw),11.617*scale,5.29*scale*cos(yaw));
     rotors.push({group,p:at,yaw,scale,speed:rand(.82,1.351),k});
   }
   for(let j=0;j<steps.length;j++){
     const mid=Math.abs(j-.5*(steps.length-1));
     if(mid<1)continue;
     const at=steps[j];
     if(j===1&&k%3!==2){
       water.push({group,run:falls(b,at,rand)});
     }else if(rand()>.36){
       const size=rand(.212,.368);
       props.push({group,p:place(at,rand(-2,2),12*size,rand(-.62,.62)),size,key:'tree'+rand.int(0,1),light:1+.0056*at.x});
     }
   }
   b.mesh(land.view.surface,group);
   yield;
 }
 for(const {group,ledges} of bases){
   const b=new Shape();
   for(const {x0,h,z,i} of ledges){
     if(i%4===0){
       for(let k=0;k<2;k++){
         const at=v(-3.74,h,z-1.07+k*2.264);
         b.block(place(at,0,1.17,0),.48,2.34,.48,0xbb503c,-.941);
         b.block(place(at,0,2.249,0),.579,.511,.59,cream,-.976);
       }
       for(let y of [.744,1.583])b.block(v(-3.429,h+y,z),.333,.455,4.319,0xffc76f,-1);
     }
     const flowers=rand.int(1,3);
     for(let j=0;j<flowers;j++){
       const size=rand(.084,.134),x=x0-.424;
       props.push({group,p:v(x,h+size*6.3,z-1.254+j*1.421),size,key:'bloom'+rand.int(0,3)});
     }
     if(i%4===2)props.push({group,p:v(-3.79,h+2.79,z),key:'tree0',size:.225,light:.923});
   }
   b.mesh(land.view.surface,group);
 }
 cast.callbacks.push(({age:t})=>{
   const e=windowed(5.4,7.286,13.534,15.77,t);
   if(!e)return;
   const hue=tint(land.late?0xffe0cd:white,.27+.73*e,.21+.79*e,.486+.514*e);
   for(const {p,group,scale,yaw,speed,k} of rotors){
     if(group.visible)cast.put(rotor,cast.pose(p.clone().add(group.position),yaw,scale,0,k+t*speed));
   }
   for(const {p,group,size,key,light=1} of props){
     if(group.visible)sprites.put(key,p.clone().add(group.position),size*e,light===1?.087*sin(t*5+p.z):0,1,hue,undefined,undefined,light);
   }
   for(const {group,run} of water){
     if(!group.visible)continue;
     for(let j=0;j<run.length;j++){
       const {p,speed,start}=run[j],q=p.clone().add(group.position);
       for(let a=0;a<3;a++){
         const d=.66+((floor(t*speed*2.56)/2.56+start)%12)+12*a;
         sprites.put('stream',place(q,0,-d,0),.31*e,0,1,hue);
       }
       const u=(.936*t+start)%1;
       const r=place(q,1.21*u,7.132*u-11.57*u*u,0);
       sprites.put(j%3?'dot':'spark',r,e*(j%3?.475:.179),0,1,hue);
     }
   }
 });
}
