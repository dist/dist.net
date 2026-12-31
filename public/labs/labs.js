'use strict';
(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const branches=all('[data-branch]');
 if(branches.length){
  const select=name=>{
    if(!branches.some(b=>b.dataset.branch===name))name='the';
    for(const link of branches){
      const on=link.dataset.branch===name;
      document.getElementById(link.dataset.branch).hidden=!on;
      link.setAttribute('aria-current',on?'true':'false');
    }
    $('.choice').dataset.value=name;
  };
  select(location.hash.slice(1));
  for(const link of branches)link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    history.replaceState(null,'',link.hash);
    select(link.dataset.branch);
  });
  addEventListener('hashchange',()=>select(location.hash.slice(1)));
 }
 if($('#find')){
  const cards=all('.project'),buttons=all('[data-filter]');
  let selected='All';
  function filter(){
    const terms=$('#find').value.toLowerCase().trim().split(/\s+/);
    let n=0;
    for(const card of cards){
      const show=(selected==='All'||selected===card.dataset.group)&&terms.every(term=>card.textContent.toLowerCase().includes(term));
      card.hidden=!show;if(show)n++;
    }
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.filter===selected));
    $('#count').textContent=n===cards.length?'36 project links and 7 study overviews':n?(n+' result'+(n===1?'':'s')):'No results. Try a different project name or choose All.';
  }
  for(const b of buttons)b.addEventListener('click',()=>{selected=b.dataset.filter;filter()});
  $('#find').addEventListener('input',filter);
  filter();
 }
})();
