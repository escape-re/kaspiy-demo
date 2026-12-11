// Демо-концепт: нижняя панель связи и точки прокрутки у фото-полос на мобильном.
(function () {
  var bar = document.querySelector('.callbar');
  var hero = document.querySelector('.hero');
  if (!bar || !hero) return;

  var links = bar.querySelectorAll('a');
  links.forEach(function (a) { a.tabIndex = -1; });

  function updateBar() {
    var show = hero.getBoundingClientRect().bottom < 80;
    bar.classList.toggle('is-visible', show);
    links.forEach(function (a) { a.tabIndex = show ? 0 : -1; });
  }

  window.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar);
  updateBar();

  // Точки под полосами фото: показывают, что кадров несколько и их можно листать.
  var mq = window.matchMedia('(max-width: 700px)');
  var strips = [].slice.call(document.querySelectorAll('.hero-strip, .gallery'));
  var built = [];

  function makeDots(strip) {
    var items = [].slice.call(strip.children);
    if (items.length < 2) return null;

    var nav = document.createElement('div');
    nav.className = 'strip-dots';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Фотографии');

    var count = document.createElement('span');
    count.className = 'strip-count';
    count.textContent = '1 / ' + items.length;

    var dots = items.map(function (item, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'strip-dot';
      b.setAttribute('aria-label', 'Фото ' + (i + 1) + ' из ' + items.length);
      b.addEventListener('click', function () {
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      });
      nav.appendChild(b);
      return b;
    });

    nav.appendChild(count);
    strip.after(nav);

    function sync() {
      var pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
      var edge = strip.getBoundingClientRect().left + pad;
      var idx = 0;
      var best = Infinity;
      items.forEach(function (it, i) {
        var d = Math.abs(it.getBoundingClientRect().left - edge);
        if (d < best) { best = d; idx = i; }
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === idx); });
      count.textContent = (idx + 1) + ' / ' + items.length;
      nav.setAttribute('aria-label', 'Фото ' + (idx + 1) + ' из ' + items.length);
    }

    strip.addEventListener('scroll', sync, { passive: true });
    sync();
    return nav;
  }

  function build() {
    if (!mq.matches) return;
    strips.forEach(function (strip) {
      if (strip.dataset.dots === 'on') return;
      if (strip.scrollWidth <= strip.clientWidth + 4) return;
      var nav = makeDots(strip);
      if (nav) strip.dataset.dots = 'on';
    });
  }

  function clear() {
    document.querySelectorAll('.strip-dots').forEach(function (n) { n.remove(); });
    strips.forEach(function (s) { delete s.dataset.dots; });
  }

  build();
  if (mq.addEventListener) {
    mq.addEventListener('change', function (e) { if (e.matches) build(); else clear(); });
  }
  window.addEventListener('resize', function () { if (mq.matches) build(); });
})();
