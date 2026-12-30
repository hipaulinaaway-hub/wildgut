{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Feel of the motion: change these ---- */
const FEEL = {
  driftX: 14, driftY: 9,   // how far the pill leans toward the cursor, px at 1600 wide
  follow: 0.05,            // how softly it follows (Reytera uses the same value)
  float: 7, floatTime: 7,  // idle floating: distance in px, seconds per cycle
  settle: 0.32,            // seconds the animations take to catch up with the scroll; higher = calmer
  step: 40,                // scroll distance for one benefit, in rem (about one light swipe)
  dwell: 0.45,             // seconds each benefit stays at least, so a strong swipe never skips one
};
/* The pill's trip. at = share of the way from the hero to its landing place.
   x = distance from the page centre, y = height on screen, both in rem. */
const mid = () => innerHeight / 2 / rem;
const TRIP1 = [
  { at: 0,    x: 0,   y: () => 54.3,              r: 13.47, s: 1 },
  { at: .36,  x: -16, y: () => Math.min(47, mid() * 1.05), r: 9, s: 1.054 },
  { at: .7,   x: -31, y: () => mid() * .98,       r: 5,     s: 1.11 },
  { at: 1,    x: -40, y: mid,                     r: 13.47, s: 1.158 },
];
/* Second trip: from the benefits to "Feel the difference in 14 days" */
const TRIP2 = [
  { at: 0,    x: -40,  y: mid,                    r: -9, s: 1.158 },
  { at: .62,  x: 10,   y: () => mid() + 8,        r: -4, s: 1.053 },
  { at: 1,    x: 27.6, y: mid,                    r: 0,  s: .958 },
];
const TURN = [13.47, 6, -2, -9];   // the pill turns a little with each benefit

/* Links without a section stay put. Tall animated sections are entered at their finished state. */
const lenis = calm ? null : new Lenis({ lerp: 0.1, virtualScroll: e => { if (/wheel/.test(e.event.type) && e.deltaY < 0) fold(); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault();
  if (a.hash === '#shop') { shopPop(); return; }
  const id = a.getAttribute('href').slice(1), to = id && document.getElementById(id);
  if (!to) return;
  jump(id, to);
});

/* Each section plays once. While it plays, it is held on screen for an extra distance.
   When it has played, that distance is taken away and the scroll position is corrected by the same amount,
   so nothing moves on screen and the way back up is a normal, short page. */
const SEC = ['reviews', 'benefits', 'results', 'plants', 'time'].map(k => ({ k, el: $('.' + k), start: 0, extra: 0, done: false, folded: false }));
const sec = Object.fromEntries(SEC.map(s => [s.k, s]));
function fold(upTo = -1) {
  if (jumping && upTo < 0) return;
  let y = scrollY, moved = false;
  SEC.forEach((s, i) => {
    if (y >= s.start + s.extra || i <= upTo) s.done = true;
    if (!s.done || s.folded) return;
    const { start, extra } = s, map = v => v <= start ? v : v >= start + extra ? v - extra : start;
    if (s.k === 'benefits' && upTo < 0 && y >= start + extra) picked = 3;   // passed: shows the last benefit
    y = map(y); A = map(A); s.folded = moved = true;
    measure();
  });
  if (!moved) return;
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y);
  idle = 0;
}
const REST = 1500;                               // ms of stillness; long enough for a Mac trackpad to coast out and its scrollbar to fade
addEventListener('wheel', () => { idle = 0; }, { passive: true });
let idle = 0, lastY = -1, onBar = false;          // onBar = the visitor is holding the scrollbar
addEventListener('pointerdown', e => { onBar = e.clientX >= document.documentElement.clientWidth; });
addEventListener('pointermove', e => { if (!e.buttons) onBar = false; }, { passive: true });
addEventListener('keydown', e => {
  if (popped() || e.target.closest('input')) return;
  if (/^(ArrowUp|PageUp|Home)$/.test(e.key) || (e.key === ' ' && e.shiftKey)) fold();
}, true);

/* Menu links: fade out, jump, fade in with the section already in its finished state */
const curtain = $('.curtain');
let jumping = false;
function jump(id, to) {
  if (jumping) return; jumping = true;
  const inner = to.firstElementChild, at = SEC.findIndex(s => s.el === to);
  const land = () => id === 'top' ? 0 : at >= 0 ? sec[SEC[at].k].start + (SEC[at].folded ? 0 : 2 * rem) : to.getBoundingClientRect().top + scrollY - (innerHeight - inner.offsetHeight) / 2;
  const move = () => {
    document.documentElement.classList.add('snap');
    /* everything above is finished; the reviews play again from the first one, the benefits start at the first one */
    if (id === 'reviews') { fold(); Object.assign(sec.reviews, { done: false, folded: false }); measure(); }
    else if (id === 'benefits') { fold(0); picked = 0; }
    else if (id !== 'top') fold(at < 0 ? SEC.length - 1 : at);
    else fold();
    if (lenis) { lenis.resize(); lenis.scrollTo(land(), { immediate: true, force: true }); } else scrollTo(0, land());
    A = Math.max(0, scrollY);
    frame(gsap.ticker.time, 1e5);
    if (!calm) { arrive(true); if (leg2) stats.progress(1); }
    document.body.offsetWidth;
    to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
    requestAnimationFrame(() => document.documentElement.classList.remove('snap'));
  };
  if (calm) { move(); jumping = false; return; }
  gsap.timeline({ onComplete: () => { jumping = false; } })
    .to(curtain, { opacity: 1, duration: .24, ease: 'power1.inOut' })
    .add(move)
    .to(curtain, { opacity: 0, duration: .5, ease: 'power1.inOut' }, '+=.06');
}

let A = 0, stats = null;                          // A = scroll position the animations use: follows the real one softly
let rem = 10, rowTo = 0, rowStart = 0, rowEnd = 1;
let landA = 1, leave = 2, landB = 3, freed = 4;   // scroll positions: benefits arrive, end, 14 days arrives, moves on
const row = $('.row'), pill = $('.pill');
const reviews = $('.reviews'), benefits = $('.benefits'), stage = $('.stage'), results = $('.results'), block = $('.block');
const photos = $('.photos'), shots = $$('.photos div'), rows = $$('.list button'), count = $('.count span');
const plants = $('.plants'), bed = $$('.bed li'), time = $('.time'), days = $$('.days li'), fill = $('.track i');
const shop = $('.shop'), pack = $('.pack'), foot = $('footer'), glow = $('.glow');
const link = $('.link path'), from = $('.stage .from'), to = $('.stage .to');
function measure() {
  rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  /* reviews: the row waits until it is centred and readable, then slides while it is held on screen */
  rowTo = Math.min(0, innerWidth - 4.8 * rem - row.offsetWidth);
  const wait = 12 * rem, slide = -rowTo * 1.2, H = innerHeight;
  const extra = { reviews: wait + slide + 3 * rem, benefits: (3 * FEEL.step + 22) * rem, results: 40 * rem, plants: 0, time: 42 * rem };
  const above = { reviews: H / 2 - 21 * rem, benefits: 0, results: H / 2 - 38.05 * rem, plants: H / 2 - 44 * rem, time: H / 2 - 45 * rem };
  SEC.forEach(s => {
    s.extra = s.folded || (calm && /plants|time/.test(s.k)) ? 0 : Math.round(extra[s.k]);
    s.el.style.setProperty('--extra', s.extra + 'px');
  });
  SEC.forEach(s => { s.start = Math.round(s.el.offsetTop - above[s.k]); });
  rowStart = sec.reviews.start + wait;
  rowEnd = rowStart + slide;
  landA = sec.benefits.start; leave = landA + sec.benefits.extra;
  landB = sec.results.start; freed = landB + sec.results.extra;
}

/* Smooth curve through the trip's points, with a soft start and end */
function path(key, t, TRIP = TRIP1) {
  const v = TRIP.map(p => typeof p[key] === 'function' ? p[key]() : p[key]), n = TRIP.length;
  const slope = i => i === 0 || i === n - 1 ? 0 : (v[i + 1] - v[i - 1]) / (TRIP[i + 1].at - TRIP[i - 1].at);
  let i = 0; while (i < n - 2 && t > TRIP[i + 1].at) i++;
  const w = TRIP[i + 1].at - TRIP[i].at, u = (t - TRIP[i].at) / w, u2 = u * u, u3 = u2 * u;
  return (2*u3 - 3*u2 + 1) * v[i] + (u3 - 2*u2 + u) * w * slope(i) + (3*u2 - 2*u3) * v[i + 1] + (u3 - u2) * w * slope(i + 1);
}

const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
const intro = { pill: calm ? 1 : 0, line: [0, 0, 0].map(() => calm ? 1 : 0) };
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { aim.x = aim.y = 0; });

