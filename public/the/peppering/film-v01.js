'use strict';
(() => {
 const dialog = document.querySelector('.film-view');
 const opener = document.querySelector('.film-open');
 if (!dialog || !opener || !dialog.showModal) return;
 const film = dialog.querySelector('video');
 opener.setAttribute('aria-haspopup','dialog');
 opener.addEventListener('click',event=>{
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  dialog.showModal();
  film.play().catch(()=>{ /* The native play button stays available. */ });
 });
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom) dialog.close();
 });
 dialog.addEventListener('close',()=>{
  film.pause();film.currentTime=0;
  opener.focus({preventScroll:true});
 });
})();
