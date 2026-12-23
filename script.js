// Real approved words from the public dictionary at saudi-dialects.vercel.app.
const WORDS = [
  { en: 'bucket', ar: 'دلو', n: 'سطل', h: 'جركل، جك، سطل', j: 'سطل', s: 'صحفة' },
  { en: 'be careful', ar: 'انتبه', h: 'اصحى', j: 'توقّى، تِوخّ', s: 'حسك' },
  { en: 'let’s go', ar: 'هيا بنا', h: 'يلا', j: 'مشينا، قوه' },
  { en: 'bored', ar: 'ضجر', h: 'طفشان', j: 'طفش، زهق', s: 'مطنقر' },
  { en: 'look', ar: 'انظر', h: 'شوف، أريه', j: 'شف', s: 'عانيه' },
  { en: 'bring it', ar: 'أحضر', h: 'جيب، هات', j: 'جب، هات', s: 'هب لي، ناوِل' },
  { en: 'calm down', ar: 'اهدأ', h: 'رَوّق', j: 'اركد', s: 'قِر' },
  { en: 'barber shop', ar: 'صالون حلاقة', h: 'حلاق', j: 'حلاق', e: 'محسّن', s: 'محسن' },
  { en: 'animal pen', ar: 'حظيرة', n: 'مراغة', h: 'زريبة', j: 'حوش، زريبة', s: 'زِريبة' },
];

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

const map = document.getElementById('map');
const concepts = document.getElementById('concepts');

function show(word) {
  ['n', 'h', 'j', 'e', 's'].forEach((region, i) => {
    const el = map.querySelector(`.${region} b`);
    const text = word[region];
    el.replaceChildren(...(text || 'Not in this sample').split('، ').flatMap((w, k) => (k ? [document.createElement('br'), w] : [w])));
    el.classList.toggle('none', !text);
    if (text) { el.lang = 'ar'; el.dir = 'rtl'; } else { el.removeAttribute('lang'); el.removeAttribute('dir'); }
    if (!calm.matches) {
      el.animate(
        [{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, delay: i * 30, easing: EASE, fill: 'backwards' },
      );
    }
  });
}

WORDS.forEach((word, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', String(i === 0));
  const ar = document.createElement('span');
  ar.lang = 'ar';
  ar.textContent = word.ar;
  button.append(word.en, ' ', ar);
  button.addEventListener('click', () => {
    concepts.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    show(word);
  });
  concepts.append(button);
});

// Product video: plays while on screen, unless the visitor paused it or prefers less motion.
const video = document.getElementById('demo');
const play = document.getElementById('play');
let wanted = !calm.matches;
play.hidden = false;

const label = () => {
  play.classList.toggle('playing', !video.paused);
  play.querySelector('span').textContent = video.paused ? 'Play video' : 'Pause video';
};
video.addEventListener('play', label);
video.addEventListener('pause', label);
play.addEventListener('click', () => {
  wanted = video.paused;
  if (wanted) video.play().catch(() => {}); else video.pause();
});
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && wanted) video.play().catch(() => {});
  else video.pause();
}, { threshold: 0.35 }).observe(video);

// Thumb index: mark the part being read.
const tabs = [...document.querySelectorAll('.tabs a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const tab = tabs.find((t) => t.hash === `#${entry.target.id}`);
    if (entry.isIntersecting) tab.setAttribute('aria-current', 'true');
    else tab.removeAttribute('aria-current');
  });
}, { rootMargin: '-50% 0px -50% 0px' });
tabs.forEach((t) => spy.observe(document.querySelector(t.hash)));

// The word tiles already do this job, so the tabs wait until they scroll away.
const opening = new Set();
const openingSpy = new IntersectionObserver((entries) => {
  entries.forEach((e) => (e.isIntersecting ? opening.add(e.target) : opening.delete(e.target)));
  document.querySelector('.tabs').classList.toggle('away', opening.size > 0);
});
document.querySelectorAll('.hero, .words').forEach((el) => openingSpy.observe(el));

// The gas chamber: an illustration of the senior project's purge test, ten times faster.
const chamber = document.getElementById('chamber');
const purge = document.getElementById('purge');
const level = document.getElementById('level');
const canvas = chamber.querySelector('canvas');
const ctx = canvas.getContext('2d');
const FAN_X = 90;
const gas = Array.from({ length: 90 }, () => ({}));
const fill = (p) => Object.assign(p, {
  x: 150 + Math.random() * 470, y: 20 + Math.random() * 360, r: 26 + Math.random() * 34,
  vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, leave: Math.random() * 1.9, gone: false,
});
gas.forEach(fill);
let started = 0;
let visible = false;
let last = 0;

