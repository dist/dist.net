'use strict';
(() => {
 const $=s=>document.querySelector(s);
 const shot=$('#shot'), undo=$('#undo'), keep=$('#both'), reset=$('#again');
 const buttons=[...document.querySelectorAll('[data-step]')];
 const names=['The boat is marked at 8 seconds.','Only the picture has changed.','The lettering sits on its own layer.','The lake is upside down. The title and timing came later.','The water is back. The title and 7.500 s mark stayed.'];
 let point=3, saved=false, preview=false, active=3;
 function render(){
   const flipped=point>=1 && point<=3;
   const history=point!==active && !preview;
   shot.classList.toggle('upright',!flipped);
   shot.querySelector('img').alt=flipped?'An upside-down lake and sailboat at sunset':'A sailboat on a lake under the setting sun';
   shot.querySelector('i').hidden=point<2;
   $('.mark').textContent='IN  '+(point<3?'00:08.000':'00:07.500');
   $('.state').textContent=preview?'Preview':history?'History · 0'+(point+1):active===3?'Cut A':'Cut B';
   buttons[4].hidden=!saved && !preview;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(point===i)));
   keep.hidden=!preview;
   reset.hidden=!saved;
   undo.textContent=history?'Return to cut '+(active===3?'A':'B'):preview?'Cancel preview':!saved?'Undo just the flip':point===4?'Show cut A':'Show cut B';
   $('#status').textContent=saved && !history?'Both cuts are here until you reload. '+(point===4?'B has the lake upright.':'A has the lake upside down.'):names[point];
 }
 function show(i){
   if(i===4 && !saved && !preview)return;
   point=i;
   preview=!saved && point===4;
   if(saved && i>=3) active=i;
   render()
 }
 buttons.forEach((b,i)=>{
   b.addEventListener('click',()=>show(i));
   b.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     const n=Math.min(saved||preview?4:3,Math.max(0,i+(e.key==='ArrowRight'?1:-1)));
     show(n);buttons[n].focus()
   })
 });
 undo.addEventListener('click',()=>{
   if(preview || point!==active) return show(active);
   if(saved) return show(point===4?3:4);
   point=4;preview=true;render();
 });
 keep.addEventListener('click',()=>{saved=true;show(4);undo.focus()});
 reset.addEventListener('click',()=>{saved=false;active=3;show(3);undo.focus()});
 $('#experiment').addEventListener('keydown',e=>{
   if(e.key==='Escape'){show(active);undo.focus()}
 });
 render();$('#experiment').hidden=false;
})();