const lines = $$('.lines path'), dots = $$('.dot'), notes = $$('[data-note]');
const clamp = gsap.utils.clamp(0, 1);
const ease = p => p * p * (3 - 2 * p) * .35 + p * .65;       // almost even, with soft ends

let active = -1, turn = TURN[0], markY = 406, arrived = calm ? 1 : 0, near = 0;
let leg1 = false, leg2 = false;                   // the pill has reached the benefits / the 14 days
let picked = 3, pause = 0;                        // picked = open benefit once the section has played
function benefitStep(S, dt) {
  const B = sec.benefits, p = B.folded ? picked + 1 : Math.max(0, S - landA) / (FEEL.step * rem), want = B.folded ? picked : Math.min(3, Math.floor(p));
  /* a strong swipe goes through the benefits one by one, never past them */
  pause -= dt;
  let i = Math.max(0, active);
  if (i !== want && (B.folded || dt > 1e3)) i = want;
  else if (i !== want && pause <= 0) { i += Math.sign(want - i); pause = FEEL.dwell * 1000; }
  if (!B.folded) { picked = i; if (i === 3) B.done = true; }
  if (i !== active) {
    active = i; count.textContent = '0' + (i + 1);
    rows.forEach((r, j) => { r.className = j === i ? 'on' : j < i ? 'past' : ''; r.setAttribute('aria-expanded', j === i); });
    shots.forEach((s, j) => s.classList.toggle('on', j <= i));
  }
  rows.forEach((r, j) => { r.firstElementChild.style.transform = `scaleX(${clamp((p - j) / .85 + (j === 0 ? .06 : 0))})`; });
  const k = calm ? 1 : 1 - Math.pow(.92, dt / 16.7);
  turn += (TURN[i] - turn) * k; markY += (406 + 64 * i - markY) * k;
  /* photo opens and the line draws as the pill lands; both leave with it */
  near = calm || leg1 ? 1 : Math.max(near, clamp((S / landA - .86) / .13));
  photos.style.setProperty('--cut', (1 - ease(near)) * 100 + '%');
  arrived += ((leg1 || S > landA - 2 * rem ? 1 : 0) - arrived) * k;
  const d = arrived > .995 ? 1 : arrived;
  link.setAttribute('d', `M533 450H760V${markY}H843`);
  link.style.strokeDashoffset = 1 - d;
  link.style.opacity = d > .01 ? 1 : 0;
  from.style.transform = `scale(${clamp(d * 3)})`;
  to.style.transform = `translateY(${(markY - 450) / 10}rem) scale(${clamp(d * 4 - 3)})`;
}
/* Header: always on screen. It becomes the frosted bar at the point where both versions sit at the same height, so nothing jumps. */
const head = $('header');
function bar(S) {
  const y = S + 3.4 * rem, stuck = S > 5.8 * rem;
  head.classList.toggle('stuck', stuck);
  head.classList.toggle('dark', stuck && y > foot.offsetTop);
}

