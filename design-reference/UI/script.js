/* Hero entrance */
(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      hero.classList.add('hero--entered');
    });
  });
})();

/* Nav scroll shadow */
(function () {
  var nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', function () {
    if (window.scrollY > 8) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
  }, { passive: true });
})();

/* Scroll reveals */
(function () {
  var reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(function (el) { observer.observe(el); });
})();

/* Process step stagger */
(function () {
  var steps = document.querySelectorAll('.step');
  if (!steps.length) return;
  if (!('IntersectionObserver' in window)) {
    steps.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var idx = Array.prototype.indexOf.call(steps, entry.target);
        setTimeout(function () {
          entry.target.classList.add('is-visible');
        }, idx * 150);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  steps.forEach(function (el) { observer.observe(el); });
})();

/* FAQ accordion */
(function () {
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
})();

/* Mobile menu */
(function () {
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('mobile-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
})();
