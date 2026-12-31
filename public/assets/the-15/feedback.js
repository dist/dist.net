/* THE. Local coordinates in CSS pixels, level in [0,1]. No input handlers. */
window.THEFeedback = function THEFeedback(canvas) {
  'use strict';
  const c = canvas.getContext('2d');
  if (!c) return {set() {}, destroy() {}};
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a, b, u) => a + (b - a) * u;
  const blend = (a, b, u) => a.map((v, i) => Math.round(mix(v, b[i], u)));
  const rgba = (rgb, a) => 'rgba(' + rgb.join(',') + ',' + clamp(a) + ')';
  const cyan = [29, 223, 255], blue = [12, 147, 255], violet = [183, 52, 255];
  const white = [239, 255, 255], gold = [255, 192, 102], amber = [255, 105, 59];
  let width = 0, height = 0, density = 0, clock = 0, last = 0, frame = 0;
  let model = null, previous = null, changed = 0, fired = 0, lastPulse = -1;
  let hidden = false, stopped = false, dirty = true;
  const pack = [];
  function colors(kind, level) {
    if (kind === 'Lights') return [[255, 222, 153], gold, [238, 101, 67]];
    if (kind === 'Brightness') return [[255, 242, 209], gold, [214, 97, 255]];
    if (kind === 'Seat') return [[255, 200, 132], amber, [234, 69, 158]];
    if (kind === 'Fridge') return [[183, 251, 255], cyan, [100, 117, 255]];
    if (kind === 'Climate') {
      const u = smooth((level - .36) / .38);
      return [blend(cyan, gold, u), blend(blue, amber, u), blend(violet, [253, 84, 139], u)];
    }
    return [cyan, blue, violet];
  }
  function path(x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
  }
  function stroke(style, weight) {
    c.strokeStyle = style;
    c.lineWidth = weight;
    c.stroke();
  }
  function glow(x, y, r, tint, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(tint, a));
    g.addColorStop(.36, rgba(tint, a * .5));
    g.addColorStop(1, rgba(tint, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function ring(r, color, a, size, phase, light) {
    const x = r * Math.cos(phase), y = r * Math.sin(phase);
    const line = c.createLinearGradient(-x, -y, x, y);
    line.addColorStop(0, rgba(color, .95 * a));
    line.addColorStop(.38, rgba(color, .19 * a));
    line.addColorStop(.82, rgba(color, .62 * a));
    line.addColorStop(1, rgba(color, a));
    if (light) {
      const fringe = Math.min(r * .28, size * 16);
      const g = c.createRadialGradient(0, 0, r - fringe, 0, 0, r + fringe);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(.5, rgba(color, a * .15));
      g.addColorStop(1, rgba(color, 0));
      c.fillStyle = g;
      c.fillRect(-r - fringe, -r - fringe, 2 * (r + fringe), 2 * (r + fringe));
    }
    path(0, 0, r);
    stroke(line, size);
  }
  function waveform(r, t, level, ink, point) {
    const spacing = clamp(r / 35, 3.5, 5.6);
    for (const side of [-1, 1]) {
      const len = side < 0 ? point : width - point;
      if (len < .55 * r) continue;
      const spread = Math.min(len * .91, r * 3.1);
      const phase = side < 0 ? 0 : 2.3;
      const peak = Math.max(.72 * r, Math.min(spread * .62, 1.39 * r));
      const light = c.createLinearGradient(0, 0, side * spread, 0);
      light.addColorStop(0, rgba(ink, 0));
      light.addColorStop(.17, rgba(ink, .24));
      light.addColorStop(.51, rgba(ink, .98));
      light.addColorStop(.74, rgba(ink, .64));
      light.addColorStop(1, rgba(ink, 0));
      c.beginPath();
      for (let x = .36 * r; x < spread; x += spacing) {
        const d = (x - peak) / r;
        const sw = .082 * Math.sin(1.77 * t + phase);
        const main = Math.exp(-16 * (d - sw) ** 2);
        const lobe = Math.exp(-29 * (d + .34 + sw) ** 2);
        const tail = Math.exp(-14 * (d - .39 + sw) ** 2);
        const signal = .48 + .32 * Math.sin(17 * d - 2.8 * t + phase) + .2 * Math.cos(43 * d + t * 4 + phase);
        const scale = (.45 + .55 * signal) * (.5 + .5 * Math.sin(6 * d + t * 2 + phase) ** 2);
        const half = .58 + r * (.052 + .23 * level) * (main + .49 * lobe + .55 * tail) * scale;
        c.moveTo(side * x - half * .09, -half);
        c.lineTo(side * x + half * .09, half);
      }
      const strength = c.globalAlpha;
      c.globalAlpha = .16 * strength;
      stroke(light, spacing * 1.37);
      c.globalAlpha = strength;
      stroke(light, spacing * .38);
    }
  }
  function surroundings(kind, r, t, v, ink, point) {
    if (kind === 'Lights' || kind === 'Brightness') {
      c.beginPath();
      const rays = 60;
      for (let i = 0; i < rays; i++) {
        const a = TAU * i / rays;
        const length = (i % 5 ? .025 : .105) * (1 + .36 * Math.cos(4 * a - t * 2)) * (.42 + .92 * v);
        c.moveTo(r * .84 * Math.cos(a), r * .84 * Math.sin(a));
        c.lineTo(r * (.84 + length) * Math.cos(a), r * (.84 + length) * Math.sin(a));
      }
      stroke(rgba(ink, .3 + .58 * v), 1.65);
      return;
    }
    if (kind === 'Climate') {
      for (let j = 0; j < 4; j++) {
        const flow = c.createLinearGradient(-r * 1.85, 0, r * 1.85, 0);
        const a = (.85 - .14 * j);
        for (const [x, n] of [[0, 0], [.18, a], [.5, .07], [.82, a], [1, 0]]) flow.addColorStop(x, rgba(ink, n));
        c.beginPath();
        for (let u = -1.85; u <= 1.86; u += .035) {
          const y = (j - 1.5) * .066 + .079 * Math.sin(u * 3.3 - t * 2.6 + j * .54) + .026 * Math.cos(u * 5.4 - t);
          c.lineTo(u * r, y * r);
        }
        stroke(flow, j ? 1.2 : 2.2);
      }
      return;
    }
    if (kind === 'Seat') {
      for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
        const energy = smooth(3 * v - j);
        const start = side * (1.02 + j * .125) * r;
        const length = (.12 + .15 * energy) * r;
        const heat = c.createLinearGradient(0, -length, 0, length);
        for (const [k, f] of [[0, 0], [.42, .2 + .78 * energy], [1, 0]]) heat.addColorStop(k, rgba(ink, f));
        c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const u = i / 12 - 1;
          c.lineTo(start + r * .028 * Math.sin(4.2 * u + t * 3.35 - j), length * u);
        }
        stroke(heat, 2 + energy * 1.4);
      }
      return;
    }
    if (kind === 'Fridge') {
      c.save();
      c.rotate(.08 * Math.sin(t));
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        c.rotate(PI / 3);
        c.moveTo(0, .42 * r);
        c.lineTo(0, .88 * r);
        for (let n = 0; n < 2; n++) {
          const y = r * (.53 + .17 * n);
          c.moveTo(-.108 * r, y + .11 * r);
          c.lineTo(0, y);
          c.lineTo(.108 * r, y + .11 * r);
        }
      }
      stroke(rgba(ink, .42 + .22 * Math.cos(1.8 * t)), 1.6);
      c.restore();
      return;
    }
    waveform(r, t, v, ink, point);
  }
  function paint(m, strength, t) {
    if (strength <= 0) return;
    const x = m.x, y = m.y, v = m.current;
    const idle = m.phase === 'idle', complete = m.phase === 'confirm', cancelled = m.phase === 'cancel';
    const [ink, accent, outer] = colors(m.kind, v);
    const r = Math.max(34, Math.min(228, width * .23, height * .295));
    const unit = clamp(r / 150, .7, 1.45);
    const breathe = Math.sin(t * 1.81);
    const extent = r * (.94 + .08 * v + .022 * breathe);
    const opacity = strength * (cancelled ? .38 : idle ? .82 + .1 * breathe : 1);
    c.save();
    c.translate(x, y);
    c.lineCap = 'round';
    c.globalAlpha = opacity;
    glow(0, 0, r * 1.47, accent, .085 + v * .055);
    glow(0, 0, r * .57, ink, .15 + v * .07);
    surroundings(m.kind, r, t, v, ink, x);
    ring(extent * 1.17, outer, .3, 1.32 * unit, t * .41 + .2, false);
    ring(extent, outer, .95, 2.12 * unit, t * .41, true);
    ring(extent * .78, accent, .97, 1.53 * unit, t * .47 + 1.9, false);
    ring(extent * .55, ink, .93, 1.61 * unit, -.57 * t, true);
    ring(extent * .31, ink, .91, 1.28 * unit, .67 * t - .3, false);
    if (m === model && !m.reduced) for (const p of pack) {
      const k = clamp((clock - p.start) / p.life);
      const a = smooth(k * 7) * (1 - smooth(k));
      const wave = p.close ? 1 - k : 1 - (1 - k) ** 2;
      path(0, 0, r * (.06 + wave * p.radius));
      stroke(rgba(p.close ? outer : ink, a * .83), unit * (3 - 2 * k));
    }
    const dot = clamp(r * .071, 7, 15) * (1 + .04 * breathe);
    glow(0, 0, dot * 5.2, ink, idle ? .35 : .66);
    glow(0, 0, dot * 2.55, ink, .65);
    path(0, 0, dot * 1.4);
    stroke(rgba(ink, .66), 1.15);
    path(0, 0, dot);
    c.fillStyle = rgba(white, .97);
    c.fill();
    if (complete || cancelled) {
      c.beginPath();
      if (complete) {
        c.moveTo(-dot * .51, 0); c.lineTo(-dot * .12, dot * .36); c.lineTo(dot * .51, -dot * .36);
      } else {
        c.moveTo(-dot * .36, -dot * .36); c.lineTo(dot * .36, dot * .36);
        c.moveTo(dot * .36, -dot * .36); c.lineTo(-dot * .36, dot * .36);
      }
      stroke('#0b1940', Math.max(1.8, dot * .21));
    }
    c.restore();
  }
  function request() {
    if (!stopped && model && !hidden && !document.hidden && width && height && !frame) {
      frame = requestAnimationFrame(draw);
    }
  }
  function draw(now) {
    frame = 0;
    if (stopped || hidden || document.hidden || !width || !height || !model) return;
    const elapsed = last ? Math.max(0, now - last) : 16;
    const sleep = model.phase === 'idle' && !previous;
    if (!dirty && elapsed < (sleep ? 31 : 14)) return request();
    const dt = Math.min(elapsed, 60) / 1000;
    last = now;
    clock += dt;
    const reduced = model.reduced;
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 52);
    model.current = mix(model.current, model.level, reduced ? 1 : 1 - Math.exp(-dt * 18));
    model.x = mix(model.x, model.targetX, ease);
    model.y = mix(model.y, model.targetY, ease);
    c.setTransform(density, 0, 0, density, 0, 0);
    c.clearRect(0, 0, width + 1, height + 1);
    const u = reduced || !previous ? 1 : smooth((clock - changed) / (model.phase === 'active' ? .1 : .23));
    if (u === 1) previous = null;
    if (previous) paint(previous, 1 - u, clock);
    paint(model, u, reduced ? 0 : clock);
    while (pack.length && clock - pack[0].start >= pack[0].life) pack.shift();
    dirty = false;
    if (!reduced) request();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / Math.max(1, w * h)));
    if (w === width && h === height && d === density) return;
    if (model && w && h && width && height) {
      model.x = model.targetX = model.targetX * w / width;
      model.y = model.targetY = model.targetY * h / height;
      previous = null;
    }
    width = w; height = h; density = d;
    if (!width || !height) return;
    canvas.width = Math.round(width * d); canvas.height = Math.round(height * d);
    dirty = true;
    request();
  }
  function set(state) {
    if (stopped) return;
    if (!width || !height) resize();
    const {kind = 'Volume', phase = 'idle', reduced = false} = state;
    const x = Number.isFinite(state.x) ? state.x : width / 2;
    const y = Number.isFinite(state.y) ? state.y : height / 2;
    const level = Number.isFinite(state.level) ? clamp(state.level) : .5;
    const start = !model || model.kind !== kind || model.phase !== phase;
    const relocate = !model || model.kind !== kind || (start && (phase === 'idle' || phase === 'active'));
    if (relocate) {
      previous = model;
      changed = clock;
      model = {kind, x, y, current: level};
      pack.length = 0;
      lastPulse = -1;
    }
    if (!reduced && (start || (phase === 'active' && Math.abs(level - fired) >= .035 && clock - lastPulse >= .082))) {
      if (phase !== 'idle') {
        const confirm = phase === 'confirm';
        pack.push({start: clock, radius: confirm ? 1.37 : .92, life: confirm ? .66 : .48, close: phase === 'cancel'});
        if (pack.length > 5) pack.shift();
        fired = level; lastPulse = clock;
      }
    }
    Object.assign(model, {phase, targetX: x, targetY: y, level, reduced});
    dirty = true;
    request();
  }
  function visibility() {
    last = 0; dirty = true; request();
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  const visible = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    hidden = !entries[entries.length - 1].isIntersecting;
    visibility();
  }) : null;
  observer?.observe(canvas);
  visible?.observe(canvas);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', visibility);
  resize();
  function destroy() {
    stopped = true;
    cancelAnimationFrame(frame);
    observer?.disconnect(); visible?.disconnect();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    c.clearRect(0, 0, width + 1, height + 1);
  }
  return {set, destroy};
};