/* Timeline, shop and footer. They follow the scroll on the way down and then stay finished. */
let wake = -1, filled = 0, opened = 0;
function lower(S) {
  const H = innerHeight, at = (el, from, to) => clamp((S - el.offsetTop + H * from) / (H * (from - to)));
  if (calm) { days.forEach((d, i) => { d.classList.add('on'); d.classList.toggle('now', i === 2); }); return; }
  if (S + H * 1.3 < plants.offsetTop) return;
  /* timeline fills quickly */
  const f = filled = sec.time.folded ? 1 : Math.max(filled, clamp((S - time.offsetTop + H * .32) / (H * .32 + 30 * rem)));
  if (f === 1) sec.time.done = true;
  fill.style.transform = `scaleX(${f})`;
  const step = f <= .02 ? -1 : f < .34 ? 0 : f < .675 ? 1 : 2;
  if (step !== wake) { wake = step; days.forEach((d, i) => { d.classList.toggle('on', i <= step); d.classList.toggle('now', i === step); }); }
  const k = opened = Math.max(opened, at(shop, .95, .15));
  pack.style.setProperty('--cut', (1 - ease(k)) * 30 + '%');
  glow.style.setProperty('--shift', -6 + 6 * at(foot, 1, -.05) + '%');
}
/* Entrances: each plays once, when its section reaches the given share of the window height */
const waiting = [];
const once = (el, share, tween) => waiting.push({ el: $(el), share, tween: tween.pause() });
function arrive(finish) {
  for (let i = waiting.length - 1; i >= 0; i--) {
    const w = waiting[i];
    if (w.el.getBoundingClientRect().top > innerHeight * w.share) continue;
    finish ? w.tween.progress(1) : w.tween.play(); waiting.splice(i, 1);
  }
}

