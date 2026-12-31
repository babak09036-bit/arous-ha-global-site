/* ==========================================================================
   Arousha Global — motion layer (GSAP + ScrollTrigger)
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var isFa = root.classList.contains('lang-fa');
  var isRtl = root.getAttribute('dir') === 'rtl';
  var hasGsap = typeof window.gsap !== 'undefined';

  var nf = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US');

  /* ------------------------------------------------------------- header --- */
  var header = document.querySelector('[data-header]');
  var progress = document.querySelector('[data-scroll-progress]');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 40);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, y / h) : 0;
      progress.style.transform = 'scaleX(' + p + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------- mobile menu --- */
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-menu]');

  function setMenu(open) {
    if (!menu || !toggle) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        setMenu(false);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) setMenu(false);
    });
  }

  /* -------------------------------------------------------- active link --- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (a) {
      var id = a.getAttribute('href');
      return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = '#' + entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach(function (s) {
      io.observe(s);
    });
  }

  /* ------------------------------------------------------------ motion --- */
  if (!hasGsap) {
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------- hero intro --- */
  var intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });

  intro
    .from('.hero__bg', { scale: 1.2, duration: 3.2, ease: 'power2.out' }, 0)
    .from('.site-header .nav', { y: -70, autoAlpha: 0, duration: 1.4 }, 0.1)
    .from('[data-hero="overline"]', { y: 26, autoAlpha: 0, duration: 1.2 }, 0.25)
    .from(
      '[data-hero="line1"], [data-hero="line2"]',
      { yPercent: 118, rotation: 2.5, duration: 1.7, stagger: 0.16 },
      0.35
    )
    .from('[data-hero="sub"]', { y: 30, autoAlpha: 0, duration: 1.3 }, 1.0)
    .from('[data-hero="cta"]', { y: 28, autoAlpha: 0, duration: 1.2 }, 1.2)
    .from('[data-hero="trust"]', { y: 22, autoAlpha: 0, duration: 1.1 }, 1.4)
    .from('[data-hero="chip"]', { y: -26, autoAlpha: 0, scale: 0.94, duration: 1.3 }, 1.15)
    .from('[data-hero="slab"]', { y: 54, autoAlpha: 0, duration: 1.5 }, 1.35)
    .from('.marquee', { autoAlpha: 0, y: 20, duration: 1.1 }, 1.1);

  gsap.from('[data-progress-fill]', {
    scaleX: 0,
    duration: 2,
    delay: 1.9,
    ease: 'power2.inOut',
  });

  gsap.from('.stats__grid .stat-tile', {
    y: 60,
    autoAlpha: 0,
    scale: 0.96,
    duration: 1.3,
    stagger: 0.11,
    delay: 1.1,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  /* -------------------------------------------------------------- marquee --- */
  var track = document.querySelector('[data-marquee]');
  if (track) {
    var group = track.querySelector('.marquee__group');
    var width = group ? group.getBoundingClientRect().width : 0;
    if (width > 0) {
      var from = isRtl ? -width : 0;
      var to = isRtl ? 0 : -width;
      gsap.set(track, { x: from });
      gsap.to(track, {
        x: to,
        duration: width / 65,
        ease: 'none',
        repeat: -1,
      });
    }
  }

  /* ------------------------------------------------------- scroll reveals --- */
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
    gsap.from(el, {
      y: 88,
      autoAlpha: 0,
      scale: 0.97,
      filter: 'blur(10px)',
      duration: 1.5,
      delay: delay,
      ease: 'power3.out',
      clearProps: 'transform,filter,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  gsap.utils.toArray('[data-stagger]').forEach(function (group) {
    var kids = group.children;
    if (!kids.length) return;
    gsap.from(kids, {
      y: 76,
      autoAlpha: 0,
      scale: 0.96,
      filter: 'blur(8px)',
      duration: 1.35,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,filter,opacity,visibility',
      scrollTrigger: { trigger: group, start: 'top 88%', once: true },
    });
  });

  /* --------------------------------------------------- titles, word by word --- */
  gsap.utils.toArray('.section-title').forEach(function (title) {
    var words = title.querySelectorAll('.w__i');
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 112,
      autoAlpha: 0,
      duration: 1.15,
      stagger: 0.055,
      ease: 'power4.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: title, start: 'top 92%', once: true },
    });
  });

  gsap.utils.toArray('.eyebrow').forEach(function (eb) {
    gsap.from(eb, {
      autoAlpha: 0,
      x: isRtl ? 26 : -26,
      duration: 1.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: eb, start: 'top 94%', once: true },
    });
  });

  /* -------------------------------------------------------------- counters --- */
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var obj = { v: 0 };
    el.textContent = prefix + nf.format(0) + suffix;
    gsap.to(obj, {
      v: target,
      duration: 1.9,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: function () {
        el.textContent = prefix + nf.format(Math.round(obj.v)) + suffix;
      },
    });
  });

  /* -------------------------------------------------------------- parallax --- */
  gsap.to('.hero__bg', {
    yPercent: 12,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  gsap.utils.toArray('.ambient__blob').forEach(function (blob, i) {
    gsap.to(blob, {
      yPercent: (i % 2 === 0 ? -1 : 1) * 18,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 },
    });
  });

  var processBg = document.querySelector('.process__bg');
  if (processBg) {
    gsap.fromTo(
      processBg,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: '.process', start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  }

  var bandImg = document.querySelector('.reach__band > img');
  if (bandImg) {
    gsap.fromTo(
      bandImg,
      { scale: 1.12, yPercent: -4 },
      {
        scale: 1,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: '.reach__band', start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  }

  var quoteBg = document.querySelector('.quote-banner__bg');
  if (quoteBg) {
    gsap.fromTo(
      quoteBg,
      { scale: 1.14 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.quote-banner', start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  }

  /* ----------------------------------------------------------------- orbit --- */
  var orbit = document.querySelector('[data-orbit]');
  if (orbit) {
    var orbitTl = gsap.timeline({
      scrollTrigger: { trigger: orbit, start: 'top 82%', once: true },
    });
    orbitTl
      .from(orbit.querySelectorAll('.orbit-ring'), {
        scale: 0.82,
        autoAlpha: 0,
        transformOrigin: '50% 50%',
        duration: 1.1,
        stagger: 0.08,
        ease: 'power3.out',
      })
      .from(
        orbit.querySelectorAll('.orbit-route'),
        { autoAlpha: 0, duration: 0.9, stagger: 0.14, ease: 'power2.out' },
        0.25
      )
      .from(
        orbit.querySelectorAll('.orbit-node'),
        { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.8, stagger: 0.12, ease: 'back.out(2)' },
        0.4
      )
      .from(orbit.querySelectorAll('.orbit-label'), { autoAlpha: 0, x: isRtl ? 12 : -12, duration: 0.7, stagger: 0.1 }, 0.6);
  }

  /* ------------------------------------------------------- process timeline --- */
  gsap.utils.toArray('.step-card').forEach(function (card, i) {
    gsap.to(card, {
      y: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: '.process__steps',
        start: 'top 75%',
        end: 'bottom 60%',
        scrub: true,
      },
      delay: i * 0.02,
    });
  });

  /* ------------------------------------------------------- refresh handling --- */
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
  });
  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      ScrollTrigger.refresh();
    }, 250);
  });
})();
