try { if (window.self !== window.top) document.documentElement.classList.add('framed'); } catch (e) { document.documentElement.classList.add('framed'); }
{
const BOOK = 'https://calendly.com/healingwithsathi/distance-reiki';
const YOUTUBE = 'https://www.youtube.com/@HealingwithSathi'; // paste Sathi's YouTube channel link here to show the YouTube icons
if (YOUTUBE) document.querySelectorAll('[data-yt]').forEach(a => { a.href = YOUTUBE; a.hidden = false; });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

/* ---------- booking links + "what are you carrying" ---------- */
const CARRY = {
  work: ['Work stress', 'Long days stay in the body. Let’s give your shoulders somewhere to put it down.'],
  fog: ['Foggy mind', 'When thoughts won’t settle, rest comes first. Clarity follows.'],
  nights: ['Restless nights', 'A calmer evening makes room for a softer night.'],
  curious: ['Just curious', 'Come as you are. You can simply rest and notice.']
};
let carry = '';
try { carry = localStorage.getItem('hws-carry') || ''; } catch (e) {}
function bookUrl() {
  const u = new URL(BOOK);
  if (carry && CARRY[carry]) u.searchParams.set('a1', CARRY[carry][0]);
  u.searchParams.set('utm_source', 'website');
  return u.toString();
}
function setCarry(k) {
  carry = k;
  try { localStorage.setItem('hws-carry', k); } catch (e) {}
  document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-checked', String(c.dataset.k === k)));
  const line = document.getElementById('carryline');
  if (CARRY[k]) line.textContent = '“' + CARRY[k][1] + '”';
  document.querySelectorAll('a.book').forEach(a => { a.href = bookUrl(); });
}
document.querySelectorAll('a.book').forEach(a => { a.href = bookUrl(); a.rel = 'noopener'; });
document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => setCarry(c.dataset.k)));
if (carry) setCarry(carry);

/* ---------- visitor's route: sessions are available any time of day ---------- */
try {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const city = /^(UTC|Etc)/.test(tz) ? '' : (tz.split('/').pop() || '').replace(/_/g, ' ');
  const ist = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
  document.getElementById('route').textContent = ist ? 'From India, to you' : 'India → ' + (city || 'you');
  document.getElementById('hours').textContent = 'Sessions any time of day, in your time zone';
} catch (e) {}

/* ---------- frame sequences on canvas (blends neighbouring frames so motion is smooth) ---------- */
function sequence(canvas, dir, count, opt = {}) {
  const ctx = canvas.getContext('2d');
  const imgs = [];
  let cur = 0, loaded = 0, geo = null;
  const pad = n => String(n).padStart(3, '0');
  const ok = im => im && im.complete && im.naturalWidth;
  for (let i = 0; i < count; i++) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { loaded++; if (Math.abs(i - cur) < 2) draw(); if (loaded === 1) canvas.parentElement.classList.add('live'); };
    im.src = dir + '/' + pad(i + 1) + '.jpg';
    imgs.push(im);
  }
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    draw();
  }
  function nearest(i) { for (let d = 0; d < count; d++) { if (ok(imgs[i - d])) return imgs[i - d]; if (ok(imgs[i + d])) return imgs[i + d]; } return null; }
  function paint(im, alpha) {
    const cw = canvas.width, ch = canvas.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s, fx = opt.fx ?? (cw < ch ? 0.6 : 0.5);
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, (cw - w) * fx, (ch - h) / 2, w, h);
    geo = { x: (cw - w) * fx, y: (ch - h) / 2, w, h, dpr: cw / (canvas.getBoundingClientRect().width || cw) };
  }
  function draw() {
    const i = Math.floor(cur), t = cur - i;
    const a = ok(imgs[i]) ? imgs[i] : nearest(i);
    if (!a) return;
    paint(a, 1);
    const b = imgs[i + 1];
    if (t > 0.02 && ok(b) && a === imgs[i]) paint(b, t);
    ctx.globalAlpha = 1;
    if (opt.onDraw) opt.onDraw(geo);
  }
  new ResizeObserver(size).observe(canvas);
  return { set(p) { const f = Math.min(count - 1, Math.max(0, p * (count - 1))); if (Math.abs(f - cur) > 0.004) { cur = f; draw(); } }, count };
}

