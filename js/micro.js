/* Micro-interactions. Each effect only decorates existing elements; without this file the site works as before. */
(function () {
  var MAP = {
    "relay": ".btn--accent.btn--lg",
    "roll": ".nav__links a",
    "fill": ".nav__actions .btn--primary, .pricing-card__cta, main .btn--primary:not(.fleet-card__cta), section .btn--primary:not(.fleet-card__cta):not(.pricing-card__cta)",
    "trace": ".btn--outline-white",
    "tilt": ".fleet-card__cta",
    "brackets": ".pricing-card",
    "plus": "details > summary",
    "pen": ".footer__links a",
    "sent": "a.btn[href*=\"wa.me\"]",
    "hop": ".deco-tab",
    "hopIcon": ".deco-tab"
  };
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia('(hover: none)').matches;

  function el(cls, html) {
    var s = document.createElement('span');
    s.className = cls;
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = html || '';
    return s;
  }
  function on(e) { e.classList.add('mi-on'); }
  function off(e) { e.classList.remove('mi-on'); }

  // Touch screens have no hover, so each effect plays once as it scrolls into view.
  var io = touch && !calm && 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      if (!x.isIntersecting) return;
      io.unobserve(x.target);
      setTimeout(function () { on(x.target); }, 250);
      setTimeout(function () { off(x.target); }, 1500);
    });
  }, { threshold: 1, rootMargin: '0px 0px -12% 0px' }) : null;

  function wire(e) {
    e.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') on(e); });
    e.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') off(e); });
    e.addEventListener('focus', function () { if (e.matches(':focus-visible')) on(e); });
    e.addEventListener('blur', function () { off(e); });
    if (io) io.observe(e);
  }

  var make = {
    relay: function (e) { e.appendChild(el('mi-chip', ARROW + ARROW)); },
    tilt: function (e) { e.appendChild(el('mi-chip', ARROW)); },
    fill: function () {},
    pen: function () {},
    brackets: function (e) { e.appendChild(el('mi-corners')); },
    trace: function (e) {
      var s = el('mi-line', '<svg><rect x="1" y="1" pathLength="1"/></svg>');
      e.appendChild(s);
      var size = function () { s.querySelector('rect').setAttribute('rx', Math.max(0, e.offsetHeight / 2 - 1)); };
      size();
      e.addEventListener('pointerenter', size);
      window.addEventListener('load', size);
    },
    roll: function (e) {
      if (e.children.length) return;
      var text = e.textContent.trim();
      var r = el('mi-letters');
      Array.from(text).forEach(function (c, i) {
        var l = document.createElement('span');
        l.textContent = c === ' ' ? '\u00a0' : c;
        l.dataset.c = l.textContent;
        l.style.setProperty('--i', i);
        r.appendChild(l);
      });
      var sr = document.createElement('span');
      sr.className = 'mi-sr';
      sr.textContent = text;
      e.textContent = '';
      e.append(sr, r);
    },
    plus: function (e) { e.appendChild(el('mi-plus')); }
  };

  Object.keys(make).forEach(function (k) {
    if (!MAP[k]) return;
    document.querySelectorAll(MAP[k]).forEach(function (e) {
      e.classList.add('mi', 'mi-' + k);
      make[k](e);
      if (k !== 'plus') wire(e);
    });
  });

  // Button resizes to a short confirmation, e.g. "Sent". Returns a function that puts it back.
  window.miSent = function (btn, label) {
    if (btn.classList.contains('mi-sent')) return function () {};
    var keep = Array.from(btn.childNodes).filter(function (n) { return !(n.classList && n.classList.contains('mi-line')); });
    var from = btn.getBoundingClientRect().width;
    var old = btn.style.cssText;
    var done = document.createElement('span');
    done.className = 'mi-done';
    done.innerHTML = CHECK;
    done.appendChild(document.createTextNode(label));
    keep.forEach(function (n) { n.remove(); });
    btn.appendChild(done);
    btn.classList.add('mi-sent');
    btn.style.flex = 'none';
    var to = btn.getBoundingClientRect().width;
    if (!calm && Math.abs(to - from) > 1) {
      btn.style.width = from + 'px';
      void btn.offsetWidth;
      btn.style.width = to + 'px';
    }
    return function () {
      done.remove();
      keep.forEach(function (n) { btn.appendChild(n); });
      btn.classList.remove('mi-sent');
      btn.style.cssText = old;
    };
  };
  if (MAP.sent) document.querySelectorAll(MAP.sent).forEach(function (e) {
    e.addEventListener('click', function () {
      // Wait a tick so click tracking sees the original button.
      setTimeout(function () { setTimeout(window.miSent(e, 'Opening'), 2000); }, 0);
    });
  });

  // Selection hop
  function hop(t) {
    if (calm || !t) return;
    t.classList.remove('mi-hop');
    void t.offsetWidth;
    t.classList.add('mi-hop');
  }
  if (MAP.hop) document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest(MAP.hop);
    if (!t) return;
    // The menu page redraws its tabs on click, so find the selected one afterwards.
    setTimeout(function () { hop(t.isConnected ? t : document.querySelector(MAP.hop + '[aria-selected="true"]')); }, 0);
  });
  if (MAP.hopIcon) document.querySelectorAll(MAP.hopIcon).forEach(function (t) {
    var m = t.textContent.trim().match(/^(\S+)\s+(.+)$/);
    if (!m || t.children.length) return;
    t.textContent = '';
    var i = document.createElement('span');
    i.className = 'mi-icon';
    i.textContent = m[1];
    t.append(i, ' ' + m[2]);
  });
})();