/* After the reviews have played, the row can be dragged or swiped sideways */
let slid = 0, slideTo = 0, grab = null;
const slideBy = d => { slideTo = Math.max(rowTo, Math.min(0, slideTo + d)); };
row.addEventListener('pointerdown', e => { if (sec.reviews.done && e.button === 0) grab = e.clientX; });
addEventListener('pointermove', e => { if (grab === null) return; if (!e.buttons) { grab = null; return; } slideBy((e.clientX - grab) * 1.3); grab = e.clientX; });
addEventListener('pointerup', () => { grab = null; });
row.addEventListener('wheel', e => { if (sec.reviews.done && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); slideBy(-e.deltaX); } }, { passive: false });
row.addEventListener('dragstart', e => e.preventDefault());
function slideRow(S, dt) {
  const R = sec.reviews, p = clamp((S - rowStart) / (rowEnd - rowStart));
  if (!R.done) { slid = slideTo = rowTo * ease(p); if (p === 1) R.done = true; }
  else { slideBy(0); slid += (slideTo - slid) * (calm ? 1 : 1 - Math.pow(.86, dt / 16.7)); }
  reviews.classList.toggle('free', R.done);
  row.style.transform = `translate3d(${slid}px,0,0)`;
}

/* Copies of the pill that stay in the hero and beside the benefits once it has moved on, so nothing has to travel back */
const ghosts = calm ? [] : [0, 1].map(() => { const g = pill.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.firstElementChild.alt = ''; g.style.visibility = 'hidden'; pill.after(g); return g; });
function place(el, x, y, r, s, lean, swing, time) {   // x and y in px; lean = how much it follows the mouse, swing = idle floating
  const a = time / FEEL.floatTime * Math.PI * 2, bob = FEEL.float * swing, px = rem / 10;
  el.style.transform = `translate3d(${innerWidth / 2 + x + (now.x * FEEL.driftX * lean + Math.sin(a * .5) * bob * .35) * px}px,${y + (now.y * FEEL.driftY * lean + Math.sin(a) * bob) * px}px,0) rotate(${r + now.x * .8 * lean + Math.sin(a * .5) * .4}deg) scale(${s})`;
}