/* ---------- guided breath: the sun in the film breathes with Sathi's voice ---------- */
const sec = document.getElementById('breathe'), sunBtn = document.getElementById('sun'), startBtn = document.getElementById('start');
const startLab = document.getElementById('startlab'), phaseEl = document.getElementById('phase'), aud = document.getElementById('aud');
const state = document.getElementById('voicestate'), dots = [...document.querySelectorAll('#dots i')];
// where the sun sits in the 1920x1080 film (fraction of frame), measured from the clip
const SUN = { x: 0.498, y0: 0.54, y1: 0.50, d: 0.13 };
let sunP = 0; // 0 = small/low, 1 = full/risen
function placeSun(g) {
  if (!g) return;
  const r = 1 / g.dpr, y = SUN.y0 + (SUN.y1 - SUN.y0) * sunP;
  sec.style.setProperty('--sx', ((g.x + g.w * SUN.x) * r) + 'px');
  sec.style.setProperty('--sy', ((g.y + g.h * y) * r) + 'px');
  sec.style.setProperty('--sd', Math.max(96, Math.min(220, g.w * SUN.d * r)) + 'px');
  sec.style.setProperty('--hs', (0.85 + 0.45 * sunP).toFixed(3));
}
const s2 = reduce ? null : sequence(document.getElementById('c2'), 'assets/f2', 96, { fx: 0.5, onDraw: placeSun });
// tween the sun between "exhaled" (frame ~10%) and "inhaled" (frame 100%)
const LOW = 0.08, HIGH = 1;
let from = LOW, to = LOW, tStart = 0, tDur = 1, idle = true;
function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
function moveSun(target, secs) { from = sunP; to = target; tStart = performance.now(); tDur = Math.max(0.3, secs) * 1000; }
function sunLoop(now) {
  if (idle && now - tStart > tDur) moveSun(to > 0.2 ? LOW : 0.3, 6);   // slow resting pulse
  const k = Math.min(1, (now - tStart) / tDur);
  sunP = from + (to - from) * ease(k);
  if (s2) s2.set(sunP);
  requestAnimationFrame(sunLoop);
}
if (s2) requestAnimationFrame(sunLoop);

// cues measured from the recording (seconds): in, hold, out, end
const CUES = [[16.0, 19.0, 21.2, 27.4], [29.6, 32.6, 34.8, 42.0], [51.0, 53.6, 55.4, 59.9], [67.3, null, 69.0, 74.0]];
let running = false, mode = '', timer = null, t0 = 0, silent = false, lenis = null;
function phaseAt(t) {
  for (let i = 0; i < CUES.length; i++) {
    const [a, h, o, e] = CUES[i];
    if (t >= a && t < (h ?? o)) return ['in', i, (h ?? o) - a];
    if (h && t >= h && t < o) return ['hold', i, o - h];
    if (t >= o && t < e) return ['out', i, e - o];
  }
  return ['listen', -1, 0];
}
const LABEL = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', listen: 'Listen to Sathi' };
function tick() {
  const t = silent ? (performance.now() - t0) / 1000 : aud.currentTime;
  const [ph, i, d] = phaseAt(t);
  if (ph !== mode) {
    mode = ph;
    phaseEl.innerHTML = LABEL[ph] + (i >= 0 ? '<small>Breath ' + (i + 1) + ' of 4</small>' : '');
    if (ph === 'in') moveSun(HIGH, d);
    if (ph === 'out') moveSun(LOW, d);
    if (ph === 'listen') moveSun(0.3, 2.5);
    if (ph === 'out' && i >= 0) dots.forEach((x, k) => x.classList.toggle('done', k <= i));
  }
  const end = silent ? 79 : (aud.duration || 81);
  if (t >= end - 0.2) return stop(true);
  timer = requestAnimationFrame(tick);
}
function start() {
  running = true; idle = false; mode = ''; sec.classList.add('on');
  dots.forEach(x => x.classList.remove('done'));
  phaseEl.innerHTML = 'Listen to Sathi';
  startLab.textContent = 'Pause';
  sunBtn.setAttribute('aria-label', 'Pause the guided breath');
  if (lenis) lenis.stop();             // hold the page still while you breathe
  aud.currentTime = 0; aud.volume = 1;
  const p = aud.play();
  silent = false;
  const go = () => { t0 = performance.now(); timer = requestAnimationFrame(tick); };
  if (p && p.catch) p.then(() => { state.textContent = 'Playing · tap the sun or Pause to stop'; go(); }).catch(() => { silent = true; state.textContent = 'Sound blocked · follow the sun'; go(); });
  else go();
}
function stop(done) {
  running = false; idle = true; cancelAnimationFrame(timer); aud.pause();
  sec.classList.remove('on'); moveSun(LOW, 2);
  phaseEl.innerHTML = done ? 'Well done.<small>Notice how you feel, then scroll on</small>' : '';
  startLab.textContent = done ? 'Breathe again' : 'Start the 1-minute breath';
  state.textContent = done ? 'Thank you for breathing with me' : "Sathi's voice with soft flute · sound on · 81 seconds";
  sunBtn.setAttribute('aria-label', 'Start the guided breath');
  if (lenis) lenis.start();
}
const toggle = () => running ? stop(false) : start();
sunBtn.addEventListener('click', toggle);
startBtn.addEventListener('click', toggle);
document.querySelector('.breathe .skip').addEventListener('click', () => { if (running) stop(false); });

