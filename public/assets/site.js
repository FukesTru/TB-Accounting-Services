/* TB Accounting Services site script: menus, current page, contact scrolling, scroll movement. */
(function () {
  'use strict';
  var d = document;
  var html = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = d.querySelector('.site-header');
  var desktop = window.matchMedia('(min-width: 1100px)');

  /* Current page in the menus */
  var path = location.pathname.replace(/index\.html$/, '');
  if (path.charAt(path.length - 1) !== '/') path += '/';
  d.querySelectorAll('.site-header a[href^="/"]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === path) a.setAttribute('aria-current', 'page');
  });
  /* A dropdown's top item is marked when you are on one of its pages (Services, Industries or Service Areas) */
  d.querySelectorAll('.nav-list .has-sub').forEach(function (li) {
    var top = li.querySelector('a');
    var href = top && top.getAttribute('href');
    if (href && href !== '/' && path.indexOf(href) === 0) li.classList.add('is-current');
  });

  /* Mobile menu */
  var toggle = d.querySelector('.menu-toggle');
  var menu = d.getElementById('mobile-menu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    html.classList.toggle('menu-open', open);
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    desktop.addEventListener && desktop.addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* Desktop dropdowns (Services, Industries, Service Areas): open on hover, on keyboard focus or with the
     arrow button (Enter or Space). Escape closes the open one. aria-expanded always says whether the panel shows. */
  var dropdowns = d.querySelectorAll('.nav-list .has-sub');
  function isShown(li) {
    if (li.classList.contains('is-dismissed')) return false;
    return li.classList.contains('open') || li.matches(':hover') || li.matches(':focus-within');
  }
  function sync(li) {
    var b = li.querySelector('.sub-toggle');
    if (b) b.setAttribute('aria-expanded', isShown(li) ? 'true' : 'false');
  }
  function closeDropdown(li, dismiss) {
    li.classList.remove('open');
    li.classList.toggle('is-dismissed', !!dismiss);
    sync(li);
  }
  dropdowns.forEach(function (li) {
    var b = li.querySelector('.sub-toggle');
    li.addEventListener('mouseenter', function () {
      dropdowns.forEach(function (o) { if (o !== li && o.classList.contains('open')) closeDropdown(o, false); });
      li.classList.remove('is-dismissed');
      sync(li);
    });
    li.addEventListener('mouseleave', function () {
      /* a panel closed with the arrow stays closed while the arrow keeps focus */
      if (!li.contains(d.activeElement)) li.classList.remove('is-dismissed');
      setTimeout(function () { sync(li); }, 0);
    });
    li.addEventListener('focusin', function () { sync(li); });
    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) { li.classList.remove('open'); li.classList.remove('is-dismissed'); }
      setTimeout(function () { sync(li); }, 0);
    });
    if (b) b.addEventListener('click', function (e) {
      e.stopPropagation();
      /* keyboard (Enter or Space) toggles what is on screen; a mouse click or tap pins the panel open,
         or closes it if it was pinned, so a hover or a tap's hover never makes the first click close it */
      var shown = e.detail === 0 ? isShown(li) : (li.classList.contains('open') && !li.classList.contains('is-dismissed'));
      if (shown) { closeDropdown(li, true); return; }
      dropdowns.forEach(function (o) { if (o !== li) closeDropdown(o, false); });
      li.classList.remove('is-dismissed');
      li.classList.add('open');
      sync(li);
    });
  });

  /* Phone menu: Services, Industries and Service Areas expand in place */
  d.querySelectorAll('.mobile-sub-row .sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var target = d.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var li = btn.closest('li');
      if (li) li.classList.toggle('open', open);
      if (target) target.hidden = !open;
    });
  });
  function closeDropdowns() { dropdowns.forEach(function (li) { if (li.classList.contains('open')) closeDropdown(li, false); }); }
  d.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) closeDropdowns(); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      dropdowns.forEach(function (li) {
        if (!isShown(li)) return;
        var hadFocus = li.contains(d.activeElement);
        closeDropdown(li, true);
        var b = li.querySelector('.sub-toggle');
        if (hadFocus && b) b.focus();
      });
      if (toggle && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    }
  });

  /* Header shadow once the page scrolls */
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Every Contact us button lands with the whole form in the middle of the screen */
  function barHeight() { return desktop.matches ? 190 : 150; } /* keep the form clear of the corner where the chat widget's welcome bubble opens */
  function centerForm(smooth) {
    var card = d.querySelector('#contact .form-card') || d.getElementById('contact');
    if (!card) return false;
    var headerH = header ? header.offsetHeight : 0;
    var rect = card.getBoundingClientRect();
    var top = window.scrollY + rect.top;
    var avail = window.innerHeight - headerH - barHeight();
    var y = rect.height <= avail ? top - headerH - (avail - rect.height) / 2 : top - headerH - 12;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    return true;
  }
  function isContactLink(a) {
    var href = a.getAttribute('href') || '';
    if (href === '#contact') return true;
    if (/#contact$/.test(href)) {
      var p = href.replace(/#contact$/, '') || '/';
      return p === path || p + '/' === path;
    }
    return false;
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !isContactLink(a)) return;
    if (!d.getElementById('contact')) return;
    e.preventDefault();
    setMenu(false);
    centerForm(true);
    if (history.replaceState) history.replaceState(null, '', '#contact');
  });
  if (location.hash === '#contact') {
    window.addEventListener('load', function () { setTimeout(function () { centerForm(false); }, 150); });
  }

  /* While the contact form is on screen, the round call and contact buttons step aside so they never sit over the form */
  var formCard = d.querySelector('#contact .form-card');
  if (formCard && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { html.classList.toggle('contact-in-view', en.isIntersecting); });
    }, { threshold: 0.12 }).observe(formCard);
  }

  /* Round call and contact buttons wait until the visitor has scrolled past the hero, so they never cover the hero buttons */
  var hero = d.querySelector('main > section');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { html.classList.toggle('show-fabs', !en.isIntersecting); });
    }, { threshold: 0 }).observe(hero);
  } else {
    html.classList.add('show-fabs');
  }

  /* Long lists on phones show their first items; the button shows the rest (the CSS only collapses on phones) */
  d.querySelectorAll('.more-toggle[aria-controls]').forEach(function (btn) {
    var list = d.getElementById(btn.getAttribute('aria-controls'));
    var label = btn.querySelector('span');
    if (!list || !label) return;
    var more = label.textContent;
    var less = btn.getAttribute('data-less') || more;
    list.classList.add('is-collapsed');
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      list.classList.toggle('is-collapsed', !open);
      label.textContent = open ? less : more;
    });
  });

  /* Scroll movement: sections settle into place as they come into view */
  if (!reduce && 'IntersectionObserver' in window) {
    var items = d.querySelectorAll('[data-reveal]');
    if (items.length) {
      html.classList.add('reveal-on');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { io.observe(el); });
    }
  }
})();
