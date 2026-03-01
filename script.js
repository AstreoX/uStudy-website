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
    var nav = document.querySelector('.nav');

    function getNavHeight() {
      return nav ? nav.offsetHeight : 0;
    }

    function getTargetTop(target) {
      return target.getBoundingClientRect().top + window.scrollY - getNavHeight();
    }

    function settleSnapSection(target) {
      if (!target.classList.contains('snap-section')) return;

      var start = performance.now();
      var lastY = window.scrollY;
      var stableFrames = 0;

      function tick(now) {
        var currentY = window.scrollY;
        if (Math.abs(currentY - lastY) < 0.5) {
          stableFrames += 1;
        } else {
          stableFrames = 0;
        }
        lastY = currentY;

        if (stableFrames >= 8 || now - start > 1400) {
          window.scrollTo({ top: getTargetTop(target), behavior: 'auto' });
          return;
        }

        requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    }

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
        var top = getTargetTop(target);
        var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

        if (!prefersReducedMotion) {
          settleSnapSection(target);
        }
      });
    });
  }

  var activeAbVariant = 'control';

  /* --- Basic Tracking Helper --- */
  function trackEvent(eventName, payload) {
    if (!eventName) return;

    var detail = {
      event: eventName,
      timestamp: Date.now(),
      page: window.location.pathname,
      ab_variant: activeAbVariant
    };

    if (payload) {
      Object.keys(payload).forEach(function (key) {
        if (payload[key] !== undefined) {
          detail[key] = payload[key];
        }
      });
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(detail);

    try {
      document.dispatchEvent(new CustomEvent('ustudy:track', { detail: detail }));
    } catch (err) {
      // Ignore CustomEvent incompatibility on very old browsers.
    }

    if (window.location.search.indexOf('debugTracking=1') !== -1 && window.console && window.console.info) {
      window.console.info('[uStudy tracking]', detail);
    }
  }

  /* --- A/B Copy Switch (?ab=outcome|relief) --- */
  function initAbCopy() {
    var params = new URLSearchParams(window.location.search);
    var queryVariant = (params.get('ab') || '').toLowerCase();
    var variant = (queryVariant === 'outcome' || queryVariant === 'relief') ? queryVariant : 'control';
    var variantCopy = {
      outcome: {
        'pain-title': '学得完、记得住、提分快，才是 AI 学习系统',
        'pain-subtitle': 'uStudy 用图谱、测验、复习与日程联动，把“学-练-测-复习”转成可执行结果。'
      },
      relief: {
        'pain-title': '你不是不自律，你只是缺一套学习系统',
        'pain-subtitle': '当路径、反馈和复习都被系统化，学习就不再靠意志力硬撑。'
      }
    };

    activeAbVariant = variant;
    document.documentElement.setAttribute('data-ab-variant', variant);

    if (variantCopy[variant]) {
      Object.keys(variantCopy[variant]).forEach(function (key) {
        var nextText = variantCopy[variant][key];
        document.querySelectorAll('[data-ab-key="' + key + '"]').forEach(function (el) {
          el.textContent = nextText;
        });
      });
    }

    trackEvent('ab_variant_exposed', { ab_variant: activeAbVariant });
  }

  function observeSectionOnce(sectionId, eventName, threshold) {
    var section = document.getElementById(sectionId);
    if (!section || typeof IntersectionObserver === 'undefined') return;

    var hasTracked = false;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (hasTracked || !entry.isIntersecting) return;
          hasTracked = true;
          trackEvent(eventName, { section: sectionId });
          observer.unobserve(entry.target);
        });
      },
      { threshold: threshold }
    );

    observer.observe(section);
  }

  /* --- Pain Section Tracking --- */
  function initPainSectionTracking() {
    var section = document.getElementById('pain-solution');
    if (!section) return;

    observeSectionOnce('pain-solution', 'pain_section_view', 0.35);

    section.querySelectorAll('[data-pain-card]').forEach(function (card) {
      function trackCard(trigger) {
        trackEvent('pain_card_click', {
          card: card.getAttribute('data-pain-card') || 'unknown',
          trigger: trigger
        });
      }

      card.addEventListener('click', function () {
        trackCard('click');
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trackCard('keyboard');
        }
      });
    });

    var showcaseCta = section.querySelector('[data-track="pain_cta_showcase"]');
    if (showcaseCta) {
      showcaseCta.addEventListener('click', function () {
        trackEvent('pain_cta_showcase_click', { source: 'pain-section' });
      });
    }

    var downloadCta = section.querySelector('[data-track="pain_cta_download"]');
    if (downloadCta) {
      downloadCta.addEventListener('click', function () {
        trackEvent('pain_cta_download_click', { source: 'pain-section' });
      });
    }
  }

  function inferDownloadSource(link) {
    var explicit = link.getAttribute('data-track-source');
    if (explicit) return explicit;
    if (link.classList.contains('nav-cta')) return 'nav-download';
    if (link.closest('#pain-solution')) return 'pain-download';
    if (link.closest('.hero')) return 'hero-download';
    if (link.closest('#graph')) return 'graph-download';
    if (link.closest('#download')) return 'download-section';
    if (link.closest('.footer')) return 'footer-download';
    return 'site-download';
  }

  /* --- Conversion Funnel Tracking --- */
  function initFunnelTracking() {
    observeSectionOnce('showcase', 'showcase_enter', 0.2);

    document.querySelectorAll('a[href="#download"]').forEach(function (link) {
      link.addEventListener('click', function () {
        trackEvent('download_click', { source: inferDownloadSource(link) });
      });
    });

    document.querySelectorAll('[data-track="download_action"]').forEach(function (link) {
      link.addEventListener('click', function () {
        trackEvent('download_action_click', { source: inferDownloadSource(link) });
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
    var mainScreen = section.querySelector('.showcase-screen--main');
    var leftScreen = section.querySelector('.showcase-screen--left');
    var rightScreen = section.querySelector('.showcase-screen--right');

    if (!track || !mainPhone || !leftPhone || !rightPhone) return;

    var fallbackImage = 'assets/images/home_mockup.png';
    var step5Index = 4;
    var step6Index = 5;
    var step5CalendarImage = 'assets/images/showcase-flow-5-calendar.png';
    var step6LeftImage = 'assets/images/showcase-flow-6-left.png';
    var step6MainImage = 'assets/images/showcase-flow-6-main.png';
    var step6RightImage = 'assets/images/showcase-flow-6-right.png';
    var stepImageSources = [
      'assets/images/showcase-flow-1.png',
      'assets/images/showcase-flow-2.png',
      'assets/images/showcase-flow-3.png',
      'assets/images/showcase-flow-4.png',
      'assets/images/showcase-flow-5-chat.png',
      step6MainImage
    ];

    // Step keyframes: main phone { x(vw), y(vw), rX, rY, rZ, s, tZ(px) }
    // Extra phones: left/right { x(vw), rY, s, opacity }
    var hiddenLeft = { x: -30, rY: 25, s: 0, o: 0 };
    var hiddenRight = { x: 30, rY: -25, s: 0, o: 0 };

    var steps = [
      {
        main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.92, tZ: 0 },
        left: hiddenLeft,
        right: hiddenRight
      },
      {
        main: { x: 0, y: 0, rX: 0, rY: 2, rZ: 0, s: 0.97, tZ: 6 },
        left: hiddenLeft,
        right: hiddenRight
      },
      {
        main: { x: 0, y: 0, rX: 0, rY: -2, rZ: 0, s: 1.0, tZ: 10 },
        left: hiddenLeft,
        right: hiddenRight
      },
      {
        main: { x: 12, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.86, tZ: 0 },
        left: { x: -12, rY: 8, s: 0.78, o: 1 },
        right: hiddenRight
      },
      {
        main: { x: 10, y: -2, rX: 0, rY: 0, rZ: 0, s: 0.92, tZ: 0 },
        left: { x: -24, rY: 0, s: 0.9, o: 1 },
        right: hiddenRight
      },
      {
        main: { x: 0, y: 0, rX: 0, rY: 0, rZ: 0, s: 0.84, tZ: 0 },
        left: { x: -20, rY: 12, s: 0.74, o: 1 },
        right: { x: 20, rY: -12, s: 0.74, o: 1 }
      }
    ];

    var textPos = { x: '50%', y: '82%', tx: '-50%', ty: '0' };
    var textPosMobile = { x: '50%', y: '84%', tx: '-50%', ty: '0' };

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function clamp(num, min, max) {
      return Math.max(min, Math.min(max, num));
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

    function setImageWithFallback(el, src) {
      if (!el) return;
      if (!el.dataset.fallbackBound) {
        el.addEventListener('error', function () {
          if (el.getAttribute('src') !== fallbackImage) {
            el.setAttribute('src', fallbackImage);
          }
        });
        el.dataset.fallbackBound = '1';
      }
      el.setAttribute('src', src);
    }

    var imageState = { main: -1, left: -1, right: -1 };
    function syncStepScreens(activeStepIndex, useStep5Visual, useStep6Visual) {
      var lastIndex = stepImageSources.length - 1;
      var mainIndex = clamp(activeStepIndex, 0, lastIndex);
      var leftIndex = clamp(mainIndex - 1, 0, lastIndex);
      var rightIndex = clamp(mainIndex + 1, 0, lastIndex);

      if (useStep6Visual) {
        if (imageState.main !== -3) {
          setImageWithFallback(mainScreen, step6MainImage);
          imageState.main = -3;
        }
        if (imageState.left !== -4) {
          setImageWithFallback(leftScreen, step6LeftImage);
          imageState.left = -4;
        }
        if (imageState.right !== -5) {
          setImageWithFallback(rightScreen, step6RightImage);
          imageState.right = -5;
        }
        return;
      }

      if (imageState.main !== mainIndex) {
        setImageWithFallback(mainScreen, stepImageSources[mainIndex]);
        imageState.main = mainIndex;
      }
      if (useStep5Visual) {
        if (imageState.left !== -2) {
          setImageWithFallback(leftScreen, step5CalendarImage);
          imageState.left = -2;
        }
      } else if (imageState.left !== leftIndex) {
        setImageWithFallback(leftScreen, stepImageSources[leftIndex]);
        imageState.left = leftIndex;
      }

      if (imageState.right !== rightIndex) {
        setImageWithFallback(rightScreen, stepImageSources[rightIndex]);
        imageState.right = rightIndex;
      }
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
      // Dwell zone: first 40% of each step's scroll holds the current frame
      var dwellFraction = 0.4;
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
      var activeStepIndex = clamp(Math.round(stepFloat), 0, totalSteps - 1);
      var useStep5Visual = activeStepIndex === step5Index;
      var useStep6Visual = activeStepIndex === step6Index;
      section.classList.toggle('showcase-step5-raw', useStep5Visual);
      syncStepScreens(activeStepIndex, useStep5Visual, useStep6Visual);
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === activeStepIndex);
      });

      var pos = isMobile ? textPosMobile : textPos;
      textBlocks.forEach(function (block) {
        var blockStep = parseInt(block.getAttribute('data-step'), 10);
        var distance = Math.abs(stepFloat - blockStep);
        var opacity = Math.max(0, 1 - distance * 1.6);
        var textTop = pos.y;
        if (blockStep === step6Index) {
          textTop = isMobile ? '79%' : '76%';
        }
        block.style.opacity = opacity;
        block.style.left = pos.x;
        block.style.top = textTop;
        block.style.transform =
          'translate(' + pos.tx + ', ' + pos.ty + ') ' +
          'translateY(' + ((1 - opacity) * 20) + 'px)';
      });
    }

    window.addEventListener('scroll', updateShowcase, { passive: true });
    section.classList.remove('showcase-step5-raw');
    syncStepScreens(0, false, false);
    updateShowcase();
  }

  /* --- Init All --- */
  document.addEventListener('DOMContentLoaded', function () {
    initAbCopy();
    initReveal();
    initCounters();
    initMobileNav();
    initNavShrink();
    initSmoothScroll();
    initPainSectionTracking();
    initFunnelTracking();
    initGraphAnimation();
    initShowcase();
  });
})();