/* ---------- Sathi's story video ---------- */
document.getElementById('play').addEventListener('click', () => {
  const film = document.getElementById('film');
  const v = document.createElement('video');
  v.src = 'assets/video/sathi-story.mp4'; v.controls = true; v.playsInline = true; v.autoplay = true;
  v.poster = 'assets/img/sathi-story.jpg';
  film.querySelector('img').replaceWith(v);
  film.classList.add('playing');
  v.play().catch(() => {});
});

/* ---------- background loops play only when on screen ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.15 });
document.querySelectorAll('video.bg').forEach(v => io.observe(v));
// pause the breath if the visitor scrolls away
new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && running) stop(false); }), { threshold: 0 }).observe(document.getElementById('breathe'));

/* ---------- logo always takes you home (top of page) ---------- */
document.querySelectorAll('a.home').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else scrollTo({ top: 0, behavior: 'smooth' }); history.replaceState(null, '', location.pathname); }));

/* ---------- header + sticky bar ---------- */
const top = document.querySelector('.top'), bar = document.getElementById('bar');
let lastY = scrollY;
function onScroll() {
  const y = scrollY, vh = innerHeight;
  // the menu slides away while you scroll down (so scenes are never covered) and returns when you scroll up
  if (y > lastY + 3 && y > 80) top.classList.add('hide');
  else if (y < lastY - 3 || y < 80) top.classList.remove('hide');
  lastY = y;
  top.classList.toggle('solid', y > vh * 0.6);
  const begin = document.getElementById('begin').getBoundingClientRect();
  const bz = document.getElementById('breathe').getBoundingClientRect();
  const inBreathe = bz.top < vh * 0.5 && bz.bottom > vh * 0.5;
  bar.classList.toggle('show', y > vh * 0.9 && begin.top > vh * 0.4 && !inBreathe);
  const showBar = y > vh * 0.9 && begin.top > vh * 0.4 && !inBreathe;
  if (waF) waF.classList.toggle('mob-off', showBar || begin.top < vh * 0.6);
}
const waF = document.getElementById('wa');
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- scroll story ---------- */
if (hasGsap && !reduce) {
  gsap.registerPlugin(ScrollTrigger);
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true }); window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
    }));
  }
  const s1 = sequence(document.getElementById('c1'), 'assets/f1', 96);
  const s3 = sequence(document.getElementById('c3'), 'assets/f3', 96, { fx: 0.42 });
  const s5 = sequence(document.getElementById('c5'), 'assets/f5', 96);
  const mobile = matchMedia('(max-width: 820px)').matches;
  // pinned scenes lock their size at load; re-measure when the width changes (rotation, window resize)
  let lastW = innerWidth, rz;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => ScrollTrigger.refresh(), 200); });
  // every animation below is scrubbed: it moves only while you scroll, and stops where you stop
  const frames = (tl, seq, from, to, at, dur) => { const o = { p: from }; tl.to(o, { p: to, duration: dur, ease: 'none', onUpdate: () => seq.set(o.p) }, at); };

  function split(el) {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(line => line.replace(/<[^>]+>/g, '').trim().split(/\s+/).map(w => '<span class="w"><span>' + w + '</span></span>').join(' ')).join('<br>');
    return el.querySelectorAll('.w > span');
  }
  const words = {};
  document.querySelectorAll('h1.ser, main h2.ser').forEach(h => { words[h.closest('section').id] = split(h); });
  // heading words rise as the heading scrolls into view, tied to the scroll
  const rise = (sec, trig) => gsap.from(words[sec], { yPercent: 110, ease: 'power2.out', stagger: 0.06, scrollTrigger: { trigger: trig || ('#' + sec + ' h2'), start: 'top 92%', end: 'top 60%', scrub: true } });
  const fadeUp = (sel, trig, start = 'top 88%', end = 'top 60%') => gsap.from(sel, { y: 40, opacity: 0, ease: 'power2.out', stagger: 0.08, scrollTrigger: { trigger: trig, start, end, scrub: true } });

  // 01 Arrive (the only intro that plays on load)
  gsap.from(words.arrive, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.07, delay: 0.2 });
  gsap.from('.arrive .lede, .arrive .ctas, .arrive .small, .arrive .carry', { y: 20, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.6 });
  const phone = matchMedia('(max-width: 820px)').matches;
  const a = gsap.timeline({ scrollTrigger: { trigger: '.arrive', start: 'top top', end: phone ? '+=110%' : '+=180%', pin: true, scrub: true } });
  frames(a, s1, 0, 1, 0, 0.85);
  // on phones the words stay put under the sphere, so no empty screen while it loosens
  if (!phone) a.to('.arrive .copy', { yPercent: -14, opacity: 0, ease: 'none', duration: 0.35 }, 0.25)
   .to('.arrive .carry', { opacity: 0, y: -16, ease: 'none', duration: 0.2 }, 0.45);
  a.to('#c1', { scale: 1.25, ease: 'power1.in', duration: 0.15 }, 0.85)
   ; if (!phone) a.to('.arrive .stage', { opacity: 0, ease: 'none', duration: 0.1 }, 0.9);

  // 02 Breathe: light opens from the dark, then the page rests here
  const br = gsap.timeline({ scrollTrigger: { trigger: '.breathe', start: 'top bottom', end: 'top top', scrub: true } });
  br.fromTo('.breathe .stage', { clipPath: 'circle(8% at 50% 58%)' }, { clipPath: 'circle(80% at 50% 50%)', ease: 'none', duration: 1 }, 0)
    .fromTo('#c2', { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, 0)
    .from(words.breathe, { yPercent: 110, ease: 'power2.out', stagger: 0.04, duration: 0.3 }, 0.6)
    .from('.breathe .head p, .breathe .foot', { opacity: 0, y: 24, ease: 'power2.out', stagger: 0.08, duration: 0.25 }, 0.72);
  ScrollTrigger.create({ trigger: '.breathe', start: 'top top', end: '+=80%', pin: true });

  // 03 Distance: pinned; the thread of light travels only as you scroll
  const d = gsap.timeline({ scrollTrigger: { trigger: '.distance', start: 'top top', end: '+=200%', pin: true, scrub: true } });
  frames(d, s3, 0, 1, 0, 1);
  d.from(words.distance, { yPercent: 110, ease: 'power2.out', stagger: 0.02, duration: 0.1 }, 0)
   .from('.distance .copy > p:not(.eye), .slot', { opacity: 0, y: 30, ease: 'power2.out', stagger: 0.05, duration: 0.1 }, 0.08);
  gsap.fromTo('.distance .stage', { clipPath: 'inset(12% 8% 12% 8% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.distance', start: 'top bottom', end: 'top top', scrub: true } });

  // 04 Meet
  gsap.fromTo('.film', { clipPath: 'inset(10% 10% 10% 10% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.meet', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo('.film img', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.meet', start: 'top bottom', end: 'center center', scrub: true } });
  rise('sathi');
  fadeUp('.meet .lede, .creds > div, .meet .follow, .meet .social a', '.meet .text', 'top 80%', 'center 55%');

  // How it works: pinned; step 1, 2, 3 light up in turn
  rise('how');
  const steps = gsap.utils.toArray('.steps li');
  if (!mobile) {
    gsap.set(steps, { opacity: 0.3, y: 30 });
    const h = gsap.timeline({ scrollTrigger: { trigger: '.how', start: 'top top', end: '+=180%', pin: true, scrub: true } });
    h.to('.hline i', { scaleX: 1, ease: 'none', duration: 3 }, 0);
    steps.forEach((li, k) => {
      h.to(li, { opacity: 1, y: 0, backgroundColor: '#FFFFFF', boxShadow: '0 24px 60px -24px rgba(28,34,64,.35)', ease: 'power2.out', duration: 0.6 }, k)
       .fromTo(li.querySelector('.ser'), { scale: 0.7, opacity: 0.4 }, { scale: 1, opacity: 1, ease: 'power2.out', duration: 0.6, transformOrigin: '0 100%' }, k);
      if (k < steps.length - 1) h.to(li, { backgroundColor: '#F5F1EA', boxShadow: '0 0 0 1px rgba(28,34,64,.06)', ease: 'none', duration: 0.4 }, k + 0.8);
    });
  } else {
    steps.forEach(li => gsap.from(li, { y: 50, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 92%', end: 'top 65%', scrub: true } }));
  }

  // Voices, answers, talk
  gsap.from('.quote', { y: 90, opacity: 0, ease: 'power2.out', stagger: 0.25, scrollTrigger: { trigger: '.vtrack', start: 'top 92%', end: 'top 45%', scrub: true } });
  // the section (phones: the card strip) holds still and your scroll slides the cards sideways;
  // a sideways swipe (trackpad, shift + wheel, or finger) moves them too
  const pinCards = touch => {
    const sec = document.querySelector('.voices'), tr = sec.querySelector('.vtrack'), bar = sec.querySelector('.vprog i');
    const pinEl = touch ? sec.querySelector('.vwin') : sec;
    sec.classList.add('hpin');
    // on phones the track's right padding isn't in scrollWidth, so add it back: the last card stops short of the edge
    const dist = () => Math.max(0, tr.scrollWidth - tr.clientWidth + (touch ? parseFloat(getComputedStyle(tr).paddingRight) || 0 : 0));
    const start = touch ? () => 'top top+=' + Math.max(0, (innerHeight - pinEl.offsetHeight) / 2)
                        : () => 'top top+=' + Math.max(0, (innerHeight - sec.offsetHeight) / 2);
    const t = gsap.timeline({ scrollTrigger: { trigger: pinEl, start, end: () => '+=' + dist() * 1.3, pin: true, scrub: touch ? 0.3 : true, invalidateOnRefresh: true } });
    t.to(tr, { x: () => -dist(), ease: 'none', duration: 1 }, 0).to(bar, { scaleX: 1, ease: 'none', duration: 1 }, 0);
    const st = t.scrollTrigger;
    const perPx = () => (st.end - st.start) / Math.max(1, dist());
    const go = to => { if (lenis) lenis.scrollTo(to, { immediate: touch }); else scrollTo(0, to); };
    // Lenis only moves targetScroll as it animates, so during a swipe keep our own running goal;
    // otherwise every wheel tick restarts from the old spot and most of the swipe is lost.
    let goal = null, lastT = 0;
    const onWheel = e => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.deltaY) && !e.shiftKey) return; // mostly vertical: leave it to the page
      const now = performance.now();
      const cur = goal !== null && now - lastT < 300 ? goal : (lenis ? lenis.targetScroll : scrollY);
      if (cur < st.start - 2 || cur > st.end + 2) return; // only while the cards are pinned in view
      const to = Math.min(st.end, Math.max(st.start, cur + dx * perPx()));
      e.preventDefault(); e.stopPropagation(); // also stops the browser's swipe-back gesture here
      goal = to; lastT = now;
      if (to === cur) return;
      if (lenis) lenis.scrollTo(to); else scrollTo(0, to);
    };
    // finger: vertical drags scroll the page as normal (touch-action: pan-y), sideways drags slide the cards
    let x0 = 0, y0 = 0, s0 = 0, side = null;
    const onStart = e => { const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; s0 = Math.min(st.end, Math.max(st.start, scrollY)); side = null; };
    const onMove = e => {
      const p = e.touches[0], dx = p.clientX - x0, dy = p.clientY - y0;
      if (side === null && Math.abs(dx) + Math.abs(dy) > 8) side = Math.abs(dx) > Math.abs(dy);
      if (side) go(Math.min(st.end, Math.max(st.start, s0 - dx * perPx())));
    };
    sec.addEventListener('wheel', onWheel, { passive: false });
    tr.addEventListener('touchstart', onStart, { passive: true });
    tr.addEventListener('touchmove', onMove, { passive: true });
    return () => {
      sec.removeEventListener('wheel', onWheel); tr.removeEventListener('touchstart', onStart); tr.removeEventListener('touchmove', onMove);
      sec.classList.remove('hpin'); gsap.set(tr, { x: 0 });
    };
  };
  ScrollTrigger.matchMedia({ '(min-width: 1100px)': () => pinCards(false), '(max-width: 1099px)': () => pinCards(true) });
  rise('answers'); rise('talk'); rise('voices');
  fadeUp('.faq details', '.faq');
  fadeUp('.reel', '.reels', 'top 95%', 'top 55%');

  // 05 Begin: doorway widens, pins; scroll opens the door; then the card rises
  // the door rises out of the light section as an arch window, brightening as it widens
  const bi = gsap.timeline({ scrollTrigger: { trigger: '.begin', start: 'top bottom', end: 'top 8%', scrub: true } });
  bi.fromTo('.begin .stage', { clipPath: 'inset(18% 34% 0% 34% round 400px 400px 0px 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power1.inOut', duration: 1 }, 0)
    .fromTo('#c5', { scale: 1.18, opacity: 0.55 }, { scale: 1, opacity: 1, ease: 'power1.out', duration: 1 }, 0)
    .fromTo('.begin', { backgroundColor: '#E8E2D6' }, { backgroundColor: '#1C2240', ease: 'power2.in', duration: 1 }, 0);
  const b = gsap.timeline({ scrollTrigger: { trigger: '.begin', start: 'top top', end: '+=240%', pin: true, scrub: true } });
  frames(b, s5, 0, 1, 0, 0.7);
  b.from(words.begin, { yPercent: 110, ease: 'power2.out', stagger: 0.015, duration: 0.12 }, 0)
   .from('.begin .eye, .begin .hint', { opacity: 0, duration: 0.08, ease: 'none' }, 0.02)
   .to('.begin .hint', { opacity: 0, duration: 0.08, ease: 'none' }, 0.3)
   .from('.begin .card', { y: 70, opacity: 0, ease: 'power2.out', duration: 0.18 }, 0.7)
   .to({}, { duration: 0.12 });

  // chapter counter: shows on the cinematic chapters only
  const chap = document.getElementById('chap'), cn = chap.querySelector('b'), cl = chap.querySelector('span'), cbar = chap.querySelector('i');
  const CH = [['arrive', '01', 'Arrive'], ['breathe', '02', 'Breathe'], ['distance', '03', 'Across the distance'], ['sathi', '04', 'Meet Sathi'], ['begin', '05', 'Begin']].map(c => [document.getElementById(c[0]), c[1], c[2]]);
  const SHOW = new Set(['02', '03', '05']);
  const wa = document.getElementById('wa');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: st => { cbar.style.transform = 'scaleX(' + st.progress.toFixed(3) + ')'; } });
  let tickN = 0;
  gsap.ticker.add(() => {
    if (++tickN % 8) return;
    const mid = innerHeight * 0.5; let cur = null;
    for (const c of CH) { const r = c[0].getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) cur = c; }
    const ft = document.querySelector('footer').getBoundingClientRect().top;
    chap.classList.toggle('on', !!cur && SHOW.has(cur[1]) && ft > innerHeight * 0.85);
    wa.classList.toggle('away', !!cur && cur[1] === '02');
    if (cur && cn.textContent !== cur[1]) { cn.textContent = cur[1]; cl.textContent = cur[2]; }
  });
} else {
  document.querySelectorAll('.stage').forEach(s => s.classList.remove('live'));
}
}

