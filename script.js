document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-ready');

  const progressBar = document.getElementById('scroll-progress');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const toTopBtn = document.getElementById('to-top');

  // Scroll progress bar & hero scroll parallax
  const heroSection = document.querySelector('.hero');
  const parallaxEls = document.querySelectorAll('.hero-parallax');
  let mouseX = 0;
  let mouseY = 0;

  const updateHeroParallax = () => {
    const scrollY = window.scrollY || 0;
    const isDesktop = window.matchMedia('(min-width: 1025px)').matches;
    parallaxEls.forEach(el => {
      if (!isDesktop) {
        el.style.setProperty('--px', '0px');
        el.style.setProperty('--py', '0px');
        return;
      }
      const speed = Number(el.getAttribute('data-speed') || 0.05);
      const sy = Math.min(scrollY * speed, 36);
      const px = mouseX * speed * 160;
      const py = sy + mouseY * speed * 130;
      el.style.setProperty('--px', `${px.toFixed(1)}px`);
      el.style.setProperty('--py', `${py.toFixed(1)}px`);
    });
  };

  heroSection?.addEventListener('mousemove', e => {
    if (!window.matchMedia('(min-width: 1025px)').matches) return;
    const r = heroSection.getBoundingClientRect();
    mouseX = (e.clientX - r.left) / r.width - 0.5;
    mouseY = (e.clientY - r.top) / r.height - 0.5;
    requestAnimationFrame(updateHeroParallax);
  });

  heroSection?.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
    requestAnimationFrame(updateHeroParallax);
  });

  const updateScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    updateHeroParallax();
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Back to top
  toTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Mobile drawer
  menuToggle?.addEventListener('click', () => {
    const isHidden = mobileDrawer?.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer?.removeAttribute('hidden');
      menuToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer?.setAttribute('hidden', '');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  mobileDrawer?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Staggered scroll reveal across sibling groups
  const staggerContainers = document.querySelectorAll(
    '.why-grid, .svc-list, .seg-grid, .flow-steps, .feat-grid, .moment-track, .rev-grid, .stats-grid'
  );
  staggerContainers.forEach(group => {
    group.querySelectorAll('.reveal').forEach((el, idx) => {
      el.style.setProperty('--stagger', `${Math.min(idx * 75, 420)}ms`);
    });
  });

  const reveals = document.querySelectorAll('.reveal');
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach(el => {
      if (el.classList.contains('is-visible')) return;
      if (el.getBoundingClientRect().top < vh * 0.96) {
        el.classList.add('is-visible');
      }
    });
  };
  revealVisible();

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach(el => {
      if (!el.classList.contains('is-visible')) obs.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }
  window.addEventListener('scroll', revealVisible, { passive: true });
  window.addEventListener('hashchange', revealVisible);

  // Subtle 3D tilt hover on cards (desktop)
  const tiltTargets = document.querySelectorAll(
    '.why-card, .seg-card, .feat-card, .rev-card, .svc-feature, .cta-app-card, .stat'
  );
  tiltTargets.forEach(card => {
    card.classList.add('tilt-card');
    card.addEventListener('mousemove', e => {
      if (!window.matchMedia('(min-width: 1025px)').matches) return;
      const r = card.getBoundingClientRect();
      const rx = -((e.clientY - r.top) / r.height - 0.5) * 6;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Count-up stats
  const counters = document.querySelectorAll('.counter');
  const animateCounter = el => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = Number(el.getAttribute('data-target') || 0);
    if (!target) return;
    const start = performance.now();
    const duration = 900;
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const cObs = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            animateCounter(e.target);
            cObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counters.forEach(c => cObs.observe(c));
  }

  // Service category filter tabs
  const svcTabBtns = document.querySelectorAll('[data-svc-cat]');
  const svcRows = document.querySelectorAll('#svc-list .svc-row');
  svcTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-svc-cat');
      svcTabBtns.forEach(b => {
        b.classList.remove('on');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('on');
      btn.setAttribute('aria-selected', 'true');
      svcRows.forEach(row => {
        const rcat = row.getAttribute('data-cat');
        if (cat === 'all' || rcat === cat) {
          row.classList.remove('hidden-item');
          row.classList.add('is-visible');
        } else {
          row.classList.add('hidden-item');
        }
      });
    });
  });

  // Feature filter tabs
  const featTabBtns = document.querySelectorAll('[data-feat-cat]');
  const featCards = document.querySelectorAll('#feat-grid .feat-card');
  featTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-feat-cat');
      featTabBtns.forEach(b => {
        b.classList.remove('on');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('on');
      btn.setAttribute('aria-selected', 'true');
      featCards.forEach(card => {
        const cats = (card.getAttribute('data-fcat') || '').split(' ');
        if (cat === 'all' || cats.includes(cat)) {
          card.classList.remove('hidden-item');
          card.classList.add('is-visible');
        } else {
          card.classList.add('hidden-item');
        }
      });
    });
  });

  // Interactive Price Estimator (1:1 real app prices + Top 3 multipliers)
  const SERVICE_PRICES = {
    housekeeping: { price: 75000, unit: 'giờ', min: 2, max: 8, def: 3 },
    cooking: { price: 80000, unit: 'giờ', min: 2, max: 6, def: 2 },
    deep: { price: 1000000, unit: 'gói', min: 1, max: 3, def: 1 },
    care: { price: 150000, unit: 'giờ', min: 2, max: 8, def: 3 },
    laundry: { price: 20000, unit: 'kg', min: 2, max: 15, def: 5 },
    electric: { price: 250000, unit: 'ca', min: 1, max: 4, def: 1 },
    ac: { price: 250000, unit: 'máy', min: 1, max: 6, def: 2 },
  };

  const estService = document.getElementById('est-service');
  const estQty = document.getElementById('est-qty');
  const estQtyVal = document.getElementById('est-qty-val');
  const estUnitLabel = document.getElementById('est-unit-label');
  const estBaseRate = document.getElementById('est-base-rate');
  const estTierLabel = document.getElementById('est-tier-label');
  const estTotal = document.getElementById('est-total');
  const tierBtns = document.querySelectorAll('.tier-btn');

  let currentMult = 1;
  let currentTierName = 'Thường (×1.0)';

  const formatVnd = num => Math.round(num).toLocaleString('vi-VN') + 'đ';

  const renderEstimate = () => {
    if (!estService || !estQty) return;
    const cfg = SERVICE_PRICES[estService.value] || SERVICE_PRICES.housekeeping;
    const qty = Number(estQty.value || cfg.def);
    if (estUnitLabel) estUnitLabel.textContent = cfg.unit;
    if (estQtyVal) estQtyVal.textContent = `${qty} ${cfg.unit}`;
    if (estBaseRate) estBaseRate.textContent = `${formatVnd(cfg.price)}/${cfg.unit}`;
    if (estTierLabel) estTierLabel.textContent = currentTierName;
    if (estTotal) estTotal.textContent = formatVnd(cfg.price * qty * currentMult);
  };

  estService?.addEventListener('change', () => {
    const cfg = SERVICE_PRICES[estService.value] || SERVICE_PRICES.housekeeping;
    if (estQty) {
      estQty.min = String(cfg.min);
      estQty.max = String(cfg.max);
      estQty.value = String(cfg.def);
    }
    renderEstimate();
  });

  estQty?.addEventListener('input', renderEstimate);

  tierBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tierBtns.forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      currentMult = Number(btn.getAttribute('data-mult') || 1);
      currentTierName = btn.getAttribute('data-tier') || 'Thường (×1.0)';
      renderEstimate();
    });
  });

  renderEstimate();
});
