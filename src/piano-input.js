// Keep the concert playable with the sound muted. The same keybed
// responds to a tap on the track, a physical key or a swipe on this octave.
export const shortcuts='a2s3df5g6h7jk';
export function pianoInput(view,audio,canvas){
 const dock=document.getElementById('piano'),toggle=document.getElementById('show-keys');
 const panel=document.getElementById('piano-keys'),buttons=[],touches=new Map();
 const names=['C','C sharp','D','D sharp','E','F','F sharp','G','G sharp','A','A sharp','B','C'];
 let whites=0;
 for(let i=0;i<shortcuts.length;i++){
   const b=document.createElement('button');
   b.type='button';
   b.textContent=shortcuts[i].toUpperCase();
   b.setAttribute('aria-keyshortcuts',b.textContent);
   b.setAttribute('aria-label',names[i]+(i===12?' 5':' 4')+', '+b.textContent);
   if(names[i].includes('sharp')){
     b.className='sharp';
     b.style.left='calc('+12.5*whites+'% + '+9*(1-whites/4)+'px)';
   }else whites++;
   b.addEventListener('click',e=>{if(!e.detail)play(60+i)});
   panel.append(b);buttons.push(b);
 }
 function open(show){
   panel.hidden=!show;
   toggle.setAttribute('aria-expanded',String(show));
   touches.clear();
 }
 function play(key){
   if(!view.keyboard)return;
   const pitch=view.keyboard.play(key),button=buttons[pitch===72?12:pitch%12];
   audio.playKey(pitch);
   if(!panel.hidden){
     clearTimeout(button.release);
     button.classList.add('played');
     button.release=setTimeout(()=>button.classList.remove('played'),176);
   }
 }
 toggle.addEventListener('click',()=>open(panel.hidden));
 dock.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!panel.hidden){open(false);toggle.focus({preventScroll:true})}
 });
 function sweep(e){
   const i=buttons.indexOf(document.elementFromPoint(e.clientX,e.clientY));
   if(i>=0&&touches.get(e.pointerId)!==i)play(60+i);
   touches.set(e.pointerId,i);
 }
 // Pointer capture handles chords and glissandi. Keep a fast sweep from
 // starting a browser fling that swallows the next tap on the controls.
 panel.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 panel.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   panel.setPointerCapture(e.pointerId);sweep(e);
 });
 panel.addEventListener('pointermove',e=>{if(touches.has(e.pointerId))sweep(e)});
 panel.addEventListener('lostpointercapture',e=>touches.delete(e.pointerId));
 return {play,update(){
   const hide=!view.keyboard;
   if(dock.hidden===hide)return;
   dock.hidden=hide;
   canvas.setAttribute('aria-keyshortcuts',hide?'W C':'W C '+shortcuts.toUpperCase().split('').join(' '));
   if(hide)open(false);
 }};
}
