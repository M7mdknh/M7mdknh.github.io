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

// Thumb index: mark the project being read.
const tabs = [...document.querySelectorAll('.tabs a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const tab = tabs.find((t) => t.hash === `#${entry.target.id}`);
    if (entry.isIntersecting) tab.setAttribute('aria-current', 'true');
    else tab.removeAttribute('aria-current');
  });
}, { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('.entry').forEach((s) => spy.observe(s));
