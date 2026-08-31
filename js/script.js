(function () {
  'use strict';

  /* ---------------------------------------------------------------- */
  /* Header: shrink + blur on scroll                                   */
  /* ---------------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  function onScrollHeader() {
    if (window.scrollY > 12) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------------------------------------------------------------- */
  /* Mobile nav panel                                                  */
  /* ---------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var mobileClose = document.getElementById('mobileClose');
  var mobilePanel = document.getElementById('mobilePanel');

  function openMobile() {
    mobilePanel.classList.add('is-open');
    document.body.classList.add('menu-open');
  }
  function closeMobile() {
    mobilePanel.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }
  if (navToggle) navToggle.addEventListener('click', openMobile);
  if (mobileClose) mobileClose.addEventListener('click', closeMobile);
  mobilePanel.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMobile);
  });

  /* ---------------------------------------------------------------- */
  /* Before / after compare sliders                                    */
  /* ---------------------------------------------------------------- */
  function initCompare(el) {
    var afterWrap = el.querySelector('.compare__after-wrap');
    var handle = el.querySelector('[data-compare-handle]');
    var line = el.querySelector('.compare__line');
    var beforeBadge = el.querySelector('.compare__badge--before');
    var afterBadge = el.querySelector('.compare__badge--after');
    var pos = 50;
    var dragging = false;
    var FADE_ZONE = 16; /* % of travel near each end where the opposite label fades out */

    function apply(p) {
      pos = Math.max(0, Math.min(100, p));
      /* "before" occupies the left [0, pos]% strip, "after" the right [pos, 100]% strip,
         matching the badges pinned to the left/right corners. */
      afterWrap.style.clipPath = 'inset(0 0 0 ' + pos + '%)';
      handle.style.left = pos + '%';
      line.style.left = pos + '%';
      handle.setAttribute('aria-valuenow', Math.round(pos));

      if (beforeBadge) beforeBadge.style.opacity = Math.max(0, Math.min(1, pos / FADE_ZONE));
      if (afterBadge) afterBadge.style.opacity = Math.max(0, Math.min(1, (100 - pos) / FADE_ZONE));
    }

    function posFromClientX(clientX) {
      var rect = el.getBoundingClientRect();
      var x = clientX - rect.left;
      return (x / rect.width) * 100;
    }

    function down(e) {
      dragging = true;
      el.classList.add('is-dragging');
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      apply(posFromClientX(clientX));
      /* Only mouse events are registered non-passive; touch relies on
         touch-action:pan-y instead, so preventDefault would just warn. */
      if (!e.touches && e.cancelable) e.preventDefault();
    }
    function move(e) {
      if (!dragging) return;
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      apply(posFromClientX(clientX));
    }
    function up() {
      dragging = false;
      el.classList.remove('is-dragging');
    }

    el.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);

    el.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', up);

    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { apply(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { apply(pos + 5); e.preventDefault(); }
      if (e.key === 'Home') { apply(0); e.preventDefault(); }
      if (e.key === 'End') { apply(100); e.preventDefault(); }
    });

    apply(50);

    /* Subtle one-time auto-sweep the first time it enters the viewport,
       hinting that the slider is draggable. */
    var hinted = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !hinted) {
          hinted = true;
          var t = 0;
          apply(50);
          var seq = [38, 62, 50];
          function step() {
            if (t >= seq.length || dragging) return;
            apply(seq[t]);
            t++;
            setTimeout(step, 420);
          }
          setTimeout(step, 500);
          io.disconnect();
        }
      });
    }, { threshold: 0.4 });
    io.observe(el);
  }

  document.querySelectorAll('[data-compare]').forEach(initCompare);

  /* ---------------------------------------------------------------- */
  /* Scroll reveal                                                     */
  /* ---------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  var revealIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(function (el) { revealIo.observe(el); });

  /* ---------------------------------------------------------------- */
  /* Animated stat counters                                            */
  /* ---------------------------------------------------------------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffixEl = el.querySelector('.suffix');
    var suffixHTML = suffixEl ? suffixEl.outerHTML : '';
    var duration = 1400;
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.innerHTML = value + suffixHTML;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var statEls = document.querySelectorAll('[data-count]');
  var statIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  statEls.forEach(function (el) { statIo.observe(el); });

  /* ---------------------------------------------------------------- */
  /* Contact form (demo only, no backend)                               */
  /* ---------------------------------------------------------------- */
  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.classList.add('is-sent');
      success.classList.add('is-visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
