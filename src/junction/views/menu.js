import {inJunction} from '../../line.js';
import {opening,departure} from './replay.js';

// Selecting a view is a one-stop replay. The world picker and arrival
// on a later circuit both go back to the usual camera on the Express.
export function stationMenu(select){
 const root=document.getElementById('station-views');
 const toggle=document.getElementById('show-views');
 const panel=document.getElementById('view-options');
 const choices=[...panel.querySelectorAll('button')];
 let world,mode,current;
 function close(restore){
   if(panel.hidden)return;
   toggle.setAttribute('aria-expanded','false');
   panel.hidden=true;
   if(restore)toggle.focus({preventScroll:true});
 }
 function open(){
   toggle.setAttribute('aria-expanded','true');
   panel.hidden=false;
   current.focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>panel.hidden?open():close(true));
 for(const button of choices){
   button.addEventListener('click',()=>{
     close(true);
     select(world,button.dataset.view);
   });
 }
 root.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   if(e.key==='Escape'&&!panel.hidden){
     e.preventDefault();close(true);return;
   }
   if(!panel.hidden&&(e.key==='Home'||e.key==='End')){
     e.preventDefault();
     choices[e.key==='Home'?0:choices.length-1].focus();
     return;
   }
   const step=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;
   if(!step)return;
   e.preventDefault();
   if(panel.hidden){open();return}
   const i=choices.indexOf(e.target),n=choices.length;
   choices[(i+step+n)%n].focus();
 });
 document.addEventListener('pointerdown',e=>{
   if(!panel.hidden&&!root.contains(e.target)){
     close(false);
     if(e.target.id==='ride')e.stopPropagation();
   }
 },true);
 document.addEventListener('focusin',e=>{if(!root.contains(e.target))close(false)});
 return (state,next,busy)=>{
   const show=!busy&&inJunction(state.world)&&state.age>=opening-.01&&state.age<departure+1.9;
   if(!show){
     if(!root.hidden){
       close(false);
       root.hidden=true;
     }
     return;
   }
   world=state.world;
   if(mode!==next){
     mode=next;
     current?.removeAttribute('aria-current');
     current=choices.find(q=>q.dataset.view===mode);
     current.setAttribute('aria-current','true');
   }
   if(root.hidden)root.hidden=false;
 };
}
