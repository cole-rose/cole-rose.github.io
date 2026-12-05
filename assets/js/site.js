// Theme toggle. The early theme is applied by a small inline script in <head>.
(function () {
  var root = document.documentElement;
  var button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  function current() {
    return root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  // The label names the mode a click will switch to.
  function sync() {
    button.textContent = current() === 'dark' ? 'Light mode' : 'Dark mode';
    var color = current() === 'dark' ? '#0F2A30' : '#EEF5F4';
    document.querySelectorAll('meta[name=theme-color]').forEach(function (m) { m.content = color; });
  }
  button.addEventListener('click', function () {
    root.dataset.theme = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sync);
  sync();
})();

// Story slideshow. Without JavaScript the chapters simply stack.
(function () {
  var track = document.querySelector('.chapters');
  if (!track) return;
  var slides = track.querySelectorAll('.chapter');
  var total = slides.length;
  var index = 0;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var narrow = matchMedia('(max-width: 48rem)');

  track.classList.add('is-slides');
  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  track.setAttribute('aria-roledescription', 'carousel');
  track.setAttribute('aria-label', 'My story, use the arrow keys to move between slides');
  slides.forEach(function (slide, i) {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', (i + 1) + ' of ' + total);
  });

  var nav = document.createElement('div');
  nav.className = 'slide-nav';
  function make(label, text) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.textContent = text;
    return b;
  }
  var prev = make('Previous slide', '←');
  var next = make('Next slide', '→');
  var count = document.createElement('span');
  count.setAttribute('aria-live', 'polite');
  nav.append(prev, count, next);
  // On narrow screens the controls sit above the slides, so they stay put
  // while the box takes the height of the current slide.
  function place() { if (narrow.matches) track.before(nav); else track.after(nav); }
  function fit() {
    var border = track.offsetHeight - track.clientHeight;
    track.style.height = narrow.matches ? slides[index].offsetHeight + border + 'px' : '';
  }
  place();
  narrow.addEventListener('change', function () { place(); fit(); });

  function show(i) {
    index = Math.max(0, Math.min(total - 1, i));
    count.textContent = (index + 1) + ' / ' + total;
    prev.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === total - 1));
    fit();
  }
  function go(i) {
    show(i);
    track.scrollTo({ left: index * track.clientWidth, behavior: reduced.matches ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', function () { go(index - 1); });
  next.addEventListener('click', function () { go(index + 1); });
  function arrows(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(index + (e.key === 'ArrowRight' ? 1 : -1));
  }
  track.addEventListener('keydown', arrows);
  nav.addEventListener('keydown', arrows);
  // Keeps the counter right after a swipe or trackpad scroll.
  var timer;
  track.addEventListener('scroll', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { show(Math.round(track.scrollLeft / track.clientWidth)); }, 100);
  });
  addEventListener('resize', function () { track.scrollTo({ left: index * track.clientWidth }); });
  show(0);
  // Covers late image loads, font changes and rotation.
  if (window.ResizeObserver) {
    var observer = new ResizeObserver(fit);
    slides.forEach(function (slide) { observer.observe(slide); });
  }
})();
