(()=>{
 'use strict';
 const stage=document.querySelector('[data-show]');
 if(!stage)return;
 const picks=[...stage.querySelectorAll('[data-tune]')];
 const choose=(id,save=false)=>{
   if(!picks.some(b=>b.dataset.tune===id))return;
   stage.dataset.show=id;
   for(const b of picks)b.setAttribute('aria-pressed',b.dataset.tune===id);
   for(const p of stage.querySelectorAll('[data-copy]'))p.hidden=p.dataset.copy!==id;
   if(save)history.replaceState(null,'',id==='violet'?'#violet':'#teddy-talks');
 };
 function hash(){
   if(location.hash==='#violet')choose('violet');
   if(location.hash==='#teddy-talks')choose('freddy');
 }
 hash();
 addEventListener('hashchange',hash);
 for(const b of picks){
  b.onclick=()=>choose(b.dataset.tune,true);
  b.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();
     const next=picks.find(p=>p!==b);next.focus();next.click();
    }
  };
 }
 const dialog=document.querySelector('.cinema'),film=dialog.querySelector('video');
 const open=stage.querySelector('[data-watch]');
 open.onclick=e=>{
  if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();dialog.showModal();
  if(!film.getAttribute('src'))film.src=open.href;
  film.play().catch(()=>{});
 };
 const dismiss=()=>{film.pause();dialog.close()};
 dialog.querySelector('[data-dismiss]').onclick=dismiss;
 dialog.addEventListener('cancel',()=>film.pause());
 dialog.addEventListener('click',e=>{if(e.target===dialog) dismiss()});
 dialog.addEventListener('close',()=>{film.pause();open.focus({preventScroll:true})});
 addEventListener('pagehide',()=>film.pause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
})();
