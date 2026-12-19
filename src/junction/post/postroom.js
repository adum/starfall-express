import {v,axisZ,PI,place,max,windowed} from '../../math.js';
import {Shape} from '../../shape.js';
import {point,pose,tile,terrace,both} from '../form.js';
import {letters,badge} from '../type.js';
import {runes} from '../symbols.js';
import {scarlet,burgundy,vanilla,east,ground,start,west,basement,end} from './dispatch.js';
import {pearl,marine,ocean,ink,gold,honey,lemon,aqua,coral} from '../kit.js';

export function envelope(b,p,r){
 const at=(x,y,z=0)=>place(p,x*r,y*r,z*r);
 tile(b,at(0,0),r*2,1.32*r,r*.152,.146*r,pearl,-.788,0,2);
 for(const k of both){
   b.bar(at(k*.946,.583,.029),at(-.03*k,-.161,.029),.115*r,.063*r,burgundy,.38,axisZ);
   b.bar(at(k*.931,-.588,.025),at(k*.217,.011,.025),.075*r,.041*r,burgundy,.38,axisZ);
   for(let i=0;i<3;i++){
     const y=.519-.428*i;
     b.bar(at(k*1.19,y-.136,.011),at(k*(2.21-.322*i),y,.011),.228*r,.131*r,honey,-.849,axisZ);
   }
 }
 b.rod(at(0,-.138,.051),at(0,-.138,.151),.213*r,scarlet,9,.627);
}

// The mail tube crosses the deck. The rectangular shutter rolls up into
// the lintel and the signal changes before the nose leaves the building.
const height=5.124;
function depot(){
 const b=new Shape();
 terrace(b,v(0,0,-8.182),7.681,16.779,.917,[
   [-.683,.21,marine],[-.508,0,burgundy],[-.227,0,scarlet],[-.143,.085,marine]
 ]);
 terrace(b,v(0,0,-8.02),7.849,16.944,1.029,[
   [height,.185,marine],[5.281,0,gold],[5.551,0,scarlet],
   [5.943,.136,scarlet],[6.11,.428,vanilla],[6.187,.771,pearl]
 ]);
 tile(b,v(0,2.466,-8.918),5.941,5.68,.531,.731,ink);
 b.block(v(0,2.452,-16.039),6.051,5.442,.782,scarlet,.41);
 for(const j of both){
   const wall=v(3.174*j,0,-8.217);
   terrace(b,wall,1.398,16.331,.528,[
     [-.253,.077,marine],[.361,.077,burgundy],[.451,0,scarlet],
     [1.216,0,scarlet],[1.316,.143,gold],[3.754,.143,burgundy],
     [3.938,.036,vanilla],[4.851,.036,scarlet],[5.26,.217,burgundy]
   ]);
   tile(b,v(j*3.114,2.401,.073),1.15,5.263,.663,.304,scarlet,.59);
   tile(b,v(j*3.061,2.539,.147),.671,3.936,.178,.281,burgundy,.5);
   tile(b,v(j*3.061,2.872,.185),.307,2.628,.126,.141,vanilla,-.935);
   b.rod(v(j*3.061,.981,.081),v(j*3.061,.981,.251),.292,marine,10,.44);
   for(let i=0;i<4;i++){
     const z=-1.031-i*2.14;
     tile(b,v(j*2.422,2.773,z),.402,4.816,.322,.185,ocean,.42,-j*PI*.5);
     tile(b,v(j*2.361,2.823,z),.178,4.221,.241,.083,i%2?honey:lemon,-.82,-j*PI*.5);
     tile(b,v(j*3.762,2.579,-3.73-i*2.975),2.229,2.481,.217,.656,gold,.591,j*PI*.5);
     tile(b,v(j*3.829,2.579,-3.73-i*2.975),2.028,2.276,.217,.595,ink,.331,j*PI*.5);
     for(let k=0;k<5;k++){
       const a=v(j*3.877,1.929+k*.324,-3.73-i*2.975);
       tile(b,a,1.687-k*.102,.134,.163,.072,k===2?lemon:aqua,-.79,j*PI*.5,2);
     }
   }
 }
 tile(b,v(0,5.569,.569),7.641,1.34,.874,.527,gold,.519);
 tile(b,v(0,5.604,.68),7.462,1.229,.235,.493,scarlet,.618);
 tile(b,v(0,5.592,.715),7.217,1.034,.172,.427,burgundy,.452);
 envelope(b,v(-2.206,5.589,.809),.471);
 letters(b,(x,y)=>v(1.093+x,5.573+y,.775),'POST',.817,pearl,3.59,1.096);
 const panel=new Shape();
 tile(panel,v(0,0,.081),10.931,1.201,.379,.524,scarlet,.57);
 runes(panel,v(1.49,0,.139),'LETTER',.85,lemon);
 envelope(panel,v(-3.311,.011,.136),.639);
 b.add(panel,v(-3.811,4.521,-8.422),1,-PI*.5);
 return b;
}

function ribs(){
 const b=new Shape();
 for(let i=0;i<15;i++)b.block(v(0,-.032-i/15),5.11,.063,.381,i%2?marine:ocean,.453);
 return b;
}

export function sortingOffices({model,lamp,batch,motion},runs){
 const room=model('Post room',depot,314,128,86);
 const signal=c=>{
   const b=new Shape();
   b.rod(v(0,0,-.076),v(0,0,.078),.214,c,10,-.941);
   return batch(b,4,{far:165,shadow:0,mirror:0});
 };
 const stop=signal(coral),go=signal(aqua);
 const shutter=batch(ribs(),2,{far:195,shadow:46,mirror:44});
 const mark=new Shape();
 badge(mark,v(),1.671,honey,pearl);
 const logo=batch(mark,2,{far:167,shadow:0,mirror:0});
 for(const inlet of [true,false]){
   const p=inlet?point(east,ground,start-9.249):point(west,basement,end-9.249);
   room(p);
   for(const j of both)lamp(place(p,j*3.067,2.597,.434),honey,2.173,.531,.151,123);
   const stopPoint=inlet?0:runs[0].line.length;
   motion.push(({age:t})=>{
     let open=0;
     for(const run of runs){
       let distance=run.position(t)-stopPoint;
       if(!inlet)distance+=9.278;
       open=max(open,windowed(-11.15,-.949,39,49,distance));
     }
     const h=5.259-5.241*open;
     shutter(pose(place(p,0,height,-4.42),0,0,0,v(1,h,1)));
     if(h>1.773)logo(pose(place(p,0,height-h*.5,-4.16),0,0,0,(h-1.773)*.29));
     for(const j of both)(open>.994?go:stop)(pose(place(p,j*3.061,.981,.282)));
   });
 }
}
