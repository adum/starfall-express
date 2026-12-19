import {PrintedPage} from './laundry/paper.js';
import {sheet} from './illustrations.js';
import {Stage,heavens} from './laundry/stage.js';
import {sounds,lettering} from './laundry/lettering.js';
import {bedding,goodnight,wish} from './laundry/dream.js';
import {linen} from './laundry/linen.js';
import {washing} from './laundry/lines.js';
import {instruments} from './laundry/tools.js';
import {roofs} from './laundry/roofs.js';
import {town,city} from './laundry/city.js';
import {company} from './laundry/company.js';
import {faces} from './laundry/faces.js';
import {costumes} from './laundry/costumes.js';
import {heavens as sky} from './laundry/heavens.js';

export function* starLaundry(land){
 const art=[...faces,...costumes,...instruments,...bedding,...sounds,...linen,...roofs,...sky];
 // Keep the same mip gutters at every size. Use the 2K layout for
 // large previews and devices with a smaller texture limit.
 const {tile,preview,renderer}=land.view;
 const compact=preview||renderer?.capabilities.maxTextureSize<3072;
 const atlas=yield* sheet(art,tile?1600:compact?2048:3072,tile?.5:compact?.651:1);
 const stage=new Stage(atlas,land),plan=town(land.seed);
 land.ground.userData.printed=new PrintedPage(land.view);
 land.updaters.push(state=>{
   stage.start(state);
   heavens(stage);
   city(stage,plan);
   washing(stage);
   company(stage);
   goodnight(stage);
   lettering(stage);
   wish(stage);
   stage.end();
 });
}
