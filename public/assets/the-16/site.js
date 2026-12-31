'use strict';
(() => {
  const find = selector => document.querySelector(selector);
  const menu = find('#menu');
  const navButton = find('.nav-button');
  const sites = find('.sites');
  function toggleNav(open) {
    menu.classList.toggle('is-open', open);
    navButton.setAttribute('aria-expanded', String(open));
    if (open) sites.open = false;
  }
  navButton.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    toggleNav(open);
    if (open) menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!navButton.contains(e.target)) toggleNav(false);
    if (!sites.contains(e.target)) sites.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (sites.open) { sites.open = false; sites.querySelector('summary').focus(); }
    if (menu.classList.contains('is-open')) { toggleNav(false); navButton.focus(); }
  });
  matchMedia('(max-width:820px)').addEventListener('change', () => toggleNav(false));

  const hero = find('.hero');
  const choices = [...document.querySelectorAll('[data-select]')];
  const initial = hero.dataset.current;
  function select(key) {
    if (!choices.some(item => item.dataset.select === key)) return;
    hero.dataset.current = key;
    const active = choices.find(item => item.dataset.select === key);
    const bar = active.parentElement;
    if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
    for (const item of choices) {
      const chosen = item.dataset.select === key;
      if (chosen) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      find('[data-panel="' + item.dataset.select + '"]').hidden = !chosen;
    }
  }
  function restoreSelection() {
    const key = choices.find(item => location.hash === '#' + item.dataset.select + '-film')?.dataset.select;
    if (key || !location.hash) select(key || initial);
  }
  for (const item of choices) {
    const key = item.dataset.select;
    item.href = '#' + key + '-film';
    item.addEventListener('click', e => {
      if (e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      select(key);
      history.replaceState(history.state, '', item.hash);
      const panel = find('[data-panel="' + key + '"]');
      if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({block:'center'});
    });
  }
  restoreSelection();
  window.addEventListener('hashchange', restoreSelection);

  const dialog = find('dialog');
  const video = dialog.querySelector('video');
  const error = find('.error');
  const sunset = find('.sunset video');
  const motion = find('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sunsetRequested = false;
  let sunsetVisible = false;
  function syncSunset(){
    if (sunsetRequested && sunsetVisible && !document.hidden && !dialog.open) {
      sunset.play().catch(() => { sunsetRequested = false; });
    } else sunset.pause();
  }
  for (const event of ['play', 'pause']) {
    sunset.addEventListener(event, () => {
      motion.classList.toggle('playing', !sunset.paused);
      motion.setAttribute('aria-label', sunset.paused ? 'Play sunset' : 'Pause sunset');
    });
  }
  motion.addEventListener('click', () => { sunsetRequested = sunset.paused; syncSunset(); });
  new IntersectionObserver(entries => {
    sunsetVisible = entries.at(-1).isIntersecting;
    syncSunset();
  }).observe(sunset);
  document.addEventListener('visibilitychange', syncSunset);

  for (const link of document.querySelectorAll('[data-film]')) {
    link.addEventListener('click', e => {
      if (!dialog.showModal || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const key = link.dataset.film;
      const format = link.dataset.format;
      const portrait = format === 'portrait' || (format === 'auto' && matchMedia('(orientation: portrait)').matches);
      for (const info of dialog.querySelectorAll('[data-info]')) {
        info.hidden = info.dataset.info !== key;
        info.querySelector('details').open = false;
        if (!info.hidden) find('#filmTitle').textContent = 'THE / ' + info.dataset.name;
      }
      error.hidden = true;
      video.replaceChildren();
      if(key==='change'){
        const captions=document.createElement('track');
        captions.kind='captions'; captions.srclang='en'; captions.label='English';
        captions.src='/assets/the-16/change.en.vtt';
        video.append(captions);
      }
      video.src = portrait && format === 'auto' ? link.href.replace('-wide.mp4','-portrait.mp4') : link.href;
      error.querySelector('a').href = video.src;
      video.setAttribute('aria-label',find('#filmTitle').textContent);
      dialog.classList.toggle('portrait',portrait);
      dialog.showModal();
      dialog.scrollTop = 0;
      sunset.pause();
      video.play().catch(() => { /* Native controls remain available if play needs a second gesture. */ });
    });
  }
  video.addEventListener('error', () => { if (dialog.open && video.hasAttribute('src')) error.hidden = false; });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    video.pause();
    video.replaceChildren();
    video.removeAttribute('src');
    video.load();
    syncSunset();
  });

  // Self-contained Climate simulation. No device APIs, network calls or persistent data.
  const surface = find('.surface');
  const output = surface.querySelector('strong');
  const hint = find('.padbar span');
  const feedback = window.THEFeedback?.(surface.querySelector('canvas'));
  const min = Number(surface.ariaValueMin ?? surface.getAttribute('aria-valuemin'));
  const max = Number(surface.ariaValueMax ?? surface.getAttribute('aria-valuemax'));
  let current = Number(surface.getAttribute('aria-valuenow'));
  let gesture, reset;
  function paint(value, phase = 'idle', event) {
    clearTimeout(reset);
    current = Math.max(min, Math.min(max, value));
    output.textContent = current + '°F';
    surface.setAttribute('aria-valuenow', current);
    surface.setAttribute('aria-valuetext', current+' degrees Fahrenheit');
    const box = surface.getBoundingClientRect();
    const x = event ? event.clientX - box.left : box.width / 2;
    const y = event ? event.clientY - box.top : box.height * .68;
    feedback?.set({kind:'Climate', level:(current-min)/(max-min), x, y, phase,
      reduced:reduced.matches || phase === 'idle' || dialog.open});
    hint.textContent = {idle:'Slide up or down',active:'Release to set',confirm:'Set to '+current+'°F',cancel:'Cancelled'}[phase];
    if (phase === 'confirm' || phase === 'cancel') reset = setTimeout(() => paint(current), 1100);
  }
  surface.addEventListener('pointerdown', e => {
    if (gesture || e.button !== 0 || !e.isPrimary) return;
    surface.setPointerCapture(e.pointerId);
    gesture = {id:e.pointerId, initial:current, y:e.clientY};
    paint(current,'active',e);
  });
  surface.addEventListener('pointermove', e => {
    if (gesture?.id !== e.pointerId) return;
    paint(gesture.initial + Math.round((gesture.y-e.clientY)/19),'active',e);
  });
  function finish(cancel) {
    if (!gesture) return;
    const saved = gesture.initial;
    gesture = null;
    paint(cancel ? saved : current,cancel ? 'cancel' : 'confirm');
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    surface.addEventListener(type, e => { if (gesture?.id === e.pointerId) finish(type !== 'pointerup'); });
  }
  window.addEventListener('blur', () => finish(true));
  reduced.addEventListener('change', () => paint(current));
  surface.addEventListener('keydown', e => {
    if (e.key === 'Escape') return finish(true);
    if (gesture) return;
    const next = {ArrowUp:current+1, ArrowRight:current+1, ArrowDown:current-1, ArrowLeft:current-1, Home:min, End:max}[e.key];
    if (Number.isFinite(next)) { e.preventDefault(); paint(next,'confirm'); }
  });
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => { if (!gesture) paint(current + Number(button.dataset.step),'confirm'); });
  }
  paint(current);
})();