function frame(time, dt) {
  const real = Math.max(0, scrollY);
  A = calm || Math.abs(real - A) < .3 ? real : A + (real - A) * (1 - Math.exp(-dt / (FEEL.settle * 1000)));
  /* at rest: take away the extra distance of everything that has played */
  idle = real === lastY && A === real && !onBar && !jumping ? idle + dt : 0; lastY = real;
  if (idle > REST) { idle = 0; fold(); }
  if (scrollY !== real) { frame(time, 0); return; }
  const S = A;
  if (S >= landA) leg1 = true;
  if (S >= landB) leg2 = true;
  if (leg2) sec.results.done = true;
  const t = leg1 ? 1 : clamp(S / landA), t2 = leg2 ? 1 : clamp((S - leave) / (landB - leave));
  slideRow(S, dt);
  benefitStep(S, dt);
  lower(S); bar(real);
  if (calm) return;

  /* pointer lines fold back as the pill leaves them */
  lines.forEach((l, i) => {
    const k = leg1 ? 1 : Math.min(intro.line[i], 1 - clamp((S / rem - 5 - i * 5) / 24));
    l.style.strokeDashoffset = 1 - k;
    l.style.opacity = k ? 1 : 0;
    const left = leg1 ? 1 : 1 - clamp((S / rem - 14 - i * 5) / 16);
    dots[i].style.opacity = left; notes[i].style.opacity = left;
  });

  const k = 1 - Math.pow(1 - FEEL.follow, dt / 16.7), px = rem / 10;
  now.x += (aim.x - now.x) * k; now.y += (aim.y - now.y) * k;
  const lean = 1 - .4 * Math.sin(Math.PI * t) - .7 * t2;
  const at = k => t2 > 0 ? path(k, t2, TRIP2) : path(k, t);
  /* once it has reached a section, it scrolls with that section */
  const off = leg2 ? Math.max(0, landB - real) - Math.max(0, real - freed) : leg1 ? Math.max(0, landA - real) : 0;
  const spin = t2 > 0 ? at('r') + (turn - TURN[3]) * (1 - t2) : at('r') + (turn - TURN[0]) * t;
  place(pill, at('x') * rem, at('y') * rem + off + (1 - intro.pill) * 90 * px, spin + (1 - intro.pill) * 9, at('s') * (.94 + .06 * intro.pill), lean, 1 - .6 * t2, time);
  const [inHero, inBenefits] = ghosts, H = innerHeight;
  const showHero = leg1 && real < H * 1.2, benefitsOff = Math.max(0, landA - real) - Math.max(0, real - leave), showBenefits = leg2 && Math.abs(benefitsOff) < H * 1.2;
  inHero.style.visibility = showHero ? '' : 'hidden';
  inBenefits.style.visibility = showBenefits ? '' : 'hidden';
  if (showHero) place(inHero, 0, 54.3 * rem - real, TURN[0], 1, 1, 1, time);
  if (showBenefits) place(inBenefits, -40 * rem, H / 2 + benefitsOff, turn, 1.158, 1, 1, time);
  pill.style.opacity = clamp(intro.pill * 1.6);
  block.style.setProperty('--zoom', 1.07 - .07 * (leg2 ? 1 : clamp((S - results.offsetTop + innerHeight) / (landB - results.offsetTop + innerHeight))));
  arrive();
  if (S >= landB - 6 * rem) stats.play();
}

/* "Shop now" badge follows the mouse over anything with data-cursor */
const badge = $('.cursor'), bx = gsap.quickTo(badge, 'x', { duration: .5, ease: 'power3' }), by = gsap.quickTo(badge, 'y', { duration: .5, ease: 'power3' });
$$('[data-cursor]').forEach(el => {
  const middle = () => { const r = el.getBoundingClientRect(); gsap.set(badge, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); };
  const show = () => { badge.firstElementChild.textContent = el.dataset.cursor; badge.classList.add('on'); };
  const hide = () => badge.classList.remove('on');
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; if (!badge.classList.contains('on')) { bx(e.clientX, e.clientX); by(e.clientY, e.clientY); } show(); });
  el.addEventListener('pointermove', e => { bx(e.clientX); by(e.clientY); });
  el.addEventListener('pointerleave', hide);
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { middle(); show(); } });
  el.addEventListener('blur', hide);
});
addEventListener('scroll', () => { if (badge.classList.contains('on') && !$('[data-cursor]:hover')) badge.classList.remove('on'); }, { passive: true });

