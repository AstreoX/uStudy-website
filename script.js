/* ============================================
   uStudy Landing Page — Interactions
   ============================================ */

(function () {
  'use strict';

  /* --- IntersectionObserver: Reveal on Scroll --- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --- Counter Animation --- */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var duration = 1800;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);
      el.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --- Mobile Navigation --- */
  function initMobileNav() {
    var hamburger = document.querySelector('.hamburger');
    var navLinks = document.querySelector('.nav-links');
    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', function () {
      var isOpen = hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.classList.toggle('nav-open', isOpen);
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.classList.remove('nav-open');
      });
    });
  }

  /* --- Nav Shrink on Scroll --- */
  function initNavShrink() {
    var nav = document.querySelector('.nav');
    if (!nav) return;

    window.addEventListener(
      'scroll',
      function () {
        if (window.scrollY > 80) {
          nav.classList.add('scrolled');
        } else {
          nav.classList.remove('scrolled');
        }
      },
      { passive: true }
    );
  }

  /* --- Smooth Scroll with Offset --- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var targetId = this.getAttribute('href');
        if (targetId === '#') {
          e.preventDefault();
          return;
        }
        var target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        var navHeight = document.querySelector('.nav').offsetHeight;
        var top = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  /* --- SVG Knowledge Graph Line Draw --- */
  function initGraphAnimation() {
    var connections = document.querySelectorAll('.graph-connection');
    if (!connections.length) return;

    var graphSvg = document.querySelector('.knowledge-graph-svg');
    if (!graphSvg) return;

    connections.forEach(function (line) {
      var len = line.getTotalLength();
      line.style.strokeDasharray = len;
      line.style.strokeDashoffset = len;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            connections.forEach(function (line, i) {
              setTimeout(function () {
                line.style.strokeDashoffset = '0';
              }, i * 200);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(graphSvg);
  }

  /* --- Showcase: Scroll-Driven 3D Phone --- */
  function initShowcase() {
    var section = document.getElementById('showcase');
    if (!section) return;

    var track = section.querySelector('.showcase-track');
    var mainPhone = section.querySelector('.showcase-phone--main');
    var leftPhone = section.querySelector('.showcase-phone--left');
    var rightPhone = section.querySelector('.showcase-phone--right');
    var textBlocks = section.querySelectorAll('.showcase-text');
    var glowEl = section.querySelector('.showcase-glow');
    var dots = section.querySelectorAll('.showcase-dot');

    // Step keyframes: main phone { x(vw), y(vw), rX, rY, rZ, s, tZ(px) }
    // Extra phones: left/right { x(vw), rY, s, opacity }
    var hiddenLeft = { x: -30, rY: 25, s: 0, o: 0 };
    var hiddenRight = { x: 30, rY: -25, s: 0, o: 0 };

    var steps = [
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.92, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 2, rZ: 0, s: 0.95, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: -2, rZ: 0, s: 0.97, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 1.0, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.80, tZ: 0 },
        left: { x: -30, rY: 25, s: 0.72, o: 1 }, right: { x: 30, rY: -25, s: 0.72, o: 1 } },
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.95, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 3, rZ: 0, s: 0.97, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: -3, rZ: 0, s: 1.0, tZ: 0 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 1.08, tZ: 40 },
        left: hiddenLeft, right: hiddenRight },
      { main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 1.0, tZ: 0 },
        left: hiddenLeft, right: hiddenRight }
    ];

    var textPos = { x: '50%', y: '82%', tx: '-50%', ty: '0' };
    var textPosMobile = { x: '50%', y: '84%', tx: '-50%', ty: '0' };

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    // Fix #1: use vw units instead of % (% is relative to element width, not viewport)
    function applyPhoneTransform(el, state) {
      el.style.transform =
        'translateX(' + state.x + 'vw) ' +
        'translateY(' + state.y + 'vw) ' +
        'translateZ(' + state.tZ + 'px) ' +
        'rotateX(' + state.rX + 'deg) ' +
        'rotateY(' + state.rY + 'deg) ' +
        'rotateZ(' + state.rZ + 'deg) ' +
        'scale(' + state.s + ')';
    }

    function applySidePhone(el, state) {
      el.style.transform =
        'translateX(' + state.x + 'vw) ' +
        'rotateY(' + state.rY + 'deg) ' +
        'scale(' + state.s + ')';
      el.style.opacity = state.o;
    }

    var isMobile = window.innerWidth < 768;
    window.addEventListener('resize', function () {
      isMobile = window.innerWidth < 768;
    });

    function updateShowcase() {
      var rect = track.getBoundingClientRect();
      var scrollProgress = Math.max(0, Math.min(1,
        -rect.top / (rect.height - window.innerHeight)
      ));

      var totalSteps = steps.length;
      var stepFloat = scrollProgress * (totalSteps - 1);
      var stepIndex = Math.min(Math.floor(stepFloat), totalSteps - 2);
      var rawT = stepFloat - stepIndex;
      // Dwell zone: first 35% of each step's scroll holds the current frame
      var dwellFraction = 0.35;
      var remappedT = rawT < dwellFraction
        ? 0
        : (rawT - dwellFraction) / (1 - dwellFraction);
      var t = easeInOutCubic(remappedT);

      var from = steps[stepIndex];
      var to = steps[stepIndex + 1];

      // Interpolate main phone
      var mainState = {
        x: lerp(from.main.x, to.main.x, t),
        y: lerp(from.main.y, to.main.y, t),
        rX: lerp(from.main.rX, to.main.rX, t),
        rY: lerp(from.main.rY, to.main.rY, t),
        rZ: lerp(from.main.rZ, to.main.rZ, t),
        s: lerp(from.main.s, to.main.s, t),
        tZ: lerp(from.main.tZ, to.main.tZ, t)
      };

      if (isMobile) {
        mainState.rY *= 0.5;
        mainState.tZ *= 0.6;
      }

      applyPhoneTransform(mainPhone, mainState);

      if (glowEl) {
        glowEl.style.transform = 'scale(' + (0.9 + mainState.s * 0.15) + ')';
      }

      // Interpolate side phones
      var leftState = {
        x: lerp(from.left.x, to.left.x, t),
        rY: lerp(from.left.rY, to.left.rY, t),
        s: lerp(from.left.s, to.left.s, t),
        o: lerp(from.left.o, to.left.o, t)
      };
      var rightState = {
        x: lerp(from.right.x, to.right.x, t),
        rY: lerp(from.right.rY, to.right.rY, t),
        s: lerp(from.right.s, to.right.s, t),
        o: lerp(from.right.o, to.right.o, t)
      };

      if (isMobile) {
        leftState.x *= 0.6;
        rightState.x *= 0.6;
        leftState.s *= 0.8;
        rightState.s *= 0.8;
      }

      applySidePhone(leftPhone, leftState);
      applySidePhone(rightPhone, rightState);

      // Step dots — light up the active one
      var activeStepIndex = Math.round(stepFloat);
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === activeStepIndex);
      });

      var pos = isMobile ? textPosMobile : textPos;
      textBlocks.forEach(function (block) {
        var blockStep = parseInt(block.getAttribute('data-step'), 10);
        var distance = Math.abs(stepFloat - blockStep);
        var opacity = Math.max(0, 1 - distance * 1.6);
        block.style.opacity = opacity;
        block.style.left = pos.x;
        block.style.top = pos.y;
        block.style.transform =
          'translate(' + pos.tx + ', ' + pos.ty + ') ' +
          'translateY(' + ((1 - opacity) * 20) + 'px)';
      });
    }

    window.addEventListener('scroll', updateShowcase, { passive: true });
    updateShowcase();
  }

  /* --- Init All --- */
  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initCounters();
    initMobileNav();
    initNavShrink();
    initSmoothScroll();
    initGraphAnimation();
    initShowcase();
  });
})();
