/* Adfactors PR — shared header behaviour + reveal-on-scroll */
(function () {
  'use strict';

  var header = document.querySelector('.header');
  var toggle = document.querySelector('.header__toggle');
  var mobileQuery = window.matchMedia('(max-width: 991px)');

  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Mobile: tapping a parent item with a submenu expands it instead of navigating.
  document.querySelectorAll('.navigation-primary .has-submenu > .menu-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (!mobileQuery.matches) {
        if (link.getAttribute('href') === 'javascript:;') e.preventDefault();
        return;
      }
      var item = link.parentElement;
      if (!item.classList.contains('is-expanded') || link.getAttribute('href') === 'javascript:;') {
        e.preventDefault();
        item.classList.toggle('is-expanded');
      }
    });
  });

  mobileQuery.addEventListener && mobileQuery.addEventListener('change', function (e) {
    if (!e.matches && header) {
      header.classList.remove('is-open');
      toggle && toggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Reveal-on-scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
