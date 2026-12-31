/* ==========================================================================
   Arousha Global — light motion + page interactions (no filters, no blur)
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
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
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
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) setMenu(false);
    });
  }

  /* ------------------------------------------------------------- theme --- */
  var themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('arousha-theme', next);
      } catch (e) {}
    });
  }

  /* -------------------------------------------------------- hero intro --- */
  if (hasGsap) {
    var lines = document.querySelectorAll('[data-hero-line]');
    var bits = document.querySelectorAll('[data-hero]');
    var bg = document.querySelector('[data-hero-bg]');
    if (lines.length) {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (bg) tl.from(bg, { scale: 1.06, duration: 1.8, ease: 'power2.out' }, 0);
      tl.from(lines, { yPercent: 108, duration: 0.95, stagger: 0.1, clearProps: 'transform' }, 0.05);
      tl.from(bits, { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 0.2);
    }
  }

  /* ------------------------------------------------------ reveal on view --- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
          el.style.transitionDelay = delay + 's';
          el.classList.add('is-in');
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  /* ------------------------------------------------------------ counters --- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null;
    var dur = 1100;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + nf.format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          cio.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (el) {
      cio.observe(el);
    });
  }

  /* ------------------------------------------------------------------ faq --- */
  document.querySelectorAll('[data-faq]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ------------------------------------------------------------- products --- */
  var grid = document.querySelector('[data-product-grid]');
  if (grid) {
    var search = document.querySelector('[data-product-search]');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var countEl = document.querySelector('[data-product-count]');
    var emptyEl = document.querySelector('[data-product-empty]');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.product'));
    var activeCat = 'all';

    var subWrap = document.querySelector('[data-sub-filters]');
    var subLabels = (window.__subLabels || {});
    var activeSub = 'all';

    function buildSubChips() {
      if (!subWrap) return;
      if (activeCat === 'all') {
        subWrap.hidden = true;
        subWrap.innerHTML = '';
        activeSub = 'all';
        return;
      }
      var groups = [];
      cards.forEach(function (card) {
        if (card.getAttribute('data-cat') !== activeCat) return;
        var sub = card.getAttribute('data-sub');
        if (!sub) return;
        var label = subLabels[sub] || sub;
        var found = groups.filter(function (g) {
          return g.label === label;
        })[0];
        if (found) {
          if (found.subs.indexOf(sub) === -1) found.subs.push(sub);
        } else {
          groups.push({ label: label, subs: [sub] });
        }
      });
      if (groups.length < 2) {
        subWrap.hidden = true;
        subWrap.innerHTML = '';
        activeSub = 'all';
        return;
      }
      subWrap.hidden = false;
      subWrap.innerHTML = '';
      groups.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (activeSub !== 'all' && g.subs.indexOf(activeSub) > -1 ? ' is-active' : '');
        b.textContent = g.label;
        b.addEventListener('click', function () {
          activeSub = g.subs.join('|');
          subWrap.querySelectorAll('.chip').forEach(function (c) {
            c.classList.remove('is-active');
          });
          b.classList.add('is-active');
          apply();
        });
        subWrap.appendChild(b);
      });
    }

    var apply = function () {
      var q = (search && search.value ? search.value : '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var okCat = activeCat === 'all' || card.getAttribute('data-cat') === activeCat;
        var okSub = activeSub === 'all' || activeSub.split('|').indexOf(card.getAttribute('data-sub')) > -1;
        var okQ = !q || card.getAttribute('data-search').indexOf(q) > -1;
        var show = okCat && okSub && okQ;
        card.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (countEl) countEl.textContent = nf.format(shown);
      if (emptyEl) emptyEl.hidden = shown !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) {
          c.classList.remove('is-active');
        });
        chip.classList.add('is-active');
        activeCat = chip.getAttribute('data-filter');
        activeSub = 'all';
        buildSubChips();
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    buildSubChips();

    var hash = (window.location.hash || '').replace('#cat-', '');
    if (hash && hash !== window.location.hash) {
      var target = chips.filter(function (c) {
        return c.getAttribute('data-filter') === hash;
      })[0];
      if (target) target.click();
    }
    apply();
  }

  /* -------------------------------------------------------------- network --- */
  var facilityDataEl = document.getElementById('facility-data');
  if (facilityDataEl) {
    var facilities = JSON.parse(facilityDataEl.textContent);
    var panel = document.querySelector('[data-facility-panel]');
    var dots = Array.prototype.slice.call(document.querySelectorAll('.map-dot'));
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-facility-row]'));
    var netChips = Array.prototype.slice.call(document.querySelectorAll('[data-net-filter]'));
    var sectors = (window.__sectors = {});

    var labels = {
      capacity: isFa ? 'ظرفیت' : 'Capacity',
      products: isFa ? 'محصولات' : 'Products',
      port: isFa ? 'بندر بارگیری' : 'Loading port',
      sector: isFa ? 'صنعت' : 'Sector',
    };

    function showFacility(id) {
      var f = facilities.filter(function (x) {
        return x.id === id;
      })[0];
      if (!f) return;
      dots.forEach(function (d) {
        d.classList.toggle('is-active', d.getAttribute('data-facility') === id);
      });
      rows.forEach(function (r) {
        r.classList.toggle('is-active', r.getAttribute('data-facility-row') === id);
      });
      panel.innerHTML =
        '<div class="facility__head"><span class="facility__city">' + f.city + '</span><span class="facility__country">' + f.country + '</span></div>' +
        '<div class="facility__row"><span>' + labels.capacity + '</span><span>' + f.cap + '</span></div>' +
        '<div class="facility__row"><span>' + labels.port + '</span><span>' + f.port + '</span></div>' +
        '<div class="facility__row"><span>' + labels.products + '</span><span>' + f.products + '</span></div>' +
        '<p class="facility__note">' + f.note + '</p>';
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showFacility(dot.getAttribute('data-facility'));
      });
      dot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showFacility(dot.getAttribute('data-facility'));
        }
      });
    });
    rows.forEach(function (row) {
      row.addEventListener('click', function () {
        showFacility(row.getAttribute('data-facility-row'));
      });
    });
    netChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        netChips.forEach(function (c) {
          c.classList.remove('is-active');
        });
        chip.classList.add('is-active');
        var key = chip.getAttribute('data-net-filter');
        dots.forEach(function (d) {
          d.classList.toggle('is-dim', key !== 'all' && d.getAttribute('data-sector') !== key);
        });
        rows.forEach(function (r) {
          r.classList.toggle('is-hidden', key !== 'all' && r.getAttribute('data-sector') !== key);
        });
      });
    });
    showFacility(facilities[0].id);
  }

  /* ------------------------------------------------------------- suppliers --- */
  var supForm = document.querySelector('[data-supplier-form]');
  if (supForm) {
    var supErr = document.querySelector('[data-supplier-error]');
    var supRes = document.querySelector('[data-supplier-result]');
    var supRef = document.querySelector('[data-supplier-ref]');
    supForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(supForm);
      var company = (fd.get('company') || '').toString().trim();
      var product = (fd.get('product') || '').toString().trim();
      var email = (fd.get('email') || '').toString().trim();
      if (!company || !product || !email) {
        supErr.classList.add('is-visible');
        return;
      }
      supErr.classList.remove('is-visible');
      var now = new Date();
      var ref = 'SUP-' + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
      var list = [];
      try {
        list = JSON.parse(localStorage.getItem('arousha-suppliers-v1') || '[]');
      } catch (err) {}
      list.push({ ref: ref, created: now.toISOString(), company: company, product: product, grade: (fd.get('grade') || '').toString(), category: (fd.get('category') || '').toString(), email: email });
      try {
        localStorage.setItem('arousha-suppliers-v1', JSON.stringify(list));
      } catch (err) {}
      supRef.textContent = ref;
      supRes.classList.add('is-visible');
      supRes.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    supForm.addEventListener('reset', function () {
      supErr.classList.remove('is-visible');
      supRes.classList.remove('is-visible');
    });
  }

  /* ---------------------------------------------------------------- track --- */
  var trackDataEl = document.getElementById('track-data');
  var orderForm = document.querySelector('[data-order-form]');
  var STORE = 'arousha-orders-v1';

  function readOrders() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || '[]');
    } catch (e) {
      return [];
    }
  }
  function writeOrders(list) {
    try {
      localStorage.setItem(STORE, JSON.stringify(list));
    } catch (e) {}
  }
  function stageFor(order) {
    var days = (Date.now() - new Date(order.created).getTime()) / 86400000;
    if (days >= 12) return 4;
    if (days >= 7) return 3;
    if (days >= 3) return 2;
    if (days >= 1) return 1;
    return 0;
  }

  if (trackDataEl) {
    var tdata = JSON.parse(trackDataEl.textContent);
    var resultBox = document.querySelector('[data-result]');
    var resultCode = document.querySelector('[data-result-code]');
    var formError = document.querySelector('[data-form-error]');
    var lookupInput = document.querySelector('[data-lookup-input]');
    var lookupBtn = document.querySelector('[data-lookup-btn]');
    var lookupError = document.querySelector('[data-lookup-error]');
    var statusBox = document.querySelector('[data-track-status]');
    var statusRef = document.querySelector('[data-status-ref]');
    var statusTag = document.querySelector('[data-status-tag]');
    var ordersEmpty = document.querySelector('[data-orders-empty]');
    var ordersWrap = document.querySelector('[data-orders-wrap]');

    var dateFmt = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });

    function renderStatus(order) {
      var stage = stageFor(order);
      statusRef.textContent = order.ref;
      statusTag.textContent = tdata.steps[stage];
      document.querySelectorAll('[data-step]').forEach(function (el) {
        var i = Number(el.getAttribute('data-step'));
        el.classList.toggle('is-done', i < stage);
        el.classList.toggle('is-current', i === stage);
        var desc = el.querySelector('[data-step-desc]');
        if (desc) desc.textContent = i === stage ? tdata.lines[i] : '';
      });
      statusBox.classList.add('is-visible');
      lookupError.classList.remove('is-visible');
    }

    function renderOrders() {
      var list = readOrders();
      if (!list.length) {
        ordersEmpty.style.display = '';
        ordersWrap.innerHTML = '';
        return;
      }
      ordersEmpty.style.display = 'none';
      var rowsHtml = list
        .slice()
        .reverse()
        .map(function (o) {
          var stage = stageFor(o);
          return (
            '<tr>' +
            '<td class="mono">' + o.ref + '</td>' +
            '<td>' + o.product + '</td>' +
            '<td class="mono">' + (o.qty || '—') + '</td>' +
            '<td>' + dateFmt.format(new Date(o.created)) + '</td>' +
            '<td><span class="tag">' + tdata.steps[stage] + '</span></td>' +
            '<td><button class="btn btn--ghost btn--sm" type="button" data-open-order="' + o.ref + '">' + tdata.columns.view + '</button></td>' +
            '</tr>'
          );
        })
        .join('');
      ordersWrap.innerHTML =
        '<table class="orders"><thead><tr>' +
        '<th>' + tdata.columns.reference + '</th><th>' + tdata.columns.product + '</th><th>' + tdata.columns.qty + '</th>' +
        '<th>' + tdata.columns.date + '</th><th>' + tdata.columns.status + '</th><th></th>' +
        '</tr></thead><tbody>' + rowsHtml + '</tbody></table>';
      ordersWrap.querySelectorAll('[data-open-order]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          lookupInput.value = btn.getAttribute('data-open-order');
          lookupBtn.click();
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    }

    function findOrder(ref) {
      var key = (ref || '').trim().toUpperCase();
      return readOrders().filter(function (o) {
        return o.ref === key;
      })[0];
    }

    if (orderForm) {
      var productInput = orderForm.querySelector('[name="product"]');
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('product') && productInput) productInput.value = qs.get('product');

      orderForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(orderForm);
        var product = (fd.get('product') || '').toString().trim();
        var contact = (fd.get('contact') || '').toString().trim();
        var email = (fd.get('email') || '').toString().trim();
        if (!product || !contact || !email) {
          formError.classList.add('is-visible');
          return;
        }
        formError.classList.remove('is-visible');

        var now = new Date();
        var yy = String(now.getFullYear()).slice(2);
        var mm = String(now.getMonth() + 1).padStart(2, '0');
        var rand = String(Math.floor(1000 + Math.random() * 9000));
        var ref = 'AG-' + yy + mm + '-' + rand;

        var order = {
          ref: ref,
          created: now.toISOString(),
          company: (fd.get('company') || '').toString().trim(),
          contact: contact,
          email: email,
          phone: (fd.get('phone') || '').toString().trim(),
          country: (fd.get('country') || '').toString().trim(),
          port: (fd.get('port') || '').toString().trim(),
          product: product,
          qty: (fd.get('qty') || '').toString().trim(),
          incoterm: (fd.get('incoterm') || '').toString().trim(),
          notes: (fd.get('notes') || '').toString().trim(),
        };
        var list = readOrders();
        list.push(order);
        writeOrders(list);

        resultCode.textContent = ref;
        resultBox.classList.add('is-visible');
        var trackLink = document.querySelector('[data-track-result]');
        if (trackLink) trackLink.setAttribute('data-ref', ref);
        renderOrders();
        renderStatus(order);
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      orderForm.addEventListener('reset', function () {
        formError.classList.remove('is-visible');
        resultBox.classList.remove('is-visible');
      });
    }

    var copyBtn = document.querySelector('[data-copy-code]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = resultCode.textContent;
        var done = function () {
          var old = copyBtn.textContent;
          copyBtn.textContent = isFa ? 'کپی شد ✓' : 'Copied ✓';
          setTimeout(function () {
            copyBtn.textContent = old;
          }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          done();
        }
      });
    }

    var trackResultLink = document.querySelector('[data-track-result]');
    if (trackResultLink) {
      trackResultLink.addEventListener('click', function (e) {
        e.preventDefault();
        var ref = trackResultLink.getAttribute('data-ref');
        if (ref) {
          lookupInput.value = ref;
          lookupBtn.click();
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    if (lookupBtn) {
      lookupBtn.addEventListener('click', function () {
        var order = findOrder(lookupInput.value);
        if (!order) {
          statusBox.classList.remove('is-visible');
          lookupError.classList.add('is-visible');
          return;
        }
        renderStatus(order);
      });
      lookupInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') lookupBtn.click();
      });
    }

    renderOrders();
  }
})();
