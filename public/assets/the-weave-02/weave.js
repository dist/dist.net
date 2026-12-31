(() => {
  'use strict';
  const art = document.querySelector('.weave-art');
  const canvas = art.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const button = art.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI, {sin, cos} = Math;
  if (!ctx) return;
  ctx.scale(1.5, 1.5);
  ctx.globalCompositeOperation = 'lighter';

  // The luminous points follow the same surface as the prerendered mesh.
  function point(a, b) {
    const r = 204 + 31*cos(3*a+.52) + 83*cos(b+a*2.5);
    const X = r*cos(a), Y = r*sin(a), Z = 89*sin(b+a*2.5)+83*sin(3*a+.5);
    const y = .63*Y-.777*Z, z = .777*Y+.63*Z;
    const p = 1+z*.00088;
    return [479+p*(X*.925+y*.38),315+p*(y*.925-X*.38),z];
  }
  const dot = document.createElement('canvas');
  dot.width = dot.height = 40;
  const sprite = dot.getContext('2d');
  for (const [radius, color] of [[18,'#a995ff'],[4.5,'#dbf9ff']]) {
    const g = sprite.createRadialGradient(20,20,0,20,20,radius);
    g.addColorStop(0,color);
    g.addColorStop(.34,color+'70');
    g.addColorStop(1,color+'00');
    sprite.fillStyle = g;
    sprite.fillRect(0,0,40,40);
  }
  function paint(t) {
    ctx.clearRect(0,0,960,648);
    for(let i=0;i<56;i++) {
      const [x,y,z] = point((i*4.795+t*(.12+.02*(i%7)))%tau, i*3.68);
      ctx.globalAlpha = Math.max(.04,.48+z/640);
      ctx.drawImage(dot,x-13,y-13,26,26);
    }
  }
  let visible = false, paused = motion.matches, frame = 0, elapsed = 0, last = 0;
  function tick(now) {
    if (!last || now-last >= 38) {
      if(last) elapsed += Math.min(.1,(now-last)/1000);
      last = now;
      paint(elapsed);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    button.hidden = false;
    button.toggleAttribute('data-paused',paused);
    button.setAttribute('aria-label',paused ? 'Play animation' : 'Pause animation');
    button.querySelector('path').setAttribute('d',paused ? 'M6 4l14 8-14 8Z' : 'M8 5v14M16 5v14');
    if (visible && !paused && !document.hidden && !document.querySelector('dialog[open]')) {
      frame = requestAnimationFrame(tick);
    }
  }
  button.addEventListener('click',()=>{paused = !paused; sync()});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',()=>{paused = motion.matches; sync()});
  const dialog = document.querySelector('dialog');
  if (dialog) new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(entries=>{visible = entries.at(-1).isIntersecting; sync()}).observe(art);
  paint(0);
  sync();

  // The player uses virtual hashes. Keep direct links focused on their selected film.
  function showLinkedFilm() {
    const gallery = document.querySelector('#films');
    if(gallery && location.hash === '#'+gallery.dataset.current+'-film') {
      gallery.scrollIntoView({behavior:'instant'});
    }
  }
  showLinkedFilm();
  window.addEventListener('hashchange', showLinkedFilm);
})();