function say(state, text) {
  if (chamber.dataset.level === state) return;
  chamber.dataset.level = state;
  level.textContent = text;
}
function draw() {
  ctx.clearRect(0, 0, 640, 400);
  gas.forEach((p) => {
    if (p.gone) return;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, 'rgb(196 92 14 / 0.42)');
    g.addColorStop(1, 'rgb(196 92 14 / 0)');
    ctx.fillStyle = g;
    ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
  });
}
function finish() {
  started = 0;
  gas.forEach((p) => { p.gone = true; });
  delete chamber.dataset.running;
  purge.disabled = false;
  purge.textContent = 'Fill it with gas again';
  say('safe', 'Safe: the gas is gone.');
  draw();
}
function frame(now) {
  if (!visible) return;
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const t = started ? (now - started) / 1000 : 0;
  gas.forEach((p) => {
    if (p.gone) return;
    if (started && t > p.leave) {
      const fanY = p.y < 200 ? 118 : 282;
      p.x += (FAN_X - p.x) * 4.5 * dt;
      p.y += (fanY - p.y) * 5 * dt;
      p.r = Math.max(6, p.r - 34 * dt);
      if (p.x < FAN_X + 14) p.gone = true;
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 150 || p.x > 620) p.vx *= -1;
      if (p.y < 20 || p.y > 380) p.vy *= -1;
    }
  });
  if (started) {
    if (t > 1.4) say('warning', 'Warning: the fans are clearing the gas.');
    if (t > 3) finish();
  }
  draw();
  if (!calm.matches) requestAnimationFrame(frame);
}
purge.addEventListener('click', () => {
  if (chamber.dataset.level === 'safe') {
    gas.forEach(fill);
    say('danger', 'Danger: the chamber is full of gas.');
    purge.textContent = 'Run the fans';
    draw();
  } else if (calm.matches) {
    finish();
  } else {
    started = performance.now();
    chamber.dataset.running = '';
    purge.disabled = true;
  }
});
draw();
new IntersectionObserver(([entry]) => {
  const was = visible;
  visible = entry.isIntersecting;
  if (visible && !was && !calm.matches) { last = performance.now(); requestAnimationFrame(frame); }
}).observe(chamber);

// The journey: on a wide screen the photos travel sideways as the page scrolls.
// Phones and reduced motion keep a plain strip to swipe.
const journey = document.getElementById('journey');
const view = journey.querySelector('.view');
const wide = matchMedia('(min-width: 800px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
const travel = () => {
  if (wide.matches) view.scrollLeft = -journey.getBoundingClientRect().top;
};
const measure = () => {
  journey.classList.toggle('pinned', wide.matches);
  journey.style.height = wide.matches ? `${innerHeight + view.scrollWidth - view.clientWidth}px` : '';
  travel();
};
measure();
addEventListener('resize', measure);
addEventListener('load', measure);
document.fonts.ready.then(measure);
addEventListener('scroll', travel, { passive: true });
const nudge = (x) => scrollBy({ top: x, behavior: 'instant' });
view.addEventListener('wheel', (e) => {
  if (!wide.matches || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  nudge(e.deltaX);
}, { passive: false });
view.addEventListener('keydown', (e) => {
  const step = { ArrowRight: 320, ArrowLeft: -320 }[e.key];
  if (!wide.matches || !step) return;
  e.preventDefault();
  nudge(step);
});

// Skills: show where each one was used.
const SAND = ['#e9cf97', '#17140f'];
const PROJECTS = {
  sallimhom: ['Sallimhom', '#2d2142', '#e4c68a', 'sallimhom'],
  battriq: ['Battriq', '#0d3f34', '#ffb45e', 'battriq'],
  lahajat: ['Saudi dialects dictionary', '#cfe0d3', '#0b4a37', 'lahajat'],
  dhaman: ['Dhaman', '#ffffff', '#00734f', 'dhaman'],
  hawa: ['Smart Air Quality Monitoring System', '#12384f', '#a9e6ff', 'hawa'],
  platform: ['Arabic Dialect Data Platform', ...SAND],
  sentinel: ['Factory Safety Sentinel', ...SAND],
  air: ['Air Quality Intelligence Platform', ...SAND],
  judo: ['JudoCoach AI', ...SAND],
  league: ['Saudi Pro League chatbot', ...SAND],
  media: ['Media Club platform', ...SAND],
  llm: ['LLM object model', ...SAND],
  quiz: ['Quiz Master', ...SAND],
  hall: ['Gun Drill Standard Time Calculator', ...SAND],
  train: ['EazyTrain', ...SAND],
};
const skills = [...document.querySelectorAll('.groups button')];
const usedTitle = document.getElementById('used-title');
const used = document.getElementById('used');
skills.forEach((button) => button.addEventListener('click', () => {
  skills.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  usedTitle.textContent = `${button.textContent}, used in`;
  used.replaceChildren(...button.dataset.p.split(' ').map((key, i) => {
    const [name, c, ink, id] = PROJECTS[key];
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${id || `p-${key}`}`;
    a.textContent = name;
    a.style.setProperty('--c', c);
    a.style.setProperty('--i', ink);
    li.append(a);
    if (!calm.matches) {
      li.animate(
        [{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 240, delay: i * 25, easing: EASE, fill: 'backwards' },
      );
    }
    return li;
  }));
}));

// A link to a smaller project opens its entry.
const reveal = () => {
  if (!location.hash.startsWith('#p-')) return;
  const entry = document.getElementById(location.hash.slice(1));
  if (entry) { entry.open = true; entry.scrollIntoView(); }
};
addEventListener('hashchange', reveal);
reveal();
