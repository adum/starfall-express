import {planetFor} from './weather.js';
import {mod} from './math.js';
import {circuit} from './line.js';

// The first twelve thumbnails use a single sheet. Each destination
// retains its picture when the new timetable is applied on a later lap.
export function switcher(start,travel){
 const get=id=>document.getElementById(id);
 const nav=get('switcher'),toggle=get('current-world'),panel=get('worlds'),name=get('world-name');
 const grid=panel.querySelector('.stops'),bar=nav.querySelector('.route-bar');
 const cards=new Map();
 let index=-1,first=0,current,busy=false;
 const tick=document.createElementNS('http://www.w3.org/2000/svg','svg');
 tick.setAttribute('viewBox','0 0 16 16');tick.setAttribute('aria-hidden','true');
 tick.setAttribute('width','18');tick.setAttribute('height','18');
 tick.innerHTML='<path d="m3.75 8.25 3 3L12.5 5"/>';
 for(let n=0;n<circuit;n++){
   const place=planetFor(n),button=document.createElement('button'),caption=document.createElement('span');
   button.type='button';button.className='stop';button.dataset.world=place.id;
   if(n<12)button.style.setProperty('--crop',((n%3)*50)+'% '+(Math.floor(n/3)*100/3)+'%');
   else button.classList.add('pending');
   caption.textContent=place.name;button.append(caption);
   button.addEventListener('click',()=>{
     close(true);
     for(let i=first;i<first+circuit;i++)if(planetFor(i).id===place.id){choose(i);break}
   });
   cards.set(place.id,button);
 }
 function sync(i,loading=false){
   if(i===index&&loading===busy)return;
   index=i;busy=loading;first=i-mod(i,circuit);
   const world=planetFor(i);
   nav.setAttribute('aria-busy',String(loading));
   current?.removeAttribute('aria-current');
   current=cards.get(world.id);current.setAttribute('aria-current','true');current.append(tick);
   if(name.textContent!==world.name){
     name.textContent=world.name;
     toggle.setAttribute('aria-label','Choose a world, '+world.name);
   }
 }
 function focusCard(card){
   card.focus({preventScroll:true});
   // Keep scrolling local, including inside an opaque-origin gallery frame.
   const y=card.offsetTop-grid.offsetTop;
   if(y<grid.scrollTop+3)grid.scrollTop=Math.max(0,y-4);
   else if(y+card.offsetHeight+3>grid.scrollTop+grid.clientHeight)grid.scrollTop=y+card.offsetHeight-grid.clientHeight+4;
 }
 // The individual postcards would otherwise all request a connection on
 // the first open. Start with the current card and its neighbours.
 let started=false;
 function loadPostcards(){
   if(started)return;
   started=true;
   const queue=[...grid.children].filter(el=>el.classList.contains('pending'));
   const distance=el=>el===current?-1:Math.abs(el.offsetTop-current.offsetTop);
   queue.sort((a,b)=>distance(a)-distance(b));
   const next=()=>{
     const card=queue.shift();
     if(!card)return;
     const image=new Image();
     image.onload=image.onerror=()=>{
       card.classList.remove('pending');
       next();
     };
     image.src=`./assets/${card.dataset.world}.webp`;
   };
   for(let i=0;i<3;i++)next();
 }
 function open(){
   // Reorder only on open so a passing train cannot move a target under a finger.
   for(let i=first;i<first+circuit;i++)grid.append(cards.get(planetFor(i).id));
   panel.hidden=false;toggle.setAttribute('aria-expanded','true');
   grid.scrollTop=0;focusCard(current);loadPostcards();
 }
 function close(restore){
   if(panel.hidden)return;
   panel.hidden=true;toggle.setAttribute('aria-expanded','false');
   if(restore)toggle.focus({preventScroll:true});
 }
 function choose(i){
   sync(i,true);travel(i);
 }
 function step(delta){
   close(false);
   choose(first+mod(index-first+delta,circuit));
 }
 get('previous-world').addEventListener('click',()=>step(-1));
 get('next-world').addEventListener('click',()=>step(1));
 toggle.addEventListener('click',()=>panel.hidden?open():close(true));
 get('close-worlds').addEventListener('click',()=>close(true));
 document.addEventListener('pointerdown',e=>{
   if(!panel.hidden&&!nav.contains(e.target)){
     close(false);
     if(e.target.id==='ride')e.stopPropagation();
   }
 },true);
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target))close(false)});
 nav.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
   const key=e.key;
   if(key==='Escape'&&!panel.hidden){
     e.preventDefault();e.stopPropagation();close(true);return;
   }
   if(bar.contains(e.target)){
     if(key==='ArrowDown'||key==='ArrowUp'){e.preventDefault();open()}
     if(key==='ArrowRight'||key==='ArrowLeft'){e.preventDefault();step(key==='ArrowRight'?1:-1)}
     return;
   }
   const buttons=[...grid.children],at=buttons.indexOf(e.target);
   if(at<0)return;
   const last=circuit-1;
   // Navigate the displayed rows, including partial rows on narrow screens.
   const rows=[...new Set(buttons.map(card=>card.offsetTop))];
   const row=rows.indexOf(buttons[at].offsetTop);
   const center=card=>card.offsetLeft+card.offsetWidth*.5;
   const x=center(buttons[at]);
   const vertical=step=>{
     const target=rows[mod(row+step,rows.length)];
     let best=Infinity,match=at;
     buttons.forEach((card,n)=>{
       const off=Math.abs(x-center(card));
       if(card.offsetTop===target&&off<best){best=off;match=n}
     });
     return match;
   };
   const move={ArrowLeft:at-1,ArrowRight:at+1,ArrowUp:vertical(-1),ArrowDown:vertical(1),Home:0,End:last};
   if(!Object.prototype.hasOwnProperty.call(move,key))return;
   e.preventDefault();focusCard(buttons[mod(move[key],circuit)]);
 });
 sync(start);nav.hidden=false;
 return sync;
}

// Take one bounded still while the WebGL back buffer is valid. The next
// frame fades it away over the new moving landscape, without a second scene.
export function still(canvas){
 if(!canvas.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const sheet=document.createElement('canvas');
 const scale=Math.min(1,Math.sqrt(1600000/(canvas.width*canvas.height)));
 sheet.width=Math.max(1,Math.round(canvas.width*scale));
 sheet.height=Math.max(1,Math.round(canvas.height*scale));
 const ctx=sheet.getContext('2d',{alpha:false});
 if(!ctx)return null;
 ctx.drawImage(canvas,0,0,sheet.width,sheet.height);
 sheet.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 sheet.setAttribute('aria-hidden','true');
 return sheet;
}
export function dissolve(canvas,sheet,done){
 canvas.after(sheet);
 const fade=sheet.animate([{opacity:1},{opacity:0}],{duration:245,easing:'ease-out',fill:'forwards'});
 fade.onfinish=fade.oncancel=()=>{sheet.remove();done(sheet)};
}