/* Pop-ups (shop, reviews): open over the page, which stays exactly where it was */
const [shopPop, reviewsPop] = $$('.pop').map(pop => {
  let held = 0, closing = 0;
  const close = () => {
    if (!pop.open || closing) return;
    pop.classList.remove('in');
    closing = setTimeout(() => pop.close(), calm ? 0 : 280);
  };
  pop.addEventListener('close', () => {
    closing = 0;
    pop.classList.remove('in');
    $('.ticker').classList.remove('wait');
    scrollTo(0, held);
    if (lenis) lenis.start();
  });
  pop.addEventListener('cancel', e => { e.preventDefault(); close(); });
  $('.veil', pop).addEventListener('click', close);
  $('.x', pop).addEventListener('click', close);
  ['wheel', 'touchmove'].forEach(t => pop.addEventListener(t, e => e.preventDefault(), { passive: false }));
  pop.addEventListener('keydown', e => {
    const onControl = e.target.closest('input,button');
    if (/^(Page|Home|End)/.test(e.key) || (/^(Arrow| )/.test(e.key) && !onControl)) e.preventDefault();
  });
  return () => {
    if (popped()) return;
    held = scrollY;
    if (lenis) lenis.stop();
    badge.classList.remove('on');
    $('.ticker').classList.add('wait');
    pop.showModal();
    pop.offsetWidth;                     // lets the opening motion start from the closed state
    pop.classList.add('in');
  };
});
function popped() { return !!$('.pop[open]'); }
$$('a[href="#shop"]').forEach(a => a.setAttribute('aria-haspopup', 'dialog'));
$('[data-reviews]').addEventListener('click', () => reviewsPop());
/* One-Time or Monthly: the pop-up and the Shop section always show the same choice */
$$('.opt input').forEach(i => i.addEventListener('change', () => {
  const kind = i.id.split('-')[1];
  $$('.opt input').forEach(o => { if (o.id.endsWith('-' + kind)) o.checked = true; });
}));

/* Concept page: the forms look right but send nothing */
$$('.buy').forEach(f => f.addEventListener('submit', e => e.preventDefault()));
$('.mail').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); $('.mail p').textContent = 'This is a concept page, so nothing was sent.'; });

/* Cookie card. Remembers the choice in this browser; as a concept it does not control any real tracking. */
const card = $('.crumbs'), again = $('.recookie');
let due = false, asked = false;                  // due = still waiting for an answer, asked = opened from the footer
const recall = () => { try { return localStorage.getItem('wildgut-cookies'); } catch { return null; } };
const remember = v => { try { localStorage.setItem('wildgut-cookies', v); } catch { /* private window: ask again next time */ } };
function cookieWatch() {
  const on = !popped() && (asked || (due && scrollY < innerHeight * .3));
  card.classList.toggle('in', on); card.inert = !on;
}
function putAway() {
  const back = asked; due = asked = false; cookieWatch();
  if (back) again.focus({ preventScroll: true });
}
card.addEventListener('click', e => { const b = e.target.closest('[data-choice]'); if (b) { remember(b.dataset.choice); putAway(); } });
card.addEventListener('keydown', e => { if (e.key === 'Escape') putAway(); });
again.addEventListener('click', () => { asked = true; cookieWatch(); $('h2', card).focus({ preventScroll: true }); });
addEventListener('scroll', () => { if (asked && scrollY < foot.offsetTop - innerHeight) asked = false; cookieWatch(); }, { passive: true });
$$('.pop').forEach(p => p.addEventListener('close', cookieWatch));
if (!recall()) setTimeout(() => { due = true; cookieWatch(); }, calm ? 600 : 4200);   // after the opening animation

rows.forEach((r, i) => r.addEventListener('click', () => {
  if (sec.benefits.folded) { picked = i; return; }
  const y = landA + FEEL.step * rem * (i + .4);
  if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else scrollTo(0, y);
}));