/* ---------- testimonials: full story in a dialog, phone dots ---------- */
(() => {
  const dlg = document.getElementById('storyDlg'); if (!dlg) return;
  const body = dlg.querySelector('.dbody');
  document.querySelectorAll('.quote .story summary').forEach(s => s.addEventListener('click', e => {
    e.preventDefault();
    const q = s.closest('.quote');
    body.innerHTML = '<p class="dtitle ser">' + q.querySelector('.qtitle').textContent + '</p>' + s.nextElementSibling.innerHTML + '<p class="dwho">' + q.querySelector('.who b').textContent + '</p>';
    dlg.showModal(); window.__lenis?.stop();
  }));
  dlg.addEventListener('close', () => { window.__lenis?.start(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const track = document.querySelector('.vtrack'), dots = document.querySelector('.vdots');
  if (!track || !dots) return;
  const cards = [...track.querySelectorAll('.quote')];
  cards.forEach((c, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Show story ' + (i + 1)); b.addEventListener('click', () => track.scrollTo({ left: c.offsetLeft - track.offsetLeft - 20, behavior: 'smooth' })); dots.appendChild(b); });
  const mark = () => { const w = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1; let k = Math.round(track.scrollLeft / w); if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) k = cards.length - 1; k = Math.max(0, Math.min(cards.length - 1, k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); };
  track.addEventListener('scroll', mark, { passive: true }); mark();
  const step = d => { const w = cards[0].offsetWidth + 26; track.scrollBy({ left: d * w, behavior: 'smooth' }); };
  document.querySelector('.vprev')?.addEventListener('click', () => step(-1));
  document.querySelector('.vnext')?.addEventListener('click', () => step(1));
})();
