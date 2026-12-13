/* ==========================================================================
   Thays Sanches Beauty & Clinic · comportamento da página
   Intro de abertura (Mayara) + hero com cor revelada pelo cursor. Resto: animações ao rolar.
   ========================================================================== */
(() => {
  'use strict';
  const C = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- links (WhatsApp / Instagram / ano) ---------- */
  const waURL = `https://wa.me/${C.WHATSAPP_NUMBER || '5589999044204'}?text=${encodeURIComponent(C.WHATSAPP_MSG || '')}`;
  $$('[data-wa]').forEach(a => { a.href = waURL; });
  if (C.INSTAGRAM) $$('[data-ig]').forEach(a => { a.href = C.INSTAGRAM; });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- Lenis (scroll suave) ---------- */
  let lenis = null;
  const startLenis = () => {
    if (reduce || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    if (introLock) lenis.stop();
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  };

  /* âncoras com compensação do header */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const y = el.getBoundingClientRect().top + scrollY - 40;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- header / progresso ---------- */
  const header = $('#header'), bar = $('.progress span');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header?.classList.toggle('is-scrolled', y > 40);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- brilho que segue o mouse (cards) ---------- */
  if (fine) document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.glowcard'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- botões magnéticos ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.3;
      b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* ---------- INTRO (Mayara): cortes rápidos de fotos, nome e cortina ---------- */
  const root = document.documentElement;
  let introLock = false;
  const heroEl = $('.hero');
  const heroIn = () => heroEl?.classList.add('is-in');
  (() => {
    const it = $('#intro');
    if (!it || !root.classList.contains('introativa')) { root.classList.add('introfim'); root.classList.remove('introativa'); setTimeout(heroIn, 80); return; }
    const frames = $$('.intro__frames img', it), cnt = $('.intro__count', it), n = frames.length, tm = [];
    const lock = s => { introLock = s; root.style.overflow = s ? 'hidden' : ''; if (window.lenis) s ? window.lenis.stop() : window.lenis.start(); };
    lock(true);
    const show = k => { frames.forEach((m, i) => m.classList.toggle('on', i === k)); if (cnt) cnt.textContent = `0${k + 1} / 0${n}`; };
    const later = (fn, t) => tm.push(setTimeout(fn, t));
    for (let k = 0; k < n; k++) later(() => show(k), 150 + k * 230);
    later(() => it.classList.add('is-title'), 150 + n * 230);
    later(() => { it.classList.add('is-opening'); heroIn(); }, 2350);
    const finish = () => { root.classList.add('introfim'); lock(false); };
    later(finish, 3300);
    it.addEventListener('click', () => { tm.forEach(clearTimeout); heroIn(); finish(); });
  })();

  /* ---------- HERO: título palavra a palavra ---------- */
  $$('[data-split]').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'), s = document.createElement('span');
          w.className = 'w'; s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
    walk(h);
  });

  /* ---------- HERO: luz colorida que segue o cursor (e passeia sozinha) ---------- */
  (() => {
    const media = $('#heroMedia'); if (!media || !heroEl) return;
    let active = false, t = 0, x = 0, y = 0, tx = 0, ty = 0, rad = 1, trad = 1, vis = true;
    const base = () => { const w = innerWidth; return w <= 767 ? [.5, .36, .26, .1] : w <= 1200 ? [.5, .36, .2, .08] : [.62, .38, .2, .1]; };
    heroEl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = heroEl.getBoundingClientRect(); active = true; tx = e.clientX - r.left; ty = e.clientY - r.top; }, { passive: true });
    heroEl.addEventListener('pointerleave', () => { active = false; trad = 1; });
    heroEl.addEventListener('pointerdown', () => { trad = 1.6; });
    heroEl.addEventListener('pointerup', () => { trad = 1; });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(heroEl);
    const r0 = heroEl.getBoundingClientRect(); x = tx = r0.width * base()[0]; y = ty = r0.height * base()[1];
    const frame = () => {
      if (vis) {
        const r = heroEl.getBoundingClientRect(), b = base();
        if (!active) { t += reduce ? 0 : .007; tx = r.width * (b[0] + b[2] * Math.sin(t)); ty = r.height * (b[1] + b[3] * Math.sin(t * 1.7 + 1)); }
        x += (tx - x) * .14; y += (ty - y) * .14; rad += (trad - rad) * .12;
        media.style.setProperty('--x', x.toFixed(1) + 'px');
        media.style.setProperty('--y', y.toFixed(1) + 'px');
        media.style.setProperty('--esc', rad.toFixed(3));
      }
      requestAnimationFrame(frame);
    };
    frame();
  })();

  /* ---------- revelar ao rolar ---------- */
  const revealEls = $$('[data-reveal], [data-stagger], .hl');
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.style.transitionDelay = `${i * 90}ms`; }));
  if (reduce || !('IntersectionObserver' in window)) revealEls.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      it.target.classList.add('is-in');
      if (it.target.hasAttribute('data-stagger')) setTimeout(() => [...it.target.children].forEach(c => { c.style.transitionDelay = ''; }), 1600);
      io.unobserve(it.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- contadores ---------- */
  const counters = $$('[data-count]');
  const runCount = el => {
    const to = +el.dataset.count; if (to <= 1 || reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => { const p = clamp((now - t0) / dur, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(items => items.forEach(it => { if (it.isIntersecting) { runCount(it.target); cio.unobserve(it.target); } }), { threshold: .6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- mapeamento interativo ---------- */
  const mapcard = $('#mapcard');
  const hairs = { L: $('#hairsL'), R: $('#hairsR') };
  let hairData = [], mapLocked = false, mapP = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const bez = (t, a, c, b) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
  if (mapcard) {
    // linha central da sobrancelha (início -> arco -> cauda)
    const P0 = [238, 160], P1 = [135, 105], P2 = [94, 157];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const side of ['L', 'R']) {
      for (let i = 0; i < 95; i++) {
        const t = Math.pow(rnd(), .85);
        const x = bez(t, P0[0], P1[0], P2[0]), y = bez(t, P0[1], P1[1], P2[1]);
        const tx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
        const ty = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
        const tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
        const nx = -uy, ny = ux;
        const th = 17 * Math.pow(1 - t, .7) + 3;
        const off = (rnd() - .5) * th;
        const px = x + nx * off, py = y + ny * off;
        const k = clamp(t / .22, 0, 1);
        let dx = lerp(-.25, ux, k), dy = lerp(-1, uy - .35, k);
        const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        const target = Math.atan2(dy, dx), start = rnd() * Math.PI * 2;
        const len = 8 + rnd() * 7 * (1 - t * .5);
        const line = document.createElementNS(NS, 'line');
        hairs[side].appendChild(line);
        hairData.push({ line, px, py, target, start, len, sx: (rnd() - .5) * 46, sy: (rnd() - .5) * 46 });
      }
    }
    const drawHairs = p => {
      const e = 1 - Math.pow(1 - p, 3);
      for (const h of hairData) {
        let d = h.target - h.start; d = Math.atan2(Math.sin(d), Math.cos(d));
        const a = h.start + d * e;
        const x = h.px + h.sx * (1 - e), y = h.py + h.sy * (1 - e);
        h.line.setAttribute('x1', x.toFixed(1)); h.line.setAttribute('y1', y.toFixed(1));
        h.line.setAttribute('x2', (x + Math.cos(a) * h.len).toFixed(1)); h.line.setAttribute('y2', (y + Math.sin(a) * h.len).toFixed(1));
      }
    };
    const labels = { map: 'Mapeamento', design: 'Fio a fio', henna: 'Resultado' };
    const setMode = m => {
      mapcard.dataset.mode = m; $('#mapStep').textContent = labels[m];
      $$('.tab').forEach(t => { const on = t.dataset.mode === m; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
    };
    $$('.tab').forEach(t => t.addEventListener('click', () => { mapLocked = true; setMode(t.dataset.mode); drawHairs(1); }));
    const updateMap = p => {
      mapP = p; drawHairs(clamp(p / .7, 0, 1));
      $('#mapBar').style.transform = `scaleX(${p})`;
      if (!mapLocked) setMode(p < .45 ? 'map' : p < .8 ? 'design' : 'henna');
    };
    window.__updateMap = updateMap;
    drawHairs(reduce ? 1 : 0);
    if (reduce) { updateMap(1); }
    // paquímetro segue o cursor
    const svg = $('.mapsvg'), cal = $('#caliper');
    if (fine) {
      svg.addEventListener('pointerenter', () => mapcard.classList.add('is-hover'));
      svg.addEventListener('pointerleave', () => mapcard.classList.remove('is-hover'));
      svg.addEventListener('pointermove', e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        cal.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 26).toFixed(1)}) rotate(${((p.x - 300) / 300 * -10).toFixed(1)})`);
      });
    }
  }

  /* ---------- remoção a laser: pigmento clareando com o scroll ---------- */
  const fadecard = $('#fadecard');
  if (fadecard) {
    const NSf = 'http://www.w3.org/2000/svg', olds = $('#oldBrows'), beam = $('#laserBeam'), parts = $('#particles');
    let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // fios naturais (ficam por baixo do pigmento antigo)
    const P0 = [250, 166], P1 = [140, 112], P2 = [80, 160];
    for (const id of ['natL', 'natR']) {
      const g = $('#' + id);
      for (let i = 0; i < 60; i++) {
        const t = Math.pow(rn(), .9), x = bez(t, P0[0], P1[0], P2[0]), y = bez(t, P0[1], P1[1], P2[1]) + (rn() - .5) * 14 * (1 - t * .6);
        const a = t < .2 ? -1.75 + rn() * .3 : Math.PI + .35 - t * .6 + (rn() - .5) * .3, len = 7 + rn() * 6;
        const l = document.createElementNS(NSf, 'line');
        l.setAttribute('x1', x.toFixed(1)); l.setAttribute('y1', y.toFixed(1));
        l.setAttribute('x2', (x + Math.cos(a) * len).toFixed(1)); l.setAttribute('y2', (y + Math.sin(a) * len).toFixed(1));
        g.appendChild(l);
      }
    }
    const dots = Array.from({ length: 26 }, () => { const c = document.createElementNS(NSf, 'circle'); parts.appendChild(c); return { c, ox: (rn() - .5) * 60, oy: (rn() - .5) * 40, r: .8 + rn() * 1.8, s: rn() }; });
    const steps = $$('.fadecard__steps span'), stepTxt = $('#fadeStep'), fbar = $('#fadeBar');
    const updateFade = p => {
      const sessions = 3, sp = clamp(p, 0, 1) * sessions, k = Math.min(sessions - 1, Math.floor(sp)), local = sp - k;
      const pig = clamp(1 - p * 1.05, 0, 1);
      olds.style.setProperty('--pig', (.04 + pig * .96).toFixed(3));
      olds.style.setProperty('--blur', (p * 1.6).toFixed(2) + 'px');
      const firing = p > .02 && p < .97;
      fadecard.classList.toggle('is-firing', firing);
      // o feixe varre as duas sobrancelhas em cada sessão
      const side = local < .5 ? 0 : 1, u = (local % .5) / .5;
      const bx = side === 0 ? lerp(78, 258, u) : lerp(522, 342, u), by = bez(u, 168, 118, 168) - 6;
      beam.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)})`);
      dots.forEach(d => {
        const life = (u * 3 + d.s) % 1;
        d.c.setAttribute('cx', (bx + d.ox * life).toFixed(1)); d.c.setAttribute('cy', (by + d.oy * life - 10 * life).toFixed(1));
        d.c.setAttribute('r', (d.r * (1 - life)).toFixed(2)); d.c.setAttribute('opacity', firing ? (pig * (1 - life)).toFixed(2) : 0);
      });
      fbar.style.transform = `scaleX(${p})`;
      stepTxt.textContent = p < .05 ? 'Antes' : p > .97 ? 'Pele pronta' : `Sessão ${k + 1}`;
      steps.forEach((s, i) => s.classList.toggle('is-on', i === (p < .05 ? 0 : p > .97 ? 2 : 1)));
    };
    window.__updateFade = updateFade;
    updateFade(reduce ? 1 : 0);
  }

  /* ---------- trilha do conteúdo ---------- */
  const blocks = $$('.block'), modLinks = $$('.mods__nav a[href^="#bloco"]');
  if (blocks.length && 'IntersectionObserver' in window) {
    const mio = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      const i = blocks.indexOf(it.target);
      modLinks.forEach((a, k) => a.classList.toggle('is-on', k === i));
      $('#modNow').textContent = String(i + 1).padStart(2, '0');
      $('#modBar').style.transform = `scaleX(${(i + 1) / blocks.length})`;
    }), { rootMargin: '-45% 0px -50% 0px' });
    blocks.forEach(b => mio.observe(b));
  }

  /* ---------- portfólio: carrossel cilíndrico 3D ---------- */
  const results = [
    ['res-01', 'Fio a fio'], ['res-02', 'Olhar valorizado'], ['res-03', 'Definição natural'], ['res-04', 'Desenho harmônico'],
    ['res-05', 'Sobrancelhas renovadas'], ['res-06', 'Nanopigmentação'], ['proc-06', 'Cuidado em cada fio'], ['proc-04', 'Atendimento individual']
  ].map(([n, cap]) => ({ src: `assets/img/${n}.webp`, sm: `assets/img/${n}-sm.webp`, cap }));
  const cyl = $('#cyl'), ring = $('#cylRing');
  if (cyl && ring) {
    const N = results.length, step = 360 / N;
    const cards = results.map((r, i) => {
      const f = document.createElement('figure'); f.className = 'cyl__card';
      f.innerHTML = `<img src="${r.sm}" data-full="${r.src}" alt="Resultado de atendimento ${i + 1} — ${r.cap}" loading="lazy" draggable="false">`;
      ring.appendChild(f); return f;
    });
    const TILT = -6, DEPTH = .55, PARA = .3;
    let R = 0, rot = 0, target = 0, drag = false, lastX = 0, vel = 0, moved = 0, visible = false, hover = false;
    const layout = () => {
      const w = ring.offsetWidth, gap = Math.max(12, w * .11); R = Math.round((w + gap) / (2 * Math.tan(Math.PI / N)));
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
    };
    layout(); addEventListener("resize", layout);
    const front = () => ((Math.round(-rot / step) % N) + N) % N;
    let lastFront = -1, tPrev = performance.now(), idle = 0;
    const tick = t => {
      const dt = Math.min(.05, (t - tPrev) / 1000); tPrev = t;
      if (visible) {
        if (!drag && !hover && !reduce) { idle += dt; if (idle > 2.4) { idle = 0; target = Math.round(target / step) * step - step; } } else idle = 0;
        rot = drag ? target : lerp(rot, target, 1 - Math.pow(.0009, dt));
        const lift = R * Math.sin(Math.abs(TILT) * Math.PI / 180);
        ring.style.transform = `translateY(${(-lift).toFixed(1)}px) translateZ(${-R}px) rotateX(${TILT}deg) rotateY(${rot}deg)`;
        cards.forEach((c, i) => {
          const rel = ((i * step + rot) % 360 + 360) % 360, rad = rel * Math.PI / 180, f = (Math.cos(rad) + 1) / 2;
          c.style.filter = `brightness(${(1 - DEPTH * (1 - f)).toFixed(3)})`;
          c.style.opacity = (.25 + .75 * f).toFixed(3);
          c.style.zIndex = Math.round(f * 100);
          c.style.setProperty("--px", (-Math.sin(rad) * PARA * 20).toFixed(2) + "%");
        });
        const fr = front();
        if (fr !== lastFront) { lastFront = fr; cards.forEach((c, i) => c.classList.toggle("is-front", i === fr)); $("#cylCap").textContent = results[fr].cap; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(cyl);
    cyl.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    cyl.addEventListener("pointerleave", () => { hover = false; });
    cyl.addEventListener("pointerdown", e => { drag = true; moved = 0; vel = 0; lastX = e.clientX; target = rot; cyl.classList.add("is-drag"); cyl.setPointerCapture(e.pointerId); });
    cyl.addEventListener("pointermove", e => {
      if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      vel = dx * (step / ring.offsetWidth) * 1.1; target += vel;
    });
    const end = e => {
      if (!drag) return; drag = false; cyl.classList.remove("is-drag");
      if (moved < 6) {
        const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains("cyl__card"));
        if (el) { const i = cards.indexOf(el); if (i === front()) openLB(i); else { const a = -i * step; target = a + Math.round((rot - a) / 360) * 360; } }
      } else { target += vel * 8; target = Math.round(target / step) * step; }
    };
    cyl.addEventListener("pointerup", end); cyl.addEventListener("pointercancel", end);
    const go = d => { idle = 0; target = Math.round(target / step) * step + d * step; };
    $('#cylPrev').addEventListener('click', () => go(1));
    $('#cylNext').addEventListener('click', () => go(-1));
    cyl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(1); if (e.key === 'ArrowRight') go(-1); if (e.key === 'Enter') openLB(front()); });
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'); let lbI = 0;
  function openLB(i) {
    if (!lb) return; lbI = (i + results.length) % results.length;
    const r = results[lbI]; $('img', lb).src = r.src; $('img', lb).alt = r.cap; $('.lightbox__cap', lb).textContent = r.cap;
    lb.hidden = false; lenis?.stop(); $('.lightbox__close', lb).focus();
  }
  const closeLB = () => { lb.hidden = true; lenis?.start(); };
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', closeLB);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => openLB(lbI - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => openLB(lbI + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') openLB(lbI - 1); if (e.key === 'ArrowRight') openLB(lbI + 1); });
  }

  /* ---------- lupa ---------- */
  const lupa = $('#lupa'), lens = $('#lupaLens'), lImg = $('#lupaImg');
  if (lupa) {
    let z = 3;
    const place = e => {
      const r = lupa.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      const nw = lImg.naturalWidth || 900, nh = lImg.naturalHeight || 1200;
      const s = Math.max(r.width / nw, r.height / nh), rw = nw * s, rh = nh * s, ox = (r.width - rw) / 2, oy = (r.height - rh) / 2;
      const L = lens.offsetWidth;
      lens.style.left = x + 'px'; lens.style.top = y + 'px';
      lens.style.backgroundImage = `url("${lImg.currentSrc || lImg.src}")`;
      lens.style.backgroundSize = `${rw * z}px ${rh * z}px`;
      lens.style.backgroundPosition = `${-((x - ox) * z - L / 2)}px ${-((y - oy) * z - L / 2)}px`;
    };
    lupa.addEventListener('pointerdown', e => { lupa.classList.add('is-on'); place(e); });
    lupa.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lupa.classList.add('is-on'); if (lupa.classList.contains('is-on')) place(e); });
    lupa.addEventListener('pointerleave', () => lupa.classList.remove('is-on'));
    lupa.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') lupa.classList.remove('is-on'); });
    $$('.zooms button').forEach(b => b.addEventListener('click', () => { z = +b.dataset.z; $$('.zooms button').forEach(x => x.classList.toggle('is-on', x === b)); }));
    $$('.lupa__thumbs button').forEach(b => b.addEventListener('click', () => { lImg.src = b.dataset.src; $$('.lupa__thumbs button').forEach(x => x.classList.toggle('is-on', x === b)); }));
  }

  /* ---------- TrueFocus ---------- */
  const tf = $('#truefocus');
  if (tf) {
    const words = $$('.tf-word', tf), frame = $('.tf-frame', tf); let i = 0;
    const focus = () => {
      words.forEach((w, k) => w.classList.toggle('is-on', k === i));
      const w = words[i];
      Object.assign(frame.style, { left: w.offsetLeft + 'px', top: w.offsetTop + 'px', width: w.offsetWidth + 'px', height: w.offsetHeight + 'px' });
    };
    focus(); addEventListener('resize', focus);
    document.fonts?.ready.then(focus);
    if (!reduce) setInterval(() => { i = (i + 1) % words.length; focus(); }, 2000);
    words.forEach((w, k) => w.addEventListener('pointerenter', () => { i = k; focus(); }));
  }

  /* ---------- CTA: parede de fotos ---------- */
  const wall = $('#ctaWall');
  if (wall) {
    const pool = [...results.map(r => r.sm), ...['proc-01', 'proc-02', 'proc-03', 'proc-05', 'clin-01', 'clin-02', 'clin-03'].map(n => `assets/img/${n}-sm.webp`)];
    const cls = ['', 'cta__col--down', '', 'cta__col--down', 'cta__col--wide'];
    cls.forEach((c, ci) => {
      const imgs = Array.from({ length: 7 }, (_, k) => pool[(ci * 5 + k * 3) % pool.length]);
      const html = [...imgs, ...imgs].map(s => `<img src="${s}" alt="" loading="lazy">`).join('');
      wall.insertAdjacentHTML('beforeend', `<div class="cta__col ${c}"><div class="cta__strip">${html}</div></div>`);
    });
  }

  /* ---------- GSAP: animações ligadas ao scroll ---------- */
  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger) { if (mapcard && window.__updateMap) window.__updateMap(1); window.__updateFade?.(1); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (reduce) return;
    // mapeamento nasce com o scroll
    if (mapcard) ScrollTrigger.create({ trigger: mapcard, start: () => innerWidth < 768 ? 'top 95%' : 'top 85%', end: () => innerWidth < 768 ? 'center 62%' : 'center 50%', invalidateOnRefresh: true, scrub: true, onUpdate: s => window.__updateMap(s.progress) });
    // pigmento clareando
    if (fadecard) ScrollTrigger.create({ trigger: fadecard, start: () => innerWidth < 768 ? 'top 90%' : 'top 80%', end: () => innerWidth < 768 ? 'bottom 55%' : 'bottom 35%', invalidateOnRefresh: true, scrub: true, onUpdate: s => window.__updateFade(s.progress) });
    // palavras gigantes
    $$('.folder__ghost').forEach(g => gsap.fromTo(g, { yPercent: 28, opacity: .2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: g.parentElement, start: 'top 95%', end: 'top 35%', scrub: true } }));
    gsap.fromTo('.final__word', { xPercent: -42 }, { xPercent: -58, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
    // foto da Thays
    gsap.fromTo('.about__img', { yPercent: 8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__media', start: 'top bottom', end: 'center center', scrub: true } });
    // parede do CTA abre em zoom
    gsap.fromTo('#ctaWall', { scale: 1.25, opacity: .35 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 20%', scrub: 1 } });
    // faixas de palavras com leve parallax
    $$('.words').forEach(w => gsap.fromTo(w.firstElementChild, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } }));
    addEventListener('load', () => ScrollTrigger.refresh());
  };

  const boot = () => { startLenis(); initGSAP(); };
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