function start() {
  measure();
  addEventListener('resize', measure);
  if (lenis) gsap.ticker.lagSmoothing(0);
  gsap.ticker.add((time, dt) => { if (popped()) return; lenis && lenis.raf(time * 1000); frame(time, Math.min(dt, 60)); });
  if (calm) { frame(0, 16); return; }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero .grid', { opacity: 0, duration: 1.4 }, 0)
    .from('h1 em', { yPercent: 118, duration: 1.5, stagger: .12, ease: 'expo.out' }, .1)
    .to(intro, { pill: 1, duration: 2, ease: 'expo.out' }, .3)
    .from('header > *', { y: -14, opacity: 0, duration: 1, stagger: .08, clearProps: 'opacity,transform' }, .5);
  [0, 1, 2].forEach(i => {
    const at = 1.05 + i * .28;                 // one line after the other
    tl.from(dots[i], { scale: 0, duration: .7, ease: 'back.out(2)' }, at)
      .to(intro.line, { [i]: 1, duration: 1.1, ease: 'power2.inOut' }, at + .15)
      .from(notes[i].firstElementChild, { y: 14, opacity: 0, duration: .9 }, at + .85);
  });
  tl.from('.lead > *', { y: 20, opacity: 0, duration: 1.1, stagger: .1 }, 1.2)
    .from('.card', { y: 60, opacity: 0, duration: 1.3, stagger: .08, clearProps: 'opacity,transform' }, .9);
  if (scrollY > innerHeight * .4) tl.progress(1);

  once('.benefits', .5, gsap.from('.stage .grid', { opacity: 0, duration: 1.6 }));
  once('.benefits', 0.45, gsap.from('.copy > *', { y: 28, opacity: 0, duration: 1.6, stagger: .1, ease: 'power3.out' }));
  once('.results', 0.6, gsap.from('.glass', { y: 28, opacity: 0, duration: 1.7, ease: 'power3.out' }));
  once('.results', 0.45, gsap.from('.say > *, .foot', { y: 28, opacity: 0, duration: 1.6, stagger: .1, ease: 'power3.out' }));

  /* ingredients: each row grows by itself, quickly, as soon as it comes into view */
  once('.plants', .95, gsap.from('.bed > h2, .bed > .intro', { y: 28, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out' }));
  [0, 4].forEach(i => once(`.bed li:nth-child(${i + 1})`, 1, gsap.fromTo(bed.slice(i, i + 4), { '--g': 0 }, { '--g': 1, duration: .5, stagger: .04, ease: 'power2.out' })));
  once('.time', 0.55, gsap.from('.days > h2, .days > .intro', { y: 28, opacity: 0, duration: 1.7, stagger: .12, ease: 'power3.out' }));
  /* shop: each piece appears by itself, quickly, as soon as it comes into view. The gifts box has its own css fade (for One-Time), which is off meanwhile, as it slowed this one down */
  gsap.set('.deal .gifts', { transition: 'none' });
  $$('.deal .buy > *').forEach((el, i) => once(`.deal .buy > :nth-child(${i + 1})`, 1, gsap.from(el, { y: 20, opacity: 0, duration: .5, ease: 'power2.out', clearProps: 'opacity,transform,transition' })));
  once('footer', 0.6, gsap.from('.panel > h2, .panel > .mail, .cols div', { y: 28, opacity: 0, duration: 1.6, stagger: .09, ease: 'power3.out' }));
  once('.giant', 0.78, gsap.from('.giant path', { y: 41, duration: 2, stagger: .09, ease: 'expo.out' }));
  once('.giant', 0.45, gsap.from('.legal', { opacity: 0, duration: 1.4 }));

  /* 14 days: once the pill has landed, the pointers draw one after the other */
  const st = stats = gsap.timeline({ paused: true });
  $$('.stat').forEach((el, i) => {
    const at = i * .95, num = $('b', el), n = { v: 0 }, end = +num.dataset.n;
    st.from($('.dot', el), { scale: 0, duration: .6, ease: 'back.out(2)' }, at)
      .to($('.ln', el), { scaleX: 1, duration: .8, ease: 'power2.inOut' }, at + .2)
      .from($('p', el), { opacity: 0, x: i === 2 ? -14 : 14, duration: .8, ease: 'power3.out' }, at + .75)
      .to(n, { v: end, duration: 1.1, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(n.v) + '%'; } }, at + .7);
  });
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
}
