const player=document.querySelector('#film video');
player.poster='/assets/the-16/change-'+(matchMedia('(orientation:portrait)').matches?'portrait':'wide')+'.jpg';
